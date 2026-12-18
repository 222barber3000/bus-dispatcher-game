import { describe, it, expect, beforeEach } from 'vitest';
import GameLogic from '../../src/game/GameLogic.js';
import { DEFAULT_PROPS } from '../../src/game/constants.js';
import { BONUS } from '../../src/game/bonus.js';

beforeEach(() => { const d = {}; globalThis.localStorage = { getItem: k => (k in d ? d[k] : null), setItem: (k, v) => { d[k] = String(v); } }; });
// игра без экрана: setState применяется сразу
function game(level) {
  const G = new GameLogic({ ...DEFAULT_PROPS });
  G.forceUpdate = () => {};
  G.setState = upd => { const patch = typeof upd === 'function' ? upd(G.state) : upd; if (patch) G.state = { ...G.state, ...patch }; };
  const g = G.newGame(level); g.titleOpen = false; G.state = { g };
  return G;
}
const ticks = (G, ms) => { for (let t = 0; t < ms; t += 100) G.bonusTick(); };

describe('бонусная монета', () => {
  it('на 1-м уровне не появляется', () => {
    const G = game(1);
    ticks(G, 60000);
    expect(G.state.g.bonusShown).toBe(0);
  });

  it('на уровнях 2–4 есть точки на ветках, первая монета не раньше 15 с', () => {
    for (const lv of [2, 3, 4]) expect(game(lv).bonusSpots().length).toBeGreaterThanOrEqual(3);
    const G = game(2);
    ticks(G, BONUS.firstAfter - 100);
    expect(G.state.g.bonus).toBe(null);
    ticks(G, 300);
    expect(G.state.g.bonus).not.toBe(null);
  });

  it('исчезает по таймеру, за уровень не больше 3', () => {
    const G = game(2);
    ticks(G, 200000);
    expect(G.state.g.bonusShown).toBe(BONUS.maxPerLevel);
    expect(G.state.g.bonus).toBe(null);
    expect(G.state.g.bonusGot).toBe(0);
  });

  it('монету забирают нажатием, в меню нажатие не считается', () => {
    const G = game(2);
    ticks(G, BONUS.firstAfter + 200);
    expect(G.state.g.bonus).not.toBe(null);
    G.state.g.menuOpen = true; G.bonusTap();
    expect(G.state.g.bonus).not.toBe(null);
    G.state.g.menuOpen = false; G.bonusTap();
    expect(G.state.g.bonus).toBe(null);
    expect(G.state.g.bonusGot).toBe(1);
    expect(G.coinsTotal()).toBe(G.state.g.bonusFly.n);
  });

  it('монеты за сбор начисляются один раз', () => {
    const G = game(2), b = { x: 0, y: 0, k: 1, big: false };
    G.bonusCollect(G.state.g, b); G.bonusCollect(G.state.g, b);
    expect(G.coinsTotal()).toBe(BONUS.coins);
  });
});
