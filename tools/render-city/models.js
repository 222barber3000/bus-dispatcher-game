// Модели города для карт уровней: дома, деревья, павильон, фонтан… Всё собирается из простых тел с цветом в вершинах.
// Координаты: x, y — точка на карте 844×390, h — высота. Камера смотрит под углом 50°, поэтому глубина растянута в S раз:
// земля на картинке точно совпадает с координатами игры.
import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const PITCH = 50 * Math.PI / 180, S = 1 / Math.sin(PITCH), RISE = Math.cos(PITCH);   // RISE — на сколько px вверх уходит 1 px высоты

// матовое (m), стекло (g), окна со светом ночью (w), лампы (e)
export let parts;
let seed = 1;
let dep = S, big = 1;   // растяжение глубины и увеличение: заставка и гараж снимаются под другим углом (hero.js)
export function reset(n, depth = S) { seed = n * 7919 + 13; dep = depth; big = 1; parts = { m: [], g: [], w: [], e: [] }; }
export const zoom = k => { big = k; };
export const R = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
export const rr = (a, b) => a + R() * (b - a), pick = a => a[Math.floor(R() * a.length)];

export function put(geo, color, x, y, h, o = {}) {
  geo = geo.index ? geo.toNonIndexed() : geo;
  if (big !== 1 && !o.grad && (o.k === 'g' || o.k === 'w')) { geo.computeBoundingBox(); const { min, max } = geo.boundingBox; o = { ...o, grad: (X, Y) => 0.55 + 0.95 * (Y - min.y) / (max.y - min.y || 1) }; }   // крупно: стекло светлее кверху
  const n = geo.attributes.position.count, c = new THREE.Color(color), a = new Float32Array(n * 3);
  const q = geo.attributes.position;
  for (let i = 0; i < n; i++) { const t = o.grad ? o.grad(q.getX(i), q.getY(i), q.getZ(i)) : 1; a.set([c.r * t, c.g * t, c.b * t], i * 3); }
  geo.setAttribute('color', new THREE.BufferAttribute(a, 3));
  geo.deleteAttribute('uv');
  if (o.pre) geo.applyMatrix4(o.pre);
  if (o.ry) geo.rotateY(o.ry);
  geo.translate(x, h, y); geo.scale(big, big, big * dep);
  if (!o.smooth) geo.computeVertexNormals();
  parts[o.k || 'm'].push(geo);
}
export const box = (x, y, h0, w, d, h, c, o = {}) => put(o.r ? new RoundedBoxGeometry(w, h, d, 2, o.r) : new THREE.BoxGeometry(w, h, d), c, x, y, h0 + h / 2, o);
export const cyl = (x, y, h0, r1, r2, h, c, o = {}) => put(new THREE.CylinderGeometry(r1, r2, h, o.n || 28), c, x, y, h0 + h / 2, o);
export const shade = (c, v = 0.05) => { const k = new THREE.Color(c), h = {}; k.getHSL(h); return k.setHSL(h.h + rr(-0.01, 0.01), h.s, Math.min(0.97, h.l * (1 + rr(-v, v)))).getStyle(); };

// ---------- дома: y1 — линия фасада на карте, дом растёт от неё вверх
export const PAL = { cream: '#e8dcc4', brick: '#b5654a', sand: '#d9b98c', rose: '#cf9a86', white: '#eee9df', slate: '#8896a0', olive: '#a7a883', terra: '#c97b54', mint: '#a9bfae', blue: '#8fa6b8' };

function windows(x, y1, w, h0, fh, floors, o = {}) {
  const n = Math.max(2, Math.round(w / (o.step || 7))), st = w / n;
  for (let f = 0; f < floors; f++) for (let i = 0; i < n; i++) {
    const wx = x - w / 2 + st * (i + 0.5), wh = fh * 0.56, b = h0 + f * fh + fh * 0.24, ww = st * (o.ww || 0.5);
    box(wx, y1 + 0.05, b - 0.35, ww + 0.9, 0.7, wh + 0.8, '#efe7d8');
    const lit = R() < 0.5;   // ночью горит примерно половина окон
    box(wx, y1 + 0.25, b, ww, 0.6, wh, '#3b5464', { k: lit ? 'w' : 'g' });
    if (o.balc && i % 2 === f % 2) { box(wx, y1 + 1.4, b - 1, ww + 2.4, 2.8, 0.5, '#d8d0c0'); box(wx, y1 + 2.7, b - 0.6, ww + 2.4, 0.3, 2, '#59615f'); }
  }
}
function roofBits(x, y, w, d, h) {
  const n = 1 + Math.floor(w / 26);
  for (let i = 0; i < n; i++) {
    const a = x + (n > 1 ? (i / (n - 1) - 0.5) * w * 0.55 : 0) + rr(-3, 3), b = y + rr(-0.2, 0.15) * d, t = Math.floor(R() * 3);
    if (t === 0) { box(a, b, h, 5, 4, 3, '#b9bab4'); box(a, b, h + 3, 3.6, 2.8, 0.4, '#7c807c'); }
    else if (t === 1) box(a, b, h, 7, 5, 4.5, '#cfc6b4');
    else { box(a - 3, b, h, 5, 5, 0.8, '#2f4757', { k: 'g' }); box(a + 3, b, h, 5, 5, 0.8, '#2f4757', { k: 'g' }); }
  }
}
export const heightOf = (floors, shop) => (shop ? 8.5 : 1.2) + floors * 7.2 + 1.6;
export function block(x, y1, w, d, floors, wall, o = {}) {
  const fh = 7.2, g = o.shop ? 8.5 : 1.2, h = heightOf(floors, o.shop), y = y1 - d / 2, pc = o.trim || '#efe6d6';
  wall = PAL[wall] || wall;
  box(x, y, 0, w, d, h, wall); box(x, y, 0, w + 1, d + 1, 1.2, '#8f887c');
  box(x, y1, h - 0.6, w + 1.6, 1.6, 2.4, pc); box(x, y - d / 2, h - 0.6, w + 1.6, 1.6, 2.4, pc);
  box(x - w / 2, y, h - 0.6, 1.6, d, 2.4, pc); box(x + w / 2, y, h - 0.6, 1.6, d, 2.4, pc);
  box(x, y, h, w - 1.6, d - 1.6, 0.3, pick(['#c2bbad', '#b3aea4', '#cbbfa9', '#a8a9a5']));
  if (o.garden) for (let i = 0; i < w / 5; i++) tree(x + rr(-0.4, 0.4) * w, y + rr(-0.3, 0.3) * d, rr(1.6, 2.6), h, true);
  else roofBits(x, y, w, d, h);
  windows(x, y1, w - 3, g, fh, floors, o);
  if (o.shop) {
    box(x, y1 + 0.2, 1.2, w - 3, 0.6, 6, '#33485a', { k: 'w' });
    const n = Math.round(w / 12); for (let i = 0; i <= n; i++) box(x - w / 2 + 1.5 + (w - 3) * i / n, y1 + 0.4, 0, 1, 0.9, 8, '#3c3a36');
    const m = new THREE.Matrix4().makeRotationX(0.5), cnt = Math.round((w - 2) / 3);
    for (let i = 0; i < cnt; i++) box(x - w / 2 + 1 + (w - 2) * (i + 0.5) / cnt, y1 + 2.6, 7.2, (w - 2) / cnt, 5.5, 0.5, i % 2 ? '#f1eadc' : o.shop, { pre: m });
  } else { box(x, y1 + 0.4, 0, 4.5, 0.8, 6, '#4a3a2f'); box(x, y1 + 1.6, 6.4, 7, 3, 0.7, pc); }
}
export function gable(x, y1, w, d, wall, roof) {
  const h = 15, y = y1 - d / 2; wall = PAL[wall] || wall;
  box(x, y, 0, w, d, h, wall); windows(x, y1, w - 3, 1, h / 2 - 0.3, 2, { step: 6.5 });
  const rh = d * 0.42;
  for (const s of [1, -1]) {
    const L = Math.hypot(d / 2 + 1.6, rh), a = Math.atan2(rh, d / 2 + 1.6), n = 5;
    for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, g = new THREE.BoxGeometry(w + 2.4, 0.9, L / n + 0.35); g.rotateX(s * a); put(g, shade(roof), x, y + s * (d / 2 + 1.6) * t, h + rh * (1 - t) + 0.35); }
  }
  const sh = new THREE.Shape([new THREE.Vector2(-d / 2, 0), new THREE.Vector2(d / 2, 0), new THREE.Vector2(0, rh)]);
  const g = new THREE.ExtrudeGeometry(sh, { depth: w, bevelEnabled: false }); g.rotateY(Math.PI / 2); g.translate(-w / 2, 0, 0); put(g, wall, x, y, h);
  box(x + w * 0.25, y - d * 0.12, h + rh * 0.4, 3.4, 3, rh * 0.75 + 3, '#9b6a55'); box(x, y1 + 0.4, 0, 4, 0.8, 6, '#3f4a44');
}

// ---------- зелень
const GREEN = ['#64885a', '#739559', '#5a7d50', '#86a05c', '#9aa45a'];
export function tree(x, y, r, h0 = 0, bush = false) {
  const c = pick(GREEN), hh = bush ? r * 0.7 : r * 1.5, n = bush ? 3 : 7;
  if (!bush) cyl(x, y, h0, r * 0.12, r * 0.17, hh, '#6a5442', { n: 6 });
  for (let i = 0; i < n; i++) {
    const a = i / n * 6.28 + R(), k = i ? 0.48 : 0, s = r * (i ? rr(0.5, 0.66) : 0.82);
    let g = new THREE.IcosahedronGeometry(s, bush ? 2 : 3); g.deleteAttribute('uv'); g.deleteAttribute('normal'); g = mergeVertices(g, 0.01);
    const p = g.attributes.position;
    for (let j = 0; j < p.count; j++) { const X = p.getX(j), Y = p.getY(j), Z = p.getZ(j), f = 1 + 0.09 * Math.sin(X * 2.6 + a * 9) * Math.cos(Z * 2.9 + Y * 2.3); p.setXYZ(j, X * f, Y * f * 0.92, Z * f); }
    g.computeVertexNormals();
    put(g, shade(c, 0.1), x + Math.cos(a) * r * k, y + Math.sin(a) * r * k * 0.9, h0 + hh + (i ? rr(0, 0.45) * r : r * 0.55), { smooth: true });
  }
}
export function pine(x, y, r) { const c = shade('#486b4c'); cyl(x, y, 0, r * 0.14, r * 0.18, r, '#6a5442', { n: 6 }); for (let i = 0; i < 4; i++) put(new THREE.ConeGeometry(r * (1 - i * 0.2), r * 1.05, 11), shade(c, 0.06), x, y, r * 0.95 + i * r * 0.58); }
export function flowerbed(x, y) {
  cyl(x, y, 0, 13, 13.6, 2, '#d9d1c1'); cyl(x, y, 2, 11.6, 11.6, 0.3, '#6d5a45');
  for (let i = 0; i < 60; i++) { const a = R() * 6.28, q = Math.sqrt(R()) * 10.4; put(new THREE.IcosahedronGeometry(rr(1, 1.7), 1), pick(['#6b8a52', '#7a9556', '#e9dfcf', '#d98a86', '#e3bf6b', '#b79bc4']), x + Math.cos(a) * q, y + Math.sin(a) * q, rr(2.6, 3.8)); }
}

// ---------- город
export function fountain(x, y) {
  cyl(x, y, 0, 17, 17.6, 2.4, '#d9d1c1', { n: 40 }); cyl(x, y, 2.3, 15.2, 15.2, 0.4, '#5f9fb0', { k: 'g', n: 40 }); cyl(x, y, 0, 1.4, 2, 9, '#d9d1c1');
  cyl(x, y, 6, 5.5, 3, 2, '#d9d1c1'); cyl(x, y, 7.9, 4.8, 4.8, 0.3, '#8cc3cf', { k: 'g' }); put(new THREE.SphereGeometry(1.5, 10, 8), '#d9d1c1', x, y, 10.5);
}
export function bench(x, y) { box(x, y, 1.6, 11, 2.6, 0.6, '#b07c4c'); box(x, y + 1.4, 2.2, 11, 0.5, 2.4, '#a06f42'); for (const s of [-4, 4]) box(x + s, y, 0, 0.7, 2.2, 1.7, '#3b4442'); }
export function shelter(x, y, vertical) {
  const w = vertical ? 9 : 44, d = vertical ? 44 : 9;
  if (vertical) { for (const u of [-1, 0, 1]) box(x - w / 2 + 1, y + u * (d / 2 - 1), 0, 0.8, 0.8, 12, '#39424a'); box(x - w / 2 + 0.8, y, 2, 0.3, d - 2, 8, '#9fc0c8', { k: 'g' }); }
  else { for (const u of [-1, 0, 1]) box(x + u * (w / 2 - 1), y + d / 2 - 1, 0, 0.8, 0.8, 12, '#39424a'); box(x, y + d / 2 - 0.8, 2, w - 2, 0.3, 8, '#9fc0c8', { k: 'g' }); }
  box(x, y, 12, w + 2, d + 2, 0.9, '#f3eee4', { r: 0.4 }); box(x, y, 12.9, w - 2, d - 2, 0.3, '#4c5a62');
}
export function gazebo(x, y) {
  cyl(x, y, 0, 15, 15.5, 1.4, '#d9d1c1', { n: 8 });
  for (let i = 0; i < 8; i++) { const a = (i + 0.5) / 8 * 6.283; box(x + Math.cos(a) * 12, y + Math.sin(a) * 12, 1, 1, 1, 12, '#efe6d6'); }
  put(new THREE.ConeGeometry(16.5, 9, 8), '#8f5a48', x, y, 17.4); put(new THREE.SphereGeometry(1.2, 8, 6), '#efe6d6', x, y, 22.4);
}
export function rail(x, y, w, d) { box(x, y, 0, w, d, 1.6, '#d8d0c0'); box(x, y, 3.6, w, d, 0.7, '#59615f'); const L = Math.max(w, d), n = Math.round(L / 6); for (let i = 0; i <= n; i++) { const t = (i / n - 0.5) * (L - 1); box(x + (w > d ? t : 0), y + (w > d ? 0 : t), 1.4, 0.8, 0.8, 2.6, '#59615f'); } }
export function stone(x, y, r) { const g = new THREE.IcosahedronGeometry(r, 1); g.scale(1, 0.6, 0.85); put(g, shade('#cfc8ba', 0.08), x, y, r * 0.3, { ry: R() * 6 }); }

// Легковые: приглушённые, чтобы не спорить с автобусами и пассажирами. [длина, ширина, высота кузова, салон: середина, длина, высота]
const CAR = { red: '#b9534b', blue: '#5d82aa', white: '#e6e3da', yellow: '#cfa648', green: '#6d9075' };
export const CARS = {
  sedan: [26, 11.4, 3.6, -1.5, 14, 3.2], hatch: [22.3, 11.4, 3.7, -2.6, 13.6, 3.4], wagon: [26, 11.4, 3.6, -3.6, 17.5, 3.5], coupe: [25.3, 11.2, 3.2, -2.6, 11.5, 2.6],
  mini: [17.7, 10.8, 3.8, -1, 11.6, 3.9], taxi: [24.3, 11.4, 3.6, -1.5, 13.6, 3.3], van: [25, 11.8, 4.2, -2.6, 19, 4.6], pickup: [24.7, 11.6, 3.8, 2.6, 8.4, 3.7]
};
export function car(x, y, deg, col, model = 'sedan') {
  const c = CAR[col] || col, [L, W, h, u, l, k] = CARS[model], b = local(x, y, deg), F = L / 2;
  b(0, 0, 1.3, L, W, h, c, { r: 1.5 }); b(u, 0, h + 0.8, l, W - 1.4, k, '#1f2d38', { r: 1.3, k: 'g' }); b(u - 0.3, 0, h + k + 0.1, l - (model === 'van' ? 3 : 3.6), W - 2.2, 0.9, c, { r: 0.4 });
  if (model === 'van') for (const s of [-1, 1]) b(u - 3.5, s * (W / 2 - 0.75), h + 0.8, 11, 0.4, k - 0.4, c);
  if (model === 'pickup') { b(-F + 5.8, 0, h + 0.9, 9, W - 2.6, 0.5, '#3a3f42'); for (const s of [-1, 1]) b(-F + 5.8, s * (W / 2 - 0.8), h + 0.8, 10, 0.9, 1.2, c); b(-F + 0.9, 0, h + 0.8, 0.9, W - 1.6, 1.2, c); }
  if (model === 'taxi') b(u, 0, h + k + 0.9, 2.2, 4.6, 1.4, '#fff3cf', { k: 'e', r: 0.3 });
  for (const s of [-1, 1]) { b(F - 0.3, s * (W / 2 - 1.8), 2.5, 0.6, 2.2, 1, '#f3ecd8'); b(-F + 0.3, s * (W / 2 - 1.7), 2.6, 0.6, 2, 1, '#a8443a'); }
  wheels(x, y, deg, [-L * 0.3, L * 0.31], W / 2 - 0.5, 2.1);
}
// ---------- спрайты: автобусы, машины, люди. a — курс в градусах по часовой стрелке, 0 — вправо
const local = (x, y, deg) => (u, v, h0, w, d, h, c, o = {}) => { const g = o.r ? new RoundedBoxGeometry(w, h, d, 3, o.r) : new THREE.BoxGeometry(w, h, d); g.translate(u, h0 + h / 2, v); put(g, c, x, y, 0, { ry: -deg * Math.PI / 180, k: o.k }); };
const wheels = (x, y, deg, us, s, r) => { for (const u of us) for (const k of [-1, 1]) for (const [rr0, w, c] of [[r, 1.8, '#23262a'], [r * 0.5, 2, '#a9adad']]) { const g = new THREE.CylinderGeometry(rr0, rr0, w, 16); g.rotateX(Math.PI / 2); g.translate(u, r, k * s); put(g, c, x, y, 0, { ry: -deg * Math.PI / 180 }); } };
export const BODY = { yellow: '#eeb02f', red: '#d8433a', blue: '#2f7fd8', green: '#35a653', purple: '#8d55cf', white: '#eceae4' };
// Автобусы. L — длина, как на карте (busBox в src/game/parts/bus.js); doors — где двери по длине; секции гармошки — отдельные кузова.
const BUS = {
  city: { L: 44.2, doors: [14.5, -3.5], axles: [-13, 13.5], n: 7 },
  dd: { L: 48.6, doors: [16, -2], axles: [-14.5, 15], n: 8, deck: true },
  longf: { L: 33.4, doors: [10, -7], axles: [9.5], n: 5, tail: false },
  longr: { L: 28, doors: [-1], axles: [-6], n: 4, nose: false }
};
export function bus(x, y, deg, model, col, open) {
  const b = local(x, y, deg), c = BODY[col], dk = new THREE.Color(c).multiplyScalar(0.62).getStyle(), G = '#1f2d38';
  const door = (u, h, v = 6.75) => { b(u, v, 2.2, 5.2, 0.3, h, open ? '#f6e3b4' : '#22323e', { k: open ? 'e' : 'g' }); if (open) for (const s of [-1, 1]) b(u + s * 3.2, v + 0.85, 2.4, 0.7, 1.9, h - 0.2, '#22323e', { k: 'g' }); else b(u, v + 0.2, 2.2, 0.5, 0.3, h, c); };
  const lights = (front, rear, h) => { for (const s of [-1, 1]) { if (front) b(front, s * 4.8, h, 0.5, 2.4, 1.4, '#fff3cf', { k: 'e' }); if (rear) b(rear, s * 5.2, h + 0.2, 0.4, 1.6, 1.6, '#c8372d'); } };
  if (model === 'van' || model === 'mini') {
    const mini = model === 'mini', L = mini ? 37.6 : 31, h = mini ? 11.4 : 9, W = mini ? 13.4 : 12.8, F = L / 2;
    b(0, 0, 1.4, L, W, 4.4, c, { r: 1.6 }); b(0, 0, 2.8, L + 0.2, W + 0.2, 0.6, dk);
    b(-2.6, 0, 5, L - 6, W - 0.6, h - 5.6, G, { r: 1.5, k: 'g' });                     // стёкла, спереди капот
    b(-4, 0, h - 1.4, L - 9.5, W - 0.4, 1.9, c, { r: 0.9 });                            // крыша
    for (const u of mini ? [-16, -9.5, -3, 3.5] : [-13, -5.5, 2]) for (const s of [-1, 1]) b(u, s * (W / 2 - 0.35), 5, 1.1, 0.4, h - 5.4, c);
    b(-F + 0.9, 0, 4, 1.5, W - 1, h - 3.6, c, { r: 0.5 });
    if (mini) { b(-7, 0, h + 0.4, 9, 6.5, 1.1, '#e3ddd0', { r: 0.5 }); b(-4, 0, h + 0.3, 23, 9, 0.4, '#f4efe6', { r: 0.2 }); } else b(-4, 0, h + 0.4, 18, 8.6, 0.4, '#f4efe6', { r: 0.2 });
    door(mini ? 1 : -1.6, h - 3.4, W / 2 - 0.02); lights(F - 0.1, -F + 0.1, 3.4);
    for (const s of [-1, 1]) b(F - 7.2, s * (W / 2 + 0.7), 5.4, 1, 1.4, 1.8, '#22262a');
    wheels(x, y, deg, [-F + 6.5, F - 7], W / 2 - 0.6, 2.6);
    return;
  }
  const { L, doors, axles, n, nose = true, tail = true, deck } = BUS[model], F = L / 2, top = deck ? 17 : 9.8, st = (L - 4) / n;
  b(0, 0, 1.6, L, 13.6, 5.2, c, { r: nose && tail ? 1.4 : 0.6 }); b(0, 0, 3.2, L + 0.2, 13.8, 0.7, dk);
  const glass = h => { b(0, 0, h, L - 0.6, 13.2, 5, G, { r: nose && tail ? 1.2 : 0.4, k: 'g' }); for (let i = 1; i < n; i++) for (const s of [-1, 1]) b(-F + 2 + i * st, s * 6.65, h, 0.8, 0.3, 4.8, c); };
  glass(5.6); if (deck) { b(0, 0, 9.8, L, 13.6, 3.2, c, { r: 0.8 }); glass(12.4); }
  b(0, 0, top, L, 13.6, 2.6, c, { r: nose && tail ? 1.2 : 0.6 });
  if (nose) for (const s of [-1, 1]) b(F - 1.5, s * 6.4, 3, 2, 1.2, top - 1.8, c, { r: 0.4 });
  if (tail) b(-F + 1.3, 0, 3, 1.6, 13, top - 1.2, c, { r: 0.5 });
  b(0, 0, top + 2.5, L - 10, 9.6, 0.5, '#f4efe6', { r: 0.2 }); b(-L * 0.2, 0, top + 2.9, 10, 7, 1.7, '#e3ddd0', { r: 0.6 }); b(-L * 0.2, 0, top + 4.6, 6, 4, 0.3, '#8f9694');
  for (const u of doors) door(u, 7.6);
  lights(nose && F - 0.1, tail && -F + 0.2, 3.4);
  if (nose) for (const s of [-1, 1]) b(F + 0.5, s * 7.6, 8, 1, 1.6, 2.4, '#22262a');
  wheels(x, y, deg, axles, 6.1, 2.7);
}
// гофра гармошки между секциями: нужна только для значка целого автобуса, на карте её рисует game/artic.js
export function bellows(x, y, L) { for (let i = 0; i < 5; i++) box(x + (i - 2) * L / 5, y, 1.8, L / 5 - 0.3, i % 2 ? 11.6 : 12.6, i % 2 ? 9.2 : 10, i % 2 ? '#2b2e31' : '#4a4e52'); }

// одежда прохожих: приглушённая, чтобы их не путали с пассажирами
export const FOLK = { sand: '#a89a80', stone: '#85817a', cocoa: '#7d6a5a' };
// человек стоит лицом к игроку: одежда — цвет пассажира, пожилой — седой, в шляпе и с тростью
export function man(x, y, col, old) {
  const c = BODY[col] || FOLK[col] || col;
  for (const s of [-1, 1]) box(x + s * 0.95, y, 0, 1.4, 1.6, 3.6, '#33404c', { r: 0.4 });
  put(new THREE.CapsuleGeometry(2.35, 2.6, 5, 14), c, x, y, 5.9, { smooth: true }); for (const s of [-1, 1]) box(x + s * 2.6, y + 0.2, 3.7, 1.2, 1.4, 4.1, c, { r: 0.5 });
  put(new THREE.SphereGeometry(2, 16, 12), pick(['#e9bd97', '#d39f77', '#f0cba8']), x, y, 11, { smooth: true });
  if (old) { put(new THREE.SphereGeometry(2.1, 16, 10, 0, 6.29, 0, 1.7), '#e4e0d8', x, y - 0.75, 11.1, { smooth: true }); cyl(x, y - 1.3, 12.7, 2.3, 2.3, 0.35, '#8a7458'); cyl(x, y - 1.5, 12.9, 1.4, 1.6, 1.2, '#9a8464'); cyl(x + 3.6, y + 0.8, 0, 0.3, 0.3, 5.4, '#5a4030', { n: 6 }); }
  else put(new THREE.SphereGeometry(2.1, 16, 10, 0, 6.29, 0, 1.7), pick(['#3a2a20', '#6b4527', '#2a2320']), x, y - 0.75, 11.35, { smooth: true });
}
export function playground(x, y) {
  box(x - 14, y - 4, 0, 1, 1, 13, '#59615f'); box(x - 2, y - 4, 0, 1, 1, 13, '#59615f'); box(x - 8, y - 4, 12.5, 13, 1, 1, '#59615f'); for (const u of [-11, -5]) box(x + u, y - 4, 3, 3, 1.6, 0.6, '#b5523f');
  box(x + 14, y - 8, 0, 7, 7, 9, '#d9ae4c'); put(new THREE.ConeGeometry(5.6, 5, 4), '#b5523f', x + 14, y - 8, 16.5, { ry: Math.PI / 4 }); for (const s of [-3, 3]) for (const t of [-3, 3]) box(x + 14 + s, y - 8 + t, 9, 0.7, 0.7, 5, '#59615f');
  put(new THREE.BoxGeometry(4, 0.6, 15), '#5b86b5', x + 14, y + 2, 5, { pre: new THREE.Matrix4().makeRotationX(0.55) }); cyl(x - 24, y + 8, 0, 7, 7, 1.2, '#c9a36a'); cyl(x - 24, y + 8, 1.2, 6, 6, 0.2, '#e6d3a2');
}
