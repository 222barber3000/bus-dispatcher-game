import { describe, it, expect } from 'vitest';
import {
  PALETTE, paxColorAt, levelColorsOf, isColorLevel, busColorsOf, countByColor,
  canBoard, destOf, addCargo, unloadAt, minTripsOf, hasBusArt, tripColors, stripesOf, hexOf,
} from '../../src/game/colors.js';
import GameLogic from '../../src/game/GameLogic.js';
import { DEFAULT_PROPS } from '../../src/game/constants.js';
import { LEVELS } from '../../src/levels/index.js';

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
    const m = { dests: { red: 'R' } };
    expect(destOf(m, 'red')).toBe('R');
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
  it('цвета вводятся постепенно: 1–2 уровни одноцветные, 3-й — два цвета, 4-й — три', () => {
    const n = LEVELS.map(l => levelColorsOf(l.map).length);
    expect(n).toEqual([1, 1, 2, 3]);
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
    expect(st.leftCol).toEqual({ yellow: 30, red: 30 });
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
    expect(trips(3)).toBe(10);
    expect(trips(4)).toBe(6);
  });

  it('цвета рейса: основной первым, дальше — кого больше ждёт', () => {
    expect(tripColors('red', { red: 3, yellow: 1, blue: 5 }, ['red', 'yellow', 'blue'], 2)).toEqual(['red', 'blue']);
    expect(tripColors('red', { red: 3, yellow: 1, blue: 5 }, ['red', 'yellow', 'blue'], 3)).toEqual(['red', 'blue', 'yellow']);
    expect(tripColors('red', {}, ['red', 'yellow'], 1)).toEqual(['red']);
    expect(stripesOf(['red'])).toBeNull();
    expect(stripesOf(['red', 'blue'])).toContain(hexOf('blue'));
  });
});
