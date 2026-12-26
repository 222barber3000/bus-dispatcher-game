// Заставка: улица за автобусом едет без скачка. Она собрана из двух кусков; кусок возвращается в начало,
// только когда его не видно, а второй в это время закрывает всё окно.
import { test, expect } from '@playwright/test';
import { openGame } from './helpers.js';

test('улица на заставке не скачет и закрывает всё окно', async ({ page }) => {
  await openGame(page);
  const seen = await page.evaluate(() => {
    const scene = document.querySelector('.hero-scene').getBoundingClientRect();
    const parts = [...document.querySelectorAll('.hero-street')], anims = parts.map(p => p.getAnimations()[0]);
    anims.forEach(a => a.pause());
    // куски идут по общим часам: сдвиг начала у каждого свой (animation-delay)
    const at = t => { anims.forEach(a => { a.currentTime = t; }); return parts.map(p => p.getBoundingClientRect()); };
    const inside = r => r.right > scene.left + 0.5 && r.left < scene.right - 0.5;
    const jumps = [], gaps = [];
    for (let t = 50; t <= 40_000; t += 50) {
      const was = at(t - 0.01), now = at(t);
      now.forEach((r, i) => { if (Math.abs(r.left - was[i].left) > 20 && (inside(r) || inside(was[i]))) jumps.push(t); });
      const [a, b] = now.toSorted((p, q) => p.left - q.left);
      if (a.left > scene.left || b.left > a.right || b.right < scene.right || Math.max(a.top, inside(b) ? b.top : a.top) > scene.top) gaps.push(t);
    }
    return { parts: parts.length, jumps, gaps };
  });
  expect(seen).toEqual({ parts: 2, jumps: [], gaps: [] });
});
