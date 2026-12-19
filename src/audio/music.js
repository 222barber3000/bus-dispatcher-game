// Фоновая музыка, которая собирается кодом (без файлов).
// Стиль 8-бит (как на приставках 90-х): у каждого экрана и группы уровней свой трек (TRACKS),
// какой трек где играет — в MUSIC_PLAN. Мягкий стиль ('soft') — один спокойный трек на всё.
// Файл без импортов, чтобы его можно было вставить и на страницу прослушивания.

const FADE = 1;   // смена трека: старый затихает, новый вступает за 1 секунду

// какой трек где: заставка, меню (уровни, настройки, гараж), уровни — смена каждые `every` уровней
export const MUSIC_PLAN = { title: 'title', menu: 'depot', levels: ['morning', 'rush', 'evening'], every: 3 };
// Треки уровней теперь задаёт мир (src/game/worlds.js, music.levels); levels здесь — запасной план.
export function levelTrack(level) {
  const L = MUSIC_PLAN.levels;
  return L[Math.min(L.length - 1, Math.floor(((level || 1) - 1) / MUSIC_PLAN.every))];
}

// Треки 8-бит. chords — аккорд на такт (MIDI-ноты), tune — мелодия по восьмым на такт
// (нота, -1 — тянуть, 0 — пауза). kick/snare — шестнадцатые такта с ударами, hat — шаг хай-хэта,
// arp — шаг арпеджио аккорда (1 — шестнадцатые, 2 — восьмые), bass — 'oct' (корень и октава) или 'root',
// intro — сколько тактов первого прохода без мелодии.
const C = [60, 64, 67], Am = [57, 60, 64], Dm = [62, 65, 69], G = [55, 59, 62], Em = [52, 55, 59], F = [53, 57, 60];
export const TRACKS = {
  title: { name: 'Заставка', bpm: 132, chords: [[65, 69, 72], C, Dm, [58, 62, 65], [65, 69, 72], C, [58, 62, 65], C],
    tune: [[72, 77, 81, 84, -1, -1, 81, 84], [84, -1, 79, 76, 79, -1, 0, 0], [74, 77, 81, 86, -1, 84, 81, 77], [79, -1, 77, -1, 74, -1, 0, 0],
           [72, 77, 81, 84, -1, -1, 89, -1], [88, -1, 86, 84, 79, -1, 84, -1], [82, -1, 81, 77, 74, -1, 77, 79], [81, -1, 79, -1, 76, -1, 0, 0]],
    kick: [0, 6, 8], snare: [4, 12], hat: 2, arp: 1, bass: 'oct', intro: 0 },
  depot: { name: 'Депо (меню и гараж)', bpm: 100, chords: [Am, F, C, G, Am, F, G, [64, 68, 71]],
    tune: [[76, -1, -1, -1, 72, -1, 74, -1], [72, -1, -1, -1, 69, -1, -1, -1], [67, -1, 72, -1, 76, -1, 79, -1], [74, -1, -1, -1, 0, 0, 0, 0],
           [76, -1, -1, -1, 81, -1, 79, -1], [77, -1, 76, -1, 72, -1, -1, -1], [74, -1, 71, -1, 67, -1, 71, -1], [68, -1, -1, -1, 0, 0, 0, 0]],
    kick: [0, 8], snare: [], hat: 4, arp: 2, bass: 'root', intro: 0 },
  morning: { name: 'Утренний рейс (уровни 1–3)', bpm: 120, chords: [C, Am, Dm, G, C, Em, F, G],
    tune: [[76, 79, 84, 79, 76, -1, 74, 76], [72, 76, 81, 76, 72, -1, 71, 72], [74, 77, 81, 77, 74, -1, 72, 74], [71, 74, 79, -1, -1, -1, 0, 0],
           [79, -1, 76, 79, 84, -1, 83, 81], [79, -1, 76, 71, 76, -1, 74, 76], [77, 81, 84, 81, 77, -1, 76, 77], [79, -1, 74, -1, 71, -1, 0, 0]],
    kick: [0, 8, 10], snare: [4, 12], hat: 2, arp: 1, bass: 'oct', intro: 4 },
  rush: { name: 'Час пик (уровни 4–6)', bpm: 144, chords: [Dm, [58, 62, 65], C, [57, 61, 64], Dm, [58, 62, 65], [55, 58, 62], [57, 61, 64]],
    tune: [[74, 74, 77, 74, 81, 74, 77, 74], [74, 74, 77, 74, 82, -1, 81, 77], [76, 76, 79, 76, 84, 76, 79, 76], [73, -1, 76, -1, 81, -1, 79, 76],
           [86, -1, 84, 82, 81, -1, 77, -1], [82, -1, 81, 79, 77, -1, 74, -1], [79, -1, 77, 74, 70, -1, 74, -1], [73, -1, 76, -1, 69, -1, 0, 0]],
    kick: [0, 4, 8, 12], snare: [4, 12], hat: 2, arp: 1, bass: 'oct', intro: 2 },
  evening: { name: 'Вечерний город (уровни 7–10)', bpm: 108, chords: [[63, 67, 70], [60, 63, 67], [56, 60, 63], [58, 62, 65], [63, 67, 70], [55, 58, 62], [56, 60, 63], [58, 62, 65]],
    tune: [[79, -1, 75, -1, 70, 72, 75, -1], [79, -1, -1, 77, 75, -1, 72, -1], [75, -1, 72, -1, 68, 70, 72, -1], [74, -1, -1, -1, 0, 0, 70, 72],
           [75, -1, 79, -1, 82, -1, 84, 82], [79, -1, -1, 77, 74, -1, 70, -1], [72, -1, 75, -1, 77, -1, 79, -1], [77, -1, 74, -1, 0, 0, 0, 0]],
    kick: [0, 10], snare: [4, 12], hat: 2, arp: 2, bass: 'root', intro: 2 },
};

// track — имя из TRACKS или 'soft'
export function createMusic(ctx, out, track = 'morning') {
  return track === 'soft' ? createSoft(ctx, out) : createChip(ctx, out, TRACKS[track] || TRACKS.morning);
}

function createSoft(ctx, out) {
  const BPM = 96, S16 = 60 / BPM / 4;                     // длительность шестнадцатой
  const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
  // аккорды по тактам (MIDI-ноты), до мажор: C Am Dm G | C Em F G
  const CHORDS = [[60, 64, 67], [57, 60, 64], [62, 65, 69], [55, 59, 62], [60, 64, 67], [52, 55, 59], [53, 57, 60], [55, 59, 62]];
  const PENTA = [0, 2, 4, 7, 9];                           // мажорная пентатоника от до
  // ритм мелодии на такт (1 — нота, 0 — пауза), два варианта
  const RHYTHM = [[1,0,0,1, 0,0,1,0, 1,0,1,0, 0,0,0,0], [1,0,1,0, 0,1,0,0, 1,0,0,1, 0,0,1,0]];

  const master = ctx.createGain(); master.gain.value = 2; master.connect(out);
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2600; lp.connect(master);
  // общий «зал»: короткое эхо
  const echo = ctx.createDelay(1); echo.delayTime.value = S16 * 3;
  const fb = ctx.createGain(); fb.gain.value = 0.28;
  const wet = ctx.createGain(); wet.gain.value = 0.22;
  echo.connect(fb).connect(echo); echo.connect(wet).connect(lp);

  let noise = null;
  function noiseBuf() {
    if (noise) return noise;
    noise = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.1), ctx.sampleRate);
    const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return noise;
  }
  function tone(t, freq, len, vol, type, att = 0.01, rel = 0.12, toEcho = false, cutoff = 0) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + att);
    g.gain.setValueAtTime(vol, t + Math.max(att, len - rel));
    g.gain.linearRampToValueAtTime(0, t + len);
    let node = o;
    if (cutoff) { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = cutoff; o.connect(f); node = f; }
    node.connect(g); g.connect(lp); if (toEcho) g.connect(echo);
    o.start(t); o.stop(t + len + 0.02);
  }
  function hat(t, vol) {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noiseBuf(); f.type = 'highpass'; f.frequency.value = 7000;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
    s.connect(f).connect(g).connect(lp); s.start(t); s.stop(t + 0.06);
  }
  // псевдослучайность с зерном: мелодия повторяется, но меняется от прохода к проходу
  function rnd(seed) { let x = Math.sin(seed * 999.13) * 43758.55; return x - Math.floor(x); }

  function step(i, t) {                                    // i — номер шестнадцатой с начала
    const s = i % 16, bar = Math.floor(i / 16), pass = Math.floor(bar / 8), ch = CHORDS[bar % 8];
    if (s === 0) for (const m of ch) tone(t, mtof(m), S16 * 16, 0.035, 'triangle', 0.25, 0.4, false, 1400);   // пэд
    if (s === 0 || s === 8 || s === 14) tone(t, mtof(ch[0] - 24), S16 * (s === 14 ? 2 : 5), 0.16, 'triangle', 0.005, 0.08);   // бас
    if (s === 4 || s === 12) for (const m of ch) tone(t, mtof(m + 12), S16 * 1.2, 0.022, 'square', 0.003, 0.05, false, 2200);  // отрывистые аккорды
    if (s % 2 === 0) hat(t, s % 4 === 2 ? 0.05 : 0.025);   // хай-хэт на восьмые
    // мелодия: ноты пентатоники рядом с аккордом, в 2 из 4 тактов фразы
    const rh = RHYTHM[(bar + pass) % 2];
    if (bar % 4 !== 3 && rh[s]) {
      const k = Math.floor(rnd(bar % 8 * 16 + s + (pass % 3) * 131) * PENTA.length);
      const m = 72 + PENTA[k] + (ch[0] % 12 === 7 && k === 0 ? 2 : 0);
      tone(t, mtof(m), S16 * 2.2, 0.05, 'sine', 0.008, 0.15, true);
      tone(t, mtof(m) * 2, S16 * 1.2, 0.012, 'sine', 0.004, 0.08, true);
    }
  }

  let i = 0, next = 0, timer = null;
  // расписать ноты до момента until (секунды на часах ctx)
  function schedule(until) { while (next < until) { step(i, next); i++; next += S16; } }
  return {
    schedule,
    start() {
      if (timer) return;
      i = 0; next = ctx.currentTime + 0.1;
      master.gain.cancelScheduledValues(ctx.currentTime); master.gain.setValueAtTime(0, ctx.currentTime); master.gain.linearRampToValueAtTime(2, ctx.currentTime + FADE);
      timer = setInterval(() => schedule(ctx.currentTime + 0.4), 100);
      schedule(ctx.currentTime + 0.4);
    },
    stop() {
      clearInterval(timer); timer = null;
      const t = ctx.currentTime; master.gain.setValueAtTime(master.gain.value, t); master.gain.linearRampToValueAtTime(0, t + FADE);
    },
    // остановить и через время затухания отключить от выхода
    dispose() { this.stop(); setTimeout(() => { try { master.disconnect(); } catch (e) {} }, FADE * 1000 + 300); },
    get playing() { return !!timer; },
  };
}

// ---- 8-бит: квадратные волны с разной скважностью, треугольный бас, шумовые барабаны ----
function createChip(ctx, out, T) {
  const S16 = 60 / T.bpm / 4;
  const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
  // «пульс» с узкой скважностью — тот самый звук старых приставок
  function pulse(duty) {
    const n = 32, re = new Float32Array(n), im = new Float32Array(n);
    for (let k = 1; k < n; k++) im[k] = (2 / (k * Math.PI)) * Math.sin(k * Math.PI * duty);
    return ctx.createPeriodicWave(re, im);
  }
  const P12 = pulse(0.125), P25 = pulse(0.25), P50 = pulse(0.5);

  const master = ctx.createGain(); master.gain.value = 1; master.connect(out);
  const echo = ctx.createDelay(1); echo.delayTime.value = S16 * 3;
  const fb = ctx.createGain(); fb.gain.value = 0.25; const wet = ctx.createGain(); wet.gain.value = 0.18;
  echo.connect(fb).connect(echo); echo.connect(wet).connect(master);

  let noise = null;
  function noiseBuf() {
    if (noise) return noise;
    // «приставочный» шум: значения держатся по несколько отсчётов
    noise = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.3), ctx.sampleRate);
    const d = noise.getChannelData(0); let v = 0;
    for (let i = 0; i < d.length; i++) { if (i % 4 === 0) v = Math.random() > 0.5 ? 1 : -1; d[i] = v; }
    return noise;
  }
  function note(t, freq, len, vol, wave, toEcho = false) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    if (typeof wave === 'string') o.type = wave; else o.setPeriodicWave(wave);
    o.frequency.value = freq;
    g.gain.setValueAtTime(vol, t);
    g.gain.setValueAtTime(vol, t + len * 0.75);
    g.gain.linearRampToValueAtTime(0, t + len);
    o.connect(g).connect(master); if (toEcho) g.connect(echo);
    o.start(t); o.stop(t + len + 0.01);
    return o;
  }
  function drum(t, kind) {
    if (kind === 'kick') {                       // бочка: треугольник, тон резко падает
      const o = note(t, 160, 0.12, 0.5, 'triangle');
      o.frequency.setValueAtTime(160, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.1);
      return;
    }
    const s = ctx.createBufferSource(), g = ctx.createGain(), f = ctx.createBiquadFilter();
    s.buffer = noiseBuf(); f.type = 'highpass'; f.frequency.value = kind === 'hat' ? 6000 : 1200;
    const len = kind === 'hat' ? 0.03 : 0.14, vol = kind === 'hat' ? 0.07 : 0.22;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + len);
    s.connect(f).connect(g).connect(master); s.start(t); s.stop(t + len + 0.01);
  }

  const bars = T.chords.length;
  function step(i, t) {
    const s = i % 16, bar = Math.floor(i / 16), pass = Math.floor(bar / bars), b = bar % bars, ch = T.chords[b];
    // бас: восьмые «корень–октава» или корень на сильные доли
    if (T.bass === 'oct' ? s % 2 === 0 : (s === 0 || s === 6 || s === 8)) note(t, mtof(ch[0] - 24 + (T.bass === 'oct' && s % 4 === 2 ? 12 : 0)), S16 * (T.bass === 'oct' ? 1.8 : 3.5), 0.28, 'triangle');
    // аккорд быстрым арпеджио
    if (s % T.arp === 0) note(t, mtof(ch[(s / T.arp) % 3] + 12), S16 * T.arp * 0.9, 0.045, P12);
    // барабаны
    if (T.kick.includes(s)) drum(t, 'kick');
    if (T.snare.includes(s)) drum(t, 'snare');
    if (s % T.hat === 0) drum(t, 'hat');
    // мелодия: в первом проходе вступает после вступления, второй голос — с третьего прохода
    if (pass === 0 && b < T.intro) return;
    if (s % 2 === 0) {
      const row = T.tune[b], k = s / 2, m = row[k];
      if (m > 0) {
        let len = 1; while (k + len < 8 && row[k + len] === -1) len++;
        const lead = pass % 2 ? P25 : P50;
        note(t, mtof(m), S16 * 2 * len * 0.92, 0.09, lead, true);
        if (pass >= 2) note(t, mtof(m - (pass % 2 ? 5 : 3)), S16 * 2 * len * 0.92, 0.04, P25);
      }
    }
  }

  let i = 0, next = 0, timer = null;
  function schedule(until) { while (next < until) { step(i, next); i++; next += S16; } }
  return {
    schedule,
    start() {
      if (timer) return;
      const t = ctx.currentTime;
      i = 0; next = t + 0.1;
      master.gain.cancelScheduledValues(t); master.gain.setValueAtTime(0, t); master.gain.linearRampToValueAtTime(1, t + FADE);
      timer = setInterval(() => schedule(ctx.currentTime + 0.4), 100);
      schedule(t + 0.4);
    },
    stop() {
      clearInterval(timer); timer = null;
      const t = ctx.currentTime; master.gain.cancelScheduledValues(t); master.gain.setValueAtTime(master.gain.value, t); master.gain.linearRampToValueAtTime(0, t + FADE);
    },
    // остановить и через время затухания отключить от выхода
    dispose() { this.stop(); setTimeout(() => { try { master.disconnect(); } catch (e) {} }, FADE * 1000 + 300); },
    get playing() { return !!timer; },
  };
}
