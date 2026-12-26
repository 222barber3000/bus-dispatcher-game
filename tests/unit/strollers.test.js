import { describe, it, expect } from 'vitest';
import { existsSync } from 'node:fs';
import { MAPS } from '../../src/levels/index.js';

const all = Object.entries(MAPS).flatMap(([n, m]) => ((m.grid && m.grid.strollers) || []).map(s => ({ n, color: s.color })));
const PASSENGER = ['red', 'blue', 'green', 'yellow', 'purple'];

describe('прохожие', () => {
  it('не носят цвета пассажиров', () => {
    expect(all.length).toBeGreaterThan(0);
    expect(all.filter(s => PASSENGER.includes(s.color))).toEqual([]);
  });

  it('у каждого цвета есть картинка', () => {
    expect(all.filter(s => !existsSync(`public/art/pax/walk-${s.color}.webp`))).toEqual([]);
  });
});
