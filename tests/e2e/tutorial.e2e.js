// Подсказки обучения: под текстом подсказки кнопка «Скрыть».
import { test, expect } from '@playwright/test';
import { openGame, startLevel, tap } from './helpers.js';

test('«Скрыть» убирает подсказку до конца заезда, игра идёт дальше', async ({ page }) => {
  const errors = await openGame(page);
  await startLevel(page, 1, { buses: 1 });
  const tip = page.getByText('Автобус едет к остановке', { exact: false });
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
