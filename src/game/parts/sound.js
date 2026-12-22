// Звуки в игре: после каждого обновления сравниваем состояние с прошлым
// и проигрываем подходящий звук. Сами звуки описаны в src/audio/sfx.js.
// Методы подключаются к GameLogic (см. GameLogic.js), внутри них this — это игра.
import { play, playJingle, setMusicPlace, setMusic, setAmbience, setSfxStyle } from '../../audio/sound.js';
import { MUSIC_PLAN } from '../../audio/music.js';
import { worldOf, worldTrack } from '../worlds.js';
import { BOARD_STEPS, ARROW_STEPS } from '../../audio/sfx.js';

// как часто (мс) могут звучать повторяющиеся звуки: посадка, стрелка, ушедший торопыга,
// сигнал красной стрелки и гудки в пробке. Чтобы не надоедали, когда на карте несколько автобусов
export const SOUND_GAP = { board: 120, arrow: 400, gone: 1500, danger: 5000, honk: 8000 };

export default {
  soundTick(g) {
    const a = this.audio(), muted = a.muted;
    // набор эффектов: мягкий по умолчанию, 8-бит — по настройке «Звуки 8-бит»
    setSfxStyle(this.opts.chipSfx ? 'chip' : 'soft');
    // свой трек у заставки, у меню (уровни, настройки, гараж) и у уровней; у каждого мира свои (см. worlds.js)
    const music = a.music > 0 && !muted;
    // на дороге между мирами — дорожная песня
    const track = g.driveOpen ? (this.opts.chipMusic ? MUSIC_PLAN.road : MUSIC_PLAN.roadSoft)
      : !this.opts.chipMusic ? 'soft'
      : g.garageOpen || g.menuOpen || g.settingsOpen || g.adminOpen || g.worldOpen ? worldOf(g.level).music.menu
      : g.titleOpen ? MUSIC_PLAN.title : worldTrack(g.level);
    if (this._sndMusic !== music + track) { this._sndMusic = music + track; setMusic(music, track); }
    const place = g.status !== 'play' ? 'result' : (g.titleOpen || g.menuOpen || g.settingsOpen || g.adminOpen || g.garageOpen || g.worldOpen) ? 'menu' : 'level';
    if (place !== this._sndPlace) { this._sndPlace = place; setMusicPlace(place); }
    // звуки улицы — только пока идёт уровень, у каждого мира свои (worlds.js, ambience);
    // в дождь и снег (map.weather) вместо них — звуки погоды
    const amb = place === 'level' && !muted && a.sfx > 0 ? (this.curMap && this.curMap.weather) || worldOf(g.level).ambience : null;
    if (this._sndAmb !== amb) { this._sndAmb = amb; setAmbience(amb); }

    const p = this._snd, sig = this._nearSig || '';
    // у каждого автобуса свои посадка и ожидание (на карте их может быть несколько)
    const buses = this.busStates().map(b => ({ load: b.g.bus.load, no: b.g.bus.no, waiting: !!b.g.waiting }));
    this._snd = { runId: g.runId, k: g.coinPop ? g.coinPop.k : 0, buses, crash: !!g.crash,
      status: g.status, time: g.timeLeft, waiting: buses.some(b => b.waiting), sig, gone: g.gone || 0 };
    if (!p || p.runId !== g.runId) return;   // новый уровень: только запоминаем
    if (place === 'menu') return;

    // авария: удар, а через полсекунды — мелодия проигрыша
    if (g.crash && !p.crash) { play('crash'); setTimeout(() => playJingle('lose'), 600); return; }
    if (g.status !== p.status) { playJingle(g.status === 'win' ? 'win' : 'lose'); return; }
    if (g.status !== 'play') return;

    if (this._snd.k !== p.k && g.coinPop) play('coinTrip');
    // частые звуки не чаще, чем раз в gap мс: с несколькими автобусами они иначе сыплются друг на друга
    const often = (name, gap, opts) => {
      const now = Date.now(), last = this._sndLast || (this._sndLast = {});
      if (now - (last[name] || 0) < gap) return;
      last[name] = now;
      play(name, opts);
    };
    buses.forEach((b, i) => {
      const was = p.buses && p.buses[i];
      if (!was) return;
      if (b.no === was.no && b.load > was.load) {
        if (b.load >= this.cap) play('busFull');
        else often('board', SOUND_GAP.board, { shift: BOARD_STEPS[Math.min(b.load - 1, BOARD_STEPS.length - 1)] });
      }
      // у каждого автобуса своя нота стрелки (пентатоника): частые решения звучат как спокойная мелодия
      if (was.waiting && !b.waiting) often('arrow', SOUND_GAP.arrow, { shift: ARROW_STEPS[i % ARROW_STEPS.length] });
    });
    if ((g.gone || 0) > p.gone) often('gone', SOUND_GAP.gone);
    if (g.timeLeft !== p.time && g.timeLeft > 0 && g.timeLeft <= 10) play(g.timeLeft <= 3 ? 'tickLast' : 'tick');
    // новая опасность рядом (красная стрелка) или затор на дороге
    const danger = s => s.replace('J', '');
    if (danger(sig) && danger(sig) !== danger(p.sig) && this._snd.waiting) often('danger', SOUND_GAP.danger);
    if (sig.includes('J') && !p.sig.includes('J')) {
      const now = Date.now();
      if (now - (this._honkAt || 0) >= SOUND_GAP.honk) { this._honkAt = now; this.honk(); }
    }
  },
  // в пробке гудят разные машины (свой набор гудков у каждого мира): случайный гудок, немного выше или ниже,
  // иногда сзади отвечает вторая машина
  honk() {
    const HORNS = worldOf(this.state.g && this.state.g.level).horns;
    const pick = () => HORNS[Math.floor(Math.random() * HORNS.length)];
    const shift = () => Math.round(Math.random() * 4 - 2);
    const first = pick();
    play(first, { shift: shift() });
    if (Math.random() < 0.4) { let second = pick(); if (second === first) second = HORNS[(HORNS.indexOf(first) + 1) % HORNS.length]; play(second, { shift: shift(), delay: .35 + Math.random() * .3 }); }
  },
};
