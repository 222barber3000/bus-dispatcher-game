import { describe, it, expect, beforeEach } from 'vitest';
import { WORLDS, ROADS, PER_WORLD, worldOf, worldIndexOf, levelsOf, levelInWorld, worldDone, worldTrack } from '../../src/game/worlds.js';
import { TRACKS } from '../../src/audio/music.js';
import { JINGLES } from '../../src/audio/sfx.js';
import { AMBIENCE } from '../../src/audio/ambience.js';
import GameLogic from '../../src/game/GameLogic.js';
import { DEFAULT_PROPS } from '../../src/game/constants.js';
import { ALL_NAMES } from '../../src/levels/index.js';

function fakeStorage() {
  const data = {};
  return { getItem: k => (k in data ? data[k] : null), setItem: (k, v) => { data[k] = String(v); }, data };
}
beforeEach(() => { globalThis.localStorage = fakeStorage(); });
const game = () => { const g = new GameLogic({ ...DEFAULT_PROPS }); g.forceUpdate = () => {}; g.setState = fn => { g.state = { ...g.state, ...(typeof fn === 'function' ? fn(g.state) : fn) }; }; return g; };

describe('миры', () => {
  it('по 10 уровней; первый мир — «Город» с нынешними маршрутами', () => {
    expect(PER_WORLD).toBe(10);
    expect(worldOf(1).id).toBe('city');
    expect(worldOf(10).id).toBe('city');
    expect(worldOf(11).id).toBe(WORLDS[1].id);
    expect(levelsOf(1)).toEqual([11, 20]);
    expect(levelInWorld(14)).toBe(4);
    expect(worldIndexOf(999)).toBe(WORLDS.length - 1);
    expect(ALL_NAMES).toHaveLength(PER_WORLD);   // все маршруты первого мира
    expect(WORLDS.every(w => !w.soon)).toBe(true);   // уровни всех миров есть: после Города их собирает генератор
  });

  it('у каждого мира свои треки и гудки, и они существуют', () => {
    for (const w of WORLDS) {
      expect(TRACKS[w.music.menu]).toBeTruthy();
      for (const t of w.music.levels) expect(TRACKS[t]).toBeTruthy();
      for (const h of w.horns) expect(JINGLES[h]).toBeTruthy();
      expect(w.theme.accent).toMatch(/^#/);
    }
    // в «Городе» как раньше: утро 1–3, час пик 4–6, вечер 7–10
    expect([1, 3, 4, 6, 7, 10].map(worldTrack)).toEqual(['morning', 'morning', 'rush', 'rush', 'evening', 'evening']);
    // в остальных мирах: трек меняется на 6-м уровне мира
    expect([11, 15, 16, 20].map(worldTrack)).toEqual(['midnight', 'midnight', 'neon', 'neon']);
    expect([21, 26, 31, 40].map(worldTrack)).toEqual(['fields', 'harvest', 'metro', 'skyline']);
  });

  it('музыка, гудки и звуки улицы у каждого мира свои', () => {
    const seen = new Set();
    for (const w of WORLDS) {
      for (const t of [w.music.menu, ...w.music.levels]) { expect(seen.has(t)).toBe(false); seen.add(t); }
      expect(AMBIENCE[w.ambience]).toBeTruthy();
    }
    expect(new Set(WORLDS.map(w => w.ambience)).size).toBe(WORLDS.length);
    expect(new Set(WORLDS.map(w => w.horns.join())).size).toBe(WORLDS.length);
  });

  it('дороги — между соседними мирами; открываются, когда пройден 10-й уровень', () => {
    expect(ROADS).toHaveLength(WORLDS.length - 1);
    expect(ROADS[0]).toMatchObject({ from: 0, to: 1 });
    expect(worldDone(0, { 4: {} })).toBe(false);
    expect(worldDone(0, { 10: {} })).toBe(true);
  });

  it('тест-драйв: без монет и рекорда', () => {
    const g = game();
    g.state = { g: g.newGame(1) };
    g.startDrive(ROADS[0].id);
    expect(g.state.g.driveTest).toBe(true);
    const before = g.coinsTotal();
    expect(g.driveDone({ hits: 0, coins: 15 })).toMatchObject({ test: true, coins: 0 });
    expect(g.coinsTotal()).toBe(before);
    expect(g.roads()).toEqual({});
  });

  it('тест-драйв открывает следующий мир, но пропущенные уровни не засчитывает', () => {
    const g = game();
    g.state = { g: g.newGame(3) };
    expect(g.levelOpen(11)).toBe(false);
    g.enterWorld(1);
    expect(g.state.g.menuOpen).toBe(false);   // закрытый мир не открыть
    g.startDrive(ROADS[1].id);
    expect(g.state.g.driveOpen).toBeFalsy();     // и дальше, чем в соседний мир, не уехать
    g.startDrive(ROADS[0].id);
    expect(g.driveDone({ hits: 2, coins: 3 })).toMatchObject({ test: true, opened: true });
    expect([3, 4, 10, 11, 12].map(n => g.levelOpen(n))).toEqual([true, false, false, true, false]);
    expect(g.worldVals().worldNext.id).toBe(ROADS[1].id);
    g.worldVals().onDriveEnter();
    expect(g.state.g).toMatchObject({ menuOpen: true, menuPage: 1, worldOpen: false, driveOpen: false });
    expect(g.lastPage()).toBe(1);

    // победа на 11-м открывает 12-й, счёт открытых подряд — прежний
    g.state = { g: { ...g.newGame(11), status: 'win' } };
    g.componentDidUpdate();
    expect(g.levelOpen(12)).toBe(true);
    expect(g.levelOpen(4)).toBe(false);
    expect(g.savedUnlocked()).toBe(3);

    // после перезагрузки всё на месте: уровень 12, мир открыт
    const h = game();
    expect(h.state.g).toMatchObject({ level: 12, unlocked: 3 });
    expect(h.levelOpen(11)).toBe(true);
    expect(h.levelOpen(4)).toBe(false);

    // сброс прогресса закрывает мир
    h.resetProgress();
    expect(h.levelOpen(11)).toBe(false);
    expect(game().worldOpened(1)).toBe(false);
  });

  it('прежний прогресс не пропадает: кто открыл уровни подряд, у того миры открыты и без дороги', () => {
    localStorage.setItem('busdisp.unlocked', '23');
    localStorage.setItem('busdisp.level', '22');
    const g = game();
    expect(g.state.g).toMatchObject({ level: 22, unlocked: 23 });
    expect([0, 1, 2, 3].map(i => g.worldOpened(i))).toEqual([true, true, true, false]);
  });

  it('на дороге играет своя музыка, после неё — снова музыка меню', () => {
    const g = game();
    g.state = { g: g.newGame(1) };
    const track = () => { g.soundTick(g.state.g); return g._sndMusic; };
    g.openWorld();
    expect(track()).toBe('true' + WORLDS[0].music.menu);
    g.startDrive(ROADS[0].id);
    expect(track()).toBe('trueroad');
    g.opts.chipMusic = false;   // «Музыка 8-бит» выключена — мягкая версия
    expect(track()).toBe('trueroadSoft');
    g.opts.chipMusic = true;
    g.exitDrive();
    expect(track()).toBe('true' + WORLDS[0].music.menu);
  });

  it('открытая дорога даёт монеты и сохраняет звёзды', () => {
    const g = game();
    g.saveBest({ 10: { stars: 3, trips: 5, timeLeft: 10 } });
    g.state = { g: g.newGame(1) };
    g.startDrive(ROADS[0].id);
    expect(g.state.g.driveTest).toBe(false);
    g.trophies();   // Зал славы засчитывает пройденный 10-й уровень заранее
    const before = g.coinsTotal();
    g.driveDone({ hits: 1, coins: 10 });
    // 30 за доезд + 10 за монетки + 50 за достижение «Дальняя дорога» из Зала славы
    expect(g.coinsTotal()).toBe(before + 40 + 50);
    expect(g.trophies().got.road).toBeGreaterThan(0);
    expect(g.roads()[ROADS[0].id].stars).toBe(2);
    // следующая дорога — из Ночного города: пока мир не пройден, по ней только тест-драйв
    expect(g.worldVals().worldRoads[0].done).toBe(true);
    expect(g.worldVals().worldNext).toMatchObject({ id: ROADS[1].id, btn: 'ТЕСТ-ДРАЙВ' });
  });
});
