// Заставка с автобусом и кнопками «Играть», «Гараж», «Настройки».
import { show } from '../helpers.js';

export default function TitleScreen({ g }) {
  return (
    <>
      {g?.titleOpen ? (
        <>
          <div style={{ position: "absolute", inset: "0", zIndex: "10", background: "#f7f3e8", display: "flex" }}>
            <div style={{ flex: "1", padding: "26px 28px", display: "flex", flexDirection: "column", justifyContent: "center", gap: "14px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <div style={{ width: "9px", height: "9px", borderRadius: "50%", background: "#e8a33d" }}></div>
                <div style={{ font: "800 9.6px/1 Onest", letterSpacing: ".18em", color: "#8b8677" }}>
                  СМЕНА НАЧИНАЕТСЯ В 7:40
                </div>
              </div>
              <div style={{ font: "800 49.6px/.92 Unbounded", color: "#1b241d", letterSpacing: "-.01em" }}>
                ПОЕХАЛИ!
              </div>
              <div style={{ font: "600 12px/1.45 Onest", color: "#6b675c", maxWidth: "330px" }}>
                Ты диспетчер автопарка. На стоп-линии выбери стрелкой, куда свернёт микроавтобус, забери пассажиров и увези их в туннель.
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "9px", width: "262px", marginTop: "4px" }}>
                <div className="hover-3 press-4" onClick={g?.onPlay} style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "50px", borderRadius: "16px", background: "#e8a33d", boxShadow: "0 5px 0 #c07f24", font: "800 16.8px/1 Unbounded", color: "#22190a", cursor: "pointer" }}>
                  ИГРАТЬ
                </div>
                <div style={{ display: "flex", gap: "9px" }}>
                  <div className="hover-5" onClick={g?.onGarage} style={{ flex: "1", display: "flex", alignItems: "center", justifyContent: "center", height: "40px", borderRadius: "13px", background: "#fff4d8", border: "2px solid #ecc97a", font: "800 10.4px/1 Onest", color: "#4c4a41", cursor: "pointer" }}>
                    🚌 ГАРАЖ
                  </div>
                  <div className="hover-5" onClick={g?.onSettings} style={{ flex: "1", display: "flex", alignItems: "center", justifyContent: "center", height: "40px", borderRadius: "13px", background: "#fff", border: "2px solid #e4dfd0", font: "800 10.4px/1 Onest", color: "#4c4a41", cursor: "pointer" }}>
                    НАСТРОЙКИ
                  </div>
                </div>
                <div className="hover-6" onClick={g?.onAdmin} style={{ alignSelf: "flex-start", marginTop: "2px", padding: "4px 8px", borderRadius: "7px", background: "rgba(27,36,29,.06)", font: "800 7.2px/1 Onest", color: "#a8a294", letterSpacing: ".14em", cursor: "pointer" }}>
                  ADMIN
                </div>
              </div>
            </div>
            <div style={{ width: "422px", position: "relative", background: "#dfe7d4", overflow: "hidden" }}>
              <div style={{ position: "absolute", left: "0", right: "0", bottom: "0", height: "116px", background: "#cfdcc2" }}></div>
              <div style={{ position: "absolute", left: "0", right: "0", bottom: "112px", height: "3px", background: "rgba(255,255,255,.5)" }}></div>
              <div style={{ position: "absolute", left: "66px", bottom: "86px", width: "280px", animation: "heroin 1.1s cubic-bezier(.2,.7,.3,1) both" }}>
                <img src="art/hero-exhaust.png" style={{ position: "absolute", left: "-2px", bottom: "20px", width: "46px", opacity: "0", animation: "heropuff 2.6s ease-out infinite 1.1s" }} />
                <img src="art/hero-shadow.png" style={{ position: "absolute", left: "12px", bottom: "-11px", width: "256px", opacity: ".42", animation: "heroshadow 1.9s ease-in-out infinite" }} />
                <img src="art/hero-bus.png" style={{ position: "relative", width: "280px", display: "block", animation: "herobob 1.9s ease-in-out infinite" }} />
              </div>
            </div>
            <div style={{ position: "absolute", top: "14px", right: "20px", display: "flex", alignItems: "center", gap: "6px", background: "#fff", border: "2px solid #e4dfd0", borderRadius: "999px", padding: "5px 11px" }}>
              <div style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#3f9b5c" }}></div>
              <div style={{ font: "800 10.4px/1 Onest", color: "#3f9b5c" }}>
                {show(g?.progressLabel)}
              </div>
            </div>
          </div>
        </>
      ) : null}
    </>
  );
}
