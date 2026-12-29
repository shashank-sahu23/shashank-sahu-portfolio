import { strict as assert } from 'node:assert';
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { chromium } from 'playwright';
import { AxeBuilder } from '@axe-core/playwright';
import { clients, profile, links, event } from '../src/profile.ts';

const origin = process.env.TEST_URL || 'http://127.0.0.1:3000';
const executablePath = process.env.CHROME_PATH || (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined);
const browser = await chromium.launch({executablePath});
const errors = [];
try {
  const context = await browser.newContext({reducedMotion:'reduce', acceptDownloads:true});
  const page = await context.newPage();
  page.on('pageerror', e => errors.push(e.message));
  page.on('response', r => {if (r.status() >= 400) errors.push(r.status()+' '+r.url())});
  page.setDefaultTimeout(12000);

  await page.goto(origin, { waitUntil:'load', timeout:30000 });
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([...document.images].map(img => {img.loading = 'eager';return img.decode()}));
  });
  assert.equal(await page.locator('h1').innerText(), profile.name);
  assert.equal(await page.locator('.role').innerText(), profile.role);
  assert.equal(await page.locator('.clients a').count(), clients.length);
  for (const client of clients) {
    const a = page.locator('.clients').getByRole('link',{name:client.name});
    assert.equal(await a.getAttribute('href'), client.url);
    assert.equal(await a.getAttribute('target'), '_blank');
  }
  const destinations = await page.locator('a').evaluateAll(as => as.map(a=>a.getAttribute('href')));
  for (const url of ['mailto:'+profile.email, links.call, links.business, links.career, links.meeting, profile.linkedin, event.url]) {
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
  const widths = [320,360,375,390,414,480,600,720,721,768,840,841,912,950,1024,1140,1200,1280,1366,1440,1536,1920,2560];
  for (const width of widths) {
    await page.setViewportSize({width, height:width>1024?850:800});
    const result = await page.evaluate(() => {
      const box = selector => document.querySelector(selector).getBoundingClientRect();
      const name = box('h1'), image = box('.portrait img'), button=box('.actions .secondary');
      return {
        fits: document.documentElement.scrollWidth<=innerWidth,
        nameFits:name.right<=innerWidth,
        noOverlap: name.bottom<image.top || name.right<image.x + .49*image.width,
        buttonsClear:button.bottom<image.top || button.right<image.x+.34*image.width,
        reducedMotion:getComputedStyle(document.documentElement).scrollBehavior==='auto',
      };
    });
    for (const [name,pass] of Object.entries(result)) if(!pass)errors.push(width+' '+name);
  }
  console.log('Viewport checks completed from 320 to 2560 px.');
  for (const width of [1440,390]) {
    await page.setViewportSize({width, height:880});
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
    for(const id of ['about','expertise','experience','stories']) {
      if(small)await toggle.click();
      await nav.locator('[href="#'+id+'"]').click();
      await page.waitForURL('**/#'+id);
      if (small) assert(!await nav.isVisible());
      await page.waitForFunction(id => Math.abs(document.querySelector('#'+id).getBoundingClientRect().top - 68)<7, id);
    }
    if(event.photos.length>1) {
      for(const [label,i] of [['Next',1],['Previous',0]]) {
        await page.getByRole('button',{name:label+' event photo'}).click();
        assert(await page.getByAltText(event.photos[i].alt).isVisible());
        await page.getByAltText(event.photos[i].alt).evaluate(img=>img.decode());
      }
    }
    await page.locator('.talk').click();
    await page.waitForURL('**/#contact');
    await page.locator('footer a').click();
    await page.waitForURL('**/#home');
    for(const d of await page.locator('details').all()) {
      const summary=d.locator('summary');
      await summary.click();
      assert(await d.evaluate(el=>el.open));
      await summary.press('Enter');
      assert(!await d.evaluate(el=>el.open));
    }
    await page.evaluate(()=>window.scrollTo(0,0));
    const report = await new AxeBuilder({ page })
      .withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze();
    for(const violation of report.violations)errors.push({width,id:violation.id,nodes:violation.nodes.map(n=>[n.target,n.failureSummary])});
    console.log('Interactions and automated accessibility audit finished at '+width+' px.');
  }
  assert.deepEqual(errors,[]);
  console.log('Checks passed.');
} finally {
  await browser.close();
}
