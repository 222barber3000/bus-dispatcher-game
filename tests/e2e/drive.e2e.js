// Дорога между мирами: карта мира открывается из выбора маршрута, автобус едет сам,
// кнопки и клавиши перестраивают его по полосам.
import { test, expect } from '@playwright/test';
import { openGame, tap } from './helpers.js';

const meters = page => page.locator('[data-drive-meters]').innerText().then(t => parseInt(t, 10));
const busTop = page => page.locator('[data-drive-bus]').evaluate(e => parseFloat(e.style.top));

test('карта мира → дорога: метры растут, автобус перестраивается', async ({ page }) => {
  const errors = await openGame(page);
  await page.getByText('ИГРАТЬ', { exact: true }).click();
  await page.locator('[data-world-open]').click();
  await expect(page.locator('[data-world-node]')).toHaveCount(4);
  await page.locator('[data-world-go]').click();
  await expect(page.locator('[data-drive-bus]')).toBeVisible();
  await expect.poll(() => meters(page), { timeout: 8000 }).toBeGreaterThan(3);
  const mid = await busTop(page);
  // кнопка «влево» — автобус выше на полосу, стрелка вниз — обратно и ещё ниже
  await tap(page, page.locator('[data-drive-steer="-1"]'));
  await expect.poll(() => busTop(page)).toBeLessThan(mid - 50);
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowDown');
  await expect.poll(() => busTop(page)).toBeGreaterThan(mid + 50);
  // назад — снова карта мира
  await page.locator('[data-drive] [aria-label="Назад"]').click();
  await expect(page.locator('[data-drive]')).toHaveCount(0);
  await expect(page.locator('[data-world]')).toBeVisible();
  expect(errors).toEqual([]);
});
