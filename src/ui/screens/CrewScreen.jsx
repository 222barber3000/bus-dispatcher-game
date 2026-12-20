// «Автобусы на рейс»: перед уровнем, если в парке больше автобусов, чем можно взять на этот уровень.
// Игрок отмечает, какие поедут (номер — порядок выезда из тоннеля), и жмёт «Поехали».
import { show, each } from '../helpers.js';
import { PlayIcon } from '../icons.jsx';

export default function CrewScreen({ g }) {
  if (!g?.crewOpen || g?.titleOpen || g?.menuOpen) return null;
  return (
    <div data-crew="1" style={{ position: "absolute", inset: "0", zIndex: "9", background: "rgba(15,20,16,.58)", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ background: "#f7f3e8", borderRadius: "24px", padding: "18px 22px 18px", display: "flex", flexDirection: "column", alignItems: "center", gap: "9px", width: "600px", boxSizing: "border-box", boxShadow: "0 20px 44px rgba(0,0,0,.4)" }}>
        <div style={{ font: "800 9.6px/1 ui-monospace,Menlo,monospace", color: "#8b8677", letterSpacing: ".14em" }}>{show(g?.levelKicker)}</div>
        <div style={{ font: "800 22px/1 Unbounded", color: "#1b241d" }}>Автобусы на рейс</div>
        <div style={{ font: "600 10.4px/1.4 Onest", color: "#6b675c", textAlign: "center" }}>{show(g?.crewLine)}</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(5,1fr)", gap: "8px", alignSelf: "stretch", maxHeight: "170px", overflowY: "auto", padding: "2px" }}>
          {each(g?.crewList).map((b, i) => (
            <div key={i} data-crew-bus={i} data-on={b.on ? 1 : 0} onClick={b.onToggle} className="hover-10"
              style={{ position: "relative", background: b.on ? "#eef8ef" : "#fff", border: "2px solid " + (b.on ? "#3f9b5c" : "#e4dfd0"), borderRadius: "12px", padding: "8px 4px 6px", display: "flex", flexDirection: "column", alignItems: "center", gap: "4px", cursor: "pointer", opacity: b.on ? 1 : 0.72 }}>
              {b.on ? <div style={{ position: "absolute", left: "5px", top: "5px", width: "16px", height: "16px", borderRadius: "8px", background: "#3f9b5c", color: "#fff", font: "800 9px/16px Onest", textAlign: "center" }}>{b.no}</div> : null}
              <div style={{ height: "34px", display: "flex", alignItems: "flex-end" }}>
                <img src={b.img} alt="" draggable="false" style={{ width: b.w, maxWidth: "100%", display: "block" }} />
              </div>
              <div style={{ font: "800 9px/1 Onest", color: "#1b241d" }}>{show(b.name)}</div>
              <div style={{ font: "600 8px/1 Onest", color: "#8b8677" }}>{show(b.seats)}</div>
            </div>
          ))}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "14px", marginTop: "2px" }}>
          <div data-crew-count="1" style={{ font: "700 10px/1 Onest", color: "#4c4a41" }}>{show(g?.crewCount)}</div>
          <div className="btn btn-primary" data-crew-go="1" onClick={g?.onCrewGo} style={{ "--d": "5px", padding: "12px 24px", borderRadius: "14px", font: "800 12px/1 Unbounded" }}>
            <PlayIcon size={15} />
            {show(g?.crewGoLabel)}
          </div>
        </div>
      </div>
    </div>
  );
}
