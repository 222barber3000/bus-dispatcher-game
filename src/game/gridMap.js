// Постройка карты уровня из сетки ('#' — дорога, '.' — трава):
// плитки дороги, тротуары, переходы, декор и линии движения автобуса.
// Чистая функция: на вход описание карты из src/levels, на выход готовая карта.
import { resample } from './geometry.js';

// Детали из art/kit/, размер в пикселях сцены.
export const STAMPS = { house_red: [56, 54], house_orange: [57, 62], house_shop: [59, 48], house_cafe: [57.5, 48], house_villa: [55, 48],
  house_green: [55, 59.5], house_blue: [58, 52.5], house_yellow: [56, 46], tree_dark: [47, 45], tree_yellow: [43, 38], tree_pine: [33, 41],
  tree_olive: [46, 43], tree_round: [42, 40.5], tree_dark2: [41, 41], tree_light: [36, 36], pine2: [33, 38.5],
  shrubs: [37, 35], shrubs2: [35, 32], flowers: [36, 36], flowers2: [37, 36], gazebo: [38, 32], pond: [112, 62],
  fountain: [40, 41.5], shelter: [46, 18], bench: [17, 10.5], busstop: [177, 65.5], busstop_r: [177, 65.5], busstop_v: [65.5, 168],
  car_red: [26, 13.5], car_blue: [26, 13.5], car_white: [26, 13.5], car_yellow: [26, 13.5],
  car_red_v: [13.5, 26], car_blue_v: [13.5, 26], car_white_v: [13.5, 26], car_yellow_v: [13.5, 26] };
// busstop_r — та же остановка, зеркально: лестница на платформу справа (люди подходят справа).
// car_* — машины на стоянке (car_*_v — носом вверх): перекрашенные копии art/car-red.png

// Карта из сетки: куски дороги по соседям, декор, и линия движения автобуса
// по списку клеток маршрута (повороты скругляются дугой в клетке).
// фактуры асфальта и плитки (tools/make-road.py) для карманов и площадок: та же клетка 56 px, что у дороги
const PAVING = { img: 'url(art/kit/paving.webp)', bs: '56px 56px', rep: 'repeat' };
const ASPHALT = { img: 'url(art/kit/asphalt.webp)', bs: '56px 56px', rep: 'repeat' };

const PLANT = /^(tree_|pine|shrubs|flowers)/;
const SHADOW = 'drop-shadow(2px 3px 1.5px rgba(25,40,20,.35))';
// одно и то же дерево в разных местах выглядит по-разному, но в одном месте — всегда одинаково
function jitter(x, y) {
  const h = Math.abs(Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1, h2 = Math.abs(Math.sin(x * 39.34 + y * 11.13) * 24634.63) % 1;
  return { flip: h < 0.5, k: +(0.75 + h2 * 0.5).toFixed(2) };
}

// Фонари для ночных уровней, где их не расставили вручную (map.grid.lamps): на тротуаре у каждой второй
// клетки дороги, с той стороны, где нет соседней дороги, в 5 px от края клетки. [x, y] — основание столба
// (фонарь нарисован с наклоном, плафон выше основания), третье число — где дорога: 'n', 's', 'w', 'e'.
// Рядом с остановками не ставим.
export function autoLamps(G) {
  const cs = G.cell, rows = G.rows, H = rows.length, W = rows[0].length, out = [];
  const road = (c, r) => r >= 0 && r < H && c >= 0 && c < W && rows[r][c] === '#';
  const stops = (G.decor || []).filter(d => /^busstop/.test(d[0]));
  const nearStop = (x, y) => stops.some(d => { const sz = STAMPS[d[0]] || [0, 0]; return Math.abs(x - d[1]) < sz[0] / 2 + 8 && Math.abs(y - d[2]) < sz[1] / 2 + 8; });
  for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
    if (!road(c, r) || (c + r) % 2) continue;
    const x0 = G.x0 + c * cs, y0 = G.y0 + r * cs, m = cs / 2, e = 5;
    const sides = [[0, -1, x0 + m, y0 + e, 's'], [0, 1, x0 + m, y0 + cs - e, 'n'], [-1, 0, x0 + e, y0 + m, 'e'], [1, 0, x0 + cs - e, y0 + m, 'w']];
    for (const [dc, dr, x, y, toRoad] of sides) {
      const nc = c + dc, nr = r + dr;
      if (road(nc, nr) || nc < 0 || nc >= W || nr < 0 || nr >= H) continue;    // у края карты дорога уходит дальше
      if (x < 8 || x > 836 || y < 8 || y > 382 || nearStop(x, y)) continue;
      out.push([Math.round(x), Math.round(y), toRoad]);
    }
  }
  return out;
}

export function buildGridMap(m) {
  const G = m.grid, cs = G.cell, rows = G.rows, H = rows.length, W = rows[0].length;
  const road = (c, r) => r >= 0 && r < H && c >= 0 && c < W && rows[r][c] === '#';
  const center = (c, r) => [G.x0 + c * cs + cs / 2, G.y0 + r * cs + cs / 2];
  const tiles = [], T = (o) => Object.assign({ img: 'none', bg: 'transparent', br: '0', bs: '100% 100%', rep: 'no-repeat', clip: 'none', tf: 'none', fl: 'none' }, o);
  // тропинки: ломаные из горизонтальных и вертикальных отрезков, ширина 14px
  const pw = 14;
  const pathTiles = (line, list) => { for (let i = 1; i < line.length; i++) {
    const [x1, y1] = line[i - 1], [x2, y2] = line[i];
    if (y1 === y2) list.push(T({ x: Math.min(x1, x2) - pw / 2, y: y1 - pw / 2, w: Math.abs(x2 - x1) + pw, h: pw, img: 'url(art/kit/path_h.webp)', bs: '47px 14px', rep: 'repeat-x', br: '3px' }));
    else list.push(T({ x: x1 - pw / 2, y: Math.min(y1, y2) - pw / 2, w: pw, h: Math.abs(y2 - y1) + pw, img: 'url(art/kit/path_v.webp)', bs: '14px 47px', rep: 'repeat-y', br: '3px' }));
  } };
  // вода (реки, каналы): [x, y, ширина, высота] — под дорогой, дорога поверх неё — мост
  for (const w of (G.water || [])) {
    tiles.push(T({ x: w[0] - 4, y: w[1], w: w[2] + 8, h: w[3], bg: '#cdbd8a', br: '3px' }));
    tiles.push(T({ x: w[0], y: w[1], w: w[2], h: w[3], bg: '#5fb0de', img: w[2] > w[3] ? 'linear-gradient(180deg,#3f8fc4,#5fb0de 30%,#6dbde6 50%,#5fb0de 70%,#3f8fc4)' : 'linear-gradient(90deg,#3f8fc4,#5fb0de 30%,#6dbde6 50%,#5fb0de 70%,#3f8fc4)' }));
  }
  // {pts, over: true} — тропинка поверх декора (например, ведёт на картинку остановки)
  const overPaths = [];
  for (const line of (G.paths || [])) Array.isArray(line[0]) ? pathTiles(line, tiles) : pathTiles(line.pts, line.over ? overPaths : tiles);
  for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
    if (!road(c, r)) continue;
    // дорога у края карты уходит за край
    const nb = [road(c, r - 1) || (r === 0 && road(c, r + 1)), road(c + 1, r) || (c === W - 1 && road(c - 1, r)),
      road(c, r + 1) || (r === H - 1 && road(c, r - 1)), road(c - 1, r) || (c === 0 && road(c + 1, r))];
    const mask = nb.map(v => v ? 1 : 0).join('');
    tiles.push(T({ x: G.x0 + c * cs, y: G.y0 + r * cs, w: cs, h: cs, img: 'url(art/kit/road_' + mask + '.webp)' }));
  }
  // перила мостов: [x1, x2, y1, y2] — по краям дороги над водой (вертикальный мост: [y1, y2, x1, x2, 'v'])
  for (const b of (G.bridges || [])) {
    if (b[4] === 'v') { tiles.push(T({ x: b[2] - 1, y: b[0], w: 4, h: b[1] - b[0], bg: '#7d7466', br: '2px' }), T({ x: b[3] - 3, y: b[0], w: 4, h: b[1] - b[0], bg: '#7d7466', br: '2px' })); continue; }
    tiles.push(T({ x: b[0], y: b[2] - 1, w: b[1] - b[0], h: 4, bg: '#7d7466', br: '2px' }), T({ x: b[0], y: b[3] - 3, w: b[1] - b[0], h: 4, bg: '#7d7466', br: '2px' }));
  }
  // автобусные карманы: асфальт расширяется к платформе со скосами на въезде и выезде
  for (const b of (G.bays || [])) {
    if (b.draw === false) continue;
    const e = b.cy + 19, D = b.depth || 10, tp = b.taper || 25;
    tiles.push(T({ x: b.x1 - tp - 6, y: e + 5, w: b.x2 - b.x1 + 2 * tp + 12, h: D, bg: '#c8c0af', ...PAVING }));
    tiles.push(T({ x: b.x1 - tp, y: e - 4.5, w: b.x2 - b.x1 + 2 * tp, h: D + 4.5, bg: '#4c4d4d', ...ASPHALT,
      clip: 'polygon(0 0, 100% 0, calc(100% - ' + tp + 'px) 100%, ' + tp + 'px 100%)' }));
    tiles.push(T({ x: b.x1, y: e + D - 2, w: b.x2 - b.x1, h: 2, bg: '#e2b33c' }));
  }
  for (const d of (G.pave || [])) tiles.push(T({ x: d[0], y: d[1], w: d[2], h: d[3], bg: '#c8c0ae', br: '2px', ...PAVING }));
  // пешеходные переходы: [x1, x2, y, 'v'] через вертикальную дорогу, [y1, y2, x, 'h'] через горизонтальную
  for (const z of (G.zebras || [])) for (let v = z[0] + 2; v + 3 <= z[1] - 1; v += 6)
    tiles.push(T(z[3] === 'v' ? { x: v, y: z[2] - 6, w: 3, h: 12, bg: '#efece2', br: '1px' } : { x: z[2] - 6, y: v, w: 12, h: 3, bg: '#efece2', br: '1px' }));
  for (const d of (G.decor || [])) {
    const sz = STAMPS[d[0]]; if (!sz) continue;
    // растения (tools/make-plants.py): мягкая тень от света сверху слева, у каждого свой поворот и размер
    // дома и предметы в парке (тоже make-plants.py) — та же тень, без поворота
    const plant = PLANT.test(d[0]), v = plant ? jitter(d[1], d[2]) : null, house = /^(house_|bench|gazebo|fountain|shelter)/.test(d[0]);
    tiles.push(T({ x: Math.round(d[1] - sz[0] / 2), y: Math.round(d[2] - sz[1] / 2), w: sz[0], h: sz[1], img: 'url(art/kit/' + d[0] + '.webp)',
      ...(plant ? { tf: 'scale(' + (v.flip ? -v.k : v.k) + ',' + v.k + ')', fl: SHADOW } : house ? { fl: SHADOW } : {}) }));
  }
  tiles.push(...overPaths);
  // маршруты: узлы стоят на одних и тех же индексах во всех маршрутах (IDX общий)
  const K = 40, routes = {}, idx = {};
  const cellOf = w => typeof w[0] === 'string' ? w.slice(1) : w;
  for (const name of Object.keys(G.routes)) {
    const wps = G.routes[name], pts = [], tags = [];
    for (let i = 0; i < wps.length; i++) {
      const cr = cellOf(wps[i]), p = center(cr[0], cr[1]), label = typeof wps[i][0] === 'string' ? wps[i][0] : null;
      let din = null, dout = null;
      if (i > 0 && i < wps.length - 1) {
        const pc = cellOf(wps[i - 1]), nc = cellOf(wps[i + 1]);
        din = [Math.sign(cr[0] - pc[0]), Math.sign(cr[1] - pc[1])];
        dout = [Math.sign(nc[0] - cr[0]), Math.sign(nc[1] - cr[1])];
      }
      if (!din || (din[0] === dout[0] && din[1] === dout[1])) {
        if (label) tags.push([label, pts.length]);
        pts.push(p);
        continue;
      }
      // поворот: четверть окружности от входа в клетку до выхода, вокруг угла клетки
      const h = cs / 2, corner = [p[0] + (dout[0] - din[0]) * h, p[1] + (dout[1] - din[1]) * h];
      const a = [-dout[0] * h, -dout[1] * h], b = [din[0] * h, din[1] * h];
      if (label) tags.push([label, pts.length]);
      for (let k = 0; k <= 8; k++) {
        const t = k / 8 * Math.PI / 2;
        pts.push([corner[0] + a[0] * Math.cos(t) + b[0] * Math.sin(t), corner[1] + a[1] * Math.cos(t) + b[1] * Math.sin(t)]);
      }
    }
    const res = [];
    for (let t = 0; t < tags.length - 1; t++) {
      const seg = resample(pts.slice(tags[t][1], tags[t + 1][1] + 1), K);
      if (t) seg.shift();
      res.push(...seg);
      idx[tags[t][0]] = t * K;
    }
    idx[tags[tags.length - 1][0]] = (tags.length - 1) * K;
    routes[name] = res;
  }
  // полный автобус в карман не заезжает: копия каждого маршрута без карманов
  for (const k of Object.keys(routes)) routes[k + '~'] = routes[k];
  // в кармане линия движения плавно смещается к бордюру и возвращается обратно
  for (const b of (G.bays || [])) for (const rn of [].concat(b.route)) {
    const r = routes[rn]; if (!r) continue;
    const tp = b.ramp || (b.taper || 25) + 5, off = b.shift || 10;
    routes[rn] = r.map(p => {
      const v = b.axis === 'v';
      if (Math.abs(v ? p[0] - b.cx : p[1] - b.cy) > 2) return p;
      const x = v ? p[1] : p[0];
      let k = x < b.x1 - tp ? 0 : x < b.x1 ? (x - (b.x1 - tp)) / tp : x <= b.x2 ? 1 : x < b.x2 + tp ? 1 - (x - b.x2) / tp : 0;
      k = k * k * (3 - 2 * k);
      return v ? [p[0] + off * k, p[1]] : [p[0], p[1] + off * k];
    });
  }
  // без маршрута «вверх» автобус по умолчанию стоит на прямом маршруте
  if (!routes.up && routes.mid) routes.up = routes.mid;
  // готовая объёмная карта (map.scene, tools/render-city): дорога, дома и деревья уже на картинке
  const out = Object.assign({}, m, routes, m.scene ? { bg: `art/maps/${m.scene}.webp` } : {}, { idx, tiles: m.scene ? [] : tiles, extraRoutes: Object.keys(routes).filter(k => !k.endsWith('~') && !['up', 'down', 'mid', 'downLeft'].includes(k)) });
  return out;
}
