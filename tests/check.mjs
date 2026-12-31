// Browser checks against the built site with the real backend handlers, storage in memory and pretend providers.
// Voice uses real WebRTC between two pages of the same browser. No outside service is contacted.
import { strict as assert } from 'node:assert';
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { chromium } from 'playwright';
import { AxeBuilder } from '@axe-core/playwright';
import { start } from './server.mjs';
import { calls, ok, says } from './fakes.mjs';
import { career, clients, credentials, event, experience, growth, highlights, links, markets, models, pillars, process as steps, profile, recognition, services, skills, stakeholders, stories, summitGallery, summitTakeaways, tools, vendorChecks } from '../src/profile.ts';

const executablePath = process.env.CHROME_PATH || ['/usr/bin/chromium', '/usr/bin/google-chrome'].find(existsSync);
const browser = await chromium.launch({ executablePath, args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--autoplay-policy=no-user-gesture-required', '--disable-features=WebRtcHideLocalIpsWithMdns'] });
const site = await start({ port: Number(process.env.PORT ?? 3100) });
const { origin } = site;
const problems = [];
const expected = new Set(); // Server answers a test provokes on purpose.
const watch = page => {
  page.on('pageerror', e => problems.push('script: ' + e.message));
  page.on('response', r => { if (r.status() >= 400 && !expected.has(r.status() + new URL(r.url()).pathname)) problems.push(r.status() + ' ' + r.url()); });
  page.setDefaultTimeout(12_000);
};
const audit = async (page, label, scope) => {
  let builder = new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']);
  if (scope) builder = builder.include(scope);
  for (const v of (await builder.analyze()).violations) problems.push(`${label}: ${v.id} ${v.nodes.map(n => n.target + ' ' + n.any.map(a => a.message).join('; ')).slice(0, 4).join(' | ')}`);
};
const settle = page => page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done))));
const done = text => console.log('✔ ' + text);

try {
  const context = await browser.newContext({ reducedMotion: 'reduce', acceptDownloads: true, viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  watch(page);
  const requests = [];
  page.on('request', r => requests.push(new URL(r.url()).pathname));
  await page.goto(origin, { waitUntil: 'load' });
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([...document.images].filter(i => i.getAttribute('src')).map(i => { i.loading = 'eager'; return i.decode(); }));
  });
  assert(!requests.some(path => path.startsWith('/api')), 'opening the page starts no session and calls no backend');

  // ---- Content that must be visible without a click
  assert.equal(await page.locator('h1').count(), 1);
  const hidden = await page.evaluate(() => [...document.querySelectorAll('main :is(h2,h3,h4,p,dt,dd,li)')].filter(el => {
    if (el.closest('[hidden],.sr-only,noscript') || !el.textContent.trim()) return false;
    const s = getComputedStyle(el), r = el.getBoundingClientRect();
    return s.visibility === 'hidden' || Number(s.opacity) < .9 || r.width === 0 || r.height === 0;
  }).map(el => el.className + ': ' + el.textContent.slice(0, 60)));
  assert.deepEqual(hidden, [], 'nothing waits behind a click');
  assert.equal(await page.locator('main :is(details,[role=tab],[role=tabpanel])').count(), 0);
  const text = (await page.locator('main').innerText()).replace(/\s+/g, ' ');
  const items = [
    ...services.build.items, ...services.staff.items].flatMap(i => [i.name, i.copy]).concat(
    steps.flatMap(s => [s.step, s.copy]), Object.values(pillars).flatMap(p => [p.name, p.copy]), stakeholders.flatMap(s => [s.asks, s.settles]),
    models.map(m => m.how), vendorChecks, highlights.flatMap(h => [h.title, h.need, h.part, h.result]), growth.flatMap(g => [g.step, g.copy]),
    career.strengths.flatMap(s => [s.name, s.copy]), career.about, experience.flatMap(j => [j.role, j.company, j.dates, ...j.details]),
    [credentials.degree, credentials.school, credentials.years, recognition.title, '2.5+ years'], event.text, summitTakeaways.map(t => t.copy), stories.map(s => s.body),
    skills.flatMap(g => g.items.map(i => i.label ?? i)), tools.flatMap(g => g.items.map(t => t.name)));
  for (const item of items) assert(text.includes(item.replace(/\s+/g, ' ')), 'missing: ' + item);
  for (const word of ['Enterprise clients', '2+ Years', 'number one', 'world-class']) assert(!text.includes(word), word);
  assert.equal(await page.locator('.known img').count(), clients.length);
  assert(await page.evaluate(() => [...document.images].filter(i => i.getAttribute('src')).every(i => i.complete && i.naturalWidth > 0)));
  done('All content is in the page flow, and every image loads');

  // ---- Destinations
  const hrefs = await page.locator('a').evaluateAll(as => as.map(a => a.getAttribute('href')));
  for (const url of [links.business, links.career, links.meeting, links.businessChat, links.careerChat, links.call, links.email, profile.linkedin, profile.resume, event.url, event.page, '#client-enquiry', '#career-enquiry', '#deep-dive', ...clients.map(c => c.url), ...experience.map(j => j.url)]) assert(hrefs.includes(url), url);
  for (const hash of new Set(hrefs.filter(h => h.startsWith('#')))) assert.equal(await page.locator(hash).count(), 1, hash);
  for (const a of await page.locator('a[target=_blank]').all()) {
    assert.match(await a.getAttribute('rel'), /noopener/);
    assert.match(await a.textContent(), /opens in a new tab/);
  }
  for (const id of ['home', 'about', 'enterprise', 'expertise', 'experience', 'stories', 'contact', 'clients', 'career', 'skills', 'deep-dive']) {
    await page.goto(origin + '/#' + id);
    await settle(page);
    const top = await page.evaluate(id => document.getElementById(id).getBoundingClientRect().top, id);
    if (id !== 'home') assert(Math.abs(top - 76) < 4 || id === 'contact', `${id} lands under the header (${top})`);
  }
  assert.equal(await page.evaluate(() => document.getElementById('enterprise').closest('section').id), 'clients');
  const [download] = await Promise.all([page.waitForEvent('download'), page.locator('a[download]').first().click()]);
  assert.deepEqual(await readFile(await download.path()), await readFile('public' + profile.resume));
  done('Links, old and new anchors and the résumé download work');

  // ---- Market times
  // Fixed moments: early and late in a minute, and on both sides of a clock change in New York and Sydney.
  for (const moment of ['2026-07-15T10:20:05Z', '2026-07-15T10:20:55Z', '2027-01-04T23:59:45Z', '2027-03-14T06:59:40Z', '2027-03-14T07:00:40Z', '2027-04-03T16:30:50Z']) {
    const timed = await browser.newPage({ reducedMotion: 'reduce' });
    await timed.clock.setFixedTime(new Date(moment));
    await timed.goto(origin);
    const shown = await timed.locator('.markets .time').allTextContents();
    for (const [i, market] of markets.entries()) {
      const clock = new Intl.DateTimeFormat('en-US', { timeZone: market.zone, hour: 'numeric', minute: '2-digit' }).format(new Date(moment)).replace(/\s/g, ' ').toLowerCase();
      assert.equal(shown[i].replace(/\s/g, ' '), clock, `${market.name} at ${moment}`);
    }
    await timed.close();
  }
  for (const [i, market] of markets.entries()) assert.equal(await page.locator('.markets li').nth(i).locator('img').count(), market.flag ? 1 : 0, 'no national flag for a region');
  done('Local times match each time zone, late in the minute and across clock changes');

  // ---- Layout from small phones to ultrawide screens
  for (const [width, height] of [[320, 700], [344, 882], [360, 780], [390, 844], [430, 932], [560, 900], [600, 960], [620, 900], [700, 900], [768, 1024], [820, 1180], [860, 900], [861, 900], [900, 900], [1020, 900], [1021, 900], [1100, 900], [1101, 900], [1280, 800], [1366, 768], [1440, 900], [1700, 1000], [1920, 1080], [2560, 1440], [3440, 1440], [844, 390], [932, 430]]) {
    await page.setViewportSize({ width, height });
    await settle(page);
    const wrong = await page.evaluate(() => {
      const issues = [];
      if (document.documentElement.scrollWidth > innerWidth) issues.push('page scrolls sideways by ' + (document.documentElement.scrollWidth - innerWidth));
      for (const el of document.querySelectorAll('main :is(h1,h2,h3,h4,p,dt,dd,a,button,label,input,select,textarea,img),header :is(a,button),footer a')) {
        if (el.closest('[hidden],.sr-only,.trap,.picture,noscript,svg') || el.matches('.sr-only')) continue;
        const r = el.getBoundingClientRect();
        if (!r.width) continue;
        if (r.left < -1 || r.right > innerWidth + 1) issues.push('off screen: ' + el.tagName + ' ' + el.textContent.slice(0, 40));
        if (el.matches('h1,h2,h3,h4,p,dt,dd,a,button') && el.scrollWidth > el.clientWidth + 2 && getComputedStyle(el).display !== 'inline') issues.push('text overflows: ' + el.textContent.slice(0, 40));
        if (el.matches('.button,.menu-toggle,.ask-button,input,select,textarea,[data-example]') && r.height < 43.5) issues.push('small target: ' + el.textContent.slice(0, 40));
      }
      for (const p of document.querySelectorAll('main p')) if (parseFloat(getComputedStyle(p).fontSize) < 14) issues.push('small text: ' + p.textContent.slice(0, 40));
      for (const p of document.querySelectorAll('main :is(.lead,.text,dd,.note p)')) if (p.getBoundingClientRect().width / parseFloat(getComputedStyle(p).fontSize) > 50) issues.push('long line: ' + p.textContent.slice(0, 40));
      return issues.slice(0, 6);
    });
    for (const issue of wrong) problems.push(`${width}x${height} ${issue}`);
  }
  await page.setViewportSize({ width: 640, height: 450 }); // 1280 px wide at 200% zoom. 320 px above matches 400%.
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  done('27 window sizes from 320 to 3440 px, portrait and landscape');

  // ---- Header and menu
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(origin);
  const toggle = page.locator('.menu-toggle'), nav = page.locator('#navigation');
  assert(!await nav.isVisible());
  await toggle.focus(); await page.keyboard.press('Enter');
  assert.equal(await toggle.getAttribute('aria-expanded'), 'true');
  await page.keyboard.press('Escape');
  assert(!await nav.isVisible());
  assert(await toggle.evaluate(el => el === document.activeElement));
  await toggle.click();
  await nav.getByRole('link', { name: 'Career' }).click();
  await page.waitForURL('**/#career');
  assert(!await nav.isVisible());
  await settle(page);
  assert.equal(await nav.locator('[aria-current]').textContent(), 'Career');
  for (const [hash, label] of [['about', 'About'], ['experience', 'Career'], ['contact', 'Contact']]) {
    await page.goto(origin + '/#' + hash);
    await settle(page);
    assert.equal(await nav.locator('[aria-current]').textContent(), label);
  }
  done('Navigation works with keyboard and touch sizes');

  // ---- Client form
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(origin + '/#client-enquiry');
  const client = page.locator('#client-enquiry form'), field = name => client.locator(`[name=${name}]`);
  const submit = client.getByRole('button', { name: /Send business enquiry/ });
  await submit.click();
  assert.equal(await client.locator('[aria-invalid]').count(), 4);
  assert(await field('name').evaluate(el => el === document.activeElement), 'focus moves to the first problem');
  await field('email').fill('asha@');
  await field('email').blur();
  assert.match(await client.locator('#client-email-error').innerText(), /name@company\.com/);
  await field('name').fill('Asha Rao'); await field('email').fill('asha@example.com');
  await field('requirement').selectOption('contract');
  assert(await field('skills').isVisible() && !await field('platform').isVisible());
  await field('skills').fill('Java, Kafka');
  await field('requirement').selectOption('mobile');
  assert(!await field('skills').isVisible() && await field('platform').isVisible());
  await field('requirement').selectOption('contract');
  assert.equal(await field('skills').inputValue(), 'Java, Kafka', 'answers survive a change of mind');
  await field('description').fill('Two Java engineers for a payments release in March.');
  assert.equal(await client.locator('.form-status').innerText(), '', 'the summary goes once every answer is fixed');
  await page.waitForTimeout(2100);
  // The connection drops after the server has saved the enquiry. A retry must not save it twice.
  let attempts = 0;
  await page.route('**/api/enquiry', async route => { attempts++; if (attempts === 1) { await route.fetch(); await route.abort(); } else { await new Promise(r => setTimeout(r, 250)); await route.continue(); } });
  await submit.click();
  await client.locator('.form-status', { hasText: 'couldn’t confirm' }).waitFor();
  assert.equal(await field('description').inputValue(), 'Two Java engineers for a payments release in March.');
  assert.equal(await client.locator('.form-status a').getAttribute('href'), links.business);
  await submit.dblclick();
  const receipt = page.locator('#client-enquiry .form-done');
  await receipt.waitFor();
  assert.equal(attempts, 2, 'a double click sends once');
  const reference = await receipt.locator('.reference').innerText();
  const saved = async () => Promise.all((await site.store.list('enquiries/')).map(key => site.store.get(key)));
  assert.deepEqual((await saved()).map(e => [e.id, e.kind, e.source, e.values.skills, e.values.platform]), [[reference, 'client', 'form', 'Java, Kafka', undefined]]);
  assert(await receipt.evaluate(el => el === document.activeElement));
  await page.unroute('**/api/enquiry');
  await receipt.getByRole('button', { name: 'Write another' }).click();
  assert.equal(await field('name').inputValue(), '');
  done('Client form: messages, contextual questions, dropped connection, retry and double click');

  // ---- Career form
  const job = page.locator('#career-enquiry form');
  await job.locator('[name=name]').fill('Dev Mehta'); await job.locator('[name=email]').fill('dev@example.com'); await job.locator('[name=role]').fill('Business Development Manager');
  await job.getByRole('button', { name: /Share career opportunity/ }).click();
  assert.match(await job.locator('#career-description-error').innerText(), /add a link/);
  await job.locator('[name=link]').fill('example.com/jd');
  await job.getByRole('button', { name: /Share career opportunity/ }).click();
  await page.locator('#career-enquiry .form-done').waitFor();
  const opportunity = (await saved()).find(e => e.kind === 'career');
  assert.match(opportunity.id, /^CR-/);
  assert.equal(opportunity.values.link, 'https://example.com/jd');
  // A mistake only the server notices still appears beside its field.
  expected.add('422/api/enquiry');
  await page.route('**/api/enquiry', route => route.fulfill({ status: 422, json: { error: 'Please check the highlighted answers.', errors: { email: 'This address was refused.' } } }));
  await field('name').fill('A'); await field('email').fill('a@example.com'); await field('requirement').selectOption('other'); await field('description').fill('Something unusual');
  await submit.click();
  await client.locator('#client-email-error', { hasText: 'This address was refused.' }).waitFor();
  await page.unroute('**/api/enquiry');
  done('Career form and server-side validation messages');

  // ---- Assistant without a provider: saved answers and handoff
  await page.goto(origin);
  await page.locator('#ask-input').fill('Do you staff dedicated teams?');
  await page.locator('#ask-input').press('Enter');
  const panel = page.locator('#assistant-panel'), log = panel.locator('.log');
  await log.getByText('A dedicated team or pod works only on your backlog', { exact: false }).waitFor();
  assert(await panel.locator('.saved-note').isVisible(), 'saved answers are labelled');
  assert.equal(await log.locator('.message.assistant').last().getAttribute('data-saved'), 'Saved answer');
  await panel.locator('#assistant-input').fill('What is his notice period?');
  await panel.locator('#assistant-input').press('Enter');
  const handoff = log.locator('.draft').last();
  await handoff.waitFor();
  assert.equal(await handoff.locator('[name=question]').inputValue(), 'What is his notice period?');
  await audit(page, 'assistant with handoff', '#assistant-panel');
  await handoff.locator('[name=email]').fill('visitor@example.com');
  await page.waitForTimeout(2100);
  await handoff.getByRole('button', { name: 'Send to Shashank' }).click();
  await log.getByText('Your question is saved').waitFor();
  const question = (await saved()).find(e => e.kind === 'question');
  assert.deepEqual([question.source, question.values.email], ['assistant', 'visitor@example.com']);
  await panel.locator('[data-talk]').click();
  await panel.getByText('Voice isn’t connected on this site yet', { exact: false }).waitFor();
  await page.keyboard.press('Escape');
  assert(!await panel.isVisible());
  await page.waitForTimeout(300);
  const asked = (await Promise.all((await site.store.list('conversations/')).map(k => site.store.get(k)))).flatMap(c => c.questions);
  assert(asked.some(q => q.unresolved && q.text === 'What is his notice period?'));
  done('Saved answers, handoff to Shashank and an honest voice message');

  // ---- Live text with a pretend provider
  site.env.ASSISTANT_OPENAI_API_KEY = 'pretend';
  site.answers['/responses'] = call => {
    const last = call.body.input.at(-1);
    if (last.type === 'function_call_output') return says('I’ve put a card on the screen. Please check it.');
    return /need/.test(last.content) ? calls('prepare_enquiry', { kind: 'client', client: { requirement: 'c2h', description: 'A data engineer, contract-to-hire', name: 'Mira' } }) : says('He joined Ancilar Technologies in March 2026.');
  };
  await page.goto(origin);
  await page.locator('.masthead [data-ask]').click();
  const box = panel.locator('#assistant-input');
  assert(await box.evaluate(el => el === document.activeElement));
  await box.fill('When did he join Ancilar?'); await box.press('Enter');
  await log.getByText('He joined Ancilar Technologies in March 2026.').waitFor();
  assert(!await panel.locator('.saved-note').isVisible());
  await box.fill('I need a data engineer'); await box.press('Enter');
  const draft = log.locator('.draft').last();
  await draft.waitFor();
  assert.equal(await draft.locator('[name=requirement]').inputValue(), 'c2h');
  const before = (await saved()).length;
  await page.waitForTimeout(2100);
  await draft.getByRole('button', { name: 'Confirm and send' }).click();
  assert.match(await draft.locator('.form-status').innerText(), /needs a change/);
  assert.equal((await saved()).length, before, 'nothing is sent until the visitor has checked it');
  await draft.locator('[name=email]').fill('mira@example.com');
  await draft.getByRole('button', { name: 'Confirm and send' }).click();
  await draft.getByText('Your enquiry is saved').waitFor();
  assert((await saved()).some(e => e.values.name === 'Mira' && e.source === 'assistant' && e.conversation));
  site.answers['/responses'] = () => new Response('', { status: 500 });
  await box.fill('One more question please'); await box.press('Enter');
  await log.getByText('couldn’t finish that answer', { exact: false }).waitFor();
  done('Live text: streaming, a draft to confirm and a provider failure');

  // ---- Live voice. The second page plays the provider: it answers the call, sends sound and events.
  site.answers['/responses'] = () => says('Yes, by typing too.');
  const provider = await context.newPage();
  await provider.goto(origin + '/licenses/lucide.txt');
  const answerCall = offer => provider.evaluate(async sdp => {
    const peer = window.peer = new RTCPeerConnection();
    window.received = []; window.sound = 0;
    peer.ondatachannel = ({ channel }) => { window.channel = channel; channel.onmessage = e => window.received.push(JSON.parse(e.data)); };
    peer.ontrack = ({ track }) => { window.incoming = track; };
    const audio = new AudioContext(), tone = audio.createOscillator(), out = audio.createMediaStreamDestination();
    tone.connect(out); tone.start();
    peer.addTrack(out.stream.getAudioTracks()[0], out.stream);
    await peer.setRemoteDescription({ type: 'offer', sdp });
    await peer.setLocalDescription(await peer.createAnswer());
    if (peer.iceGatheringState !== 'complete') await new Promise(done => { peer.onicegatheringstatechange = () => peer.iceGatheringState === 'complete' && done(); });
    return peer.localDescription.sdp;
  }, offer);
  site.answers['/hangup'] = () => new Response('');
  site.answers['/realtime/calls'] = async call => new Response(await answerCall(call.body.get('sdp')), { status: 201, headers: { location: '/v1/realtime/calls/rtc_test' } });
  // This provider gathers its addresses first. The visitor’s addresses reach it once the offer includes them.
  await page.addInitScript(() => {
    const create = RTCPeerConnection.prototype.setLocalDescription;
    RTCPeerConnection.prototype.setLocalDescription = async function (d) {
      await create.call(this, d);
      if (this.iceGatheringState !== 'complete') await new Promise(done => this.addEventListener('icegatheringstatechange', () => this.iceGatheringState === 'complete' && done()));
    };
    window.tracks = [];
    const get = MediaDevices.prototype.getUserMedia;
    MediaDevices.prototype.getUserMedia = async function (...a) { const s = await get.apply(this, a); window.tracks.push(...s.getTracks()); return s; };
  });
  const say = event => provider.evaluate(e => window.channel.send(JSON.stringify(e)), event);
  const heard = () => provider.evaluate(() => window.received);
  const state = text => panel.locator('.call-status', { hasText: text }).waitFor();
  await page.goto(origin);
  assert.equal(await page.evaluate(() => window.tracks.length), 0, 'the microphone stays off until Talk is pressed');
  await page.locator('#ask-input').fill('Is he based in Dubai?'); await page.locator('#ask-input').press('Enter');
  await log.getByText('Yes, by typing too.').waitFor();
  await panel.locator('[data-talk]').click();
  await state('Listening');
  assert.equal(await page.evaluate(() => window.tracks.filter(t => t.readyState === 'live').length), 1);
  await provider.waitForFunction(() => window.received.some(e => e.type === 'response.create'));
  const session = JSON.parse(site.sent.findLast(c => c.url.endsWith('/realtime/calls')).body.get('session'));
  assert(await page.locator('.ask-button .on-call').isVisible(), 'the header shows that a call is running');
  assert.match(session.instructions, /Visitor: Is he based in Dubai\?/, 'the call knows what was typed');
  await say({ type: 'input_audio_buffer.speech_started' });
  await say({ type: 'input_audio_buffer.speech_stopped' });
  await state('Working on it');
  await say({ type: 'input_audio_buffer.committed', item_id: 'item_voice_1' });
  await say({ type: 'response.created' });
  await say({ type: 'output_audio_buffer.started' });
  await say({ type: 'response.output_audio_transcript.delta', item_id: 'item_voice_2', delta: 'He works ' });
  await say({ type: 'response.output_audio_transcript.delta', item_id: 'item_voice_2', delta: 'from Indore.' });
  await state('Speaking');
  await say({ type: 'conversation.item.input_audio_transcription.completed', item_id: 'item_voice_1', transcript: 'Where does he work?' });
  await log.getByText('He works from Indore.').waitFor();
  assert.deepEqual((await log.locator('.message p').allInnerTexts()).slice(-2), ['Where does he work?', 'He works from Indore.'], 'turns keep their order when the transcript is late');
  await panel.locator('[data-quiet]').click();
  await provider.waitForFunction(() => ['response.cancel', 'output_audio_buffer.clear'].every(t => window.received.some(e => e.type === t)));
  await say({ type: 'output_audio_buffer.cleared' });
  await say({ type: 'response.done', response: { status: 'cancelled', output: [] } });
  await say({ type: 'input_audio_buffer.speech_started' }); // Interrupting by speaking.
  await state('Listening');
  // An action during the call: the draft appears, and nothing is sent.
  await say({ type: 'response.done', response: { status: 'completed', output: [{ type: 'function_call', call_id: 'c1', name: 'prepare_enquiry', arguments: JSON.stringify({ kind: 'career', career: { role: 'BD Manager', email: 'bad' } }) }] } });
  await log.locator('.draft [name=role]').waitFor();
  await provider.waitForFunction(() => window.received.some(e => e.item?.type === 'function_call_output'));
  assert.match((await heard()).find(e => e.item?.type === 'function_call_output').item.output, /not been sent/);
  await box.fill('Typed during the call'); await box.press('Enter');
  await provider.waitForFunction(() => window.received.some(e => e.item?.content?.[0]?.text === 'Typed during the call'));
  await panel.locator('[data-mute]').click();
  assert.equal(await page.evaluate(() => window.tracks.at(-1).enabled), false);
  await audit(page, 'assistant in a call', '#assistant-panel');
  await panel.locator('[data-end]').click();
  await state('The call has ended');
  assert.equal(await page.evaluate(() => window.tracks.filter(t => t.readyState === 'live').length), 0, 'the microphone is released');
  await page.waitForTimeout(400);
  assert(site.sent.some(c => c.url.endsWith('/rtc_test/hangup')));
  const record = (await Promise.all((await site.store.list('conversations/')).map(k => site.store.get(k)))).find(c => c.turns.some(t => t.via === 'voice'));
  assert.deepEqual([...new Set(record.turns.map(t => t.via))].sort(), ['text', 'voice'], 'typing and talking share one conversation');
  // The dropped connection and the refused microphone keep typing available.
  await panel.locator('[data-talk]').click();
  await state('Listening');
  await provider.evaluate(() => window.peer.close());
  await state(/dropped|ended/);
  assert.equal(await page.evaluate(() => window.tracks.filter(t => t.readyState === 'live').length), 0);
  await page.evaluate(() => { MediaDevices.prototype.getUserMedia = () => Promise.reject(new DOMException('', 'NotAllowedError')); });
  await panel.locator('[data-talk]').click();
  await state('The microphone is blocked');
  await box.fill('Can I still type?'); await box.press('Enter');
  await log.getByText('Yes, by typing too.').last().waitFor();
  await provider.close();
  done('Live voice over WebRTC: transcripts, interruption, typing in a call, mute, cleanup, drop and refusal');

  // ---- Photo viewer
  await page.goto(origin + '/#recognition');
  await page.locator('.award-photo').click();
  const dialog = page.locator('dialog.viewer');
  await dialog.waitFor();
  await page.locator('.viewer-image').evaluate(img => img.decode());
  assert.equal(await page.locator('.viewer-title').innerText(), recognition.photos[0].title);
  await page.keyboard.press('Escape');
  assert(await page.locator('.award-photo').evaluate(el => el === document.activeElement));

  // ---- Accessibility of the whole page
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 880 });
    await page.goto(origin);
    await audit(page, 'home ' + width);
    await page.locator('.masthead [data-ask]').click();
    await audit(page, 'home with assistant ' + width);
    if (width === 390) {
      assert(await panel.evaluate(el => el.getBoundingClientRect().width === innerWidth && el.matches(':modal')));
      for (let i = 0; i < 14; i++) await page.keyboard.press('Tab');
      assert(await page.evaluate(() => document.activeElement === document.body || Boolean(document.activeElement.closest('#assistant-panel'))), 'focus stays in the full-screen panel');
    }
    await page.keyboard.press('Escape');
  }
  done('Automated accessibility audit at 1440 and 390 px, with and without the assistant');

  // ---- Motion
  const moving = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const live = await moving.newPage();
  watch(live);
  await live.goto(origin);
  await live.waitForTimeout(1500);
  assert(await live.evaluate(() => [...document.querySelectorAll('.hero *')].every(el => el.getAnimations().every(a => a.playState !== 'running'))), 'the opening settles');
  await live.locator('.markets').scrollIntoViewIfNeeded();
  await live.locator('.globe-motion').click();
  assert.equal(await live.locator('.globe-motion').innerText(), 'Resume globe');
  await live.locator('.markets li').nth(4).hover();
  await live.locator('.pin-label.market b', { hasText: 'Sydney' }).waitFor();
  const shift = await live.evaluate(() => new Promise(resolve => {
    let total = 0;
    new PerformanceObserver(list => { for (const e of list.getEntries()) if (!e.hadRecentInput) total += e.value; }).observe({ type: 'layout-shift', buffered: true });
    setTimeout(() => resolve(total), 300);
  }));
  assert(shift < .05, 'layout shift ' + shift);
  await moving.close();
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(origin);
  assert.equal(await page.evaluate(() => document.getAnimations().length), 0, 'reduced motion shows a still page');
  assert(await page.locator('.globe-motion').isHidden());
  done('Motion settles, can be paused, causes no layout shift and stops for reduced motion');

  // ---- Without JavaScript
  const plain = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 800 } });
  const still = await plain.newPage();
  await still.goto(origin);
  assert(await still.locator('#navigation').isVisible());
  assert(await still.getByText(career.about[2]).isVisible());
  await plain.close();

  // ---- Summit gallery page
  await page.goto(origin + event.page.replace(/\/$/, ''));
  assert.equal(await page.locator('h1').innerText(), `${event.name} ${event.year}`);
  const photos = page.locator('[data-viewer-open=summit]');
  assert.equal(await photos.count(), summitGallery.length);
  await photos.first().press('Enter');
  for (const photo of summitGallery) {
    await page.locator('.viewer-image').evaluate(img => img.decode());
    assert.equal(await page.locator('.viewer-title').innerText(), photo.title);
    await page.keyboard.press('ArrowRight');
  }
  assert.equal(await page.locator('.viewer-title').innerText(), summitGallery[0].title);
  await audit(page, 'viewer');
  await page.keyboard.press('Escape');
  for (const width of [320, 390, 620, 768, 900, 1024, 1440, 2560]) {
    await page.setViewportSize({ width, height: 900 });
    if (!await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)) problems.push('gallery overflows at ' + width);
  }
  for (const width of [1440, 390]) { await page.setViewportSize({ width, height: 880 }); await audit(page, 'gallery ' + width); }
  const phone = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' });
  const touch = await phone.newPage();
  watch(touch);
  await touch.goto(origin + event.page);
  await touch.locator('[data-viewer-open=summit]').first().tap();
  const stage = touch.locator('[data-stage]');
  await stage.dispatchEvent('pointerdown', { pointerType: 'touch', clientX: 300, clientY: 300, isPrimary: true });
  await stage.dispatchEvent('pointerup', { pointerType: 'touch', clientX: 110, clientY: 305, isPrimary: true });
  assert.equal(await touch.locator('.viewer-title').innerText(), summitGallery[1].title);
  await phone.close();
  done('Summit gallery: route, viewer, keyboard, touch and accessibility');

  assert.deepEqual(problems, []);
  console.log('All browser checks passed.');
} finally {
  await browser.close();
  site.server.close();
}
