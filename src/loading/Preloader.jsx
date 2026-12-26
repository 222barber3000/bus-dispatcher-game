// Главный прелоадер: на пустой площадке по мере загрузки собирается город — дорога, фонари, дома, люди (city.js).
// Последним появляется автобус. Когда всё скачано, он уезжает по дороге, и прелоадер плавно исчезает над игрой.
// Браузер не даёт играть звук, пока человек ни разу не нажал на страницу. Поэтому, если звук
// ещё не разбужен, готовый город ждёт с кнопкой «Нажми, чтобы поехать»: это касание
// будит звук (src/audio/sound.js) и разворачивает игру на весь экран, и музыка заставки
// начинается сразу, как только прелоадер уходит. Если человек уже нажимал во время загрузки
// или браузер сам разрешил звук, ждать не нужно.
import { useEffect, useRef, useState } from 'react';
import assets, { later } from 'virtual:asset-manifest';
import { LEVELS } from '../levels/index.js';
import { worldIndexOf } from '../game/worlds.js';
import { loadUnlocked, loadWorlds } from '../storage/save.js';
import { preloadAssets, fontsReady, imagesReady } from './preload.js';
import './preloader.css';
import Stage from '../ui/stage/Stage.jsx';
import { audioRunning, tryAutoStart } from '../audio/sound.js';
import { CITY_FILES, LAYERS, SLAB, phrase } from './city.js';

const MIN_TIME = 1.8; // даже из кэша город собирается не быстрее этого, секунды
const LAND_TIME = 0.5; // автобус встал на дорогу (анимация pl-drop), и только потом едет, секунды
const FONT_WEIGHT = 40000; // вес шрифтов в полосе, «байт»
const ROAD = [0.79, 0.345]; // куда на экране ведёт дорога: сдвиг на 1 px пути

const place = ([x, y, w, h]) => ({ left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' });

// extra: дополнительные шаги загрузки, например код самой игры: [{ weight, promise }].
export default function Preloader({ extra = [], onReady, onGone }) {
  const [view, setView] = useState({ p: 0, off: 0, fading: false, waiting: false });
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
    // карты Деревни и Мегаполиса: кто уже доехал до этих миров, ждёт их сразу, остальным они докачиваются во время игры
    const far = worldIndexOf(loadUnlocked()) >= 2 || loadWorlds().some(id => id === 'village' || id === 'mega');
    // сначала картинки самого экрана загрузки, чтобы городу было из чего собираться
    imagesReady(CITY_FILES).then(() => preloadAssets(far ? [...assets, ...later] : assets, {
      extra: [{ weight: FONT_WEIGHT, promise: fontsReady() }, ...extra],
      onProgress: s => { target.current = s.ratio; },
    })).then(() => {
      target.current = 1; done.current = true;
      if (!far) preloadAssets(later, { concurrency: 2, decode: () => {} });
    });
  }, []);

  // анимация: полоса догоняет настоящий прогресс плавно, без рывков
  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    let p = 0, off = 0, speed = 0, full = 0, fading = false, alive = true;
    const tick = now => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const gap = target.current - p;
      if (gap > 0) p += Math.min(gap, Math.max(gap * 4, 0.06) * dt, dt / MIN_TIME);
      if (done.current && p >= 0.999) { p = 1; full += dt; }
      const landed = full >= LAND_TIME;
      const waiting = landed && off === 0 && !noWait && !tapped.current && !audioRunning();
      if (landed && !waiting) {
        // всё загружено: автобус разгоняется и уезжает
        speed += 520 * dt;
        off += speed * dt;
        if (!fading && off > 45) {
          fading = true;
          cb.current.onReady && cb.current.onReady();
          setTimeout(() => { alive = false; cb.current.onGone && cb.current.onGone(); }, 480);
        }
      }
      setView({ p, off, fading, waiting });
      if (alive) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => { alive = false; cancelAnimationFrame(raf); };
  }, []);

  const { p, off, fading, waiting } = view;
  const pct = Math.round(p * 100);

  return (
    // звук будит общий слушатель нажатий в sound.js; здесь только отмечаем, что касание было
    <div className={'pl-overlay' + (fading ? ' pl-fade' : '') + (waiting ? ' pl-waiting' : '')} onClick={() => { tapped.current = true; }} onKeyDown={() => { tapped.current = true; }}>
      {/* та же вписанная в экран сцена, что у игры (ui/stage/Stage.jsx), чтобы прелоадер стоял ровно на месте игры */}
      <Stage>
        <div className="pl-screen" role="progressbar" aria-label="Загрузка игры" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}>
          <img className="pl-part" src={SLAB.src} alt="" draggable="false" style={place(SLAB.box)} />
          {LAYERS.map(({ part, kind, at, src, box }) => (
            <img key={part + kind} className={`pl-part pl-${kind}` + (p >= at ? ' on' : '')} src={src} alt="" draggable="false"
              style={{ ...place(box), ...(part === 'bus' && off > 0 ? { translate: `${off * ROAD[0]}px ${off * ROAD[1]}px`, opacity: Math.max(0, 1 - Math.max(0, off - 60) / 50) } : null) }} />
          ))}
          <div className="pl-title">СОБИРАЕМ<br />ГОРОД</div>
          <div className="pl-pct">{pct}<small>%</small></div>
          <div className="pl-bar"><i style={{ width: p * 100 + '%' }} /></div>
          <div className="pl-status">{phrase(p)}</div>
          {waiting && <button type="button" className="pl-go" autoFocus>Нажми, чтобы поехать</button>}
        </div>
      </Stage>
    </div>
  );
}
