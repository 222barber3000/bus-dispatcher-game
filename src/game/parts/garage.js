// Гараж: покупка и выбор модели автобуса, улучшения. Открывается с заставки.
// Методы подключаются к GameLogic (см. GameLogic.js), внутри них this — это игра.
import * as save from '../../storage/save.js';
import { MODELS, UPGRADES, PAINTS, MULTI, DEFAULT_GARAGE, BASE_LEN, modelOf, paintOf, multiCount } from '../garage.js';
import { stripesOf } from '../colors.js';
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
  // объёмная картинка выбранного автобуса сбоку (как на витрине гаража) с его покраской:
  // для карты мира и дороги между мирами. w — ширина относительно «Городского».
  busPic() {
    const m = this.busModel(), paint = paintOf(this.garage().paint);
    return { img: m.side, w: m.sideW, filter: paint.filter };
  },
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
    const gar = this.garage(), u = [...UPGRADES, MULTI].find(x => x.id === id), lvl = gar[id] || 0;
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
  // На цветных уровнях вместо раскраски — полосы дополнительных цветов («Цветной кузов»).
  paintNow() {
    if (!this.colorful) return paintOf(this.garage().paint);
    return Object.assign({}, paintOf('std'), { overlay: stripesOf(this.busCols) });
  },
  setGarageTab(tab) { play('click'); this.setState(s => ({ g: Object.assign({}, s.g, { garageTab: tab }) })); },
  // витрина открывается на выбранной модели
  openGarage() {
    const idx = Math.max(0, MODELS.findIndex(m => m.id === this.garage().model));
    this.setState(s => ({ g: Object.assign({}, s.g, { garageOpen: true, garageIdx: idx, garageDir: 0 }) }));
  },
  // листание витрины: dir = 1 вперёд, −1 назад, по кругу
  garageFlip(dir) {
    play('click');
    this.setState(s => {
      const n = MODELS.length, i = ((s.g.garageIdx || 0) + dir + n) % n;
      return { g: Object.assign({}, s.g, { garageIdx: i, garageDir: dir }) };
    });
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
          btnLabel: active ? 'ВЫБРАНА' : owned ? 'ВЫБРАТЬ' : p.price,
          btnCoin: !active && !owned,
          btnKind: active ? 'green' : owned ? 'light' : afford ? 'yellow' : 'off',
          border: active ? '#3f9b5c' : '#e4dfd0',
          onPick: owned ? () => this.pickPaint(p.id) : () => this.buyPaint(p.id) };
      }),
      garageMulti: (() => {
        const lvl = gar[MULTI.id] || 0, max = lvl >= MULTI.prices.length, price = max ? 0 : MULTI.prices[lvl], afford = coins >= price;
        const n = multiCount(lvl), demo = ['yellow', 'red', 'blue'];
        return { name: MULTI.name, about: MULTI.about,
          levelLabel: n === 1 ? 'сейчас: один цвет' : 'сейчас: ' + n + ' цвета',
          nextLabel: max ? '' : 'следующий: ' + (n + 1) + ' цвета',
          // витрина: жёлтый автобус с полосами следующего уровня
          img: 'art/bus-td.png', overlay: stripesOf(demo.slice(0, max ? n : n + 1)),
          btnLabel: max ? 'КУПЛЕНО' : price, btnCoin: !max,
          btnKind: max ? 'green' : afford ? 'yellow' : 'off',
          onBuy: max ? () => {} : () => this.buyUpgrade(MULTI.id) };
      })(),
      garageShow: (() => {
        const i = Math.min(MODELS.length - 1, Math.max(0, this.state.g.garageIdx || 0)), m = MODELS[i], city = modelOf('city');
        const owned = gar.owned.includes(m.id), active = gar.model === m.id, afford = coins >= m.price;
        const seats = base + m.seats, cmp = (a, b) => (a > b ? 'up' : a < b ? 'dn' : '');
        const clamp = x => Math.max(1, Math.min(5, Math.round(x)));
        const paint = paintOf(gar.paint);
        return {
          idx: i, dir: this.state.g.garageDir || 0, key: m.id,
          name: m.name, about: m.about, img: m.side, imgW: Math.round(231 * m.sideW) + 'px',
          paintFilter: paint.filter,
          chip: m.price === 0 ? 'стартовый' : m.isNew ? 'новинка' : owned ? 'в гараже' : '',
          chipNew: !!m.isNew,
          dots: MODELS.map((x, j) => j === i),
          stats: [
            { name: 'Места', n: clamp(seats / 16 * 5), cls: cmp(seats, base + city.seats), val: String(seats) },
            { name: 'Скорость', n: clamp((m.speed - 0.6) / 0.75 * 5), cls: cmp(m.speed, city.speed), val: pct(m.speed) },
            { name: 'Манёвренность', n: clamp((1.6 - m.len) / 0.9 * 5), cls: cmp(city.len, m.len), val: '×' + String(m.len).replace('.', ',') },
            { name: 'Посадка', n: (m.board || 1) < 1 ? 2 : 3, cls: cmp(m.board || 1, 1), val: (m.board || 1) === 1 ? 'обычная' : '−' + Math.round((1 / m.board - 1) * 100) + '%' },
          ],
          btnLabel: active ? 'ВЫБРАН' : owned ? 'ВЫБРАТЬ' : (afford ? 'КУПИТЬ · ' : 'НУЖНО ') + m.price,
          btnCoin: !owned,
          btnKind: active ? 'green' : owned ? 'light' : afford ? 'yellow' : 'off',
          onPick: owned ? () => this.pickModel(m.id) : () => this.buyModel(m.id),
          onPrev: () => this.garageFlip(-1), onNext: () => this.garageFlip(1),
        };
      })(),
      garageUpgrades: UPGRADES.map(u => {
        const lvl = gar[u.id] || 0, max = lvl >= u.prices.length, price = max ? 0 : u.prices[lvl], afford = coins >= price;
        return { name: u.name, about: u.about,
          levelLabel: 'уровень ' + lvl + ' из ' + u.prices.length,
          btnLabel: max ? 'КУПЛЕНО' : price,
          btnCoin: !max,
          btnKind: max ? 'green' : afford ? 'yellow' : 'off',
          onBuy: max ? () => {} : () => this.buyUpgrade(u.id) };
      }),
    };
  },
};
