// Бот проходит уровни на «Новичке» и «Водиле» (на «Любителе» — bot.test.js и endless.test.js).
// Уровень на «Новичке» должен быть легче, чем на «Водиле», а «Водила» — трудным, но проходимым.
import { describe, it, expect } from 'vitest';
import { levelAt } from '../../src/levels/index.js';
import { playLevel } from './bot.js';

const MAX_SHARE = { rookie: 0.45, driver: 0.75 };   // доля времени уровня, которой хватает боту
const SAMPLE = [1, 2, 4, 5, 8, 10, 13, 23, 29, 40];

describe.each(SAMPLE.map(n => [n, levelAt(n).name]))('уровень %i (%s)', n => {
  it('проходим на «Новичке» и «Водиле», «Новичок» легче', () => {
    const share = {};
    for (const difficulty of ['rookie', 'driver']) {
      const r = playLevel(n, { seed: 1, difficulty });
      expect(r.crash, difficulty + ': авария').toBe(false);
      expect(r.status, `${difficulty}: отвезено ${r.delivered} из ${r.goal}`).toBe('win');
      share[difficulty] = (r.seconds - r.timeLeft) / r.seconds;
      expect(share[difficulty], difficulty).toBeLessThanOrEqual(MAX_SHARE[difficulty]);
    }
    expect(share.rookie).toBeLessThan(share.driver);
  }, 60_000);
});
