// Объёмный автобус: лист кадров «со всех сторон» (public/art/spin/, рисует tools/render-city).
// Камера смотрит на город под наклоном, поэтому картинку нельзя просто повернуть: каждый кадр берём
// ближайший ракурс (их 36, через 10°), а остаток угла, не больше 5°, доворачиваем.
// GameLogic зовёт spinBus(el, path, d) для каждого [data-bus]; здесь ставим стили его частям:
//   [data-bus-spin]        — картинка: выбор кадра через --f (закрытые двери) и --o (открытые);
//   [data-from][data-to]   — часть кузова другого цвета: обрезка поперёк автобуса;
//   [data-lift]            — то, что лежит выше земли (рисунок на крыше, огни): сдвиг вверх по экрану на data-lift px.
import { pointAt } from './artic.js';

export const CELL = 72, COLS = 8, ROWS = 5, STEP = 10, TURNS = 360 / STEP;
export const DROP = 4;                   // точка на земле ниже середины кадра, px
export const ROOF = { city: 8.2, van: 6.2, mini: 8, dd: 12.6, long: 8.2 };   // крыша на экране выше земли, px
export const VIS = { other: 1.3, long: 1.456 };   // во сколько раз автобус на картинке длиннее, чем по правилам
const MID = 4;                           // середина борта выше земли, px

export const spinUrl = (model, color) => `art/spin/${model}-${color}.webp`;
const cell = i => `${-(i % COLS) * CELL}px ${-Math.floor(i / COLS) * CELL}px`;

// ракурс для курса deg (0 — вправо, по часовой стрелке): кадр, кадр с открытыми дверями и остаток угла
export function spinFrame(deg) {
  const a = ((deg % 360) + 360) % 360, k = Math.round(a / STEP);
  return { frame: k % TURNS, open: TURNS + Math.round(a / 90) % 4, rest: a - k * STEP };
}

// обрезка части кузова [from, to] (доли длины от хвоста) в кадре: полоса поперёк автобуса
export function sliceClip(from, to, deg, len) {
  const r = deg * Math.PI / 180, c = Math.cos(r), s = Math.sin(r), F = CELL;
  const at = (u, v) => `${(CELL / 2 + u * c - v * s).toFixed(1)}px ${(CELL / 2 + DROP - MID + u * s + v * c).toFixed(1)}px`;
  const a = from <= 0.001 ? -F : (from - 0.5) * len, b = to >= 0.999 ? F : (to - 0.5) * len;
  return `polygon(${at(a, -F)}, ${at(b, -F)}, ${at(b, F)}, ${at(a, F)})`;
}

const last = new WeakMap();
export function spinBus(el, path, d) {
  const p = pointAt(path, d); if (!p) return;
  turnBus(el, Math.atan2(p.dy, p.dx) * 180 / Math.PI);
}
// road — курс кузова: у автобуса — вдоль дороги, у задней секции гармошки — свой (game/artic.js)
export function turnBus(el, road) {
  const box = el.querySelector('[data-bus-spin]'); if (!box) return;
  const extra = parseFloat(box.dataset.turn) || 0, deg = road + extra;
  const key = deg.toFixed(1) + '|' + box.dataset.key;
  if (last.get(box) === key) return;
  last.set(box, key);
  const { frame, open, rest } = spinFrame(deg);
  // родитель уже повёрнут вдоль дороги: возвращаем картинку в экранное положение
  box.style.transform = `rotate(${(rest - road).toFixed(2)}deg)`;
  box.style.setProperty('--f', cell(frame)); box.style.setProperty('--o', cell(open));
  const len = +box.dataset.len || 44;
  for (const b of box.querySelectorAll('[data-from]')) b.style.clipPath = sliceClip(+b.dataset.from, +b.dataset.to, frame * STEP, len);
  const r = road * Math.PI / 180;
  for (const b of el.querySelectorAll('[data-lift]')) b.style.transform = `translate(${(-b.dataset.lift * Math.sin(r)).toFixed(2)}px, ${(-b.dataset.lift * Math.cos(r)).toFixed(2)}px) rotate(${extra}deg)`;
}
