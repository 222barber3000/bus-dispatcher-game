// Гараж: покупка и выбор модели автобуса, улучшения. Открывается с заставки.
// Методы подключаются к GameLogic (см. GameLogic.js), внутри них this — это игра.
import * as save from '../../storage/save.js';
import { MODELS, UPGRADES, PAINTS, DEFAULT_GARAGE, BASE_LEN, modelOf, paintOf } from '../garage.js';
import { play } from '../../audio/sound.js';

export default {
  garage() {
    if (this._garage == null) this._garage = save.loadGarage(DEFAULT_GARAGE);
    return this._garage;
  },
  setGarage(next) {
    this._garage = next;
    save.saveGarage(next);
    this.forceUpdate();
  },
  busModel() { return modelOf(this.garage().model); },
  // длина кузова на карте в пикселях
  busLen() { return Math.round(BASE_LEN * this.busModel().len); },
  // списать монеты; false, если не хватает
  spendCoins(n) {
    if (this.coinsTotal() < n) return false;
    this._coins = this.coinsTotal() - n;
    save.saveCoins(this._coins);
    return true;
  },
  buyModel(id) {
    const gar = this.garage(), m = modelOf(id);
    if (gar.owned.includes(id) || !this.spendCoins(m.price)) { play('danger'); return; }
    play('buy');
    this.setGarage(Object.assign({}, gar, { owned: [...gar.owned, id], model: id }));
  },
  pickModel(id) {
    const gar = this.garage();
    if (!gar.owned.includes(id) || gar.model === id) return;
    play('click');
    this.setGarage(Object.assign({}, gar, { model: id }));
  },
  buyUpgrade(id) {
    const gar = this.garage(), u = UPGRADES.find(x => x.id === id), lvl = gar[id] || 0;
    if (!u || lvl >= u.prices.length || !this.spendCoins(u.prices[lvl])) { play('danger'); return; }
    play('buy');
    this.setGarage(Object.assign({}, gar, { [id]: lvl + 1 }));
  },
  // гараж рисуется поверх заставки, заставка остаётся открытой (игра на паузе)
  buyPaint(id) {
    const gar = this.garage(), p = paintOf(id);
    if (gar.paints.includes(id) || !this.spendCoins(p.price)) { play('danger'); return; }
    play('buy');
    this.setGarage(Object.assign({}, gar, { paints: [...gar.paints, id], paint: id }));
  },
  pickPaint(id) {
    const gar = this.garage();
    if (!gar.paints.includes(id) || gar.paint === id) return;
    play('click');
    this.setGarage(Object.assign({}, gar, { paint: id }));
  },
  // раскраска на карте: только на уровнях без цветового правила (там цвет автобуса что-то значит)
  paintNow() { return this.curMap.busColors ? paintOf('std') : paintOf(this.garage().paint); },
  setGarageTab(tab) { play('click'); this.setState(s => ({ g: Object.assign({}, s.g, { garageTab: tab }) })); },
  openGarage() {
    this.setState(s => ({ g: Object.assign({}, s.g, { garageOpen: true }) }));
  },
  closeGarage() {
    this.setState(s => ({ g: Object.assign({}, s.g, { garageOpen: false }) }));
  },
  // значения для экрана гаража
  garageVals() {
    const gar = this.garage(), coins = this.coinsTotal(), base = this.props.busCapacity ?? 8;
    const pct = x => (x > 1 ? '+' : x < 1 ? '−' : '') + (x === 1 ? 'обычная' : Math.round(Math.abs(x - 1) * 100) + '%');
    const tab = this.state.g.garageTab || 'models';
    return {
      garageTabs: [['models', 'Модели'], ['upgrades', 'Улучшения'], ['paints', 'Покраска']].map(([id, name]) => ({ name, on: tab === id, onPick: () => this.setGarageTab(id) })),
      garageTab: tab,
      garagePaints: PAINTS.map(p => {
        const owned = gar.paints.includes(p.id), active = gar.paint === p.id, afford = coins >= p.price;
        return { name: p.name, img: 'art/bus-td.png', filter: p.filter, overlay: p.overlay || 'none',
          btnLabel: active ? 'ВЫБРАНА' : owned ? 'ВЫБРАТЬ' : p.price + ' 🪙',
          btnBg: active ? '#3f9b5c' : owned ? '#fff' : afford ? '#f2c14e' : '#e9e5da',
          btnFg: active ? '#fff' : owned ? '#4c4a41' : afford ? '#22190a' : '#a8a294',
          border: active ? '#3f9b5c' : '#e4dfd0',
          onPick: owned ? () => this.pickPaint(p.id) : () => this.buyPaint(p.id) };
      }),
      garageModels: MODELS.map(m => {
        const owned = gar.owned.includes(m.id), active = gar.model === m.id, afford = coins >= m.price;
        return { name: m.name, about: m.about, seats: (base + m.seats) + ' мест', speed: 'скорость ' + pct(m.speed),
          lenW: Math.round(54 * m.len) + 'px', img: 'art/bus-td.png',
          btnLabel: active ? 'ВЫБРАН' : owned ? 'ВЫБРАТЬ' : m.price + ' 🪙',
          btnBg: active ? '#3f9b5c' : owned ? '#fff' : afford ? '#f2c14e' : '#e9e5da',
          btnFg: active ? '#fff' : owned ? '#4c4a41' : afford ? '#22190a' : '#a8a294',
          border: active ? '#3f9b5c' : '#e4dfd0',
          onPick: owned ? () => this.pickModel(m.id) : () => this.buyModel(m.id) };
      }),
      garageUpgrades: UPGRADES.map(u => {
        const lvl = gar[u.id] || 0, max = lvl >= u.prices.length, price = max ? 0 : u.prices[lvl], afford = coins >= price;
        return { name: u.name, about: u.about,
          levelLabel: 'уровень ' + lvl + ' из ' + u.prices.length,
          btnLabel: max ? 'КУПЛЕНО' : price + ' 🪙',
          btnBg: max ? '#3f9b5c' : afford ? '#f2c14e' : '#e9e5da',
          btnFg: max ? '#fff' : afford ? '#22190a' : '#a8a294',
          onBuy: max ? () => {} : () => this.buyUpgrade(u.id) };
      }),
    };
  },
};
