// Кнопка «ехать дальше» у автобуса.
import { str } from '../helpers.js';

export default function GoButton({ g }) {
  return (
    <>
      {g?.goShow ? (
        <>
          <div className="press-1" onClick={g?.onStep} style={{ position: "absolute", left: `${str(g?.goX)}px`, top: `${str(g?.goY)}px`, width: "28px", height: "28px", cursor: "pointer" }}>
            <div style={{ position: "absolute", inset: "-3px", borderRadius: "50%", background: "rgba(226,58,48,.7)", boxShadow: "0 0 12px 4px rgba(226,58,48,.85)", opacity: g?.goDangerOp, animation: "dangerpulse .7s ease-in-out infinite alternate", pointerEvents: "none" }}></div>
            <img src="art/btn-go.png" style={{ position: "relative", width: "28px", transform: `rotate(${str(g?.goRot)})`, filter: `drop-shadow(0 2px 3px rgba(20,30,20,.35)) ${str(g?.goTint)}`, transition: "filter .2s" }} />
          </div>
        </>
      ) : null}
    </>
  );
}
