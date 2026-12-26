// Карта уровня: по сетке из src/levels рисует землю, расставляет модели, достраивает квартал и рендерит картинку.
// Результат забирает run.mjs: window.city(n, scale, samples, theme) → { map, lit } (data:URL).
// theme: 'city', 'village' (village.js) или 'mega' (mega.js) — та же сетка дорог, но другая земля и застройка.
import * as THREE from 'three';
import * as M from './models.js';
import * as village from './village.js';
import * as mega from './mega.js';
import level1 from './level1.js';
import { shoot } from './render.js';
import './sprites.js';

const ASPH = '#474a4e';   // чуть холоднее серого: тёплое солнце делает его нейтральным
const THEMES = { village, mega };
const W = 844, H = 390, { RISE, R, rr, pick } = M;
const BLOCKS = ['cream', 'brick', 'sand', 'rose', 'white', 'slate', 'olive', 'terra'], AWN = ['#3f6f64', '#b5523f', '#2f5d73', '#345c52', '#8a4a5c'], ROOFS = ['#b9694c', '#8f5a48', '#6d5a52', '#7c6a5c'];
// размеры домов из декора: ширина и чем они становятся
const HOUSE = {
  house_red: (x, y) => M.gable(x, y, 40, 24, 'white', '#b9694c'), house_yellow: (x, y) => M.gable(x, y, 42, 24, 'sand', '#8f5a48'),
  house_orange: (x, y) => M.block(x, y, 46, 24, 3, 'terra', { balc: true }), house_green: (x, y) => M.block(x, y, 46, 24, 3, 'mint', {}), house_blue: (x, y) => M.block(x, y, 48, 24, 2, 'blue', { trim: '#e4e6e4' }),
  house_villa: (x, y) => M.block(x, y, 52, 26, 2, 'white', { garden: true }), house_shop: (x, y) => M.block(x, y, 54, 26, 1, 'brick', { shop: '#b5523f' }), house_cafe: (x, y) => M.block(x, y, 52, 26, 1, 'cream', { shop: '#2f5d73' })
};
const BOTTOM = { house_red: 27, house_orange: 31, house_shop: 24, house_cafe: 24, house_villa: 24, house_green: 29.7, house_blue: 26, house_yellow: 23 };   // от середины картинки до фасада
const WIDTH = { house_red: 40, house_yellow: 42, house_orange: 46, house_green: 46, house_blue: 48, house_villa: 52, house_shop: 54, house_cafe: 52 };
const TREE = { tree_dark: 11, tree_yellow: 9.5, tree_olive: 10.5, tree_round: 10, tree_dark2: 10, tree_light: 8.5 };

// ---------- земля
function ground(G, occ, theme) {
  const V = theme === 'village' && village.LOOK, B = theme === 'mega' && mega.LOOK;
  const K = 4, P = 40, cv = document.createElement('canvas'); cv.width = (W + 2 * P) * K; cv.height = (H + 2 * P) * K;
  const c = cv.getContext('2d'); c.scale(K, K); c.translate(P, P);
  c.fillStyle = (V || B || { grass: '#93a56e' }).grass; c.fillRect(-P, -P, W + 2 * P, H + 2 * P);
  if (!B) for (let i = 0; i < 5200; i++) { c.fillStyle = pick(['rgba(70,95,50,.10)', 'rgba(190,195,130,.10)', 'rgba(90,120,70,.10)']); c.beginPath(); c.ellipse(rr(-P, W + P), rr(-P, H + P), rr(1, 9), rr(1, 5), R() * 3, 0, 7); c.fill(); }
  const pave = (x, y, w, h, col = '#cbc3b4', s = 4.6, r = 2) => {
    c.save(); c.beginPath(); c.roundRect(x, y, w, h, r); c.clip(); c.fillStyle = col; c.fillRect(x, y, w, h);
    for (let i = 0; i < w / s; i++) for (let j = 0; j < h / s; j++) { c.fillStyle = `rgba(${R() < 0.5 ? '255,250,235' : '110,92,70'},${R() * 0.13})`; c.fillRect(x + i * s, y + j * s, s - 0.35, s - 0.35); }
    c.restore();
  };
  if (B) pave(-P, -P, W + 2 * P, H + 2 * P, B.grass, 9.3, 0);   // весь город вымощен крупной плиткой
  if (V) for (const s of occ.soil) V.soil(c, s);
  for (const y of occ.plaza) pave(...y, B ? B.plaza : '#cbc3b4', B ? 7 : 4.6, 0);
  for (const y of occ.yards) B ? pave(...y, B.plaza, 7) : pave(...y);
  for (const [x, y, w, h] of occ.lawns) { if (B) { c.fillStyle = '#dedbd2'; c.beginPath(); c.roundRect(x - 1.8, y - 1.8, w + 3.6, h + 3.6, 3.5); c.fill(); } c.fillStyle = '#8fa56a'; c.beginPath(); c.roundRect(x, y, w, h, 3); c.fill(); }
  for (const w of G.water || []) {
    c.fillStyle = V ? V.bank : '#c6beb0'; c.fillRect(w[0] - 5, w[1] - P, w[2] + 10, w[3] + 2 * P); c.fillStyle = '#5d94a6'; c.fillRect(w[0], w[1] - P, w[2], w[3] + 2 * P);
    for (let i = 0; i < 260; i++) { c.fillStyle = `rgba(${pick(['190,225,230', '50,100,120'])},.16)`; c.beginPath(); c.ellipse(w[0] + rr(3, w[2] - 3), rr(-P, H + P), rr(2, 7), rr(0.4, 1.1), 0, 0, 7); c.fill(); }
  }
  const under = [], over = []; for (const l of G.paths || []) Array.isArray(l[0]) ? under.push(l) : (l.over ? over : under).push(l.pts);
  // деревенская тропинка: утоптанная земля с мягким краем
  const trail = p => { for (const [w, a] of [[13, 0.35], [11, 0.5], [8.5, 1]]) { c.globalAlpha = a; c.strokeStyle = V.path; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); p.forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](...q)); c.stroke(); } c.globalAlpha = 1; c.lineCap = 'butt'; c.lineJoin = 'miter'; };
  const line = p => { if (V) return trail(p); for (let i = 1; i < p.length; i++) { const [a, b] = p[i - 1], [d, e] = p[i]; pave(Math.min(a, d) - 7, Math.min(b, e) - 7, Math.abs(d - a) + 14, Math.abs(e - b) + 14, B ? B.path : '#cfc6b6', 4.66, 1.5); } };
  under.forEach(line); for (const d of G.pave || []) pave(...d, V ? V.path : B ? '#8d939a' : '#bdb8ad', V ? 3 : 7);
  for (const d of G.decor || []) if (d[0] === 'fountain') { c.fillStyle = V ? V.path : B ? B.path : '#cbc3b4'; c.beginPath(); c.arc(d[1], d[2], V ? 17 : 27, 0, 7); c.fill(); if (V) continue; c.strokeStyle = 'rgba(120,100,75,.25)'; c.lineWidth = 0.6; for (const r of [20, 23.5]) { c.beginPath(); c.arc(d[1], d[2], r, 0, 7); c.stroke(); } }
    else if (d[0] === 'pond') { const k = d[3] || 1; c.fillStyle = '#5d94a6'; c.beginPath(); c.ellipse(d[1], d[2], 50 * k, 26 * k, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(190,225,230,.18)'; c.beginPath(); c.ellipse(d[1] - 6 * k, d[2] - 5 * k, 34 * k, 14 * k, 0, 0, 7); c.fill(); for (let i = 0; i < 9; i++) { const a = R() * 6.28, q = rr(0.35, 0.8); c.fillStyle = '#7f9a63'; c.beginPath(); c.ellipse(d[1] + Math.cos(a) * 44 * k * q, d[2] + Math.sin(a) * 21 * k * q, 2.8, 2, 0, 0.5, 6.1); c.fill(); } }
    else if (d[0] === 'playground') pave(d[1] - 54, d[2] - 32, 108, 64, V ? '#cdb98a' : '#c08a72', 60, 8);
  // дорога по клеткам: прямая, поворот дугой, перекрёсток
  const cs = G.cell, h = cs / 2, rows = G.rows, NR = rows.length, NC = rows[0].length, road = (x, y) => y >= 0 && y < NR && x >= 0 && x < NC && rows[y][x] === '#', cells = [];
  for (let r = 0; r < NR; r++) for (let q = 0; q < NC; q++) if (road(q, r)) {
    const n = [road(q, r - 1) || (r === 0 && road(q, r + 1)), road(q + 1, r) || (q === NC - 1 && road(q - 1, r)), road(q, r + 1) || (r === NR - 1 && road(q, r - 1)), road(q - 1, r) || (q === 0 && road(q + 1, r))];
    cells.push({ x: G.x0 + q * cs + h, y: G.y0 + r * cs + h, n, cnt: n.filter(Boolean).length, edge: [r === 0, q === NC - 1, r === NR - 1, q === 0] });
  }
  const DIR = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  const trace = (k, trim = 0) => {   // осевая клетки
    const i = k.n.indexOf(true), corner = k.cnt === 2 && !(k.n[0] && k.n[2]) && !(k.n[1] && k.n[3]);
    c.beginPath();
    if (corner) { const v = k.n[0] ? -1 : 1, u = k.n[1] ? 1 : -1, a0 = v < 0 ? Math.PI / 2 : -Math.PI / 2, a1 = u > 0 ? Math.PI : 0; const cx = k.x + u * h, cy = k.y + v * h; let s = a1, e = a0; if (Math.abs(e - s) > Math.PI) e += e < s ? 2 * Math.PI : -2 * Math.PI; c.arc(cx, cy, h, s, e, e < s); }
    else k.n.forEach((on, j) => { if (on) { const L = h + (k.edge[j] ? P : 0.3); c.moveTo(k.x + DIR[j][0] * trim, k.y + DIR[j][1] * trim); c.lineTo(k.x + DIR[j][0] * L, k.y + DIR[j][1] * L); } });
    if (i >= 0) c.stroke();
  };
  const all = (w, col) => { c.strokeStyle = col; c.lineWidth = w; cells.forEach(k => trace(k)); c.fillStyle = col;
    for (const k of cells) if (k.cnt > 2 || (k.cnt === 2 && k.n[0] === k.n[2])) { c.fillRect(k.x - w / 2, k.y - w / 2, w, w); if (k.cnt > 2) for (let j = 0; j < 4; j++) if (k.n[j] && k.n[(j + 1) % 4]) { const a = DIR[j], b = DIR[(j + 1) % 4], u = a[0] + b[0], v = a[1] + b[1], f = Math.max(0, h - w / 2) * 0.55; c.beginPath(); c.moveTo(k.x + u * w / 2, k.y + v * w / 2); c.lineTo(k.x + u * (w / 2 + f), k.y + v * w / 2); c.quadraticCurveTo(k.x + u * w / 2, k.y + v * w / 2, k.x + u * w / 2, k.y + v * (w / 2 + f)); c.fill(); } } };
  // карманы остановок: точки в координатах картинки busstop 177×65.5, см. tools/make-busstop.py
  const stops = (G.decor || []).filter(d => /^busstop/.test(d[0])).map(d => ({ v: d[0] === 'busstop_v', m: d[0] === 'busstop_r', x: d[1], y: d[2] }));
  const at = (s, u, v) => s.v ? [s.x + 32.75 - v, s.y - 88.5 + u] : [s.x - 88.5 + (s.m ? 177 - u : u), s.y - 32.75 + v];
  const bay = (e, col) => { c.fillStyle = col; for (const s of stops) { c.beginPath(); [[-4 - e, -1], [14 - e * 0.5, 13.6 + e], [157 + e * 0.5, 13.6 + e], [181 + e, -1]].forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](...at(s, ...p))); c.fill(); }
    for (const b of G.bays || []) if (b.draw !== false) { const y = b.cy + 14, D = 5 + (b.depth || 10) + e, t = b.taper || 25; c.beginPath(); c.moveTo(b.x1 - t - e, y); c.lineTo(b.x1 - e * 0.5, y + D); c.lineTo(b.x2 + e * 0.5, y + D); c.lineTo(b.x2 + t + e, y); c.fill(); } };
  const cross = col => { c.fillStyle = col; for (const k of cells) if (k.cnt > 2) c.fillRect(k.x - 18, k.y - 18, 36, 36); };
  if (V) {   // грунтовка: сухая обочина, две колеи на полосу, трава посередине и по краям
    all(48, 'rgba(178,166,112,.55)'); bay(5, 'rgba(178,166,112,.55)'); all(39, '#a8946c'); bay(1.6, '#a8946c'); all(36, V.dirt); bay(0, V.dirt);
    for (const [w, col] of [[31, '#7e7363'], [27, V.dirt], [15, '#7e7363'], [11, V.dirt]]) all(w, col);
    cross(V.dirt);
    { const id = c.getImageData(0, 0, cv.width, cv.height), D = id.data; for (let i = 0; i < 26000; i++) { const x = rr(-P, W + P), y = rr(-P, H + P), j = (Math.round((y + P) * K) * cv.width + Math.round((x + P) * K)) * 4; if (D[j] === 0xa8 && D[j + 2] === 0x6c) { c.fillStyle = pick([V.grass, '#7f9857', '#9bb06e']); c.beginPath(); c.ellipse(x, y, rr(0.8, 2), rr(0.6, 1.4), 0, 0, 7); c.fill(); } else if (D[j] === 0x8f || D[j] === 0x7e) { c.fillStyle = pick(['rgba(225,205,165,.28)', 'rgba(80,60,38,.22)', 'rgba(80,60,38,.14)']); c.beginPath(); c.ellipse(x, y, rr(0.4, 1.5), rr(0.3, 0.9), 0, 0, 7); c.fill(); } } }
    c.setLineDash([5, 3, 9, 4]); c.strokeStyle = 'rgba(134,156,90,.8)'; c.lineWidth = 2.2; cells.filter(k => k.cnt <= 2).forEach(k => trace(k)); c.setLineDash([]);
    c.fillStyle = '#e4dac2';
  } else {
    if (B) { all(56, B.walk); bay(8, B.walk); all(40, B.curb); bay(1.8, B.curb); } else { all(56, '#c6beb0'); bay(8, '#c6beb0'); all(40, '#efe7d8'); bay(1.8, '#efe7d8'); }
    all(37.4, '#7b7873'); bay(0.6, '#7b7873'); all(36, ASPH); bay(0, ASPH);
    if (B) { all(33.4, '#c9ced6'); all(32.2, ASPH); bay(0, ASPH); all(3.4, '#dfe4ec'); all(1.3, ASPH); cross(ASPH); }   // проспект: края и двойная сплошная
    { const id = c.getImageData(0, 0, cv.width, cv.height), D = id.data; for (let i = 0; i < D.length; i += 4) if (D[i] === 0x47 && D[i + 2] === 0x4e) { const n = (R() - 0.5) * 11; D[i] += n; D[i + 1] += n; D[i + 2] += n; } c.putImageData(id, 0, 0); }
    if (!B) { c.strokeStyle = 'rgba(222,229,240,.85)'; c.lineWidth = 1.1; c.setLineDash([7, 7]); c.lineDashOffset = 3.5; cells.filter(k => k.cnt <= 2).forEach(k => trace(k)); c.setLineDash([]); }
    c.fillStyle = '#dee5f0';   // холоднее белого: на тёплом солнце выходит нейтральной, как асфальт
    // в мегаполисе «зебра» на каждом подходе к перекрёстку
    if (B) for (const k of cells) if (k.cnt > 2) k.n.forEach((on, j) => { if (on) for (let v = -16; v < 16; v += 5.4) DIR[j][0] ? c.fillRect(k.x + DIR[j][0] * 24 - 3.5, k.y + v, 7, 2.9) : c.fillRect(k.x + v, k.y + DIR[j][1] * 24 - 3.5, 2.9, 7); });
  }
  for (const z of G.zebras || []) for (let v = z[0] + 2; v + 3 <= z[1] - 1; v += 6) z[3] === 'v' ? c.fillRect(v, z[2] - 6.5, 3.2, 13) : c.fillRect(z[2] - 6.5, v, 13, 3.2);
  // платформы
  for (const s of stops) { const a = at(s, 5, 12.6), b = at(s, 152, 31); pave(Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), V ? '#c4a578' : B ? '#d6d9dc' : '#e3dac8', V ? 3.2 : 4); c.fillStyle = V ? '#efe6d0' : '#e6b84c'; const p = at(s, 20, 14), t = at(s, 148, 15.3); c.fillRect(Math.min(p[0], t[0]), Math.min(p[1], t[1]), Math.abs(t[0] - p[0]), Math.abs(t[1] - p[1])); }
  over.forEach(line);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; return tex;
}

// ---------- занятые места: туда ничего не достраиваем
function occupancy(G) {
  const o = { yards: [], houses: [], shops: [], plaza: [], lawns: [], soil: [], rects: [] }, add = (x0, y0, x1, y1) => o.rects.push([x0, y0, x1, y1]);
  o.free = (x0, y0, x1, y1) => o.rects.every(r => x1 <= r[0] || x0 >= r[2] || y1 <= r[1] || y0 >= r[3]);
  o.add = add;
  G.rows.forEach((row, r) => [...row].forEach((ch, q) => { if (ch === '#') { const x = G.x0 + q * G.cell, y = G.y0 + r * G.cell; add(x - (q ? 0 : 60), y - (r ? 0 : 60), x + G.cell + (q === row.length - 1 ? 60 : 0), y + G.cell + (r === G.rows.length - 1 ? 60 : 0)); } }));
  for (const w of G.water || []) add(w[0] - 6, -60, w[0] + w[2] + 6, H + 60);
  for (const l of G.paths || []) { const p = Array.isArray(l[0]) ? l : l.pts; for (let i = 1; i < p.length; i++) add(Math.min(p[i - 1][0], p[i][0]) - 8, Math.min(p[i - 1][1], p[i][1]) - 9, Math.max(p[i - 1][0], p[i][0]) + 8, Math.max(p[i - 1][1], p[i][1]) + 8); }
  for (const l of G.strollers || []) for (let i = 1; i < l.path.length; i++) { const p = l.path; add(Math.min(p[i - 1][0], p[i][0]) - 7, Math.min(p[i - 1][1], p[i][1]) - 8, Math.max(p[i - 1][0], p[i][0]) + 7, Math.max(p[i - 1][1], p[i][1]) + 7); }
  for (const p of G.pave || []) add(p[0], p[1], p[0] + p[2], p[1] + p[3]);
  return o;
}

// Небольшой островок между дорогами, где стоит остановка, мостим целиком: площадь, а не газон
function plazas(G, occ) {
  const rows = G.rows, NR = rows.length, NC = rows[0].length, cs = G.cell, seen = new Set();
  for (const d of (G.decor || []).filter(d => /^busstop/.test(d[0]))) {
    const q0 = Math.floor((d[1] - G.x0) / cs), r0 = Math.floor((d[2] + (d[0] === 'busstop_v' ? 0 : 12) - G.y0) / cs), st = [[q0, r0]], cells = []; let edge = false;
    const my = new Set();
    while (st.length) { const [q, r] = st.pop(), k = q + ',' + r; if (my.has(k)) continue; if (q < 0 || r < 0 || q >= NC || r >= NR) { edge = true; continue; } if (rows[r][q] === '#') continue; my.add(k); cells.push([q, r]); st.push([q + 1, r], [q - 1, r], [q, r + 1], [q, r - 1]); }
    const k = [...my].sort().join(); if (edge || cells.length > 8 || seen.has(k)) continue; seen.add(k);
    for (const [q, r] of cells) occ.plaza.push([G.x0 + q * cs - 1, G.y0 + r * cs - 1, cs + 2, cs + 2]);
    // зелёные островки по углам площади, где свободно
    for (const [q, r] of cells) { const w = 20, h = 34, x = G.x0 + q * cs + rr(8, cs - w - 8), y = G.y0 + r * cs + (cs - h) / 2; if (!occ.free(x - 2, y - 4, x + w + 2, y + h + 2)) continue; occ.lawns.push([x, y, w, h]); occ.add(x - 3, y - 6, x + w + 3, y + h + 4); for (let i = 0; i < 3; i++) M.tree(x + w / 2 + rr(-3, 3), y + 9 + i * 11, rr(4.6, 6.4), 0, i === 1); }
    for (const [q, r] of cells) occ.add(G.x0 + q * cs, G.y0 + r * cs, G.x0 + (q + 1) * cs, G.y0 + (r + 1) * cs);
  }
}

function build(n, G, map, theme) {
  const T = THEMES[theme]; M.reset(n + (T ? 100 * (1 + Object.keys(THEMES).indexOf(theme)) : 0));
  const occ = occupancy(G), green = [];
  // дорожки, по которым жители идут от домов к остановкам (map.spawn), тоже не застраиваем
  for (const k of ['a', 'b', 'c']) for (const h of (map.spawn && map.spawn[k] ? map.spawn[k].houses || [map.spawn[k]] : [])) for (const p of [[h.door, ...h.via], h.pathQ || []]) for (let i = 1; i < p.length; i++) occ.add(Math.min(p[i - 1][0], p[i][0]) - 7, Math.min(p[i - 1][1], p[i][1]) - 4, Math.max(p[i - 1][0], p[i][0]) + 7, Math.max(p[i - 1][1], p[i][1]) + 7);
  for (const d of G.decor || []) {
    const [t, x, y] = d;
    if (HOUSE[t] && T) continue;   // дома Деревни и Мегаполиса ставим последними: им нужно знать, сколько места вокруг
    if (HOUSE[t]) { const b = y + BOTTOM[t] - 3; HOUSE[t](x, b); { const w = WIDTH[t]; occ.houses.push([x - w / 2, b - 24, x + w / 2, b]); if (/shop|cafe/.test(t)) occ.shops.push([x, b, w, t === 'house_cafe' ? 1 : 0]); } occ.add(x - 29, b - 44, x + 29, b + 4); occ.yards.push([x - 30, b - 28, 60, 34]); }
    else if (/^busstop/.test(t)) { t === 'busstop_v' ? (M.shelter(x - 6, y, true), occ.add(x - 34, y - 90, x + 34, y + 90)) : (M.shelter(x, y + 7, false), occ.add(x - 90, y - 33, x + 90, y + 32), T !== village && occ.yards.push([x - 60, y - 4, 120, 26])); }
    else if (t === 'fountain') { T === village ? village.well(x, y) : M.fountain(x, y); green.push([x, y, 95]); occ.add(x - 28, y - 30, x + 28, y + 28); }
    else if (t === 'gazebo') { M.gazebo(x, y + 4); green.push([x, y, 80]); occ.add(x - 19, y - 22, x + 19, y + 20); }
    else if (t === 'pond') { const k = d[3] || 1; for (let i = 0; i < 46; i++) { const a = i / 46 * 6.283; M.stone(x + Math.cos(a) * 52 * k, y + Math.sin(a) * 28 * k, rr(2.6, 4.4)); } green.push([x, y, 105]); occ.add(x - 60 * k, y - 34 * k, x + 60 * k, y + 34 * k); }
    else if (t === 'bench') { M.bench(x, y); occ.add(x - 8, y - 7, x + 8, y + 5); }
    else if (/^flowers/.test(t)) { M.flowerbed(x, y); green.push([x, y, 34]); occ.add(x - 15, y - 16, x + 15, y + 15); }
    else if (/^car_/.test(t)) M.car(x, y, /_v$/.test(t) ? -90 : 0, t.split('_')[1], pick(['sedan', 'hatch', 'wagon', 'coupe']));
    else if (t === 'playground') { M.playground(x, y); occ.add(x - 56, y - 34, x + 56, y + 34); }
  }
  if (T !== village) plazas(G, occ);
  for (const b of G.bridges || []) b[4] === 'v' ? (M.rail(b[2] + 1, (b[0] + b[1]) / 2, 2, b[1] - b[0]), M.rail(b[3] - 1, (b[0] + b[1]) / 2, 2, b[1] - b[0])) : (M.rail((b[0] + b[1]) / 2, b[2] + 1, b[1] - b[0], 2), M.rail((b[0] + b[1]) / 2, b[3] - 1, b[1] - b[0], 2));
  for (const z of G.noBuild || []) green.push([(z[0] + z[2]) / 2, (z[1] + z[3]) / 2, 0, z]);
  const inGreen = (x, y) => green.some(g => g[3] ? x > g[3][0] && x < g[3][2] && y > g[3][1] && y < g[3][3] : Math.hypot(x - g[0], (y - g[1]) * 1.3) < g[2]);
  if (T) {
    occ.fixed = occ.rects.slice();
    for (const [t, x, y] of G.decor || []) if (HOUSE[t]) occ.add(x - 26, y + BOTTOM[t] - 46, x + 26, y + BOTTOM[t] + 1);   // чужой участок не занимает место соседа
    for (const [t, x, y] of G.decor || []) if (HOUSE[t]) { occ.rects.splice(occ.rects.findIndex(r => r[0] === x - 26 && r[1] === y + BOTTOM[t] - 46), 1); T.dress(occ, t, x, y + BOTTOM[t] - 3); }
    T.fill(occ, { W, H, inGreen });
  }
  // достраиваем квартал рядами: в каждом свободном месте случайный дом из подходящих, между домами — деревья
  const KIND = [[70, 3], [58, 3], [58, 2], [46, 2], [46, 3], [36, 2], [34, 5], [34, 0], [38, 0]];   // ширина, этажи (0 — домик со скатной крышей)
  if (!T) for (let y = 40; y < H + 16; y += 5) for (let x = -8; x < W + 12; x += 5) {
    if (R() < 0.3) continue;
    for (const [w, floors] of [...KIND].sort(() => R() - 0.5)) {
      const d = floors ? 24 : 21, top = y - d - (floors ? M.heightOf(floors) : 24) * RISE, cx = x + w / 2;
      if (inGreen(cx, y - 14) || !occ.free(x - 4, top - 5, x + w + 4, y + 5)) continue;
      if (!floors) M.gable(cx, y, w - 2, d, pick(['white', 'cream', 'sand', 'rose']), pick(ROOFS));
      const shop = floors === 2 && R() < 0.5;
      if (floors) M.block(cx, y, w, d, floors, floors > 4 ? pick(['slate', 'white', 'sand']) : pick(BLOCKS), { balc: R() < 0.4, garden: R() < 0.25, shop: shop ? pick(AWN) : undefined, trim: R() < 0.4 ? '#f5ece0' : undefined });
      occ.houses.push([x + (floors ? 0 : 1), y - d, x + w - (floors ? 0 : 1), y].map(Math.round)); if (shop) occ.shops.push([cx, y, w, Math.floor(R() * 4)]);
      occ.add(x - 4, top - 4, x + w + 4, y + 9); if (floors) occ.yards.push([x - 6, y - d - 4, w + 12, d + 13]);
      const gap = R(); if (gap < 0.55) for (let i = 0, n = gap < 0.25 ? 3 : 2; i < n; i++) { const r = rr(6.5, 9), tx = x + w + 13 + rr(-3, 12), ty = y - i * 15 - rr(0, 4); if (occ.free(tx - r, ty - r * 2, tx + r, ty + 3)) { M.tree(tx, ty, r); occ.add(tx - r, ty - r * 1.3, tx + r, ty + 4); } }
      break;
    }
  }
  // зелень: сначала деревья из уровня, потом случайные, реже — кусты
  for (const [t, x, y] of G.decor || []) {
    if (TREE[t]) { const r = TREE[t]; if (occ.free(x - r, y - r, x + r, y + r)) { M.tree(x, y + 5, r); occ.add(x - r, y - r, x + r, y + r); } }
    else if (/pine/.test(t)) { if (occ.free(x - 7, y - 10, x + 7, y + 10)) { M.pine(x, y + 7, 8); occ.add(x - 8, y - 9, x + 8, y + 9); } }
    else if (/^shrubs/.test(t)) for (let i = 0; i < 6; i++) { const a = x + rr(-12, 12), b = y + rr(-9, 9); if (occ.free(a - 3, b - 4, a + 3, b + 3)) M.tree(a, b, rr(2.6, 4.4), 0, true); }
  }
  for (let i = 0; i < (T === mega ? 0 : 900); i++) { const x = rr(-4, W + 4), y = rr(6, H + 6), r = rr(6, 9.5); if (occ.free(x - r, y - r * 2.1, x + r, y + r * 0.6)) { R() < 0.14 ? M.pine(x, y, r * 0.8) : M.tree(x, y, r); const g = r * 0.75; occ.add(x - g - 2, y - r * 1.2, x + g + 2, y + r * 0.6); } }
  for (let i = 0; i < (T === mega ? 0 : 260); i++) { const x = rr(0, W), y = rr(4, H), r = rr(1.6, 3); if (occ.free(x - r, y - r * 1.6, x + r, y + r)) M.tree(x, y, r, 0, true); }
  return occ;
}

window.city = async (n, SC = 3, N = 32, theme = 'city') => {
  const lv = (await import(`/src/levels/level${n}.js`)).default, G = n === 1 ? level1 : lv.map.grid;
  const occ = build(n, G, lv.map, theme), tex = ground(G, occ, theme);
  return { ...shoot({ W, H, SC, N, tex, lit: true, sun: THEMES[theme]?.LOOK.sun }), info: { houses: occ.houses, shops: occ.shops } };
};
window.ready = 1;
