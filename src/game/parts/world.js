// Карта мира и дорога между мирами (мини-режим «объезд», правила — в src/game/drive.js).
// Миры и дороги описаны в src/game/worlds.js. Кто проехал дорогу, тому открыт следующий мир.
// Пока не пройден последний (10-й) уровень мира, это «тест-драйв»: новый мир он открывает,
// но монет и рекорда не даёт. Пройденный 10-й уровень тоже открывает следующий мир, и без дороги.
// Методы подключаются к GameLogic (см. GameLogic.js), внутри них this — это игра.
import * as save from '../../storage/save.js';
import { DRIVE, driveStars } from '../drive.js';
import { PER_WORLD, WORLDS, ROADS, levelsOf, worldDone, worldIndexOf, worldOf } from '../worlds.js';
import { play } from '../../audio/sound.js';

export default {
  roads() { if (this._roads == null) this._roads = save.loadRoads(); return this._roads; },
  // дорога открыта: мир, откуда она ведёт, пройден
  roadOpen(r) { return worldDone(r.from, this.bestAll()); },
  // ---- открытые миры и уровни ----
  // g.unlocked — сколько уровней открыто подряд, с 1-го. Мир, открытый дорогой раньше времени, хранится
  // отдельно и этот счёт не двигает: пропущенные уровни (и автобусы за них) не считаются пройденными.
  // В таком мире открыт первый уровень, а каждый следующий — после победы на предыдущем.
  roadWorlds() { if (this._worlds == null) this._worlds = save.loadWorlds(); return this._worlds; },
  closeWorlds() { this._worlds = []; save.saveWorlds([]); },
  unlockedN() { return this.state && this.state.g ? this.state.g.unlocked || 1 : this.savedUnlocked(); },
  worldOpened(i) { return i === 0 || this.unlockedN() >= levelsOf(i)[0] || this.roadWorlds().includes(WORLDS[i].id); },
  // уровень — в мире, который открыла дорога
  inRoadWorld(n) { return this.roadWorlds().includes(worldOf(n).id); },
  // уровень открыт тем, что в его мир приехали по дороге
  openByRoad(n) { return this.inRoadWorld(n) && (n === levelsOf(worldIndexOf(n))[0] || !!this.bestAll()[n - 1]); },
  levelOpen(n) { return n <= this.unlockedN() || this.openByRoad(n); },
  // уровни, открытые дорогой сверх открытых подряд
  roadLevels() {
    const wins = Object.keys(this.bestAll()).map(n => +n + 1), firsts = WORLDS.map((w, i) => levelsOf(i)[0]);
    return [...new Set([...firsts, ...wins])].filter(n => n > this.unlockedN() && this.openByRoad(n));
  },
  // сколько уровней открыто подряд после того, как игрок оказался на уровне lv (win — и выиграл его)
  reached(unlocked, lv, win) {
    const was = unlocked || 1;
    return lv > was && this.openByRoad(lv) ? was : Math.max(was, win ? lv + 1 : lv);
  },
  openWorld() {
    play('click');
    this.setState(s => ({ g: Object.assign({}, s.g, { worldOpen: true }) }));
  },
  closeWorld() {
    play('click');
    this.setState(s => ({ g: Object.assign({}, s.g, { worldOpen: false, driveOpen: false }) }));
  },
  // перейти в мир: его страница в выборе маршрутов
  enterWorld(i) {
    if (!this.worldOpened(i)) return;
    play('click');
    this.setState(s => ({ g: Object.assign({}, s.g, { worldOpen: false, driveOpen: false, menuOpen: true, menuPage: i }) }));
  },
  // новая попытка — новый seed, чтобы трасса каждый раз была другой
  startDrive(id) {
    play('click');
    const r = ROADS.find(x => x.id === id) || ROADS[0];
    if (!this.worldOpened(r.from)) return;
    this.setState(s => ({ g: Object.assign({}, s.g, { driveOpen: true, driveRoad: r.id, driveTest: !this.roadOpen(r), driveSeed: Math.floor(Math.random() * 1e9) + 1 }) }));
  },
  exitDrive() {
    this.setState(s => ({ g: Object.assign({}, s.g, { driveOpen: false }) }));
  },
  // доехал: открываем следующий мир; монеты за монетки и за доезд, лучший результат сохраняем
  // (в тест-драйве — только новый мир)
  driveDone(res) {
    const g = this.state.g, id = g.driveRoad || ROADS[0].id, stars = driveStars(res.hits);
    const to = (ROADS.find(x => x.id === id) || ROADS[0]).to, opened = !this.worldOpened(to);
    if (opened) { this._worlds = [...this.roadWorlds(), WORLDS[to].id]; save.saveWorlds(this._worlds); }
    if (g.driveTest) { this.forceUpdate(); return { stars, coins: 0, test: true, opened }; }
    this.addCoins(res.coins + DRIVE.finishCoins, 'drive:' + g.driveSeed);
    const all = Object.assign({}, this.roads()), prev = all[id];
    if (!prev || stars > prev.stars || stars === prev.stars && res.hits < prev.hits) all[id] = { stars, hits: res.hits };
    this._roads = all; save.saveRoads(all);
    this.forceUpdate();
    this.trophyCheck();   // Зал славы: дорога между мирами
    return { stars, coins: res.coins + DRIVE.finishCoins, opened };
  },
  worldVals() {
    const g = this.state.g, roads = this.roads(), best = this.bestAll();
    const here = worldIndexOf(g.level);
    // дорога, по которой ехать сейчас: первая, за которой мир ещё закрыт или за которую ещё не получены монеты и звёзды
    const nextRoad = ROADS.find(r => !this.worldOpened(r.to) || this.roadOpen(r) && !roads[r.id]) || ROADS[ROADS.length - 1];
    return {
      worldOpen: !!g.worldOpen,
      busPic: this.busPic(),
      driveOpen: !!g.driveOpen,
      driveSeed: g.driveSeed || 1,
      driveTest: !!g.driveTest,
      ...(() => { const r = ROADS.find(x => x.id === g.driveRoad) || ROADS[0]; return { driveFrom: WORLDS[r.from].name, driveTo: WORLDS[r.to].name,
        onDriveAgain: () => this.startDrive(r.id), onDriveEnter: () => this.enterWorld(r.to) }; })(),
      worlds: WORLDS.map((w, i) => {
        const endless = i === WORLDS.length - 1, [a, b0] = levelsOf(i), b = endless ? Infinity : b0;
        const done = Object.keys(best).filter(n => +n >= a && +n <= b).length;
        const open = this.worldOpened(i);
        return { name: w.name, open, onEnter: open ? () => this.enterWorld(i) : undefined, about: w.about, x: w.at[0], y: w.at[1], color: w.theme.accent, icon: w.theme.icon, filter: w.theme.filter || 'none',
          soon: !!w.soon, here: i === here,
          sub: w.soon ? 'уровни ' + a + '–' + b0 + ' · скоро' : !open ? 'закрыт · проедь дорогу' : endless ? 'с ' + a + '-го · без конца · пройдено ' + done : done + ' из ' + (b - a + 1) + ' маршрутов' };
      }),
      worldRoads: ROADS.map(r => {
        const best1 = roads[r.id];
        const can = this.worldOpened(r.from), passed = !!best1 || this.worldOpened(r.to);
        return { id: r.id, from: WORLDS[r.from].at, to: WORLDS[r.to].at, done: passed, stars: best1 ? best1.stars : 0, next: r === nextRoad, can,
          title: WORLDS[r.from].name + ' → ' + WORLDS[r.to].name, label: this.roadOpen(r) ? 'Дорога' : 'Тест-драйв',
          onGo: can ? () => this.startDrive(r.id) : undefined };
      }),
      worldNext: (() => {
        const r = nextRoad, open = this.roadOpen(r), best1 = roads[r.id];
        return { id: r.id, title: WORLDS[r.from].name + ' → ' + WORLDS[r.to].name, meters: DRIVE.meters,
          stars: best1 ? best1.stars : 0,
          note: open ? (best1 ? 'Дорога пройдена' : 'Мир пройден: за дорогу дадут монеты и звёзды')
            : (this.worldOpened(r.to) ? 'Мир «' + WORLDS[r.to].name + '» открыт. ' : 'Доедешь — откроется мир «' + WORLDS[r.to].name + '». ')
              + 'Монеты и звёзды — после ' + PER_WORLD + '‑го уровня мира «' + WORLDS[r.from].name + '»',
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
