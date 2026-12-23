// Fast checks with no browser: every file is included, JavaScript parses, no duplicate ids.
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { Script } from 'node:vm';
import { ROOT, buildPage } from './build.mjs';

const KNOWN_DUPLICATE_IDS = ['tskip']; // docs/known-issues.md #1. Remove when fixed.
const errors = [];
const { html, files } = buildPage();

const onDisk = readdirSync(join(ROOT, 'src'), { recursive: true, withFileTypes: true })
  .filter(f => f.isFile() && f.name !== 'index.html')
  .map(f => join(f.parentPath, f.name).slice(join(ROOT, 'src').length + 1).replaceAll('\\', '/'));
for (const f of onDisk) if (!files.includes(f)) errors.push(`src/${f} is not included in src/index.html`);

const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
scripts.forEach((code, i) => {
  try { new Script(code, { filename: `script-${i + 1}` }); }
  catch (e) { errors.push(`script ${i + 1} does not parse: ${e.message}\n${String(e.stack).split('\n').slice(0, 3).join('\n')}`); }
});

const markup = html.replace(/<(script|style)\b[\s\S]*?<\/\1>/g, '');
const ids = [...markup.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]);
for (const id of new Set(ids.filter((x, i) => ids.indexOf(x) !== i)))
  if (!KNOWN_DUPLICATE_IDS.includes(id)) errors.push(`id="${id}" is used twice`);

if (/@include /.test(html)) errors.push('an @include line was not replaced');
if (html.includes('\uFFFD')) errors.push('broken character (U+FFFD): a file is not saved as UTF-8');

if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
console.log(`check OK: ${files.length} files, ${scripts.length} scripts, ${ids.length} ids`);
