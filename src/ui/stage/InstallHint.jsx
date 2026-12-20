// Окно «Добавьте игру на экран Домой». Появляется на телефоне и планшете сразу после загрузки,
// поверх заставки. Когда и кому показывать — в install.js.
import { useEffect, useState } from 'react';
import { installKind, shouldShowInstall, closeInstall, runInstallPrompt, subscribe } from './install.js';

const DELAY = 700; // мс: даём прелоадеру растаять, чтобы окно не появилось под ним

// значок «Поделиться» Safari: квадрат со стрелкой вверх
const ShareIcon = () => (
  <svg width="15" height="17" viewBox="0 0 15 17" aria-hidden="true" style={{ verticalAlign: '-3px' }}>
    <path d="M7.5 1v10M4 4.3 7.5 1 11 4.3" fill="none" stroke="#2f6fd6" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M5 7H2.6v8.4h9.8V7H10" fill="none" stroke="#2f6fd6" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
// пункт «На экран Домой»: квадрат с плюсом
const AddIcon = () => (
  <svg width="15" height="15" viewBox="0 0 15 15" aria-hidden="true" style={{ verticalAlign: '-3px' }}>
    <rect x="1" y="1" width="13" height="13" rx="3" fill="none" stroke="#1b241d" strokeWidth="1.7" />
    <path d="M7.5 4.3v6.4M4.3 7.5h6.4" stroke="#1b241d" strokeWidth="1.7" strokeLinecap="round" />
  </svg>
);
// меню браузера на Android: три точки
const DotsIcon = () => (
  <svg width="6" height="15" viewBox="0 0 6 15" aria-hidden="true" style={{ verticalAlign: '-3px' }}>
    <circle cx="3" cy="2.3" r="1.7" fill="#1b241d" /><circle cx="3" cy="7.5" r="1.7" fill="#1b241d" /><circle cx="3" cy="12.7" r="1.7" fill="#1b241d" />
  </svg>
);

const Step = ({ n, children }) => (
  <div className="ih-step"><span className="ih-n">{n}</span><span>{children}</span></div>
);

export default function InstallHint() {
  const [open, setOpen] = useState(false);
  const [kind, setKind] = useState(installKind);
  useEffect(() => {
    if (!shouldShowInstall()) return undefined;
    const off = subscribe(() => setKind(installKind()));
    const t = setTimeout(() => { setKind(installKind()); setOpen(true); }, DELAY);
    return () => { clearTimeout(t); off(); };
  }, []);
  if (!open || !kind) return null;

  const later = () => { closeInstall(); setOpen(false); };
  const install = async () => {
    const ok = await runInstallPrompt();
    if (ok) setOpen(false);
  };

  return (
    <div className="ih-back" onClick={later}>
      <div className="ih-card" role="dialog" aria-label="Добавить игру на экран «Домой»" onClick={e => e.stopPropagation()}>
        <img className="ih-icon" src="icons/icon-192.png" alt="" width="64" height="64" draggable="false" />
        <div className="ih-body">
          <div className="ih-title">Добавьте игру на экран «Домой»</div>
          <div className="ih-text">Она будет открываться одним касанием, сразу на весь экран и без панелей браузера.</div>
          {kind === 'ios' && (
            <div className="ih-steps">
              <Step n="1">Нажмите <b>«Поделиться»</b> <ShareIcon /> в панели Safari (если его не видно, он в меню <b>•••</b>)</Step>
              <Step n="2">Выберите <b>«На экран Домой»</b> <AddIcon /> и нажмите <b>«Добавить»</b></Step>
            </div>
          )}
          {kind === 'android' && (
            <div className="ih-steps">
              <Step n="1">Откройте меню браузера <DotsIcon /> вверху или внизу экрана</Step>
              <Step n="2">Выберите <b>«Добавить на главный экран»</b> или <b>«Установить приложение»</b></Step>
            </div>
          )}
          <div className="ih-btns">
            {kind === 'prompt' ? (
              <div className="btn btn-primary" onClick={install} style={{ height: '38px', padding: '0 22px', borderRadius: '12px', font: '800 11.2px/1 Onest' }}>УСТАНОВИТЬ</div>
            ) : (
              <div className="btn btn-primary" onClick={later} style={{ height: '38px', padding: '0 22px', borderRadius: '12px', font: '800 11.2px/1 Onest' }}>ПОНЯТНО</div>
            )}
            <div className="btn btn-light" onClick={later} style={{ height: '38px', padding: '0 18px', borderRadius: '12px', font: '800 11.2px/1 Onest' }}>НЕ СЕЙЧАС</div>
          </div>
        </div>
      </div>
    </div>
  );
}
