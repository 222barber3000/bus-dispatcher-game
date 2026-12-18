// Звук игры на Web Audio API. Три канала со своей громкостью:
//   music  — фоновая музыка (громче в меню и гараже, тише на уровне),
//   sfx    — эффекты (ZzFX-звуки из sfx.js и короткие файлы),
//   city   — шум города на уровне.
// Браузер не даёт играть звук до первого нажатия, поэтому контекст создаётся
// и «будится» по первому клику (unlock вызывается сам).
import { ZZFX } from './zzfx.js';
import { SFX, JINGLES } from './sfx.js';

// громкость музыки по месту, где игрок (ТЗ, раздел «Фоновая музыка»)
export const MUSIC_LEVEL = { menu: 0.7, level: 0.22, result: 0.12 };
const FADE = 1; // секунды плавного перехода громкости

let ctx = null, master = null;
const bus = {};
const buffers = new Map();
const settings = { music: 0.8, sfx: 0.9, city: 0.6, muted: false };
let musicSrc = null, musicUrl = null, musicPlace = 'menu';

function ensure() {
  if (ctx) return ctx;
  if (typeof window === 'undefined') return null;   // тесты без браузера
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.connect(ctx.destination);
  for (const k of ['music', 'sfx', 'city']) { bus[k] = ctx.createGain(); bus[k].connect(master); }
  applyVolumes(0);
  return ctx;
}

function applyVolumes(fade = FADE) {
  if (!ctx) return;
  const t = ctx.currentTime;
  const set = (g, v) => { g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(v, t + fade); };
  set(master, settings.muted ? 0 : 1);
  set(bus.music, settings.music * (MUSIC_LEVEL[musicPlace] ?? 0.5));
  set(bus.sfx, settings.sfx);
  set(bus.city, settings.city);
}

export function unlock() {
  const c = ensure();
  if (c && c.state === 'suspended') c.resume();
}
if (typeof window !== 'undefined') {
  const once = () => { unlock(); window.removeEventListener('pointerdown', once); window.removeEventListener('keydown', once); };
  window.addEventListener('pointerdown', once);
  window.addEventListener('keydown', once);
}

// громкости каналов 0..1 и общее выключение звука
export function setVolumes(v) { Object.assign(settings, v); applyVolumes(0.15); }
export function getVolumes() { return Object.assign({}, settings); }

// короткий звук по имени из sfx.js, или по своим параметрам ZzFX
export function play(name, params, delay = 0) {
  const c = ensure(); if (!c || c.state !== 'running') return;
  const p = params || (SFX[name] && SFX[name].params);
  if (!p) return;
  const key = JSON.stringify(p);
  let buf = buffers.get(key);
  if (!buf) {
    const samples = ZZFX.buildSamples(...p);
    buf = c.createBuffer(1, samples.length, ZZFX.sampleRate);
    buf.getChannelData(0).set(samples);
    buffers.set(key, buf);
  }
  const src = c.createBufferSource();
  const g = c.createGain();
  g.gain.value = ZZFX.volume;
  src.buffer = buf;
  src.connect(g).connect(bus.sfx);
  src.start(c.currentTime + delay);
}

// мелодия из нескольких нот (см. JINGLES в sfx.js)
export function playJingle(name) {
  const j = JINGLES[name]; if (!j) return;
  for (const [t, p] of j.notes) play(null, p, t);
}

// фоновая музыка: файл зациклен; смена трека — с плавным переходом
export async function playMusic(url) {
  const c = ensure(); if (!c || url === musicUrl) return;
  musicUrl = url;
  const old = musicSrc;
  if (old) { old.stop(c.currentTime + FADE); }
  if (!url) { musicSrc = null; return; }
  const res = await fetch(url);
  const data = await c.decodeAudioData(await res.arrayBuffer());
  if (musicUrl !== url) return;
  const src = c.createBufferSource();
  src.buffer = data; src.loop = true;
  src.connect(bus.music);
  src.start();
  musicSrc = src;
}

// где сейчас игрок: 'menu' (меню, гараж), 'level' (идёт уровень), 'result' (экран итога)
export function setMusicPlace(place) {
  if (place === musicPlace) return;
  musicPlace = place;
  applyVolumes();
}
