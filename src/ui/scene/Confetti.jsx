// Живость: конфетти на экране победы (canvas-confetti, ~10 КБ) в тему игры: билетики цветов
// пассажиров, золотые монетки и звёзды — то, что игрок получает за уровень. Фигуры свои (SVG-пути),
// поэтому на всех телефонах и компьютерах выглядят одинаково. Два залпа с боков.
import { useEffect } from 'react';
import confetti from 'canvas-confetti';

const PAX = ['#e8553f', '#3f7fd8', '#3f9b5c', '#8e5bd0'];
const GOLD = ['#f2c14e', '#e8a33d', '#ffd978'];
let shapes = null;
function makeShapes() {
  if (shapes) return shapes;
  try {
    shapes = {
      // билетик: прямоугольник с полукруглыми вырезами по бокам
      ticket: confetti.shapeFromPath({ path: 'M0 0H8A2 2 0 0 0 12 0H20V12H12A2 2 0 0 0 8 12H0Z' }),
      star: confetti.shapeFromPath({ path: 'M10 0 12.9 6.6 20 7.3 14.6 12 16.2 19 10 15.3 3.8 19 5.4 12 0 7.3 7.1 6.6Z' }),
    };
  } catch (e) { shapes = {}; }   // браузер без Path2D — просто бумажки
  return shapes;
}

export default function Confetti({ on }) {
  useEffect(() => {
    if (!on) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const S = makeShapes();
    const base = { spread: 60, startVelocity: 45, zIndex: 50, disableForReducedMotion: true };
    const shot = (x, angle, k = 1) => {
      const o = { ...base, angle, origin: { x, y: 0.75 } };
      confetti({ ...o, particleCount: Math.round(30 * k), shapes: S.ticket ? [S.ticket] : ['square'], colors: PAX, scalar: 1.7 });
      confetti({ ...o, particleCount: Math.round(18 * k), shapes: ['circle'], colors: GOLD, scalar: 1.1 });
      confetti({ ...o, particleCount: Math.round(14 * k), shapes: S.star ? [S.star] : ['circle'], colors: GOLD, scalar: 1.4, flat: false });
    };
    shot(0.1, 60); shot(0.9, 120);
    const t = setTimeout(() => { shot(0.25, 75, 0.7); shot(0.75, 105, 0.7); }, 350);
    return () => clearTimeout(t);
  }, [on]);
  return null;
}
