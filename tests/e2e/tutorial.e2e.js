// Обучение: урок на первом уровне (облачка у места действия, рука на кнопке) и кнопка «Скрыть».
import { test, expect } from '@playwright/test';
import { openGame, startLevel, tap } from './helpers.js';

const bubble = (page, step) => page.locator(`[data-tut-bubble="${step}"]`);

test('новичок: «ИГРАТЬ» сразу открывает первый уровень, рука показывает кнопку, часы ждут', async ({ page }) => {
  const errors = await openGame(page, { unlocked: 1 });
  await page.getByText('ИГРАТЬ', { exact: true }).click();
  await expect(page.getByText('УРОВЕНЬ 1', { exact: true })).toBeVisible();
  await expect(bubble(page, '1')).toBeVisible();
  // автобус полный: рука на кнопке, время стоит, пока игрок не нажмёт
  await expect(page.locator('[data-tut-hand]')).toBeVisible({ timeout: 15_000 });
  await expect(bubble(page, '3')).toBeVisible();
  const left = () => page.evaluate(() => window.__game.state.g.timeLeft);
  const before = await left();
  await page.waitForTimeout(2500);
  expect(await left()).toBe(before);
  // облачко и рука не мешают нажать на кнопку
  await tap(page, page.locator('.stage-scene .press-1').first());
  await expect(page.locator('[data-tut-hand]')).toBeHidden();
  // после первого рейса облачко показывает на счётчик
  await expect(bubble(page, '✓')).toContainText('8 из 16', { timeout: 15_000 });
  await expect.poll(left).toBeLessThan(before);
  expect(errors).toEqual([]);
});

test('кто уже играл, после «ИГРАТЬ» видит меню маршрутов', async ({ page }) => {
  await openGame(page, { unlocked: 2 });
  await page.getByText('ИГРАТЬ', { exact: true }).click();
  await expect(page.getByText('Маршруты города', { exact: true })).toBeVisible();
});

test('«Скрыть» убирает подсказку до конца заезда, игра идёт дальше', async ({ page }) => {
  const errors = await openGame(page);
  await startLevel(page, 1, { buses: 1 });
  const tip = bubble(page, '1');
  await expect(tip).toBeVisible({ timeout: 15_000 });
  await page.screenshot({ path: 'test-results/e2e/подсказка-скрыть.png' });
  await tap(page, page.locator('[data-tut-hide]'));
  await expect(tip).toBeHidden();
  // та же подсказка не возвращается, пока автобус едет к остановке
  await page.waitForTimeout(600);
  await expect(tip).toBeHidden();
  expect(await page.evaluate(() => window.__game.state.g.status)).toBe('play');
  // на следующем шаге — уже другая подсказка, и её тоже можно скрыть
  await expect(page.locator('[data-tut-hide]')).toBeVisible({ timeout: 30_000 });
  expect(errors).toEqual([]);
});
