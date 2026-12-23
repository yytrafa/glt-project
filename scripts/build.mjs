// Joins src/ into one page: dist/index.html. An "@include" line is replaced by that file, byte for byte.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const INCLUDE = /^[ \t]*(?:\/\*|<!--) @include (\S+) (?:\*\/|-->)$/;

export function buildPage() {
  const files = [];
  const html = readFileSync(join(ROOT, 'src/index.html'), 'utf8').split('\n').map(line => {
    const m = line.match(INCLUDE);
    if (!m) return line;
    files.push(m[1]);
    return readFileSync(join(ROOT, 'src', m[1]), 'utf8').replace(/\n$/, '');
  }).join('\n');
  return { html, files };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { html, files } = buildPage();
  mkdirSync(join(ROOT, 'dist'), { recursive: true });
  writeFileSync(join(ROOT, 'dist/index.html'), html);
  console.log(`dist/index.html: ${files.length} files, ${Math.round(Buffer.byteLength(html) / 1024)} KB`);
}
