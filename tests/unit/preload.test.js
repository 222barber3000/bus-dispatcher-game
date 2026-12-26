import { describe, it, expect, vi } from 'vitest';
import { preloadAssets, imagesReady } from '../../src/loading/preload.js';
import { LAYERS, SLAB, STEPS, phrase } from '../../src/loading/city.js';
import { listAssets } from '../../tools/vite-asset-manifest.js';

// Поддельный ответ сервера: тело приходит кусками по chunk байт.
function fakeFetch(sizes, { fail = [], chunk = 100 } = {}) {
  return async url => {
    if (fail.includes(url)) return { ok: false, status: 404 };
    let left = sizes[url];
    return {
      ok: true,
      body: {
        getReader: () => ({
          read: async () => {
            if (left <= 0) return { done: true };
            const n = Math.min(chunk, left);
            left -= n;
            return { done: false, value: { byteLength: n } };
          },
        }),
      },
    };
  };
}

describe('preloadAssets', () => {
  const assets = [{ url: 'a.png', size: 300 }, { url: 'b.mp3', size: 100 }];
  const sizes = { 'a.png': 300, 'b.mp3': 100 };

  it('считает прогресс по байтам и доходит до 100%', async () => {
    const seen = [];
    const decode = vi.fn(async () => {});
    await preloadAssets(assets, { fetchImpl: fakeFetch(sizes), decode, onProgress: s => seen.push(s) });
    const ratios = seen.map(s => s.ratio);
    expect(ratios[0]).toBe(0);
    expect(ratios.at(-1)).toBe(1);
    for (let i = 1; i < ratios.length; i++) expect(ratios[i]).toBeGreaterThanOrEqual(ratios[i - 1]);
    expect(seen.at(-1).files).toBe(2);
    // готовим к показу только картинки
    expect(decode).toHaveBeenCalledWith('a.png');
    expect(decode).toHaveBeenCalledTimes(1);
  });

  it('не застревает на файле, который не скачался', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    let last;
    const { failed } = await preloadAssets(assets, {
      fetchImpl: fakeFetch(sizes, { fail: ['a.png'] }), decode: async () => {}, onProgress: s => { last = s; },
    });
    expect(failed).toEqual(['a.png']);
    expect(last.ratio).toBe(1);
    warn.mockRestore();
  });

  it('учитывает дополнительные шаги, например шрифты', async () => {
    let last;
    await preloadAssets([], { extra: [{ weight: 50, promise: Promise.resolve() }], onProgress: s => { last = s; } });
    expect(last).toMatchObject({ loaded: 50, total: 50, files: 1, totalFiles: 1, ratio: 1 });
  });
});

describe('список файлов для прелоадера', () => {
  it('берёт спрайты игры и пропускает заготовки', () => {
    const list = listAssets('public').map(a => a.url);
    expect(list).toContain('art/garage/city-v3.webp');
    for (const f of ['title/street', 'title/wheels', 'garage/room', 'drive/road', 'world/city']) expect(list).toContain(`art/${f}.webp`);
    expect(list).toContain('art/kit/grass.webp');
    for (let n = 1; n <= 10; n++) { expect(list).toContain(`art/maps/${n}.webp`); expect(list).toContain(`art/maps/lit-${n}.webp`); }
    // карты дальних миров до запуска не ждём: они в отдельном списке
    const later = listAssets('public', true).map(a => a.url);
    expect(later).toContain('art/maps/village-3.webp'); expect(later).toContain('art/maps/mega-3.webp');
    expect(later.filter(u => list.includes(u))).toEqual([]);
    for (const c of ['yellow', 'red', 'blue', 'green']) { expect(list).toContain(`art/spin/city-${c}.webp`); expect(list).toContain(`art/pax/${c}.webp`); }
    expect(list.some(u => u.startsWith('art/b/') || u.startsWith('art/park/') || u.startsWith('art/tiles/'))).toBe(false);
  });
});

describe('город на экране загрузки', () => {
  it('у каждой части есть картинка и место, автобус появляется последним', () => {
    for (const l of [SLAB, ...LAYERS]) {
      expect(l.src, l.part).toBeTruthy();
      expect(l.box, l.part).toHaveLength(4);
    }
    expect(LAYERS.filter(l => l.kind !== 'shade').map(l => l.part).sort()).toEqual(STEPS.map(s => s[0]).sort());
    const at = STEPS.map(s => s[1]);
    expect(at).toEqual([...at].sort((a, b) => a - b));
    expect(STEPS.at(-1)[0]).toBe('bus');
    expect(at.at(-1)).toBeLessThan(1);
  });

  it('подпись меняется вместе с загрузкой', () => {
    expect(phrase(0)).toBe('Прокладываем дорогу…');
    expect(phrase(0.6)).toBe('Строим дома…');
    expect(phrase(1)).toBe('Город готов!');
  });

  it('зависшая картинка не останавливает загрузку', async () => {
    await imagesReady(['x.webp'], 10, () => new Promise(() => {}));
  });
});
