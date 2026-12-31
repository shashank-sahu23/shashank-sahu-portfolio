// Make self-contained private copies of the production build for local review.
// Each page becomes one HTML file with its assets embedded; the files link to each other by relative path,
// so keep them together in the same folder. The enquiry forms and the live assistant need the hosted site.
import { readFileSync, mkdirSync, writeFileSync, readdirSync } from 'node:fs';
import { extname, basename, posix } from 'node:path';
import assert from 'node:assert/strict';

const mime = {
  '.woff2':'font/woff2', '.webp':'image/webp', '.svg':'image/svg+xml',
  '.png':'image/png', '.jpg':'image/jpeg', '.jpeg':'image/jpeg', '.pdf':'application/pdf',
};
function embed(path) {
  const type = mime[extname(path)];
  assert(type, 'Unsupported asset '+path);
  return 'data:'+type+';base64,'+readFileSync('dist'+path).toString('base64');
}
// Pages share one small script. A module can import it from a data URL, so it travels inside each file.
function script(path) {
  return readFileSync('dist'+path,'utf8').replace(/\b(from|import)(\s*\(?)["'](\.\.?\/[^"']+\.js)["']/g, (_, word, gap, file) =>
    word+gap+'"data:text/javascript;base64,'+Buffer.from(script(posix.join(posix.dirname(path), file))).toString('base64')+'"');
}
const pages = [
  { route: '/', source: 'dist/index.html', output: 'Shashank-Sahu-Portfolio.html' },
  { route: '/bengaluru-tech-summit-2026/', source: 'dist/bengaluru-tech-summit-2026/index.html', output: 'Bengaluru-Tech-Summit-2026.html' },
];
// Site links such as /#stories or /bengaluru-tech-summit-2026/ point to the matching file in the bundle.
function bundleLink(href) {
  const [path, hash] = href.split('#');
  const page = pages.find(p => p.route === path || p.route === path + '/');
  return page && page.output + (hash ? '#' + hash : '');
}
const licenses = readdirSync('dist/licenses').map(name =>
  readFileSync('dist/licenses/'+name,'utf8')).join('\n\n');

const built = {};
for (const { source, output } of pages) {
  let page = readFileSync(source,'utf8')
    .replace(/<link rel="stylesheet" href="([^"]+)">/g, (_,path)=>{
      const css=readFileSync('dist'+path,'utf8').replace(/url\(["']?(\/[^"')]+)["']?\)/g,(__,u)=>'url('+embed(u)+')');
      return '<style>'+css+'</style>';
    })
    .replace(/<script type="module" src="(\/[^"]+\.js)"><\/script>/g, (_,path)=>{
      return '<script type="module">'+script(path).replaceAll('</script','<\\/script')+'</script>';
    })
    .replace(/ srcset="[^"]+" sizes="[^"]+"/g,'')
    .replace(/src="(\/[^"]+)"/g,(_,path)=>'src="'+embed(path)+'"')
    .replace(/"src":"(\/[^"]+)"/g,(_,path)=>'"src":"'+embed(path)+'"') // photo viewer data
    .replace(/href="(\/[^"]+\.svg)"/g,(_,path)=>'href="'+embed(path)+'"')
    .replace(/href="(\/[^"]+\.pdf)" download/g,(_,path)=>'href="'+embed(path)+'" download="'+basename(path)+'"')
    .replace(/href="(\/[^"]*)"/g,(match,href)=>{ const file = bundleLink(href); return file ? 'href="'+file+'"' : match; })
    .replace(/<meta property="og:image(:alt)?"[^>]*>/g,'')
    .replace('</head>',()=>'<template id="licenses">'+licenses.replaceAll('&','&amp;').replaceAll('<','&lt;')+'</template></head>');
  assert(!/(?:src|href)="\//.test(page),'Unresolved local paths remain in '+output);
  assert(!/"src":"\//.test(page),'Unresolved photo data remains in '+output);
  built[output] = page;
}
// Every link between the files must reach an existing page and, where given, an existing section.
for (const [output, page] of Object.entries(built)) {
  for (const [, file, hash] of page.matchAll(/href="([^"#:]+\.html)(?:#([^"]*))?"/g)) {
    assert(built[file], output+' links to '+file+', which is not in the bundle');
    if (hash) assert(built[file].includes('id="'+hash+'"'), output+' links to a missing section '+file+'#'+hash);
  }
  for (const [, hash] of page.matchAll(/href="#([^"]+)"/g)) assert(page.includes('id="'+hash+'"'), output+' has a broken in-page link #'+hash);
}
mkdirSync('portable',{recursive:true});
for (const [output, page] of Object.entries(built)) writeFileSync('portable/'+output, page);
console.log('Portable bundle written: '+Object.keys(built).map(f => 'portable/'+f).join(', '));
