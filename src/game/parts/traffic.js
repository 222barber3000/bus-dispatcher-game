// Машины: движение по полосам, пробки, предсказание и обработка аварий, опасные стрелки.
// Методы подключаются к GameLogic (см. GameLogic.js), внутри них this — это игра.
import { CAR_MODELS } from '../carArt.js';

export default {
  // ---- машины на дороге ----
  // «игровое» время: идёт только пока уровень не на паузе (так же, как CSS-анимация машин)
  actNow() { const a = this._act || { acc: 0, since: null }; return a.acc + (a.since != null ? Date.now() - a.since : 0); },
  trackPlay(playing) {
    const a = this._act = this._act || { acc: 0, since: null }, now = Date.now();
    if (playing && a.since == null) {
      // после паузы окна пешеходов на «зебрах» (в обычном времени) сдвигаются на её длину, как и автобус
      if (a.stopAt != null && this.zWin) { const shift = now - a.stopAt; this.zWin = this.zWin.map(w => Object.assign({}, w, { from: w.from + shift, to: w.to + shift })); }
      a.since = now; a.stopAt = null;
    } else if (!playing && a.since != null) { a.acc += now - a.since; a.since = null; a.stopAt = now; }
  },
  carX(c, t) { const p = Math.min(1, Math.max(0, (t - c.t0) / c.ms)); return c.x0 + (c.x1 - c.x0) * p; },
  // положение машины: по горизонтальной улице x меняется, по вертикальной — y
  carPos(c, t) { const m = this.carX(c, t); return c.axis === 'v' ? [c.lane, m] : [m, c.lane]; },
  // машины появляются справа через случайные промежутки и едут по встречной полосе
  trafficTick() {
    const g = this.state.g, cfg = this.curMap.cars;
    if (!g || !cfg || g.status !== 'play' || this.paused(g)) return;
    const lanes = [].concat(cfg), t = this.actNow();
    let changed = false;
    if (this._carRun !== g.runId || !this.cars) {
      this._carRun = g.runId;
      this.cars = [0, 1, 2, 3, 4, 5, 6, 7].map(i => ({ active: false, gen: this.cars && this.cars[i] ? this.cars[i].gen + 1 : 0 }));
      this.nextCars = lanes.map(l => t + (l.first || 1200));
      changed = true;
    }
    this.cars = this.cars.map(c => { if (c.active && !c.held && t > c.t0 + c.ms) { changed = true; return Object.assign({}, c, { active: false }); } return c; });
    if (this.followTick(t)) changed = true;
    // машины, едущие поперёк, врезаются друг в друга (например, в очередь, которая выросла до перекрёстка)
    const hit = this.carHit(t);
    if (hit) { this.stopT('crashTimer'); this.crash({ p: hit, d: this.busDist(), kind: 'jam' }); this.forceUpdate(); return; }
    lanes.forEach((l, li) => {
      if (t < this.nextCars[li]) return;
      const i = this.cars.findIndex(c => !c.active);
      if (i < 0) return;
      const v = l.axis === 'v', cand = { active: true, gen: this.cars[i].gen + 1, axis: v ? 'v' : 'h', lane: v ? l.x : l.y,
        x0: l.from, x1: l.to, t0: t, ms: Math.abs(l.to - l.from) / l.speed * 1000,
        final: l.to, dir: Math.sign(l.to - l.from), speed: l.speed, held: false,
        color: l.colors[Math.floor(Math.random() * l.colors.length)],
        model: CAR_MODELS[Math.floor(Math.random() * CAR_MODELS.length)] };
      // машина выезжает, только если ни с кем не встретится на перекрёстке и не въедет в едущий автобус
      if (this.carConflict(cand)) return;
      this.cars = this.cars.slice();
      this.cars[i] = cand;
      changed = true;
      this.nextCars[li] = t + l.gap[0] + Math.random() * (l.gap[1] - l.gap[0]);
    });
    const sig = this.forBuses(() => this.dangerSig(this.state.g)).join('|');
    if (sig !== this._nearSig) { this._nearSig = sig; changed = true; }
    if (changed) this.forceUpdate();
  },
  carHit(t) {
    const list = this.cars.filter(c => c.active);
    for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
      if (list[i].axis === list[j].axis) continue;
      const a = this.carPos(list[i], t), b = this.carPos(list[j], t);
      if (Math.abs(a[0] - b[0]) < 24 && Math.abs(a[1] - b[1]) < 24 && a[0] > 0 && a[0] < 844 && a[1] > 0 && a[1] < 390)
        return [Math.round((a[0] + b[0]) / 2), Math.round((a[1] + b[1]) / 2)];
    }
    return null;
  },
  // сколько автобус проехал по своему маршруту
  busDist() {
    const g = this.state.g, L = this.leg;
    if (g.moving && L) return Math.min(L.d1, L.d0 + L.v * (this.busNow() - L.t0) / 1000);
    const i = this.IDX[g.bus.node];
    return i == null ? 0 : this.cum(g.route)[i] - this.backAt(g.bus.node, g.route);
  },
  // клетка карты — перекрёсток (дорога и по горизонтали, и по вертикали)
  isCross(x, y) {
    const G = this.curMap.grid; if (!G) return false;
    const c = Math.floor((x - G.x0) / G.cell), r = Math.floor((y - G.y0) / G.cell), R = G.rows;
    const road = (c, r) => r >= 0 && r < R.length && c >= 0 && c < R[0].length && R[r][c] === '#';
    return road(c, r) && (road(c - 1, r) || road(c + 1, r)) && (road(c, r - 1) || road(c, r + 1));
  },
  // пробка: следующая машина в очереди за автобусом встанет уже на перекрёстке
  jamWarn() {
    if (!this.cars || this._carRun !== this.state.g.runId || !this.curMap.grid) return null;
    const t = this.actNow(), tails = {};
    for (const c of this.cars) {
      if (!c.active || !c.held) continue;
      // для стоящих в очереди берём место, где машина встанет (x1), а не где она сейчас
      const k = c.axis + c.lane, pos = c.x1;
      if (!tails[k] || (pos - tails[k].pos) * c.dir < 0) tails[k] = { c, pos };
    }
    for (const k of Object.keys(tails)) {
      const { c, pos } = tails[k], next = pos - c.dir * 50;
      const inCross = m => [-17, 0, 17].some(o => c.axis === 'v' ? this.isCross(c.lane, m + o) : this.isCross(m + o, c.lane));
      // следующая встанет на перекрёсток — или кто-то из очереди уже стоит на нём
      const queue = this.cars.filter(o => o.active && o.held && o.axis === c.axis && o.lane === c.lane);
      if (inCross(next) || queue.some(o => inCross(o.x1))) { const cur = this.carX(c, t); return c.axis === 'v' ? [c.lane, cur] : [cur, c.lane]; }
    }
    return null;
  },
  // где сейчас автобус (центр) и стоит ли он
  busPoint() {
    const g = this.state.g; if (!g || !g.bus) return null;
    const L = this.leg;
    if (g.moving && L) {
      const d = Math.min(L.d1, L.d0 + L.v * (this.busNow() - L.t0) / 1000);
      return { p: this.pointAt(L.route, d), still: !!g.hold || d >= L.d1 - 0.5 };
    }
    const i = this.IDX[g.bus.node]; if (i == null) return null;
    return { p: this.pointAt(g.route, this.cum(g.route)[i] - this.backAt(g.bus.node, g.route)), still: true };
  },
  // машины не проезжают сквозь автобус и друг друга: догнав стоящего на своей полосе, ждут за ним
  followTick(t) {
    // все стоящие автобусы на карте (их может быть несколько)
    const GAP = 50, stands = this.forBuses(() => this.busPoint()).filter(b => b && b.still), list = this.cars.filter(c => c.active && c.dir);
    let changed = false;
    for (const c of list) {
      const i = this.cars.indexOf(c), pos = this.carX(c, t);
      let block = null;
      const ahead = q => { const gap = (q - pos) * c.dir; if (gap > -12 && (block == null || gap < block)) block = gap; };
      for (const b of stands) { const lat = c.axis === 'v' ? b.p[0] : b.p[1]; if (Math.abs(lat - c.lane) < 9) ahead(c.axis === 'v' ? b.p[1] : b.p[0]); }
      for (const o of list) if (o !== c && o.held && o.axis === c.axis && o.lane === c.lane) ahead(this.carX(o, t));
      if (block != null && block - GAP < c.speed * 0.3) {
        let want = pos + c.dir * Math.max(0, block - GAP);
        if ((want - pos) * c.dir < 0) want = pos;
        if (!c.held || Math.abs(c.x1 - want) > 2) {
          this.cars[i] = Object.assign({}, c, { x0: pos, x1: want, t0: t, ms: Math.max(1, Math.abs(want - pos) / c.speed * 1000), held: true, gen: c.gen + 1 });
          changed = true;
        }
      } else if (c.held && (block == null || block - GAP > 60)) {
        const seg = Object.assign({}, c, { x0: pos, x1: c.final, t0: t, ms: Math.abs(c.final - pos) / c.speed * 1000, held: false, gen: c.gen + 1 });
        // трогается, только если на перекрёстке впереди не встретится с другой машиной
        if (!this.carConflict(seg)) { this.cars[i] = seg; changed = true; }
      }
    }
    return changed;
  },
  carConflict(cand) {
    const act = this.actNow(), now = Date.now(), end = cand.t0 + cand.ms;
    const others = this.cars.filter(c => c.active && c.axis !== cand.axis);
    // где будет каждый едущий автобус в те же моменты
    const tracks = this.forBuses(() => {
      const L = this.leg, g = this.state.g;
      if (!L || !g.moving) return null;
      const out = [];
      for (let t = act; t < end; t += 40) {
        const rt = now + (t - act), d = L.d0 + L.v * (rt - L.t0) / 1000;
        out.push(d >= L.d0 && d <= L.d1 ? this.pointAt(L.route, d) : null);
      }
      return out;
    }).filter(Boolean);
    for (let t = act, k = 0; t < end; t += 40, k++) {
      const p = this.carPos(cand, t);
      for (const e of others) {
        if (t > e.t0 + e.ms) continue;
        const q = this.carPos(e, t);
        if (Math.abs(p[0] - q[0]) < 34 && Math.abs(p[1] - q[1]) < 34) return true;
      }
      for (const tr of tracks) { const b = tr[k]; if (b && Math.hypot(b[0] - p[0], b[1] - p[1]) < 44) return true; }
    }
    return false;
  },
  // где на отрезке [d0, d1] автобус пересекает полосу машин: первый момент столкновения или null
  predictCrash(route, d0, d1, v, now, tol) {
    tol = tol || 24;
    if (!this.curMap.cars || !this.cars || this._carRun !== this.state.g.runId) return null;
    const pts = this.lanePts(route), cum = this.cum(route), act = this.actNow(), real = Date.now();
    let best = null;
    for (const c of this.cars.filter(c => c.active)) {
      // где маршрут автобуса въезжает на полосу этой машины (соседняя полоса не считается, за краем карты аварий нет)
      const ax = c.axis === 'v' ? 0 : 1;
      let a = null, b = null;
      for (let i = 0; i < pts.length; i++) {
        if (cum[i] < d0 || cum[i] > d1) continue;
        if (Math.abs(pts[i][ax] - c.lane) < 12 && pts[i][0] > 0 && pts[i][0] < 844 && pts[i][1] > 0 && pts[i][1] < 390) { if (a == null) a = cum[i]; b = cum[i]; }
      }
      if (a == null) continue;
      b = Math.min(b, a + 44 + (this.busLen() - 34));   // длинный автобус дольше занимает перекрёсток
      for (let d = a; d <= b + 0.01; d += 2) {
        const t = now + (d - d0) / v * 1000, p = this.pointAt(route, d), cp = this.carPos(c, act + (t - real));
        if (Math.abs(cp[1 - ax] - p[1 - ax]) < tol) { if (!best || t < best.t) best = { t, d, p: [Math.round((cp[0] + p[0]) / 2), Math.round((cp[1] + p[1]) / 2)] }; break; }
      }
    }
    return best;
  },
  // авария: всё замирает, уровень проигран
  crash(pc) {
    this.leg = { route: this.state.g.route, d0: pc.d, d1: pc.d, t0: Date.now(), v: 1 };
    this.stopT('moveTimer'); this.moveTimer = null;
    this.stopT('boardTimer'); this.boardTimer = null;
    clearTimeout(this.timer); this.timer = null;
    this.setState(s => ({ g: Object.assign({}, s.g, { status: 'lose', crash: true, crashKind: pc.kind || 'bus', crashAt: pc.p, moving: true, waiting: false,
      hold: { d: pc.d, zA: 0, zB: 0, end: pc.d }, moveDur: 0.05 }) }));
    const runId = this.state.g.runId;
    this.crashTimer = setTimeout(() => {
      if (this.state.g.runId === runId && this.state.g.crash) this.setState(s => ({ g: Object.assign({}, s.g, { crashCard: true }) }));
    }, 1300);
  },
  // машина подъезжает к точке поворота x (едет справа налево, ~1.5 с до неё)?
  carNear(x, y) {
    if (!this.cars || this._carRun !== this.state.g.runId) return false;
    const t = this.actNow();
    return this.cars.some(c => {
      if (!c.active || c.axis === 'v' || (y != null && Math.abs(c.lane - y) > 4)) return false;
      const cx = this.carX(c, t);
      return c.x1 < c.x0 ? cx > x - 30 && cx < x + 260 : cx < x + 30 && cx > x - 260;
    });
  },
  // опасные повороты уровня (map.danger: точка, где автобус пересекает полосу машин)
  // опасно ли ехать по маршруту r от точки node до следующей: машина окажется на пути (с запасом на реакцию)
  legDanger(r, node) {
    if (!this.curMap.cars || !this.ROUTES[r]) return false;
    const i0 = this.IDX[node], i1 = this.IDX[this.nextNode(node, r, r)];
    if (i0 == null || i1 == null) return false;
    const cum = this.cum(r), d0 = cum[i0] - this.backAt(node, r), now = Date.now();
    return [0, 200, 400, 600, 800].some(dl => !!this.predictCrash(r, d0, cum[i1], this.speed, now + dl, 34));
  },
  dangers(g) {
    if (this.curMap.smartDanger) {
      const no = { up: false, mid: false, down: false, merge: false, fork: false, go: false };
      if (!g || !g.waiting || g.status !== 'play') return no;
      if (g.bus.node === 'j1') return Object.assign(no, { up: this.legDanger('up', 'j1'), mid: this.legDanger('mid', 'j1'), down: this.legDanger('down', 'j1') });
      const fk = this.curMap.forkJ2;
      if (g.bus.node === 'j2' && fk && g.route === fk.route) return Object.assign(no, { forkS: this.legDanger('down', 'j2'), forkL: this.legDanger('downLeft', 'j2') });
      return Object.assign(no, { go: this.legDanger(g.route, g.bus.node) });
    }
    const D = this.curMap.danger || {}, near = k => !!(D[k] && this.carNear(D[k][0], D[k][1]));
    if (!g || !this.curMap.cars || !g.waiting) return { up: false, merge: false, fork: false };
    const fork = this.curMap.forkJ2;
    return {
      up: g.bus.node === 'j1' && near('up'),
      merge: g.bus.node === 'j2' && g.route === 'up' && near('merge'),
      fork: g.bus.node === 'j2' && !!fork && g.route === fork.route && near('fork')
    };
  },
  // для каждой стрелки выезда: будет ли авария, если поехать прямо сейчас (с запасом)
  exitDangers(g) {
    const xf = g && g.waiting && g.status === 'play' ? this.exitFork(g.bus.node, g.route) : null, out = {};
    if (!xf) return out;
    const i0 = this.IDX[g.bus.node], i1 = this.IDX.OUT;
    for (const k of Object.keys(xf.opts)) {
      const r = xf.opts[k], cum = this.cum(r);
      const d0 = cum[i0] - this.backAt(g.bus.node, r), now = Date.now();
      out[k] = [0, 200, 400, 600, 800].some(dl => !!this.predictCrash(r, d0, cum[i1], this.speed, now + dl, 34));
    }
    return out;
  },
  dangerSig(g) {
    const d = this.dangers(g), x = this.exitDangers(g);
    return (d.forkS ? 's' : '') + (d.forkL ? 'l' : '') + (d.up ? 'u' : '') + (d.mid ? 'i' : '') + (d.down ? 'w' : '') + (d.go ? 'g' : '') + (d.merge ? 'm' : '') + (d.fork ? 'f' : '') + Object.keys(x).filter(k => x[k]).join('') + (this.jamWarn() ? 'J' : '');
  },
};
