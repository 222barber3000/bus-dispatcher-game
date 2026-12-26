// Нажатия пальцем: пауза через меню, сбор бонусной монеты, выбор маршрута стрелкой.
import { test, expect } from '@playwright/test';
import { openGame, startLevel, gameState, tap } from './helpers.js';

test('меню ставит игру на паузу: время и автобус стоят, после закрытия едут дальше', async ({ page }) => {
  const errors = await openGame(page);
  await startLevel(page, 2, { buses: 1 });
  // дождаться, пока автобус поедет
  await page.waitForFunction(() => window.__game.state.g.moving && window.__game.visDist() > 60, null, { timeout: 15_000 });
  await tap(page, page.getByLabel('Уровни', { exact: true }));
  await expect.poll(async () => (await gameState(page)).menuOpen).toBe(true);
  const a = await gameState(page);
  await page.waitForTimeout(2500);
  const b = await gameState(page);
  expect(b.timeLeft, 'время на паузе не идёт').toBe(a.timeLeft);
  expect(Math.abs(b.dist - a.dist), 'автобус на паузе стоит').toBeLessThan(0.5);
  await tap(page, page.getByLabel('Назад').first());
  await expect.poll(async () => (await gameState(page)).menuOpen).toBe(false);
  // после закрытия меню автобус едет дальше, а время снова идёт
  await expect.poll(async () => (await gameState(page)).dist, { timeout: 5000 }).toBeGreaterThan(b.dist + 5);
  await expect.poll(async () => (await gameState(page)).timeLeft, { timeout: 4000 }).toBeLessThan(b.timeLeft);
  expect(errors).toEqual([]);
});

test('бонусную монету забирают нажатием пальцем', async ({ page }) => {
  const errors = await openGame(page);
  await startLevel(page, 2, { buses: 1 });
  // монета появляется не раньше 15 с от старта: сдвигаем её часы, чтобы не ждать
  await page.evaluate(() => { const G = window.__game; G.bonusTick(); G._bT = G._bNext - 300; });
  const coin = page.locator('[data-bonus-tap]');
  await expect(coin).toBeVisible({ timeout: 5000 });
  const before = await gameState(page);
  const value = before.bonus.big ? 75 : 25;
  await tap(page, coin);
  await expect(coin).toHaveCount(0);
  const after = await gameState(page);
  expect(after.bonusGot).toBe(1);
  expect(after.coinsRun).toBe(before.coinsRun + value);
  // монета летит в счётчик с подписью «+25» (или «+75»)
  await expect(page.locator('.bonus-plus')).toHaveText('+' + value);
  expect(errors).toEqual([]);
});

test('монета не перехватывает нажатие на кнопку, даже если окажется прямо на ней', async ({ page }) => {
  const errors = await openGame(page);
  await startLevel(page, 2, { buses: 1 });
  await page.waitForFunction(() => window.__game.state.g.waiting, null, { timeout: 15_000 });
  const btn = page.locator('.stage-scene .map-btn').first();
  const box = await btn.boundingBox();
  // большая монета ровно по центру стрелки
  await page.evaluate(([x, y]) => window.__game.setState(s => ({ g: { ...s.g, bonusShown: 1, bonus: { x, y, big: true, k: 1, life: 60_000, until: 1e9 } } })),
    [box.x + box.width / 2, box.y + box.height / 2]);
  await expect(page.locator('[data-bonus-tap]')).toBeVisible();
  await tap(page, btn);
  await expect.poll(async () => (await gameState(page)).waiting).toBe(false);
  expect((await gameState(page)).bonusGot).toBe(0);
  expect(errors).toEqual([]);
});

test('на паузе монету забрать нельзя', async ({ page }) => {
  await openGame(page);
  await startLevel(page, 2, { buses: 1 });
  await page.evaluate(() => { const G = window.__game; G.bonusTick(); G._bT = G._bNext - 300; });
  const coin = page.locator('[data-bonus-tap]');
  await expect(coin).toBeVisible({ timeout: 5000 });
  const box = await coin.boundingBox();
  await tap(page, page.getByLabel('Уровни', { exact: true }));
  await expect.poll(async () => (await gameState(page)).menuOpen).toBe(true);
  await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
  const s = await gameState(page);
  expect(s.bonusGot).toBe(0);
  expect(s.coinsRun).toBe(0);
});

test('стрелка у перекрёстка отправляет автобус по выбранному маршруту', async ({ page }) => {
  const errors = await openGame(page);
  await startLevel(page, 2, { buses: 1 });
  // автобус подъезжает к перекрёстку и ждёт выбора
  await page.waitForFunction(() => { const g = window.__game.state.g; return g.waiting && g.bus.node === 'j1'; }, null, { timeout: 15_000 });
  const arrows = page.locator('.stage-scene .press-1:visible');
  await expect(arrows.first()).toBeVisible();
  // нижняя стрелка: к южной остановке
  const boxes = await arrows.evaluateAll(els => els.map(e => e.getBoundingClientRect().top));
  const lowest = boxes.indexOf(Math.max(...boxes));
  await tap(page, arrows.nth(lowest));
  await expect.poll(async () => (await gameState(page)).node, { timeout: 10_000 }).toBe('b');
  expect((await gameState(page)).dir).toBe('down');
  expect(errors).toEqual([]);
});

test('проезд на красную: сразу надпись, звезда на ней только в первый раз', async ({ page }) => {
  const errors = await openGame(page);
  await startLevel(page, 2, { buses: 1 });
  const pop = page.locator('[data-risk-pop]');
  // едем на стрелку; опасность подставляем сами, чтобы не ждать машину
  const ride = async red => {
    await page.waitForFunction(() => window.__game.state.g.waiting, null, { timeout: 20_000 });
    await page.evaluate(v => { window.__game.riskyMove = () => v; }, red);
    await tap(page, page.locator('.stage-scene .map-btn').first());
    await expect.poll(async () => (await gameState(page)).waiting).toBe(false);
  };
  await ride(false);
  await expect(pop).toHaveCount(0);
  await ride(true);
  await expect(pop).toHaveText(/^Проезд на красную−$/);
  await expect(pop.locator('svg')).toHaveCount(1);
  await ride(true);
  await expect(pop).toHaveText('Проезд на красную');
  expect(errors).toEqual([]);
});
