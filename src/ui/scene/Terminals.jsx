// Цветные конечные у выездов с карты: табличка цвета, пассажир этого цвета и стрелка к выезду.
// Конечная, куда едет текущий автобус (его цвет), пульсирует. Вид как у кнопок игры (docs/style.md, правило 7):
// шрифт Unbounded и «объём снизу».
import { Fragment } from 'react';
import { each } from '../helpers.js';

const ARROW = { up: '-90deg', right: '0deg', down: '90deg', left: '180deg' };

// таблички у правого края прижаты к нему: широкая (на два цвета) иначе не помещается на карту
const EDGE_X = 780;

export default function Terminals({ g }) {
  return (
    <>
      {each(g?.terminals).map((t, i) => (
        <Fragment key={i}>
          <div data-terminal={t.id} style={{ position: "absolute", ...(t.x > EDGE_X ? { right: "4px", transform: "translateY(-50%)" } : { left: `${t.x}px`, transform: "translate(-50%,-50%)" }), top: `${t.y}px`, zIndex: "5", pointerEvents: "none" }}>
            {t.on ? <div style={{ position: "absolute", inset: "-4px", borderRadius: "9px", border: `2px solid ${t.hex}`, animation: "tutring 1.3s ease-out infinite" }}></div> : null}
            <div style={{ position: "relative", display: "flex", alignItems: "center", gap: "2px", height: "17px", padding: "0 4px 0 2px", borderRadius: "6px", background: t.bg || t.hex, border: "1.5px solid #fff", boxShadow: "0 2px 0 rgba(20,30,20,.35), 0 3px 6px rgba(20,30,20,.35)" }}>
              {each(t.imgs || [t.img]).map((img, k) => (
                <div key={k} style={{ width: "11px", height: "11px", borderRadius: "50%", background: "#fff", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <div data-icon="1" style={{ width: "9px", height: "9px", backgroundImage: img, backgroundSize: "contain", backgroundRepeat: "no-repeat", backgroundPosition: "center" }}></div>
                </div>
              ))}
              <div style={{ font: "800 6px/1 Unbounded", letterSpacing: ".03em", color: t.ink }}>КОНЕЧНАЯ</div>
              <svg viewBox="0 0 8 8" style={{ width: "7px", height: "7px", transform: `rotate(${ARROW[t.arrow] || '0deg'})` }}>
                <path d="M1 1 L7 4 L1 7 Z" fill={t.ink} />
              </svg>
            </div>
          </div>
        </Fragment>
      ))}
    </>
  );
}
