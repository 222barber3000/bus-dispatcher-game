// Список уровней игры. Чтобы добавить уровень:
//   1) создайте файл levelN.js по образцу соседних;
//   2) добавьте его в список LEVELS ниже;
//   3) уберите его название из UPCOMING.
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
