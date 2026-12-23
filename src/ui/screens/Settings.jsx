// Настройки игры.
import { Fragment } from 'react';
import { BackIcon, HomeIcon } from '../icons.jsx';
import { show, each, press } from '../helpers.js';
import DifficultyPicker from '../DifficultyPicker.jsx';
import VolumeControl from '../VolumeControl.jsx';
import FullscreenButton from '../stage/FullscreenButton.jsx';

export default function Settings({ g }) {
  return (
    <>
      {g?.settingsOpen ? (
        <>
          <div className="ui-screen" style={{ zIndex: "12", padding: "20px 26px 16px", display: "flex", flexDirection: "column", gap: "12px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <div className="btn btn-light btn-sm" {...press(g?.onCloseSettings)} style={{ width: "34px", height: "34px", borderRadius: "11px", font: "800 13px/1 Onest" }} aria-label="Назад">
                <BackIcon size={16} />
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
              <FullscreenButton compact />
              <VolumeControl g={g} where="settings" compact />
              <div className="btn btn-light btn-sm" {...press(g?.onExit)} style={{ height: "34px", padding: "0 14px", borderRadius: "11px", font: "800 9.6px/1 Onest" }}>
                <HomeIcon size={16} />
                ГЛАВНОЕ МЕНЮ
              </div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px 22px" }}>
              {each(g?.optionList).map((o, i12) => (
                <Fragment key={i12}>
                  <div className="hover-9" {...press(o?.onToggle)} role="switch" aria-checked={!!o?.on} style={{ display: "flex", alignItems: "center", gap: "12px", background: "#fff", border: "2px solid #e4dfd0", borderRadius: "14px", padding: "8px 13px", cursor: "pointer" }}>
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
              <div style={{ display: "flex", alignItems: "center", gap: "12px", background: "#fff", border: "2px solid #e4dfd0", borderRadius: "14px", padding: "4px 8px 4px 13px" }}>
                <div style={{ flex: "1", display: "flex", flexDirection: "column", gap: "2px" }}>
                  <div style={{ font: "800 11.2px/1 Onest", color: "#1b241d" }}>
                    Сложность
                  </div>
                  <div style={{ font: "600 8.8px/1.1 Onest", color: "#8b8677" }}>
                    {show(g?.difficultyHint)}
                  </div>
                </div>
                <DifficultyPicker g={g} where="settings" />
              </div>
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
