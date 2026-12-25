// Несколько автобусов: у каждого ждущего свои кнопки, ожидание одного не отбирает управление у другого
// (src/game/parts/fleet.js: layoutCtls, busBlocker).
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import GameLogic from '../../src/game/GameLogic.js';
import { DEFAULT_PROPS } from '../../src/game/constants.js';
import { fakeStorage } from './bot.js';

beforeEach(() => { vi.useFakeTimers({ now: 1_000_000 }); globalThis.localStorage = fakeStorage(); });
afterEach(() => { vi.clearAllTimers(); vi.useRealTimers(); });

// уровень n, автобусы стоят и ждут игрока в точках at: [{ node, route }]
function stand(n, at) {
  localStorage.setItem('busdisp.garage', JSON.stringify({ buses: at.map(() => 'city') }));
  const G = new GameLogic({ ...DEFAULT_PROPS });
  G.forceUpdate = () => {};
  G.setState = (fn, cb) => { const p = typeof fn === 'function' ? fn(G.state) : fn; if (p) G.state = { ...G.state, ...p }; if (cb) cb(); };
  G.state = { g: { ...G.newGame(n), titleOpen: false } };
  at.forEach((a, id) => {
    G.useBus(id);
    G.state = { g: { ...G.state.g, bus: { ...G.state.g.bus, node: a.node }, route: a.route, dir: a.dir || 'up', waiting: a.waiting !== false, fresh: false } };
  });
  G.useBus(0);
  return G;
}
const shown = v => v.g.ctls.map(c => c.busId).sort();
const marked = v => v.g.buses.filter(b => b.waitMark).map(b => b.id);

describe('кнопки у нескольких автобусов', () => {
  it('оба ждут на разных остановках — кнопки у обоих, и второй едет раньше первого', () => {
    const G = stand(2, [{ node: 'a', route: 'up' }, { node: 'b', route: 'down' }]), v = G.renderVals();
    expect(shown(v)).toEqual([0, 1]);
    expect(marked(v)).toEqual([]);
    v.g.ctls.find(c => c.busId === 1).onStep();
    vi.advanceTimersByTime(100);
    const [first, second] = G.busStates().map(s => s.g);
    expect(first.waiting).toBe(true);
    expect(second.moving).toBe(true);
    clearInterval(G.spawner);
  });

  it('автобус впереди стоит на той же полосе — у заднего «…» вместо кнопки', () => {
    const G = stand(2, [{ node: 'j2', route: 'up' }, { node: 'a', route: 'up' }]), v = G.renderVals();
    expect(shown(v)).toEqual([0]);
    expect(marked(v)).toEqual([1]);
    clearInterval(G.spawner);
  });

  it('дорога у въезда занята — стрелки остаются, и можно выбрать другую', () => {
    const G = stand(2, [{ node: 'a', route: 'up' }, { node: 'j1', route: 'up' }]);
    let v = G.renderVals();
    v.g.ctls.find(c => c.busId === 1).onUp();
    vi.advanceTimersByTime(100);
    v = G.renderVals();
    expect(G.busStates()[1].g.moving, 'наверху стоит первый').toBe(false);
    expect(marked(v)).toEqual([1]);
    v.g.ctls.find(c => c.busId === 1).onDown();
    vi.advanceTimersByTime(400);
    expect(G.busStates()[1].g).toMatchObject({ moving: true, dir: 'down', bus: { node: 'b' } });
    clearInterval(G.spawner);
  });

  it('стоящий на соседней дороге перед слиянием не держит того, кто поехал', () => {
    // уровень 5: с Южной дороги и со средней выезжают на одну и ту же улицу
    const G = stand(5, [{ node: 'j2', route: 'downLeft' }, { node: 'j2', route: 'midU' }]);
    G.useBus(1);
    expect(G.standsAhead(G.state.g)).toBe(null);
  });

  it('кто-то всегда может ехать, а кнопки разных автобусов не лежат друг на друге', () => {
    for (let n = 2; n <= 10; n++) {   // дальше те же карты

      const G = stand(n, [{ node: 'j1', route: 'up' }]), at = [];
      for (const route of Object.keys(G.ROUTES)) for (const node of ['a', 'b', 'c', 'd', 'j2', 'F', 'G']) {
        if (G.IDX[node] == null || (!G.STOPS[node] && !G.exitFork(node, route))) continue;
        at.push({ node, route });
      }
      for (const a of at) for (const b of at) {
        if (a === b) continue;
        const H = stand(n, [a, b]);
        H.noteWaits();
        const ctls = H.forBuses(() => H.busCtl(H.state.g, false)), { show } = H.layoutCtls(ctls, [false, false]);
        const where = `уровень ${n}: ${a.node}/${a.route} и ${b.node}/${b.route}`;
        expect(show.length, where).toBeGreaterThan(0);
        const [p, q] = show.map(id => H.ctlSpots(ctls[id]));
        for (const s of p) for (const t of q || []) expect(Math.hypot(s[0] - t[0], s[1] - t[1]), where).toBeGreaterThanOrEqual(24);
      }
    }
  }, 60_000);
});
