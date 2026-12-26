// Снимает предметы прототипов: node prototypes/novelties/render/run.mjs (из корня проекта). Картинки — в prototypes/novelties/art.
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import sharp from 'sharp';
const TYPE = { '.js': 'text/javascript', '.html': 'text/html' };
const srv = createServer(async (q, r) => { try { const p = normalize(decodeURI(q.url.split('?')[0])); r.writeHead(200, { 'content-type': TYPE[extname(p)] || 'application/octet-stream' }); r.end(await readFile(join(process.cwd(), p))); } catch { r.writeHead(404); r.end(); } }).listen(0, '127.0.0.1');
await new Promise(r => srv.once('listening', r));
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage();
p.setDefaultTimeout(0); p.on('pageerror', e => console.log('ошибка:', e.message));
await p.goto(`http://127.0.0.1:${srv.address().port}/prototypes/novelties/render/index.html`); await p.waitForFunction(() => window.ready);
for (const n of await p.evaluate(() => Object.keys(window.props))) {
  const url = await p.evaluate(k => window.props[k](), n);
  await sharp(Buffer.from(url.split(',')[1], 'base64')).webp({ quality: 88 }).toFile(`prototypes/novelties/art/${n}.webp`); console.log(n);
}
await b.close(); srv.close();
