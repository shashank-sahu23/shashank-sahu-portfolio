// Renders scene.html for each concept. Usage: node design/expertise/render.mjs [scale] [concept...]
import { chromium } from 'playwright';
import { writeFileSync } from 'node:fs';
const [scale='1', ...only] = process.argv.slice(2);
const W = Math.round(1600*+scale), H = Math.round(1260*+scale);
const b = await chromium.launch({executablePath:process.env.CHROME_PATH, args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p = await b.newPage({viewport:{width:800,height:600}});
p.on('console', m => { if (m.type()==='error') console.log('console:', m.text()); });
p.on('pageerror', e => console.log('pageerror:', e.message));
for (const c of (only.length ? only : ['leadership','clients','staffing'])) {
  const t = Date.now();
  await p.goto(`http://127.0.0.1:8123/design/expertise/scene.html?concept=${c}&w=${W}&h=${H}`);
  await p.waitForFunction(() => window.__done === true, null, {timeout: 90000});
  const url = await p.evaluate(() => document.querySelector('canvas').toDataURL('image/png'));
  writeFileSync(`design/expertise/render-${c}.png`, Buffer.from(url.split(',')[1], 'base64'));
  console.log(c, W, H, ((Date.now()-t)/1000).toFixed(1)+'s');
}
await b.close();
