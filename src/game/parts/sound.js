// Звуки в игре: после каждого обновления сравниваем состояние с прошлым
// и проигрываем подходящий звук. Сами звуки описаны в src/audio/sfx.js.
// Методы подключаются к GameLogic (см. GameLogic.js), внутри них this — это игра.
import { play, playJingle, setVolumes, setMusicPlace, setMusic } from '../../audio/sound.js';
import { MUSIC_PLAN, levelTrack } from '../../audio/music.js';
import { BOARD_STEPS } from '../../audio/sfx.js';

// гудки машин в пробке (см. JINGLES в sfx.js)
const HORNS = ['hornCar', 'hornBeep', 'hornTruck', 'hornAngry'];

export default {
  soundTick(g) {
    const muted = !this.opts.sound;
    if (this._sndMuted !== muted) { this._sndMuted = muted; setVolumes({ muted }); }
    // свой трек у заставки, у меню (уровни, настройки, гараж) и у групп уровней (см. MUSIC_PLAN в music.js)
    const music = !!this.opts.music && !muted;
    const track = !this.opts.chipMusic ? 'soft'
      : g.garageOpen || g.menuOpen || g.settingsOpen || g.adminOpen ? MUSIC_PLAN.menu
      : g.titleOpen ? MUSIC_PLAN.title : levelTrack(g.level);
    if (this._sndMusic !== music + track) { this._sndMusic = music + track; setMusic(music, track); }
    const place = g.status !== 'play' ? 'result' : (g.titleOpen || g.menuOpen || g.settingsOpen || g.adminOpen || g.garageOpen) ? 'menu' : 'level';
    if (place !== this._sndPlace) { this._sndPlace = place; setMusicPlace(place); }

    const p = this._snd, sig = this._nearSig || '';
    this._snd = { runId: g.runId, k: g.coinPop ? g.coinPop.k : 0, load: g.bus.load, no: g.bus.no, crash: !!g.crash,
      status: g.status, time: g.timeLeft, waiting: !!g.waiting, sig };
    if (!p || p.runId !== g.runId) return;   // новый уровень: только запоминаем
    if (place === 'menu') return;

    // авария: удар, а через полсекунды — мелодия проигрыша
    if (g.crash && !p.crash) { play('crash'); setTimeout(() => playJingle('lose'), 600); return; }
    if (g.status !== p.status) { playJingle(g.status === 'win' ? 'win' : 'lose'); return; }
    if (g.status !== 'play') return;

    if (this._snd.k !== p.k && g.coinPop) play('coinTrip');
    if (g.bus.no === p.no && g.bus.load > p.load) {
      if (g.bus.load >= this.cap) play('busFull');
      else play('board', { shift: BOARD_STEPS[Math.min(g.bus.load - 1, BOARD_STEPS.length - 1)] });
    }
    if (p.waiting && !g.waiting) play('arrow');
    if (g.timeLeft !== p.time && g.timeLeft > 0 && g.timeLeft <= 10) play(g.timeLeft <= 3 ? 'tickLast' : 'tick');
    // новая опасность рядом (красная стрелка) или затор на дороге
    const danger = s => s.replace('J', '');
    if (danger(sig) && danger(sig) !== danger(p.sig) && g.waiting) play('danger');
    if (sig.includes('J') && !p.sig.includes('J')) this.honk();
  },
  // в пробке гудят разные машины: случайный гудок, немного выше или ниже,
  // иногда сзади отвечает вторая машина
  honk() {
    const pick = () => HORNS[Math.floor(Math.random() * HORNS.length)];
    const shift = () => Math.round(Math.random() * 4 - 2);
    const first = pick();
    play(first, { shift: shift() });
    if (Math.random() < 0.4) { let second = pick(); if (second === first) second = HORNS[(HORNS.indexOf(first) + 1) % HORNS.length]; play(second, { shift: shift(), delay: .35 + Math.random() * .3 }); }
  },
};
