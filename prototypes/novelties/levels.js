// Три пробных уровня. Карты взяты из игры (уровни 5, 6 и 4), сверху добавлено только новое правило.
import level4 from '../../src/levels/level4.js';
import level5 from '../../src/levels/level5.js';
import level6 from '../../src/levels/level6.js';

const clone = o => JSON.parse(JSON.stringify(o));
const make = (base, n, over, edit) => { const L = { ...clone(base), n, ...over }; delete L.map.tip; L.map.traits = { old: 0.1 }; edit(L.map); return L; };

// 11. Час пик: на одну остановку выходит толпа одного цвета
const rush = make(level5, 11, { name: 'Час пик', crowd: 20, seconds: 200, buses: 3 }, m => {
  m.spawn.pathCap = 11;
  const long = { b: [[287, 349], [60, 349]], c: [[448, 237], [462, 237], [462, 272], [600, 272]] };
  for (const st of ['b', 'c']) { m.spawn[st].pathQ = long[st]; for (const h of m.spawn[st].houses) h.pathQ = long[st]; }
  m.rush = [
    { stop: 'c', color: 'red', at: 10, dur: 32 },
    { stop: 'b', color: 'blue', at: 60, dur: 32 },
    { stop: 'c', color: 'yellow', at: 110, dur: 32 },
  ];
});

// 12. Ремонт дороги: закрыт то верхний, то нижний проезд за Складской
const works = make(level6, 12, { name: 'Ремонт дороги', crowd: 19, seconds: 220, buses: 2 }, m => {
  delete m.weather;
  m.cars = m.cars.filter(c => c.x !== 468.5 && c.x !== 487.5);   // по улице, которую чинят, машины не ездят
  const R = m.grid.routes;
  // объезды: к жёлтой конечной через Заводскую и к красной через верхнюю улицу
  R.leftR = [['IN', -1, 1], ['j1', 3, 1], [3, 3], ['b', 5.5, 3], ['j2', 7.5, 3], [8, 3], [8, 5], ['d', 10.5, 5], ['F', 12.5, 5], [13, 5], [13, 1], ['OUT', 15.5, 1]];
  R.downU = [['IN', -1, 1], ['j1', 3, 1], [3, 3], ['b', 5.5, 3], ['j2', 7.5, 3], [8, 3], [8, 1], ['d', 10.5, 1], ['F', 12.5, 1], [13, 1], ['OUT', 13, -1.5]];
  m.grid.bays[1].route.push('leftR', 'downU'); m.grid.bays[2].route.push('leftR');
  m.terminals[0].routes.push('leftR'); m.terminals[1].routes.push('downU'); m.terminals[1].sign = [811, 204];
  m.exitForks.F.downLeft = { opts: { U: 'downLeft', D: 'leftD', E: 'leftR' }, btn: { U: [728, 238], D: [744, 340], E: [764, 238] } };
  m.exitForks.F.down = { opts: { S: 'down', D: 'downD', U: 'downU' }, btn: { S: [792, 69], D: [744, 117], U: [744, 22] } };
  m.works = {
    // sites: где чинят (середина участка), какой поворот закрыт на развилке, какой выезд — объезд
    sites: { top: { at: [478, 139], pick: 'straight', routes: ['down', 'downD', 'downU'], detour: 'E', line: [[478, 206], [478, 307], [758, 307], [758, 83], [836, 83]] },
      low: { at: [478, 251], pick: 'left', routes: ['downLeft', 'leftD', 'leftR'], detour: 'U', line: [[478, 184], [478, 83], [758, 83], [758, 8]] } },
    plan: [{ site: 'top', at: 6, dur: 32 }, { site: 'low', at: 46, dur: 30 }, { site: 'top', at: 86, dur: 32 }, { site: 'low', at: 128, dur: 30 }],
  };
});

// 13. Своя остановка: фиолетовые едут не на конечную, а до Рынка
const guests = make(level4, 13, { name: 'Мне до рынка', crowd: 18, seconds: 215, buses: 2 }, m => {
  delete m.grid.strollers;   // фиолетовые прохожие путались бы с пассажирами
  m.colors.b = ['yellow', 'purple', 'yellow'];
  m.grid.routes.leftR = [['IN', -1, 5], ['j1', 2.5, 5], ['b', 5.3, 5], ['j2', 7.5, 5], [8, 5], [8, 3], ['d', 10.7, 3], ['F', 12.5, 3], [13, 3], [13, 5], ['OUT', 15.5, 5]];
  m.grid.bays[1].route.push('leftR'); m.grid.bays[2].route.push('leftR');
  m.terminals[1].routes.push('leftR');
  m.exitForks.F.downLeft = { opts: { U: 'downLeft', D: 'leftD', E: 'leftR' }, btn: { U: [744, 134], D: [728, 228], E: [764, 228] } };
  m.guests = { color: 'purple', from: 'b', to: 'c', node: 'd', tip: 30, goal: [694, 279] };
});

export const DEMOS = { rush, works, guests };
