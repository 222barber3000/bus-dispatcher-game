// Дорога между мирами: мини-режим «объезд». Автобус сам едет вправо по трёхполосной дороге,
// игрок перестраивает его влево (вверх на экране) и вправо (вниз), объезжая ямы и медленные машины.
// Шкала сверху показывает пройденные метры (по умолчанию 100 м).
//
// Здесь только правила, без React: трасса, шаг времени, столкновения, звёзды.
// Экран — src/ui/screens/DriveMode.jsx. Все числа можно менять в DRIVE.
//
// Как устроена трасса: «ряды» препятствий через каждые 7–10 м. В ряду закрыта одна или две полосы,
// хотя бы одна всегда свободна, и до неё можно успеть перестроиться (см. makeCourse).
// Машины едут медленнее автобуса: их ставят так, чтобы автобус догнал машину ровно на своём ряду.

export const DRIVE = {
  meters: 100,          // длина дороги
  pxPerM: 60,           // пикселей в метре
  lanes: 3,
  laneH: 58,            // высота полосы на экране
  roadTop: 132,         // верх дороги на сцене 844×390
  busX: 150,            // где на экране стоит перед автобуса (мир едет навстречу)
  busLen: 72, busW: 34,
  speedFrom: 230, speedTo: 330,   // скорость, пикс/с: растёт от начала к концу
  laneMs: 170,          // перестроение на соседнюю полосу
  firstRow: 14,         // первый ряд препятствий, м
  gapFrom: 10, gapTo: 7,          // расстояние между рядами в начале и в конце, м
  carSpeed: 0.45,       // машина едет с этой долей скорости автобуса
  hitSlow: 0.45, hitMs: 1100,     // после удара скорость падает и восстанавливается
  holeLen: 46, carLen: 70,
  coin: 5,              // монет за монетку на дороге
  finishCoins: 30,      // монет за доезд
};

// детерминированный генератор, чтобы трассу можно было повторить и проверить в тестах
export function rng(seed) {
  let s = (seed >>> 0) || 1;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

export const laneY = (lane, cfg = DRIVE) => cfg.roadTop + cfg.laneH * (lane + 0.5);
const lerp = (a, b, t) => a + (b - a) * Math.max(0, Math.min(1, t));
// скорость автобуса (без ударов) на расстоянии x пикселей от старта
export const cruiseAt = (x, cfg = DRIVE) => lerp(cfg.speedFrom, cfg.speedTo, x / (cfg.meters * cfg.pxPerM));

// Трасса: ряды препятствий и монетки. x — где перед автобуса встретит препятствие (пикс от старта).
export function makeCourse(seed, cfg = DRIVE) {
  const r = rng(seed), end = cfg.meters * cfg.pxPerM, items = [];
  let m = cfg.firstRow, free = 1, id = 1;
  while (m < cfg.meters - 6) {
    const x = m * cfg.pxPerM;
    // сколько полос закрыть: в начале чаще одну, ближе к концу чаще две
    const two = r() < lerp(0.25, 0.65, m / cfg.meters);
    // свободная полоса — не дальше одной от прошлой свободной, чтобы успеть перестроиться
    const near = [free - 1, free, free + 1].filter(l => l >= 0 && l < cfg.lanes);
    const nextFree = near[Math.floor(r() * near.length)];
    const closed = [];
    for (let l = 0; l < cfg.lanes; l++) if (l !== nextFree) closed.push(l);
    // при одной закрытой полосе оставляем открытой ещё одну
    const shut = two ? closed : [closed[Math.floor(r() * closed.length)]];
    for (const lane of shut) {
      const car = r() < 0.4;
      items.push({ id: id++, kind: car ? 'car' : 'hole', lane, x, len: car ? cfg.carLen : cfg.holeLen,
        tint: car ? Math.floor(r() * 4) : 0 });
    }
    // монетки — по свободной полосе перед рядом
    if (r() < 0.55) for (let k = 0; k < 3; k++) items.push({ id: id++, kind: 'coin', lane: nextFree, x: x - (k + 1.6) * 0.9 * cfg.pxPerM, len: 18 });
    free = nextFree;
    m += lerp(cfg.gapFrom, cfg.gapTo, m / cfg.meters) + r() * 1.5;
  }
  return { seed, end, items };
}

export function newDrive(seed, cfg = DRIVE) {
  return { cfg, course: makeCourse(seed, cfg), x: 0, t: 0, lane: 1, from: 1, laneT: 1, slowT: 0,
    hits: 0, coins: 0, gone: {}, status: 'play', flash: 0 };
}

// перестроиться: dir −1 — влево (вверх), +1 — вправо (вниз)
export function steer(d, dir) {
  if (d.status !== 'play') return d;
  const lane = Math.max(0, Math.min(d.cfg.lanes - 1, d.lane + dir));
  if (lane === d.lane) return d;
  return { ...d, from: busLaneF(d), lane, laneT: 0 };
}

// дробная полоса автобуса во время перестроения (для рисования и столкновений)
export function busLaneF(d) {
  const k = Math.min(1, d.laneT), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
  return d.from + (d.lane - d.from) * e;
}

// где препятствие сейчас относительно старта: машины едут вперёд, ямы стоят
export function itemX(d, it) {
  if (it.kind !== 'car') return it.x;
  // машина стартует так, чтобы при обычной скорости автобус догнал её у it.x
  const v = d.cfg.carSpeed;
  return it.x * (1 - v) + v * d.x;
}

// Шаг времени dt (мс). Возвращает новое состояние и события ('hit', 'coin', 'finish') для звука.
export function stepDrive(d, dt) {
  if (d.status !== 'play') return { d, events: [] };
  const cfg = d.cfg, events = [];
  dt = Math.min(dt, 50);
  const slow = d.slowT > 0 ? lerp(1, cfg.hitSlow, d.slowT / cfg.hitMs) : 1;
  const v = cruiseAt(d.x, cfg) * slow;
  const x = d.x + v * dt / 1000;
  let n = { ...d, x, t: d.t + dt, laneT: Math.min(1, d.laneT + dt / cfg.laneMs), slowT: Math.max(0, d.slowT - dt), flash: Math.max(0, d.flash - dt) };
  const lf = busLaneF(n), gone = { ...n.gone };
  for (const it of n.course.items) {
    if (gone[it.id]) continue;
    const ix = itemX(n, it);
    // перед автобуса — x, корпус — от x − busLen до x
    if (ix > x || ix + it.len < x - cfg.busLen) continue;
    if (Math.abs(lf - it.lane) > (it.kind === 'coin' ? 0.5 : 0.55)) continue;
    gone[it.id] = 1;
    if (it.kind === 'coin') { n.coins += cfg.coin; events.push('coin'); }
    else { n.hits += 1; n.slowT = cfg.hitMs; n.flash = 400; events.push('hit'); }
  }
  n.gone = gone;
  if (x >= n.course.end) { n.status = 'done'; n.x = n.course.end; events.push('finish'); }
  return { d: n, events };
}

export const metersOf = d => Math.min(d.cfg.meters, Math.floor(d.x / d.cfg.pxPerM));
// звёзды: без ударов — 3, один-два — 2, больше — 1
export const driveStars = hits => (hits === 0 ? 3 : hits <= 2 ? 2 : 1);
