// Кнопка «ЗВУК» и панель громкости: музыка, звуки, «выключить всё».
// where — где стоит кнопка ('title', 'hud', 'settings'): панель открыта только у одной.
import { show } from './helpers.js';

// пиксельный динамик: high — две волны, low — одна, off — перечёркнут
function SpeakerIcon({ state }) {
  return (
    <svg width="16" height="14" viewBox="0 0 16 14" shapeRendering="crispEdges" aria-hidden="true">
      <rect x="1" y="5" width="3" height="4" fill="#1b241d" />
      <rect x="4" y="4" width="1" height="6" fill="#1b241d" />
      <rect x="5" y="3" width="1" height="8" fill="#1b241d" />
      <rect x="6" y="2" width="1" height="10" fill="#1b241d" />
      <rect x="7" y="1" width="1" height="12" fill="#1b241d" />
      {state === 'off' ? (
        <>
          <rect x="10" y="4" width="1" height="1" fill="#d9483b" /><rect x="11" y="5" width="1" height="1" fill="#d9483b" />
          <rect x="12" y="6" width="2" height="2" fill="#d9483b" /><rect x="14" y="8" width="1" height="1" fill="#d9483b" />
          <rect x="15" y="9" width="1" height="1" fill="#d9483b" /><rect x="14" y="5" width="1" height="1" fill="#d9483b" />
          <rect x="15" y="4" width="1" height="1" fill="#d9483b" /><rect x="11" y="8" width="1" height="1" fill="#d9483b" />
          <rect x="10" y="9" width="1" height="1" fill="#d9483b" />
        </>
      ) : (
        <>
          <rect x="9" y="5" width="1" height="4" fill="#1b241d" />
          <rect x="10" y="4" width="1" height="1" fill="#1b241d" /><rect x="10" y="9" width="1" height="1" fill="#1b241d" />
          {state === 'high' ? (
            <>
              <rect x="12" y="3" width="1" height="8" fill="#1b241d" />
              <rect x="13" y="2" width="1" height="1" fill="#1b241d" /><rect x="13" y="11" width="1" height="1" fill="#1b241d" />
            </>
          ) : null}
        </>
      )}
    </svg>
  );
}

const panel = { position: "absolute", top: "calc(100% + 8px)", width: "214px", background: "#fff", borderRadius: "14px",
  boxShadow: "0 10px 26px rgba(20,30,20,.25)", border: "2px solid #e4dfd0", padding: "12px 14px", boxSizing: "border-box",
  display: "flex", flexDirection: "column", gap: "10px", zIndex: "30", cursor: "default" };

function Row({ label, value, onChange, dim }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "5px", opacity: dim ? 0.45 : 1 }}>
      <div style={{ display: "flex", justifyContent: "space-between", font: "800 9.6px/1 Onest", color: "#1b241d" }}>
        <span>{label}</span><span style={{ color: "#8b8677" }}>{value}%</span>
      </div>
      <input type="range" min="0" max="100" step="5" value={value} aria-label={label}
        onChange={e => onChange(+e.target.value)}
        style={{ width: "100%", accentColor: "#3f9b5c", margin: "0", cursor: "pointer" }} />
    </div>
  );
}

export default function VolumeControl({ g, where, align = 'right', compact = false }) {
  if (!g) return null;
  const open = g.volOpen === where;
  return (
    <div style={{ position: "relative" }} onClick={e => e.stopPropagation()}>
      <div className="hover-2" data-vol-btn={where} onClick={() => g.onVolToggle(where)} title="Звук (клавиша M)"
        style={{ display: "flex", flexDirection: compact ? "row" : "column", alignItems: "center", gap: compact ? "6px" : "3px",
          padding: compact ? "0 12px" : "6px 9px", height: compact ? "32px" : "auto", boxSizing: "border-box", borderRadius: compact ? "10px" : "12px",
          background: open ? "#fff4d8" : "rgba(255,255,255,.96)", border: compact ? "2px solid #e4dfd0" : "none",
          boxShadow: compact ? "none" : "0 4px 10px rgba(20,30,20,.18)", cursor: "pointer" }}>
        <SpeakerIcon state={g.volIcon} />
        <div style={{ font: "800 8px/1 Onest", color: "#6b675c", letterSpacing: ".08em" }}>ЗВУК</div>
      </div>
      {open ? (
        <>
          <div onClick={g.onVolClose} style={{ position: "fixed", inset: "0", zIndex: "29", cursor: "default" }}></div>
          <div data-vol-panel={where} style={{ ...panel, [align]: "0" }}>
            <Row label="Музыка" value={g.volMusic} onChange={g.onVolMusic} dim={g.volMuted} />
            <Row label="Звуки" value={g.volSfx} onChange={g.onVolSfx} dim={g.volMuted} />
            <div className="hover-5" data-vol-mute="1" onClick={g.onMute}
              style={{ height: "30px", borderRadius: "9px", display: "flex", alignItems: "center", justifyContent: "center", gap: "6px",
                font: "800 9.6px/1 Onest", cursor: "pointer", border: "2px solid " + (g.volMuted ? "#3f9b5c" : "#e4dfd0"),
                background: g.volMuted ? "#3f9b5c" : "#fff", color: g.volMuted ? "#fff" : "#4c4a41" }}>
              {show(g.volMuted ? 'ВКЛЮЧИТЬ ЗВУК' : 'ВЫКЛЮЧИТЬ ВСЁ')}
            </div>
            <div style={{ font: "600 8px/1 Onest", color: "#a8a294", textAlign: "center" }}>Клавиша M — быстро выключить</div>
          </div>
        </>
      ) : null}
    </div>
  );
}
