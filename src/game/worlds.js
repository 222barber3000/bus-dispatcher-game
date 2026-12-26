// Миры игры: уровни собраны в миры по 10. После 10-го уровня мира по дороге (мини-режим «объезд»,
// см. drive.js) открывается следующий мир. У каждого мира своя тема: цвет, картинка на карте мира,
// музыка и звуки.
//
// Уровни нумеруются сквозь все миры: мир 1 — уровни 1–10, мир 2 — 11–20 и так далее.
// Первый мир «Город» нарисован вручную (см. docs/levels.md). Уровни остальных миров игра собирает сама
// (src/levels/generate.js): на сетке дорог Города, но со своими цветами, погодой, ночью и сложностью,
// а в Деревне и Мегаполисе ещё и со своими домами и дорогами (tools/render-city).
// Последний мир бесконечный: после 40-го уровня маршруты идут дальше без конца.
// soon: true — мир без уровней (показывается «скоро»); сейчас таких нет.
//
// Как добавить мир: допишите его в WORLDS (порядок = порядок открытия), укажите тему и звук.
// music.menu и music.levels — имена треков из src/audio/music.js (TRACKS);
// music.every — сколько уровней подряд играет один трек; horns — гудки машин в пробке (JINGLES в sfx.js);
// ambience — звуки улицы на уровне (AMBIENCE в src/audio/ambience.js).
export const PER_WORLD = 10;

export const WORLDS = [
  { id: 'city', name: 'Город', menuTitle: 'Маршруты города', about: 'Спальные районы, окраины и рынок',
    theme: { accent: '#3f9b5c', icon: 'art/world/city.webp' }, at: [125, 210],
    music: { menu: 'depot', levels: ['morning', 'rush', 'evening'], every: 3 }, ambience: 'city',
    horns: ['hornCar', 'hornBeep', 'hornTruck', 'hornAngry'] },
  { id: 'night', name: 'Ночной город', menuTitle: 'Ночные маршруты', about: 'Фонари, ночные рейсы и пустые улицы',
    theme: { accent: '#3d5a9e', icon: 'art/world/night.webp' }, at: [335, 115],
    music: { menu: 'nightDepot', levels: ['midnight', 'neon'], every: 5 }, ambience: 'night',
    horns: ['hornCar', 'hornMoped'] },
  { id: 'village', name: 'Деревня', menuTitle: 'Деревенские маршруты', about: 'Просёлки, мосты и остановки у полей',
    theme: { accent: '#c98f1c', icon: 'art/world/village.webp' }, at: [545, 210],
    music: { menu: 'farm', levels: ['fields', 'harvest'], every: 5 }, ambience: 'village',
    horns: ['hornTractor', 'hornTruck', 'hornBeep'] },
  { id: 'mega', name: 'Мегаполис', menuTitle: 'Маршруты мегаполиса', about: 'Пробки, развязки и толпы пассажиров',
    theme: { accent: '#9b5de5', icon: 'art/world/mega.webp' }, at: [740, 115],
    music: { menu: 'tower', levels: ['metro', 'skyline'], every: 5 }, ambience: 'mega',
    horns: ['hornAngry', 'hornTaxi', 'hornCar', 'hornTruck'] },
];

// номер мира (с 0) по номеру уровня
export const worldIndexOf = level => Math.max(0, Math.min(WORLDS.length - 1, Math.floor(((level || 1) - 1) / PER_WORLD)));
export const worldOf = level => WORLDS[worldIndexOf(level)];
// номера уровней мира: [первый, последний]
export const levelsOf = i => [i * PER_WORLD + 1, (i + 1) * PER_WORLD];
// номер уровня внутри мира: 1–10
export const levelInWorld = level => ((level || 1) - 1) % PER_WORLD + 1;
// мир пройден: на последнем его уровне есть победа (best — рекорды по номеру уровня)
export const worldDone = (i, best) => !!(best || {})[levelsOf(i)[1]];

// дороги между соседними мирами
export const ROADS = WORLDS.slice(1).map((w, i) => ({ id: WORLDS[i].id + '-' + w.id, from: i, to: i + 1 }));

// трек для уровня: свой у каждого мира, внутри мира меняется каждые music.every уровней
export function worldTrack(level) {
  const m = worldOf(level).music, L = m.levels;
  return L[Math.min(L.length - 1, Math.floor((levelInWorld(level) - 1) / (m.every || PER_WORLD)))];
}
