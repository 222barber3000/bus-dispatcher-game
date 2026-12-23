import { describe, it, expect } from 'vitest';
import {
  PALETTE, paxColorAt, levelColorsOf, isColorLevel, busColorsOf, countByColor,
  canBoard, destOf, terminalOfRoute, addCargo, unloadAt, minTripsOf, hasBusArt, tripColors, bandsOf, bandClip,
} from '../../src/game/colors.js';
import GameLogic from '../../src/game/GameLogic.js';
import { DEFAULT_PROPS } from '../../src/game/constants.js';
import { LEVELS } from '../../src/levels/index.js';
import { allPlans } from './bot.js';

const game = () => new GameLogic({ ...DEFAULT_PROPS });

describe('цвета: правила', () => {
  it('без плана цветов все пассажиры жёлтые', () => {
    expect(paxColorAt({}, 'a', 0)).toBe('yellow');
    expect(levelColorsOf({})).toEqual(['yellow']);
    expect(isColorLevel({})).toBe(false);
  });

  it('пассажиры остановки идут по кругу плана', () => {
    const m = { colors: { a: ['red', 'yellow'] } };
    expect([0, 1, 2, 3].map(k => paxColorAt(m, 'a', k))).toEqual(['red', 'yellow', 'red', 'yellow']);
    expect(countByColor(m, ['a'], 5)).toEqual({ red: 3, yellow: 2 });
  });

  it('автобус берёт только свои цвета; несколько цветов — задел для перекраски', () => {
    expect(canBoard(['red'], 'red')).toBe(true);
    expect(canBoard(['red'], 'blue')).toBe(false);
    expect(canBoard(['red', 'blue'], 'blue')).toBe(true);
    expect(canBoard('yellow', 'yellow')).toBe(true);
  });

  it('конечные точки: по умолчанию тоннель, цветные — если заданы на карте', () => {
    expect(destOf({}, 'red')).toBe('OUT');
    const m = { terminals: [{ id: 'R', colors: ['red'], routes: ['up'] }] };
    expect(destOf(m, 'red')).toBe('R');
    expect(destOf(m, 'blue')).toBe('OUT');
    expect(terminalOfRoute(m, 'up')).toBe('R');
    expect(terminalOfRoute(m, 'down')).toBe(null);
    expect(terminalOfRoute({}, 'down')).toBe('OUT');
    const cargo = addCargo(addCargo({}, 'red', 2), 'blue');
    expect(unloadAt(m, 'R', cargo)).toEqual({ n: 2, off: { red: 2 }, stay: { blue: 1 } });
    expect(unloadAt({}, 'OUT', cargo).n).toBe(3);
  });

  it('минимум рейсов считается по остановкам и цветам', () => {
    expect(minTripsOf({}, ['a', 'b'], 15, 8)).toBe(4);
    expect(minTripsOf({ colors: { a: ['red', 'yellow'] } }, ['a'], 15, 8)).toBe(2);
  });
});

describe('цвета: уровни', () => {
  it('цвета вводятся постепенно: 1–2 уровни одноцветные, 3-й — два цвета, 4–6 — три, с 7-го — четыре', () => {
    const n = LEVELS.map(l => levelColorsOf(l.map).length);
    expect(n).toEqual([1, 1, 2, 3, 3, 3, 4, 4, 4, 4]);
  });

  it('на каждом уровне с конечными у каждого цвета есть конечная, и до неё можно доехать от каждой остановки с этим цветом', () => {
    const g = game();
    for (const l of LEVELS.filter(x => x.map.terminals)) {
      const m = g.map(l.n), all = allPlans(g, l.n);
      for (const st of Object.keys(m.colors)) for (const c of m.colors[st]) {
        const ok = all.some(p => p.stops.includes(st) && terminalOfRoute(m, p.route) === destOf(m, c));
        expect(ok, l.name + ': остановка ' + st + ', цвет ' + c).toBe(true);
      }
    }
  });

  it('у каждого цвета автобуса есть картинка, у каждого цвета пассажира — запись в палитре', () => {
    for (const l of LEVELS) {
      for (const c of busColorsOf(l.map)) expect(hasBusArt(c), l.name + ' ' + c).toBe(true);
      for (const c of levelColorsOf(l.map)) expect(PALETTE[c], l.name + ' ' + c).toBeTruthy();
    }
  });

  it('автобусы уровня — те же цвета, что пассажиры', () => {
    for (const l of LEVELS) expect([...busColorsOf(l.map)].sort()).toEqual([...levelColorsOf(l.map)].sort());
  });

  it('на цветном уровне игра знает, сколько людей каждого цвета ждёт, и выбирает цвет автобуса из них', () => {
    const g = game();
    const st = g.newGame(3);
    expect(st.leftCol).toEqual({ yellow: 24, red: 24 });
    expect(['yellow', 'red']).toContain(st.busCol);
    const s4 = g.newGame(4);
    expect(s4.leftCol).toEqual({ red: 15, yellow: 15, blue: 15 });
    expect(g.newGame(1).leftCol).toEqual({});
  });

  it('звёзды: минимум рейсов на одноцветных уровнях не изменился', () => {
    const g = game();
    const trips = lv => g.starsOf({ level: lv, bus: { no: 1 }, status: 'play' }).minTrips;
    expect(trips(1)).toBe(2);
    expect(trips(2)).toBe(4);
    expect(trips(3)).toBe(6);
    expect(trips(4)).toBe(6);
  });

  it('цвета рейса: основной первым, дальше — кого больше ждёт', () => {
    expect(tripColors('red', { red: 3, yellow: 1, blue: 5 }, ['red', 'yellow', 'blue'], 2)).toEqual(['red', 'blue']);
    expect(tripColors('red', { red: 3, yellow: 1, blue: 5 }, ['red', 'yellow', 'blue'], 3)).toEqual(['red', 'blue', 'yellow']);
    expect(tripColors('red', {}, ['red', 'yellow'], 1)).toEqual(['red']);
  });

  it('раскраска: кузов поделён поровну, основной цвет спереди', () => {
    expect(bandsOf(['red'])).toEqual([]);
    expect(bandsOf(['red', 'blue'])).toEqual([{ c: 'blue', from: 0, to: 0.5 }]);
    const [mid, tail] = bandsOf(['red', 'blue', 'yellow']);
    expect(mid).toMatchObject({ c: 'blue' });
    expect(tail).toMatchObject({ c: 'yellow', from: 0 });
    expect(mid.to - mid.from).toBeCloseTo(1 / 3);
    expect(tail.to).toBeCloseTo(1 / 3);
    // гармошка: два цвета — по секции, три — равные части без гофры
    const joint = [0.42, 0.5];
    expect(bandsOf(['red', 'blue'], joint)[0].to).toBeCloseTo(0.46);
    const [m3, t3] = bandsOf(['red', 'blue', 'yellow'], joint);
    expect(m3.to - m3.from - 0.08).toBeCloseTo(t3.to - t3.from);
    expect(1 - m3.to).toBeCloseTo(t3.to);
    expect(bandClip({ from: 0, to: 0.5 })).toBe('inset(-20% 50% -20% 0%)');
    expect(bandClip({ from: 0, to: 0.3 }, 0.5, 1)).toBeNull();
  });
});

describe('цветные конечные на 4-м уровне', () => {
  // игра без экрана: состояние меняется сразу, таймеры не нужны
  const play = () => {
    const G = game();
    G.__host = { setLogicState(u, cb) { const p = typeof u === 'function' ? u(G.state) : u; if (p) G.state = { ...G.state, ...p }; if (cb) cb(); }, forceUpdate() {} };
    G.schedule = () => {};
    return G;
  };
  const toOut = (G, route, cargo, busCol) => {
    const load = Object.values(cargo).reduce((a, b) => a + b, 0);
    G.state = { g: { ...G.newGame(4), titleOpen: false, busCol, nextCol: 'red', route, cargo, moving: true, bus: { node: 'OUT', load, no: 3 } } };
    G.arrive();
    return G.state.g;
  };

  it('у каждого цвета 4-го уровня есть конечная, и до неё можно доехать от каждой остановки с этим цветом', () => {
    const G = game(), m = G.map(4);
    for (const c of ['red', 'yellow', 'blue']) expect(destOf(m, c), c).not.toBe('OUT');
    // от остановки к выезду: Северная — маршрут up, Южная — down или downLeft, Рынок — downLeft
    const from = { a: ['up', 'upD'], b: ['down', 'downU', 'downD', 'downLeft', 'leftD'], c: ['downLeft', 'leftD'] };
    for (const st of ['a', 'b', 'c']) for (const c of m.colors[st]) {
      expect(from[st].some(r => terminalOfRoute(m, r) === destOf(m, c)), st + ' ' + c).toBe(true);
    }
  });

  it('на своей конечной пассажиры выходят и приносят монеты', () => {
    const g = toOut(play(), 'up', { red: 5 }, 'red');
    expect(g.delivered).toBe(5);
    expect(g.bus).toEqual({ node: 'IN', load: 0, no: 4 });
    expect(g.again).toBe(false);
  });

  it('на чужой конечной пассажиры остаются, автобус того же цвета идёт на второй круг', () => {
    const g = toOut(play(), 'upD', { red: 5 }, 'red');
    expect(g.delivered).toBe(0);
    expect(g.bus.load).toBe(5);
    expect(g.cargo).toEqual({ red: 5 });
    expect(g.busCol).toBe('red');
    expect(g.again).toBe(true);
  });

  it('на уровнях без конечных все выходят в тоннеле, как раньше', () => {
    const G = play();
    G.state = { g: { ...G.newGame(3), titleOpen: false, route: 'mid', cargo: { red: 4 }, moving: true, bus: { node: 'OUT', load: 4, no: 2 } } };
    G.arrive();
    expect(G.state.g.delivered).toBe(4);
    expect(G.state.g.bus.load).toBe(0);
  });

  it('пассажиры полосы выходят на любой конечной', () => {
    const m = { terminals: [{ id: 'top', colors: ['red'], routes: ['up'] }, { id: 'bottom', colors: ['blue'], routes: ['down'] }] };
    const r = unloadAt(m, 'top', { red: 3, blue: 2, yellow: 1 }, ['blue']);
    expect(r.n).toBe(5);
    expect(r.stay).toEqual({ yellow: 1 });
  });
});
