// Автобусы на маршруте.
import { Fragment } from 'react';
import { show, str, each } from '../helpers.js';
import { HeadBeam, HeadLamps } from './NightLights.jsx';
import { REAR_PART, FRONT_PART } from '../../game/artic.js';
import { CELL, COLS, ROWS, DROP, ROOF } from '../../game/busSprite.js';

export default function Buses({ g }) {
  return (
    <>
      {/* тень одна на весь слой, поэтому всегда падает вправо, как у домов, и не крутится вместе с автобусом */}
      <div data-bus-layer="1" style={{ position: "absolute", left: "0", top: "0", width: "0", height: "0", filter: g?.buses?.[0]?.shadowOp ? "drop-shadow(4px -1px 1.4px rgba(20,28,40,.42))" : undefined }}>
        {each(g?.buses).map((b, i8) => (
          <Fragment key={b?.id ?? i8}>
            <div data-bus="1" data-bus-id={b?.id ?? 0} data-life={str(b?.path)} onClick={b?.onPick} style={{ cursor: b?.onPick ? "pointer" : undefined, zIndex: b?.artic ? "1" : undefined, position: "absolute", left: "0", top: "0", width: "0", height: "0", offsetPath: `path('${str(b?.path)}')`, offsetRotate: "auto", offsetDistance: b?.dist }}>
              {g?.nightOn ? <HeadBeam front={12} /> : null}
              <div data-bus-sway="1" style={{ position: "absolute", left: "0", top: "0" }}>
                <SpinBody b={b} part={b?.artic ? "f" : undefined} />
                {/* нажимаем на кузов, а не на весь кадр: рядом кнопки развилок */}
                <div data-bus-hit="1" style={{ position: "absolute", left: `${12 - b.wv}px`, top: "-11px", width: `${b.wv}px`, height: "20px" }}></div>
                <div data-lift={3}><BusLights b={b} /></div>
              </div>
              {/* ночью: фары и габариты (нос автобуса — в точке 12 px, хвост — в 12 − длина) */}
              {g?.nightOn ? <HeadLamps front={12} rear={12 - b.wv} half={6} /> : null}
            </div>
            {/* гармошка: заднюю секцию на шарнире и гофру между секциями каждый кадр ставит GameLogic (game/artic.js) */}
            {b?.artic ? (
              <svg data-bellows="1" data-bus-id={b?.id ?? 0} data-path={str(b?.path)} data-wv={b?.wv} data-h={15.5} style={{ position: "absolute", left: "0", top: "0", zIndex: "1", width: "1px", height: "1px", overflow: "visible", pointerEvents: "none" }}>
                <path fill="#2b2e31" />
                <polygon fill="#4a4e52" />
                <path stroke="#2b2e31" strokeWidth="1" fill="none" />
              </svg>
            ) : null}
            {b?.artic ? (
              <div data-bus-rear="1" data-bus-id={b?.id ?? 0} style={{ position: "absolute", left: "0", top: "0", width: "0", height: "0", visibility: "hidden", pointerEvents: "none" }}>
                <SpinBody b={b} part="r" />
              </div>
            ) : null}
          </Fragment>
        ))}
      </div>
      {each(g?.buses).map((b, i8) => (
        <Fragment key={b?.id ?? i8}>
          <div data-bus="1" data-bus-id={b?.id ?? 0} style={{ position: "absolute", left: "0", top: "0", width: "0", height: "0", offsetPath: `path('${str(b?.path)}')`, offsetRotate: "0deg", offsetDistance: b?.dist }}>
            {b?.waitMark ? (
              <div data-bus-wait="1" onClick={b?.onPick} style={{ position: "absolute", left: "-37px", top: "-34px", width: "14px", height: "14px", borderRadius: "50%", background: "#f2c14e", border: "1.5px solid #1b241d", font: "800 9px/12px Unbounded", color: "#1b241d", textAlign: "center", cursor: "pointer", animation: "dangerpulse 1.2s ease-in-out infinite alternate" }}>…</div>
            ) : null}
            <div style={{ position: "absolute", left: "-21px", top: b?.model === "dd" ? "-39px" : "-34px", width: "42px", height: "16px", opacity: b?.gaugeOp, transition: "opacity .2s", display: "flex", alignItems: "center", justifyContent: "center", gap: "3px", background: "var(--glass)", borderRadius: "8px", boxShadow: "0 2px 5px rgba(15,20,25,.3)" }}>
              <div style={{ width: "6px", height: "6px", borderRadius: "50%", background: b?.gaugeFill }}></div>
              <div style={{ font: "700 9px/1 Onest", color: "#fff" }}>
                {show(b?.load)}
              </div>
            </div>
          </div>
        </Fragment>
      ))}
    </>
  );
}

// объёмный автобус (game/busSprite.js): кадр листа под нужным углом. Угол, кадр и обрезку частей каждый кадр ставит spinBus.
// part — секция гармошки: 'f' — передняя половина, 'r' — задняя, на своём шарнире; у остальных кузов один
const SHEET = { position: "absolute", left: `${-CELL / 2}px`, top: `${-CELL / 2 - DROP}px`, width: `${CELL}px`, height: `${CELL}px`, backgroundSize: `${CELL * COLS}px ${CELL * ROWS}px`, backgroundRepeat: "no-repeat", pointerEvents: "none" };
const PARTS = { f: [FRONT_PART, 1], r: [0, REAR_PART] };
function SpinBody({ b, part }) {
  const [lo, hi] = PARTS[part] || [0, 1], len = (hi - lo) * b.wv, roof = ROOF[b.model];
  // середина кузова: нос в точке 12 px; задняя секция начинается от середины автобуса (так её ставит articulate)
  const mid = part === 'r' ? 12 - b.wv / 2 + len / 2 : 12 - len / 2;
  const url = c => `url(art/spin/${b.model}${part || ''}-${c}.webp)`;
  // «Цветной кузов»: части других цветов в долях этой секции
  const bands = each(b?.bands).map(x => ({ c: x.c, from: (Math.max(x.from, lo) - lo) / (hi - lo), to: (Math.min(x.to, hi) - lo) / (hi - lo) })).filter(x => x.to - x.from > 0.001);
  const key = [...bands.map(x => x.c + x.from), b?.tdRot, b?.paintOverlay ? 1 : 0, b?.mark].join();
  const layer = (x, open) => (
    <div key={(x?.c || 'main') + (open ? '-open' : '')} data-bus-img={x || open || part === 'r' ? undefined : '1'} data-bus-band={x && !open ? x.c : undefined} data-from={x?.from} data-to={x?.to}
      style={{ ...SHEET, backgroundImage: url(x ? x.c : b.color), backgroundPosition: open ? 'var(--o)' : 'var(--f)', filter: x ? undefined : b?.paintFilter, ...(open ? { opacity: b?.doorOpen, transition: "opacity .2s ease" } : {}) }}></div>
  );
  return (
    <>
      <div data-bus-spin="1" data-turn={parseFloat(b?.tdRot) || 0} data-key={key} data-len={len} style={{ position: "absolute", left: `${mid}px`, top: "0", width: "0", height: "0" }}>
        {layer(null, false)}{bands.map(x => layer(x, false))}
        {layer(null, true)}{bands.map(x => layer(x, true))}
        {b?.mark && part !== 'r' ? <svg data-bus-mark="1" viewBox="-6 -6 12 12" style={{ position: "absolute", left: "-6px", top: `${-roof - 6}px`, width: "12px", height: "12px", pointerEvents: "none" }}><path d={MARKS[b.mark]} fill="#fff" stroke="#1b241d" strokeWidth="1.3" strokeLinejoin="round" /></svg> : null}
      </div>
      {/* рисунок покраски лежит на крыше */}
      {b?.paintOverlay ? <div data-lift={roof} style={{ position: "absolute", left: `${mid}px`, top: "0", width: "0", height: "0" }}>
        <div data-bus-paint="1" style={{ position: "absolute", left: `${-len / 2}px`, top: "-6px", width: `${len}px`, height: "12px", overflow: "hidden", pointerEvents: "none" }}>
          <div style={{ position: "absolute", left: `${-lo * b.wv}px`, top: "0", width: `${b.wv}px`, height: "12px", background: b.paintOverlay }}></div>
        </div></div> : null}
    </>
  );
}
// фигуры режима «Значки цветов» (colors.js, PALETTE.shape) на крыше автобуса
const MARKS = { circle: "M4 0A4 4 0 1 1-4 0A4 4 0 1 1 4 0Z", triangle: "M0-4.6L4 2.4L-4 2.4Z", square: "M-3.4-3.4H3.4V3.4H-3.4Z", diamond: "M0-4.4L4.4 0L0 4.4L-4.4 0Z", star: "M0-4.6L1.3-1.6L4.5-1.4L2.1.7L2.9 3.9L0 2.2L-2.9 3.9L-2.1.7L-4.5-1.4L-1.3-1.6Z" };

// стоп-сигналы и поворотники; яркость каждый кадр ставит game/busLife.js.
// Нос автобуса — в точке 12 px, хвост — в 12 − длина; у гармошки задние огни на задней секции не рисуем.
function BusLights({ b }) {
  const len = b.wv, half = 5.6;
  const rear = 12 - len + 1.5, front = 10;
  const dot = (x, y, color, glow, attrs) => (
    <div {...attrs} style={{ position: "absolute", left: `${x - 1.2}px`, top: `${y - 1.2}px`, width: "2.4px", height: "2.4px", borderRadius: "50%", background: color, boxShadow: `0 0 3px 1px ${glow}`, opacity: 0, pointerEvents: "none" }}></div>
  );
  return (
    <>
      {!b?.artic ? dot(rear, -half, "#ff5a44", "rgba(255,70,50,.8)", { "data-brake": "1" }) : null}
      {!b?.artic ? dot(rear, half, "#ff5a44", "rgba(255,70,50,.8)", { "data-brake": "1" }) : null}
      {dot(front, -half - 0.6, "#ffb43a", "rgba(255,170,40,.9)", { "data-blink": "-1" })}
      {dot(front, half + 0.6, "#ffb43a", "rgba(255,170,40,.9)", { "data-blink": "1" })}
      {!b?.artic ? dot(rear, -half - 0.6, "#ffb43a", "rgba(255,170,40,.9)", { "data-blink": "-1" }) : null}
      {!b?.artic ? dot(rear, half + 0.6, "#ffb43a", "rgba(255,170,40,.9)", { "data-blink": "1" }) : null}
    </>
  );
}
