import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { chromium } from 'playwright';
import { AxeBuilder } from '@axe-core/playwright';
import { links, profile, experience, clients as clientLogos } from '../src/profile.ts';

const origin = process.env.TEST_URL || 'http://127.0.0.1:3000';
const executablePath = process.env.CHROME_PATH || (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined);
const browser = await chromium.launch({executablePath});
const errors = [];

async function audit(page, label) {
  const report = await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze();
  for (const {id,nodes} of report.violations) errors.push({label,id,nodes:nodes.map(n=>[n.target,n.failureSummary])});
}

async function enquiry(page) {
  assert.equal(await page.locator('#planner, a[href="#planner"], #contact input[type="number"], #total').count(),0);
  await page.fill('#brief','');
  const offerings = page.locator('#services .text-link');
  assert.equal(await offerings.count(),2);
  for (const [index, keyword] of ['hiring','software'].entries()) {
    const link = offerings.nth(index);
    assert.equal(await link.getAttribute('href'),'#contact');
    await link.press('Enter');
    const draft = await page.inputValue('#brief');
    assert(draft.includes(keyword));
    if (index === 0) assert(draft.includes('IT hiring and custom software development'));
    assert(new URL(await page.getAttribute('#mail','href')).searchParams.get('body').includes(draft));
    assert(new URL(await page.getAttribute('#chat','href')).searchParams.get('text').includes(draft));
  }
  const models = page.locator('#services .service:first-child #models');
  assert.equal(await page.locator('section#models').count(),0);
  await models.locator('summary').press('Enter');
  assert.equal(await models.locator('article:visible').count(),5);
  await models.locator('summary').press('Space');
  assert.equal(await models.locator('article:visible').count(),0);
  await page.locator('.path-intro a[href="#models"]').click();
  assert.equal(await models.locator('article:visible').count(),5);
  for (const model of ['Contract','C2C','Dedicated team','C2H','Full-time']) {
    await page.locator('[data-model="'+model+'"]').click();
    assert.equal(new URL(page.url()).hash,'#contact');
    assert((await page.inputValue('#brief')).toLowerCase().includes(model.toLowerCase()));
  }
  const note = 'C++ & SQL? 50% remote #1 — Bengaluru';
  await page.fill('#brief',note);
  const url = async id=>new URL(await page.getAttribute(id,'href'));
  const mail = await url('#mail'), chat = await url('#chat');
  assert.equal(mail.pathname,profile.email);
  assert.equal(mail.searchParams.get('subject'),'Business Enquiry');
  assert.equal(chat.origin+chat.pathname,'https://wa.me/'+profile.whatsapp);
  const body = mail.searchParams.get('body');
  assert.equal(body,chat.searchParams.get('text'));
  assert(body.includes(note));
  await page.locator('[data-model="C2C"]').click();
  assert.equal(await page.inputValue('#brief'),note);
  await page.fill('#brief','');
  assert.equal(await page.getAttribute('#mail','href'),links.clientEmail);
  assert.equal(await page.getAttribute('#chat','href'),links.clientChat);
}

try {
  const context = await browser.newContext({reducedMotion:'reduce'});
  const page = await context.newPage();
  page.setDefaultTimeout(15000);
  page.on('pageerror',error=>errors.push(error.message));
  page.on('response',response=>{if (response.status()>=400) errors.push(response.url())});
  for (const path of ['clients','career']) {
    await page.goto(origin+'/');
    const card = page.locator('.paths a[href="/'+path+'/"]');
    assert.equal(await card.locator('img').evaluate(el=>getComputedStyle(el.parentElement).viewTransitionName),'none');
    await card.focus();
    await page.keyboard.press('Enter');
    await page.waitForURL(origin+'/'+path+'/');
    await page.reload();
    assert.equal(await page.locator('h1').count(),1);
    assert.deepEqual(await page.evaluate(()=>[...document.querySelectorAll('a[href^="#"]')].filter(a=>!document.getElementById(a.hash.slice(1))).map(a=>a.href)),[]);
    for (const width of [320,390,768,841,980,1024,1280,1440,1920]) {
      await page.setViewportSize({width,height:900});
      await page.evaluate(()=>document.fonts.ready);
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),path+' overflow at '+width);
      if (width===390) {
        await page.locator('.menu-toggle').click();
        await page.locator('nav a').nth(1).click();
        assert.equal(new URL(page.url()).hash,path==='clients'?'#services':'#roles');
        assert.equal(await page.getAttribute('.menu-toggle','aria-expanded'),'false');
      }
      if (width===390 || width===1440) {
        if (path==='clients') {
          assert.equal(await page.locator('#workflow > ol > li').count(),3);
          assert.equal(await page.locator('.assembly .member').count(),4);
          assert(await page.locator('.assembly button').isHidden());
          assert.equal(await page.locator('.assembly').evaluate(el => el.getAnimations({subtree:true}).length),0);
          assert.deepEqual(await page.locator('.marks a').evaluateAll(as=>as.map(a=>a.href)),clientLogos.map(c=>c.url));
          assert.equal(await page.getAttribute('#contact a[href^="tel:"]','href'),links.call);
          assert.equal(await page.getAttribute('#contact a[target=_blank]:not(#chat)','href'),profile.linkedin);
          await page.locator('#expertise summary').click();
          assert.equal(await page.locator('#client-expertise, .pillars').count(), 0);
          await audit(page,'Client planning tools '+width);
          await page.locator('.markets button').nth(2).click();
          assert.equal(await page.locator('.markets button').nth(2).getAttribute('aria-pressed'),'true');
          await enquiry(page);
          await page.reload();
        } else {
          assert.equal(await page.getAttribute('.path-intro a.primary','href'),links.career);
          assert.equal(await page.getAttribute('.path-intro a[download]','href'),profile.resume);
          assert.deepEqual(await page.locator('.employer-name').allTextContents(),experience.map(job=>job.company));
          for (const [trigger,modal] of [['.award-photo','dialog.viewer'],['#summit-trigger','#summit-preview']]) {
            await page.locator(trigger).click();
            await page.locator(modal).waitFor({state:'visible'});
            await page.keyboard.press('Escape');
            await page.locator(modal).waitFor({state:'hidden'});
            assert(await page.locator(trigger).evaluate(el=>el===document.activeElement));
          }
        }
        await audit(page,path+' '+width);
        console.log(path,width,'interactions checked');
      }
    }
    await page.evaluate(()=>Promise.all([...document.images].filter(img=>img.hasAttribute('src')).map(img=>{img.loading='eager';return img.decode()})));
    await page.locator('nav a').first().click();
    await page.waitForURL(origin+'/#home');
  }
  assert((await context.request.get(origin+profile.resume)).ok());
  await page.emulateMedia({reducedMotion:'no-preference'});
  const clients = page.locator('.paths .to-clients');
  await clients.hover();
  assert.equal(await clients.locator('.path-art').evaluate(el=>getComputedStyle(el).viewTransitionName),'client-sculpture');
  await clients.click();
  await page.waitForURL(origin+'/clients/');
  const replay = page.getByRole('button',{name:'Replay team animation'});
  await replay.press('Enter');
  assert(await page.locator('.assembly').evaluate(el => el.getAnimations({subtree:true}).length>0));
  await page.locator('#workflow').scrollIntoViewIfNeeded();
  await page.locator('#workflow ol.traced').waitFor();
  await context.close();

  const fallback = await browser.newPage({javaScriptEnabled:false});
  await fallback.goto(origin+'/clients/');
  assert(await fallback.locator('#mail').isVisible());
  assert.equal(await fallback.getAttribute('#mail','href'),links.clientEmail);
  assert.equal(await fallback.locator('#models article').count(),5);
  assert(!await fallback.locator('#brief').isVisible());
  await fallback.goto(origin+'/career/');
  assert(await fallback.locator('.path-intro a[download]').isVisible());
  assert.deepEqual(errors,[]);
  console.log('Both audience pages passed keyboard navigation, enquiries, links, media, responsive, motion, no-JS and axe checks.');
} finally {
  await browser.close();
}
