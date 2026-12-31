// Backend checks with a memory store and pretend providers. Nothing here contacts a real service.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { fakeDeps, ok, post, says, calls } from './fakes.mjs';
import { validate } from '../src/enquiry.ts';
import { facts, saved, savedAnswer } from '../src/knowledge.ts';
import { enquiry } from '../server/enquiries.ts';
import { deliver, retryDue } from '../server/notify.ts';
import { whatsappWebhook } from '../server/whatsapp.ts';
import { conversationEndpoint, record, sweep, open } from '../server/conversations.ts';
import { chat, instructions, runAction, status } from '../server/assistant.ts';
import { endOverdue, endVoice, startVoice, voiceAction } from '../server/voice.ts';
import { owner } from '../server/owner.ts';

const whatsapp = { WHATSAPP_ACCESS_TOKEN: 'wa-secret', WHATSAPP_PHONE_NUMBER_ID: '111', WHATSAPP_API_VERSION: 'v99.0', WHATSAPP_RECIPIENT: '+91 00000 00000', WHATSAPP_TEMPLATE_NAME: 'portfolio_alert', WHATSAPP_VERIFY_TOKEN: 'verify', WHATSAPP_APP_SECRET: 'app-secret' };
const email = { RESEND_API_KEY: 're-secret', NOTIFY_EMAIL_FROM: 'Portfolio <alerts@example.com>', NOTIFY_EMAIL_TO: 'owner@example.com' };
const working = { 'graph.facebook.com': () => ok({ messages: [{ id: 'wamid.1', message_status: 'accepted' }] }), 'api.resend.com': () => ok({ id: 'email-1' }) };
const client = { name: 'Asha Rao', email: 'asha@example.com', requirement: 'contract', description: 'Two Java engineers for a payments release.', skills: 'Java, Kafka', headcount: '2' };
const send = (values, more = {}) => post('/api/enquiry', { kind: 'client', submission: 'submission-0000000001', elapsed: 9000, values, ...more });
const alerts = async deps => Promise.all((await deps.store.list('alerts/')).map(key => deps.store.get(key)));

test('form rules: required answers, formats, other options and questions that no longer apply', () => {
  assert.deepEqual(Object.keys(validate('client', {}).errors), ['name', 'email', 'requirement', 'description']);
  assert.deepEqual(validate('client', client).errors, {});
  for (const bad of ['asha', 'asha@', 'a b@example.com', 'asha@example']) assert(validate('client', { ...client, email: bad }).errors.email, bad);
  assert(validate('client', { ...client, link: 'javascript:alert(1)' }).errors.link);
  assert.equal(validate('client', { ...client, link: 'example.com/brief' }).values.link, 'https://example.com/brief');
  assert(validate('client', { ...client, requirement: 'made-up' }).errors.requirement);
  assert.equal(validate('client', { ...client, requirement: 'website' }).values.skills, undefined, 'staffing answers are left out of a website enquiry');
  assert.deepEqual(validate('client', { ...client, requirement: 'other' }).errors, {});
  assert.equal(validate('client', { ...client, admin: 'yes' }).values.admin, undefined);
  assert(validate('client', { ...client, description: 'x'.repeat(3001) }).errors.description);
  const job = { name: 'Dev', email: 'dev@example.com', role: 'BD Manager' };
  assert(validate('career', job).errors.description, 'a description or a link is needed');
  assert.deepEqual(validate('career', { ...job, link: 'https://example.com/jd' }).errors, {});
});

test('an enquiry is saved, gets an ID and alerts both channels once', async () => {
  const deps = fakeDeps({ env: { ...whatsapp, ...email }, answers: working });
  const response = await enquiry(send(client), deps);
  assert.equal(response.status, 201);
  const { id, receivedAt } = await response.json();
  assert.match(id, /^CL-[0-9A-Z]{8}$/);
  assert.equal(receivedAt, '2026-12-31T10:00:00.000Z');
  await deps.settle();
  const saved = await deps.store.get('enquiries/' + id);
  assert.equal(saved.values.skills, 'Java, Kafka');
  assert.equal(saved.source, 'form');
  const again = await enquiry(send(client), deps);
  assert.equal(again.status, 200);
  assert.deepEqual([(await again.json()).id, (await deps.store.list('enquiries/')).length], [id, 1]);
  await deps.settle();
  assert.equal(deps.calls.length, 2, 'one WhatsApp request and one email');
  const [alert] = await alerts(deps);
  assert.equal(alert.category, 'Client enquiry');
  assert.deepEqual([alert.channels.whatsapp.status, alert.channels.email.status], ['accepted', 'accepted'], 'accepted is not called delivered');
  const message = deps.calls.find(c => c.url.includes('graph')).body;
  assert.equal(message.to, '910000000000');
  assert.equal(message.type, 'template');
  const texts = message.template.components[0].parameters.map(p => p.text);
  assert.equal(texts.length, 6);
  assert(texts.every(t => t && !/[\n\t]| {4}/.test(t)));
  assert(texts[2].includes('Java') && texts[3].includes('asha@example.com') && texts[4] === id && texts[5] === 'https://portfolio.test/owner?id=' + id);
});

test('double clicks at the same moment save one enquiry', async () => {
  const deps = fakeDeps({ env: email, answers: working });
  const results = await Promise.all(Array.from({ length: 5 }, () => enquiry(send(client), deps)));
  assert.equal(new Set(await Promise.all(results.map(async r => (await r.json()).id))).size, 1);
  await deps.settle();
  assert.equal((await deps.store.list('enquiries/')).length, 1);
  assert.equal(deps.calls.length, 1);
});

test('bad, foreign, oversized and automated requests are not saved', async () => {
  const deps = fakeDeps();
  const invalid = await enquiry(send({ ...client, email: 'nope' }), deps);
  assert.equal(invalid.status, 422);
  assert((await invalid.json()).errors.email);
  assert.equal((await enquiry(post('/api/enquiry', {}, { origin: 'https://evil.test' }), deps)).status, 403);
  assert.equal((await enquiry(send({ ...client, description: 'x'.repeat(30000) }), deps)).status, 400);
  assert.equal((await enquiry(send(client, { kind: '__proto__' }), deps)).status, 400);
  assert.equal((await enquiry(send(client, { website: 'http://spam.test' }), deps)).status, 201, 'bots get no hint');
  assert.equal((await enquiry(send(client, { elapsed: 40 }), deps)).status, 201);
  assert.equal((await deps.store.list('enquiries/')).length, 0);
});

test('a visitor cannot send unlimited enquiries', async () => {
  const deps = fakeDeps();
  const codes = [];
  for (let i = 0; i < 14; i++) codes.push((await enquiry(send(client, { submission: 'submission-number-' + i }), deps)).status);
  assert.deepEqual(codes, [...Array(12).fill(201), 429, 429]);
});

test('alerts survive provider failures: retry, email fallback, then an honest failed status', async () => {
  let up = false;
  const deps = fakeDeps({ env: { ...whatsapp, ...email }, answers: { ...working, 'graph.facebook.com': () => up ? ok({ messages: [{ id: 'wamid.2' }] }) : new Response('{}', { status: 503 }) } });
  assert.equal((await enquiry(send(client), deps)).status, 201, 'the visitor is not affected');
  await deps.settle();
  let [alert] = await alerts(deps);
  assert.deepEqual([alert.channels.whatsapp.status, alert.channels.whatsapp.attempts, alert.channels.email.status], ['queued', 1, 'accepted']);
  await retryDue(deps);
  assert.equal((await alerts(deps))[0].channels.whatsapp.attempts, 1, 'not before the wait is over');
  deps.clock += 61_000; up = true;
  await retryDue(deps);
  [alert] = await alerts(deps);
  assert.deepEqual([alert.channels.whatsapp.status, alert.channels.whatsapp.attempts], ['accepted', 2]);
  assert.equal(deps.calls.filter(c => c.url.includes('resend')).length, 1, 'the email is not repeated');

  const broken = fakeDeps({ env: whatsapp, answers: { 'graph.facebook.com': () => new Response('{}', { status: 500 }) } });
  await enquiry(send(client), broken); await broken.settle();
  for (let i = 0; i < 8; i++) { broken.clock += 7 * 36e5; await retryDue(broken); }
  const delivery = (await alerts(broken))[0].channels.whatsapp;
  assert.deepEqual([delivery.status, delivery.attempts], ['failed', 6]);

  const refused = fakeDeps({ env: whatsapp, answers: { 'graph.facebook.com': () => new Response(JSON.stringify({ error: { code: 132001 } }), { status: 404 }) } });
  await enquiry(send(client), refused); await refused.settle();
  assert.match((await alerts(refused))[0].channels.whatsapp.error, /132001/);
  assert.equal((await alerts(refused))[0].channels.whatsapp.status, 'failed', 'a missing template is not retried');
});

test('without credentials nothing is claimed, and alerts go out once a channel is added', async () => {
  const deps = fakeDeps({ answers: working });
  await enquiry(send(client), deps); await deps.settle();
  let [alert] = await alerts(deps);
  assert.deepEqual([alert.channels.whatsapp.status, alert.channels.email.status, deps.calls.length], ['not_configured', 'not_configured', 0]);
  Object.assign(deps.env, email);
  await retryDue(deps);
  [alert] = await alerts(deps);
  assert.deepEqual([alert.channels.whatsapp.status, alert.channels.email.status], ['not_configured', 'accepted']);
});

test('two workers cannot send the same alert twice', async () => {
  const deps = fakeDeps({ env: email, answers: { 'api.resend.com': async () => { await new Promise(r => setTimeout(r, 30)); return ok({ id: 'one' }); } } });
  await enquiry(send(client), deps);
  await new Promise(r => setTimeout(r, 5));
  const [key] = await deps.store.list('alerts/');
  await Promise.all([deliver(deps, key.slice(7)), retryDue(deps), deps.settle()]);
  assert.equal(deps.calls.length, 1);
});

test('WhatsApp reports need a valid signature and never move backwards', async () => {
  const deps = fakeDeps({ env: { ...whatsapp }, answers: working });
  await enquiry(send(client), deps); await deps.settle();
  const report = (status, extra = {}, secret = 'app-secret') => {
    const body = JSON.stringify({ entry: [{ changes: [{ value: { statuses: [{ id: 'wamid.1', status, ...extra }] } }] }] });
    return whatsappWebhook(post('/api/whatsapp', body, { 'x-hub-signature-256': 'sha256=' + createHmac('sha256', secret).update(body).digest('hex') }), deps);
  };
  const state = async () => (await alerts(deps))[0].channels.whatsapp.status;
  assert.equal((await report('delivered', {}, 'wrong')).status, 401);
  assert.equal(await state(), 'accepted');
  await report('delivered'); assert.equal(await state(), 'delivered');
  await report('sent'); assert.equal(await state(), 'delivered');
  await report('read'); assert.equal(await state(), 'read');
  await report('failed', { errors: [{ code: 131026 }] }); assert.equal(await state(), 'failed');
  const hello = token => whatsappWebhook(new Request('https://portfolio.test/api/whatsapp?hub.mode=subscribe&hub.challenge=42&hub.verify_token=' + token), deps);
  assert.equal(await (await hello('verify')).text(), '42');
  assert.equal((await hello('guess')).status, 403);
});

test('questions: one prompt alert, later ones grouped, repeats and small talk ignored', async () => {
  const deps = fakeDeps({ env: email, answers: working });
  const turn = (key, text, role = 'user') => ({ key, role, text, via: 'voice' });
  const first = await (await conversationEndpoint(post('/api/conversation', { turns: [turn('item-1', 'Do you staff Java teams?')] }), deps)).json();
  await deps.settle();
  assert.equal(deps.calls.length, 1);
  const add = async (...turns) => { await conversationEndpoint(post('/api/conversation', { conversation: first.conversation, turns }), deps); await deps.settle(); };
  await add(turn('item-1', 'Do you staff Java teams?'), turn('item-2', 'ok'), turn('item-3', 'do you staff JAVA teams'), turn('item-4', 'What about Kafka?'), turn('item-5', 'Yes, he can help.', 'assistant'));
  await add(turn('item-6', 'And how soon could they start?'));
  assert.equal(deps.calls.length, 1, 'still inside the quiet period');
  deps.clock += 4 * 60_000;
  await sweep(deps); await deps.settle();
  assert.equal(deps.calls.length, 2);
  assert.match(deps.calls[1].body.text, /What about Kafka\? \/ And how soon/);
  assert.equal(deps.calls[1].body.subject.startsWith('General question'), true);
  const conversation = await deps.store.get('conversations/' + first.conversation);
  assert.equal(conversation.turns.length, 6);
  deps.clock += 91 * 864e5;
  await sweep(deps);
  assert.equal(await deps.store.get('conversations/' + first.conversation), null, 'removed after 90 days');
});

test('text chat streams a grounded answer and keeps the conversation', async () => {
  const deps = fakeDeps({ env: { ASSISTANT_OPENAI_API_KEY: 'sk-private' }, answers: { '/responses': (_, n) => says(n === 1 ? 'He works at Ancilar Technologies.' : 'Since March 2026.') } });
  const ask = async (message, conversation) => {
    const response = await chat(post('/api/chat', { message, conversation, key: 'key-' + message.length }), deps);
    const text = await response.text(); await deps.settle();
    return { response, text, id: text.match(/"conversation":"([\w-]+)"/)[1] };
  };
  const one = await ask('Where does he work?');
  assert.match(one.text, /event: delta[\s\S]*event: done/);
  assert(!one.text.includes('sk-private'));
  const two = await ask('Since when?', one.id);
  assert.equal(two.id, one.id);
  const { body } = deps.calls[1];
  assert.deepEqual(body.input.map(i => i.content), ['Where does he work?', 'He works at Ancilar Technologies.', 'Since when?']);
  assert.equal(body.store, false);
  assert(body.instructions.includes(facts()));
  const stranger = await ask('Continue please', 'aaaaaaaaaaaaaaaaaaaaaa');
  assert.notEqual(stranger.id, one.id);
  assert.equal(deps.calls[2].body.input.length, 1, 'a new visitor sees nothing from another conversation');
});

test('an enquiry drafted in chat is checked and is not sent', async () => {
  const deps = fakeDeps({ env: { ASSISTANT_OPENAI_API_KEY: 'k' }, answers: { '/responses': (_, n) => n === 1
    ? calls('prepare_enquiry', { kind: 'client', client: { requirement: 'pod', description: 'Three engineers for a new app', email: 'not an email', role: 'x' } }) : says('Please check the card.') } });
  const text = await (await chat(post('/api/chat', { message: 'I need three engineers' }), deps)).text();
  const draft = JSON.parse(text.match(/event: draft\ndata: (.*)/)[1]);
  assert.deepEqual(draft, { kind: 'client', values: { requirement: 'pod', description: 'Three engineers for a new app' }, missing: ['your name', 'work email'] });
  assert.equal((await deps.store.list('enquiries/')).length, 0);
  const followUp = deps.calls[1].body.input;
  assert.equal(followUp.at(-1).type, 'function_call_output');
  assert.match(followUp.at(-1).output, /not been sent/);
  assert.equal(followUp.at(-3).type, 'reasoning', 'reasoning is returned with its call');
});

test('a question only Shashank can answer is saved and alerts him', async () => {
  const deps = fakeDeps({ env: { ASSISTANT_OPENAI_API_KEY: 'k', ...email }, answers: { ...working, '/responses': (_, n) => n === 1 ? calls('ask_shashank', { question: 'What is his notice period?' }) : says('I don’t know that, so I’ve passed it on.') } });
  const text = await (await chat(post('/api/chat', { message: 'What is his notice period?' }), deps)).text();
  await deps.settle();
  assert.match(text, /event: handoff/);
  const kinds = (await alerts(deps)).map(a => a.category);
  assert(kinds.includes('Human follow-up'), kinds.join());
});

test('assistant limits, errors and missing setup are reported plainly', async () => {
  const off = fakeDeps();
  assert.deepEqual(await status(off).json(), { text: false, voice: false, voiceSeconds: 300 });
  assert.equal((await (await chat(post('/api/chat', { message: 'Hello there' }), off)).json()).code, 'not_configured');
  assert.equal((await startVoice(post('/api/voice/start', 'v=0\r\nm=audio 9\r\n'), off)).status, 503);
  const deps = fakeDeps({ env: { ASSISTANT_OPENAI_API_KEY: 'k', ASSISTANT_MESSAGES_PER_VISITOR: '2' }, answers: { '/responses': () => new Response('no', { status: 500 }) } });
  assert.match(await (await chat(post('/api/chat', { message: 'One question' }), deps)).text(), /event: error/);
  await (await chat(post('/api/chat', { message: 'Two questions' }), deps)).text();
  assert.equal((await chat(post('/api/chat', { message: 'Three questions' }), deps)).status, 429);
  assert.equal((await chat(post('/api/chat', { message: 'x'.repeat(4001) }), deps)).status, 413);
  assert.equal(runAction('drop_tables', {}).event, undefined);
  assert.equal(runAction('show_section', { section: 'constructor' }).event, undefined);
});

test('voice: the key stays on the server, limits apply and calls are ended', async () => {
  const answers = {
    '/hangup': () => new Response(''),
    '/realtime/calls': () => new Response('v=0\r\nanswer', { status: 201, headers: { location: '/v1/realtime/calls/rtc_abc' } }),
  };
  const deps = fakeDeps({ env: { ASSISTANT_OPENAI_API_KEY: 'sk-private', ASSISTANT_VOICE_PER_VISITOR: '2' }, answers });
  const conversation = await open(deps, null);
  await record(deps, conversation.id, [{ key: 'turn-1', role: 'user', text: 'I need a Kafka engineer', via: 'text' }]);
  const start = () => startVoice(post('/api/voice/start?conversation=' + conversation.id, 'v=0\r\nm=audio 9 X\r\n', { 'content-type': 'application/sdp' }), deps);
  const response = await start(), raw = await response.text(), body = JSON.parse(raw);
  assert.equal(response.status, 201);
  assert(!raw.includes('sk-private'));
  assert.deepEqual([body.sdp, body.conversation, body.seconds, body.call], ['v=0\r\nanswer', conversation.id, 300, 'rtc_abc']);
  const session = JSON.parse(deps.calls[0].init.body.get('session'));
  assert.equal(session.audio.input.turn_detection.interrupt_response, true);
  assert.match(session.instructions, /Visitor: I need a Kafka engineer/, 'voice continues the typed conversation');
  const end = pass => endVoice(post('/api/voice/end', { call: 'rtc_abc', pass }), deps);
  assert.equal((await end('guess')).status, 403);
  assert.equal((await end(body.pass)).status, 200);
  assert(deps.calls.at(-1).url.endsWith('/rtc_abc/hangup'));
  await start();
  assert.equal((await start()).status, 429);
  deps.clock += 301_000;
  await endOverdue(deps);
  assert.equal((await deps.store.list('calls/')).length, 0, 'a call the browser left open is ended by the server');
  assert.equal((await startVoice(post('/api/voice/start', 'hello'), deps)).status, 400);
  const action = await (await voiceAction(post('/api/voice/action', { conversation: conversation.id, name: 'show_section', input: { section: 'career' } }), deps)).json();
  assert.deepEqual(action.event, ['section', { href: '#career', label: 'Career overview' }]);
});

test('the owner page needs the password, escapes content and can delete', async () => {
  const deps = fakeDeps({ env: { OWNER_PASSWORD: 'a long password' } });
  const { id } = await (await enquiry(send({ ...client, name: '<script>alert(1)</script>' }), deps)).json();
  await deps.settle();
  const get = (path, cookie = '') => owner(new Request('https://portfolio.test' + path, { headers: { cookie } }), deps);
  assert(!(await (await get('/owner?id=' + id)).text()).includes('asha@example.com'));
  const form = fields => new Request('https://portfolio.test/owner?id=' + id, { method: 'POST', body: new URLSearchParams(fields), headers: { origin: 'https://portfolio.test', ...(fields.cookie ? { cookie: fields.cookie } : {}) } });
  assert.equal((await owner(form({ do: 'sign-in', password: 'wrong' }), deps)).status, 401);
  assert.equal((await owner(form({ do: 'delete', id }), deps)).status, 401);
  const signed = await owner(form({ do: 'sign-in', password: 'a long password' }), deps);
  assert.match(signed.headers.get('set-cookie'), /HttpOnly; Secure; SameSite=Strict/);
  const cookie = signed.headers.get('set-cookie').split(';')[0];
  const html = await (await get('/owner?id=' + id, cookie)).text();
  assert(html.includes('asha@example.com') && html.includes('&lt;script&gt;') && !html.includes('<script>'));
  assert(html.includes('WhatsApp: not set up'));
  assert((await (await get('/owner', cookie)).text()).includes(id));
  assert(!(await (await get('/owner', 'owner=9999999999999.forged')).text()).includes(id));
  await owner(form({ do: 'delete', id, cookie }), deps);
  assert.equal(await deps.store.get('enquiries/' + id), null);
  assert.equal((await owner(new Request('https://portfolio.test/owner'), fakeDeps())).status, 503);
});

test('facts and saved answers stay inside what Shashank has supplied', () => {
  for (const fact of ['Ancilar Technologies', 'BestPeers Infosystem', 'August 2024 – March 2026', '2.5+ years', 'Technocrats Institute of Technology', 'Rising Star Award, 2026', 'He was not a speaker']) assert(facts().includes(fact), fact);
  for (const entry of saved) assert.equal(savedAnswer(entry.ask)?.ask, entry.ask, entry.ask);
  for (const question of ['What is your notice period?', 'How much does a Java developer cost?', 'What salary do you expect?', 'Who won the match?']) assert.equal(savedAnswer(question), null, question);
  assert.match(instructions('text', Date.now()), /Never state or guess prices/);
});
