// Автопилот: автобус сам решает, куда ехать. Им пользуются супер-режим (parts/super.js)
// и бот в тестах (tests/unit/bot.js), поэтому правила одни и те же.
//
// Как выбирает: на каждом выборе (стрелка у въезда, развилка, выезд) перебирает все пути
// до выезда с карты, которые ещё можно выбрать, и считает, скольких пассажиров
// своего цвета он по пути заберёт и скольких из них высадит на конечной. Едет по лучшему.
// Тех, кого уже едет забирать другой автобус, не считает; если больше никого нет, едет туда,
// где люди ещё выйдут из домов.
// Красные стрелки (туда сейчас едет машина) не нажимает, а ждёт.
// Методы подключаются к GameLogic (см. GameLogic.js), внутри них this — это игра.
import { terminalsOf, terminalOfRoute, destOf, paxColorAt, canBoard, STOP_KEYS } from '../colors.js';

// пути до выезда от текущего выбора: [{ picks: [нажатие, ...], route, stops: [...] }]
export function plans(G, g) {
  const m = G.curMap, out = [];
  const EXITS = ['j2', 'F', 'G'];
  // выборы выезда по узлам после from: j2 (выезд с кольца), F, G
  const exits = (route, picks, stops, from = -1) => {
    for (let i = from + 1; i < EXITS.length; i++) {
      const xf = G.exitFork(EXITS[i], route);
      if (!xf) continue;
      for (const [k, r] of Object.entries(xf.opts)) exits(r, picks.concat('x' + k), stops, i);
      return;
    }
    out.push({ picks, route, stops });
  };
  const viaD = route => route === 'downLeft' || !!m.dAfterJ2;
  const stopsOf = (first, route) => {
    const s = [first].concat(viaD(route) && G.IDX.d != null ? ['d'] : []);
    return s.filter(n => !(m.passNodes || []).includes(n)).map(n => G.stopOf(n));
  };
  const afterJ1 = (dir, picks) => {
    const first = dir === 'up' ? 'a' : dir === 'mid' ? 'c' : 'b';
    const fk = m.forkJ2;
    if (fk && fk.route === dir) {
      exits('down', picks.concat('straight'), stopsOf(first, 'down'), 0);
      exits('downLeft', picks.concat('left'), stopsOf(first, 'downLeft'), 0);
    } else exits(dir, picks, stopsOf(first, dir));
  };
  const node = g.bus.node;
  if (node === 'j1' || node === 'IN') {
    const dirs = ['down'];
    if (!m.noUp) dirs.push('up');
    if (m.mid && !m.noMid) dirs.push('mid');
    for (const d of dirs) afterJ1(d, [d]);
  } else if (node === 'j2' && m.forkJ2 && g.route === m.forkJ2.route) {
    exits('down', ['straight'], viaD('down') ? [G.stopOf('d')] : [], 0);
    exits('downLeft', ['left'], [G.stopOf('d')], 0);
  } else {
    const i = EXITS.indexOf(node);
    if (i >= 0 && G.exitFork(node, g.route)) exits(g.route, [], [], i - 1);   // выбор выезда прямо здесь
    else exits(g.route, ['go'], [], i);   // стоит перед поворотом: «ВПЕРЁД», выезд выберем дальше
  }
  return out;
}

// другие автобусы, которые стоят на остановке или уже едут к ней: [{ stop, cols, free }]
function rivals(G) {
  if (G.fleetN() < 2) return [];
  const me = G.curBus();
  return G.forBuses(id => {
    if (id === me) return null;
    const g = G.state.g, n = g.bus.node;
    // дорогу уже выбрал, но ещё не тронулся: считается, что едет к следующей точке
    const to = !g.moving && !g.waiting && ['j1', 'j2'].includes(n) ? G.nextNode(n, g.dir, g.route) : n;
    if (!['a', 'b', 'c', 'd'].includes(to) || (G.curMap.passNodes || []).includes(to)) return null;
    return { stop: G.stopOf(to), cols: G.busCols, free: G.cap - g.bus.load };
  }).filter(Boolean);
}

// люди остановки, которых не заберут другие автобусы: [{ c: цвет, now: уже ждёт или идёт (false — ещё дома) }]
function freeCrowd(G, g, st, others) {
  const m = G.curMap, U = st.toUpperCase(), back = g['back' + U] || [];
  // без цветов и характеров очередь — это просто число waitA/B/C, списка qA/B/C там нет
  const queue = G.mixed ? (g['q' + U] || []).map(p => p.c) : Array(g['wait' + U] || 0).fill(G.paxColor(st));
  const walk = g.walkers.filter(w => w.active && w.stop === st), coming = walk.filter(w => !w.home).map(w => w.c);
  const fresh = m.spawn && m.spawn[st] ? Math.max(0, (g['pend' + U] || 0) - back.length) : 0;
  // обиженные торопыги идут домой или уже там: они ещё вернутся
  const home = walk.filter(w => w.home).concat(back).map(p => p.c).concat(Array.from({ length: fresh }, (_, i) => paxColorAt(m, st, (g['spawned' + U] || 0) + i)));
  let list = queue.concat(coming).map(c => ({ c, now: true })).concat(home.map(c => ({ c, now: false })));
  for (const o of others) {
    if (o.stop !== st) continue;
    let free = o.free;
    list = list.filter(p => !(free > 0 && canBoard(o.cols, p.c) && free--));
  }
  return list;
}

// пустому автобусу у въезда незачем ехать: все, кто остался, уже едут или достанутся другим, а рейс засчитают.
// Если свободные люди есть, но другого цвета, ехать надо: на новом круге автобус сменит цвет.
// Автобус с пассажирами позади (поехал на второй круг) не держим
function idle(G, g, others) {
  return g.bus.node === 'j1' && !g.bus.load
    && !STOP_KEYS.some(st => freeCrowd(G, g, st, others).length)
    && !G.busStates().some(b => b.g.bus.load > 0 && ['IN', 'j1'].includes(b.g.bus.node));
}

// сколько пассажиров довезёт рейс по этому пути
function score(G, g, plan, others) {
  const m = G.curMap, cols = G.busCols, cargo = Object.assign({}, g.cargo || {});
  let free = G.cap - g.bus.load, picked = 0, later = 0;
  for (const st of plan.stops) {
    const mine = freeCrowd(G, g, st, others).filter(p => G.canTake(p.c)), here = mine.filter(p => p.now).length;
    const n = Math.min(free, here);
    free -= n; picked += n; later += mine.length - here;
    cargo[cols[0]] = (cargo[cols[0]] || 0) + n;
  }
  const term = terminalOfRoute(m, plan.route);
  if (term == null) return -1;
  let dropped = 0;
  for (const [c, k] of Object.entries(cargo)) {
    if (!terminalsOf(m).length || destOf(m, c) === term || cols.slice(1).includes(c)) dropped += k;
  }
  // главное — высадить; при равенстве — забрать больше (довезём на следующем круге),
  // а если остальных разбирают другие автобусы — туда, где люди ещё выйдут
  return dropped * 10 + picked + (others.length ? Math.min(free, later) / 100 : 0);
}

// опасно ли сейчас сделать это нажатие: впереди машина или игрок видит красную стрелку.
// На уровнях 2–3 стрелка краснеет по своему правилу (map.danger), раньше, чем это становится опасно:
// без этой проверки супер-режим ехал на красную и отнимал у игрока третью звезду
function risky(G, g, pick) {
  if (G.riskyMove(g, pick === 'go' ? undefined : pick)) return true;
  if (pick[0] === 'x') return !!G.exitDangers(g)[pick.slice(1)];
  if (pick === 'straight') return G.legDanger('down', 'j2');
  if (pick === 'left') return G.legDanger('downLeft', 'j2');
  if (['up', 'mid', 'down'].includes(pick)) return G.legDanger(pick, 'j1');
  return G.legDanger(g.route, g.bus.node);
}

export default {
  // один шаг автопилота за текущий автобус (вызывать раз в 100 мс игрового времени).
  // Возвращает выбранный путь или null, если сейчас нажимать нечего.
  autoStep() {
    const g = this.state.g, id = this.curBus();
    this._apStand = this._apStand || [];
    if (!g || g.status !== 'play' || this.paused(g)) return null;
    if (!g.waiting || g.moving || g.boarding) { this._apStand[id] = 0; return null; }
    const node = g.bus.node;
    // у остановки: ехать дальше, когда автобус полный или своих больше нет и никто не подходит
    if (['a', 'b', 'c', 'd'].includes(node) && !this.exitFork(node, g.route)) {
      const st = this.stopOf(node), U = st.toUpperCase();
      const mine = (g['q' + U] || []).filter(p => this.canTake(p.c)).length;
      const coming = g.walkers.filter(w => w.active && !w.home && w.stop === st && this.canTake(w.c)).length;
      this._apStand[id] = (this._apStand[id] || 0) + 1;
      if (g.bus.load < this.cap && (mine > 0 || (coming > 0 && this._apStand[id] < 15))) return null;
      if (!risky(this, g, 'go')) this.go();
      return null;
    }
    // выбор: пересчитать лучший путь отсюда
    const all = plans(this, g);
    if (!all.length) { if (!risky(this, g, 'go')) this.go(); return null; }
    const others = rivals(this), pts = all.map(p => score(this, g, p, others)), best = Math.max(...pts);
    const plan = all[pts.indexOf(best)];
    if (idle(this, g, others)) return plan;
    const pick = plan.picks[0] || 'go';
    if (risky(this, g, pick)) return plan;
    this.go(pick === 'go' ? undefined : pick);
    return plan;
  },
};
