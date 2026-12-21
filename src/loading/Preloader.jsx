// Главный прелоадер: дорога работает полосой загрузки, автобус с заставки едет по ней в такт скачанным байтам.
// На дороге пять остановок с названиями уровней: зажигаются, когда автобус их проезжает.
// Когда всё скачано, автобус уезжает за край экрана, и прелоадер плавно исчезает над игрой.
// Браузер не даёт играть звук, пока человек ни разу не нажал на страницу. Поэтому, если звук
// ещё не разбужен, автобус ждёт на финише с надписью «Нажми, чтобы поехать»: это касание
// будит звук (src/audio/sound.js) и разворачивает игру на весь экран, и музыка заставки
// начинается сразу, как только прелоадер уходит. Если человек уже нажимал во время загрузки
// или браузер сам разрешил звук, ждать не нужно.
import { useEffect, useRef, useState } from 'react';
import assets from 'virtual:asset-manifest';
import { LEVELS } from '../levels/index.js';
import { preloadAssets, fontsReady } from './preload.js';
import './preloader.css';
import Stage from '../ui/stage/Stage.jsx';
import { audioRunning, tryAutoStart } from '../audio/sound.js';
// Тот же автобус, что на заставке игры (public/art/hero-bus.png), уменьшенный до 16 КБ:
// он приходит вместе с кодом прелоадера и виден сразу, ещё до загрузки остального.
import busImg from '../art/hero-bus-small.webp';
// Диски колёс, вырезанные из той же картинки и растянутые в круг: крутятся поверх автобуса.
import wheelRear from '../art/hero-wheel-rear.webp';
import wheelFront from '../art/hero-wheel-front.webp';

const TRACK_X = 40;
const TRACK_W = 764;
const BUS_W = 140;
const BUS_H = Math.round(BUS_W * 362 / 700 * 10) / 10;
// где диски на исходной картинке hero-bus.png (700×362): x, y, ширина, высота
const S = BUS_W / 700;
const WHEELS = [[wheelRear, 90, 252, 52, 67], [wheelFront, 406, 265, 58, 72]];
const WHEEL_R = 48 * S; // радиус колеса вместе с шиной, px: от него зависит скорость вращения
const MIN_TIME = 1.2; // даже из кэша поездка длится не меньше этого, секунды
const FONT_WEIGHT = 40000; // вес шрифтов в полосе, «байт»

// Остановок на дороге пять, а не по одной на каждый уровень: при десяти длинные названия
// налезали друг на друга. Берём первый и последний уровень и три между ними.
const STOP_LEVELS = [0, 2, 4, 7, LEVELS.length - 1];
const STOPS = STOP_LEVELS.map((li, i) => ({ at: (i + 1) / STOP_LEVELS.length, name: LEVELS[li].name.toUpperCase() }));

const PHRASES = [
  [0.25, 'Прогреваем мотор'],
  [0.5, 'Раскладываем дороги'],
  [0.75, 'Собираем пассажиров на остановках'],
  [1, 'Проверяем светофоры'],
];
const phrase = p => (PHRASES.find(([lim]) => p < lim) || [0, 'Поехали!'])[1];
const mb = b => (b / 1048576).toLocaleString('ru-RU', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

// extra: дополнительные шаги загрузки, например код самой игры: [{ weight, promise }].
export default function Preloader({ extra = [], onReady, onGone }) {
  const [view, setView] = useState({ p: 0, off: 0, moving: false, fading: false, waiting: false });
  const [info, setInfo] = useState({ loaded: 0, total: 1, files: 0, totalFiles: assets.length + 1 + extra.length });
  const target = useRef(0);
  const done = useRef(false);
  // нажимали ли на прелоадер: после касания едем, даже если браузер так и не дал звук
  const tapped = useRef(false);
  // автотесты (navigator.webdriver) не ждут касания
  const noWait = typeof navigator !== 'undefined' && !!navigator.webdriver;
  const cb = useRef({ onReady, onGone });
  cb.current = { onReady, onGone };

  // реальная загрузка
  useEffect(() => {
    tryAutoStart();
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
      const waiting = done.current && p >= 0.999 && off === 0 && !noWait && !tapped.current && !audioRunning();
      if (done.current && p >= 0.999 && !waiting) {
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
      setView({ p, off, moving, fading, waiting });
      if (alive) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => { alive = false; cancelAnimationFrame(raf); };
  }, []);

  const { p, off, moving, fading, waiting } = view;
  const front = TRACK_X + p * TRACK_W;
  const angle = ((p * TRACK_W + off) / WHEEL_R) * (180 / Math.PI);
  const pct = Math.round(p * 100);

  return (
    // звук будит общий слушатель нажатий в sound.js; здесь только отмечаем, что касание было
    <div className={'pl-overlay' + (fading ? ' pl-fade' : '') + (waiting ? ' pl-waiting' : '')} onClick={() => { tapped.current = true; }} onKeyDown={() => { tapped.current = true; }}>
      {/* та же вписанная в экран сцена, что у игры (ui/stage/Stage.jsx), чтобы прелоадер стоял ровно на месте игры */}
      <Stage>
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
          <div className={'pl-bus' + (moving ? ' moving' : '')} style={{ transform: `translateX(${front - BUS_W + 8 + off}px)` }}>
            <div className="pl-puff" />
            <div className="pl-puff b" />
            <div className="pl-shadow" />
            <div className="pl-body">
              <img src={busImg} alt="" width={BUS_W} height={BUS_H} draggable="false" />
              {WHEELS.map(([src, x, y, w, h]) => (
                <div key={src} className="pl-wheel" style={{ left: x * S + 'px', top: y * S + 'px', width: w * S + 'px', height: h * S + 'px' }}>
                  <img src={src} alt="" draggable="false" style={{ width: h * S + 'px', height: h * S + 'px', marginLeft: (w - h) / 2 * S + 'px', transform: `scaleX(${w / h}) rotate(${angle}deg)` }} />
                </div>
              ))}
            </div>
          </div>
          <div className="pl-status">
            <span>{phrase(p)}…</span>
            <span>{info.files} из {info.totalFiles} файлов · {mb(info.loaded)} из {mb(info.total)} МБ</span>
          </div>
          {waiting && <button type="button" className="pl-go" autoFocus>▶ Нажми, чтобы поехать</button>}
        </div>
      </Stage>
    </div>
  );
}
