// Кнопка «На весь экран». Прячется там, где браузер так не умеет (например, Safari на iPhone).
// Сам полный экран и его включение при первом касании — в fullscreen.js.
import { useEffect, useState } from 'react';

import { press } from '../helpers.js';
import { canFull, isFull, toggleFullscreen } from './fullscreen.js';

const doc = typeof document !== 'undefined' ? document : null;
export { toggleFullscreen };

function Icon({ on, size = 22, color = '#4c4a41' }) {
  // четыре уголка: наружу — «развернуть», внутрь — «свернуть»
  const d = on
    ? 'M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5'
    : 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5';
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path d={d} fill="none" stroke={color} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// compact — строка с подписью (для настроек), иначе квадратная кнопка с иконкой
export default function FullscreenButton({ compact = false }) {
  const [on, setOn] = useState(isFull);
  useEffect(() => {
    const upd = () => setOn(isFull());
    doc?.addEventListener('fullscreenchange', upd);
    doc?.addEventListener('webkitfullscreenchange', upd);
    return () => {
      doc?.removeEventListener('fullscreenchange', upd);
      doc?.removeEventListener('webkitfullscreenchange', upd);
    };
  }, []);
  if (!canFull()) return null;
  const label = on ? 'Свернуть' : 'На весь экран';
  if (compact) {
    return (
      <div className="btn btn-light btn-sm" data-fullscreen-button {...press(toggleFullscreen)} title={label} aria-label={label}
        style={{ height: "34px", padding: "0 12px", borderRadius: "11px", font: "800 9.6px/1 Onest" }}>
        <Icon on={on} size={16} />
        {on ? 'СВЕРНУТЬ' : 'ВЕСЬ ЭКРАН'}
      </div>
    );
  }
  return (
    <div className="btn btn-light" data-fullscreen-button {...press(toggleFullscreen)} title={label} aria-label={label}
      style={{ width: "46px", height: "46px", borderRadius: "15px" }}>
      <Icon on={on} />
    </div>
  );
}
