// Assistant conversations. Text and voice write to the same record, so either can carry on from the other.
import { clip, fail, hash, json, number, oneLine, readJson, sameOrigin, token, underLimit, update, visitor, type Deps } from './core.ts';
import { raise } from './notify.ts';

export interface Turn { key: string; role: 'user' | 'assistant'; text: string; via: 'text' | 'voice'; at: number }
export interface Conversation {
  id: string;
  createdAt: number;
  updatedAt: number;
  turns: Turn[];
  questions: { text: string; hash: string; at: number; unresolved?: boolean }[];
  alerted: number; // How many of the questions the owner has been told about.
  batch: number;
  dueAt?: number;
}
const quiet = 3 * 60_000; // After the first alert, group further questions instead of sending one each.
export const keepDays = 90;
export const validId = (id: unknown): id is string => typeof id === 'string' && /^[\w-]{22}$/.test(id);

export async function load(deps: Deps, id: unknown) {
  return validId(id) ? deps.store.get<Conversation>('conversations/' + id) : null;
}
export async function open(deps: Deps, id: unknown): Promise<Conversation> {
  const found = await load(deps, id);
  if (found) return found;
  const now = deps.now();
  const fresh: Conversation = { id: token(16), createdAt: now, updatedAt: now, turns: [], questions: [], alerted: 0, batch: 0 };
  await deps.store.set('conversations/' + fresh.id, fresh);
  return fresh;
}

export async function record(deps: Deps, id: string, turns: Omit<Turn, 'at'>[], unresolved?: string) {
  const now = deps.now();
  const saved = await update<Conversation>(deps.store, 'conversations/' + id, conversation => {
    if (!conversation) return null;
    for (const turn of turns) {
      const text = clip(turn.text.trim(), 4000);
      if (!text || conversation.turns.some(t => t.key === turn.key)) continue; // Retries and repeated transcripts.
      conversation.turns.push({ ...turn, text, at: now });
      if (turn.role === 'user') ask(conversation, text, now);
    }
    if (unresolved) ask(conversation, clip(oneLine(unresolved), 600), now, true);
    conversation.turns = conversation.turns.slice(-80);
    conversation.updatedAt = now;
    return conversation;
  });
  if (saved) deps.later(announce(deps, id, Boolean(unresolved)));
  return saved;
}

function ask(conversation: Conversation, text: string, now: number, unresolved = false) {
  const plain = text.toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').trim();
  if (!unresolved && plain.length < 8) return; // "ok", "thanks", "yes"
  const fingerprint = hash((unresolved ? 'unresolved ' : '') + plain).slice(0, 16);
  if (conversation.questions.some(q => q.hash === fingerprint)) return;
  conversation.questions.push({ text: clip(oneLine(text), 600), hash: fingerprint, at: now, ...(unresolved ? { unresolved } : {}) });
  if (conversation.questions.length > 60) return;
  conversation.dueAt ??= conversation.alerted ? now + quiet : now;
}

// Tells the owner about questions not yet mentioned. The first one goes out at once, later ones are grouped.
export async function announce(deps: Deps, id: string, now = false) {
  let news: Conversation['questions'] = [], batch = 0;
  await update<Conversation>(deps.store, 'conversations/' + id, conversation => {
    news = [];
    if (!conversation) return null;
    const waiting = conversation.questions.slice(conversation.alerted);
    if (!waiting.length || (!now && (conversation.dueAt ?? 0) > deps.now())) return null;
    news = waiting;
    batch = conversation.batch += 1;
    conversation.alerted = conversation.questions.length;
    delete conversation.dueAt;
    return conversation;
  });
  if (!news.length) return;
  const unresolved = news.filter(q => q.unresolved);
  if (!unresolved.length && !await underLimit(deps, 'question-alerts', number(deps.env.QUESTION_ALERTS_PER_DAY, 60))) return;
  await raise(deps, {
    id: `${id}-${batch}`, category: unresolved.length ? 'Human follow-up' : 'General question',
    who: 'Anonymous visitor in the assistant', contact: '', reference: id, details: '/owner?id=' + id, urgent: unresolved.length > 0,
    summary: clip((unresolved.length ? unresolved : news).map(q => q.text).join(' / '), 480),
  });
}

// The browser reports finished voice transcripts and saved-answer questions here.
export async function conversationEndpoint(request: Request, deps: Deps) {
  if (request.method !== 'POST') return fail(405, 'Use POST.');
  if (!sameOrigin(request)) return fail(403, 'Not allowed.');
  const body = await readJson(request, 40_000);
  if (!body || !Array.isArray(body.turns) || body.turns.length > 20) return fail(400, 'Bad request.');
  const turns = body.turns.filter((t: any) => t && typeof t.text === 'string' && /^[\w-]{4,80}$/.test(t.key) && ['user', 'assistant'].includes(t.role))
    .map((t: any) => ({ key: t.key, role: t.role, text: t.text, via: t.via === 'voice' ? 'voice' as const : 'text' as const }));
  const known = await load(deps, body.conversation);
  if (!known && !await underLimit(deps, 'conversations-' + visitor(deps), 25)) return fail(429, 'Too many conversations today.');
  const conversation = known ?? await open(deps, null);
  await record(deps, conversation.id, turns, typeof body.unresolved === 'string' ? body.unresolved : undefined);
  return json({ conversation: conversation.id });
}

// Runs on a schedule: sends grouped questions and removes old conversations.
export async function sweep(deps: Deps) {
  const now = deps.now();
  for (const key of await deps.store.list('conversations/')) {
    const conversation = await deps.store.get<Conversation>(key);
    if (!conversation) continue;
    if (now - conversation.updatedAt > keepDays * 864e5) await deps.store.delete(key);
    else if (conversation.dueAt && conversation.dueAt <= now) await announce(deps, conversation.id);
  }
  const cutoff = new Date(now - 3 * 864e5).toISOString().slice(0, 10);
  for (const key of await deps.store.list('limits/')) if (key.split('/')[1] < cutoff) await deps.store.delete(key);
}
