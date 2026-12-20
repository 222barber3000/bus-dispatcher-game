// Подсказка «Добавить игру на экран Домой». С экрана «Домой» игра открывается как приложение:
// на весь экран и без панелей браузера (manifest.webmanifest и метатеги в index.html).
//
// Android (Chrome, Samsung, Edge) сам умеет ставить игру: браузер присылает событие
// beforeinstallprompt, и по кнопке «Установить» мы показываем его окно установки.
// Safari на iPhone и iPad такого окна не даёт, поэтому там рассказываем, куда нажать.
//
// Файл подключается в main.jsx до загрузки игры: событие может прийти, пока идёт прелоадер.
import { loadInstallClosed, saveInstallClosed } from '../../storage/save.js';

const win = typeof window !== 'undefined' ? window : null;
const nav = typeof navigator !== 'undefined' ? navigator : null;
const ua = nav?.userAgent || '';

// iPad с iPadOS 13+ представляется как Mac, но у Mac нет сенсорного экрана
export const isIOS = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && (nav?.maxTouchPoints || 0) > 1);
export const isAndroid = /Android/.test(ua);

// Открыта ли игра с экрана «Домой». Проверяем сразу при загрузке страницы, до первого касания:
// потом обычный полный экран (fullscreen.js) тоже подходит под display-mode: fullscreen.
const mm = q => !!win?.matchMedia?.(q).matches;
const standalone = !!nav?.standalone || mm('(display-mode: standalone)') || mm('(display-mode: fullscreen)');

// ?install-hint в адресе показывает подсказку всегда (для проверки на компьютере и в автотестах)
const forced = !!win && /[?&]install-hint\b/.test(win.location.search);
const forcedOs = forced ? (win.location.search.match(/install-hint=(ios|android)/) || [])[1] : null;

// сколько раз показываем, если игрок закрывает подсказку: не надоедаем
const MAX_SHOWS = 3;

let promptEvent = null;
let installed = false;
const subs = new Set();
const ping = () => subs.forEach(f => f());
export const subscribe = f => { subs.add(f); return () => subs.delete(f); };

if (win) {
  win.addEventListener('beforeinstallprompt', e => {
    e.preventDefault(); // своё окно браузера не показываем сразу: позовём его по кнопке
    promptEvent = e;
    ping();
  });
  win.addEventListener('appinstalled', () => { installed = true; promptEvent = null; ping(); });
}

// Что показать: 'prompt' — кнопка «Установить», 'ios' или 'android' — инструкция, null — ничего.
export function installKind() {
  if (forcedOs) return forcedOs;
  if (installed || (standalone && !forced)) return null;
  if (promptEvent) return 'prompt';
  if (isIOS) return 'ios';
  if (isAndroid) return 'android';
  return null;
}

// Показывать ли подсказку после загрузки: только на телефонах и планшетах, не в автотестах
// и не больше MAX_SHOWS раз.
export function shouldShowInstall() {
  if (forced) return true;
  if (!win || nav?.webdriver) return false;
  if (!mm('(pointer: coarse)')) return false;
  if (loadInstallClosed() >= MAX_SHOWS) return false;
  return true;
}

export function closeInstall() {
  saveInstallClosed(loadInstallClosed() + 1);
}

// Окно установки браузера. true — игрок согласился.
export async function runInstallPrompt() {
  const e = promptEvent;
  if (!e) return false;
  promptEvent = null; // одно событие можно показать только один раз
  try {
    await e.prompt();
    const choice = await e.userChoice;
    if (choice?.outcome === 'accepted') { installed = true; return true; }
  } catch (err) { /* браузер отказал — не страшно */ }
  ping();
  return false;
}
