// Несколько автобусов на карте одновременно (в описании уровня — buses: 2).
// Методы подключаются к GameLogic (см. GameLogic.js), внутри них this — это игра.
//
// Остальные правила написаны для одного автобуса: его поля лежат прямо в g (bus, moving,
// waiting, ...) и в самой игре (таймеры, текущий отрезок пути leg, noBay ...). Чтобы не
// переписывать всё, автобусы «по очереди садятся за руль»: useBus(id) убирает поля текущего
// автобуса в g.fleet[cur] и достаёт поля автобуса id. Таймеры автобуса помнят, чей это таймер,
// и перед срабатыванием пересаживают игру на свой автобус (см. after и schedule в bus.js).
// Пока автобус один, g.fleet из одной записи и ничего не переключается.

import { isColorLevel, busColorsOf } from '../colors.js';

// поля автобуса в g
export const BUS_G = ['bus', 'moving', 'waiting', 'boarding', 'boardN', 'boardDelay', 'boardId', 'dir', 'route',
  'fresh', 'hold', 'moveDur', 'lastStop', 'cargo', 'busCol', 'busCols', 'again', 'arriving'];
// поля автобуса в самой игре: таймеры, отрезок пути, «без заезда в карман», пауза
export const BUS_I = ['timer', 'moveTimer', 'boardTimer', 'crashTimer', 'leg', 'noBay', 'autoGo', 'autoBlocked',
  'pendingCrash', 'pendingHold', 'pendingDur', 'pendingLag', 'busZ', '_due', '_frozen', '_sig', '_stuck', 'busWait', 'blockedBy', 'passThrough'];

export default {
  // сколько автобусов на уровне одновременно
  busCount(lv) {
    if (this.forceBuses) return this.forceBuses;
    const n = this.props.buses ?? this.level(lv).buses;
    return Math.max(1, Math.min(3, n || 1));
  },
  // автобусы нового уровня: первый — прямо в g, остальные ждут в тоннеле по очереди
  fleetInit(level, g) {
    const n = this.busCount(level), fleet = [{ g: {}, inst: {} }];
    let nextCol = g.nextCol;
    const m = this.map(level), cols = isColorLevel(m) ? busColorsOf(m) : null;
    for (let i = 1; i < n; i++) {
      const b = { bus: { node: 'IN', load: 0, no: i + 1 }, moving: false, waiting: false, boarding: null, boardN: 0, boardDelay: 0,
        boardId: null, dir: 'up', route: 'up', fresh: true, hold: null, moveDur: 0, lastStop: null, cargo: {}, busCol: null, busCols: null, again: false, arriving: undefined };
      if (cols) {
        b.busCol = nextCol;
        b.busCols = this.tripCols(nextCol, g.leftCol, cols);
        nextCol = this.pickColor(g.leftCol, cols);
      }
      fleet.push({ g: b, inst: {} });
    }
    return { fleet, cur: 0, lastNo: n, trips: 0, nextCol };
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
  // главный автобус для экрана (панель, подсказки, цвета на табличках): тот, что ждёт игрока дольше всех,
  // иначе — первый из выехавших
  focusBus() {
    const st = this.busStates();
    const wait = st.filter(s => s.g.waiting).sort((a, b) => a.g.bus.no - b.g.bus.no);
    if (wait.length) return wait[0].id;
    const all = st.map(s => s.g);
    const out = st.filter(s => !this.inTunnelQueue(s.g, all)).sort((a, b) => a.g.bus.no - b.g.bus.no);
    return out.length ? out[0].id : 0;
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
      return { id, node: g.bus.node, moving: !!g.moving, no: g.bus.no, blockedBy: this.blockedBy, pts: this.busTrack() };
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
      if (!o.moving && o.blockedBy === this.curBus() && g.bus.no < o.no) continue;
      return o.id;
    }
    return null;
  },
};
