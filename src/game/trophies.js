// Зал славы: достижения (как трофеи на приставках). Здесь только список и правила,
// без интерфейса: что нужно сделать, какая медаль и сколько монет за неё.
//
// Медали: bronze, silver, gold и одна platinum — «Легенда автопарка» за все остальные.
// Награда монетами — REWARD по медали; платина ещё открывает покраску «Платина» в гараже.
//
// Как устроено: test(ctx) смотрит на сохранения игрока и отвечает, выполнено ли достижение.
// ctx = { best, levels, garage, roads, stats }:
//   best   — рекорды уровней { [уровень]: { stars, trips, timeLeft } } (см. storage/save.js);
//   levels — список уровней из src/levels (n, map.weather, map.night ...);
//   garage — гараж (buses, owned, paints, doors, motor, duo);
//   roads  — дороги между мирами { [id]: { stars, hits } };
//   stats  — счётчики и отметки Зала славы (TROPHY_STATS ниже), их пишет parts/trophies.js.
// progress(ctx) — необязательно: [сколько есть, сколько нужно] для полоски на карточке.
// secret: true — до получения карточка показывает «Секретное достижение».
//
// Как добавить достижение: допишите его в TROPHIES (порядок = порядок в Зале славы).
// Если для него нужен новый счётчик — добавьте его в TROPHY_STATS и считайте в parts/trophies.js.
import { MODELS, UPGRADES, MULTI } from './garage.js';

export const REWARD = { bronze: 50, silver: 150, gold: 400, platinum: 1000 };
export const TIER_NAMES = { bronze: 'Бронза', silver: 'Серебро', gold: 'Золото', platinum: 'Платина' };
// цвета медалей: основной, тёмный край, светлый блик
export const TIER_COLORS = {
  bronze: ['#c98552', '#8f5530', '#f0c09a'],
  silver: ['#b9c0c6', '#7c858d', '#eef2f5'],
  gold: ['#f2c14e', '#c98f1c', '#fff0b8'],
  platinum: ['#9fd6e6', '#4f8ea3', '#eefcff'],
};

// счётчики и отметки, которые копятся между уровнями
export const TROPHY_STATS = {
  pax: 0,          // отвезено пассажиров за всё время
  coins: 0,        // заработано монет за всё время (награды Зала славы не считаются)
  crashes: 0,      // аварий
  streak: 0,       // побед подряд сейчас
  bestStreak: 0,   // лучшая серия побед подряд
  bonus: 0,        // забрано бонусных монет
  allBonus: 0,     // уровней, где забраны все бонусные монеты (не меньше двух)
  minTrips: 0,     // побед ровно за минимум рейсов
  early: 0,        // побед, когда осталось больше половины времени
  close: 0,        // побед, когда осталось 5 секунд или меньше
  noGone: 0,       // побед на уровнях с торопыгами, где никто не ушёл
  fleet: 0,        // больше всего автобусов сразу в выигранном уровне
};

const sum = (o, f) => Object.values(o || {}).reduce((s, x) => s + f(x), 0);
const won = ctx => Object.keys(ctx.best || {}).filter(k => ctx.levels.some(l => String(l.n) === k)).length;
const stars = ctx => sum(ctx.best, b => Math.max(0, Math.min(3, b.stars || 0)));
// три звезды на каком-нибудь уровне, где у карты есть признак f
const threeOn = (ctx, f) => ctx.levels.some(l => f(l.map || {}) && ((ctx.best || {})[l.n] || {}).stars >= 3);
const st = (ctx, k) => +((ctx.stats || {})[k]) || 0;
const count = (have, need) => [Math.min(have, need), need];
const realPaints = gar => (gar.paints || []).filter(p => p !== 'std' && p !== PLATINUM_PAINT).length;
const maxed = gar => [...UPGRADES, MULTI].every(u => (gar[u.id] || 0) >= u.prices.length);
const upgLevels = gar => [...UPGRADES, MULTI].reduce((s, u) => s + Math.min(gar[u.id] || 0, u.prices.length), 0);
const upgTotal = () => [...UPGRADES, MULTI].reduce((s, u) => s + u.prices.length, 0);

export const PLATINUM_PAINT = 'platinum';

export const TROPHIES = [
  // ---- маршруты и звёзды ----
  { id: 'first', tier: 'bronze', name: 'Первая смена', about: 'Пройди первый уровень',
    test: c => !!(c.best || {})[1] },
  { id: 'half', tier: 'silver', name: 'Полпути', about: 'Пройди 5 уровней',
    test: c => won(c) >= 5, progress: c => count(won(c), 5) },
  { id: 'all', tier: 'gold', name: 'Все маршруты', about: 'Пройди все уровни',
    test: c => won(c) >= c.levels.length, progress: c => count(won(c), c.levels.length) },
  { id: 'star3', tier: 'bronze', name: 'Звёздный рейс', about: 'Получи три звезды на любом уровне',
    test: c => sum(c.best, b => (b.stars >= 3 ? 1 : 0)) > 0 },
  { id: 'stars15', tier: 'silver', name: 'Созвездие', about: 'Собери 15 звёзд',
    test: c => stars(c) >= 15, progress: c => count(stars(c), 15) },
  { id: 'stars30', tier: 'gold', name: 'Отличник', about: 'Три звезды на всех уровнях',
    test: c => stars(c) >= c.levels.length * 3, progress: c => count(stars(c), c.levels.length * 3) },
  // ---- пассажиры и мастерство ----
  { id: 'pax100', tier: 'bronze', name: 'Первая сотня', about: 'Отвези 100 пассажиров',
    test: c => st(c, 'pax') >= 100, progress: c => count(st(c, 'pax'), 100) },
  { id: 'pax1000', tier: 'silver', name: 'Народный маршрут', about: 'Отвези 1000 пассажиров',
    test: c => st(c, 'pax') >= 1000, progress: c => count(st(c, 'pax'), 1000) },
  { id: 'minTrips', tier: 'silver', name: 'Ни одного лишнего', about: 'Пройди уровень ровно за минимум рейсов',
    test: c => st(c, 'minTrips') > 0 },
  { id: 'early', tier: 'silver', name: 'Раньше графика', about: 'Пройди уровень, когда осталось больше половины времени',
    test: c => st(c, 'early') > 0 },
  { id: 'noGone', tier: 'silver', name: 'Все дождались', about: 'Пройди уровень с торопыгами так, чтобы никто не ушёл домой',
    test: c => st(c, 'noGone') > 0 },
  { id: 'streak', tier: 'gold', name: 'Без осечек', about: 'Пройди 5 уровней подряд без единого поражения',
    test: c => st(c, 'bestStreak') >= 5, progress: c => count(Math.max(st(c, 'streak'), st(c, 'bestStreak')), 5) },
  // ---- погода ----
  { id: 'rain', tier: 'bronze', name: 'Под дождём', about: 'Три звезды на дождливом уровне',
    test: c => threeOn(c, m => m.weather === 'rain') },
  { id: 'snow', tier: 'bronze', name: 'Снегопад не помеха', about: 'Три звезды на снежном уровне',
    test: c => threeOn(c, m => m.weather === 'snow') },
  { id: 'night', tier: 'silver', name: 'Ночная смена', about: 'Три звезды на ночном уровне',
    test: c => threeOn(c, m => !!m.night) },
  // ---- монеты ----
  { id: 'bonus', tier: 'bronze', name: 'Ловкие пальцы', about: 'Забери бонусную монету на карте',
    test: c => st(c, 'bonus') > 0 },
  { id: 'allBonus', tier: 'silver', name: 'Ни одной мимо', about: 'Забери все бонусные монеты за уровень',
    test: c => st(c, 'allBonus') > 0 },
  { id: 'coins', tier: 'silver', name: 'Копилка', about: 'Заработай 2000 монет за всё время',
    test: c => st(c, 'coins') >= 2000, progress: c => count(st(c, 'coins'), 2000) },
  // ---- гараж ----
  { id: 'buy', tier: 'bronze', name: 'Пополнение', about: 'Купи автобус в гараже',
    test: c => (c.garage.buses || []).length >= 2 },
  { id: 'paint', tier: 'bronze', name: 'Новый образ', about: 'Купи покраску для автобуса',
    test: c => realPaints(c.garage) > 0 },
  { id: 'tuning', tier: 'silver', name: 'Тюнинг', about: 'Прокачай все улучшения в гараже до предела',
    test: c => maxed(c.garage), progress: c => count(upgLevels(c.garage), upgTotal()) },
  { id: 'models', tier: 'gold', name: 'Коллекционер', about: 'Собери все модели автобусов',
    test: c => MODELS.every(m => (c.garage.owned || []).includes(m.id)),
    progress: c => count(MODELS.filter(m => (c.garage.owned || []).includes(m.id)).length, MODELS.length) },
  { id: 'fleet2', tier: 'bronze', name: 'Вдвоём веселее', about: 'Пройди уровень двумя автобусами сразу',
    test: c => st(c, 'fleet') >= 2 },
  { id: 'fleet4', tier: 'gold', name: 'Весь автопарк', about: 'Пройди уровень четырьмя автобусами сразу',
    test: c => st(c, 'fleet') >= 4, progress: c => count(Math.max(1, st(c, 'fleet')), 4) },
  // ---- карта мира ----
  { id: 'road', tier: 'bronze', name: 'Дальняя дорога', about: 'Доедь по дороге в другой мир',
    test: c => Object.keys(c.roads || {}).length > 0 },
  { id: 'roadClean', tier: 'silver', name: 'Без царапин', about: 'Доедь по дороге в другой мир, ни во что не врезавшись',
    test: c => Object.values(c.roads || {}).some(r => r.hits === 0) },
  // ---- секретные ----
  { id: 'oops', tier: 'bronze', name: 'Ой!', about: 'Попади в аварию', secret: true,
    test: c => st(c, 'crashes') > 0 },
  { id: 'close', tier: 'silver', name: 'Впритык', about: 'Пройди уровень, когда на часах 5 секунд или меньше', secret: true,
    test: c => st(c, 'close') > 0 },
  // ---- платина: все остальные ----
  { id: 'platinum', tier: 'platinum', name: 'Легенда автопарка', about: 'Получи все остальные достижения. Награда — покраска «Платина»',
    test: (c, got) => TROPHIES.every(t => t.id === 'platinum' || (got || {})[t.id]),
    progress: (c, got) => count(TROPHIES.filter(t => t.id !== 'platinum' && (got || {})[t.id]).length, TROPHIES.length - 1) },
];

export function trophyOf(id) { return TROPHIES.find(t => t.id === id) || null; }

// какие достижения выполнены сейчас, но ещё не получены (got — уже полученные { id: время })
// платина проверяется последней: она зависит от остальных
export function newlyEarned(ctx, got) {
  const have = { ...(got || {}) }, out = [];
  for (const t of TROPHIES) {
    if (have[t.id] || t.id === 'platinum') continue;
    if (t.test(ctx, have)) { have[t.id] = 1; out.push(t.id); }
  }
  const p = trophyOf('platinum');
  if (!have.platinum && p.test(ctx, have)) out.push('platinum');
  return out;
}

// отметки за пройденный уровень (рисует итог победы или поражения в stats)
// run = { win, crash, delivered, trips, minTrips, timeLeft, limit, hurry, gone, bonusGot, bonusShown, buses }
export function statsAfterRun(stats, run) {
  const s = { ...TROPHY_STATS, ...(stats || {}) };
  s.pax += Math.max(0, run.delivered || 0);
  s.bonus += Math.max(0, run.bonusGot || 0);
  if (run.crash) s.crashes += 1;
  if (!run.win) { s.streak = 0; return s; }
  s.streak += 1;
  s.bestStreak = Math.max(s.bestStreak, s.streak);
  if (run.bonusShown >= 2 && run.bonusGot >= run.bonusShown) s.allBonus += 1;
  if (run.trips <= run.minTrips) s.minTrips += 1;
  if (run.timeLeft > run.limit / 2) s.early += 1;
  if (run.timeLeft <= 5) s.close += 1;
  if (run.hurry && !(run.gone > 0)) s.noGone += 1;
  s.fleet = Math.max(s.fleet, run.buses || 1);
  return s;
}
