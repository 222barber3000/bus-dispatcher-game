// Геометрия ломаных: функции без состояния игры, их легко проверять тестами.

// n+1 точек на равных расстояниях вдоль ломаной
export function resample(pts, n) {
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const total = cum[cum.length - 1], out = [];
  let j = 1;
  for (let k = 0; k <= n; k++) {
    const d = total * k / n;
    while (j < pts.length - 1 && cum[j] < d) j++;
    const t = (d - cum[j - 1]) / ((cum[j] - cum[j - 1]) || 1);
    out.push([pts[j - 1][0] + (pts[j][0] - pts[j - 1][0]) * t, pts[j - 1][1] + (pts[j][1] - pts[j - 1][1]) * t]);
  }
  return out;
}

// где ломаная входит в прямоугольник и выходит из него: [от, до] в пикселях пути
export function spanIn(pts, r) {
  let d = 0, a = null, b = null;
  for (let i = 1; i < pts.length; i++) {
    const p = pts[i - 1], q = pts[i], L = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(1, Math.ceil(L));
    for (let k = 0; k <= n; k++) {
      const x = p[0] + (q[0] - p[0]) * k / n, y = p[1] + (q[1] - p[1]) * k / n;
      if (x >= r[0] && x <= r[2] && y >= r[1] && y <= r[3]) { if (a == null) a = d + L * k / n; b = d + L * k / n; }
    }
    d += L;
  }
  return a == null ? null : [a, b];
}
