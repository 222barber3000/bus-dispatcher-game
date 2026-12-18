// Панель сверху: цель, время, монеты, кнопки «Уровни» и «Меню».
import VolumeControl from './VolumeControl.jsx';
import { show, str } from './helpers.js';

export default function Hud({ g }) {
  return (
    <>
      <div style={{ position: "absolute", left: "14px", top: "10px", zIndex: "8", transform: `scale(${str(g?.hudScale)})`, transformOrigin: "top left", background: "rgba(255,255,255,.96)", borderRadius: "12px", padding: "6px 10px", display: "flex", alignItems: "center", gap: "9px", boxShadow: "0 4px 10px rgba(20,30,20,.18)" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
          <div style={{ font: "800 5.6px/1 Onest", color: "#9aa0a6", letterSpacing: ".12em" }}>
            {show(g?.taskLabel)}
          </div>
          <div style={{ font: "800 11px/1 Unbounded", color: "#1b241d" }}>
            {show(g?.delivered)} / {show(g?.goal)} пас.
          </div>
        </div>
        <div style={{ width: "34px", height: "5px", borderRadius: "3px", background: "#e8eae6" }}>
          <div style={{ height: "5px", borderRadius: "3px", background: "#3f9b5c", transition: "width .4s", width: g?.pct }}></div>
        </div>
        <div style={{ width: "1px", height: "20px", background: "#e4e8e0" }}></div>
        <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
          <div style={{ font: "800 5.6px/1 Onest", color: "#9aa0a6", letterSpacing: ".12em" }}>
            ВРЕМЯ
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
            <div style={{ width: "8px", height: "8px", borderRadius: "50%", border: `2px solid ${str(g?.clockColor)}` }}></div>
            <div style={{ font: "800 11px/1 Unbounded", color: g?.clockColor }}>
              {show(g?.clock)}
            </div>
          </div>
        </div>
        <div style={{ width: "1px", height: "20px", background: "#e4e8e0" }}></div>
        <div style={{ display: "flex", flexDirection: "column", gap: "2px", position: "relative" }}>
          <div style={{ font: "800 5.6px/1 Onest", color: "#9aa0a6", letterSpacing: ".12em" }}>
            МОНЕТЫ
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
            <div style={{ width: "10px", height: "10px", borderRadius: "50%", background: "radial-gradient(circle at 35% 35%,#ffe39a,#f2c14e 55%,#c98f1c)", boxShadow: "inset 0 0 0 1.5px #d9a52e" }}></div>
            <div style={{ font: "800 11px/1 Unbounded", color: "#1b241d" }}>
              {show(g?.coins)}
            </div>
          </div>
          <div style={{ position: "absolute", left: "26px", top: "-4px", font: "800 10px/1 Unbounded", color: "#c98f1c", whiteSpace: "nowrap", opacity: "0", animationName: g?.coinAnim, animationDuration: "1.4s", animationTimingFunction: "ease-out", pointerEvents: "none" }}>
            +{show(g?.coinPopN)}
          </div>
        </div>
        {g?.nextShow ? (
          <>
            <div style={{ width: "1px", height: "20px", background: "#e4e8e0" }}></div>
            <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
              <div style={{ font: "800 5.6px/1 Onest", color: "#9aa0a6", letterSpacing: ".12em" }}>
                СЛЕДУЮЩИЙ
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "4px", height: "11px" }}>
                <img src={g?.nextImg} style={{ width: "22px" }} />
              </div>
            </div>
          </>
        ) : null}
      </div>
      <div style={{ position: "absolute", right: "14px", top: "10px", zIndex: "8", display: "flex", alignItems: "center", gap: "8px" }}>
        <VolumeControl g={g} where="hud" />
        <div className="hover-2" onClick={g?.onMenu} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "3px", padding: "6px 9px", borderRadius: "12px", background: "rgba(255,255,255,.96)", boxShadow: "0 4px 10px rgba(20,30,20,.18)", cursor: "pointer" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
            <div style={{ width: "14px", height: "2px", borderRadius: "1px", background: "#1b241d" }}></div>
            <div style={{ width: "14px", height: "2px", borderRadius: "1px", background: "#1b241d" }}></div>
            <div style={{ width: "14px", height: "2px", borderRadius: "1px", background: "#1b241d" }}></div>
          </div>
          <div style={{ font: "800 8px/1 Onest", color: "#6b675c", letterSpacing: ".08em" }}>
            УРОВНИ
          </div>
        </div>
        <div className="hover-2" onClick={g?.onExit} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "3px", padding: "6px 9px", borderRadius: "12px", background: "rgba(255,255,255,.96)", boxShadow: "0 4px 10px rgba(20,30,20,.18)", cursor: "pointer" }}>
          <div style={{ width: "14px", height: "12px", borderRadius: "2px 2px 0 0", border: "2px solid #1b241d", borderBottom: "none", position: "relative" }}>
            <div style={{ position: "absolute", left: "3px", bottom: "-1px", width: "6px", height: "5px", background: "#1b241d" }}></div>
          </div>
          <div style={{ font: "800 8px/1 Onest", color: "#6b675c", letterSpacing: ".08em" }}>
            МЕНЮ
          </div>
        </div>
      </div>
    </>
  );
}
