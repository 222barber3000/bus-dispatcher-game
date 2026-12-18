// Итоги уровня: победа или поражение, звёзды, рекорд.
import { show, each } from '../helpers.js';

export default function ResultScreen({ g }) {
  return (
    <>
      {g?.over ? (
        <>
          <div style={{ position: "absolute", inset: "0", zIndex: "9", background: "rgba(15,20,16,.74)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <div style={{ background: "#f7f3e8", borderRadius: "24px", padding: "28px 36px", display: "flex", flexDirection: "column", alignItems: "center", gap: "10px", width: "350px", boxShadow: "0 20px 44px rgba(0,0,0,.4)" }}>
              <div style={{ font: "800 9.6px/1 ui-monospace,Menlo,monospace", color: "#8b8677", letterSpacing: ".14em" }}>
                {show(g?.levelKicker)}
              </div>
              <div style={{ font: "800 27.2px/1 Unbounded", color: "#1b241d" }}>
                {show(g?.overTitle)}
              </div>
              <div style={{ font: "800 20.8px/1 Onest", color: "#e8a33d" }}>
                {show(g?.stars)}
              </div>
              {each(g?.starGoals).length ? (
                <div style={{ display: "flex", flexDirection: "column", gap: "4px", alignSelf: "stretch", padding: "2px 6px" }}>
                  {each(g?.starGoals).map((sg, i13) => (
                    <div key={i13} style={{ display: "flex", alignItems: "center", gap: "7px", font: "700 10px/1.2 Onest", color: sg?.color }}>
                      <span style={{ font: "800 13px/1 Onest", color: sg?.icon === "★" ? "#e8a33d" : "#c9c3b4" }}>{show(sg?.icon)}</span>
                      {show(sg?.text)}
                    </div>
                  ))}
                </div>
              ) : null}
              <div style={{ font: "600 10.4px/1.4 Onest", color: "#6b675c", textAlign: "center" }}>
                {show(g?.overText)}
              </div>
              {g?.bestLine ? (
                <div style={{ font: "800 9.6px/1.3 Onest", color: "#3f9b5c", textAlign: "center" }}>
                  {show(g?.bestLine)}
                </div>
              ) : null}
              {g?.bonusLine ? (
                <div style={{ font: "700 9.6px/1.3 Onest", color: "#b07d14", textAlign: "center" }}>
                  {show(g?.bonusLine)}
                </div>
              ) : null}
              {g?.coinsLine ? (
                <>
                  <div style={{ display: "flex", alignItems: "center", gap: "6px", font: "800 12px/1 Unbounded", color: "#b07d14" }}>
                    <div style={{ width: "14px", height: "14px", borderRadius: "50%", background: "radial-gradient(circle at 35% 35%,#ffe39a,#f2c14e 55%,#c98f1c)", boxShadow: "inset 0 0 0 1.5px #d9a52e" }}></div>
                    {show(g?.coinsLine)}
                  </div>
                </>
              ) : null}
              <div style={{ marginTop: "6px", display: "flex", alignItems: "center", gap: "10px" }}>
                <div onClick={g?.onReset} style={{ padding: "13px 28px", borderRadius: "14px", background: "#e8a33d", boxShadow: "0 5px 0 #c07f24", font: "800 12px/1 Unbounded", color: "#22190a", cursor: "pointer" }}>
                  {show(g?.overBtn)}
                </div>
                <div className="hover-5" onClick={g?.onExit} style={{ padding: "13px 18px", borderRadius: "14px", background: "#fff", border: "2px solid #e4dfd0", font: "800 9.6px/1 Onest", color: "#4c4a41", cursor: "pointer" }}>
                  В МЕНЮ
                </div>
              </div>
            </div>
          </div>
        </>
      ) : null}
    </>
  );
}
