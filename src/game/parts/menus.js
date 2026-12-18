// Экраны и меню: заставка, выбор уровня, настройки, панель разработчика.
// Методы подключаются к GameLogic (см. GameLogic.js), внутри них this — это игра.

export default {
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
    clearInterval(this.clock);
    clearTimeout(this.timer); this.timer = null;
    this.setState(s => ({ g: Object.assign({}, s.g, { adminOpen: true, titleOpen: false, menuOpen: false, settingsOpen: false, fromTitleA: !!s.g.titleOpen }) }));
  },
  closeAdmin() {
    const back = !!this.state.g.fromTitleA;
    this.setState(s => ({ g: Object.assign({}, s.g, { adminOpen: false, titleOpen: back, fromTitleA: false }) }));
    if (back) return;
    this.startClock();
    if (!this.state.g.moving && !this.state.g.waiting && !this.state.g.boarding) this.schedule(250);
  },
  openSettings() {
    if (this.opts.autopause) { clearInterval(this.clock); clearTimeout(this.timer); this.timer = null; }
    this.setState(s => ({ g: Object.assign({}, s.g, { settingsOpen: true, fromTitleS: !!s.g.titleOpen, titleOpen: false, menuOpen: false }) }));
  },
  closeSettings() {
    const back = !!this.state.g.fromTitleS;
    this.setState(s => ({ g: Object.assign({}, s.g, { settingsOpen: false, titleOpen: back, fromTitleS: false }) }));
    if (back) return;
    this.startClock();
    if (!this.state.g.moving && !this.state.g.waiting && !this.state.g.boarding) this.schedule(250);
  },
  resetProgress() {
    clearInterval(this.clock);
    clearTimeout(this.timer); this.timer = null;
    this.saveBest({});
    const g = this.newGame(1);
    g.unlocked = 1;
    g.titleOpen = true;
    g.settingsOpen = false;
    this.setState({ g });
  },
  openMenu() {
    if (this.opts.autopause) { clearInterval(this.clock); clearTimeout(this.timer); this.timer = null; }
    // remember whether we came from the title screen so ✕ returns there
    this.setState(s => ({ g: Object.assign({}, s.g, { menuOpen: true, fromTitle: !!s.g.titleOpen, titleOpen: false }) }));
  },
  closeMenu() {
    const back = !!this.state.g.fromTitle;
    this.setState(s => ({ g: Object.assign({}, s.g, { menuOpen: false, titleOpen: back, fromTitle: false }) }));
    if (back) return;
    this.startClock();
    if (!this.state.g.moving && !this.state.g.waiting && !this.state.g.boarding) this.schedule(250);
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
  exitToTitle() {
    clearInterval(this.clock);
    this.stopT('boardTimer'); this.boardTimer = null;
    this.stopT('moveTimer'); this.moveTimer = null;
    clearTimeout(this.arriveTimer); this.stopT('crashTimer');
    clearTimeout(this.timer); this.timer = null;
    const cur = this.state.g;
    const g = this.newGame(cur.level || 1);
    g.unlocked = Math.max(cur.unlocked || 1, cur.status === 'win' ? Math.min((cur.level || 1) + 1, this.LEVELS.length) : (cur.level || 1));
    g.titleOpen = true;
    g.menuOpen = false;
    this.setState({ g });
  },
  play() { this.openMenu(); },
};
