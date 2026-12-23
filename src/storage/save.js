// Всё, что игра хранит в браузере (localStorage). Если хранилище недоступно
// (например, приватный режим), функции не падают, а возвращают значения по умолчанию.
const KEYS = {
  coins: 'busdisp.coins',
  unlocked: 'busdisp.unlocked',
  best: 'busdisp.best',
  opts: 'busdisp.opts',
  tips: 'busdisp.tips',
  garage: 'busdisp.garage',
  audio: 'busdisp.audio',
  roads: 'busdisp.roads',
  worlds: 'busdisp.worlds',
  install: 'busdisp.install',
  level: 'busdisp.level',
  trophies: 'busdisp.trophies',
  difficulty: 'busdisp.difficulty',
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

// Уровень, на котором игрок остановился: после перезагрузки игра открывается на нём.
export function loadLevel() { return Math.max(1, Math.floor(+read(KEYS.level) || 1)); }
export function saveLevel(n) { write(KEYS.level, String(n)); }

// Лучшие результаты: { [уровень]: { stars, trips, timeLeft } }.
// У каждой сложности свои рекорды; у «Любителя» (amateur) — под старым ключом, как до появления сложностей.
const bestKey = diff => (!diff || diff === 'amateur' ? KEYS.best : KEYS.best + '.' + diff);
export function loadBest(diff) { return readJSON(bestKey(diff), {}); }
export function saveBest(all, diff) { write(bestKey(diff), JSON.stringify(all)); }

// Выбранная сложность (см. game/difficulty.js); null — игрок ещё не выбирал.
export function loadDifficulty() { return read(KEYS.difficulty); }
export function saveDifficulty(id) { write(KEYS.difficulty, id); }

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
  // парк: до появления парка каждая купленная модель — один автобус
  if (defaults.buses) {
    const list = Array.isArray(saved.buses) ? saved.buses.filter(x => typeof x === 'string') : out.owned;
    out.buses = list.length ? list : [...defaults.buses];
    out.owned = [...new Set([...out.owned, ...out.buses])];
    out.crew = Array.isArray(saved.crew) ? [...new Set(saved.crew.filter(i => Number.isInteger(i) && i >= 0 && i < out.buses.length))] : [];
  }
  if (defaults.paints) {
    out.paints = [...defaults.paints];
    if (Array.isArray(saved.paints)) out.paints = [...new Set([...defaults.paints, ...saved.paints.filter(x => typeof x === 'string')])];
    if (typeof saved.paint === 'string' && out.paints.includes(saved.paint)) out.paint = saved.paint;
  }
  for (const k of Object.keys(defaults)) if (typeof defaults[k] === 'number' && Number.isFinite(saved[k])) out[k] = Math.max(0, Math.floor(saved[k]));
  return out;
}
export function saveGarage(gar) { write(KEYS.garage, JSON.stringify(gar)); }

// Громкость: { music, sfx } от 0 до 1 и muted («выключить всё»).
// Если громкость ещё не сохраняли, учитываем старые переключатели «Звук» и «Музыка» из настроек.
export function loadAudio(defaults) {
  const out = { ...defaults };
  const saved = readJSON(KEYS.audio, null);
  if (saved) {
    for (const k of ['music', 'sfx']) if (Number.isFinite(saved[k])) out[k] = Math.max(0, Math.min(1, saved[k]));
    if (typeof saved.muted === 'boolean') out.muted = saved.muted;
    return out;
  }
  const opts = readJSON(KEYS.opts, {});
  if (opts.sound === false) out.muted = true;
  if (opts.music === false) out.music = 0;
  return out;
}
export function saveAudio(a) { write(KEYS.audio, JSON.stringify({ music: a.music, sfx: a.sfx, muted: a.muted })); }

// Дороги между мирами: лучший результат { stars, hits } по id дороги.
export function loadRoads() {
  const saved = readJSON(KEYS.roads, {}), out = {};
  for (const [k, v] of Object.entries(saved || {})) if (v && Number.isFinite(v.stars)) out[k] = { stars: Math.max(1, Math.min(3, v.stars)), hits: Math.max(0, +v.hits || 0) };
  return out;
}
export function saveRoads(all) { write(KEYS.roads, JSON.stringify(all)); }

// Миры, открытые поездкой по дороге (тест-драйвом): список id миров.
export function loadWorlds() {
  const saved = readJSON(KEYS.worlds, []);
  return Array.isArray(saved) ? [...new Set(saved.filter(x => typeof x === 'string'))] : [];
}
export function saveWorlds(ids) { write(KEYS.worlds, JSON.stringify(ids)); }

// Зал славы: { got: { [id]: время получения }, seen: [id, ...] — уже показаны в Зале славы,
// stats: счётчики (см. TROPHY_STATS в game/trophies.js) }. Неизвестные и испорченные значения отбрасываются.
export function loadTrophies(statDefaults) {
  const saved = readJSON(KEYS.trophies, {}), got = {}, stats = { ...statDefaults };
  for (const [k, v] of Object.entries(saved.got || {})) if (Number.isFinite(v)) got[k] = v;
  for (const k of Object.keys(stats)) if (Number.isFinite((saved.stats || {})[k])) stats[k] = Math.max(0, Math.floor(saved.stats[k]));
  const seen = Array.isArray(saved.seen) ? saved.seen.filter(x => typeof x === 'string' && got[x]) : [];
  return { got, seen, stats };
}
export function saveTrophies(t) { write(KEYS.trophies, JSON.stringify({ got: t.got, seen: t.seen, stats: t.stats })); }

// Подсказка «Добавить на экран Домой»: сколько раз игрок её уже закрыл.
export function loadInstallClosed() { return Math.max(0, Math.floor(+read(KEYS.install) || 0)); }
export function saveInstallClosed(n) { write(KEYS.install, String(n)); }

// Просим браузер не стирать сохранения сам (Safari на iPhone чистит данные сайта, если в игру
// долго не заходили). Chrome и Safari решают молча; Firefox показал бы окно с вопросом — его пропускаем.
export function keepSaves() {
  try {
    if (typeof navigator === 'undefined' || !navigator.storage || !navigator.storage.persist) return;
    if (/firefox/i.test(navigator.userAgent || '')) return;
    navigator.storage.persisted().then(on => { if (!on) return navigator.storage.persist(); }).catch(() => {});
  } catch (e) {}
}
