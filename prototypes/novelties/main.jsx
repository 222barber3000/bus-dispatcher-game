// Пробные уровни новинок. Адрес: game.html#rush, #works, #guests; с «-play» на конце играет человек, иначе показ.
import { createRoot } from 'react-dom/client';
import LogicHost from '../../src/engine/LogicHost.jsx';
import { DEFAULT_PROPS } from '../../src/game/constants.js';
import '../../src/styles/global.css';
import '../../src/ui/pseudo.css';
import './extras.css';
import DemoLogic, { demo } from './DemoLogic.js';
import Stage from '../../src/ui/stage/Stage.jsx';
import MapLayer from '../../src/ui/scene/MapLayer.jsx';
import Stops from '../../src/ui/scene/Stops.jsx';
import Terminals from '../../src/ui/scene/Terminals.jsx';
import RouteControls from '../../src/ui/scene/RouteControls.jsx';
import GoButton from '../../src/ui/scene/GoButton.jsx';
import Traffic from '../../src/ui/scene/Traffic.jsx';
import Buses from '../../src/ui/scene/Buses.jsx';
import Hud from '../../src/ui/Hud.jsx';
import CoinFlight from '../../src/ui/scene/CoinFlight.jsx';
import PauseScreen from '../../src/ui/screens/PauseScreen.jsx';
import Confetti from '../../src/ui/scene/Confetti.jsx';
import { Under, Over, End } from './Extras.jsx';

const [id, mode] = location.hash.slice(1).split('-');
if (['rush', 'works', 'guests'].includes(id)) demo.id = id;
demo.watch = mode !== 'play';

function View({ g }) {
  const ctls = g.ctls || [g];
  return (
    <Stage sceneClass={g.frozen ? 'scene-frozen' : ''} sceneStyle={{ background: '#c2d4a8' }}>
      <MapLayer g={g} /><Under g={g} /><Stops g={g} /><Terminals g={g} />
      {ctls.map((c, i) => <RouteControls key={'r' + (c.busId ?? i)} g={{ ...g, ...c }} />)}
      {ctls.map((c, i) => <GoButton key={'g' + (c.busId ?? i)} g={{ ...g, ...c }} />)}
      <Traffic g={g} /><Buses g={g} /><Over g={g} /><Hud g={g} /><CoinFlight fly={g.coinFly} />
      <PauseScreen g={g} /><End g={g} /><Confetti on={g.endWin} />
    </Stage>
  );
}
// страница вокруг игры просит отдать управление человеку
window.addEventListener('message', e => { if (e.source === window.parent && e.data === 'play') demo.watch = false; });
createRoot(document.getElementById('root')).render(<LogicHost logic={DemoLogic} view={View} {...DEFAULT_PROPS} />);
