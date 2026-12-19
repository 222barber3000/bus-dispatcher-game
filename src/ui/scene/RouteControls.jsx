// Стрелки выбора маршрута, кнопки выезда и развилки.
import { Fragment } from 'react';
import { str, each } from '../helpers.js';

export default function RouteControls({ g }) {
  return (
    <>
      {g?.waitingUp ? (
        <>
          {g?.hasUp ? (
            <>
              <div className="press-1" onClick={g?.onUp} style={{ position: "absolute", left: `${str(g?.arrowX)}px`, top: `${str(g?.arrowUpY)}px`, width: `${str(g?.arrowW)}px`, height: `${str(g?.arrowW)}px`, zIndex: "6", cursor: "pointer" }}>
                <div style={{ position: "absolute", inset: "-3px", borderRadius: "8px", background: "rgba(226,58,48,.7)", boxShadow: "0 0 12px 4px rgba(226,58,48,.85)", opacity: g?.upDangerOp, animation: "dangerpulse .7s ease-in-out infinite alternate", pointerEvents: "none" }}></div>
                <img src="art/btn-down.png" style={{ position: "relative", width: `${str(g?.arrowW)}px`, filter: `drop-shadow(0 2px 3px rgba(20,30,20,.35)) ${str(g?.upTint)}`, transition: "filter .2s" }} />
              </div>
            </>
          ) : null}
          <div className="press-1" onClick={g?.onDown} style={{ position: "absolute", left: `${str(g?.arrowDX)}px`, top: `${str(g?.arrowDownY)}px`, width: `${str(g?.arrowW)}px`, height: `${str(g?.arrowW)}px`, zIndex: "6", cursor: "pointer" }}>
            <div style={{ position: "absolute", inset: "-3px", borderRadius: "8px", background: "rgba(226,58,48,.7)", boxShadow: "0 0 12px 4px rgba(226,58,48,.85)", opacity: g?.downDangerOp, animation: "dangerpulse .7s ease-in-out infinite alternate", pointerEvents: "none" }}></div>
            <img src="art/btn-up.png" style={{ position: "relative", width: `${str(g?.arrowW)}px`, transform: `rotate(${str(g?.downRot)})`, filter: `drop-shadow(0 2px 3px rgba(20,30,20,.35)) ${str(g?.downTint)}`, transition: "filter .2s" }} />
          </div>
          {g?.hasMid ? (
            <>
              <div className="press-1" onClick={g?.onMid} style={{ position: "absolute", left: `${str(g?.arrowMidX)}px`, top: `${str(g?.arrowMidY)}px`, width: `${str(g?.arrowW)}px`, height: `${str(g?.arrowW)}px`, zIndex: "6", cursor: "pointer" }}>
                <div style={{ position: "absolute", inset: "-3px", borderRadius: "8px", background: "rgba(226,58,48,.7)", boxShadow: "0 0 12px 4px rgba(226,58,48,.85)", opacity: g?.midDangerOp, animation: "dangerpulse .7s ease-in-out infinite alternate", pointerEvents: "none" }}></div>
                <img src="art/btn-down.png" style={{ position: "relative", width: `${str(g?.arrowW)}px`, transform: `rotate(${str(g?.midRot)})`, filter: `drop-shadow(0 2px 3px rgba(20,30,20,.35)) ${str(g?.midTint)}`, transition: "filter .2s" }} />
              </div>
            </>
          ) : null}
        </>
      ) : null}
      {each(g?.exitBtns).map((e, i8) => (
        <Fragment key={i8}>
          <div className="press-1" onClick={e?.pick} style={{ position: "absolute", left: `${str(e?.x)}px`, top: `${str(e?.y)}px`, width: "28px", height: "28px", zIndex: "6", cursor: "pointer" }}>
            <div style={{ position: "absolute", inset: "-3px", borderRadius: "8px", background: "rgba(226,58,48,.7)", boxShadow: "0 0 12px 4px rgba(226,58,48,.85)", opacity: e?.dangerOp, animation: "dangerpulse .7s ease-in-out infinite alternate", pointerEvents: "none" }}></div>
            <img src={e?.img} style={{ position: "relative", width: "28px", transform: `rotate(${str(e?.rot)})`, filter: `drop-shadow(0 2px 3px rgba(20,30,20,.35)) ${str(e?.tint)}`, transition: "filter .2s" }} />
            {e?.dot ? <div style={{ position: "absolute", right: "-4px", top: "-4px", width: e.dotOn ? "12px" : "9px", height: e.dotOn ? "12px" : "9px", borderRadius: "50%", background: e.dot, border: "2px solid #fff", boxShadow: e.dotOn ? "0 0 0 1.5px #1b241d" : "0 1px 2px rgba(0,0,0,.35)", pointerEvents: "none" }}></div> : null}
          </div>
        </Fragment>
      ))}
      {g?.j2Fork ? (
        <>
          <div className="press-1" onClick={g?.onForkStraight} style={{ position: "absolute", left: `${str(g?.forkSX)}px`, top: `${str(g?.forkSY)}px`, width: "26px", height: "26px", zIndex: "6", cursor: "pointer" }}>
            <div style={{ position: "absolute", inset: "-3px", borderRadius: "8px", background: "rgba(226,58,48,.7)", boxShadow: "0 0 12px 4px rgba(226,58,48,.85)", opacity: g?.forkSDangerOp, animation: "dangerpulse .7s ease-in-out infinite alternate", pointerEvents: "none" }}></div>
            <img src="art/btn-up.png" style={{ position: "relative", width: "26px", transform: `rotate(${str(g?.forkSRot)})`, filter: `drop-shadow(0 2px 3px rgba(20,30,20,.35)) ${str(g?.forkSTint)}`, transition: "filter .2s" }} />
          </div>
          <div className="press-1" onClick={g?.onForkLeft} style={{ position: "absolute", left: `${str(g?.forkLX)}px`, top: `${str(g?.forkLY)}px`, width: "26px", height: "26px", zIndex: "6", cursor: "pointer" }}>
            <div style={{ position: "absolute", inset: "-3px", borderRadius: "8px", background: "rgba(226,58,48,.7)", boxShadow: "0 0 12px 4px rgba(226,58,48,.85)", opacity: g?.forkLDangerOp, animation: "dangerpulse .7s ease-in-out infinite alternate", pointerEvents: "none" }}></div>
            <img src="art/btn-down.png" style={{ position: "relative", width: "26px", transform: `rotate(${str(g?.forkLRot)})`, filter: `drop-shadow(0 2px 3px rgba(20,30,20,.35)) ${str(g?.forkLTint)}`, transition: "filter .2s" }} />
          </div>
        </>
      ) : null}
    </>
  );
}
