// Цвета пассажиров и автобусов: одно место, где описаны все правила цвета.
//
// Как это устроено:
//   • У каждого уровня в карте есть план цветов по остановкам: map.colors = { a: [...], b: [...], c: [...] }.
//     Пассажиры остановки выходят из домов по кругу этого списка: ['red', 'yellow'] — красный, жёлтый, красный…
//     Нет плана — все пассажиры жёлтые, как на первых уровнях.
//   • Автобусы бывают тех цветов, что есть у пассажиров уровня (busColorsOf).
//   • Автобус везёт пассажира, если цвет пассажира есть среди цветов автобуса (canBoard).
//     Обычно у автобуса один цвет. В гараже можно купить «Цветной кузов» (garage.js, MULTI):
//     тогда на рейс автобус получает ещё цвета (tripColors) и делит кузов поровну между цветами (bandsOf).
//   • Каждый пассажир едет в свою конечную (destOf). Без конечных на карте — все в тоннель 'OUT'.
//     Цветные конечные — map.terminals: [{ id: 'top', colors: ['red'], routes: ['up', ...], sign: [x, y] }].
//     Выезд с карты по маршруту из routes приводит на эту конечную; там выходят только
//     пассажиры её цветов (unloadAt), остальные остаются в автобусе и едут на второй круг.

// Палитра: подпись, цвет на экране, фигура для режима «Значки цветов», суффикс картинки автобуса.
// Картинки автобусов есть для жёлтого, красного, синего и зелёного (public/art/bus-td*.png;
// зелёный перекрашен из синего: tools/make-green-bus.py).
export const PALETTE = {
  yellow: { name: 'жёлтый', hex: '#f2c14e', ink: '#8a6410', shape: 'circle', bus: '' },
  red: { name: 'красный', hex: '#e8524a', ink: '#ffffff', shape: 'triangle', bus: '-red' },
  blue: { name: 'синий', hex: '#3d8fe0', ink: '#ffffff', shape: 'square', bus: '-blue' },
  green: { name: 'зелёный', hex: '#45b864', ink: '#ffffff', shape: 'diamond', bus: '-green' },
  purple: { name: 'фиолетовый', hex: '#9b5de5', ink: '#ffffff', shape: 'star', bus: null },
};
export const DEFAULT_COLOR = 'yellow';
export const STOP_KEYS = ['a', 'b', 'c'];

export const hexOf = c => (PALETTE[c] || PALETTE[DEFAULT_COLOR]).hex;
// у цвета есть своя картинка автобуса
export const hasBusArt = c => !!PALETTE[c] && PALETTE[c].bus != null;
export const busSuffixOf = c => (hasBusArt(c) ? PALETTE[c].bus : '');

// план цветов остановки; без плана — один жёлтый
export function stopPlan(map, stop) {
  const p = map && map.colors && map.colors[stop];
  return p && p.length ? p : [DEFAULT_COLOR];
}

// цвет k-го пассажира остановки (k с нуля)
export function paxColorAt(map, stop, k) {
  const p = stopPlan(map, stop);
  return p[((k % p.length) + p.length) % p.length];
}

// все цвета пассажиров уровня, по порядку первого появления
export function levelColorsOf(map) {
  const out = [];
  for (const st of STOP_KEYS) {
    if (!map || !map.colors || !map.colors[st]) continue;
    for (const c of map.colors[st]) if (!out.includes(c)) out.push(c);
  }
  return out.length ? out : [DEFAULT_COLOR];
}

// уровень с цветовым правилом: пассажиры хотя бы двух цветов
export const isColorLevel = map => levelColorsOf(map).length > 1;

// цвета автобусов уровня: те же, что у пассажиров (можно задать явно map.busColors)
export function busColorsOf(map) {
  if (map && map.busColors) return map.busColors.slice();
  return levelColorsOf(map);
}

// сколько пассажиров каждого цвета будет на уровне: { red: 15, yellow: 15, ... }
export function countByColor(map, stops, crowd) {
  const left = {};
  for (const st of stops) {
    for (let k = 0; k < crowd; k++) { const c = paxColorAt(map, st, k); left[c] = (left[c] || 0) + 1; }
  }
  return left;
}

// главное правило: садится, если его цвет есть у автобуса
export function canBoard(busCols, paxColor) {
  return Array.isArray(busCols) ? busCols.includes(paxColor) : busCols === paxColor;
}

// цветные конечные на карте (пусто — все едут в тоннель)
export const terminalsOf = map => (map && map.terminals) || [];

// конечная пассажира: цветная, если на карте есть конечная его цвета, иначе тоннель
export function destOf(map, paxColor) {
  const t = terminalsOf(map).find(x => x.colors.includes(paxColor));
  return t ? t.id : 'OUT';
}

// на какую конечную приводит выезд по маршруту: id конечной, 'OUT' (карта без конечных) или null (тупик без конечной)
export function terminalOfRoute(map, route) {
  const ts = terminalsOf(map);
  if (!ts.length) return 'OUT';
  const t = ts.find(x => x.routes.includes(route));
  return t ? t.id : null;
}

// груз автобуса: { red: 3, yellow: 1 }. Добавить посаженных.
export function addCargo(cargo, color, n = 1) {
  const out = Object.assign({}, cargo);
  out[color] = (out[color] || 0) + n;
  return out;
}

// высадка в узле: кто выходит здесь и кто едет дальше
// anywhere — цвета, которые выходят на любой конечной (пассажиры «на полосе» цветного кузова)
export function unloadAt(map, node, cargo, anywhere) {
  const off = {}, stay = {};
  let n = 0;
  for (const [c, k] of Object.entries(cargo || {})) {
    if (!k) continue;
    if (destOf(map, c) === node || (anywhere || []).includes(c)) { off[c] = k; n += k; } else stay[c] = k;
  }
  return { n, off, stay };
}

// наименьшее число рейсов: каждый рейс — одна остановка и один цвет
// (так считается вторая звезда; для одноцветного уровня — как раньше)
export function minTripsOf(map, stops, crowd, cap) {
  let trips = 0;
  for (const st of stops) {
    const by = {};
    for (let k = 0; k < crowd; k++) { const c = paxColorAt(map, st, k); by[c] = (by[c] || 0) + 1; }
    for (const n of Object.values(by)) trips += Math.ceil(n / cap);
  }
  return trips;
}

// цвета автобуса в несколько цветов (гараж, «Цветной кузов»): основной цвет рейса и ещё n−1,
// сначала те, кого ещё больше ждёт (уже отвезённые цвета — в конце)
export function tripColors(main, left, cols, n) {
  const lf = left || {}, rest = (cols || []).filter(c => c !== main);
  rest.sort((x, y) => (lf[y] || 0) - (lf[x] || 0));
  return [main, ...rest].slice(0, Math.max(1, n || 1));
}
// мест для пассажиров дополнительных цветов («на полосе»): четверть автобуса за каждый доп. цвет
export const STRIPE_SHARE = 0.25;
export function stripeSeats(cap, n) { return Math.max(1, Math.round(cap * STRIPE_SHARE)) * Math.max(0, (n || 1) - 1); }
// сколько уже едет пассажиров дополнительных цветов
export function stripeLoad(busCols, cargo) {
  let k = 0; for (const c of (busCols || []).slice(1)) k += (cargo || {})[c] || 0;
  return k;
}
// раскраска кузова в несколько цветов: автобус делится поперёк на равные части.
// Нос (справа на картинке) — основной цвет, он нарисован целиком; здесь — части остальных цветов,
// от носа к хвосту: [{ c, from, to }] в долях длины картинки. Рисуются картинкой автобуса этого цвета,
// обрезанной по границам части, поэтому окна, колёса и двери остаются на месте.
// joint — [начало, конец] гофры у гармошки: её в долях не считаем, иначе части секций вышли бы неравными.
export function bandsOf(cols, joint) {
  const n = (cols || []).length;
  if (n < 2) return [];
  const [ja, jb] = joint || [0, 0], gap = jb - ja, len = 1 - gap;
  // граница на k/n длины без гофры; если она почти на гофре — ровно по гофре
  const edge = k => { const x = len * k / n; return gap && Math.abs(x - ja) < 0.05 ? (ja + jb) / 2 : x > ja && gap ? x + gap : x; };
  return cols.slice(1).map((c, i) => ({ c, from: edge(n - 2 - i), to: edge(n - 1 - i) }));
}
// обрезка картинки по части [from, to]; lo и hi — видимый кусок картинки (секция гармошки).
// null — в этом куске части нет
export function bandClip(b, lo = 0, hi = 1) {
  const a = Math.max(b.from, lo), z = Math.min(b.to, hi), pc = x => +(x * 100).toFixed(2) + '%';
  return z - a > 0.001 ? `inset(-20% ${pc(1 - z)} -20% ${pc(a)})` : null;
}
