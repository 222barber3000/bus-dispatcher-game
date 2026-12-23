// Экраны и меню: заставка, выбор уровня, настройки, панель разработчика.
// Методы подключаются к GameLogic (см. GameLogic.js), внутри них this — это игра.
import { PER_WORLD } from '../worlds.js';
import { DIFFICULTIES } from '../difficulty.js';

export default {
  // игра стоит на паузе: открыто меню или экран поверх уровня, либо игрок ушёл с вкладки (см. awayChange)
  paused(g) {
    g = g || this.state.g;
    return !!(g.menuOpen || g.titleOpen || g.settingsOpen || g.adminOpen || g.away || g.pauseOpen || g.crewOpen || g.hallOpen);
  },
  // ---- пауза по кнопке «Пауза», клавишам Пробел / P / Esc и при возвращении на вкладку ----
  // пауза ставится только посреди уровня, когда поверх него ничего не открыто
  canPause(g) {
    g = g || this.state.g;
    return !!g && g.status === 'play' && !g.pauseOpen && !g.menuOpen && !g.titleOpen && !g.settingsOpen && !g.adminOpen
      && !g.garageOpen && !g.worldOpen && !g.driveOpen && !g.crewOpen && !g.hallOpen;
  },
  openPause() {
    if (!this.canPause()) return;
    this.stopClock(); clearTimeout(this.timer); this.timer = null;
    this.setState(s => ({ g: Object.assign({}, s.g, { pauseOpen: true, volOpen: null }) }));
  },
  closePause() {
    const g = this.state.g;
    if (!g || !g.pauseOpen) return;
    this.setState(s => ({ g: Object.assign({}, s.g, { pauseOpen: false }) }), () => { if (!this.paused()) this.resume(); });
  },
  // «Заново» на паузе: тот же уровень с начала
  restartLevel() {
    const g = this.state.g;
    if (!g) return;
    this.startLevel(g.level || 1);
  },
  // что показывает карточка «Пауза» и кнопка паузы на панели
  pauseVals(g) {
    const fmt = t => Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0');
    const cover = g.titleOpen || g.garageOpen || g.worldOpen || g.driveOpen || g.hallOpen;
    return {
      pauseOpen: !!g.pauseOpen && g.status === 'play',
      // на паузе замирают все анимации сцены: шаги людей, машины, монета, жители
      // (под заставкой и гаражом — только если уровень начат и в него ещё вернутся)
      frozen: g.status === 'play' && this.paused(g) && (!cover || this.runOn(g)),
      pauseLine: 'Отвезено ' + g.delivered + ' из ' + this.goal + ' пас. · осталось ' + fmt(g.timeLeft),
      onPause: () => this.openPause(),
      onResume: () => this.closePause(),
      onRestart: () => this.restartLevel(),
    };
  },
  // Esc закрывает то, что открыто поверх остального; true — было что закрыть
  closeTop() {
    const g = this.state.g;
    const close = g.volOpen ? 'closeVolPanel' : g.hallOpen ? 'closeHall' : g.garageOpen ? 'closeGarage' : g.adminOpen ? 'closeAdmin'
      : g.settingsOpen ? 'closeSettings' : g.worldOpen ? 'closeWorld' : g.menuOpen ? 'closeMenu' : null;
    if (close) this[close]();
    return !!close;
  },
  pauseKey(e) {
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
    // на дороге между мирами свои клавиши (ui/screens/DriveMode.jsx)
    if (e.code === 'Escape' && this.state.g && !this.state.g.driveOpen && this.closeTop()) { e.preventDefault(); return; }
    const t = e.target && e.target.tagName;
    if (t === 'INPUT' || t === 'TEXTAREA' || t === 'SELECT') return;
    const k = e.code, g = this.state.g;
    if (!g) return;
    if (g.pauseOpen) {
      if (k === 'Space' || k === 'KeyP' || k === 'Escape' || k === 'Enter') { e.preventDefault(); this.closePause(); }
      return;
    }
    if ((k === 'Space' || k === 'KeyP' || k === 'Escape') && this.canPause(g)) { e.preventDefault(); this.openPause(); }
  },
  // автопауза: свернул вкладку или приложение — время, автобус и машины стоят; вернулся — игра идёт дальше
  awayChange(hidden) {
    const g = this.state.g;
    if (!g) return;
    if (hidden) {
      if (!this.opts.autopause || g.away) return;
      this.stopClock(); clearTimeout(this.timer); this.timer = null;
      // посреди уровня после возвращения ждёт карточка «Пауза»: игра продолжится по нажатию, а не сразу
      const card = this.canPause(g);
      this.setState(s => ({ g: Object.assign({}, s.g, { away: true }, card ? { pauseOpen: true, volOpen: null } : {}) }));
      return;
    }
    if (!g.away) return;
    this.setState(s => ({ g: Object.assign({}, s.g, { away: false }) }), () => { if (!this.paused()) this.resume(); });
  },
  // продолжить уровень после паузы
  resume() {
    const g = this.state.g;
    this.startClock();
    if (!g.moving && !g.waiting && !g.boarding) this.schedule(250);
  },
  // панель разработчика видна только при разработке (npm run dev) или по адресу с ?admin
  devMode() {
    if (this._dev == null) {
      let q = false;
      try { q = typeof location !== 'undefined' && new URLSearchParams(location.search).has('admin'); } catch (e) {}
      this._dev = !!(import.meta.env && import.meta.env.DEV) || q;
    }
    return this._dev;
  },
  openAdmin() {
    if (!this.devMode()) return;
    this.stopClock();
    clearTimeout(this.timer); this.timer = null;
    this.setState(s => ({ g: Object.assign({}, s.g, { adminOpen: true, titleOpen: false, menuOpen: false, settingsOpen: false, fromTitleA: !!s.g.titleOpen }) }));
  },
  closeAdmin() {
    const back = !!this.state.g.fromTitleA;
    this.setState(s => ({ g: Object.assign({}, s.g, { adminOpen: false, titleOpen: back, fromTitleA: false }) }));
    if (back) return;
    this.resume();
  },
  openSettings() {
    this.stopClock(); clearTimeout(this.timer); this.timer = null;
    this.setState(s => ({ g: Object.assign({}, s.g, { settingsOpen: true, fromTitleS: !!s.g.titleOpen, titleOpen: false, menuOpen: false }) }));
  },
  closeSettings() {
    const back = !!this.state.g.fromTitleS;
    this.setState(s => ({ g: Object.assign({}, s.g, { settingsOpen: false, titleOpen: back, fromTitleS: false }) }));
    if (back) return;
    this.resume();
  },
  resetProgress() {
    this.stopClock();
    clearTimeout(this.timer); this.timer = null;
    for (const d of DIFFICULTIES) this.saveBest({}, d.id);
    this.closeWorlds();
    const g = this.newGame(1);
    g.unlocked = 1;
    g.titleOpen = true;
    g.started = false;
    g.settingsOpen = false;
    this.setState({ g });
  },
  openMenu() {
    this.stopClock(); clearTimeout(this.timer); this.timer = null;
    // remember whether we came from the title screen so ✕ returns there
    this.setState(s => ({ g: Object.assign({}, s.g, { menuOpen: true, fromTitle: !!s.g.titleOpen, titleOpen: false, menuPage: this.pageOf(s.g.level) }) }));
  },
  // уровни бесконечные, в меню — по 10 на странице (страница = мир; после последнего мира страницы идут дальше)
  pageOf(lv) { return Math.floor(((lv || 1) - 1) / PER_WORLD); },
  // последняя страница, которую можно открыть: там, где самый дальний открытый уровень
  lastPage() { const g = this.state.g; return this.pageOf(Math.max(g.unlocked || 1, g.level || 1, ...this.roadLevels())); },
  menuPageBy(d) {
    const g = this.state.g, p = Math.max(0, Math.min(this.lastPage(), (g.menuPage ?? this.pageOf(g.level)) + d));
    if (p === g.menuPage) return;
    this.setState(s => ({ g: Object.assign({}, s.g, { menuPage: p }) }));
  },
  closeMenu() {
    const back = !!this.state.g.fromTitle;
    this.setState(s => ({ g: Object.assign({}, s.g, { menuOpen: false, titleOpen: back, fromTitle: false }) }));
    if (back) return;
    this.resume();
  },
  startLevel(n) {
    this.stopT('boardTimer'); this.boardTimer = null;
    this.stopT('moveTimer'); this.moveTimer = null;
    clearTimeout(this.arriveTimer); this.stopT('crashTimer');
    clearTimeout(this.timer);
    const unlocked = Math.max(this.state.g ? (this.state.g.unlocked || 1) : 1, 1);
    const g = this.newGame(n);
    g.unlocked = unlocked;
    g.titleOpen = false;
    g.adminOpen = false;
    g.menuOpen = false;
    this.setState({ g });
    this.startClock();
    this.schedule(700);
  },
  // заезд начат и не закончен: из меню в него можно вернуться
  runOn(g) { return !!g.started && g.status === 'play' && !g.crewOpen; },
  // «ПРОДОЛЖИТЬ» на заставке и нажатие на маршрут «ИДЁТ». Выбрал другую сложность — уровень начнётся заново
  canContinue(g) { return this.runOn(g) && this.difficulty() === this.curDiff(); },
  continueRun() {
    this.setState(s => ({ g: Object.assign({}, s.g, { titleOpen: false, menuOpen: false, fromTitle: false }) }), () => { if (!this.paused()) this.resume(); });
  },
  // «В МЕНЮ»: посреди уровня заезд ждёт на паузе, после победы игра стоит на следующем уровне
  exitToTitle() {
    this.stopClock();
    if (this.runOn(this.state.g)) {
      clearTimeout(this.timer); this.timer = null;
      this.setState(s => ({ g: Object.assign({}, s.g, { titleOpen: true, menuOpen: false, settingsOpen: false, pauseOpen: false, volOpen: null, fromTitle: false, fromTitleS: false }) }));
      return;
    }
    this.stopT('boardTimer'); this.boardTimer = null;
    this.stopT('moveTimer'); this.moveTimer = null;
    clearTimeout(this.arriveTimer); this.stopT('crashTimer');
    clearTimeout(this.timer); this.timer = null;
    const cur = this.state.g;
    const lv = cur.level || 1, win = cur.status === 'win';
    const g = this.newGame(win ? lv + 1 : lv);
    g.unlocked = this.reached(cur.unlocked, lv, win);
    g.titleOpen = true;
    g.started = false;
    g.menuOpen = false;
    this.setState({ g });
  },
  // «ИГРАТЬ»: новичок сразу попадает на первый уровень, остальные — в меню маршрутов
  play() { if (this.isNewcomer()) this.startLevel(1); else this.openMenu(); },
  // ещё не прошёл ни одного уровня и ничего не открыл
  isNewcomer() {
    const g = this.state.g;
    return (g.unlocked || 1) <= 1 && (g.level || 1) === 1 && !this.roadLevels().length && !Object.keys(this.bestAll()).length;
  },
};
