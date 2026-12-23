// Автобусы на маршруте.
import { Fragment } from 'react';
import { show, str, each } from '../helpers.js';
import { HeadBeam, HeadLamps } from './NightLights.jsx';
import { REAR_PART, FRONT_PART } from '../../game/artic.js';
import { bandClip } from '../../game/colors.js';

export default function Buses({ g }) {
  return (
    <>
      {/* новые картинки (src/game/busArt.js): тень одна на весь слой, поэтому всегда падает вниз вправо и не крутится вместе с автобусом */}
      <div data-bus-layer="1" style={{ position: "absolute", left: "0", top: "0", width: "0", height: "0", filter: g?.buses?.[0]?.busArt && g?.buses?.[0]?.shadowOp ? "drop-shadow(1.6px 2.2px 1.3px rgba(30,40,25,.4))" : undefined }}>
        {each(g?.buses).map((b, i8) => (
          <Fragment key={b?.id ?? i8}>
            <div data-bus="1" data-bus-id={b?.id ?? 0} data-life={b?.busArt ? str(b?.path) : undefined} onClick={b?.onPick} style={{ cursor: b?.onPick ? "pointer" : undefined, position: "absolute", left: "0", top: "0", width: "0", height: "0", offsetPath: `path('${str(b?.path)}')`, offsetRotate: "auto", offsetDistance: b?.dist }}>
              {g?.nightOn ? <HeadBeam front={12} /> : null}
              <div style={{ position: "absolute", left: "-15px", top: "-7px", width: "30px", height: "14px", background: "rgba(30,45,25,.28)", borderRadius: "7px", filter: "blur(3px)", opacity: b?.busArt ? 0 : b?.shadowOp }}></div>
              <div data-bus-sway="1" style={{ position: "absolute", left: "0", top: "0" }}>
                <BusBody b={b} half={b?.artic ? "front" : null} />
                {b?.busArt ? <BusLights b={b} /> : null}
              </div>
              {/* ночью: фары и габариты (нос автобуса — в точке 12 px, хвост — в 12 − длина) */}
              {g?.nightOn ? <HeadLamps front={12} rear={12 - (parseFloat(b?.busW) || 34)} half={6} /> : null}
            </div>
            {/* гармошка: заднюю секцию на шарнире и гофру между секциями каждый кадр ставит GameLogic (game/artic.js) */}
            {b?.artic ? (
              <svg data-bellows="1" data-bus-id={b?.id ?? 0} data-path={str(b?.path)} data-wv={b?.wv} data-h={b?.hv} style={{ position: "absolute", left: "0", top: "0", width: "1px", height: "1px", overflow: "visible", pointerEvents: "none" }}>
                <polygon fill="#3a3c3e" />
                <path stroke="#6a6d70" strokeWidth="0.9" fill="none" />
                <path stroke="#1f2122" strokeWidth="1.1" fill="none" />
              </svg>
            ) : null}
            {b?.artic ? (
              <div data-bus-rear="1" data-bus-id={b?.id ?? 0} onClick={b?.onPick} style={{ position: "absolute", left: "0", top: "0", width: "0", height: "0", visibility: "hidden" }}>
                <BusBody b={b} half="rear" />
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
            <div style={{ position: "absolute", left: "-21px", top: "-34px", width: "42px", height: "16px", opacity: b?.gaugeOp, transition: "opacity .2s", display: "flex", alignItems: "center", justifyContent: "center", gap: "3px", background: "#1b241d", borderRadius: "8px", boxShadow: "0 2px 4px rgba(0,0,0,.35)" }}>
              <div style={{ width: "5px", height: "8px", borderRadius: "2px", background: b?.gaugeFill }}></div>
              <div style={{ font: "800 9px/1 Unbounded", color: "#fff", letterSpacing: "-.02em" }}>
                {show(b?.load)}
              </div>
            </div>
          </div>
        </Fragment>
      ))}
    </>
  );
}

// кузов: картинка, покраска поверх и кадр с открытой дверью. half — половина гармошки:
// "front" — передняя (справа от сцепки), "rear" — задняя, сдвинутая на полкорпуса вперёд к своей точке пути
function BusBody({ b, half }) {
  const clip = half === 'front' ? 'inset(-20% 0 -20% 50%)' : half === 'rear' ? `inset(-20% ${100 - REAR_PART * 100}% -20% 0)` : undefined;
  const left = half === 'rear' ? (parseFloat(b?.busL) + parseFloat(b?.artic)) + 'px' : (b?.busL ?? '-22px');
  // «Цветной кузов»: части других цветов — та же картинка автобуса в другом цвете, обрезанная по своей части
  const bands = each(b?.bands).map(x => ({ ...x, clip: half === 'front' ? bandClip(x, FRONT_PART, 1) : half === 'rear' ? bandClip(x, 0, REAR_PART) : bandClip(x) })).filter(x => x.clip);
  const rot = half ? 'none' : `rotate(${str(b?.tdRot)})`;
  return (
    <>
      <img src={b?.img} data-bus-img={half === 'rear' ? undefined : '1'} style={{ position: "absolute", left, top: b?.busT ?? "-8px", width: b?.busW ?? "34px", height: b?.busH ?? "16.6px", filter: b?.paintFilter, transform: rot, clipPath: clip }} />
      {b?.paintOverlay ? (
        <div data-bus-paint="1" style={{ position: "absolute", left, top: b?.busT ?? "-8px", width: b?.busW ?? "34px", height: b?.busH ?? "16.6px", background: b.paintOverlay, WebkitMaskImage: `url(${b.img})`, maskImage: `url(${b.img})`, WebkitMaskSize: "100% 100%", maskSize: "100% 100%", transform: rot, clipPath: clip, pointerEvents: "none" }}></div>
      ) : null}
      {bands.map(x => (
        <img key={x.c} src={x.img} data-bus-band={x.c} style={{ position: "absolute", left, top: b?.busT ?? "-8px", width: b?.busW ?? "34px", height: b?.busH ?? "16.6px", transform: rot, clipPath: x.clip, pointerEvents: "none" }} />
      ))}
      <img src={b?.imgOpen} style={{ position: "absolute", left, top: b?.busT ?? "-8px", width: b?.busW ?? "34px", height: b?.busOpenH ?? "17.6px", opacity: b?.doorOpen, filter: b?.paintFilter, transition: "opacity .2s ease", transform: rot, clipPath: clip }} />
      {bands.map(x => (
        <img key={x.c} src={x.imgOpen} style={{ position: "absolute", left, top: b?.busT ?? "-8px", width: b?.busW ?? "34px", height: b?.busOpenH ?? "17.6px", opacity: b?.doorOpen, transition: "opacity .2s ease", transform: rot, clipPath: x.clip, pointerEvents: "none" }} />
      ))}
    </>
  );
}

// стоп-сигналы и поворотники; яркость каждый кадр ставит game/busLife.js.
// Нос автобуса — в точке 12 px, хвост — в 12 − длина; у гармошки задние огни на задней секции не рисуем.
function BusLights({ b }) {
  const len = parseFloat(b?.busW) || 44, half = (parseFloat(b?.busH) || 16) * 0.36;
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
