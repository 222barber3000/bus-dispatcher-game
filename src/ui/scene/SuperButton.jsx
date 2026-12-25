// Супер-режим в левом нижнем углу, где нет остановок и дорог: круглая кнопка с молнией, вокруг неё кольцо-шкала.
// Шкала копится за отвезённых пассажиров; полная — кнопка загорается и пульсирует, подпись «СУПЕР».
// Пока работает автопилот, кольцо убывает, подпись «АВТОПИЛОТ». Значения — из parts/super.js (superVals).
import { BoltIcon } from '../icons.jsx';

const SIZE = 44, LEFT = 18, R = 19, LEN = +(2 * Math.PI * R).toFixed(1);
const tag = bg => ({ position: "absolute", left: "50%", top: SIZE - 9 + "px", transform: "translateX(-50%)", padding: "3px 7px", borderRadius: "8px",
  background: bg, font: "800 7px/1 Onest", letterSpacing: ".12em", color: "#5a3a06", whiteSpace: "nowrap", boxShadow: "0 2px 5px rgba(20,30,20,.2)" });

export default function SuperButton({ g }) {
  if (!g?.superShow) return null;
  const active = g.superActive, ready = g.superReady, lit = active || ready;
  // доля кольца: копится — по шкале, автопилот — убывает анимацией
  const ring = (
    <svg width={SIZE} height={SIZE} style={{ position: "absolute", left: "0", top: "0", transform: "rotate(-90deg)" }}>
      <circle cx={SIZE / 2} cy={SIZE / 2} r={R} fill="none" stroke={lit ? "rgba(255,255,255,.6)" : "rgba(246,242,234,.16)"} strokeWidth="3.5" />
      {active
        ? <circle key={g.superKey} className="super-ring" cx={SIZE / 2} cy={SIZE / 2} r={R} fill="none" stroke="#5a3a06" strokeWidth="3.5" strokeLinecap="round"
            strokeDasharray={LEN} style={{ "--len": LEN, animationDuration: g.superDur, animationPlayState: g.superState }} />
        : <circle cx={SIZE / 2} cy={SIZE / 2} r={R} fill="none" stroke={ready ? "#fff" : "#e8a33d"} strokeWidth="3.5" strokeLinecap="round"
            strokeDasharray={LEN} strokeDashoffset={(LEN * (1 - g.superFrac)).toFixed(1)} style={{ transition: "stroke-dashoffset .4s" }} />}
    </svg>
  );
  return (
    <div data-super={active ? 'active' : ready ? 'ready' : 'charge'}
      style={{ position: "absolute", left: LEFT + "px", bottom: "14px", width: SIZE + "px", height: SIZE + "px", zIndex: "8", pointerEvents: ready ? "auto" : "none" }}>
      <div key={ready ? 'r' : active ? 'a' : 'c'} className={lit ? "super-in" : undefined} style={{ position: "absolute", inset: "0" }}>
        <div className={ready ? "super-ready" : undefined} style={{ position: "absolute", inset: "0", animationPlayState: g.superState }}>
          {ready ? <div className="super-glow"></div> : null}
          <div className={ready ? "press-1" : undefined} onClick={ready ? g.onSuper : undefined} role={ready ? "button" : undefined} aria-label="Супер-режим"
            style={{ position: "absolute", inset: "0", borderRadius: "50%", cursor: ready ? "pointer" : "default",
              background: lit ? "radial-gradient(circle at 40% 35%,#fff1b0,#f2c14e 55%,#e8a33d)" : "var(--glass)",
              boxShadow: "0 4px 10px rgba(20,30,20,.25)", opacity: lit ? 1 : 0.92 }}>
            {ring}
            <div style={{ position: "absolute", inset: "0", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <BoltIcon size={ready ? 22 : 18} color={lit ? "#5a3a06" : "#a9b0b5"} style={lit ? undefined : { filter: "grayscale(1) opacity(.8)" }} />
            </div>
          </div>
          {lit ? <div style={tag(active ? "#fff" : "#fff3c4")}>{active ? 'АВТОПИЛОТ' : 'СУПЕР'}</div> : null}
        </div>
      </div>
    </div>
  );
}
