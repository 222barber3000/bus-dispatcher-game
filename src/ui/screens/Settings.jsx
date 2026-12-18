// Настройки игры.
import { Fragment } from 'react';
import { show, each } from '../helpers.js';
import VolumeControl from '../VolumeControl.jsx';

export default function Settings({ g }) {
  return (
    <>
      {g?.settingsOpen ? (
        <>
          <div style={{ position: "absolute", inset: "0", zIndex: "12", background: "#f7f3e8", padding: "20px 26px 16px", boxSizing: "border-box", display: "flex", flexDirection: "column", gap: "12px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <div className="hover-5" onClick={g?.onCloseSettings} style={{ width: "32px", height: "32px", borderRadius: "10px", background: "#fff", border: "2px solid #e4dfd0", display: "flex", alignItems: "center", justifyContent: "center", font: "800 13px/1 Onest", color: "#4c4a41", cursor: "pointer" }}>
                ‹
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "3px" }}>
                <div style={{ font: "800 20px/1 Unbounded", color: "#1b241d" }}>
                  Настройки
                </div>
                <div style={{ font: "600 9.6px/1 Onest", color: "#a8a294" }}>
                  Все переключатели применяются к игре сразу
                </div>
              </div>
              <div style={{ flex: "1" }}></div>
              <VolumeControl g={g} where="settings" compact />
              <div className="hover-5" onClick={g?.onExit} style={{ height: "32px", padding: "0 14px", borderRadius: "10px", background: "#fff", border: "2px solid #e4dfd0", display: "flex", alignItems: "center", gap: "6px", font: "800 9.6px/1 Onest", color: "#4c4a41", cursor: "pointer" }}>
                ⌂ ГЛАВНОЕ МЕНЮ
              </div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px 22px" }}>
              {each(g?.optionList).map((o, i12) => (
                <Fragment key={i12}>
                  <div className="hover-9" onClick={o?.onToggle} style={{ display: "flex", alignItems: "center", gap: "12px", background: "#fff", border: "2px solid #e4dfd0", borderRadius: "14px", padding: "8px 13px", cursor: "pointer" }}>
                    <div style={{ flex: "1", display: "flex", flexDirection: "column", gap: "2px" }}>
                      <div style={{ font: "800 11.2px/1 Onest", color: "#1b241d" }}>
                        {show(o?.name)}
                      </div>
                      <div style={{ font: "600 8.8px/1 Onest", color: "#8b8677" }}>
                        {show(o?.hint)}
                      </div>
                    </div>
                    <div style={{ width: "42px", height: "24px", borderRadius: "999px", background: o?.trackBg, position: "relative", flex: "none" }}>
                      <div style={{ position: "absolute", top: "3px", left: o?.knobLeft, width: "18px", height: "18px", borderRadius: "50%", background: "#fff", boxShadow: "0 1px 3px rgba(0,0,0,.25)", transition: "left .18s" }}></div>
                    </div>
                  </div>
                </Fragment>
              ))}
            </div>
            <div style={{ marginTop: "auto", display: "flex", alignItems: "center", gap: "12px" }}>
              <div style={{ font: "600 8.8px/1.4 Onest", color: "#a8a294" }}>
                ПОЕХАЛИ! · сборка 0.3.0 · {show(g?.progressLabel)}
              </div>
            </div>
          </div>
        </>
      ) : null}
    </>
  );
}
