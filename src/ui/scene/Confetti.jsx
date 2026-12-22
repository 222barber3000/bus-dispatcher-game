// Живость: конфетти на экране победы (canvas-confetti, ~10 КБ). Два залпа с боков, цвета пассажиров.
import { useEffect } from 'react';
import confetti from 'canvas-confetti';

const COLORS = ['#e8553f', '#3f7fd8', '#3f9b5c', '#f2c14e', '#8e5bd0'];

export default function Confetti({ on }) {
  useEffect(() => {
    if (!on) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const shot = (x, angle) => confetti({ particleCount: 70, spread: 60, startVelocity: 45, angle, origin: { x, y: 0.75 }, colors: COLORS, zIndex: 50, disableForReducedMotion: true });
    shot(0.1, 60); shot(0.9, 120);
    const t = setTimeout(() => { shot(0.25, 75); shot(0.75, 105); }, 350);
    return () => clearTimeout(t);
  }, [on]);
  return null;
}
