// Крупные виды: автобусы для гаража и заставки, улица заставки, зал гаража, полоса дороги между мирами.
import * as THREE from 'three';
import * as M from './models.js';
import { shoot } from './render.js';
import { anyBus, LEN } from './coach.js';

// Ракурс «витрина»: чуть сверху, нос вправо и к игроку
export const VIEW = { pitch: 18 * Math.PI / 180, yaw: 36 * Math.PI / 180, sun: [170, 620, 640], ext: 45, dim: 0.86 };
const FRAME = { w: 300, h: 190, k: 6 };   // кадр автобуса: px на экране при k px на единицу
// Улица заставки повторяется через PERIOD: картинка едет по диагонали ровно на один период и начинает сначала.
export const PERIOD = 126, STREET = { w: 422, h: 390, k: 6 };
const Z = 1.3;    // дома, деревья и люди с карты для крупного показа увеличены
const at = (f, z = Z) => { M.zoom(z); f(); M.zoom(1); };
const block = (x, z, w, d, fl, wall, o) => at(() => M.block(x / Z, z / Z, w / Z, d / Z, fl, wall, { trim: '#f3ecdf', ...o }));
const tree = (x, z, r) => at(() => M.tree(x / Z, z / Z, r / Z)), bush = (x, z, r) => at(() => M.tree(x / Z, z / Z, r / Z, 0, true));
function lamp(x, z) {
  M.cyl(x, z, 0, 0.7, 0.95, 1.6, '#2d3532'); M.cyl(x, z, 1.4, 0.32, 0.4, 19, '#2d3532'); M.box(x, z + 1.6, 20.2, 0.45, 4, 0.45, '#2d3532');
  M.box(x, z + 3.6, 19.2, 1.5, 2.8, 0.9, '#2d3532', { r: 0.3 }); M.box(x, z + 3.6, 19, 1.1, 2.2, 0.3, '#fff0c4', { k: 'e' });
}
const slab = (x, z, w, d, h, c) => M.box(x, z, h - 0.6, w - 0.18, d - 0.18, 0.6, M.shade(c, 0.05));
// один кусок улицы: дорога по оси x, ближний край проезжей части z = 12, дальний −15
function street(x0) {
  const mid = x0 + PERIOD / 2, box = (x, z, h0, w, d, h, c, o) => M.box(x, z, h0, w, d, h, c, o);
  box(mid, -1.5, -1, PERIOD, 27, 1, '#5b5e61');
  for (let i = 0; i < 9; i++) box(x0 + (i + 0.5) * PERIOD / 9, -1.5, 0, 7.6, 0.6, 0.06, '#e9ebec');
  for (const [z, w] of [[11.2, 0.5], [-14.2, 0.5]]) box(mid, z, 0, PERIOD, w, 0.06, '#e9ebec');
  for (const z of [12.6, -15.6]) for (let i = 0; i < 18; i++) box(x0 + (i + 0.5) * PERIOD / 18, z, -0.6, PERIOD / 18 - 0.12, 1.2, 1.7, M.shade('#d5cfc3', 0.03));
  // тротуары из плитки, за ними газон
  for (let i = 0; i < 36; i++) { const x = x0 + (i + 0.5) * PERIOD / 36; for (let j = 0; j < 3; j++) slab(x, -17.95 - j * 3.5, PERIOD / 36, 3.5, 1, '#cdc4b4'); for (let j = 0; j < 2; j++) slab(x, 14.95 + j * 3.5, PERIOD / 36, 3.5, 1, '#cdc4b4'); }
  box(mid, -23, -1, PERIOD, 16, 1.4, '#a49c8e'); box(mid, 17, -1, PERIOD, 8, 1.4, '#a49c8e');
  box(mid, -80, -1, PERIOD, 107, 1.6, '#8ca068'); box(mid, 120, -1, PERIOD, 199, 1.6, '#8ca068');
  for (let i = 0; i < 90; i++) { const z = 21.5 + M.R() * 30; M.put(new THREE.IcosahedronGeometry(M.rr(0.3, 0.7), 0), M.pick(['#7f955b', '#9aad72', '#748a52']), x0 + M.R() * PERIOD, z, 0.7); }
  // дома: у тротуара низкие, за ними повыше
  const F = -28.5;
  block(x0 + 14, F, 24, 20, 2, 'cream', { shop: '#b5523f' }); block(x0 + 38, F - 1, 21, 20, 1, 'brick', { shop: '#3f6b57', garden: true });
  at(() => M.gable((x0 + 66) / Z, (F - 6) / Z, 21 / Z, 18 / Z, 'sand', '#a5533f')); block(x0 + 97, F, 24, 20, 2, 'mint', { shop: '#c98a35' });
  for (const [x, w, fl, c] of [[6, 26, 4, 'slate'], [44, 28, 3, 'rose'], [83, 26, 5, 'white'], [112, 20, 3, 'terra']]) block(x0 + x, F - 36, w, 20, fl, c, {});
  // зелень, фонари, скамейки, люди
  for (const [x, z, r] of [[52.5, -32, 4.6], [80.5, -32, 5.2], [116, -33, 5], [121, -40, 4.4], [26, -53, 5], [64, -56, 6], [70, -66, 5], [98, -58, 5.4]]) tree(x0 + x, z, r);
  for (const [x, z, r] of [[57, -29.5, 2.4], [76, -29.5, 2.6], [111.5, -29.5, 2.2], [121, -30, 2.4], [125, -30, 1.8]]) bush(x0 + x, z, r);
  for (const x of [22, 64, 106]) lamp(x0 + x, -17.6);
  at(() => M.bench((x0 + 66) / 0.8, -26 / 0.8), 0.8);
  at(() => [[33, -21, '#5d82aa'], [36.5, -20, '#b9534b', true], [90, -21, '#6d9075'], [9, -22, '#cfa648'], [118, -21, '#8a6f9e']].forEach(([x, z, c, old]) => M.man((x0 + x) / 0.72, z / 0.72, c, old)), 0.72);
  for (const [x, z, r] of [[8, 24, 2.6], [12, 25.5, 2], [52, 25, 2.8], [57, 24, 2.1], [96, 26, 2.6], [101, 24.5, 2]]) bush(x0 + x, z, r);
  for (const x of [32, 76, 117]) { M.cyl(x0 + x, 24.5, 0.6, 3.4, 3.6, 1, '#d9d1c1'); for (let i = 0; i < 26; i++) { const a = M.R() * 6.28, q = Math.sqrt(M.R()) * 2.9; M.put(new THREE.IcosahedronGeometry(M.rr(0.4, 0.75), 1), M.pick(['#6b8a52', '#7a9556', '#e9dfcf', '#d98a86', '#e3bf6b']), x0 + x + Math.cos(a) * q, 24.5 + Math.sin(a) * q, M.rr(1.6, 2.2)); } }
}
// сдвиг картинки на экране за один период
export const shift = () => [PERIOD * Math.cos(VIEW.yaw) * STREET.k, PERIOD * Math.sin(VIEW.yaw) * Math.sin(VIEW.pitch) * STREET.k];
const ROAD = 700;
window.hero = {
  street(SC, N) {
    M.reset(1, 1); let all = null;
    // куски одинаковые: случайности начинаются с одного и того же числа
    for (const i of [-2, -1, 0, 1, 2]) { const keep = all; M.reset(5, 1); street(i * PERIOD); if (keep) for (const k in keep) M.parts[k].push(...keep[k]); all = M.parts; }
    const [dx, dy] = shift(), { w, h, k } = STREET, W = Math.ceil(w + dx), H = Math.ceil(h + dy);
    // автобус стоит в (0, 0, 0): в начале хода это точка (0.5, 0.66) окна
    const r = [Math.cos(VIEW.yaw), 0, -Math.sin(VIEW.yaw)], up = [-Math.sin(VIEW.pitch) * Math.sin(VIEW.yaw), Math.cos(VIEW.pitch), -Math.sin(VIEW.pitch) * Math.cos(VIEW.yaw)];
    const a = (W / 2 - w * 0.5) / k, b = -(H / 2 - h * 0.7) / k, c = [0, 1, 2].map(i => r[i] * a + up[i] * b);
    return shoot({ W, H, SC, N, view: { ...VIEW, k, ext: 190, at: c } }).map;
  },
  // автобус крупно: ракурс «витрина»; spin — кадр колёс 0…5 (рисунок повторяется через 45°)
  show(id, col, SC, N, spin = 0) {
    M.reset(1, 1); anyBus(0, 0, id, col, { spin: spin * Math.PI / 24 });
    return shoot({ W: FRAME.w, H: FRAME.h, SC, N, view: { ...VIEW, k: FRAME.k * 38 / Math.max(38, LEN[id]), at: [0, id === 'dd' ? 10.5 : 7.5, 0] } }).map;
  },
  // почти строго сбоку — для полосы загрузки, где дорога горизонтальная
  flat(SC, N, spin) {
    M.reset(1, 1); anyBus(0, 0, 'city', 'yellow', { spin: spin * Math.PI / 24 });
    return shoot({ W: 160, H: 90, SC, N, view: { ...VIEW, yaw: 0, pitch: 0.24, k: 3.6, at: [0, 8, 0] } }).map;
  },
  shadow(id, SC, N) {
    M.reset(1, 1); anyBus(0, 0, id, 'yellow');
    return shoot({ W: FRAME.w, H: FRAME.h, SC, N, catcher: true, view: { ...VIEW, k: FRAME.k * 38 / Math.max(38, LEN[id]), at: [0, id === 'dd' ? 10.5 : 7.5, 0] } }).map;
  },
  // зал гаража 844×262: бетонный пол, круглая площадка под автобус, стены с воротами, верстаком и окнами
  room(SC, N) {
    M.reset(9, 1); const { box, cyl } = M, ZB = -46, XL = -78;
    for (let i = -6; i < 14; i++) for (let j = -4; j < 8; j++) box(i * 16, j * 16, -1, 15.85, 15.85, 1, M.shade('#b9b2a5', 0.025));
    box(0, 0, -1.2, 600, 400, 0.6, '#8f887c');
    cyl(0, 0, 0, 25, 25.6, 1, '#4b5250', { n: 96 }); cyl(0, 0, 0.9, 23.6, 23.6, 0.35, '#e0b04a', { n: 96 }); cyl(0, 0, 1, 22.8, 22.8, 0.4, '#d9d2c4', { n: 96 });
    for (const z of [-32, 34]) for (let i = 0; i < 22; i++) box(-70 + i * 10, z, 0, 6, 0.9, 0.05, '#e0b04a');
    // стены: понизу тёмная панель, сверху светлая
    box(40, ZB - 1, 0, 240, 2, 70, '#ddd2bd'); box(40, ZB, 0, 240, 0.5, 9, '#5f7a72'); box(40, ZB + 0.2, 9, 240, 0.6, 0.7, '#efe6d6');
    box(XL - 1, 30, 0, 2, 160, 70, '#d2c6b0'); box(XL, 30, 0, 0.5, 160, 9, '#56706a'); box(XL + 0.2, 30, 9, 0.6, 160, 0.7, '#efe6d6');
    // ворота
    for (const x of [-6]) { box(x, ZB + 0.6, 0, 40, 1.4, 31, '#3f4a47'); for (let i = 0; i < 9; i++) box(x, ZB + 1.4, 0.3 + i * 3.25, 37, 1, 3.05, M.shade('#c9ccc6', 0.02), { r: 0.3 }); for (let i = 0; i < 5; i++) box(x - 14.4 + i * 7.2, ZB + 2, 17, 5.2, 0.4, 2, '#5f8aa0', { k: 'g' }); }
    // верстак, инструменты, шкафы, шины
    box(38, ZB + 5, 7, 30, 8, 1, '#a9764a'); for (const x of [25, 51]) box(x, ZB + 5, 0, 3, 7, 7, '#39424a'); box(38, ZB + 5.5, 1.5, 22, 6, 4.5, '#b9534b'); for (let i = 0; i < 3; i++) box(31 + i * 7, ZB + 8.6, 3, 5, 0.3, 1.6, '#d8d5cc');
    box(38, ZB + 0.6, 12, 30, 0.6, 12, '#7d5a3e'); for (let i = 0; i < 9; i++) box(26 + i * 3, ZB + 1.2, 13.5 + (i % 3), 0.8, 0.5, 6 - (i % 3) * 1.2, i % 2 ? '#c8cdcf' : '#b9534b'); box(30, ZB + 5, 8, 5, 3, 2.4, '#5d82aa', { r: 0.3 }); cyl(45, ZB + 5, 8, 1.2, 1.2, 2.6, '#e0b04a');
    for (let i = 0; i < 2; i++) { box(62 + i * 9, ZB + 4, 0, 8.4, 7, 21, '#5b7c8c', { r: 0.4 }); box(65 + i * 9, ZB + 7.7, 9, 0.6, 0.4, 3, '#e6e3da'); }
    const tyre = (x, z, h) => { const g = new THREE.TorusGeometry(3, 1.3, 12, 28); g.rotateX(Math.PI / 2); M.put(g, '#26292b', x, z, h + 1.3, { smooth: true }); };
    for (const [x, z, n] of [[-36, -39, 4], [-45, -38, 3], [-40, -30, 2]]) for (let i = 0; i < n; i++) tyre(x, z, i * 2.5);
    for (const [x, z] of [[-24, -37], [84, -34], [88, -30]]) { cyl(x, z, 0, 1.9, 2.2, 0.5, '#e07a35', { n: 4 }); M.put(new THREE.ConeGeometry(1.5, 5, 20), '#e07a35', x, z, 3); cyl(x, z, 2.4, 0.95, 1.15, 1, '#f4f1e8'); }
    // боковые окна и растение
    for (const z of [-26, 0, 26]) { box(XL + 0.3, z, 15, 1, 19, 17, '#f1eadc'); for (const k of [-1, 1]) for (const q of [0, 1]) box(XL + 0.8, z + k * 4.3, 16 + q * 7.8, 0.6, 7.8, 7, '#8fbccd', { k: 'e' }); }
    cyl(-68, -36, 0, 3.4, 2.6, 5, '#c97b54'); M.tree(-68, -36, 5, 4, true); M.tree(-67, -35, 4, 8, true);
    const k = 5.6;   // автобус стоит ниже середины кадра
    const up = [-Math.sin(VIEW.pitch) * Math.sin(VIEW.yaw), Math.cos(VIEW.pitch), -Math.sin(VIEW.pitch) * Math.cos(VIEW.yaw)], lift = (0.8 - 0.5) * 262 / k;
    return shoot({ W: 844, H: 262, SC, N, view: { ...VIEW, k, ext: 120, dim: 0.62, at: up.map(v => v * lift) } }).map;
  },
  // дорога между мирами: полоса 844 + ROAD на 390, повторяется через ROAD px
  road(SC, N) {
    const W = 844 + ROAD, Q = 1.75, T = 132, B = 132 + 58 * 3; let all = null;
    for (let i = -1; i < 3; i++) {
      const keep = all, x0 = i * ROAD; M.reset(11); M.zoom(1);
      const box = (x, y, h, w, d, t, c) => M.box(x, y, h, w, d, t, c), mid = x0 + ROAD / 2;
      box(mid, 195, -3, ROAD, 500, 2, '#8ca068'); box(mid, (T + B) / 2, -1.5, ROAD, B - T, 1, '#5b5e61');
      for (const y of [T + 3, B - 3]) box(mid, y, -0.5, ROAD, 2, 0.06, '#e9ebec');
      for (const l of [1, 2]) for (let j = 0; j < ROAD / 70; j++) box(x0 + j * 70 + 35, T + l * 58, -0.5, 36, 2.6, 0.06, '#e9ebec');
      for (const y of [T - 3, B + 3]) for (let j = 0; j < ROAD / 28; j++) box(x0 + (j + 0.5) * 28, y, -1, 27.6, 5, 3.4, M.shade('#d5cfc3', 0.03));
      for (const y of [T - 13, B + 13]) for (let j = 0; j < ROAD / 20; j++) box(x0 + (j + 0.5) * 20, y, -1, 19.6, 14.6, 2.6, M.shade('#cdc4b4', 0.05));
      const z = (f, k = Q) => { M.zoom(k); f((x, y) => [(x0 + x) / k, y / k]); M.zoom(1); };
      z(p => {
        M.block(...p(70, 104), 48, 24, 1, 'cream', { shop: '#b5523f' }); M.gable(...p(200, 104), 34, 24, 'sand', '#a5533f'); M.block(...p(330, 104), 40, 22, 2, 'brick', {});
        M.block(...p(470, 104), 46, 24, 1, 'mint', { shop: '#3f6b57', garden: true }); M.gable(...p(612, 104), 36, 24, 'white', '#5f7f8c');
        for (const [x, y, r] of [[134, 98, 8], [262, 96, 9], [396, 98, 8.5], [545, 96, 8], [680, 98, 8.5], [20, 366, 8], [120, 372, 9], [300, 360, 8], [420, 374, 9], [570, 364, 8.5], [660, 376, 8]]) M.tree(...p(x, y), r);
        for (const [x, y, r] of [[158, 106, 4], [240, 108, 3.6], [372, 108, 4], [655, 108, 4], [60, 350, 4], [250, 352, 4.4], [385, 350, 4], [610, 350, 4.2]]) M.tree(...p(x, y), r, 0, true);
        M.pine(...p(185, 368), 8); M.pine(...p(208, 380), 9); M.pine(...p(490, 372), 9);
      });
      z(p => { M.bench(...p(345, 340)); M.flowerbed(...p(90, 352)); M.flowerbed(...p(530, 354)); }, 1.3);
      if (keep) for (const k in keep) M.parts[k].push(...keep[k]); all = M.parts;
    }
    return shoot({ W, H: 390, SC, N, view: { pitch: M.PITCH, yaw: 0, k: 1, ext: 900, sun: [-640, 600, 250], at: [W / 2, 0, 195 * M.S] } }).map;
  },
  // автобусы для этой дороги (вид как на карте): кадр 220×90, земля под серединой автобуса в точке (110, 58)
  top(SC, N) {
    M.reset(3); ['city', 'van', 'mini', 'long', 'dd'].forEach((id, i) => { M.zoom(1.85); anyBus(110 / 1.85, 0, id, 'yellow'); for (const k in M.parts) M.parts[k].forEach(g => { if (!g.userData.done) { g.translate(0, 0, (i * 90 + 58) * M.S); g.userData.done = 1; } }); });
    return shoot({ W: 220, H: 450, SC, N, view: { pitch: M.PITCH, yaw: 0, k: 1, ext: 300, sun: [-640, 600, 250], at: [110, 0, 225 * M.S] } }).map;
  },
  // встречные машины той же дороги: 4 цвета, кадр 80×50, земля в (40, 32)
  topcars(SC, N) {
    M.reset(4); [['sedan', 'red'], ['wagon', 'blue'], ['hatch', 'green'], ['taxi', 'white']].forEach(([m, c], i) => { const k = 66 / M.CARS[m][0]; M.zoom(k); M.car(40 / k, (i * 50 + 32) / k, 0, c, m); });
    return shoot({ W: 80, H: 200, SC, N, view: { pitch: M.PITCH, yaw: 0, k: 1, ext: 160, sun: [-640, 600, 250], at: [40, 0, 100 * M.S] } }).map;
  },
  // значки миров: круглые кусочки земли с домами
  world(SC, N, id) {
    M.reset(21, 1); const night = id === 'night', tops = { city: '#8ca068', night: '#4c5f63', village: '#93a860', mega: '#a9a79e' };
    M.cyl(0, 0, -4, 27, 24, 4, '#8a6f55', { n: 72 }); M.cyl(0, 0, 0, 27, 27, 1, tops[id], { n: 72 }); M.box(0, 9, 1, 52, 8, 0.2, '#5b5e61'); for (let i = -2; i < 3; i++) M.box(i * 9, 9, 1.2, 5, 0.6, 0.1, '#eceeee');
    const b = (x, z, w, d, f, c, o = {}) => M.block(x, z, w, d, f, c, o);
    if (id === 'city') { b(-13, 2, 15, 12, 2, 'brick', { shop: '#3f6b57' }); b(5, 2, 15, 12, 1, 'cream', { shop: '#b5523f' }); M.tree(18, -1, 4.4); M.tree(-1, -12, 5); M.tree(-14, 19, 3.4); M.tree(10, 20, 3.6); }
    if (night) { b(-12, 2, 14, 12, 3, '#5a6480', { shop: '#7a5aa8', trim: '#8790ab' }); b(6, 2, 15, 12, 2, '#6d5a80', { shop: '#3f6b87', trim: '#8f84a8' }); for (const x of [-20, -2, 17]) { M.cyl(x, 15, 1, 0.4, 0.5, 11, '#2d3532'); M.put(new THREE.SphereGeometry(1.4, 14, 10), '#ffe29a', x, 15, 12.6, { k: 'e', smooth: true }); } M.pine(19, -2, 4.4); }
    if (id === 'village') { M.gable(-9, 1, 17, 13, 'white', '#a5533f'); M.gable(12, -4, 13, 11, 'sand', '#7a5a44'); M.tree(-19, -6, 4); M.tree(3, -13, 5); M.pine(20, 0, 4); M.tree(-13, 20, 3.4); M.tree(14, 19, 4); for (let i = 0; i < 6; i++) M.box(-8 + i * 3, 18, 1, 0.7, 0.7, 3, '#c9a77c'); M.box(-0.5, 18, 2.6, 17, 0.4, 0.6, '#c9a77c'); }
    if (id === 'mega') { b(-14, 1, 11, 11, 5, 'slate', { step: 4 }); b(-1, 0, 12, 12, 6, 'blue', { step: 4 }); b(12, 1, 11, 11, 4, 'white', { step: 4 }); M.tree(20, 3, 3); M.tree(-12, 20, 3); M.tree(12, 20, 3.2); }
    return shoot({ W: 80, H: 96, SC, N, view: { ...VIEW, pitch: 28 * Math.PI / 180, k: 1.42, ext: 60, at: [0, id === 'mega' ? 17 : 9, 0] } }).map;
  }
};
