// Make a self-contained private copy of the production build for local review.
import { readFileSync, mkdirSync, writeFileSync, readdirSync } from 'node:fs';
import { extname, basename } from 'node:path';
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
const licenses = readdirSync('dist/licenses').map(name =>
  readFileSync('dist/licenses/'+name,'utf8')).join('\n\n');
let page = readFileSync('dist/index.html','utf8')
  .replace(/<link rel="stylesheet" href="([^"]+)">/g, (_,path)=>{
    const css=readFileSync('dist'+path,'utf8').replace(/url\(["']?(\/[^"')]+)["']?\)/g,(__,u)=>'url('+embed(u)+')');
    return '<style>'+css+'</style>';
  })
  .replace(/ srcset="[^"]+" sizes="[^"]+"/g,'')
  .replace(/src="(\/[^"]+)"/g,(_,path)=>'src="'+embed(path)+'"')
  .replace(/href="(\/[^"]+\.svg)"/g,(_,path)=>'href="'+embed(path)+'"')
  .replace(/href="(\/[^"]+\.pdf)" download/g,(_,path)=>'href="'+embed(path)+'" download="'+basename(path)+'"')
  .replace(/<meta property="og:image(:alt)?"[^>]*>/g,'')
  .replace('</head>',()=>'<template id="licenses">'+licenses.replaceAll('&','&amp;').replaceAll('<','&lt;')+'</template></head>');
assert(!/(?:src|href)="\//.test(page),'Unresolved local paths remain');
mkdirSync('portable',{recursive:true});
writeFileSync('portable/Shashank-Sahu-Portfolio.html',page);
