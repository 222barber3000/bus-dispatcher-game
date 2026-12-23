// Сложность: «Новичок», «Любитель», «Водила» (src/game/difficulty.js). Проходимость ботом — difficulty-bot.test.js.
import { describe, it, expect, beforeEach } from 'vitest';
import { levelAt } from '../../src/levels/index.js';
import { DIFFICULTIES, HURRY_MAX, tuneLevel, tuneMap, difficultyOf } from '../../src/game/difficulty.js';
import GameLogic from '../../src/game/GameLogic.js';
import { DEFAULT_PROPS } from '../../src/game/constants.js';

function fakeStorage() {
  const data = {};
  return { getItem: k => (k in data ? data[k] : null), setItem: (k, v) => { data[k] = String(v); }, data };
}
beforeEach(() => { globalThis.localStorage = fakeStorage(); });

function game() {
  const G = new GameLogic({ ...DEFAULT_PROPS });
  G.__host = {
    setLogicState(u, cb) { const p = typeof u === 'function' ? u(G.state) : u; if (p) G.state = { ...G.state, ...p }; if (cb) cb(); },
    forceUpdate() {},
  };
  return G;
}
const LEVEL_NUMBERS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 15, 23, 35, 47, 100];

describe('числа сложности', () => {
  it('три сложности по порядку; неизвестная — «Любитель»', () => {
    expect(DIFFICULTIES.map(d => d.name)).toEqual(['Новичок', 'Любитель', 'Водила']);
    expect(difficultyOf('oops').id).toBe('amateur');
  });

  it('«Любитель» — уровень ровно как в src/levels', () => {
    for (const n of LEVEL_NUMBERS) {
      expect(tuneLevel(levelAt(n), 'amateur')).toBe(levelAt(n));
      expect(tuneMap(levelAt(n).map, 'amateur')).toBe(levelAt(n).map);
    }
  });

  it('чем выше сложность, тем больше пассажиров и меньше времени на каждого', () => {
    for (const n of LEVEL_NUMBERS) {
      const [a, b, c] = DIFFICULTIES.map(d => tuneLevel(levelAt(n), d.id));
      expect(a.crowd).toBeLessThan(b.crowd); expect(b.crowd).toBeLessThan(c.crowd);
      expect(a.seconds / a.crowd).toBeGreaterThan(b.seconds / b.crowd);
      expect(b.seconds / b.crowd).toBeGreaterThan(c.seconds / c.crowd);
    }
  });

  it('торопыги: терпения меньше, доля больше, но не там, где их нет; исходный уровень не меняется', () => {
    for (const n of LEVEL_NUMBERS) {
      const m = levelAt(n).map, before = JSON.stringify(m);
      const [a, , c] = DIFFICULTIES.map(d => tuneMap(m, d.id).traits || {}), t = m.traits || {};
      if (t.hurry > 0) {
        expect(a.hurry).toBeLessThan(t.hurry); expect(c.hurry).toBeGreaterThan(t.hurry);
        expect(c.hurry).toBeLessThanOrEqual(HURRY_MAX);
        expect(a.patience).toBeGreaterThan(t.patience); expect(c.patience).toBeLessThan(t.patience);
      } else expect(c.hurry || 0).toBe(0);
      expect(JSON.stringify(m)).toBe(before);
    }
  });
});

describe('выбор сложности в игре', () => {
  it('по умолчанию «Любитель», выбор запоминается', () => {
    expect(game().difficulty()).toBe('amateur');
    game().setDifficulty('driver');
    expect(game().difficulty()).toBe('driver');
    localStorage.setItem('busdisp.difficulty', 'oops');
    expect(game().difficulty()).toBe('amateur');
  });

  it('посреди уровня числа не меняются, новая сложность — со следующего заезда', () => {
    const G = game();
    G.state = { g: { ...G.newGame(5), titleOpen: false } };
    const before = [G.goal, G.limit(5), G.curMap];
    G.setDifficulty('driver');
    expect([G.goal, G.limit(5), G.curMap]).toEqual(before);
    expect(G.difficultyVals(G.state.g).difficultyHint).toMatch(/заново/);
    G.state = { g: { ...G.newGame(5), titleOpen: false } };
    expect(G.goal).toBeGreaterThan(before[0]);
    expect(G.state.g.timeLeft).toBe(tuneLevel(levelAt(5), 'driver').seconds);
    expect(G.difficultyVals(G.state.g).difficultyTag).toBe(' · ВОДИЛА');
  });

  it('рекорды у каждой сложности свои, открытые уровни общие', () => {
    localStorage.setItem('busdisp.best', JSON.stringify({ 3: { stars: 2, trips: 12, timeLeft: 30 } }));
    localStorage.setItem('busdisp.difficulty', 'driver');
    const G = game();
    expect(G.best(3)).toBe(null);
    const g = { ...G.newGame(3), titleOpen: false };
    G.state = { g: { ...g, status: 'win', trips: 20, timeLeft: 5, delivered: 99 } };
    G.recordWin(G.state.g);
    expect(G.best(3)).toEqual({ stars: 1, trips: 20, timeLeft: 5 });
    expect(G.best(3, 'amateur')).toEqual({ stars: 2, trips: 12, timeLeft: 30 });
    expect(G.bestAll()[3]).toEqual({ stars: 2, trips: 12, timeLeft: 30 });
    expect(G.state.g.starBonus).toBe(50);
    expect(G.savedUnlocked()).toBe(4);
    // после перезагрузки всё на месте
    expect(game().best(3)).toEqual({ stars: 1, trips: 20, timeLeft: 5 });
  });

  it('сброс прогресса стирает рекорды всех сложностей', () => {
    localStorage.setItem('busdisp.best.driver', JSON.stringify({ 1: { stars: 3, trips: 2, timeLeft: 9 } }));
    const G = game();
    expect(G.bestAll()[1].stars).toBe(3);
    G.resetProgress();
    expect(G.bestAll()).toEqual({});
    expect(game().bestAll()).toEqual({});
  });
});
