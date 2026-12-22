// Фоновая музыка, которая собирается кодом (без файлов).
// Стиль 8-бит (как на приставках 90-х): у каждого экрана и группы уровней свой трек (TRACKS),
// у каждого мира свой набор треков и свой характер (джаз ночью, полька в деревне, электроника в мегаполисе),
// какой трек где играет — в MUSIC_PLAN. Мягкий стиль ('soft') — один спокойный трек на всё, кроме переезда (roadSoft).
// Файл без импортов, чтобы его можно было вставить и на страницу прослушивания.

const FADE = 1;   // смена трека: старый затихает, новый вступает за 1 секунду

// какой трек где: заставка, меню (уровни, настройки, гараж), уровни — смена каждые `every` уровней;
// road — переезд между мирами (мини-режим «объезд»), roadSoft — он же, если «Музыка 8-бит» выключена
export const MUSIC_PLAN = { title: 'title', road: 'road', roadSoft: 'roadSoft', menu: 'depot', levels: ['morning', 'rush', 'evening'], every: 3 };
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

// ---- Треки миров 2–4. Мелодия записана нотами: 8 тактов через «|», в такте 8 восьмых;
// 'E5' — нота, '-' — тянуть, '.' — пауза. Аккорд — ноты через пробел.
const SEMIS = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
export function midi(name) {
  const m = /^([A-G])([#b]?)(\d)$/.exec(name);
  return (+m[3] + 1) * 12 + SEMIS[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
}
const tune = str => str.split('|').map(bar => bar.trim().split(/\s+/).map(x => (x === '-' ? -1 : x === '.' ? 0 : midi(x))));
const chords = str => str.split('|').map(c => c.trim().split(/\s+/).map(midi));

Object.assign(TRACKS, {
  // Ночной город: джаз и «лоу-фай» — септаккорды, свинг, мягкая мелодия, шагающий бас
  nightDepot: { name: 'Ночное депо (меню, Ночной город)', bpm: 86, swing: 0.3, pad: true, lead: 'tri', arpWave: 'sine',
    chords: chords('A3 C4 E4 G4 | D4 F4 A4 C5 | G3 B3 D4 F4 | C4 E4 G4 B4 | F3 A3 C4 E4 | B3 D4 F4 A4 | E3 G#3 B3 D4 | A3 C4 E4 G4'),
    tune: tune('E5 - - G5 A5 - G5 E5 | F5 - - - D5 - . . | B4 - D5 - F5 - E5 D5 | E5 - - - - - . . | A5 - G5 - E5 - C5 - | D5 - F5 - A5 - G5 F5 | G#5 - - - E5 - B4 - | A4 - - - . . . .'),
    kick: [0, 10], snare: [8], hat: 4, arp: 2, bass: 'walk', intro: 0 },
  midnight: { name: 'Полночный рейс (уровни 11–15)', bpm: 98, swing: 0.25, pad: true, lead: 'sine', arpWave: 'sine',
    chords: chords('D4 F4 A4 C5 | G3 B3 D4 F4 | C4 E4 G4 B4 | A3 C4 E4 G4 | D4 F4 A4 C5 | G3 B3 D4 F4 | E3 G3 B3 D4 | A3 C#4 E4 G4'),
    tune: tune('A5 - F5 - D5 E5 F5 A5 | G5 - - F5 - D5 . . | E5 - G5 - B5 - A5 G5 | A5 - - - . . E5 G5 | A5 - C6 - A5 - F5 - | G5 - B5 - D6 - B5 - | B5 - G5 - E5 - D5 - | C#5 - E5 - A5 - . .'),
    kick: [0, 7, 10], snare: [4, 12], hat: 2, arp: 2, bass: 'walk', intro: 2 },
  neon: { name: 'Неоновые огни (уровни 16–20)', bpm: 118, lead: 'saw',
    chords: chords('E3 G3 B3 | C4 E4 G4 | G3 B3 D4 | D3 F#3 A3 | E3 G3 B3 | C4 E4 G4 | A3 C4 E4 | B3 D#4 F#4'),
    tune: tune('B4 - - - E5 - D5 B4 | C5 - - - G4 - . . | D5 - - - G5 - F#5 D5 | F#5 - - - A4 - . . | E5 - G5 - B5 - A5 G5 | E5 - - - C5 - E5 - | A4 - C5 - E5 - D5 C5 | D#5 - - - B4 - . .'),
    kick: [0, 4, 8, 12], snare: [4, 12], hat: 2, arp: 1, bass: 'oct', intro: 2 },

  // Деревня: народные наигрыши — «флейта» треугольником, полька (бас через такт и аккорд на слабую долю)
  farm: { name: 'Сельская остановка (меню, Деревня)', bpm: 100, lead: 'tri', arp: 'stab',
    chords: chords('G3 B3 D4 | C4 E4 G4 | G3 B3 D4 | D4 F#4 A4 | G3 B3 D4 | C4 E4 G4 | D4 F#4 A4 | G3 B3 D4'),
    tune: tune('D5 - G5 - B5 - A5 G5 | E5 - - - G5 - E5 - | D5 - B4 - D5 - G5 - | A5 - - - F#5 - . . | B5 - A5 G5 A5 - B5 - | C6 - B5 A5 G5 - E5 - | D5 - F#5 - A5 - F#5 - | G5 - - - . . . .'),
    kick: [0, 8], snare: [], hat: 4, bass: 'root', intro: 0 },
  fields: { name: 'По полям (уровни 21–25)', bpm: 128, lead: 'tri', arp: 'stab',
    chords: chords('F3 A3 C4 | C4 E4 G4 Bb4 | F3 A3 C4 | Bb3 D4 F4 | F3 A3 C4 | D4 F4 A4 | C4 E4 G4 Bb4 | F3 A3 C4'),
    tune: tune('C5 - F5 A5 C6 - A5 F5 | G5 - E5 - C5 - E5 G5 | A5 - F5 - A5 C6 A5 F5 | D6 - - - Bb5 - . . | C6 - A5 - F5 - A5 - | D6 - A5 - F5 - D5 - | E5 - G5 - Bb5 - G5 E5 | F5 - - - . . . .'),
    kick: [0, 8], snare: [4, 12], hat: 2, bass: 'polka', intro: 2 },
  harvest: { name: 'Праздник урожая (уровни 26–30)', bpm: 140, lead: 'p25', arp: 'stab',
    chords: chords('D4 F#4 A4 | G3 B3 D4 | D4 F#4 A4 | A3 C#4 E4 | B3 D4 F#4 | G3 B3 D4 | A3 C#4 E4 | D4 F#4 A4'),
    tune: tune('F#5 E5 D5 E5 F#5 - A5 - | B5 A5 G5 A5 B5 - D6 - | A5 F#5 D5 F#5 A5 - F#5 - | E5 - C#5 - A4 - . . | F#5 - B5 - D6 - B5 - | D6 - B5 - G5 - B5 - | C#6 - A5 - E5 - C#6 - | D6 - - - . . . .'),
    kick: [0, 8], snare: [4, 12], hat: 2, bass: 'oct', intro: 2 },

  // Мегаполис: электроника — пила, плотные барабаны «бочка на каждую долю», минор
  tower: { name: 'Небоскрёбы (меню, Мегаполис)', bpm: 108, lead: 'saw', pad: true,
    chords: chords('C4 Eb4 G4 | Ab3 C4 Eb4 | Eb4 G4 Bb4 | Bb3 D4 F4 | C4 Eb4 G4 | Ab3 C4 Eb4 | F3 Ab3 C4 | G3 B3 D4'),
    tune: tune('G5 - - - Eb5 - G5 - | C6 - - - Ab5 - . . | Bb5 - G5 - Eb5 - G5 - | F5 - - - D5 - . . | G5 - C6 - Eb6 - D6 C6 | Eb6 - - - C6 - Ab5 - | Ab5 - F5 - C5 - F5 Ab5 | B5 - - - G5 - . .'),
    kick: [0, 8], snare: [4, 12], hat: 2, arp: 1, bass: 'oct', intro: 0 },
  metro: { name: 'Метро (уровни 31–35)', bpm: 150, lead: 'p50',
    chords: chords('E3 G3 B3 | D4 F#4 A4 | C4 E4 G4 | D4 F#4 A4 | E3 G3 B3 | D4 F#4 A4 | C4 E4 G4 | B3 D#4 F#4 A4'),
    tune: tune('E5 E5 G5 E5 B5 E5 A5 G5 | F#5 F#5 A5 F#5 D6 - A5 F#5 | G5 G5 C6 G5 E6 - D6 C6 | A5 - F#5 - D5 - . . | B5 - - G5 - E5 G5 B5 | A5 - - F#5 - D5 F#5 A5 | G5 - E5 - C5 - E5 G5 | F#5 - D#5 - B4 - . .'),
    kick: [0, 4, 8, 12], snare: [4, 12], hat: 1, arp: 1, bass: 'oct', intro: 2 },
  skyline: { name: 'Огни небоскрёбов (уровни 36–40)', bpm: 160, lead: 'saw',
    chords: chords('D4 F4 A4 | Bb3 D4 F4 | C4 E4 G4 | A3 C#4 E4 | D4 F4 A4 | Bb3 D4 F4 | G3 Bb3 D4 | A3 C#4 E4'),
    tune: tune('D5 - A4 - F4 - A4 D5 | F5 - D5 - Bb4 - D5 F5 | E5 - C5 - G4 - C5 E5 | C#5 - - - A4 - E4 - | F5 - E5 D5 E5 - F5 - | D5 - C5 Bb4 C5 - D5 - | Bb4 - A4 G4 A4 - Bb4 - | A4 - C#5 - E5 - . .'),
    kick: [0, 4, 8, 12, 14], snare: [4, 12], hat: 2, arp: 1, bass: 'oct', intro: 2 },
});

// Переезд между мирами: бодрая дорожная песня. 16 тактов (около 28 секунд) — примерно столько едет
// автобус, поэтому за поездку успевают прозвучать и куплет (такты 1–8), и широкий припев (9–16).
const ROAD = {
  bpm: 136, bass: 'oct', intro: 0,
  chords: chords('A3 C#4 E4 | E3 G#3 B3 | F#3 A3 C#4 | D4 F#4 A4 | A3 C#4 E4 | E3 G#3 B3 | D4 F#4 A4 | E3 G#3 B3 |' +
    'D4 F#4 A4 | A3 C#4 E4 | E3 G#3 B3 | F#3 A3 C#4 | D4 F#4 A4 | A3 C#4 E4 | B3 D4 F#4 | E3 G#3 B3'),
  tune: tune('E5 - A5 B5 C#6 - B5 A5 | B5 - G#5 - E5 - - . | C#6 - A5 B5 C#6 - E6 C#6 | D6 - C#6 B5 A5 - - . |' +
    'E5 - A5 B5 C#6 - B5 A5 | B5 - E6 - B5 - G#5 B5 | A5 - F#5 A5 D6 - C#6 B5 | B5 - - - G#5 - . . |' +
    'F#5 - - A5 D6 - - C#6 | C#6 - - B5 A5 - E5 - | G#5 - - B5 E6 - - D6 | C#6 - - - A5 - . . |' +
    'D6 - D6 C#6 B5 - A5 F#5 | E5 - A5 - C#6 - E6 - | D6 - C#6 B5 A5 - B5 D6 | E6 - - - B5 - G#5 .'),
};
Object.assign(TRACKS, {
  road: { ...ROAD, name: 'В дорогу! (переезд между городами)', kick: [0, 6, 8, 14], snare: [4, 12], hat: 2, arp: 1 },
  roadSoft: { ...ROAD, name: 'В дорогу! (мягкая)', lead: 'sine', arpWave: 'sine', pad: true, kick: [0, 8], snare: [], hat: 4, arp: 2 },
});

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

  // голос мелодии: 'pulse' (по умолчанию: 50% и 25% по очереди), 'p25', 'p12', 'tri' (флейта),
  // 'sine' (мягкий), 'saw' (пила с небольшим числом гармоник — «синтвейв»)
  const SAW = (() => { const n = 14, re = new Float32Array(n), im = new Float32Array(n); for (let k = 1; k < n; k++) im[k] = 0.6 / k; return ctx.createPeriodicWave(re, im); })();
  const LEAD = { p25: [P25, 0.09], p12: [P12, 0.09], tri: ['triangle', 0.16], sine: ['sine', 0.13], saw: [SAW, 0.1] };
  const lead = pass => LEAD[T.lead] || [pass % 2 ? P25 : P50, 0.09];
  // пэд: тихий протяжный аккорд треугольником на весь такт
  function pad(t, freq, len) {
    const o = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter();
    o.type = 'triangle'; o.frequency.value = freq; f.type = 'lowpass'; f.frequency.value = 1200;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.028, t + len * 0.3); g.gain.linearRampToValueAtTime(0, t + len);
    o.connect(f).connect(g).connect(master); o.start(t); o.stop(t + len + 0.02);
  }

  const bars = T.chords.length;
  function step(i, t) {
    const s = i % 16, bar = Math.floor(i / 16), pass = Math.floor(bar / bars), b = bar % bars, ch = T.chords[b];
    if (T.swing && s % 4 === 2) t += T.swing * S16;     // свинг: вторая восьмая доли чуть позже
    if (T.pad && s === 0) for (const m of ch) pad(t, mtof(m), S16 * 16);
    // бас: 'oct' — восьмые «корень–октава», 'root' — корень на сильные доли,
    // 'walk' — «шагающий» по нотам аккорда на четверти (джаз), 'polka' — корень и квинта через такт
    const bassNote = (m, len) => note(t, mtof(m - 24), S16 * len, 0.28, 'triangle');
    if (T.bass === 'walk') { if (s % 4 === 0) bassNote(ch[[0, 1, 2, 1][s / 4]], 3.4); }
    else if (T.bass === 'polka') { if (s === 0 || s === 8) bassNote(s ? ch[2] - 12 : ch[0], 3); }
    else if (T.bass === 'oct' ? s % 2 === 0 : (s === 0 || s === 6 || s === 8)) bassNote(ch[0] + (T.bass === 'oct' && s % 4 === 2 ? 12 : 0), T.bass === 'oct' ? 1.8 : 3.5);
    // аккорд: быстрое арпеджио (arp — шаг в шестнадцатых) или 'stab' — короткий аккорд на слабые доли
    if (T.arp === 'stab') { if (s % 8 === 4) for (const m of ch) note(t, mtof(m + 12), S16 * 1.2, 0.035, P25); }
    else if (s % T.arp === 0) note(t, mtof(ch[(s / T.arp) % ch.length] + 12), S16 * T.arp * 0.9, 0.045, T.arpWave === 'sine' ? 'sine' : P12);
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
        const [wave, vol] = lead(pass);
        note(t, mtof(m), S16 * 2 * len * 0.92, vol, wave, true);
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
