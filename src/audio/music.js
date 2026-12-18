// Фоновая музыка, которая собирается кодом (без файлов): лёгкий «городской» грув.
// Аккорды (пэд), бас, отрывистые аккорды на слабые доли, мелодия и тихий хай-хэт.
// 8 тактов, потом повтор; мелодия в каждом проходе чуть меняется.
// Файл без импортов, чтобы его можно было вставить и на страницу прослушивания.

export function createMusic(ctx, out) {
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
      master.gain.cancelScheduledValues(ctx.currentTime); master.gain.setValueAtTime(2, ctx.currentTime);
      timer = setInterval(() => schedule(ctx.currentTime + 0.4), 100);
      schedule(ctx.currentTime + 0.4);
    },
    stop() {
      clearInterval(timer); timer = null;
      const t = ctx.currentTime; master.gain.setValueAtTime(master.gain.value, t); master.gain.linearRampToValueAtTime(0, t + 0.5);
    },
    get playing() { return !!timer; },
  };
}
