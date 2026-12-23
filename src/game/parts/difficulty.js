// Выбор сложности: «Новичок», «Любитель», «Водила». Числа — в ../difficulty.js.
// Методы подключаются к GameLogic (см. GameLogic.js), внутри них this — это игра.
//
// Выбранная сложность (difficulty) действует с начала следующего заезда: посреди уровня время
// и пассажиры не меняются. Сложность идущего заезда — this.runDiff, её ставит newGame.
import * as save from '../../storage/save.js';
import { DIFFICULTIES, DEFAULT_DIFFICULTY, difficultyOf } from '../difficulty.js';

export default {
  difficulty() {
    if (this._diff == null) this._diff = difficultyOf(save.loadDifficulty()).id;
    return this._diff;
  },
  setDifficulty(id) {
    this._diff = difficultyOf(id).id;
    save.saveDifficulty(this._diff);
    this.forceUpdate();
  },
  // сложность идущего заезда
  curDiff() { return this.runDiff || this.difficulty(); },
  difficultyVals(g) {
    const sel = this.difficulty(), run = this.curDiff();
    // уровень уже идёт на другой сложности: новая начнётся со следующего заезда
    const later = sel !== run && g.status === 'play' && !g.titleOpen && !g.fromTitle && !g.fromTitleS;
    return {
      difficulties: DIFFICULTIES.map(d => ({ id: d.id, name: d.name, on: d.id === sel, onPick: () => this.setDifficulty(d.id) })),
      difficultyHint: later ? 'начнёт действовать, когда уровень начнётся заново' : difficultyOf(sel).hint,
      // подпись на паузе и итогах: на обычной сложности не нужна
      difficultyTag: run === DEFAULT_DIFFICULTY ? '' : ' · ' + difficultyOf(run).name.toUpperCase(),
    };
  },
};
