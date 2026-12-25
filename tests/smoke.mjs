// Быстрая проверка: игра открывается, все уровни запускаются, нет ошибок.
// Запуск: npm run smoke  (один раз перед этим: npx playwright install chromium)
// Скриншоты кладутся в test-results/.
import { createServer } from 'vite';
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { LEVELS as ALL_LEVELS } from '../src/levels/index.js';

// все построенные уровни (src/levels): цель на панели — пассажиры × остановки
const LEVELS = ALL_LEVELS.map(l => ({ name: l.name, goal: `0 / ${l.crowd * (l.stops || 2)} пас.` }));
const url = process.argv[2];
const out = process.argv[3] || 'test-results/smoke';
mkdirSync('test-results', { recursive: true });

const server = url ? null : await createServer({ server: { port: 5199, strictPort: true }, logLevel: 'error' });
if (server) await server.listen();
const target = url || 'http://localhost:5199/';

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 900, height: 450 } });
const errors = [];
page.on('pageerror', e => errors.push('JS: ' + e.message));
// «Failed to load resource» не пишем: адрес такого запроса ловят обработчики ниже
page.on('console', m => { if (m.type() === 'error' && !m.text().startsWith('Failed to load resource')) errors.push('console: ' + m.text()); });
page.on('response', r => { if (r.status() >= 400) errors.push('HTTP ' + r.status() + ' ' + decodeURI(r.url())); });
page.on('requestfailed', r => { if (!/fonts\.(googleapis|gstatic)/.test(r.url())) errors.push('failed: ' + r.url()); });
// шрифты Google не нужны для проверки и могут быть недоступны
await page.route(/fonts\.(googleapis|gstatic)/, r => r.abort());
// открыть все уровни
await page.addInitScript(n => localStorage.setItem('busdisp.unlocked', String(n)), ALL_LEVELS.length);

let failed = false;
try {
  await page.goto(target);
  await page.getByText('ИГРАТЬ', { exact: true }).waitFor({ timeout: 15000 });
  await page.screenshot({ path: `${out}-title.png` });
  await page.getByText('ИГРАТЬ', { exact: true }).click();
  for (let i = 0; i < LEVELS.length; i++) {
    if (i) await page.getByLabel('Уровни', { exact: true }).click();
    await page.getByText(LEVELS[i].name, { exact: true }).first().click();
    await page.waitForTimeout(4000);
    await page.screenshot({ path: `${out}-level${i + 1}.png` });
    // слова «УРОВЕНЬ» и «пас.» на панели спрятаны для чтения вслух, поэтому берём textContent, а не видимый текст
    const level = await page.locator('.hud-level').textContent(), hud = await page.locator('[data-hud]').textContent();
    const ok = level === `УРОВЕНЬ ${i + 1}` && hud.includes(LEVELS[i].goal);
    console.log(`${ok ? 'OK  ' : 'FAIL'} уровень ${i + 1}: ${LEVELS[i].name}`);
    if (!ok) failed = true;
  }
} catch (e) {
  console.log('FAIL', e.message);
  failed = true;
}
const real = errors.filter(e => !/fonts\.(googleapis|gstatic)/.test(e));
if (real.length) { failed = true; console.log('Ошибки:\n  ' + real.join('\n  ')); }
await browser.close();
if (server) await server.close();
console.log(failed ? 'Проверка не прошла' : 'Проверка прошла');
process.exit(failed ? 1 : 0);
