// Всё, что игра хранит в браузере (localStorage). Если хранилище недоступно
// (например, приватный режим), функции не падают, а возвращают значения по умолчанию.
const KEYS = {
  coins: 'busdisp.coins',
  unlocked: 'busdisp.unlocked',
  best: 'busdisp.best',
  opts: 'busdisp.opts',
  tips: 'busdisp.tips',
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
