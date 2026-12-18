// Пешеходные переходы: где они на пути автобуса и когда на них кто-то есть.
// Методы подключаются к GameLogic (см. GameLogic.js), внутри них this — это игра.
import { spanIn } from '../geometry.js';

export default {
  // пешеход не выходит на «зебру», если по этой дороге в это время проедет машина
  carOnZebra(rect, from, to) {
    if (!this.cars || this._carRun !== this.state.g.runId) return false;
    const now = Date.now(), act = this.actNow();
    return this.cars.some(c => {
      if (!c.active) return false;
      for (let t = from - 400; t <= to + 400; t += 50) {
        const p = this.carPos(c, act + (t - now));
        if (p[0] > rect[0] - 26 && p[0] < rect[2] + 26 && p[1] > rect[1] - 26 && p[1] < rect[3] + 26) return true;
      }
      return false;
    });
  },
  // ---- пешеходные переходы ----
  // прямоугольники «зебр» (с запасом на ширину человека)
  zebraRects() {
    const G = this.curMap.grid;
    return ((G && G.zebras) || []).map(z => z[3] === 'v' ? [z[0] - 3, z[2] - 7, z[1] + 3, z[2] + 7] : [z[2] - 7, z[0] - 3, z[2] + 7, z[1] + 3]);
  },
  // участки маршрута автобуса, проходящие по «зебрам»
  busZebra(dir) {
    // кэш по карте: данные уровней заморожены, поэтому храним его в самой игре
    const m = this.curMap;
    this._zebraCache = this._zebraCache || new WeakMap();
    let zs = this._zebraCache.get(m);
    if (!zs) this._zebraCache.set(m, zs = {});
    if (!zs[dir]) zs[dir] = this.zebraRects().map(r => spanIn(this.lanePts(dir), r)).filter(Boolean);
    return zs[dir];
  },
  // кто-то из пешеходов будет на переходе в промежутке [t1, t2]?
  zebraBusy(t1, t2) {
    const now = Date.now();
    this.zWin = (this.zWin || []).filter(w => w.to > now - 500 && w.runId === this.state.g.runId);
    return this.zWin.some(w => w.from < t2 + 250 && w.to > t1 - 250);
  },
  // автобус стоит перед «зеброй», пока люди не перейдут
  zebraWait() {
    const g = this.state.g;
    if (!g.moving || !g.hold) { this.moveTimer = null; this.arrive(); return; }
    const h = g.hold, now = Date.now(), v = this.speed;
    const tOut = now + (h.zB + 20 - h.d) / v * 1000;
    if (g.status !== 'play' || this.zebraBusy(now, tOut)) {
      if (!h.at && g.status === 'play') this.setState(s => ({ g: Object.assign({}, s.g, { hold: Object.assign({}, s.g.hold, { at: true }) }) }));
      this.moveTimer = this.after('moveTimer', () => this.zebraWait(), 150); return;
    }
    const dur = Math.max(0.05, (h.end - h.d) / v);
    this.busZ = { from: now, to: tOut };
    this.leg = { route: g.route, d0: h.d, d1: h.end, t0: now, v };
    this.setState(s => ({ g: Object.assign({}, s.g, { hold: null, moveDur: dur }) }));
    this.moveTimer = this.after('moveTimer', () => { this.moveTimer = null; this.arrive(); }, Math.round(dur * 1000));
  },
};
