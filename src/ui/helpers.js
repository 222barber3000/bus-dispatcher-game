// Помощники для разметки (повторяют поведение старого шаблона Claude Design).

// Текст: undefined, null и true/false не выводятся.
export const show = v => (v === undefined || v === null || typeof v === 'boolean' ? null : String(v));
// Подстановка в строку: undefined и null дают пустую строку.
export const str = v => (v ?? '');
// Кнопка для мыши, пальца и клавиатуры: <div className="btn" {...press(g?.onPlay)}>.
// Tab переходит на неё, Enter и Пробел нажимают. Нет действия — обычный блок, Tab его пропускает.
// Кнопки поверх идущего уровня (панель, стрелки) так не делаем: там Пробел — это пауза.
export const press = fn => (fn ? {
  onClick: fn, role: 'button', tabIndex: 0,
  onKeyDown: e => {
    if (e.target !== e.currentTarget || e.repeat || (e.key !== 'Enter' && e.key !== ' ')) return;
    e.preventDefault();   // и общие клавиши игры (parts/menus.js) это нажатие уже не трогают
    fn(e);
  },
} : {});
// Экран, поверх которого открыт другой: Tab не попадает на закрытые кнопки.
export const covered = on => (on ? { inert: '' } : {});
// Список для цикла: не массив — пустой список.
export const each = v => (Array.isArray(v) ? v : []);
