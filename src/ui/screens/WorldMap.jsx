// Карта мира (заготовка): миры — кружки, между ними пунктирная дорога.
// На дороге кнопка «В дорогу» запускает мини-режим объезда (DriveMode.jsx).
// Миры и дороги описаны в src/game/parts/world.js (WORLDS, ROADS).
import { BackIcon, Stars } from '../icons.jsx';
import { show, each } from '../helpers.js';

// плавная дуга между двумя точками
function arc([x1, y1], [x2, y2]) {
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 + 70;
  return { d: `M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}`, mid: [mx, (y1 + y2) / 4 + my / 2] };
}

export default function WorldMap({ g }) {
  if (!g?.worldOpen) return null;
  return (
    <div data-world="1" style={{ position: "absolute", inset: "0", zIndex: "13", background: "#f7f3e8", overflow: "hidden" }}>
      <svg width="844" height="390" viewBox="0 0 844 390" style={{ position: "absolute", inset: "0" }} aria-hidden="true">
        <defs>
          <pattern id="wmdots" width="18" height="18" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.3" fill="#e4dfd0" /></pattern>
        </defs>
        <rect width="844" height="390" fill="url(#wmdots)" />
        {each(g.worldRoads).map(r => {
          const a = arc(r.from, r.to);
          return (
            <g key={r.id}>
              <path d={a.d} fill="none" stroke="#e4dfd0" strokeWidth="18" strokeLinecap="round" />
              <path d={a.d} fill="none" stroke={r.done ? "#e8a33d" : "#b0aa9c"} strokeWidth="4" strokeDasharray="10 9" strokeLinecap="round" />
            </g>
          );
        })}
      </svg>
      {each(g.worldRoads).map(r => {
        const a = arc(r.from, r.to), [bx, by] = r.done ? r.to : r.from;
        return (
          <div key={r.id}>
            <img src="art/bus-td.png" alt="" style={{ position: "absolute", left: bx + (r.done ? -104 : 56) + "px", top: by - 4 + "px", width: "48px", height: "23px" }} />
            <div data-world-road="1" style={{ position: "absolute", left: a.mid[0] - 80 + "px", top: a.mid[1] - 8 + "px", width: "160px", display: "flex", flexDirection: "column", alignItems: "center", gap: "6px" }}>
              <div style={{ background: "#fff", border: "2px solid #e4dfd0", borderRadius: "999px", padding: "5px 11px", font: "800 9.6px/1 Onest", color: "#4c4a41", display: "flex", alignItems: "center", gap: "6px" }}>
                {show(r.label)}{r.stars ? <Stars n={r.stars} size={12} gap={1} /> : null}
              </div>
              <div className="btn btn-primary" data-world-go="1" onClick={r.onGo} style={{ "--d": "4px", width: "140px", height: "40px", borderRadius: "13px", font: "800 12px/1 Unbounded" }}>{show(r.btn)}</div>
            </div>
          </div>
        );
      })}
      {each(g.worlds).map((w, i) => (
        <div key={i} data-world-node={i} style={{ position: "absolute", left: w.x - 60 + "px", top: w.y - 48 + "px", width: "120px", display: "flex", flexDirection: "column", alignItems: "center", gap: "6px", opacity: w.soon ? 0.75 : 1 }}>
          <div style={{ width: "84px", height: "84px", borderRadius: "50%", background: "#fff", border: `4px solid ${w.color}`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 4px 0 rgba(0,0,0,.08)" }}>
            <img src={w.soon ? "art/kit/house_shop.webp" : "art/kit/house_red.webp"} alt="" style={{ width: "62px", filter: w.soon ? "grayscale(.85)" : "none" }} />
          </div>
          <div style={{ font: "800 13px/1 Unbounded", color: "#1b241d" }}>{show(w.name)}</div>
          <div style={{ font: "700 9px/1 Onest", color: "#8b8677", whiteSpace: "nowrap" }}>{show(w.sub)}</div>
        </div>
      ))}
      <div style={{ position: "absolute", left: "26px", top: "22px", display: "flex", alignItems: "center", gap: "12px" }}>
        <div className="btn btn-light btn-sm" onClick={g.onCloseWorld} aria-label="Назад" style={{ width: "34px", height: "34px", borderRadius: "11px" }}><BackIcon size={16} /></div>
        <div style={{ display: "flex", flexDirection: "column", gap: "3px" }}>
          <div style={{ font: "800 20px/1 Unbounded", color: "#1b241d" }}>Карта мира</div>
          <div style={{ font: "600 9.6px/1 Onest", color: "#a8a294" }}>Между мирами — дорога: объезжай ямы и машины</div>
        </div>
      </div>
    </div>
  );
}
