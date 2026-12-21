// Подсказки обучения.
import { show, str } from '../helpers.js';
import { StepIcon } from '../icons.jsx';

export default function Tutorial({ g }) {
  return (
    <>
      {g?.tutShow ? (
        <>
          <div style={{ position: "absolute", left: `${str(g?.tutX)}px`, top: `${str(g?.tutY)}px`, zIndex: "7", transform: "translateX(-50%)", animation: "tutin .35s ease both", display: "flex", alignItems: "center", gap: "9px", background: "#fff", borderRadius: "14px", padding: "9px 14px", boxShadow: "0 6px 18px rgba(20,30,20,.28)", maxWidth: `${str(g?.tutW || 340)}px`, boxSizing: "border-box" }}>
            <div style={{ flex: "none", width: "22px", height: "22px", borderRadius: "50%", background: g?.tutBadge, display: "flex", alignItems: "center", justifyContent: "center", font: "800 11px/1 Unbounded", color: "#22190a", transition: "background .2s" }}>
              <StepIcon step={g?.tutStep} />
            </div>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: "3px" }}>
              <div style={{ font: "600 11.5px/1.35 Onest", color: "#1b241d", textWrap: "pretty" }}>
                {show(g?.tutText)}
              </div>
              {/* «Скрыть»: простая кнопка без оформления, только подчёркнутый текст */}
              <button type="button" data-tut-hide="1" onClick={e => { e.stopPropagation(); g?.onTutHide?.(); }} style={{ background: "none", border: "none", padding: "0", margin: "0", font: "600 10.5px/1.3 Onest", color: "#5e6a61", textDecoration: "underline", textUnderlineOffset: "2px", cursor: "pointer" }}>
                Скрыть
              </button>
            </div>
          </div>
        </>
      ) : null}
      {g?.tutRing ? (
        <>
          <div style={{ position: "absolute", left: `${str(g?.goX)}px`, top: `${str(g?.goY)}px`, width: "28px", height: "28px", zIndex: "6", pointerEvents: "none" }}>
            <div style={{ position: "absolute", inset: "-4px", borderRadius: "50%", border: "3px solid #f2c14e", animation: "tutring 1.1s ease-out infinite" }}></div>
          </div>
        </>
      ) : null}
    </>
  );
}
