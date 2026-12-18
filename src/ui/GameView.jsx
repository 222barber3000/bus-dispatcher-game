// Экран игры: разметка, которая раньше была шаблоном Claude Design.
// Все значения приходят из GameLogic.renderVals().
import { Fragment } from 'react';
import './pseudo.css';

// Текст: undefined, null и true/false не выводятся (как в старом шаблоне).
const show = v => (v === undefined || v === null || typeof v === 'boolean' ? null : String(v));
// Подстановка в строку: undefined и null дают пустую строку.
const str = v => (v ?? '');
// Список для цикла: не массив — пустой список.
const each = v => (Array.isArray(v) ? v : []);

export default function GameView({ g }) {
  return (
    <>
      <section className="dv-turn" id="t2">
        <div className="dv-opts">
          <div className="dv-opt" id="2a">
            <div style={{ padding: "11px", background: "#12140f", borderRadius: "40px", boxShadow: "0 14px 38px rgba(0,0,0,.3)" }}>
              <div style={{ position: "relative", width: "844px", height: "390px", borderRadius: "29px", overflow: "hidden", background: "linear-gradient(#cfe0c6 0%,#c2d4a8 100%)" }}>
                <div style={{ position: "absolute", left: "0", top: "0", width: "844px", height: "390px", backgroundImage: g?.bgUrl, backgroundSize: "844px 390px", backgroundRepeat: "no-repeat" }}></div>
                <div style={{ position: "absolute", left: "0", top: "0", width: "844px", height: "390px", backgroundImage: g?.grassUrl, backgroundSize: "140px 70px", backgroundRepeat: "repeat" }}></div>
                {each(g?.mapTiles).map((t, i8) => (
                  <Fragment key={i8}>
                    <div style={{ position: "absolute", left: `${str(t?.x)}px`, top: `${str(t?.y)}px`, width: `${str(t?.w)}px`, height: `${str(t?.h)}px`, backgroundImage: t?.img, backgroundColor: t?.bg, borderRadius: t?.br, backgroundSize: t?.bs, backgroundRepeat: t?.rep, clipPath: t?.clip, pointerEvents: "none" }}></div>
                  </Fragment>
                ))}
                <div style={{ position: "absolute", left: `${str(g?.sl1X)}px`, top: `${str(g?.sl1Y)}px`, width: `${str(g?.slLen)}px`, height: "6px", transform: "rotate(90deg)", opacity: g?.slShow, transition: "opacity .2s" }}>
                  <img src="art/stopline.png" style={{ position: "absolute", left: "0", top: "-3px", width: "48px" }} />
                  <img src="art/stopline-active.png" style={{ position: "absolute", left: "0", top: "-3px", width: "48px", opacity: g?.slA, transition: "opacity .2s" }} />
                </div>
                <div style={{ position: "absolute", left: `${str(g?.sl2X)}px`, top: `${str(g?.sl2Y)}px`, width: `${str(g?.slLen)}px`, height: "6px", transform: "rotate(90deg)", opacity: g?.slShow, transition: "opacity .2s" }}>
                  <img src="art/stopline.png" style={{ position: "absolute", left: "0", top: "-3px", width: "48px" }} />
                  <img src="art/stopline-active.png" style={{ position: "absolute", left: "0", top: "-3px", width: "48px", opacity: g?.slB, transition: "opacity .2s" }} />
                </div>
                {g?.spawnOn ? (
                  <>
                    {each(g?.houseBadges).map((h, i10) => (
                      <Fragment key={i10}>
                        <div style={{ position: "absolute", left: `${str(h?.x)}px`, top: `${str(h?.y)}px`, transform: "translate(-50%,-100%)", zIndex: "4", display: "flex", flexDirection: "column", alignItems: "center", pointerEvents: "none" }}>
                          <div style={{ width: "20px", height: "20px", borderRadius: "50%", background: h?.color, border: "2px solid #fff", boxShadow: "0 2px 4px rgba(20,30,20,.4)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                            <div style={{ width: "12px", height: "12px", backgroundImage: h?.sprite, backgroundSize: "contain", backgroundRepeat: "no-repeat", backgroundPosition: "center" }}></div>
                          </div>
                          <div style={{ width: "0", height: "0", borderLeft: "4px solid transparent", borderRight: "4px solid transparent", borderTop: "5px solid #fff", marginTop: "-1px" }}></div>
                        </div>
                      </Fragment>
                    ))}
                    {each(g?.strollers).map((s, i10) => (
                      <Fragment key={i10}>
                        <div style={{ position: "absolute", left: "0", top: "0", width: "0", height: "0", zIndex: "3", offsetPath: `path('${str(s?.path)}')`, offsetRotate: "auto", animationName: "paxwalk0", animationDuration: s?.dur, animationDelay: s?.delay, animationTimingFunction: "linear", animationIterationCount: "infinite", animationPlayState: g?.carPlay }}>
                          <div style={{ position: "absolute", left: "-5px", top: "-5px", width: "10px", height: "10px", backgroundImage: s?.sprite, backgroundSize: "contain", backgroundRepeat: "no-repeat", filter: "drop-shadow(0 1px 1px rgba(20,30,20,.35))", transform: "rotate(90deg)" }}></div>
                        </div>
                      </Fragment>
                    ))}
                    {each(g?.walkers).map((w, i10) => (
                      <Fragment key={i10}>
                        <div style={{ position: "absolute", left: "0", top: "0", width: "0", height: "0", zIndex: "4", offsetPath: `path('${str(w?.path)}')`, offsetRotate: "0deg", opacity: w?.op, animationName: w?.anim, animationDuration: w?.dur, animationTimingFunction: "linear", animationFillMode: "forwards" }}>
                          <div style={{ position: "absolute", left: "-5px", top: "-5px", width: "10px", height: "10px", backgroundImage: w?.sprite, backgroundSize: "contain", backgroundRepeat: "no-repeat", filter: "drop-shadow(0 1px 1px rgba(20,30,20,.35))", animationName: w?.step, animationDuration: ".36s", animationIterationCount: "infinite" }}></div>
                        </div>
                      </Fragment>
                    ))}
                  </>
                ) : null}
                <div style={{ position: "absolute", left: `${str(g?.nameAX)}px`, top: `${str(g?.nameAY)}px`, height: "16px", opacity: g?.nameShow, transition: "opacity .2s", zIndex: "5", display: "flex", alignItems: "center", gap: "6px", padding: "0 7px", borderRadius: "5px", background: "#fff", boxShadow: "0 1px 3px rgba(30,45,25,.35)" }}>
                  <div style={{ font: "800 7.2px/1 Onest", color: "#1b241d", letterSpacing: ".04em" }}>
                    {show(g?.nameALabel)}
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "3px" }}>
                    <div style={{ width: "5px", height: "8px", borderRadius: "2px", background: "#e8a33d" }}></div>
                    <div style={{ font: "800 8px/1 Unbounded", color: "#1b241d" }}>
                      {show(g?.waitA)}
                    </div>
                  </div>
                </div>
                {each(g?.queueA?.list).map((p, i8) => (
                  <Fragment key={i8}>
                    <div style={{ position: "absolute", left: p?.left, top: p?.top, width: "10px", height: "10px", borderRadius: "50%", filter: "drop-shadow(0 1px 1px rgba(20,30,20,.35))", "--sx": p?.sx, "--sy": p?.sy, transform: `translate(${str(p?.tx)},${str(p?.ty)}) scale(${str(p?.scale)})`, transformOrigin: "bottom center", opacity: p?.op, transition: p?.trans, animationName: p?.arriveName, animationDuration: ".95s", animationTimingFunction: "linear", animationDelay: p?.arriveDelay }}>
                      <div style={{ position: "absolute", inset: "0", backgroundImage: p?.idle, backgroundSize: "contain", backgroundRepeat: "no-repeat", backgroundPosition: "center", opacity: p?.opIdle }}></div>
                      <div style={{ position: "absolute", inset: "0", backgroundImage: p?.f1, backgroundSize: "contain", backgroundRepeat: "no-repeat", backgroundPosition: "center", opacity: "0", animationName: p?.wn1, animationDuration: ".72s", animationTimingFunction: "steps(1)", animationIterationCount: "infinite", animationDelay: p?.walkDelay }}></div>
                      <div style={{ position: "absolute", inset: "0", backgroundImage: p?.f2, backgroundSize: "contain", backgroundRepeat: "no-repeat", backgroundPosition: "center", opacity: "0", animationName: p?.wn2, animationDuration: ".72s", animationTimingFunction: "steps(1)", animationIterationCount: "infinite", animationDelay: p?.walkDelay }}></div>
                      <div style={{ position: "absolute", inset: "0", backgroundImage: p?.f3, backgroundSize: "contain", backgroundRepeat: "no-repeat", backgroundPosition: "center", opacity: "0", animationName: p?.wn3, animationDuration: ".72s", animationTimingFunction: "steps(1)", animationIterationCount: "infinite", animationDelay: p?.walkDelay }}></div>
                      <div style={{ position: "absolute", inset: "0", backgroundImage: p?.f4, backgroundSize: "contain", backgroundRepeat: "no-repeat", backgroundPosition: "center", opacity: "0", animationName: p?.wn4, animationDuration: ".72s", animationTimingFunction: "steps(1)", animationIterationCount: "infinite", animationDelay: p?.walkDelay }}></div>
                      <div style={{ position: "absolute", inset: "0", backgroundImage: p?.f5, backgroundSize: "contain", backgroundRepeat: "no-repeat", backgroundPosition: "center", opacity: "0", animationName: p?.wn5, animationDuration: ".72s", animationTimingFunction: "steps(1)", animationIterationCount: "infinite", animationDelay: p?.walkDelay }}></div>
                      <div style={{ position: "absolute", inset: "0", backgroundImage: p?.f6, backgroundSize: "contain", backgroundRepeat: "no-repeat", backgroundPosition: "center", opacity: "0", animationName: p?.wn6, animationDuration: ".72s", animationTimingFunction: "steps(1)", animationIterationCount: "infinite", animationDelay: p?.walkDelay }}></div>
                      <div style={{ position: "absolute", inset: "0", backgroundImage: p?.f7, backgroundSize: "contain", backgroundRepeat: "no-repeat", backgroundPosition: "center", opacity: "0", animationName: p?.wn7, animationDuration: ".72s", animationTimingFunction: "steps(1)", animationIterationCount: "infinite", animationDelay: p?.walkDelay }}></div>
                      <div style={{ position: "absolute", inset: "0", backgroundImage: p?.f8, backgroundSize: "contain", backgroundRepeat: "no-repeat", backgroundPosition: "center", opacity: "0", animationName: p?.wn8, animationDuration: ".72s", animationTimingFunction: "steps(1)", animationIterationCount: "infinite", animationDelay: p?.walkDelay }}></div>
                      <div style={{ position: "absolute", inset: "0", backgroundImage: p?.back, backgroundSize: "contain", backgroundRepeat: "no-repeat", backgroundPosition: "center", opacity: "0", animationName: p?.backName, animationDuration: ".95s", animationTimingFunction: "linear", animationDelay: p?.walkDelay, animationFillMode: "forwards" }}></div>
                    </div>
                  </Fragment>
                ))}
                <div style={{ position: "absolute", left: `${str(g?.nameBX)}px`, top: `${str(g?.nameBY)}px`, height: "16px", opacity: g?.nameShow, transition: "opacity .2s", zIndex: "5", display: "flex", alignItems: "center", gap: "6px", padding: "0 7px", borderRadius: "5px", background: "#fff", boxShadow: "0 1px 3px rgba(30,45,25,.35)" }}>
                  <div style={{ font: "800 7.2px/1 Onest", color: "#1b241d", letterSpacing: ".04em" }}>
                    {show(g?.nameBLabel)}
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "3px" }}>
                    <div style={{ width: "5px", height: "8px", borderRadius: "2px", background: "#e8a33d" }}></div>
                    <div style={{ font: "800 8px/1 Unbounded", color: "#1b241d" }}>
                      {show(g?.waitB)}
                    </div>
                  </div>
                </div>
                {each(g?.queueB?.list).map((p, i8) => (
                  <Fragment key={i8}>
                    <div style={{ position: "absolute", left: p?.left, top: p?.top, width: "10px", height: "10px", borderRadius: "50%", filter: "drop-shadow(0 1px 1px rgba(20,30,20,.35))", "--sx": p?.sx, "--sy": p?.sy, transform: `translate(${str(p?.tx)},${str(p?.ty)}) scale(${str(p?.scale)})`, transformOrigin: "bottom center", opacity: p?.op, transition: p?.trans, animationName: p?.arriveName, animationDuration: ".95s", animationTimingFunction: "linear", animationDelay: p?.arriveDelay }}>
                      <div style={{ position: "absolute", inset: "0", backgroundImage: p?.idle, backgroundSize: "contain", backgroundRepeat: "no-repeat", backgroundPosition: "center", opacity: p?.opIdle }}></div>
                      <div style={{ position: "absolute", inset: "0", backgroundImage: p?.f1, backgroundSize: "contain", backgroundRepeat: "no-repeat", backgroundPosition: "center", opacity: "0", animationName: p?.wn1, animationDuration: ".72s", animationTimingFunction: "steps(1)", animationIterationCount: "infinite", animationDelay: p?.walkDelay }}></div>
                      <div style={{ position: "absolute", inset: "0", backgroundImage: p?.f2, backgroundSize: "contain", backgroundRepeat: "no-repeat", backgroundPosition: "center", opacity: "0", animationName: p?.wn2, animationDuration: ".72s", animationTimingFunction: "steps(1)", animationIterationCount: "infinite", animationDelay: p?.walkDelay }}></div>
                      <div style={{ position: "absolute", inset: "0", backgroundImage: p?.f3, backgroundSize: "contain", backgroundRepeat: "no-repeat", backgroundPosition: "center", opacity: "0", animationName: p?.wn3, animationDuration: ".72s", animationTimingFunction: "steps(1)", animationIterationCount: "infinite", animationDelay: p?.walkDelay }}></div>
                      <div style={{ position: "absolute", inset: "0", backgroundImage: p?.f4, backgroundSize: "contain", backgroundRepeat: "no-repeat", backgroundPosition: "center", opacity: "0", animationName: p?.wn4, animationDuration: ".72s", animationTimingFunction: "steps(1)", animationIterationCount: "infinite", animationDelay: p?.walkDelay }}></div>
                      <div style={{ position: "absolute", inset: "0", backgroundImage: p?.f5, backgroundSize: "contain", backgroundRepeat: "no-repeat", backgroundPosition: "center", opacity: "0", animationName: p?.wn5, animationDuration: ".72s", animationTimingFunction: "steps(1)", animationIterationCount: "infinite", animationDelay: p?.walkDelay }}></div>
                      <div style={{ position: "absolute", inset: "0", backgroundImage: p?.f6, backgroundSize: "contain", backgroundRepeat: "no-repeat", backgroundPosition: "center", opacity: "0", animationName: p?.wn6, animationDuration: ".72s", animationTimingFunction: "steps(1)", animationIterationCount: "infinite", animationDelay: p?.walkDelay }}></div>
                      <div style={{ position: "absolute", inset: "0", backgroundImage: p?.f7, backgroundSize: "contain", backgroundRepeat: "no-repeat", backgroundPosition: "center", opacity: "0", animationName: p?.wn7, animationDuration: ".72s", animationTimingFunction: "steps(1)", animationIterationCount: "infinite", animationDelay: p?.walkDelay }}></div>
                      <div style={{ position: "absolute", inset: "0", backgroundImage: p?.f8, backgroundSize: "contain", backgroundRepeat: "no-repeat", backgroundPosition: "center", opacity: "0", animationName: p?.wn8, animationDuration: ".72s", animationTimingFunction: "steps(1)", animationIterationCount: "infinite", animationDelay: p?.walkDelay }}></div>
                      <div style={{ position: "absolute", inset: "0", backgroundImage: p?.back, backgroundSize: "contain", backgroundRepeat: "no-repeat", backgroundPosition: "center", opacity: "0", animationName: p?.backName, animationDuration: ".95s", animationTimingFunction: "linear", animationDelay: p?.walkDelay, animationFillMode: "forwards" }}></div>
                    </div>
                  </Fragment>
                ))}
                <div style={{ position: "absolute", left: `${str(g?.nameCX)}px`, top: `${str(g?.nameCY)}px`, height: "16px", opacity: g?.nameCShow, transition: "opacity .2s", zIndex: "5", display: "flex", alignItems: "center", gap: "6px", padding: "0 7px", borderRadius: "5px", background: "#fff", boxShadow: "0 1px 3px rgba(30,45,25,.35)" }}>
                  <div style={{ font: "800 7.2px/1 Onest", color: "#1b241d", letterSpacing: ".04em" }}>
                    {show(g?.nameCLabel)}
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "3px" }}>
                    <div style={{ width: "5px", height: "8px", borderRadius: "2px", background: "#e8a33d" }}></div>
                    <div style={{ font: "800 8px/1 Unbounded", color: "#1b241d" }}>
                      {show(g?.waitC)}
                    </div>
                  </div>
                </div>
                {each(g?.queueC?.list).map((p, i8) => (
                  <Fragment key={i8}>
                    <div style={{ position: "absolute", left: p?.left, top: p?.top, width: "10px", height: "10px", borderRadius: "50%", filter: "drop-shadow(0 1px 1px rgba(20,30,20,.35))", "--sx": p?.sx, "--sy": p?.sy, transform: `translate(${str(p?.tx)},${str(p?.ty)}) scale(${str(p?.scale)})`, transformOrigin: "bottom center", opacity: p?.op, transition: p?.trans, animationName: p?.arriveName, animationDuration: ".95s", animationTimingFunction: "linear", animationDelay: p?.arriveDelay }}>
                      <div style={{ position: "absolute", inset: "0", backgroundImage: p?.idle, backgroundSize: "contain", backgroundRepeat: "no-repeat", backgroundPosition: "center", opacity: p?.opIdle }}></div>
                      <div style={{ position: "absolute", inset: "0", backgroundImage: p?.f1, backgroundSize: "contain", backgroundRepeat: "no-repeat", backgroundPosition: "center", opacity: "0", animationName: p?.wn1, animationDuration: ".72s", animationTimingFunction: "steps(1)", animationIterationCount: "infinite", animationDelay: p?.walkDelay }}></div>
                      <div style={{ position: "absolute", inset: "0", backgroundImage: p?.f2, backgroundSize: "contain", backgroundRepeat: "no-repeat", backgroundPosition: "center", opacity: "0", animationName: p?.wn2, animationDuration: ".72s", animationTimingFunction: "steps(1)", animationIterationCount: "infinite", animationDelay: p?.walkDelay }}></div>
                      <div style={{ position: "absolute", inset: "0", backgroundImage: p?.f3, backgroundSize: "contain", backgroundRepeat: "no-repeat", backgroundPosition: "center", opacity: "0", animationName: p?.wn3, animationDuration: ".72s", animationTimingFunction: "steps(1)", animationIterationCount: "infinite", animationDelay: p?.walkDelay }}></div>
                      <div style={{ position: "absolute", inset: "0", backgroundImage: p?.f4, backgroundSize: "contain", backgroundRepeat: "no-repeat", backgroundPosition: "center", opacity: "0", animationName: p?.wn4, animationDuration: ".72s", animationTimingFunction: "steps(1)", animationIterationCount: "infinite", animationDelay: p?.walkDelay }}></div>
                      <div style={{ position: "absolute", inset: "0", backgroundImage: p?.f5, backgroundSize: "contain", backgroundRepeat: "no-repeat", backgroundPosition: "center", opacity: "0", animationName: p?.wn5, animationDuration: ".72s", animationTimingFunction: "steps(1)", animationIterationCount: "infinite", animationDelay: p?.walkDelay }}></div>
                      <div style={{ position: "absolute", inset: "0", backgroundImage: p?.f6, backgroundSize: "contain", backgroundRepeat: "no-repeat", backgroundPosition: "center", opacity: "0", animationName: p?.wn6, animationDuration: ".72s", animationTimingFunction: "steps(1)", animationIterationCount: "infinite", animationDelay: p?.walkDelay }}></div>
                      <div style={{ position: "absolute", inset: "0", backgroundImage: p?.f7, backgroundSize: "contain", backgroundRepeat: "no-repeat", backgroundPosition: "center", opacity: "0", animationName: p?.wn7, animationDuration: ".72s", animationTimingFunction: "steps(1)", animationIterationCount: "infinite", animationDelay: p?.walkDelay }}></div>
                      <div style={{ position: "absolute", inset: "0", backgroundImage: p?.f8, backgroundSize: "contain", backgroundRepeat: "no-repeat", backgroundPosition: "center", opacity: "0", animationName: p?.wn8, animationDuration: ".72s", animationTimingFunction: "steps(1)", animationIterationCount: "infinite", animationDelay: p?.walkDelay }}></div>
                      <div style={{ position: "absolute", inset: "0", backgroundImage: p?.back, backgroundSize: "contain", backgroundRepeat: "no-repeat", backgroundPosition: "center", opacity: "0", animationName: p?.backName, animationDuration: ".95s", animationTimingFunction: "linear", animationDelay: p?.walkDelay, animationFillMode: "forwards" }}></div>
                    </div>
                  </Fragment>
                ))}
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
                {g?.lifeOn ? (
                  <>
                    <div style={{ position: "absolute", left: "-30px", top: "169px", width: "0", height: "0", zIndex: "3", animationName: "pedR", animationDuration: "26s", animationTimingFunction: "linear", animationIterationCount: "infinite", animationDelay: "3s", animationPlayState: g?.carPlay }}>
                      <div style={{ position: "absolute", left: "-5px", top: "-5px", width: "10px", height: "10px", backgroundImage: "url(art/pax-td-red.png)", backgroundSize: "contain", backgroundRepeat: "no-repeat", filter: "drop-shadow(0 1px 1px rgba(20,30,20,.35))", transform: "rotate(90deg)", animationName: "pedbob", animationDuration: ".42s", animationIterationCount: "infinite" }}></div>
                    </div>
                    <div style={{ position: "absolute", left: "-30px", top: "169px", width: "0", height: "0", zIndex: "3", animationName: "pedR", animationDuration: "26s", animationTimingFunction: "linear", animationIterationCount: "infinite", animationDelay: "16s", animationPlayState: g?.carPlay }}>
                      <div style={{ position: "absolute", left: "-5px", top: "-5px", width: "10px", height: "10px", backgroundImage: "url(art/pax-td-blue.png)", backgroundSize: "contain", backgroundRepeat: "no-repeat", filter: "drop-shadow(0 1px 1px rgba(20,30,20,.35))", transform: "rotate(90deg)", animationName: "pedbob", animationDuration: ".42s", animationIterationCount: "infinite" }}></div>
                    </div>
                    <div style={{ position: "absolute", left: "870px", top: "174px", width: "0", height: "0", zIndex: "3", animationName: "pedL", animationDuration: "29s", animationTimingFunction: "linear", animationIterationCount: "infinite", animationDelay: "8s", animationPlayState: g?.carPlay }}>
                      <div style={{ position: "absolute", left: "-5px", top: "-5px", width: "10px", height: "10px", backgroundImage: "url(art/pax-td-green.png)", backgroundSize: "contain", backgroundRepeat: "no-repeat", filter: "drop-shadow(0 1px 1px rgba(20,30,20,.35))", transform: "rotate(-90deg)", animationName: "pedbob", animationDuration: ".42s", animationIterationCount: "infinite" }}></div>
                    </div>
                    <div style={{ position: "absolute", left: "870px", top: "174px", width: "0", height: "0", zIndex: "3", animationName: "pedL", animationDuration: "29s", animationTimingFunction: "linear", animationIterationCount: "infinite", animationDelay: "21s", animationPlayState: g?.carPlay }}>
                      <div style={{ position: "absolute", left: "-5px", top: "-5px", width: "10px", height: "10px", backgroundImage: "url(art/pax-td-purple.png)", backgroundSize: "contain", backgroundRepeat: "no-repeat", filter: "drop-shadow(0 1px 1px rgba(20,30,20,.35))", transform: "rotate(-90deg)", animationName: "pedbob", animationDuration: ".42s", animationIterationCount: "infinite" }}></div>
                    </div>
                    <div style={{ position: "absolute", left: "-30px", top: "283px", width: "0", height: "0", zIndex: "3", animationName: "pedR", animationDuration: "24s", animationTimingFunction: "linear", animationIterationCount: "infinite", animationDelay: "7s", animationPlayState: g?.carPlay }}>
                      <div style={{ position: "absolute", left: "-5px", top: "-5px", width: "10px", height: "10px", backgroundImage: "url(art/pax-td-purple.png)", backgroundSize: "contain", backgroundRepeat: "no-repeat", filter: "drop-shadow(0 1px 1px rgba(20,30,20,.35))", transform: "rotate(90deg)", animationName: "pedbob", animationDuration: ".42s", animationIterationCount: "infinite" }}></div>
                    </div>
                    <div style={{ position: "absolute", left: "870px", top: "289px", width: "0", height: "0", zIndex: "3", animationName: "pedL", animationDuration: "27s", animationTimingFunction: "linear", animationIterationCount: "infinite", animationDelay: "11s", animationPlayState: g?.carPlay }}>
                      <div style={{ position: "absolute", left: "-5px", top: "-5px", width: "10px", height: "10px", backgroundImage: "url(art/pax-td-blue.png)", backgroundSize: "contain", backgroundRepeat: "no-repeat", filter: "drop-shadow(0 1px 1px rgba(20,30,20,.35))", transform: "rotate(-90deg)", animationName: "pedbob", animationDuration: ".42s", animationIterationCount: "infinite" }}></div>
                    </div>
                    <div style={{ position: "absolute", left: "-30px", top: "283px", width: "0", height: "0", zIndex: "3", animationName: "pedR", animationDuration: "24s", animationTimingFunction: "linear", animationIterationCount: "infinite", animationDelay: "0s", animationPlayState: g?.carPlay }}>
                      <div style={{ position: "absolute", left: "-5px", top: "-5px", width: "10px", height: "10px", backgroundImage: "url(art/pax-td-blue.png)", backgroundSize: "contain", backgroundRepeat: "no-repeat", filter: "drop-shadow(0 1px 1px rgba(20,30,20,.35))", transform: "rotate(90deg)", animationName: "pedbob", animationDuration: ".42s", animationIterationCount: "infinite" }}></div>
                    </div>
                    <div style={{ position: "absolute", left: "-30px", top: "283px", width: "0", height: "0", zIndex: "3", animationName: "pedR", animationDuration: "24s", animationTimingFunction: "linear", animationIterationCount: "infinite", animationDelay: "13s", animationPlayState: g?.carPlay }}>
                      <div style={{ position: "absolute", left: "-5px", top: "-5px", width: "10px", height: "10px", backgroundImage: "url(art/pax-td-green.png)", backgroundSize: "contain", backgroundRepeat: "no-repeat", filter: "drop-shadow(0 1px 1px rgba(20,30,20,.35))", transform: "rotate(90deg)", animationName: "pedbob", animationDuration: ".42s", animationIterationCount: "infinite" }}></div>
                    </div>
                    <div style={{ position: "absolute", left: "870px", top: "289px", width: "0", height: "0", zIndex: "3", animationName: "pedL", animationDuration: "27s", animationTimingFunction: "linear", animationIterationCount: "infinite", animationDelay: "5s", animationPlayState: g?.carPlay }}>
                      <div style={{ position: "absolute", left: "-5px", top: "-5px", width: "10px", height: "10px", backgroundImage: "url(art/pax-td-red.png)", backgroundSize: "contain", backgroundRepeat: "no-repeat", filter: "drop-shadow(0 1px 1px rgba(20,30,20,.35))", transform: "rotate(-90deg)", animationName: "pedbob", animationDuration: ".42s", animationIterationCount: "infinite" }}></div>
                    </div>
                    <div style={{ position: "absolute", left: "870px", top: "289px", width: "0", height: "0", zIndex: "3", animationName: "pedL", animationDuration: "27s", animationTimingFunction: "linear", animationIterationCount: "infinite", animationDelay: "18s", animationPlayState: g?.carPlay }}>
                      <div style={{ position: "absolute", left: "-5px", top: "-5px", width: "10px", height: "10px", backgroundImage: "url(art/pax-td-purple.png)", backgroundSize: "contain", backgroundRepeat: "no-repeat", filter: "drop-shadow(0 1px 1px rgba(20,30,20,.35))", transform: "rotate(-90deg)", animationName: "pedbob", animationDuration: ".42s", animationIterationCount: "infinite" }}></div>
                    </div>
                    <div style={{ position: "absolute", left: "298px", top: "300px", width: "7px", height: "5px", zIndex: "3", transform: "scaleX(1)" }}>
                      <div style={{ position: "absolute", left: "0", top: "0", width: "7px", height: "5px", transformOrigin: "70% 60%", animationName: "peck", animationDuration: "2.6s", animationIterationCount: "infinite", animationDelay: "0s" }}>
                        <div style={{ position: "absolute", left: "0", top: ".5px", width: "5.5px", height: "4px", borderRadius: "50%", background: "#9aa0a6", boxShadow: "0 1px 1px rgba(20,30,20,.3)" }}></div>
                        <div style={{ position: "absolute", left: "4px", top: "0", width: "3px", height: "3px", borderRadius: "50%", background: "#6c7379" }}></div>
                        <div style={{ position: "absolute", left: "6.6px", top: "1.2px", width: "1.4px", height: ".8px", background: "#e0a33a" }}></div>
                      </div>
                    </div>
                    <div style={{ position: "absolute", left: "306px", top: "304px", width: "7px", height: "5px", zIndex: "3", transform: "scaleX(-1)" }}>
                      <div style={{ position: "absolute", left: "0", top: "0", width: "7px", height: "5px", transformOrigin: "70% 60%", animationName: "peck", animationDuration: "2.6s", animationIterationCount: "infinite", animationDelay: "0.9s" }}>
                        <div style={{ position: "absolute", left: "0", top: ".5px", width: "5.5px", height: "4px", borderRadius: "50%", background: "#9aa0a6", boxShadow: "0 1px 1px rgba(20,30,20,.3)" }}></div>
                        <div style={{ position: "absolute", left: "4px", top: "0", width: "3px", height: "3px", borderRadius: "50%", background: "#6c7379" }}></div>
                        <div style={{ position: "absolute", left: "6.6px", top: "1.2px", width: "1.4px", height: ".8px", background: "#e0a33a" }}></div>
                      </div>
                    </div>
                    <div style={{ position: "absolute", left: "338px", top: "270px", width: "7px", height: "5px", zIndex: "3", transform: "scaleX(1)" }}>
                      <div style={{ position: "absolute", left: "0", top: "0", width: "7px", height: "5px", transformOrigin: "70% 60%", animationName: "peck", animationDuration: "2.6s", animationIterationCount: "infinite", animationDelay: "1.7s" }}>
                        <div style={{ position: "absolute", left: "0", top: ".5px", width: "5.5px", height: "4px", borderRadius: "50%", background: "#9aa0a6", boxShadow: "0 1px 1px rgba(20,30,20,.3)" }}></div>
                        <div style={{ position: "absolute", left: "4px", top: "0", width: "3px", height: "3px", borderRadius: "50%", background: "#6c7379" }}></div>
                        <div style={{ position: "absolute", left: "6.6px", top: "1.2px", width: "1.4px", height: ".8px", background: "#e0a33a" }}></div>
                      </div>
                    </div>
                  </>
                ) : null}
                {g?.tutShow ? (
                  <>
                    <div style={{ position: "absolute", left: `${str(g?.tutX)}px`, top: `${str(g?.tutY)}px`, zIndex: "7", transform: "translateX(-50%)", animation: "tutin .35s ease both", display: "flex", alignItems: "center", gap: "9px", background: "#fff", borderRadius: "14px", padding: "9px 14px", boxShadow: "0 6px 18px rgba(20,30,20,.28)", maxWidth: "340px" }}>
                      <div style={{ flex: "none", width: "22px", height: "22px", borderRadius: "50%", background: g?.tutBadge, display: "flex", alignItems: "center", justifyContent: "center", font: "800 11px/1 Unbounded", color: "#22190a", transition: "background .2s" }}>
                        {show(g?.tutStep)}
                      </div>
                      <div style={{ font: "600 11.5px/1.35 Onest", color: "#1b241d", textWrap: "pretty" }}>
                        {show(g?.tutText)}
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
                {g?.goShow ? (
                  <>
                    <div className="press-1" onClick={g?.onStep} style={{ position: "absolute", left: `${str(g?.goX)}px`, top: `${str(g?.goY)}px`, width: "28px", height: "28px", cursor: "pointer" }}>
                      <div style={{ position: "absolute", inset: "-3px", borderRadius: "50%", background: "rgba(226,58,48,.7)", boxShadow: "0 0 12px 4px rgba(226,58,48,.85)", opacity: g?.goDangerOp, animation: "dangerpulse .7s ease-in-out infinite alternate", pointerEvents: "none" }}></div>
                      <img src="art/btn-go.png" style={{ position: "relative", width: "28px", transform: `rotate(${str(g?.goRot)})`, filter: `drop-shadow(0 2px 3px rgba(20,30,20,.35)) ${str(g?.goTint)}`, transition: "filter .2s" }} />
                    </div>
                  </>
                ) : null}
                {g?.trafficOn ? (
                  <>
                    <div style={{ position: "absolute", left: "880px", top: `${str(g?.carY)}px`, width: "0", height: "0", animationName: "carleft", animationDuration: "9s", animationTimingFunction: "linear", animationIterationCount: "infinite", animationDelay: "1.5s", animationPlayState: g?.carPlay }}>
                      <div style={{ position: "absolute", left: "-17px", top: "-9px", width: "34px", height: "18px", background: "rgba(20,30,20,.28)", borderRadius: "7px", filter: "blur(2px)", transform: "translate(2px,3px)" }}></div>
                      <img src="art/car-red.png" style={{ position: "absolute", left: "-17px", top: "-9px", width: "34px", height: "18px", transform: "rotate(180deg)" }} />
                    </div>
                  </>
                ) : null}
                {each(g?.cars).map((c, i8) => (
                  <Fragment key={i8}>
                    <div style={{ position: "absolute", left: `${str(c?.left)}px`, top: `${str(c?.top)}px`, width: "0", height: "0", "--cx0": `${str(c?.x0)}px`, "--cx1": `${str(c?.x1)}px`, transform: c?.rest, opacity: c?.op, animationName: c?.anim, animationDuration: c?.dur, animationTimingFunction: "linear", animationFillMode: "forwards", animationPlayState: g?.carPlay }}>
                      <div style={{ position: "absolute", left: "-16px", top: "-8px", width: "32px", height: "16px", background: "rgba(20,30,20,.3)", borderRadius: "7px", filter: "blur(1.5px)", transform: `translate(1px,1.5px) rotate(${str(c?.rot)})` }}></div>
                      <img src="art/car-red.png" style={{ position: "absolute", left: "-17px", top: "-9px", width: "34px", height: "18px", transform: `rotate(${str(c?.rot)})`, filter: c?.filter }} />
                    </div>
                  </Fragment>
                ))}
                {g?.jamShow ? (
                  <>
                    <div style={{ position: "absolute", left: `${str(g?.jamX)}px`, top: `${str(g?.jamY)}px`, width: "0", height: "0", zIndex: "6", pointerEvents: "none" }}>
                      <div style={{ position: "absolute", left: "-31px", top: "-11px", width: "62px", height: "22px", borderRadius: "11px", background: "#e23a30", color: "#fff", font: "800 10px/22px Onest, sans-serif", letterSpacing: ".04em", textAlign: "center", boxShadow: "0 0 10px 3px rgba(226,58,48,.7)", animation: "dangerpulse .5s ease-in-out infinite alternate" }}>
                        ПРОБКА!
                      </div>
                    </div>
                  </>
                ) : null}
                {g?.crashShow ? (
                  <>
                    <div style={{ position: "absolute", left: `${str(g?.crashX)}px`, top: `${str(g?.crashY)}px`, width: "0", height: "0", zIndex: "6", pointerEvents: "none" }}>
                      <div style={{ position: "absolute", left: "-24px", top: "-24px", width: "48px", height: "48px", borderRadius: "50%", background: "radial-gradient(circle,#fffbe0 0%,#f2c14e 40%,rgba(232,82,74,.9) 66%,rgba(232,82,74,0) 70%)", animation: "crashpop .4s ease-out both" }}></div>
                      <div style={{ position: "absolute", left: "-13px", top: "-14px", font: "800 22px/1 Onest", animation: "crashpop .4s ease-out both" }}>
                        💥
                      </div>
                    </div>
                  </>
                ) : null}
                {each(g?.buses).map((b, i8) => (
                  <Fragment key={i8}>
                    <div data-bus="1" style={{ position: "absolute", left: "0", top: "0", width: "0", height: "0", offsetPath: `path('${str(b?.path)}')`, offsetRotate: "auto", offsetDistance: b?.dist }}>
                      <div style={{ position: "absolute", left: "-15px", top: "-7px", width: "30px", height: "14px", background: "rgba(30,45,25,.28)", borderRadius: "7px", filter: "blur(3px)", opacity: b?.shadowOp }}></div>
                      <img src={b?.img} data-bus-img="1" style={{ position: "absolute", left: "-22px", top: "-8px", width: "34px", transform: `rotate(${str(b?.tdRot)})` }} />
                      <img src={b?.imgOpen} style={{ position: "absolute", left: "-22px", top: "-8px", width: "34px", opacity: b?.doorOpen, transition: "opacity .2s ease", transform: `rotate(${str(b?.tdRot)})` }} />
                    </div>
                    <div data-bus="1" style={{ position: "absolute", left: "0", top: "0", width: "0", height: "0", offsetPath: `path('${str(b?.path)}')`, offsetRotate: "0deg", offsetDistance: b?.dist }}>
                      <div style={{ position: "absolute", left: "-21px", top: "-34px", width: "42px", height: "16px", opacity: b?.gaugeOp, transition: "opacity .2s", display: "flex", alignItems: "center", justifyContent: "center", gap: "3px", background: "#1b241d", borderRadius: "8px", boxShadow: "0 2px 4px rgba(0,0,0,.35)" }}>
                        <div style={{ width: "5px", height: "8px", borderRadius: "2px", background: b?.gaugeFill }}></div>
                        <div style={{ font: "800 9px/1 Unbounded", color: "#fff", letterSpacing: "-.02em" }}>
                          {show(b?.load)}
                        </div>
                      </div>
                    </div>
                  </Fragment>
                ))}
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
                          <div className="hover-5" onClick={g?.onSettings} style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "40px", borderRadius: "13px", background: "#fff", border: "2px solid #e4dfd0", font: "800 10.4px/1 Onest", color: "#4c4a41", cursor: "pointer" }}>
                            НАСТРОЙКИ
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
                {g?.adminOpen ? (
                  <>
                    <div style={{ position: "absolute", inset: "0", zIndex: "13", background: "#12140f", padding: "20px 24px", boxSizing: "border-box", display: "flex", flexDirection: "column", gap: "12px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                        <div className="hover-7" onClick={g?.onCloseAdmin} style={{ width: "30px", height: "30px", borderRadius: "9px", background: "#26332a", display: "flex", alignItems: "center", justifyContent: "center", font: "800 12px/1 Onest", color: "#cfd8cf", cursor: "pointer" }}>
                          ‹
                        </div>
                        <div style={{ display: "flex", flexDirection: "column", gap: "3px" }}>
                          <div style={{ font: "800 17px/1 Unbounded", color: "#f7f3e8" }}>
                            Админ-панель
                          </div>
                          <div style={{ font: "600 8.8px/1 ui-monospace,Menlo,monospace", color: "#8fa392" }}>
                            открытие уровней и быстрый запуск
                          </div>
                        </div>
                        <div style={{ flex: "1" }}></div>
                        <div className="hover-8" onClick={g?.onUnlockAll} style={{ height: "30px", padding: "0 13px", borderRadius: "9px", background: "#3f9b5c", display: "flex", alignItems: "center", font: "800 8.8px/1 Onest", color: "#0e1a12", cursor: "pointer" }}>
                          ОТКРЫТЬ ВСЕ
                        </div>
                        <div className="hover-7" onClick={g?.onLockAll} style={{ height: "30px", padding: "0 13px", borderRadius: "9px", background: "#26332a", display: "flex", alignItems: "center", font: "800 8.8px/1 Onest", color: "#cfd8cf", cursor: "pointer" }}>
                          СБРОСИТЬ ДО 1
                        </div>
                      </div>
                      <div style={{ display: "grid", gridTemplateColumns: "repeat(5,1fr)", gap: "9px" }}>
                        {each(g?.adminLevels).map((lv, i12) => (
                          <Fragment key={i12}>
                            <div style={{ background: "#1b241d", border: `2px solid ${str(lv?.border)}`, borderRadius: "12px", padding: "9px 10px", display: "flex", flexDirection: "column", gap: "6px" }}>
                              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                                <div style={{ font: "800 10px/1 Unbounded", color: "#f7f3e8" }}>
                                  {show(lv?.n)}
                                </div>
                                <div style={{ font: "700 7.2px/1 ui-monospace,Menlo,monospace", color: lv?.stateColor }}>
                                  {show(lv?.stateLabel)}
                                </div>
                              </div>
                              <div style={{ font: "700 8px/1.2 Onest", color: "#8fa392" }}>
                                {show(lv?.name)}
                              </div>
                              <div style={{ font: "600 7.2px/1 ui-monospace,Menlo,monospace", color: "#5f7367" }}>
                                {show(lv?.rules)}
                              </div>
                              <div onClick={lv?.onStart} style={{ height: "24px", borderRadius: "7px", background: lv?.btnBg, display: "flex", alignItems: "center", justifyContent: "center", font: "800 7.6px/1 Onest", color: lv?.btnFg, cursor: lv?.cursor }}>
                                {show(lv?.btnLabel)}
                              </div>
                            </div>
                          </Fragment>
                        ))}
                      </div>
                      <div style={{ marginTop: "auto", display: "flex", alignItems: "center", gap: "14px", font: "600 8px/1.4 ui-monospace,Menlo,monospace", color: "#5f7367" }}>
                        <div>
                          открыто: {show(g?.unlockedCount)} / 10
                        </div>
                        <div>
                          карт в сборке: {show(g?.mapCount)}
                        </div>
                        <div>
                          вместимость автобуса: {show(g?.capInfo)}
                        </div>
                      </div>
                    </div>
                  </>
                ) : null}
                {g?.settingsOpen ? (
                  <>
                    <div style={{ position: "absolute", inset: "0", zIndex: "12", background: "#f7f3e8", padding: "22px 26px", boxSizing: "border-box", display: "flex", flexDirection: "column", gap: "14px" }}>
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
                        <div className="hover-5" onClick={g?.onExit} style={{ height: "32px", padding: "0 14px", borderRadius: "10px", background: "#fff", border: "2px solid #e4dfd0", display: "flex", alignItems: "center", gap: "6px", font: "800 9.6px/1 Onest", color: "#4c4a41", cursor: "pointer" }}>
                          ⌂ ГЛАВНОЕ МЕНЮ
                        </div>
                      </div>
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px 22px" }}>
                        {each(g?.optionList).map((o, i12) => (
                          <Fragment key={i12}>
                            <div className="hover-9" onClick={o?.onToggle} style={{ display: "flex", alignItems: "center", gap: "12px", background: "#fff", border: "2px solid #e4dfd0", borderRadius: "14px", padding: "11px 13px", cursor: "pointer" }}>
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
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
