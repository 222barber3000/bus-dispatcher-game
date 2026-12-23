// Заставка с автобусом и кнопками «Играть», «Гараж», «Настройки».
import { show, press, covered } from '../helpers.js';
import { BusIcon, RoutesIcon, GearIcon, TrophyIcon } from '../icons.jsx';
import VolumeControl from '../VolumeControl.jsx';
import HeroBus from './HeroBus.jsx';
import FullscreenButton from '../stage/FullscreenButton.jsx';

export default function TitleScreen({ g }) {
  return (
    <>
      {g?.titleOpen ? (
        <>
          <div className="ui-screen" {...covered(g?.garageOpen || g?.hallOpen)} style={{ zIndex: "10", display: "flex" }}>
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
              <div style={{ display: "flex", flexDirection: "column", gap: "9px", width: "350px", marginTop: "4px" }}>
                {/* уровень не закончен — сначала предлагаем вернуться в него */}
                <div style={{ display: "flex", gap: "9px" }}>
                  <div className="btn btn-primary" {...press(g?.runGoesOn ? g?.onContinue : g?.onPlay)} style={{ "--d": "5px", flex: "1", height: "50px", borderRadius: "16px", font: "800 16.8px/1 Unbounded" }}>
                    {g?.runGoesOn ? 'ПРОДОЛЖИТЬ' : 'ИГРАТЬ'}
                  </div>
                  {g?.runGoesOn ? (
                    <div className="btn btn-cream" {...press(g?.onMenu)} style={{ "--d": "5px", padding: "0 16px", height: "50px", borderRadius: "16px", font: "800 10.4px/1 Onest" }}>
                      <RoutesIcon size={17} />
                      МАРШРУТЫ
                    </div>
                  ) : null}
                </div>
                <div style={{ display: "flex", gap: "9px" }}>
                  <div className="btn btn-cream" {...press(g?.onGarage)} style={{ flex: "1", height: "40px", borderRadius: "13px", font: "800 10.4px/1 Onest" }}>
                    <BusIcon size={17} />
                    ГАРАЖ
                  </div>
                  <div className="btn btn-cream" data-hall-btn="1" {...press(g?.onHall)} style={{ flex: "1.1", height: "40px", borderRadius: "13px", font: "800 10.4px/1 Onest", position: "relative" }}>
                    <TrophyIcon size={17} />
                    ЗАЛ СЛАВЫ
                    {g?.hallNew ? (
                      <div style={{ position: "absolute", top: "-7px", right: "-5px", minWidth: "18px", height: "18px", padding: "0 5px", boxSizing: "border-box", borderRadius: "999px", background: "#e8524a", color: "#fff", font: "800 9.6px/18px Onest", textAlign: "center", boxShadow: "0 2px 4px rgba(0,0,0,.2)" }}>
                        {g.hallNew}
                      </div>
                    ) : null}
                  </div>
                  <div className="btn btn-light" {...press(g?.onSettings)} style={{ flex: "1", height: "40px", borderRadius: "13px", font: "800 10.4px/1 Onest" }}>
                    <GearIcon size={17} />
                    НАСТРОЙКИ
                  </div>
                </div>
                {g?.adminShow ? (
                  <div className="hover-6" {...press(g?.onAdmin)} style={{ alignSelf: "flex-start", marginTop: "2px", padding: "4px 8px", borderRadius: "7px", background: "rgba(27,36,29,.06)", font: "800 7.2px/1 Onest", color: "#a8a294", letterSpacing: ".14em", cursor: "pointer" }}>
                    ADMIN
                  </div>
                ) : null}
              </div>
            </div>
            <div style={{ width: "422px", position: "relative", overflow: "hidden" }}>
              <HeroBus />
            </div>
            <div style={{ position: "absolute", top: "14px", left: "28px", display: "flex", alignItems: "center", gap: "6px", background: "#fff", border: "2px solid #e4dfd0", borderRadius: "999px", padding: "5px 11px" }}>
              <div style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#3f9b5c" }}></div>
              <div style={{ font: "800 10.4px/1 Onest", color: "#3f9b5c" }}>
                {show(g?.progressLabel)}
              </div>
            </div>
            <div style={{ position: "absolute", right: "18px", top: "14px", zIndex: "11", display: "flex", gap: "8px" }}>
              <FullscreenButton />
              <VolumeControl g={g} where="title" variant="play" />
            </div>
          </div>
        </>
      ) : null}
    </>
  );
}
