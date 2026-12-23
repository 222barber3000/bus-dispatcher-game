// Ночные фонари стоят основанием на тротуаре, а не на асфальте (плафон с наклоном может нависать над дорогой).
import { expect, test } from 'vitest';
import { levelAt } from '../../src/levels/index.js';
import { autoLamps } from '../../src/game/gridMap.js';

const CURB = 10;   // тротуар внутри клетки дороги: асфальт начинается в 10 px от края, если рядом нет дороги

function onAsphalt(G, x, y) {
  const road = (c, r) => (G.rows[r] || '')[c] === '#';
  const c = Math.floor((x - G.x0) / G.cell), r = Math.floor((y - G.y0) / G.cell);
  if (!road(c, r)) return false;
  const dx = x - G.x0 - c * G.cell, dy = y - G.y0 - r * G.cell, far = G.cell - CURB;
  return !((dx < CURB && !road(c - 1, r)) || (dx > far && !road(c + 1, r)) || (dy < CURB && !road(c, r - 1)) || (dy > far && !road(c, r + 1)));
}

test('фонари ночных уровней не стоят на дороге', () => {
  const bad = [];
  let nights = 0;
  for (let n = 1; n <= 60; n++) {
    const m = levelAt(n).map;
    if (!m.night) continue;
    nights++;
    for (const [x, y] of m.grid.lamps || autoLamps(m.grid)) {
      if (onAsphalt(m.grid, x, y)) bad.push(`уровень ${n}: [${x}, ${y}]`);
    }
  }
  expect(nights).toBeGreaterThan(5);
  expect(bad).toEqual([]);
});
