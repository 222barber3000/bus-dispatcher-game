// Список уровней игры.
//   • Уровни 1–10 (мир «Город») нарисованы вручную: файлы levelN.js, список LEVELS ниже.
//   • С 11-го уровни бесконечные: игра собирает их сама (generate.js) — levelAt(n) отдаёт любой.
//   • Свои идеи для любого уровня — в ideas.js: они ставятся поверх.
import level1 from './level1.js';
import level2 from './level2.js';
import level3 from './level3.js';
import level4 from './level4.js';
import level5 from './level5.js';
import level6 from './level6.js';
import level7 from './level7.js';
import level8 from './level8.js';
import level9 from './level9.js';
import level10 from './level10.js';
import { generateLevel, baseOf as levelBase } from './generate.js';
import { IDEAS } from './ideas.js';

// Данные уровней только читаются: заморозка сразу покажет ошибку, если код попробует их изменить.
const freeze = o => {
  if (o && typeof o === 'object' && !Object.isFrozen(o)) {
    Object.freeze(o);
    Object.values(o).forEach(freeze);
  }
  return o;
};

export const LEVELS = freeze([level1, level2, level3, level4, level5, level6, level7, level8, level9, level10]);

// Маршруты, которые показываются в меню как «скоро».
export const UPCOMING = [];

// Все названия маршрутов по порядку: готовые уровни, потом будущие.
export const ALL_NAMES = [...LEVELS.map(l => l.name), ...UPCOMING];

// Карты по номеру уровня: { 1: map, 2: map, ... }.
export const MAPS = Object.fromEntries(LEVELS.map(l => [l.n, l.map]));

// ---- любой уровень по номеру: готовый, сгенерированный, с идеей поверх ----

const clone = o => JSON.parse(JSON.stringify(o));
const handmade = n => LEVELS[n - 1] || null;

// идея из ideas.js поверх уровня
export function applyIdea(level, idea, n) {
  if (!idea) return level;
  if (idea.level) return { ...clone(idea.level), n, fromIdea: true };
  let L = level;
  if (idea.base) {
    const b = handmade(idea.base);
    if (!b) throw new Error(`ideas.js, уровень ${n}: нет уровня-основы ${idea.base} (можно 1–${LEVELS.length})`);
    L = n > LEVELS.length ? generateLevel(n, b) : { ...clone(b), n };
  } else L = clone(L);
  const map = L.map;
  for (const k of ['name', 'crowd', 'seconds', 'buses']) if (idea[k] != null) L[k] = idea[k];
  if (idea.weather) { if (idea.weather === 'none') delete map.weather; else map.weather = idea.weather; }
  if (idea.night != null) { if (idea.night) map.night = true; else delete map.night; }
  if (idea.old != null || idea.hurry != null || idea.patience != null) {
    map.traits = { ...(map.traits || {}) };
    for (const k of ['old', 'hurry', 'patience']) if (idea[k] != null) map.traits[k] = idea[k];
  }
  if (idea.tip) map.tip = idea.tip;
  // своя сетка дорог — без готовой картинки карты (map.scene): уровень соберётся из плиток art/kit
  if (idea.map && (idea.map.grid || idea.map.bg)) delete map.scene;
  if (idea.map) Object.assign(map, clone(idea.map));
  L.fromIdea = true;
  return L;
}

const cache = new Map();
// уровень номер n (с 1, без верхней границы)
export function levelAt(n) {
  n = Math.max(1, Math.floor(+n || 1));
  if (!cache.has(n)) {
    const own = handmade(n);
    let L = own || generateLevel(n, handmade(levelBase(n)));
    if (IDEAS[n]) L = applyIdea(L, IDEAS[n], n);
    cache.set(n, L === own ? own : freeze(L));
  }
  return cache.get(n);
}
