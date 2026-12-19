import { describe, it, expect } from 'vitest';
import { traitAt, hasTraits, boardMul, patienceLeft, ringColor, OLD_BOARD, PATIENCE } from '../../src/game/traits.js';
import GameLogic from '../../src/game/GameLogic.js';
import { DEFAULT_PROPS } from '../../src/game/constants.js';
import { LEVELS } from '../../src/levels/index.js';

const game = () => new GameLogic({ ...DEFAULT_PROPS });

describe('характеры пассажиров: правила', () => {
  it('без поля traits все обычные', () => {
    expect(hasTraits({})).toBe(false);
    for (let k = 0; k < 50; k++) expect(traitAt({}, 'a', k)).toBe(null);
  });

  it('характер зависит только от остановки и номера — игра повторяется', () => {
    const m = { traits: { old: 0.3, hurry: 0.3 } };
    const a = [...Array(40)].map((_, k) => traitAt(m, 'a', k));
    expect([...Array(40)].map((_, k) => traitAt(m, 'a', k))).toEqual(a);
    expect(a[0]).toBe(null);
    expect(a[1]).toBe(null);
  });

  it('доли примерно такие, как заданы в карте', () => {
    const m = { traits: { old: 0.2, hurry: 0.25 } };
    let old = 0, hurry = 0;
    for (const st of ['a', 'b', 'c']) for (let k = 2; k < 1002; k++) {
      const t = traitAt(m, st, k); if (t === 'old') old++; if (t === 'hurry') hurry++;
    }
    expect(old / 3000).toBeGreaterThan(0.16);
    expect(old / 3000).toBeLessThan(0.24);
    // торопыгой может стать только тот, кто не пожилой: 0.25 × 0.8 = 0.2
    expect(hurry / 3000).toBeGreaterThan(0.16);
    expect(hurry / 3000).toBeLessThan(0.24);
  });

  it('пожилой садится втрое дольше', () => {
    expect(boardMul({ trait: 'old' })).toBe(OLD_BOARD);
    expect(boardMul({ trait: 'hurry' })).toBe(1);
    expect(boardMul(null)).toBe(1);
  });

  it('терпение торопыги убывает от 1 до 0, кольцо зеленеет → желтеет → краснеет', () => {
    const p = { trait: 'hurry', at: 1000 }, m = { traits: { hurry: 1, patience: 20 } };
    expect(patienceLeft(m, p, 1000)).toBe(1);
    expect(patienceLeft(m, p, 11000)).toBeCloseTo(0.5);
    expect(patienceLeft(m, p, 99000)).toBe(0);
    expect(patienceLeft({}, p, 1000 + PATIENCE * 1000)).toBe(0);
    expect(patienceLeft(m, { trait: 'old', at: 0 }, 5000)).toBe(null);
    expect([ringColor(0.9), ringColor(0.4), ringColor(0.1)]).toEqual(['#3f9b5c', '#e8a33d', '#e8524a']);
  });
});

describe('характеры пассажиров: уровни', () => {
  it('1-й уровень без характеров; пожилые со 2-го; торопыги — на 4-м', () => {
    const t = LEVELS.map(l => l.map.traits || {});
    expect(hasTraits(LEVELS[0].map)).toBe(false);
    expect(t[1].old).toBeGreaterThan(0);
    expect(t.slice(0, 3).every(x => !x.hurry)).toBe(true);
    expect(t[3].hurry).toBeGreaterThan(0);
  });

  it('с характерами очереди по одному человеку, цвет уровня 2 не меняется', () => {
    const g = game();
    g.state = { g: g.newGame(2) };
    expect(g.mixed).toBe(true);
    expect(g.colorful).toBe(false);
    expect(g.busColor).toBe('yellow');
    expect(g.stepFor({ trait: 'old' })).toBe(g.STEP_MS * OLD_BOARD);
    g.state = { g: g.newGame(1) };
    expect(g.mixed).toBe(false);
  });
});
