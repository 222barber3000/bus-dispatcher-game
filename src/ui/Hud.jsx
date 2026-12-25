// Панель сверху: уровень, пассажиры, время, монеты, следующий автобус и кнопки «Звук», «Пауза», «Уровни», «Меню».
import './hud.css';
import VolumeControl from './VolumeControl.jsx';
import { ClockIcon, CoinIcon, RoutesIcon, HomeIcon, PauseIcon, PersonIcon } from './icons.jsx';
import { show, str, each } from './helpers.js';
import { bandClip } from '../game/colors.js';

export default function Hud({ g }) {
  return (
    <>
      {/* --hud: на телефоне панель крупнее (stage.css); пока сверху висит подсказка — обычная и без полоски, чтобы встать рядом */}
      <div data-hud="1" className={"hud glass" + (g?.hudTight ? " hud-tight" : "")} style={{ position: "absolute", left: "14px", top: "10px", zIndex: "8", transform: `scale(calc(${str(g?.hudScale)} * var(--hud, 1)))`, transformOrigin: "top left" }}>
        <div className="hud-level" title={g?.taskLabel}><span className="sr">УРОВЕНЬ </span>{show(g?.levelN)}</div>
        <i></i>
        <div className="hud-item">
          <PersonIcon size={13} />
          <div>{show(g?.delivered)}<span className="hud-mute"> / {show(g?.goal)}</span><span className="sr"> пас.</span></div>
          <div className="hud-bar"><div style={{ width: g?.pct }}></div></div>
        </div>
        <i></i>
        <div className="hud-item" title="Время">
          <ClockIcon size={13} color={g?.clockColor || undefined} />
          <div style={{ color: g?.clockColor || undefined }}>{show(g?.clock)}</div>
        </div>
        <i></i>
        <div data-hud-coins="1" className="hud-item hud-coins" title="Монеты">
          <CoinIcon size={13} />
          <div>{show(g?.coins)}</div>
          <div style={{ position: "absolute", left: "18px", top: "-3px", font: "700 10px/1 Onest", color: "#f2c14e", whiteSpace: "nowrap", opacity: "0", animationName: g?.coinAnim, animationDuration: "1.4s", animationTimingFunction: "ease-out", pointerEvents: "none" }}>
            +{show(g?.coinPopN)}
          </div>
        </div>
        {g?.nextShow ? (
          <>
            <i></i>
            <div className="hud-item">
              <span className="hud-mute" title="Следующий автобус" style={{ font: "500 9.5px/1 Onest" }}>След.</span>
              <div style={{ position: "relative", width: "24px" }}>
                <img src={g?.nextImg} style={{ width: "24px", display: "block" }} />
                {each(g?.nextBands).map(b => <img key={b.c} src={b.img} style={{ position: "absolute", left: "0", top: "0", width: "24px", display: "block", clipPath: bandClip(b) }} />)}
              </div>
            </div>
          </>
        ) : null}
      </div>
      <div className="tools glass" style={{ position: "absolute", right: "14px", top: "10px", zIndex: "8" }}>
        <VolumeControl g={g} where="hud" variant="tool" />
        <div className="tool" data-pause="1" onClick={g?.onPause} role="button" aria-label="Пауза" title="Пауза"><PauseIcon size={17} /></div>
        <div className="tool" data-levels="1" onClick={g?.onMenu} role="button" aria-label="Уровни" title="Уровни"><RoutesIcon size={17} /></div>
        <div className="tool" data-home="1" onClick={g?.onExit} role="button" aria-label="Меню" title="Меню"><HomeIcon size={17} /></div>
      </div>
    </>
  );
}
