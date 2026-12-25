// Гофра гармошки: тёмный «веер» между передней и задней секциями.
// Каждый кадр строим его по пути автобуса: снаружи поворота гофра растягивается, внутри сжимается.
// Секции — отдельные объёмные кузова (Buses.jsx, SpinBody): передняя — половина длины автобуса, задняя — 42 %,
// между ними гофра (42–50 %), её место и занимает веер.

export const REAR_PART = 0.42;   // задняя секция: доля длины картинки до начала гофры
export const FRONT_PART = 0.5;   // передняя секция начинается здесь
const RIBS = 5;                  // складок на гофре
const TOP = 7.4;                 // верх гофры выше земли на экране, px

let host = null;
const paths = new Map();
// SVG-путь для расчёта точек (getPointAtLength); держим в скрытом svg на странице
function pathEl(d) {
  let p = paths.get(d);
  if (p) return p;
  if (!host) {
    host = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    host.setAttribute('style', 'position:absolute;width:0;height:0;overflow:hidden');
    host.setAttribute('aria-hidden', 'true');
    document.body.appendChild(host);
  }
  if (paths.size > 40) { for (const el of paths.values()) el.remove(); paths.clear(); }
  p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  p.setAttribute('d', d);
  host.appendChild(p);
  paths.set(d, p);
  return p;
}

// точка пути и направление в ней (как offset-rotate: auto)
export function pointAt(d, s) { try { return at(pathEl(d), s); } catch (e) { return null; } }
function at(p, s) {
  // длина пути не меняется: измеряем один раз
  const L = p._len ?? (p._len = p.getTotalLength()), a = Math.max(0, Math.min(L, s));
  const p0 = p.getPointAtLength(Math.max(0, a - 1)), p1 = p.getPointAtLength(Math.min(L, a + 1));
  const pt = p.getPointAtLength(a);
  let dx = p1.x - p0.x, dy = p1.y - p0.y; const n = Math.hypot(dx, dy) || 1;
  return { x: pt.x, y: pt.y, dx: dx / n, dy: dy / n };
}

// Гармошка как сцепка: передняя секция едет по пути, задняя висит на шарнире у её заднего края
// и смотрит на точку пути, где сейчас хвост автобуса. Гофра соединяет края секций:
// снаружи поворота растягивается, внутри сжимается, и всегда ровно по центру сцепки.
// d — нос на пути, wv/h — длина и ширина картинки. Возвращает положение задней секции (CSS transform)
// и гофру в координатах сцены.
export function articulate(pathStr, d, wv, h) {
  const p = pathEl(pathStr), hh = h * 0.4, gb = (FRONT_PART - REAR_PART) * wv;
  const f = at(p, d), fx = 12 - wv / 2;
  const J = [f.x + f.dx * fx, f.y + f.dy * fx];                       // задний край передней секции
  const s = d + 12 - wv;                                               // где на пути хвост
  const t = at(p, Math.max(0, s)), back = Math.min(0, s);
  const T = [t.x + t.dx * back, t.y + t.dy * back];
  let ux = J[0] - T[0], uy = J[1] - T[1]; const un = Math.hypot(ux, uy) || 1; ux /= un; uy /= un;
  let mx = f.dx + ux, my = f.dy + uy; const mn = Math.hypot(mx, my) || 1; mx /= mn; my /= mn;
  const R = [J[0] - mx * gb, J[1] - my * gb];                          // передний край задней секции
  const rx = 12 - wv / 2 + REAR_PART * wv;                             // этот край в своей картинке
  const ang = Math.atan2(uy, ux) * 180 / Math.PI;
  const rear = 'translate(' + R[0].toFixed(2) + 'px,' + R[1].toFixed(2) + 'px) rotate(' + ang.toFixed(2) + 'deg) translateX(' + (-rx).toFixed(2) + 'px)';
  const fT = [J[0] + f.dy * hh, J[1] - f.dx * hh], fB = [J[0] - f.dy * hh, J[1] + f.dx * hh];
  const rT = [R[0] + uy * hh, R[1] - ux * hh], rB = [R[0] - uy * hh, R[1] + ux * hh];
  const q = v => v[0].toFixed(1) + ',' + v[1].toFixed(1);
  const ribs = [];
  for (let i = 1; i < RIBS; i++) {
    const k = i / RIBS, m = (a, b) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
    const [x1, y1] = m(rT, fT), [x2, y2] = m(rB, fB);
    ribs.push('M' + q([x1, y1 - TOP]) + 'L' + q([x2, y2 - TOP]));
  }
  // стенки гофры: от земли до верха (TOP px вверх по экрану) под каждым краем
  const up = v => [v[0], v[1] - TOP], c4 = [rT, fT, fB, rB];
  const walls = c4.map((a, i) => { const b = c4[(i + 1) % 4]; return 'M' + q(a) + 'L' + q(b) + 'L' + q(up(b)) + 'L' + q(up(a)) + 'Z'; }).join('');
  return { rear, ang, down: f.dy > 0.2, walls, poly: c4.map(up).map(q).join(' '), ribs: ribs.join('') };
}
