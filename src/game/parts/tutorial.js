// Подсказки обучения на уровнях 1–4.
// Методы подключаются к GameLogic (см. GameLogic.js), внутри них this — это игра.
import * as save from '../../storage/save.js';
import { patienceLeft } from '../traits.js';

export default {
  // подсказка на экране: сначала подсказки уровня, а когда их нет — про пожилых и торопыг
  tutorial(g) {
    const l = this.tutorialLevel(g), t = l.tutShow ? l : this.traitTip(g, l);
    if (!t.tutShow) return t;
    // игрок нажал «Скрыть»: эта подсказка больше не показывается до конца заезда (кольцо у «ВПЕРЁД» остаётся)
    if (this.tutHidden(g).has(t.tutText)) return Object.assign({}, t, { tutShow: false });
    const once = l.tutShow ? this._tipActive : this._traitTip;
    return Object.assign({}, t, { onTutHide: () => this.hideTip(t.tutText, once) });
  },
  // скрытые игроком подсказки: свои на каждый заезд уровня
  tutHidden(g) {
    if (!this._tutHidden || this._tutHidden.run !== g.runId) this._tutHidden = { run: g.runId, set: new Set() };
    return this._tutHidden.set;
  },
  hideTip(text, once) {
    this.tutHidden(this.state.g).add(text);
    // разовая подсказка (о новом на уровне, о пожилых, о цветах) считается увиденной и больше не придёт
    if (once) this.markTip(once);
    this.setState(s => ({ g: Object.assign({}, s.g) }));
  },
  // пожилые и торопыги: каждая подсказка один раз, при первой встрече (на любом уровне)
  traitTip(g, off) {
    if (g.status !== 'play' || this.paused(g) || !this.mixed) { this._traitTip = null; return off; }
    const T = (step, text, badge) => ({ tutShow: true, tutRing: false, tutStep: step, tutText: text, tutBadge: badge || '#f2c14e' });
    const all = [].concat(g.qA || [], g.qB || [], g.qC || []), now = this.actNow();
    const atStop = ['a', 'b', 'c', 'd'].includes(g.bus.node) && (g.boarding || g.waiting);
    const oldBoarding = !!g.boarding && all.some(p => p.id === g.boardId && p.trait === 'old');
    const hurryLow = all.some(p => { const l = patienceLeft(this.curMap, p, now); return l != null && l < 0.6; });
    const key = (oldBoarding || (this._traitTip === 'old' && atStop)) && !this.tipSeen('old') ? 'old'
      : hurryLow && !this.tipSeen('hurry') ? 'hurry' : null;
    if (this._traitTip && this._traitTip !== key) this.markTip(this._traitTip);
    this._traitTip = key;
    if (key === 'old') return T('walk', 'Седые — пожилые пассажиры: они садятся втрое медленнее и задерживают посадку.');
    if (key === 'hurry') return T('!', 'У торопыги над головой кольцо: он ждёт недолго. Кольцо покраснело — скоро уйдёт домой и вернётся не сразу.', '#e8a33d');
    return off;
  },
  // first-trip coaching: level 1 — the basics, level 2 — turns across oncoming traffic
  tutorialLevel(g) {
    const off = { tutShow: false, tutRing: false, tutText: '', tutStep: '', tutBadge: '#f2c14e' };
    if ((g.level || 1) === 2 && this.curMap.cars) return this.tutorial2(g, off);
    if ((g.level || 1) === 3) return this.tutorial3(g, off);
    if ((g.level || 1) === 4) return this.tutorial4(g, off);
    if (this.curMap.tip) return this.tutorialTip(g, off);
    if ((g.level || 1) !== 1 || g.status !== 'play' || this.paused(g)) return off;
    if (g.bus.no > 2 || (g.bus.no === 2 && g.bus.node !== 'IN' && !(g.bus.node === 'j1' && g.moving))) return off;
    const atStop = g.bus.node === 'a';
    if (g.bus.no === 2) return { tutShow: true, tutRing: false, tutStep: '✓', tutText: 'Отлично! Едет следующий автобус — забери остальных.' };
    if (atStop && g.boarding) return { tutShow: true, tutRing: false, tutStep: '2', tutText: 'Пассажиры садятся по очереди. Мест в автобусе — ' + this.cap + '.' };
    if (atStop && g.waiting) return { tutShow: true, tutRing: true, tutStep: '3', tutText: 'Нажми «ВПЕРЁД», чтобы увезти пассажиров на работу.' };
    if (atStop && !g.moving) return off;
    const approaching = g.bus.node === 'IN' || g.bus.node === 'j1' || (atStop && g.moving);
    if (approaching) return { tutShow: true, tutRing: false, tutStep: '1', tutText: 'Автобус едет к остановке. Отвези всех жёлтых пассажиров.' };
    return { tutShow: true, tutRing: false, tutStep: '→', tutText: 'Автобус везёт пассажиров на работу.' };
  },
  // подсказки второго уровня: первые два автобуса учат поворотам через встречку
  tutorial2(g, off) {
    if (g.status !== 'play' || this.paused(g)) return off;
    const T = (step, text, danger, ring) => ({ tutShow: true, tutRing: !!ring, tutStep: step, tutText: text, tutBadge: danger ? '#e8524a' : '#f2c14e' });
    if (g.moving && g.hold && g.hold.at) return T('walk', 'На переходе пешеходы — автобус их пропускает.');
    if (g.bus.no > 2 || !g.waiting) return off;
    const dz = this.dangers(g);
    if (g.bus.node === 'j1') return dz.up
      ? T('!', 'Машина близко! Подожди, пока она проедет, — потом поворачивай вверх.', true)
      : T('1', 'Выбери путь стрелкой. Вверх — через встречку: красная стрелка — опасно! Прямо — пустой рейс.');
    if (g.bus.node === 'j2' && g.route === 'up') return dz.merge
      ? T('!', 'Машина справа! Пропусти её, потом жми «ВПЕРЁД».', true)
      : T('2', 'Выезд через встречку: жми «ВПЕРЁД», когда рядом нет машин.', false, true);
    if (g.bus.node === 'j2') return T('2', 'Поворот направо встречку не пересекает — можно ехать.', false, true);
    return off;
  },
  // подсказки третьего уровня: две развилки, вторая — через встречку
  tipSeen(k) {
    if ((this._tipsMem || {})[k]) return true;
    return save.isTipSeen(k);
  },
  markTip(k) {
    this._tipsMem = Object.assign({}, this._tipsMem, { [k]: 1 });
    save.markTipSeen(k);
  },
  // четвёртый уровень: третий цвет
  tutorial4(g, off) {
    if (g.status !== 'play' || this.paused(g)) return off;
    const T = (step, text, danger) => ({ tutShow: true, tutRing: false, tutStep: step, tutText: text, tutBadge: danger ? '#e8524a' : '#f2c14e' });
    // кто не видел подсказку о цветах на 3-м уровне — увидит её здесь; остальным — про новый, синий цвет
    const atFork = g.waiting && g.bus.node === 'j1';
    // первая развилка на выезде: про цветные конечные
    const atExit = g.waiting && !!this.exitFork(g.bus.node, g.route) && this.curMap.terminals;
    const key = atExit ? 'dests' : !atFork ? null : !this.tipSeen('colors') || this._tipActive === 'colors' ? 'colors' : 'colors3';
    // общую подсказку уже показали на этом уровне — про синий отдельно не рассказываем
    if (this._tipActive === 'colors' && key !== 'colors') this.markTip('colors3');
    if (this._tipActive && this._tipActive !== key) { this.markTip(this._tipActive); this._tipActive = null; }
    if (key === 'dests' && !this.tipSeen(key)) { this._tipActive = key; return T('paint', 'Новое: цветные конечные справа! Пассажиры выходят только на конечной своего цвета. Цветная точка на стрелке показывает, куда ведёт выезд.'); }
    if (key && !this.tipSeen(key)) { this._tipActive = key; return T('paint', key === 'colors' ? this.COLOR_TIP : 'Новый цвет — синий! Теперь автобусы трёх цветов: смотри на табличках, где ждут пассажиры цвета автобуса.'); }
    // автобус вернулся с пассажирами: они не доехали до своей конечной
    if (g.again && g.bus.load > 0 && (g.bus.node === 'IN' || g.bus.node === 'j1')) return T('!', 'Пассажиры не доехали до своей конечной — автобус идёт на второй круг. Вези их к конечной их цвета.', true);
    return off;
  },
  // уровни с 5-го: что нового на уровне (map.tip) — один раз, на первой развилке у въезда
  tutorialTip(g, off) {
    if (g.status !== 'play' || this.paused(g)) return off;
    const T = (step, text, danger) => ({ tutShow: true, tutRing: false, tutStep: step, tutText: text, tutBadge: danger ? '#e8524a' : '#f2c14e' });
    const key = g.waiting && g.bus.node === 'j1' ? 'lv' + g.level : null;
    if (this._tipActive && this._tipActive !== key) { this.markTip(this._tipActive); this._tipActive = null; }
    if (key && !this.tipSeen(key)) { this._tipActive = key; return T('★', this.curMap.tip); }
    if (g.again && g.bus.load > 0 && (g.bus.node === 'IN' || g.bus.node === 'j1')) return T('!', 'Пассажиры не доехали до своей конечной — автобус идёт на второй круг. Вези их к конечной их цвета.', true);
    return off;
  },
  // подсказка о цветах: показывается один раз, на первом уровне с цветными пассажирами
  COLOR_TIP: 'Новое: пассажиры разных цветов! Автобус берёт только пассажиров своего цвета — сколько их ждёт, видно на табличке остановки. Следующий автобус — вверху слева.',
  // третий уровень: каждая новая ситуация объясняется один раз, при первой встрече
  tutorial3(g, off) {
    if (g.status !== 'play' || this.paused(g)) return off;
    const T = (step, text, danger) => ({ tutShow: true, tutRing: false, tutStep: step, tutText: text, tutBadge: danger ? '#e8524a' : '#f2c14e' });
    const TIPS = {
      colors: ['paint', this.COLOR_TIP],
      jam: ['!', 'За автобусом пробка! Если очередь дойдёт до перекрёстка — машины столкнутся. Поезжай!', true],
      fork1: ['1', 'Прямо — к Центральной остановке, вниз — к Западной.'],
      fork2: ['2', 'Налево — к Южной, прямо — выезд. Оба пути через встречку: красная стрелка — опасно.'],
      exit: ['3', 'Выезд: выбери направление — прямо, вверх или вниз. Красная стрелка — туда едет машина.'],
      exit2: ['4', 'Ещё один перекрёсток: выбери, куда ехать дальше.']
    };
    const fk = this.curMap.forkJ2;
    const key = this.jamWarn() ? 'jam'
      : !g.waiting ? null
      : g.bus.node === 'j1' && this.colorful && !this.tipSeen('colors') ? 'colors'
      : g.bus.node === 'j1' ? 'fork1'
      : g.bus.node === 'j2' && fk && g.route === fk.route ? 'fork2'
      : this.exitFork(g.bus.node, g.route) ? (g.bus.node === 'G' ? 'exit2' : 'exit') : null;
    if (this._tipActive && this._tipActive !== key) { this.markTip(this._tipActive); this._tipActive = null; }
    if (key && !this.tipSeen(key)) { this._tipActive = key; const t = TIPS[key]; return T(t[0], t[1], t[2]); }
    return off;
  },
};
