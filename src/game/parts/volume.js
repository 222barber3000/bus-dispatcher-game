// Громкость: кнопка «ЗВУК» с панелью (музыка, звуки, выключить всё) на заставке, на уровне и в настройках.
// Клавиша M включает и выключает звук. Всё запоминается в браузере (save.js → busdisp.audio).
// Методы подключаются к GameLogic (см. GameLogic.js), внутри них this — это игра.
import * as save from '../../storage/save.js';
import { play, setVolumes } from '../../audio/sound.js';

const DEFAULT_AUDIO = { music: 0.8, sfx: 0.9, muted: false };

export default {
  audio() {
    if (!this._audio) { this._audio = save.loadAudio(DEFAULT_AUDIO); setVolumes(this._audio); }
    return this._audio;
  },
  setAudio(next) {
    this._audio = next;
    save.saveAudio(next);
    setVolumes(next);
    this.forceUpdate();
  },
  setVol(kind, v) {
    const a = this.audio(), val = Math.max(0, Math.min(1, v));
    this.setAudio(Object.assign({}, a, { [kind]: val }, val > 0 ? { muted: false } : {}));
    // пример звука, чтобы слышать громкость (не чаще 4 раз в секунду)
    if (kind === 'sfx' && val > 0) { const now = Date.now(); if (!(now - (this._volPing || 0) < 250)) { this._volPing = now; play('coinTrip'); } }
  },
  // «выключить всё»: прежняя громкость сохраняется и вернётся при включении
  toggleMute() {
    const a = this.audio();
    this.setAudio(Object.assign({}, a, { muted: !a.muted }));
    if (a.muted) play('click');
  },
  toggleVolPanel(where) {
    this.setState(s => ({ g: Object.assign({}, s.g, { volOpen: s.g.volOpen === where ? null : where }) }));
  },
  closeVolPanel() { if (this.state.g.volOpen) this.setState(s => ({ g: Object.assign({}, s.g, { volOpen: null }) })); },
  // клавиша M
  volumeKey(e) {
    if ((e.key === 'm' || e.key === 'M' || e.key === 'ь' || e.key === 'Ь') && !e.ctrlKey && !e.metaKey && !e.altKey) {
      const t = e.target && e.target.tagName;
      if (t === 'INPUT' || t === 'TEXTAREA') return;
      this.toggleMute();
    }
  },
  volumeVals(g) {
    const a = this.audio(), off = a.muted || (a.music === 0 && a.sfx === 0);
    return {
      volIcon: off ? 'off' : Math.max(a.music, a.sfx) >= 0.5 ? 'high' : 'low',
      volOpen: g.volOpen || null,
      volMusic: Math.round(a.music * 100), volSfx: Math.round(a.sfx * 100), volMuted: !!a.muted,
      onVolToggle: where => this.toggleVolPanel(where),
      onVolClose: () => this.closeVolPanel(),
      onVolMusic: v => this.setVol('music', v / 100),
      onVolSfx: v => this.setVol('sfx', v / 100),
      onMute: () => this.toggleMute(),
    };
  },
};
