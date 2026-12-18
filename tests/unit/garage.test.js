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

  it('без денег ничего не покупается', () => {
    const g = game();
    g.buyModel('mini'); g.buyUpgrade('motor');
    expect(g.garage()).toEqual(DEFAULT_GARAGE); expect(g.cap).toBe(8);
  });

  it('испорченное сохранение не ломает гараж', () => {
    localStorage.setItem('busdisp.garage', JSON.stringify({ owned: ['mini', 5], model: 'long', doors: -3, motor: 'x' }));
    expect(save.loadGarage(DEFAULT_GARAGE)).toEqual({ owned: ['city', 'mini'], model: 'city', doors: 0, motor: 0 });
  });
});
