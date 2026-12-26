// Автобус: маршруты, движение по ним, остановки, развилки и вид автобуса на экране.
// Методы подключаются к GameLogic (см. GameLogic.js), внутри них this — это игра.
import { shapeOf, hasBusArt, busColorsOf, unloadAt, hexOf, terminalOfRoute, terminalsOf } from '../colors.js';
import { VIS } from '../busSprite.js';

// Полоса автобуса и длины пути по точкам маршрута. Маршруты карты не меняются, а спрашивают их тысячи раз
// в секунду (опасные стрелки, машины, автобусы), поэтому считаем один раз и храним, пока жив сам маршрут.
const LANES = new WeakMap(), CUM = new WeakMap();

export default {
  // где нарисовать автобус сейчас: в движении — по времени от начала отрезка, стоя — в своей точке
  visDist(g) {
    g = g || this.state.g;
    const L = this.leg;
    if (g.moving && L) return Math.max(L.d0, Math.min(L.d1, L.d0 + L.v * (this.busNow() - L.t0) / 1000));
    const atStart = g.bus.node === 'IN' || g.bus.node === 'j1', dir = atStart ? g.dir : (g.route || 'up');
    const i = this.IDX[g.bus.node] != null ? this.IDX[g.bus.node] : 0;
    return Math.max(0, this.cum(dir)[i] - this.backAt(g.bus.node, dir));
  },
  schedule(ms) {
    clearTimeout(this.timer);
    const bid = this.curBus(), runId = this.state.g ? this.state.g.runId : null;
    const id = setTimeout(() => {
      // таймер своего автобуса: пересаживаемся на него; таймеры прошлой игры не срабатывают
      if (!this.state.g || this.state.g.runId !== runId) return;
      this.useBus(bid);
      if (this.timer === id) this.timer = null;
      this.advance();
    }, ms);
    this.timer = id;
  },
  // длина пути до каждой точки маршрута; считается один раз на маршрут (см. lanePts)
  cum(dir) {
    const pts = this.lanePts ? this.lanePts(dir) : this.ROUTES[dir];
    let out = CUM.get(pts);
    if (out) return out;
    out = [0];
    for (let i = 1; i < pts.length; i++) out.push(out[i - 1] + Math.hypot(pts[i][0] - pts[i-1][0], pts[i][1] - pts[i-1][1]));
    CUM.set(pts, out);
    return out;
  },
  pointAt(dir, dist) {
    const pts = this.lanePts(dir), cum = this.cum(dir);
    if (dist <= 0) return pts[0];
    for (let i = 1; i < pts.length; i++) {
      if (dist <= cum[i]) {
        const t = (dist - cum[i - 1]) / ((cum[i] - cum[i - 1]) || 1);
        return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * t, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * t];
      }
    }
    return pts[pts.length - 1];
  },
  nextNode(node, dir, route) {
    if (node === 'j2' && (route === 'downLeft' || this.curMap.dAfterJ2)) return 'd';
    if (node === 'd') return 'F';
    if (node === 'IN') return 'j1';
    if (node === 'j1') return dir === 'up' ? 'a' : dir === 'mid' ? 'c' : 'b';
    if (node === 'a' || node === 'b' || node === 'c') return 'j2';
    if (node === 'j2') return 'F';
    if (node === 'F') return this.IDX.G != null ? 'G' : 'OUT';
    if (node === 'G') return 'OUT';
    return 'j1';
  },
  go(dir) {
    this.autoGo = false;
    if (dir && dir[0] === 'x') {   // выезд: xS прямо, xU вверх, xD вниз
      const g = this.state.g, xf = this.exitFork(g.bus.node, g.route), r = xf && xf.opts[dir.slice(1)];
      if (!r || !g.waiting || g.moving || g.status !== 'play') return;
      const risk = this.riskyMove(g, dir) ? 1 : 0;
      this.setState(s => ({ g: Object.assign({}, s.g, { waiting: false, route: r, ...this.riskedRide(s.g, risk) }) }), () => this.schedule(60));
      return;
    }
    if (dir === 'up' && this.curMap.noUp) return;
    const g = this.state.g;
    if (g.status !== 'play' || g.moving || g.boarding) return;
    if (this.paused(g)) return;
    const risk = this.riskyMove(g, dir) ? 1 : 0;
    this.setState(
      s => {
        const atFork = s.g.bus.node === 'j2' && (dir === 'left' || dir === 'straight');
        return { g: Object.assign({}, s.g, { waiting: false, ...this.riskedRide(s.g, risk), dir: dir && s.g.bus.node === 'j1' ? dir : s.g.dir,
          route: atFork ? (dir === 'left' ? 'downLeft' : 'down') : s.g.route }) };
      },
      () => this.schedule(60)
    );
  },
  // проезд на красную: счёт для третьей звезды и надпись над автобусом (ui/scene/RiskPop.jsx).
  // Звезда на надписи — только в первый раз: дальше терять уже нечего
  riskedRide(g, risk) {
    const n = (g.risky || 0) + risk, at = risk && this.busSpot(g);
    if (!at) return { risky: n };
    // не под верхними панелями и не за краем сцены
    const x = Math.round(Math.max(100, Math.min(744, at.p[0]))), y = Math.round(Math.max(66, at.p[1] - 44));
    return { risky: n, riskPop: { k: n, x, y, star: n === 1 } };
  },
  // игрок поехал туда, где сейчас горит красная стрелка (для третьей звезды)
  riskyMove(g, dir) {
    if (!g || !g.waiting || g.status !== 'play') return false;
    if (dir && dir[0] === 'x') return !!this.exitDangers(g)[dir.slice(1)];
    const dz = this.dangers(g);
    if (dir === 'up') return !!dz.up;
    if (dir === 'mid') return !!dz.mid;
    if (dir === 'down') return !!dz.down;
    if (dir === 'left') return !!(dz.forkL || dz.fork);
    if (dir === 'straight') return !!(dz.forkS || dz.fork);
    return !!(dz.go || dz.merge);
  },
  advance() {
    const g0 = this.state.g;
    if (g0.status !== 'play' || g0.moving || g0.waiting || g0.boarding || this.paused(g0)) return;
    // несколько автобусов: где стоят и куда едут остальные (не въезжать в них)
    const others = this.fleetN() > 1 && g0.bus.node !== 'OUT' ? this.otherBuses() : null;
    this.busWait = false;
    this.setState(s => {
      const g = s.g;
      if (g.status !== 'play' || g.moving || g.waiting) return null;
      const from = g.bus.node;
      if (from === 'OUT') {
        this.schedule(380);
        return { g: Object.assign({}, g, { bus: { node: 'IN', load: 0, no: g.bus.no + 1 }, moving: false, fresh: true, waiting: false }) };
      }
      const to = this.nextNode(from, g.dir, g.route);
      if (!['a', 'b', 'c', 'd'].includes(from)) {
        const sk = this.stopOf(to), U = sk.toUpperCase();
        // разноцветные пассажиры: остановка «пустая», если нет никого цвета этого автобуса (ни в очереди, ни на подходе)
        const empty = ['a', 'b', 'c', 'd'].includes(to) && !!this.curMap.spawn && (this.mixed
          ? !(g['q' + U] || []).some(p => this.canTake(p.c)) && !g.walkers.some(w => w.active && !w.home && w.stop === sk && this.canTake(w.c))
          : !(g['wait' + U] || 0) && !(g['fly' + U] || 0) && !(g['pend' + U] || 0));
        this.noBay = g.bus.load >= this.cap || empty;
      }
      // constant speed: leg duration is proportional to its length on the road
      const route = (from === 'j1' || from === 'IN') ? g.dir : g.route;
      const cum = this.cum(route);
      const backFrom = this.backAt(from, route);
      const backTo = this.backAt(to, route);
      const legPx = Math.abs((cum[this.IDX[to]] - backTo) - (cum[this.IDX[from]] - backFrom));
      // zero-length legs (j2 -> F share a point) must not add a 0.25 s pause
      let dur = legPx < 1 ? 0.02 : Math.max(0.25, legPx / this.speed);
      // пешеходный переход на этом отрезке: если на нём люди — тормозим перед «зеброй»
      const dStart = cum[this.IDX[from]] - backFrom, dEnd = cum[this.IDX[to]] - backTo;
      const blocker = others ? this.busBlocker(g, from, route, dStart, dEnd, others) : null;
      this.blockedBy = blocker;
      if (blocker != null) { this.busWait = true; return null; }
      const zs = this.busZebra(route).find(z => z[0] >= dStart - 1 && z[0] < dEnd);
      let hold = null;
      this.pendingHold = null;
      // отрезок начинается ровно там и тогда, где кончился предыдущий — от этого момента и считаем встречи с машинами
      let t0 = Date.now();
      const P = this.leg;
      // склеиваем только проезд насквозь (точка без остановки): после остановки, ожидания и нажатия игрока —
      // старт «сейчас», иначе автобус перескочил бы вперёд на то время, что стоял
      if (P && P.v > 1 && this.autoGo) {
        const pEnd = P.t0 + (P.d1 - P.d0) / P.v * 1000, lag = t0 - pEnd;
        if (this.passThrough && lag >= 0 && lag < 250 && Math.abs(P.d1 - dStart) < 6) t0 = pEnd;
      }
      this.pendingCrash = legPx >= 1 ? this.predictCrash(route, dStart, dEnd, this.speed, t0) : null;
      if (this.autoGo && this.pendingCrash) { this.pendingCrash = null; this.autoBlocked = true; return null; }
      if (zs && legPx >= 1) {
        const now = Date.now(), v = this.speed;
        const tIn = now + (zs[0] - 20 - dStart) / v * 1000, tOut = now + (zs[1] + 20 - dStart) / v * 1000;
        if (this.zebraBusy(tIn, tOut)) {
          const d = Math.max(dStart, zs[0] - 22);
          hold = { d, zA: zs[0], zB: zs[1], end: dEnd };
          dur = Math.max(0.05, (d - dStart) / v);
          this.pendingHold = hold;
        } else this.busZ = { from: tIn, to: tOut };
      }
      this.pendingDur = dur;
      this.pendingLag = Date.now() - t0;
      this.leg = { route, d0: dStart, d1: hold ? hold.d : dEnd, t0, v: legPx < 1 ? 1 : this.speed };
      // new passengers leave their houses only once the bus has pulled away
      const arriving = g.arriving;
      return { g: Object.assign({}, g, {
        turn: g.turn + 1, used: g.turn, moving: true, fresh: false,
        route: (from === 'j1' || from === 'IN') ? g.dir : g.route,
        arriving, lastStop: null, moveDur: dur, hold,
        bus: { node: to, load: g.bus.load, no: g.bus.no }
      }) };
    });
    // автобус постоял (ждёт машину или другой автобус): следующий отрезок начнётся «сейчас», а не склеится
    // с концом прошлого, иначе автобус прыгнет вперёд на то время, что стоял
    if ((this.autoBlocked || this.busWait) && this.leg) this.leg = Object.assign({}, this.leg, { v: 0 });
    if (this.autoBlocked) { this.autoBlocked = false; this.schedule(120); return; }
    // ждём, пока другой автобус освободит дорогу; дальше поедем сами — и, как на автопродолжении,
    // не тронемся наперерез машине
    if (this.busWait) { this.busWait = false; this.autoGo = true; this.schedule(150); return; }
    this.stopT('moveTimer');
    this.stopT('crashTimer');
    if (this.pendingCrash) { const pc = this.pendingCrash; this.crashTimer = this.after('crashTimer', () => this.crash(pc), Math.max(0, pc.t - Date.now())); }
    const ms = Math.max(0, Math.round(this.pendingDur * 1000 - (this.pendingLag || 0)));
    if (this.pendingHold) this.moveTimer = this.after('moveTimer', () => this.zebraWait(), ms);
    else this.moveTimer = this.after('moveTimer', () => { this.moveTimer = null; this.arrive(); }, ms);
  },
  // ---- таймеры автобуса, которые замирают на паузе ----
  after(name, fn, ms) {
    clearTimeout(this[name]);
    const runId = this.state.g ? this.state.g.runId : null;
    this._due = this._due || {};
    const bid = this.curBus();
    const id = setTimeout(() => {
      const g = this.state.g;
      if (!g || g.runId !== runId) return;
      this.useBus(bid);
      if (this[name] === id) this[name] = null;
      if (this._due && this._due[name] && this._due[name].id === id) delete this._due[name];
      // уровень кончился: другие автобусы больше не ездят и не сажают
      if (g.status !== 'play' && this.fleetN() > 1) return;
      fn();
    }, ms);
    this._due[name] = { id, fn, at: Date.now() + ms, runId };
    this[name] = id;
    return id;
  },
  stopT(name) {
    clearTimeout(this[name]);
    this[name] = null;
    if (this._due) delete this._due[name];
  },
  // «реальное» время автобуса: на паузе стоит на месте
  busNow() { return this._frozen ? this._frozen.at : Date.now(); },
  // пауза: автобус останавливается посреди отрезка, отложенные приезд, посадка и авария ждут
  freezeBus() { this.forBuses(() => this.freezeOne()); },
  thawBus() { this.forBuses(() => this.thawOne()); },
  freezeOne() {
    if (this._frozen) return;
    const now = Date.now(), due = this._due || {}, g = this.state.g, timers = {};
    for (const k of ['moveTimer', 'crashTimer', 'boardTimer']) {
      const d = due[k];
      if (this[k] && d && d.id === this[k] && d.runId === g.runId) timers[k] = { fn: d.fn, left: Math.max(0, d.at - now) };
      if (this[k] && d && d.id === this[k]) this.stopT(k);
    }
    this._frozen = { at: now, runId: g.runId, timers };
  },
  thawOne() {
    const f = this._frozen;
    if (!f) return;
    this._frozen = null;
    if (!this.state.g || this.state.g.runId !== f.runId) return;
    const shift = Date.now() - f.at;
    if (this.leg) this.leg = Object.assign({}, this.leg, { t0: this.leg.t0 + shift });
    if (this.busZ) this.busZ = { from: this.busZ.from + shift, to: this.busZ.to + shift };
    for (const k of Object.keys(f.timers)) this.after(k, f.timers[k].fn, f.timers[k].left);
  },
  // ---- выбор выезда на перекрёстке (map.exitForks) ----
  exitFork(node, route) { const X = this.curMap.exitForks && this.curMap.exitForks[node]; return X && X[route] ? X[route] : null; },
  arrive() {
    this.setState(s => {
      const g = s.g;
      if (!g.moving) return null;
      const cap = this.cap;
      let node = g.bus.node, no = g.bus.no, load = g.bus.load, fresh = false;
      let waitA = g.waitA, waitB = g.waitB, delivered = g.delivered, skip = false;
      if (['a', 'b', 'c', 'd'].includes(node) && !(this.curMap.passNodes || []).includes(node)) {
        const sk = this.stopOf(node);
        const busy = this.othersBoarding();
        const mine = this.mixed ? (g['q' + sk.toUpperCase()] || []).filter(p => this.canTake(p.c) && !busy.includes(p.id)) : null;
        // only passengers of the bus colour may board
        const match = this.canTake(this.paxColor(sk));
        const free = cap - load, n = mine ? (this.noBay ? 0 : Math.min(free, mine.length)) : match && !this.noBay ? Math.min(free, sk === 'a' ? waitA : sk === 'c' ? (g.waitC || 0) : waitB) : 0;
        if (n > 0) {
          this.stopT('boardTimer');
          this.boardTimer = this.after('boardTimer', () => { this.boardTimer = null; this.board(); }, this.DOOR_MS + (mine ? this.stepFor(mine[0]) : this.STEP_MS));
          return { g: Object.assign({}, g, { moving: false, hold: null, fresh: false, waiting: false, boarding: sk, boardN: 1, boardDelay: this.DOOR_MS / 1000, boardId: mine ? mine[0].id : null }) };
        }
        // пустая остановка (никого нет и никто не идёт) или полный автобус — проезжаем мимо
        const U = sk.toUpperCase(), coming = mine ? g.walkers.filter(w => w.active && !w.home && w.stop === sk && this.canTake(w.c)).length : (g['fly' + U] || 0);
        if (free <= 0 || this.noBay || (this.curMap.spawn && coming === 0)) skip = true;
      }
      // passengers count as delivered only once the bus is inside the tunnel
      let extra = {};
      if (node === 'OUT') {
        // высадка на конечной: без цветных конечных — все в тоннель; с ними — только пассажиры цветов
        // этой конечной, остальные остаются в автобусе и едут на второй круг (см. colors.js).
        // Пассажиры добавленных цветов («Цветной кузов») выходят на любой конечной.
        const term = terminalOfRoute(this.curMap, g.route);
        const un = terminalsOf(this.curMap).length ? unloadAt(this.curMap, term, g.cargo, this.busCols.slice(1)) : { n: load, stay: {} };
        const off = Math.min(load, un.n), stay = load - off;
        // монеты: 10 за высаженного пассажира и 20 сверху за полный автобус
        const earned = off * 10 + (off >= cap ? 20 : 0);
        if (earned > 0) { this.addCoins(earned, g.runId + ':' + no); extra = { coinsRun: (g.coinsRun || 0) + earned, coinPop: { n: earned, k: ((g.coinPop && g.coinPop.k) || 0) + 1, bus: this.curBus() } }; }
        extra.cargo = un.stay;
        extra.again = stay > 0;
        // с пассажирами на борту автобус возвращается на круг того же цвета
        if (this.colorful && !stay) {
          // если людей обещанного цвета уже не осталось — не присылаем бесполезный автобус
          const lc = g.leftCol || {}, cols = busColorsOf(this.curMap), alive = c => (lc[c] || 0) > 0;
          const bc = alive(g.nextCol) || !cols.some(alive) ? g.nextCol : this.pickColor(lc, cols);
          Object.assign(extra, { busCol: bc, busCols: this.tripCols(bc, lc, cols), nextCol: this.pickColor(lc, cols) });
        }
        // номер рейса общий на все автобусы: следующий свободный
        no = Math.max(g.lastNo || 0, no) + 1; extra.lastNo = no; extra.trips = (g.trips || 0) + 1;
        delivered += off; node = 'IN'; load = stay; fresh = true;
      }
      const status = delivered >= this.goal ? 'win' : 'play';
      const xf = this.exitFork(node, g.route);
      const waiting = !skip && status === 'play' && !fresh && node !== 'OUT' && (!!xf || !!this.STOPS[node]) && !(this.curMap.passNodes || []).includes(node) && !(node === 'j2' && (this.curMap.passJ2 || []).includes(g.route));
      // pass-through points continue instantly so the bus never stutters between legs
      const through = skip || !xf && ((this.curMap.passNodes || []).includes(node) || node === 'F' || node === 'G' || node === 'j1' && !this.STOPS.j1);
      this.passThrough = status === 'play' && !waiting && !fresh && through;
      if (status === 'play' && !waiting) { this.autoGo = true; this.schedule(fresh ? 420 : through ? 0 : 240); }
      return { g: Object.assign({}, g, extra, { bus: { node, load, no }, moving: false, hold: null, fresh, waiting, waitA, waitB, delivered, status }) };
    });
  },
  lanePts(dir) {
    const m = this.curMap, baked = m['lane' + dir.charAt(0).toUpperCase() + dir.slice(1)];
    if (baked) return baked;
    const pts = this.ROUTES[dir], ready = LANES.get(pts);
    if (ready) return ready;
    const out = [];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[Math.max(0, i - 1)], c = pts[Math.min(pts.length - 1, i + 1)];
      const dx = c[0] - a[0], dy = c[1] - a[1], len = Math.hypot(dx, dy) || 1;
      // ease the lane offset out through tight corners: offsetting a polyline
      // outward on a sharp bend throws the line off the asphalt
      const inV = [pts[i][0] - a[0], pts[i][1] - a[1]], outV = [c[0] - pts[i][0], c[1] - pts[i][1]];
      const l1 = Math.hypot(inV[0], inV[1]) || 1, l2 = Math.hypot(outV[0], outV[1]) || 1;
      const cos = (inV[0] * outV[0] + inV[1] * outV[1]) / (l1 * l2);
      const k = Math.max(0.15, Math.min(1, (cos + 1) / 2 * 1.35));
      const off = this.LANE * k;
      out.push([pts[i][0] - dy / len * off, pts[i][1] + dx / len * off]);
    }
    LANES.set(pts, out);
    return out;
  },
  pathStr(dir) { return this.lanePts(dir).map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' '); },
  // the «ВПЕРЁД» button always sits just ahead of where the bus actually stopped
  goSpot(g) {
    const ov = this.curMap.goSpotBy && this.curMap.goSpotBy[g.bus.node];
    if (ov) return ov;
    const node = g.bus.node, dir = (node === 'a' ? 'up' : node === 'b' ? 'down' : node === 'c' ? 'mid' : node === 'd' ? 'downLeft' : (g.route || 'up'));
    const cum = this.cum(dir), i = this.IDX[node] != null ? this.IDX[node] : 0;
    const back = this.backAt(node, dir);
    const d0 = Math.max(0, cum[i] - back);
    // clear of the sprite: half the bus (17px) + a 16px gap
    const p = this.pointAt(dir, d0 + 33);
    const q = this.pointAt(dir, d0 + 43);
    const dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy) || 1;
    return [Math.round(q[0] + dx / L * 8), Math.round(q[1] + dy / L * 8)];
  },
  // места для «вперёд» по порядку: обычное (goSpot), ближе к носу, справа и слева от носа.
  // Запасные нужны, когда обычное занято кнопкой или кузовом другого автобуса (fleet.js, layoutCtls)
  goSpots(g, spot) {
    const dir = { a: 'up', b: 'down', c: 'mid', d: 'downLeft' }[g.bus.node] || g.route || 'up', d = this.visDist(g);
    const p = this.pointAt(dir, d), q = this.pointAt(dir, d + 6), L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
    const ux = (q[0] - p[0]) / L, uy = (q[1] - p[1]) / L;
    return [spot, ...[[31, 0], [2, 26], [2, -26]].map(([f, s]) => [Math.round(p[0] + ux * f - uy * s), Math.round(p[1] + uy * f + ux * s)])];
  },
  // размер автобуса на карте. Нос всегда в точке 12 px. Рисуется длиннее длины по правилам (VIS в busSprite.js)
  busBox() {
    const id = this.busModel().id, wv = +(this.busLen() * (VIS[id] || VIS.other)).toFixed(1);
    // гармошка: заднюю секцию и гофру каждый кадр ставит GameLogic (game/artic.js)
    return { model: id, wv, busW: wv + 'px', busL: (12 - wv) + 'px', artic: id === 'long' };
  },

  busView(g) {
    const cap = this.cap, b = g.bus, seats = [];
    const HEADS = ['#e8b98a','#d99a6c','#f0cfa6','#c98a63','#eac094','#dba878','#f2d8b4'];
    for (let i = 0; i < cap; i++) seats.push({ c: i < b.load ? HEADS[i % HEADS.length] : 'rgba(180,205,215,.35)' });
    const per = 2, blocks = [], fill = b.load >= cap ? '#e8a33d' : '#69c47f';
    for (let k = 0; k < Math.ceil(cap / per); k++) {
      const got = Math.max(0, Math.min(per, b.load - k * per));
      blocks.push({ h: got >= per ? '100%' : got > 0 ? '50%' : '0%', c: fill });
    }
    const atStart = b.node === 'IN' || b.node === 'j1';
    const dir = atStart && !g.moving ? g.dir : (g.route || 'up');
    const pts = this.ROUTES[dir], cum = this.cum(dir);
    const i = this.IDX[b.node] != null ? this.IDX[b.node] : 0;
    const j = Math.max(0, Math.min(i - 1, pts.length - 2));
    // heading of the leg actually being driven (mid-leg tangent of the road polyline)
    const PREV = { j1: 'IN', a: 'j1', b: 'j1', c: 'j1', d: 'j2', j2: dir === 'up' ? 'a' : dir === 'mid' ? 'c' : 'b', F: dir === 'downLeft' ? 'd' : 'j2', G: 'F', OUT: this.IDX.G != null ? 'G' : 'F' };
    const nodePt = (nd) => pts[this.IDX[nd]];
    const idx = this.IDX[b.node] != null ? this.IDX[b.node] : 0;
    let pA, pB;
    if (g.moving) { // direction of travel
      pB = nodePt(b.node) || pts[0];
      pA = PREV[b.node] ? nodePt(PREV[b.node]) : pts[0];
    } else { // standing: take the flatter of the two lanes meeting at this node
      const i0 = Math.max(0, Math.min(idx, pts.length - 2));
      const ang = (p, q) => Math.abs(Math.atan2(q[1] - p[1], q[0] - p[0]));
      const inA = pts[Math.max(0, i0 - 1)], inB = pts[i0];
      const outA = pts[i0], outB = pts[Math.min(i0 + 1, pts.length - 1)];
      if (i0 > 0 && ang(inA, inB) <= ang(outA, outB)) { pA = inA; pB = inB; }
      else { pA = outA; pB = outB; }
    }
    const heading = Math.atan2(pB[1] - pA[1], pB[0] - pA[0]) * 180 / Math.PI;
    // descent uses the ¾ sprite (already drawn at ~28°); climbs damp the side sprite's tilt
    const useIso = g.moving && Math.abs(heading) > 22;
    // the ¾ sprite's own axis is ~+20°; align it with the lane, damped so steep ramps stay readable
    // wrapper no longer auto-rotates: point the sprite along the lane ourselves
    // (iso art is drawn at ~+20°, so subtract that from the target heading)
    const spriteRot = Math.round(useIso ? heading - 20 : heading) + 'deg';
    const rot = '0deg';
    const mv = g.moving;
    // offset from the bus anchor to a point 46px behind it along the lane
    const cumL = this.cum(dir), iNode = this.IDX[b.node] != null ? this.IDX[b.node] : 0;
    const dNow = Math.max(0, cumL[iNode] - this.backAt(b.node, dir));
    const pHere = this.pointAt(dir, dNow), pBack = this.pointAt(dir, Math.max(0, dNow - 46));
    const chipDelta = [Math.round(pBack[0] - pHere[0]), Math.round(pBack[1] - pHere[1])];
    // waiting at the fork: the lane already curves there, so cancel the path tangent
    // and let the bus stand square to the stop line
    const pFwd = this.pointAt(dir, dNow + 4), pRear = this.pointAt(dir, Math.max(0, dNow - 4));
    const localTan = Math.atan2(pFwd[1] - pRear[1], pFwd[0] - pRear[0]) * 180 / Math.PI;
    const tdRot = (!g.moving && b.node === 'j1') ? Math.round(-localTan) + 'deg' : '0deg';
    const below = dir === 'down' && (b.node === 'b' || b.node === 'j1' || b.node === 'j2');
    const back = this.backAt(b.node, dir);
    return { path: this.pathStr(dir), dist: this.visDist(g).toFixed(1) + 'px', rot: rot, color: hasBusArt(this.busColor) ? this.busColor : 'yellow', mark: this.opts.colorMarks ? shapeOf(this.busColor) : null, ...this.busBox(), ...(() => { const pt = this.paintNow(); return { paintFilter: pt.filter, paintOverlay: pt.overlay }; })(), bands: this.busBands(this.busCols),
      rollName: mv && !useIso ? 'busroll' : 'none', bobName: mv ? 'busbob' : 'none',
      op1: useIso ? 0 : (mv ? 0 : 1), op2: 0, op3: 0, op4: 0,
      isoOp: useIso ? 1 : 0, spriteRot: spriteRot, tdRot: tdRot,
      gaugeOp: (b.node === 'IN' || b.node === 'OUT' || !this.opts.loadBadge) ? 0 : 1,
      shadowOp: this.opts.busShadow ? 1 : 0,
      doorOpen: (g.boarding || (g.waiting && ['a', 'b', 'c', 'd'].includes(b.node))) ? 1 : 0,
      // on vertical stretches the «ВПЕРЁД» button sits below the bus, so the
      // load chip moves out to the side instead of stacking under it
      // chip always sits behind the bus, i.e. opposite the «ВПЕРЁД» button
      gaugeLeft: (36 + chipDelta[0] - 49) + 'px',
      gaugeTop: (this.curMap.chipBelow && (b.node === 'a' || b.node === 'b' || b.node === 'c') ? 25 : (20 + chipDelta[1] - 9)) + 'px',
      tagTop: below ? '-44px' : '64px',
      blocks: blocks,
      gaugeFill: this.colorful ? hexOf(this.busColor) : b.load >= cap ? '#e8a33d' : '#69c47f',
      trans: g.fresh ? 'none' : 'offset-distance ' + (g.moveDur || 0.9).toFixed(2) + 's linear',
      seats, load: b.load + '/' + cap };
  },
};
