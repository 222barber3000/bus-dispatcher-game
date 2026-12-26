// Мегаполис: своя застройка для карт уровней 31–40 и дальше. Высотки из стекла и бетона, стройка с краном, площади вместо газонов.
// Башни могут заслонять друг друга, но не дорогу, остановку, дорожки и дома, из которых выходят пассажиры:
// высоту ограничивает место над фасадом (occ.fixed).
import * as THREE from 'three';
import * as M from './models.js';

const { box, cyl, put, shade, rr, pick, R, RISE } = M;
const GLASS = ['#7fa3b0', '#6b8ea3', '#8fb0b0', '#5f7f98', '#93a9b8', '#7a9a96'], STONE = ['#d9d4c8', '#c4bfb4', '#e6e2d8', '#a9adb0', '#b9a892', '#8f979d'], AWN = ['#3f6f64', '#2f5d73', '#6a5a74', '#8a5a4a'];
const FH = 6;   // высота этажа

function roof(x, y, w, d, h, tall) {
  box(x, y, h, w - 1.6, d - 1.6, 0.3, pick(['#b9b8b2', '#a5a7a8', '#c5c1b7']));
  for (const s of [-1, 1]) { box(x, y + s * (d / 2 - 0.5), h, w, 1, 1.6, '#dcdad3'); box(x + s * (w / 2 - 0.5), y, h, 1, d, 1.6, '#dcdad3'); }
  const t = R();
  if (tall && t < 0.13 && w > 26) { cyl(x, y, h, 8.4, 8.4, 1.4, '#6d747a', { n: 32 }); cyl(x, y, h + 1.4, 7.4, 7.4, 0.15, '#e9e6dc', { n: 32 }); cyl(x, y, h + 1.5, 6.4, 6.4, 0.15, '#6d747a', { n: 32 }); for (const s of [-1, 1]) box(x + s * 2, y, h + 1.6, 1.1, 6.4, 0.2, '#e9e6dc'); box(x, y, h + 1.6, 4, 1.2, 0.2, '#e9e6dc'); }
  else if (tall && t < 0.5) { box(x, y - 1, h, w * 0.4, d * 0.4, 5, '#c9c7c0'); cyl(x, y - 1, h + 5, 0.35, 0.8, 13, '#9aa0a4', { n: 8 }); put(new THREE.SphereGeometry(0.9, 8, 6), '#c8574a', x, y - 1, h + 18.4, { k: 'e' }); }
  else if (t < 0.7) { for (let i = 0; i < w / 5; i++) M.tree(x + rr(-0.38, 0.38) * w, y + rr(-0.28, 0.28) * d, rr(1.6, 2.6), h, true); }
  else for (let i = 0; i < Math.floor(w / 11); i++) { const a = x - w / 2 + 7 + i * 10.5; box(a, y + rr(-4, 3), h, 6, 5, rr(2.5, 4), '#c4c6c3'); cyl(a, y - 6, h, 1.6, 1.6, 2, '#8d9396', { n: 14 }); }
}
// стеклянный фасад: лента окон на каждом этаже, тонкие рёбра; часть окон горит ночью
function curtain(x, y1, w, h0, floors, glass, rib, step = 4.4) {
  const n = Math.max(3, Math.round((w - 2) / step)), st = (w - 2) / n;
  for (let f = 0; f < floors; f++) {
    const t = f / Math.max(1, floors - 1), c = new THREE.Color(glass).multiplyScalar(0.72 + 0.5 * t).getStyle();
    for (let i = 0; i < n; i++) box(x - w / 2 + 1 + st * (i + 0.5), y1 + 0.15, h0 + f * FH + 0.9, st - 0.5, 0.5, FH - 1.3, shade(c, 0.09), { k: R() < 0.4 ? 'w' : 'g' });
  }
  for (let i = 0; i <= n; i += rib) box(x - w / 2 + 1 + st * i, y1 + 0.5, h0, 0.7, 1, floors * FH, '#e4e4de');
}
const lobby = (x, y1, w) => { box(x, y1 + 0.2, 0.8, w - 3, 0.6, 6.4, '#3a4f5f', { k: 'w' }); const n = Math.round(w / 9); for (let i = 0; i <= n; i++) box(x - w / 2 + 1.5 + (w - 3) * i / n, y1 + 0.5, 0, 1, 1, 8, '#dcdad3'); box(x, y1 + 2.4, 7.4, 12, 5, 0.8, '#4c5a62'); };
const shopfront = (x, y1, w) => { const awn = pick(AWN), n = Math.round((w - 2) / 3), m = new THREE.Matrix4().makeRotationX(0.5); box(x, y1 + 0.2, 1, w - 3, 0.6, 6, '#3a4f5f', { k: 'w' }); for (let i = 0; i < n; i++) box(x - w / 2 + 1 + (w - 2) * (i + 0.5) / n, y1 + 2.6, 7.2, (w - 2) / n, 5.5, 0.5, i % 2 ? '#f1eadc' : awn, { pre: m }); };

// башня: дно фасада y1, ширина, глубина, сколько этажей над первым
export function tower(x, y1, w, d, floors, o = {}) {
  const y = y1 - d / 2, g = 9, kind = o.kind || pick(floors > 7 ? ['glass', 'glass', 'step', 'slab', 'round', 'twin'] : ['glass', 'slab', 'slab', 'glass']);
  const base = pick(STONE); box(x, y, 0, w + 1.4, d + 1.4, 1, '#8d8f8e'); box(x, y, 0, w, d, g, base); o.shop ? shopfront(x, y1, w) : lobby(x, y1, w);
  const mass = (X, W, D, h0, fl, glass, tall) => { const Y = y - (d - D) / 2 * 0.6, h = h0 + fl * FH; box(X, Y, h0, W, D, fl * FH + 0.6, glass ? '#c9ced0' : base); if (glass) curtain(X, Y + D / 2, W, h0, fl, glass, 2); roof(X, Y, W, D, h + 0.6, tall); };
  const G = pick(GLASS);
  if (kind === 'step') { const a = Math.ceil(floors * 0.5), b = Math.ceil((floors - a) * 0.6); box(x, y, g, w, d, a * FH, '#c9ced0'); curtain(x, y1, w, g, a, G, 2); box(x, y, g + a * FH, w, d, 0.8, '#dcdad3'); for (let i = 0; i < w / 5; i++) M.tree(x - w / 2 + 2.5 + i * 5, y1 - 2.2, 1.5, g + a * FH + 0.6, true); const w2 = w * 0.74, d2 = d * 0.74; box(x, y - 2, g + a * FH, w2, d2, b * FH, '#c9ced0'); curtain(x, y - 2 + d2 / 2, w2, g + a * FH, b, G, 2); mass(x, w * 0.48, d * 0.52, g + (a + b) * FH, floors - a - b, G, true); }
  else if (kind === 'twin' && w > 38) { const f2 = Math.max(4, floors - 3), W = w * 0.42; roof(x, y, w, d, g, false); mass(x - w * 0.27, W, d * 0.8, g, floors, G, true); mass(x + w * 0.27, W, d * 0.8, g, f2, G, true); box(x, y, g + (f2 - 2) * FH, w * 0.2, 6, 4.6, '#5d7888', { k: 'g' }); }
  else if (kind === 'round') { const r = Math.min(w, d * 1.25) / 2 - 1; roof(x, y, w, d, g, false); for (let f = 0; f < floors; f++) { const c = new THREE.Color(G).multiplyScalar(0.72 + 0.5 * f / floors).getStyle(); cyl(x, y, g + f * FH, r, r, FH - 1.2, c, { n: 40, k: f % 3 === 1 ? 'w' : 'g' }); cyl(x, y, g + f * FH + FH - 1.2, r + 0.9, r + 0.9, 1.2, '#e2e1da', { n: 40 }); } const h = g + floors * FH; cyl(x, y, h, r * 0.62, r * 0.62, 3.4, '#c4c6c3', { n: 32 }); cyl(x, y, h + 3.4, 0.4, 0.8, 11, '#9aa0a4', { n: 8 }); }
  else if (kind === 'slab') {   // жилой дом: бетон, окна и балконы полосами
    const h = floors * FH; box(x, y, g, w, d, h, base); const n = Math.max(3, Math.round(w / 6.4)), st = (w - 2) / n, bal = Math.floor(R() * 2);
    for (let f = 0; f < floors; f++) for (let i = 0; i < n; i++) { const wx = x - w / 2 + 1 + st * (i + 0.5), b = g + f * FH + 1.2; box(wx, y1 + 0.2, b, st * 0.62, 0.6, FH * 0.58, '#46606f', { k: R() < 0.45 ? 'w' : 'g' }); if (i % 2 === bal) { box(wx, y1 + 1.5, b - 0.9, st * 0.94, 3, 0.5, '#e6e3da'); box(wx, y1 + 2.9, b - 0.5, st * 0.94, 0.3, 1.9, '#8fa5ad', { k: 'g' }); } }
    roof(x, y, w, d, g + h, false);
  } else mass(x, w, d, g, floors, G, floors > 6);
}
// стройка: каркас и кран
function site(x, y1, w, d, floors) {
  const y = y1 - d / 2; for (let f = 0; f <= floors; f++) { box(x, y, f * 7, w, d, 0.9, '#b9b5ab'); if (f < floors) for (const a of [-1, -0.33, 0.33, 1]) for (const b of [-1, 1]) box(x + a * (w / 2 - 1.5), y + b * (d / 2 - 1.5), f * 7, 1.3, 1.3, 7, '#a19d94'); }
  const cx = x + w / 2 + 3, cy = y1 - 6, h = floors * 7 + 20, c = '#cda052';
  for (let i = 0; i < h / 4; i++) { box(cx, cy, i * 4, 2.6, 2.6, 0.5, c); for (const a of [-1, 1]) for (const b of [-1, 1]) box(cx + a * 1.1, cy + b * 1.1, i * 4, 0.5, 0.5, 4, c); }
  box(cx - w * 0.4, cy, h, w * 1.25, 1.6, 1.4, c); box(cx + 5, cy, h - 1.6, 4, 3, 3.4, '#8d9396'); box(cx, cy, h, 2.4, 2.4, 6, c); box(cx - w * 0.8, cy, h - 14, 0.3, 0.3, 14, '#4c5a62'); box(cx - w * 0.8, cy, h - 17, 5, 3, 3, '#a19d94');
}

// сколько px вверх от фасада башня может занять, ничего важного не закрыв
const clear = (occ, x0, y0, x1, y1) => occ.fixed.every(r => x1 <= r[0] || x0 >= r[2] || y1 <= r[1] || y0 >= r[3]);
const room = (occ, x0, x1, y1, max) => { let u = 0; while (u < max && clear(occ, x0, y1 - u - 4, x1, y1 - u)) u += 4; return u; };
const floorsFor = (px, d) => Math.floor((px - d - 9 * RISE - 5) / (FH * RISE));
const top = (b, d, f) => b - d - (9 + f * FH) * RISE;

const WIDTH = { house_red: 40, house_yellow: 42, house_orange: 46, house_green: 46, house_blue: 48, house_villa: 52, house_shop: 54, house_cafe: 52 };
export function dress(occ, t, x, b) {
  const w = WIDTH[t] - 2, d = 24, shop = /shop|cafe/.test(t), f = Math.max(2, Math.min(floorsFor(room(occ, x - w / 2 - 1, x + w / 2 + 1, b - 8, 170), d), Math.round(rr(9, 17))));
  tower(x, b, w, d, f, { shop }); occ.houses.push([x - w / 2, b - d, x + w / 2, b]); if (shop) occ.shops.push([x, b, w, t === 'house_cafe' ? 1 : 0]);
  occ.add(x - w / 2 - 4, b - d - 4, x + w / 2 + 4, b + 4); occ.fixed.push([x - w / 2, b - 34, x + w / 2, b + 4]);
}

export function fill(occ, { W, H, inGreen }) {
  let built = 0; const front = [];
  // сначала самые высокие, где есть место, потом ниже
  for (const [need, cap] of [[14, 23], [9, 15], [4, 9]]) for (let y = 40; y < H + 60; y += 5) for (let x = -14; x < W + 12; x += 4) {
    if (R() < 0.35) continue;
    for (const w of [62, 54, 46, 40, 34].sort(() => R() - 0.5)) {
      const d = pick([24, 26, 28]), cx = x + w / 2; if (inGreen(cx, y - 14) || !occ.free(x - 5, y - d - 7, x + w + 5, y + 6)) continue;
      const max = floorsFor(room(occ, x - 1, x + w + 1, y + 2, 190), d); if (max < need) continue;
      const crane = !built && need < 14 && w < 50 && max >= 11, f = crane ? 4 : Math.min(max, Math.round(rr(Math.max(need, cap * 0.62), cap))), shop = !crane && R() < 0.45;
      if (crane) { site(cx - 3, y, w - 10, d, 4); built = 1; } else tower(cx, y, w, d, f, { shop });
      occ.houses.push([x, y - d, x + w, y]); if (shop) occ.shops.push([cx, y, w, Math.floor(R() * 4)]);
      front.push([x, top(y, d, f), x + w, y]); occ.add(x - 4, y - d - 6, x + w + 4, y + 7); break;
    }
  }
  // вывеску, которую заслоняет башня впереди, ночью не зажигаем
  occ.shops = occ.shops.filter(([x, y]) => !front.some(q => q[3] > y + 1 && x > q[0] - 12 && x < q[2] + 12 && y - 4 > q[1] && y - 8 < q[3]));
  for (const q of front) occ.add(...q);
  // скверы: газон в каменной рамке с деревьями
  for (const [w, h] of [[60, 34], [44, 30], [44, 30], [30, 26], [30, 26], [30, 26], [20, 34], [20, 34], [20, 20], [20, 20], [20, 20], [14, 14], [14, 14], [14, 14], [14, 14], [14, 14]]) for (let i = 0; i < 160; i++) {
    const x = rr(0, W - w), y = rr(6, H - h); if (!occ.free(x - 3, y - 8, x + w + 3, y + h + 3)) continue;
    occ.lawns.push([x, y, w, h]); occ.add(x - 4, y - 8, x + w + 4, y + h + 4);
    const n = Math.max(1, Math.round(w / 15)), m = Math.max(1, Math.round(h / 17)); for (let b = 0; b < m; b++) for (let a = 0; a < n; a++) M.tree(x + (a + 0.5) * w / n, y + (b + 0.62) * h / m, rr(5, 6.4)); break;
  }
}
export const LOOK = { grass: '#9ba1a8', path: '#c3c7cb', walk: '#b4b9be', curb: '#e4e7ea', plaza: '#adb2b8', sun: [-520, 1000, 330] };
