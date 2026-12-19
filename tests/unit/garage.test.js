import { describe, it, expect, beforeEach } from 'vitest';
import GameLogic from '../../src/game/GameLogic.js';
import { DEFAULT_PROPS } from '../../src/game/constants.js';
import { DEFAULT_GARAGE } from '../../src/game/garage.js';
import * as save from '../../src/storage/save.js';

function fakeStorage() {
  const data = {};
  return { getItem: k => (k in data ? data[k] : null), setItem: (k, v) => { data[k] = String(v); }, data };
}
beforeEach(() => { globalThis.localStorage = fakeStorage(); });
const game = () => { const g = new GameLogic({ ...DEFAULT_PROPS }); g.forceUpdate = () => {}; return g; };

describe('гараж', () => {
  it('без покупок: Городской, 8 мест, обычная скорость и посадка', () => {
    const g = game();
    expect(g.cap).toBe(8); expect(g.speed).toBe(210); expect(g.STEP_MS).toBe(230); expect(g.busLen()).toBe(34);
  });

  it('модель и улучшения меняют автобус', () => {
    save.saveCoins(5000);
    const g = game();
    g.buyModel('long');
    expect(g.cap).toBe(12); expect(g.speed).toBe(179); expect(g.busLen()).toBe(46);
    g.buyModel('mini');
    expect(g.cap).toBe(6); expect(g.speed).toBe(252);
    g.buyUpgrade('doors'); g.buyUpgrade('motor');
    expect(g.STEP_MS).toBe(196); expect(g.speed).toBe(277);
    expect(g.coinsTotal()).toBe(5000 - 1500 - 500 - 300 - 800);
    g.pickModel('city');
    expect(g.cap).toBe(8);
  });

  it('новые модели: Шаттл и Двухэтажный', () => {
    save.saveCoins(5000);
    const g = game();
    g.buyModel('van');
    expect(g.cap).toBe(4); expect(g.speed).toBe(284); expect(g.busLen()).toBe(24); expect(g.STEP_MS).toBe(230);
    g.buyModel('dd');
    expect(g.cap).toBe(16); expect(g.speed).toBe(168); expect(g.busLen()).toBe(37);
    expect(g.STEP_MS).toBe(288);                    // посадка на 25% дольше
    g.buyUpgrade('doors');
    expect(g.STEP_MS).toBe(244);
    expect(g.coinsTotal()).toBe(5000 - 300 - 3000 - 300);
  });

  it('витрина открывается на выбранной модели и листается по кругу', () => {
    save.saveCoins(400);
    const g = game();
    g.state = { g: { ...g.state.g } };
    g.setState = fn => { g.state = { ...g.state, ...(typeof fn === 'function' ? fn(g.state) : fn) }; };
    g.openGarage();
    expect(g.garageVals().garageShow.name).toBe('Городской');
    g.garageFlip(-1); g.garageFlip(-1);
    const v = g.garageVals().garageShow;
    expect(v.name).toBe('Шаттл'); expect(v.btnLabel).toBe('КУПИТЬ · 300'); expect(v.btnCoin).toBe(true);
    g.garageFlip(-1);
    expect(g.garageVals().garageShow.name).toBe('Двухэтажный');
    expect(g.garageVals().garageShow.btnKind).toBe('off');
  });

  it('без денег ничего не покупается', () => {
    const g = game();
    g.buyModel('mini'); g.buyUpgrade('motor');
    expect(g.garage()).toEqual(DEFAULT_GARAGE); expect(g.cap).toBe(8);
  });

  it('испорченное сохранение не ломает гараж', () => {
    localStorage.setItem('busdisp.garage', JSON.stringify({ owned: ['mini', 5], model: 'long', doors: -3, motor: 'x', paints: ['night', null], paint: 'party' }));
    expect(save.loadGarage(DEFAULT_GARAGE)).toEqual({ owned: ['city', 'mini'], model: 'city', doors: 0, motor: 0, duo: 0, paints: ['std', 'night'], paint: 'std' });
  });

  it('покраска: покупка, выбор и только на уровнях без цветового правила', () => {
    save.saveCoins(1000);
    const g = game();
    g.buyPaint('night');
    expect(g.garage().paint).toBe('night');
    expect(g.coinsTotal()).toBe(600);
    expect(g.paintNow().id).toBe('night');          // уровень 1: цвета автобуса нет
    g.state = { g: g.newGame(4) };
    expect(g.paintNow().id).toBe('std');            // уровень 4: цвет автобуса значимый
    g.pickPaint('std'); expect(g.garage().paint).toBe('std');
  });

  it('цветной кузов: автобус в нескольких цветах берёт пассажиров каждого', () => {
    save.saveCoins(5000);
    const g = game();
    g.state = { g: g.newGame(4) };
    expect(g.busCols).toHaveLength(1);
    expect(g.paintNow().overlay).toBeNull();
    g.buyUpgrade('duo');
    expect(g.coinsTotal()).toBe(5000 - 900);
    g.state = { g: g.newGame(4) };
    const cols = g.busCols;
    expect(cols).toHaveLength(2);
    expect(cols[0]).toBe(g.busColor);
    expect(cols[1]).not.toBe(cols[0]);
    expect(g.canTake(cols[1])).toBe(true);
    expect(g.paintNow().overlay).toContain('linear-gradient');
    g.buyUpgrade('duo');
    g.state = { g: g.newGame(4) };
    expect(new Set(g.busCols).size).toBe(3);
    g.buyUpgrade('duo');                              // больше трёх не бывает
    expect(g.coinsTotal()).toBe(5000 - 900 - 2400);
    g.state = { g: g.newGame(1) };
    expect(g.busCols).toEqual(['yellow']);           // без цветового правила кузов не действует
  });

  it('цветной кузов: на полосе только четверть мест, её пассажиры выходят на любой конечной', () => {
    save.saveCoins(5000);
    const g = game();
    g.buyUpgrade('duo');
    g.state = { g: g.newGame(4) };
    const [main, side] = g.busCols;
    expect(g.stripeCap()).toBe(2);
    g.state.g = { ...g.state.g, cargo: { [side]: 1 } };
    expect(g.canTake(side)).toBe(true);
    g.state.g = { ...g.state.g, cargo: { [side]: 2 } };
    expect(g.canTake(side)).toBe(false);          // места полосы заняты
    expect(g.canTake(main)).toBe(true);           // основной цвет садится на любое место
  });
});
