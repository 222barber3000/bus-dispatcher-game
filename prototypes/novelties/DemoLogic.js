// Правила новинок поверх настоящей игры: класс наследует GameLogic и ничего в самой игре не меняет.
import GameLogic from '../../src/game/GameLogic.js';
import { plans } from '../../src/game/parts/autopilot.js';
import { terminalOfRoute, destOf } from '../../src/game/colors.js';
import { DEMOS } from './levels.js';

const WARN = 5;                       // за сколько секунд предупреждаем о событии
const QUIET = 3;                      // сколько людей ждёт на остановке, пока часа пик нет
const FLEET = { rush: ['city', 'city', 'mini'], works: ['city', 'mini'], guests: ['city', 'city'] };

export const demo = { id: 'rush', watch: false };   // какой пробный уровень открыт и кто играет (см. main.jsx)
const cur = () => DEMOS[demo.id];

export default class DemoLogic extends GameLogic {
  // ---- пробный уровень вместо сохранённого; сохранения игрока не трогаем ----
  savedLevel() { return cur().n; }
  level(n, diff) { return !n || n === cur().n ? cur() : super.level(n, diff); }
  map(n) {
    if (n && n !== cur().n) return super.map(n);
    this._demoMaps = this._demoMaps || {};
    return this._demoMaps[demo.id] || (this._demoMaps[demo.id] = this.gridMap(cur().n, cur().map));
  }
  difficulty() { return 'amateur'; }
  crewModels() { return FLEET[demo.id]; }
  needCrewPick() { return false; }
  unlockedN() { return cur().n; }
  coinsTotal() { return (this.state && this.state.g && this.state.g.coinsRun) || 0; }
  addCoins() {}
  canReroute(g) { return demo.id === 'works' ? false : super.canReroute(g); }
  superVals() { return { superShow: false }; }
  superTick() {}
  bonusTick() {}
  tutorial() { return { tutShow: false, tutRing: false, tutText: '', tutStep: '', tutBadge: '#f2c14e' }; }
  componentDidUpdate() {
    const g = this.state.g; if (!g) return;
    this.soundTick(g);
    // показ крутится по кругу
    if (demo.watch && g.status !== 'play' && this._loop !== g.runId) { this._loop = g.runId; setTimeout(() => { if (demo.watch && this.state.g.runId === g.runId) this.startLevel(cur().n); }, 4500); }
  }
  newGame(n) { this._ev = null; this._ap = []; return Object.assign(super.newGame(n), { titleOpen: false, started: true, guests: [], boost: 0 }); }

  // секунды игры с начала уровня: на паузе стоят
  now() {
    const g = this.state.g;
    if (!this._ev || this._ev.run !== g.runId) this._ev = { run: g.runId, t0: this.actNow() };
    return (this.actNow() - this._ev.t0) / 1000;
  }
  event(list) {
    const t = this.now();
    for (const e of list) {
      if (t >= e.at - WARN && t < e.at) return { e, soon: Math.ceil(e.at - t) };
      if (t >= e.at && t < e.at + e.dur) return { e, on: true, left: e.at + e.dur - t };
    }
    return null;
  }

  // ---- час пик ----
  rush() { return this.curMap.rush ? this.event(this.curMap.rush) : null; }
  spawnTick() {
    const g0 = this.state.g, m = this.curMap;
    if (!m.rush || !g0 || g0.status !== 'play' || this.paused(g0)) return super.spawnTick();
    const r = this.rush(), hot = r && r.on ? r.e : null, act = this.actNow();
    this.nextSpawn = this.nextSpawn || {};
    for (const st of ['a', 'b', 'c']) {
      const U = st.toUpperCase(), key = st + g0.runId;
      if (hot && hot.stop === st) this.nextSpawn[key] = Math.min(this.nextSpawn[key] || 0, (this._lastRush || 0) + 190);
      else if (g0['wait' + U] + g0['fly' + U] >= QUIET) this.nextSpawn[key] = act + 400;
    }
    // толпа выходит первой: остальные дома ждут своей очереди
    super.spawnTick();
    if (!hot) return;
    const g = this.state.g, U = hot.stop.toUpperCase();
    if (g['spawned' + U] === g0['spawned' + U]) return;
    this._lastRush = act;
    // все, кто вышел в час пик, одного цвета: у завода кончилась смена
    const i = g.walkers.findIndex((w, k) => w !== g0.walkers[k] && w.active && w.stop === hot.stop);
    if (i < 0 || g.walkers[i].c === hot.color) return;
    const walkers = g.walkers.slice(), left = { ...g.leftCol }, was = walkers[i].c;
    left[was] = Math.max(0, (left[was] || 0) - 1); left[hot.color] = (left[hot.color] || 0) + 1;
    walkers[i] = { ...walkers[i], c: hot.color };
    this.setState({ g: { ...g, walkers, leftCol: left } });
  }
  // следующий автобус в час пик приходит того цвета, который ждёт толпа
  pickColor(left, cols) {
    const r = this.state && this.state.g && this.curMap.rush ? this.rush() : null;
    if (r && cols.includes(r.e.color) && (left[r.e.color] || 0) > 0) return r.e.color;
    return super.pickColor(left, cols);
  }

  // ---- ремонт дороги ----
  // участок закрывается по плану, но не раньше, чем с него уедет автобус
  worksTick() {
    const W = this.curMap.works, g = this.state.g;
    if (!W || g.status !== 'play' || this.paused(g)) return;
    const r = this.event(W.plan), want = r && r.on ? r.e.site : null;
    if (want === (g.closed || null)) return;
    if (want && this.busStates().some(b => this.onSite(b.g, W.sites[want]))) return;
    this.setState(s => ({ g: { ...s.g, closed: want, opened: want ? null : s.g.closed, openedAt: this.now() } }));
  }
  onSite(b, site) {
    if (!site.routes.includes(b.route)) return false;
    return (b.bus.node === 'j2' && !b.moving && !b.waiting) || (b.moving && ['j2', 'd', 'F'].includes(b.bus.node) && !(b.bus.node === 'F' && b.route !== 'down' && b.route !== 'downD' && b.route !== 'downU'));
  }
  closedPick() { const c = this.state.g && this.state.g.closed; return c ? this.curMap.works.sites[c].pick : null; }
  go(dir) { if (dir && this.curMap.works && dir === this.closedPick() && this.state.g.bus.node === 'j2') return undefined; return super.go(dir); }
  // выезды-объезды появляются только во время своего ремонта
  exitFork(node, route) {
    const xf = super.exitFork(node, route), W = this.curMap.works;
    if (!xf || !W || !this.state) return xf;
    const c = this.state.g && this.state.g.closed, opts = { ...xf.opts };
    if (route === 'downLeft' && c !== 'top') delete opts.E;
    if (route === 'down' && c !== 'low') delete opts.U;
    return { opts, btn: xf.btn };
  }

  // ---- своя остановка ----
  get G() { return this.curMap.guests || null; }
  canTake(c) { return (!!this.G && c === this.G.color) || super.canTake(c); }
  aboard(g) { return this.G ? ((g || this.state.g).cargo || {})[this.G.color] || 0 : 0; }
  stopChips(g, stop) { return super.stopChips(g, stop).filter((c, i, all) => all.findIndex(x => x.hex === c.hex) === i); }
  // автобус с такими пассажирами заезжает на их остановку, даже если он полный или там никто не ждёт
  set noBay(v) { this._noBay = v && !(this._adv && this.aboard() && this.nextNode(this.state.g.bus.node, this.state.g.dir, this.state.g.route) === this.G.node); }
  get noBay() { return this._noBay; }
  advance() { this._adv = true; try { super.advance(); } finally { this._adv = false; } }
  arrive() {
    const g = this.state.g, n = this.aboard(g);
    if (n && g.moving && g.bus.node === this.G.node) {
      const G = this.G, d = this.doorPt(g), t0 = this.now(), coins = n * G.tip;
      const out = Array.from({ length: n }, (_, i) => ({ id: g.runId + ':' + t0 + ':' + i, delay: i * 0.22, x: G.goal[0] - 26 + ((i * 17) % 53), door: d, t0 }));
      this.setState(s => {
        const delivered = s.g.delivered + n;
        return { g: { ...s.g, bus: { ...s.g.bus, load: s.g.bus.load - n }, cargo: { ...s.g.cargo, [G.color]: 0 }, delivered, status: delivered >= this.goal ? 'win' : s.g.status,
          coinsRun: (s.g.coinsRun || 0) + coins, coinPop: { n: coins, k: ((s.g.coinPop && s.g.coinPop.k) || 0) + 1, bus: this.curBus() }, guests: s.g.guests.filter(x => t0 - x.t0 < 6).concat(out) } };
      });
      if (this.state.g.status === 'play') this.moveTimer = this.after('moveTimer', () => { this.moveTimer = null; this.arrive(); }, 700 + n * 160);
      return;
    }
    const k = g.coinPop ? g.coinPop.k : 0;
    super.arrive();
    // монеты ×2, пока идёт час пик
    const h = this.state.g, r = this.rush();
    if (r && r.on && h.coinPop && h.coinPop.k !== k) this.setState(s => ({ g: { ...s.g, coinsRun: s.g.coinsRun + h.coinPop.n, boost: (s.g.boost || 0) + h.coinPop.n, coinPop: { ...h.coinPop, n: h.coinPop.n * 2 } } }));
  }

  // ---- показ: автобусы ведёт компьютер, но кнопки видны и нажимаются с паузой, как у человека ----
  trafficTick() { super.trafficTick(); this.worksTick(); if (demo.watch) this.forBuses(id => this.demoStep(id)); }
  demoStep(id) {
    const g = this.state.g;
    if (g.status !== 'play' || this.paused(g) || !g.waiting || g.moving || g.boarding) { this._ap[id] = 0; return; }
    this._ap[id] = (this._ap[id] || 0) + 1;
    const node = g.bus.node, pick = this.demoPick(g, node);
    if (!pick || this._ap[id] < (pick === 'go' ? 4 : 9)) return;
    const danger = pick === 'go' ? this.riskyMove(g) || this.legDanger(g.route, node) : pick[0] === 'x' ? !!this.exitDangers(g)[pick.slice(1)]
      : this.riskyMove(g, pick) || this.legDanger(pick === 'straight' ? 'down' : pick === 'left' ? 'downLeft' : pick, node);
    if (danger) return;
    this._ap[id] = 0;
    this.go(pick === 'go' ? undefined : pick);
  }
  demoPick(g, node) {
    if (['a', 'b', 'c', 'd'].includes(node) && !this.exitFork(node, g.route)) {
      const st = this.stopOf(node), mine = (g['q' + st.toUpperCase()] || []).some(p => this.canTake(p.c));
      const coming = g.walkers.some(w => w.active && w.stop === st && this.canTake(w.c));
      return g.bus.load < this.cap && (mine || (coming && this._ap[g.cur || 0] < 25)) ? null : 'go';
    }
    const shut = this.closedPick(), all = plans(this, g).filter(p => !shut || !p.picks.includes(shut));
    if (!all.length) return 'go';
    const others = this.busStates().filter(b => b.id !== this.curBus() && b.g.moving);
    let best = null, top = -1;
    for (const p of all) {
      const s = this.demoScore(g, p, others);
      if (s > top) { top = s; best = p; }
    }
    // везти пока некого: ждём у въезда, пока кто-нибудь выйдет
    if (top <= 0 && node === 'j1' && !g.bus.load && this._ap[this.curBus()] < 40) return null;
    return best.picks[0] || 'go';
  }
  demoScore(g, plan, others) {
    const m = this.curMap, cargo = { ...g.cargo };
    let free = this.cap - g.bus.load, out = 0;
    for (const st of plan.stops) {
      if (this.G && st === this.G.to && cargo[this.G.color]) { const n = cargo[this.G.color]; out += n * 1.1; free += n; cargo[this.G.color] = 0; }
      const rival = others.some(b => this.stopOf(b.g.bus.node) === st && b.g.busCols && b.g.busCols[0] === this.busCols[0]);
      if (rival) continue;
      for (const p of (g['q' + st.toUpperCase()] || []).concat(g.walkers.filter(w => w.active && w.stop === st))) if (free > 0 && this.canTake(p.c)) { free--; cargo[p.c] = (cargo[p.c] || 0) + 1; }
    }
    const term = terminalOfRoute(m, plan.route);
    for (const [c, k] of Object.entries(cargo)) if (k && destOf(m, c) === term) out += k;
    return out - plan.route.length / 1000;
  }

  // ---- всё новое для экрана (Extras.jsx) ----
  renderVals() {
    const vals = super.renderVals(), v = vals.g, g = this.state.g, m = this.curMap;
    v.demo = demo.id; v.playing = g.status === 'play' && !this.paused(g);
    const names = { a: v.nameALabel, b: v.nameBLabel, c: v.nameCLabel };
    if (m.rush) {
      const r = g.status === 'play' ? this.rush() : null;
      v.rush = r && { stop: r.e.stop, name: names[r.e.stop], color: r.e.color, soon: r.soon || 0, on: !!r.on, left: r.on ? Math.ceil(r.left) : 0, frac: r.on ? r.left / r.e.dur : 1 };
      v.nightOn = false;
    }
    if (m.works) {
      const r = g.status === 'play' ? this.event(m.works.plan) : null, S = m.works.sites, id = g.closed;
      v.works = { closed: id ? { id, ...S[id] } : null, soon: r && r.soon ? { n: r.soon, ...S[r.e.site] } : null, left: id && r && r.on ? Math.ceil(r.left) : 0, frac: id && r && r.on ? r.left / r.e.dur : 0, opened: !id && g.opened && this.now() - g.openedAt < 4 ? S[g.opened] : null };
      // закрытый поворот: вместо стрелки — знак
      const shut = this.closedPick();
      if (shut) for (const c of [v, ...(v.ctls || [])]) { if (shut === 'straight') { c.forkSX = -200; c.forkSY = -200; } else { c.forkLX = -200; c.forkLY = -200; } }
      v.works.sign = shut && (v.ctls || []).some(c => c.j2Fork);
      const S2 = id && S[id]; v.works.useDetour = !!S2;
    }
    if (m.guests) v.guestUI = { goal: m.guests.goal, walk: g.guests, buses: this.forBuses(i => ({ id: i, n: this.aboard(), hidden: this.busHidden() })), name: names[m.guests.to] };
    v.endWin = g.status === 'win'; v.endShow = v.over; v.coinsRun = g.coinsRun || 0; v.boost = g.boost || 0;
    v.endTitle = v.overTitle; v.endText = g.status === 'win' ? 'Отвезено ' + g.delivered + ' за ' + (cur().seconds - g.timeLeft) + ' с' : v.crashShow ? 'Автобус и машина столкнулись' : 'Отвезено ' + g.delivered + ' из ' + this.goal;
    v.onAgain = () => this.startLevel(cur().n);
    return vals;
  }
  // «Меню» и «Уровни» в пробном уровне не нужны
  openMenu() { this.openPause(); }
  exitToTitle() { this.openPause(); }
}
