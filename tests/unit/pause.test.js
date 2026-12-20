import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import GameLogic from '../../src/game/GameLogic.js';
import { DEFAULT_PROPS } from '../../src/game/constants.js';

// простая замена localStorage для тестов
function fakeStorage() {
  const data = {};
  return { getItem: k => (k in data ? data[k] : null), setItem: (k, v) => { data[k] = String(v); }, data };
}

// игра без браузера: setState применяется сразу
function game(lv = 2) {
  const G = new GameLogic({ ...DEFAULT_PROPS });
  G.__host = { setLogicState(u, cb) { const p = typeof u === 'function' ? u(G.state) : u; if (p) G.state = { ...G.state, ...p }; if (cb) cb(); }, forceUpdate() {} };
  G.state = { g: { ...G.newGame(lv), titleOpen: false } };
  G.trackPlay(true);
  return G;
}

beforeEach(() => { globalThis.localStorage = fakeStorage(); vi.useFakeTimers({ now: 1_000_000 }); });
afterEach(() => { vi.clearAllTimers(); vi.useRealTimers(); });

describe('пауза', () => {
  it('кнопка «Пауза» останавливает часы, «Продолжить» запускает', () => {
    const G = game();
    G.startClock();
    vi.advanceTimersByTime(3000);
    const t0 = G.state.g.timeLeft;
    G.openPause();
    expect(G.state.g.pauseOpen).toBe(true);
    expect(G.paused()).toBe(true);
    G.trackPlay(false);
    vi.advanceTimersByTime(10_000);
    expect(G.state.g.timeLeft, 'на паузе время стоит').toBe(t0);
    G.closePause();
    G.trackPlay(true);
    vi.advanceTimersByTime(2000);
    expect(G.state.g.timeLeft).toBe(t0 - 2);
  });

  it('частые паузы не останавливают часы: недосчитанная секунда не пропадает', () => {
    const G = game();
    G.startClock();
    const t0 = G.state.g.timeLeft;
    // 8 раз: полсекунды игры, пауза, продолжить
    for (let i = 0; i < 8; i++) { vi.advanceTimersByTime(500); G.openPause(); vi.advanceTimersByTime(300); G.closePause(); }
    expect(G.state.g.timeLeft).toBe(t0 - 4);
  });

  it('на паузе пешеходы не доходят до остановки, после — доходят', () => {
    const G = game(2);
    for (let i = 0; i < 20 && !G.state.g.walkers.some(w => w.active); i++) { vi.advanceTimersByTime(100); G.spawnTick(); }
    const w = G.state.g.walkers.find(x => x.active);
    expect(w, 'кто-то вышел из дома').toBeTruthy();
    const fly = G.state.g.flyA + G.state.g.flyB;
    G.openPause(); G.trackPlay(false);
    vi.advanceTimersByTime(w.dur + 2000);
    G.spawnTick();
    expect(G.state.g.flyA + G.state.g.flyB, 'на паузе все идут, никто не дошёл').toBe(fly);
    G.closePause(); G.trackPlay(true);
    for (let i = 0; i < (w.dur + 300) / 100; i++) { vi.advanceTimersByTime(100); G.spawnTick(); }
    expect(G.state.g.waitA + G.state.g.waitB, 'после паузы пешеходы дошли').toBeGreaterThan(0);
  });

  it('паузу можно поставить только посреди уровня', () => {
    const G = game();
    G.state.g = { ...G.state.g, titleOpen: true };
    G.openPause();
    expect(G.state.g.pauseOpen).toBeFalsy();
    G.state.g = { ...G.state.g, titleOpen: false, status: 'win' };
    G.openPause();
    expect(G.state.g.pauseOpen).toBeFalsy();
  });

  it('клавиши: Пробел ставит паузу, Пробел или Esc снимает', () => {
    const G = game(), key = code => G.pauseKey({ code, preventDefault() {}, target: null });
    key('Space');
    expect(G.state.g.pauseOpen).toBe(true);
    key('Escape');
    expect(G.state.g.pauseOpen).toBe(false);
    key('KeyP');
    expect(G.state.g.pauseOpen).toBe(true);
  });

  it('«Заново» начинает этот же уровень с начала', () => {
    const G = game(3);
    G.state.g = { ...G.state.g, delivered: 5, timeLeft: 10 };
    G.openPause();
    G.restartLevel();
    const g = G.state.g;
    expect(g.level).toBe(3);
    expect(g.delivered).toBe(0);
    expect(g.timeLeft).toBe(G.limit(3));
    expect(g.pauseOpen).toBeFalsy();
  });
});

describe('сохранение прогресса', () => {
  it('после перезагрузки игра открывается на уровне, где игрок остановился', () => {
    localStorage.setItem('busdisp.unlocked', '5');
    localStorage.setItem('busdisp.level', '4');
    const G = new GameLogic({ ...DEFAULT_PROPS });
    expect(G.state.g.level).toBe(4);
    expect(G.state.g.titleOpen).toBe(true);
  });

  it('сохранённый уровень не дальше открытых', () => {
    localStorage.setItem('busdisp.unlocked', '2');
    localStorage.setItem('busdisp.level', '9');
    expect(new GameLogic({ ...DEFAULT_PROPS }).state.g.level).toBe(2);
  });

  it('победа: запоминается следующий уровень', () => {
    const G = game(3);
    G.state.g = { ...G.state.g, status: 'win', unlocked: 3 };
    G.componentDidUpdate();
    expect(localStorage.getItem('busdisp.level')).toBe('4');
    expect(localStorage.getItem('busdisp.unlocked')).toBe('4');
  });
});
