import { describe, it, expect, beforeEach } from 'vitest';
import * as save from '../../src/storage/save.js';

// простая замена localStorage для тестов
function fakeStorage() {
  const data = {};
  return {
    getItem: k => (k in data ? data[k] : null),
    setItem: (k, v) => { data[k] = String(v); },
    data,
  };
}

beforeEach(() => { globalThis.localStorage = fakeStorage(); });

describe('сохранения', () => {
  it('по умолчанию: 0 монет, открыт 1 уровень, нет рекордов', () => {
    expect(save.loadCoins()).toBe(0);
    expect(save.loadUnlocked()).toBe(1);
    expect(save.loadBest()).toEqual({});
  });

  it('монеты, уровни и рекорды сохраняются и читаются', () => {
    save.saveCoins(120);
    save.saveUnlocked(3);
    save.saveBest({ 1: { stars: 2 } });
    expect(save.loadCoins()).toBe(120);
    expect(save.loadUnlocked()).toBe(3);
    expect(save.loadBest()).toEqual({ 1: { stars: 2 } });
  });

  it('настройки: берутся только известные ключи с true/false', () => {
    localStorage.setItem('busdisp.opts', JSON.stringify({ bigFont: true, junk: true, stopLines: 'yes' }));
    expect(save.loadOpts({ bigFont: false, stopLines: true })).toEqual({ bigFont: true, stopLines: true });
  });

  it('уровень, где остановился игрок, запоминается', () => {
    expect(save.loadLevel()).toBe(1);
    save.saveLevel(7);
    expect(save.loadLevel()).toBe(7);
    localStorage.setItem('busdisp.level', 'oops');
    expect(save.loadLevel()).toBe(1);
  });

  it('подсказки запоминаются', () => {
    expect(save.isTipSeen('jam')).toBe(false);
    save.markTipSeen('jam');
    expect(save.isTipSeen('jam')).toBe(true);
  });

  it('испорченные данные не ломают игру', () => {
    localStorage.setItem('busdisp.best', '{oops');
    localStorage.setItem('busdisp.unlocked', 'abc');
    expect(save.loadBest()).toEqual({});
    expect(save.loadUnlocked()).toBe(1);
  });

  it('если хранилище недоступно, функции не падают', () => {
    globalThis.localStorage = { getItem() { throw new Error('denied'); }, setItem() { throw new Error('denied'); } };
    expect(save.loadCoins()).toBe(0);
    expect(() => save.saveCoins(5)).not.toThrow();
  });
});
