// Гараж: покупка и выбор модели автобуса, улучшения. Открывается с заставки.
// Методы подключаются к GameLogic (см. GameLogic.js), внутри них this — это игра.
import { HERO } from '../heroArt.js';
import * as save from '../../storage/save.js';
import { MODELS, UPGRADES, PAINTS, MULTI, DEFAULT_GARAGE, BASE_LEN, FLEET_MAX, modelOf, paintOf, multiCount, fleetFee, modelLocked } from '../garage.js';
import { bandsOf } from '../colors.js';
import { FRONT_PART, REAR_PART } from '../artic.js';
import { play } from '../../audio/sound.js';

const plural = (n, a, b, c) => { const m10 = n % 10, m100 = n % 100; return m10 === 1 && m100 !== 11 ? a : m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14) ? b : c; };

export default {
  garage() {
    if (this._garage == null) this._garage = save.loadGarage(DEFAULT_GARAGE);
    return this._garage;
  },
  setGarage(next) {
    this._garage = next;
    save.saveGarage(next);
    this.forceUpdate();
    if (this._trophies) this.trophyCheck();   // Зал славы: покупки в гараже
  },
  // модель автобуса, который сейчас «за рулём» (у каждого автобуса на уровне своя, см. fleet.js)
  busModel() {
    const g = this.state && this.state.g;
    return modelOf(g && g.mid ? g.mid : this.garage().model);
  },
  // цена ещё одного автобуса модели id: модель + место в парке
  busPrice(id) { return modelOf(id).price + fleetFee(this.garage().buses.length); },
  // длина кузова на карте в пикселях
  busLen() { return Math.round(BASE_LEN * this.busModel().len); },
  // объёмная картинка выбранного автобуса сбоку (как на витрине гаража) с его покраской:
  // для карты мира; top — он же сверху, для дороги между мирами. w — ширина относительно «Городского».
  busPic() {
    const m = this.busModel(), paint = paintOf(this.garage().paint);
    return { img: m.side, top: 'art/drive/bus-' + m.id + '.webp', w: m.sideW, filter: paint.filter };
  },
  // модель ещё за замком: нужный уровень не пройден
  modelLocked(m) { return modelLocked(m, this.savedUnlocked()); },
  // списать монеты; false, если не хватает
  spendCoins(n) {
    if (this.coinsTotal() < n) return false;
    this._coins = this.coinsTotal() - n;
    save.saveCoins(this._coins);
    return true;
  },
  // купить автобус (можно ещё один такой же): он сразу встаёт первым в список на следующий уровень
  buyModel(id) {
    const gar = this.garage(), m = modelOf(id);
    if (m.id !== id || this.modelLocked(m) || gar.buses.length >= FLEET_MAX || !this.spendCoins(this.busPrice(id))) { play('danger'); return; }
    play('buy');
    const buses = [...gar.buses, id], crew = [buses.length - 1, ...gar.crew];
    this.setGarage(Object.assign({}, gar, { buses, crew, owned: gar.owned.includes(id) ? gar.owned : [...gar.owned, id], model: id }));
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
    if (p.id !== id || p.trophy || gar.paints.includes(id) || !this.spendCoins(p.price)) { play('danger'); return; }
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
  // На цветных уровнях раскраски нет: кузов поделён между цветами автобуса (busBands).
  paintNow() {
    if (!this.colorful) return paintOf(this.garage().paint);
    return paintOf('std');
  },
  // «Цветной кузов»: части кузова дополнительных цветов с картинками для модели выбранного автобуса
  busBands(cols) {
    const joint = this.busModel().id === 'long' ? [REAR_PART, FRONT_PART] : null;
    return bandsOf(cols, joint).map(b => Object.assign(b, { img: this.busImg(b.c) }));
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
      // покраска-награда (Платина) видна, только когда получена в Зале славы
      garagePaints: PAINTS.filter(p => !p.trophy || gar.paints.includes(p.id)).map(p => {
        const owned = gar.paints.includes(p.id), active = gar.paint === p.id, afford = coins >= p.price;
        return { name: p.name, img: 'art/spin/icon/city-yellow.webp', filter: p.filter, overlay: p.overlay || 'none',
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
          // витрина: автобус в цветах следующего уровня
          img: this.busImg(demo[0]), bands: this.busBands(demo.slice(0, max ? n : n + 1)),
          btnLabel: max ? 'КУПЛЕНО' : price, btnCoin: !max,
          btnKind: max ? 'green' : afford ? 'yellow' : 'off',
          onBuy: max ? () => {} : () => this.buyUpgrade(MULTI.id) };
      })(),
      // парк: все купленные автобусы и подсказка, что каждый — ещё одно место на маршруте
      garageFleet: (() => {
        const n = gar.buses.length;
        return { title: 'В парке ' + n + ' ' + plural(n, 'автобус', 'автобуса', 'автобусов'),
          hint: n < 2 ? 'Купи ещё автобус — и на уровне поедут два сразу: каждый новый даёт ещё одно место на маршруте.'
            : 'Каждый автобус — ещё одно место на маршруте: на уровне они едут одновременно (сколько можно — написано у уровня).',
          pics: gar.buses.map(id => { const x = modelOf(id); return { img: x.side, w: Math.round(40 * x.sideW) + 'px', name: x.name }; }) };
      })(),
      garageShow: (() => {
        const i = Math.min(MODELS.length - 1, Math.max(0, this.state.g.garageIdx || 0)), m = MODELS[i], city = modelOf('city');
        const have = gar.buses.filter(x => x === m.id).length, total = gar.buses.length, full = total >= FLEET_MAX;
        const price = this.busPrice(m.id), afford = coins >= price, fee = fleetFee(total);
        const seats = base + m.seats, cmp = (a, b) => (a > b ? 'up' : a < b ? 'dn' : '');
        const clamp = x => Math.max(1, Math.min(5, Math.round(x)));
        const paint = paintOf(gar.paint);
        // замок: модель можно купить только после прохождения уровня m.unlock
        const locked = this.modelLocked(m), lockLv = locked ? this.level(m.unlock) : null;
        return {
          locked,
          lockText: locked ? 'Пройди уровень ' + m.unlock : '',
          idx: i, dir: this.state.g.garageDir || 0, key: m.id,
          name: m.name, about: m.about, img: m.side, shadow: 'art/garage/shadow-' + m.id + '.webp', foot: HERO.bus[m.id].foot, imgW: Math.round(231 * m.sideW) + 'px',
          paintFilter: paint.filter,
          chip: locked ? 'закрыт' : have ? 'в парке: ' + have : m.price === 0 ? 'стартовый' : m.isNew ? 'новинка' : '',
          chipNew: !locked && !have && !!m.isNew, chipHave: !locked && have > 0, chipLock: locked,
          priceNote: locked ? 'Откроется после уровня ' + m.unlock + (lockLv && lockLv.name ? ' «' + lockLv.name + '»' : '')
            : full ? 'В гараже помещается ' + FLEET_MAX + ' автобусов' : 'Цена: ' + (m.price ? m.price + ' за автобус + ' : '') + fee + ' за место в парке',
          dots: MODELS.map((x, j) => j === i),
          stats: [
            { name: 'Места', n: clamp(seats / 16 * 5), cls: cmp(seats, base + city.seats), val: String(seats) },
            { name: 'Скорость', n: clamp((m.speed - 0.6) / 0.75 * 5), cls: cmp(m.speed, city.speed), val: pct(m.speed) },
            { name: 'Манёвренность', n: clamp((1.6 - m.len) / 0.9 * 5), cls: cmp(city.len, m.len), val: '×' + String(m.len).replace('.', ',') },
            { name: 'Посадка', n: (m.board || 1) < 1 ? 2 : 3, cls: cmp(m.board || 1, 1), val: (m.board || 1) === 1 ? 'обычная' : '−' + Math.round((1 / m.board - 1) * 100) + '%' },
          ],
          btnLabel: locked ? 'УРОВЕНЬ ' + m.unlock : full ? 'ГАРАЖ ПОЛОН' : (afford ? (have ? 'ЕЩЁ ОДИН · ' : 'КУПИТЬ · ') : 'НУЖНО ') + price,
          btnCoin: !full && !locked, btnLock: locked,
          btnKind: locked || full || !afford ? 'off' : 'yellow',
          onPick: locked ? () => play('danger') : full ? () => {} : () => this.buyModel(m.id),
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
