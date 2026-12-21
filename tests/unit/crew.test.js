// Сколько автобусов куплено в гараже, столько и едет по уровню (но не больше лимита уровня, buses).
// Если куплено больше, перед уровнем окно «Автобусы на рейс»: игрок выбирает, каких взять.
import { describe, it, expect, beforeEach } from 'vitest';
import GameLogic from '../../src/game/GameLogic.js';
import { DEFAULT_PROPS } from '../../src/game/constants.js';
import * as save from '../../src/storage/save.js';

function fakeStorage() {
  const data = {};
  return { getItem: k => (k in data ? data[k] : null), setItem: (k, v) => { data[k] = String(v); }, data };
}
beforeEach(() => { globalThis.localStorage = fakeStorage(); localStorage.setItem('busdisp.unlocked', '10'); });
const game = garage => {
  if (garage) localStorage.setItem('busdisp.garage', JSON.stringify(garage));
  const g = new GameLogic({ ...DEFAULT_PROPS });
  g.forceUpdate = () => {};
  g.setState = (fn, cb) => { const p = typeof fn === 'function' ? fn(g.state) : fn; if (p) g.state = { ...g.state, ...p }; if (cb) cb(); };
  g.startClock = () => {}; g.schedule = () => {};
  return g;
};
const models = g => g.busStates().map(b => b.g.mid);

describe('автобусы из гаража на уровне', () => {
  it('без покупок — один автобус на любом уровне', () => {
    const g = game();
    for (const n of [1, 3, 8]) { g.startLevel(n); expect(g.fleetN()).toBe(1); expect(g.state.g.crewOpen).toBe(false); }
  });

  it('куплено два — едут оба, каждый своей модели', () => {
    const g = game({ buses: ['city', 'van'] });
    g.startLevel(3);
    expect(models(g)).toEqual(['city', 'van']);
    g.useBus(1); expect(g.cap).toBe(4); expect(g.busLen()).toBe(24);
    g.useBus(0); expect(g.cap).toBe(8);
    g.startLevel(1);                                // обучающий уровень — один автобус
    expect(g.fleetN()).toBe(1);
  });

  it('одинаковые автобусы тоже едут вместе', () => {
    const g = game({ buses: ['long', 'long', 'long'] });
    g.startLevel(6);
    expect(models(g)).toEqual(['long', 'long', 'long']);
  });

  it('куплено больше лимита — окно выбора, игра стоит, выбор запоминается', () => {
    const g = game({ buses: ['city', 'van', 'mini', 'long', 'dd'] });
    g.startLevel(3);                                // уровень 3: до 2 автобусов
    expect(g.busLimit(3)).toBe(2);
    expect(g.state.g.crewOpen).toBe(true);
    expect(g.paused()).toBe(true);
    expect(g.canPause()).toBe(false);
    expect(g.state.g.crewSel).toEqual([0, 1]);
    g.crewToggle(0);                                // снять «Городской»
    g.crewToggle(4);                                // взять «Двухэтажный»
    g.crewToggle(3);                                // мест нет — «Гармошка» встаёт вместо последнего
    expect(g.state.g.crewSel).toEqual([1, 3]);
    g.crewToggle(1);
    g.crewToggle(3);                                // последнего не снять: хоть один автобус нужен
    expect(g.state.g.crewSel).toEqual([3]);
    g.crewGo();
    expect(g.state.g.crewOpen).toBe(false);
    expect(g.paused()).toBe(false);
    expect(models(g)).toEqual(['long']);
    expect(g.garage().crew[0]).toBe(3);
    g.startLevel(9);                                // уровень 9: до 4 — выбранный первым, дальше по порядку
    expect(g.state.g.crewSel).toEqual([3, 0, 1, 2]);
    expect(g.crewVals(g.state.g).crewLine).toContain('до 4');
  });

  it('новый купленный автобус сразу попадает в список на уровень', () => {
    save.saveCoins(10000);
    const g = game({ buses: ['city', 'van', 'mini'] });
    g.buyModel('dd');
    g.startLevel(3);
    expect(g.state.g.crewSel).toEqual([3, 0]);
  });
});
