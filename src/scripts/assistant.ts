// The assistant panel: one conversation that can be typed or spoken.
import { fields, type Kind } from '../enquiry';
import { fieldMarkup } from '../form-markup';
import { match } from '../match';
import { wireForm } from './enquiry-form';
import { VoiceCall, type VoiceState } from './voice';

interface Saved { ask: string; words: string[]; answer: string; href: string; label: string }
const panel = document.querySelector<HTMLDialogElement>('#assistant-panel')!;
const $ = <T extends HTMLElement = HTMLElement>(selector: string) => panel.querySelector<T>(selector)!;
const log = $('.log'), composer = $<HTMLFormElement>('.composer'), input = $<HTMLTextAreaElement>('.composer textarea');
const status = $('.call-status'), talk = $<HTMLButtonElement>('[data-talk]'), controls = $('.call-controls');
const muteButton = $<HTMLButtonElement>('[data-mute]'), quietButton = $<HTMLButtonElement>('[data-quiet]');
const data = JSON.parse(document.querySelector('#assistant-data')!.textContent!) as { saved: Saved[]; email: string; careerEmail: string };
const narrow = matchMedia('(max-width: 900px)');

let conversation = '', opener: HTMLElement | null = null, busy: AbortController | null = null, voice: VoiceCall | null = null, muted = false, count = 0;
let available: Promise<{ text: boolean; voice: boolean }> | null = null;

// Asked only once the visitor uses the assistant, never on page load.
function check() {
  return available ??= fetch('/api/assistant', { signal: AbortSignal.timeout(8000) }).then(r => r.ok ? r.json() : Promise.reject())
    .catch(() => { available = null; return { text: false, voice: false }; });
}

function open(from?: HTMLElement | null) {
  if (!panel.open) {
    opener = from ?? (document.activeElement as HTMLElement);
    // On small screens the panel covers the page, so it holds the focus. On large ones the page stays usable.
    if (narrow.matches) panel.showModal(); else panel.show();
    document.querySelectorAll('[data-ask]').forEach(el => el.setAttribute('aria-expanded', 'true'));
  }
  void check().then(({ text }) => { $('.saved-note').hidden = text; });
}
function close() {
  panel.close();
  document.querySelectorAll('[data-ask]').forEach(el => el.setAttribute('aria-expanded', 'false'));
  if (opener?.isConnected) opener.focus({ preventScroll: true });
}

// ---- Messages
const bubbles = new Map<string, HTMLElement>();
function bubble(role: 'user' | 'assistant', key: string, text = '') {
  let item = bubbles.get(key);
  if (!item) {
    item = document.createElement('div');
    item.className = 'message ' + role;
    item.innerHTML = `<span class="sr-only">${role === 'user' ? 'You' : 'Assistant'}: </span><p></p>`;
    bubbles.set(key, item);
    log.append(item);
  }
  item.querySelector('p')!.textContent = text;
  item.classList.toggle('waiting', !text);
  follow();
  return item;
}
let pinned: HTMLElement | null = null; // A card being read stays in view from its first line.
function follow() { log.scrollTop = pinned?.isConnected ? pinned.offsetTop - log.offsetTop - 14 : log.scrollHeight; }
function note(text: string) {
  const item = document.createElement('p');
  item.className = 'note';
  item.textContent = text;
  log.append(item);
  follow();
}
function sectionLink(href: string, label: string) {
  if (!document.querySelector(href) && location.pathname === '/') return;
  const link = document.createElement('a');
  link.className = 'chip';
  link.href = (location.pathname === '/' ? '' : '/') + href;
  link.textContent = label;
  link.addEventListener('click', () => { if (narrow.matches) { opener = null; close(); } });
  log.append(link);
  follow();
}

// A form the visitor can correct before anything is sent.
function card(kind: Kind, values: Record<string, string>, title: string, intro: string) {
  const scope = 'draft' + ++count, box = document.createElement('div');
  const show = fields[kind].filter(f => f.required || values[f.name] || (kind === 'question') || (kind === 'career' && f.name === 'description'));
  box.className = 'draft';
  box.innerHTML = `<form data-kind="${kind}" data-email="${kind === 'career' ? data.careerEmail : data.email}"><h3></h3><p class="intro"></p><div class="fields">${show.map(f => fieldMarkup(kind, f, scope)).join('')}</div>
    <div class="form-foot"><p class="form-status" role="status"></p><button class="button" type="submit">${kind === 'question' ? 'Send to Shashank' : 'Confirm and send'} </button></div></form>
    <div class="form-done" tabindex="-1" hidden><h3>${kind === 'question' ? 'Your question is saved' : 'Your enquiry is saved'}</h3><p>Reference: <span class="reference"></span></p><p class="intro">Received <span class="received"></span>.</p></div>`;
  box.querySelector('h3')!.textContent = title;
  box.querySelector('.intro')!.textContent = intro;
  log.append(box);
  const form = box.querySelector('form')!;
  wireForm(form, { source: 'assistant', conversation: () => conversation }).fill(values);
  pinned = box;
  follow();
}
function handle([name, detail]: [string, any]) {
  if (name === 'section') sectionLink(detail.href, detail.label);
  if (name === 'draft') card(detail.kind, detail.values, 'Check your enquiry', 'Nothing has been sent yet. Correct anything that’s wrong, then confirm.');
  if (name === 'handoff') card('question', { question: detail.question }, 'Ask Shashank directly', 'Add your email if you’d like a reply. Nothing on this card is sent until you press the button.');
}

// ---- Typing
async function ask(text: string) {
  text = text.trim();
  if (!text || busy) return;
  open();
  pinned = null;
  const key = 'm-' + crypto.randomUUID();
  bubble('user', key, text);
  input.value = '';
  grow();
  if (voice) { voice.type(text); keep([{ key, role: 'user', text, via: 'text' }]); return; }
  busy = new AbortController();
  composer.dataset.busy = 'true';
  try {
    if ((await check()).text) await live(text, key); else saved(text, key);
  } finally {
    busy = null;
    delete composer.dataset.busy;
  }
}

async function live(message: string, key: string) {
  const reply = key + '-a';
  bubble('assistant', reply);
  let answer = '', finished = false;
  const trouble = (text: string) => { if (!answer) bubbles.get(reply)?.remove(); note(text); };
  try {
    const response = await fetch('/api/chat', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ message, key, conversation }), signal: AbortSignal.any([busy!.signal, AbortSignal.timeout(75_000)]) });
    if (!response.ok || !response.body) {
      const body = await response.json().catch(() => null);
      return trouble(body?.error ?? 'The assistant didn’t answer. Please try again, or use the enquiry forms.');
    }
    const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
    for (let buffer = '';;) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += value;
      const parts = buffer.split('\n\n');
      buffer = parts.pop()!;
      for (const part of parts) {
        const name = part.match(/^event: (\w+)/)?.[1], detail = JSON.parse(part.slice(part.indexOf('data: ') + 6));
        if (name === 'meta') conversation = detail.conversation;
        else if (name === 'delta') { answer += detail.text; bubble('assistant', reply, answer.trim()); }
        else if (name === 'done') finished = true;
        else if (name === 'error') { finished = true; trouble(detail.message); }
        else if (name) handle([name, detail]);
      }
    }
    if (!answer) bubbles.get(reply)?.remove();
    if (!finished) note('The answer was cut off. Please ask again.');
  } catch {
    if (busy?.signal.aborted) trouble('Stopped.');
    else trouble('The connection was lost. Please try again, or use the enquiry forms.');
  }
}

// Prepared answers, clearly labelled, for when the live assistant isn’t connected.
function saved(question: string, key: string) {
  const best = match(question, data.saved);
  const turns = [{ key, role: 'user' as const, text: question, via: 'text' as const }];
  if (best) {
    bubble('assistant', key + '-a', best.answer).dataset.saved = 'Saved answer';
    sectionLink(best.href, best.label);
    keep([...turns, { key: key + '-a', role: 'assistant', text: best.answer, via: 'text' }]);
  } else {
    bubble('assistant', key + '-a', 'I don’t have a saved answer for that. You can send the question to Shashank.').dataset.saved = 'Saved answer';
    handle(['handoff', { question }]);
    keep(turns, question);
  }
}

// ---- Saving finished turns that did not pass through /api/chat
type Turn = { key: string; role: 'user' | 'assistant'; text: string; via: 'text' | 'voice' };
let queue: Promise<unknown> = Promise.resolve();
function keep(turns: Turn[], unresolved?: string) {
  turns = turns.filter(turn => turn.text);
  if (!turns.length) return;
  queue = queue.then(async () => {
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const response = await fetch('/api/conversation', { method: 'POST', keepalive: true, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ conversation, turns, unresolved }), signal: AbortSignal.timeout(10_000) });
        if (response.ok) { conversation = (await response.json()).conversation; return; }
        if (response.status < 500) return;
      } catch { /* Try again below. */ }
      await new Promise(done => setTimeout(done, 800 * 2 ** attempt));
    }
  });
}

// ---- Talking
const labels: Record<VoiceState, string> = { connecting: 'Connecting', listening: 'Listening', thinking: 'Working on it', speaking: 'Speaking', stopped: 'Call ended', error: 'Voice stopped' };
function show(state: VoiceState, message = '') {
  const active = state !== 'stopped' && state !== 'error';
  panel.dataset.call = active ? state : 'off';
  status.dataset.state = state;
  status.textContent = message && (state === 'stopped' || state === 'error') ? message : message || labels[state];
  status.hidden = false;
  // Hiding a focused button would drop the keyboard user back on the page, so focus moves to its counterpart.
  const held = panel.open && (talk === document.activeElement || controls.contains(document.activeElement));
  talk.hidden = active;
  controls.hidden = !active;
  if (held && !(active && controls.contains(document.activeElement))) (active ? $('[data-end]') : talk).focus({ preventScroll: true });
  quietButton.disabled = state !== 'speaking';
  document.querySelectorAll('.ask-button').forEach(el => el.classList.toggle('live', active));
  if (!active) voice = null;
}
async function startCall(from?: HTMLElement) {
  const wasOpen = panel.open;
  open(from);
  if (!wasOpen) talk.focus({ preventScroll: true });
  if (voice) return;
  if (!VoiceCall.supported()) return show('error', 'This browser can’t make voice calls. You can type instead.');
  const call = voice = new VoiceCall({
    state: (state, message) => { if (voice === call || state === 'stopped' || state === 'error') show(state, message); },
    userStarted: key => { pinned = null; bubble('user', key); },
    user(key, text) {
      const item = bubble('user', key, text || 'I couldn’t write that down.');
      if (text) keep([{ key, role: 'user', text, via: 'voice' }]); else item.classList.add('unheard');
    },
    assistant(key, text, finished) {
      bubble('assistant', key, text);
      if (finished) keep([{ key, role: 'assistant', text, via: 'voice' }]);
    },
    async action(name, value) {
      try {
        const response = await fetch('/api/voice/action', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ conversation, name, input: value }), signal: AbortSignal.timeout(10_000) });
        const body = await response.json();
        if (body.event) handle(body.event);
        return body.output ?? 'That didn’t work.';
      } catch { return 'That didn’t work. Ask the visitor to use the form on the page.'; }
    },
    conversation: id => { conversation = id; },
    needsTap(play) {
      const button = document.createElement('button');
      button.type = 'button'; button.className = 'chip'; button.textContent = 'Turn on sound';
      button.onclick = () => { play(); button.remove(); };
      log.append(button);
      follow();
    },
  });
  muted = false;
  muteButton.setAttribute('aria-pressed', 'false');
  show('connecting', 'Connecting');
  const ready = await check();
  if (voice !== call) return;
  if (!ready.voice) return show('error', 'Voice isn’t connected on this site yet. You can type instead.');
  await call.start(conversation);
}

// ---- Wiring
function grow() { input.style.height = 'auto'; input.style.height = Math.min(input.scrollHeight + 2, 150) + 'px'; }
input.addEventListener('input', grow);
input.addEventListener('keydown', event => { if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) { event.preventDefault(); composer.requestSubmit(); } });
composer.addEventListener('submit', event => { event.preventDefault(); void ask(input.value); });
document.querySelectorAll<HTMLElement>('[data-ask]').forEach(button => button.addEventListener('click', () => { if (panel.open) close(); else { open(button); input.focus(); } }));
document.querySelectorAll<HTMLFormElement>('[data-ask-form]').forEach(form => form.addEventListener('submit', event => {
  event.preventDefault();
  const field = form.elements.namedItem('question') as HTMLInputElement;
  if (!field.value.trim()) { field.focus(); return; }
  opener = field;
  const text = field.value;
  field.value = '';
  open(field);
  input.focus();
  void ask(text);
}));
document.querySelectorAll<HTMLElement>('[data-example]').forEach(button => button.addEventListener('click', () => { open(button); input.focus(); void ask(button.textContent!); }));
document.querySelectorAll<HTMLElement>('[data-talk]').forEach(button => button.addEventListener('click', () => void startCall(button)));
$('[data-close]').addEventListener('click', close);
$('[data-end]').addEventListener('click', () => voice?.stop());
quietButton.addEventListener('click', () => voice?.stopSpeaking());
muteButton.addEventListener('click', () => {
  muted = !muted;
  voice?.mute(muted);
  muteButton.setAttribute('aria-pressed', String(muted));
});
panel.addEventListener('cancel', event => { event.preventDefault(); close(); });
panel.addEventListener('keydown', event => { if (event.key === 'Escape') { event.preventDefault(); close(); } });
addEventListener('pagehide', () => voice?.stop());
