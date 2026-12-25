// Экран загрузки: игрушечный квартал, который собирается по частям. Каждая часть снята отдельно на прозрачном фоне,
// тень — отдельной картинкой. Кадр общий, 844×390, поэтому части складываются в одну картину без подгонки.
import * as THREE from 'three';
import * as M from './models.js';
import { shoot } from './render.js';
import { anyBus } from './coach.js';

const { box, cyl } = M, W = 844, H = 390, GROUND = [578, 222];   // GROUND — где на кадре середина площадки
const VIEW = { pitch: 34 * Math.PI / 180, yaw: 38 * Math.PI / 180, k: 3.75, sun: [170, 620, 640], ext: 110, dim: 0.86 };
// дома и деревья карты уровня для крупного показа увеличены в z раз
const zoomed = (z, f) => { M.zoom(z); f(); M.zoom(1); };
const block = (z, x, y, w, d, fl, c, o) => zoomed(z, () => M.block(x / z, y / z, w / z, d / z, fl, c, { trim: '#f3ecdf', ...o }));
const gable = (z, x, y, w, d, c, r) => zoomed(z, () => M.gable(x / z, y / z, w / z, d / z, c, r));
const tree = (x, y, r) => zoomed(1.3, () => M.tree(x / 1.3, y / 1.3, r / 1.3));
const bush = (x, y, r) => zoomed(1.3, () => M.tree(x / 1.3, y / 1.3, r / 1.3, 0, true));
const man = (x, y, c, old, z = 0.72) => zoomed(z, () => M.man(x / z, y / z, c, old));
function lamp(x, z) { cyl(x, z, 0.7, 0.7, 0.95, 1.6, '#2d3532'); cyl(x, z, 1.4, 0.32, 0.4, 19, '#2d3532'); box(x, z + 1.6, 20.2, 0.45, 4, 0.45, '#2d3532'); box(x, z + 3.6, 19.2, 1.5, 2.8, 0.9, '#2d3532', { r: 0.3 }); box(x, z + 3.6, 19, 1.1, 2.2, 0.3, '#fff0c4', { k: 'e' }); }

// Порядок появления и подписи — в src/loading/city.js.
const PARTS = {
  slab() { box(0, 0, -7, 104, 84, 5.2, '#8a6b50', { r: 1.6 }); box(0, 0, -2.6, 104, 84, 2.6, '#8ca068', { r: 0.9 }); for (let i = 0; i < 70; i++) M.put(new THREE.IcosahedronGeometry(M.rr(0.3, 0.7), 0), M.pick(['#7f955b', '#9aad72', '#748a52']), M.rr(-50, 50), M.rr(-40, 40), 0.1); },
  road() { box(0, 19, 0, 103.6, 21, 0.35, '#5b5e61'); for (let i = 0; i < 8; i++) box(-45.5 + i * 13, 19, 0.35, 7, 0.6, 0.06, '#e9ebec'); for (const y of [9.4, 28.6]) box(0, y, 0.35, 103.6, 0.45, 0.06, '#e9ebec'); },
  walk() { for (const y of [7.9, 30.1]) for (let i = 0; i < 16; i++) box(-48.6 + i * 6.48, y, 0, 6.35, 1.2, 1.3, M.shade('#d5cfc3', 0.03)); for (let i = 0; i < 30; i++) for (const y of [5.6, 2.3, 32.4, 35.7]) box(-50.1 + i * 3.455, y, 0, 3.3, 3.15, 1, M.shade('#cdc4b4', 0.05)); },
  shop() { block(1.25, -36, -1, 26, 22, 1, 'cream', { shop: '#b5523f' }); },
  gable() { gable(1.2, -7, -5, 22, 19, 'sand', '#a5533f'); },
  tall() { block(1.2, 21, -1, 25, 22, 3, 'brick', { shop: '#3f6b57', garden: true }); },
  trees() { tree(26, -33, 5); bush(36, -37, 2.6); tree(-28, -31, 5); tree(-42, -31, 5.4); tree(-12, -32, 5.6); tree(5, -31, 5); },
  park() { zoomed(0.62, () => M.fountain(43 / 0.62, -24 / 0.62)); tree(-19.5, -2, 4.2); tree(48, -9, 3.8); bush(41, -7, 2.4); },
  lamps() { lamp(-46, 4); lamp(4.5, 4); lamp(46, 4); },
  green() { for (const x of [-40, 14, 45]) { cyl(x, 38.6, 0, 2.5, 2.7, 1, '#d9d1c1'); for (let i = 0; i < 20; i++) { const a = M.R() * 6.28, q = Math.sqrt(M.R()) * 2.1; M.put(new THREE.IcosahedronGeometry(M.rr(0.4, 0.7), 1), M.pick(['#6b8a52', '#7a9556', '#e9dfcf', '#d98a86', '#e3bf6b']), x + Math.cos(a) * q, 38.6 + Math.sin(a) * q, M.rr(1.4, 2)); } } for (const [x, r] of [[-30, 2.2], [-26, 1.7], [0, 2.3], [27, 2], [31, 2.4]]) bush(x, 38.8, r); },
  people() { [[-38, 4.5, 'red'], [-33, 3.5, 'blue'], [-29, 5, 'yellow', true], [-10, 4.2, 'green'], [16, 4.5, 'purple'], [20, 3.6, 'red'], [35, 4.4, 'blue', true]].forEach(a => man(a[0], a[1], a[2], a[3], 0.66)); },
  car() { zoomed(0.72, () => M.car(-30 / 0.72, 14 / 0.72, 180, 'blue', 'hatch')); },
  bus() { anyBus(8, 24, 'city', 'yellow'); },
};

// name: часть из PARTS; shadow — снять только её тень
window.load = (name, shadow, SC, N) => {
  M.reset(4, 1); PARTS[name]();
  const { pitch: a, yaw: q, k } = VIEW, u = (W / 2 - GROUND[0]) / k, v = (GROUND[1] - H / 2) / k;
  const right = [Math.cos(q), 0, -Math.sin(q)], up = [-Math.sin(a) * Math.sin(q), Math.cos(a), -Math.sin(a) * Math.cos(q)];
  return shoot({ W, H, SC, N, catcher: shadow, view: { ...VIEW, at: right.map((r, i) => r * u + up[i] * v) } }).map;
};
