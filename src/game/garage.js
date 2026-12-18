// Гараж: модели автобуса и улучшения. Цены и числа можно менять здесь, игра подхватит сама.
// seats — сколько мест добавить к базовым 8 (число мест должно остаться чётным),
// speed — множитель скорости, len — длина кузова относительно обычного автобуса.
export const MODELS = [
  { id: 'city', name: 'Городской', seats: 0, speed: 1, len: 1, price: 0,
    about: 'Обычный автобус: 8 мест, средняя скорость.' },
  { id: 'mini', name: 'Мини', seats: -2, speed: 1.2, len: 0.85, price: 500,
    about: '6 мест, но на 20% быстрее и короче: легче проскочить перекрёсток.' },
  { id: 'long', name: 'Гармошка', seats: 4, speed: 0.85, len: 1.35, price: 1500,
    about: '12 мест, но на 15% медленнее и длиннее: дольше занимает перекрёсток.' },
];

// Улучшения: prices — цена каждого следующего уровня.
export const UPGRADES = [
  { id: 'doors', name: 'Быстрые двери', prices: [300, 900],
    about: 'Пассажиры садятся быстрее: −15% времени за каждый уровень.' },
  { id: 'motor', name: 'Мотор', prices: [800],
    about: 'Автобус едет на 10% быстрее (любая модель).' },
];

export const DOORS_STEP = 0.15;
export const MOTOR_BOOST = 0.1;
export const BASE_LEN = 34;

export const DEFAULT_GARAGE = { owned: ['city'], model: 'city', doors: 0, motor: 0 };

export function modelOf(id) { return MODELS.find(m => m.id === id) || MODELS[0]; }
