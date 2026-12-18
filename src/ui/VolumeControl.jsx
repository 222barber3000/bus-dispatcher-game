// Кнопка «ЗВУК» и панель громкости: музыка, звуки, «выключить всё».
// where — где стоит кнопка ('title', 'hud', 'settings'): панель открыта только у одной.
import { show } from './helpers.js';

// динамик со скруглёнными линиями: high — две волны, low — одна, off — крестик
export function SpeakerIcon({ state, size = 16, color = "#1b241d" }) {
  const line = { fill: "none", stroke: color, strokeWidth: 2.4, strokeLinecap: "round", strokeLinejoin: "round" };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M3.5 9.2h3.6L12 4.8v14.4l-4.9-4.4H3.5z" fill={color} stroke={color} strokeWidth="1.6" strokeLinejoin="round" />
      {state === 'off' ? (
        <path d="M16 9.5l5 5M21 9.5l-5 5" {...line} />
      ) : (
        <>
          <path d="M15.6 9.2a4 4 0 0 1 0 5.6" {...line} />
          {state === 'high' ? <path d="M18.4 6.4a8 8 0 0 1 0 11.2" {...line} /> : null}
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

// variant: 'chip' — белая плашка (уровень), 'compact' — строка в настройках, 'play' — как кнопка «ИГРАТЬ»
export default function VolumeControl({ g, where, align = 'right', compact = false, variant = compact ? 'compact' : 'chip' }) {
  if (!g) return null;
  const open = g.volOpen === where;
  return (
    <div style={{ position: "relative" }} onClick={e => e.stopPropagation()}>
      {variant === 'play' ? (
        <div className="hover-3 press-4" data-vol-btn={where} onClick={() => g.onVolToggle(where)} title="Звук (клавиша M)"
          aria-label="Звук"
          style={{ display: "flex", alignItems: "center", justifyContent: "center", width: "46px", height: "46px",
            borderRadius: "15px", background: open ? "#f0ae48" : "#e8a33d", boxShadow: "0 4px 0 #c07f24",
            cursor: "pointer", boxSizing: "border-box" }}>
          <SpeakerIcon state={g.volIcon} size={24} color="#22190a" />
        </div>
      ) : (
        <div className="hover-2" data-vol-btn={where} onClick={() => g.onVolToggle(where)} title="Звук (клавиша M)"
          style={{ display: "flex", flexDirection: compact ? "row" : "column", alignItems: "center", gap: compact ? "6px" : "3px",
            padding: compact ? "0 12px" : "6px 9px", height: compact ? "32px" : "auto", boxSizing: "border-box", borderRadius: compact ? "10px" : "12px",
            background: open ? "#fff4d8" : "rgba(255,255,255,.96)", border: compact ? "2px solid #e4dfd0" : "none",
            boxShadow: compact ? "none" : "0 4px 10px rgba(20,30,20,.18)", cursor: "pointer" }}>
          <SpeakerIcon state={g.volIcon} />
          <div style={{ font: "800 8px/1 Onest", color: "#6b675c", letterSpacing: ".08em" }}>ЗВУК</div>
        </div>
      )}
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
