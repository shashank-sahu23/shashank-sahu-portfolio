import { strict as assert } from 'node:assert';
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { chromium } from 'playwright';
import { AxeBuilder } from '@axe-core/playwright';
import { clients, profile, links, event, experience, acquisition, tools, recognition, summitGallery } from '../src/profile.ts';

const origin = process.env.TEST_URL || 'http://127.0.0.1:3000';
const executablePath = process.env.CHROME_PATH || (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined);
const browser = await chromium.launch({executablePath});
const errors = [];
const watch = page => {
  page.on('pageerror', e => errors.push(e.message));
  page.on('response', r => {if (r.status() >= 400) errors.push(r.status()+' '+r.url())});
  page.setDefaultTimeout(12000);
};
// Media query listeners run on the next frame after the viewport or a preference changes.
const settle = page => page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done))));
const audit = async (page, label) => {
  const report = await new AxeBuilder({ page }).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze();
  for(const violation of report.violations)errors.push({label,id:violation.id,nodes:violation.nodes.map(n=>[n.target,n.failureSummary])});
};
// Opens the photo viewer with `trigger`, checks the photo shown, closes it with `closeWith` and confirms focus returns.
async function viewPhoto(page, trigger, photo, position, closeWith = 'Escape') {
  const dialog = page.locator('dialog.viewer');
  await trigger.click();
  await dialog.waitFor({ state: 'visible' });
  const image = page.locator('.viewer-image');
  await image.evaluate(img => img.decode());
  assert.equal(await page.locator('.viewer-title').innerText(), photo.title);
  assert((await image.getAttribute('src')).endsWith(photo.src), 'viewer shows '+photo.src);
  assert.equal(await image.getAttribute('alt'), photo.alt);
  assert(await image.evaluate(img => { const r = img.getBoundingClientRect(); return r.width > 40 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1; }), 'photo fits the screen');
  assert.equal(await page.locator('[data-nav]').isVisible(), Boolean(position), 'previous and next appear only for several photos');
  if (position) assert.equal(await page.locator('.viewer-count').innerText(), position);
  if (closeWith === 'Escape') await page.keyboard.press('Escape');
  else await page.getByRole('button', { name: 'Close photo viewer' }).click();
  await dialog.waitFor({ state: 'hidden' });
  // Native dialog close handlers run after the open attribute is removed.
  await page.waitForFunction(() => !document.documentElement.classList.contains('viewer-open'));
  assert(await trigger.evaluate(el => el === document.activeElement), 'focus returns to the photo that opened the viewer');
}

async function checkContact(page) {
  const contact = page.locator('#contact');
  const messages = [
    'Hi Shashank, I came across your portfolio and would like to discuss a potential business collaboration / IT staffing requirement. Could we schedule a quick call to take this forward?',
    "Hi Shashank, I reviewed your portfolio and experience in Business Development & IT Staffing. I'd like to connect regarding a career opportunity that aligns well with your profile. When would be a good time to speak?",
    'Hi Shashank, I found your number on your portfolio and would like to connect.',
  ];
  const chats = contact.locator('a[href^="https://wa.me/"]');
  assert.equal(await chats.count(), 3);
  for (const [index, text] of messages.entries()) {
    const a = chats.nth(index);
    assert.equal(await a.getAttribute('href'), 'https://wa.me/917089088702?text='+encodeURIComponent(text).replaceAll("'",'%27'));
    assert.equal(await a.getAttribute('target'),'_blank');
    assert.equal(await a.getAttribute('rel'),'noopener noreferrer');
    if (index < 2) {
      const fallback = new URL(await contact.locator('.email-option').nth(index).getAttribute('href'));
      assert.equal(fallback.protocol, 'mailto:');
      assert.equal(fallback.pathname, profile.email);
      assert.equal(fallback.searchParams.get('subject'), ['Business Enquiry','Career Opportunity'][index]);
      assert.equal(fallback.searchParams.get('body'), text);
    }
  }
  assert.equal(await contact.locator('address a').last().getAttribute('href'), profile.linkedin);
  if (await contact.locator('.invitation').count()) {
    assert.equal(await contact.locator('.meeting').getAttribute('href'), links.meeting);
    assert.equal(await contact.locator('h2').textContent(), 'Let’s talk.');
    assert.equal(await contact.locator('h2 + p').textContent(), 'Building a team, planning a software project, or exploring a leadership role—let’s connect.');
    for (const [label, audience] of [['Business Enquiry', 'Clients'], ['Career Opportunity', 'Hiring']]) {
      const trigger = contact.getByRole('link', {name: label + ' Direct WhatsApp · ' + audience});
      assert.equal(await trigger.count(), 1);
      assert((await trigger.getAttribute('href')).startsWith('https://wa.me/'));
    }
  }
  assert.equal(await contact.locator('address a').first().getAttribute('href'),
    'mailto:sahushashank589@gmail.com?subject=Portfolio%20Enquiry&body=Hi%20Shashank%2C%20I%20came%20across%20your%20portfolio%20and%20would%20like%20to%20connect.');
}

async function checkMarquee(page) {
  assert.equal(await page.locator('.client-summary').textContent(),
    'Engagements and talent partnerships delivered across enterprise technology teams—including Birlasoft, Persistent Systems, Xebia, Turing, and Collabera.');
  const strip = page.locator('#client-strip');
  const toggle = page.locator('.client-title button');
  const groups = strip.locator('ul');
  const states = () => groups.evaluateAll(els => els.map(el => getComputedStyle(el).animationPlayState));
  assert.equal(await toggle.isVisible(),false);
  assert.equal(await groups.last().isVisible(),false);
  assert.equal(await groups.first().evaluate(el => el.getAnimations().length),0);
  await page.emulateMedia({ reducedMotion:'no-preference' });
  await page.mouse.move(0,0);
  for (const width of [320,390,768,1440,2560]) {
    await page.setViewportSize({width, height:900});
    await strip.scrollIntoViewIfNeeded();
    assert.deepEqual(await states(), ['running','running']);
    assert.equal(await strip.getByRole('link').count(), clients.length);
    assert(await strip.evaluate(el => {
      const [first,second] = [...el.children].map(list => list.getBoundingClientRect());
      return first.width >= el.clientWidth - 1 && Math.abs(first.width - second.width) < 0.01 &&
        Math.abs(first.right - second.left) < 1 && document.documentElement.scrollWidth <= innerWidth;
    }), 'continuous logo groups at '+width);
  }
  const first = groups.first().locator('a').first();
  await strip.hover();
  assert.deepEqual(await states(), ['paused','paused']);
  // The first logo may already have moved outside the mask on slower runs.
  // Position both paused tracks at the same starting frame before hovering it.
  await groups.evaluateAll(lists => lists.forEach(list => {
    for (const animation of list.getAnimations()) animation.currentTime = 0;
  }));
  await first.hover();
  await page.waitForFunction(() => getComputedStyle(document.querySelector('#client-strip img')).filter === 'none');
  await toggle.click();
  assert.deepEqual(await states(), ['paused','paused']);
  await toggle.click();
  assert.deepEqual(await states(), ['running','running']);
  await page.setViewportSize({width:390,height:844});
  const rowHeight = await strip.evaluate(el => el.offsetHeight);
  for (const a of await groups.first().locator('a').all()) {
    await page.keyboard.press('Tab');
    assert.equal(await strip.evaluate(el => el.offsetHeight), rowHeight);
    assert(await a.evaluate(el => {
      const link = el.getBoundingClientRect();
      const viewport = el.closest('#client-strip').getBoundingClientRect();
      return el === document.activeElement && link.left >= viewport.left && link.right <= viewport.right;
    }));
    assert.equal(await groups.last().isVisible(), false);
  }
  await page.emulateMedia({reducedMotion:'reduce'});
  console.log('Responsive marquee, motion preferences, pause, colour and keyboard checks passed.');
}

try {
  const context = await browser.newContext({reducedMotion:'reduce', acceptDownloads:true});
  const page = await context.newPage();
  watch(page);

  await page.goto(origin, { waitUntil:'load', timeout:30000 });
  await page.evaluate(async () => {
    await document.fonts.ready;
    // The viewer's image has no source until a photo is opened.
    await Promise.all([...document.images].filter(img => img.getAttribute('src')).map(img => {img.loading = 'eager';return img.decode()}));
  });
  assert.equal(await page.locator('h1').textContent(), 'Scaling Global Tech Teams With AI & Engineering Talent.');
  assert.equal(await page.locator('.hero .lead').textContent(), profile.role + ' helping founders, CTOs, and enterprise leaders across the USA, UK, Europe, and APAC hire vetted engineering talent and build scalable software solutions.');
  assert.equal(await page.locator('.portrait img').getAttribute('alt'), profile.name + ', ' + profile.role);
  assert.equal(await page.locator('.hero .primary').getAttribute('href'), links.business);
  assert.equal(await page.locator('.hero .secondary').getAttribute('href'), '/career/#experience');
  assert.equal(await page.locator('.hero-card').count(), 3);
  assert.equal(await page.locator('.enterprise-ai .card-heading').textContent(), 'Enterprise AI');
  assert.equal(await page.locator('.enterprise-ai p').textContent(), 'Custom software development');
  await checkContact(page);
  await checkMarquee(page);
  for (const client of clients) {
    const a = page.locator('.clients').getByRole('link',{name:client.name});
    assert.equal(await a.getAttribute('href'), client.url);
    assert.equal(await a.getAttribute('target'), '_blank');
  }
  assert.equal(await page.locator('#experience, .recognition, #stories, #summit-preview').count(), 0);
  const destinations = await page.locator('a').evaluateAll(as => as.map(a=>a.getAttribute('href')));
  for (const url of ['mailto:'+profile.email, links.call, links.business, links.career, links.meeting, profile.linkedin, '/career/#experience', '/career/#stories']) {
    assert(destinations.includes(url),url);
  }
  assert.equal(destinations.some(url=>url.startsWith('https://wa.me/')), Boolean(profile.whatsapp));
  assert.notEqual(new URL(links.business).searchParams.get('subject'),new URL(links.career).searchParams.get('subject'));
  for (const hash of destinations.filter(u=>u.startsWith('#'))) assert.equal(await page.locator(hash).count(),1,hash);
  if (profile.resume) {
    const downloadPromise = page.waitForEvent('download');
    await page.locator('a[download]').first().click();
    const download = await downloadPromise;
    const bytes = await readFile(await download.path());
    assert.equal(bytes.subarray(0,5).toString(), '%PDF-');
    assert.deepEqual(bytes,await readFile('public'+profile.resume));
  }
  console.log('Contact actions, all destination links, images and PDF passed.');

  const careerPage = await context.newPage();
  watch(careerPage);
  await careerPage.goto(origin+'/#experience');
  await careerPage.waitForURL(origin+'/career/#experience');
  await careerPage.locator('.employer img').evaluateAll(imgs =>
    Promise.all(imgs.map(img => { img.loading = 'eager'; return img.decode(); })));
  // Employer marks and names share one link to the official website, opening in a new tab.
  for (const job of experience) {
    const link = careerPage.locator('.timeline a.employer', { hasText: job.company });
    assert.equal(await link.count(), 1, job.company);
    assert.equal(await link.getAttribute('href'), job.url);
    assert.equal(await link.getAttribute('target'), '_blank');
    assert.match(await link.getAttribute('rel'), /noopener/);
    assert.match(await link.textContent(), /opens in a new tab/);
    assert(await link.locator('img').evaluate(img => img.complete && img.naturalWidth > 0), job.company+' logo loads');
  }
  const about = page.locator('#about');
  assert.equal(await about.locator('h2').textContent(), profile.about.headline);
  assert.equal(await about.locator('.copy a').getAttribute('href'), experience[0].url);
  assert.equal(await about.locator('.copy a').getAttribute('target'), '_blank');
  assert.deepEqual(await about.locator('.copy p').allInnerTexts(), [
    `I’m ${profile.name}, a ${profile.role} at ${experience[0].company}, based in ${profile.city}. ${profile.about.intro}`,
    profile.about.approach,
  ]);
  assert.deepEqual(await about.locator('.links a').evaluateAll(as => as.map(a => a.getAttribute('href'))), ['#contact','/career/#experience']);
  assert.deepEqual(await about.locator('dd').allTextContents(), profile.about.metrics.map(m => m.value));
  assert.deepEqual(await about.locator('dt').allTextContents(), profile.about.metrics.map(m => m.label));
  assert.deepEqual(await about.locator('article h3').allTextContents(), profile.about.services.map(s => s.title));
  assert.deepEqual(await about.locator('article p').allTextContents(), profile.about.services.map(s => s.copy));
  assert.equal(await about.locator('img, picture, video').count(), 0);
  assert(await about.evaluate(el => el.getAnimations({subtree:true}).length === 0));
  // The home page flows directly from About to Contact. Planning stays on Clients.
  assert.equal(await page.locator('#enterprise, #deep-dive, #deep-dive-content').count(), 0);
  assert.deepEqual(await page.locator('main > section').evaluateAll(els => els.slice(-2).map(el => el.id)), ['about', 'contact']);
  assert.equal(await page.locator('nav a[href="/clients/#services"]').count(), 1);
  const clientPage = await context.newPage();
  watch(clientPage);
  await clientPage.goto(origin+'/clients/');
  const clientSection = clientPage.locator('#enterprise');
  const motionToggle = clientSection.locator('.motion-toggle');
  assert.equal(await clientSection.locator('details[open]').count(), 0);
  await clientSection.locator('#expertise summary').press('Enter');
  await clientSection.locator('.readout .time').filter({hasText:/[ap]m/}).waitFor();
  assert.equal(await clientSection.locator('.lead').textContent(), acquisition.lead);
  assert.equal(await clientSection.locator('details').count(),1);
  assert.equal(await clientSection.locator('#client-expertise, .pillars').count(),0);
  assert.equal(await clientSection.locator('input[name=model]').count(),0);
  assert(await motionToggle.isHidden());
  assert(await clientSection.evaluate(el => el.getAnimations({subtree:true}).length === 0));
  const marketButtons = clientSection.locator('.markets button');
  assert.deepEqual(await marketButtons.locator('.name').allTextContents(), acquisition.markets.map(m => m.name));
  assert(await clientSection.locator('.markets img').evaluateAll(imgs => imgs.every(i => i.complete && i.naturalWidth > 0)), 'flags load');
  const localTime = (zone) => new Intl.DateTimeFormat('en-US', { timeZone:zone, hour:'numeric', minute:'2-digit' }).format(new Date()).replace(/\s/g,' ').toLowerCase();
  for (const [i, market] of acquisition.markets.entries()) {
    await marketButtons.nth(i).click();
    assert.equal(await marketButtons.nth(i).getAttribute('aria-pressed'), 'true');
    assert.equal(await clientSection.locator('.markets [aria-pressed=true]').count(), 1);
    assert.equal(await clientSection.locator('.readout strong').textContent(), market.name);
    assert.equal(await clientSection.locator('.pin-label.market').textContent(), market.place);
    assert.match(await clientSection.locator('.readout .where').textContent(), new RegExp(market.place));
    const shown = await clientSection.locator('.readout .time').textContent(), before = localTime(market.zone);
    assert([before, localTime(market.zone)].includes(shown) || Math.abs(Date.parse('1 Jan 2020 '+shown) - Date.parse('1 Jan 2020 '+before)) <= 60000, market.name+' '+shown+' '+before);
    // Both ends of the route are drawn on the side of the globe that faces the visitor.
    assert.deepEqual(await clientSection.locator('.pin-label').evaluateAll(tags => tags.map(t => t.style.opacity)), ['1','1'], market.name);
  }
  await clientPage.setViewportSize({width:1440,height:1500});
  await clientSection.locator('.world').scrollIntoViewIfNeeded();
  await clientSection.evaluate(el => el.addEventListener('motion', e => el.dataset.playing = String(e.detail)));
  await clientPage.emulateMedia({reducedMotion:'no-preference'});
  await motionToggle.waitFor({state:'visible'});
  await settle(clientPage);
  const running = async () => await clientSection.getAttribute('data-playing') === 'true';
  assert(await running());
  await motionToggle.press('Space');
  assert(!await running());
  assert.equal(await motionToggle.innerText(), 'Resume motion');
  await motionToggle.press('Enter');
  assert(await running());
  await clientSection.locator('#expertise summary').press('Enter');
  await clientPage.waitForSelector('#enterprise[data-playing=false]');
  await clientSection.locator('#expertise summary').press('Enter');
  await clientPage.waitForSelector('#enterprise[data-playing=true]');
  await clientPage.emulateMedia({reducedMotion:'reduce'});
  await motionToggle.waitFor({state:'hidden'});
  await settle(clientPage);
  assert(!await running());
  await page.evaluate(() => window.scrollTo(0,0));
  console.log('Globe, market times and motion preferences passed.');

  assert.equal(await page.locator('#skills, .tools, a[href="#skills"]').count(), 0);
  await careerPage.goto(origin+'/career/#skills');
  await careerPage.locator('#skills .tool-mark img').evaluateAll(imgs =>
    Promise.all(imgs.map(img => { img.loading = 'eager'; return img.decode(); })));
  assert.deepEqual(await careerPage.locator('.skill-index').allTextContents(), ['01','02','03','04','05']);
  assert.equal(await careerPage.locator('.skill-wide h3').textContent(), 'Enterprise & Global Acquisition');
  assert.equal(await careerPage.locator('.skill-wide strong').textContent(), 'AI-Driven Engineering & Acquisition');
  assert.equal(await careerPage.locator('.skill-wide li').count(), 5);
  assert.deepEqual(await careerPage.locator('.tool-group:last-child .tool-name').allTextContents(),
    ['Account & Signal Intelligence', 'Delivery & Pipeline Ops']);
  // Confirmed skills and tools are shown, and every tool mark loads.
  const skills = await careerPage.locator('#skills').innerText();
  for (const word of ['SQL', 'Advanced Excel', 'AI agent building', 'Claude', 'Codex', 'Microsoft Excel']) assert(skills.includes(word), word);
  assert(await careerPage.locator('#skills .tool-mark img').evaluateAll(imgs => imgs.length > 0 && imgs.every(i => i.complete && i.naturalWidth > 0)));
  const toolkit = careerPage.locator('.tools');
  const items = tools.flatMap(group => group.items);
  assert.deepEqual(await toolkit.locator('h4').allTextContents(), tools.map(group => group.group));
  assert.deepEqual(await toolkit.locator('.tool-name').allTextContents(), items.map(item => item.name));
  assert.deepEqual(await toolkit.locator('.tool-note').allTextContents(), items.map(item => item.note));
  assert.deepEqual(await toolkit.locator('.tag').allTextContents(), items.map(item => item.tag));
  assert.equal(await toolkit.locator('.tool-mark > :is(img,svg)').count(), items.length);

  const motion = toolkit.locator('.motion');
  const animations = toolkit.locator('.signal i:first-child, .pulse');
  const states = () => animations.evaluateAll(els => [...new Set(els.map(el => getComputedStyle(el).animationPlayState))]);
  assert(await motion.isHidden());
  assert(await animations.evaluateAll(els => els.length && els.every(el => getComputedStyle(el).animationName === 'none')));
  await toolkit.evaluate(el => el.scrollIntoView({block:'start'}));
  await careerPage.emulateMedia({reducedMotion:'no-preference'});
  await careerPage.waitForSelector('.tools.running');
  await motion.focus();
  await careerPage.keyboard.press('Enter');
  assert.deepEqual(await states(), ['paused']);
  assert.equal(await motion.getAttribute('aria-label'), 'Play signal animation');
  await careerPage.keyboard.press('Space');
  assert.deepEqual(await states(), ['running']);
  assert.equal(await motion.getAttribute('aria-label'), 'Pause signal animation');
  await careerPage.emulateMedia({reducedMotion:'reduce'});
  await motion.waitFor({state:'hidden'});
  console.log('Employer links, skills and tools passed.');

  const widths = [320,360,375,390,414,480,600,720,721,768,840,841,912,950,1024,1140,1200,1280,1366,1440,1536,1920,2560];
  for (const width of widths) {
    await page.setViewportSize({width, height:width>1024?850:800});
    await clientPage.setViewportSize({width, height:width>1024?850:800});
    await careerPage.setViewportSize({width, height:width>1024?850:800});
    const careerLayout = await careerPage.evaluate(() => {
      const box = selector => document.querySelector(selector).getBoundingClientRect();
      return {
        toolsFit:[...document.querySelectorAll('.tool-group,.tool,.tool-name,.tool-note,.tag')].every(el => el.scrollWidth <= el.clientWidth+1),
        toolColumns: (box('.tool-group').left === box('.tool-group:nth-child(2)').left) === (innerWidth <= 720),
      };
    });
    const clientLayout = await clientSection.evaluate(el => ({
      cardsFit: [...el.querySelectorAll('summary,.markets button,.readout')].every(node => node.scrollWidth <= node.clientWidth + 1),
      cardTargets: [...el.querySelectorAll('summary,.markets button')].every(node => node.offsetHeight >= 44),
    }));
    const result = await page.evaluate(() => {
      const box = selector => document.querySelector(selector).getBoundingClientRect();
      const name = box('h1'), image = box('.portrait img'), button=box('.actions .secondary');
      return {
        fits: document.documentElement.scrollWidth<=innerWidth,
        // The decorative curves bleed past the rounded edges. All copy must fit inside.
        aboutFits:[...document.querySelectorAll('#about .description,#about dl div,#about .summary')].every(el => {
          const rect = el.getBoundingClientRect(), parent = el.parentElement.getBoundingClientRect();
          return el.scrollWidth <= el.clientWidth + 1 && rect.left >= parent.left - 1 && rect.right <= parent.right + 1;
        }),
        nameFits:name.right<=innerWidth,
        headerFits: innerWidth<=840 || (box('nav').right + 12 <= box('.talk').left && box('nav').left >= box('.brand').right + 12),
        noOverlap: name.bottom<box('.portrait').top,
        buttonsClear:button.bottom<image.top,
        equalRows: box('#contact .contact-intent:first-child').height === box('#contact .contact-intent:last-child').height,
        contactFits:[...document.querySelectorAll('#contact a, footer a')].every(link => {
          const rect = link.getBoundingClientRect();
          return rect.height >= 44 && rect.left >= 0 && rect.right <= innerWidth && link.scrollWidth <= link.clientWidth + 1;
        }),
        cardsClear:[...document.querySelectorAll('.hero-card')].every(card=>{
          const rect = card.getBoundingClientRect();
          if(innerWidth <= 720) return rect.width === 0;
          const faceLeft = image.x + .49*image.width, faceRight = image.x + .70*image.width;
          return rect.width>0 && rect.left>=0 && rect.right<=innerWidth && (rect.right < faceLeft || rect.left > faceRight);
        }),
        reducedMotion:getComputedStyle(document.documentElement).scrollBehavior==='auto',
      };
    });
    for (const [name,pass] of Object.entries({...result,...clientLayout,...careerLayout})) if(!pass)errors.push(width+' '+name);
  }
  await clientPage.close();
  console.log('Viewport checks completed from 320 to 2560 px.');
  for (const width of [1440,390]) {
    await page.setViewportSize({width, height:880});
    await settle(page); // Crossing the menu breakpoint closes the menu.
    const toggle=page.locator('.menu-toggle');
    const nav=page.locator('#navigation');
    const small=width<=840;
    await page.evaluate(()=>window.scrollTo(0,0));
    if(small) {
      await toggle.focus();
      await page.keyboard.press('Enter');
      assert.equal(await toggle.getAttribute('aria-expanded'),'true');
      await page.keyboard.press('Tab');
      assert(await page.locator('nav a').first().evaluate(el=>el===document.activeElement));
      await page.keyboard.press('Escape');
      assert(!await nav.isVisible());
      assert(await toggle.evaluate(el=>el===document.activeElement));
    }
    {
      const id = 'about';
      if(small)await toggle.click();
      await nav.locator('[href="#'+id+'"]').click();
      await page.waitForURL('**/#'+id);
      if (small) assert(!await nav.isVisible());
      await page.waitForFunction(id => {
        const section = document.getElementById(id);
        const expected = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop)
          + parseFloat(getComputedStyle(section).scrollMarginTop);
        const top = section.getBoundingClientRect().top;
        const label = section.querySelector('.eyebrow').getBoundingClientRect();
        const atEnd = scrollY + innerHeight >= document.documentElement.scrollHeight - 1;
        return (Math.abs(top - expected) < 1 || (atEnd && top > expected)) &&
          label.top >= document.querySelector('.masthead').getBoundingClientRect().bottom && label.bottom <= innerHeight;
      }, id);
    }
    if (small) await toggle.click();
    await nav.locator('[href="/clients/#services"]').click();
    await page.waitForURL(origin+'/clients/#services');
    await page.locator('#service-heading').waitFor();
    await page.goto(origin+'/');
    for (const hash of ['#enterprise', '#expertise', '#deep-dive']) {
      await page.goto(origin+'/'+hash);
      await page.waitForURL(origin+'/clients/#services');
      await page.goto(origin+'/');
    }
    await page.locator('.talk').click();
    await page.waitForURL('**/#contact');
    await page.locator('footer a').click();
    await page.waitForURL('**/#home');
    await careerPage.setViewportSize({width, height:880});
    for (const id of ['experience', 'stories']) {
      if (small) await toggle.click();
      const href = '/career/#'+id;
      await nav.locator('[href="'+href+'"]').click();
      await page.waitForURL(origin+href);
      await page.locator('#'+id+' .eyebrow').waitFor();
      await page.goto(origin+'/');
    }
    await careerPage.goto(origin+'/career/#stories');
    if(event.photos.length>1) {
      for(const [label,i] of [['Next',1],['Previous',0]]) {
        await careerPage.getByRole('button',{name:label+' event photo'}).click();
        assert(await careerPage.getByAltText(event.photos[i].alt).isVisible());
        await careerPage.getByAltText(event.photos[i].alt).evaluate(img=>img.decode());
      }
    }
    assert.equal(await careerPage.locator('#stories details').count(), 0, 'Only the Summit feature remains in Stories');
    // The award opens from both the button and the photograph.
    await viewPhoto(careerPage, careerPage.getByRole('button', { name: 'View Award', exact: true }), recognition.photos[0], '', 'Escape');
    await viewPhoto(careerPage, careerPage.locator('.award-photo'), recognition.photos[0], '', 'button');
    await page.evaluate(()=>window.scrollTo(0,0));
    await audit(page, 'home '+width);
    console.log('Interactions, award viewer and automated accessibility audit finished at '+width+' px.');
  }

  await careerPage.close();
  await page.goto(origin+'/career/#stories');
  const trigger = page.locator('#summit-trigger');
  const preview = page.locator('#summit-preview');
  const dismiss = preview.getByRole('button', { name: 'Close summit highlights' });
  assert.equal(await trigger.getAttribute('href'), event.page, 'gallery remains the no-JS fallback');
  for (const link of [page.locator('.event-actions .text-link'), preview.locator('.buttons a[target]')]) {
    assert.equal(await link.getAttribute('href'), event.url);
    assert.equal(await link.getAttribute('target'), '_blank');
    assert.equal(await link.getAttribute('rel'), 'noopener noreferrer');
  }
  for (const width of [1440,390]) {
    await page.setViewportSize({width, height:840});
    await page.goto(origin+'/career/#stories');
    await trigger.focus();
    await trigger.press('Enter');
    await preview.waitFor();
    assert.equal(page.url(),origin+'/career/#stories');
    assert(await dismiss.evaluate(el=>el===document.activeElement));
    assert(await page.evaluate(()=>getComputedStyle(document.body).overflow==='hidden'));
    await page.keyboard.press('Shift+Tab');
    assert(await preview.locator('.tile').last().evaluate(el=>el===document.activeElement));
    await page.keyboard.press('Tab');
    assert(await dismiss.evaluate(el=>el===document.activeElement));
    await page.keyboard.press('Escape');
    await preview.waitFor({state:'hidden'});
    assert(await trigger.evaluate(el=>el===document.activeElement));
    assert(await page.evaluate(()=>getComputedStyle(document.body).overflow!=='hidden'));
    await trigger.click();
    await page.mouse.click(3,3);
    await preview.waitFor({state:'hidden'});
    await trigger.click();
    await dismiss.click();
    await preview.waitFor({state:'hidden'});
    for (const link of await preview.locator('a[href="#contact"]').all()) {
      await trigger.click();
      assert.equal(await preview.locator('.sheets').evaluate(el=>el.scrollTop),0);
      if (await link.evaluate(el=>el.classList.contains('solid'))) {
        await preview.locator('img').evaluateAll(imgs=>Promise.all(imgs.map(i=>i.decode())));
        await audit(page,'summit preview '+width);
      } else {
        await preview.locator('.jump').click();
        assert(await preview.locator('h3').evaluate(el=>el===document.activeElement));
      }
      await link.click();
      await preview.waitFor({state:'hidden'});
      await page.waitForURL('**/#contact');
      assert(await page.locator('#contact').evaluate(el=>el===document.activeElement && el.getBoundingClientRect().top < innerHeight));
      await page.goto(origin+'/career/#stories');
    }
  }
  await trigger.click();
  for(const width of [320,360,390,540,768,791,820,990,991,1024,1280,1440]) {
    await page.setViewportSize({width,height:800});
    assert(await preview.evaluate(d=>['.sheets','.headline','.buttons','.tiles'].every(s=>{
      const el=d.querySelector(s);
      return el.scrollWidth<=el.clientWidth+1;
    }) && d.querySelector('.dismiss').getBoundingClientRect().right<=innerWidth), 'preview fits '+width);
  }
  for(const tile of await preview.locator('.tile').all()) {
    const href = await tile.getAttribute('href');
    await tile.click();
    await page.waitForURL('**'+href);
    assert.equal(await page.locator(':target.photo-card').count(),1);
    await page.goto(origin+'/career/#stories');
    await trigger.click();
  }
  console.log('Summit preview focus, keyboard, closing, contact actions, gallery links and accessibility passed.');

  // The summit gallery is a real page: reachable from the career page, on refresh and by direct address.
  await page.setViewportSize({width:1440, height:900});
  await preview.getByRole('link', { name: 'View full summit story' }).click();
  await page.waitForURL('**'+event.page);
  const heading = event.name+' '+event.year;
  assert.equal(await page.locator('h1').innerText(), heading);
  await page.reload();
  assert.equal(await page.locator('h1').innerText(), heading);
  assert.match(await page.title(), /Bengaluru Tech Summit 2026/);
  assert.equal(await page.locator('meta[property="og:image"]').getAttribute('content'), summitGallery[0].src);
  const fullSizes = new Set(summitGallery.map(p => p.src));
  const requested = [];
  const direct = await context.newPage();
  watch(direct);
  direct.on('request', r => requested.push(new URL(r.url()).pathname));
  await direct.goto(origin+event.page.replace(/\/$/, ''), { waitUntil:'load' });
  assert.equal(await direct.locator('h1').innerText(), heading);
  await direct.evaluate(async () => { window.scrollTo(0, document.body.scrollHeight); await new Promise(r => setTimeout(r, 400)); });
  await direct.waitForLoadState('networkidle');
  assert(!requested.some(path => fullSizes.has(path)), 'full-size gallery photos load only when opened');
  assert.equal(await direct.locator('nav a[href="/clients/#services"]').count(), 1);
  const backLinks = await direct.locator('a[href="/career/#stories"]').count();
  assert(backLinks >= 2, 'return links to the summit section');
  await checkContact(direct);
  for (const href of [links.business, links.career, links.meeting, links.email, profile.linkedin]) assert(await direct.locator(`a[href="${href}"]`).count() >= 1, href);
  for (const hash of await direct.locator('a[href^="#"]').evaluateAll(as => as.map(a => a.getAttribute('href')))) assert.equal(await direct.locator(hash).count(), 1, hash);
  const heroTrigger = direct.locator('[data-viewer-open="summit"]').first();
  await heroTrigger.click();
  await direct.locator('.viewer-image').evaluate(img => img.decode());
  assert.deepEqual(requested.filter(path => fullSizes.has(path)), [summitGallery[0].src]);
  await direct.keyboard.press('Escape');
  // Every photo opens, shows its caption and returns focus; captions stay visible on the page.
  const triggers = direct.locator('[data-viewer-open="summit"]');
  assert.equal(await triggers.count(), summitGallery.length);
  assert.equal(await direct.locator('.photo-card figcaption h3').count(), summitGallery.length - 1);
  for (let i = 0; i < summitGallery.length; i++) {
    await viewPhoto(direct, triggers.nth(i), summitGallery[i], (i+1)+' of '+summitGallery.length, i % 2 ? 'button' : 'Escape');
  }
  // Keyboard and button navigation wrap around the gallery.
  const title = direct.locator('.viewer-title');
  await triggers.first().press('Enter');
  for (const item of summitGallery) {
    assert.equal(await title.innerText(), item.title);
    await direct.keyboard.press('ArrowRight');
  }
  assert.equal(await title.innerText(), summitGallery[0].title);
  await direct.keyboard.press('ArrowRight');
  assert.equal(await title.innerText(), summitGallery[1].title);
  await direct.keyboard.press('ArrowLeft');
  await direct.keyboard.press('ArrowLeft');
  assert.equal(await title.innerText(), summitGallery.at(-1).title);
  await direct.getByRole('button', { name: 'Next photo' }).click();
  assert.equal(await title.innerText(), summitGallery[0].title);
  await direct.keyboard.press('Tab');
  assert(await direct.evaluate(() => document.activeElement.closest('dialog.viewer') !== null), 'focus stays inside the viewer');
  await audit(direct, 'summit viewer open');
  await direct.keyboard.press('Escape');
  for (const width of [320,375,390,768,1024,1440,1920]) {
    await direct.setViewportSize({width, height:900});
    if (!await direct.evaluate(() => document.documentElement.scrollWidth <= innerWidth)) errors.push('summit '+width+' overflow');
  }
  for (const width of [1440,390]) {
    await direct.setViewportSize({width, height:880});
    await direct.evaluate(() => window.scrollTo(0,0));
    await audit(direct, 'summit '+width);
  }
  console.log('Summit page route, gallery viewer, keyboard navigation and accessibility passed.');

  // Touch: tap a photo, swipe to the next one, close with the close button.
  const phone = await browser.newContext({ viewport:{width:390, height:844}, hasTouch:true, isMobile:true, deviceScaleFactor:2, reducedMotion:'reduce' });
  const touch = await phone.newPage();
  watch(touch);
  await touch.goto(origin+event.page, { waitUntil:'load' });
  // Touch every image and test both ends of the photo sequence.
  const cards = touch.locator('[data-viewer-open="summit"]');
  const stage = touch.locator('[data-stage]');
  const nextTitle = touch.locator('.viewer-title');
  const swipe = async (from, to) => {
    await stage.dispatchEvent('pointerdown', { pointerType:'touch', clientX:from, clientY:300, isPrimary:true });
    await stage.dispatchEvent('pointerup', { pointerType:'touch', clientX:to, clientY:310, isPrimary:true });
  };
  for (const [i, item] of summitGallery.entries()) {
    await cards.nth(i).tap();
    await touch.locator('.viewer-image').evaluate(img => img.decode());
    assert.equal(await nextTitle.innerText(), item.title);
    await swipe(300,110);
    assert.equal(await nextTitle.innerText(), summitGallery[(i+1)%summitGallery.length].title);
    await swipe(110,300);
    assert.equal(await nextTitle.innerText(), item.title);
    await touch.locator('.viewer-image').evaluate(img => img.decode());
    assert(await touch.locator('.viewer-image').evaluate(img => img.getBoundingClientRect().right <= innerWidth + 1));
    await touch.getByRole('button', { name: 'Close photo viewer' }).tap();
    await touch.locator('dialog.viewer').waitFor({ state:'hidden' });
  }
  await touch.goto(origin+'/career/#recognition');
  await touch.locator('.award-photo').tap();
  await touch.locator('.viewer-image').evaluate(img => img.decode());
  const zoom = touch.locator('[data-zoom]');
  const initial = await zoom.boundingBox();
  await zoom.tap();
  await stage.evaluate(el => el.scrollTo(el.scrollWidth, el.scrollHeight));
  // Wait for the button's temporary :active press scale to release before measuring.
  await touch.waitForFunction(() => getComputedStyle(document.querySelector('[data-zoom]')).transform === 'none');
  assert.deepEqual(await zoom.boundingBox(), initial, 'zoom control stays in view when panning');
  assert.equal(await zoom.getAttribute('aria-pressed'), 'true');
  await zoom.tap();
  assert.equal(await zoom.getAttribute('aria-pressed'), 'false');
  await touch.getByRole('button', { name:'Close photo viewer' }).tap();
  await phone.close();
  console.log('Touch tap, swipe and close passed.');

  assert.deepEqual(errors,[]);
  console.log('Checks passed.');
} finally {
  await browser.close();
}
