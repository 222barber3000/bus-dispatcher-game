// Деревня: свои модели и застройка для карт уровней 21–30. Избы с участками, заборчиками и грядками, поля, коровы, колодец.
// Дороги, остановки и дорожки — те же, что у уровня-основы: меняется только то, что вокруг (city.js зовёт dress и fill).
import * as THREE from 'three';
import * as M from './models.js';

const { box, cyl, put, shade, rr, pick, R, RISE } = M;
const ball = (x, y, h, r, c, o = {}) => put(new THREE.IcosahedronGeometry(r, o.d || 0), c, x, y, h, o);
const LOG = ['#a67c52', '#94694a', '#b08a5e'], PAINT = ['#8fa9a6', '#a9b58c', '#d8c190', '#c9b7a0', '#93a7b8', '#e2d9c6'], ROOF = ['#8b5344', '#6f7f78', '#7d6a5a', '#a0634c', '#6c7683', '#b39a63'];
const WOOD = '#b08d62';

// ---------- изба: конёк вдоль улицы или фронтоном к игроку, бревенчатая или крашеная, с наличниками
export function izba(x, y1, w, d, o = {}) {
  const h = 10, y = y1 - d / 2, front = o.front ?? R() < 0.5, log = o.log ?? R() < 0.45, wall = log ? pick(LOG) : pick(PAINT), roof = o.roof || pick(ROOF), trim = log ? '#ece4d2' : '#f4eee0';
  box(x, y, 0, w + 0.8, d + 0.8, 1.4, '#8d877b'); box(x, y, 1.4, w, d, h - 1.4, wall);
  if (log) { for (let i = 0; i < 5; i++) box(x, y1 + 0.1, 1.7 + i * 1.65, w + 1.6, 0.8, 0.95, shade(wall, 0.1)); }
  else for (const s of [-1, 1]) box(x + s * (w / 2 - 0.6), y1 + 0.1, 1.4, 1.4, 0.6, h - 1.4, trim);
  const run = (front ? w : d) / 2 + 2.2, rh = run * (front ? 0.62 : 0.72), len = (front ? d : w) + 3.4, L = Math.hypot(run, rh), a = Math.atan2(rh, run);
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) {
    const t = (i + 0.5) / 5, g = front ? new THREE.BoxGeometry(L / 5 + 0.35, 0.9, len) : new THREE.BoxGeometry(len, 0.9, L / 5 + 0.35);
    front ? g.rotateZ(-s * a) : g.rotateX(s * a);
    put(g, shade(roof, 0.07), x + (front ? s * run * t : 0), y + (front ? 0 : s * run * t), h + rh * (1 - t) + 0.2);
  }
  const half = (front ? w : d) / 2, sh = new THREE.Shape([new THREE.Vector2(-half, 0), new THREE.Vector2(half, 0), new THREE.Vector2(0, rh * half / run)]), tl = front ? d : w;
  const g = new THREE.ExtrudeGeometry(sh, { depth: tl, bevelEnabled: false }); front ? g.translate(0, 0, -tl / 2) : (g.rotateY(Math.PI / 2), g.translate(-tl / 2, 0, 0)); put(g, front && log ? shade(wall, 0.05) : wall, x, y, h);
  if (front) { box(x, y1 + 0.3, h + 1.8, 3.6, 0.6, 3.6, trim); box(x, y1 + 0.5, h + 2.4, 2.2, 0.6, 2.4, '#3b5464', { k: 'w' }); }
  // окна по бокам от двери, наличники и ставни
  const sht = pick(['#5f7f8c', '#7d8f5f', '#a0634c', '#6f7f78']), n = w > 34 ? 2 : 1;
  for (const s of [-1, 1]) for (let i = 0; i < n; i++) { const wx = x + s * (6.5 + (w / 2 - 6.5) * (i + 0.5) / n); box(wx, y1 + 0.5, 3.6, 4.2, 0.7, 4.8, trim); box(wx, y1 + 0.75, 4.2, 2.8, 0.6, 3.6, '#3b5464', { k: R() < 0.6 ? 'w' : 'g' }); if (w / n > 24) for (const q of [-1, 1]) box(wx + q * 2.9, y1 + 0.6, 3.7, 1.3, 0.7, 4.6, sht); }
  // крыльцо
  box(x, y1 + 2, 0, 7, 4, 1.2, WOOD); box(x, y1 + 0.5, 1.2, 4, 0.7, 6.4, '#5a4230'); box(x, y1 + 2.2, 8.4, 8, 5, 0.7, roof); for (const s of [-1, 1]) box(x + s * 3.4, y1 + 4, 1.2, 0.7, 0.7, 7.2, trim);
  const cx = x + w * (front ? 0.22 : 0.26), cy = y - d * (front ? 0.2 : 0.1); box(cx, cy, h, 3, 3, rh * 0.8 + 3.5, '#a5705a'); box(cx, cy, h + rh * 0.8 + 3.5, 3.7, 3.7, 0.7, '#7e5546');
}
// сельский магазин: длинный, низкий, с навесом
export function store(x, y1, w, d, awn) {
  izba(x, y1, w, d, { front: false, log: false, roof: '#6f7f78' });
  box(x, y1 + 0.9, 1.6, w - 6, 0.8, 6, '#e6dcc6'); box(x, y1 + 1.2, 2.2, w - 9, 0.7, 4.6, '#3b5464', { k: 'w' }); box(x, y1 + 1.4, 0.6, 4.6, 0.8, 6.6, '#5a4230');
  const n = Math.round(w / 4), m = new THREE.Matrix4().makeRotationX(0.45); for (let i = 0; i < n; i++) box(x - w / 2 + 2 + (w - 4) * (i + 0.5) / n, y1 + 3.2, 7.6, (w - 4) / n, 6, 0.5, i % 2 ? '#efe7d6' : awn, { pre: m });
}
export function barn(x, y1, w = 30, d = 24) {
  const y = y1 - d / 2, c = '#96584a'; box(x, y, 0, w, d, 11, c);
  for (let i = 0; i < w / 3; i++) box(x - w / 2 + 1.5 + i * 3, y1 + 0.1, 0, 0.5, 0.5, 11, '#83493d');
  const run = w / 2 + 1.6, rh = run * 0.55, a = Math.atan2(rh, run), L = Math.hypot(run, rh);
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const t = (i + 0.5) / 4, g = new THREE.BoxGeometry(L / 4 + 0.3, 0.9, d + 3); g.rotateZ(-s * a); put(g, shade('#77726a', 0.06), x + s * run * t, y, 11 + rh * (1 - t) + 0.2); }
  const sh = new THREE.Shape([new THREE.Vector2(-w / 2, 0), new THREE.Vector2(w / 2, 0), new THREE.Vector2(0, rh * 0.94)]), g = new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); put(g, c, x, y, 11);
  box(x, y1 + 0.4, 0, 12, 0.7, 9, '#e8dfcd'); for (const s of [-1, 1]) box(x + s * 2.8, y1 + 0.6, 0.6, 5, 0.7, 7.8, '#7b4438'); box(x, y1 + 0.5, 12, 4, 0.7, 3.4, '#4a3a2f');
}
const shed = (x, y) => { box(x, y - 4, 0, 10, 8, 7, '#9a7b58'); box(x, y - 4, 7, 11.6, 10, 0.8, '#70675c', { pre: new THREE.Matrix4().makeRotationX(0.12) }); box(x, y + 0.2, 0, 3.4, 0.6, 5.4, '#6a5038'); };
const greenhouse = (x, y) => { const g = new THREE.CylinderGeometry(4.6, 4.6, 15, 12, 1, false, 0, Math.PI); g.rotateZ(Math.PI / 2); put(g, '#cfe0dc', x, y - 5, 0.4, { k: 'g' }); for (let i = 0; i < 4; i++) { const t = new THREE.TorusGeometry(4.7, 0.3, 4, 12, Math.PI); t.rotateY(Math.PI / 2); put(t, '#f1efe6', x - 7 + i * 4.7, y - 5, 0.4); } };
export function well(x, y) {
  cyl(x, y, 0, 6, 6.4, 5, '#a9a295', { n: 12 }); cyl(x, y, 5, 4.4, 4.4, 0.2, '#2f4450', { n: 12 }); for (const s of [-1, 1]) box(x + s * 6, y, 0, 1, 1, 13, WOOD);
  box(x, y, 9.4, 12, 1.4, 1.4, '#8a6a48'); for (const s of [-1, 1]) { const g = new THREE.BoxGeometry(16, 0.8, 7); g.rotateX(s * 0.7); put(g, shade('#8b5344', 0.06), x, y + s * 2.7, 14.6); } box(x + 9, y + 5, 0, 2.6, 2.6, 2.6, '#8d9596');
}
export function mill(x, y) {
  cyl(x, y, 0, 7, 10.5, 24, '#d9ccb2', { n: 10 }); cyl(x, y, 0, 10.8, 11.4, 3, '#9a9284', { n: 10 }); put(new THREE.ConeGeometry(9, 8, 10), '#7d5a48', x, y, 28);
  box(x, y + 10, 0, 4.4, 2, 7, '#5a4230'); box(x, y + 7.6, 13, 3, 1.6, 4, '#3b5464', { k: 'w' });
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.5, m = new THREE.Matrix4().makeRotationZ(a); const g = new THREE.BoxGeometry(0.9, 21, 0.7); g.translate(0, 10.5, 0); put(g, '#6a5038', x, y + 10.4, 25, { pre: m }); const s = new THREE.BoxGeometry(4.6, 15, 0.4); s.translate(2.6, 12.5, 0); put(s, '#efe8d8', x, y + 10.6, 25, { pre: m }); }
}
export function cow(x, y) {
  const c = pick(['#f0ebe0', '#8a5d42', '#efe9dc']), s = R() < 0.5 ? -1 : 1; box(x, y, 2.6, 8.4, 3.8, 4, c, { r: 1 }); if (c !== '#8a5d42') { box(x - 1.4 * s, y + 0.2, 3.6, 3, 3.9, 3.2, '#4a3f38', { r: 0.8 }); }
  box(x + s * 5.2, y, 4.6, 3, 2.4, 2.8, c, { r: 0.7 }); box(x + s * 6.7, y, 4.7, 0.8, 1.9, 1.4, '#d8a596'); for (const u of [-3, 3]) for (const v of [-1.2, 1.2]) box(x + u, y + v, 0, 1, 1, 3, '#4a3f38');
}
const hen = (x, y) => { ball(x, y, 1.6, 1.3, '#f3eee2', { d: 1 }); ball(x + 1.1, y, 2.9, 0.65, '#f3eee2', { d: 1 }); box(x + 1.1, y, 3.3, 0.5, 0.3, 0.5, '#b5523f'); };
export const bale = (x, y) => { const g = new THREE.CylinderGeometry(3.6, 3.6, 5.6, 16); g.rotateZ(Math.PI / 2); g.rotateY(rr(-0.4, 0.4)); put(g, shade('#d2b064', 0.06), x, y, 3.5); };

// заборчик по прямой: столбики, две перекладины и штакетник; ok(x, y) — можно ли тут стоять (дорожки и дороги остаются свободными)
export function fence(x0, y0, x1, y1, ok, o = {}) {
  const L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.round(L / 5)), v = Math.abs(y1 - y0) > Math.abs(x1 - x0), c = o.color || WOOD;
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t, q = L / n; if (!ok(x, y)) continue;
    const bar = (h, k = 0.5) => box(x, y, h, v ? k : q + 0.1, v ? q + 0.1 : k, 0.7, c);
    bar(1.3); bar(3.2);
    if (o.rail) { box(x, y, 0, 0.9, 0.9, 4.8, c); continue; }   // пастбище: просто жерди
    const m = v ? 2 : 3; for (let j = 0; j < m; j++) { const s = ((j + 0.5) / m - 0.5) * q; box(x + (v ? 0 : s), y + (v ? s : 0.35), 0.3, v ? 0.6 : 1.05, v ? 1.05 : 0.6, 4.6, c); }
  }
}

// ---------- грядки и поля: рисунок земли (occ.soil) плюс растения
const PLANT = {
  cabbage: (x, y) => ball(x, y, 1.1, rr(1.2, 1.7), shade('#86a866', 0.1), { d: 1 }),
  carrot: (x, y) => ball(x, y, 1, rr(0.9, 1.3), shade('#6f9a4a', 0.12)),
  tomato: (x, y) => { put(new THREE.ConeGeometry(1.2, 4, 6), shade('#5f8a4a', 0.1), x, y, 2); if (R() < 0.6) ball(x + 0.7, y + 0.8, rr(1.4, 2.6), 0.55, '#c0604a'); },
  sunflower: (x, y) => { box(x, y, 0, 0.6, 0.6, 5.5, '#5f8a4a'); ball(x + 0.8, y, 2.6, 1.1, '#6f9650'); const g = new THREE.CylinderGeometry(1.9, 1.9, 0.5, 10); g.rotateX(1.1); put(g, '#d9ac3f', x, y, 6.2); const s = new THREE.CylinderGeometry(0.9, 0.9, 0.6, 8); s.rotateX(1.1); put(s, '#5a4028', x, y + 0.15, 6.35); }
};
function beds(occ, x0, y0, x1, y1) {
  const kind = pick(['cabbage', 'carrot', 'tomato', 'cabbage']);
  for (let y = y0 + 2.4; y < y1 - 1; y += 5.4) { occ.soil.push([x0, y - 1.9, x1 - x0, 3.8, 'bed']); for (let x = x0 + 1.6; x < x1 - 0.8; x += 3.3) if (R() < 0.93) PLANT[kind](x, y); }
}
function field(occ, x, y, w, h, kind) {   // x, y — левый верхний угол
  occ.soil.push([x, y, w, h, kind]);
  if (kind === 'wheat') for (let b = y + 1.5; b < y + h - 0.5; b += 2.1) for (let a = x + 0.8; a < x + w - 2; a += 4) { if (R() < 0.03) continue; box(a + 1.8, b, 0, 4.1, 1.3, rr(3.4, 4.6), shade('#cfae62', 0.09)); }
  else if (kind === 'hay') { for (let i = 0; i < w * h / 520; i++) bale(x + rr(7, w - 7), y + rr(5, h - 4)); }
  else if (kind === 'cows') { fence(x, y, x + w, y, () => 1, { rail: 1 }); fence(x, y, x, y + h, () => 1, { rail: 1 }); fence(x + w, y, x + w, y + h, () => 1, { rail: 1 }); for (let i = 0, n = Math.max(1, Math.round(w * h / 900)); i < n; i++) cow(x + (i + 0.5) * w / n + rr(-3, 3), y + rr(8, h - 7)); fence(x, y + h, x + w, y + h, () => 1, { rail: 1 }); }
  else if (kind !== 'plough') { const st = kind === 'sunflower' ? 5.6 : 4.4; for (let b = y + 3; b < y + h - 1; b += st + 0.8) for (let a = x + 2.5; a < x + w - 1.5; a += st) if (R() < 0.95) PLANT[kind](a + rr(-0.4, 0.4), b); }
}

// участок вокруг дома: растёт в стороны, пока свободно; внутри грядки, яблони, сарай или теплица, вокруг забор с калиткой
function homestead(occ, x, b, w, d, make) {
  const top = b - d - 20 * RISE - 4; let x0 = x - w / 2 - 5, x1 = x + w / 2 + 5, y1 = b + 6;
  // дорожка идёт вплотную к крыльцу — передний забор отступает к стене, а участок уходит в стороны
  while (y1 > b - 12 && !occ.free(x0 - 5, top, x0, y1 + 2) && !occ.free(x1, top, x1 + 5, y1 + 2)) y1--;
  const maxL = rr(10, 40), maxR = rr(10, 40);
  for (let i = 0; i < maxL && occ.free(x0 - 5, top, x0, y1 + 2); i += 2) x0 -= 2;
  for (let i = 0; i < maxR && occ.free(x1, top, x1 + 5, y1 + 2); i += 2) x1 += 2;
  for (let i = 0; i < 5 && y1 >= b + 6 && occ.free(x0, y1, x1, y1 + 4); i++) y1 += 2;
  const y0 = b - d - 5, ok = (a, c) => occ.fixed.every(r => a <= r[0] + 1 || a >= r[2] - 1 || c <= r[1] + 1 || c >= r[3] - 1), gate = (a, c) => ok(a, c) && Math.abs(a - x) > (y1 > b + 3 ? 5 : w / 2 + 1), col = pick([WOOD, '#ece5d4', '#8fa39c', '#a58a66', '#ece5d4']);
  occ.soil.push([x0, y0, x1 - x0, y1 - y0, 'yard']); if (y1 - b > 5) occ.soil.push([x - 3, b, 6, y1 - b + 3, 'trail']);
  fence(x0, y0, x1, y0, ok, { color: col }); fence(x0, y0, x0, y1, ok, { color: col }); fence(x1, y0, x1, y1, ok, { color: col });
  make(x, b);
  for (const [a, c] of [[x0 + 2.5, x - w / 2 - 3], [x + w / 2 + 3, x1 - 2.5]]) {
    const s = c - a, m = (a + c) / 2; if (s < 7) continue;
    const t = R();
    if (s > 17 && t < 0.25) { greenhouse(m, y0 + 14); if (y1 - y0 > 32) beds(occ, a + 1, y0 + 17, c - 1, y1 - 3); }
    else if (s > 12 && t < 0.5) { shed(m, y0 + 12); beds(occ, a + 1, y0 + 16, c - 1, y1 - 3); }
    else if (s > 12 && t < 0.72) { M.tree(m + rr(-1, 1), y0 + 12, rr(5, 6.4)); for (let i = 0; i < 4; i++) hen(m + rr(-s / 2 + 2, s / 2 - 2), rr(y0 + 18, y1 - 4)); }
    else beds(occ, a + 1, y0 + 4, c - 1, y1 - 3);
  }
  fence(x0, y1, x1, y1, gate, { color: col });
  occ.add(x0 - 3, top, x1 + 3, Math.max(y1, b) + 4);
}

const WIDTH = { house_shop: 44, house_cafe: 40 };
// дома из декора уровня: из них выходят пассажиры, поэтому дверь остаётся на месте
export function dress(occ, t, x, b) {
  const w = WIDTH[t] || 34, d = 22; occ.houses.push([x - w / 2, b - d, x + w / 2, b]);
  homestead(occ, x, b, w, d, (X, B) => WIDTH[t] ? store(X, B, w, d, t === 'house_shop' ? '#a5604f' : '#5f8087') : izba(X, B, w, d));
}

export function fill(occ, { W, H, inGreen }) {
  const spots = (w, h, k, top = 0) => { for (let i = 0; i < k; i++) { const x = Math.round(rr(-10, W - w + 10)), y = Math.round(rr(top - 4, H - h + 8)); if (occ.free(x - 3, y - 5, x + w + 3, y + h + 3) && !inGreen(x + w / 2, y + h / 2)) return [x, y]; } };
  { const p = spots(26, 58, 500); if (p) { mill(p[0] + 13, p[1] + 48); occ.houses.push([p[0] + 2, p[1] + 36, p[0] + 24, p[1] + 58]); occ.add(p[0] - 4, p[1] - 8, p[0] + 30, p[1] + 62); } }   // мельница одна на карту
  const kinds = ['wheat', 'cows', 'sunflower', 'cabbage', 'plough', 'wheat', 'hay']; let q = Math.floor(R() * 7);
  const plant = (w, h, k) => { const p = spots(w, h, k); if (!p) return; const c = kinds[q++ % 7]; field(occ, p[0], p[1], w, h, c); occ.add(p[0] - 4, p[1] - 4, p[0] + w + 4, p[1] + h + 4); return 1; };
  for (let i = 0; i < 3; i++) plant(rr(84, 116), rr(42, 58), 200);
  let nb = 0;
  for (let y = 38; y < H + 12; y += 4) for (let x = 0; x < W; x += 6) {
    if (R() < 0.45) continue; const w = pick([26, 30, 34]), d = 21, c = x + w / 2;
    if (inGreen(c, y - 12) || !occ.free(x - 12, y - d - 20 * RISE - 5, x + w + 12, y + 10)) continue;
    const isBarn = nb < 2 && R() < 0.2; if (isBarn) nb++;
    occ.houses.push([x, y - d, x + w, y]); homestead(occ, c, y, w, d, (X, B) => isBarn ? barn(X, B, w, d) : izba(X, B, w, d));
  }
  for (const [w, h, k] of [[70, 40, 90], [56, 34, 120], [44, 28, 160], [44, 28, 160], [30, 22, 200], [30, 22, 200], [24, 18, 200], [24, 18, 200]]) plant(w, h, k);
}

// ---------- рисунок земли
export const LOOK = {
  grass: '#8ea663', path: '#b3a07c', dirt: '#8f8474', bank: '#a59a6c',
  soil(c, [x, y, w, h, kind]) {
    const F = { yard: '#9db072', bed: '#7a5f44', trail: '#b39a6f', wheat: '#b8995a', plough: '#836748', cabbage: '#7f6548', sunflower: '#7f7048', hay: '#b3b06c', cows: '#97b064' }[kind];
    c.save(); c.beginPath(); c.roundRect(x, y, w, h, kind === 'bed' ? 1.4 : 2.5); c.clip(); c.fillStyle = F; c.fillRect(x, y, w, h);
    for (let i = 0; i < w * h / 14; i++) { c.fillStyle = `rgba(${R() < 0.5 ? '255,240,200' : '70,60,30'},.07)`; c.beginPath(); c.ellipse(x + R() * w, y + R() * h, rr(0.6, 2.6), rr(0.4, 1.4), 0, 0, 7); c.fill(); }
    if (kind === 'plough' || kind === 'cabbage' || kind === 'sunflower') for (let a = y + 1; a < y + h; a += 2.6) { c.fillStyle = 'rgba(60,42,26,.28)'; c.fillRect(x, a, w, 1.1); c.fillStyle = 'rgba(230,200,150,.16)'; c.fillRect(x, a + 1.2, w, 0.7); }
    if (kind === 'hay') for (let a = y + 2; a < y + h; a += 5) { c.fillStyle = 'rgba(225,205,130,.35)'; c.fillRect(x, a, w, 2); }
    c.restore();
  }
};
