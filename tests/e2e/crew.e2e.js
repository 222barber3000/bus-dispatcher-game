// Автобусы из гаража: сколько куплено, столько и едет (до лимита уровня). Если куплено больше,
// перед уровнем окно «Автобусы на рейс»: время стоит, пока игрок не выберет и не нажмёт «Поехали».
import { test, expect } from '@playwright/test';
import { openGame, startLevel, tap } from './helpers.js';

test('куплено больше, чем можно на уровень: выбор автобусов перед стартом', async ({ page }) => {
  const errors = await openGame(page, { garage: { buses: ['city', 'van', 'long'] } });
  await startLevel(page, 3);                                   // уровень 3: до 2 автобусов
  const card = page.locator('[data-crew]');
  await expect(card).toBeVisible();
  await expect(page.locator('[data-crew-bus]')).toHaveCount(3);
  await expect(page.locator('[data-crew-count]')).toHaveText('Выбрано 2 из 2');
  const t0 = await page.evaluate(() => window.__game.state.g.timeLeft);
  await page.waitForTimeout(1500);
  expect(await page.evaluate(() => window.__game.state.g.timeLeft), 'время стоит, пока выбираем').toBe(t0);
  await tap(page, page.locator('[data-crew-bus="2"]'));       // «Гармошка» вместо второго
  await expect(page.locator('[data-crew-bus="2"]')).toHaveAttribute('data-on', '1');
  await expect(page.locator('[data-crew-bus="1"]')).toHaveAttribute('data-on', '0');
  await tap(page, page.locator('[data-crew-go]'));
  await expect(card).toHaveCount(0);
  const mids = await page.evaluate(() => window.__game.busStates().map(b => b.g.mid));
  expect(mids).toEqual(['city', 'long']);
  await page.waitForFunction(t => window.__game.state.g.timeLeft < t, t0, { timeout: 5000 });
  expect(errors).toEqual([]);
});

test('куплено не больше лимита: окна нет, едут все купленные', async ({ page }) => {
  await openGame(page, { garage: { buses: ['city', 'van', 'mini'] } });
  await startLevel(page, 6);                                   // уровень 6: до 3 автобусов
  await expect(page.locator('[data-crew]')).toHaveCount(0);
  expect(await page.evaluate(() => window.__game.busStates().map(b => b.g.mid))).toEqual(['city', 'van', 'mini']);
});

test('гараж: подсказка про место на маршруте и покупка ещё одного такого же автобуса', async ({ page }) => {
  await page.addInitScript(() => { if (!sessionStorage.getItem('coins')) { localStorage.setItem('busdisp.coins', '5000'); sessionStorage.setItem('coins', '1'); } });
  await openGame(page);
  await page.getByText('ГАРАЖ', { exact: true }).click();
  const fleet = page.locator('[data-garage-fleet]');
  await expect(fleet).toContainText('В парке 1 автобус');
  await expect(fleet).toContainText('ещё одно место на маршруте');
  await expect(page.locator('[data-garage-buy]')).toContainText('ЕЩЁ ОДИН · 600');
  await page.locator('[data-garage-buy]').click();
  await expect(fleet).toContainText('В парке 2 автобуса');
  await expect(page.locator('[data-garage-name]')).toContainText('в парке: 2');
});
