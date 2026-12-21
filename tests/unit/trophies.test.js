import { describe, it, expect, beforeEach } from 'vitest';
import GameLogic from '../../src/game/GameLogic.js';
import { DEFAULT_PROPS } from '../../src/game/constants.js';
import { LEVELS } from '../../src/levels/index.js';
import { MODELS, DEFAULT_GARAGE } from '../../src/game/garage.js';
import { TROPHIES, TROPHY_STATS, REWARD, newlyEarned, statsAfterRun } from '../../src/game/trophies.js';
import * as save from '../../src/storage/save.js';

function fakeStorage() {
  const data = {};
  return { getItem: k => (k in data ? data[k] : null), setItem: (k, v) => { data[k] = String(v); }, data };
}
beforeEach(() => { globalThis.localStorage = fakeStorage(); });
const game = () => { const g = new GameLogic({ ...DEFAULT_PROPS }); g.forceUpdate = () => {}; return g; };
const ctx = (o = {}) => ({ best: {}, levels: LEVELS, garage: { ...DEFAULT_GARAGE }, roads: {}, stats: { ...TROPHY_STATS }, ...o });
const run = o => ({ win: true, crash: false, delivered: 16, trips: 3, minTrips: 2, timeLeft: 40, limit: 120, hurry: false, gone: 0, bonusGot: 0, bonusShown: 0, buses: 1, ...o });

describe('Зал славы: список', () => {
  it('у каждого достижения свой id, медаль с наградой, название и условие', () => {
    const ids = new Set();
    for (const t of TROPHIES) {
      expect(ids.has(t.id), t.id).toBe(false); ids.add(t.id);
      expect(REWARD[t.tier], t.id).toBeGreaterThan(0);
      expect(t.name.length && t.about.length, t.id).toBeTruthy();
      expect(typeof t.test, t.id).toBe('function');
    }
    expect(TROPHIES.filter(t => t.tier === 'platinum').map(t => t.id)).toEqual(['platinum']);
  });

  it('у нового игрока нет ни одного достижения', () => {
    expect(newlyEarned(ctx(), {})).toEqual([]);
  });

  it('уровни и звёзды считаются по рекордам', () => {
    const best = {};
    LEVELS.slice(0, 5).forEach(l => { best[l.n] = { stars: 3, trips: 3, timeLeft: 10 }; });
    const got = newlyEarned(ctx({ best }), {});
    expect(got).toEqual(expect.arrayContaining(['first', 'half', 'star3', 'stars15', 'rain']));
    expect(got).not.toContain('all');
    expect(got).not.toContain('stars30');
  });

  it('платина — только когда получено всё остальное', () => {
    const all = Object.fromEntries(TROPHIES.filter(t => t.id !== 'platinum').map(t => [t.id, 1]));
    expect(newlyEarned(ctx(), all)).toEqual(['platinum']);
    const { roadClean, ...noOne } = all;
    expect(newlyEarned(ctx(), noOne)).toEqual([]);
  });

  it('каждое достижение можно получить', () => {
    const best = {};
    LEVELS.forEach(l => { best[l.n] = { stars: 3, trips: 3, timeLeft: 10 }; });
    const garage = { ...DEFAULT_GARAGE, owned: MODELS.map(m => m.id), buses: ['city', 'van'], paints: ['std', 'night'], doors: 2, motor: 1, duo: 2 };
    const stats = { pax: 1000, coins: 2000, crashes: 1, streak: 0, bestStreak: 5, bonus: 1, allBonus: 1, minTrips: 1, early: 1, close: 1, noGone: 1, fleet: 4 };
    const got = newlyEarned(ctx({ best, garage, stats, roads: { 'city-night': { stars: 3, hits: 0 } } }), {});
    expect(got.sort()).toEqual(TROPHIES.map(t => t.id).sort());
  });
});

describe('Зал славы: счётчики уровня', () => {
  it('пассажиры копятся, серия побед сбрасывается поражением', () => {
    let s = statsAfterRun(null, run());
    s = statsAfterRun(s, run());
    expect(s.pax).toBe(32); expect(s.streak).toBe(2); expect(s.bestStreak).toBe(2);
    s = statsAfterRun(s, run({ win: false, delivered: 5, crash: true }));
    expect(s.pax).toBe(37); expect(s.streak).toBe(0); expect(s.bestStreak).toBe(2); expect(s.crashes).toBe(1);
  });

  it('отметки за мастерство ставятся только при победе', () => {
    const lose = statsAfterRun(null, run({ win: false, trips: 2, timeLeft: 100 }));
    expect(lose.minTrips + lose.early).toBe(0);
    const s = statsAfterRun(null, run({ trips: 2, timeLeft: 100, hurry: true, bonusGot: 3, bonusShown: 3, buses: 2 }));
    expect(s).toMatchObject({ minTrips: 1, early: 1, noGone: 1, allBonus: 1, fleet: 2, close: 0 });
    expect(statsAfterRun(null, run({ timeLeft: 4 })).close).toBe(1);
    expect(statsAfterRun(null, run({ hurry: true, gone: 2 })).noGone).toBe(0);
    expect(statsAfterRun(null, run({ bonusGot: 1, bonusShown: 1 })).allBonus).toBe(0);   // одной монеты мало
  });
});

describe('Зал славы в игре', () => {
  it('сделанное раньше засчитывается тихо, с монетами за медали', () => {
    save.saveBest({ 1: { stars: 3, trips: 3, timeLeft: 30 } });
    const g = game();
    const t = g.trophies();
    expect(Object.keys(t.got).sort()).toEqual(['first', 'star3']);
    expect(g.coinsTotal()).toBe(REWARD.bronze * 2);
    expect(g._toast).toBeFalsy();
    expect(g.trophyNewCount()).toBe(2);
    // монеты за медали не идут в «Копилку»
    expect(g.trophies().stats.coins).toBe(0);
  });

  it('победа на уровне: плашка и сохранение', () => {
    const g = game();
    g.trophies();
    g.setState = (u, cb) => { const v = typeof u === 'function' ? u(g.state) : u; if (v) g.state = { ...g.state, ...v }; if (cb) cb(); };
    const st = Object.assign({}, g.state.g, { status: 'win', delivered: 16, trips: 3, timeLeft: 60 });
    g.state = { g: st };
    g.recordWin(st);
    g.trophyRunEnd(st);
    g.trophyRunEnd(st);   // второй раз тот же заезд не считается
    expect(g._toast.id).toBe('first');
    expect(g._toasts).toEqual(expect.arrayContaining(['early']));
    const saved = save.loadTrophies(TROPHY_STATS);
    expect(saved.got.first).toBeGreaterThan(0);
    expect(saved.stats.pax).toBe(16);
    clearTimeout(g._toastTimer);
  });

  it('платина открывает покраску «Платина», купить её нельзя', () => {
    save.saveCoins(100000);
    const g = game();
    g.buyPaint('platinum');
    expect(g.garage().paints).not.toContain('platinum');
    const all = Object.fromEntries(TROPHIES.filter(t => t.id !== 'platinum').map(t => [t.id, 1]));
    save.saveTrophies({ got: all, seen: [], stats: { ...TROPHY_STATS } });
    g.trophies();
    expect(g.trophies().got.platinum).toBeGreaterThan(0);
    expect(g.garage().paints).toContain('platinum');
  });

  it('испорченное сохранение не ломает Зал славы', () => {
    localStorage.setItem('busdisp.trophies', '{"got":{"first":"x","star3":5},"seen":"no","stats":{"pax":-4,"coins":"a"}}');
    const t = save.loadTrophies(TROPHY_STATS);
    expect(t.got).toEqual({ star3: 5 });
    expect(t.seen).toEqual([]);
    expect(t.stats.pax).toBe(0);
    expect(t.stats.coins).toBe(0);
  });
});
