// Мягкие «уютные» тембры для игровых звуков (sfx.js, набор по умолчанию).
// В отличие от 8-бит (ZzFX, квадратные волны) это чистые синусы с затуханием,
// как у деревянной маримбы, музыкальной шкатулки или вибрафона: без резких верхов,
// поэтому частые звуки (стрелки, посадка) не утомляют, даже когда автобусов много.
//
// Нота — объект { k: тембр, f: частота, len: длина в секундах, v: громкость }.
// buildTone(нота, sampleRate) возвращает готовые сэмплы (Float32Array).

// тембры: partials — обертоны [множитель частоты, громкость, во сколько раз быстрее гаснет],
// attack — нарастание (с), tau — доля длины, за которую звук стихает в e раз
export const TIMBRES = {
  // маримба: тёплый «тук» с призвуком 4-го обертона в самом начале
  mallet: { attack: .004, tau: .3,  partials: [[1, 1, 1], [4, .22, 5], [9.2, .05, 12]] },
  // музыкальная шкатулка / калимба: светлая, звенящая, но мягкая
  box:    { attack: .002, tau: .28, partials: [[1, 1, 1], [3, .12, 3], [5.4, .05, 6]] },
  // вибрафон: тёплый звон с лёгким «дыханием» (тремоло)
  vibe:   { attack: .006, tau: .45, partials: [[1, 1, 1], [4, .1, 4]], trem: [5.5, .22] },
  // деревянная коробочка: очень короткий тихий щелчок, тон чуть съезжает вниз
  wood:   { attack: .002, tau: .18, partials: [[1, 1, 1], [2.6, .25, 3]], drop: .25 },
  // мягкий аккорд-подложка: плавно нарастает и плавно уходит
  pad:    { attack: .05,  tau: 0,   partials: [[1, 1, 1], [1.004, .6, 1], [2, .12, 1]] },
  // бас: глухой круглый
  bass:   { attack: .006, tau: .5,  partials: [[1, 1, 1], [2, .2, 2]] },
};

export function buildTone(note, sampleRate = 44100) {
  const T = TIMBRES[note.k] || TIMBRES.mallet;
  const len = Math.max(.02, note.len), n = Math.ceil(len * sampleRate);
  const out = new Float32Array(n);
  const att = Math.max(1, T.attack * sampleRate), fade = Math.min(n / 4, .012 * sampleRate);
  const sumAmp = T.partials.reduce((s, p) => s + p[1], 0);
  const PI2 = Math.PI * 2;
  const phases = T.partials.map(() => 0);
  for (let i = 0; i < n; i++) {
    const t = i / sampleRate;
    // огибающая: нарастание, затем затухание по экспоненте (у pad — ровно и плавный спуск в конце)
    let env = i < att ? i / att : 1;
    let s = 0;
    for (let j = 0; j < T.partials.length; j++) {
      const [mul, amp, speed] = T.partials[j];
      // частота: у wood в начале чуть выше и быстро опускается — получается «тук»
      const f = note.f * mul * (T.drop ? 1 + T.drop * Math.exp(-t / .012) : 1);
      phases[j] += PI2 * f / sampleRate;
      const dec = T.tau ? Math.exp(-t * speed / (T.tau * len)) : 1;
      s += Math.sin(phases[j]) * amp * dec;
    }
    if (!T.tau) env *= Math.min(1, (n - i) / (n * .45));           // pad: долгий мягкий спуск
    if (T.trem) env *= 1 - T.trem[1] + T.trem[1] * Math.cos(PI2 * T.trem[0] * t);
    if (n - i < fade) env *= (n - i) / fade;                       // без щелчка в конце
    out[i] = s / sumAmp * env * note.v;
  }
  return out;
}
