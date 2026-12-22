// Живость: при выплате монеты вылетают из автобуса и дугой летят в счётчик «МОНЕТЫ» на панели.
// Рисуем поверх страницы (портал в body) в экранных координатах: сцена масштабирована, а так
// не нужно пересчитывать её масштаб. Анимация — Web Animations API, без перерисовок React.
import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { CoinIcon } from '../icons.jsx';

const MAX = 6;        // монет в полёте, сколько бы ни заплатили
const STEP = 70;      // мс между вылетами
const FLY = 650;      // мс одного полёта

export default function CoinFlight({ fly }) {
  // выплата, которая уже была при открытии экрана, не летит
  const host = useRef(null), seen = useRef(fly ? fly.k : null);
  useEffect(() => {
    if (!fly || seen.current === fly.k) return;
    seen.current = fly.k;
    if (!host.current) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const bus = document.querySelector(`[data-bus="1"][data-bus-id="${fly.bus}"] [data-bus-img]`) || document.querySelector('[data-bus-img]');
    const box = document.querySelector('[data-hud-coins]'), scene = document.querySelector('.stage-scene');
    if (!bus || !box || !scene) return;
    const sr = scene.getBoundingClientRect(), s = sr.width / 844;
    const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
    const b = bus.getBoundingClientRect(), t = box.getBoundingClientRect();
    // из тоннеля автобус уже уехал за край — вылетаем с края сцены
    const x0 = clamp(b.left + b.width / 2, sr.left + 12 * s, sr.right - 12 * s), y0 = clamp(b.top + b.height / 2, sr.top + 12 * s, sr.bottom - 12 * s);
    const x1 = t.left + 5.5 * s, y1 = t.top + t.height / 2;
    const n = Math.min(MAX, Math.max(1, Math.round(fly.n / 10)));
    for (let i = 0; i < n; i++) {
      const el = document.createElement('div');
      el.className = 'coin-fly';
      el.style.cssText = `left:${x0}px;top:${y0}px;width:${11 * s}px;height:${11 * s}px;margin:${-5.5 * s}px 0 0 ${-5.5 * s}px`;
      el.appendChild(host.current.firstChild.cloneNode(true));
      document.body.appendChild(el);
      const dx = x1 - x0, dy = y1 - y0, jx = (i % 2 ? 1 : -1) * (8 + i * 5) * s, up = -40 * s;
      const a = el.animate([
        { transform: 'translate(0,0) scale(.6)', opacity: 0 },
        { transform: `translate(${jx}px,${up}px) scale(1.15)`, opacity: 1, offset: 0.25 },
        { transform: `translate(${dx * 0.6 + jx / 2}px,${dy * 0.6 + up}px) scale(1)`, opacity: 1, offset: 0.6 },
        { transform: `translate(${dx}px,${dy}px) scale(.7)`, opacity: 0.9 },
      ], { duration: FLY, delay: i * STEP, easing: 'cubic-bezier(.4,0,.6,1)', fill: 'both' });
      a.onfinish = () => {
        el.remove();
        box.classList.remove('hud-coins-bump');
        void box.offsetWidth;                                    // перезапуск «подпрыгивания» счётчика
        box.classList.add('hud-coins-bump');
      };
    }
  }, [fly && fly.k]);
  // образец монеты для копий (невидимый)
  return createPortal(<div ref={host} style={{ display: 'none' }}><div style={{ width: '100%', height: '100%' }}><CoinIcon size="100%" /></div></div>, document.body);
}
