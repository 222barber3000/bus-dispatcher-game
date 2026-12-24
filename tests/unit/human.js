// Игрок-человек для проверки баланса. Бот (bot.js) решает мгновенно и без ошибок, поэтому по нему видно только,
// что уровень проходим. Этот игрок думает перед нажатием, иногда выбирает не ту дорогу и решает по одному
// автобусу за раз — по нему видно, легко на уровне или тяжело.
// Числа подобраны на глаз, а не измерены на живых людях.
import { vi } from 'vitest';
import GameLogic from '../../src/game/GameLogic.js';
import { DEFAULT_PROPS } from '../../src/game/constants.js';
import { plans } from '../../src/game/parts/autopilot.js';
import { fakeStorage } from './bot.js';

// think — сколько секунд выбирает дорогу, go — сколько до нажатия «ВПЕРЁД»,
// mistakes — в какой доле выборов едет наугад, wait — сколько секунд ждёт опоздавших на остановке
export const PLAYERS = {
  expert: { think: 1.0, go: 0.5, mistakes: 0.04, wait: 3.2 },
  middle: { think: 1.8, go: 0.9, mistakes: 0.12, wait: 3 },
  newbie: { think: 3.0, go: 1.5, mistakes: 0.25, wait: 3 },
};

const random = seed => { let x = seed; return () => { x = (x * 1103515245 + 12345) % 2147483648; return x / 2147483648; }; };

/**
 * Сыграть уровень n за игрока who (ключ PLAYERS). Возвращает { win, share, stars: [да/нет, ...], trips, minTrips }.
 * share — доля времени уровня, которая ушла. opts: seed, garage (покупки гаража), difficulty.
 */
export function playAsHuman(n, who, { seed = 1, garage = null, difficulty = null } = {}) {
  const p = PLAYERS[who];
  globalThis.localStorage = fakeStorage();
  if (garage) localStorage.setItem('busdisp.garage', JSON.stringify(garage));
  if (difficulty) localStorage.setItem('busdisp.difficulty', difficulty);
  vi.useFakeTimers({ now: 1_000_000 });
  const realRandom = Math.random, rnd = random(seed * 104729 + 7);
  Math.random = random(seed * 7919 + 13);
  const lag = sec => sec * (0.6 + 0.8 * rnd());   // каждый раз чуть быстрее или медленнее
  try {
    const G = new GameLogic({ ...DEFAULT_PROPS });
    G.__host = {
      setLogicState(u, cb) { const s = typeof u === 'function' ? u(G.state) : u; if (s) G.state = { ...G.state, ...s }; if (cb) cb(); },
      forceUpdate() {},
    };
    G.state = { g: { ...G.newGame(n), titleOpen: false } };
    G.trackPlay(true);
    G.startClock();
    G.schedule(700);
    setInterval(() => { G.spawnTick(); G.patienceTick(); G.trafficTick(); }, 100);
    setInterval(() => G.tick(), 600);

    const seconds = G.limit(n), minds = [];
    let now = 0, busyTill = 0;
    // что игрок решил про автобус, который его ждёт: одна мысль на одну стоянку
    const decide = id => {
      const g = G.state.g, m = minds[id] || (minds[id] = {});
      if (!g.waiting || g.moving || g.boarding) { m.key = null; return; }
      const node = g.bus.node, atStop = ['a', 'b', 'c', 'd'].includes(node) && !G.exitFork(node, g.route);
      if (m.key !== node + g.bus.no) Object.assign(m, { key: node + g.bus.no, since: now, at: null, pick: null, red: false, goAt: null });
      if (atStop && g.bus.load < G.cap && now - m.since < p.wait) {
        const st = G.stopOf(node);
        if ((g['q' + st.toUpperCase()] || []).some(x => G.canTake(x.c))
          || g.walkers.some(w => w.active && !w.home && w.stop === st && G.canTake(w.c))) return;
      }
      const first = atStop ? ['go'] : [...new Set(plans(G, g).map(x => x.picks[0] || 'go'))];
      if (m.at == null) busyTill = m.at = Math.max(now, busyTill) + lag(first.length > 1 ? p.think : p.go);
      if (now < m.at) return;
      if (!m.pick) m.pick = atStop ? 'go' : first.length > 1 && rnd() < p.mistakes ? first[Math.floor(rnd() * first.length)] : 'best';
      let press = m.pick;
      if (press === 'best') {   // лучший путь подсказывает автопилот, а нажимает игрок
        const go = G.go;
        press = null;
        G.go = d => { press = d || 'go'; };
        try { G.autoStep(); } finally { G.go = go; }
      } else if (G.riskyMove(g, press === 'go' ? undefined : press)) press = null;
      if (!press) { m.red = true; m.goAt = null; return; }      // красная стрелка: ждём
      if (m.red && m.goAt == null) m.goAt = now + lag(p.go * 0.6);   // стала зелёной — ещё надо заметить
      if (m.goAt != null && now < m.goAt) return;
      G.go(press === 'go' ? undefined : press);
    };
    while (now < seconds + 5 && G.state.g.status === 'play') {
      vi.advanceTimersByTime(100);
      now += 0.1;
      for (let id = 0; id < G.fleetN() && G.state.g.status === 'play'; id++) { G.useBus(id); decide(id); }
    }
    const g = G.state.g, s = G.starsOf(g);
    return { win: g.status === 'win', crash: !!g.crash, share: (seconds - g.timeLeft) / seconds, stars: s.list, trips: s.trips, minTrips: s.minTrips };
  } finally {
    vi.clearAllTimers();
    vi.useRealTimers();
    Math.random = realRandom;
  }
}
