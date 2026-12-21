// Бесконечные уровни (src/levels/generate.js) и идеи игрока поверх них (src/levels/ideas.js).
// Главное: каждый сгенерированный уровень проходим, и сложность растёт плавно, с потолком.
import { describe, it, expect } from 'vitest';
import { LEVELS, levelAt, applyIdea } from '../../src/levels/index.js';
import { IDEAS } from '../../src/levels/ideas.js';
import { GEN, pressureOf, baseOf } from '../../src/levels/generate.js';
import { levelColorsOf, busColorsOf, hasBusArt, destOf, terminalOfRoute } from '../../src/game/colors.js';
import GameLogic from '../../src/game/GameLogic.js';
import { DEFAULT_PROPS } from '../../src/game/constants.js';
import { playLevel, allPlans } from './bot.js';

const MAX_SHARE = 0.65;
// все уровни трёх новых миров, начало бесконечной части, далёкие уровни и все уровни с идеями
const SAMPLE = [...Array.from({ length: 30 }, (_, i) => 11 + i), 41, 47, 100, 1000];
const WITH_IDEAS = Object.keys(IDEAS).map(Number);

describe('бесконечные уровни', () => {
  it('уровни 1–10 — нарисованные вручную, дальше — сгенерированные', () => {
    LEVELS.forEach(l => expect(levelAt(l.n)).toBe(l));
    for (const n of SAMPLE) expect(levelAt(n)).toMatchObject({ n, generated: true });
  });

  it('один и тот же номер — один и тот же уровень', () => {
    for (const n of [11, 27, 1000]) expect(JSON.stringify(levelAt(n))).toBe(JSON.stringify(levelAt(n)));
  });

  it('названия в мирах 2–4 не повторяются и не совпадают с Городом', () => {
    const names = [...LEVELS, ...SAMPLE.slice(0, 30).map(levelAt)].map(l => l.name);
    expect(new Set(names).size).toBe(names.length);
  });

  it('сложность с потолком; передышки внутри мира; две одинаковые карты подряд не идут', () => {
    for (let n = 11; n <= 500; n++) {
      expect(pressureOf(n)).toBeLessThanOrEqual(GEN.PRESSURE_MAX);
      expect(baseOf(n)).not.toBe(baseOf(n - 1));
    }
    expect(pressureOf(14)).toBeLessThan(pressureOf(13));   // 4-й уровень мира — передышка
    expect(pressureOf(31)).toBeGreaterThan(pressureOf(11));
  });

  it('цвета: у каждого есть автобус и конечная, до которой можно доехать от его остановки', () => {
    const g = new GameLogic({ ...DEFAULT_PROPS });
    for (const n of SAMPLE) {
      const l = levelAt(n), m = g.map(n);
      expect([...busColorsOf(l.map)].sort()).toEqual([...levelColorsOf(l.map)].sort());
      for (const c of busColorsOf(l.map)) expect(hasBusArt(c), n + ' ' + c).toBe(true);
      if (!m.terminals) continue;
      const all = allPlans(g, n);
      for (const st of Object.keys(m.colors)) for (const c of m.colors[st]) {
        expect(all.some(p => p.stops.includes(st) && terminalOfRoute(m, p.route) === destOf(m, c)), n + ': ' + st + ' ' + c).toBe(true);
      }
    }
  });

  it('идея игрока ставится поверх уровня', () => {
    const L = applyIdea(levelAt(15), { base: 5, name: 'Снежный мост', weather: 'snow', crowd: 20, hurry: 0.1, tip: 'Привет' }, 15);
    expect(L).toMatchObject({ n: 15, name: 'Снежный мост', crowd: 20, base: 5 });
    expect(L.map).toMatchObject({ weather: 'snow', tip: 'Привет' });
    expect(L.map.traits.hurry).toBe(0.1);
    expect(applyIdea(levelAt(12), { weather: 'none' }, 12).map.weather).toBeUndefined();
    expect(() => applyIdea(levelAt(12), { base: 99 }, 12)).toThrow();
  });
});

// бот проходит каждый уровень выборки и каждый уровень с идеей: победа, без аварий, с запасом времени
describe.each([...new Set([...SAMPLE, ...WITH_IDEAS])].map(n => [n, levelAt(n).name]))('уровень %i (%s) проходим', n => {
  it('бот побеждает с запасом времени, без аварий', () => {
    const r = playLevel(n, { seed: 1 });
    expect(r.crash, 'авария').toBe(false);
    expect(r.status, `отвезено ${r.delivered} из ${r.goal}`).toBe('win');
    expect((r.seconds - r.timeLeft) / r.seconds, `боту понадобилось ${r.seconds - r.timeLeft} с из ${r.seconds}`).toBeLessThanOrEqual(MAX_SHARE);
  }, 60_000);
});
