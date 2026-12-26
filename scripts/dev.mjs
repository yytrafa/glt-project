// Local preview. Rebuilds on every refresh. There is no Claude account here, so data stays in this browser.
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, buildPage } from './build.mjs';

const port = Number(process.env.PORT) || 5173;
createServer((req, res) => {
  const pic = req.url.match(/^\/home\/\d\.webp$/);
  if (pic) { try { res.writeHead(200, { 'content-type': 'image/webp' }).end(readFileSync(join(ROOT, 'site', pic[0]))); } catch { res.writeHead(404).end(); } return; }
  if (req.url.split('?')[0] !== '/') { res.writeHead(404).end(); return; }
  try {
    const { html } = buildPage();
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' }).end(html);
  } catch (e) {
    res.writeHead(500, { 'content-type': 'text/plain; charset=utf-8' }).end(String(e));
  }
}).listen(port, '127.0.0.1', () => console.log(`GLT: http://localhost:${port}`));
