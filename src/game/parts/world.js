// Карта мира и дорога между мирами (мини-режим «объезд», правила — в src/game/drive.js).
// Карта мира пока заготовка: город (уровни 1–4), пунктирная дорога и следующий мир «скоро».
// Методы подключаются к GameLogic (см. GameLogic.js), внутри них this — это игра.
import * as save from '../../storage/save.js';
import { DRIVE, driveStars } from '../drive.js';
import { play } from '../../audio/sound.js';

// Миры по порядку. Дорога ведёт из мира в следующий. Уровни 5–10 пока не построены.
export const WORLDS = [
  { id: 'city', name: 'Город', levels: [1, 2, 3, 4], at: [190, 236], color: '#3f9b5c' },
  { id: 'port', name: 'Новый мир', levels: [5, 6, 7, 8, 9, 10], at: [660, 160], color: '#3d8fe0', soon: true },
];
export const ROADS = [{ id: 'city-port', from: 'city', to: 'port', meters: DRIVE.meters }];

export default {
  roads() { if (this._roads == null) this._roads = save.loadRoads(); return this._roads; },
  openWorld() {
    play('click');
    this.setState(s => ({ g: Object.assign({}, s.g, { worldOpen: true }) }));
  },
  closeWorld() {
    play('click');
    this.setState(s => ({ g: Object.assign({}, s.g, { worldOpen: false, driveOpen: false }) }));
  },
  // новая попытка — новый seed, чтобы трасса каждый раз была другой
  startDrive(id) {
    play('click');
    this.setState(s => ({ g: Object.assign({}, s.g, { driveOpen: true, driveRoad: id, driveSeed: Math.floor(Math.random() * 1e9) + 1 }) }));
  },
  exitDrive() {
    this.setState(s => ({ g: Object.assign({}, s.g, { driveOpen: false }) }));
  },
  // доехал: монеты за монетки и за доезд, лучший результат сохраняем
  driveDone(res) {
    const g = this.state.g, id = g.driveRoad || ROADS[0].id, stars = driveStars(res.hits);
    this.addCoins(res.coins + DRIVE.finishCoins, 'drive:' + g.driveSeed);
    const all = Object.assign({}, this.roads()), prev = all[id];
    if (!prev || stars > prev.stars || stars === prev.stars && res.hits < prev.hits) all[id] = { stars, hits: res.hits };
    this._roads = all; save.saveRoads(all);
    this.forceUpdate();
    return { stars, coins: res.coins + DRIVE.finishCoins };
  },
  worldVals() {
    const g = this.state.g, roads = this.roads(), won = Math.max(g.unlocked || 1, g.level);
    return {
      worldOpen: !!g.worldOpen,
      driveOpen: !!g.driveOpen,
      driveSeed: g.driveSeed || 1,
      worlds: WORLDS.map(w => ({ name: w.name, x: w.at[0], y: w.at[1], color: w.color, soon: !!w.soon,
        sub: w.soon ? 'уровни ' + w.levels[0] + '–' + w.levels[w.levels.length - 1] + ' · скоро'
          : Math.min(won, w.levels.length) + ' из ' + w.levels.length + ' маршрутов' })),
      worldRoads: ROADS.map(r => {
        const a = WORLDS.find(w => w.id === r.from).at, b = WORLDS.find(w => w.id === r.to).at, best = roads[r.id];
        return { id: r.id, from: a, to: b, meters: r.meters, stars: best ? best.stars : 0, done: !!best,
          label: best ? 'Дорога пройдена' : 'Дорога · ' + r.meters + ' м',
          btn: best ? 'ЕЩЁ РАЗ' : 'В ДОРОГУ',
          onGo: () => this.startDrive(r.id) };
      }),
      onWorld: () => this.openWorld(),
      onCloseWorld: () => this.closeWorld(),
      onDriveExit: () => this.exitDrive(),
      onDriveDone: res => this.driveDone(res),
    };
  },
};
