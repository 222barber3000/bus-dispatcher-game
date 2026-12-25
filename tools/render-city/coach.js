// Подробные автобусы для крупного показа: заставка, гараж, карта миров, дорога между мирами.
// Нос смотрит вправо (+x), двери со стороны игрока (+z). Единицы свои: «Городской» 38 в длину, 12.6 в ширину, 15.5 в высоту.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import * as M from './models.js';

// отблеск неба в стекле: светлее кверху и к корме
const sheen = (v, u) => 0.45 + 1.15 * Math.max(0, v) ** 1.3 + 0.35 * (1 - u) * v;
const GLASS = '#456a7e', RUB = '#23272a', TRIM = '#3a3f42', R = 2.75;
// L — длина, W — ширина, H — высота, slope — наклон лобового, axles, doors — середины дверей, win — окна [от, до] по длине
export const COACH = {
  city: { L: 38, W: 12.6, H: 15.4, slope: 1.7, axles: [-10.6, 11], doors: [3.4], win: [[-17.6, -11.8], [-11.2, -5.4], [-4.8, 0.2], [6.6, 11.6], [12.2, 16.2]], ac: [-6, 12] },
  van: { L: 27.5, W: 11.4, H: 11.6, slope: 4.6, hood: 4.2, axles: [-8, 8.2], doors: [1.4], win: [[-12.4, -7.4], [-6.8, -2], [4.8, 8.2]], ac: null },
  mini: { L: 33, W: 12, H: 13.8, slope: 3, hood: 2, axles: [-9.6, 9.8], doors: [2.8], win: [[-15.2, -10.2], [-9.6, -4.6], [-4, -0.4], [6, 11]], ac: [-6, 8] },
  dd: { L: 41, W: 13, H: 22.6, slope: 1.6, axles: [-11.6, 12], doors: [13.9 - 7.6], win: [[-19, -13.2], [-12.6, -6.8], [-6.2, -0.4], [9.6, 14], [14.6, 17.6]], deck: true, ac: null }
};
const plate = (w, h, r) => { const s = new THREE.Shape(), a = w / 2, b = h / 2; s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.quadraticCurveTo(a, -b, a, -b + r); s.lineTo(a, b - r); s.quadraticCurveTo(a, b, a - r, b); s.lineTo(-a + r, b); s.quadraticCurveTo(-a, b, -a, b - r); s.lineTo(-a, -b + r); s.quadraticCurveTo(-a, -b, -a + r, -b); return s; };

// spin — поворот колёс в радианах; nose/tail — есть ли у секции морда и корма; part: 'wheels' — только колёса
export function coach(x0, z0, m, col, { spin = 0, nose = true, tail = true } = {}) {
  const { L, W, H, slope, hood = 0, axles, doors, win, deck, ac } = m, F = L / 2, hw = W / 2, base = 1.9, c = M.BODY[col] || col;
  const dark = new THREE.Color(c).multiplyScalar(0.7).getStyle(), belt = deck ? 7.4 : H * (hood > 3 ? 0.54 : 0.47), top = deck ? 12.2 : H - 2.5;
  const add = (g, color, o = {}) => M.put(g, color, x0, z0, 0, o);
  const box = (u, v, h0, w, d, h, color, r = 0, k) => { const g = r ? new RoundedBoxGeometry(w, h, d, 4, r) : new THREE.BoxGeometry(w, h, d); g.translate(u, h0 + h / 2, v); add(g, color, { k }); };
  // накладка на борт: скруглённая пластина в плоскости борта с обеих сторон (или только со стороны дверей)
  const side = (a, b, h0, h1, color, out, r, k, only) => { for (const s of only ? [1] : [1, -1]) { const g = new THREE.ExtrudeGeometry(plate(b - a, h1 - h0, r), { depth: 0.3, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 1, curveSegments: 6 }); g.translate((a + b) / 2, (h0 + h1) / 2, s > 0 ? hw - 0.3 + out : -hw - out); add(g, color, { k, grad: k === 'g' && ((x, y) => sheen((y - h0) / (h1 - h0), (x - a) / (b - a))) }); } };
  // кузов: боковой профиль с вырезанными арками, скруглённый по кромкам
  const nx = F - (nose ? 0 : 0), sl = nose ? slope : 0, s = new THREE.Shape(), q = 1.2, hb = nose && hood ? belt - 0.4 : belt;
  s.moveTo(-F + q, base);
  for (const u of axles) { const a = R + 0.75, y = base - R * 1.02, w = Math.sqrt(a * a - y * y); s.lineTo(u - w, base); const st = Math.atan2(y, -w), en = Math.atan2(y, w); s.absarc(u, R * 1.02, a, st, en, true); }
  s.lineTo(nx - q, base); s.quadraticCurveTo(nx, base, nx, base + q);
  s.lineTo(nx, hb - (hood ? 1.2 : 0)); if (hood) s.quadraticCurveTo(nx - 0.1, hb, nx - 1.2, hb + 0.2);
  if (hood) s.lineTo(nx - hood, hb + 0.9);
  const tx = nx - hood - sl; s.lineTo(tx + 0.5, H - q * 1.3); s.quadraticCurveTo(tx, H, tx - q * 1.6, H);
  s.lineTo(-F + q * 1.5, H); s.quadraticCurveTo(-F, H, -F, H - q * 1.5); s.lineTo(-F, base + q); s.quadraticCurveTo(-F, base, -F + q, base);
  const bev = 1.15; let g = new THREE.ExtrudeGeometry(s, { depth: W - 2 * bev, bevelEnabled: true, bevelSize: bev, bevelOffset: -bev, bevelThickness: bev, bevelSegments: 7, curveSegments: 16 });
  g.translate(0, 0, -W / 2 + bev); g = toCreasedNormals(g, 0.6); add(g, c, { smooth: true });
  // арки изнутри и низ
  box(0, 0, 1.2, L - 3, W - 3, 1.4, '#17191b');
  for (const u of axles) for (const k of [1, -1]) { const t = new THREE.TorusGeometry(R + 0.75, 0.3, 8, 26, Math.PI * 1.02); t.translate(u, R * 1.02, k * (hw - 0.05)); add(t, RUB, { smooth: true }); }
  { const cut = [-F + 1.3, ...axles.flatMap(u => [u - R - 1.1, u + R + 1.1]), nx - 1]; for (let i = 0; i < cut.length; i += 2) if (cut[i + 1] - cut[i] > 1) side(cut[i], cut[i + 1], 2.1, 3, dark, 0.02, 0.3); }
  for (const u of axles) for (const k of [1, -1]) { const b = new THREE.BoxGeometry(R * 2 + 1.5, 2, 0.2); b.translate(u, 2.4, k * (hw - 0.9)); add(b, '#17191b'); }
  // окна: тёмное стекло в резине, сверху форточка
  const glass = (h0, h1, list, doorCut) => { for (const [a, b] of list) { side(a - 0.35, b + 0.35, h0 - 0.35, h1 + 0.35, RUB, 0.03, 0.9); side(a, b, h0, h1, GLASS, 0.1, 0.65, 'g'); if (b - a > 4.5 && !doorCut) side(a + 0.3, b - 0.3, h1 - 1.75, h1 - 1.6, '#46545c', 0.14, 0.05); } };
  glass(belt + 0.7, top, win);
  if (deck) { const n = 7, st = (L - 4) / n; glass(15.6, 19.9, Array.from({ length: n }, (_, i) => [-F + 1.6 + i * st, -F + 1.6 + (i + 1) * st - 0.6])); side(-F + 1, nx - 1.6, 13.4, 13.9, '#f4efe6', 0.03, 0.2); }
  // дверь в две створки
  for (const u of doors) { const h1 = deck ? 12.4 : top + 0.5; side(u - 2.75, u + 2.75, 2.3, h1 + 0.2, RUB, 0.05, 0.6, 'm', true); for (const k of [-1, 1]) { side(u + k * 1.32 - 1.16, u + k * 1.32 + 1.16, 2.8, h1 - 0.3, GLASS, 0.14, 0.45, 'g', true); const h = new THREE.CylinderGeometry(0.13, 0.13, 3.2, 8); h.translate(u + k * 0.45, (h1 + 2) / 2 - 0.6, hw + 0.4); add(h, '#d9b45a', { smooth: true }); } }
  if (nose) {
    const ang = Math.atan2(sl - 0.5, H - q * 1.3 - (hood ? hb + 0.9 : hb)), face = (w, h, dist, color, out, r, k) => { const p = new THREE.ExtrudeGeometry(plate(w, h, r), { depth: 0.3, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 1, curveSegments: 8 }); p.rotateY(Math.PI / 2); p.translate(out - 0.3, dist, 0); p.rotateZ(ang); p.translate(nx - hood, hood ? hb + 0.9 : hb, 0); const y0 = (hood ? hb + 0.9 : hb) + (dist - h / 2) * Math.cos(ang); add(p, color, { k, grad: k === 'g' && ((x, y, z) => sheen((y - y0) / h, 0.5 - z / w)) }); };
    const lift = deck ? 5 : (H - (hood ? hb + 0.9 : hb)) / Math.cos(ang) - 2.6, mid = lift / 2 + 0.3;
    face(W - 1.5, lift + 0.7, mid, RUB, 0.12, 1); face(W - 2.1, lift, mid, GLASS, 0.2, 0.8, 'g');
    if (deck) { face(W - 1.5, 5.2, 10.3, RUB, 0.12, 1); face(W - 2.1, 4.5, 10.3, GLASS, 0.2, 0.8, 'g'); }
    // табло маршрута
    if (!hood || m.H > 13) { const y = deck ? 6.5 : lift + 0.2; face(W - 4.4, 1.5, y, '#16191b', 0.34, 0.3); face(1.6, 0.8, y, '#ffb547', 0.4, 0.2, 'e'); const off = d => { const p = new THREE.BoxGeometry(0.2, 0.34, 2.1); p.translate(0.42, y, d); p.rotateZ(ang); p.translate(nx - hood, hood ? hb + 0.9 : hb, 0); add(p, '#ffb547', { k: 'e' }); }; off(2.3); off(-2.3); }
    for (const k of [-1, 1]) { const wp = new THREE.CylinderGeometry(0.09, 0.09, 3.6, 6); wp.rotateX(k * 0.9); wp.translate(0.5, 1.7, k * 2.4); wp.rotateZ(ang); wp.translate(nx - hood, hood ? hb + 0.9 : hb, 0); add(wp, '#101214'); }
    // бампер, фары, решётка, номер
    box(nx - 0.5, 0, 1.5, 1.9, W - 0.5, 1.9, TRIM, 0.55);
    const hy = 3.9; for (const k of [-1, 1]) { box(nx - 0.1, k * (hw - 2), hy - 0.2, 0.7, 3, 1.9, RUB, 0.3); box(nx + 0.1, k * (hw - 1.55), hy + 0.05, 0.6, 1.5, 1.4, '#fff4d6', 0.28, 'e'); box(nx + 0.1, k * (hw - 3), hy + 0.05, 0.6, 1, 1.4, '#eef2f4', 0.28); box(nx - 0.4, k * (hw - 0.35), hy + 0.1, 1.2, 0.7, 1.2, '#f09a35', 0.25); box(nx + 0.3, k * (hw - 1.8), 2, 0.4, 1.3, 0.8, '#f7eccb', 0.2); }
    box(nx, 0, hy, 0.5, W - 7.4, 1.5, '#2b3033', 0.25); for (let i = 0; i < 3; i++) box(nx + 0.12, 0, hy + 0.25 + i * 0.42, 0.5, W - 7.8, 0.16, '#b9bfc1');
    box(nx + 0.42, 0, 1.95, 0.2, 3.6, 1, '#f4f2ea', 0.08);
    // зеркала
    const mx = nx - hood * 0.95 - 0.2, my = deck ? 10.6 : top - 1.4; for (const k of [-1, 1]) { const a = new THREE.CylinderGeometry(0.16, 0.16, 2.2, 8); a.rotateX(Math.PI / 2 * 0.9 * k); a.translate(mx, my + 0.5, k * (hw + 0.5)); add(a, RUB); box(mx + 0.1, k * (hw + 1.3), my - 2.7, 0.9, 1.3, 3, RUB, 0.4); }
  }
  if (tail) { box(-F + 0.4, 0, 1.5, 1.6, W - 0.6, 1.7, TRIM, 0.5); for (const k of [-1, 1]) box(-F, k * (hw - 0.9), 4, 0.5, 1.2, 2.6, '#c8372d', 0.2); }
  side(-F + 0.9, -F + 2.1, 4.2, 4.9, '#d8452f', 0.12, 0.2); side(nx - 3 - hood * 0.3, nx - 1.9 - hood * 0.3, belt - 1.4, belt - 0.8, '#f09a35', 0.12, 0.2);
  // крыша: кондиционер, люки, поручень
  if (ac) { box(ac[0], 0, H - 0.2, ac[1], W * 0.6, 1.5, '#efe9dc', 0.6); for (let i = 0; i < 4; i++) box(ac[0] - ac[1] / 2 + 2 + i * (ac[1] - 4) / 3, 0, H + 1.15, 1, W * 0.42, 0.25, '#a9aca6'); }
  if (nose || !ac) box(deck ? 6 : L * 0.17, 0, H - 0.2, 4, 4.4, 0.7, '#dcd6c8', 0.3);
  // колёса: 8 болтов, рисунок повторяется каждые 45°
  for (const u of axles) for (const k of [-1, 1]) {
    const cylz = (r0, r1, w, z, color, n = 40) => { const g = new THREE.CylinderGeometry(r0, r1, w, n); g.rotateX(Math.PI / 2 * (k > 0 ? 1 : -1)); g.translate(u, R, k * z); add(g, color); };
    cylz(R, R, 2, hw - 1.35, '#1c1f21'); cylz(R - 0.25, R, 0.3, hw - 0.22, '#26292b'); cylz(R * 0.68, R * 0.68, 0.24, hw - 0.12, '#6f767a'); cylz(R * 0.6, R * 0.62, 0.24, hw - 0.06, '#c3c8ca'); cylz(R * 0.24, R * 0.3, 0.5, hw + 0.1, '#e4e7e8', 20);
    for (let i = 0; i < 8; i++) { const a = spin + i * Math.PI / 4; for (const [rad, r, color] of [[0.44, 0.2, '#575e62']]) { const g = new THREE.CylinderGeometry(r, r, 0.3, 10); g.rotateX(Math.PI / 2); g.translate(u + Math.cos(a) * R * rad, R - Math.sin(a) * R * rad, k * (hw + 0.02)); add(g, color); } }
  }
}
// «Гармошка»: две секции и гофра
export function artic(x, z, col, o = {}) {
  const f = { ...COACH.city, L: 30, axles: [7.6], doors: [2.2], win: [[-13.6, -8.4], [-7.8, -1.2], [5.4, 8.6], [9.2, 12.4]], ac: [-5, 9] }, r = { ...COACH.city, L: 22, axles: [-3.6], doors: [2.8], win: [[-9.8, -5], [-4.4, -0.6], [6, 9.6]], ac: [-2, 9] };
  coach(x + 12.8, z, f, col, { ...o, tail: false }); coach(x - 16.6, z, r, col, { ...o, nose: false });
  for (let i = 0; i < 7; i++) { const g = new RoundedBoxGeometry(0.62, 12.6 - (i % 2 ? 0.9 : 0), 11.9 - (i % 2 ? 1 : 0), 3, 0.3); g.translate(-3.9 + (i - 3) * 0.56, 8.4, 0); M.put(g, i % 2 ? '#25282a' : '#4b5053', x, z, 0); }
}
export const LEN = { city: 38, van: 27.5, mini: 33, long: 55.4, dd: 41 };
export const anyBus = (x, z, id, col, o) => id === 'long' ? artic(x, z, col, o) : coach(x, z, COACH[id], col, o);
