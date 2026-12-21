// Звук игры на Web Audio API. Три канала со своей громкостью:
//   music  — фоновая музыка (громче в меню и гараже, тише на уровне),
//   sfx    — эффекты (ZzFX-звуки из sfx.js и короткие файлы),
//   city   — звуки улицы на уровне (свои у каждого мира, ambience.js); громкость — от ползунка «Звуки».
// Браузер не даёт играть звук до первого нажатия, поэтому контекст создаётся
// и «будится» по нажатию (unlock вызывается сам, подробности — у функции unlock).
import { ZZFX } from './zzfx.js';
import { SFX, JINGLES, SFX_CHIP, JINGLES_CHIP } from './sfx.js';
import { buildTone } from './tones.js';
import { createMusic } from './music.js';
import { createAmbience } from './ambience.js';

// громкость музыки по месту, где игрок (ТЗ, раздел «Фоновая музыка»)
export const MUSIC_LEVEL = { menu: 0.7, level: 0.22, result: 0.12 };
const FADE = 1; // секунды плавного перехода громкости

let ctx = null, master = null;
const bus = {};
const buffers = new Map();
const settings = { music: 0.8, sfx: 0.9, city: 0.6, muted: false };
const SFX_GAIN = 0.45;   // общий запас: ползунок «Звуки» на 100% = 45% от исходной громкости эффектов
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
  // эффекты 8-бит резкие: срезаем верха и держим их тише музыки
  const soft = ctx.createBiquadFilter(); soft.type = 'lowpass'; soft.frequency.value = 3500; soft.Q.value = 0.5;
  bus.sfx.disconnect(); bus.sfx.connect(soft); soft.connect(master);
  applyVolumes(0);
  return ctx;
}

function applyVolumes(fade = FADE) {
  if (!ctx) return;
  const t = ctx.currentTime;
  const set = (g, v) => { g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(v, t + fade); };
  set(master, settings.muted ? 0 : 1);
  set(bus.music, settings.music * (MUSIC_LEVEL[musicPlace] ?? 0.5));
  set(bus.sfx, settings.sfx * SFX_GAIN);
  set(bus.city, settings.city * settings.sfx);
}

// iPhone (Safari и Chrome — оба на движке WebKit) будит звук только по «настоящему» нажатию:
// касание засчитывается при отпускании пальца (touchend / pointerup / click), а не при
// pointerdown. Поэтому слушаем все эти события и не снимаем слушатели, пока звук не заиграет.
// Ещё iOS ставит звук на паузу при сворачивании или звонке (состояние 'interrupted') —
// тогда следующее касание снова его будит.
export function unlock() {
  const c = ensure();
  if (!c) return;
  if (c.state !== 'running') {
    // короткий беззвучный буфер, запущенный прямо из касания, — старый надёжный способ разбудить iOS
    try { const b = c.createBuffer(1, 1, 22050), s = c.createBufferSource(); s.buffer = b; s.connect(c.destination); s.start(0); } catch (e) { /* не страшно */ }
    const p = c.resume && c.resume();
    if (p && p.then) p.then(startWanted, () => {}); else startWanted();
  } else startWanted();
}
// Играет ли уже звук. Прелоадер по этому решает, ждать ли касания перед стартом игры.
export const audioRunning = () => !!ctx && ctx.state === 'running';
// Попытка включить звук без касания. Обычно браузер откажет до первого жеста,
// но часть браузеров разрешает (Chrome — на сайтах, где человек уже часто слушал звук).
export function tryAutoStart() {
  const c = ensure();
  if (c && c.state !== 'running' && c.resume && !document.hidden) c.resume().then(startWanted, () => {});
}
function startWanted() {
  if (!ctx || ctx.state !== 'running') return;
  if (musicWanted) startGenMusic();
  if (ambWanted) startAmbience();
}
if (typeof window !== 'undefined') {
  // на iPhone веб-звук по умолчанию идёт как «звук окружения» и молчит при беззвучном
  // режиме; 'playback' — как у видео: играет всегда (iOS 17+)
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* старый браузер */ }
  const wake = () => { if (!ctx || ctx.state !== 'running') unlock(); };
  for (const ev of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'])
    window.addEventListener(ev, wake, { capture: true, passive: true });
  // Вкладку скрыли (переключились на другую, свернули браузер, заблокировали телефон) —
  // весь звук замолкает; вернулись — играет дальше с того же места.
  if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => {
    if (!ctx) return;
    if (document.hidden) { if (ctx.state === 'running') ctx.suspend().catch(() => {}); }
    else if (ctx.state !== 'running') ctx.resume().then(startWanted, () => {});
  });
}

// громкости каналов 0..1 и общее выключение звука
export function setVolumes(v) { Object.assign(settings, v); applyVolumes(0.15); }
export function getVolumes() { return Object.assign({}, settings); }

// набор эффектов: 'soft' — мягкие (по умолчанию), 'chip' — 8-бит (настройка «Звуки 8-бит»)
let sfxStyle = 'soft';
export function setSfxStyle(style) { sfxStyle = style === 'chip' ? 'chip' : 'soft'; }

// звук по имени из sfx.js (несколько голосов). shift — сдвиг всех нот в полутонах.
export function play(name, opt = {}) {
  const s = sfxStyle === 'chip' ? SFX_CHIP[name] || JINGLES_CHIP[name] : SFX[name] || JINGLES[name];
  if (s) for (const [t, p] of s.notes) playNote(p, (opt.delay || 0) + t, opt.shift || 0);
}
export const playJingle = name => play(name);

// одна нота: параметры ZzFX (массив) или мягкая нота { k, f, len, v } из tones.js
export function playNote(params, delay = 0, shift = 0) {
  const c = ensure(); if (!c || c.state !== 'running') return;
  const soft = !Array.isArray(params);
  const p = !shift ? params : soft ? Object.assign({}, params, { f: params.f * 2 ** (shift / 12) })
    : params.map((x, i) => (i === 2 ? x * 2 ** (shift / 12) : x));
  const key = JSON.stringify(p);
  let buf = buffers.get(key);
  if (!buf) {
    const samples = soft ? buildTone(p, ZZFX.sampleRate) : ZZFX.buildSamples(...p);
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

// музыка, собранная кодом (music.js). Браузер даёт играть звук только после первого клика,
// поэтому до него музыка лишь «заказана» и включится в unlock().
let gen = null, genTrack = null, musicWanted = false, musicTrack = 'title';
// track — имя трека из music.js (TRACKS) или 'soft'; смена трека — с плавным переходом
export function setMusic(on, track = musicTrack) {
  musicWanted = !!on; musicTrack = track;
  if (!on) { if (gen) { gen.dispose(); gen = null; genTrack = null; } return; }
  const c = ensure();
  if (c && c.state === 'running') startGenMusic();
}
function startGenMusic() {
  if (gen && genTrack === musicTrack && gen.playing) return;
  if (gen) gen.dispose();
  gen = createMusic(ctx, bus.music, musicTrack); genTrack = musicTrack;
  gen.start();
}

// где сейчас игрок: 'menu' (меню, гараж), 'level' (идёт уровень), 'result' (экран итога)
export function setMusicPlace(place) {
  if (place === musicPlace) return;
  musicPlace = place;
  applyVolumes();
}

// звуки улицы на уровне: kind — имя из ambience.js (AMBIENCE) или null, чтобы затихли
let amb = null, ambKind = null, ambWanted = null;
export function setAmbience(kind) {
  ambWanted = kind || null;
  if (!ambWanted) { if (amb) { amb.dispose(); amb = null; ambKind = null; } return; }
  const c = ensure();
  if (c && c.state === 'running') startAmbience();
}
function startAmbience() {
  if (amb && ambKind === ambWanted && amb.playing) return;
  if (amb) amb.dispose();
  amb = createAmbience(ctx, bus.city, ambWanted); ambKind = ambWanted;
  amb.start();
}
