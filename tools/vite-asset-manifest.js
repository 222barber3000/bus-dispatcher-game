// Плагин Vite: список файлов, которые прелоадер скачивает до запуска игры.
// В коде он доступен как `import assets from 'virtual:asset-manifest'`:
// массив { url, size } с путями относительно сайта ('art/bus-td.png') и размером в байтах.
// Список собирается из папок public/ при запуске `npm run dev` и при сборке,
// так что новые спрайты и звуки попадают в загрузку сами.
import { readdirSync, statSync, existsSync } from 'node:fs';
import { join } from 'node:path';

// Какие папки внутри public/ грузить и какие файлы в них брать.
// art/b, art/park, art/tiles не берём: это заготовки, игра их пока не использует.
const DIRS = ['art', 'art/car', 'art/kit', 'art/kit/lit', 'art/maps', 'art/spin', 'art/spin/icon', 'art/spin/icon/mark', 'art/pax', 'art/pax/mark', 'art/title', 'art/garage', 'art/drive', 'art/world', 'sounds', 'music'];
// Карты Деревни и Мегаполиса нужны только с 21-го уровня: до запуска их не ждём, браузер скачает их сам, когда понадобятся.
const LATER = /^((lit|thumb)-)?(village|mega)-/;
const EXT = /\.(png|webp|jpe?g|svg|mp3|ogg|wav|m4a)$/i;

const ID = 'virtual:asset-manifest';
const RESOLVED = '\0' + ID;

export function listAssets(publicDir) {
  const out = [];
  for (const dir of DIRS) {
    const abs = join(publicDir, dir);
    if (!existsSync(abs)) continue;
    for (const name of readdirSync(abs).sort()) {
      if (!EXT.test(name) || LATER.test(name)) continue;
      const st = statSync(join(abs, name));
      if (st.isFile()) out.push({ url: dir + '/' + name, size: st.size });
    }
  }
  return out;
}

export default function assetManifest() {
  let publicDir = 'public';
  return {
    name: 'asset-manifest',
    configResolved(config) { publicDir = config.publicDir; },
    resolveId(id) { return id === ID ? RESOLVED : null; },
    load(id) {
      if (id !== RESOLVED) return null;
      return 'export default ' + JSON.stringify(listAssets(publicDir)) + ';';
    },
  };
}
