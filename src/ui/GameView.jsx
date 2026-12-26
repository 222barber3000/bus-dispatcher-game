// Экран игры. Порядок слоёв важен: кто ниже в списке, тот рисуется поверх.
// Все значения приходят из GameLogic.renderVals() в объекте g.
import './pseudo.css';
import MapLayer from './scene/MapLayer.jsx';
import Stops from './scene/Stops.jsx';
import Terminals from './scene/Terminals.jsx';
import RouteControls from './scene/RouteControls.jsx';
import RiskPop from './scene/RiskPop.jsx';
import CityLife from './scene/CityLife.jsx';
import Tutorial from './scene/Tutorial.jsx';
import GoButton from './scene/GoButton.jsx';
import Traffic from './scene/Traffic.jsx';
import Buses from './scene/Buses.jsx';
import Bonus from './scene/Bonus.jsx';
import SuperButton from './scene/SuperButton.jsx';
import Weather from './scene/Weather.jsx';
import Hud from './Hud.jsx';
import CoinFlight from './scene/CoinFlight.jsx';
import Confetti from './scene/Confetti.jsx';
import Stage from './stage/Stage.jsx';
import RotateHint from './stage/RotateHint.jsx';
import InstallHint from './stage/InstallHint.jsx';
import TitleScreen from './screens/TitleScreen.jsx';
import AdminPanel from './screens/AdminPanel.jsx';
import Settings from './screens/Settings.jsx';
import Garage from './screens/Garage.jsx';
import LevelMenu from './screens/LevelMenu.jsx';
import ResultScreen from './screens/ResultScreen.jsx';
import PauseScreen from './screens/PauseScreen.jsx';
import CrewScreen from './screens/CrewScreen.jsx';
import WorldMap from './screens/WorldMap.jsx';
import DriveMode from './screens/DriveMode.jsx';
import HallOfFame, { TrophyToast } from './screens/HallOfFame.jsx';

export default function GameView({ g }) {
  return (
    <>
      {/* сцена 844×390, вписанная в любой экран (см. stage/Stage.jsx) */}
      <Stage sceneClass={g?.frozen ? 'scene-frozen' : ''} sceneStyle={{ background: "linear-gradient(#cfe0c6 0%,#c2d4a8 100%)" }}>
        <MapLayer g={g} />
        <Stops g={g} />
        <Terminals g={g} />
        {/* у каждого автобуса на карте свои кнопки */}
        {(g?.ctls || [g]).map((c, i) => <RouteControls key={'rc' + (c?.busId ?? i)} g={{ ...g, ...c }} />)}
        <CityLife g={g} />
        <Tutorial g={g} />
        {(g?.ctls || [g]).map((c, i) => <GoButton key={'go' + (c?.busId ?? i)} g={{ ...g, ...c }} />)}
        <Traffic g={g} />
        <Bonus g={g} />
        <Buses g={g} />
        {/* дождь и снег: над автобусами и машинами, под подсказками, монетой и панелью */}
        <Weather g={g} />
        <RiskPop g={g} />
        {/* супер-режим: шкала и кнопка в левом нижнем углу */}
        <SuperButton g={g} />
        <Hud g={g} />
        <CoinFlight fly={g?.coinFly} />
        <PauseScreen g={g} />
        <CrewScreen g={g} />
        <TitleScreen g={g} />
        <AdminPanel g={g} />
        <Settings g={g} />
        <Garage g={g} />
        <LevelMenu g={g} />
        <ResultScreen g={g} />
        <Confetti on={!!(g?.over && g?.won)} />
        <WorldMap g={g} />
        <DriveMode g={g} />
        <HallOfFame g={g} />
        {/* плашка «Достижение получено» — поверх всех экранов */}
        <TrophyToast g={g} />
        {/* «Добавьте игру на экран Домой»: после загрузки, только на телефоне и планшете */}
        <InstallHint />
      </Stage>
      <RotateHint />
    </>
  );
}
