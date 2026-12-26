// Бесконечные уровни: всё, что после 10-го уровня, игра собирает сама.
//
// Как это устроено (просто):
//   • Каждый новый уровень берёт за основу карту одного из уровней Города (3–10): дороги, остановки,
//     конечные. Карты нарисованы и проверены вручную, поэтому новые уровни всегда проходимы.
//   • Поверх карты меняется всё остальное: вид (в Деревне и Мегаполисе свои дома и дороги), название, цвета пассажиров (перестановка), сколько людей
//     на остановках, время, доля пожилых и торопыг, погода, ночь, как часто едут машины.
//   • Номер уровня — это «зерно»: уровень 27 у всех игроков одинаковый и не меняется после перезагрузки.
//   • Сложность растёт пилой, как в «три в ряд»: внутри мира понемногу вверх, после трудного уровня —
//     передышка, новый мир начинается чуть легче, чем закончился прошлый. Потолок сложности ограничен
//     (PRESSURE_MAX), поэтому игра не становится слишком тяжёлой даже на 1000-м уровне.
//   • Свои идеи для уровней — в src/levels/ideas.js: они ставятся поверх сгенерированного уровня.
//
// Числа, которые можно крутить, собраны в GEN ниже.
import { PER_WORLD, WORLDS } from '../game/worlds.js';

export const GEN = {
  // карты-основы по трудности: «лёгкие», «средние», «трудные» (номера уровней Города)
  tiers: { easy: [3, 4, 5], mid: [5, 6, 7, 9], hard: [8, 9, 10] },
  // какая трудность на каком месте внутри мира (1-й … 10-й уровень мира)
  slots: ['easy', 'easy', 'mid', 'easy', 'mid', 'mid', 'hard', 'mid', 'hard', 'hard'],
  // «давление»: во сколько раз меньше времени на тех же пассажиров, чем на уровне-основе
  pressureWorld: 0.025,   // прибавка за каждый мир после Города
  pressureSlot: 0.008,    // прибавка за каждый уровень внутри мира
  breather: 0.06,         // скидка на уровнях-передышках (4-й и 8-й в мире)
  PRESSURE_MAX: 1.12,     // потолок: дальше уровни не становятся теснее по времени
  // какую долю времени уровня-основы тратит безошибочный бот (см. docs/levels.md). Трудные основы
  // сжимаются меньше: бот должен тратить не больше shareMax времени, человеку нужен запас
  baseShare: { 3: 0.28, 4: 0.29, 5: 0.38, 6: 0.36, 7: 0.33, 8: 0.39, 9: 0.40, 10: 0.45 },
  shareMax: 0.5,
  // больше пассажиров на остановке: +1 за мир, но не больше crowdMax сверху
  crowdMax: 4,
  // торопыги: прибавка доли за мир и потолок; терпение не меньше patienceMin секунд
  hurryStep: 0.02, hurryMax: 0.4, patienceMin: 22,
  // машины: промежутки между ними короче на carsStep за мир, но не короче carsMin от исходных
  carsStep: 0.03, carsMin: 0.85,
};

// цвета, у которых есть картинка автобуса: их можно переставлять между собой
const SWAP = ['yellow', 'red', 'blue', 'green'];

// названия маршрутов по мирам (мир 2 — Ночной город, 3 — Деревня, 4 — Мегаполис).
// После 40-го уровня названия собираются из двух списков ENDLESS.
const NAMES = {
  night: ['Фонарная улица', 'Ночной рынок', 'Пустой проспект', 'Дежурная аптека', 'Лунный мост',
    'Неоновый квартал', 'Ночной вокзал', 'Тихая гавань', 'Последний трамвай', 'Рассвет'],
  village: ['Просёлок', 'Колхозный рынок', 'Мельница', 'Старый мост', 'Пасека',
    'Сельский клуб', 'Яблоневый сад', 'Речная переправа', 'Ярмарка', 'Праздник урожая'],
  mega: ['Деловой центр', 'Третье кольцо', 'Башни', 'Торговый центр', 'Стадион',
    'Метро «Парк»', 'Набережная', 'Развязка', 'Час пик', 'Небоскрёбы'],
};
const ENDLESS = {
  a: ['Северный', 'Южный', 'Новый', 'Старый', 'Верхний', 'Нижний', 'Дальний', 'Тихий', 'Зелёный', 'Речной', 'Садовый', 'Солнечный'],
  b: ['проспект', 'бульвар', 'квартал', 'тупик', 'переулок', 'спуск', 'берег', 'посёлок', 'парк', 'холм', 'вал', 'рубеж'],
};

// подсказка на первом уровне нового мира
const WORLD_TIPS = {
  night: 'Новый мир — Ночной город! Темно, но правила те же. Карты знакомые, а пассажиры другого цвета — смотри на таблички.',
  village: 'Новый мир — Деревня! Людей на остановках больше, а торопыги нетерпеливее. Набирай полный автобус.',
  mega: 'Новый мир — Мегаполис! Машин больше, а времени чуть меньше. Дальше маршруты не кончаются — сколько проедешь?',
};

// простой генератор случайных чисел по зерну: одно и то же зерно — одна и та же последовательность
export function rng(seed) {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const pick = (r, list) => list[Math.floor(r() * list.length)];
const shuffle = (r, list) => {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};
const round5 = x => Math.max(30, Math.round(x / 5) * 5);
const clone = o => JSON.parse(JSON.stringify(o));

// номер мира с 0 (после последнего мира — последний, он бесконечный) и место внутри мира 0–9
const placeOf = n => ({ w: Math.floor((n - 1) / PER_WORLD), slot: (n - 1) % PER_WORLD });
const themeOf = w => WORLDS[Math.min(w, WORLDS.length - 1)].id;

// карта-основа для уровня n: по трудности места, не та же, что у двух прошлых уровней:
// иначе знакомая карта возвращается через один уровень, и это скучно
const bases = [];   // уже выбранные карты по порядку, с 11-го уровня
export function baseOf(n) {
  if (n <= PER_WORLD) return n;
  while (bases.length < n - PER_WORLD) {
    const k = PER_WORLD + bases.length + 1, prev = bases.slice(-2);
    const tier = GEN.tiers[GEN.slots[placeOf(k).slot]];
    bases.push(pick(rng(k * 7919), tier.filter(b => !prev.includes(b))));
  }
  return bases[n - PER_WORLD - 1];
}

// «давление» уровня n: 1 — как на уровне-основе, больше — теснее по времени
export function pressureOf(n) {
  const { w, slot } = placeOf(n);
  const breather = slot === 3 || slot === 7 ? GEN.breather : 0;
  const p = 1 + GEN.pressureWorld * (w - 1) + GEN.pressureSlot * slot - breather;
  return Math.max(0.95, Math.min(GEN.PRESSURE_MAX, p));
}

// название уровня n
export function nameOf(n) {
  const { w, slot } = placeOf(n);
  if (w < WORLDS.length) return (NAMES[themeOf(w)] || [])[slot] || 'Маршрут ' + n;
  const r = rng(n * 104729);
  return pick(r, ENDLESS.a) + ' ' + pick(r, ENDLESS.b) + ' · ' + n;
}

// перестановка цветов для уровня: в каждом уровне пассажиры «перекрашены» по-своему
function recolor(map, r) {
  const to = shuffle(r, SWAP), m = c => (SWAP.includes(c) ? to[SWAP.indexOf(c)] : c);
  if (map.colors) for (const k of Object.keys(map.colors)) map.colors[k] = map.colors[k].map(m);
  if (map.busColors) map.busColors = map.busColors.map(m);
  for (const t of map.terminals || []) t.colors = t.colors.map(m);
}

// уровень n (n > 10) из карты-основы. base — уровень Города, на котором он построен.
export function generateLevel(n, base) {
  const { w, slot } = placeOf(n), theme = themeOf(w), r = rng(n * 2654435761);
  const p = Math.min(pressureOf(n), GEN.shareMax / (GEN.baseShare[base.n] || GEN.shareMax));
  const map = clone(base.map);
  delete map.tip;   // подсказка уровня-основы про его «новинку»: здесь она уже не новая
  if (isColorMap(map)) recolor(map, r);

  // пассажиры: +1 на остановку за каждый мир после Города, но не больше crowdMax сверху
  const crowd = base.crowd + Math.min(GEN.crowdMax, w);
  // время: столько же секунд на пассажира, сколько у основы, делённое на давление
  const seconds = round5(base.seconds * (crowd / base.crowd) / p);

  // торопыги чуть нетерпеливее в каждом новом мире
  const t = map.traits || {};
  map.traits = { ...t,
    hurry: Math.round(Math.min(GEN.hurryMax, (t.hurry || 0) + GEN.hurryStep * w) * 100) / 100,
    patience: Math.max(GEN.patienceMin, (t.patience || 34) - w) };
  if (!(t.hurry > 0) && w < 2) delete map.traits.hurry;

  // машины чуть чаще
  const k = Math.max(GEN.carsMin, 1 - GEN.carsStep * w);
  const cars = map.cars ? (Array.isArray(map.cars) ? map.cars : [map.cars]) : [];
  for (const c of cars) if (c.gap) c.gap = c.gap.map(x => Math.round(x * k));

  // у Деревни и Мегаполиса своя картинка той же карты (tools/render-city: village.js, mega.js)
  if (map.scene && (theme === 'village' || theme === 'mega')) map.scene = theme + '-' + map.scene;

  // погода и время суток по миру
  if (theme === 'night') { map.night = true; map.weather = r() < 0.3 ? 'rain' : undefined; }
  else if (theme === 'village') { map.night = false; map.weather = r() < 0.35 ? (r() < 0.5 ? 'rain' : 'snow') : undefined; }
  else { map.night = slot >= 8 && r() < 0.5; map.weather = r() < 0.25 ? pick(r, ['rain', 'snow']) : undefined; }
  if (!map.weather) delete map.weather;
  if (!map.night) delete map.night;

  if (slot === 0 && WORLD_TIPS[theme] && w < WORLDS.length) map.tip = WORLD_TIPS[theme];

  return { n, name: nameOf(n), crowd, seconds, buses: base.buses, stops: base.stops, base: base.n, generated: true, map };
}

const isColorMap = map => !!(map.colors || map.busColors || map.terminals);
