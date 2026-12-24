// Бот-игрок для проверки уровней без браузера: играет уровень по правилам игры
// в «быстром» времени (поддельные таймеры Vitest) и возвращает итог: победа, сколько секунд
// осталось, сколько рейсов, были ли аварии.
//
// Решения бот принимает тем же автопилотом, что и супер-режим в игре (src/game/parts/autopilot.js).
import { vi } from 'vitest';
import GameLogic from '../../src/game/GameLogic.js';
import { DEFAULT_PROPS } from '../../src/game/constants.js';
import { plans } from '../../src/game/parts/autopilot.js';

export function fakeStorage() {
  const data = {};
  return { getItem: k => (k in data ? data[k] : null), setItem: (k, v) => { data[k] = String(v); }, data };
}

export { plans };

// все пути через карту от въезда: [{ picks, route, stops }] — для проверок карт
export function allPlans(G, level) {
  G.state = { g: { ...G.newGame(level), titleOpen: false } };
  return plans(G, { ...G.state.g, bus: { node: 'j1', load: 0, no: 1 } });
}

/**
 * Сыграть уровень n. Возвращает { status, timeLeft, seconds, trips, crash, gone }.
 * opts.difficulty — сложность (src/game/difficulty.js), по умолчанию «Любитель».
 * opts.props — настройки игры (как DEFAULT_PROPS), opts.garage — покупки гаража.
 */
export function playLevel(n, { seed = 1, props = {}, garage = null, difficulty = null } = {}) {
  globalThis.localStorage = fakeStorage();
  if (garage) localStorage.setItem('busdisp.garage', JSON.stringify(garage));
  if (difficulty) localStorage.setItem('busdisp.difficulty', difficulty);
  vi.useFakeTimers({ now: 1_000_000 });
  const rnd = Math.random;
  let x = seed * 7919 + 13;
  Math.random = () => { x = (x * 1103515245 + 12345) % 2147483648; return x / 2147483648; };
  try {
    const G = new GameLogic({ ...DEFAULT_PROPS, ...props });
    G.__host = {
      setLogicState(u, cb) { const p = typeof u === 'function' ? u(G.state) : u; if (p) G.state = { ...G.state, ...p }; if (cb) cb(); },
      forceUpdate() {},
    };
    G.state = { g: { ...G.newGame(n), titleOpen: false } };
    G.trackPlay(true);
    G.startClock();
    G.schedule(700);
    const loops = [
      setInterval(() => { G.spawnTick(); G.patienceTick(); G.trafficTick(); }, 100),
      setInterval(() => G.tick(), 600),
    ];
    let plan = null;
    const seconds = G.limit(n);
    for (let step = 0; step < (seconds + 5) * 10; step++) {
      vi.advanceTimersByTime(100);
      if (G.state.g.status !== 'play') break;
      // на карте может быть несколько автобусов: бот по очереди решает за каждый
      for (let id = 0; id < G.fleetN(); id++) {
      G.useBus(id);
      const g = G.state.g;
      if (g.status !== 'play') break;
      if (process.env.BOT_DEBUG && step % 50 === 0) console.log(step / 10, 'bus', id, g.bus.no, g.bus.node, g.dir, g.route, 'wait', g.waiting, 'mov', g.moving, 'load', g.bus.load, G.busCols.join('+'), 'q', g.qA.length, g.qB.length, g.qC.length, plan && plan.picks.join('>'));
      plan = G.autoStep() || plan;
      }
    }
    loops.forEach(clearInterval);
    clearInterval(G.clock);
    const g = G.state.g;
    const res = { status: g.status, timeLeft: g.timeLeft, seconds, trips: G.starsOf(g).trips, crash: !!g.crash, gone: g.gone || 0, risky: g.risky || 0,
      delivered: g.delivered, goal: G.goal, minTrips: G.starsOf(g).minTrips };
    G.forBuses(() => { G.stopT('moveTimer'); G.stopT('boardTimer'); G.stopT('crashTimer'); clearTimeout(G.timer); });
    return res;
  } finally {
    vi.clearAllTimers();
    vi.useRealTimers();
    Math.random = rnd;
  }
}
