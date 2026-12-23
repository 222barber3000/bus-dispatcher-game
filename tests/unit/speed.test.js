// Скорость: маршруты считаются один раз. Раньше полоса и длины пути пересчитывались тысячи раз в секунду,
// и на телефоне тяжёлые уровни шли рывками.
import { describe, it, expect } from 'vitest';
import GameLogic from '../../src/game/GameLogic.js';
import { DEFAULT_PROPS } from '../../src/game/constants.js';

describe('скорость расчётов', () => {
  it('полоса и длины пути не пересчитываются, пока карта та же', () => {
    const G = new GameLogic({ ...DEFAULT_PROPS });
    for (const lv of [1, 5, 10, 18]) {
      G.state = { g: G.newGame(lv) };
      for (const r of Object.keys(G.ROUTES)) {
        expect(G.lanePts(r)).toBe(G.lanePts(r));
        expect(G.cum(r)).toBe(G.cum(r));
        expect(G.cum(r)).toHaveLength(G.lanePts(r).length);
      }
    }
  });
  it('у карты «без кармана» свой путь, он не путается с обычным', () => {
    const G = new GameLogic({ ...DEFAULT_PROPS });
    G.state = { g: G.newGame(5) };
    const r = Object.keys(G.ROUTES).find(k => G.curMap[k + '~']);
    const usual = G.lanePts(r);
    G.noBay = true;
    const straight = G.lanePts(r);
    expect(straight).not.toBe(usual);
    G.noBay = false;
    expect(G.lanePts(r)).toBe(usual);
  });
});
