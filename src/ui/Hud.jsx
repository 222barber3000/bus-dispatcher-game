// Панель сверху: цель, время, монеты, кнопки «Пауза», «Уровни» и «Меню».
import VolumeControl from './VolumeControl.jsx';
import { ClockIcon, CoinIcon, RoutesIcon, HomeIcon, PauseIcon } from './icons.jsx';
import { show, str, each } from './helpers.js';
import { bandClip } from '../game/colors.js';

export default function Hud({ g }) {
  return (
    <>
      {/* --hud: на телефоне панель крупнее (stage.css); пока сверху висит подсказка — обычная и без полоски, чтобы встать рядом */}
      <div data-hud="1" className={g?.hudTight ? "hud-tight" : undefined} style={{ position: "absolute", left: "14px", top: "10px", zIndex: "8", transform: `scale(calc(${str(g?.hudScale)} * var(--hud, 1)))`, transformOrigin: "top left", background: "rgba(255,255,255,.96)", borderRadius: "12px", padding: "6px 10px", display: "flex", alignItems: "center", gap: "9px", boxShadow: "0 4px 10px rgba(20,30,20,.18)" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
          <div style={{ font: "800 7px/1 Onest", color: "#7d848a", letterSpacing: ".04em" }}>
            {show(g?.taskLabel)}
          </div>
          <div style={{ font: "800 11px/1 Unbounded", color: "#1b241d" }}>
            {show(g?.delivered)} / {show(g?.goal)} пас.
          </div>
        </div>
        <div className="hud-bar" style={{ width: "34px", height: "5px", borderRadius: "3px", background: "#e8eae6" }}>
          <div style={{ height: "5px", borderRadius: "3px", background: "#3f9b5c", transition: "width .4s", width: g?.pct }}></div>
        </div>
        <div style={{ width: "1px", height: "20px", background: "#e4e8e0" }}></div>
        <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
          <div style={{ font: "800 7px/1 Onest", color: "#7d848a", letterSpacing: ".04em" }}>
            ВРЕМЯ
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
            <ClockIcon size={11} color={str(g?.clockColor)} />
            <div style={{ font: "800 11px/1 Unbounded", color: g?.clockColor }}>
              {show(g?.clock)}
            </div>
          </div>
        </div>
        <div style={{ width: "1px", height: "20px", background: "#e4e8e0" }}></div>
        <div style={{ display: "flex", flexDirection: "column", gap: "2px", position: "relative" }}>
          <div style={{ font: "800 7px/1 Onest", color: "#7d848a", letterSpacing: ".04em" }}>
            МОНЕТЫ
          </div>
          <div data-hud-coins="1" className="hud-coins" style={{ display: "flex", alignItems: "center", gap: "4px" }}>
            <CoinIcon size={11} />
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
              <div style={{ font: "800 7px/1 Onest", color: "#7d848a", letterSpacing: ".04em" }}>
                СЛЕДУЮЩИЙ
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "4px", height: "11px" }}>
                <div style={{ position: "relative", width: "22px" }}>
                  <img src={g?.nextImg} style={{ width: "22px", display: "block" }} />
                  {each(g?.nextBands).map(b => <img key={b.c} src={b.img} style={{ position: "absolute", left: "0", top: "0", width: "22px", display: "block", clipPath: bandClip(b) }} />)}
                </div>
              </div>
            </div>
          </>
        ) : null}
      </div>
      <div style={{ position: "absolute", right: "14px", top: "10px", zIndex: "8", display: "flex", alignItems: "center", gap: "8px" }}>
        <VolumeControl g={g} where="hud" />
        <div className="btn btn-light btn-sm" data-pause="1" onClick={g?.onPause} aria-label="Пауза" style={{ flexDirection: "column", gap: "3px", padding: "5px 8px", borderRadius: "12px" }}>
          <PauseIcon size={16} color="#1b241d" />
          <div style={{ font: "800 8px/1 Onest", color: "#6b675c", letterSpacing: ".08em" }}>
            ПАУЗА
          </div>
        </div>
        <div className="btn btn-light btn-sm" onClick={g?.onMenu} style={{ flexDirection: "column", gap: "3px", padding: "5px 8px", borderRadius: "12px" }}>
          <RoutesIcon size={16} color="#1b241d" />
          <div style={{ font: "800 8px/1 Onest", color: "#6b675c", letterSpacing: ".08em" }}>
            УРОВНИ
          </div>
        </div>
        <div className="btn btn-light btn-sm" onClick={g?.onExit} style={{ flexDirection: "column", gap: "3px", padding: "5px 8px", borderRadius: "12px" }}>
          <HomeIcon size={16} color="#1b241d" />
          <div style={{ font: "800 8px/1 Onest", color: "#6b675c", letterSpacing: ".08em" }}>
            МЕНЮ
          </div>
        </div>
      </div>
    </>
  );
}
