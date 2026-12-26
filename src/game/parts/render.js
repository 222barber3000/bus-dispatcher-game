// Подготовка значений для экрана (GameView): всё, что нужно нарисовать в текущий момент.
// Методы подключаются к GameLogic (см. GameLogic.js), внутри них this — это игра.
import { SCENES } from '../scenes.js';
import { STAMPS, autoLamps } from '../gridMap.js';
import { CAR_ART } from '../carArt.js';
import { PER_WORLD, WORLDS } from '../worlds.js';
import { stopPlan, hexOf, terminalsOf, terminalOfRoute, busColorsOf } from '../colors.js';
import { modelOf } from '../garage.js';

// опасный поворот: круг кнопки красный (ui/scene/MapButton.jsx), стрелка на нём белая
const HOT_ICON = 'brightness(0) invert(1)';

export default {
  // цветная точка на кнопке выезда: на какую конечную он ведёт (только на картах с цветными конечными)
  exitDot(route) {
    if (!terminalsOf(this.curMap).length) return { dot: null };
    const t = terminalsOf(this.curMap).find(x => x.id === terminalOfRoute(this.curMap, route));
    if (!t) return { dot: null };
    return { dot: hexOf(t.colors[0]), dotOn: t.colors.some(c => this.busCols.includes(c)) };
  },
  // таблички цветных конечных
  terminalVals(g) {
    return terminalsOf(this.curMap).map(t => {
      return { id: t.id, x: t.sign[0], y: t.sign[1], arrow: t.arrow, hex: hexOf(t.colors[0]), hexes: t.colors.map(hexOf),
        on: g.status === 'play' && t.colors.some(x => this.busCols.includes(x)) };
    });
  },
  // счётчики цветов на табличке остановки: [{ img, hex, n, on }], пусто на одноцветных уровнях
  stopChips(g, stop) {
    if (!this.colorful || !this.curMap.spawn || !this.curMap.spawn[stop]) return [];
    const q = g['q' + stop.toUpperCase()] || [];
    return stopPlan(this.curMap, stop).map(c => {
      const n = q.filter(p => p.c === c).length, on = this.canTake(c);
      return { img: this.paxImg(c), hex: hexOf(c), n, on, dim: on ? 1 : 0.5 };
    });
  },
  // кнопки одного автобуса: стрелки у въезда, «ВПЕРЁД», развилка, выезды; нажатие — именно этому автобусу
  busCtl(g, playing) {
    const id = this.curBus(), act = f => () => { this.useBus(id); f(); }, again = this.canReroute(g);
    const turn = dir => act(() => (this.canReroute(this.state.g) ? this.reroute(dir) : this.go(dir)));
    const xf = g.waiting && g.status === 'play' ? this.exitFork(g.bus.node, g.route) : null, xd = xf && playing ? this.exitDangers(g) : {};
    const XIMG = { S: ['art/btn-down.png', '90deg'], E: ['art/btn-down.png', '90deg'], U: ['art/btn-down.png', '0deg'], D: ['art/btn-up.png', '0deg'] };
    const exitBtns = xf ? Object.keys(xf.opts).map(k => ({ x: xf.btn[k][0], y: xf.btn[k][1], img: XIMG[k][0], rot: XIMG[k][1],
      dangerOp: xd[k] ? 1 : 0, tint: xd[k] ? HOT_ICON : '', pick: act(() => this.go('x' + k)),
      ...this.exitDot(xf.opts[k]) })) : [];
    // стрелка «вверх» и «ВПЕРЁД» на выезде сверху краснеют, пока поворот грозит аварией
    const dz = playing ? this.dangers(g) : {}, up = !!dz.up, go = !!(dz.merge || dz.go), fk = !!dz.fork, md = !!dz.mid, dn = !!dz.down;
    const tint = HOT_ICON;
    const spot = this.goSpot(g);
    return {
      busId: id,
      exitBtns,
      goRot: (this.curMap.goRotBy && this.curMap.goRotBy[g.bus.node === 'j2' ? 'j2_' + g.route : g.bus.node]) || this.curMap.goRot || '0deg',
      slA: g.waiting && g.bus.node === 'j1' ? 1 : 0,
      slB: g.waiting && g.bus.node === 'j2' ? 1 : 0,
      waitingUp: (g.waiting || again) && g.bus.node === 'j1',
      upDangerOp: up ? 1 : 0, upTint: up ? tint : '', goDangerOp: go ? 1 : 0, goTint: go ? tint : '',
      forkDangerOp: fk ? 1 : 0, forkTint: fk ? tint : '',
      forkSDangerOp: fk || dz.forkS ? 1 : 0, forkSTint: fk || dz.forkS ? tint : '',
      forkLDangerOp: fk || dz.forkL ? 1 : 0, forkLTint: fk || dz.forkL ? tint : '',
      midDangerOp: md ? 1 : 0, midTint: md ? tint : '', downDangerOp: dn ? 1 : 0, downTint: dn ? tint : '',
      j2Fork: !!(g.waiting && g.bus.node === 'j2' && this.curMap.forkJ2 && g.route === this.curMap.forkJ2.route),
      goShow: g.waiting && g.bus.node !== 'j1' && !(g.bus.node === 'j2' && this.curMap.forkJ2 && g.route === this.curMap.forkJ2.route) && !this.exitFork(g.bus.node, g.route),
      goX: spot[0] - 14, goY: spot[1] - 14, goAlt: this.goSpots(g, spot),
      onForkStraight: act(() => this.go('straight')), onForkLeft: act(() => this.go('left')),
      onUp: turn('up'), onDown: turn('down'), onMid: turn('mid'),
      onStep: act(() => this.go(null)),
    };
  },
  // ночные огни (map.night): горящие окна домов из декора и фонари из map.grid.lamps, см. ui/scene/NightLights.jsx
  nightVals() {
    const G = this.curMap.grid;
    if (!this.curMap.night || !G) return { litWindows: [], lamps: [], neon: [] };
    const sc = this.curMap.scene;
    const litWindows = sc ? [{ img: `art/maps/lit-${sc}.webp`, x: 0, y: 0, w: 844, h: 390, op: 1, flat: true }] : (G.decor || []).filter(d => d[0].startsWith('house_') && STAMPS[d[0]]).map(d => {
      const sz = STAMPS[d[0]];
      return { img: 'art/kit/lit/' + d[0] + '.png', x: Math.round(d[1] - sz[0] / 2), y: Math.round(d[2] - sz[1] / 2), w: sz[0], h: sz[1], op: 1 };
    });
    // свои фонари уровня, а если их нет — расставленные по тротуарам (gridMap.autoLamps)
    const lamps = (G.lamps || (G.rows ? autoLamps(G) : [])).map(l => ({ x: l[0], y: l[1], road: l[2] || 's' }));
    // неон: светящаяся трубка по переднему краю крыши у магазина и кафе и цветное пятно на тротуаре перед ними.
    // Доли — где на картинке (art/kit/house_*.webp) передний край крыши
    const NEON = { house_shop: { color: '#ff5fb0', x0: 0.07, x1: 0.94, y: 0.43 }, house_cafe: { color: '#4fe3ff', x0: 0.16, x1: 0.92, y: 0.42 } };
    // на объёмных картах магазины перечислены в game/scenes.js, трубка — над маркизой
    const NEON_COLORS = ['#ff5fb0', '#4fe3ff', '#ffb347', '#8dff9a'];
    const neon = sc ? SCENES[sc].shops.map(([x, y, w, c], i) => ({ x: x - w / 2 + 2, y: y - 7, w: w - 4, color: NEON_COLORS[c], cx: x, cy: y + 4, flicker: i % 3 === 1 })) : (G.decor || []).filter(d => NEON[d[0]] && STAMPS[d[0]]).map((d, i) => {
      const sz = STAMPS[d[0]], n = NEON[d[0]], left = d[1] - sz[0] / 2, top = d[2] - sz[1] / 2;
      return { x: Math.round(left + n.x0 * sz[0]), y: Math.round(top + n.y * sz[1]), w: Math.round((n.x1 - n.x0) * sz[0]), color: n.color,
        cx: d[1], cy: Math.round(top + sz[1]), flicker: i % 3 === 1 };
    });
    return { litWindows, lamps, neon };
  },
  renderVals() {
    if (!this.spawner) this.spawner = setInterval(() => { this.spawnTick(); this.patienceTick(); this.trafficTick(); this.bonusTick(); this.superTick(); }, 100);
    const g0 = this.state.g, playing = g0.status === 'play' && !this.paused(g0);
    this.trackPlay(playing);
    if (playing) this.thawBus(); else if (g0.status === 'play') this.freezeBus();
    // несколько автобусов: панель и подсказки — про главный автобус, а сами автобусы и их кнопки — все
    const multi = this.fleetN() > 1;
    if (multi) { this.noteWaits(); this.useBus(this.focusBus()); }
    const g = this.state.g, goal = this.goal;
    const perBus = this.forBuses(id => {
      const b = this.state.g;
      return { hidden: this.busHidden(), view: Object.assign(this.busView(b), { id }), ctl: this.busCtl(b, playing),
        board: b.boarding && b.boardId != null ? { stop: b.boarding, id: b.boardId, door: this.doorPt(b), bd: b.boardDelay || 0 } : null };
    });
    this._boardNow = multi ? perBus.map(p => p.board).filter(Boolean) : null;
    const mainCtl = perBus[this.curBus()].ctl;
    // кнопки сразу у всех ждущих автобусов; значок «…» — у того, кого держит другой автобус (fleet.js, layoutCtls).
    // Нажатие на любой ждущий автобус делает его главным: табличка и подсказки — про него
    const lay = multi && !this.superOn(g) ? this.layoutCtls(perBus.map(p => p.ctl), perBus.map(p => p.hidden)) : null;
    if (lay) this.busStates().forEach(({ id, g: b }) => {
      if (perBus[id].hidden) return;
      if (lay.mark[id]) perBus[id].view.waitMark = 1;
      if (b.waiting) perBus[id].view.onPick = () => this.pickBus(b.bus.no);
    });
    const carList = this.curMap.cars && this.cars && this._carRun === g.runId ? this.cars.map(c => {
      const v = c.axis === 'v', back = (c.x1 || 0) < (c.x0 || 0);
      return { left: v ? c.lane : 0, top: v ? 0 : (c.lane || 0), x0: c.x0 || 0, x1: c.x1 || 0,
        rest: (v ? 'translateY' : 'translateX') + '(-200px)', op: c.active ? 1 : 0,
        anim: c.active ? (v ? 'carrunY' : 'carrun') + (c.gen % 2) : 'none', dur: ((c.ms || 1000) / 1000).toFixed(2) + 's',
        rot: v ? (back ? '-90deg' : '90deg') : (back ? '180deg' : '0deg'), v,
        // кадр машины: вправо, вниз, влево, вверх
        face: v ? (back ? 3 : 1) : (back ? 2 : 0),
        // картинка своей модели и цвета (tools/render-city), размер модели из CAR_ART
        img: 'art/car/' + (CAR_ART[c.model] ? c.model : 'sedan') + '-' + (c.color || 'red') + '.webp', ...(CAR_ART[c.model] || CAR_ART.sedan) };
    }) : [];
    const sr = this.starsOf(g), minTrips = sr.minTrips, trips = sr.trips;
    const fmtTime = t => Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0');
    const bestNow = this.best(g.level || 1);
    const plural = (n, a, b, c) => { const m10 = n % 10, m100 = n % 100; return m10 === 1 && m100 !== 11 ? a : m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14) ? b : c; };
    const tripsTxtOf = n => n + ' ' + plural(n, 'рейс', 'рейса', 'рейсов');
    const tripsTxt = tripsTxtOf(trips);
    // меню и следующий уровень — на выбранной сложности, она могла поменяться посреди заезда
    const sel = this.difficulty(), nextCfg = this.level(g.level + 1, sel);
    const nextTxt = nextCfg ? this.goalOf(g.level + 1, sel) + ' пас. за ' + fmtTime(nextCfg.seconds) : '';
    const diffVals = this.difficultyVals(g);
    const tut = this.tutorial(g), tutTop = !!tut.tutShow && !tut.tutAt && (this.curMap.tutPos || [422, 58])[1] < 50;
    const vals = { g: {
      ...diffVals,
      ...mainCtl,
      slA: perBus.some(p => p.ctl.slA) ? 1 : 0, slB: perBus.some(p => p.ctl.slB) ? 1 : 0,
      // у каждого ждущего автобуса свои кнопки: любым можно управлять, не дожидаясь другого
      // В супер-режиме автобусы едут сами: кнопок маршрутов нет
      ctls: this.superOn(g) ? [] : lay ? lay.show.map(id => perBus[id].ctl) : perBus.filter(p => !p.hidden).map(p => p.ctl),
      buses: perBus.filter(p => !p.hidden).map(p => p.view),
      busCount: perBus.length,
      delivered: g.delivered, goal, waitA: g.waitA, waitB: g.waitB,
      pct: Math.min(100, Math.round(g.delivered / goal * 100)) + '%',
      queueA: this.queue('a', g.waitA, g.boarding === 'a' ? g.boardN : 0, g.arriving && g.arriving.stop === 'a' ? g.arriving : null, g.takenA),
      queueB: this.queue('b', g.waitB, g.boarding === 'b' ? g.boardN : 0, g.arriving && g.arriving.stop === 'b' ? g.arriving : null, g.takenB),
      queueC: this.curMap.qc ? this.queue('c', g.waitC || 0, g.boarding === 'c' ? g.boardN : 0, null, g.takenC || 0) : { list: [], extra: '' },
      waitC: g.waitC || 0,
      // табличка остановки на цветных уровнях: сколько ждёт каждого цвета; цвет текущего автобуса выделен
      chipsA: this.stopChips(g, 'a'), chipsB: this.stopChips(g, 'b'), chipsC: this.stopChips(g, 'c'),
      hasMid: !!this.curMap.mid,
      hasUp: !this.curMap.noUp,
      trafficOn: !!this.curMap.traffic,
      carY: this.curMap.traffic ? this.curMap.traffic.y : 0,
      carPlay: (g.status !== 'play' || this.paused(g)) ? 'paused' : 'running',
      spawnOn: !!this.curMap.spawn,
      // значки над домами убраны
      houseBadges: false ? ['a', 'b', 'c'].filter(k => this.curMap.spawn[k]).flatMap(k => (this.curMap.spawn[k].houses || [this.curMap.spawn[k]]).filter(h => h.badge).map(h => [k, h])).map(([k, h]) => ({
        x: h.badge[0], y: h.badge[1],
        color: ({ yellow: '#f2c14e', red: '#e8524a', blue: '#3d8fe0', green: '#45b864', purple: '#9b5de5' })[this.paxColor(k)] || '#f2c14e',
        sprite: this.paxSprite(k) })) : [],
      footA: this.footPath('a'), footB: this.footPath('b'),
      walkers: (this.curMap.spawn && g.walkers ? g.walkers : []).map(w => ({
        path: w.path || 'M0 0', op: w.active ? 1 : 0,
        anim: w.active ? 'paxwalk' + (w.gen % 2) : 'none',
        step: w.active ? 'paxstep' : 'none',
        dur: ((w.dur || (this.curMap.spawn && this.curMap.spawn.walk) || 2600) / 1000) + 's',
        sprite: w.c ? this.paxImg(w.c, w.trait === 'old') : this.paxSprite(w.stop || 'a'), angry: !!(w.active && w.home) })),
      arrowMidX: (this.curMap.arrowMid || [-99, -99])[0], arrowMidY: (this.curMap.arrowMid || [-99, -99])[1],
      midRot: this.curMap.midRot || '-90deg',
      nameCX: (this.curMap.nameC || [-200, -200])[0], nameCY: (this.curMap.nameC || [-200, -200])[1],
      nameCShow: this.curMap.nameC && this.opts.stopNames ? 1 : 0,
      arrowW: this.curMap.arrowW || 26,
      arrowX: this.curMap.arrow[0],
      arrowUpY: this.curMap.arrow[1],
      arrowDownY: this.curMap.arrowDown ? this.curMap.arrowDown[1] : (this.curMap.arrow[2]),
      bgUrl: this.curMap.bg ? 'url(' + this.curMap.bg + ')' : 'none',
      grassUrl: this.curMap.grid && !this.curMap.scene ? 'url(art/kit/grass.webp)' : 'none',
      nightOn: !!this.curMap.night,
      ...this.nightVals(),
      // погода (map.weather: 'rain' или 'snow'): слой капель или снежинок над картой, см. ui/scene/Weather.jsx;
      // на паузе и после конца уровня капли замирают
      weather: this.curMap.weather || null, weatherRun: playing, weatherKey: g.runId,
      mapTiles: this.curMap.tiles || [],
      cars: carList,
      coins: this.coinsTotal(), coinPopN: g.coinPop ? g.coinPop.n : 0, coinAnim: g.coinPop ? 'coinpop' + (g.coinPop.k % 2) : 'none',
      // монеты летят от автобуса в счётчик (ui/scene/CoinFlight.jsx): номер выплаты, автобус, сколько монет
      coinFly: g.coinPop ? { k: g.runId + ':' + g.coinPop.k, bus: g.coinPop.bus ?? 0, n: g.coinPop.n } : null,
      won: g.status === 'win',
      nextShow: this.colorful, nextImg: this.busImg(g.nextCol),
      nextBands: this.colorful && this.multiN() > 1 ? this.busBands(this.tripCols(g.nextCol, g.leftCol, busColorsOf(this.curMap))) : [],
      coinsLine: g.coinsRun ? '+' + g.coinsRun + ' монет за уровень' + (g.starBonus ? ' (из них ' + g.starBonus + ' за новые звёзды)' : '') : '',
      // экран победы: автобус, который открылся за этот уровень
      newBus: g.status === 'win' && g.newBuses && g.newBuses.length ? (() => {
        const m = modelOf(g.newBuses[0]);
        return { img: m.side, w: Math.round(76 * m.sideW) + 'px', title: 'Открыт новый автобус!',
          text: '«' + m.name + '» теперь можно купить в гараже' };
      })() : null,
      // цели звёзд на экране победы
      starGoals: g.status === 'win' ? [
        'Все пассажиры отвезены',
        'Рейсов не больше ' + (minTrips + 1) + ' (у тебя ' + trips + ')',
        g.risky > 0 ? 'Без красных стрелок (проездов на красную: ' + g.risky + ')' : 'Без красных стрелок и с запасом 20% времени'
      ].map((text, i) => ({ text, on: !!sr.list[i], color: sr.list[i] ? '#1b241d' : '#a8a294' })) : [],
      bestLine: g.status === 'win' && bestNow
        ? (g.newRecord ? 'Новый рекорд! ' : '') + 'Лучший результат: ' + tripsTxtOf(bestNow.trips) + ', осталось ' + fmtTime(bestNow.timeLeft)
        : '',
      terminals: this.terminalVals(g),
      // торопыги, которые не дождались автобуса (на экране итогов)
      goneLine: g.status !== 'play' && g.gone ? 'Не дождались и ушли домой: ' + g.gone + ' пас.' : '',
      riskPop: g.riskPop && g.status === 'play' ? { ...g.riskPop, key: g.runId + ':' + g.riskPop.k } : null,
      ...this.bonusVals(g, playing),
      ...this.superVals(g, playing),
      ...this.volumeVals(g),
      ...this.pauseVals(g),
      ...(() => { const j = g.status === 'play' ? this.jamWarn() : null; return { jamShow: !!j, jamX: j ? Math.round(j[0]) : -99, jamY: j ? Math.round(j[1]) : -99 }; })(),
      crashShow: !!g.crash, crashX: g.crashAt ? g.crashAt[0] : -99, crashY: g.crashAt ? g.crashAt[1] : -99,
      strollers: ((this.curMap.grid && this.curMap.grid.strollers) || []).map(st => {
        // туда и обратно по той же тропинке, ~35 px/с как на первом уровне
        const pts = st.path.concat(st.path.slice(0, -1).reverse());
        let len = 0; for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
        return { path: pts.map((q, i) => (i ? 'L' : 'M') + q[0] + ' ' + q[1]).join(' '), dur: (len / 35).toFixed(1) + 's',
          delay: '-' + (st.delay || 0) + 's', sprite: 'url(art/pax/walk-' + st.color + '.webp)' };
      }),
      slLen: this.curMap.slLen || 48,
      sl1X: this.curMap.sl1[0], sl1Y: this.curMap.sl1[1],
      sl2X: this.curMap.sl2[0], sl2Y: this.curMap.sl2[1],
      nameAX: this.curMap.nameA[0], nameAY: this.curMap.nameA[1],
      nameBX: this.curMap.nameB[0], nameBY: this.curMap.nameB[1],
      forkSRot: (this.curMap.forkJ2 && this.curMap.forkJ2.sRot) || '0deg', forkLRot: (this.curMap.forkJ2 && this.curMap.forkJ2.lRot) || '90deg',
      arrowDX: this.curMap.arrowDown ? this.curMap.arrowDown[0] : (this.curMap.arrow || [0])[0], downRot: this.curMap.downRot || '0deg',
      forkSX: this.curMap.forkJ2 ? this.curMap.forkJ2.straight[0] : -99, forkSY: this.curMap.forkJ2 ? this.curMap.forkJ2.straight[1] : -99,
      forkLX: this.curMap.forkJ2 ? this.curMap.forkJ2.left[0] : -99, forkLY: this.curMap.forkJ2 ? this.curMap.forkJ2.left[1] : -99,
      nameALabel: this.curMap.nameALabel || 'СЕВЕРНАЯ', nameBLabel: this.curMap.nameBLabel || 'ЮЖНАЯ', nameCLabel: this.curMap.nameCLabel || 'ЦЕНТРАЛЬНАЯ',
      lifeOn: (g.level || 1) === 1,
      ...tut,
      // подсказка сверху стоит между панелью уровня и кнопками справа (звук, пауза, уровни, меню)
      tutX: (this.curMap.tutPos || [422, 58])[1] < 50 ? 464 : (this.curMap.tutPos || [422, 58])[0], tutY: (this.curMap.tutPos || [422, 58])[1],
      tutW: (this.curMap.tutPos || [422, 58])[1] < 50 ? 268 : 340,
      clock: Math.floor(g.timeLeft / 60) + ':' + String(g.timeLeft % 60).padStart(2, '0'),
      clockColor: g.timeLeft <= 15 ? '#ff7a6b' : g.timeLeft <= 40 ? '#f2b64a' : '',
      over: g.status !== 'play' && (!g.crash || !!g.crashCard),
      stars: g.status === 'win' ? sr.count : 0,
      levelKicker: 'УРОВЕНЬ ' + g.level + ' · ' + this.level(g.level).name.toUpperCase() + diffVals.difficultyTag,
      taskLabel: 'УРОВЕНЬ ' + g.level, levelN: g.level,
      overTitle: g.status === 'win' ? 'Все на работе!' : g.crash ? 'Авария!' : 'Время вышло!',
      overBtn: g.status === 'win'
        ? 'УРОВЕНЬ ' + (g.level + 1)
        : 'ЕЩЁ РАЗ',
      overText: g.status === 'win'
        ? 'Отвезено ' + g.delivered + ' пас. за ' + tripsTxt + ' (минимум ' + minTrips + '). Открыт уровень ' + (g.level + 1) + ' — ' + nextCfg.name.toLowerCase() + ': ' + nextTxt
        : g.crash && g.crashKind === 'jam' ? 'Машины столкнулись на перекрёстке: очередь за автобусом выросла до перекрёстка. Не держи автобус на улице слишком долго.'
        : g.crash ? 'Автобус повернул наперерез машине. Поворачивай, только когда встречная полоса свободна.'
        : 'Отвезено ' + g.delivered + ' из ' + goal + '. Не задерживай автобус на стоп-линиях — выбирай остановку заранее.',
      menuOpen: !!g.menuOpen,
      titleOpen: !!g.titleOpen,
      progressLabel: 'Открыто: ' + ((g.unlocked || 1) + this.roadLevels().length),
      onPlay: () => this.play(),
      onMenu: () => this.openMenu(),
      onCloseMenu: () => this.closeMenu(),
      onExit: () => this.exitToTitle(),
      runGoesOn: this.canContinue(g),
      onContinue: () => this.continueRun(),
      settingsOpen: !!g.settingsOpen,
      slShow: this.opts.stopLines && this.curMap.hideStopLines !== true ? 1 : 0,
      loadShow: this.opts.loadBadge ? 1 : 0,
      busLoad: g.bus.load + '/' + this.cap,
      busBlocks: this.busView(g).blocks,
      nameShow: this.opts.stopNames ? 1 : 0,
      // подсказка вверху карты стоит рядом с панелью: на это время панель обычного размера
      hudTight: tutTop, hudScale: this.opts.bigFont && !tutTop ? 1.22 : 1,
      optionList: this.OPTIONS.map(o => ({
        name: o.name, hint: o.hint, on: !!this.opts[o.key],
        trackBg: this.opts[o.key] ? '#3f9b5c' : '#d9d5c8',
        knobLeft: this.opts[o.key] ? '21px' : '3px',
        onToggle: () => this.toggleOption(o.key)
      })),
      adminOpen: !!g.adminOpen,
      unlockedCount: (g.unlocked || 1) + this.roadLevels().length,
      mapCount: Object.keys(this.MAPS).length,
      capInfo: this.cap + ' мест',
      adminLevels: this.pageLevels(g.adminPage ?? this.pageOf(g.level)).map(n => {
        const hasMap = true, open = n === g.level || this.levelOpen(n);
        const cfg = this.level(n, sel), name = cfg.name;
        return { n, name,
          rules: cfg ? this.goalOf(n, sel) + ' пас · ' + cfg.seconds + ' с' : 'правил нет',
          stateLabel: n === g.level ? 'ИДЁТ' : open ? 'OPEN' : 'LOCK',
          stateColor: n === g.level ? '#f2c14e' : open ? '#69c47f' : '#5f7367',
          border: n === g.level ? '#f2c14e' : open ? '#33453a' : '#26332a',
          btnLabel: hasMap ? 'ЗАПУСТИТЬ' : 'НЕТ КАРТЫ',
          btnKind: hasMap ? 'yellow' : 'dark-off',
          onStart: hasMap ? () => { this.setUnlocked(Math.max(g.unlocked || 1, n)); this.startLevel(n); } : () => {} };
      }),
      adminShow: this.devMode(),
      onAdmin: () => this.openAdmin(),
      onCloseAdmin: () => this.closeAdmin(),
      onUnlockAll: () => this.setUnlocked(Math.max(40, (this.pageOf(Math.max(g.unlocked || 1, g.level)) + 2) * 10)),
      onLockAll: () => this.setUnlocked(1),
      onSettings: () => this.openSettings(),
      garageOpen: !!g.garageOpen,
      onGarage: () => this.openGarage(),
      onCloseGarage: () => this.closeGarage(),
      ...(g.garageOpen ? this.garageVals() : {}),
      ...this.worldVals(),
      ...this.crewVals(g),
      ...this.trophyVals(g),
      onCloseSettings: () => this.closeSettings(),
      onReset: () => this.reset(),
      onResetProgress: () => this.resetProgress(),
      ...this.menuPageVals(g),
      levelPicker: this.pageLevels(g.menuPage ?? this.pageOf(g.level)).map(n => {
        const cfg = this.level(n, sel), name = cfg.name;
        const unlocked = n === g.level || this.levelOpen(n);
        const bst = cfg ? this.best(n, sel) : null;
        return { n, name,
          // кусочек карты на карточке; ночные уровни темнее
          thumb: cfg?.map?.scene ? `url(art/maps/thumb-${cfg.map.scene}.webp)` : 'none', night: !!cfg?.map?.night,
          starsN: bst ? bst.stars : 0,
          goalLabel: cfg ? this.goalOf(n, sel) + ' пас. · ' + cfg.seconds + ' с' : 'скоро',
          busesLabel: cfg ? 'автобусов: до ' + this.busLimit(n) : '',
          badge: n === g.level ? 'ИДЁТ' : unlocked ? 'ОТКРЫТ' : '', locked: !unlocked && n !== g.level,
          badgeColor: n === g.level ? '#3f9b5c' : unlocked ? '#8b8677' : '#b0aa9c',
          border: n === g.level ? '#3f9b5c' : '#e4dfd0',
          cursor: unlocked ? 'pointer' : 'default',
          opacity: unlocked ? 1 : 0.5,
          onPick: unlocked ? () => (n === g.level && this.canContinue(g) ? this.continueRun() : this.startLevel(n)) : () => {} };
      }),

    } };
    this._boardNow = null;
    return vals;
  },
  // номера уровней на странице меню: по 10
  pageLevels(page) { return Array.from({ length: PER_WORLD }, (_, i) => page * PER_WORLD + i + 1); },
  // заголовок и стрелки страниц в меню маршрутов
  menuPageVals(g) {
    const page = g.menuPage ?? this.pageOf(g.level), wi = Math.min(page, WORLDS.length - 1), last = this.lastPage();
    const endless = page >= WORLDS.length;
    return {
      menuTitle: WORLDS[wi].menuTitle + (endless ? ' · ' + (page * PER_WORLD + 1) + '–' + (page + 1) * PER_WORLD : ''),
      menuPageLabel: 'Маршруты ' + (page * PER_WORLD + 1) + '–' + (page + 1) * PER_WORLD,
      menuPrev: page > 0, menuNext: page < last,
      onMenuPrev: () => this.menuPageBy(-1),
      onMenuNext: () => this.menuPageBy(1),
    };
  },
};
