// Автобус оживает: каждый кадр по движению автобуса считаем торможение, поворот впереди и лёгкое покачивание.
// GameLogic зовёт busLife(el, id, path, d) для каждого [data-bus]; здесь ставим стили его частям:
//   [data-bus-sway] — кузов: на ходу чуть покачивается, при торможении «клюёт» носом вперёд;
//   [data-brake]    — стоп-сигналы: загораются, когда автобус замедляется;
//   [data-blink]    — поворотник с той стороны, куда скоро поворот (мигает 2 раза в секунду).
import { pointAt } from './artic.js';

const state = new Map();
const AHEAD = 46;      // px пути: насколько заранее включать поворотник
const TURN = 0.45;     // рад: поворот больше этого — включаем поворотник

export function busLife(el, id, path, d, now = performance.now()) {
  let s = state.get(id);
  if (!s || s.path !== path || Math.abs(d - s.d) > 80) { s = { path, d, t: now, v: 0, brake: 0, phase: Math.random() * 6 }; state.set(id, s); }
  const dt = Math.max(1, now - s.t) / 1000;
  const v = (d - s.d) / dt;                              // px/с
  const acc = (v - s.v) / dt;
  s.v += (v - s.v) * Math.min(1, dt * 8);                // сглаживаем
  s.brake += ((acc < -40 && s.v > 4 ? 1 : 0) - s.brake) * Math.min(1, dt * (acc < -40 ? 10 : 3));
  s.d = d; s.t = now;

  // поворот впереди: разница направлений пути сейчас и через AHEAD px
  let turn = 0;
  if (s.v > 2) {
    const a = pointAt(path, d), b = pointAt(path, d + AHEAD);
    if (a && b) {
      const cross = a.dx * b.dy - a.dy * b.dx, ang = Math.atan2(cross, a.dx * b.dx + a.dy * b.dy);
      if (Math.abs(ang) > TURN) turn = Math.sign(ang);    // + — направо (ось y экрана вниз)
    }
  }
  const blinkOn = turn !== 0 && Math.floor(now / 250) % 2 === 0;

  // покачивание на ходу и «клевок» при торможении
  const move = Math.min(1, s.v / 60);
  const sway = Math.sin(now / 170 + s.phase) * 0.35 * move;
  const tf = `translate(${(s.brake * 0.8).toFixed(2)}px, ${sway.toFixed(2)}px) rotate(${(sway * 0.9).toFixed(2)}deg)`;

  for (const c of el.querySelectorAll('[data-bus-sway]')) if (c.style.transform !== tf) c.style.transform = tf;
  for (const c of el.querySelectorAll('[data-brake]')) c.style.opacity = (0.25 + s.brake * 0.75).toFixed(2);
  for (const c of el.querySelectorAll('[data-blink]')) c.style.opacity = blinkOn && +c.dataset.blink === turn ? '1' : '0';
}
