// Характеры пассажиров: пожилые и торопыги. Одно место, где описаны их правила.
//
// Как это устроено:
//   • В карте уровня — доли пассажиров с характером: map.traits = { old: 0.2, hurry: 0.25, patience: 25 }.
//     Нет поля — все пассажиры обычные, как на первом уровне.
//   • Кто пожилой, а кто торопыга, решается заранее по номеру пассажира на остановке (traitAt),
//     поэтому одна и та же игра всегда одинакова, а пожилые и торопыги идут вперемешку с остальными.
//   • Пожилой: идёт от дома медленнее и садится в автобус втрое дольше — задерживает всю посадку.
//   • Торопыга: ждёт на остановке не дольше patience секунд (кольцо над головой: зелёное → жёлтое → красное),
//     потом обижается и уходит домой. Позже он выйдет снова — время потеряно, но цель уровня достижима.

export const OLD_BOARD = 3;      // во сколько раз дольше садится пожилой
export const OLD_WALK = 0.6;     // скорость ходьбы пожилого от обычной
export const PATIENCE = 25;      // сколько секунд ждёт торопыга, если на карте не сказано иначе
export const COMEBACK_MS = 6000; // через сколько обиженный торопыга снова выйдет из дома

// у уровня есть пассажиры с характером
export const hasTraits = map => !!(map && map.traits && (map.traits.old > 0 || map.traits.hurry > 0));

// число от 0 до 1, одинаковое для одной и той же остановки и номера пассажира
function roll(stop, k, salt) {
  let h = 2166136261 ^ salt;
  for (const ch of stop + ':' + k) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
  h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); h ^= h >>> 12;
  return (h >>> 0) / 4294967296;
}

// характер k-го пассажира остановки: 'old', 'hurry' или null.
// Первые два пассажира на остановке всегда обычные — уровень начинается спокойно.
export function traitAt(map, stop, k) {
  const t = map && map.traits;
  if (!t || k < 2) return null;
  if (t.old > 0 && roll(stop, k, 1) < t.old) return 'old';
  if (t.hurry > 0 && roll(stop, k, 2) < t.hurry) return 'hurry';
  return null;
}

// сколько секунд ждёт торопыга на этом уровне
export const patienceOf = map => (map && map.traits && map.traits.patience) || PATIENCE;

// во сколько раз дольше обычного садится этот пассажир
export const boardMul = p => (p && p.trait === 'old' ? OLD_BOARD : 1);

// сколько терпения осталось у торопыги: 1 — только пришёл, 0 — уходит. null — не торопыга.
export function patienceLeft(map, p, now) {
  if (!p || p.trait !== 'hurry' || p.at == null) return null;
  return Math.max(0, 1 - (now - p.at) / (patienceOf(map) * 1000));
}

// цвет кольца терпения
export const ringColor = left => (left > 0.5 ? '#3f9b5c' : left > 0.25 ? '#e8a33d' : '#e8524a');
