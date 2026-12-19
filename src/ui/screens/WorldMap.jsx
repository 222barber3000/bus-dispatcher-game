// Карта мира: миры (по 10 уровней) — кружки со своей темой, между ними пунктирные дороги.
// Внизу — следующая дорога и кнопка: «В дорогу», если мир пройден, иначе «Тест-драйв».
// Миры и дороги описаны в src/game/worlds.js, значения готовит src/game/parts/world.js.
import { BackIcon, Stars } from '../icons.jsx';
import { show, each } from '../helpers.js';
import SideBus from '../SideBus.jsx';

// плавная дуга между двумя точками
const arc = ([x1, y1], [x2, y2]) => `M${x1} ${y1} Q${(x1 + x2) / 2} ${(y1 + y2) / 2 + 45} ${x2} ${y2}`;

export default function WorldMap({ g }) {
  if (!g?.worldOpen) return null;
  const nx = g.worldNext;
  return (
    <div data-world="1" style={{ position: "absolute", inset: "0", zIndex: "13", background: "#f7f3e8", overflow: "hidden" }}>
      <svg width="844" height="390" viewBox="0 0 844 390" style={{ position: "absolute", inset: "0" }} aria-hidden="true">
        <defs>
          <pattern id="wmdots" width="18" height="18" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.3" fill="#e4dfd0" /></pattern>
        </defs>
        <rect width="844" height="390" fill="url(#wmdots)" />
        {each(g.worldRoads).map(r => (
          <g key={r.id}>
            <path d={arc(r.from, r.to)} fill="none" stroke="#e4dfd0" strokeWidth="16" strokeLinecap="round" />
            <path d={arc(r.from, r.to)} fill="none" stroke={r.done ? "#e8a33d" : r.next ? "#8b8677" : "#cfc9b8"} strokeWidth="4" strokeDasharray="10 9" strokeLinecap="round" />
          </g>
        ))}
      </svg>
      {each(g.worlds).map((w, i) => (
        <div key={i} data-world-node={i} style={{ position: "absolute", left: w.x - 62 + "px", top: w.y - 40 + "px", width: "124px", display: "flex", flexDirection: "column", alignItems: "center", gap: "5px", opacity: w.soon ? 0.8 : 1 }}>
          <div style={{ position: "relative", width: "70px", height: "70px", borderRadius: "50%", background: "#fff", border: `4px solid ${w.color}`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 4px 0 rgba(0,0,0,.08)" }}>
            <img src={w.icon} alt="" style={{ width: "52px", filter: w.soon ? `grayscale(.7) ${w.filter === 'none' ? '' : w.filter}` : w.filter }} />
            {w.here ? <SideBus pic={g.busPic} width={58} data-world-here="1" style={{ position: "absolute", left: "36px", bottom: "50px" }} /> : null}
          </div>
          <div style={{ font: "800 11.5px/1 Unbounded", color: "#1b241d", whiteSpace: "nowrap" }}>{show(w.name)}</div>
          <div style={{ font: "700 8.5px/1 Onest", color: w.soon ? "#a8a294" : w.color, whiteSpace: "nowrap" }}>{show(w.sub)}</div>
        </div>
      ))}
      <div style={{ position: "absolute", left: "26px", top: "22px", display: "flex", alignItems: "center", gap: "12px" }}>
        <div className="btn btn-light btn-sm" onClick={g.onCloseWorld} aria-label="Назад" style={{ width: "34px", height: "34px", borderRadius: "11px" }}><BackIcon size={16} /></div>
        <div style={{ display: "flex", flexDirection: "column", gap: "3px" }}>
          <div style={{ font: "800 20px/1 Unbounded", color: "#1b241d" }}>Карта мира</div>
          <div style={{ font: "600 9.6px/1 Onest", color: "#a8a294" }}>В каждом мире 10 маршрутов. После 10-го — дорога в следующий мир</div>
        </div>
      </div>
      {nx ? (
        <div data-world-road="1" style={{ position: "absolute", left: "50%", bottom: "16px", transform: "translateX(-50%)", display: "flex", alignItems: "center", gap: "14px", background: "#fff", border: "2px solid #e4dfd0", borderRadius: "16px", padding: "8px 10px 8px 16px", boxShadow: "0 3px 0 rgba(0,0,0,.05)" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: "4px", maxWidth: "330px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "6px", font: "800 11px/1 Unbounded", color: "#1b241d", whiteSpace: "nowrap" }}>
              Дорога: {show(nx.title)} · {show(nx.meters)} м {nx.stars ? <Stars n={nx.stars} size={12} gap={1} /> : null}
            </div>
            <div style={{ font: "600 9px/1.3 Onest", color: nx.open ? "#3f9b5c" : "#8b8677" }}>{show(nx.note)}</div>
          </div>
          <div className={"btn " + (nx.open ? "btn-primary" : "btn-cream")} data-world-go="1" onClick={nx.onGo} style={{ "--d": "4px", width: "132px", height: "38px", borderRadius: "12px", font: "800 11px/1 Unbounded" }}>{show(nx.btn)}</div>
        </div>
      ) : null}
    </div>
  );
}
