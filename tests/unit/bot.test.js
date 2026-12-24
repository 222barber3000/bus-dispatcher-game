// Каждый уровень можно пройти: бот (tests/unit/bot.js) играет уровень по правилам игры
// в «быстром» времени и должен успеть с запасом, без аварий.
// Бот играет без ошибок и мгновенно, человеку нужно больше времени, поэтому запас берём большой:
// боту должно хватать не больше 65 % времени уровня.
import { describe, it, expect } from 'vitest';
import { LEVELS } from '../../src/levels/index.js';
import { playLevel } from './bot.js';

const MAX_SHARE = 0.65;
// результаты игр бота: одна и та же игра не играется дважды
const runs = new Map();
const play = (n, seed) => { const k = n + ':' + seed; if (!runs.has(k)) runs.set(k, playLevel(n, { seed })); return runs.get(k); };

describe.each(LEVELS.map(l => [l.n, l.name]))('уровень %i (%s) проходим', n => {
  it.each([1, 2])('игра %i: победа с запасом времени, без аварий', seed => {
    const r = play(n, seed);
    expect(r.crash, 'авария').toBe(false);
    expect(r.risky, 'автопилот поехал на красную стрелку').toBe(0);
    expect(r.status, `отвезено ${r.delivered} из ${r.goal}`).toBe('win');
    expect((r.seconds - r.timeLeft) / r.seconds, `боту понадобилось ${r.seconds - r.timeLeft} с из ${r.seconds}`).toBeLessThanOrEqual(MAX_SHARE);
  }, 60_000);
});

it('уровни 5–10 сложнее 4-го: боту нужна большая доля времени', () => {
  const share = n => { const r = play(n, 1); return (r.seconds - r.timeLeft) / r.seconds; };
  const base = share(4);
  for (const l of LEVELS.filter(x => x.n >= 5)) expect(share(l.n), l.name).toBeGreaterThan(base);
}, 120_000);
