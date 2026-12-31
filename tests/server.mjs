// Serves dist/ with the real backend handlers, storage in memory and pretend providers.
// Use it to try the forms and the assistant without any account: npm run preview:full
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { calls, memoryStore, ok, says } from './fakes.mjs';
import { enquiry } from '../server/enquiries.ts';
import { conversationEndpoint } from '../server/conversations.ts';
import { chat, status } from '../server/assistant.ts';
import { endVoice, startVoice, voiceAction } from '../server/voice.ts';
import { owner } from '../server/owner.ts';

const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.pdf': 'application/pdf', '.txt': 'text/plain' };
const routes = {
  '/api/enquiry': enquiry, '/api/chat': chat, '/api/assistant': (_, deps) => status(deps), '/api/conversation': conversationEndpoint,
  '/api/voice/start': startVoice, '/api/voice/end': endVoice, '/api/voice/action': voiceAction, '/owner': owner,
};

export function start({ port = 3000, env = {}, answers = {}, root = 'dist' } = {}) {
  const store = memoryStore(), sent = [];
  const fakeFetch = async (url, init) => {
    const call = { url: String(url), init, body: typeof init?.body === 'string' ? JSON.parse(init.body) : init?.body };
    sent.push(call);
    const match = Object.keys(answers).find(part => call.url.includes(part));
    if (!match) throw new TypeError('fetch failed');
    return answers[match](call, sent.filter(c => c.url.includes(match)).length);
  };
  const server = createServer(async (req, res) => {
    const url = new URL(req.url, `http://${req.headers.host}`);
    try {
      const handler = routes[url.pathname];
      if (handler) {
        const chunks = [];
        for await (const chunk of req) chunks.push(chunk);
        const request = new Request(url, { method: req.method, headers: req.headers, ...(chunks.length ? { body: Buffer.concat(chunks) } : {}) });
        const response = await handler(request, { store, env, fetch: fakeFetch, now: Date.now, origin: url.origin, ip: '127.0.0.1', later: work => work.catch(console.error) });
        res.writeHead(response.status, Object.fromEntries(response.headers));
        if (response.body) for await (const chunk of response.body) res.write(chunk);
        return res.end();
      }
      let path = normalize(url.pathname);
      if (path.endsWith('/')) path += 'index.html';
      else if (!extname(path)) { res.writeHead(301, { location: path + '/' }); return res.end(); }
      const file = await readFile(join(root, path));
      res.writeHead(200, { 'content-type': types[extname(path)] ?? 'application/octet-stream' });
      res.end(file);
    } catch (error) {
      if (error.code !== 'ENOENT') console.error(url.pathname, error);
      if (!res.headersSent) res.writeHead(error.code === 'ENOENT' ? 404 : 500);
      res.end();
    }
  });
  return new Promise(done => server.listen(port, '127.0.0.1', () => done({ server, store, sent, env, answers, origin: 'http://127.0.0.1:' + port })));
}

if (process.argv[1] === import.meta.filename) {
  const demo = process.argv.includes('--demo'); // Pretend answers, to try the live chat layout without a key.
  const { origin } = await start({
    port: Number(process.env.PORT ?? 3000), env: { OWNER_PASSWORD: 'local preview only', ...(demo ? { ASSISTANT_OPENAI_API_KEY: 'pretend' } : {}) },
    answers: { '/responses': (call, n) => /enquiry|need|hire/i.test(call.body.input.at(-1).content ?? '') ? calls('prepare_enquiry', { kind: 'client', client: { requirement: 'contract', description: call.body.input.at(-1).content } }) : says('This is a pretend answer from the local test server. ' + (n % 2 ? 'Nothing was sent to an AI provider.' : 'Ask something else to see another one.')), 'api.resend.com': () => ok({ id: 'local' }) },
  });
  console.log('Full preview with pretend providers on ' + origin);
}
