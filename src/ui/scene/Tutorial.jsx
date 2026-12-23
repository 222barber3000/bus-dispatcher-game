// Подсказки обучения. Обычная стоит вверху экрана; если есть tutAt (первый уровень) — это облачко
// с хвостиком у самого места действия.
import { show, str } from '../helpers.js';
import { StepIcon, HandIcon } from '../icons.jsx';

const SCENE_W = 844, EDGE = 14;

// «Скрыть»: простая кнопка без оформления, только подчёркнутый текст
function Hide({ g }) {
  return (
    <button type="button" data-tut-hide="1" onClick={e => { e.stopPropagation(); g?.onTutHide?.(); }} style={{ background: "none", border: "none", padding: "0", margin: "0", font: "600 10.5px/1.3 Onest", color: "#5e6a61", textDecoration: "underline", textUnderlineOffset: "2px", cursor: "pointer" }}>
      Скрыть
    </button>
  );
}

function Badge({ g }) {
  return (
    <div style={{ flex: "none", width: "22px", height: "22px", borderRadius: "50%", background: g?.tutBadge, display: "flex", alignItems: "center", justifyContent: "center", font: "800 11px/1 Unbounded", color: "#22190a", transition: "background .2s" }}>
      <StepIcon step={g?.tutStep} />
    </div>
  );
}

// облачко: хвостик точно в точке (x, y), само облачко не вылезает за края сцены
function Bubble({ g }) {
  const { x, y, side } = g.tutAt, down = side === 'down';
  // у левого и правого края облачко прижато к краю, а хвостик остаётся на месте
  const near = x < 140 ? 'left' : x > SCENE_W - 140 ? 'right' : 'mid';
  const pos = near === 'left' ? { left: EDGE - x + 'px' } : near === 'right' ? { right: EDGE - (SCENE_W - x) + 'px' } : { left: '0', transform: 'translateX(-50%)' };
  return (
    <div key={g.tutText} style={{ position: "absolute", left: x + "px", top: y + "px", width: "0", height: "0", zIndex: "7" }}>
      <div className="tut-bubble" style={{ "--from": down ? "-6px" : "6px", position: "absolute", left: "0", top: "0" }}>
        <div data-tut-bubble={g.tutStep} style={{ position: "absolute", ...pos, [down ? 'top' : 'bottom']: "8px", display: "flex", alignItems: "center", gap: "9px", background: "#fff", borderRadius: "14px", padding: "8px 14px 8px 10px", boxShadow: "0 6px 18px rgba(20,30,20,.28)", whiteSpace: "nowrap" }}>
          <Badge g={g} />
          <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: "2px" }}>
            <div style={{ font: "700 14px/1.25 Onest", color: "#1b241d" }}>{show(g.tutText)}</div>
            <Hide g={g} />
          </div>
        </div>
        <div style={{ position: "absolute", left: "-8px", [down ? 'top' : 'bottom']: "0", width: "0", height: "0", borderLeft: "8px solid transparent", borderRight: "8px solid transparent", [down ? 'borderBottom' : 'borderTop']: "9px solid #fff" }}></div>
      </div>
    </div>
  );
}

export default function Tutorial({ g }) {
  return (
    <>
      {g?.tutShow && g?.tutAt ? <Bubble g={g} /> : null}
      {g?.tutShow && !g?.tutAt ? (
        <div style={{ position: "absolute", left: `${str(g?.tutX)}px`, top: `${str(g?.tutY)}px`, zIndex: "7", transform: "translateX(-50%)", animation: "tutin .35s ease both", display: "flex", alignItems: "center", gap: "9px", background: "#fff", borderRadius: "14px", padding: "9px 14px", boxShadow: "0 6px 18px rgba(20,30,20,.28)", maxWidth: `${str(g?.tutW || 340)}px`, boxSizing: "border-box" }}>
          <Badge g={g} />
          <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: "3px" }}>
            <div style={{ font: "600 11.5px/1.35 Onest", color: "#1b241d", textWrap: "pretty" }}>
              {show(g?.tutText)}
            </div>
            <Hide g={g} />
          </div>
        </div>
      ) : null}
      {/* мягкая рамка вокруг тех, о ком подсказка */}
      {g?.tutShow && g?.tutSpot ? (
        <div className="tut-spot" style={{ position: "absolute", left: g.tutSpot.x - g.tutSpot.w / 2 + "px", top: g.tutSpot.y - g.tutSpot.h / 2 + "px", width: g.tutSpot.w + "px", height: g.tutSpot.h + "px", zIndex: "5" }}></div>
      ) : null}
      {g?.tutRing ? (
        <div style={{ position: "absolute", left: `${str(g?.goX)}px`, top: `${str(g?.goY)}px`, width: "28px", height: "28px", zIndex: "6", pointerEvents: "none" }}>
          <div style={{ position: "absolute", inset: "-4px", borderRadius: "50%", border: "3px solid #f2c14e", animation: "tutring 1.1s ease-out infinite" }}></div>
          {/* рука «нажимает» на кнопку: кончик пальца — в её середине */}
          {g?.tutHand ? <div className="tut-hand" data-tut-hand="1"><HandIcon size={34} /></div> : null}
        </div>
      ) : null}
    </>
  );
}
