// Баланс уровней 1–15 на «Любителе» (docs/levels.md, раздел «Баланс»): игрок, который думает и иногда ошибается
// (human.js), проходит каждый уровень даже без покупок, но не раньше времени.
import { describe, it, expect } from 'vitest';
import { levelAt } from '../../src/levels/index.js';
import { baseOf } from '../../src/levels/generate.js';
import { playAsHuman } from './human.js';

const SEEDS = [1, 2, 3];
const share = new Map();
const LEVEL_NUMBERS = Array.from({ length: 15 }, (_, i) => i + 1);

describe.each(LEVEL_NUMBERS.map(n => [n, levelAt(n).name]))('уровень %i (%s)', n => {
  it('средний игрок побеждает одним автобусом', () => {
    const runs = SEEDS.map(seed => playAsHuman(n, 'middle', { seed }));
    for (const r of runs) { expect(r.crash, 'авария').toBe(false); expect(r.win, 'победа').toBe(true); }
    share.set(n, runs.reduce((s, r) => s + r.share, 0) / runs.length);
    // первый уровень — урок, второй — почти урок; дальше время должно что-то значить
    if (n > 2) expect(share.get(n)).toBeGreaterThan(0.4);
    expect(share.get(n)).toBeLessThan(0.9);
  }, 60_000);
});

it('новый мир начинается спокойнее, чем закончился прошлый', () => {
  expect(share.get(11)).toBeLessThan(share.get(10));
});

it('знакомая карта не возвращается раньше, чем через два уровня', () => {
  for (let n = 13; n <= 500; n++) expect([baseOf(n - 1), baseOf(n - 2)]).not.toContain(baseOf(n));
});
