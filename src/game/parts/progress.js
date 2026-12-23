// Прогресс игрока: открытые уровни, рекорды, звёзды, монеты и настройки.
// Методы подключаются к GameLogic (см. GameLogic.js), внутри них this — это игра.
import * as save from '../../storage/save.js';
import { minTripsOf, STOP_KEYS } from '../colors.js';
import { modelsOpenedBy } from '../garage.js';
import { DIFFICULTIES, DEFAULT_DIFFICULTY } from '../difficulty.js';

export default {
  // настройки и открытые уровни хранятся в этом браузере, как монеты и подсказки
  loadOpts() {
    return save.loadOpts({ stopLines: true, stopNames: true, loadBadge: true, autopause: true, bigFont: false, busShadow: true, colorMarks: false, chipMusic: true, chipSfx: false });
  },
  savedUnlocked() {
    // открыт и уровень после самого дальнего пройденного (раньше после 10-го уровня дальше не было);
    // победы в мире, куда приехали по дороге, не в счёт: уровни перед ним не пройдены
    if (this._unl == null) this._unl = Math.max(save.loadUnlocked(), 1 + Math.max(0, ...Object.keys(this.bestAll()).map(Number).filter(n => n > 0 && !this.inRoadWorld(n))));
    return this._unl;
  },
  saveUnlocked(n) {
    n = Math.max(1, Math.floor(n) || 1);   // уровни бесконечные: открыть можно любой следующий
    if (n === this.savedUnlocked()) return;
    this._unl = n;
    save.saveUnlocked(n);
  },
  // уровень, где игрок остановился: не дальше открытых
  savedLevel() {
    const lv = save.loadLevel();
    return this.levelOpen(lv) ? lv : Math.max(1, Math.min(lv, this.savedUnlocked()));
  },
  saveLevel(n) {
    if (!(n >= 1) || n === this._lvSaved) return;
    this._lvSaved = n;
    save.saveLevel(n);
  },
  // лучшие результаты по уровням: { [уровень]: { stars, trips, timeLeft } }, у каждой сложности свои
  bestBy(diff) {
    this._best = this._best || {};
    if (!this._best[diff]) this._best[diff] = save.loadBest(diff);
    return this._best[diff];
  },
  // лучшее со всех сложностей: для открытых уровней, дорог между мирами и Зала славы
  bestAll() {
    if (this._bestSum) return this._bestSum;
    const out = {};
    for (const d of DIFFICULTIES) for (const [lv, b] of Object.entries(this.bestBy(d.id))) {
      const o = out[lv];
      out[lv] = o ? { stars: Math.max(o.stars, b.stars), trips: Math.min(o.trips, b.trips), timeLeft: Math.max(o.timeLeft, b.timeLeft) } : b;
    }
    return (this._bestSum = out);
  },
  best(lv, diff = this.curDiff()) { return this.bestBy(diff)[lv] || null; },
  saveBest(all, diff = DEFAULT_DIFFICULTY) {
    this._best = Object.assign({}, this._best, { [diff]: all });
    this._bestSum = null;
    save.saveBest(all, diff);
  },
  // победа: запоминаем лучший результат и даём 50 монет за каждую новую звезду
  recordWin(g) {
    if (this._bestRun === g.runId) return;
    this._bestRun = g.runId;
    const r = this.starsOf(g), lv = g.level || 1, prev = this.best(lv);
    const was = prev ? prev.stars : 0, gained = Math.max(0, r.count - was);
    const next = prev
      ? { stars: Math.max(prev.stars, r.count), trips: Math.min(prev.trips, r.trips), timeLeft: Math.max(prev.timeLeft, g.timeLeft) }
      : { stars: r.count, trips: r.trips, timeLeft: g.timeLeft };
    const record = !prev || r.trips < prev.trips || g.timeLeft > prev.timeLeft;
    this.saveBest(Object.assign({}, this.bestBy(this.curDiff()), { [lv]: next }), this.curDiff());
    save.keepSaves();
    // уровень пройден впервые — открываются автобусы, которые ждали этот уровень (замок в гараже)
    const opened = this.savedUnlocked() <= lv ? modelsOpenedBy(lv).map(m => m.id) : [];
    const bonus = gained * this.STAR_BONUS;
    if (bonus > 0) this.addCoins(bonus, g.runId + ':stars');
    this.setState(s => s.g.runId !== g.runId ? null : { g: Object.assign({}, s.g, { starBonus: bonus, newRecord: !!prev && record, newBuses: opened, coinsRun: (s.g.coinsRun || 0) + bonus }) });
  },
  // три звезды — три цели: 1) все отвезены; 2) рейсов не больше минимума + 1;
  // 3) ни одного поворота на красную стрелку и осталось не меньше 20% времени
  starsOf(g) {
    const crowd = this.props.stopCrowd ?? this.level(g.level).crowd;
    // минимум рейсов: каждый рейс — одна остановка и один цвет (на одноцветных уровнях — как раньше)
    const minTrips = minTripsOf(this.map(g.level), STOP_KEYS.slice(0, this.level(g.level).stops || 2), crowd, this.cap);
    // рейсы считаются на конечной (g.trips, общий счёт всех автобусов)
    const trips = Math.max(1, g.trips != null ? g.trips : g.bus.no - 1);
    const won = g.status === 'win';
    const list = [won, won && trips <= minTrips + 1, won && !(g.risky > 0) && g.timeLeft >= this.limit(g.level) * 0.2];
    return { list, count: list.filter(Boolean).length, trips, minTrips };
  },
  toggleOption(key) {
    this.opts = Object.assign({}, this.opts, { [key]: !this.opts[key] });
    save.saveOpts(this.opts);
    this.forceUpdate();
  },
  setUnlocked(n) {
    this.setState(s => ({ g: Object.assign({}, s.g, { unlocked: n }) }));
  },
  // ---- монеты: копятся между уровнями (в этом браузере) ----
  coinsTotal() { if (this._coins == null) this._coins = save.loadCoins(); return this._coins; },
  addCoins(n, key) {
    this._coinKeys = this._coinKeys || {};
    if (this._coinKeys[key]) return;
    this._coinKeys[key] = 1;
    this._coins = this.coinsTotal() + n;
    save.saveCoins(this._coins);
    if (!String(key).startsWith('trophy:')) this.trophyCoins(n);
  },
};
