// Кнопка «ЗВУК» и панель громкости: музыка, звуки, «выключить всё».
// where — где стоит кнопка ('title', 'hud', 'settings'): панель открыта только у одной.
import { show, press } from './helpers.js';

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

// variant: 'tool' — иконка в тёмной панели уровня, 'chip' — белая плашка, 'compact' — строка в настройках, 'play' — как кнопка «ИГРАТЬ»
export default function VolumeControl({ g, where, align = 'right', compact = false, variant = compact ? 'compact' : 'chip' }) {
  if (!g) return null;
  const open = g.volOpen === where;
  return (
    <div style={{ position: "relative" }} onClick={e => e.stopPropagation()}>
      {variant === 'play' ? (
        <div className="btn btn-primary" data-vol-btn={where} {...press(() => g.onVolToggle(where))} title="Звук (клавиша M)"
          aria-label="Звук"
          style={{ width: "46px", height: "46px", borderRadius: "15px", ...(open ? { "--face": "#f0ae48" } : null) }}>
          <SpeakerIcon state={g.volIcon} size={24} color="#22190a" />
        </div>
      ) : variant === 'tool' ? (
        <div className={"tool" + (open ? " tool-on" : "")} data-vol-btn={where} onClick={() => g.onVolToggle(where)} role="button" aria-label="Звук" title="Звук (клавиша M)">
          <SpeakerIcon state={g.volIcon} size={17} color="currentColor" />
        </div>
      ) : (
        <div className={"btn btn-sm " + (open ? "btn-cream" : "btn-light")} data-vol-btn={where} {...press(() => g.onVolToggle(where))} title="Звук (клавиша M)"
          style={{ flexDirection: compact ? "row" : "column", gap: compact ? "6px" : "3px",
            padding: compact ? "0 12px" : "5px 8px", height: compact ? "34px" : "auto", borderRadius: compact ? "11px" : "12px" }}>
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
            <div className={"btn btn-sm " + (g.volMuted ? "btn-green" : "btn-light")} data-vol-mute="1" {...press(g.onMute)}
              style={{ height: "32px", borderRadius: "10px", font: "800 9.6px/1 Onest" }}>
              {show(g.volMuted ? 'ВКЛЮЧИТЬ ЗВУК' : 'ВЫКЛЮЧИТЬ ВСЁ')}
            </div>
            <div style={{ font: "600 8px/1 Onest", color: "#a8a294", textAlign: "center" }}>Клавиша M — быстро выключить</div>
          </div>
        </>
      ) : null}
    </div>
  );
}
