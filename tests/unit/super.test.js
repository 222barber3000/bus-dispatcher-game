// Супер-режим: шкала копится за отвезённых пассажиров, кнопка включает автопилот на SUPER.duration мс.
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import GameLogic from '../../src/game/GameLogic.js';
import { DEFAULT_PROPS } from '../../src/game/constants.js';
import { SUPER, superNeed } from '../../src/game/super.js';

beforeEach(() => { const d = {}; globalThis.localStorage = { getItem: k => (k in d ? d[k] : null), setItem: (k, v) => { d[k] = String(v); } }; });
afterEach(() => { vi.clearAllTimers(); vi.useRealTimers(); });

// игра без экрана: setState применяется сразу
function game(level, props = {}) {
  const G = new GameLogic({ ...DEFAULT_PROPS, ...props });
  G.forceUpdate = () => {};
  G.__host = {
    setLogicState(u, cb) { const p = typeof u === 'function' ? u(G.state) : u; if (p) G.state = { ...G.state, ...p }; if (cb) cb(); },
    forceUpdate() {},
  };
  const g = G.newGame(level); g.titleOpen = false; G.state = { g };
  return G;
}
const deliver = (G, n) => { G.state = { g: { ...G.state.g, delivered: G.state.g.delivered + n } }; G.superTick(); };

describe('супер-режим', () => {
  it('шкала копится за отвезённых пассажиров и не переполняется', () => {
    const G = game(3), need = superNeed(G.goal);
    G.superTick();
    expect(G.superVals(G.state.g, true).superReady).toBe(false);
    deliver(G, need - 1);
    expect(G.state.g.superCharge).toBe(need - 1);
    deliver(G, 5);
    expect(G.state.g.superCharge).toBe(need);
    expect(G.superVals(G.state.g, true).superReady).toBe(true);
  });

  it('на 1-м уровне шкалы нет', () => {
    const G = game(1);
    deliver(G, 20);
    expect(G.state.g.superCharge).toBe(0);
    expect(G.superVals(G.state.g, true).superShow).toBe(false);
  });

  it('кнопка работает только с полной шкалой и не на паузе', () => {
    const G = game(3), need = superNeed(G.goal);
    G.superTick(); deliver(G, need - 1);
    G.superStart();
    expect(G.state.g.superRun).toBe(0);
    deliver(G, 1);
    G.state.g.pauseOpen = true; G.superStart();
    expect(G.state.g.superRun).toBe(0);
    G.state.g.pauseOpen = false; G.superStart();
    expect(G.state.g.superRun).toBe(1);
    expect(G.state.g.superCharge).toBe(0);
  });

  it('автопилот сам выбирает маршрут, прячет кнопки и выключается через заданное время', () => {
    vi.useFakeTimers({ now: 1_000_000 });
    const G = game(3);
    G.startClock(); G.schedule(700);
    const loop = setInterval(() => { G.spawnTick(); G.patienceTick(); G.trafficTick(); G.superTick(); }, 100);
    const ticker = setInterval(() => G.tick(), 600);
    // ждём, пока автобус встанет у первой развилки и будет ждать игрока
    for (let i = 0; i < 100 && !(G.state.g.waiting && G.state.g.bus.node === 'j1'); i++) vi.advanceTimersByTime(100);
    expect(G.state.g.bus.node).toBe('j1');
    G.state.g.superCharge = superNeed(G.goal);
    G.superStart();
    expect(G.renderVals().g.ctls).toEqual([]);
    vi.advanceTimersByTime(500);
    expect(G.state.g.waiting).toBe(false);     // поехал без нажатий игрока
    vi.advanceTimersByTime(SUPER.duration);
    expect(G.state.g.superRun).toBe(0);
    expect(G.state.g.crash).toBeFalsy();
    clearInterval(loop); clearInterval(ticker); clearInterval(G.clock); clearInterval(G.spawner);
    G.forBuses(() => { G.stopT('moveTimer'); G.stopT('boardTimer'); clearTimeout(G.timer); });
  });

  it('пока работает автопилот, шкала не копится', () => {
    const G = game(3);
    G.superTick();
    G.state.g.superCharge = superNeed(G.goal); G.superStart();
    deliver(G, 3);
    expect(G.state.g.superCharge).toBe(0);
  });
});

describe('автопилот на 2-м уровне едет туда, где есть люди', () => {
  // все вышли из домов и стоят на остановках; второй автобус стоит у въезда и ждёт
  const atFork = (waitA, waitB, first) => {
    const G = game(2, { buses: 2 });
    const queue = (n, id) => Array.from({ length: n }, (_, i) => ({ id: id + i, c: 'yellow', slot: i, trait: null, k: i, at: null }));
    G.state = { g: { ...G.state.g, waitA, waitB, qA: queue(waitA, 1), qB: queue(waitB, 100), pendA: 0, pendB: 0, pendC: 0 } };
    Object.assign(G.state.g, { bus: { node: 'IN', load: 0, no: 3 } }, first);
    G.useBus(1);
    Object.assign(G.state.g, { bus: { node: 'j1', load: 0, no: 2 }, waiting: true });
    vi.spyOn(G, 'go').mockImplementation(() => {});
    G.autoStep();
    return G.go.mock.calls.map(c => c[0]);
  };
  const going = (node, load = 0) => ({ bus: { node, load, no: 1 }, moving: true, dir: node === 'a' ? 'up' : 'down', route: node === 'a' ? 'up' : 'down' });

  it('люди только на одной остановке: едет к ней, а не на пустую', () => {
    expect(atFork(7, 0)).toEqual(['up']);
    expect(atFork(0, 7)).toEqual(['down']);
  });

  it('людей уже едет забирать первый автобус: второй едет на другую остановку', () => {
    expect(atFork(8, 3, going('a'))).toEqual(['down']);
    expect(atFork(3, 8, going('b'))).toEqual(['up']);
  });

  it('первый заберёт не всех: второй едет за остальными', () => {
    expect(atFork(15, 0, going('a'))).toEqual(['up']);
  });

  it('всех оставшихся забирает первый автобус: второй не делает пустой рейс', () => {
    expect(atFork(7, 0, going('a'))).toEqual([]);
    expect(atFork(0, 0, going('OUT', 7))).toEqual([]);
  });
});
