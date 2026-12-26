// Рендер карт уровней 1–10, автобусов и людей. Запуск: node tools/render-city/run.mjs [что через запятую] [масштаб] [проходы] [папка]
<<<<<<< HEAD
// Что: номера уровней (village-7 и mega-7 — та же карта в виде Деревни и Мегаполиса), men, cars, icons, bus-МОДЕЛЬ-ЦВЕТ (city, van, mini, dd, longf, longr; yellow, red, blue, green).
=======
// Что: номера уровней, men, folk, cars, icons, bus-МОДЕЛЬ-ЦВЕТ (city, van, mini, dd, longf, longr; yellow, red, blue, green).
>>>>>>> Прохожие в приглушённых цветах
// Крупные виды (hero.js) — hero-…, их список и упаковка в pack-hero.py.
// Экран загрузки (loading.js) — load-ЧАСТЬ и load-ЧАСТЬ-sh, упаковка в pack-load.py.
// Без аргументов — все карты в 3× и 40 проходов (около минуты на карту без видеокарты).
// На выходе PNG во временной папке; в webp их сжимает pack.py.
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';

<<<<<<< HEAD
const NUM = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], ALL = [...NUM, ...NUM.map(n => 'village-' + n), ...NUM.map(n => 'mega-' + n), 'men', 'cars', 'icons', ...['city', 'van', 'mini', 'dd', 'longf', 'longr'].flatMap(m => ['yellow', 'red', 'blue', 'green'].map(c => `bus-${m}-${c}`))].join();
=======
const ALL = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 'men', 'folk', 'cars', 'icons', ...['city', 'van', 'mini', 'dd', 'longf', 'longr'].flatMap(m => ['yellow', 'red', 'blue', 'green'].map(c => `bus-${m}-${c}`))].join();
>>>>>>> Прохожие в приглушённых цветах
const [list = ALL, scale = '3', samples = '40', dir = '.render'] = process.argv.slice(2);
const TYPE = { '.js': 'text/javascript', '.html': 'text/html' };
const srv = createServer(async (q, r) => {
  try { const p = normalize(decodeURI(q.url.split('?')[0])); r.writeHead(200, { 'content-type': TYPE[extname(p)] || 'application/octet-stream' }); r.end(await readFile(join(process.cwd(), p))); } catch { r.writeHead(404); r.end(); }
}).listen(0, '127.0.0.1');
await new Promise(r => srv.once('listening', r));
await mkdir(dir, { recursive: true });
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage();
p.setDefaultTimeout(0); p.on('pageerror', e => console.log('ошибка:', e.message));
await p.goto(`http://127.0.0.1:${srv.address().port}/tools/render-city/index.html`); await p.waitForFunction(() => window.ready && window.hero && window.load);
const png = (name, url) => writeFile(join(dir, name + '.png'), Buffer.from(url.split(',')[1], 'base64'));
for (const what of list.split(',')) {
  const t = Date.now(), [, theme = 'city', num] = what.match(/^(?:(village|mega)-)?(\d+)$/) || [], n = +num;
  if (what.startsWith('load-')) {   // load-shop, load-shop-sh (тень)…
    const [, part, sh] = what.split('-');
    await png(what, await p.evaluate(a => window.load(...a), [part, !!sh, +scale, +samples]));
    console.log(what, ((Date.now() - t) / 1000).toFixed(0) + ' с'); continue;
  }
  if (what.startsWith('hero-')) {   // hero-show-city-yellow-0, hero-shadow-city, hero-street…
    const [, f, ...a] = what.split('-');
    await png(what, await p.evaluate(([f, a, s, k]) => { const h = window.hero; return f === 'show' ? h.show(a[0], a[1], s, k, +(a[2] || 0)) : f === 'shadow' ? h.shadow(a[0], s, k) : h[f](s, k, a[0]); }, [f, a, +scale, +samples]));
    console.log(what, ((Date.now() - t) / 1000).toFixed(0) + ' с'); continue;
  }
  if (!n) {
    await png(what, await p.evaluate(([w, s, k]) => { const [, m, c] = w.split('-'); return m ? window.sprites.bus(m, c, s, k) : window.sprites[w](s, k); }, [what, what === 'men' || what === 'folk' ? 6 : +scale, +samples]));
    console.log(what, ((Date.now() - t) / 1000).toFixed(0) + ' с'); continue;
  }
  const r = await p.evaluate(a => window.city(...a), [n, +scale, +samples, theme]);
  for (const k of ['map', 'lit']) await png(`${k}-${what}`, r[k]);
  await writeFile(join(dir, `info-${what}.json`), JSON.stringify(r.info));
  console.log('карта', what, ((Date.now() - t) / 1000).toFixed(0) + ' с');
}
await b.close(); srv.close();
