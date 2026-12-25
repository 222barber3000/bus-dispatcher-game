// Гараж: модели автобуса и улучшения. Цены и числа можно менять здесь, игра подхватит сама.
// seats — сколько мест добавить к базовым 8 (число мест должно остаться чётным),
// speed — множитель скорости, len — длина кузова относительно обычного автобуса,
// board — скорость посадки (0.8 — посадка на 25% дольше).
// Порядок в списке — порядок на витрине гаража (от маленького к большому).
// side — картинка сбоку для витрины, sideW — её ширина относительно «Городского».
// Картинки моделей рисует tools/render-city (coach.js — сами автобусы, pack-hero.py — вырезка и размеры в heroArt.js).
// unlock — номер уровня, который надо пройти, чтобы модель можно было купить (до этого в гараже замок).
// Меняя картинку, давайте файлу новое имя (например long-v4.webp): иначе браузер может показывать старую из кэша.
import { HERO } from './heroArt.js';

export const MODELS = [
  { id: 'van', unlock: 2, name: 'Шаттл', seats: -4, speed: 1.35, len: 0.7, board: 1, price: 300, isNew: true,
    side: 'art/garage/van-v3.webp', sideW: HERO.bus.van.w,
    about: '4 места, самый быстрый и короткий: проскакивает перекрёсток первым.' },
  { id: 'mini', unlock: 3, name: 'Мини', seats: -2, speed: 1.2, len: 0.85, board: 1, price: 500,
    side: 'art/garage/mini-v3.webp', sideW: HERO.bus.mini.w,
    about: '6 мест, но на 20% быстрее и короче: легче проскочить перекрёсток.' },
  { id: 'city', name: 'Городской', seats: 0, speed: 1, len: 1, board: 1, price: 0,
    side: 'art/garage/city-v3.webp', sideW: 1,
    about: 'Обычный автобус: 8 мест, средняя скорость.' },
  { id: 'long', unlock: 5, name: 'Гармошка', seats: 4, speed: 0.85, len: 1.35, board: 1, price: 1500,
    side: 'art/garage/long-v3.webp', sideW: HERO.bus.long.w,
    about: '12 мест, но на 15% медленнее и длиннее: дольше занимает перекрёсток.' },
  { id: 'dd', unlock: 7, name: 'Двухэтажный', seats: 8, speed: 0.8, len: 1.1, board: 0.8, price: 3000, isNew: true,
    side: 'art/garage/dd-v3.webp', sideW: HERO.bus.dd.w,
    about: '16 мест, но медленный и посадка на 25% дольше. Короче «Гармошки».' },
];

// Улучшения: prices — цена каждого следующего уровня.
export const UPGRADES = [
  { id: 'doors', name: 'Быстрые двери', prices: [300, 900],
    about: 'Пассажиры садятся быстрее: −15% времени за каждый уровень.' },
  { id: 'motor', name: 'Мотор', prices: [800],
    about: 'Автобус едет на 10% быстрее (любая модель).' },
];

// Цветной кузов: перекраска в несколько цветов. Работает только на цветных уровнях:
// автобус в N цветах берёт пассажиров каждого из них. prices — цена каждого следующего цвета.
export const MULTI = { id: 'duo', name: 'Цветной кузов', prices: [900, 2400],
  about: 'На цветных уровнях — кузов делится поровну между цветами, автобус берёт пассажиров каждого на любые места. Пассажиры добавленных цветов выходят на любой конечной.' };
// сколько цветов у автобуса при уровне улучшения lvl
export function multiCount(lvl) { return 1 + Math.max(0, Math.min(MULTI.prices.length, lvl || 0)); }

export const DOORS_STEP = 0.15;
export const MOTOR_BOOST = 0.1;
export const BASE_LEN = 34;

// Покраска: внешний вид автобуса на уровнях без цветового правила (где цвет автобуса ничего не значит).
// filter — CSS-фильтр картинки автобуса, overlay — рисунок поверх кузова (по форме автобуса).
// Рисунок кладётся на крышу между задним и лобовым стеклом (BODY), стёкла и колёса не закрывает.
const BODY = ' 16% 0/66% 100% no-repeat';
export const PAINTS = [
  { id: 'std', name: 'Заводская', price: 0, filter: 'none', overlay: null },
  { id: 'stripes', name: 'Полосы', price: 200, filter: 'none',
    overlay: 'linear-gradient(to bottom,transparent 32%,rgba(214,52,44,.92) 32% 44%,rgba(255,255,255,.92) 44% 56%,rgba(214,52,44,.92) 56% 68%,transparent 68%)' + BODY },
  { id: 'retro', name: 'Ретро', price: 300, filter: 'hue-rotate(130deg) saturate(.45) brightness(.92)',
    overlay: 'linear-gradient(to bottom,transparent 26%,rgba(246,236,206,.95) 26% 74%,transparent 74%)' + BODY },
  { id: 'night', name: 'Ночной', price: 400, filter: 'hue-rotate(195deg) saturate(1.5) brightness(.6)',
    overlay: 'linear-gradient(to bottom,transparent 46%,rgba(120,230,255,.95) 46% 54%,transparent 54%)' + BODY },
  { id: 'party', name: 'Праздничный', price: 600, filter: 'hue-rotate(-42deg) saturate(1.35)',
    overlay: 'repeating-linear-gradient(90deg,#ffe86e 0 9%,#6ee1ff 9% 18%,#ff8fd0 18% 27%,#9dff7a 27% 36%) 16% 50%/66% 30% no-repeat' },
  // не продаётся: награда за платину в Зале славы (см. trophies.js); в гараже видна, только когда получена
  { id: 'platinum', name: 'Платина', price: 0, trophy: true, filter: 'grayscale(1) brightness(1.28) contrast(1.05)',
    overlay: 'linear-gradient(to bottom,transparent 38%,rgba(159,214,230,.95) 38% 46%,rgba(255,255,255,.95) 46% 54%,rgba(159,214,230,.95) 54% 62%,transparent 62%)' + BODY },
];
export function paintOf(id) { return PAINTS.find(p => p.id === id) || PAINTS[0]; }

// Парк: сколько автобусов куплено, столько их и может ехать по уровню одновременно
// (но не больше, чем разрешает уровень, — buses в описании уровня). Можно покупать несколько
// одинаковых. Цена автобуса = цена модели + место в парке: FLEET_FEE[k] — за (k+2)-й автобус,
// дальше — последнее число. FLEET_MAX — сколько всего автобусов помещается в гараж.
export const FLEET_FEE = [600, 1200, 2000, 3000];
export const FLEET_MAX = 10;
export function fleetFee(have) { return FLEET_FEE[Math.min(Math.max(0, have - 1), FLEET_FEE.length - 1)]; }

// buses — все купленные автобусы по порядку покупки (модели могут повторяться);
// crew — номера автобусов из buses, которых игрок последний раз взял на уровень;
// owned — купленные модели (без повторов), model — последняя купленная (её видно на карте мира).
export const DEFAULT_GARAGE = { owned: ['city'], buses: ['city'], crew: [], model: 'city', doors: 0, motor: 0, duo: 0, paints: ['std'], paint: 'std' };

// закрыта ли модель замком: уровень m.unlock ещё не пройден (unlocked — сколько уровней открыто)
export function modelLocked(m, unlocked) { return !!m.unlock && (unlocked || 1) <= m.unlock; }
// модели, которые открываются за прохождение уровня lv
export function modelsOpenedBy(lv) { return MODELS.filter(m => m.unlock === lv); }

export function modelOf(id) { return MODELS.find(m => m.id === id) || MODELS.find(m => m.id === 'city'); }
