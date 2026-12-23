// Выбор маршрута (уровня).
import { Fragment } from 'react';
import { BackIcon, HomeIcon, LockIcon, Stars, MapIcon } from '../icons.jsx';
import { show, str, each, press, covered } from '../helpers.js';
import DifficultyPicker from '../DifficultyPicker.jsx';

export default function LevelMenu({ g }) {
  return (
    <>
      {g?.menuOpen ? (
        <>
          <div className="ui-screen" {...covered(g?.worldOpen)} style={{ zIndex: "11", padding: "18px 26px", display: "flex", flexDirection: "column", gap: "11px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <div className="btn btn-light btn-sm" {...press(g?.onCloseMenu)} style={{ width: "34px", height: "34px", borderRadius: "11px", font: "800 13px/1 Onest" }} aria-label="Назад">
                <BackIcon size={16} />
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "3px" }}>
                <div style={{ font: "800 20px/1 Unbounded", color: "#1b241d" }}>
                  {show(g?.menuTitle)}
                </div>
                <div style={{ font: "600 9.6px/1 Onest", color: "#a8a294" }}>
                  {g?.runGoesOn ? 'Маршрут «ИДЁТ» продолжится с того же места, другой начнётся с начала' : 'Выбери открытый маршрут — уровень начнётся заново'}
                </div>
              </div>
              <div style={{ flex: "1" }}></div>
              {g?.menuPrev || g?.menuNext ? (
                <div data-menu-pages="1" title={g?.menuPageLabel} style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                  <div className={"btn btn-light btn-sm"} data-menu-prev="1" {...press(g?.menuPrev ? g?.onMenuPrev : undefined)} aria-label="Предыдущие маршруты" style={{ width: "34px", height: "34px", borderRadius: "11px", opacity: g?.menuPrev ? 1 : 0.35, cursor: g?.menuPrev ? "pointer" : "default" }}>
                    <BackIcon size={16} />
                  </div>
                  <div className={"btn btn-light btn-sm"} data-menu-next="1" {...press(g?.menuNext ? g?.onMenuNext : undefined)} aria-label="Следующие маршруты" style={{ width: "34px", height: "34px", borderRadius: "11px", opacity: g?.menuNext ? 1 : 0.35, cursor: g?.menuNext ? "pointer" : "default" }}>
                    <span style={{ display: "inline-flex", transform: "scaleX(-1)" }}><BackIcon size={16} /></span>
                  </div>
                </div>
              ) : null}
              <div style={{ display: "flex", alignItems: "center", gap: "6px", background: "#fff", border: "2px solid #e4dfd0", borderRadius: "999px", padding: "6px 12px", font: "800 9.6px/1 Onest", color: "#8b8677" }}>
                {show(g?.progressLabel)}
              </div>
              <div className="btn btn-cream btn-sm" data-world-open="1" {...press(g?.onWorld)} style={{ height: "34px", padding: "0 14px", borderRadius: "11px", font: "800 9.6px/1 Onest" }}>
                <MapIcon size={16} />
                КАРТА МИРА
              </div>
              <div className="btn btn-light btn-sm" {...press(g?.onExit)} style={{ height: "34px", padding: "0 14px", borderRadius: "11px", font: "800 9.6px/1 Onest" }}>
                <HomeIcon size={16} />
                ГЛАВНОЕ МЕНЮ
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <div style={{ font: "800 9.6px/1 Onest", color: "#1b241d" }}>
                Сложность
              </div>
              <DifficultyPicker g={g} where="menu" />
              <div data-difficulty-hint="1" style={{ font: "600 9.6px/1.2 Onest", color: "#8b8677" }}>
                {show(g?.difficultyHint)}
              </div>
            </div>
            <div style={{ flex: "1", display: "grid", gridTemplateColumns: "repeat(5,1fr)", gridTemplateRows: "repeat(2,1fr)", gap: "11px" }}>
              {each(g?.levelPicker).map((lv, i12) => (
                <Fragment key={i12}>
                  <div className="hover-10" data-level={lv?.n} {...press(lv?.locked ? undefined : lv?.onPick)} style={{ position: "relative", borderRadius: "14px", overflow: "hidden", background: "#fff", border: `2px solid ${str(lv?.border)}`, padding: "10px 11px", display: "flex", flexDirection: "column", gap: "5px", cursor: lv?.cursor, opacity: lv?.opacity }}>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                      <div style={{ width: "20px", height: "20px", borderRadius: "7px", background: "#1b241d", color: "#fff", font: "800 9.6px/20px Onest", textAlign: "center" }}>
                        {show(lv?.n)}
                      </div>
                      <div style={{ font: "800 8.8px/1 Onest", color: lv?.badgeColor }}>
                        {lv?.locked ? <LockIcon size={13} color="#b0aa9c" /> : show(lv?.badge)}
                      </div>
                    </div>
                    <div style={{ font: "800 11.2px/1.15 Onest", color: "#1b241d" }}>
                      {show(lv?.name)}
                    </div>
                    <div style={{ font: "700 9.6px/1 Onest", color: "#7a7567" }}>
                      {show(lv?.goalLabel)}
                    </div>
                    {lv?.busesLabel && !lv?.locked ? (
                      <div data-level-buses={lv?.n} style={{ font: "700 9.6px/1 Onest", color: "#3f6f4c" }}>
                        {show(lv.busesLabel)}
                      </div>
                    ) : null}
                    {lv?.starsN ? (
                      <div style={{ display: "flex" }}>
                        <Stars n={lv.starsN} size={12} gap={1} />
                      </div>
                    ) : null}
                  </div>
                </Fragment>
              ))}
            </div>
          </div>
        </>
      ) : null}
    </>
  );
}
