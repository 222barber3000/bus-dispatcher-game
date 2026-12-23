// Сложность в настоящем браузере: выбор в меню маршрутов, цель уровня, настройки, перезагрузка.
import { test, expect } from '@playwright/test';
import { openGame, startLevel, gameState, tap } from './helpers.js';

const pick = (page, where, id) => page.locator(`[data-difficulty="${where}"] [data-difficulty-id="${id}"]`);

test('«Водила» в меню маршрутов: больше пассажиров, выбор запоминается', async ({ page }) => {
  const errors = await openGame(page);
  await page.getByText('ИГРАТЬ', { exact: true }).click();
  await expect(pick(page, 'menu', 'amateur')).toHaveAttribute('aria-checked', 'true');
  await expect(page.getByText('48 пас. · 200 с', { exact: true })).toBeVisible();
  await tap(page, pick(page, 'menu', 'driver'));
  await expect(page.getByText('57 пас. · 200 с', { exact: true })).toBeVisible();
  await page.getByText('Мост через реку', { exact: true }).click();
  await expect(page.getByText('0 / 57 пас.')).toBeVisible();
  await page.reload();
  await page.getByText('ИГРАТЬ', { exact: true }).click();
  await expect(pick(page, 'menu', 'driver')).toHaveAttribute('aria-checked', 'true');
  expect(errors).toEqual([]);
});

test('смена сложности в настройках посреди уровня не трогает идущий заезд', async ({ page }) => {
  await openGame(page);
  await startLevel(page, 5);
  await page.evaluate(() => window.__game.openSettings());
  const before = await gameState(page);
  await tap(page, pick(page, 'settings', 'rookie'));
  await expect(pick(page, 'settings', 'rookie')).toHaveAttribute('aria-checked', 'true');
  await expect(page.getByText('начнёт действовать, когда уровень начнётся заново')).toBeVisible();
  await page.getByLabel('Назад').first().click();
  await expect(page.getByText(/\/ 48 пас\./)).toBeVisible();
  expect((await gameState(page)).timeLeft).toBeLessThanOrEqual(before.timeLeft);
});
