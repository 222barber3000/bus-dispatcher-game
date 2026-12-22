// Пассажиры: цвета, появление у домов, путь к остановке, очереди и посадка.
// Методы подключаются к GameLogic (см. GameLogic.js), внутри них this — это игра.
// Правила цвета (кто в какой автобус садится, сколько каких пассажиров) — в ../colors.js.
import { spanIn } from '../geometry.js';
import { paxColorAt, stopPlan, isColorLevel, busColorsOf, countByColor, canBoard, busSuffixOf, addCargo, tripColors, stripeSeats, stripeLoad, STOP_KEYS } from '../colors.js';
import { multiCount } from '../garage.js';
import { BUS_ART } from '../busArt.js';
import { hasTraits, traitAt, boardMul, patienceLeft, patienceOf, OLD_WALK, COMEBACK_MS } from '../traits.js';

export default {
  paxSprite(stop) { return this.paxImg(this.paxColor(stop)); },
  // картинки пассажира и автобуса; в режиме «Значки цветов» — копии с фигурой (tools/make-color-marks.py)
  paxImg(c, old) { return 'url(art/' + (this.opts.colorMarks ? 'mark/' : '') + 'pax-td-' + (old ? 'old-' : '') + c + '.png)'; },
  // модели, уже нарисованные в новом стиле (src/game/busArt.js), берут свою картинку из art/bus/, остальные — общую bus-td
  busImg(c, open) {
    const m = this.busModel().id, mark = this.opts.colorMarks ? 'mark/' : '';
    if (BUS_ART[m]) return 'art/bus/' + mark + m + (open ? '-open' : '') + this.busSuffix(c) + '.webp';
    return 'art/' + mark + 'bus-td' + (open ? '-open' : '') + this.busSuffix(c) + '.png';
  },
  // одноцветная остановка: цвет её пассажиров (для уровней без смешанных очередей)
  paxColor(stop) { return stopPlan(this.curMap, stop)[0]; },
  // у каждого пассажира своя запись в очереди (цвет, характер): уровни с цветами или с пожилыми и торопыгами
  get mixed() { return isColorLevel(this.curMap) || hasTraits(this.curMap); },
  // на уровне пассажиры нескольких цветов
  get colorful() { return isColorLevel(this.curMap); },
  // основной цвет автобуса (по нему выбирается картинка)
  get busColor() { return this.colorful ? ((this.state.g && this.state.g.busCol) || busColorsOf(this.curMap)[0]) : (this.curMap.busColor || 'yellow'); },
  // все цвета, которых берёт автобус: основной и дополнительные («Цветной кузов» из гаража)
  get busCols() {
    const g = this.state.g, c = this.busColor;
    return this.colorful && g && Array.isArray(g.busCols) && g.busCols[0] === c ? g.busCols : [c];
  },
  // сколько цветов у автобуса на цветных уровнях (купленный «Цветной кузов»)
  multiN() { return multiCount(this.garage().duo); },
  // цвета рейса: основной + дополнительные, кого больше ждёт
  tripCols(main, left, cols) { return tripColors(main, left, cols, this.multiN()); },
  // этот пассажир сядет в текущий автобус
  // основной цвет — на любое место; цвета полосы («Цветной кузов») — только на места полосы
  canTake(c) {
    const cols = this.busCols;
    if (!canBoard(cols, c)) return false;
    if (c === cols[0]) return true;
    const g = this.state.g;
    return stripeLoad(cols, g && g.cargo) < this.stripeCap();
  },
  stripeCap() { return stripeSeats(this.cap, this.busCols.length); },
  busSuffix(c) { return busSuffixOf(c); },
  // остановка, к которой относится узел маршрута ('d' — остановка после слияния дорог)
  stopOf(node) { return node === 'd' ? (this.curMap.dStop || 'a') : node; },
  // цвет автобуса: случайный, чаще тот, кого ещё больше ждёт
  pickColor(left, cols) {
    const alive = cols.filter(c => (left[c] || 0) > 0), pool = alive.length ? alive : cols;
    let tot = 0; for (const c of pool) tot += Math.max(1, left[c] || 0);
    let r = Math.random() * tot;
    for (const c of pool) { r -= Math.max(1, left[c] || 0); if (r <= 0) return c; }
    return pool[pool.length - 1];
  },
  // сколько длится посадка этого пассажира: пожилые садятся дольше
  stepFor(p) { return Math.round(this.STEP_MS * boardMul(p)); },
  // остановки уровня, на которых появляются пассажиры
  spawnStops(m) { return STOP_KEYS.filter(st => m.spawn && m.spawn[st]); },
  initColors(level, crowd) {
    const m = this.map(level);
    if (!isColorLevel(m)) return { leftCol: {}, busCol: null, busCols: null, nextCol: null, cargo: {} };
    const left = countByColor(m, this.spawnStops(m), crowd), cols = busColorsOf(m);
    const bc = this.pickColor(left, cols);
    return { leftCol: left, busCol: bc, busCols: this.tripCols(bc, left, cols), nextCol: this.pickColor(left, cols), cargo: {} };
  },
  // пешеход дошёл: срок считается по игровому времени (actNow), поэтому на паузе люди стоят,
  // а их шаги (CSS-анимация) замирают там же, где остановилось время
  walkLater(fn, ms, runId) {
    (this._walkJobs = this._walkJobs || []).push({ at: this.actNow() + ms, fn, runId });
  },
  walkJobs() {
    const list = this._walkJobs;
    if (!list || !list.length) return;
    const now = this.actNow(), runId = this.state.g.runId;
    const due = list.filter(j => j.runId === runId && j.at <= now);
    this._walkJobs = list.filter(j => j.runId === runId && j.at > now);
    for (const j of due) j.fn();
  },
  // people leave their house one by one and walk the footpath to the platform
  spawnTick() {
    const g0 = this.state.g, sp = this.curMap.spawn;
    if (!g0 || !sp || g0.status !== 'play' || this.paused(g0)) return;
    this.walkJobs();
    const g = this.state.g;
    if (g.status !== 'play') return;
    const now = Date.now(), act = this.actNow();
    this.nextSpawn = this.nextSpawn || {};
    for (const stop of ['a', 'b', 'c']) {
      const U = stop.toUpperCase(), cfg = sp[stop];
      if (!cfg || !(g['pend' + U] > 0)) continue;
      if (g['wait' + U] + g['fly' + U] >= sp.cap + (sp.pathCap || 0)) continue;
      if (this.nextSpawn[stop + g.runId] && act < this.nextSpawn[stop + g.runId]) continue;
      const wi = g.walkers.findIndex(w => !w.active);
      if (wi < 0) continue;
      this.nextSpawn[stop + g.runId] = act + sp.every;
      // сначала выходят обиженные торопыги, которые уже отдохнули дома; новые — после них
      const back = g['back' + U] || [], ret = back.length && back[0].ready <= this.actNow() ? back[0] : null;
      if (!ret && g['pend' + U] <= back.length) continue;
      const k = ret ? ret.k : g['spawned' + U];
      const trait = ret ? ret.trait : traitAt(this.curMap, stop, k);
      const pts = this.walkPts(stop, g['wait' + U] + g['fly' + U], k);
      const path = pts.map((p, i) => (i ? 'L' : 'M') + p[0] + ' ' + p[1]).join(' ');
      let len = 0; for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      const dur = Math.round((sp.speed ? len / sp.speed * 1000 : sp.walk) / (trait === 'old' ? OLD_WALK : 1));
      // время на «зебре»: автобус уступит; а если автобус уже едет через переход — человек подождёт дома
      const wins = this.zebraRects().map(r => spanIn(pts, r)).filter(Boolean)
        .map(z => ({ from: now + z[0] / len * dur, to: now + z[1] / len * dur, runId: g.runId }));
      // переход проезжает любой из автобусов на карте
      if (wins.length && this.busStates().some(b => b.g.hold || (b.inst.busZ && wins.some(z => z.from < b.inst.busZ.to + 300 && z.to > b.inst.busZ.from - 300)))) continue;
      const rects = this.zebraRects();
      if (rects.some(r => { const z = spanIn(pts, r); return z && this.carOnZebra(r, now + z[0] / len * dur, now + z[1] / len * dur); })) continue;
      this.zWin = (this.zWin || []).concat(wins);
      const col = ret ? ret.c : paxColorAt(this.curMap, stop, k);
      const w = { active: true, gen: g.walkers[wi].gen + 1, stop, path, dur, c: col, trait, k };
      const walkers = g.walkers.slice(); walkers[wi] = w;
      const runId = g.runId, gen = w.gen;
      this.setState({ g: Object.assign({}, g, { walkers, ['pend' + U]: g['pend' + U] - 1, ['fly' + U]: g['fly' + U] + 1,
        ...(ret ? { ['back' + U]: back.slice(1) } : { ['spawned' + U]: k + 1 }) }) });
      this.walkLater(() => this.walkerArrived(wi, runId, gen, stop), dur, runId);
      return; // one spawn per tick keeps state updates simple
    }
  },
  walkerArrived(wi, runId, gen, stop) {
    this.setState(s => {
      const g = s.g;
      if (!g || g.runId !== runId || !g.walkers[wi] || g.walkers[wi].gen !== gen) return null;
      const U = stop.toUpperCase(), walkers = g.walkers.slice(), who = g.walkers[wi];
      walkers[wi] = { active: false, gen };
      const upd = { walkers, ['fly' + U]: g['fly' + U] - 1 };
      if (this.mixed) {
        const sp = this.curMap.spawn, q = (g['q' + U] || []).slice(), total = sp.cap + (sp.pathCap || 0);
        const used = new Set(q.map(p => p.slot));
        let slot = 0; while (used.has(slot) && slot < total) slot++;
        q.push({ id: g.pid || 1, c: who.c, slot, trait: who.trait || null, k: who.k, at: who.trait === 'hurry' ? this.actNow() : null });
        Object.assign(upd, { ['q' + U]: q, ['wait' + U]: q.length, pid: (g.pid || 1) + 1 });
        return { g: Object.assign({}, g, upd) };
      }
      // bus already parked here with free seats: step straight in
      const atStop = g.waiting && g.bus.node === stop && !g.boarding && g.bus.load < this.cap && g['wait' + U] === 0 && this.canTake(this.paxColor(stop));
      if (atStop) {
        upd.bus = Object.assign({}, g.bus, { load: g.bus.load + 1 });
        upd.cargo = addCargo(g.cargo, this.paxColor(stop));
        upd['taken' + U] = g['taken' + U] + 1;
      } else upd['wait' + U] = g['wait' + U] + 1;
      return { g: Object.assign({}, g, upd) };
    }, () => { if (this.mixed) this.forBuses(() => this.boardMore()); });
  },
  // торопыга, который ждал слишком долго, уходит домой (по одному за раз)
  patienceTick() {
    const g = this.state.g, sp = this.curMap.spawn;
    if (!g || !sp || !this.mixed || g.status !== 'play' || this.paused(g)) return;
    const now = this.actNow();
    for (const stop of STOP_KEYS) {
      const U = stop.toUpperCase(), q = g['q' + U] || [];
      const busy = this.othersBoarding();
      const i = q.findIndex(p => p.id !== g.boardId && !busy.includes(p.id) && patienceLeft(this.curMap, p, now) === 0);
      if (i < 0) continue;
      const wi = g.walkers.findIndex(w => !w.active);
      if (wi < 0) return;
      const who = q[i], pts = this.walkPts(stop, i, who.k).slice().reverse();
      let len = 0; for (let j = 1; j < pts.length; j++) len += Math.hypot(pts[j][0] - pts[j - 1][0], pts[j][1] - pts[j - 1][1]);
      const dur = Math.round(sp.speed ? len / sp.speed * 1000 : sp.walk);
      const path = pts.map((p, j) => (j ? 'L' : 'M') + p[0] + ' ' + p[1]).join(' ');
      const w = { active: true, gen: g.walkers[wi].gen + 1, stop, path, dur, c: who.c, trait: who.trait, k: who.k, home: true };
      const walkers = g.walkers.slice(); walkers[wi] = w;
      const rest = q.filter(p => p.id !== who.id), runId = g.runId, gen = w.gen;
      this.setState({ g: Object.assign({}, g, { walkers, ['q' + U]: rest, ['wait' + U]: rest.length, gone: (g.gone || 0) + 1 }) });
      this.walkLater(() => this.walkerHome(wi, runId, gen, stop), dur, runId);
      return;
    }
  },
  // обиженный дошёл до дома: через несколько секунд он снова выйдет на остановку
  walkerHome(wi, runId, gen, stop) {
    this.setState(s => {
      const g = s.g;
      if (!g || g.runId !== runId || !g.walkers[wi] || g.walkers[wi].gen !== gen) return null;
      const U = stop.toUpperCase(), who = g.walkers[wi], walkers = g.walkers.slice();
      walkers[wi] = { active: false, gen };
      const back = (g['back' + U] || []).concat([{ c: who.c, trait: who.trait, k: who.k, ready: this.actNow() + COMEBACK_MS }]);
      return { g: Object.assign({}, g, { walkers, ['back' + U]: back, ['pend' + U]: g['pend' + U] + 1 }) };
    });
  },
  footPath(stop) {
    const sp = this.curMap.spawn; if (!sp || !sp[stop] || !sp[stop].via) return 'M0 0';
    const q = this.QUEUE[stop], end = this.slotPos(q, Math.floor(sp.cap / 2));
    const pts = [sp[stop].door].concat(sp[stop].via, [[sp[stop].via[sp[stop].via.length - 1][0], end[1] + 5]]);
    return pts.map((p, i) => (i ? 'L' : 'M') + p[0] + ' ' + p[1]).join(' ');
  },
  board() {
    this.setState(s => {
      const g = s.g;
      if (!g.boarding) return null;
      if (this.mixed) {
        const stop = g.boarding, U = stop.toUpperCase(), all = g['q' + U] || [], who = all.find(p => p.id === g.boardId);
        const q = all.filter(p => p.id !== g.boardId), lc = Object.assign({}, g.leftCol);
        if (who) lc[who.c] = Math.max(0, (lc[who.c] || 0) - 1);
        return { g: Object.assign({}, g, { boarding: null, boardN: 0, boardId: null, waiting: true, lastStop: { stop, n: 1 },
          bus: { node: g.bus.node, load: g.bus.load + (who ? 1 : 0), no: g.bus.no },
          ['q' + U]: q, ['wait' + U]: q.length, ['taken' + U]: (g['taken' + U] || 0) + 1, leftCol: lc,
          cargo: who ? addCargo(g.cargo, who.c) : g.cargo }) };
      }
      const n = g.boardN, stop = g.boarding;
      return { g: Object.assign({}, g, {
        boarding: null, boardN: 0, waiting: true, lastStop: { stop, n },
        bus: { node: g.bus.node, load: g.bus.load + n, no: g.bus.no }, cargo: addCargo(g.cargo, this.paxColor(stop), n),
        waitA: stop === 'a' ? g.waitA - n : g.waitA,
        waitB: stop === 'b' ? g.waitB - n : g.waitB,
        takenA: stop === 'a' ? g.takenA + n : g.takenA,
        takenB: stop === 'b' ? g.takenB + n : g.takenB,
        waitC: stop === 'c' ? (g.waitC || 0) - n : (g.waitC || 0),
        takenC: stop === 'c' ? (g.takenC || 0) + n : (g.takenC || 0)
      }) };
    }, () => this.boardMore());
  },
  // people who reached the platform during the boarding animation get on too
  boardMore() {
    const g = this.state.g;
    if (!g || !g.waiting || g.boarding || g.moving) return;
    const stop = this.stopOf(g.bus.node);
    if (!['a', 'b', 'c'].includes(stop) || (this.curMap.passNodes || []).includes(g.bus.node)) return;
    if (this.mixed) {
      const busy = this.othersBoarding();
      const mine = (g['q' + stop.toUpperCase()] || []).filter(p => this.canTake(p.c) && !busy.includes(p.id));
      if (!mine.length || g.bus.load >= this.cap) return;
      this.stopT('boardTimer');
      this.boardTimer = this.after('boardTimer', () => { this.boardTimer = null; this.board(); }, this.stepFor(mine[0]));
      this.setState({ g: Object.assign({}, g, { waiting: false, boarding: stop, boardN: 1, boardDelay: 0, boardId: mine[0].id }) });
      return;
    }
    if (!this.canTake(this.paxColor(stop))) return;
    const left = stop === 'a' ? g.waitA : stop === 'b' ? g.waitB : (g.waitC || 0);
    const n = Math.min(this.cap - g.bus.load, left);
    if (n <= 0) return;
    this.stopT('boardTimer');
    this.boardTimer = this.after('boardTimer', () => { this.boardTimer = null; this.board(); }, this.STEP_MS);
    this.setState({ g: Object.assign({}, g, { waiting: false, boarding: stop, boardN: 1, boardDelay: 0 }) });
  },
  get QUEUE() {
    const m = this.curMap, base = { rowGap: 4, stagger: 4, step: 11, perRow: 10, max: 50 };
    return { a: Object.assign({}, base, m.qa), b: Object.assign({}, base, m.qb), c: Object.assign({}, base, m.qc || m.qa) };
  },
  // queue order -> spot: first sp.cap on the platform, the rest stand along the footpath
  pathPoint(pq, d) {
    for (let i = 0; i < pq.length - 1; i++) {
      const a = pq[i], b = pq[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (d <= L) return [a[0] + (b[0] - a[0]) * d / L, a[1] + (b[1] - a[1]) * d / L, i];
      d -= L;
    }
    const z = pq[pq.length - 1]; return [z[0], z[1], pq.length - 2];
  },
  qPos(stop, i) {
    const sp = this.curMap.spawn, q = this.QUEUE[stop];
    if (!sp || !sp[stop] || !sp[stop].pathQ || i < sp.cap) return this.slotPos(q, i);
    const p = this.pathPoint(sp[stop].pathQ, 6 + (i - sp.cap) * 11);
    return [Math.round(p[0] - 5), Math.round(p[1] - 5)];
  },
  walkPts(stop, i, k) {
    // several houses per stop: passengers leave them in turn
    const sp = this.curMap.spawn, all = sp[stop], cfg = all.houses ? all.houses[(k || 0) % all.houses.length] : all;
    const t = this.qPos(stop, i), end = [t[0] + 5, t[1] + 5];
    if (!cfg.pathQ || i < sp.cap) return [cfg.door].concat(cfg.via, [end]);
    const seg = this.pathPoint(cfg.pathQ, 6 + (i - sp.cap) * 11)[2];
    // очередь на тропинке доходит до дома: идём от дома назад по тропинке только до своего места
    const last = cfg.pathQ[cfg.pathQ.length - 1];
    if (Math.hypot(last[0] - cfg.door[0], last[1] - cfg.door[1]) < 20) return [cfg.door].concat(cfg.pathQ.slice(seg + 1).reverse(), [end]);
    // очередь короче дороги от дома (4-й уровень): сначала своей дорожкой через переход до платформы,
    // потом вдоль очереди до своего места; иначе человек шёл бы к месту по прямой через проезжую часть
    return [cfg.door].concat(cfg.via, cfg.pathQ.slice(1, seg + 1), [end]);
  },
  slotPos(q, idx) {
    const row = Math.floor(idx / q.perRow), col = idx % q.perRow;
    const S = this.TOKEN, G = S + 1;
    if (q.vertical) return [q.x + row * G, q.y + 2 + (q.rtl ? q.perRow - 1 - col : col) * G];
    if (q.rtl) return [q.x + (q.perRow - 1 - col) * G + (row % 2) * Math.round(G / 2), q.y + 9 - row * G];
    return [q.x + col * G + (row % 2) * Math.round(G / 2), q.y + 9 - row * G];
  },
  // world point of the bus front door (right-hand side of travel)
  doorPt(g) {
    const b = g.bus, dir = g.route || g.dir || 'up', iN = this.IDX[b.node];
    if (iN == null) return null;
    const d = Math.max(0, this.cum(dir)[iN] - this.backAt(b.node, dir));
    const p = this.pointAt(dir, d + 3), p2 = this.pointAt(dir, d + 7);
    const dx = p2[0] - p[0], dy = p2[1] - p[1], L = Math.hypot(dx, dy) || 1;
    return [p[0] - dy / L * 7, p[1] + dx / L * 7];
  },
  queueMixed(stop) {
    const g = this.state.g, sp = this.curMap.spawn, q = this.QUEUE[stop];
    const total = sp.cap + (sp.pathCap || 0), people = g['q' + stop.toUpperCase()] || [];
    // кого сейчас сажает каждый автобус и где у того автобуса дверь (на карте их может быть несколько)
    const doors = this._boardNow || (g.boarding === stop && g.boardId != null ? [{ stop, id: g.boardId, door: this.doorPt(g), bd: g.boardDelay || 0 }] : []);
    const bySlot = {}; people.forEach((p, i) => { bySlot[p.slot] = { p, i }; });
    const list = [];
    for (let slot = 0; slot < total; slot++) {
      const e = bySlot[slot], occupied = !!e;
      const bw = occupied ? doors.find(d => d.stop === stop && d.id === e.p.id) : null, boarding = !!bw;
      const door = bw ? bw.door : null, bd = bw ? bw.bd : 0;
      // пустое место ждёт там, где встанет следующий пришедший
      const pos = this.qPos(stop, occupied ? Math.min(e.i, total - 1) : Math.min(people.length, total - 1)), px = pos[0], py = pos[1];
      const spr = this.paxImg(occupied ? e.p.c : 'yellow', occupied && e.p.trait === 'old');
      const step = occupied ? this.stepFor(e.p) : this.STEP_MS;
      // торопыга: кольцо терпения над головой (CSS-анимация длиной в его терпение, на паузе стоит)
      const hurry = occupied && !boarding && e.p.trait === 'hurry';
      const o = { ringKey: hurry ? e.p.id : 0, ringOn: hurry, ringDur: patienceOf(this.curMap) + 's', ringPlay: this.paused(g) || g.status !== 'play' ? 'paused' : 'running' };
      for (let k = 1; k <= 8; k++) { o['f' + k] = spr; o['wn' + k] = 'none'; }
      list.push(Object.assign(o, {
        idle: spr, back: spr, left: px + 'px', top: py + 'px', opIdle: occupied ? 1 : 0, backName: 'none',
        trans: boarding
          ? 'transform ' + (step * 0.85 / 1000).toFixed(2) + 's ease-in ' + bd + 's,opacity .12s ease ' + (bd + step * 0.7 / 1000).toFixed(2) + 's'
          : (occupied ? 'left .2s ease-out,top .2s ease-out' : 'none'),
        arriveName: 'none', arriveDelay: '0s', sx: '0px', sy: '0px', walkDelay: '0s',
        tx: boarding && door ? Math.round(door[0] - px - 5) + 'px' : '0px',
        ty: boarding ? (door ? Math.round(door[1] - py - 5) : -9) + 'px' : '0px',
        scale: boarding ? '0.6' : '1.00',
        op: boarding || !occupied ? '0' : '1', delay: '0s', flip: 'none'
      }));
    }
    return { list, extra: '' };
  },
  queue(stop, n, boardingN, arriving, taken) {
    if (this.mixed && this.curMap.spawn) return this.queueMixed(stop);
    const q = this.QUEUE[stop], shown = Math.min(n, q.max), list = [];
    const g = this.state.g, sp = this.curMap.spawn;
    const door = boardingN > 0 && g ? this.doorPt(g) : null, bd = g && g.boardDelay ? g.boardDelay : 0;
    if (sp) arriving = null; // walk-ins are drawn by the walker layer
    const total = sp ? sp.cap + (sp.pathCap || 0) : Math.min(q.max, this.props.stopCrowd ?? this.level(g ? g.level : 1).crowd);
    const base = Math.min(taken || 0, Math.max(0, total - shown));
    // every slot keeps its own DOM node for the whole level, so nobody is ever re-bound
    for (let slot = 0; slot < total; slot++) {
      // spawn maps: arrival k stands in slot k % cap; occupied = k in [taken, taken + n)
      const i = sp ? ((slot - (taken || 0) % total) + total) % total : slot - base;
      const occupied = i >= 0 && i < shown;
      const who = this.PAX_SPRITE[this.paxColor(stop)] || 3;
      const wk = who;
      const boarding = occupied && i < boardingN;
      // only slots added after the last count increase walk in from the house
      const fresh = occupied && !!arriving && slot >= (arriving.from || 0);
      // spawn maps: each node keeps its person; position follows queue order so the line steps forward
      const pos = sp ? this.qPos(stop, Math.min(i, total - 1)) : this.slotPos(q, slot), px = pos[0], py = pos[1];
      const rest = '1.00';
      const e = { };
      for (let s = 1; s <= 8; s++) {
        e['f' + s] = this.paxSprite(stop);
        e['wn' + s] = fresh ? 'paxw' + s : 'none';
      }
      list.push(Object.assign(e, {
        idle: this.paxSprite(stop),
        back: this.paxSprite(stop),
        left: px + 'px', top: py + 'px',
        opIdle: fresh || !occupied ? 0 : 1,
        backName: 'none',
        // boarding = step up into the bus on the spot, no walking across the platform
        trans: boarding
          ? 'transform ' + (this.STEP_MS * 0.85 / 1000).toFixed(2) + 's ease-in ' + bd + 's,opacity .12s ease ' + (bd + this.STEP_MS * 0.7 / 1000).toFixed(2) + 's'
          : (sp && occupied ? 'left .2s ease-out,top .2s ease-out' : 'none'),
        arriveName: fresh ? 'paxin' : 'none',
        arriveDelay: fresh ? (i * 0.14).toFixed(2) + 's' : '0s',
        sx: (fresh ? q.home[0] - px : 0) + 'px',
        sy: (fresh ? q.home[1] - py : 0) + 'px',
        walkDelay: fresh ? (i * 0.16).toFixed(2) + 's' : '0s',
        tx: boarding && door ? Math.round(door[0] - px - 5) + 'px' : '0px',
        ty: boarding ? (door ? Math.round(door[1] - py - 5) : -9) + 'px' : '0px',
        scale: boarding ? '0.6' : rest,
        op: boarding || !occupied ? '0' : '1',
        delay: boarding ? (i * 0.16).toFixed(2) + 's' : '0s',
        flip: 'none'
      }));
    }
    return { list, extra: n > total ? '+' + (n - total) + ' ждут' : '' };
  },
};
