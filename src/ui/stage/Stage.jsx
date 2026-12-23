// Сцена игры, вписанная в экран. Внутри игра всегда рисуется в размере 844×390,
// а снаружи её целиком увеличиваем или уменьшаем под окно (как режим FIT в игровых движках).
// Свободные полоски по краям заливаются фоном страницы. Нажатия работают как обычно,
// потому что все кнопки — обычные элементы страницы, и браузер сам пересчитывает координаты.
import { useLayoutEffect, useRef, useState } from 'react';
import './stage.css';

// Safari на iPhone и iPad разрешает щипком увеличить страницу, даже когда это запрещено в viewport;
// в игре это только мешает, поэтому жест отключаем.
if (typeof document !== 'undefined') document.addEventListener('gesturestart', e => e.preventDefault());

export const SCENE_W = 844;
export const SCENE_H = 390;

// во сколько раз можно увеличить сцену, чтобы она целиком влезла в коробку w×h
export function fitScale(w, h) {
  if (!(w > 0 && h > 0)) return 1;
  return Math.min(w / SCENE_W, h / SCENE_H);
}

export default function Stage({ children, sceneClass = '', sceneStyle }) {
  const ref = useRef(null);
  const [s, setS] = useState(1);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    // размер берём у самой коробки: так учитываются вырезы экрана и отступы из stage.css
    const measure = () => {
      const cs = getComputedStyle(el);
      const w = el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      const h = el.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
      const next = fitScale(w, h);
      setS(prev => (Math.abs(prev - next) < 0.001 ? prev : next));
    };
    measure();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    ro?.observe(el);
    window.addEventListener('resize', measure);
    window.addEventListener('orientationchange', measure);
    window.visualViewport?.addEventListener('resize', measure);
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', measure);
      window.removeEventListener('orientationchange', measure);
      window.visualViewport?.removeEventListener('resize', measure);
    };
  }, []);
  return (
    <div className="stage" ref={ref}>
      {/* внешняя коробка занимает уже увеличенный размер, чтобы сцена стояла ровно по центру */}
      <div className="stage-box" style={{ width: SCENE_W * s + 'px', height: SCENE_H * s + 'px' }}>
        <div className={'stage-scene ' + (s < 1 ? 'scene-small ' : '') + sceneClass} style={{ ...sceneStyle, '--s': s, transform: `scale(${s})` }}>
          {children}
        </div>
      </div>
    </div>
  );
}
