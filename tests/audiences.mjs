import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { chromium } from 'playwright';
import { AxeBuilder } from '@axe-core/playwright';
import { links, profile, experience } from '../src/profile.ts';

const origin = process.env.TEST_URL || 'http://127.0.0.1:3000';
const executablePath = process.env.CHROME_PATH || (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined);
const browser = await chromium.launch({executablePath});
const errors = [];

async function audit(page, label) {
  const report = await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze();
  for (const {id,nodes} of report.violations) errors.push({label,id,nodes:nodes.map(n=>[n.target,n.failureSummary])});
}

async function planner(page) {
  const total = () => page.textContent('#total');
  assert.equal(await total(),'—');
  for (const model of ['C2C','Dedicated team','C2H']) {
    await page.locator('[data-model="'+model+'"]').click();
    assert.equal(await page.inputValue('#model'),model);
    assert.equal(new URL(page.url()).hash,'#planner');
  }
  await page.fill('#people','2');
  await page.fill('#months','3');
  assert.equal(await total(),'—');
  await page.fill('#rate','12.50');
  assert.match(await total(),/USD\s75\.00/);
  await page.selectOption('#unit','hour');
  assert.equal(await total(),'—');
  await page.fill('#hours','80');
  await page.selectOption('#currency','EUR');
  assert.match(await total(),/EUR\s6,000\.00/);
  const note = 'C++ & SQL? 50% remote #1 — Bengaluru';
  await page.fill('#brief',note);
  const url = async id=>new URL(await page.getAttribute(id,'href'));
  const mail = await url('#mail'), chat = await url('#chat');
  assert.equal(mail.pathname,profile.email);
  assert.equal(mail.searchParams.get('subject'),'Business Enquiry');
  assert.equal(chat.origin+chat.pathname,'https://wa.me/'+profile.whatsapp);
  const body = mail.searchParams.get('body');
  assert.equal(body,chat.searchParams.get('text'));
  assert(body.includes(note) && body.includes('C2H') && body.includes('6,000.00'));
  for (const [id,value] of [['people','1.5'],['people','0'],['months','-1'],['hours','745'],['rate','0'],['months','']]) {
    const previous = await page.inputValue('#'+id);
    await page.fill('#'+id,value);
    assert.equal(await total(),'—');
    assert(!(await url('#mail')).searchParams.get('body').includes('Illustrative total'));
    await page.fill('#'+id,previous);
  }
  await page.selectOption('#unit','month');
  assert.match(await total(),/EUR\s75\.00/);
  assert(!(await url('#chat')).searchParams.get('text').includes('hours'));
  await page.selectOption('#model','');
  assert.equal(await total(),'—');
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
          assert.equal(await page.locator('#workflow li').count(),7);
          await page.locator('#services summary').last().click();
          await page.locator('.markets button').nth(2).click();
          assert.equal(await page.locator('.markets button').nth(2).getAttribute('aria-pressed'),'true');
          await planner(page);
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
  await page.locator('#workflow').scrollIntoViewIfNeeded();
  await page.locator('#workflow ol.traced').waitFor();
  await context.close();

  const fallback = await browser.newPage({javaScriptEnabled:false});
  await fallback.goto(origin+'/clients/');
  assert(await fallback.locator('#mail').isVisible());
  assert.equal(await fallback.getAttribute('#mail','href'),links.business);
  assert.equal(await fallback.locator('#models article').count(),3);
  assert(!await fallback.locator('#people').isVisible());
  await fallback.goto(origin+'/career/');
  assert(await fallback.locator('.path-intro a[download]').isVisible());
  assert.deepEqual(errors,[]);
  console.log('Both audience pages passed keyboard navigation, planner, links, media, responsive, motion, no-JS and axe checks.');
} finally {
  await browser.close();
}
