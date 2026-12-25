// Несколько автобусов на карте одновременно: едут купленные в гараже автобусы (каждый своей модели),
// но не больше, чем разрешает уровень (buses в описании уровня). Если куплено больше, перед
// уровнем игрок выбирает, каких взять (окно «Автобусы на рейс», crewOpen).
// Методы подключаются к GameLogic (см. GameLogic.js), внутри них this — это игра.
//
// Остальные правила написаны для одного автобуса: его поля лежат прямо в g (bus, moving,
// waiting, ...) и в самой игре (таймеры, текущий отрезок пути leg, noBay ...). Чтобы не
// переписывать всё, автобусы «по очереди садятся за руль»: useBus(id) убирает поля текущего
// автобуса в g.fleet[cur] и достаёт поля автобуса id. Таймеры автобуса помнят, чей это таймер,
// и перед срабатыванием пересаживают игру на свой автобус (см. after и schedule в bus.js).
// Пока автобус один, g.fleet из одной записи и ничего не переключается.

import { isColorLevel, busColorsOf } from '../colors.js';
import { modelOf } from '../garage.js';
import { play } from '../../audio/sound.js';

export const MAX_BUSES = 4;
// ближе скольких px до кузова стоящего автобуса мимо не проехать (кузов шириной 16–17 px и просвет)
const PASS = 20;

// поля автобуса в g
export const BUS_G = ['mid', 'bus', 'moving', 'waiting', 'boarding', 'boardN', 'boardDelay', 'boardId', 'dir', 'route',
  'fresh', 'hold', 'moveDur', 'lastStop', 'cargo', 'busCol', 'busCols', 'again', 'arriving'];
// поля автобуса в самой игре: таймеры, отрезок пути, «без заезда в карман», пауза
export const BUS_I = ['timer', 'moveTimer', 'boardTimer', 'crashTimer', 'leg', 'noBay', 'autoGo', 'autoBlocked',
  'pendingCrash', 'pendingHold', 'pendingDur', 'pendingLag', 'busZ', '_due', '_frozen', '_sig', '_stuck', 'busWait', 'blockedBy', 'passThrough'];

export default {
  // сколько автобусов можно взять на уровень
  busLimit(lv) { return Math.max(1, Math.min(MAX_BUSES, this.level(lv).buses || 1)); },
  // номера автобусов парка (garage.buses), которые поедут на уровне: последний выбор игрока,
  // дополненный по порядку покупки, но не больше лимита уровня
  crewFor(lv) {
    const gar = this.garage(), n = gar.buses.length, lim = this.busLimit(lv);
    // только что выбрано в окне «Автобусы на рейс»: ровно эти (можно меньше лимита)
    if (this._crewPicked) return this._crewPicked.filter(i => i < n).slice(0, lim);
    const out = (gar.crew || []).filter(i => i < n).slice(0, lim);
    for (let i = 0; i < n && out.length < lim; i++) if (!out.includes(i)) out.push(i);
    return out;
  },
  // модели автобусов уровня по порядку выезда
  crewModels(lv) {
    const gar = this.garage();
    if (this.forceBuses || this.props.buses != null) {
      const n = Math.max(1, Math.min(MAX_BUSES, this.forceBuses || this.props.buses || 1));
      return Array.from({ length: n }, () => gar.model);
    }
    return this.crewFor(lv).map(i => gar.buses[i]);
  },
  busCount(lv) { return this.crewModels(lv).length; },
  // окно выбора автобусов нужно, если в парке больше автобусов, чем можно взять на уровень
  needCrewPick(lv) {
    return !this._crewPicked && !this.forceBuses && this.props.buses == null && this.garage().buses.length > this.busLimit(lv);
  },
  // ---- окно «Автобусы на рейс» ----
  crewToggle(i) {
    const g = this.state.g, sel = (g.crewSel || []).slice(), lim = this.busLimit(g.level), at = sel.indexOf(i);
    if (at >= 0) {
      if (sel.length < 2) { play('danger'); return; }
      sel.splice(at, 1);
    } else {
      // все места заняты — новый автобус встаёт вместо последнего выбранного
      if (sel.length >= lim) sel.pop();
      sel.push(i);
    }
    play('click');
    this.setState(s => ({ g: Object.assign({}, s.g, { crewSel: sel }) }));
  },
  crewGo() {
    const g = this.state.g, sel = g.crewSel || [];
    if (!sel.length) return;
    play('click');
    const gar = this.garage(), rest = (gar.crew || []).filter(i => !sel.includes(i));
    this.setGarage(Object.assign({}, gar, { crew: [...sel, ...rest] }));
    this._crewPicked = sel;
    try { this.startLevel(g.level || 1); } finally { this._crewPicked = null; }
  },
  crewVals(g) {
    if (!g.crewOpen) return { crewOpen: false };
    const gar = this.garage(), lim = this.busLimit(g.level), sel = g.crewSel || [], base = this.props.busCapacity ?? 8;
    const word = n => (n === 1 ? 'автобус' : n < 5 ? 'автобуса' : 'автобусов');
    return {
      crewOpen: true,
      crewLine: 'На этом уровне едут до ' + lim + ' ' + (lim === 1 ? 'автобуса' : 'автобусов') + ' сразу, а в парке их ' + gar.buses.length + '. Каких берём?',
      crewCount: 'Выбрано ' + sel.length + ' из ' + lim,
      crewGoLabel: 'ПОЕХАЛИ · ' + sel.length + ' ' + word(sel.length),
      crewList: gar.buses.map((id, i) => {
        const m = modelOf(id), at = sel.indexOf(i);
        return { name: m.name, img: m.side, w: Math.round(64 * m.sideW) + 'px', seats: (base + m.seats) + ' ' + ((base + m.seats) % 10 >= 2 && (base + m.seats) % 10 <= 4 && ((base + m.seats) < 12 || (base + m.seats) > 14) ? 'места' : 'мест'),
          on: at >= 0, no: at >= 0 ? at + 1 : 0, onToggle: () => this.crewToggle(i) };
      }),
      onCrewGo: () => this.crewGo(),
    };
  },
  // автобусы нового уровня: первый — прямо в g, остальные ждут в тоннеле по очереди
  fleetInit(level, g) {
    const models = this.crewModels(level), n = models.length, fleet = [{ g: {}, inst: {} }];
    let nextCol = g.nextCol;
    const m = this.map(level), cols = isColorLevel(m) ? busColorsOf(m) : null;
    for (let i = 1; i < n; i++) {
      const b = { mid: models[i], bus: { node: 'IN', load: 0, no: i + 1 }, moving: false, waiting: false, boarding: null, boardN: 0, boardDelay: 0,
        boardId: null, dir: 'up', route: 'up', fresh: true, hold: null, moveDur: 0, lastStop: null, cargo: {}, busCol: null, busCols: null, again: false, arriving: undefined };
      if (cols) {
        b.busCol = nextCol;
        b.busCols = this.tripCols(nextCol, g.leftCol, cols);
        nextCol = this.pickColor(g.leftCol, cols);
      }
      fleet.push({ g: b, inst: {} });
    }
    const pick = this.needCrewPick(level);
    return { mid: models[0], fleet, cur: 0, lastNo: n, trips: 0, nextCol, crewOpen: pick, crewSel: pick ? this.crewFor(level) : null };
  },
  fleetN() { const g = this.state && this.state.g; return g && g.fleet ? g.fleet.length : 1; },
  curBus() { const g = this.state && this.state.g; return g && g.cur ? g.cur : 0; },
  // пересадить игру на автобус id
  useBus(id) {
    const g = this.state && this.state.g;
    if (!g || !g.fleet || g.fleet.length < 2) return;
    const cur = g.cur || 0;
    if (cur === id || !g.fleet[id]) return;
    const mineG = {}, mineI = {};
    for (const k of BUS_G) mineG[k] = g[k];
    for (const k of BUS_I) mineI[k] = this[k];
    const fleet = g.fleet.slice(), t = fleet[id];
    fleet[cur] = { g: mineG, inst: mineI };
    const ng = Object.assign({}, g, { fleet, cur: id });
    for (const k of BUS_G) ng[k] = t.g[k];
    for (const k of BUS_I) this[k] = t.inst[k];
    this.state = Object.assign({}, this.state, { g: ng });
  },
  // выполнить fn на каждом автобусе и вернуться к тому, что был; результаты — по порядку автобусов
  forBuses(fn) {
    const n = this.fleetN();
    if (n < 2) return [fn(0)];
    const back = this.curBus(), out = [];
    for (let id = 0; id < n; id++) { this.useBus(id); out.push(fn(id)); }
    this.useBus(back);
    return out;
  },
  // поля всех автобусов без пересадки (только читать): [{ id, g: {bus, moving, ...}, inst: {leg, ...} }]
  busStates() {
    const g = this.state.g, n = this.fleetN(), cur = this.curBus(), out = [];
    for (let id = 0; id < n; id++) {
      if (id === cur) {
        const bg = {}, bi = {};
        for (const k of BUS_G) bg[k] = g[k];
        for (const k of BUS_I) bi[k] = this[k];
        out.push({ id, g: bg, inst: bi });
      } else out.push({ id, g: g.fleet[id].g, inst: g.fleet[id].inst });
    }
    return out;
  },
  // автобус стоит в тоннеле за другим: его не видно, он выедет следующим
  inTunnelQueue(b, all) {
    return b.bus.node === 'IN' && !b.moving && all.some(o => o !== b && o.bus.node === 'IN' && !o.moving && o.bus.no < b.bus.no);
  },
  busHidden() {
    if (this.fleetN() < 2) return false;
    const all = this.busStates().map(s => s.g), me = all[this.curBus()];
    return this.inTunnelQueue(me, all);
  },
  // запомнить, с какого момента каждый автобус ждёт игрока (по номеру автобуса): кто раньше встал, тот и первый
  noteWaits() {
    const at = this._waitAt || (this._waitAt = {}), seen = {};
    let tick = this._waitTick || 0;
    for (const s of this.busStates()) {
      const no = s.g.bus.no;
      if (!s.g.waiting) continue;
      seen[no] = true;
      if (at[no] == null) at[no] = ++tick;
    }
    for (const no of Object.keys(at)) if (!seen[no]) delete at[no];
    this._waitTick = tick;
  },
  // игрок нажал на ждущий автобус: он становится главным, его кнопки точно видны
  pickBus(no) {
    const at = this._waitAt || (this._waitAt = {});
    if (at[no] == null) return;
    at[no] = Math.min(0, ...Object.values(at)) - 1;
    this.setState(s => ({ g: Object.assign({}, s.g) }));
  },
  // главный автобус для экрана (панель, подсказки, цвета на табличках): выбранный нажатием, потом тот, кому
  // надо выбрать дорогу (у остановки автобус может стоять долго и нарочно), потом тот, что ждёт дольше всех,
  // иначе — первый из выехавших
  focusBus() {
    const st = this.busStates(), at = this._waitAt || {}, since = s => at[s.g.bus.no] ?? Infinity;
    const queued = st.map(s => s.g);
    const rank = s => (since(s) <= 0 ? 0 : this.hasChoice(s.g) ? 1 : 2);
    const wait = st.filter(s => s.g.waiting && !this.inTunnelQueue(s.g, queued)).sort((a, b) => rank(a) - rank(b) || since(a) - since(b) || a.g.bus.no - b.g.bus.no);
    if (wait.length) return wait[0].id;
    const all = st.map(s => s.g);
    const out = st.filter(s => !this.inTunnelQueue(s.g, all)).sort((a, b) => a.g.bus.no - b.g.bus.no);
    return out.length ? out[0].id : 0;
  },
  // автобус на развилке: у него несколько стрелок, а не одна «вперёд»
  hasChoice(g) {
    const n = g.bus.node, fk = this.curMap.forkJ2;
    return n === 'j1' || !!(n === 'j2' && fk && g.route === fk.route) || !!this.exitFork(n, g.route);
  },
  // у въезда уже выбрали дорогу, но она занята другим автобусом: стрелки остаются, выбор можно поменять
  canReroute(g) { return !g.waiting && !g.moving && g.bus.node === 'j1' && !!this.STOPS.j1 && this.blockedBy != null && g.status === 'play'; },
  reroute(dir) {
    if (!this.canReroute(this.state.g) || (dir === 'up' && this.curMap.noUp)) return;
    // едет дальше сам, как и собирался: наперерез машине не тронется (autoGo)
    this.setState(s => ({ g: Object.assign({}, s.g, { dir }) }));
  },
  // Кому из ждущих автобусов показать кнопки. Все ждущие управляются сразу, в любом порядке; ctls — кнопки
  // автобусов по id (busCtl). Без кнопок автобус остаётся в двух случаях, тогда над ним значок «…»:
  //   • впереди на его полосе стоит другой автобус: ехать некуда, кнопка появится, как только тот тронется;
  //   • его стрелки легли бы на стрелки другого автобуса (двое у одного перекрёстка): первым решает тот, кто
  //     ждёт дольше, а нажатие на автобус со значком (pick) отдаёт стрелки ему.
  // Возвращает { show: [id], mark: { id: 'wait' | 'pick' } }.
  layoutCtls(ctls, hidden) {
    const st = this.busStates(), at = this._waitAt || {}, show = [], mark = {}, spots = [], ahead = {};
    // кто кого держит: id стоящего автобуса впереди (у нажатых — тот, кого они уже пропускают)
    this.forBuses(id => {
      const g = this.state.g;
      if (g.moving || g.boarding || hidden[id]) return;
      if (g.waiting) ahead[id] = this.hasChoice(g) ? null : this.standsAhead(g);
      else if (this.blockedBy != null) { ahead[id] = this.blockedBy; mark[id] = 'wait'; }
    });
    // двое держат друг друга — кнопки нужны обоим, иначе никто не тронется
    const loop = id => { const seen = {}; let x = id; while (x != null && !seen[x]) { seen[x] = 1; x = ahead[x]; } return x != null; };
    const bodies = this.forBuses(id => (hidden[id] || this.state.g.moving ? [] : this.busBody()));
    const wait = st.filter(s => (s.g.waiting || ctls[s.id].waitingUp) && !hidden[s.id]).sort((a, b) => (at[a.g.bus.no] ?? Infinity) - (at[b.g.bus.no] ?? Infinity));
    const free = (p, gap) => spots.every(q => Math.hypot(p[0] - q[0], p[1] - q[1]) >= gap);
    for (const { id, g } of wait) {
      const c = ctls[id];
      if (g.waiting && ahead[id] != null && !loop(id)) { mark[id] = 'wait'; continue; }
      let mine = this.ctlSpots(c);
      if (c.goShow) {
        // место «вперёд» выбираем один раз на стоянку: кнопка не прыгает, когда соседи приезжают и уезжают
        const keep = this._goAt || (this._goAt = {}), key = g.bus.no + ':' + g.bus.node + ':' + g.route;
        const old = keep[id] && keep[id].key === key ? keep[id].p : null;
        const clear = p => free(p, 25) && bodies.every((b, i) => i === id || b.every(q => Math.hypot(p[0] - q[0], p[1] - q[1]) >= 22));
        const p = old && free(old, 25) ? old : c.goAlt.find(clear) || null;
        if (p) { keep[id] = { key, p }; c.goX = p[0] - 14; c.goY = p[1] - 14; mine = [p]; }
      }
      if (!mine.every(p => free(p, 24))) { mark[id] = mark[id] || 'pick'; continue; }
      spots.push(...mine);
      show.push(id);
    }
    return { show, mark };
  },
  // середины кнопок автобуса на сцене
  ctlSpots(c) {
    const m = this.curMap, w = (m.arrowW || 26) / 2, out = c.exitBtns.map(b => [b.x + 14, b.y + 14]);
    if (c.waitingUp) {
      if (!m.noUp) out.push([m.arrow[0] + w, m.arrow[1] + w]);
      if (m.mid) out.push([m.arrowMid[0] + w, m.arrowMid[1] + w]);
      out.push(m.arrowDown ? [m.arrowDown[0] + w, m.arrowDown[1] + w] : [m.arrow[0] + w, m.arrow[2] + w]);
    }
    if (c.j2Fork) out.push([m.forkJ2.straight[0] + 13, m.forkJ2.straight[1] + 13], [m.forkJ2.left[0] + 13, m.forkJ2.left[1] + 13]);
    if (c.goShow) out.push([c.goX + 14, c.goY + 14]);
    return out;
  },
  // стоящий автобус, который не даёт этому тронуться с места по единственной дороге (или null)
  standsAhead(g) {
    const from = g.bus.node, r = g.route, to = this.nextNode(from, g.dir, r), cum = this.cum(r);
    if (this.IDX[from] == null || this.IDX[to] == null) return null;
    return this.busBlocker(g, from, r, cum[this.IDX[from]] - this.backAt(from, r), cum[this.IDX[to]] - this.backAt(to, r), this.otherBuses().filter(o => !o.moving));
  },
  // кузов стоящего автобуса на дороге: точки от хвоста до носа (нос на 12 px впереди точки маршрута)
  busBody() {
    const g = this.state.g, atStart = g.bus.node === 'IN' || g.bus.node === 'j1', dir = atStart ? g.dir : (g.route || 'up');
    const d = this.visDist(g), len = parseFloat(this.busBox().busW) || this.busLen(), pts = [];
    for (let x = d + 12 - len; x < d + 12; x += 6) pts.push(this.pointAt(dir, x));
    pts.push(this.pointAt(dir, d + 12));
    return pts;
  },
  // id пассажиров, которых сейчас сажают другие автобусы (чтобы двое не сажали одного)
  othersBoarding() {
    if (this.fleetN() < 2) return [];
    const cur = this.curBus();
    return this.busStates().filter(s => s.id !== cur && s.g.boarding && s.g.boardId != null).map(s => s.g.boardId);
  },
  // где на дороге сейчас автобус и куда доедет на текущем отрезке: точки через 8 px
  busTrack() {
    const g = this.state.g, L = this.leg;
    if (g.moving && L) {
      const d = Math.max(L.d0, Math.min(L.d1, L.d0 + L.v * (this.busNow() - L.t0) / 1000)), pts = [];
      for (let x = d; x < L.d1; x += 8) pts.push(this.pointAt(L.route, x));
      pts.push(this.pointAt(L.route, L.d1));
      return pts;
    }
    const atStart = g.bus.node === 'IN' || g.bus.node === 'j1', dir = atStart ? g.dir : (g.route || 'up');
    return [this.pointAt(dir, this.visDist(g))];
  },
  // занятые места на дороге других автобусов (для advance): [{ id, node, no, pts }]
  otherBuses() {
    const me = this.curBus();
    return this.forBuses(id => {
      if (id === me) return null;
      const g = this.state.g;
      return { id, node: g.bus.node, moving: !!g.moving, no: g.bus.no, blockedBy: this.blockedBy, pts: this.busTrack(), body: g.moving ? null : this.busBody() };
    }).filter(Boolean);
  },
  // можно ли ехать по отрезку [d0, d1] маршрута route: не въедем ли в другой автобус
  // (в стоящий впереди или туда, куда другой сейчас едет). Возвращает id мешающего автобуса или null.
  // Двое могут ждать друг друга там, где дороги сливаются (оба у стоп-линий перед слиянием):
  // тогда первым едет тот, кто раньше выехал из тоннеля.
  busBlocker(g, from, route, d0, d1, others) {
    if (!others || !others.length) return null;
    // из тоннеля автобусы выезжают по очереди
    if (from === 'IN') {
      const before = others.find(o => o.node === 'IN' && !o.moving && o.no < g.bus.no);
      if (before) return before.id;
    }
    const SAFE = this.busLen() + 8, mine = [];
    for (let x = d0 + 12; x < d1 + SAFE / 2; x += 8) mine.push(this.pointAt(route, Math.min(x, d1 + SAFE / 2)));
    // направление, куда автобус трогается: всё, что позади, ему не мешает (это автобус, который едет следом)
    const s0 = this.pointAt(route, d0), s1 = this.pointAt(route, d0 + 6), hx = s1[0] - s0[0], hy = s1[1] - s0[1];
    const ahead = q => (q[0] - s0[0]) * hx + (q[1] - s0[1]) * hy > 0;
    for (const o of others) {
      if (o.node === 'IN' && !o.moving) continue;
      if (!o.pts.some(q => ahead(q) && mine.some(p => Math.hypot(p[0] - q[0], p[1] - q[1]) < SAFE))) continue;
      // стоящий на соседней дороге (например, у стоп-линии перед слиянием), мимо которого есть место, не мешает
      if (o.body && !o.body.some(q => mine.some(p => Math.hypot(p[0] - q[0], p[1] - q[1]) < PASS))) continue;
      if (!o.moving && o.blockedBy === this.curBus() && g.bus.no < o.no) continue;
      return o.id;
    }
    return null;
  },
};
