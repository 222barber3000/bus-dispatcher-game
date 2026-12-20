// Бот-игрок для проверки уровней без браузера: играет уровень по правилам игры
// в «быстром» времени (поддельные таймеры Vitest) и возвращает итог: победа, сколько секунд
// осталось, сколько рейсов, были ли аварии.
//
// Как бот выбирает: на каждом выборе (стрелка у въезда, развилка, выезд) перебирает все пути
// до выезда с карты, которые ещё можно выбрать, и считает, скольких пассажиров
// своего цвета он по пути заберёт и скольких из них высадит на конечной. Едет по лучшему.
// Красные стрелки (туда сейчас едет машина) не нажимает, а ждёт.
import { vi } from 'vitest';
import GameLogic from '../../src/game/GameLogic.js';
import { DEFAULT_PROPS } from '../../src/game/constants.js';
import { terminalsOf, terminalOfRoute, destOf } from '../../src/game/colors.js';

function fakeStorage() {
  const data = {};
  return { getItem: k => (k in data ? data[k] : null), setItem: (k, v) => { data[k] = String(v); }, data };
}

// пути до выезда от текущего выбора: [{ picks: [нажатие, ...], route, stops: [...] }]
export function plans(G, g) {
  const m = G.curMap, out = [];
  const EXITS = ['j2', 'F', 'G'];
  // выборы выезда по узлам после from: j2 (выезд с кольца), F, G
  const exits = (route, picks, stops, from = -1) => {
    for (let i = from + 1; i < EXITS.length; i++) {
      const xf = G.exitFork(EXITS[i], route);
      if (!xf) continue;
      for (const [k, r] of Object.entries(xf.opts)) exits(r, picks.concat('x' + k), stops, i);
      return;
    }
    out.push({ picks, route, stops });
  };
  const viaD = route => route === 'downLeft' || !!m.dAfterJ2;
  const stopsOf = (first, route) => {
    const s = [first].concat(viaD(route) && G.IDX.d != null ? ['d'] : []);
    return s.filter(n => !(m.passNodes || []).includes(n)).map(n => G.stopOf(n));
  };
  const afterJ1 = (dir, picks) => {
    const first = dir === 'up' ? 'a' : dir === 'mid' ? 'c' : 'b';
    const fk = m.forkJ2;
    if (fk && fk.route === dir) {
      exits('down', picks.concat('straight'), stopsOf(first, 'down'), 0);
      exits('downLeft', picks.concat('left'), stopsOf(first, 'downLeft'), 0);
    } else exits(dir, picks, stopsOf(first, dir));
  };
  const node = g.bus.node;
  if (node === 'j1' || node === 'IN') {
    const dirs = ['down'];
    if (!m.noUp) dirs.push('up');
    if (m.mid && !m.noMid) dirs.push('mid');
    for (const d of dirs) afterJ1(d, [d]);
  } else if (node === 'j2' && m.forkJ2 && g.route === m.forkJ2.route) {
    exits('down', ['straight'], viaD('down') ? [G.stopOf('d')] : [], 0);
    exits('downLeft', ['left'], [G.stopOf('d')], 0);
  } else {
    const i = EXITS.indexOf(node);
    if (i >= 0 && G.exitFork(node, g.route)) exits(g.route, [], [], i - 1);   // выбор выезда прямо здесь
    else exits(g.route, ['go'], [], i);   // стоит перед поворотом: «ВПЕРЁД», выезд выберем дальше
  }
  return out;
}

// все пути через карту от въезда: [{ picks, route, stops }] — для проверок карт
export function allPlans(G, level) {
  G.state = { g: { ...G.newGame(level), titleOpen: false } };
  return plans(G, { ...G.state.g, bus: { node: 'j1', load: 0, no: 1 } });
}

// сколько пассажиров довезёт рейс по этому пути
function score(G, g, plan) {
  const m = G.curMap, cols = G.busCols, cargo = Object.assign({}, g.cargo || {});
  let free = G.cap - g.bus.load, picked = 0;
  for (const st of plan.stops) {
    const U = st.toUpperCase();
    const here = (g['q' + U] || []).filter(p => cols.includes(p.c)).length
      + g.walkers.filter(w => w.active && !w.home && w.stop === st && cols.includes(w.c)).length;
    const n = Math.min(free, here);
    free -= n; picked += n;
    cargo[cols[0]] = (cargo[cols[0]] || 0) + n;
  }
  const term = terminalOfRoute(m, plan.route);
  if (term == null) return -1;
  let dropped = 0;
  for (const [c, k] of Object.entries(cargo)) {
    if (!terminalsOf(m).length || destOf(m, c) === term || cols.slice(1).includes(c)) dropped += k;
  }
  // главное — высадить; при равенстве — забрать больше (довезём на следующем круге)
  return dropped * 10 + picked;
}

// опасно ли сейчас сделать это нажатие
function risky(G, g, pick) {
  if (pick[0] === 'x') return !!G.exitDangers(g)[pick.slice(1)];
  if (pick === 'straight') return G.legDanger('down', 'j2');
  if (pick === 'left') return G.legDanger('downLeft', 'j2');
  if (['up', 'mid', 'down'].includes(pick)) return G.legDanger(pick, 'j1');
  return G.legDanger(g.route, g.bus.node);
}

/**
 * Сыграть уровень n. Возвращает { status, timeLeft, seconds, trips, crash, gone }.
 * opts.props — настройки игры (как DEFAULT_PROPS), opts.garage — покупки гаража.
 */
export function playLevel(n, { seed = 1, props = {}, garage = null } = {}) {
  globalThis.localStorage = fakeStorage();
  if (garage) localStorage.setItem('busdisp.garage', JSON.stringify(garage));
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
    const standing = [];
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
      if (!g.waiting || g.moving || g.boarding) { standing[id] = 0; continue; }
      const node = g.bus.node;
      // у остановки: ехать дальше, когда автобус полный или своих больше нет и никто не подходит
      if (['a', 'b', 'c', 'd'].includes(node) && !G.exitFork(node, g.route)) {
        const st = G.stopOf(node), U = st.toUpperCase();
        const mine = (g['q' + U] || []).filter(p => G.canTake(p.c)).length;
        const coming = g.walkers.filter(w => w.active && !w.home && w.stop === st && G.canTake(w.c)).length;
        standing[id] = (standing[id] || 0) + 1;
        if (g.bus.load < G.cap && (mine > 0 || (coming > 0 && standing[id] < 15))) continue;
        if (!risky(G, g, 'go')) G.go();
        continue;
      }
      // выбор: пересчитать лучший путь отсюда
      const all = plans(G, g);
      if (!all.length) { if (!risky(G, g, 'go')) G.go(); continue; }
      plan = all.reduce((a, b) => (score(G, g, b) > score(G, g, a) ? b : a));
      const pick = plan.picks[0] || 'go';
      if (risky(G, g, pick)) continue;
      G.go(pick === 'go' ? undefined : pick);
      }
    }
    loops.forEach(clearInterval);
    clearInterval(G.clock);
    const g = G.state.g;
    const res = { status: g.status, timeLeft: g.timeLeft, seconds, trips: G.starsOf(g).trips, crash: !!g.crash, gone: g.gone || 0,
      delivered: g.delivered, goal: G.goal, minTrips: G.starsOf(g).minTrips };
    G.forBuses(() => { G.stopT('moveTimer'); G.stopT('boardTimer'); G.stopT('crashTimer'); clearTimeout(G.timer); });
    return res;
  } finally {
    vi.clearAllTimers();
    vi.useRealTimers();
    Math.random = rnd;
  }
}
