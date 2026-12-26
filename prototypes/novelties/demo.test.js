// Каждый пробный уровень проходится до конца без аварий: и показ, и медленный игрок.
import { test, expect, vi } from 'vitest';
import DemoLogic, { demo } from './DemoLogic.js';
import { DEFAULT_PROPS } from '../../src/game/constants.js';

function run(id, seed, slow = 1) {
  const data = {}; globalThis.localStorage = { getItem: k => data[k] ?? null, setItem: (k, v) => { data[k] = v; } };
  vi.useFakeTimers({ now: 1_000_000 });
  const rnd = Math.random; let x = seed * 7919 + 13;
  Math.random = () => { x = (x * 1103515245 + 12345) % 2147483648; return x / 2147483648; };
  demo.id = id; demo.watch = false;
  const seen = { rush: 0, closed: new Set(), detour: 0, drops: 0 };
  try {
    const G = new DemoLogic({ ...DEFAULT_PROPS });
    G.__host = { setLogicState(u, cb) { const p = typeof u === 'function' ? u(G.state) : u; if (p) G.state = { ...G.state, ...p }; if (cb) cb(); }, forceUpdate() {} };
    G.state = { g: G.newGame(G.savedLevel()) };
    G.trackPlay(true); G.startClock(); G.schedule(700);
    setInterval(() => { G.spawnTick(); G.trafficTick(); }, 100); setInterval(() => G.tick(), 600);
    const go = G.go.bind(G); G.go = d => { if (d === 'xE' || (d === 'xU' && G.state.g.closed === 'low' && G.state.g.route === 'down')) seen.detour++; return go(d); };
    for (let i = 0; i < 2300 && G.state.g.status === 'play'; i++) {
      vi.advanceTimersByTime(100);
      if (i % slow === 0) G.forBuses(b => { if (G.state.g.status === 'play') G.demoStep(b); });
      const g = G.state.g; if (g.closed) seen.closed.add(g.closed);
      seen.drops = Math.max(seen.drops, g.guests.length); seen.rush = g.boost;
    }
    const g = G.state.g; G.renderVals(); clearInterval(G.spawner);
    return { id, seed, slow, status: g.status, crash: g.crashAt || null, left: g.timeLeft, got: g.delivered + '/' + G.goal, coins: g.coinsRun, ...seen, closed: [...seen.closed].join() };
  } finally { vi.clearAllTimers(); vi.useRealTimers(); Math.random = rnd; }
}
for (const id of ['rush', 'works', 'guests']) test(id, () => {
  const all = [[1, 1], [2, 1], [3, 1], [4, 1], [1, 3], [2, 3]].map(([s, k]) => run(id, s, k));
  console.log(all.map(r => JSON.stringify(r)).join('\n'));
  for (const r of all) { expect(r.status).toBe('win'); }
}, 60000);
