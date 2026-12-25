import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import Preloader from './loading/Preloader.jsx';
import { DEFAULT_PROPS } from './game/constants.js';
import './styles/global.css';
// полный экран при первом касании, ещё на прелоадере
import './ui/stage/fullscreen.js';
// ловим предложение браузера установить игру, пока идёт загрузка (Android)
import './ui/stage/install.js';

// Код игры скачивается отдельным файлом, пока на экране уже собирается город прелоадера:
// так прелоадер появляется сразу, а загрузка кода тоже видна на полосе.
const gameCode = Promise.all([
  import('./engine/LogicHost.jsx'),
  import('./game/GameLogic.js'),
  import('./ui/GameView.jsx'),
]).then(([host, logic, view]) => ({ LogicHost: host.default, GameLogic: logic.default, GameView: view.default }));
// примерный размер кода игры в байтах, чтобы он занял честную долю полосы
const GAME_CODE_WEIGHT = 120000;
const EXTRA = [{ weight: GAME_CODE_WEIGHT, promise: gameCode }];

// Сначала прелоадер скачивает код, картинки и звуки, потом под ним запускается игра,
// а прелоадер плавно исчезает.
function App() {
  const [game, setGame] = useState(null);
  const [error, setError] = useState(null);
  const [ready, setReady] = useState(false);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    gameCode.then(setGame, e => { console.error(e); setError('Не удалось загрузить игру. Обновите страницу.'); });
  }, []);
  if (error) return <div className="logic-error">{error}</div>;
  const { LogicHost, GameLogic, GameView } = game || {};
  return (
    <>
      {ready && game && <LogicHost logic={GameLogic} view={GameView} {...DEFAULT_PROPS} />}
      {loading && <Preloader extra={EXTRA} onReady={() => setReady(true)} onGone={() => setLoading(false)} />}
    </>
  );
}

createRoot(document.getElementById('root')).render(<App />);
