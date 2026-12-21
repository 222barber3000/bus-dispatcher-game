import { describe, it, expect } from 'vitest';
import GameLogic from '../../src/game/GameLogic.js';
import { DEFAULT_PROPS } from '../../src/game/constants.js';
import { LEVELS } from '../../src/levels/index.js';

// Игру можно создать без браузера: проверяем начальное состояние и правила уровней.
const game = () => new GameLogic({ ...DEFAULT_PROPS });

describe('GameLogic', () => {
  it('методы из всех тематических файлов подключены', () => {
    const g = game();
    for (const m of ['advance', 'trafficTick', 'busZebra', 'queue', 'tutorial2', 'recordWin', 'openMenu', 'renderVals']) {
      expect(typeof g[m], m).toBe('function');
    }
  });

  it('новая игра начинается с уровня 1, у въезда в тоннель, с пустым автобусом', () => {
    const { g } = game().state;
    expect(g.level).toBe(1);
    expect(g.bus).toEqual({ node: 'IN', load: 0, no: 1 });
    expect(g.status).toBe('play');
  });

  it('вместимость автобуса и цели уровней', () => {
    const g = game();
    expect(g.cap).toBe(8);
    expect(g.goalOf(1)).toBe(16);
    expect(g.goalOf(2)).toBe(30);
    expect(g.goalOf(3)).toBe(48);
    expect(g.goalOf(4)).toBe(45);
  });

  it('время уровня берётся из файла уровня', () => {
    const g = game();
    LEVELS.forEach(l => expect(g.limit(l.n)).toBe(l.seconds));
  });

  it('у каждого уровня строится карта с маршрутами и индексами узлов', () => {
    const g = game();
    for (const l of LEVELS) {
      const m = g.map(l.n);
      expect(m.up.length, l.name).toBeGreaterThan(1);
      expect(m.idx || g.DEFAULT_IDX).toHaveProperty('OUT');
    }
  });

  it('пауза: меню, настройки и уход с вкладки останавливают игру', () => {
    const g = game(), st = g.state.g;
    expect(g.paused({ ...st, titleOpen: false })).toBe(false);
    for (const k of ['menuOpen', 'titleOpen', 'settingsOpen', 'adminOpen', 'away', 'pauseOpen']) {
      expect(g.paused({ ...st, titleOpen: false, [k]: true }), k).toBe(true);
    }
  });

  it('автопауза: свернул вкладку — пауза, вернулся — карточка «Пауза», по нажатию игра идёт дальше', () => {
    const g = game();
    g.__host = { setLogicState: (u, cb) => { g.state = { ...g.state, ...(typeof u === 'function' ? u(g.state) : u) }; cb && cb(); } };
    g.state.g.titleOpen = false;
    g.opts = { ...g.opts, autopause: true };
    g.awayChange(true);
    expect(g.state.g.away).toBe(true);
    expect(g.state.g.pauseOpen).toBe(true);
    g.awayChange(false);
    expect(g.state.g.away).toBe(false);
    expect(g.paused(), 'после возвращения игра ждёт нажатия').toBe(true);
    g.closePause();
    expect(g.paused()).toBe(false);
    clearInterval(g.clock); clearTimeout(g.timer);
    // автопауза выключена — уход с вкладки игру не останавливает
    g.opts = { ...g.opts, autopause: false };
    g.awayChange(true);
    expect(g.state.g.away).toBeFalsy();
  });

  it('уровни бесконечные: после 10-го открывается 11-й', () => {
    const g = game();
    g.saveUnlocked(11);
    expect(g.savedUnlocked()).toBe(11);
  });

  it('кто прошёл 10-й уровень до бесконечных уровней, тому открыт 11-й', () => {
    const data = { 'busdisp.unlocked': '10' };
    globalThis.localStorage = { getItem: k => (k in data ? data[k] : null), setItem: (k, v) => { data[k] = String(v); } };
    localStorage.setItem('busdisp.best', JSON.stringify({ 10: { stars: 2, trips: 9, timeLeft: 5 } }));
    expect(game().savedUnlocked()).toBe(11);
  });
});
