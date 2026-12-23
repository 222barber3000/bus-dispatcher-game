// Остановки: пассажиры, которые идут от домов, таблички остановок и очереди.
import { Fragment } from 'react';
import { show, str, each } from '../helpers.js';

// число ждущих на табличке; на цветных уровнях — по цветам, цвет текущего автобуса выделен
function StopCount({ chips, n }) {
  if (!chips || !chips.length) return (
    <div style={{ display: "flex", alignItems: "center", gap: "3px" }}>
      <div style={{ width: "5px", height: "8px", borderRadius: "2px", background: "#e8a33d" }}></div>
      <div style={{ font: "800 8px/1 Unbounded", color: "#1b241d" }}>
        {show(n)}
      </div>
    </div>
  );
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "3px" }}>
      {chips.map((c, i) => (
        <div key={i} data-chip={c.on ? 'on' : 'off'} style={{ display: "flex", alignItems: "center", gap: "2px", height: "12px", padding: "0 4px 0 2px", borderRadius: "6px", background: c.on ? c.hex : "#eef0ea", boxShadow: c.on ? "0 0 0 1.5px #1b241d" : "none", opacity: c.dim, transition: "opacity .25s, background .25s" }}>
          <div data-icon="1" style={{ width: "8px", height: "8px", backgroundImage: c.img, backgroundSize: "contain", backgroundRepeat: "no-repeat", backgroundPosition: "center", filter: c.on ? "drop-shadow(0 0 1px #fff)" : "none" }}></div>
          <div style={{ font: "800 8px/1 Unbounded", color: c.on && c.hex !== "#f2c14e" ? "#fff" : "#1b241d" }}>
            {show(c.n)}
          </div>
        </div>
      ))}
    </div>
  );
}

// кольцо терпения торопыги: убывает за время его терпения, зелёное → жёлтое → красное;
// на последней четверти над головой появляется «!». key = пассажир, чтобы у нового кольцо начиналось заново
function Patience({ dur, play }) {
  const anim = { animationDuration: dur, animationTimingFunction: "linear", animationFillMode: "forwards", animationPlayState: play };
  return (
    <>
      <svg data-patience="1" viewBox="0 0 16 16" style={{ position: "absolute", left: "-3px", top: "-3px", width: "16px", height: "16px", overflow: "visible", pointerEvents: "none" }}>
        <circle cx="8" cy="8" r="7" fill="none" stroke="rgba(255,255,255,.85)" strokeWidth="3.2" />
        <circle cx="8" cy="8" r="7" fill="none" stroke="#3f9b5c" strokeWidth="2.2" strokeLinecap="round" strokeDasharray="44" transform="rotate(-90 8 8)" style={{ ...anim, animationName: "patring" }} />
      </svg>
      <div style={{ position: "absolute", left: "6px", top: "-11px", width: "8px", height: "8px", borderRadius: "50%", background: "#e8524a", color: "#fff", font: "900 6.5px/8px Unbounded", textAlign: "center", boxShadow: "0 1px 2px rgba(0,0,0,.35)", opacity: 0, ...anim, animationName: "patwarn" }}>!</div>
    </>
  );
}

export default function Stops({ g }) {
  return (
    <>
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
              <div style={{ position: "absolute", left: "0", top: "0", width: "0", height: "0", zIndex: "4", offsetPath: `path('${str(w?.path)}')`, offsetRotate: "auto 90deg", opacity: w?.op, animationName: w?.anim, animationDuration: w?.dur, animationTimingFunction: "linear", animationFillMode: "forwards" }}>
                <div style={{ position: "absolute", left: "-5px", top: "-5px", width: "10px", height: "10px", backgroundImage: w?.sprite, backgroundSize: "contain", backgroundRepeat: "no-repeat", filter: "drop-shadow(0 1px 1px rgba(20,30,20,.35))", animationName: w?.step, animationDuration: ".36s", animationIterationCount: "infinite" }}></div>
                {w?.angry ? <div style={{ position: "absolute", left: "2px", top: "-13px", font: "900 8px/1 Unbounded", color: "#e8524a", textShadow: "0 0 2px #fff,0 0 2px #fff" }}>💢</div> : null}
              </div>
            </Fragment>
          ))}
        </>
      ) : null}
      <div style={{ position: "absolute", left: `${str(g?.nameAX)}px`, top: `${str(g?.nameAY)}px`, height: "16px", opacity: g?.nameShow, transition: "opacity .2s", zIndex: "5", display: "flex", alignItems: "center", gap: "6px", padding: "0 7px", borderRadius: "5px", background: "#fff", boxShadow: "0 1px 3px rgba(30,45,25,.35)" }}>
        <div className="stop-name" style={{ font: "800 7.2px/1 Onest", color: "#1b241d", letterSpacing: ".04em" }}>
          {show(g?.nameALabel)}
        </div>
        <StopCount chips={g?.chipsA} n={g?.waitA} />
      </div>
      {each(g?.queueA?.list).map((p, i8) => (
        <Fragment key={i8}>
          <div style={{ position: "absolute", left: p?.left, top: p?.top, width: "10px", height: "10px", borderRadius: "50%", filter: "drop-shadow(0 1px 1px rgba(20,30,20,.35))", "--sx": p?.sx, "--sy": p?.sy, transform: `translate(${str(p?.tx)},${str(p?.ty)}) scale(${str(p?.scale)})`, transformOrigin: "bottom center", opacity: p?.op, transition: p?.trans, animationName: p?.arriveName, animationDuration: ".95s", animationTimingFunction: "linear", animationDelay: p?.arriveDelay }}>
            <div style={{ position: "absolute", inset: "0", backgroundImage: p?.idle, backgroundSize: "contain", backgroundRepeat: "no-repeat", backgroundPosition: "center", opacity: p?.opIdle }}></div>
            {p?.ringOn ? <Patience key={p.ringKey} dur={p.ringDur} play={p.ringPlay} /> : null}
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
        <div className="stop-name" style={{ font: "800 7.2px/1 Onest", color: "#1b241d", letterSpacing: ".04em" }}>
          {show(g?.nameBLabel)}
        </div>
        <StopCount chips={g?.chipsB} n={g?.waitB} />
      </div>
      {each(g?.queueB?.list).map((p, i8) => (
        <Fragment key={i8}>
          <div style={{ position: "absolute", left: p?.left, top: p?.top, width: "10px", height: "10px", borderRadius: "50%", filter: "drop-shadow(0 1px 1px rgba(20,30,20,.35))", "--sx": p?.sx, "--sy": p?.sy, transform: `translate(${str(p?.tx)},${str(p?.ty)}) scale(${str(p?.scale)})`, transformOrigin: "bottom center", opacity: p?.op, transition: p?.trans, animationName: p?.arriveName, animationDuration: ".95s", animationTimingFunction: "linear", animationDelay: p?.arriveDelay }}>
            <div style={{ position: "absolute", inset: "0", backgroundImage: p?.idle, backgroundSize: "contain", backgroundRepeat: "no-repeat", backgroundPosition: "center", opacity: p?.opIdle }}></div>
            {p?.ringOn ? <Patience key={p.ringKey} dur={p.ringDur} play={p.ringPlay} /> : null}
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
        <div className="stop-name" style={{ font: "800 7.2px/1 Onest", color: "#1b241d", letterSpacing: ".04em" }}>
          {show(g?.nameCLabel)}
        </div>
        <StopCount chips={g?.chipsC} n={g?.waitC} />
      </div>
      {each(g?.queueC?.list).map((p, i8) => (
        <Fragment key={i8}>
          <div style={{ position: "absolute", left: p?.left, top: p?.top, width: "10px", height: "10px", borderRadius: "50%", filter: "drop-shadow(0 1px 1px rgba(20,30,20,.35))", "--sx": p?.sx, "--sy": p?.sy, transform: `translate(${str(p?.tx)},${str(p?.ty)}) scale(${str(p?.scale)})`, transformOrigin: "bottom center", opacity: p?.op, transition: p?.trans, animationName: p?.arriveName, animationDuration: ".95s", animationTimingFunction: "linear", animationDelay: p?.arriveDelay }}>
            <div style={{ position: "absolute", inset: "0", backgroundImage: p?.idle, backgroundSize: "contain", backgroundRepeat: "no-repeat", backgroundPosition: "center", opacity: p?.opIdle }}></div>
            {p?.ringOn ? <Patience key={p.ringKey} dur={p.ringDur} play={p.ringPlay} /> : null}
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
    </>
  );
}
