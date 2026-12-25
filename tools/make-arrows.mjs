// Стрелки на кнопках карты: тёмный знак без подложки, сам круг рисует .map-btn (src/ui/hud.css).
// Запуск: node tools/make-arrows.mjs. btn-down смотрит вверх, btn-up вниз, btn-go вправо: так их ждут уровни.
import { chromium } from 'playwright';
import { fileURLToPath } from 'node:url';

const S = 96, out = n => fileURLToPath(new URL(`../public/art/btn-${n}.png`, import.meta.url));
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: S, height: S } });
for (const [name, a] of [['down', 0], ['up', 180], ['go', 90]]) {
  await p.setContent(`<body style="margin:0"><svg width="${S}" height="${S}" viewBox="0 0 28 28" fill="none" stroke="#1a2127" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path transform="rotate(${a} 14 14)" d="M14 20.5V8M8 13.6 14 7.6l6 6"/></svg>`);
  await p.screenshot({ path: out(name), omitBackground: true });
}
await b.close();
