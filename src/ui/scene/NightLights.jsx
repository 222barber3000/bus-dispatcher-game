// Ночные огни (map.night): горящие окна домов и световые пятна фонарей на дороге.
// Рисуются в MapLayer поверх ночного и дождевого слоя, но под машинами, автобусами и людьми.
// Фары машин и автобусов — в Traffic.jsx и Buses.jsx (HeadBeam и HeadLamps ниже).
import { Fragment } from 'react';
import { str, each } from '../helpers.js';
import { LAMP_ART } from '../../game/lampArt.js';

const LAMP = LAMP_ART.single;

export default function NightLights({ g }) {
  if (!g?.nightOn) return null;
  return (
    <>
      {/* окна: тёплый свет поверх стёкол (картинки art/kit/lit/, см. tools/night-windows.py) */}
      {each(g?.litWindows).map((w, i) => (
        <img key={'w' + i} data-night-window="1" src={w.img} alt="" style={{ position: "absolute", left: `${str(w.x)}px`, top: `${str(w.y)}px`, width: `${str(w.w)}px`, height: `${str(w.h)}px`, pointerEvents: "none", opacity: w.op, filter: "drop-shadow(0 0 2px rgba(255,196,96,.95)) drop-shadow(0 0 5px rgba(255,170,70,.6))" }} />
      ))}
      {/* фонари: пятно света на асфальте и сам фонарь — светящаяся точка */}
      {each(g?.lamps).map((l, i) => (
        <Fragment key={'l' + i}>
          <div data-night-lamp="1" style={{ position: "absolute", left: `${str(l.x - 42)}px`, top: `${str(l.y - 42)}px`, width: "84px", height: "84px", borderRadius: "50%", pointerEvents: "none",
            background: "radial-gradient(circle, rgba(255,214,140,.6) 0%, rgba(255,200,120,.3) 38%, rgba(255,190,110,0) 70%)", mixBlendMode: "screen",
            animation: l.flicker ? "lampflicker 7s steps(1) infinite" : "none" }}></div>
          {/* сам фонарь (art/kit/lamp_single_on.webp, tools/make-lamps.py): плафон — в точке [x, y], основание ниже */}
          <img data-lamp="1" src="art/kit/lamp_single_on.webp" alt="" style={{ position: "absolute", left: `${str(l.x - LAMP.w / 2)}px`, top: `${str(l.y - LAMP.w / 2)}px`,
            width: `${LAMP.w}px`, height: `${LAMP.h}px`, pointerEvents: "none", filter: "drop-shadow(0 0 3px rgba(255,214,140,.9))",
            animation: l.flicker ? "lampflicker 7s steps(1) infinite" : "none" }} />
        </Fragment>
      ))}
    </>
  );
}

// Фары: световой конус впереди и красные габариты сзади. Рисуется внутри повёрнутой машины
// или автобуса: нос смотрит вправо (+x), front — координата носа, rear — хвоста.
// HeadBeam рисуется под кузовом (конус выходит из-под носа), HeadLamps — поверх кузова.
export function HeadBeam({ front }) {
  return (
      <div data-headlights="1" style={{ position: "absolute", left: `${front - 1}px`, top: "-11px", width: "50px", height: "22px", pointerEvents: "none", mixBlendMode: "screen",
        background: "radial-gradient(ellipse 100% 60% at 0% 50%, rgba(255,244,200,.75) 0%, rgba(255,236,180,.35) 45%, rgba(255,230,170,0) 100%)",
        clipPath: "polygon(0 32%, 100% 0, 100% 100%, 0 68%)" }}></div>
  );
}

export function HeadLamps({ front, rear, half = 5 }) {
  return (
    <>
      <div style={{ position: "absolute", left: `${front - 2.5}px`, top: `${-half - 0.5}px`, width: "3px", height: "3px", borderRadius: "50%", background: "#fffbe8", boxShadow: "0 0 3px 1px rgba(255,244,200,.9)", pointerEvents: "none" }}></div>
      <div style={{ position: "absolute", left: `${front - 2.5}px`, top: `${half - 2.5}px`, width: "3px", height: "3px", borderRadius: "50%", background: "#fffbe8", boxShadow: "0 0 3px 1px rgba(255,244,200,.9)", pointerEvents: "none" }}></div>
      <div style={{ position: "absolute", left: `${rear - 0.5}px`, top: `${-half}px`, width: "2px", height: "2.5px", borderRadius: "1px", background: "#ff4a3a", boxShadow: "0 0 3px 1px rgba(255,60,40,.7)", pointerEvents: "none" }}></div>
      <div style={{ position: "absolute", left: `${rear - 0.5}px`, top: `${half - 2.5}px`, width: "2px", height: "2.5px", borderRadius: "1px", background: "#ff4a3a", boxShadow: "0 0 3px 1px rgba(255,60,40,.7)", pointerEvents: "none" }}></div>
    </>
  );
}
