// Цветные конечные у выездов с карты: тёмная табличка и квадрат цвета со стрелкой к выезду (два цвета — два квадрата).
// Конечная, куда едет текущий автобус (его цвет), пульсирует.
import '../hud.css';
import { Fragment } from 'react';
import { each } from '../helpers.js';

const ARROW = { up: -90, right: 0, down: 90, left: 180 };

// таблички у правого края прижаты к нему: широкая (на два цвета) иначе не помещается на карту
const EDGE_X = 780;

export default function Terminals({ g }) {
  return (
    <>
      {each(g?.terminals).map((t, i) => (
        <Fragment key={i}>
          <div data-terminal={t.id} style={{ position: "absolute", ...(t.x > EDGE_X ? { right: "4px", transform: "translateY(-50%)" } : { left: `${t.x}px`, transform: "translate(-50%,-50%)" }), top: `${t.y}px`, zIndex: "5", pointerEvents: "none" }}>
            {t.on ? <div style={{ position: "absolute", inset: "-4px", borderRadius: "9px", border: `2px solid ${t.hex}`, animation: "tutring 1.3s ease-out infinite" }}></div> : null}
            <div className="plate glass" style={{ position: "relative", gap: "5px", height: "18px", padding: "0 6px 0 3px" }}>
              <div style={{ display: "flex", gap: "2px" }}>
                {each(t.hexes).map((hex, k) => (
                  <svg key={k} viewBox="0 0 13 13" style={{ width: "13px", height: "13px", borderRadius: "4px", background: hex }}>
                    <path transform={`rotate(${ARROW[t.arrow] || 0} 6.5 6.5)`} d="M3.2 6.5h6.4M6.900 3.800l2.700 2.700-2.700 2.700" fill="none" stroke={hex === '#f2c14e' ? '#22190a' : '#fff'} strokeWidth="1.500" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                ))}
              </div>
              Конечная
            </div>
          </div>
        </Fragment>
      ))}
    </>
  );
}
