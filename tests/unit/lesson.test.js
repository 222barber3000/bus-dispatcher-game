// Урок на первом уровне: какая подсказка когда видна, когда стоят часы, кого считаем новичком.
import { describe, it, expect, beforeEach } from 'vitest';
import GameLogic from '../../src/game/GameLogic.js';
import { DEFAULT_PROPS } from '../../src/game/constants.js';

let data, G, now;
const make = () => {
  const L = new GameLogic({ ...DEFAULT_PROPS });
  L.__host = { setLogicState(u, cb) { const p = typeof u === 'function' ? u(L.state) : u; if (p) L.state = { ...L.state, ...p }; if (cb) cb(); }, forceUpdate() {} };
  L.actNow = () => now;
  return L;
};
const at = (no, node, more = {}) => {
  G.state = { g: { ...G.newGame(1), titleOpen: false, runId: 1, pendA: 0, ...more, bus: { node, no, load: more.load || 0 } } };
  return G.tutorial(G.state.g);
};
beforeEach(() => {
  data = {}; now = 0;
  globalThis.localStorage = { getItem: k => (k in data ? data[k] : null), setItem: (k, v) => { data[k] = String(v); } };
  G = make();
});

describe('урок первого уровня', () => {
  it('первый рейс: остановка → посадка → кнопка → поездка', () => {
    expect(at(1, 'j1', { moving: true }).tutStep).toBe('1');
    expect(at(1, 'a', { boarding: 'a' }).tutStep).toBe('2');
    const tap = at(1, 'a', { waiting: true, load: 8 });
    expect([tap.tutStep, tap.tutHand, tap.tutRing]).toEqual(['3', true, true]);
    expect(at(1, 'j2', { moving: true, load: 8 }).tutStep).toBe('→');
  });
  it('пока люди ещё идут к неполному автобусу, рука не торопит', () => {
    expect(at(1, 'a', { waiting: true, load: 3, pendA: 5 }).tutHand).toBeFalsy();
    expect(at(1, 'a', { waiting: true, load: 3 }).tutHand).toBe(true);
  });
  it('второй рейс: счётчик, а рука — только если долго не нажимают', () => {
    expect(at(2, 'IN', { delivered: 8 }).tutText).toContain('8 из 16');
    expect(at(2, 'a', { waiting: true, load: 8 }).tutShow).toBe(false);
    now = 2900; expect(G.tutorial(G.state.g).tutShow).toBe(false);
    now = 3000; expect(G.tutorial(G.state.g).tutHand).toBe(true);
  });
  it('часы стоят только перед первым нажатием', () => {
    at(1, 'a', { waiting: true, load: 8 }); expect(G.lessonHold(G.state.g)).toBe(true);
    at(1, 'a', { boarding: 'a' }); expect(G.lessonHold(G.state.g)).toBe(false);
    at(2, 'a', { waiting: true, load: 8 }); expect(G.lessonHold(G.state.g)).toBe(false);
  });
  it('все подсказки урока короткие: не больше 32 знаков', () => {
    for (const t of [at(1, 'j1'), at(1, 'a', { boarding: 'a' }), at(1, 'a', { waiting: true, load: 8 }), at(1, 'j2'), at(2, 'IN', { delivered: 8 })]) {
      expect(t.tutText.length).toBeGreaterThan(0);
      expect(t.tutText.length).toBeLessThanOrEqual(32);
    }
  });
});

describe('кнопка «ИГРАТЬ»', () => {
  it('новичок сразу едет на первый уровень', () => {
    G.play(); G.stopClock(); clearTimeout(G.timer);
    expect([G.state.g.level, G.state.g.titleOpen, G.state.g.menuOpen]).toEqual([1, false, false]);
  });
  it('кто открыл второй уровень или уже побеждал — в меню маршрутов', () => {
    data['busdisp.unlocked'] = '2'; G = make(); G.play();
    expect(G.state.g.menuOpen).toBe(true);
    data = { 'busdisp.best': JSON.stringify({ 1: { stars: 1, trips: 2, timeLeft: 5 } }) }; G = make(); G.play();
    expect(G.state.g.menuOpen).toBe(true);
  });
});
