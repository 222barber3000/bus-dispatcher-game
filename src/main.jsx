import { createRoot } from 'react-dom/client';
import LogicHost from './engine/LogicHost.jsx';
import GameLogic from './game/GameLogic.js';
import GameView from './ui/GameView.jsx';
import { DEFAULT_PROPS } from './game/constants.js';
import './styles/global.css';

createRoot(document.getElementById('root')).render(
  <LogicHost logic={GameLogic} view={GameView} {...DEFAULT_PROPS} />
);
