// Помощники для разметки (повторяют поведение старого шаблона Claude Design).

// Текст: undefined, null и true/false не выводятся.
export const show = v => (v === undefined || v === null || typeof v === 'boolean' ? null : String(v));
// Подстановка в строку: undefined и null дают пустую строку.
export const str = v => (v ?? '');
// Список для цикла: не массив — пустой список.
export const each = v => (Array.isArray(v) ? v : []);
