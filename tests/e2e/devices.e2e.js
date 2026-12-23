// Размеры экранов: телефоны, планшет и компьютер. Всё важное целиком на экране и не закрывает друг друга.
// На GitHub этот файл идёт ещё и в WebKit — движке Safari (проект «safari» в playwright.config.js).
import { test, expect } from '@playwright/test';
import { LEVELS, openGame, startLevel, gameState, drive } from './helpers.js';

const SIZES = [
  { name: 'iPhone 11 в Safari', w: 800, h: 313 },   // 896×414 минус панель Safari и вырезы
  { name: 'маленький телефон', w: 667, h: 325 },
  { name: 'iPad', w: 1180, h: 820 },
  { name: 'компьютер', w: 1920, h: 1080 },
];
const patch = (page, x) => page.evaluate(x => { const G = window.__game; G.setState(s => ({ g: Object.assign({}, s.g, x) })); }, x);
const quick = (page, n) => page.evaluate(n => { const G = window.__game; G.setState({ g: Object.assign(G.newGame(n), { titleOpen: false, crewOpen: false }) }); }, n);

for (const S of SIZES) {
  test(`${S.name}: окно победы со всеми строками помещается`, async ({ page }) => {
    await page.setViewportSize({ width: S.w, height: S.h });
    const errors = await openGame(page);
    await startLevel(page, 5);
    await patch(page, { status: 'win', delivered: 48, coinsRun: 350, gone: 4, bonusShown: 3, bonusGot: 2, risky: 2 });
    await expect(page.locator('[data-result]')).toBeVisible();
    await patch(page, { newBuses: ['long'], newRecord: true, starBonus: 150 });   // после записи победы
    await expect(page.locator('[data-new-bus]')).toBeVisible();
    const box = await page.evaluate(() => { const e = document.querySelector('[data-result]'); return { top: e.offsetTop, bottom: e.offsetTop + e.offsetHeight }; });
    expect(box.top).toBeGreaterThanOrEqual(4);
    expect(box.bottom).toBeLessThanOrEqual(386);
    expect(errors).toEqual([]);
  });

  test(`${S.name}: панель, кнопки, подсказка и таблички не закрывают друг друга`, async ({ page }) => {
    await page.setViewportSize({ width: S.w, height: S.h });
    await page.addInitScript(() => localStorage.setItem('busdisp.coins', '12345'));   // длинный счётчик монет
    await openGame(page);
    await startLevel(page, 4, { buses: 1 });
    for (const big of [false, true]) {
      await page.evaluate(b => { window.__game.opts = { ...window.__game.opts, bigFont: b }; }, big);
      for (const L of LEVELS.slice(0, 10)) {
        await quick(page, L.n);
        await expect(page.locator('[data-hud]')).toContainText(`УРОВЕНЬ ${L.n}`);
        const bad = await page.evaluate(() => {
          const R = e => e.getBoundingClientRect(), sc = R(document.querySelector('.stage-scene')), hud = document.querySelector('[data-hud]');
          const hit = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1;
          const top = [hud, ...hud.nextElementSibling.children], out = [];
          for (const t of document.querySelectorAll('[data-terminal]')) {
            const r = R(t);
            if (r.left < sc.left - 1 || r.right > sc.right + 1 || r.top < sc.top - 1 || r.bottom > sc.bottom + 1) out.push('за краем: ' + t.dataset.terminal);
            if (top.some(e => hit(R(e), r))) out.push('закрыта: ' + t.dataset.terminal);
          }
          if (top.slice(1).some(e => hit(R(e), R(hud)))) out.push('панель на кнопках');
          return out;
        });
        expect(bad, `уровень ${L.n}, крупный интерфейс: ${big}`).toEqual([]);
      }
    }
    // первая подсказка 4-го уровня стоит вверху, рядом с панелью
    await quick(page, 4);
    await page.evaluate(() => window.__game.schedule(100));
    const tip = page.locator('[data-tut-hide]');
    await expect(tip).toBeVisible({ timeout: 15_000 });
    await expect.poll(() => page.evaluate(() => {
      const hud = document.querySelector('[data-hud]').getBoundingClientRect(), t = document.querySelector('[data-tut-hide]').parentNode.parentNode.getBoundingClientRect();
      return t.left - hud.right;
    }), { message: 'между панелью и подсказкой есть зазор' }).toBeGreaterThan(0);
  });
}

test('самый тяжёлый уровень (ночь, дождь, четыре автобуса) едет без ошибок', async ({ page }) => {
  const errors = await openGame(page, { garage: { buses: ['city', 'long', 'dd', 'van'] } });
  await startLevel(page, 10);
  const before = await gameState(page);
  // gameState показывает только тот автобус, чей ход был последним, — он может ещё стоять в очереди на въезде.
  // Поэтому смотрим на все сразу: выехал тот, кто уже не на въезде или пошёл на следующий рейс (номер больше 4)
  const left = () => page.evaluate(() => window.__game.busStates().filter(s => s.g.bus.node !== 'IN' || s.g.bus.no > 4).length);
  await drive(page, 12_000);
  for (let i = 0; i < 6 && await left() < 4; i++) await drive(page, 3_000);
  const after = await gameState(page);
  expect(after.status).toBe('play');
  expect(after.timeLeft).toBeLessThan(before.timeLeft);
  expect(await left(), 'выехали все четыре автобуса').toBe(4);
  expect(errors).toEqual([]);
});
