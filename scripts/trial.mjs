// Adds a trial copy of another branch's app to the website, at /try/: node scripts/trial.mjs <checkout of that branch>
// It keeps its own storage and has no Firebase, so trying things there never touches real shots, accounts or usage counts.
import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { ROOT } from './build.mjs';

const src = resolve(process.argv[2]);
execFileSync(process.execPath, [join(src, 'scripts/build.mjs')], { cwd: src, stdio: 'inherit' });
let html = readFileSync(join(src, 'dist/index.html'), 'utf8');
const swap = (from, to) => { if (html.split(from).length !== 2) throw new Error('expected exactly one ' + from); html = html.replace(from, () => to); };
const key = html.match(/apiKey:'[^']*'/);
if (!key) throw new Error('no apiKey found');
swap(key[0], "apiKey:''");
// must run before any script of the app
if (html.search(/<script/) < html.indexOf('</title>')) throw new Error('a script runs before the title');
swap('</title>', `</title>
<meta name="robots" content="noindex">
<link rel="apple-touch-icon" href="apple-touch-icon.png">
<meta name="apple-mobile-web-app-title" content="GLT trial">
<script>for(const m of ['getItem','setItem','removeItem']){const f=Storage.prototype[m];Storage.prototype[m]=function(k,...v){return f.call(this,'try:'+k,...v)}}
addEventListener('DOMContentLoaded',()=>{const b=document.createElement('div');b.textContent='Trial copy';b.style.cssText='position:fixed;top:env(safe-area-inset-top,0);left:50%;transform:translateX(-50%);z-index:99999;background:#ff8a2a;color:#1a0d00;font:700 12px/1 system-ui;padding:4px 10px 5px;border-radius:0 0 8px 8px;pointer-events:none';document.body.append(b)})</script>`);
const out = join(ROOT, 'dist/site/try');
mkdirSync(out, { recursive: true });
writeFileSync(join(out, 'index.html'), html);
copyFileSync(join(ROOT, 'dist/site/apple-touch-icon.png'), join(out, 'apple-touch-icon.png'));
console.log('dist/site/try: ready');
