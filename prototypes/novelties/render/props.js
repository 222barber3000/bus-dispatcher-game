// Предметы для прототипов новинок: дорожные работы (два кадра) и рыночные палатки.
// Модели и съёмка те же, что у карты города (tools/render-city), поэтому свет и ракурс совпадают.
import * as THREE from 'three';
import * as M from '/tools/render-city/models.js';
import { shoot } from '/tools/render-city/render.js';

const { box, cyl, put } = M;
// брус, повёрнутый вокруг вертикали на deg и поднятый носом на tilt
const bar = (x, y, h, len, w, t, c, deg = 0, tilt = 0) => {
  const g = new THREE.BoxGeometry(len, t, w); g.rotateZ(tilt * Math.PI / 180);
  put(g, c, x, y, h, { ry: -deg * Math.PI / 180 });
};
function worker(x, y, tool) {
  M.man(x, y, '#ee7a22', false);
  box(x, y + 2.2, 6.2, 4.8, 0.5, 1, '#f4f1d8');
  put(new THREE.SphereGeometry(2.5, 16, 10, 0, 6.29, 0, 1.6), '#f6c630', x, y - 0.1, 11.7, { smooth: true });
  if (tool) { bar(x + 3.6, y + 1, 5, 9, 0.7, 0.7, '#8a6a45', 20, 62); }
}
function cone(x, y) { box(x, y, 0, 4.2, 4.2, 0.7, '#33383c'); cyl(x, y, 0.7, 0.5, 1.7, 5.4, '#f0702a', { n: 14 }); cyl(x, y, 2.6, 1.02, 1.3, 1.3, '#fbf6ea', { n: 14 }); }
function fence(x, y, w) {
  const n = 7, s = w / n;
  for (const u of [-w / 2 + 2, w / 2 - 2]) { box(x + u, y, 0, 1.3, 5, 1, '#3b4246'); box(x + u, y, 0, 1.2, 1.2, 10, '#e8e3d6'); }
  for (const h of [3, 7]) for (let i = 0; i < n; i++) box(x + (i - (n - 1) / 2) * s, y + 0.5, h, s, 1.1, 2.9, i % 2 ? '#fbf6ea' : '#dc3b2e');
  for (const u of [-w / 2 + 2, w / 2 - 2]) put(new THREE.SphereGeometry(1.5, 14, 10), '#ffb52e', x + u, y, 11.4, { k: 'e', smooth: true });
}
function digger(x, y, down) {
  for (const s of [-1, 1]) { box(x, y + s * 4.6, 0, 15, 3, 3.4, '#2b2f33', { r: 1.2 }); }
  box(x - 1.5, y, 3.4, 13, 9.5, 4.4, '#f2a71b', { r: 1 });
  box(x + 0.5, y + 1.8, 7.6, 6, 5.4, 6, '#22323e', { k: 'g', r: 0.6 }); box(x + 0.5, y + 1.8, 13.4, 6.8, 6.2, 0.9, '#f2a71b', { r: 0.3 });
  box(x - 6, y - 1, 7.4, 3.6, 6.6, 2, '#c98410', { r: 0.5 });
  // стрела, рукоять и ковш
  if (down) { bar(x + 8, y - 2.6, 11.5, 14, 1.8, 2, '#f2a71b', 0, 28); bar(x + 16, y - 2.6, 8.6, 13, 1.5, 1.7, '#dd9312', 0, -72); box(x + 17.6, y - 2.6, 0.2, 4.4, 4.6, 3.6, '#4a5054', { r: 0.8 }); }
  else { bar(x + 7, y - 2.6, 13.8, 14, 1.8, 2, '#f2a71b', 0, 48); bar(x + 14.6, y - 2.6, 14.6, 12, 1.5, 1.7, '#dd9312', 0, -46); box(x + 18.6, y - 2.6, 7, 4.4, 4.6, 3.8, '#4a5054', { r: 0.8 }); box(x + 18.6, y - 2.6, 10.4, 3.6, 3.6, 1.4, '#6f4d31', { r: 0.6 }); }
}
function works(down) {
  M.reset(3);
  const cx = 40, cy = 50;
  // раскопанный участок: снятый асфальт, земля, труба
  box(cx, cy, 0, 35, 41, 0.35, '#8d7355'); box(cx + 6, cy + 1, 0.3, 19, 31, 0.25, '#5a4029'); box(cx + 6, cy + 1, 0.5, 14, 26, 0.2, '#3a281a');
  box(cx + 6, cy + 1, 0.6, 3.2, 26, 1.2, '#4f8c98', { r: 0.5 });
  for (const [x, y, r, h] of [[cx - 12, cy + 13, 6.5, 6], [cx - 7, cy + 15, 4.5, 4], [cx - 14, cy + 8, 4, 3.4]]) put(new THREE.ConeGeometry(r, h, 11), M.shade('#7a5535', 0.1), x, y, h / 2);
  digger(cx - 8, cy - 5, down);
  worker(cx + 13, cy + 13, true); worker(cx + 0, cy + 17, false);
  fence(cx, cy - 25, 36); fence(cx, cy + 26, 36);
  cone(cx - 16, cy + 31); cone(cx + 16, cy + 31); cone(cx - 16, cy - 31); cone(cx + 16, cy - 31);
  return shoot({ W: 80, H: 100, SC: 4, N: 40 }).map;
}
function stall(x, y, c, goods) {
  for (const [u, v] of [[-13, -5], [13, -5], [-13, 6], [13, 6]]) box(x + u, y + v, 0, 1, 1, v < 0 ? 17 : 13.5, '#7a5b3c');
  box(x, y + 2, 0, 25, 8, 6, '#a87b4d', { r: 0.4 }); box(x, y + 2, 6, 26, 9, 0.8, '#c99b67');
  goods.forEach((g, i) => { const u = -8.5 + i * 8.5; box(x + u, y + 2, 6.6, 7, 6.6, 1.3, '#8a6238'); for (let k = 0; k < 7; k++) put(new THREE.SphereGeometry(1.35, 10, 8), M.shade(g, 0.08), x + u - 2 + (k % 3) * 2, y + 0.2 + Math.floor(k / 3) * 1.9, 8.4, { smooth: true }); });
  const n = 8, w = 30 / n;
  for (let i = 0; i < n; i++) { const g = new THREE.BoxGeometry(w, 0.7, 13.5); g.rotateX(0.3); put(g, i % 2 ? '#fbf4e4' : c, x + (i - (n - 1) / 2) * w, y - 0.8, 16.4); box(x + (i - (n - 1) / 2) * w, y + 5.8, 12, w, 0.5, 2.4, i % 2 ? '#fbf4e4' : c); }
}
window.props = {
  'works-1': () => works(true), 'works-2': () => works(false),
  market: () => { M.reset(5); stall(22, 34, '#8d55cf', ['#d8433a', '#e8a02f', '#7fae3f']); stall(60, 34, '#8d55cf', ['#7fae3f', '#e7c84c', '#d8433a']); box(41, 37, 0, 5, 5, 4, '#9b7043'); box(41, 36.6, 4, 4, 4, 3, '#b58552'); return shoot({ W: 82, H: 56, SC: 4, N: 40 }).map; }
};
window.ready = true;
