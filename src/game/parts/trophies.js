// Зал славы: копим счётчики, выдаём достижения, награду и всплывающую плашку.
// Список достижений и правила — в game/trophies.js.
// Методы подключаются к GameLogic (см. GameLogic.js), внутри них this — это игра.
import * as save from '../../storage/save.js';
import { TROPHIES, TROPHY_STATS, REWARD, TIER_NAMES, TIER_COLORS, PLATINUM_PAINT, newlyEarned, statsAfterRun, trophyOf } from '../trophies.js';
import { hasTraits } from '../traits.js';
import { play } from '../../audio/sound.js';

const TOAST_MS = 3600;
const fmtDate = t => { const d = new Date(t); return String(d.getDate()).padStart(2, '0') + '.' + String(d.getMonth() + 1).padStart(2, '0') + '.' + d.getFullYear(); };
const plural = (n, a, b, c) => { const m10 = n % 10, m100 = n % 100; return m10 === 1 && m100 !== 11 ? a : m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14) ? b : c; };

export default {
  trophies() {
    if (this._trophies == null) {
      this._trophies = save.loadTrophies(TROPHY_STATS);
      // уже сделанное до появления Зала славы (уровни, звёзды, гараж) засчитывается тихо, без плашек
      this.trophyCheck(true);
    }
    return this._trophies;
  },
  saveTrophyData(t) { this._trophies = t; save.saveTrophies(t); },
  trophyCtx() {
    return { best: this.bestAll(), levels: this.LEVELS, garage: this.garage(), roads: this.roads ? this.roads() : {}, stats: this.trophies().stats };
  },
  // проверить все достижения; новые — сохранить, выдать монеты и показать плашку (silent — без плашки)
  trophyCheck(silent) {
    const t = this.trophies(), fresh = newlyEarned(this.trophyCtx(), t.got);
    if (!fresh.length) return [];
    const now = Date.now(), got = Object.assign({}, t.got);
    for (const id of fresh) got[id] = now;
    this.saveTrophyData(Object.assign({}, t, { got }));
    for (const id of fresh) {
      this.addCoins(REWARD[trophyOf(id).tier] || 0, 'trophy:' + id);
      if (id === 'platinum') this.givePlatinumPaint();
    }
    if (!silent) {
      this._toasts = [...(this._toasts || []), ...fresh];
      if (!this._toastTimer) this.nextToast();
    }
    return fresh;
  },
  givePlatinumPaint() {
    const gar = this.garage();
    if (!gar.paints.includes(PLATINUM_PAINT)) this.setGarage(Object.assign({}, gar, { paints: [...gar.paints, PLATINUM_PAINT] }));
  },
  // плашки по очереди: одна на экране TOAST_MS, потом следующая
  nextToast() {
    const q = this._toasts || [];
    this._toast = q.length ? { id: q[0], k: (this._toast ? this._toast.k : 0) + 1 } : null;
    this._toasts = q.slice(1);
    clearTimeout(this._toastTimer); this._toastTimer = null;
    if (this._toast) {
      play(this._toast.id === 'platinum' ? 'bonusBig' : 'trophy');
      this._toastTimer = setTimeout(() => this.nextToast(), TOAST_MS);
    }
    this.forceUpdate();
  },
  // счётчики: обновить и сразу проверить достижения
  trophyStats(fn, check = true) {
    const t = this.trophies();
    this.saveTrophyData(Object.assign({}, t, { stats: fn(Object.assign({}, TROPHY_STATS, t.stats)) }));
    if (check) this.trophyCheck();
  },
  // монеты за всё время (награды Зала славы не считаются). Монеты приходят посреди обновлений
  // состояния игры, поэтому здесь только счёт: «Копилку» проверят в конце уровня, в гараже или на дороге
  trophyCoins(n) {
    if (n > 0) this.trophyStats(s => Object.assign(s, { coins: s.coins + n }), false);
  },
  // уровень закончился (победа, время вышло, авария): один раз на заезд
  trophyRunEnd(g) {
    if (this._trophyRun === g.runId) return;
    this._trophyRun = g.runId;
    const win = g.status === 'win', r = this.starsOf(g), map = this.map(g.level);
    const run = { win, crash: !!g.crash, delivered: g.delivered || 0, trips: r.trips, minTrips: r.minTrips,
      timeLeft: g.timeLeft, limit: this.limit(g.level), hurry: hasTraits(map) && map.traits.hurry > 0, gone: g.gone || 0,
      bonusGot: g.bonusGot || 0, bonusShown: g.bonusShown || 0, buses: this.fleetN() };
    // рекорды уровня (звёзды) записывает recordWin, поэтому проверка — после него, в том же обновлении
    this.trophyStats(s => statsAfterRun(s, run));
  },
  // ---- Зал славы: экран ----
  openHall() {
    play('click');
    this.setState(s => ({ g: Object.assign({}, s.g, { hallOpen: true, hallSeen: [...this.trophies().seen] }) }));
    // всё, что получено к этому моменту, становится «просмотренным» (подсветка «новое» видна до закрытия)
    const t = this.trophies();
    this.saveTrophyData(Object.assign({}, t, { seen: Object.keys(t.got) }));
  },
  closeHall() {
    this.setState(s => ({ g: Object.assign({}, s.g, { hallOpen: false, hallSeen: null }) }));
  },
  trophyNewCount() {
    const t = this.trophies();
    return Object.keys(t.got).filter(id => !t.seen.includes(id)).length;
  },
  trophyVals(g) {
    const toast = this._toast ? trophyOf(this._toast.id) : null;
    const out = {
      hallNew: this.trophyNewCount(),
      onHall: () => this.openHall(),
      trophyToast: toast ? { key: this._toast.k, name: toast.name, tier: toast.tier, tierName: TIER_NAMES[toast.tier],
        colors: TIER_COLORS[toast.tier], reward: '+' + REWARD[toast.tier] } : null,
    };
    if (!g.hallOpen) return out;
    const t = this.trophies(), ctx = this.trophyCtx(), seen = g.hallSeen || [];
    // платина — первой, во всю ширину: главная цель Зала славы
    const order = [...TROPHIES.filter(x => x.tier === 'platinum'), ...TROPHIES.filter(x => x.tier !== 'platinum')];
    const list = order.map(x => {
      const have = !!t.got[x.id], hide = x.secret && !have;
      const p = !have && x.progress ? x.progress(ctx, t.got) : null;
      return { id: x.id, tier: x.tier, colors: TIER_COLORS[x.tier], have, isNew: have && !seen.includes(x.id),
        name: hide ? 'Секретное достижение' : x.name,
        about: hide ? 'Узнаешь, когда получишь' : x.about,
        secret: hide, platinum: x.tier === 'platinum',
        note: have ? 'получено ' + fmtDate(t.got[x.id]) : p ? p[0] + ' / ' + p[1] : '',
        pct: p ? Math.round(p[0] / p[1] * 100) + '%' : null,
        reward: REWARD[x.tier] };
    });
    const n = list.filter(x => x.have).length;
    const tiers = ['platinum', 'gold', 'silver', 'bronze'].map(k => ({ tier: k, colors: TIER_COLORS[k],
      n: list.filter(x => x.tier === k && x.have).length, of: list.filter(x => x.tier === k).length }));
    return Object.assign(out, {
      hallOpen: true,
      onCloseHall: () => this.closeHall(),
      hallList: list,
      hallTiers: tiers,
      hallCount: n + ' из ' + list.length,
      hallPct: Math.round(n / list.length * 100) + '%',
      hallHint: n === list.length ? 'Все достижения получены. Ты — легенда автопарка!'
        : 'Осталось ' + (list.length - n) + ' ' + plural(list.length - n, 'достижение', 'достижения', 'достижений') + ' до платины',
    });
  },
};
