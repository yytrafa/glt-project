// Local preview. Rebuilds on every refresh. There is no Claude account here, so data stays in this browser.
import { createServer } from 'node:http';
import { buildPage } from './build.mjs';

const port = Number(process.env.PORT) || 5173;
createServer((req, res) => {
  if (req.url.split('?')[0] !== '/') { res.writeHead(404).end(); return; }
  try {
    const { html } = buildPage();
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' }).end(html);
  } catch (e) {
    res.writeHead(500, { 'content-type': 'text/plain; charset=utf-8' }).end(String(e));
  }
}).listen(port, '127.0.0.1', () => console.log(`GLT: http://localhost:${port}`));
