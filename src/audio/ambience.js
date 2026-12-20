// Звуки улицы на уровне (канал «city» в sound.js): у каждого мира свой фон, всё собирается кодом.
//   city    — гул города, проезжающие машины, воробьи;
//   night   — тихий гул, сверчки, изредка сова;
//   village — ветер, птицы, кукушка вдалеке;
//   mega    — плотный поток машин и далёкая сирена;
//   rain    — дождь: шелест капель, редкие «кап» и машины по мокрому асфальту (уровни с weather: 'rain');
//   snow    — снег: глухой город, тихий ветер, редкие машины (уровни с weather: 'snow').
// Фон — шум с фильтром (bed), поверх него в случайные моменты звучат события (events):
// [имя, минимальная и максимальная пауза в секундах]. Файл без импортов, его можно вставить и на страницу прослушивания.

const FADE = 1.5;

export const AMBIENCE = {
  city:    { name: 'Город: гул, машины, воробьи', bed: { f: 420, v: 0.12 }, events: [['car', 3, 7], ['sparrow', 6, 14]] },
  night:   { name: 'Ночь: сверчки и сова', bed: { f: 240, v: 0.06 }, events: [['crickets', 1.5, 3.5], ['car', 10, 20], ['owl', 14, 26]] },
  village: { name: 'Деревня: ветер, птицы, кукушка', bed: { f: 650, v: 0.1, wind: true }, events: [['bird', 2, 5], ['cuckoo', 16, 30]] },
  mega:    { name: 'Мегаполис: поток машин и сирена', bed: { f: 520, v: 0.2 }, events: [['car', 1, 3], ['car', 2, 4], ['siren', 15, 28]] },
  rain:    { name: 'Дождь: шелест капель и мокрый асфальт', bed: { f: 380, v: 0.08, rain: 0.05 }, events: [['car', 4, 9], ['drip', 0.3, 1.1], ['drip', 0.5, 1.6]] },
  snow:    { name: 'Снег: тихий ветер, глухие машины', bed: { f: 520, v: 0.06, wind: true }, events: [['car', 7, 14]] },
};

export function createAmbience(ctx, out, kind) {
  const A = AMBIENCE[kind] || AMBIENCE.city;
  const master = ctx.createGain(); master.gain.value = 0; master.connect(out);

  // «коричневый» шум — мягкий, как далёкий гул
  const buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  { const d = buf.getChannelData(0); let v = 0; for (let i = 0; i < d.length; i++) { v = (v + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = v * 3.5; } }
  const noise = (t, len) => { const s = ctx.createBufferSource(); s.buffer = buf; s.loop = true; s.start(t, Math.random() * 1.5); s.stop(t + len); return s; };
  const pan = (p) => { if (!ctx.createStereoPanner) return null; const n = ctx.createStereoPanner(); n.pan.value = p; return n; };
  const chain = (...nodes) => { const list = nodes.filter(Boolean); for (let k = 0; k < list.length - 1; k++) list[k].connect(list[k + 1]); list[list.length - 1].connect(master); return list[0]; };

  // постоянный фон
  let bed = null;
  function startBed() {
    const s = ctx.createBufferSource(); s.buffer = buf; s.loop = true;
    const f = ctx.createBiquadFilter(); f.type = A.bed.wind ? 'bandpass' : 'lowpass'; f.frequency.value = A.bed.f; f.Q.value = A.bed.wind ? 0.8 : 0.5;
    const g = ctx.createGain(); g.gain.value = A.bed.v;
    s.connect(f).connect(g).connect(master); s.start();
    let lfo = null;
    if (A.bed.wind) {        // ветер: громкость и «высота» медленно гуляют
      lfo = ctx.createOscillator(); lfo.frequency.value = 0.09;
      const depth = ctx.createGain(); depth.gain.value = A.bed.v * 0.8; lfo.connect(depth).connect(g.gain);
      const fd = ctx.createGain(); fd.gain.value = 250; lfo.connect(fd).connect(f.frequency); lfo.start();
    }
    let hiss = null;
    if (A.bed.rain) {        // дождь: белый шум между 900 и 7000 Гц — шелест капель по асфальту и крышам
      const wb = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), d = wb.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      hiss = ctx.createBufferSource(); hiss.buffer = wb; hiss.loop = true;
      const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 900; hp.Q.value = 0.4;
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 7000; lp.Q.value = 0.4;
      const hg = ctx.createGain(); hg.gain.value = A.bed.rain;
      hiss.connect(hp).connect(lp).connect(hg).connect(master); hiss.start();
    }
    bed = { s, lfo, hiss };
  }

  function tone(t, f0, f1, len, vol, type = 'sine', p = 0, att = 0.01) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + len);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + att); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(chain(g, pan(p))); o.start(t); o.stop(t + len + 0.02);
  }

  const R = (a, b) => a + Math.random() * (b - a);
  const SOUNDS = {
    // машина проезжает мимо: шум нарастает и стихает, слева направо (или наоборот)
    car(t) {
      const len = R(2, 3.2), dir = Math.random() < 0.5 ? -1 : 1, s = noise(t, len);
      const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 1.2;
      f.frequency.setValueAtTime(260, t); f.frequency.linearRampToValueAtTime(R(600, 800), t + len / 2); f.frequency.linearRampToValueAtTime(240, t + len);
      const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(R(0.9, 1.4), t + len / 2); g.gain.linearRampToValueAtTime(0, t + len);
      const p = pan(-0.8 * dir); if (p) { p.pan.setValueAtTime(-0.8 * dir, t); p.pan.linearRampToValueAtTime(0.8 * dir, t + len); }
      s.connect(chain(f, g, p));
    },
    // воробьи: короткое «чик-чирик»
    sparrow(t) { const p = R(-0.6, 0.6); for (let k = 0, n = 2 + Math.floor(R(0, 3)); k < n; k++) tone(t + k * 0.11, R(2800, 3300), R(4200, 4800), 0.06, 0.07, 'sine', p); },
    // сверчок: быстрая трель на одной высоте, двое — с разных сторон
    crickets(t) {
      for (const p of [-0.5, 0.5]) {
        const t0 = t + R(0, 0.6), f = R(4200, 4700);
        for (let k = 0, n = 6 + Math.floor(R(0, 5)); k < n; k++) tone(t0 + k * 0.045, f, f * 0.98, 0.025, 0.022, 'sine', p, 0.003);
      }
    },
    // сова: «у-у… у-у»
    owl(t) { const p = R(-0.7, 0.7); tone(t, 390, 340, 0.4, 0.09, 'sine', p, 0.06); tone(t + 0.7, 400, 350, 0.25, 0.08, 'sine', p, 0.05); tone(t + 1.0, 390, 330, 0.45, 0.085, 'sine', p, 0.06); },
    // птица на дереве: несколько свистов разной высоты
    bird(t) { const p = R(-0.8, 0.8); let x = t; for (let k = 0, n = 3 + Math.floor(R(0, 3)); k < n; k++) { const f = R(2200, 3200); tone(x, f, f * R(0.85, 1.25), R(0.08, 0.14), 0.07, 'sine', p); x += R(0.1, 0.18); } },
    // кукушка вдалеке: «ку-ку» два-три раза
    cuckoo(t) { const p = R(-0.6, 0.6); for (let k = 0, n = 2 + Math.floor(R(0, 2)); k < n; k++) { tone(t + k * 0.7, 660, 650, 0.2, 0.07, 'sine', p, 0.02); tone(t + k * 0.7 + 0.24, 525, 515, 0.3, 0.07, 'sine', p, 0.02); } },
    // капля с крыши или в лужу: короткий «кап» сверху вниз
    drip(t) { const f = R(1400, 2400); tone(t, f, f * 0.55, R(0.04, 0.07), R(0.025, 0.045), 'sine', R(-0.8, 0.8), 0.002); },
    // сирена далеко: тон плавно ходит вверх-вниз
    siren(t) {
      const len = R(3, 4.5), o = ctx.createOscillator(), lfo = ctx.createOscillator(), depth = ctx.createGain(), g = ctx.createGain(), f = ctx.createBiquadFilter();
      o.type = 'triangle'; o.frequency.value = 760; lfo.type = 'triangle'; lfo.frequency.value = 0.55; depth.gain.value = 180;
      lfo.connect(depth).connect(o.frequency); f.type = 'bandpass'; f.frequency.value = 900; f.Q.value = 0.7;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.09, t + len * 0.4); g.gain.linearRampToValueAtTime(0, t + len);
      o.connect(chain(f, g, pan(R(-0.7, 0.7)))); o.start(t); lfo.start(t); o.stop(t + len); lfo.stop(t + len);
    },
  };

  let timer = null, due = [];
  function tick() {
    const now = ctx.currentTime;
    A.events.forEach(([name, a, b], k) => { if (now >= due[k]) { SOUNDS[name](due[k] + 0.05); due[k] = Math.max(now, due[k]) + R(a, b); } });
  }
  return {
    start() {
      if (timer) return;
      const t = ctx.currentTime;
      if (!bed) startBed();
      due = A.events.map(([, a, b]) => t + R(a, b) * 0.5);
      master.gain.cancelScheduledValues(t); master.gain.setValueAtTime(master.gain.value, t); master.gain.linearRampToValueAtTime(1, t + FADE);
      timer = setInterval(tick, 250);
    },
    stop() {
      clearInterval(timer); timer = null;
      const t = ctx.currentTime; master.gain.cancelScheduledValues(t); master.gain.setValueAtTime(master.gain.value, t); master.gain.linearRampToValueAtTime(0, t + FADE);
    },
    // остановить и после затухания отключить
    dispose() {
      this.stop();
      setTimeout(() => { try { if (bed) { bed.s.stop(); if (bed.lfo) bed.lfo.stop(); if (bed.hiss) bed.hiss.stop(); } master.disconnect(); } catch (e) {} }, FADE * 1000 + 300);
    },
    // для проверки громкости: фон и каждое событие по разу, через 3 секунды друг за другом
    preview(t = 0) { if (!bed) startBed(); master.gain.value = 1; A.events.forEach(([name], k) => SOUNDS[name](t + 1 + k * 3)); },
    get playing() { return !!timer; },
  };
}
