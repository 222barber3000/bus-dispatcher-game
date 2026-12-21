// Пауза и сохранение прогресса в настоящем браузере.
import { test, expect } from '@playwright/test';
import { openGame, startLevel, gameState, tap } from './helpers.js';

// что движется на сцене: время, все автобусы (на 2-м уровне их два), пешеходы (их шаг — CSS-анимация) и машины
const snapshot = page => page.evaluate(() => {
  const G = window.__game, g = G.state.g;
  const anims = document.querySelector('.stage-scene').getAnimations({ subtree: true })
    .filter(a => a.playState === 'running').length;
  return { timeLeft: g.timeLeft, dist: G.visDist(), dists: G.forBuses(() => G.visDist()), fly: (g.flyA || 0) + (g.flyB || 0) + (g.flyC || 0), pauseOpen: !!g.pauseOpen, running: anims };
});

test('кнопка «Пауза»: замирает всё, «Продолжить» — игра идёт дальше', async ({ page }) => {
  const errors = await openGame(page);
  await startLevel(page, 2);
  await page.waitForFunction(() => window.__game.state.g.moving && window.__game.visDist() > 60, null, { timeout: 15_000 });
  await tap(page, page.locator('[data-pause]'));
  await expect(page.getByText('Пауза', { exact: true })).toBeVisible();
  // короткие переходы (подсветка, затухание, до 0,4 с), начатые в момент нажатия, успевают доиграть;
  // бесконечные анимации (шаг пешеходов, мигание) должны встать сразу и так и стоять
  await expect.poll(async () => (await snapshot(page)).running, { message: 'на паузе ни одна анимация на сцене не идёт', timeout: 1500 }).toBe(0);
  const a = await snapshot(page);
  expect(a.pauseOpen).toBe(true);
  await page.waitForTimeout(3000);
  const b = await snapshot(page);
  expect(b.timeLeft, 'время стоит').toBe(a.timeLeft);
  expect(b.dists.length).toBe(a.dists.length);
  a.dists.forEach((d, i) => expect(Math.abs(b.dists[i] - d), `автобус ${i + 1} стоит`).toBeLessThan(0.5));
  expect(b.fly, 'пешеходы не дошли и не вышли новые').toBe(a.fly);
  await tap(page, page.locator('[data-resume]'));
  await expect(page.getByText('Пауза', { exact: true })).toHaveCount(0);
  await expect.poll(async () => { const c = await snapshot(page); return c.dists.some((d, i) => d > b.dists[i] + 5); }, { timeout: 5000 }).toBe(true);
  await expect.poll(async () => (await gameState(page)).timeLeft, { timeout: 4000 }).toBeLessThan(b.timeLeft);
  expect(errors).toEqual([]);
});

test('Пробел ставит и снимает паузу', async ({ page }) => {
  await openGame(page);
  await startLevel(page, 1);
  await page.keyboard.press('Space');
  await expect.poll(async () => (await snapshot(page)).pauseOpen).toBe(true);
  await page.keyboard.press('Space');
  await expect.poll(async () => (await snapshot(page)).pauseOpen).toBe(false);
});

test('свернул вкладку посреди уровня — по возвращении ждёт «Пауза»', async ({ page }) => {
  await openGame(page);
  await startLevel(page, 2);
  const hide = h => page.evaluate(h => {
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => h });
    document.dispatchEvent(new Event('visibilitychange'));
  }, h);
  await hide(true);
  await hide(false);
  await expect(page.getByText('Пауза', { exact: true })).toBeVisible();
  const a = await snapshot(page);
  await page.waitForTimeout(1500);
  expect((await snapshot(page)).timeLeft).toBe(a.timeLeft);
});

test('после перезагрузки игра открывается на последнем уровне', async ({ page }) => {
  await openGame(page);
  await startLevel(page, 3);
  await page.reload();
  await page.getByText('ИГРАТЬ', { exact: true }).waitFor({ timeout: 30_000 });
  await page.waitForFunction(() => !!window.__game);
  expect((await gameState(page)).level).toBe(3);
});
