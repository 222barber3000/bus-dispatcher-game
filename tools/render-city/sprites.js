// Спрайты: автобусы и машины со всех сторон, люди.
// Лист автобуса — 8 кадров в ряд по CELL px: 36 кадров через 10° (0 — вправо, дальше по часовой стрелке),
// потом 4 кадра с открытыми дверями (0, 90, 180, 270°). Точка автобуса на земле — середина кадра, ниже на DROP px.
// Размеры повторены в src/game/busSprite.js.
import * as M from './models.js';
import { shoot } from './render.js';

const CELL = 72, COLS = 8, DROP = 4;
const COLORS = ['yellow', 'red', 'blue', 'green'], MODELS = ['city', 'van', 'mini', 'dd'];
window.sprites = {
  bus(model, col, SC, N) {
    M.reset(1);
    for (let i = 0; i < 40; i++) M.bus((i % COLS + 0.5) * CELL, (Math.floor(i / COLS) + 0.5) * CELL + DROP, i < 36 ? i * 10 : (i - 36) * 90, model, col, i >= 36);
    return shoot({ W: CELL * COLS, H: CELL * 5, SC, N }).map;
  },
  // значки автобусов сбоку для панели и гаража: по строке на модель, по столбцу на цвет, клетка 80×40
  icons(SC, N) {
    M.reset(1);
    COLORS.forEach((c, i) => { const x = i * 80 + 40; MODELS.forEach((m, j) => M.bus(x, j * 40 + 26, 0, m, c)); const y = 4 * 40 + 26; M.bus(x + 16.7, y, 0, 'longf', c); M.bus(x - 19.3, y, 0, 'longr', c); M.bellows(x - 2.7, y, 5.3); });
    return shoot({ W: 320, H: 200, SC, N }).map;
  },
  // машины: строка — модель и цвет, 4 кадра 36×36: вправо, вниз, влево, вверх
  cars(SC, N) {
    M.reset(1); const models = Object.keys(M.CARS), cols = ['red', 'blue', 'white', 'yellow', 'green'];
    models.forEach((m, j) => cols.forEach((c, i) => { for (let k = 0; k < 4; k++) M.car((i * 4 + k + 0.5) * 36, (j + 0.5) * 36 + 2, k * 90, c, m); }));
    return shoot({ W: 720, H: 288, SC, N }).map;
  },
  // люди: 5 цветов, во втором ряду пожилые; кадр 12×16, ноги в точке (6, 14.5)
  men(SC, N) { M.reset(4); ['yellow', 'red', 'blue', 'green', 'purple'].forEach((c, i) => { M.man(i * 24 + 6, 14.5, c, false); M.man(i * 24 + 6, 38.5, c, true); }); return shoot({ W: 120, H: 48, SC, N }).map; },
  // прохожие: три приглушённых цвета в ряд, кадр как у пассажиров
  folk(SC, N) { M.reset(4); Object.keys(M.FOLK).forEach((c, i) => M.man(i * 24 + 6, 14.5, c, false)); return shoot({ W: 72, H: 24, SC, N }).map; }
};
