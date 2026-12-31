// Stand-ins for storage and the outside services, shared by the backend tests and the local test server.
import { createHash } from 'node:crypto';

export function memoryStore() {
  const map = new Map();
  const etag = value => createHash('md5').update(value).digest('hex');
  return {
    map,
    async get(key) { return map.has(key) ? JSON.parse(map.get(key)) : null; },
    async getWithEtag(key) { return map.has(key) ? { data: JSON.parse(map.get(key)), etag: etag(map.get(key)) } : null; },
    async set(key, value) { map.set(key, JSON.stringify(value)); },
    async setNew(key, value) { if (map.has(key)) return false; map.set(key, JSON.stringify(value)); return true; },
    async setIf(key, value, tag) { if (!map.has(key) || etag(map.get(key)) !== tag) return false; map.set(key, JSON.stringify(value)); return true; },
    async list(prefix) { return [...map.keys()].filter(key => key.startsWith(prefix)); },
    async delete(key) { map.delete(key); },
  };
}

// Dependencies for a handler. `answers` maps part of an address to a function that returns a Response.
export function fakeDeps({ env = {}, answers = {}, now = Date.UTC(2026, 11, 31, 10), store = memoryStore(), ip = '203.0.113.7' } = {}) {
  const calls = [], work = [];
  const deps = {
    store, env, ip, origin: 'https://portfolio.test', clock: now, calls,
    now: () => deps.clock,
    later: promise => { work.push(promise.catch(error => { throw error; })); },
    async settle() { while (work.length) await work.shift(); },
    async fetch(url, init) {
      const call = { url: String(url), init, body: typeof init?.body === 'string' ? JSON.parse(init.body) : init?.body };
      calls.push(call);
      const match = Object.keys(answers).find(part => call.url.includes(part));
      if (!match) throw new TypeError('fetch failed');
      return answers[match](call, calls.filter(c => c.url.includes(match)).length);
    },
  };
  return deps;
}
export const post = (path, body, headers = {}) => new Request('https://portfolio.test' + path, {
  method: 'POST', body: typeof body === 'string' ? body : JSON.stringify(body),
  headers: { origin: 'https://portfolio.test', 'content-type': 'application/json', ...headers },
});
export const ok = body => new Response(JSON.stringify(body), { status: 200 });

// A provider event stream in the format of the Responses API.
export const stream = events => new Response(events.map(e => `event: ${e.type}\ndata: ${JSON.stringify(e)}\n\n`).join(''), { headers: { 'content-type': 'text/event-stream' } });
export const says = text => stream([
  ...text.match(/.{1,12}/gs).map(delta => ({ type: 'response.output_text.delta', delta })),
  { type: 'response.completed', response: { output: [{ type: 'message', role: 'assistant', content: [{ type: 'output_text', text }] }] } },
]);
export const calls = (name, args) => stream([{ type: 'response.completed', response: { output: [
  { type: 'reasoning', id: 'rs_1', encrypted_content: 'x', summary: [] },
  { type: 'function_call', id: 'fc_1', call_id: 'call_1', name, arguments: JSON.stringify(args) },
] } }]);
