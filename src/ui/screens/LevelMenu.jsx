// Выбор маршрута (уровня).
import { Fragment } from 'react';
import { show, str, each } from '../helpers.js';

export default function LevelMenu({ g }) {
  return (
    <>
      {g?.menuOpen ? (
        <>
          <div style={{ position: "absolute", inset: "0", zIndex: "11", background: "#f7f3e8", padding: "22px 26px", boxSizing: "border-box", display: "flex", flexDirection: "column", gap: "14px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <div className="hover-5" onClick={g?.onCloseMenu} style={{ width: "32px", height: "32px", borderRadius: "10px", background: "#fff", border: "2px solid #e4dfd0", display: "flex", alignItems: "center", justifyContent: "center", font: "800 13px/1 Onest", color: "#4c4a41", cursor: "pointer" }}>
                ‹
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "3px" }}>
                <div style={{ font: "800 20px/1 Unbounded", color: "#1b241d" }}>
                  Маршруты города
                </div>
                <div style={{ font: "600 9.6px/1 Onest", color: "#a8a294" }}>
                  Выбери открытый маршрут — уровень начнётся заново
                </div>
              </div>
              <div style={{ flex: "1" }}></div>
              <div style={{ display: "flex", alignItems: "center", gap: "6px", background: "#fff", border: "2px solid #e4dfd0", borderRadius: "999px", padding: "6px 12px", font: "800 9.6px/1 Onest", color: "#8b8677" }}>
                {show(g?.progressLabel)}
              </div>
              <div className="hover-5" onClick={g?.onExit} style={{ height: "32px", padding: "0 14px", borderRadius: "10px", background: "#fff", border: "2px solid #e4dfd0", display: "flex", alignItems: "center", gap: "6px", font: "800 9.6px/1 Onest", color: "#4c4a41", cursor: "pointer" }}>
                ⌂ ГЛАВНОЕ МЕНЮ
              </div>
            </div>
            <div style={{ flex: "1", display: "grid", gridTemplateColumns: "repeat(5,1fr)", gridTemplateRows: "repeat(2,1fr)", gap: "11px" }}>
              {each(g?.levelPicker).map((lv, i12) => (
                <Fragment key={i12}>
                  <div className="hover-10" onClick={lv?.onPick} style={{ position: "relative", borderRadius: "14px", overflow: "hidden", background: "#fff", border: `2px solid ${str(lv?.border)}`, padding: "10px 11px", display: "flex", flexDirection: "column", gap: "5px", cursor: lv?.cursor, opacity: lv?.opacity }}>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                      <div style={{ width: "20px", height: "20px", borderRadius: "7px", background: "#1b241d", color: "#fff", font: "800 9.6px/20px Onest", textAlign: "center" }}>
                        {show(lv?.n)}
                      </div>
                      <div style={{ font: "800 8.8px/1 Onest", color: lv?.badgeColor }}>
                        {show(lv?.badge)}
                      </div>
                    </div>
                    <div style={{ font: "800 9.6px/1.15 Onest", color: "#1b241d" }}>
                      {show(lv?.name)}
                    </div>
                    <div style={{ font: "700 8px/1 Onest", color: "#8b8677" }}>
                      {show(lv?.goalLabel)}
                    </div>
                    {lv?.starsLabel ? (
                      <div style={{ font: "800 11px/1 Onest", color: "#e8a33d", letterSpacing: ".06em" }}>
                        {show(lv?.starsLabel)}
                      </div>
                    ) : null}
                  </div>
                </Fragment>
              ))}
            </div>
          </div>
        </>
      ) : null}
    </>
  );
}
