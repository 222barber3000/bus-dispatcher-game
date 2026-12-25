// Игра: состояние, уровни, игровой цикл (часы, сторож, перезапуск).
// Остальные правила разложены по темам в src/game/parts/ и подключаются к классу
// в конце этого файла. Внутри любого метода this — это игра, поэтому методы
// из разных файлов вызывают друг друга как раньше: this.advance(), this.queue() и т.д.
import Logic from '../engine/Logic.js';
import { LEVELS, MAPS, ALL_NAMES, levelAt } from '../levels/index.js';
import { buildGridMap } from './gridMap.js';
import bus from './parts/bus.js';
import { articulate } from './artic.js';
import { busLife } from './busLife.js';
import { spinBus, turnBus } from './busSprite.js';
import traffic from './parts/traffic.js';
import zebra from './parts/zebra.js';
import passengers from './parts/passengers.js';
import tutorial from './parts/tutorial.js';
import progress from './parts/progress.js';
import menus from './parts/menus.js';
import render from './parts/render.js';
import garage from './parts/garage.js';
import sound from './parts/sound.js';
import bonus from './parts/bonus.js';
import volume from './parts/volume.js';
import world from './parts/world.js';
import fleet from './parts/fleet.js';
import trophies from './parts/trophies.js';
import autopilot from './parts/autopilot.js';
import superMode from './parts/super.js';
import difficulty from './parts/difficulty.js';
import { tuneLevel, tuneMap } from './difficulty.js';
import { DOORS_STEP, MOTOR_BOOST } from './garage.js';

export default class GameLogic extends Logic {
  get MAPS() { return MAPS; }
  map(lv) {
    const n = Math.max(1, lv || 1), m = levelAt(n).map, key = n + ':' + this.curDiff();
    // карта на сложности заезда: торопыги и машины (см. difficulty.js)
    this._maps = this._maps || {};
    if (!this._maps[key]) this._maps[key] = tuneMap(m.grid ? this.gridMap(n, m) : m, this.curDiff());
    return this._maps[key];
  }
  // Карта из сетки строится один раз на уровень (см. gridMap.js)
  gridMap(n, m) {
    this._gridMaps = this._gridMaps || {};
    if (!this._gridMaps[n]) this._gridMaps[n] = buildGridMap(m);
    return this._gridMaps[n];
  }
  get curMap() { return this.map(this.state && this.state.g ? this.state.g.level : 1); }
  get ROUTES() {
    const m = this.curMap, r = { up: m.up, down: m.down, mid: m.mid || m.up, downLeft: m.downLeft || m.down };
    for (const k of (m.extraRoutes || [])) r[k] = m[k];
    if (this.noBay) for (const k of Object.keys(r)) if (m[k + '~']) r[k] = m[k + '~'];
    return r;
  }
  DEFAULT_IDX = { IN: 0, j1: 1, a: 6, b: 6, j2: 11, F: 11, OUT: 12 };
  get IDX() { return this.curMap.idx || this.DEFAULT_IDX; }
  STOPS = { j1: 1, j2: 1, a: 1, b: 1, c: 1, d: 1 };
  get STOP_BACK() { return this.curMap.stopBack; }
  backAt(node, dir) {
    const v = this.STOP_BACK[node];
    if (v == null) return 0;
    return typeof v === 'object' ? (v[dir] || 0) : v;
  }
  // после перезагрузки игра открывается на уровне, где игрок остановился (см. progress.js)
  state = { g: this.newGame(this.savedLevel()) };

  get LEVELS() { return LEVELS; }
  // уровень по номеру: 1–10 нарисованы вручную, дальше — бесконечные (src/levels/generate.js)
  // числа — для сложности diff (по умолчанию — идущего заезда)
  level(lv, diff = this.curDiff()) { return tuneLevel(levelAt(lv || 1), diff); }
  ALL_NAMES = ALL_NAMES;
  OPTIONS = [
    { key: 'stopLines', name: 'Метки стоп-линий', hint: 'подсвечивать разметку на перекрёстках' },
    { key: 'stopNames', name: 'Названия остановок', hint: 'таблички «СЕВЕРНАЯ · N» на карте' },
    { key: 'loadBadge', name: 'Счётчик мест', hint: 'табличка наполняемости у автобуса' },
    { key: 'autopause', name: 'Автопауза', hint: 'пауза, если свернуть вкладку или приложение' },
    { key: 'bigFont', name: 'Крупный интерфейс', hint: 'увеличить панель задачи и время' },
    { key: 'busShadow', name: 'Тень автобуса', hint: 'мягкая тень под кузовом' },
    { key: 'chipMusic', name: 'Музыка 8-бит', hint: 'как на приставках 90-х; выключено — мягкая мелодия' },
    { key: 'chipSfx', name: 'Звуки 8-бит', hint: 'писк и бип, как раньше; выключено — мягкие уютные звуки' },
    { key: 'colorMarks', name: 'Значки цветов', hint: 'фигура на пассажирах и автобусах — для дальтоников' }
  ];
  opts = this.loadOpts();
  STAR_BONUS = 50;
  componentDidUpdate() {
    const g = this.state.g; if (!g) return;
    if (g.status === 'win') this.recordWin(g);
    // Зал славы: итоги уровня (после recordWin — звёзды уже записаны)
    if (g.status === 'win' || g.status === 'lose') this.trophyRunEnd(g);
    this.soundTick(g);
    const lv = g.level || 1, win = g.status === 'win';
    this.saveUnlocked(this.reached(g.unlocked, lv, win));
    this.saveLevel(win ? lv + 1 : lv);
  }
  newGame(lv) {
    this.runDiff = this.difficulty();   // новый заезд — на выбранной сложности
    const level = lv || 1, cfg = this.level(level);
    const crowd = this.props.stopCrowd ?? cfg.crowd;
    const g = { level, unlocked: this.reached(this.unlockedN(), level, false), menuOpen: false, titleOpen: !(this.state && this.state.g), started: !!(this.state && this.state.g), turn: 1, delivered: 0, timeLeft: this.limit(level), dir: 'up', waitA: this.map(level).spawn ? 0 : crowd, waitB: this.map(level).spawn ? 0 : crowd, waitC: (cfg.stops === 3 && !this.map(level).spawn ? crowd : 0),
      qA: [], qB: [], qC: [], pid: 1, boardId: null, coinsRun: 0, coinPop: null, ...this.initColors(level, crowd),
      pendA: crowd, pendB: crowd, pendC: crowd, spawnedA: 0, spawnedB: 0, spawnedC: 0, flyA: 0, flyB: 0, flyC: 0, runId: Math.random(), walkers: [0,1,2,3,4,5,6,7,8,9].map(() => ({ active: false, gen: 0 })), takenA: 0, takenB: 0, takenC: 0, route: 'up',
      bus: { node: 'IN', load: 0, no: 1 }, moving: false, waiting: false, fresh: true, status: 'play', used: 0, risky: 0, bonus: null, bonusShown: 0, bonusGot: 0, bonusFly: null, bonusPuff: null, superCharge: 0, superRun: 0, superUsed: 0 };
    // несколько автобусов на уровне: остальные ждут в тоннеле (см. parts/fleet.js)
    return Object.assign(g, this.fleetInit(level, g));
  }
  // несколько автобусов: продолжение после setState выполняется на том же автобусе
  setState(update, cb) {
    if (cb && this.fleetN() > 1) {
      const id = this.curBus(), runId = this.state.g.runId, f = cb;
      cb = () => { if (this.state.g && this.state.g.runId === runId) this.useBus(id); f(); };
    }
    super.setState(update, cb);
  }
  // colour system: sprite number per passenger colour (pax1..5)
  PAX_SPRITE = { blue: 1, green: 2, yellow: 3, red: 4, purple: 5 };
  // скорость и места зависят от модели автобуса и улучшений из гаража (см. garage.js)
  get speed() {
    const m = this.busModel(), motor = this.garage().motor ? 1 + MOTOR_BOOST : 1;
    return Math.round((this.props.busSpeed ?? 210) * m.speed * motor);
  }
  limit(lv) { return this.props.roundSeconds ?? this.level(lv || (this.state.g ? this.state.g.level : 1)).seconds; }
  // часы уровня: тикают каждые 250 мс и считают только время игры. Пауза не съедает
  // и не дарит секунду: недосчитанные миллисекунды ждут продолжения
  startClock() {
    clearInterval(this.clock);
    this.clock = setInterval(() => this.clockTick(), 250);
  }
  stopClock() { clearInterval(this.clock); this.clock = null; }
  clockTick() {
    const g0 = this.state.g;
    if (!g0 || g0.status !== 'play' || this.paused(g0) || this.lessonHold(g0)) return;
    if (this._clkRun !== g0.runId) { this._clkRun = g0.runId; this._clkMs = 0; }
    this._clkMs += 250;
    if (this._clkMs < 1000) return;
    this._clkMs -= 1000;
    this.setState(s => {
      const g = s.g;
      if (g.status !== 'play' || this.paused(g)) return null;
      const left = g.timeLeft - 1;
      if (left > 0) return { g: Object.assign({}, g, { timeLeft: left }) };
      this.stopT('moveTimer'); this.stopT('boardTimer'); clearTimeout(this.timer);
      return { g: Object.assign({}, g, { timeLeft: 0, status: 'lose', moving: false, boarding: null, boardN: 0 }) };
    });
  }
  get cap() {
    const c = (this.props.busCapacity ?? 8) + this.busModel().seats;
    return Math.max(2, c % 2 ? c - 1 : c);
  }
  get goal() { return this.goalOf(this.state.g ? this.state.g.level : 1); }
  // цель уровня: пассажиры на каждой остановке × число остановок (одна формула для игры и меню)
  goalOf(lv, diff) {
    if (this.props.passengerGoal) return this.props.passengerGoal;
    const cfg = this.level(lv, diff);
    const crowd = this.props.stopCrowd ?? cfg.crowd;
    return crowd * (cfg.stops || 2);
  }
  componentDidMount() {
    // автобус двигается покадрово, без CSS-переходов: никаких пауз на стыках отрезков
    const frame = () => {
      try {
        const els = document.querySelectorAll('[data-bus]');
        if (els.length && this.state.g) {
          // у каждого автобуса своё место на маршруте (data-bus-id)
          const ds = this.forBuses(() => this.visDist().toFixed(1) + 'px');
          for (const el of els) {
            const v = ds[+(el.dataset.busId || 0)] || ds[0]; if (el.style.offsetDistance !== v) el.style.offsetDistance = v;
            // покачивание, стоп-сигналы и поворотники (game/busLife.js), ракурс объёмного автобуса (game/busSprite.js)
            if (el.dataset.life) { busLife(el, el.dataset.busId || '0', el.dataset.life, parseFloat(v)); spinBus(el, el.dataset.life, parseFloat(v)); }
          }
          // гармошка: задняя секция на шарнире и гофра между секциями (game/artic.js)
          for (const el of document.querySelectorAll('[data-bellows]')) {
            const id = el.dataset.busId || '0', d = parseFloat(ds[+id] || ds[0]);
            const a = articulate(el.dataset.path, d, +el.dataset.wv, +el.dataset.h);
            const [walls, poly, ribs] = el.children;
            walls.setAttribute('d', a.walls); poly.setAttribute('points', a.poly); ribs.setAttribute('d', a.ribs);
            const rear = el.parentNode.querySelector('[data-bus-rear][data-bus-id="' + id + '"]');
            if (rear) { rear.style.transform = a.rear; rear.style.visibility = 'visible'; rear.style.zIndex = a.down ? 0 : 2; turnBus(rear, a.ang); }
          }
        }
      } catch (e) {}
      this.raf = requestAnimationFrame(frame);
    };
    this.raf = requestAnimationFrame(frame);
    this.schedule(700);
    this.watchdog = setInterval(() => this.tick(), 600);
    this.startClock();
    this.trophies();   // Зал славы: засчитать уже сделанное (тихо) до первого кадра с кнопкой
    this._onKey = e => { this.volumeKey(e); this.pauseKey(e); };
    if (typeof window !== 'undefined') window.addEventListener('keydown', this._onKey);
    this._onVis = () => this.awayChange(document.hidden);
    if (typeof document !== 'undefined') document.addEventListener('visibilitychange', this._onVis);
  }
  componentWillUnmount() {
    if (typeof window !== 'undefined' && this._onKey) window.removeEventListener('keydown', this._onKey);
    if (typeof document !== 'undefined' && this._onVis) document.removeEventListener('visibilitychange', this._onVis); cancelAnimationFrame(this.raf); clearInterval(this.spawner); this.spawner = null; clearTimeout(this.timer); this.stopT('moveTimer'); this.stopT('boardTimer'); clearTimeout(this.arriveTimer); this.stopT('crashTimer'); clearInterval(this.watchdog); clearInterval(this.clock); clearTimeout(this._toastTimer); }
  // watchdog: never let the level sit with no control and no pending timer
  tick() { this.forBuses(() => this.tickBus()); }
  tickBus() {
    const g = this.state.g;
    if (!g || g.status !== 'play' || this.paused(g)) return;
    if (!this.clock) this.startClock();
    if (g.moving && !this.moveTimer) { this.arrive(); return; }
    if (g.boarding && !this.boardTimer) { this.board(); return; }
    if (!g.moving && !g.waiting && !g.boarding && !this.timer) this.schedule(150);
    // last-resort unstick: if nothing has changed and nothing is pending, resume
    const sig = [g.bus.node, g.bus.load, g.moving, g.waiting, !!g.boarding, g.delivered].join('|');
    const pending = this.timer || this.moveTimer || this.boardTimer;
    const controls = g.waiting && (g.bus.node === 'j1' || !!this.STOPS[g.bus.node] || !!this.exitFork(g.bus.node, g.route));
    if (sig === this._sig && !pending && !controls) {
      this._stuck = (this._stuck || 0) + 1;
      if (this._stuck > 3) { this._stuck = 0; this.setState(s => ({ g: Object.assign({}, s.g, { waiting: false, boarding: null, boardN: 0, moving: false }) }), () => this.schedule(80)); }
    } else { this._stuck = 0; }
    this._sig = sig;
  }
  reset() {
    this.stopT('boardTimer');
    this.boardTimer = null;
    this.stopT('moveTimer');
    this.moveTimer = null;
    clearTimeout(this.arriveTimer); this.stopT('crashTimer');
    clearTimeout(this.timer);
    // win advances to the next level, a loss replays the current one
    const cur = this.state.g;
    const next = cur && cur.status === 'win' ? cur.level + 1 : (cur ? cur.level : 1);
    if (cur && cur.status === 'win') cur.unlocked = this.reached(cur.unlocked, cur.level, true);
    // land at the tunnel mouth with no transition, then start driving
    this.setState({ g: this.newGame(next) });
    this.startClock();
    this.schedule(700);
  }
  TOKEN = 10;
  // шаг посадки одного пассажира; «Быстрые двери» из гаража его сокращают
  get STEP_MS() { return Math.round(230 * (1 - DOORS_STEP * (this.garage().doors || 0)) / (this.busModel().board || 1)); }
  DOOR_MS = 300;
  // shift the driving line onto the right-hand lane (perpendicular offset)
  LANE = 9;
}

// Подключаем методы из тематических файлов к классу игры.
// Если два файла объявят метод с одним именем, сразу будет ошибка.
const PARTS = { bus, traffic, zebra, passengers, tutorial, progress, menus, render, garage, sound, bonus, volume, world, fleet, trophies, autopilot, super: superMode, difficulty };
for (const [part, methods] of Object.entries(PARTS)) {
  for (const [name, desc] of Object.entries(Object.getOwnPropertyDescriptors(methods))) {
    if (Object.prototype.hasOwnProperty.call(GameLogic.prototype, name)) {
      throw new Error(`GameLogic: метод ${name} из parts/${part}.js уже объявлен`);
    }
    Object.defineProperty(GameLogic.prototype, name, { ...desc, enumerable: false });
  }
}
