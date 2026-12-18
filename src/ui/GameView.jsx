// Экран игры. Порядок слоёв важен: кто ниже в списке, тот рисуется поверх.
// Все значения приходят из GameLogic.renderVals() в объекте g.
import './pseudo.css';
import MapLayer from './scene/MapLayer.jsx';
import Stops from './scene/Stops.jsx';
import RouteControls from './scene/RouteControls.jsx';
import CityLife from './scene/CityLife.jsx';
import Tutorial from './scene/Tutorial.jsx';
import GoButton from './scene/GoButton.jsx';
import Traffic from './scene/Traffic.jsx';
import Buses from './scene/Buses.jsx';
import Bonus from './scene/Bonus.jsx';
import Hud from './Hud.jsx';
import TitleScreen from './screens/TitleScreen.jsx';
import AdminPanel from './screens/AdminPanel.jsx';
import Settings from './screens/Settings.jsx';
import Garage from './screens/Garage.jsx';
import LevelMenu from './screens/LevelMenu.jsx';
import ResultScreen from './screens/ResultScreen.jsx';

export default function GameView({ g }) {
  return (
    <>
      <section className="dv-turn" id="t2">
        <div className="dv-opts">
          <div className="dv-opt" id="2a">
            <div style={{ padding: "11px", background: "#12140f", borderRadius: "40px", boxShadow: "0 14px 38px rgba(0,0,0,.3)" }}>
              <div style={{ position: "relative", width: "844px", height: "390px", borderRadius: "29px", overflow: "hidden", background: "linear-gradient(#cfe0c6 0%,#c2d4a8 100%)" }}>
                <MapLayer g={g} />
                <Stops g={g} />
                <RouteControls g={g} />
                <CityLife g={g} />
                <Tutorial g={g} />
                <GoButton g={g} />
                <Traffic g={g} />
                <Bonus g={g} />
                <Buses g={g} />
                <Hud g={g} />
                <TitleScreen g={g} />
                <AdminPanel g={g} />
                <Settings g={g} />
                <Garage g={g} />
                <LevelMenu g={g} />
                <ResultScreen g={g} />
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
