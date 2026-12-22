// Супер-режим: шкала копится за отвезённых пассажиров, полная шкала даёт кнопку «СУПЕР» в левом нижнем углу.
// Нажатие включает автопилот (parts/autopilot.js) на SUPER.duration мс: все автобусы на карте
// сами выбирают маршруты, забирают пассажиров и везут на конечные. Пока работает автопилот,
// кнопки маршрутов спрятаны, а шкала не копится. Время автопилота идёт только пока идёт игра.
// Методы подключаются к GameLogic (см. GameLogic.js), внутри них this — это игра.
import { SUPER, superNeed } from '../super.js';
import { play } from '../../audio/sound.js';

export default {
  superOn(g) { g = g || this.state.g; return !!(g && g.superRun); },
  superNeed() { return superNeed(this.goal); },
  // раз в 100 мс (вместе с пассажирами и машинами): копить шкалу, вести автопилот
  superTick() {
    const g = this.state.g;
    if (!g || g.status !== 'play' || this.paused(g)) return;
    if ((g.level || 1) < SUPER.fromLevel) return;
    if (this._spRun !== g.runId) { this._spRun = g.runId; this._spDel = g.delivered || 0; this._spLeft = 0; }
    // шкала: пассажиры, отвезённые без автопилота
    const add = (g.delivered || 0) - this._spDel;
    this._spDel = g.delivered || 0;
    if (add > 0 && !g.superRun) {
      const need = this.superNeed(), was = g.superCharge || 0, now = Math.min(need, was + add);
      if (now !== was) {
        if (now >= need) play('bonusAppear');
        this.setState(s => ({ g: Object.assign({}, s.g, { superCharge: now }) }));
      }
    }
    if (!g.superRun) return;
    this.forBuses(() => this.autoStep());
    this._spLeft -= 100;
    if (this._spLeft <= 0) this.setState(s => ({ g: Object.assign({}, s.g, { superRun: 0 }) }));
  },
  // игрок нажал «СУПЕР»
  superStart() {
    const g = this.state.g;
    if (!g || g.status !== 'play' || this.paused(g) || g.superRun) return;
    if ((g.superCharge || 0) < this.superNeed()) return;
    this._spLeft = SUPER.duration;
    this._apStand = [];
    play('bonusBig');
    this.setState(s => ({ g: Object.assign({}, s.g, { superCharge: 0, superRun: (s.g.superUsed || 0) + 1, superUsed: (s.g.superUsed || 0) + 1 }) }));
  },
  // значения для экрана (ui/scene/SuperButton.jsx); кольцо убывает CSS-анимацией, на паузе стоит
  superVals(g, playing) {
    const lv = g.level || 1;
    if (lv < SUPER.fromLevel || g.status !== 'play') return { superShow: false };
    const need = this.superNeed(), n = Math.min(need, g.superCharge || 0);
    return {
      superShow: true,
      superActive: !!g.superRun,
      superReady: !g.superRun && n >= need,
      superFrac: n / need,
      superKey: 'sp' + g.runId + ':' + (g.superRun || 0),
      superDur: (SUPER.duration / 1000) + 's',
      superState: playing ? 'running' : 'paused',
      onSuper: () => this.superStart(),
    };
  },
};
