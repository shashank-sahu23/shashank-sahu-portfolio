// Live voice over WebRTC. The browser sends its connection offer here, this server adds the private key
// and the session rules, and audio then flows directly between the browser and the provider.
import { clip, fail, hash, json, number, readJson, readText, same, sameOrigin, sign, underLimit, visitor, type Deps } from './core.ts';
import { actions, instructions, runAction, voiceReady, voiceSeconds } from './assistant.ts';
import { load, open, record } from './conversations.ts';

const secret = ({ env }: Deps) => env.SESSION_SECRET || hash('voice' + env.ASSISTANT_OPENAI_API_KEY);
const api = ({ env }: Deps) => (env.ASSISTANT_OPENAI_BASE_URL || 'https://api.openai.com/v1') + '/realtime/calls';

export async function startVoice(request: Request, deps: Deps) {
  if (request.method !== 'POST') return fail(405, 'Use POST.');
  if (!sameOrigin(request)) return fail(403, 'Not allowed.');
  if (!voiceReady(deps)) return fail(503, 'Voice isn’t connected yet.', { code: 'not_configured' });
  const offer = await readText(request, 30_000);
  if (!offer?.startsWith('v=0') || !/^m=audio /m.test(offer)) return fail(400, 'The voice connection could not be prepared.');
  if (!await underLimit(deps, 'voice-' + visitor(deps), number(deps.env.ASSISTANT_VOICE_PER_VISITOR, 5))
    || !await underLimit(deps, 'voice', number(deps.env.ASSISTANT_VOICE_PER_DAY, 30))) {
    return fail(429, 'Voice has reached its limit for today. You can still type.', { code: 'limit' });
  }
  const conversation = await open(deps, new URL(request.url).searchParams.get('conversation'));
  const seconds = voiceSeconds(deps);
  const form = new FormData();
  form.set('sdp', offer);
  form.set('session', JSON.stringify({
    type: 'realtime',
    model: deps.env.ASSISTANT_VOICE_MODEL || 'gpt-realtime-2.1',
    instructions: instructions('voice', deps.now(), await load(deps, conversation.id)),
    output_modalities: ['audio'],
    max_output_tokens: 1200,
    audio: {
      input: {
        transcription: { model: deps.env.ASSISTANT_TRANSCRIBE_MODEL || 'gpt-transcribe', languages: ['en', 'hi'] },
        turn_detection: { type: 'semantic_vad', create_response: true, interrupt_response: true },
      },
      output: { voice: deps.env.ASSISTANT_VOICE_NAME || 'marin' },
    },
    tools: actions, tool_choice: 'auto',
  }));
  let response: Response;
  try {
    response = await deps.fetch(api(deps), {
      method: 'POST', body: form, signal: AbortSignal.timeout(15_000),
      headers: { authorization: 'Bearer ' + deps.env.ASSISTANT_OPENAI_API_KEY, 'openai-safety-identifier': visitor(deps) },
    });
  } catch { return fail(504, 'The voice service did not answer. You can keep typing.'); }
  const answer = await response.text();
  if (!response.ok || !answer.startsWith('v=0')) {
    console.error('voice', 'provider answered', response.status);
    return fail(502, 'The voice service could not start. You can keep typing.');
  }
  const call = response.headers.get('location')?.split('?')[0].split('/').pop() ?? '';
  // The browser ends the call on time. This record lets the server end it as well if the browser does not.
  if (call) await deps.store.set('calls/' + call, { endsAt: deps.now() + seconds * 1000 });
  return json({ sdp: answer, conversation: conversation.id, seconds, call, pass: call && sign(secret(deps), call) }, 201);
}

async function hangUp(deps: Deps, call: string) {
  await deps.fetch(`${api(deps)}/${encodeURIComponent(call)}/hangup`, {
    method: 'POST', headers: { authorization: 'Bearer ' + deps.env.ASSISTANT_OPENAI_API_KEY }, signal: AbortSignal.timeout(8000),
  }).catch(() => null);
  await deps.store.delete('calls/' + call);
}

export async function endVoice(request: Request, deps: Deps) {
  if (request.method !== 'POST') return fail(405, 'Use POST.');
  if (!sameOrigin(request)) return fail(403, 'Not allowed.');
  const body = await readJson(request, 2000);
  if (!body || typeof body.call !== 'string' || !voiceReady(deps) || !same(String(body.pass), sign(secret(deps), body.call))) return fail(403, 'Not allowed.');
  await hangUp(deps, body.call);
  return json({ ended: true });
}

// During a call the model’s actions reach the browser first. The browser passes them here to be checked.
export async function voiceAction(request: Request, deps: Deps) {
  if (request.method !== 'POST') return fail(405, 'Use POST.');
  if (!sameOrigin(request)) return fail(403, 'Not allowed.');
  const body = await readJson(request, 20_000);
  if (!body || !await load(deps, body.conversation)) return fail(400, 'Bad request.');
  const result = runAction(clip(String(body.name), 40), body.input);
  if (result.unresolved) await record(deps, body.conversation, [], result.unresolved);
  return json({ event: result.event ?? null, output: result.output });
}

export async function endOverdue(deps: Deps) {
  if (!voiceReady(deps)) return;
  for (const key of await deps.store.list('calls/')) {
    const call = await deps.store.get<{ endsAt: number }>(key);
    if (call && call.endsAt < deps.now()) await hangUp(deps, key.slice(6));
  }
}
