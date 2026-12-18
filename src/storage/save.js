// Всё, что игра хранит в браузере (localStorage). Если хранилище недоступно
// (например, приватный режим), функции не падают, а возвращают значения по умолчанию.
const KEYS = {
  coins: 'busdisp.coins',
  unlocked: 'busdisp.unlocked',
  best: 'busdisp.best',
  opts: 'busdisp.opts',
  tips: 'busdisp.tips',
  garage: 'busdisp.garage',
};

function read(key) {
  try { return localStorage.getItem(key); } catch (e) { return null; }
}
function write(key, value) {
  try { localStorage.setItem(key, value); } catch (e) {}
}
function readJSON(key, fallback) {
  try { return JSON.parse(read(key) || 'null') || fallback; } catch (e) { return fallback; }
}

// Монеты, накопленные за все уровни.
export function loadCoins() { return +read(KEYS.coins) || 0; }
export function saveCoins(n) { write(KEYS.coins, String(n)); }

// Сколько уровней открыто (не меньше 1).
export function loadUnlocked() { return Math.max(1, Math.floor(+read(KEYS.unlocked) || 1)); }
export function saveUnlocked(n) { write(KEYS.unlocked, String(n)); }

// Лучшие результаты: { [уровень]: { stars, trips, timeLeft } }.
export function loadBest() { return readJSON(KEYS.best, {}); }
export function saveBest(all) { write(KEYS.best, JSON.stringify(all)); }

// Настройки: берём только известные ключи с булевыми значениями, остальное — из defaults.
export function loadOpts(defaults) {
  const out = { ...defaults };
  const saved = readJSON(KEYS.opts, {});
  for (const k of Object.keys(out)) if (typeof saved[k] === 'boolean') out[k] = saved[k];
  return out;
}
export function saveOpts(opts) { write(KEYS.opts, JSON.stringify(opts)); }

// Подсказки обучения, которые игрок уже видел.
export function isTipSeen(k) { return !!readJSON(KEYS.tips, {})[k]; }
export function markTipSeen(k) {
  const o = readJSON(KEYS.tips, {});
  o[k] = 1;
  write(KEYS.tips, JSON.stringify(o));
}

// Гараж: купленные модели и раскраски, выбранные модель и раскраска, уровни улучшений.
export function loadGarage(defaults) {
  const saved = readJSON(KEYS.garage, {});
  const out = { ...defaults, owned: [...defaults.owned] };
  if (Array.isArray(saved.owned)) out.owned = [...new Set([...defaults.owned, ...saved.owned.filter(x => typeof x === 'string')])];
  if (typeof saved.model === 'string' && out.owned.includes(saved.model)) out.model = saved.model;
  if (defaults.paints) {
    out.paints = [...defaults.paints];
    if (Array.isArray(saved.paints)) out.paints = [...new Set([...defaults.paints, ...saved.paints.filter(x => typeof x === 'string')])];
    if (typeof saved.paint === 'string' && out.paints.includes(saved.paint)) out.paint = saved.paint;
  }
  for (const k of Object.keys(defaults)) if (typeof defaults[k] === 'number' && Number.isFinite(saved[k])) out[k] = Math.max(0, Math.floor(saved[k]));
  return out;
}
export function saveGarage(gar) { write(KEYS.garage, JSON.stringify(gar)); }
