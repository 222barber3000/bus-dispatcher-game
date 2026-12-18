// Кнопка «На весь экран». Прячется там, где браузер так не умеет (например, Safari на iPhone).
// На телефоне вместе с полным экраном просим держать горизонтальное положение.
import { useEffect, useState } from 'react';

const doc = typeof document !== 'undefined' ? document : null;
const canFull = () => !!doc && !!(doc.fullscreenEnabled || doc.webkitFullscreenEnabled);
const isFull = () => !!doc && !!(doc.fullscreenElement || doc.webkitFullscreenElement);

export function toggleFullscreen() {
  if (!doc) return;
  const el = doc.documentElement;
  if (isFull()) {
    (doc.exitFullscreen || doc.webkitExitFullscreen)?.call(doc);
    return;
  }
  const req = el.requestFullscreen || el.webkitRequestFullscreen;
  const p = req?.call(el, { navigationUI: 'hide' });
  // поворот закрепляется только в полноэкранном режиме и не везде; ошибки не важны
  Promise.resolve(p).then(() => screen.orientation?.lock?.('landscape')).catch(() => {});
}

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
      <div className="btn btn-light btn-sm" onClick={toggleFullscreen} title={label} aria-label={label}
        style={{ height: "34px", padding: "0 12px", borderRadius: "11px", font: "800 9.6px/1 Onest" }}>
        <Icon on={on} size={16} />
        {on ? 'СВЕРНУТЬ' : 'ВЕСЬ ЭКРАН'}
      </div>
    );
  }
  return (
    <div className="btn btn-light" onClick={toggleFullscreen} title={label} aria-label={label}
      style={{ width: "46px", height: "46px", borderRadius: "15px" }}>
      <Icon on={on} />
    </div>
  );
}
