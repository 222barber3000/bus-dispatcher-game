// Дорога между мирами: автобус едет сам, игрок перестраивается влево (вверх) и вправо (вниз).
// Правила и числа — src/game/drive.js. Здесь только кадр за кадром и рисование.
// Управление: кнопки слева, стрелки или W/S на клавиатуре, свайп вверх-вниз,
// нажатие выше или ниже автобуса.
import { useEffect, useRef, useState } from 'react';
import { DRIVE, newDrive, steer, stepDrive, busLaneF, itemX, laneY, metersOf, driveStars } from '../../game/drive.js';
import { play } from '../../audio/sound.js';
import { BackIcon, CoinIcon, Stars, UpIcon, DownIcon, CrashIcon } from '../icons.jsx';
import { show, press } from '../helpers.js';
import SideBus from '../SideBus.jsx';

const W = 844, H = 390, READY_MS = 1100;
const ROAD_SHADOW = 'drop-shadow(5px 3px 1.5px rgba(24,28,34,.38))';
const ROAD_EVERY = 700;   // картинка дороги с обочинами повторяется каждые 700 px (tools/render-city/hero.js)

export default function DriveMode({ g }) {
  if (!g?.driveOpen) return null;
  return <Drive key={g.driveSeed} seed={g.driveSeed} g={g} />;
}

function Drive({ seed, g }) {
  // длина автобуса на дороге — как у выбранной модели на витрине гаража (по ней же считаются удары)
  // длинный автобус сдвигаем вперёд, чтобы хвост не прятался под кнопками слева
  const [d, setD] = useState(() => {
    const busLen = Math.round(DRIVE.busLen * (g.busPic?.w || 1));
    return newDrive(seed, { ...DRIVE, busLen, busX: Math.max(DRIVE.busX, busLen + 76) });
  });
  const [result, setResult] = useState(null);
  const ref = useRef(d), start = useRef(null), swipe = useRef(null);
  ref.current = d;
  const doSteer = dir => { if (ref.current.status === 'play') { const n = steer(ref.current, dir); if (n !== ref.current) play('click'); ref.current = n; setD(n); } };

  // кадры: шаг правил, звуки событий
  useEffect(() => {
    let raf = 0, last = 0;
    const frame = now => {
      if (start.current == null) start.current = now;
      if (now - start.current >= READY_MS && ref.current.status === 'play') {
        const { d: n, events } = stepDrive(ref.current, last ? now - last : 16);
        for (const e of events) {
          if (e === 'coin') play('board');
          if (e === 'hit') play('jam');
        }
        ref.current = n; setD(n);
        if (n.status === 'done') { play('win'); setResult(g.onDriveDone({ hits: n.hits, coins: n.coins })); return; }
        last = now;
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // клавиатура: вверх / W / влево / A — влево по ходу; вниз / S / вправо / D — вправо по ходу
  useEffect(() => {
    const onKey = e => {
      if (['ArrowUp', 'KeyW', 'ArrowLeft', 'KeyA'].includes(e.code)) { e.preventDefault(); doSteer(-1); }
      else if (['ArrowDown', 'KeyS', 'ArrowRight', 'KeyD'].includes(e.code)) { e.preventDefault(); doSteer(1); }
      else if (e.code === 'Escape') g.onDriveExit();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const cfg = d.cfg, lf = busLaneF(d), busY = laneY(lf, cfg);
  const roadH = cfg.laneH * cfg.lanes, toScreen = wx => cfg.busX + (wx - d.x);
  const meters = metersOf(d), pct = Math.min(1, d.x / d.course.end);
  const tilt = Math.max(-14, Math.min(14, (d.lane - lf) * 16));
  const shake = d.flash > 0 ? Math.sin(d.t / 18) * 2.5 : 0;

  // нажатие на дорогу: свайп вверх-вниз или тап выше/ниже автобуса
  const sceneY = e => { const r = e.currentTarget.getBoundingClientRect(); return (e.clientY - r.top) * H / r.height; };
  const onDown = e => { swipe.current = sceneY(e); };
  const onUp = e => {
    if (swipe.current == null) return;
    const y = sceneY(e), dy = y - swipe.current; swipe.current = null;
    if (Math.abs(dy) > 22) doSteer(dy < 0 ? -1 : 1);
    else if (Math.abs(y - busY) > cfg.laneH * 0.35) doSteer(y < busY ? -1 : 1);
  };

  const visible = d.course.items.filter(it => !(it.kind === 'coin' && d.gone[it.id])).map(it => ({ it, sx: toScreen(itemX(d, it)) }))
    .filter(o => o.sx > -120 && o.sx < W + 120);
  const finishX = toScreen(d.course.end);

  return (
    <div data-drive="1" style={{ position: "absolute", inset: "0", zIndex: "14", overflow: "hidden", background: "#a4b873", touchAction: "none", userSelect: "none" }}
      onPointerDown={onDown} onPointerUp={onUp}>
      {/* дорога, тротуары, дома и деревья — одна картинка, едет навстречу */}
      <div style={{ position: "absolute", left: "0", top: "0", width: W + ROAD_EVERY + "px", height: "100%", background: "url(art/drive/road.webp) 0 0/100% 100%", transform: `translateX(${-(d.x % ROAD_EVERY)}px)`, willChange: "transform", pointerEvents: "none" }}></div>
      {/* финиш: клетчатая полоса и арка «Новый мир» */}
      {finishX < W + 60 ? (
        <div style={{ position: "absolute", left: finishX + "px", top: cfg.roadTop - 30 + "px", height: roadH + 60 + "px", width: "18px", pointerEvents: "none" }}>
          <div style={{ position: "absolute", left: "0", top: "30px", width: "18px", height: roadH + "px", background: "repeating-conic-gradient(#1b241d 0 25%,#fff 0 50%) 0 0/12px 12px" }}></div>
          <div style={{ position: "absolute", left: "-66px", top: "0", width: "150px", padding: "5px 0", textTransform: "uppercase", borderRadius: "9px", background: "#3d8fe0", color: "#fff", font: "800 10px/1 Unbounded", textAlign: "center" }}>{show(g.driveTo)}</div>
        </div>
      ) : null}
      {/* ямы, машины, монетки */}
      {visible.map(({ it, sx }) => {
        const y = laneY(it.lane, cfg), hit = d.gone[it.id];
        if (it.kind === 'coin') return <div key={it.id} data-drive-coin="1" style={{ position: "absolute", left: sx - 9 + "px", top: y - 9 + "px" }}><CoinIcon size={18} /></div>;
        if (it.kind === 'hole') return (
          <div key={it.id} data-drive-hole="1" style={{ position: "absolute", left: sx + "px", top: y - 15 + "px", width: it.len + "px", height: "30px", borderRadius: "50%",
            background: "radial-gradient(ellipse at 50% 55%,#1d2024 0 42%,#2e3236 55%,#6a6e70 70%,transparent 72%)", opacity: hit ? 0.55 : 1 }}>
            <div style={{ position: "absolute", left: "8%", top: "12%", width: "84%", height: "76%", borderRadius: "50%", border: "2px dashed rgba(240,200,80,.85)", boxSizing: "border-box" }}></div>
          </div>
        );
        return (
          <div key={it.id} data-drive-car="1" style={{ position: "absolute", left: sx + "px", top: y - 18 + "px", width: it.len + "px", height: "36px" }}>
            <img src={`art/drive/car-${it.tint}.webp`} alt="" draggable="false" style={{ position: "absolute", left: "-5px", top: "-11px", width: "80px", height: "50px", filter: ROAD_SHADOW }} />
          </div>
        );
      })}
      {/* автобус в том же виде, что на карте уровня; кадр 220×90, земля под серединой — (110, 58) */}
      <div data-drive-bus="1" style={{ position: "absolute", left: cfg.busX - cfg.busLen + shake + "px", top: busY - cfg.busW / 2 + "px", width: cfg.busLen + "px", height: cfg.busW + "px",
        transform: `rotate(${tilt}deg)` }}>
        <img src={g.busPic?.top} alt="" draggable="false" style={{ position: "absolute", left: cfg.busLen / 2 - 110 + "px", top: cfg.busW / 2 - 52 + "px", width: "220px", height: "90px", maxWidth: "none",
          filter: [g.busPic?.filter !== 'none' ? g.busPic?.filter : '', ROAD_SHADOW, d.flash > 0 ? "drop-shadow(0 0 5px #e8524a)" : ""].join(' ') }} />
      </div>
      {/* верхняя панель: назад, шкала метров, удары и монеты */}
      <div style={{ position: "absolute", left: "14px", right: "14px", top: "10px", display: "flex", alignItems: "center", gap: "12px" }}
        onPointerDown={e => e.stopPropagation()} onPointerUp={e => e.stopPropagation()}>
        <div className="glass bar-tool" {...press(g.onDriveExit)} aria-label="Назад"><BackIcon size={16} /></div>
        <div data-drive-progress="1" className="glass" style={{ flex: "1", height: "34px", borderRadius: "10px", display: "flex", alignItems: "center", gap: "18px", padding: "0 12px" }}>
          <div style={{ font: "700 8.5px/1 Onest", color: "var(--glass-mute)", letterSpacing: ".12em", textTransform: "uppercase" }}>{show(g.driveFrom)}</div>
          <div style={{ position: "relative", flex: "1", height: "8px", borderRadius: "4px", background: "repeating-linear-gradient(90deg,rgba(246,242,234,.22) 0 8px,transparent 8px 13px)" }}>
            <div style={{ position: "absolute", left: "0", top: "0", bottom: "0", width: pct * 100 + "%", borderRadius: "4px", background: "#e8a33d" }}></div>
            <SideBus pic={g.busPic} width={30} style={{ position: "absolute", left: `calc(${pct * 100}% - ${Math.round(15 * (g.busPic?.w || 1))}px)`, bottom: "-1px" }} />
          </div>
          <div style={{ font: "700 8.5px/1 Onest", color: "var(--glass-ink)", letterSpacing: ".12em", textTransform: "uppercase" }}>{show(g.driveTo)}</div>
          <div data-drive-meters="1" style={{ font: "600 12px/1 Unbounded", minWidth: "74px", textAlign: "right" }}>{meters} / {cfg.meters} м</div>
        </div>
        <div className="glass" style={{ height: "34px", padding: "0 11px", borderRadius: "10px", display: "flex", alignItems: "center", gap: "5px", font: "600 12px/1 Unbounded", color: d.hits ? "#ff9d8f" : undefined }}>
          <CrashIcon size={15} /> {d.hits}
        </div>
        <div className="glass" style={{ height: "34px", padding: "0 11px", borderRadius: "10px", display: "flex", alignItems: "center", gap: "5px", font: "600 12px/1 Unbounded" }}>
          <CoinIcon size={15} /> {d.coins}
        </div>
      </div>
      {/* кнопки перестроения */}
      {d.status === 'play' ? [[-1, UpIcon, cfg.roadTop + 4, 'Влево'], [1, DownIcon, cfg.roadTop + roadH - 50, 'Вправо']].map(([dir, Ico, top, label]) => (
        <div key={dir} className="map-btn" data-drive-steer={dir} aria-label={label}
          onPointerDown={e => { e.stopPropagation(); doSteer(dir); }} onPointerUp={e => e.stopPropagation()}
          style={{ position: "absolute", left: "12px", top: top + "px", width: "46px", height: "46px", display: "grid", placeItems: "center", color: "var(--disc-ink)" }}>
          <Ico size={22} />
        </div>
      )) : null}
      {/* старт и подсказка */}
      {d.t < 2600 && !result ? (
        <div className="glass" style={{ position: "absolute", left: "50%", bottom: "14px", transform: "translateX(-50%)", borderRadius: "10px", padding: "8px 14px", font: "600 11px/1.3 Onest", whiteSpace: "nowrap", pointerEvents: "none" }}>
          {d.t === 0 ? 'Поехали! ' : ''}Объезжай ямы и машины: кнопки слева, стрелки или свайп вверх-вниз
        </div>
      ) : null}
      {result ? <Finish d={d} res={result} g={g} /> : null}
    </div>
  );
}

function Finish({ d, res, g }) {
  const stars = driveStars(d.hits);
  return (
    <div data-drive-result="1" onPointerDown={e => e.stopPropagation()} onPointerUp={e => e.stopPropagation()}
      className="ui-dim" style={{ zIndex: "auto", background: "rgba(27,36,29,.45)" }}>
      <div className="ui-window" style={{ width: "330px", padding: "18px 20px", display: "flex", flexDirection: "column", alignItems: "center", gap: "10px" }}>
        <div style={{ font: "800 18px/1 Unbounded", color: "#1b241d" }}>Дорога пройдена!</div>
        <Stars n={stars} size={30} gap={4} />
        <div style={{ font: "600 11px/1.4 Onest", color: "#6b675c", textAlign: "center" }}>
          {d.hits === 0 ? 'Ни одной ямы и ни одной машины. Чисто!' : 'Ударов: ' + d.hits + '. Без ударов будет три звезды.'}
        </div>
        {res.opened ? <div data-drive-opened="1" style={{ font: "800 12px/1.35 Unbounded", color: "#3f9b5c", textAlign: "center" }}>Открыт новый мир: {show(g.driveTo)}!</div> : null}
        {res.test ? <div style={{ font: "700 10px/1.4 Onest", color: "#8b8677", textAlign: "center" }}>Это тест-драйв: монеты и звёзды за дорогу — после 10‑го уровня мира «{show(g.driveFrom)}».</div>
          : <div style={{ display: "flex", alignItems: "center", gap: "6px", font: "800 13px/1 Unbounded", color: "#22190a" }}><CoinIcon size={17} /> +{res.coins}</div>}
        <div style={{ display: "flex", gap: "9px", alignSelf: "stretch" }}>
          <div className="btn btn-light" {...press(g.onDriveExit)} style={{ flex: "1", height: "40px", borderRadius: "13px", font: "800 10.4px/1 Onest" }}>НА КАРТУ</div>
          <div className="btn btn-light" data-drive-again="1" {...press(g.onDriveAgain)} style={{ flex: "1", height: "40px", borderRadius: "13px", font: "800 10.4px/1 Onest" }}>ЕЩЁ РАЗ</div>
        </div>
        <div className="btn btn-primary" data-drive-enter="1" {...press(g.onDriveEnter)} style={{ alignSelf: "stretch", height: "42px", borderRadius: "13px", font: "800 11px/1 Unbounded", textTransform: "uppercase" }}>В мир «{show(g.driveTo)}»</div>
      </div>
    </div>
  );
}
