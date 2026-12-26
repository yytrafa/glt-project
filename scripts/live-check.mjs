// Is the published site up, and is it the same page as this checkout builds?
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from './build.mjs';

const URL_ = 'https://yytrafa.github.io/glt-project/';
execFileSync('npm', ['run', '-s', 'site'], { cwd: ROOT, stdio: 'ignore' });
const get = p => execFileSync('curl', ['-fsS', '--retry', '3', '-m', '30', URL_ + p], { maxBuffer: 1e8 });

let bad = 0;
for (const f of ['index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png', ...[1, 2, 3, 4, 5].map(n => `home/${n}.webp`)]) {
  try {
    const same = get(f).equals(readFileSync(join(ROOT, 'dist/site', f)));
    console.log(`${same ? 'ok     ' : 'DIFFERS'} ${f}`);
    if (!same) bad++;
  } catch (e) { console.log(`DOWN    ${f}: ${String(e.stderr || e.message).trim()}`); bad++; }
}
process.exit(bad ? 1 : 0);
