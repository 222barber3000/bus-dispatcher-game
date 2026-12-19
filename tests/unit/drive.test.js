import { describe, it, expect } from 'vitest';
import { DRIVE, makeCourse, newDrive, steer, stepDrive, itemX, metersOf, driveStars } from '../../src/game/drive.js';

// бот: смотрит на ближайший ряд впереди и встаёт на свободную полосу
function bot(d) {
  const ahead = d.course.items.filter(it => it.kind !== 'coin' && !d.gone[it.id] && itemX(d, it) + it.len > d.x - d.cfg.busLen);
  if (!ahead.length) return d;
  const nx = Math.min(...ahead.map(it => it.x));
  const shut = new Set(ahead.filter(it => it.x === nx).map(it => it.lane));
  if (!shut.has(d.lane)) return d;
  const free = [0, 1, 2].filter(l => !shut.has(l)).sort((a, b) => Math.abs(a - d.lane) - Math.abs(b - d.lane))[0];
  return steer(d, Math.sign(free - d.lane));
}
function run(seed, drive) {
  let d = newDrive(seed), guard = 0;
  while (d.status === 'play' && guard++ < 10000) { if (drive) d = drive(d); d = stepDrive(d, 16).d; }
  return d;
}

describe('дорога между мирами', () => {
  it('трасса: в каждом ряду есть свободная полоса, и до неё одна перестройка', () => {
    for (let seed = 1; seed < 60; seed++) {
      const c = makeCourse(seed), rows = {};
      for (const it of c.items) if (it.kind !== 'coin') (rows[it.x] = rows[it.x] || []).push(it.lane);
      let can = new Set([1]);   // полосы, на которых автобус может оказаться у очередного ряда
      for (const x of Object.keys(rows).map(Number).sort((a, b) => a - b)) {
        const free = [0, 1, 2].filter(l => !rows[x].includes(l));
        expect(free.length).toBeGreaterThan(0);
        can = new Set(free.filter(l => [...can].some(p => Math.abs(l - p) <= 1)));
        expect(can.size).toBeGreaterThan(0);
      }
    }
  });

  it('аккуратный водитель доезжает без ударов', () => {
    for (let seed = 1; seed < 30; seed++) {
      const d = run(seed, bot);
      expect(d.status).toBe('done');
      expect(d.hits).toBe(0);
      expect(metersOf(d)).toBe(DRIVE.meters);
    }
  });

  it('если не рулить, автобус бьётся, но всё равно доезжает', () => {
    const d = run(7);
    expect(d.status).toBe('done');
    expect(d.hits).toBeGreaterThan(0);
    expect(driveStars(d.hits)).toBeLessThan(3);
  });

  it('удар замедляет автобус', () => {
    let d = newDrive(3);
    const hole = d.course.items.find(it => it.kind !== 'coin' && it.lane === 1);
    d = { ...d, x: hole.x - 5 };
    const r = stepDrive(d, 20);
    expect(r.events).toContain('hit');
    expect(r.d.slowT).toBe(DRIVE.hitMs);
  });

  it('дорога занимает около 20–30 секунд', () => {
    const d = run(5, bot);
    expect(d.t / 1000).toBeGreaterThan(18);
    expect(d.t / 1000).toBeLessThan(32);
  });

  it('звёзды за удары', () => {
    expect(driveStars(0)).toBe(3); expect(driveStars(2)).toBe(2); expect(driveStars(5)).toBe(1);
  });
});
