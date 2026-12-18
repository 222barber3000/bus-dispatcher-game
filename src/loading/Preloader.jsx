// Главный прелоадер: дорога работает полосой загрузки, автобус едет по ней в такт скачанным байтам.
// На дороге остановки с названиями уровней: зажигаются, когда автобус их проезжает.
// Когда всё скачано, автобус уезжает за край экрана, и прелоадер плавно исчезает над игрой.
import { useEffect, useRef, useState } from 'react';
import assets from 'virtual:asset-manifest';
import { LEVELS } from '../levels/index.js';
import { preloadAssets, fontsReady } from './preload.js';
import './preloader.css';

const TRACK_X = 40;
const TRACK_W = 764;
const BUS_W = 104;
const WHEEL_R = 7.8; // радиус колеса на экране, px: от него зависит скорость вращения
const MIN_TIME = 1.2; // даже из кэша поездка длится не меньше этого, секунды
const FONT_WEIGHT = 40000; // вес шрифтов в полосе, «байт»

const STOPS = LEVELS.map((l, i) => ({ at: (i + 1) / LEVELS.length, name: l.name.toUpperCase() }));

const PHRASES = [
  [0.25, 'Прогреваем мотор'],
  [0.5, 'Раскладываем дороги'],
  [0.75, 'Собираем пассажиров на остановках'],
  [1, 'Проверяем светофоры'],
];
const phrase = p => (PHRASES.find(([lim]) => p < lim) || [0, 'Поехали!'])[1];
const mb = b => (b / 1048576).toLocaleString('ru-RU', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

function Bus({ angle }) {
  const wheel = cx => (
    <g transform={`rotate(${angle} ${cx} 47)`}>
      <circle cx={cx} cy="47" r="9" fill="#1b241d" />
      <circle cx={cx} cy="47" r="4.2" fill="#c9c2b0" />
      <rect x={cx - 0.9} y="39.5" width="1.8" height="15" rx=".9" fill="#1b241d" opacity=".55" />
      <rect x={cx - 7.5} y="46.1" width="15" height="1.8" rx=".9" fill="#1b241d" opacity=".55" />
    </g>
  );
  return (
    <svg viewBox="0 0 120 57" width={BUS_W} height="49" aria-hidden="true" style={{ display: 'block', overflow: 'visible' }}>
      <path d="M8 4h92c9 0 16 7 17 16l1 20c0 3-2 5-5 5H6c-3 0-5-2-5-5V11c0-4 3-7 7-7z" fill="#f4c430" />
      <path d="M1 34h117v6c0 3-2 5-5 5H6c-3 0-5-2-5-5z" fill="#d9a21b" />
      <rect x="1" y="30" width="117" height="3" fill="#1b241d" opacity=".85" />
      {[8, 25, 42, 59].map(x => <rect key={x} x={x} y="10" width="14" height="14" rx="3" fill="#9fd0ee" stroke="#1b241d" strokeWidth="1.6" />)}
      <rect x="77" y="10" width="13" height="23" rx="2.5" fill="#9fd0ee" stroke="#1b241d" strokeWidth="1.6" />
      <line x1="83.5" y1="10" x2="83.5" y2="33" stroke="#1b241d" strokeWidth="1.2" />
      <path d="M96 10h8c5 0 8.5 4 9.5 9l.5 5H96z" fill="#9fd0ee" stroke="#1b241d" strokeWidth="1.6" strokeLinejoin="round" />
      <rect x="94" y="5.5" width="14" height="3.4" rx="1" fill="#1b241d" />
      <text x="101" y="8.3" textAnchor="middle" fontSize="3.2" fontWeight="800" fill="#f3d27a" fontFamily="Onest, sans-serif">7</text>
      <rect x="113.5" y="33" width="4.5" height="4" rx="1.5" fill="#fff4c2" />
      <rect x="1" y="33" width="3" height="4" rx="1" fill="#d9472b" />
      <path d="M10 10l9 0" stroke="#fff" strokeOpacity=".55" strokeWidth="1.5" strokeLinecap="round" />
      {wheel(27)}
      {wheel(93)}
    </svg>
  );
}

// extra: дополнительные шаги загрузки, например код самой игры: [{ weight, promise }].
export default function Preloader({ extra = [], onReady, onGone }) {
  const [view, setView] = useState({ p: 0, off: 0, moving: false, fading: false });
  const [info, setInfo] = useState({ loaded: 0, total: 1, files: 0, totalFiles: assets.length + 1 + extra.length });
  const target = useRef(0);
  const done = useRef(false);
  const cb = useRef({ onReady, onGone });
  cb.current = { onReady, onGone };

  // реальная загрузка
  useEffect(() => {
    preloadAssets(assets, {
      extra: [{ weight: FONT_WEIGHT, promise: fontsReady() }, ...extra],
      onProgress: s => { target.current = s.ratio; setInfo(s); },
    }).then(() => { target.current = 1; done.current = true; });
  }, []);

  // анимация: автобус догоняет настоящий прогресс плавно, без рывков
  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    let p = 0, off = 0, speed = 0, fading = false, alive = true;
    const tick = now => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const gap = target.current - p;
      if (gap > 0) p += Math.min(gap, Math.max(gap * 4, 0.06) * dt, dt / MIN_TIME);
      let moving = gap > 0.002;
      if (done.current && p >= 0.999) {
        p = 1;
        // всё загружено: автобус разгоняется и уезжает
        speed = Math.min(speed + 2600 * dt, 1400);
        off += speed * dt;
        moving = true;
        if (!fading && off > 120) {
          fading = true;
          cb.current.onReady && cb.current.onReady();
          setTimeout(() => { alive = false; cb.current.onGone && cb.current.onGone(); }, 480);
        }
      }
      setView({ p, off, moving, fading });
      if (alive) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => { alive = false; cancelAnimationFrame(raf); };
  }, []);

  const { p, off, moving, fading } = view;
  const front = TRACK_X + p * TRACK_W;
  const dist = p * TRACK_W + off;
  const angle = (dist / WHEEL_R) * (180 / Math.PI);
  const pct = Math.round(p * 100);

  return (
    <div className={'pl-overlay' + (fading ? ' pl-fade' : '')}>
      {/* те же рамки, что у экрана игры (GameView), чтобы прелоадер стоял ровно на месте игры */}
      <section className="dv-turn">
        <div className="dv-opts">
          <div className="dv-opt">
            <div style={{ padding: '11px', background: '#12140f', borderRadius: '40px', boxShadow: '0 14px 38px rgba(0,0,0,.3)' }}>
              <div className="pl-screen" role="progressbar" aria-label="Загрузка игры" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}>
                <div className="pl-top">
                  <div>
                    <div className="pl-kicker"><i />ДИСПЕТЧЕРСКАЯ · ВЫХОД НА ЛИНИЮ</div>
                    <div className="pl-title">АВТОБУС<br />ВЫЕЗЖАЕТ</div>
                  </div>
                  <div className="pl-pct">{pct}<small>%</small></div>
                </div>
                <div className="pl-land" />
                <div className="pl-track">
                  <div className="pl-fill" style={{ width: Math.max(0, p * TRACK_W) + 'px' }} />
                </div>
                {STOPS.map((s, i) => (
                  <div key={s.name} className={'pl-stop' + (p >= s.at - 0.001 ? ' on' : '') + (i === STOPS.length - 1 ? ' last' : '')} style={{ left: TRACK_X + s.at * TRACK_W - (i === STOPS.length - 1 ? 14 : 0) + 'px' }}>
                    <div className="pole" />
                    <div className="sign">А</div>
                    <div className="label">{s.name}</div>
                  </div>
                ))}
                <div className={'pl-bus' + (moving ? ' moving' : '')} style={{ transform: `translateX(${front - BUS_W + 4 + off}px)` }}>
                  <div className="pl-puff" />
                  <div className="pl-puff b" />
                  <Bus angle={angle} />
                </div>
                <div className="pl-status">
                  <span>{phrase(p)}…</span>
                  <span>{info.files} из {info.totalFiles} файлов · {mb(info.loaded)} из {mb(info.total)} МБ</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
