// Машины, пробка и авария.
import { Fragment } from 'react';
import { CrashIcon } from '../icons.jsx';
import { str, each } from '../helpers.js';
import { HeadBeam, HeadLamps } from './NightLights.jsx';

export default function Traffic({ g }) {
  return (
    <>
      {g?.trafficOn ? (
        <>
          <div style={{ position: "absolute", left: "880px", top: `${str(g?.carY)}px`, width: "0", height: "0", animationName: "carleft", animationDuration: "9s", animationTimingFunction: "linear", animationIterationCount: "infinite", animationDelay: "1.5s", animationPlayState: g?.carPlay }}>
            <div style={{ position: "absolute", left: "-13px", top: "-7px", width: "26px", height: "13.8px", background: "rgba(20,30,20,.28)", borderRadius: "7px", filter: "blur(2px)", transform: "translate(2px,3px)" }}></div>
            <img src="art/car/sedan-red.webp" style={{ position: "absolute", left: "-13px", top: "-6.5px", width: "26px", height: "13px", transform: "rotate(180deg)" }} />
          </div>
        </>
      ) : null}
      {each(g?.cars).map((c, i8) => (
        <Fragment key={i8}>
          <div style={{ position: "absolute", left: `${str(c?.left)}px`, top: `${str(c?.top)}px`, width: "0", height: "0", "--cx0": `${str(c?.x0)}px`, "--cx1": `${str(c?.x1)}px`, transform: c?.rest, opacity: c?.op, animationName: c?.anim, animationDuration: c?.dur, animationTimingFunction: "linear", animationFillMode: "forwards", animationPlayState: g?.carPlay }}>
            <div style={{ position: "absolute", left: "-16px", top: "-8px", width: "32px", height: "16px", background: "rgba(20,30,20,.3)", borderRadius: "7px", filter: "blur(1.5px)", transform: `translate(1px,1.5px) rotate(${str(c?.rot)})` }}></div>
            <img src={c?.img} style={{ position: "absolute", left: `${-(c?.w || 26) / 2}px`, top: `${-(c?.h || 13) / 2}px`, width: `${c?.w || 26}px`, height: `${c?.h || 13}px`, transform: `rotate(${str(c?.rot)})` }} />
            {/* ночью: фары и габариты, повёрнутые вместе с машиной */}
            {g?.nightOn ? <div style={{ position: "absolute", left: "0", top: "0", width: "0", height: "0", transform: `rotate(${str(c?.rot)})` }}><HeadBeam front={12} /><HeadLamps front={12} rear={-12} half={4} /></div> : null}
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
            <div style={{ position: "absolute", left: "-14px", top: "-14px", animation: "crashpop .4s ease-out both" }}>
              <CrashIcon size={28} />
            </div>
          </div>
        </>
      ) : null}
    </>
  );
}
