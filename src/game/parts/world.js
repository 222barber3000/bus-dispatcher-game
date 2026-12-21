// Карта мира и дорога между мирами (мини-режим «объезд», правила — в src/game/drive.js).
// Миры и дороги описаны в src/game/worlds.js. Дорога в следующий мир открывается, когда пройден
// последний (10-й) уровень мира. До этого по ней можно прокатиться «тест-драйвом»: без монет и рекорда.
// Методы подключаются к GameLogic (см. GameLogic.js), внутри них this — это игра.
import * as save from '../../storage/save.js';
import { DRIVE, driveStars } from '../drive.js';
import { WORLDS, ROADS, levelsOf, worldDone, worldIndexOf } from '../worlds.js';
import { play } from '../../audio/sound.js';

export default {
  roads() { if (this._roads == null) this._roads = save.loadRoads(); return this._roads; },
  // дорога открыта: мир, откуда она ведёт, пройден
  roadOpen(r) { return worldDone(r.from, this.bestAll()); },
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
    const r = ROADS.find(x => x.id === id) || ROADS[0];
    this.setState(s => ({ g: Object.assign({}, s.g, { driveOpen: true, driveRoad: r.id, driveTest: !this.roadOpen(r), driveSeed: Math.floor(Math.random() * 1e9) + 1 }) }));
  },
  exitDrive() {
    this.setState(s => ({ g: Object.assign({}, s.g, { driveOpen: false }) }));
  },
  // доехал: монеты за монетки и за доезд, лучший результат сохраняем (в тест-драйве — ничего)
  driveDone(res) {
    const g = this.state.g, id = g.driveRoad || ROADS[0].id, stars = driveStars(res.hits);
    if (g.driveTest) return { stars, coins: 0, test: true };
    this.addCoins(res.coins + DRIVE.finishCoins, 'drive:' + g.driveSeed);
    const all = Object.assign({}, this.roads()), prev = all[id];
    if (!prev || stars > prev.stars || stars === prev.stars && res.hits < prev.hits) all[id] = { stars, hits: res.hits };
    this._roads = all; save.saveRoads(all);
    this.forceUpdate();
    this.trophyCheck();   // Зал славы: дорога между мирами
    return { stars, coins: res.coins + DRIVE.finishCoins };
  },
  worldVals() {
    const g = this.state.g, roads = this.roads(), best = this.bestAll();
    const here = worldIndexOf(g.level);
    // дорога, по которой ехать сейчас: первая, куда ещё не доехали или где мир впереди ещё не готов
    const nextRoad = ROADS.find(r => !roads[r.id] || WORLDS[r.to].soon) || ROADS[ROADS.length - 1];
    return {
      worldOpen: !!g.worldOpen,
      busPic: this.busPic(),
      driveOpen: !!g.driveOpen,
      driveSeed: g.driveSeed || 1,
      driveTest: !!g.driveTest,
      ...(() => { const r = ROADS.find(x => x.id === g.driveRoad) || ROADS[0]; return { driveFrom: WORLDS[r.from].name, driveTo: WORLDS[r.to].name }; })(),
      worlds: WORLDS.map((w, i) => {
        const endless = i === WORLDS.length - 1, [a, b0] = levelsOf(i), b = endless ? Infinity : b0;
        const done = Object.keys(best).filter(n => +n >= a && +n <= b).length;
        return { name: w.name, about: w.about, x: w.at[0], y: w.at[1], color: w.theme.accent, icon: w.theme.icon, filter: w.theme.filter || 'none',
          soon: !!w.soon, here: i === here,
          sub: w.soon ? 'уровни ' + a + '–' + b0 + ' · скоро' : endless ? 'с ' + a + '-го · без конца · пройдено ' + done : done + ' из ' + (b - a + 1) + ' маршрутов' };
      }),
      worldRoads: ROADS.map(r => {
        const best1 = roads[r.id];
        return { id: r.id, from: WORLDS[r.from].at, to: WORLDS[r.to].at, done: !!best1, stars: best1 ? best1.stars : 0, next: r === nextRoad };
      }),
      worldNext: (() => {
        const r = nextRoad, open = this.roadOpen(r), best1 = roads[r.id];
        return { id: r.id, title: WORLDS[r.from].name + ' → ' + WORLDS[r.to].name, meters: DRIVE.meters,
          stars: best1 ? best1.stars : 0,
          note: open ? (best1 ? 'Дорога пройдена' : 'Мир пройден, дорога открыта!')
            : 'Откроется после ' + (levelsOf(r.from)[1] - levelsOf(r.from)[0] + 1) + '-го уровня мира «' + WORLDS[r.from].name + '». Пока — тест-драйв без монет',
          btn: open ? (best1 ? 'ЕЩЁ РАЗ' : 'В ДОРОГУ') : 'ТЕСТ-ДРАЙВ', open,
          onGo: () => this.startDrive(r.id) };
      })(),
      onWorld: () => this.openWorld(),
      onCloseWorld: () => this.closeWorld(),
      onDriveExit: () => this.exitDrive(),
      onDriveDone: res => this.driveDone(res),
    };
  },
};
