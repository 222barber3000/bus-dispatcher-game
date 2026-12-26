// Бонусная монета на карте (см. ТЗ «Бонусная монета»): появляется на одной из веток,
// игрок забирает её нажатием на монету; через несколько секунд монета исчезает.
// Время монеты идёт только пока идёт игра (в меню и настройках стоит на паузе).
// Методы подключаются к GameLogic (см. GameLogic.js), внутри них this — это игра.
import { BONUS } from '../bonus.js';
import { play } from '../../audio/sound.js';

// расстояние от точки p до отрезка a–b
function segDist(p, a, b) {
  const dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy;
  const t = l2 ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l2)) : 0;
  return Math.hypot(p[0] - a[0] - dx * t, p[1] - a[1] - dy * t);
}

// проходит ли ломаная pts рядом с точкой p
function nearRoute(pts, p, r = 12) {
  for (let i = 1; i < pts.length; i++) if (segDist(p, pts[i - 1], pts[i]) < r) return true;
  return false;
}

// кнопки на карте (стрелки выбора маршрута, развилки, выезды): [центр x, центр y, половина зоны нажатия].
// Монета не должна их закрывать, иначе нажатие на кнопку заберёт монету вместо поворота.
// Зона нажатия на 10 px шире кнопки с каждой стороны (.press-1 в ui/pseudo.css), кнопки выездов и «вперёд» — 28 px
const PAD = 10, BTN = 28;
const spotOf = (p, w) => [p[0] + w / 2, p[1] + w / 2, w / 2 + PAD];
export function controlSpots(m) {
  const w = m.arrowW || 26, out = [];
  for (const p of [m.arrow, m.arrowDown, m.arrowMid]) if (p) out.push(spotOf(p, w));
  if (!m.arrowDown && m.arrow && m.arrow[2] != null) out.push(spotOf([m.arrow[0], m.arrow[2]], w));
  if (m.forkJ2) for (const p of [m.forkJ2.straight, m.forkJ2.left]) if (p) out.push(spotOf(p, 26));
  // выезды: exitForks[узел][маршрут].btn
  for (const node of Object.values(m.exitForks || {})) for (const x of Object.values(node)) for (const p of Object.values(x.btn || {})) out.push(spotOf(p, BTN));
  return out;
}
// зазор между точкой и квадратной зоной кнопки
export const btnGap = ([cx, cy, h], x, y) => Math.hypot(Math.max(0, Math.abs(cx - x) - h), Math.max(0, Math.abs(cy - y) - h));

export default {
  // точки, где может появиться монета: из данных уровня (bonusSpots: [{ route, dist }])
  // или, если их нет, середины веток подальше от остановок, перекрёстков и панелей
  bonusSpots() {
    const lv = this.state.g.level || 1;
    this._bSpots = this._bSpots || {};
    if (this._bSpots[lv]) return this._bSpots[lv];
    const m = this.curMap, R = this.ROUTES, out = [];
    if (m.bonusSpots) {
      for (const s of m.bonusSpots) { const p = this.pointAt(s.route, s.dist); out.push({ route: s.route, d: s.dist, x: p[0], y: p[1] }); }
    } else {
      const nodes = [];
      for (const k of Object.keys(R)) { const pts = this.lanePts(k); for (const i of Object.values(this.IDX)) if (pts[i]) nodes.push(pts[i]); }
      const keys = Object.keys(R);
      for (const k of keys) {
        const cum = this.cum(k), total = cum[cum.length - 1];
        for (let f = 0.15; f < 0.9; f += 0.05) {
          const d = total * f, [x, y] = this.pointAt(k, d);
          if (x < 30 || x > 814 || y < 30 || y > 370) continue;
          if ((x < 330 && y < 80) || (x > 680 && y < 70)) continue;          // под панелями
          if (nodes.some(n => Math.hypot(n[0] - x, n[1] - y) < 50)) continue;
          if (out.some(o => Math.hypot(o.x - x, o.y - y) < 60)) continue;
          if (keys.every(r => nearRoute(this.lanePts(r), [x, y]))) continue;   // общий участок всех маршрутов: выбора нет
          out.push({ route: k, d, x, y });
        }
      }
    }
    const ctl = controlSpots(m);
    // кнопка «вперёд» у каждой остановки и развилки, по каждому маршруту
    for (const node of Object.keys(this.IDX)) for (const route of Object.keys(R)) {
      try { const p = this.goSpot({ bus: { node }, route }); ctl.push([p[0], p[1], BTN / 2 + PAD]); } catch (e) {}
    }
    this._bSpots[lv] = out.filter(o => ctl.every(c => btnGap(c, o.x, o.y) >= BONUS.tapSize / 2));
    return this._bSpots[lv];
  },
  // где автобус сейчас (точка на экране) и по какому маршруту едет
  busSpot(g) {
    const L = this.leg, atStart = g.bus.node === 'IN' || g.bus.node === 'j1';
    const route = g.moving && L ? L.route : atStart ? g.dir : (g.route || 'up');
    try { return { route, d: this.visDist(g), p: this.pointAt(route, this.visDist(g)) }; } catch (e) { return null; }
  },
  bonusTick() {
    const g = this.state.g;
    if (!g || g.status !== 'play' || this.paused(g)) return;
    if ((g.level || 1) < BONUS.fromLevel) return;
    if (this._bRun !== g.runId) { this._bRun = g.runId; this._bT = 0; this._bNext = BONUS.firstAfter; this._bPrev = null; }
    this._bT += 100;
    const b = g.bonus;
    if (b) { if (this._bT >= b.until) this.bonusExpire(b); return; }
    if ((g.bonusShown || 0) >= BONUS.maxPerLevel || this._bT < this._bNext) return;
    const bus = this.busSpot(g);
    const list = this.bonusSpots().filter(s => !bus || Math.hypot(s.x - bus.p[0], s.y - bus.p[1]) >= BONUS.awayFromBus);
    if (!list.length) { this._bNext = this._bT + 2000; return; }
    const s = list[Math.floor(Math.random() * list.length)], big = Math.random() < BONUS.bigChance;
    const life = big ? BONUS.bigLife : BONUS.life, k = (g.bonusShown || 0) + 1;
    play('bonusAppear');
    this.setState(st => ({ g: Object.assign({}, st.g, { bonus: { x: Math.round(s.x), y: Math.round(s.y), big, k, life, until: this._bT + life }, bonusShown: k }) }));
  },
  // игрок нажал на монету: забрать, если игра идёт (в меню и на паузе нажатие не считается)
  bonusTap() {
    const g = this.state.g;
    if (!g || g.status !== 'play' || this.paused(g) || !g.bonus) return;
    this.bonusCollect(g, g.bonus);
  },
  bonusNextGap() { const [a, b] = BONUS.gap; this._bNext = this._bT + a + Math.random() * (b - a); },
  bonusCollect(g, b) {
    const n = b.big ? BONUS.bigCoins : BONUS.coins;
    this.addCoins(n, g.runId + ':bonus:' + b.k);
    play(b.big ? 'bonusBig' : 'bonusPick');
    this.bonusNextGap();
    this.setState(st => ({ g: Object.assign({}, st.g, { bonus: null, bonusGot: (st.g.bonusGot || 0) + 1, coinsRun: (st.g.coinsRun || 0) + n,
      bonusFly: { x: b.x, y: b.y, n, k: b.k, big: b.big } }) }));
  },
  bonusExpire(b) {
    play('bonusExpire');
    this.bonusNextGap();
    this.setState(st => ({ g: Object.assign({}, st.g, { bonus: null, bonusPuff: { x: b.x, y: b.y, k: b.k, n: b.big ? BONUS.bigCoins : BONUS.coins } }) }));
  },
  // значения для экрана
  bonusVals(g, playing) {
    const b = g.status === 'play' ? g.bonus : null, f = g.bonusFly, pf = g.bonusPuff;
    const [hx, hy] = BONUS.hudCoin;
    return {
      bonus: b ? { key: 'b' + g.runId + b.k, x: b.x, y: b.y, scale: b.big ? 1.4 : 1, big: b.big,
        life: (b.life / 1000).toFixed(2) + 's', blinkDelay: ((b.life - BONUS.blinkLast) / 1000).toFixed(2) + 's',
        state: playing ? 'running' : 'paused', value: b.big ? BONUS.bigCoins : BONUS.coins,
        tap: BONUS.tapSize, onTap: () => this.bonusTap() } : null,
      bonusFly: f ? { key: 'f' + g.runId + f.k, x: f.x, y: f.y, dx: (hx - f.x) + 'px', dy: (hy - f.y) + 'px', plus: '+' + f.n, value: f.n } : null,
      bonusPuff: pf ? { key: 'p' + g.runId + pf.k, x: pf.x, y: pf.y, value: pf.n } : null,
      bonusLine: g.bonusShown ? 'Бонусные монеты: ' + (g.bonusGot || 0) + ' из ' + g.bonusShown : '',
    };
  },
};
