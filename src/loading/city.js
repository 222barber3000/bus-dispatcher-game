// Город на экране загрузки: что и на каком месте полосы появляется.
// Картинки снимает tools/render-city/loading.js, места на сцене — в cityArt.js.
import { CITY_ART } from './cityArt.js';

const files = import.meta.glob('../art/load/*.webp', { eager: true, import: 'default' });
const pic = name => ({ src: files[`../art/load/${name}.webp`], box: CITY_ART[name] });

// [часть, с какой доли загрузки видна, подпись]
export const STEPS = [
  ['road', 0.03, 'Прокладываем дорогу'],
  ['walk', 0.11, 'Кладём тротуары'],
  ['lamps', 0.19, 'Ставим фонари'],
  ['trees', 0.27, 'Сажаем деревья'],
  ['shop', 0.35, 'Открываем пекарню'],
  ['gable', 0.44, 'Строим дома'],
  ['tall', 0.53, 'Строим дома'],
  ['park', 0.63, 'Запускаем фонтан'],
  ['green', 0.71, 'Поливаем клумбы'],
  ['people', 0.79, 'Будим пассажиров'],
  ['car', 0.87, 'Выпускаем машины'],
  ['bus', 0.93, 'Выкатываем автобус'],
];
// подпись под полосой
export const phrase = p => (p >= 1 ? 'Город готов!' : STEPS.reduce((text, [, at, t]) => (p >= at ? t : text), STEPS[0][2]) + '…');

// Слои от дальних к ближним: сначала все тени, они лежат на земле, потом сами предметы.
const DEPTH = ['road', 'walk', 'trees', 'lamps', 'shop', 'gable', 'tall', 'park', 'people', 'car', 'bus', 'green'];
const at = Object.fromEntries(STEPS.map(([k, a]) => [k, a]));
export const SLAB = pic('slab');
export const LAYERS = [
  ...DEPTH.filter(k => CITY_ART[k + '-sh']).map(k => ({ part: k, kind: 'shade', at: at[k], ...pic(k + '-sh') })),
  ...DEPTH.map(k => ({ part: k, kind: k === 'road' || k === 'walk' ? 'lay' : 'drop', at: at[k], ...pic(k) })),
];
export const CITY_FILES = [SLAB, ...LAYERS].map(l => l.src);
