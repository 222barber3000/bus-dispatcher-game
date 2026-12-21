// Зал славы: кнопка на заставке, список достижений, плашка при получении.
import { test, expect } from '@playwright/test';
import { openGame, startLevel } from './helpers.js';
import { TROPHIES } from '../../src/game/trophies.js';

test('Зал славы открывается с заставки и показывает все достижения', async ({ page }) => {
  const errors = await openGame(page);
  await page.locator('[data-hall-btn]').click();
  await expect(page.getByText('Зал славы', { exact: true })).toBeVisible();
  await expect(page.locator('[data-trophy]')).toHaveCount(TROPHIES.length);
  await expect(page.locator('[data-trophy][data-have="1"]')).toHaveCount(0);
  // секретные до получения не раскрываются
  await expect(page.getByText('Секретное достижение', { exact: true })).toHaveCount(TROPHIES.filter(t => t.secret).length);
  await page.getByLabel('Назад').first().click();
  await expect(page.getByText('ИГРАТЬ', { exact: true })).toBeVisible();
  expect(errors).toEqual([]);
});

test('победа на первом уровне: плашка достижения и отметка в Зале славы', async ({ page }) => {
  const errors = await openGame(page);
  await startLevel(page, 1);
  await page.evaluate(() => {
    const G = window.__game;
    G.setState(s => ({ g: Object.assign({}, s.g, { status: 'win', delivered: G.goal, timeLeft: 20 }) }));
  });
  await expect(page.locator('[data-trophy-toast]')).toContainText('Первая смена');
  await page.getByText('В МЕНЮ', { exact: true }).click();
  await expect(page.locator('[data-hall-btn]')).toContainText(/\d/);   // счётчик новых
  await page.locator('[data-hall-btn]').click();
  await expect(page.locator('[data-trophy="first"]')).toHaveAttribute('data-have', '1');
  await expect(page.locator('[data-trophy="first"]')).toContainText('НОВОЕ');
  expect(errors).toEqual([]);
});
