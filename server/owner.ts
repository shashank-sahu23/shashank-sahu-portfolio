// A private page for Shashank with every saved enquiry, conversation and alert.
// It needs OWNER_PASSWORD. Without it the page stays closed.
import { display, labelFor, type Kind } from '../src/enquiry.ts';
import { escapeHtml as h, fail, same, sameOrigin, sign, underLimit, visitor, type Deps } from './core.ts';
import type { Conversation } from './conversations.ts';
import type { Enquiry } from './enquiries.ts';
import { configured, requeue, type Alert } from './notify.ts';

const hours = 12;
const secret = ({ env }: Deps) => (env.SESSION_SECRET ?? '') + env.OWNER_PASSWORD;

function signedIn(request: Request, deps: Deps) {
  const cookie = request.headers.get('cookie')?.match(/(?:^|;\s*)owner=(\d+)\.([\w-]+)/);
  return Boolean(cookie && Number(cookie[1]) > deps.now() && same(cookie[2], sign(secret(deps), cookie[1])));
}

const page = (title: string, body: string, status = 200, headers: Record<string, string> = {}) => new Response(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${h(title)}</title><style>
body{margin:0 auto;padding:32px 20px 80px;max-width:860px;font:16px/1.55 system-ui,sans-serif;color:#22262c;background:#f6f2e8}
h1{font-size:28px;line-height:1.2}h2{font-size:19px;margin:36px 0 8px}a{color:#2c4a6b}p{margin:8px 0}
li{padding:14px 0;border-top:1px solid #d8cfbd}ul{padding:0;list-style:none}dl{display:grid;grid-template-columns:minmax(120px,190px) 1fr;gap:8px 20px}
dt{color:#555b63}dd{margin:0;white-space:pre-wrap;overflow-wrap:anywhere}small{color:#555b63}.you{font-weight:600}
input,button{font:inherit;padding:10px 14px;border:1px solid #8a8d92;border-radius:8px;background:#fff}button{cursor:pointer;background:#2c4a6b;color:#fff;border-color:#2c4a6b}
button.plain{background:#fff;color:#8c3a22;border-color:#8c3a22}form{display:inline-block;margin:6px 8px 0 0}
</style></head><body>${body}</body></html>`, { status, headers: {
  'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'x-frame-options': 'DENY', 'referrer-policy': 'same-origin',
  'content-security-policy': "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'", ...headers } });

const when = (at: number | string) => new Date(at).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' }) + ' IST';
const statusText = { queued: 'waiting to be sent', sending: 'being sent', not_configured: 'not set up', accepted: 'accepted by the provider, delivery not confirmed', held: 'held by WhatsApp for review', sent: 'sent', delivered: 'delivered', read: 'read', failed: 'failed' };
const delivery = (alert: Alert) => (['whatsapp', 'email'] as const).map(c =>
  `${c === 'whatsapp' ? 'WhatsApp' : 'Email'}: ${statusText[alert.channels[c].status]}${alert.channels[c].error ? ` (${h(alert.channels[c].error)})` : ''}`).join('<br>');

export async function owner(request: Request, deps: Deps) {
  if (!deps.env.OWNER_PASSWORD || deps.env.OWNER_PASSWORD.length < 12) return page('Not set up', '<h1>This page isn’t set up yet</h1><p>Add OWNER_PASSWORD (12 characters or more) to the site’s environment variables.</p>', 503);
  const url = new URL(request.url), id = url.searchParams.get('id') ?? '';
  const home = '/owner' + (/^[\w-]{6,40}$/.test(id) ? '?id=' + id : '');
  const secure = url.protocol === 'https:' ? ' Secure;' : '';
  if (request.method === 'POST') {
    if (!sameOrigin(request)) return fail(403, 'Not allowed.');
    const form = await request.formData().catch(() => new FormData());
    if (form.get('do') === 'sign-in') {
      if (!await underLimit(deps, 'owner-' + visitor(deps), 10)) return page('Try later', '<h1>Too many attempts</h1><p>Please try again tomorrow.</p>', 429);
      if (!same(String(form.get('password') ?? ''), deps.env.OWNER_PASSWORD)) return signIn(home, 'That password isn’t right.', 401);
      const until = String(deps.now() + hours * 36e5);
      return new Response(null, { status: 303, headers: { location: home, 'set-cookie': `owner=${until}.${sign(secret(deps), until)}; Path=/owner; HttpOnly;${secure} SameSite=Strict; Max-Age=${hours * 3600}` } });
    }
    if (!signedIn(request, deps)) return signIn(home, '', 401);
    const target = String(form.get('id') ?? '');
    if (/^[\w-]{6,40}$/.test(target)) {
      if (form.get('do') === 'resend') for (const key of await deps.store.list('alerts/' + target)) await requeue(deps, key.slice(7));
      if (form.get('do') === 'delete') {
        for (const key of await deps.store.list('alerts/' + target)) await deps.store.delete(key);
        await deps.store.delete('enquiries/' + target);
        await deps.store.delete('conversations/' + target);
        return new Response(null, { status: 303, headers: { location: '/owner' } });
      }
    }
    return new Response(null, { status: 303, headers: { location: home } });
  }
  if (!signedIn(request, deps)) return signIn(home);
  return id ? one(deps, id) : all(deps);
}

const signIn = (home: string, error = '', status = 200) => page('Sign in', `<h1>Enquiries and conversations</h1>${error && `<p role="alert"><b>${error}</b></p>`}
<form method="post" action="${h(home)}"><input type="hidden" name="do" value="sign-in"><p><label>Password<br><input type="password" name="password" autocomplete="current-password" required autofocus></label></p><button>Sign in</button></form>`, status);

async function all(deps: Deps) {
  const read = async <T,>(prefix: string) => (await Promise.all((await deps.store.list(prefix)).slice(-300).map(key => deps.store.get<T>(key)))).filter(Boolean) as T[];
  const enquiries = (await read<Enquiry>('enquiries/')).sort((a, b) => b.receivedAt.localeCompare(a.receivedAt));
  const conversations = (await read<Conversation>('conversations/')).filter(c => c.questions.length).sort((a, b) => b.updatedAt - a.updatedAt);
  const on = configured(deps.env);
  return page('Enquiries and conversations', `<h1>Enquiries and conversations</h1>
<p>Alerts by WhatsApp are ${on.whatsapp ? 'on' : 'not set up'}. Alerts by email are ${on.email ? 'on' : 'not set up'}.</p>
<h2>Enquiries (${enquiries.length})</h2><ul>${enquiries.map(e => `<li><a href="/owner?id=${h(e.id)}">${h(e.values.name || 'Anonymous')}${e.values.company ? ', ' + h(e.values.company) : ''}</a><br>${h(e.kind === 'client' ? display('client', 'requirement', e.values.requirement) : e.values.role || e.values.question)}<br><small>${h(e.id)}, ${when(e.receivedAt)}</small></li>`).join('') || '<li>None yet.</li>'}</ul>
<h2>Assistant conversations (${conversations.length})</h2><ul>${conversations.slice(0, 100).map(c => `<li><a href="/owner?id=${h(c.id)}">${h(c.questions[0].text)}</a>${c.questions.some(q => q.unresolved) ? ' <b>Needs your answer</b>' : ''}<br><small>${c.questions.length} question${c.questions.length > 1 ? 's' : ''}, ${when(c.updatedAt)}</small></li>`).join('') || '<li>None yet.</li>'}</ul>`);
}

async function one(deps: Deps, id: string) {
  const back = '<p><a href="/owner">All enquiries and conversations</a></p>';
  if (!/^[\w-]{6,40}$/.test(id)) return page('Not found', back + '<h1>Not found</h1>', 404);
  const alerts = (await Promise.all((await deps.store.list('alerts/' + id)).map(key => deps.store.get<Alert>(key)))).filter(Boolean) as Alert[];
  const tail = `<h2>Alerts</h2>${alerts.map(a => `<p>${delivery(a)}<br><small>${when(a.createdAt)}</small></p>`).join('') || '<p>None.</p>'}
<form method="post" action="/owner?id=${h(id)}"><input type="hidden" name="id" value="${h(id)}"><button name="do" value="resend">Try failed alerts again</button></form>
<form method="post" action="/owner"><input type="hidden" name="id" value="${h(id)}"><button class="plain" name="do" value="delete">Delete permanently</button></form>`;
  const enquiry = await deps.store.get<Enquiry>('enquiries/' + id);
  if (enquiry) return page(id, `${back}<h1>${h(enquiry.values.name || 'Question')}</h1><p>${h(id)}, ${when(enquiry.receivedAt)}, sent ${enquiry.source === 'assistant' ? 'through the assistant' : 'with the form'}</p>
<dl>${Object.entries(enquiry.values).map(([name, value]) => `<dt>${h(labelFor(enquiry.kind as Kind, name))}</dt><dd>${h(display(enquiry.kind, name, value))}</dd>`).join('')}</dl>
${enquiry.conversation ? `<p><a href="/owner?id=${h(enquiry.conversation)}">Read the conversation</a></p>` : ''}${tail}`);
  const conversation = await deps.store.get<Conversation>('conversations/' + id);
  if (conversation) return page('Conversation', `${back}<h1>Conversation</h1><p>${when(conversation.createdAt)}</p>
${conversation.questions.some(q => q.unresolved) ? `<h2>Needs your answer</h2><ul>${conversation.questions.filter(q => q.unresolved).map(q => `<li>${h(q.text)}</li>`).join('')}</ul>` : ''}
<h2>Transcript</h2><ul>${conversation.turns.map(t => `<li><span class="you">${t.role === 'user' ? 'Visitor' : 'Assistant'}</span>${t.via === 'voice' ? ' <small>by voice</small>' : ''}<br>${h(t.text)}</li>`).join('')}</ul>${tail}`);
  return page('Not found', back + '<h1>Not found</h1><p>It may have been deleted.</p>', 404);
}
