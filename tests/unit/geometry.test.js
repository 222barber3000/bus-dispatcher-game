import { describe, it, expect } from 'vitest';
import { resample, spanIn } from '../../src/game/geometry.js';

describe('resample', () => {
  it('даёт n+1 точку от начала до конца ломаной', () => {
    const pts = resample([[0, 0], [10, 0], [10, 10]], 4);
    expect(pts).toHaveLength(5);
    expect(pts[0]).toEqual([0, 0]);
    expect(pts[4]).toEqual([10, 10]);
  });

  it('ставит точки на равном расстоянии вдоль пути', () => {
    const pts = resample([[0, 0], [10, 0], [10, 10]], 4);
    expect(pts[1]).toEqual([5, 0]);
    expect(pts[2]).toEqual([10, 0]);
    expect(pts[3]).toEqual([10, 5]);
  });
});

describe('spanIn', () => {
  const line = [[0, 0], [100, 0]];

  it('находит, где путь входит в прямоугольник и выходит из него', () => {
    expect(spanIn(line, [20, -5, 30, 5])).toEqual([20, 30]);
  });

  it('возвращает null, если путь не проходит через прямоугольник', () => {
    expect(spanIn(line, [20, 10, 30, 20])).toBeNull();
  });
});
