// Меню: выход посреди уровня не сбрасывает заезд, после победы ждёт следующий уровень, всё работает с клавиатуры.
import { test, expect } from '@playwright/test';
import { openGame, startLevel, gameState, tap } from './helpers.js';

const patch = (page, more) => page.evaluate(more => {
  const G = window.__game;
  G.setState(s => ({ g: Object.assign({}, s.g, more === 'win' ? { status: 'win', delivered: G.goal, timeLeft: 60 } : more) }));
}, more);
const run = page => page.evaluate(() => { const g = window.__game.state.g; return { runId: g.runId, delivered: g.delivered, timeLeft: g.timeLeft }; });
const back = page => page.getByLabel('Меню', { exact: true });

test('«МЕНЮ» посреди уровня: «ПРОДОЛЖИТЬ» возвращает в тот же заезд', async ({ page }) => {
  const errors = await openGame(page);
  await startLevel(page, 4);
  await patch(page, { delivered: 20, timeLeft: 100 });
  await tap(page, back(page));
  const go = page.getByText('ПРОДОЛЖИТЬ', { exact: true });
  await expect(go).toBeVisible();
  const a = await run(page);
  await page.waitForTimeout(1500);
  expect(await run(page), 'на заставке заезд стоит').toEqual(a);
  await tap(page, go);
  await expect.poll(async () => (await run(page)).timeLeft, { timeout: 4000 }).toBeLessThan(a.timeLeft);
  const b = await run(page);
  expect(b.runId).toBe(a.runId);
  expect(b.delivered).toBeGreaterThanOrEqual(20);
  expect(errors).toEqual([]);
});

test('«МЕНЮ» посреди уровня: маршрут «ИДЁТ» продолжается, другой начинается с начала', async ({ page }) => {
  await openGame(page);
  await startLevel(page, 4);
  await patch(page, { delivered: 20, timeLeft: 100 });
  const { runId } = await run(page);
  await tap(page, back(page));
  await tap(page, page.getByText('МАРШРУТЫ', { exact: true }));
  await tap(page, page.getByText('Рынок', { exact: true }).first());
  expect((await run(page)).runId).toBe(runId);
  await tap(page, back(page));
  await tap(page, page.getByText('МАРШРУТЫ', { exact: true }));
  await page.locator('[data-level="2"]').click();
  await expect.poll(async () => (await gameState(page)).level).toBe(2);
  expect((await run(page)).delivered).toBe(0);
});

test('победа → «В МЕНЮ» → перезагрузка: игра ждёт на следующем уровне', async ({ page }) => {
  await openGame(page);
  await startLevel(page, 3);
  await patch(page, 'win');
  await tap(page, page.getByText('В МЕНЮ', { exact: true }));
  await expect(page.getByText('ИГРАТЬ', { exact: true })).toBeVisible();
  expect((await gameState(page)).level).toBe(4);
  await page.reload();
  await page.getByText('ИГРАТЬ', { exact: true }).waitFor({ timeout: 30_000 });
  await page.waitForFunction(() => !!window.__game);
  expect((await gameState(page)).level).toBe(4);
});

test('подпись «Улучшения работают…» только на вкладке «Улучшения»', async ({ page }) => {
  await openGame(page);
  await page.getByText('ГАРАЖ', { exact: true }).click();
  const note = page.getByText(/^Улучшения работают/);
  await page.locator('[data-garage-tab="1"]').click();
  await expect(note).toBeVisible();
  await page.locator('[data-garage-tab="2"]').click();
  await expect(page.locator('[data-garage-paint]').first()).toBeVisible();
  await expect(note).toHaveCount(0);
});

test('Esc закрывает настройки, Зал славы, гараж, карту мира и маршруты', async ({ page }) => {
  const errors = await openGame(page);
  const play = page.getByText('ИГРАТЬ', { exact: true });
  for (const name of ['НАСТРОЙКИ', 'ЗАЛ СЛАВЫ', 'ГАРАЖ']) {
    await page.getByText(name, { exact: true }).click();
    await expect(page.getByLabel('Назад')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByLabel('Назад'), name).toHaveCount(0);
    await expect(play).toBeVisible();
  }
  await play.click();
  await page.getByText('КАРТА МИРА', { exact: true }).click();
  await expect(page.locator('[data-world]')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('[data-world]')).toHaveCount(0);
  await expect(page.getByText('КАРТА МИРА', { exact: true })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(play).toBeVisible();
  expect(errors).toEqual([]);
});

test('Tab ходит по кнопкам заставки, Enter нажимает; под открытым экраном кнопки не ловятся', async ({ page }) => {
  await openGame(page);
  const focused = () => page.evaluate(() => document.activeElement.textContent.trim());
  await page.keyboard.press('Tab');
  expect(await focused()).toBe('ИГРАТЬ');
  await page.keyboard.press('Tab');
  expect(await focused()).toBe('ГАРАЖ');
  await page.keyboard.press('Enter');
  await expect(page.locator('[data-garage]')).toBeVisible();
  for (let i = 0; i < 12; i++) {
    await page.keyboard.press('Tab');
    expect(await page.evaluate(() => document.activeElement === document.body || !!document.activeElement.closest('[data-garage]'))).toBe(true);
  }
  await page.keyboard.press('Escape');
  // настройки: переключатель нажимается пробелом
  await page.getByText('НАСТРОЙКИ', { exact: true }).focus();
  await page.keyboard.press('Enter');
  const sw = page.getByRole('switch', { name: /Крупный интерфейс/ });
  await sw.focus();
  await page.keyboard.press('Space');
  await expect(sw).toHaveAttribute('aria-checked', 'true');
});
