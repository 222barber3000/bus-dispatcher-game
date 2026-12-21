// Музыка и звуки улицы собираются кодом на Web Audio. Здесь — поддельный AudioContext:
// проверяем, что каждый трек и каждый фон расписывают ноты без ошибок и с настоящими частотами.
import { describe, it, expect, vi } from 'vitest';
import { TRACKS, createMusic, midi } from '../../src/audio/music.js';
import { AMBIENCE, createAmbience } from '../../src/audio/ambience.js';

function fakeCtx() {
  const freqs = [];
  const param = (v = 0) => { const p = { value: v, setValueAtTime: (x) => { if (!Number.isFinite(x)) throw new Error('bad value ' + x); p.value = x; }, linearRampToValueAtTime: (x) => { if (!Number.isFinite(x)) throw new Error('bad ramp ' + x); }, exponentialRampToValueAtTime: (x) => { if (!(x > 0)) throw new Error('bad exp ' + x); }, cancelScheduledValues() {} }; return p; };
  const node = extra => ({ connect: n => n, disconnect() {}, ...extra });
  const ctx = {
    currentTime: 0, sampleRate: 8000, freqs,
    createGain: () => node({ gain: param(1) }),
    createDelay: () => node({ delayTime: param() }),
    createBiquadFilter: () => node({ type: '', frequency: param(), Q: param() }),
    createStereoPanner: () => node({ pan: param() }),
    createOscillator: () => { const f = param(440); const o = node({ type: '', frequency: f, setPeriodicWave() {}, start() { freqs.push(f.value); }, stop() {} }); return o; },
    createPeriodicWave: () => ({}),
    createBuffer: (ch, len) => ({ getChannelData: () => new Float32Array(len) }),
    createBufferSource: () => node({ buffer: null, loop: false, start() {}, stop() {} }),
  };
  return ctx;
}

describe('музыка', () => {
  it('ноты по именам', () => {
    expect(midi('A4')).toBe(69);
    expect(midi('C4')).toBe(60);
    expect(midi('F#5')).toBe(78);
    expect(midi('Bb3')).toBe(58);
  });

  for (const [key, t] of Object.entries(TRACKS)) {
    it(`трек «${t.name}» играет без ошибок`, () => {
      expect(t.tune).toHaveLength(t.chords.length);
      for (const row of t.tune) { expect(row).toHaveLength(8); for (const m of row) expect(Number.isInteger(m)).toBe(true); }
      const ctx = fakeCtx(), m = createMusic(ctx, ctx.createGain(), key);
      m.schedule(60 / t.bpm * 4 * t.chords.length * 3);   // три прохода
      expect(ctx.freqs.length).toBeGreaterThan(100);
      for (const f of ctx.freqs) expect(f > 20 && f < 5000).toBe(true);
    });
  }
});

describe('звуки улицы', () => {
  for (const [key, a] of Object.entries(AMBIENCE)) {
    it(`«${a.name}»: все события звучат`, () => {
      vi.useFakeTimers();
      const ctx = fakeCtx(), amb = createAmbience(ctx, ctx.createGain(), key);
      amb.start();
      for (let s = 0; s < 120; s += 0.25) { ctx.currentTime = s; vi.advanceTimersByTime(250); }
      amb.dispose();
      vi.advanceTimersByTime(3000);
      vi.useRealTimers();
      expect(ctx.freqs.length + 0).toBeGreaterThan(0);
    });
  }
});

describe('игровые звуки', async () => {
  const { SFX, JINGLES, SFX_CHIP, JINGLES_CHIP } = await import('../../src/audio/sfx.js');
  const { buildTone } = await import('../../src/audio/tones.js');
  const { ZZFX } = await import('../../src/audio/zzfx.js');
  it('в мягком и 8-бит наборах одни и те же звуки', () => {
    expect(Object.keys(SFX).sort()).toEqual(Object.keys(SFX_CHIP).sort());
    expect(Object.keys(JINGLES).sort()).toEqual(Object.keys(JINGLES_CHIP).sort());
  });
  for (const [key, s] of Object.entries({ ...SFX, ...JINGLES })) {
    it(`мягкий «${s.name}» собирается без ошибок и не громче 1`, () => {
      for (const [t, p] of s.notes) {
        expect(t >= 0).toBe(true);
        const b = Array.isArray(p) ? ZZFX.buildSamples(...p) : buildTone(p, 8000);
        expect(b.length).toBeGreaterThan(0);
        for (const x of b) expect(Number.isFinite(x) && Math.abs(x) <= 1).toBe(true);
      }
    });
  }
});
