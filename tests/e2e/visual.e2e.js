// Сравнение скриншотов с эталонами: экраны меню и карта каждого уровня.
// Эталоны лежат в tests/e2e/screenshots/. Если вид изменился нарочно (новая картинка, кнопка),
// обновите эталоны: npm run e2e:docker (в том же Docker-образе, что и проверка на GitHub)
// — и проверьте новые картинки глазами перед коммитом.
// При расхождении Playwright кладёт в test-results/ три картинки: эталон, сейчас и разницу.
import { test, expect } from '@playwright/test';
import { LEVELS, openGame, startLevel, mapLoaded } from './helpers.js';

// шрифты и все картинки (и фоновые) догрузились
const ready = page => mapLoaded(page);

// случайности игры (цвет следующего автобуса, пассажиры, машины) на снимках всегда одни и те же
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    let x = 12345;
    Math.random = () => { x = (x * 1103515245 + 12345) % 2147483648; return x / 2147483648; };
  });
});

test('заставка', async ({ page }) => {
  await openGame(page);
  await ready(page);
  await expect(page).toHaveScreenshot('заставка.png');
});

test('список маршрутов', async ({ page }) => {
  await openGame(page);
  await page.getByText('ИГРАТЬ', { exact: true }).click();
  await expect(page.getByText(LEVELS[0].name, { exact: true }).first()).toBeVisible();
  await ready(page);
  await expect(page).toHaveScreenshot('маршруты.png');
});

test('настройки', async ({ page }) => {
  await openGame(page);
  await page.getByText('НАСТРОЙКИ', { exact: true }).click();
  await page.getByLabel('Назад').first().waitFor();
  await ready(page);
  await expect(page).toHaveScreenshot('настройки.png');
});

test('гараж', async ({ page }) => {
  await openGame(page);
  await page.getByText('ГАРАЖ', { exact: true }).click();
  await page.locator('[data-garage-buy]').waitFor();
  await ready(page);
  await expect(page).toHaveScreenshot('гараж.png');
});

for (const L of LEVELS) {
  // только карта: дорога, остановки, дома и деревья. Автобус, машины и пассажиры двигаются
  // и появляются в случайные моменты, поэтому на этих снимках они скрыты.
  test(`карта уровня ${L.n}`, async ({ page }) => {
    await openGame(page);
    await startLevel(page, L.n);
    await page.evaluate(() => {
      const sc = document.querySelector('.stage-scene'), keep = 4 + (window.__game.curMap.tiles || []).length;
      [...sc.children].forEach((c, i) => { if (i >= keep) c.style.visibility = 'hidden'; });
    });
    await ready(page);
    await expect(page.locator('.stage-scene')).toHaveScreenshot(`карта-${L.n}.png`);
  });

  // панель сверху в начале уровня: номер, цель, кнопки; часы закрыты — они идут
  test(`панель уровня ${L.n}`, async ({ page }) => {
    await openGame(page);
    await startLevel(page, L.n);
    // под панелью только карта: машины, пассажиры и автобус скрыты
    await page.evaluate(() => {
      const sc = document.querySelector('.stage-scene'), keep = 4 + (window.__game.curMap.tiles || []).length;
      const kids = [...sc.children], hud = kids.findIndex(c => c.textContent.includes('УРОВЕНЬ'));
      kids.forEach((c, i) => { if (i >= keep && i < hud) c.style.visibility = 'hidden'; });
    });
    await ready(page);
    await expect(page).toHaveScreenshot(`панель-${L.n}.png`, {
      clip: { x: 0, y: 0, width: 844, height: 64 },
      mask: [page.getByText(/^\d+:\d\d$/)],
    });
  });
}
