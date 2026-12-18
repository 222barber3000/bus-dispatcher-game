import { describe, it, expect } from 'vitest';
import { existsSync } from 'node:fs';
import { LEVELS, MAPS, ALL_NAMES, UPCOMING } from '../../src/levels/index.js';
import { buildGridMap, STAMPS } from '../../src/game/gridMap.js';

const ART = new URL('../../public/', import.meta.url);
const artExists = p => existsSync(new URL(p, ART));
const urlOf = css => (css.match(/^url\((.+)\)$/) || [])[1];

describe('список уровней', () => {
  it('уровни пронумерованы по порядку с 1', () => {
    LEVELS.forEach((l, i) => expect(l.n).toBe(i + 1));
  });

  it('у каждого уровня есть название, толпа, время и карта', () => {
    for (const l of LEVELS) {
      expect(l.name).toBeTruthy();
      expect(l.crowd).toBeGreaterThan(0);
      expect(l.seconds).toBeGreaterThan(0);
      expect(MAPS[l.n]).toBe(l.map);
    }
  });

  it('названия маршрутов не повторяются', () => {
    expect(new Set(ALL_NAMES).size).toBe(ALL_NAMES.length);
    expect(ALL_NAMES).toHaveLength(LEVELS.length + UPCOMING.length);
  });

  it('данные уровней нельзя случайно изменить', () => {
    expect(Object.isFrozen(LEVELS[0].map)).toBe(true);
  });
});

describe.each(LEVELS.filter(l => l.map.grid).map(l => [l.n, l.name, l.map]))('карта уровня %i (%s)', (n, name, map) => {
  const G = map.grid;
  const built = buildGridMap(map);

  it('все строки сетки одной длины', () => {
    for (const row of G.rows) expect(row).toHaveLength(G.rows[0].length);
  });

  it('маршруты начинаются с IN и заканчиваются OUT', () => {
    for (const [route, wps] of Object.entries(G.routes)) {
      expect(wps[0][0], route).toBe('IN');
      expect(wps[wps.length - 1][0], route).toBe('OUT');
    }
  });

  it('у каждой метки маршрута есть индекс точки', () => {
    for (const wps of Object.values(G.routes)) {
      for (const w of wps) if (typeof w[0] === 'string') expect(built.idx[w[0]], w[0]).toBeTypeOf('number');
    }
  });

  it('у каждого маршрута есть линия движения', () => {
    for (const route of Object.keys(G.routes)) expect(built[route].length).toBeGreaterThan(10);
  });

  it('весь декор известен и картинки на месте', () => {
    for (const d of G.decor || []) {
      expect(STAMPS[d[0]], d[0]).toBeDefined();
      expect(artExists(`art/kit/${d[0]}.webp`), d[0]).toBe(true);
    }
  });

  it('все картинки плиток существуют', () => {
    for (const t of built.tiles) {
      const p = urlOf(t.img);
      if (p) expect(artExists(p), p).toBe(true);
    }
  });
});
