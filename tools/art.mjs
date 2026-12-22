// Готовит картинки для игры из исходников (например, от Gemini) по списку art-src/art.json.
//
//   node tools/art.mjs            — пересобрать все картинки из списка
//   node tools/art.mjs bus-city   — только одну (или несколько) по имени
//
// Для каждой картинки скрипт:
//   1) убирает сплошной ярко-розовый фон #FF00FF (так мы просим Gemini рисовать фон) и розовую кайму по краю;
//   2) обрезает пустые края;
//   3) уменьшает до размера «в 3 раза крупнее, чем картинка видна на сцене 844×390» — так она чёткая
//      на телефоне, планшете и большом мониторе (правило 6 в docs/style.md);
//   4) сохраняет WebP в public/art/ и печатает таблицу: файл, размер, вес. Если вес больше лимита — предупреждает.
//
// Запись в art-src/art.json:
//   "bus-city": { "src": "bus-city.png", "out": "art/bus/city.webp", "w": 40, "maxKB": 30 }
//   src — файл в art-src/, out — путь внутри public/, w — ширина на сцене в px (или h — высота),
//   crop — [x, y, ширина, высота] кусок исходника (для листа с несколькими картинками), square — дополнить до квадрата.
import sharp from 'sharp';
import { readFileSync, mkdirSync, statSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const SRC = root + 'art-src/';
const SCALE = 3;
const list = JSON.parse(readFileSync(SRC + 'art.json', 'utf8'));
const only = process.argv.slice(2);

// розовый фон → прозрачность. m = насколько пиксель «розовый» (0…1)
export function dropMagenta(data) {
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i], g = data[i + 1], b = data[i + 2];
    const spill = Math.min(r, b) - g;
    const m = Math.max(0, Math.min(1, (spill - 60) / 100));
    if (m > 0) {
      // на краю убираем розовый оттенок, чтобы не было каймы
      data[i] = Math.max(0, r - spill * m);
      data[i + 2] = Math.max(0, b - spill * m);
    }
    data[i + 3] = Math.round(data[i + 3] * (1 - m));
  }
  return data;
}

async function build(name, e) {
  let img = sharp(SRC + e.src).ensureAlpha();
  if (e.crop) img = img.extract({ left: e.crop[0], top: e.crop[1], width: e.crop[2], height: e.crop[3] });
  const { data, info } = await img.raw().toBuffer({ resolveWithObject: true });
  dropMagenta(data);
  let out = sharp(data, { raw: info }).trim({ threshold: 1 });
  if (e.square) {
    const t = await out.png().toBuffer({ resolveWithObject: true });
    const s = Math.max(t.info.width, t.info.height);
    out = sharp(t.data).extend({ top: (s - t.info.height) >> 1, bottom: (s - t.info.height + 1) >> 1, left: (s - t.info.width) >> 1, right: (s - t.info.width + 1) >> 1, background: { r: 0, g: 0, b: 0, alpha: 0 } });
  }
  const size = e.w ? { width: Math.round(e.w * SCALE) } : { height: Math.round(e.h * SCALE) };
  const file = root + 'public/' + e.out;
  mkdirSync(dirname(file), { recursive: true });
  const res = await out.resize({ ...size, kernel: 'lanczos3' }).webp({ quality: 88, alphaQuality: 95 }).toFile(file);
  const kb = statSync(file).size / 1024;
  const warn = e.maxKB && kb > e.maxKB ? `  ⚠ больше ${e.maxKB} КБ` : '';
  console.log(`${e.out.padEnd(34)} ${String(res.width + '×' + res.height).padEnd(10)} ${kb.toFixed(1).padStart(6)} КБ${warn}`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  for (const [name, e] of Object.entries(list)) if (!only.length || only.includes(name)) await build(name, e);
}
