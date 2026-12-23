// Уровни сложности: «Новичок», «Любитель», «Водила». Все числа — здесь.
//
// «Любитель» — игра как она описана в src/levels: ничего не меняется. Остальные умножают числа уровня:
//   crowd    — пассажиров на остановке;
//   time     — времени на одного пассажира (время уровня растёт вместе с числом пассажиров);
//   patience — сколько ждут торопыги;
//   hurry    — доля торопыг (где их нет, там они и не появятся);
//   cars     — промежутки между машинами: больше — машины реже.
// Карта, цвета, автобусы и новинки уровней на всех сложностях одни и те же.
export const DIFFICULTIES = [
  { id: 'rookie', name: 'Новичок', hint: 'больше времени, меньше пассажиров, машины реже', crowd: 0.8, time: 1.35, patience: 1.5, hurry: 0.5, cars: 1.4 },
  { id: 'amateur', name: 'Любитель', hint: 'обычная игра', crowd: 1, time: 1, patience: 1, hurry: 1, cars: 1 },
  { id: 'driver', name: 'Водила', hint: 'больше пассажиров, меньше времени, торопыги злее', crowd: 1.2, time: 0.85, patience: 0.8, hurry: 1.3, cars: 0.85 },
];
export const DEFAULT_DIFFICULTY = 'amateur';
export const HURRY_MAX = 0.5;   // больше половины торопыг на остановке не бывает

export const difficultyOf = id => DIFFICULTIES.find(d => d.id === id) || DIFFICULTIES.find(d => d.id === DEFAULT_DIFFICULTY);

const round5 = x => Math.round(x / 5) * 5;

// Числа уровня на этой сложности. Описание уровня не меняется, возвращается копия (для «Любителя» — сам уровень).
export function tuneLevel(level, id) {
  const d = difficultyOf(id);
  if (d.id === DEFAULT_DIFFICULTY) return level;
  const crowd = Math.max(1, Math.round(level.crowd * d.crowd));
  return { ...level, crowd, seconds: round5(level.seconds * (crowd / level.crowd) * d.time) };
}

// Торопыги и машины на карте уровня.
export function tuneMap(map, id) {
  const d = difficultyOf(id);
  if (d.id === DEFAULT_DIFFICULTY) return map;
  const out = { ...map };
  if (map.traits) {
    out.traits = { ...map.traits };
    if (map.traits.hurry > 0) out.traits.hurry = Math.max(Math.min(HURRY_MAX, map.traits.hurry * d.hurry), d.hurry > 1 ? map.traits.hurry : 0);
    if (map.traits.patience) out.traits.patience = Math.round(map.traits.patience * d.patience);
  }
  if (map.cars) {
    const slow = l => (l.gap ? { ...l, gap: l.gap.map(x => Math.round(x * d.cars)) } : l);
    out.cars = Array.isArray(map.cars) ? map.cars.map(slow) : slow(map.cars);
  }
  return out;
}
