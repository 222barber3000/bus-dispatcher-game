// Полный экран. Браузеры разрешают его только в ответ на нажатие игрока, поэтому сам по себе
// он при открытии страницы включиться не может: включаем его при первом касании или клике
// (на заставке, на прелоадере — где угодно), и это касание дальше работает как обычно.
//
// Если игрок сам вышел из полного экрана (Esc, кнопка «Свернуть», жест браузера), больше не
// навязываем его до кнопки «На весь экран». А если полный экран снял телефон, когда игрок
// свернул игру или ему позвонили, следующее касание после возвращения снова его включит.
//
// Safari на iPhone полного экрана для страниц не умеет вовсе. Там игра открывается на весь
// экран, если добавить её на экран «Домой» (manifest.webmanifest и метатеги в index.html).

const doc = typeof document !== 'undefined' ? document : null;
export const canFull = () => !!doc && !!(doc.fullscreenEnabled || doc.webkitFullscreenEnabled);
export const isFull = () => !!doc && !!(doc.fullscreenElement || doc.webkitFullscreenElement);

let autoOn = true;     // включать ли полный экран при следующем касании
let exitedAt = -1e9;   // когда вышли из полного экрана (чтобы понять, свернули ли игру)
let wasFull = false;

// onFail — если браузер отказал (например, не счёл это событие нажатием)
function enter(onFail) {
  const el = doc.documentElement;
  const req = el.requestFullscreen || el.webkitRequestFullscreen;
  if (!req) return;
  let p;
  try { p = req.call(el, { navigationUI: 'hide' }); } catch (e) { onFail?.(); return; }
  Promise.resolve(p).then(
    // поворот закрепляется только в полноэкранном режиме и не везде; ошибки не важны
    () => { screen.orientation?.lock?.('landscape')?.catch?.(() => {}); },
    () => onFail?.());
}

export function toggleFullscreen() {
  if (!doc) return;
  if (isFull()) {
    autoOn = false;
    (doc.exitFullscreen || doc.webkitExitFullscreen)?.call(doc);
  } else {
    autoOn = true;
    enter();
  }
}

if (doc && typeof window !== 'undefined' && !navigator.webdriver) {
  // touchend и click, а не pointerdown: iPad и часть телефонов считают нажатием только
  // отпускание пальца. Escape не нажатие для этого (и им как раз выходят из полного экрана).
  const tap = e => {
    if (!autoOn || isFull() || !canFull() || doc.hidden) return;
    if (e.type === 'keydown' && e.key === 'Escape') return;
    // кнопка «На весь экран» / «Свернуть» сама решает, что делать
    if (e.target?.closest?.('[data-fullscreen-button]')) return;
    // одна попытка: pointerup и click от одного касания не должны включать дважды;
    // если браузер отказал, попробуем на следующем событии
    autoOn = false;
    enter(() => { autoOn = true; });
  };
  for (const ev of ['pointerup', 'touchend', 'click', 'keydown'])
    window.addEventListener(ev, tap, { capture: true, passive: true });

  const change = () => {
    const now = isFull();
    if (wasFull && !now) exitedAt = performance.now();
    wasFull = now;
  };
  doc.addEventListener('fullscreenchange', change);
  doc.addEventListener('webkitfullscreenchange', change);

  doc.addEventListener('visibilitychange', () => {
    // игру свернули, будучи в полном экране (или телефон снял его прямо перед этим) —
    // после возвращения первое касание снова развернёт игру
    if (doc.hidden && (isFull() || performance.now() - exitedAt < 1500)) autoOn = true;
  });
}
