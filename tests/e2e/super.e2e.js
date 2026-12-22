// Кнопка супер-режима: стоит в левом нижнем углу, не закрывает нужное для игры и включается пальцем.
import { test, expect } from '@playwright/test';
import { openGame, startLevel, tap } from './helpers.js';

const charge = page => page.evaluate(() => {
  const G = window.__game;
  G.superTick();                                     // начало уровня: шкала с нуля
  G.setState(s => ({ g: Object.assign({}, s.g, { superCharge: G.superNeed() }) }));
});

test('кнопка «СУПЕР» не закрывает дорогу, таблички, стрелки, конечные и монеты', async ({ page }) => {
  const errors = await openGame(page);
  await startLevel(page, 2);
  // 2–10 нарисованы вручную, 11–20 собраны генератором
  for (let n = 2; n <= 20; n++) {
    await page.evaluate(lv => window.__game.startLevel(lv), n);
    await page.waitForFunction(lv => window.__game.state.g.level === lv, n);
    await charge(page);
    await expect(page.locator('[data-super="ready"]')).toBeVisible();
    // автобус подъехал к перекрёстку: стрелки на карте
    await page.waitForFunction(() => [...document.querySelectorAll('.stage-scene .press-1')].some(e => !e.closest('[data-super]')), null, { timeout: 15_000 });
    const res = await page.evaluate(() => {
      const G = window.__game, el = document.querySelector('[data-super]'), b = el.getBoundingClientRect();
      const label = [...el.querySelectorAll('div')].find(d => d.textContent === 'СУПЕР' && !d.children.length).getBoundingClientRect();
      const box = { left: Math.min(b.left, label.left), right: Math.max(b.right, label.right), top: b.top, bottom: Math.max(b.bottom, label.bottom) };
      const hits = [];
      // точка с запасом r вокруг неё
      const near = ([x, y], r) => x > box.left - r && x < box.right + r && y > box.top - r && y < box.bottom + r;
      for (const k of Object.keys(G.ROUTES)) {
        const cum = G.cum(k), len = cum[cum.length - 1];
        for (let d = 0; d <= len; d += 5) if (near(G.pointAt(k, d), 10)) { hits.push('дорога ' + k); break; }
      }
      for (const s of G.bonusSpots()) if (near([s.x, s.y], 20)) hits.push('монета');
      const ui = [...document.querySelectorAll('.stage-scene .press-1, [data-terminal], [data-chip]')]
        .filter(e => !el.contains(e)).map(e => (e.hasAttribute('data-chip') ? e.parentElement : e).getBoundingClientRect());
      for (const r of ui) if (r.width && r.left < box.right && r.right > box.left && r.top < box.bottom && r.bottom > box.top) hits.push('кнопка или табличка');
      return { hits, ui: ui.length, inside: box.left >= 0 && box.bottom <= 390, corner: box.right < 100 && box.top > 300 };
    });
    expect(res.ui, `уровень ${n}: стрелки найдены`).toBeGreaterThan(0);
    expect(res, `уровень ${n}`).toMatchObject({ hits: [], inside: true, corner: true });
  }
  expect(errors).toEqual([]);
});

test('кнопка «СУПЕР» в углу нажимается пальцем, подпись «АВТОПИЛОТ» видна целиком', async ({ page }) => {
  const errors = await openGame(page);
  await startLevel(page, 5);
  await charge(page);
  await tap(page, page.locator('[data-super="ready"]'));
  await expect(page.locator('[data-super="active"]')).toBeVisible();
  const label = await page.getByText('АВТОПИЛОТ', { exact: true }).boundingBox();
  expect(label.x).toBeGreaterThanOrEqual(0);
  expect(errors).toEqual([]);
});
