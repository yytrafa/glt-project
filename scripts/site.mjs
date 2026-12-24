// Builds the standalone website for GitHub Pages in dist/site/: the same page, plus a home screen icon and manifest.
import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, buildPage } from './build.mjs';

const HEAD = `<link rel="manifest" href="manifest.webmanifest">
<link rel="apple-touch-icon" href="apple-touch-icon.png">
<meta name="apple-mobile-web-app-title" content="GLT">
</head>`;

const out = join(ROOT, 'dist/site');
const { html } = buildPage();
if (html.split('</head>').length !== 2) throw new Error('expected exactly one </head>');
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
cpSync(join(ROOT, 'site'), out, { recursive: true });
writeFileSync(join(out, 'index.html'), html.replace('</head>', () => HEAD));
console.log('dist/site: ready');
