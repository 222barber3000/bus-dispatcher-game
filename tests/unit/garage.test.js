import { describe, it, expect, beforeEach } from 'vitest';
import GameLogic from '../../src/game/GameLogic.js';
import { DEFAULT_PROPS } from '../../src/game/constants.js';
import { DEFAULT_GARAGE, MODELS, modelLocked, modelsOpenedBy } from '../../src/game/garage.js';
import * as save from '../../src/storage/save.js';

function fakeStorage() {
  const data = {};
  return { getItem: k => (k in data ? data[k] : null), setItem: (k, v) => { data[k] = String(v); }, data };
}
beforeEach(() => { globalThis.localStorage = fakeStorage(); save.saveUnlocked(10); });   // все модели открыты (замки — отдельный тест)
const game = () => { const g = new GameLogic({ ...DEFAULT_PROPS }); g.forceUpdate = () => {}; return g; };

describe('гараж', () => {
  it('без покупок: Городской, 8 мест, обычная скорость и посадка', () => {
    const g = game();
    expect(g.cap).toBe(8); expect(g.speed).toBe(210); expect(g.STEP_MS).toBe(230); expect(g.busLen()).toBe(34);
  });

  // модель автобуса — у каждого автобуса на уровне своя: g.mid
  const drive = (g, id) => { g.state = { g: { ...g.state.g, mid: id } }; };

  it('модель и улучшения меняют автобус', () => {
    save.saveCoins(10000);
    const g = game();
    g.buyModel('long');
    expect(g.coinsTotal()).toBe(10000 - 1500 - 600);    // модель + место в парке за 2-й автобус
    drive(g, 'long');
    expect(g.cap).toBe(12); expect(g.speed).toBe(179); expect(g.busLen()).toBe(46);
    drive(g, 'mini');
    expect(g.cap).toBe(6); expect(g.speed).toBe(252);
    g.buyUpgrade('doors'); g.buyUpgrade('motor');
    expect(g.STEP_MS).toBe(196); expect(g.speed).toBe(277);
    drive(g, 'city');
    expect(g.cap).toBe(8);
  });

  it('новые модели: Шаттл и Двухэтажный', () => {
    save.saveCoins(10000);
    const g = game();
    drive(g, 'van');
    expect(g.cap).toBe(4); expect(g.speed).toBe(284); expect(g.busLen()).toBe(24); expect(g.STEP_MS).toBe(230);
    drive(g, 'dd');
    expect(g.cap).toBe(16); expect(g.speed).toBe(168); expect(g.busLen()).toBe(37);
    expect(g.STEP_MS).toBe(288);                    // посадка на 25% дольше
    g.buyUpgrade('doors');
    expect(g.STEP_MS).toBe(244);
  });

  it('парк: можно купить несколько одинаковых, место в парке дорожает, гараж не бесконечный', () => {
    save.saveCoins(100000);
    const g = game();
    expect(g.busPrice('city')).toBe(600);
    g.buyModel('city');
    expect(g.garage().buses).toEqual(['city', 'city']);
    expect(g.busPrice('van')).toBe(300 + 1200);
    g.buyModel('van'); g.buyModel('van');
    expect(g.garage().buses).toEqual(['city', 'city', 'van', 'van']);
    expect(g.coinsTotal()).toBe(100000 - 600 - 1500 - 2300);
    while (g.garage().buses.length < 10) g.buyModel('mini');
    const left = g.coinsTotal();
    g.buyModel('mini');
    expect(g.garage().buses).toHaveLength(10);
    expect(g.coinsTotal()).toBe(left);
  });

  it('витрина открывается на последнем купленном автобусе и листается по кругу', () => {
    save.saveCoins(1000);
    const g = game();
    g.state = { g: { ...g.state.g } };
    g.setState = fn => { g.state = { ...g.state, ...(typeof fn === 'function' ? fn(g.state) : fn) }; };
    g.openGarage();
    let v = g.garageVals();
    expect(v.garageShow.name).toBe('Городской');
    expect(v.garageShow.chip).toBe('в парке: 1');
    expect(v.garageShow.btnLabel).toBe('ЕЩЁ ОДИН · 600');
    expect(v.garageFleet.title).toBe('В парке 1 автобус');
    expect(v.garageFleet.hint).toContain('ещё одно место на маршруте');
    g.garageFlip(-1); g.garageFlip(-1);
    v = g.garageVals().garageShow;
    expect(v.name).toBe('Шаттл'); expect(v.btnLabel).toBe('КУПИТЬ · 900'); expect(v.btnCoin).toBe(true);
    expect(v.priceNote).toBe('Цена: 300 за автобус + 600 за место в парке');
    g.garageFlip(-1);
    expect(g.garageVals().garageShow.name).toBe('Двухэтажный');
    expect(g.garageVals().garageShow.btnKind).toBe('off');
    g.garageFlip(1); g.garageVals().garageShow.onPick();
    expect(g.garageVals().garageFleet.title).toBe('В парке 2 автобуса');
  });

  it('без денег ничего не покупается', () => {
    const g = game();
    g.buyModel('mini'); g.buyUpgrade('motor');
    expect(g.garage()).toEqual(DEFAULT_GARAGE); expect(g.cap).toBe(8);
  });

  it('испорченное сохранение не ломает гараж', () => {
    localStorage.setItem('busdisp.garage', JSON.stringify({ owned: ['mini', 5], model: 'long', doors: -3, motor: 'x', paints: ['night', null], paint: 'party' }));
    // до парка каждая купленная модель становится одним автобусом
    expect(save.loadGarage(DEFAULT_GARAGE)).toEqual({ owned: ['city', 'mini'], buses: ['city', 'mini'], crew: [], model: 'city', doors: 0, motor: 0, duo: 0, paints: ['std', 'night'], paint: 'std' });
    localStorage.setItem('busdisp.garage', JSON.stringify({ buses: ['van', 'van', 7], crew: [1, 9, 'x', 1] }));
    const gar = save.loadGarage(DEFAULT_GARAGE);
    expect(gar.buses).toEqual(['van', 'van']); expect(gar.owned).toEqual(['city', 'van']); expect(gar.crew).toEqual([1]);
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
    expect(g.busBands(g.busCols)).toEqual([]);
    g.buyUpgrade('duo');
    expect(g.coinsTotal()).toBe(5000 - 900);
    g.state = { g: g.newGame(4) };
    const cols = g.busCols;
    expect(cols).toHaveLength(2);
    expect(cols[0]).toBe(g.busColor);
    expect(cols[1]).not.toBe(cols[0]);
    expect(g.canTake(cols[1])).toBe(true);
    expect(g.busBands(g.busCols)).toMatchObject([{ c: cols[1], from: 0, to: 0.5 }]);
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

describe('замки на моделях', () => {
  it('модель закрыта, пока не пройден её уровень, и купить её нельзя', () => {
    save.saveUnlocked(2);                 // пройден только уровень 1
    save.saveCoins(100000);
    const g = game();
    g.buyModel('van');
    expect(g.garage().buses).toEqual(['city']);
    expect(g.coinsTotal()).toBe(100000);
    g.openGarage(); g.garageFlip(-1); g.garageFlip(-1);
    const v = g.garageVals().garageShow;
    expect(v.name).toBe('Шаттл');
    expect(v.locked).toBe(true);
    expect(v.btnLabel).toBe('УРОВЕНЬ 2');
    expect(v.btnKind).toBe('off');
    expect(v.lockText).toBe('Пройди уровень 2');
    expect(v.priceNote).toMatch(/^Откроется после уровня 2 «.+»/);
  });

  it('после прохождения уровня модель открыта', () => {
    save.saveUnlocked(3);                 // пройдены уровни 1 и 2
    save.saveCoins(100000);
    const g = game();
    g.buyModel('van');
    expect(g.garage().buses).toEqual(['city', 'van']);
    g.buyModel('mini');                   // Мини ждёт уровень 3
    expect(g.garage().buses).toEqual(['city', 'van']);
  });

  it('у каждой платной модели свой уровень, Городской открыт сразу', () => {
    for (const m of MODELS) {
      if (m.price === 0) expect(modelLocked(m, 1)).toBe(false);
      else { expect(modelLocked(m, m.unlock)).toBe(true); expect(modelLocked(m, m.unlock + 1)).toBe(false); }
    }
    expect(modelsOpenedBy(2).map(m => m.id)).toEqual(['van']);
  });
});
