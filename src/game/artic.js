// Гофра гармошки: тёмный «веер» между передней и задней секциями.
// Каждый кадр строим его по пути автобуса: снаружи поворота гофра растягивается, внутри сжимается.
// Секции рисует Buses.jsx: передняя — правая половина картинки (от 50 % длины), задняя — левые 42 %,
// между ними на картинке гофра (42–50 %), её место и занимает веер.

export const REAR_PART = 0.42;   // задняя секция: доля длины картинки до начала гофры
const RIBS = 6;                  // складок на гофре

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
function at(p, s) {
  const L = p.getTotalLength(), a = Math.max(0, Math.min(L, s));
  const p0 = p.getPointAtLength(Math.max(0, a - 1)), p1 = p.getPointAtLength(Math.min(L, a + 1));
  const pt = p.getPointAtLength(a);
  let dx = p1.x - p0.x, dy = p1.y - p0.y; const n = Math.hypot(dx, dy) || 1;
  return { x: pt.x, y: pt.y, dx: dx / n, dy: dy / n };
}

// d — нос на пути, rear — место задней секции, shift — её сдвиг назад (в начале пути), wv/h — размер картинки.
// Возвращает многоугольник гофры и линии складок в координатах сцены.
export function bellows(pathStr, d, rear, shift, wv, h) {
  const p = pathEl(pathStr), hh = h * 0.4;
  const f = at(p, d), r = at(p, rear);
  const fx = 12 - wv / 2, rx = 12 - wv / 2 + REAR_PART * wv - shift;
  const fc = [f.x + f.dx * fx, f.y + f.dy * fx], rc = [r.x + r.dx * rx, r.y + r.dy * rx];
  const fT = [fc[0] + f.dy * hh, fc[1] - f.dx * hh], fB = [fc[0] - f.dy * hh, fc[1] + f.dx * hh];
  const rT = [rc[0] + r.dy * hh, rc[1] - r.dx * hh], rB = [rc[0] - r.dy * hh, rc[1] + r.dx * hh];
  const q = v => v[0].toFixed(1) + ',' + v[1].toFixed(1);
  const ribs = [];
  for (let i = 1; i < RIBS; i++) {
    const t = i / RIBS, m = (a, b) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    ribs.push('M' + q(m(rT, fT)) + 'L' + q(m(rB, fB)));
  }
  return { poly: [rT, fT, fB, rB].map(q).join(' '), ribs: ribs.join(''), edges: 'M' + q(rT) + 'L' + q(fT) + 'M' + q(rB) + 'L' + q(fB) };
}
