// Загрузка картинок и звуков до запуска игры.
// Прогресс считается по байтам: большой фон уровня двигает полосу сильнее, чем маленькая иконка.
// Файл, который не скачался, не останавливает игру: он засчитывается и пишется в консоль.

const IMG = /\.(png|webp|jpe?g|svg)$/i;
// Скачанные картинки держим здесь, чтобы браузер не выкинул их из памяти до первого показа.
const keep = [];

// Скачивает один файл и сообщает, сколько байт пришло (onBytes вызывается много раз).
async function fetchWithProgress(url, size, onBytes, fetchImpl) {
  const res = await fetchImpl(url);
  if (!res.ok) throw new Error('HTTP ' + res.status);
  const reader = res.body && res.body.getReader ? res.body.getReader() : null;
  if (!reader) {
    await res.arrayBuffer();
    onBytes(size);
    return;
  }
  let got = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    got += value.byteLength;
    // если сервер сжал файл, байтов придёт меньше, чем в списке: не выходим за размер файла
    onBytes(Math.min(got, size));
  }
  onBytes(size);
}

// Готовит картинку к показу: после этого игра рисует её без мигания.
function decodeImage(url) {
  if (typeof Image === 'undefined') return Promise.resolve();
  const img = new Image();
  img.src = url;
  keep.push(img);
  return img.decode ? img.decode().catch(() => {}) : Promise.resolve();
}

// assets: [{ url, size }]. onProgress({ loaded, total, files, totalFiles, ratio }).
// extra: дополнительные шаги без файла (например, шрифты): [{ weight, promise }].
export async function preloadAssets(assets, {
  onProgress = () => {},
  extra = [],
  concurrency = 6,
  fetchImpl = (...a) => fetch(...a),
  decode = decodeImage,
} = {}) {
  const sizes = assets.map(a => Math.max(1, a.size || 1));
  const got = sizes.map(() => 0);
  const extraGot = extra.map(() => 0);
  const total = sizes.reduce((s, x) => s + x, 0) + extra.reduce((s, e) => s + e.weight, 0);
  let files = 0;
  const totalFiles = assets.length + extra.length;
  const failed = [];

  const report = () => {
    const loaded = got.reduce((s, x) => s + x, 0) + extraGot.reduce((s, x) => s + x, 0);
    onProgress({ loaded, total, files, totalFiles, ratio: total ? loaded / total : 1 });
  };

  const extraDone = extra.map((e, i) => Promise.resolve(e.promise).catch(() => {}).then(() => {
    extraGot[i] = e.weight; files++; report();
  }));

  let next = 0;
  async function worker() {
    while (next < assets.length) {
      const i = next++;
      const { url } = assets[i];
      try {
        await fetchWithProgress(url, sizes[i], b => { got[i] = b; report(); }, fetchImpl);
        if (IMG.test(url)) await decode(url);
      } catch (e) {
        failed.push(url);
        console.warn('[preload] не загрузился', url, e && e.message ? e.message : e);
      }
      got[i] = sizes[i];
      files++;
      report();
    }
  }

  report();
  await Promise.all([
    ...Array.from({ length: Math.min(concurrency, assets.length) }, worker),
    ...extraDone,
  ]);
  return { failed };
}

// Шрифты Unbounded и Onest приходят с Google Fonts. Ждём их не дольше ms,
// чтобы без интернета игра всё равно запустилась (со шрифтом по умолчанию).
export function fontsReady(ms = 4000) {
  if (typeof document === 'undefined' || !document.fonts) return Promise.resolve();
  const want = ['800 16px Unbounded', '600 12px Onest', '800 12px Onest'];
  const load = Promise.all(want.map(f => document.fonts.load(f).catch(() => {})));
  return Promise.race([load, new Promise(r => setTimeout(r, ms))]);
}

// Ждёт, пока эти картинки скачаются и будут готовы к показу, но не дольше ms.
export function imagesReady(urls, ms = 4000, decode = decodeImage) {
  return Promise.race([Promise.all(urls.map(u => decode(u))), new Promise(r => setTimeout(r, ms))]);
}
