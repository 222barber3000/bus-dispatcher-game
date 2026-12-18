// Правила и состояние игры. Перенесено из «Bus Dispatcher Game.dc.html» без изменений
// логики; дальше этот файл будет разбит на модули (см. план переноса).
import Logic from '../engine/Logic.js';

export default class GameLogic extends Logic {
  get MAPS() { return {
    1: {
      bg: 'art/level1-v2.webp',
      traffic: { y: 185.5 },
      up:   [[-40,204.75],[200,204.75],[326,204.75],[352,210],[372,216],[429,216],[486,216],[506,210],[532,204.75],[690,204.75],[900,204.75]],
      down: [[-40,204.75],[200,204.75],[326,204.75],[352,210],[372,216],[429,216],[486,216],[506,210],[532,204.75],[690,204.75],[900,204.75]],
      idx: { IN: 0, j1: 1, a: 5, b: 5, j2: 9, F: 9, OUT: 10 },
      passNodes: ['j1', 'j2'],
      stopBack: { j1: 0, j2: 0, a: -46 },
      hideStopLines: true,
      sl1: [0, -99], sl2: [0, -99], slLen: 32,
      nameA: [380, 298], nameB: [-999, -999],
      spawn: { cap: 10, pathCap: 15, every: 220, walk: 1100, a: { door: [320, 312], via: [[320, 236.5], [351, 236.5], [364, 236.5]], pathQ: [[351, 236.5], [320, 236.5], [320, 306]] } },
      arrow: [-999, -999, -999], arrowW: 28,
      qa: { x: 374, y: 221, step: 11, perRow: 10, rowGap: -4, rtl: true, door: [430, 222], home: [320, 312] },
      qb: { x: -999, y: -999, step: 10, perRow: 6, rowGap: -4, door: [-999, -999], home: [-999, -999] }
    },
    2: {
      // Карта по сетке: '#' — дорога, '.' — трава. Клетка 56px, дорога сама
      // подбирает кусок (прямая, поворот, Т, крест) по соседям.
      grid: {
        cell: 56, x0: 2, y0: -1,
        rows: [
          '...............',
          '....#######....',
          '....#.....#....',
          '###############',
          '....#.....#....',
          '....#######....',
          '...............'
        ],
        // маршрут по клеткам [столбец, строка]; метка — узел игры
        routes: {
          up:   [['IN', -1, 3], ['j1', 4, 3], [4, 1], ['a', 7, 1], [10, 1], ['j2', 10, 3], ['F', 11, 3], ['OUT', 15.5, 3]],
          down: [['IN', -1, 3], ['j1', 4, 3], [4, 5], ['b', 7, 5], [10, 5], ['j2', 10, 3], ['F', 11, 3], ['OUT', 15.5, 3]],
          // прямо: мимо обеих остановок, пустой рейс (j1 — у въезда на перекрёсток, как в других маршрутах)
          mid:  [['IN', -1, 3], ['j1', 3.5, 3], ['c', 7, 3], ['j2', 10, 3], ['F', 11, 3], ['OUT', 15.5, 3]]
        },
        // платформы остановок [x, y, ширина, высота]
        // карманы у остановок: рисуются остановкой с первого уровня (декор busstop),
        // здесь только заезд автобуса — так же, как на первом уровне
        bays: [{ route: 'up', x1: 364, x2: 478, ramp: 46, shift: 12.5, cy: 83, draw: false },
               { route: 'down', x1: 364, x2: 478, ramp: 46, shift: 12.5, cy: 307, draw: false }],
        // тропинки от домов к остановкам: точки ломаной [x, y]
        paths: [
          [[30, 153], [218, 153], [218, 125], [338, 125]],
          [[30, 300], [218, 300], [218, 349], [338, 349]],
          [[45, 286], [45, 300]], [[112, 280], [112, 300]], [[180, 279], [180, 300]],
          [[630, 300], [836, 300]], [[660, 280], [660, 300]], [[728, 286], [728, 300]], [[800, 287], [800, 300]], [[690, 300], [690, 318]]
        ],
        // прохожие гуляют туда и обратно: путь, цвет, задержка старта (с)
        strollers: [
          { path: [[632, 300], [834, 300]], color: 'red', delay: 0 },
          { path: [[834, 300], [690, 300], [690, 318]], color: 'green', delay: 4 },
          { path: [[660, 281], [660, 300], [800, 300], [800, 287]], color: 'purple', delay: 9 }
        ],
        // переход через северный отворот к Северной остановке
        zebras: [[235, 273, 125, 'v']],
        // декор [деталь, x центра, y центра]
        decor: [
          ['tree_dark', 35, 40], ['tree_pine', 92, 36], ['tree_yellow', 150, 40], ['shrubs2', 205, 46],
          ['house_red', 45, 118], ['house_orange', 112, 116], ['house_blue', 182, 118],
          ['tree_olive', 300, 27], ['pine2', 356, 26], ['tree_dark2', 420, 28], ['bench', 480, 40], ['tree_round', 545, 27], ['tree_pine', 600, 28],
          ['pond', 735, 62], ['flowers', 652, 140], ['bench', 705, 150], ['tree_light', 765, 140], ['tree_olive', 815, 135],
          ['busstop', 423.5, 133.25],
          ['tree_light', 305, 251], ['tree_dark', 360, 251], ['flowers2', 420, 251], ['tree_yellow', 480, 251], ['shrubs', 538, 251],
          ['house_green', 45, 258], ['house_yellow', 112, 258], ['house_villa', 180, 256],
          ['tree_round', 40, 350], ['shrubs', 100, 355], ['tree_dark2', 160, 352], ['flowers2', 186, 372],
          ['house_shop', 660, 256], ['house_red', 728, 258], ['house_orange', 800, 255],
          ['gazebo', 690, 350], ['tree_pine', 775, 355], ['shrubs2', 820, 360],
          ['busstop', 423.5, 357.25], ['tree_yellow', 262, 374], ['pine2', 598, 360]
        ]
      },
      // машины едут по встречной полосе справа налево; поворот наперерез — авария
      cars: { y: 185.5, from: 900, to: -60, speed: 172, first: 1500, gap: [2600, 6000], colors: ['red', 'blue', 'green', 'yellow'] },
      stopBack: { j1: 22, j2: 22, a: -46, b: -46 },
      // по прямой автобус нигде не останавливается
      passNodes: ['c'], passJ2: ['mid'],
      arrowMid: [290, 180], midRot: '90deg',
      tutPos: [422, 6],
      danger: { up: [263, 185.5], merge: [581, 185.5] },
      hideStopLines: true,
      sl1: [0, -99], sl2: [0, -99],
      nameA: [485, 142], nameB: [485, 364],
      // люди выходят из домов по очереди и идут по тропинке на остановку
      spawn: { cap: 10, pathCap: 5, every: 650, speed: 150,
        // пассажиры выходят только из домов с жёлтой крышей
        // на платформе 10 мест, остальные ждут на тропинке (pathQ — от платформы назад к дому)
        a: { pathQ: [[343, 125], [218, 125], [218, 153], [112, 153], [112, 145]],
          houses: [{ door: [112, 145], via: [[112, 153], [218, 153], [218, 125], [343, 125]], pathQ: [[343, 125], [218, 125], [218, 153], [112, 153], [112, 145]], badge: [112, 105] }] },
        b: { pathQ: [[343, 349], [218, 349], [218, 300], [112, 300], [112, 280]],
          houses: [{ door: [112, 279], via: [[112, 300], [218, 300], [218, 349], [343, 349]], pathQ: [[343, 349], [218, 349], [218, 300], [112, 300], [112, 280]], badge: [112, 256] }] } },
      arrow: [239, 131, 229], arrowW: 30,
      qa: { x: 366, y: 109.5, step: 11, perRow: 10, rowGap: -4, rtl: true, door: [430, 100], home: [112, 150] },
      qb: { x: 366, y: 333.5, step: 11, perRow: 10, rowGap: -4, rtl: true, door: [430, 324], home: [112, 280] }
    },
    3: {
      // Старый центр: главная улица сверху, нижняя улица с машинами, вертикальная улица между ними.
      grid: {
        cell: 56, x0: 2, y0: -1,
        rows: [
          '............#..',
          '###############',
          '...#........#..',
          '...#........#..',
          '...#........#..',
          '###############',
          '...#........#..'
        ],
        // все маршруты проходят узлы в одном порядке: IN, j1, остановка, j2, d, F, OUT
        routes: {
          mid:      [['IN', -1, 1], ['j1', 2.5, 1], ['c', 7, 1], ['j2', 9, 1], ['d', 10, 1], ['F', 11.5, 1], ['G', 13, 1], ['OUT', 15.5, 1]],
          down:     [['IN', -1, 1], ['j1', 3, 1], ['b', 3, 3], ['j2', 3, 4.5], ['d', 3, 5.5], ['F', 3, 6.2], ['G', 3, 6.9], ['OUT', 3, 7.5]],
          downLeft: [['IN', -1, 1], ['j1', 3, 1], ['b', 3, 3], ['j2', 3, 5], ['d', 7, 5], ['F', 11.5, 5], ['G', 13, 5], ['OUT', 15.5, 5]],
          // выезд через правую улицу: F — стоп-линия перед перекрёстком; G — стоп-линия перед следующим
          midU:   [['IN', -1, 1], ['j1', 2.5, 1], ['c', 7, 1], ['j2', 9, 1], ['d', 10, 1], ['F', 11.5, 1], [12, 1], ['G', 12, -0.7], ['OUT', 12, -1.5]],
          midD:   [['IN', -1, 1], ['j1', 2.5, 1], ['c', 7, 1], ['j2', 9, 1], ['d', 10, 1], ['F', 11.5, 1], [12, 1], ['G', 12, 4.5], ['OUT', 12, 7.5]],
          midDE:  [['IN', -1, 1], ['j1', 2.5, 1], ['c', 7, 1], ['j2', 9, 1], ['d', 10, 1], ['F', 11.5, 1], [12, 1], ['G', 12, 4.5], [12, 5], ['OUT', 15.5, 5]],
          leftU:  [['IN', -1, 1], ['j1', 3, 1], ['b', 3, 3], ['j2', 3, 5], ['d', 7, 5], ['F', 11.5, 5], [12, 5], ['G', 12, 1.5], ['OUT', 12, -1.5]],
          leftUE: [['IN', -1, 1], ['j1', 3, 1], ['b', 3, 3], ['j2', 3, 5], ['d', 7, 5], ['F', 11.5, 5], [12, 5], ['G', 12, 1.5], [12, 1], ['OUT', 15.5, 1]],
          leftD:  [['IN', -1, 1], ['j1', 3, 1], ['b', 3, 3], ['j2', 3, 5], ['d', 7, 5], ['F', 11.5, 5], [12, 5], ['G', 12, 6.7], ['OUT', 12, 7.5]]
        },
        // карманы: Центральная (главная улица), Южная (нижняя), Западная (вертикальная, платформа слева)
        bays: [
          { route: ['mid', 'midU', 'midD', 'midDE'], x1: 364, x2: 478, ramp: 46, shift: 12.5, cy: 83, draw: false },
          { route: ['downLeft', 'leftU', 'leftUE', 'leftD'], x1: 364, x2: 478, ramp: 46, shift: 12.5, cy: 307, draw: false },
          { route: ['down', 'downLeft', 'leftU', 'leftUE', 'leftD'], axis: 'v', cx: 198, x1: 140, x2: 225, ramp: 28, shift: -12.5, draw: false }
        ],
        paths: [
          { pts: [[60, 182], [60, 194], [100, 194], [100, 122], [153, 122]], over: true },
          [[275, 172], [275, 184], [318, 184], [318, 125], [338, 125]],
          [[275, 260], [275, 349], [338, 349]],
          [[740, 190], [835, 190]], [[785, 168], [785, 190]], [[785, 190], [785, 206]],
          // прогулочное кольцо вокруг центральной площади и дорожки к дверям домов
          [[318, 178], [660, 178], [660, 270], [318, 270], [318, 178]],
          [[360, 250], [360, 270]], [[550, 250], [550, 270]], [[620, 251], [620, 270]], [[440, 264], [440, 270]]
        ],
        // переход через нижнюю улицу к Южной остановке
        zebras: [[288, 326, 275, 'h']],
        strollers: [
          { path: [[740, 190], [835, 190]], color: 'red', delay: 0 },
          { path: [[785, 169], [785, 190], [745, 190]], color: 'blue', delay: 3 },
          // гуляют по центральному кольцу: от своего дома и обратно
          { path: [[360, 251], [360, 270], [660, 270], [660, 178], [480, 178]], color: 'green', delay: 2 },
          { path: [[620, 252], [620, 270], [318, 270], [318, 178], [520, 178]], color: 'purple', delay: 7 },
          { path: [[550, 251], [550, 270], [660, 270], [660, 178], [318, 178], [318, 270], [440, 270], [440, 264]], color: 'red', delay: 12 }
        ],
        decor: [
          ['house_red', 40, 27], ['house_blue', 105, 28], ['house_shop', 170, 26], ['house_villa', 232, 26], ['tree_round', 288, 28],
          ['house_cafe', 348, 26], ['house_green', 412, 28], ['tree_dark', 474, 28], ['house_shop', 536, 26], ['house_villa', 598, 26], ['tree_pine', 650, 28],
          ['pine2', 755, 28], ['house_blue', 808, 28],
          ['busstop_v', 147.75, 195], ['house_yellow', 60, 160], ['tree_dark', 35, 255], ['shrubs', 92, 258],
          ['busstop', 423.5, 133.25], ['house_yellow', 275, 150], ['house_yellow', 275, 238],
          // центральный квартал: площадь с фонтаном и дома внутри прогулочного кольца
          ['fountain', 440, 224], ['bench', 500, 230], ['house_cafe', 600, 146], ['tree_light', 652, 140],
          ['house_shop', 360, 226], ['house_red', 550, 224], ['house_blue', 620, 224],
          ['house_red', 785, 145], ['house_orange', 785, 238],
          ['busstop', 423.5, 357.25], ['tree_round', 40, 362], ['pine2', 100, 362], ['shrubs', 145, 366], ['tree_yellow', 262, 374],
          ['tree_round', 560, 362], ['bench', 606, 372], ['tree_pine', 650, 362], ['tree_dark', 770, 365], ['tree_pine', 822, 362]
        ]
      },
      // машины: по главной улице (для красоты) и по нижней — туда поворачивать опасно
      cars: [
        { y: 73.5, from: 1050, to: -60, speed: 172, first: 2500, gap: [3500, 7000], colors: ['red', 'blue', 'green', 'yellow'] },
        { y: 297.5, from: 1050, to: -60, speed: 172, first: 1200, gap: [2600, 6000], colors: ['red', 'blue', 'green', 'yellow'] },
        // правая улица: сверху вниз и снизу вверх
        { axis: 'v', x: 692.5, from: -260, to: 450, speed: 160, first: 2200, gap: [3500, 7500], colors: ['red', 'blue', 'green', 'yellow'] },
        { axis: 'v', x: 711.5, from: 650, to: -60, speed: 160, first: 4200, gap: [3500, 7500], colors: ['red', 'blue', 'green', 'yellow'] }
      ],
      // на выезде автобус ждёт выбора: прямо, вверх или вниз (кнопки: левый верхний угол)
      exitForks: {
        // первый перекрёсток правой улицы: прямо, вверх или вниз
        F: {
          mid:      { opts: { S: 'mid', U: 'midU', D: 'midD' }, btn: { S: [736, 69], U: [676, 21], D: [688, 117] } },
          downLeft: { opts: { S: 'downLeft', U: 'leftU', D: 'leftD' }, btn: { S: [736, 293], U: [688, 245], D: [688, 341] } }
        },
        // второй перекрёсток, если поехал по правой улице вверх или вниз: прямо или направо/налево на восток
        G: {
          leftU: { opts: { U: 'leftU', E: 'leftUE' }, btn: { U: [676, 21], E: [736, 69] } },
          midD:  { opts: { D: 'midD', E: 'midDE' }, btn: { D: [688, 341], E: [736, 293] } }
        }
      },
      danger: { fork: [189, 297.5] },
      tutPos: [422, 6],
      stopBack: { j1: 22, j2: 22, b: -30, c: -46, d: -46, F: 22, G: 22 },
      passJ2: ['mid', 'midU', 'midD', 'midDE'],
      forkJ2: { route: 'down', straight: [185, 340], left: [233, 294] },
      noUp: true, arrow: [183, -999, 117], arrowW: 30, arrowMid: [232, 68], midRot: '90deg',
      goRotBy: { b: '90deg' },
      sl1: [-99, -99], sl2: [-99, -99], hideStopLines: true,
      nameALabel: 'ЮЖНАЯ', nameBLabel: 'ЗАПАДНАЯ',
      nameA: [485, 364], nameB: [12, 205], nameC: [485, 142],
      spawn: { cap: 10, pathCap: 6, every: 650, speed: 150,
        a: { pathQ: [[343, 349], [275, 349], [275, 268], [275, 259]],
          houses: [{ door: [275, 259], via: [[275, 268], [275, 349], [343, 349]], pathQ: [[343, 349], [275, 349], [275, 268], [275, 259]], badge: [275, 235] }] },
        b: { pathQ: [[156, 122], [100, 122], [100, 194], [60, 194], [60, 181]],
          houses: [{ door: [60, 181], via: [[60, 194], [100, 194], [100, 122], [156, 122]], pathQ: [[156, 122], [100, 122], [100, 194], [60, 194], [60, 181]], badge: [60, 157] }] },
        c: { pathQ: [[343, 125], [318, 125], [318, 184], [275, 184], [275, 171]],
          houses: [{ door: [275, 171], via: [[275, 184], [318, 184], [318, 125], [343, 125]], pathQ: [[343, 125], [318, 125], [318, 184], [275, 184], [275, 171]], badge: [275, 147] }] } },
      qa: { x: 366, y: 333.5, step: 11, perRow: 10, rowGap: -4, rtl: true, door: [430, 324], home: [275, 259] },
      qb: { x: 151, y: 129, vertical: true, rtl: true, step: 11, perRow: 10, colGap: 5, door: [170, 244], home: [60, 181] },
      qc: { x: 366, y: 109.5, step: 11, perRow: 10, rowGap: -4, rtl: true, door: [430, 100], home: [275, 171] }
    }
  ,
    4: {
      // Рынок «Лестница»: пути поднимаются ступеньками; проспект и выездная улица с машинами в обе стороны.
      grid: {
        cell: 56, x0: 2, y0: -1,
        rows: [
          '........#....#.',
          '...###########.',
          '...#....#....#.',
          '...#....######.',
          '...#....#....#.',
          '###############',
          '........#....#.'
        ],
        routes: {
          // вверх у въезда: Северная, через проспект к выездной улице
          up:       [['IN', -1, 5], ['j1', 3, 5], [3, 1], ['a', 5.8, 1], ['j2', 9.6, 1], ['d', 10.6, 1], ['F', 12.5, 1], [13, 1], ['OUT', 13, -1.5]],
          upD:      [['IN', -1, 5], ['j1', 3, 5], [3, 1], ['a', 5.8, 1], ['j2', 9.6, 1], ['d', 10.6, 1], ['F', 12.5, 1], [13, 1], ['OUT', 13, 7.5]],
          // прямо у въезда: Южная, потом развилка перед проспектом
          down:     [['IN', -1, 5], ['j1', 2.5, 5], ['b', 5.3, 5], ['j2', 7.5, 5], ['d', 10.5, 5], ['F', 12.5, 5], ['OUT', 15.5, 5]],
          downU:    [['IN', -1, 5], ['j1', 2.5, 5], ['b', 5.3, 5], ['j2', 7.5, 5], ['d', 10.5, 5], ['F', 12.5, 5], [13, 5], ['OUT', 13, -1.5]],
          downD:    [['IN', -1, 5], ['j1', 2.5, 5], ['b', 5.3, 5], ['j2', 7.5, 5], ['d', 10.5, 5], ['F', 12.5, 5], [13, 5], ['OUT', 13, 7.5]],
          // налево на развилке: по проспекту вверх и направо к Рынку — ступенька
          downLeft: [['IN', -1, 5], ['j1', 2.5, 5], ['b', 5.3, 5], ['j2', 7.5, 5], [8, 5], [8, 3], ['d', 10.7, 3], ['F', 12.5, 3], [13, 3], ['OUT', 13, -1.5]],
          leftD:    [['IN', -1, 5], ['j1', 2.5, 5], ['b', 5.3, 5], ['j2', 7.5, 5], [8, 5], [8, 3], ['d', 10.7, 3], ['F', 12.5, 3], [13, 3], ['OUT', 13, 7.5]]
        },
        bays: [{ route: ['up', 'upD'], x1: 296.8, x2: 410.8, ramp: 46, shift: 12.5, cy: 83, draw: false },
               { route: ['down', 'downU', 'downD', 'downLeft', 'leftD'], x1: 268.8, x2: 382.8, ramp: 46, shift: 12.5, cy: 307, draw: false },
               { route: ['downLeft', 'leftD'], x1: 571.2, x2: 685.2, ramp: 46, shift: 12.5, cy: 195, draw: false }],
        paths: [
          // к Северной: от домов через дорогу по «зебре»
          [[395, 52], [262, 52], [262, 125], [273, 125]],
          // к Южной: от домов через главную дорогу по «зебре»
          [[375, 270], [236, 270], [236, 349], [245, 349]], [[300, 263], [300, 270]], [[375, 266], [375, 270]],
          // к Рынку: через улицу по «зебре»
          [[660, 168], [535, 168], [535, 237], [547, 237]],
          // парк слева
          [[30, 95], [140, 95], [140, 245], [30, 245], [30, 95]]
        ],
        strollers: [
          { path: [[30, 96], [140, 96], [140, 244], [30, 244]], color: 'green', delay: 0 },
          { path: [[140, 244], [30, 244], [30, 96], [140, 96]], color: 'purple', delay: 6 }
        ],
        zebras: [[64, 102, 262, 'h'], [288, 326, 236, 'h'], [176, 214, 535, 'h']],
        decor: [
          ['tree_dark', 35, 60], ['tree_pine', 92, 62], ['fountain', 85, 170], ['bench', 85, 225], ['flowers', 60, 130], ['shrubs', 110, 205],
          ['house_red', 330, 27], ['house_yellow', 395, 28],
          ['tree_olive', 530, 27], ['pine2', 585, 26], ['tree_dark2', 640, 28], ['tree_round', 700, 27],
          ['busstop', 356.3, 133.25],
          ['house_yellow', 300, 240], ['house_blue', 375, 240],
          ['house_red', 590, 139], ['house_blue', 660, 139],
          ['busstop', 630.7, 245.25],
          ['busstop', 328.3, 357.25],
          ['tree_yellow', 40, 362], ['pine2', 100, 360], ['shrubs2', 160, 366], ['tree_light', 172, 366],
          ['tree_dark', 530, 362], ['flowers2', 590, 365], ['tree_pine', 650, 362], ['shrubs', 700, 366],
          ['tree_light', 815, 60], ['shrubs2', 815, 150], ['tree_yellow', 815, 240], ['pine2', 815, 362]
        ]
      },
      mixed: true, busColors: ['red', 'yellow', 'blue'],
      dStop: 'c', smartDanger: true,
      cars: [
        { y: 297.5, from: 1050, to: -60, speed: 172, first: 1800, gap: [3500, 7000], colors: ['red', 'blue', 'green', 'yellow'] },
        { axis: 'v', x: 468.5, from: -260, to: 450, speed: 210, first: 2600, gap: [3500, 7500], colors: ['red', 'blue', 'green', 'yellow'] },
        { axis: 'v', x: 487.5, from: 650, to: -60, speed: 210, first: 4200, gap: [3500, 7500], colors: ['red', 'blue', 'green', 'yellow'] },
        { axis: 'v', x: 748.5, from: -260, to: 450, speed: 210, first: 3400, gap: [4000, 8000], colors: ['red', 'blue', 'green', 'yellow'] },
        { axis: 'v', x: 767.5, from: 650, to: -60, speed: 210, first: 5000, gap: [4000, 8000], colors: ['red', 'blue', 'green', 'yellow'] }
      ],
      stopBack: { j1: 22, j2: 22, a: -46, b: -46, d: -46, F: 22 },
      passJ2: ['up', 'upD'],
      noMid: true,
      arrow: [183, 236, -999], arrowW: 30, arrowDown: [240, 292], downRot: '-90deg', arrowMid: [-999, -999],
      forkJ2: { route: 'down', straight: [514, 300], left: [466, 240], sRot: '-90deg', lRot: '0deg' },
      exitForks: {
        F: {
          up:       { opts: { U: 'up', D: 'upD' }, btn: { U: [676, 14], D: [744, 120] } },
          downLeft: { opts: { U: 'downLeft', D: 'leftD' }, btn: { U: [744, 134], D: [744, 228] } },
          down:     { opts: { S: 'down', U: 'downU', D: 'downD' }, btn: { S: [800, 293], U: [744, 246], D: [744, 340] } }
        }
      },
      tutPos: [422, 6],
      hideStopLines: true,
      sl1: [0, -99], sl2: [0, -99],
      nameA: [300, 150], nameB: [272, 372], nameC: [574, 262], nameCLabel: 'РЫНОК',
      spawn: { cap: 10, pathCap: 3, every: 650, speed: 150,
        a: { pathQ: [[276, 125], [232, 125]], houses: [
          { door: [330, 52], via: [[330, 52], [262, 52], [262, 125], [276, 125]], pathQ: [[276, 125], [232, 125]], c: 'red' },
          { door: [395, 52], via: [[395, 52], [262, 52], [262, 125], [276, 125]], pathQ: [[276, 125], [232, 125]], c: 'yellow' } ] },
        b: { pathQ: [[248, 349], [200, 349]], houses: [
          { door: [300, 263], via: [[300, 270], [236, 270], [236, 349], [248, 349]], pathQ: [[248, 349], [200, 349]], c: 'yellow' },
          { door: [375, 266], via: [[375, 270], [236, 270], [236, 349], [248, 349]], pathQ: [[248, 349], [200, 349]], c: 'blue' } ] },
        c: { pathQ: [[550, 237], [512, 237]], houses: [
          { door: [590, 166], via: [[590, 168], [535, 168], [535, 237], [550, 237]], pathQ: [[550, 237], [512, 237]], c: 'red' },
          { door: [660, 166], via: [[660, 168], [535, 168], [535, 237], [550, 237]], pathQ: [[550, 237], [512, 237]], c: 'blue' } ] } },
      qa: { x: 298.8, y: 109.5, step: 11, perRow: 10, rowGap: -4, rtl: true, door: [362.8, 100], home: [330, 52] },
      qb: { x: 270.8, y: 333.5, step: 11, perRow: 10, rowGap: -4, rtl: true, door: [334.8, 324], home: [300, 263] },
      qc: { x: 573.2, y: 221.5, step: 11, perRow: 10, rowGap: -4, rtl: true, door: [637.2, 212], home: [590, 166] }
    }
  }; }
  map(lv) {
    const n = Math.min(lv || 1, 4), m = this.MAPS[n] || this.MAPS[1];
    return m.grid ? this.gridMap(n, m) : m;
  }
  // ---- сетка-конструктор («разметка») ----
  // Детали из art/kit/, размер в пикселях сцены.
  STAMPS = { house_red: [56, 54], house_orange: [57, 62], house_shop: [59, 48], house_cafe: [57.5, 48], house_villa: [55, 48],
    house_green: [55, 59.5], house_blue: [58, 52.5], house_yellow: [56, 46], tree_dark: [47, 45], tree_yellow: [43, 38], tree_pine: [33, 41],
    tree_olive: [46, 43], tree_round: [42, 40.5], tree_dark2: [41, 41], tree_light: [36, 36], pine2: [33, 38.5],
    shrubs: [37, 35], shrubs2: [35, 32], flowers: [36, 36], flowers2: [37, 36], gazebo: [82, 69], pond: [176, 98],
    fountain: [76, 79], shelter: [103, 40], bench: [32.5, 20], busstop: [177, 65.5], busstop_v: [65.5, 168] };
  // Карта из сетки: куски дороги по соседям, декор, и линия движения автобуса
  // по списку клеток маршрута (повороты скругляются дугой в клетке).
  gridMap(n, m) {
    this._gridMaps = this._gridMaps || {};
    if (this._gridMaps[n]) return this._gridMaps[n];
    const G = m.grid, cs = G.cell, rows = G.rows, H = rows.length, W = rows[0].length;
    const road = (c, r) => r >= 0 && r < H && c >= 0 && c < W && rows[r][c] === '#';
    const center = (c, r) => [G.x0 + c * cs + cs / 2, G.y0 + r * cs + cs / 2];
    const tiles = [], T = (o) => Object.assign({ img: 'none', bg: 'transparent', br: '0', bs: '100% 100%', rep: 'no-repeat', clip: 'none' }, o);
    // тропинки: ломаные из горизонтальных и вертикальных отрезков, ширина 14px
    const pw = 14;
    const pathTiles = (line, list) => { for (let i = 1; i < line.length; i++) {
      const [x1, y1] = line[i - 1], [x2, y2] = line[i];
      if (y1 === y2) list.push(T({ x: Math.min(x1, x2) - pw / 2, y: y1 - pw / 2, w: Math.abs(x2 - x1) + pw, h: pw, img: 'url(art/kit/path_h.webp)', bs: '47px 14px', rep: 'repeat-x', br: '3px' }));
      else list.push(T({ x: x1 - pw / 2, y: Math.min(y1, y2) - pw / 2, w: pw, h: Math.abs(y2 - y1) + pw, img: 'url(art/kit/path_v.webp)', bs: '14px 47px', rep: 'repeat-y', br: '3px' }));
    } };
    // {pts, over: true} — тропинка поверх декора (например, ведёт на картинку остановки)
    const overPaths = [];
    for (const line of (G.paths || [])) Array.isArray(line[0]) ? pathTiles(line, tiles) : pathTiles(line.pts, line.over ? overPaths : tiles);
    for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
      if (!road(c, r)) continue;
      // дорога у края карты уходит за край
      const nb = [road(c, r - 1) || (r === 0 && road(c, r + 1)), road(c + 1, r) || (c === W - 1 && road(c - 1, r)),
        road(c, r + 1) || (r === H - 1 && road(c, r - 1)), road(c - 1, r) || (c === 0 && road(c + 1, r))];
      const mask = nb.map(v => v ? 1 : 0).join('');
      tiles.push(T({ x: G.x0 + c * cs, y: G.y0 + r * cs, w: cs, h: cs, img: 'url(art/kit/road_' + mask + '.webp)' }));
    }
    // автобусные карманы: асфальт расширяется к платформе со скосами на въезде и выезде
    for (const b of (G.bays || [])) {
      if (b.draw === false) continue;
      const e = b.cy + 19, D = b.depth || 10, tp = b.taper || 25;
      tiles.push(T({ x: b.x1 - tp - 6, y: e + 5, w: b.x2 - b.x1 + 2 * tp + 12, h: D, bg: '#c8c0af' }));
      tiles.push(T({ x: b.x1 - tp, y: e - 4.5, w: b.x2 - b.x1 + 2 * tp, h: D + 4.5, bg: '#4c4d4d',
        clip: 'polygon(0 0, 100% 0, calc(100% - ' + tp + 'px) 100%, ' + tp + 'px 100%)' }));
      tiles.push(T({ x: b.x1, y: e + D - 2, w: b.x2 - b.x1, h: 2, bg: '#e2b33c' }));
    }
    for (const d of (G.pave || [])) tiles.push(T({ x: d[0], y: d[1], w: d[2], h: d[3], bg: '#c8c0ae', br: '2px' }));
    // пешеходные переходы: [x1, x2, y, 'v'] через вертикальную дорогу, [y1, y2, x, 'h'] через горизонтальную
    for (const z of (G.zebras || [])) for (let v = z[0] + 2; v + 3 <= z[1] - 1; v += 6)
      tiles.push(T(z[3] === 'v' ? { x: v, y: z[2] - 6, w: 3, h: 12, bg: '#efece2', br: '1px' } : { x: z[2] - 6, y: v, w: 12, h: 3, bg: '#efece2', br: '1px' }));
    for (const d of (G.decor || [])) {
      const sz = this.STAMPS[d[0]]; if (!sz) continue;
      tiles.push(T({ x: Math.round(d[1] - sz[0] / 2), y: Math.round(d[2] - sz[1] / 2), w: sz[0], h: sz[1], img: 'url(art/kit/' + d[0] + '.webp)' }));
    }
    tiles.push(...overPaths);
    // маршруты: узлы стоят на одних и тех же индексах во всех маршрутах (IDX общий)
    const K = 40, routes = {}, idx = {};
    const cellOf = w => typeof w[0] === 'string' ? w.slice(1) : w;
    for (const name of Object.keys(G.routes)) {
      const wps = G.routes[name], pts = [], tags = [];
      for (let i = 0; i < wps.length; i++) {
        const cr = cellOf(wps[i]), p = center(cr[0], cr[1]), label = typeof wps[i][0] === 'string' ? wps[i][0] : null;
        let din = null, dout = null;
        if (i > 0 && i < wps.length - 1) {
          const pc = cellOf(wps[i - 1]), nc = cellOf(wps[i + 1]);
          din = [Math.sign(cr[0] - pc[0]), Math.sign(cr[1] - pc[1])];
          dout = [Math.sign(nc[0] - cr[0]), Math.sign(nc[1] - cr[1])];
        }
        if (!din || (din[0] === dout[0] && din[1] === dout[1])) {
          if (label) tags.push([label, pts.length]);
          pts.push(p);
          continue;
        }
        // поворот: четверть окружности от входа в клетку до выхода, вокруг угла клетки
        const h = cs / 2, corner = [p[0] + (dout[0] - din[0]) * h, p[1] + (dout[1] - din[1]) * h];
        const a = [-dout[0] * h, -dout[1] * h], b = [din[0] * h, din[1] * h];
        if (label) tags.push([label, pts.length]);
        for (let k = 0; k <= 8; k++) {
          const t = k / 8 * Math.PI / 2;
          pts.push([corner[0] + a[0] * Math.cos(t) + b[0] * Math.sin(t), corner[1] + a[1] * Math.cos(t) + b[1] * Math.sin(t)]);
        }
      }
      const res = [];
      for (let t = 0; t < tags.length - 1; t++) {
        const seg = this.resample(pts.slice(tags[t][1], tags[t + 1][1] + 1), K);
        if (t) seg.shift();
        res.push(...seg);
        idx[tags[t][0]] = t * K;
      }
      idx[tags[tags.length - 1][0]] = (tags.length - 1) * K;
      routes[name] = res;
    }
    // полный автобус в карман не заезжает: копия каждого маршрута без карманов
    for (const k of Object.keys(routes)) routes[k + '~'] = routes[k];
    // в кармане линия движения плавно смещается к бордюру и возвращается обратно
    for (const b of (G.bays || [])) for (const rn of [].concat(b.route)) {
      const r = routes[rn]; if (!r) continue;
      const tp = b.ramp || (b.taper || 25) + 5, off = b.shift || 10;
      routes[rn] = r.map(p => {
        const v = b.axis === 'v';
        if (Math.abs(v ? p[0] - b.cx : p[1] - b.cy) > 2) return p;
        const x = v ? p[1] : p[0];
        let k = x < b.x1 - tp ? 0 : x < b.x1 ? (x - (b.x1 - tp)) / tp : x <= b.x2 ? 1 : x < b.x2 + tp ? 1 - (x - b.x2) / tp : 0;
        k = k * k * (3 - 2 * k);
        return v ? [p[0] + off * k, p[1]] : [p[0], p[1] + off * k];
      });
    }
    // без маршрута «вверх» автобус по умолчанию стоит на прямом маршруте
    if (!routes.up && routes.mid) routes.up = routes.mid;
    const out = Object.assign({}, m, routes, { idx, tiles, extraRoutes: Object.keys(routes).filter(k => !k.endsWith('~') && !['up', 'down', 'mid', 'downLeft'].includes(k)) });
    this._gridMaps[n] = out;
    return out;
  }
  // n+1 точек на равных расстояниях вдоль ломаной
  resample(pts, n) {
    const cum = [0];
    for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const total = cum[cum.length - 1], out = [];
    let j = 1;
    for (let k = 0; k <= n; k++) {
      const d = total * k / n;
      while (j < pts.length - 1 && cum[j] < d) j++;
      const t = (d - cum[j - 1]) / ((cum[j] - cum[j - 1]) || 1);
      out.push([pts[j - 1][0] + (pts[j][0] - pts[j - 1][0]) * t, pts[j - 1][1] + (pts[j][1] - pts[j - 1][1]) * t]);
    }
    return out;
  }
  get curMap() { return this.map(this.state && this.state.g ? this.state.g.level : 1); }
  get ROUTES() {
    const m = this.curMap, r = { up: m.up, down: m.down, mid: m.mid || m.up, downLeft: m.downLeft || m.down };
    for (const k of (m.extraRoutes || [])) r[k] = m[k];
    if (this.noBay) for (const k of Object.keys(r)) if (m[k + '~']) r[k] = m[k + '~'];
    return r;
  }
  DEFAULT_IDX = { IN: 0, j1: 1, a: 6, b: 6, j2: 11, F: 11, OUT: 12 };
  get IDX() { return this.curMap.idx || this.DEFAULT_IDX; }
  STOPS = { j1: 1, j2: 1, a: 1, b: 1, c: 1, d: 1 };
  get STOP_BACK() { return this.curMap.stopBack; }
  backAt(node, dir) {
    const v = this.STOP_BACK[node];
    if (v == null) return 0;
    return typeof v === 'object' ? (v[dir] || 0) : v;
  }
  state = { g: this.newGame() };

  get LEVELS() {
    return [
      { n: 1, name: 'СПАЛЬНЫЙ РАЙОН', crowd: 16, seconds: 75, stops: 1 },
      { n: 2, name: 'ЗАВОДСКАЯ ОКРАИНА', crowd: 15, seconds: 150 },
      { n: 3, name: 'СТАРЫЙ ЦЕНТР', crowd: 20, seconds: 180, stops: 3 },
      { n: 4, name: 'РЫНОК', crowd: 15, seconds: 240, stops: 3 }
    ];
  }
  level(lv) { const L = this.LEVELS; return L[Math.min(lv || 1, L.length) - 1]; }
  ALL_NAMES = ['Спальный район','Заводская окраина','Старый центр','Рынок','Мост через реку','Промзона','Университет','Кольцо','Аэропорт','Ночная смена'];
  OPTIONS = [
    { key: 'stopLines', name: 'Метки стоп-линий', hint: 'подсвечивать разметку на перекрёстках' },
    { key: 'stopNames', name: 'Названия остановок', hint: 'таблички «СЕВЕРНАЯ · N» на карте' },
    { key: 'loadBadge', name: 'Счётчик мест', hint: 'табличка наполняемости у автобуса' },
    { key: 'autopause', name: 'Автопауза', hint: 'останавливать время в меню' },
    { key: 'bigFont', name: 'Крупный интерфейс', hint: 'увеличить панель задачи и время' },
    { key: 'busShadow', name: 'Тень автобуса', hint: 'мягкая тень под кузовом' }
  ];
  opts = this.loadOpts();
  // настройки и открытые уровни хранятся в этом браузере, как монеты и подсказки
  loadOpts() {
    const def = { stopLines: true, stopNames: true, loadBadge: true, autopause: true, bigFont: false, busShadow: true };
    try { const o = JSON.parse(localStorage.getItem('busdisp.opts') || '{}'); for (const k of Object.keys(def)) if (typeof o[k] === 'boolean') def[k] = o[k]; } catch (e) {}
    return def;
  }
  savedUnlocked() {
    if (this._unl == null) { try { this._unl = Math.max(1, Math.floor(+localStorage.getItem('busdisp.unlocked') || 1)); } catch (e) { this._unl = 1; } }
    return this._unl;
  }
  saveUnlocked(n) {
    if (n === this.savedUnlocked()) return;
    this._unl = n;
    try { localStorage.setItem('busdisp.unlocked', String(n)); } catch (e) {}
  }
  componentDidUpdate() {
    const g = this.state.g; if (!g) return;
    const lv = g.level || 1, won = g.status === 'win' ? Math.min(lv + 1, this.LEVELS.length) : lv;
    this.saveUnlocked(Math.max(g.unlocked || 1, won));
  }
  toggleOption(key) {
    this.opts = Object.assign({}, this.opts, { [key]: !this.opts[key] });
    try { localStorage.setItem('busdisp.opts', JSON.stringify(this.opts)); } catch (e) {}
    this.forceUpdate();
  }
  openAdmin() {
    clearInterval(this.clock);
    clearTimeout(this.timer); this.timer = null;
    this.setState(s => ({ g: Object.assign({}, s.g, { adminOpen: true, titleOpen: false, menuOpen: false, settingsOpen: false, fromTitleA: !!s.g.titleOpen }) }));
  }
  closeAdmin() {
    const back = !!this.state.g.fromTitleA;
    this.setState(s => ({ g: Object.assign({}, s.g, { adminOpen: false, titleOpen: back, fromTitleA: false }) }));
    if (back) return;
    this.startClock();
    if (!this.state.g.moving && !this.state.g.waiting && !this.state.g.boarding) this.schedule(250);
  }
  setUnlocked(n) {
    this.setState(s => ({ g: Object.assign({}, s.g, { unlocked: n }) }));
  }
  openSettings() {
    if (this.opts.autopause) { clearInterval(this.clock); clearTimeout(this.timer); this.timer = null; }
    this.setState(s => ({ g: Object.assign({}, s.g, { settingsOpen: true, fromTitleS: !!s.g.titleOpen, titleOpen: false, menuOpen: false }) }));
  }
  closeSettings() {
    const back = !!this.state.g.fromTitleS;
    this.setState(s => ({ g: Object.assign({}, s.g, { settingsOpen: false, titleOpen: back, fromTitleS: false }) }));
    if (back) return;
    this.startClock();
    if (!this.state.g.moving && !this.state.g.waiting && !this.state.g.boarding) this.schedule(250);
  }
  resetProgress() {
    clearInterval(this.clock);
    clearTimeout(this.timer); this.timer = null;
    const g = this.newGame(1);
    g.unlocked = 1;
    g.titleOpen = true;
    g.settingsOpen = false;
    this.setState({ g });
  }
  openMenu() {
    if (this.opts.autopause) { clearInterval(this.clock); clearTimeout(this.timer); this.timer = null; }
    // remember whether we came from the title screen so ✕ returns there
    this.setState(s => ({ g: Object.assign({}, s.g, { menuOpen: true, fromTitle: !!s.g.titleOpen, titleOpen: false }) }));
  }
  closeMenu() {
    const back = !!this.state.g.fromTitle;
    this.setState(s => ({ g: Object.assign({}, s.g, { menuOpen: false, titleOpen: back, fromTitle: false }) }));
    if (back) return;
    this.startClock();
    if (!this.state.g.moving && !this.state.g.waiting && !this.state.g.boarding) this.schedule(250);
  }
  // first-trip coaching: level 1 — the basics, level 2 — turns across oncoming traffic
  tutorial(g) {
    const off = { tutShow: false, tutRing: false, tutText: '', tutStep: '', tutBadge: '#f2c14e' };
    if ((g.level || 1) === 2 && this.curMap.cars) return this.tutorial2(g, off);
    if ((g.level || 1) === 3) return this.tutorial3(g, off);
    if ((g.level || 1) === 4) return this.tutorial4(g, off);
    if ((g.level || 1) !== 1 || g.status !== 'play' || g.menuOpen || g.titleOpen || g.settingsOpen || g.adminOpen) return off;
    if (g.bus.no > 2 || (g.bus.no === 2 && g.bus.node !== 'IN' && !(g.bus.node === 'j1' && g.moving))) return off;
    const atStop = g.bus.node === 'a';
    if (g.bus.no === 2) return { tutShow: true, tutRing: false, tutStep: '✓', tutText: 'Отлично! Едет следующий автобус — забери остальных.' };
    if (atStop && g.boarding) return { tutShow: true, tutRing: false, tutStep: '2', tutText: 'Пассажиры садятся по очереди. Мест в автобусе — ' + this.cap + '.' };
    if (atStop && g.waiting) return { tutShow: true, tutRing: true, tutStep: '3', tutText: 'Нажми «ВПЕРЁД», чтобы увезти пассажиров на работу.' };
    if (atStop && !g.moving) return off;
    const approaching = g.bus.node === 'IN' || g.bus.node === 'j1' || (atStop && g.moving);
    if (approaching) return { tutShow: true, tutRing: false, tutStep: '1', tutText: 'Автобус едет к остановке. Отвези всех жёлтых пассажиров.' };
    return { tutShow: true, tutRing: false, tutStep: '→', tutText: 'Автобус везёт пассажиров на работу.' };
  }
  startLevel(n) {
    this.stopT('boardTimer'); this.boardTimer = null;
    this.stopT('moveTimer'); this.moveTimer = null;
    clearTimeout(this.arriveTimer); this.stopT('crashTimer');
    clearTimeout(this.timer);
    const unlocked = Math.max(this.state.g ? (this.state.g.unlocked || 1) : 1, 1);
    const g = this.newGame(n);
    g.unlocked = unlocked;
    g.titleOpen = false;
    g.adminOpen = false;
    g.menuOpen = false;
    this.setState({ g });
    this.startClock();
    this.schedule(700);
  }
  newGame(lv) {
    const level = lv || 1, cfg = this.level(level);
    const crowd = this.props.stopCrowd ?? cfg.crowd;
    return { level, unlocked: Math.max(level, this.state && this.state.g ? (this.state.g.unlocked || 1) : this.savedUnlocked()), menuOpen: false, titleOpen: !(this.state && this.state.g), turn: 1, delivered: 0, timeLeft: this.limit(level), dir: 'up', waitA: this.map(level).spawn ? 0 : crowd, waitB: this.map(level).spawn ? 0 : crowd, waitC: (cfg.stops === 3 && !this.map(level).spawn ? crowd : 0),
      qA: [], qB: [], qC: [], pid: 1, boardId: null, coinsRun: 0, coinPop: null, ...this.initColors(level, crowd),
      pendA: crowd, pendB: crowd, pendC: crowd, spawnedA: 0, spawnedB: 0, spawnedC: 0, flyA: 0, flyB: 0, flyC: 0, runId: Math.random(), walkers: [0,1,2,3,4,5,6,7,8,9].map(() => ({ active: false, gen: 0 })), takenA: 0, takenB: 0, takenC: 0, route: 'up',
      bus: { node: 'IN', load: 0, no: 1 }, moving: false, waiting: false, fresh: true, status: 'play', used: 0 };
  }
  // colour system: sprite number per passenger colour (pax1..5)
  PAX_SPRITE = { blue: 1, green: 2, yellow: 3, red: 4, purple: 5 };
  // future: per-stop colours in the map config (stopColors: { a: 'red', ... }); default all yellow
  paxSprite(stop) { return 'url(art/pax-td-' + this.paxColor(stop) + '.png)'; }
  paxColor(stop) { const m = this.curMap; return (m.stopColors && m.stopColors[stop]) || 'yellow'; }
  get busColor() { return this.curMap.busColors ? ((this.state.g && this.state.g.busCol) || this.curMap.busColors[0]) : (this.curMap.busColor || 'yellow'); }
  get mixed() { return !!this.curMap.mixed; }
  // перекрашенные картинки автобуса: жёлтый — исходный
  busSuffix(c) { return c === 'red' ? '-red' : c === 'blue' ? '-blue' : ''; }
  // остановка, к которой относится узел маршрута ('d' — остановка после слияния дорог)
  stopOf(node) { return node === 'd' ? (this.curMap.dStop || 'a') : node; }
  // цвет автобуса: случайный, чаще тот, кого ещё больше ждёт
  pickColor(left, cols) {
    const alive = cols.filter(c => (left[c] || 0) > 0), pool = alive.length ? alive : cols;
    let tot = 0; for (const c of pool) tot += Math.max(1, left[c] || 0);
    let r = Math.random() * tot;
    for (const c of pool) { r -= Math.max(1, left[c] || 0); if (r <= 0) return c; }
    return pool[pool.length - 1];
  }
  initColors(level, crowd) {
    const m = this.map(level);
    if (!m.busColors) return { leftCol: {}, busCol: null, nextCol: null };
    const left = {};
    for (const st of ['a', 'b', 'c']) {
      const h = m.spawn && m.spawn[st] && m.spawn[st].houses; if (!h) continue;
      for (let k = 0; k < crowd; k++) { const c = h[k % h.length].c; left[c] = (left[c] || 0) + 1; }
    }
    return { leftCol: left, busCol: this.pickColor(left, m.busColors), nextCol: this.pickColor(left, m.busColors) };
  }
  // ---- монеты: копятся между уровнями (в этом браузере) ----
  coinsTotal() { if (this._coins == null) { try { this._coins = +localStorage.getItem('busdisp.coins') || 0; } catch (e) { this._coins = 0; } } return this._coins; }
  addCoins(n, key) {
    this._coinKeys = this._coinKeys || {};
    if (this._coinKeys[key]) return;
    this._coinKeys[key] = 1;
    this._coins = this.coinsTotal() + n;
    try { localStorage.setItem('busdisp.coins', String(this._coins)); } catch (e) {}
  }
  get speed() { return this.props.busSpeed ?? 210; }
  limit(lv) { return this.props.roundSeconds ?? this.level(lv || (this.state.g ? this.state.g.level : 1)).seconds; }
  startClock() {
    clearInterval(this.clock);
    this.clock = setInterval(() => {
      this.setState(s => {
        const g = s.g;
        if (g.status !== 'play' || g.menuOpen || g.titleOpen || g.settingsOpen || g.adminOpen) return null;
        const left = g.timeLeft - 1;
        if (left > 0) return { g: Object.assign({}, g, { timeLeft: left }) };
        this.stopT('moveTimer'); this.stopT('boardTimer'); clearTimeout(this.timer);
        return { g: Object.assign({}, g, { timeLeft: 0, status: 'lose', moving: false, boarding: null, boardN: 0 }) };
      });
    }, 1000);
  }
  get cap() {
    const c = this.props.busCapacity ?? 8;
    return Math.max(2, c % 2 ? c - 1 : c);
  }
  get goal() { return this.goalOf(this.state.g ? this.state.g.level : 1); }
  // цель уровня: пассажиры на каждой остановке × число остановок (одна формула для игры и меню)
  goalOf(lv) {
    if (this.props.passengerGoal) return this.props.passengerGoal;
    const cfg = this.level(lv);
    const crowd = this.props.stopCrowd ?? cfg.crowd;
    return crowd * (cfg.stops || 2);
  }

  exitToTitle() {
    clearInterval(this.clock);
    this.stopT('boardTimer'); this.boardTimer = null;
    this.stopT('moveTimer'); this.moveTimer = null;
    clearTimeout(this.arriveTimer); this.stopT('crashTimer');
    clearTimeout(this.timer); this.timer = null;
    const cur = this.state.g;
    const g = this.newGame(cur.level || 1);
    g.unlocked = Math.max(cur.unlocked || 1, cur.status === 'win' ? Math.min((cur.level || 1) + 1, this.LEVELS.length) : (cur.level || 1));
    g.titleOpen = true;
    g.menuOpen = false;
    this.setState({ g });
  }
  play() { this.openMenu(); }
  // где нарисовать автобус сейчас: в движении — по времени от начала отрезка, стоя — в своей точке
  visDist(g) {
    g = g || this.state.g;
    const L = this.leg;
    if (g.moving && L) return Math.max(L.d0, Math.min(L.d1, L.d0 + L.v * (this.busNow() - L.t0) / 1000));
    const atStart = g.bus.node === 'IN' || g.bus.node === 'j1', dir = atStart ? g.dir : (g.route || 'up');
    const i = this.IDX[g.bus.node] != null ? this.IDX[g.bus.node] : 0;
    return Math.max(0, this.cum(dir)[i] - this.backAt(g.bus.node, dir));
  }
  componentDidMount() {
    // автобус двигается покадрово, без CSS-переходов: никаких пауз на стыках отрезков
    const frame = () => {
      try {
        const els = document.querySelectorAll('[data-bus]');
        if (els.length && this.state.g) { const v = this.visDist().toFixed(1) + 'px'; for (const el of els) if (el.style.offsetDistance !== v) el.style.offsetDistance = v; }
      } catch (e) {}
      this.raf = requestAnimationFrame(frame);
    };
    this.raf = requestAnimationFrame(frame);
    this.timer = setTimeout(() => this.advance(), 700);
    this.watchdog = setInterval(() => this.tick(), 600);
    this.startClock();
  }
  componentWillUnmount() { cancelAnimationFrame(this.raf); clearInterval(this.spawner); this.spawner = null; clearTimeout(this.timer); this.stopT('moveTimer'); this.stopT('boardTimer'); clearTimeout(this.arriveTimer); this.stopT('crashTimer'); clearInterval(this.watchdog); clearInterval(this.clock); }
  schedule(ms) {
    clearTimeout(this.timer);
    this.timer = setTimeout(() => { this.timer = null; this.advance(); }, ms);
  }

  cum(dir) {
    const pts = this.lanePts ? this.lanePts(dir) : this.ROUTES[dir], out = [0];
    for (let i = 1; i < pts.length; i++) out.push(out[i - 1] + Math.hypot(pts[i][0] - pts[i-1][0], pts[i][1] - pts[i-1][1]));
    return out;
  }
  pointAt(dir, dist) {
    const pts = this.lanePts(dir), cum = this.cum(dir);
    if (dist <= 0) return pts[0];
    for (let i = 1; i < pts.length; i++) {
      if (dist <= cum[i]) {
        const t = (dist - cum[i - 1]) / ((cum[i] - cum[i - 1]) || 1);
        return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * t, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * t];
      }
    }
    return pts[pts.length - 1];
  }
  nextNode(node, dir, route) {
    if (node === 'j2' && (route === 'downLeft' || this.curMap.dAfterJ2)) return 'd';
    if (node === 'd') return 'F';
    if (node === 'IN') return 'j1';
    if (node === 'j1') return dir === 'up' ? 'a' : dir === 'mid' ? 'c' : 'b';
    if (node === 'a' || node === 'b' || node === 'c') return 'j2';
    if (node === 'j2') return 'F';
    if (node === 'F') return this.IDX.G != null ? 'G' : 'OUT';
    if (node === 'G') return 'OUT';
    return 'j1';
  }
  go(dir) {
    this.autoGo = false;
    if (dir && dir[0] === 'x') {   // выезд: xS прямо, xU вверх, xD вниз
      const g = this.state.g, xf = this.exitFork(g.bus.node, g.route), r = xf && xf.opts[dir.slice(1)];
      if (!r || !g.waiting || g.moving || g.status !== 'play') return;
      this.setState(s => ({ g: Object.assign({}, s.g, { waiting: false, route: r }) }), () => this.schedule(60));
      return;
    }
    if (dir === 'up' && this.curMap.noUp) return;
    const g = this.state.g;
    if (g.status !== 'play' || g.moving || g.boarding) return;
    if (g.titleOpen || g.menuOpen || g.settingsOpen || g.adminOpen) return;
    this.setState(
      s => {
        const atFork = s.g.bus.node === 'j2' && (dir === 'left' || dir === 'straight');
        return { g: Object.assign({}, s.g, { waiting: false, dir: dir && s.g.bus.node === 'j1' ? dir : s.g.dir,
          route: atFork ? (dir === 'left' ? 'downLeft' : 'down') : s.g.route }) };
      },
      () => this.schedule(60)
    );
  }
  advance() {
    const g0 = this.state.g;
    if (g0.status !== 'play' || g0.moving || g0.waiting || g0.boarding || g0.menuOpen || g0.titleOpen || g0.settingsOpen || g0.adminOpen) return;
    this.setState(s => {
      const g = s.g;
      if (g.status !== 'play' || g.moving || g.waiting) return null;
      const from = g.bus.node;
      if (from === 'OUT') {
        this.schedule(380);
        return { g: Object.assign({}, g, { bus: { node: 'IN', load: 0, no: g.bus.no + 1 }, moving: false, fresh: true, waiting: false }) };
      }
      const to = this.nextNode(from, g.dir, g.route);
      if (!['a', 'b', 'c', 'd'].includes(from)) {
        const sk = this.stopOf(to), U = sk.toUpperCase();
        // разноцветные пассажиры: остановка «пустая», если нет никого цвета этого автобуса (ни в очереди, ни на подходе)
        const empty = ['a', 'b', 'c', 'd'].includes(to) && !!this.curMap.spawn && (this.mixed
          ? !(g['q' + U] || []).some(p => p.c === this.busColor) && !g.walkers.some(w => w.active && w.stop === sk && w.c === this.busColor)
          : !(g['wait' + U] || 0) && !(g['fly' + U] || 0) && !(g['pend' + U] || 0));
        this.noBay = g.bus.load >= this.cap || empty;
      }
      // constant speed: leg duration is proportional to its length on the road
      const route = (from === 'j1' || from === 'IN') ? g.dir : g.route;
      const cum = this.cum(route);
      const backFrom = this.backAt(from, route);
      const backTo = this.backAt(to, route);
      const legPx = Math.abs((cum[this.IDX[to]] - backTo) - (cum[this.IDX[from]] - backFrom));
      // zero-length legs (j2 -> F share a point) must not add a 0.25 s pause
      let dur = legPx < 1 ? 0.02 : Math.max(0.25, legPx / this.speed);
      // пешеходный переход на этом отрезке: если на нём люди — тормозим перед «зеброй»
      const dStart = cum[this.IDX[from]] - backFrom, dEnd = cum[this.IDX[to]] - backTo;
      const zs = this.busZebra(route).find(z => z[0] >= dStart - 1 && z[0] < dEnd);
      let hold = null;
      this.pendingHold = null;
      // отрезок начинается ровно там и тогда, где кончился предыдущий — от этого момента и считаем встречи с машинами
      let t0 = Date.now();
      const P = this.leg;
      // склеиваем только автоматическое продолжение пути: после остановки и нажатия игрока — старт «сейчас»
      if (P && P.v > 1 && this.autoGo) {
        const pEnd = P.t0 + (P.d1 - P.d0) / P.v * 1000, lag = t0 - pEnd;
        if (lag >= 0 && lag < 250 && Math.abs(P.d1 - dStart) < 6) t0 = pEnd;
      }
      this.pendingCrash = legPx >= 1 ? this.predictCrash(route, dStart, dEnd, this.speed, t0) : null;
      if (this.autoGo && this.pendingCrash) { this.pendingCrash = null; this.autoBlocked = true; return null; }
      if (zs && legPx >= 1) {
        const now = Date.now(), v = this.speed;
        const tIn = now + (zs[0] - 20 - dStart) / v * 1000, tOut = now + (zs[1] + 20 - dStart) / v * 1000;
        if (this.zebraBusy(tIn, tOut)) {
          const d = Math.max(dStart, zs[0] - 22);
          hold = { d, zA: zs[0], zB: zs[1], end: dEnd };
          dur = Math.max(0.05, (d - dStart) / v);
          this.pendingHold = hold;
        } else this.busZ = { from: tIn, to: tOut };
      }
      this.pendingDur = dur;
      this.pendingLag = Date.now() - t0;
      this.leg = { route, d0: dStart, d1: hold ? hold.d : dEnd, t0, v: legPx < 1 ? 1 : this.speed };
      // new passengers leave their houses only once the bus has pulled away
      const arriving = g.arriving;
      return { g: Object.assign({}, g, {
        turn: g.turn + 1, used: g.turn, moving: true, fresh: false,
        route: (from === 'j1' || from === 'IN') ? g.dir : g.route,
        arriving, lastStop: null, moveDur: dur, hold,
        bus: { node: to, load: g.bus.load, no: g.bus.no }
      }) };
    });
    if (this.autoBlocked) { this.autoBlocked = false; this.schedule(120); return; }
    this.stopT('moveTimer');
    this.stopT('crashTimer');
    if (this.pendingCrash) { const pc = this.pendingCrash; this.crashTimer = this.after('crashTimer', () => this.crash(pc), Math.max(0, pc.t - Date.now())); }
    const ms = Math.max(0, Math.round(this.pendingDur * 1000 - (this.pendingLag || 0)));
    if (this.pendingHold) this.moveTimer = this.after('moveTimer', () => this.zebraWait(), ms);
    else this.moveTimer = this.after('moveTimer', () => { this.moveTimer = null; this.arrive(); }, ms);
  }
  // ---- таймеры автобуса, которые замирают на паузе ----
  after(name, fn, ms) {
    clearTimeout(this[name]);
    const runId = this.state.g ? this.state.g.runId : null;
    this._due = this._due || {};
    const id = setTimeout(() => {
      if (this[name] === id) this[name] = null;
      if (this._due[name] && this._due[name].id === id) delete this._due[name];
      fn();
    }, ms);
    this._due[name] = { id, fn, at: Date.now() + ms, runId };
    this[name] = id;
    return id;
  }
  stopT(name) {
    clearTimeout(this[name]);
    this[name] = null;
    if (this._due) delete this._due[name];
  }
  // «реальное» время автобуса: на паузе стоит на месте
  busNow() { return this._frozen ? this._frozen.at : Date.now(); }
  // пауза: автобус останавливается посреди отрезка, отложенные приезд, посадка и авария ждут
  freezeBus() {
    if (this._frozen) return;
    const now = Date.now(), due = this._due || {}, g = this.state.g, timers = {};
    for (const k of ['moveTimer', 'crashTimer', 'boardTimer']) {
      const d = due[k];
      if (this[k] && d && d.id === this[k] && d.runId === g.runId) timers[k] = { fn: d.fn, left: Math.max(0, d.at - now) };
      if (this[k] && d && d.id === this[k]) this.stopT(k);
    }
    this._frozen = { at: now, runId: g.runId, timers };
  }
  thawBus() {
    const f = this._frozen;
    if (!f) return;
    this._frozen = null;
    if (!this.state.g || this.state.g.runId !== f.runId) return;
    const shift = Date.now() - f.at;
    if (this.leg) this.leg = Object.assign({}, this.leg, { t0: this.leg.t0 + shift });
    if (this.busZ) this.busZ = { from: this.busZ.from + shift, to: this.busZ.to + shift };
    for (const k of Object.keys(f.timers)) this.after(k, f.timers[k].fn, f.timers[k].left);
  }
  // ---- машины на дороге ----
  // «игровое» время: идёт только пока уровень не на паузе (так же, как CSS-анимация машин)
  actNow() { const a = this._act || { acc: 0, since: null }; return a.acc + (a.since != null ? Date.now() - a.since : 0); }
  trackPlay(playing) {
    const a = this._act = this._act || { acc: 0, since: null }, now = Date.now();
    if (playing && a.since == null) a.since = now;
    else if (!playing && a.since != null) { a.acc += now - a.since; a.since = null; }
  }
  carX(c, t) { const p = Math.min(1, Math.max(0, (t - c.t0) / c.ms)); return c.x0 + (c.x1 - c.x0) * p; }
  // положение машины: по горизонтальной улице x меняется, по вертикальной — y
  carPos(c, t) { const m = this.carX(c, t); return c.axis === 'v' ? [c.lane, m] : [m, c.lane]; }
  // машины появляются справа через случайные промежутки и едут по встречной полосе
  trafficTick() {
    const g = this.state.g, cfg = this.curMap.cars;
    if (!g || !cfg || g.status !== 'play' || g.menuOpen || g.titleOpen || g.settingsOpen || g.adminOpen) return;
    const lanes = [].concat(cfg), t = this.actNow();
    let changed = false;
    if (this._carRun !== g.runId || !this.cars) {
      this._carRun = g.runId;
      this.cars = [0, 1, 2, 3, 4, 5, 6, 7].map(i => ({ active: false, gen: this.cars && this.cars[i] ? this.cars[i].gen + 1 : 0 }));
      this.nextCars = lanes.map(l => t + (l.first || 1200));
      changed = true;
    }
    this.cars = this.cars.map(c => { if (c.active && !c.held && t > c.t0 + c.ms) { changed = true; return Object.assign({}, c, { active: false }); } return c; });
    if (this.followTick(t)) changed = true;
    // машины, едущие поперёк, врезаются друг в друга (например, в очередь, которая выросла до перекрёстка)
    const hit = this.carHit(t);
    if (hit) { this.stopT('crashTimer'); this.crash({ p: hit, d: this.busDist(), kind: 'jam' }); this.forceUpdate(); return; }
    lanes.forEach((l, li) => {
      if (t < this.nextCars[li]) return;
      const i = this.cars.findIndex(c => !c.active);
      if (i < 0) return;
      const v = l.axis === 'v', cand = { active: true, gen: this.cars[i].gen + 1, axis: v ? 'v' : 'h', lane: v ? l.x : l.y,
        x0: l.from, x1: l.to, t0: t, ms: Math.abs(l.to - l.from) / l.speed * 1000,
        final: l.to, dir: Math.sign(l.to - l.from), speed: l.speed, held: false,
        color: l.colors[Math.floor(Math.random() * l.colors.length)] };
      // машина выезжает, только если ни с кем не встретится на перекрёстке и не въедет в едущий автобус
      if (this.carConflict(cand)) return;
      this.cars = this.cars.slice();
      this.cars[i] = cand;
      changed = true;
      this.nextCars[li] = t + l.gap[0] + Math.random() * (l.gap[1] - l.gap[0]);
    });
    const sig = this.dangerSig(g);
    if (sig !== this._nearSig) { this._nearSig = sig; changed = true; }
    if (changed) this.forceUpdate();
  }
  carHit(t) {
    const list = this.cars.filter(c => c.active);
    for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
      if (list[i].axis === list[j].axis) continue;
      const a = this.carPos(list[i], t), b = this.carPos(list[j], t);
      if (Math.abs(a[0] - b[0]) < 24 && Math.abs(a[1] - b[1]) < 24 && a[0] > 0 && a[0] < 844 && a[1] > 0 && a[1] < 390)
        return [Math.round((a[0] + b[0]) / 2), Math.round((a[1] + b[1]) / 2)];
    }
    return null;
  }
  // сколько автобус проехал по своему маршруту
  busDist() {
    const g = this.state.g, L = this.leg;
    if (g.moving && L) return Math.min(L.d1, L.d0 + L.v * (this.busNow() - L.t0) / 1000);
    const i = this.IDX[g.bus.node];
    return i == null ? 0 : this.cum(g.route)[i] - this.backAt(g.bus.node, g.route);
  }
  // клетка карты — перекрёсток (дорога и по горизонтали, и по вертикали)
  isCross(x, y) {
    const G = this.curMap.grid; if (!G) return false;
    const c = Math.floor((x - G.x0) / G.cell), r = Math.floor((y - G.y0) / G.cell), R = G.rows;
    const road = (c, r) => r >= 0 && r < R.length && c >= 0 && c < R[0].length && R[r][c] === '#';
    return road(c, r) && (road(c - 1, r) || road(c + 1, r)) && (road(c, r - 1) || road(c, r + 1));
  }
  // пробка: следующая машина в очереди за автобусом встанет уже на перекрёстке
  jamWarn() {
    if (!this.cars || this._carRun !== this.state.g.runId || !this.curMap.grid) return null;
    const t = this.actNow(), tails = {};
    for (const c of this.cars) {
      if (!c.active || !c.held) continue;
      // для стоящих в очереди берём место, где машина встанет (x1), а не где она сейчас
      const k = c.axis + c.lane, pos = c.x1;
      if (!tails[k] || (pos - tails[k].pos) * c.dir < 0) tails[k] = { c, pos };
    }
    for (const k of Object.keys(tails)) {
      const { c, pos } = tails[k], next = pos - c.dir * 50;
      const inCross = m => [-17, 0, 17].some(o => c.axis === 'v' ? this.isCross(c.lane, m + o) : this.isCross(m + o, c.lane));
      // следующая встанет на перекрёсток — или кто-то из очереди уже стоит на нём
      const queue = this.cars.filter(o => o.active && o.held && o.axis === c.axis && o.lane === c.lane);
      if (inCross(next) || queue.some(o => inCross(o.x1))) { const cur = this.carX(c, t); return c.axis === 'v' ? [c.lane, cur] : [cur, c.lane]; }
    }
    return null;
  }
  // где сейчас автобус (центр) и стоит ли он
  busPoint() {
    const g = this.state.g; if (!g || !g.bus) return null;
    const L = this.leg;
    if (g.moving && L) {
      const d = Math.min(L.d1, L.d0 + L.v * (this.busNow() - L.t0) / 1000);
      return { p: this.pointAt(L.route, d), still: !!g.hold || d >= L.d1 - 0.5 };
    }
    const i = this.IDX[g.bus.node]; if (i == null) return null;
    return { p: this.pointAt(g.route, this.cum(g.route)[i] - this.backAt(g.bus.node, g.route)), still: true };
  }
  // машины не проезжают сквозь автобус и друг друга: догнав стоящего на своей полосе, ждут за ним
  followTick(t) {
    const GAP = 50, b = this.busPoint(), list = this.cars.filter(c => c.active && c.dir);
    let changed = false;
    for (const c of list) {
      const i = this.cars.indexOf(c), pos = this.carX(c, t);
      let block = null;
      const ahead = q => { const gap = (q - pos) * c.dir; if (gap > -12 && (block == null || gap < block)) block = gap; };
      if (b && b.still) { const lat = c.axis === 'v' ? b.p[0] : b.p[1]; if (Math.abs(lat - c.lane) < 9) ahead(c.axis === 'v' ? b.p[1] : b.p[0]); }
      for (const o of list) if (o !== c && o.held && o.axis === c.axis && o.lane === c.lane) ahead(this.carX(o, t));
      if (block != null && block - GAP < c.speed * 0.3) {
        let want = pos + c.dir * Math.max(0, block - GAP);
        if ((want - pos) * c.dir < 0) want = pos;
        if (!c.held || Math.abs(c.x1 - want) > 2) {
          this.cars[i] = Object.assign({}, c, { x0: pos, x1: want, t0: t, ms: Math.max(1, Math.abs(want - pos) / c.speed * 1000), held: true, gen: c.gen + 1 });
          changed = true;
        }
      } else if (c.held && (block == null || block - GAP > 60)) {
        const seg = Object.assign({}, c, { x0: pos, x1: c.final, t0: t, ms: Math.abs(c.final - pos) / c.speed * 1000, held: false, gen: c.gen + 1 });
        // трогается, только если на перекрёстке впереди не встретится с другой машиной
        if (!this.carConflict(seg)) { this.cars[i] = seg; changed = true; }
      }
    }
    return changed;
  }
  carConflict(cand) {
    const act = this.actNow(), now = Date.now(), end = cand.t0 + cand.ms;
    const others = this.cars.filter(c => c.active && c.axis !== cand.axis);
    const L = this.leg, g = this.state.g;
    for (let t = act; t < end; t += 40) {
      const p = this.carPos(cand, t);
      for (const e of others) {
        if (t > e.t0 + e.ms) continue;
        const q = this.carPos(e, t);
        if (Math.abs(p[0] - q[0]) < 34 && Math.abs(p[1] - q[1]) < 34) return true;
      }
      if (L && g.moving) {
        const rt = now + (t - act), d = L.d0 + L.v * (rt - L.t0) / 1000;
        if (d >= L.d0 && d <= L.d1) { const b = this.pointAt(L.route, d); if (Math.hypot(b[0] - p[0], b[1] - p[1]) < 44) return true; }
      }
    }
    return false;
  }


  // где на отрезке [d0, d1] автобус пересекает полосу машин: первый момент столкновения или null
  predictCrash(route, d0, d1, v, now, tol) {
    tol = tol || 24;
    if (!this.curMap.cars || !this.cars || this._carRun !== this.state.g.runId) return null;
    const pts = this.lanePts(route), cum = this.cum(route), act = this.actNow(), real = Date.now();
    let best = null;
    for (const c of this.cars.filter(c => c.active)) {
      // где маршрут автобуса въезжает на полосу этой машины (соседняя полоса не считается, за краем карты аварий нет)
      const ax = c.axis === 'v' ? 0 : 1;
      let a = null, b = null;
      for (let i = 0; i < pts.length; i++) {
        if (cum[i] < d0 || cum[i] > d1) continue;
        if (Math.abs(pts[i][ax] - c.lane) < 12 && pts[i][0] > 0 && pts[i][0] < 844 && pts[i][1] > 0 && pts[i][1] < 390) { if (a == null) a = cum[i]; b = cum[i]; }
      }
      if (a == null) continue;
      b = Math.min(b, a + 44);
      for (let d = a; d <= b + 0.01; d += 2) {
        const t = now + (d - d0) / v * 1000, p = this.pointAt(route, d), cp = this.carPos(c, act + (t - real));
        if (Math.abs(cp[1 - ax] - p[1 - ax]) < tol) { if (!best || t < best.t) best = { t, d, p: [Math.round((cp[0] + p[0]) / 2), Math.round((cp[1] + p[1]) / 2)] }; break; }
      }
    }
    return best;
  }


  // авария: всё замирает, уровень проигран
  crash(pc) {
    this.leg = { route: this.state.g.route, d0: pc.d, d1: pc.d, t0: Date.now(), v: 1 };
    this.stopT('moveTimer'); this.moveTimer = null;
    this.stopT('boardTimer'); this.boardTimer = null;
    clearTimeout(this.timer); this.timer = null;
    this.setState(s => ({ g: Object.assign({}, s.g, { status: 'lose', crash: true, crashKind: pc.kind || 'bus', crashAt: pc.p, moving: true, waiting: false,
      hold: { d: pc.d, zA: 0, zB: 0, end: pc.d }, moveDur: 0.05 }) }));
    const runId = this.state.g.runId;
    this.crashTimer = setTimeout(() => {
      if (this.state.g.runId === runId && this.state.g.crash) this.setState(s => ({ g: Object.assign({}, s.g, { crashCard: true }) }));
    }, 1300);
  }
  // машина подъезжает к точке поворота x (едет справа налево, ~1.5 с до неё)?
  carNear(x, y) {
    if (!this.cars || this._carRun !== this.state.g.runId) return false;
    const t = this.actNow();
    return this.cars.some(c => {
      if (!c.active || c.axis === 'v' || (y != null && Math.abs(c.lane - y) > 4)) return false;
      const cx = this.carX(c, t);
      return c.x1 < c.x0 ? cx > x - 30 && cx < x + 260 : cx < x + 30 && cx > x - 260;
    });
  }
  // опасные повороты уровня (map.danger: точка, где автобус пересекает полосу машин)
  // опасно ли ехать по маршруту r от точки node до следующей: машина окажется на пути (с запасом на реакцию)
  legDanger(r, node) {
    if (!this.curMap.cars || !this.ROUTES[r]) return false;
    const i0 = this.IDX[node], i1 = this.IDX[this.nextNode(node, r, r)];
    if (i0 == null || i1 == null) return false;
    const cum = this.cum(r), d0 = cum[i0] - this.backAt(node, r), now = Date.now();
    return [0, 200, 400, 600, 800].some(dl => !!this.predictCrash(r, d0, cum[i1], this.speed, now + dl, 34));
  }
  dangers(g) {
    if (this.curMap.smartDanger) {
      const no = { up: false, mid: false, down: false, merge: false, fork: false, go: false };
      if (!g || !g.waiting || g.status !== 'play') return no;
      if (g.bus.node === 'j1') return Object.assign(no, { up: this.legDanger('up', 'j1'), mid: this.legDanger('mid', 'j1'), down: this.legDanger('down', 'j1') });
      const fk = this.curMap.forkJ2;
      if (g.bus.node === 'j2' && fk && g.route === fk.route) return Object.assign(no, { forkS: this.legDanger('down', 'j2'), forkL: this.legDanger('downLeft', 'j2') });
      return Object.assign(no, { go: this.legDanger(g.route, g.bus.node) });
    }
    const D = this.curMap.danger || {}, near = k => !!(D[k] && this.carNear(D[k][0], D[k][1]));
    if (!g || !this.curMap.cars || !g.waiting) return { up: false, merge: false, fork: false };
    const fork = this.curMap.forkJ2;
    return {
      up: g.bus.node === 'j1' && near('up'),
      merge: g.bus.node === 'j2' && g.route === 'up' && near('merge'),
      fork: g.bus.node === 'j2' && !!fork && g.route === fork.route && near('fork')
    };
  }
  // пешеход не выходит на «зебру», если по этой дороге в это время проедет машина
  carOnZebra(rect, from, to) {
    if (!this.cars || this._carRun !== this.state.g.runId) return false;
    const now = Date.now(), act = this.actNow();
    return this.cars.some(c => {
      if (!c.active) return false;
      for (let t = from - 400; t <= to + 400; t += 50) {
        const p = this.carPos(c, act + (t - now));
        if (p[0] > rect[0] - 26 && p[0] < rect[2] + 26 && p[1] > rect[1] - 26 && p[1] < rect[3] + 26) return true;
      }
      return false;
    });
  }
  // ---- выбор выезда на перекрёстке (map.exitForks) ----
  exitFork(node, route) { const X = this.curMap.exitForks && this.curMap.exitForks[node]; return X && X[route] ? X[route] : null; }
  // для каждой стрелки выезда: будет ли авария, если поехать прямо сейчас (с запасом)
  exitDangers(g) {
    const xf = g && g.waiting && g.status === 'play' ? this.exitFork(g.bus.node, g.route) : null, out = {};
    if (!xf) return out;
    const i0 = this.IDX[g.bus.node], i1 = this.IDX.OUT;
    for (const k of Object.keys(xf.opts)) {
      const r = xf.opts[k], cum = this.cum(r);
      const d0 = cum[i0] - this.backAt(g.bus.node, r), now = Date.now();
      out[k] = [0, 200, 400, 600, 800].some(dl => !!this.predictCrash(r, d0, cum[i1], this.speed, now + dl, 34));
    }
    return out;
  }
  dangerSig(g) {
    const d = this.dangers(g), x = this.exitDangers(g);
    return (d.forkS ? 's' : '') + (d.forkL ? 'l' : '') + (d.up ? 'u' : '') + (d.mid ? 'i' : '') + (d.down ? 'w' : '') + (d.go ? 'g' : '') + (d.merge ? 'm' : '') + (d.fork ? 'f' : '') + Object.keys(x).filter(k => x[k]).join('') + (this.jamWarn() ? 'J' : '');
  }


  // подсказки второго уровня: первые два автобуса учат поворотам через встречку
  tutorial2(g, off) {
    if (g.status !== 'play' || g.menuOpen || g.titleOpen || g.settingsOpen || g.adminOpen) return off;
    const T = (step, text, danger, ring) => ({ tutShow: true, tutRing: !!ring, tutStep: step, tutText: text, tutBadge: danger ? '#e8524a' : '#f2c14e' });
    if (g.moving && g.hold && g.hold.at) return T('🚶', 'На переходе пешеходы — автобус их пропускает.');
    if (g.bus.no > 2 || !g.waiting) return off;
    const dz = this.dangers(g);
    if (g.bus.node === 'j1') return dz.up
      ? T('!', 'Машина близко! Подожди, пока она проедет, — потом поворачивай вверх.', true)
      : T('1', 'Выбери путь стрелкой. Вверх — через встречку: красная стрелка — опасно! Прямо — пустой рейс.');
    if (g.bus.node === 'j2' && g.route === 'up') return dz.merge
      ? T('!', 'Машина справа! Пропусти её, потом жми «ВПЕРЁД».', true)
      : T('2', 'Выезд через встречку: жми «ВПЕРЁД», когда рядом нет машин.', false, true);
    if (g.bus.node === 'j2') return T('2', 'Поворот направо встречку не пересекает — можно ехать.', false, true);
    return off;
  }
  // подсказки третьего уровня: две развилки, вторая — через встречку
  tipSeen(k) {
    if ((this._tipsMem || {})[k]) return true;
    try { return !!JSON.parse(localStorage.getItem('busdisp.tips') || '{}')[k]; } catch (e) { return false; }
  }
  markTip(k) {
    this._tipsMem = Object.assign({}, this._tipsMem, { [k]: 1 });
    try { const o = JSON.parse(localStorage.getItem('busdisp.tips') || '{}'); o[k] = 1; localStorage.setItem('busdisp.tips', JSON.stringify(o)); } catch (e) {}
  }
  // четвёртый уровень: один раз объясняем цвета
  tutorial4(g, off) {
    if (g.status !== 'play' || g.menuOpen || g.titleOpen || g.settingsOpen || g.adminOpen) return off;
    const T = (step, text, danger) => ({ tutShow: true, tutRing: false, tutStep: step, tutText: text, tutBadge: danger ? '#e8524a' : '#f2c14e' });
    const key = g.waiting && g.bus.node === 'j1' ? 'colors' : null;
    if (this._tipActive && this._tipActive !== key) { this.markTip(this._tipActive); this._tipActive = null; }
    if (key && !this.tipSeen(key)) { this._tipActive = key; return T('🎨', 'В автобус садятся только пассажиры его цвета. Цвет следующего автобуса — вверху слева. За каждого пассажира — монеты!'); }
    return off;
  }
  // третий уровень: каждая новая ситуация объясняется один раз, при первой встрече
  tutorial3(g, off) {
    if (g.status !== 'play' || g.menuOpen || g.titleOpen || g.settingsOpen || g.adminOpen) return off;
    const T = (step, text, danger) => ({ tutShow: true, tutRing: false, tutStep: step, tutText: text, tutBadge: danger ? '#e8524a' : '#f2c14e' });
    const TIPS = {
      jam: ['!', 'За автобусом пробка! Если очередь дойдёт до перекрёстка — машины столкнутся. Поезжай!', true],
      fork1: ['1', 'Прямо — к Центральной остановке, вниз — к Западной.'],
      fork2: ['2', 'Налево — к Южной, прямо — выезд. Оба пути через встречку: красная стрелка — опасно.'],
      exit: ['3', 'Выезд: выбери направление — прямо, вверх или вниз. Красная стрелка — туда едет машина.'],
      exit2: ['4', 'Ещё один перекрёсток: выбери, куда ехать дальше.']
    };
    const fk = this.curMap.forkJ2;
    const key = this.jamWarn() ? 'jam'
      : !g.waiting ? null
      : g.bus.node === 'j1' ? 'fork1'
      : g.bus.node === 'j2' && fk && g.route === fk.route ? 'fork2'
      : this.exitFork(g.bus.node, g.route) ? (g.bus.node === 'G' ? 'exit2' : 'exit') : null;
    if (this._tipActive && this._tipActive !== key) { this.markTip(this._tipActive); this._tipActive = null; }
    if (key && !this.tipSeen(key)) { this._tipActive = key; const t = TIPS[key]; return T(t[0], t[1], t[2]); }
    return off;
  }

  // ---- пешеходные переходы ----
  // прямоугольники «зебр» (с запасом на ширину человека)
  zebraRects() {
    const G = this.curMap.grid;
    return ((G && G.zebras) || []).map(z => z[3] === 'v' ? [z[0] - 3, z[2] - 7, z[1] + 3, z[2] + 7] : [z[2] - 7, z[0] - 3, z[2] + 7, z[1] + 3]);
  }
  // где ломаная входит в прямоугольник и выходит из него: [от, до] в пикселях пути
  spanIn(pts, r) {
    let d = 0, a = null, b = null;
    for (let i = 1; i < pts.length; i++) {
      const p = pts[i - 1], q = pts[i], L = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(1, Math.ceil(L));
      for (let k = 0; k <= n; k++) {
        const x = p[0] + (q[0] - p[0]) * k / n, y = p[1] + (q[1] - p[1]) * k / n;
        if (x >= r[0] && x <= r[2] && y >= r[1] && y <= r[3]) { if (a == null) a = d + L * k / n; b = d + L * k / n; }
      }
      d += L;
    }
    return a == null ? null : [a, b];
  }
  // участки маршрута автобуса, проходящие по «зебрам»
  busZebra(dir) {
    const m = this.curMap;
    m._zs = m._zs || {};
    if (!m._zs[dir]) m._zs[dir] = this.zebraRects().map(r => this.spanIn(this.lanePts(dir), r)).filter(Boolean);
    return m._zs[dir];
  }
  // кто-то из пешеходов будет на переходе в промежутке [t1, t2]?
  zebraBusy(t1, t2) {
    const now = Date.now();
    this.zWin = (this.zWin || []).filter(w => w.to > now - 500 && w.runId === this.state.g.runId);
    return this.zWin.some(w => w.from < t2 + 250 && w.to > t1 - 250);
  }
  // автобус стоит перед «зеброй», пока люди не перейдут
  zebraWait() {
    const g = this.state.g;
    if (!g.moving || !g.hold) { this.moveTimer = null; this.arrive(); return; }
    const h = g.hold, now = Date.now(), v = this.speed;
    const tOut = now + (h.zB + 20 - h.d) / v * 1000;
    if (g.status !== 'play' || this.zebraBusy(now, tOut)) {
      if (!h.at && g.status === 'play') this.setState(s => ({ g: Object.assign({}, s.g, { hold: Object.assign({}, s.g.hold, { at: true }) }) }));
      this.moveTimer = this.after('moveTimer', () => this.zebraWait(), 150); return;
    }
    const dur = Math.max(0.05, (h.end - h.d) / v);
    this.busZ = { from: now, to: tOut };
    this.leg = { route: g.route, d0: h.d, d1: h.end, t0: now, v };
    this.setState(s => ({ g: Object.assign({}, s.g, { hold: null, moveDur: dur }) }));
    this.moveTimer = this.after('moveTimer', () => { this.moveTimer = null; this.arrive(); }, Math.round(dur * 1000));
  }
  arrive() {
    this.setState(s => {
      const g = s.g;
      if (!g.moving) return null;
      const cap = this.cap;
      let node = g.bus.node, no = g.bus.no, load = g.bus.load, fresh = false;
      let waitA = g.waitA, waitB = g.waitB, delivered = g.delivered, skip = false;
      if (['a', 'b', 'c', 'd'].includes(node) && !(this.curMap.passNodes || []).includes(node)) {
        const sk = this.stopOf(node);
        const mine = this.mixed ? (g['q' + sk.toUpperCase()] || []).filter(p => p.c === this.busColor) : null;
        // only passengers of the bus colour may board
        const match = this.paxColor(sk) === this.busColor;
        const free = cap - load, n = mine ? (this.noBay ? 0 : Math.min(free, mine.length)) : match && !this.noBay ? Math.min(free, sk === 'a' ? waitA : sk === 'c' ? (g.waitC || 0) : waitB) : 0;
        if (n > 0) {
          this.stopT('boardTimer');
          this.boardTimer = this.after('boardTimer', () => { this.boardTimer = null; this.board(); }, this.DOOR_MS + this.STEP_MS);
          return { g: Object.assign({}, g, { moving: false, hold: null, fresh: false, waiting: false, boarding: sk, boardN: 1, boardDelay: this.DOOR_MS / 1000, boardId: mine ? mine[0].id : null }) };
        }
        // пустая остановка (никого нет и никто не идёт) или полный автобус — проезжаем мимо
        const U = sk.toUpperCase(), coming = mine ? g.walkers.filter(w => w.active && w.stop === sk && w.c === this.busColor).length : (g['fly' + U] || 0);
        if (free <= 0 || this.noBay || (this.curMap.spawn && coming === 0)) skip = true;
      }
      // passengers count as delivered only once the bus is inside the tunnel
      let extra = {};
      if (node === 'OUT') {
        // монеты: 10 за пассажира и 20 сверху за полный автобус
        const earned = load * 10 + (load >= cap ? 20 : 0);
        if (earned > 0) { this.addCoins(earned, g.runId + ':' + no); extra = { coinsRun: (g.coinsRun || 0) + earned, coinPop: { n: earned, k: ((g.coinPop && g.coinPop.k) || 0) + 1 } }; }
        if (this.curMap.busColors) {
          // если людей обещанного цвета уже не осталось — не присылаем бесполезный автобус
          const lc = g.leftCol || {}, cols = this.curMap.busColors, alive = c => (lc[c] || 0) > 0;
          const bc = alive(g.nextCol) || !cols.some(alive) ? g.nextCol : this.pickColor(lc, cols);
          Object.assign(extra, { busCol: bc, nextCol: this.pickColor(lc, cols) });
        }
        delivered += load; node = 'IN'; no += 1; load = 0; fresh = true;
      }
      const status = delivered >= this.goal ? 'win' : 'play';
      const xf = this.exitFork(node, g.route);
      const waiting = !skip && status === 'play' && !fresh && node !== 'OUT' && (!!xf || !!this.STOPS[node]) && !(this.curMap.passNodes || []).includes(node) && !(node === 'j2' && (this.curMap.passJ2 || []).includes(g.route));
      // pass-through points continue instantly so the bus never stutters between legs
      const through = skip || !xf && ((this.curMap.passNodes || []).includes(node) || node === 'F' || node === 'G' || node === 'j1' && !this.STOPS.j1);
      if (status === 'play' && !waiting) { this.autoGo = true; this.schedule(fresh ? 420 : through ? 0 : 240); }
      return { g: Object.assign({}, g, extra, { bus: { node, load, no }, moving: false, hold: null, fresh, waiting, waitA, waitB, delivered, status }) };
    });
  }
  // people leave their house one by one and walk the footpath to the platform
  spawnTick() {
    const g = this.state.g, sp = this.curMap.spawn;
    if (!g || !sp || g.status !== 'play' || g.menuOpen || g.titleOpen || g.settingsOpen || g.adminOpen) return;
    const now = Date.now();
    this.nextSpawn = this.nextSpawn || {};
    for (const stop of ['a', 'b', 'c']) {
      const U = stop.toUpperCase(), cfg = sp[stop];
      if (!cfg || !(g['pend' + U] > 0)) continue;
      if (g['wait' + U] + g['fly' + U] >= sp.cap + (sp.pathCap || 0)) continue;
      if (this.nextSpawn[stop + g.runId] && now < this.nextSpawn[stop + g.runId]) continue;
      const wi = g.walkers.findIndex(w => !w.active);
      if (wi < 0) continue;
      this.nextSpawn[stop + g.runId] = now + sp.every;
      const k = g['spawned' + U];
      const pts = this.walkPts(stop, g['wait' + U] + g['fly' + U], k);
      const path = pts.map((p, i) => (i ? 'L' : 'M') + p[0] + ' ' + p[1]).join(' ');
      let len = 0; for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      const dur = sp.speed ? Math.round(len / sp.speed * 1000) : sp.walk;
      // время на «зебре»: автобус уступит; а если автобус уже едет через переход — человек подождёт дома
      const wins = this.zebraRects().map(r => this.spanIn(pts, r)).filter(Boolean)
        .map(z => ({ from: now + z[0] / len * dur, to: now + z[1] / len * dur, runId: g.runId }));
      if (wins.length && (g.hold || (this.busZ && wins.some(z => z.from < this.busZ.to + 300 && z.to > this.busZ.from - 300)))) continue;
      const rects = this.zebraRects();
      if (rects.some(r => { const z = this.spanIn(pts, r); return z && this.carOnZebra(r, now + z[0] / len * dur, now + z[1] / len * dur); })) continue;
      this.zWin = (this.zWin || []).concat(wins);
      const hs = cfg.houses, col = hs && hs[k % hs.length].c;
      const w = { active: true, gen: g.walkers[wi].gen + 1, stop, path, dur, c: col };
      const walkers = g.walkers.slice(); walkers[wi] = w;
      const runId = g.runId, gen = w.gen;
      this.setState({ g: Object.assign({}, g, { walkers, ['pend' + U]: g['pend' + U] - 1, ['spawned' + U]: k + 1, ['fly' + U]: g['fly' + U] + 1 }) });
      setTimeout(() => this.walkerArrived(wi, runId, gen, stop), dur);
      return; // one spawn per tick keeps state updates simple
    }
  }
  walkerArrived(wi, runId, gen, stop) {
    this.setState(s => {
      const g = s.g;
      if (!g || g.runId !== runId || !g.walkers[wi] || g.walkers[wi].gen !== gen) return null;
      const U = stop.toUpperCase(), walkers = g.walkers.slice(), who = g.walkers[wi];
      walkers[wi] = { active: false, gen };
      const upd = { walkers, ['fly' + U]: g['fly' + U] - 1 };
      if (this.mixed) {
        const sp = this.curMap.spawn, q = (g['q' + U] || []).slice(), total = sp.cap + (sp.pathCap || 0);
        const used = new Set(q.map(p => p.slot));
        let slot = 0; while (used.has(slot) && slot < total) slot++;
        q.push({ id: g.pid || 1, c: who.c, slot });
        Object.assign(upd, { ['q' + U]: q, ['wait' + U]: q.length, pid: (g.pid || 1) + 1 });
        return { g: Object.assign({}, g, upd) };
      }
      // bus already parked here with free seats: step straight in
      const atStop = g.waiting && g.bus.node === stop && !g.boarding && g.bus.load < this.cap && g['wait' + U] === 0 && this.paxColor(stop) === this.busColor;
      if (atStop) {
        upd.bus = Object.assign({}, g.bus, { load: g.bus.load + 1 });
        upd['taken' + U] = g['taken' + U] + 1;
      } else upd['wait' + U] = g['wait' + U] + 1;
      return { g: Object.assign({}, g, upd) };
    }, () => { if (this.mixed) this.boardMore(); });
  }
  footPath(stop) {
    const sp = this.curMap.spawn; if (!sp || !sp[stop] || !sp[stop].via) return 'M0 0';
    const q = this.QUEUE[stop], end = this.slotPos(q, Math.floor(sp.cap / 2));
    const pts = [sp[stop].door].concat(sp[stop].via, [[sp[stop].via[sp[stop].via.length - 1][0], end[1] + 5]]);
    return pts.map((p, i) => (i ? 'L' : 'M') + p[0] + ' ' + p[1]).join(' ');
  }
  board() {
    this.setState(s => {
      const g = s.g;
      if (!g.boarding) return null;
      if (this.mixed) {
        const stop = g.boarding, U = stop.toUpperCase(), all = g['q' + U] || [], who = all.find(p => p.id === g.boardId);
        const q = all.filter(p => p.id !== g.boardId), lc = Object.assign({}, g.leftCol);
        if (who) lc[who.c] = Math.max(0, (lc[who.c] || 0) - 1);
        return { g: Object.assign({}, g, { boarding: null, boardN: 0, boardId: null, waiting: true, lastStop: { stop, n: 1 },
          bus: { node: g.bus.node, load: g.bus.load + (who ? 1 : 0), no: g.bus.no },
          ['q' + U]: q, ['wait' + U]: q.length, ['taken' + U]: (g['taken' + U] || 0) + 1, leftCol: lc }) };
      }
      const n = g.boardN, stop = g.boarding;
      return { g: Object.assign({}, g, {
        boarding: null, boardN: 0, waiting: true, lastStop: { stop, n },
        bus: { node: g.bus.node, load: g.bus.load + n, no: g.bus.no },
        waitA: stop === 'a' ? g.waitA - n : g.waitA,
        waitB: stop === 'b' ? g.waitB - n : g.waitB,
        takenA: stop === 'a' ? g.takenA + n : g.takenA,
        takenB: stop === 'b' ? g.takenB + n : g.takenB,
        waitC: stop === 'c' ? (g.waitC || 0) - n : (g.waitC || 0),
        takenC: stop === 'c' ? (g.takenC || 0) + n : (g.takenC || 0)
      }) };
    }, () => this.boardMore());
  }
  // people who reached the platform during the boarding animation get on too
  boardMore() {
    const g = this.state.g;
    if (!g || !g.waiting || g.boarding || g.moving) return;
    const stop = this.stopOf(g.bus.node);
    if (!['a', 'b', 'c'].includes(stop) || (this.curMap.passNodes || []).includes(g.bus.node)) return;
    if (this.mixed) {
      const mine = (g['q' + stop.toUpperCase()] || []).filter(p => p.c === this.busColor);
      if (!mine.length || g.bus.load >= this.cap) return;
      this.stopT('boardTimer');
      this.boardTimer = this.after('boardTimer', () => { this.boardTimer = null; this.board(); }, this.STEP_MS);
      this.setState({ g: Object.assign({}, g, { waiting: false, boarding: stop, boardN: 1, boardDelay: 0, boardId: mine[0].id }) });
      return;
    }
    if (this.paxColor(stop) !== this.busColor) return;
    const left = stop === 'a' ? g.waitA : stop === 'b' ? g.waitB : (g.waitC || 0);
    const n = Math.min(this.cap - g.bus.load, left);
    if (n <= 0) return;
    this.stopT('boardTimer');
    this.boardTimer = this.after('boardTimer', () => { this.boardTimer = null; this.board(); }, this.STEP_MS);
    this.setState({ g: Object.assign({}, g, { waiting: false, boarding: stop, boardN: 1, boardDelay: 0 }) });
  }
  // watchdog: never let the level sit with no control and no pending timer
  tick() {
    const g = this.state.g;
    if (!g || g.status !== 'play' || g.titleOpen || g.menuOpen || g.settingsOpen || g.adminOpen) return;
    if (!this.clock) this.startClock();
    if (g.moving && !this.moveTimer) { this.arrive(); return; }
    if (g.boarding && !this.boardTimer) { this.board(); return; }
    if (!g.moving && !g.waiting && !g.boarding && !this.timer) this.schedule(150);
    // last-resort unstick: if nothing has changed and nothing is pending, resume
    const sig = [g.bus.node, g.bus.load, g.moving, g.waiting, !!g.boarding, g.delivered].join('|');
    const pending = this.timer || this.moveTimer || this.boardTimer;
    const controls = g.waiting && (g.bus.node === 'j1' || !!this.STOPS[g.bus.node] || !!this.exitFork(g.bus.node, g.route));
    if (sig === this._sig && !pending && !controls) {
      this._stuck = (this._stuck || 0) + 1;
      if (this._stuck > 3) { this._stuck = 0; this.setState(s => ({ g: Object.assign({}, s.g, { waiting: false, boarding: null, boardN: 0, moving: false }) }), () => this.schedule(80)); }
    } else { this._stuck = 0; }
    this._sig = sig;
  }
  reset() {
    this.stopT('boardTimer');
    this.boardTimer = null;
    this.stopT('moveTimer');
    this.moveTimer = null;
    clearTimeout(this.arriveTimer); this.stopT('crashTimer');
    clearTimeout(this.timer);
    // win advances to the next level, a loss replays the current one
    const cur = this.state.g;
    const next = cur && cur.status === 'win' ? Math.min(cur.level + 1, this.LEVELS.length) : (cur ? cur.level : 1);
    if (cur && cur.status === 'win') cur.unlocked = Math.max(cur.unlocked || 1, next);
    // land at the tunnel mouth with no transition, then start driving
    this.setState({ g: this.newGame(next) });
    this.startClock();
    this.schedule(700);
  }
  get QUEUE() {
    const m = this.curMap, base = { rowGap: 4, stagger: 4, step: 11, perRow: 10, max: 50 };
    return { a: Object.assign({}, base, m.qa), b: Object.assign({}, base, m.qb), c: Object.assign({}, base, m.qc || m.qa) };
  }
  // queue order -> spot: first sp.cap on the platform, the rest stand along the footpath
  pathPoint(pq, d) {
    for (let i = 0; i < pq.length - 1; i++) {
      const a = pq[i], b = pq[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (d <= L) return [a[0] + (b[0] - a[0]) * d / L, a[1] + (b[1] - a[1]) * d / L, i];
      d -= L;
    }
    const z = pq[pq.length - 1]; return [z[0], z[1], pq.length - 2];
  }
  qPos(stop, i) {
    const sp = this.curMap.spawn, q = this.QUEUE[stop];
    if (!sp || !sp[stop] || !sp[stop].pathQ || i < sp.cap) return this.slotPos(q, i);
    const p = this.pathPoint(sp[stop].pathQ, 6 + (i - sp.cap) * 11);
    return [Math.round(p[0] - 5), Math.round(p[1] - 5)];
  }
  walkPts(stop, i, k) {
    // several houses per stop: passengers leave them in turn
    const sp = this.curMap.spawn, all = sp[stop], cfg = all.houses ? all.houses[(k || 0) % all.houses.length] : all;
    const t = this.qPos(stop, i), end = [t[0] + 5, t[1] + 5];
    if (!cfg.pathQ || i < sp.cap) return [cfg.door].concat(cfg.via, [end]);
    const seg = this.pathPoint(cfg.pathQ, 6 + (i - sp.cap) * 11)[2];
    // walk from the house back along the path only as far as the target spot
    return [cfg.door].concat(cfg.pathQ.slice(seg + 1).reverse(), [end]);
  }
  slotPos(q, idx) {
    const row = Math.floor(idx / q.perRow), col = idx % q.perRow;
    const S = this.TOKEN, G = S + 1;
    if (q.vertical) return [q.x + row * G, q.y + 2 + (q.rtl ? q.perRow - 1 - col : col) * G];
    if (q.rtl) return [q.x + (q.perRow - 1 - col) * G + (row % 2) * Math.round(G / 2), q.y + 9 - row * G];
    return [q.x + col * G + (row % 2) * Math.round(G / 2), q.y + 9 - row * G];
  }
  TOKEN = 10;
  STEP_MS = 230; DOOR_MS = 300;
  // world point of the bus front door (right-hand side of travel)
  doorPt(g) {
    const b = g.bus, dir = g.route || g.dir || 'up', iN = this.IDX[b.node];
    if (iN == null) return null;
    const d = Math.max(0, this.cum(dir)[iN] - this.backAt(b.node, dir));
    const p = this.pointAt(dir, d + 3), p2 = this.pointAt(dir, d + 7);
    const dx = p2[0] - p[0], dy = p2[1] - p[1], L = Math.hypot(dx, dy) || 1;
    return [p[0] - dy / L * 7, p[1] + dx / L * 7];
  }
  queueMixed(stop) {
    const g = this.state.g, sp = this.curMap.spawn, q = this.QUEUE[stop];
    const total = sp.cap + (sp.pathCap || 0), people = g['q' + stop.toUpperCase()] || [];
    const door = g.boarding === stop ? this.doorPt(g) : null, bd = g.boardDelay || 0;
    const bySlot = {}; people.forEach((p, i) => { bySlot[p.slot] = { p, i }; });
    const list = [];
    for (let slot = 0; slot < total; slot++) {
      const e = bySlot[slot], occupied = !!e;
      const boarding = occupied && g.boarding === stop && e.p.id === g.boardId;
      // пустое место ждёт там, где встанет следующий пришедший
      const pos = this.qPos(stop, occupied ? Math.min(e.i, total - 1) : Math.min(people.length, total - 1)), px = pos[0], py = pos[1];
      const spr = 'url(art/pax-td-' + (occupied ? e.p.c : 'yellow') + '.png)';
      const o = {};
      for (let k = 1; k <= 8; k++) { o['f' + k] = spr; o['wn' + k] = 'none'; }
      list.push(Object.assign(o, {
        idle: spr, back: spr, left: px + 'px', top: py + 'px', opIdle: occupied ? 1 : 0, backName: 'none',
        trans: boarding
          ? 'transform ' + (this.STEP_MS * 0.85 / 1000).toFixed(2) + 's ease-in ' + bd + 's,opacity .12s ease ' + (bd + this.STEP_MS * 0.7 / 1000).toFixed(2) + 's'
          : (occupied ? 'left .2s ease-out,top .2s ease-out' : 'none'),
        arriveName: 'none', arriveDelay: '0s', sx: '0px', sy: '0px', walkDelay: '0s',
        tx: boarding && door ? Math.round(door[0] - px - 5) + 'px' : '0px',
        ty: boarding ? (door ? Math.round(door[1] - py - 5) : -9) + 'px' : '0px',
        scale: boarding ? '0.6' : '1.00',
        op: boarding || !occupied ? '0' : '1', delay: '0s', flip: 'none'
      }));
    }
    return { list, extra: '' };
  }
  queue(stop, n, boardingN, arriving, taken) {
    if (this.mixed && this.curMap.spawn) return this.queueMixed(stop);
    const q = this.QUEUE[stop], shown = Math.min(n, q.max), list = [];
    const g = this.state.g, sp = this.curMap.spawn;
    const door = boardingN > 0 && g ? this.doorPt(g) : null, bd = g && g.boardDelay ? g.boardDelay : 0;
    if (sp) arriving = null; // walk-ins are drawn by the walker layer
    const total = sp ? sp.cap + (sp.pathCap || 0) : Math.min(q.max, this.props.stopCrowd ?? this.level(g ? g.level : 1).crowd);
    const base = Math.min(taken || 0, Math.max(0, total - shown));
    // every slot keeps its own DOM node for the whole level, so nobody is ever re-bound
    for (let slot = 0; slot < total; slot++) {
      // spawn maps: arrival k stands in slot k % cap; occupied = k in [taken, taken + n)
      const i = sp ? ((slot - (taken || 0) % total) + total) % total : slot - base;
      const occupied = i >= 0 && i < shown;
      const who = this.PAX_SPRITE[this.paxColor(stop)] || 3;
      const wk = who;
      const boarding = occupied && i < boardingN;
      // only slots added after the last count increase walk in from the house
      const fresh = occupied && !!arriving && slot >= (arriving.from || 0);
      // spawn maps: each node keeps its person; position follows queue order so the line steps forward
      const pos = sp ? this.qPos(stop, Math.min(i, total - 1)) : this.slotPos(q, slot), px = pos[0], py = pos[1];
      const rest = '1.00';
      const e = { };
      for (let s = 1; s <= 8; s++) {
        e['f' + s] = this.paxSprite(stop);
        e['wn' + s] = fresh ? 'paxw' + s : 'none';
      }
      list.push(Object.assign(e, {
        idle: this.paxSprite(stop),
        back: this.paxSprite(stop),
        left: px + 'px', top: py + 'px',
        opIdle: fresh || !occupied ? 0 : 1,
        backName: 'none',
        // boarding = step up into the bus on the spot, no walking across the platform
        trans: boarding
          ? 'transform ' + (this.STEP_MS * 0.85 / 1000).toFixed(2) + 's ease-in ' + bd + 's,opacity .12s ease ' + (bd + this.STEP_MS * 0.7 / 1000).toFixed(2) + 's'
          : (sp && occupied ? 'left .2s ease-out,top .2s ease-out' : 'none'),
        arriveName: fresh ? 'paxin' : 'none',
        arriveDelay: fresh ? (i * 0.14).toFixed(2) + 's' : '0s',
        sx: (fresh ? q.home[0] - px : 0) + 'px',
        sy: (fresh ? q.home[1] - py : 0) + 'px',
        walkDelay: fresh ? (i * 0.16).toFixed(2) + 's' : '0s',
        tx: boarding && door ? Math.round(door[0] - px - 5) + 'px' : '0px',
        ty: boarding ? (door ? Math.round(door[1] - py - 5) : -9) + 'px' : '0px',
        scale: boarding ? '0.6' : rest,
        op: boarding || !occupied ? '0' : '1',
        delay: boarding ? (i * 0.16).toFixed(2) + 's' : '0s',
        flip: 'none'
      }));
    }
    return { list, extra: n > total ? '+' + (n - total) + ' ждут' : '' };
  }
  // shift the driving line onto the right-hand lane (perpendicular offset)
  LANE = 9;
  lanePts(dir) {
    const m = this.curMap, baked = m['lane' + dir.charAt(0).toUpperCase() + dir.slice(1)];
    if (baked) return baked;
    const pts = this.ROUTES[dir], out = [];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[Math.max(0, i - 1)], c = pts[Math.min(pts.length - 1, i + 1)];
      const dx = c[0] - a[0], dy = c[1] - a[1], len = Math.hypot(dx, dy) || 1;
      // ease the lane offset out through tight corners: offsetting a polyline
      // outward on a sharp bend throws the line off the asphalt
      const inV = [pts[i][0] - a[0], pts[i][1] - a[1]], outV = [c[0] - pts[i][0], c[1] - pts[i][1]];
      const l1 = Math.hypot(inV[0], inV[1]) || 1, l2 = Math.hypot(outV[0], outV[1]) || 1;
      const cos = (inV[0] * outV[0] + inV[1] * outV[1]) / (l1 * l2);
      const k = Math.max(0.15, Math.min(1, (cos + 1) / 2 * 1.35));
      const off = this.LANE * k;
      out.push([pts[i][0] - dy / len * off, pts[i][1] + dx / len * off]);
    }
    return out;
  }
  pathStr(dir) { return this.lanePts(dir).map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' '); }
  // the «ВПЕРЁД» button always sits just ahead of where the bus actually stopped
  goSpot(g) {
    const ov = this.curMap.goSpotBy && this.curMap.goSpotBy[g.bus.node];
    if (ov) return ov;
    const node = g.bus.node, dir = (node === 'a' ? 'up' : node === 'b' ? 'down' : node === 'c' ? 'mid' : node === 'd' ? 'downLeft' : (g.route || 'up'));
    const cum = this.cum(dir), i = this.IDX[node] != null ? this.IDX[node] : 0;
    const back = this.backAt(node, dir);
    const d0 = Math.max(0, cum[i] - back);
    // clear of the sprite: half the bus (17px) + a 16px gap
    const p = this.pointAt(dir, d0 + 33);
    const q = this.pointAt(dir, d0 + 43);
    const dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy) || 1;
    return [Math.round(q[0] + dx / L * 8), Math.round(q[1] + dy / L * 8)];
  }
  busView(g) {
    const cap = this.cap, b = g.bus, seats = [];
    const HEADS = ['#e8b98a','#d99a6c','#f0cfa6','#c98a63','#eac094','#dba878','#f2d8b4'];
    for (let i = 0; i < cap; i++) seats.push({ c: i < b.load ? HEADS[i % HEADS.length] : 'rgba(180,205,215,.35)' });
    const per = 2, blocks = [], fill = b.load >= cap ? '#e8a33d' : '#69c47f';
    for (let k = 0; k < Math.ceil(cap / per); k++) {
      const got = Math.max(0, Math.min(per, b.load - k * per));
      blocks.push({ h: got >= per ? '100%' : got > 0 ? '50%' : '0%', c: fill });
    }
    const atStart = b.node === 'IN' || b.node === 'j1';
    const dir = atStart && !g.moving ? g.dir : (g.route || 'up');
    const pts = this.ROUTES[dir], cum = this.cum(dir);
    const i = this.IDX[b.node] != null ? this.IDX[b.node] : 0;
    const j = Math.max(0, Math.min(i - 1, pts.length - 2));
    // heading of the leg actually being driven (mid-leg tangent of the road polyline)
    const PREV = { j1: 'IN', a: 'j1', b: 'j1', c: 'j1', d: 'j2', j2: dir === 'up' ? 'a' : dir === 'mid' ? 'c' : 'b', F: dir === 'downLeft' ? 'd' : 'j2', G: 'F', OUT: this.IDX.G != null ? 'G' : 'F' };
    const nodePt = (nd) => pts[this.IDX[nd]];
    const idx = this.IDX[b.node] != null ? this.IDX[b.node] : 0;
    let pA, pB;
    if (g.moving) { // direction of travel
      pB = nodePt(b.node) || pts[0];
      pA = PREV[b.node] ? nodePt(PREV[b.node]) : pts[0];
    } else { // standing: take the flatter of the two lanes meeting at this node
      const i0 = Math.max(0, Math.min(idx, pts.length - 2));
      const ang = (p, q) => Math.abs(Math.atan2(q[1] - p[1], q[0] - p[0]));
      const inA = pts[Math.max(0, i0 - 1)], inB = pts[i0];
      const outA = pts[i0], outB = pts[Math.min(i0 + 1, pts.length - 1)];
      if (i0 > 0 && ang(inA, inB) <= ang(outA, outB)) { pA = inA; pB = inB; }
      else { pA = outA; pB = outB; }
    }
    const heading = Math.atan2(pB[1] - pA[1], pB[0] - pA[0]) * 180 / Math.PI;
    // descent uses the ¾ sprite (already drawn at ~28°); climbs damp the side sprite's tilt
    const useIso = g.moving && Math.abs(heading) > 22;
    // the ¾ sprite's own axis is ~+20°; align it with the lane, damped so steep ramps stay readable
    // wrapper no longer auto-rotates: point the sprite along the lane ourselves
    // (iso art is drawn at ~+20°, so subtract that from the target heading)
    const spriteRot = Math.round(useIso ? heading - 20 : heading) + 'deg';
    const rot = '0deg';
    const mv = g.moving;
    // offset from the bus anchor to a point 46px behind it along the lane
    const cumL = this.cum(dir), iNode = this.IDX[b.node] != null ? this.IDX[b.node] : 0;
    const dNow = Math.max(0, cumL[iNode] - this.backAt(b.node, dir));
    const pHere = this.pointAt(dir, dNow), pBack = this.pointAt(dir, Math.max(0, dNow - 46));
    const chipDelta = [Math.round(pBack[0] - pHere[0]), Math.round(pBack[1] - pHere[1])];
    // waiting at the fork: the lane already curves there, so cancel the path tangent
    // and let the bus stand square to the stop line
    const pFwd = this.pointAt(dir, dNow + 4), pRear = this.pointAt(dir, Math.max(0, dNow - 4));
    const localTan = Math.atan2(pFwd[1] - pRear[1], pFwd[0] - pRear[0]) * 180 / Math.PI;
    const tdRot = (!g.moving && b.node === 'j1') ? Math.round(-localTan) + 'deg' : '0deg';
    const below = dir === 'down' && (b.node === 'b' || b.node === 'j1' || b.node === 'j2');
    const back = this.backAt(b.node, dir);
    return { path: this.pathStr(dir), dist: this.visDist(g).toFixed(1) + 'px', rot: rot, img: 'art/bus-td' + this.busSuffix(this.busColor) + '.png', imgOpen: 'art/bus-td-open' + this.busSuffix(this.busColor) + '.png',
      rollName: mv && !useIso ? 'busroll' : 'none', bobName: mv ? 'busbob' : 'none',
      op1: useIso ? 0 : (mv ? 0 : 1), op2: 0, op3: 0, op4: 0,
      isoOp: useIso ? 1 : 0, spriteRot: spriteRot, tdRot: tdRot,
      gaugeOp: (b.node === 'IN' || b.node === 'OUT' || !this.opts.loadBadge) ? 0 : 1,
      shadowOp: this.opts.busShadow ? 1 : 0,
      doorOpen: (g.boarding || (g.waiting && ['a', 'b', 'c', 'd'].includes(b.node))) ? 1 : 0,
      // on vertical stretches the «ВПЕРЁД» button sits below the bus, so the
      // load chip moves out to the side instead of stacking under it
      // chip always sits behind the bus, i.e. opposite the «ВПЕРЁД» button
      gaugeLeft: (36 + chipDelta[0] - 49) + 'px',
      gaugeTop: (this.curMap.chipBelow && (b.node === 'a' || b.node === 'b' || b.node === 'c') ? 25 : (20 + chipDelta[1] - 9)) + 'px',
      tagTop: below ? '-44px' : '64px',
      blocks: blocks,
      gaugeFill: b.load >= cap ? '#e8a33d' : '#69c47f',
      trans: g.fresh ? 'none' : 'offset-distance ' + (g.moveDur || 0.9).toFixed(2) + 's linear',
      seats, load: b.load + '/' + cap };
  }
  renderVals() {
    if (!this.spawner) this.spawner = setInterval(() => { this.spawnTick(); this.trafficTick(); }, 100);
    const g = this.state.g, goal = this.goal;
    const playing = g.status === 'play' && !g.menuOpen && !g.titleOpen && !g.settingsOpen && !g.adminOpen;
    this.trackPlay(playing);
    if (playing) this.thawBus(); else if (g.status === 'play') this.freezeBus();
    const CAR_FILTER = { red: 'none', blue: 'hue-rotate(205deg) saturate(1.1)', green: 'hue-rotate(110deg) saturate(.9)', yellow: 'hue-rotate(45deg) brightness(1.15)' };
    const carList = this.curMap.cars && this.cars && this._carRun === g.runId ? this.cars.map(c => {
      const v = c.axis === 'v', back = (c.x1 || 0) < (c.x0 || 0);
      return { left: v ? c.lane : 0, top: v ? 0 : (c.lane || 0), x0: c.x0 || 0, x1: c.x1 || 0,
        rest: (v ? 'translateY' : 'translateX') + '(-200px)', op: c.active ? 1 : 0,
        anim: c.active ? (v ? 'carrunY' : 'carrun') + (c.gen % 2) : 'none', dur: ((c.ms || 1000) / 1000).toFixed(2) + 's',
        rot: v ? (back ? '-90deg' : '90deg') : (back ? '180deg' : '0deg'), filter: CAR_FILTER[c.color] || 'none' };
    }) : [];
    const xf = g.waiting && g.status === 'play' ? this.exitFork(g.bus.node, g.route) : null, xd = xf && playing ? this.exitDangers(g) : {};
    const XIMG = { S: ['art/btn-down.png', '90deg'], E: ['art/btn-down.png', '90deg'], U: ['art/btn-down.png', '0deg'], D: ['art/btn-up.png', '0deg'] };
    const exitBtns = xf ? Object.keys(xf.opts).map(k => ({ x: xf.btn[k][0], y: xf.btn[k][1], img: XIMG[k][0], rot: XIMG[k][1],
      dangerOp: xd[k] ? 1 : 0, tint: xd[k] ? 'hue-rotate(-58deg) saturate(3.2) brightness(.9)' : '', pick: () => this.go('x' + k) })) : [];
    const names = ['Спальный район','Заводская окраина','Старый центр','Мост через реку','Рынок','Промзона','Университет','Кольцо','Аэропорт','Ночная смена'];
    const levels = names.map((name, i) => {
      const n = i + 1, locked = n > 2, done = n === 1, k = 4 + n * 2;
      return { n, name, goalLabel: (goal + (n - 1) * 10) + ' пас.',
        mapUp: 'M0 44 L' + (30 + n) + ' 44 L' + k * 8 + ' 14 L110 14 L150 44',
        mapDown: 'M' + (30 + n) + ' 44 L' + k * 7 + ' 62 L108 62 L150 44',
        veil: locked ? 'rgba(27,36,29,.42)' : 'transparent',
        lockIcon: locked ? '🔒' : '',
        starLabel: done ? '★★☆' : locked ? '' : 'НОВЫЙ',
        starColor: done ? '#e8a33d' : '#3f9b5c' };
    });
    const settings = [
      { name:'Звук', hint:'двигатели, двери', on:true },
      { name:'Музыка', hint:'фон смены', on:true },
      { name:'Вибрация', hint:'на смене маршрута', on:false },
      { name:'Подсказки', hint:'стрелки на стоп-линии', on:true },
      { name:'Автопауза', hint:'при выходе из игры', on:true },
      { name:'Крупный шрифт', hint:'для мелких экранов', on:false }
    ].map(s => ({ name: s.name, hint: s.hint, trackBg: s.on ? '#3f9b5c' : '#d9d5c8', knobLeft: s.on ? '23px' : '3px' }));
    const crowd = this.props.stopCrowd ?? this.level(g.level).crowd;
    const minTrips = Math.ceil(crowd / this.cap) * (this.level(g.level).stops || 2);
    // bus.no is bumped when a bus enters the tunnel, so finished trips = no - 1
    const trips = Math.max(1, g.bus.no - 1);
    const stars = trips <= minTrips ? '★★★' : trips <= minTrips + 1 ? '★★☆' : '★☆☆';
    const plural = (n, a, b, c) => { const m10 = n % 10, m100 = n % 100; return m10 === 1 && m100 !== 11 ? a : m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14) ? b : c; };
    const tripsTxt = trips + ' ' + plural(trips, 'рейс', 'рейса', 'рейсов');
    const nextCfg = this.level(g.level + 1);
    const nextTxt = nextCfg ? this.goalOf(g.level + 1) + ' пас. за ' + Math.round(nextCfg.seconds / 60) + ' мин.' : '';
    return { levels, settings, g: {
      delivered: g.delivered, goal, waitA: g.waitA, waitB: g.waitB,
      pct: Math.min(100, Math.round(g.delivered / goal * 100)) + '%',
      queueA: this.queue('a', g.waitA, g.boarding === 'a' ? g.boardN : 0, g.arriving && g.arriving.stop === 'a' ? g.arriving : null, g.takenA),
      queueB: this.queue('b', g.waitB, g.boarding === 'b' ? g.boardN : 0, g.arriving && g.arriving.stop === 'b' ? g.arriving : null, g.takenB),
      queueC: this.curMap.qc ? this.queue('c', g.waitC || 0, g.boarding === 'c' ? g.boardN : 0, null, g.takenC || 0) : { list: [], extra: '' },
      waitC: g.waitC || 0,
      hasMid: !!this.curMap.mid,
      hasUp: !this.curMap.noUp,
      trafficOn: !!this.curMap.traffic,
      carY: this.curMap.traffic ? this.curMap.traffic.y : 0,
      carPlay: (g.status !== 'play' || g.menuOpen || g.titleOpen || g.settingsOpen || g.adminOpen) ? 'paused' : 'running',
      spawnOn: !!this.curMap.spawn,
      // значки над домами убраны
      houseBadges: false ? ['a', 'b', 'c'].filter(k => this.curMap.spawn[k]).flatMap(k => (this.curMap.spawn[k].houses || [this.curMap.spawn[k]]).filter(h => h.badge).map(h => [k, h])).map(([k, h]) => ({
        x: h.badge[0], y: h.badge[1],
        color: ({ yellow: '#f2c14e', red: '#e8524a', blue: '#3d8fe0', green: '#45b864', purple: '#9b5de5' })[this.paxColor(k)] || '#f2c14e',
        sprite: this.paxSprite(k) })) : [],
      footA: this.footPath('a'), footB: this.footPath('b'),
      walkers: (this.curMap.spawn && g.walkers ? g.walkers : []).map(w => ({
        path: w.path || 'M0 0', op: w.active ? 1 : 0,
        anim: w.active ? 'paxwalk' + (w.gen % 2) : 'none',
        step: w.active ? 'paxstep' : 'none',
        dur: ((w.dur || (this.curMap.spawn && this.curMap.spawn.walk) || 2600) / 1000) + 's',
        sprite: w.c ? 'url(art/pax-td-' + w.c + '.png)' : this.paxSprite(w.stop || 'a') })),
      goRot: (this.curMap.goRotBy && this.curMap.goRotBy[g.bus.node === 'j2' ? 'j2_' + g.route : g.bus.node]) || this.curMap.goRot || '0deg',
      arrowMidX: (this.curMap.arrowMid || [-99, -99])[0], arrowMidY: (this.curMap.arrowMid || [-99, -99])[1],
      midRot: this.curMap.midRot || '-90deg',
      nameCX: (this.curMap.nameC || [-200, -200])[0], nameCY: (this.curMap.nameC || [-200, -200])[1],
      nameCShow: this.curMap.nameC && this.opts.stopNames ? 1 : 0,
      buses: [this.busView(g)],
      slA: g.waiting && g.bus.node === 'j1' ? 1 : 0,
      slB: g.waiting && g.bus.node === 'j2' ? 1 : 0,
      waitingUp: g.waiting && g.bus.node === 'j1',
      arrowW: this.curMap.arrowW || 26,
      arrowX: this.curMap.arrow[0],
      arrowUpY: this.curMap.arrow[1],
      arrowDownY: this.curMap.arrowDown ? this.curMap.arrowDown[1] : (this.curMap.arrow[2]),
      bgUrl: this.curMap.bg ? 'url(' + this.curMap.bg + ')' : 'none',
      grassUrl: this.curMap.grid ? 'url(art/kit/grass.webp)' : 'none',
      mapTiles: this.curMap.tiles || [],
      cars: carList,
      coins: this.coinsTotal(), coinPopN: g.coinPop ? g.coinPop.n : 0, coinAnim: g.coinPop ? 'coinpop' + (g.coinPop.k % 2) : 'none',
      nextShow: !!this.curMap.busColors, nextImg: 'art/bus-td' + this.busSuffix(g.nextCol) + '.png',
      coinsLine: g.coinsRun ? '+' + g.coinsRun + ' монет за уровень' : '',
      exitBtns,
      ...(() => { const j = g.status === 'play' ? this.jamWarn() : null; return { jamShow: !!j, jamX: j ? Math.round(j[0]) : -99, jamY: j ? Math.round(j[1]) : -99 }; })(),
      // стрелка «вверх» и «ВПЕРЁД» на выезде сверху краснеют, пока поворот грозит аварией
      ...(() => {
        const dz = playing ? this.dangers(g) : {}, up = !!dz.up, go = !!(dz.merge || dz.go), fk = !!dz.fork, md = !!dz.mid, dn = !!dz.down;
        const tint = 'hue-rotate(-58deg) saturate(3.2) brightness(.9)';
        return { upDangerOp: up ? 1 : 0, upTint: up ? tint : '', goDangerOp: go ? 1 : 0, goTint: go ? tint : '',
          forkDangerOp: fk ? 1 : 0, forkTint: fk ? tint : '',
          forkSDangerOp: fk || dz.forkS ? 1 : 0, forkSTint: fk || dz.forkS ? 'hue-rotate(-20deg) saturate(3.2) brightness(.85)' : '',
          forkLDangerOp: fk || dz.forkL ? 1 : 0, forkLTint: fk || dz.forkL ? tint : '',
          midDangerOp: md ? 1 : 0, midTint: md ? tint : '', downDangerOp: dn ? 1 : 0, downTint: dn ? 'hue-rotate(-20deg) saturate(3.2) brightness(.85)' : '' };
      })(),
      crashShow: !!g.crash, crashX: g.crashAt ? g.crashAt[0] : -99, crashY: g.crashAt ? g.crashAt[1] : -99,
      strollers: ((this.curMap.grid && this.curMap.grid.strollers) || []).map(st => {
        // туда и обратно по той же тропинке, ~35 px/с как на первом уровне
        const pts = st.path.concat(st.path.slice(0, -1).reverse());
        let len = 0; for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
        return { path: pts.map((q, i) => (i ? 'L' : 'M') + q[0] + ' ' + q[1]).join(' '), dur: (len / 35).toFixed(1) + 's',
          delay: '-' + (st.delay || 0) + 's', sprite: 'url(art/pax-td-' + st.color + '.png)' };
      }),
      slLen: this.curMap.slLen || 48,
      sl1X: this.curMap.sl1[0], sl1Y: this.curMap.sl1[1],
      sl2X: this.curMap.sl2[0], sl2Y: this.curMap.sl2[1],
      nameAX: this.curMap.nameA[0], nameAY: this.curMap.nameA[1],
      nameBX: this.curMap.nameB[0], nameBY: this.curMap.nameB[1],
      j2Fork: !!(g.waiting && g.bus.node === 'j2' && this.curMap.forkJ2 && g.route === this.curMap.forkJ2.route),
      goShow: g.waiting && g.bus.node !== 'j1' && !(g.bus.node === 'j2' && this.curMap.forkJ2 && g.route === this.curMap.forkJ2.route) && !this.exitFork(g.bus.node, g.route),
      forkSRot: (this.curMap.forkJ2 && this.curMap.forkJ2.sRot) || '0deg', forkLRot: (this.curMap.forkJ2 && this.curMap.forkJ2.lRot) || '90deg',
      arrowDX: this.curMap.arrowDown ? this.curMap.arrowDown[0] : (this.curMap.arrow || [0])[0], downRot: this.curMap.downRot || '0deg',
      forkSX: this.curMap.forkJ2 ? this.curMap.forkJ2.straight[0] : -99, forkSY: this.curMap.forkJ2 ? this.curMap.forkJ2.straight[1] : -99,
      forkLX: this.curMap.forkJ2 ? this.curMap.forkJ2.left[0] : -99, forkLY: this.curMap.forkJ2 ? this.curMap.forkJ2.left[1] : -99,
      onForkStraight: () => this.go('straight'), onForkLeft: () => this.go('left'),
      nameALabel: this.curMap.nameALabel || 'СЕВЕРНАЯ', nameBLabel: this.curMap.nameBLabel || 'ЮЖНАЯ', nameCLabel: this.curMap.nameCLabel || 'ЦЕНТРАЛЬНАЯ',
      lifeOn: (g.level || 1) === 1,
      ...this.tutorial(g),
      tutX: (this.curMap.tutPos || [422, 58])[1] < 50 ? Math.max(500, (this.curMap.tutPos || [422, 58])[0]) : (this.curMap.tutPos || [422, 58])[0], tutY: (this.curMap.tutPos || [422, 58])[1],
      goX: this.goSpot(g)[0] - 14,
      goY: this.goSpot(g)[1] - 14,
      clock: Math.floor(g.timeLeft / 60) + ':' + String(g.timeLeft % 60).padStart(2, '0'),
      clockColor: g.timeLeft <= 15 ? '#c2453f' : g.timeLeft <= 40 ? '#d88a1f' : '#1b241d',
      over: g.status !== 'play' && (!g.crash || !!g.crashCard),
      stars: g.status === 'win' ? stars : '☆☆☆',
      levelKicker: 'УРОВЕНЬ ' + g.level + ' · ' + this.level(g.level).name,
      taskLabel: 'УРОВЕНЬ ' + g.level,
      overTitle: g.status === 'win' ? 'Все на работе!' : g.crash ? 'Авария!' : 'Время вышло!',
      overBtn: g.status === 'win'
        ? (g.level < this.LEVELS.length ? 'УРОВЕНЬ ' + (g.level + 1) : 'ЕЩЁ РАЗ')
        : 'ЕЩЁ РАЗ',
      overText: g.status === 'win'
        ? (g.level < this.LEVELS.length
            ? 'Отвезено ' + g.delivered + ' пас. за ' + tripsTxt + ' (минимум ' + minTrips + '). Открыт уровень ' + (g.level + 1) + ' — ' + nextCfg.name.toLowerCase() + ': ' + nextTxt
            : 'Отвезено ' + g.delivered + ' пас. за ' + tripsTxt + ' (минимум ' + minTrips + '). Все маршруты пройдены!')
        : g.crash && g.crashKind === 'jam' ? 'Машины столкнулись на перекрёстке: очередь за автобусом выросла до перекрёстка. Не держи автобус на улице слишком долго.'
        : g.crash ? 'Автобус повернул наперерез машине. Поворачивай, только когда встречная полоса свободна.'
        : 'Отвезено ' + g.delivered + ' из ' + goal + '. Не задерживай автобус на стоп-линиях — выбирай остановку заранее.',
      menuOpen: !!g.menuOpen,
      titleOpen: !!g.titleOpen,
      progressLabel: Math.max(g.unlocked || 1, g.level) + ' / 10 маршрутов',
      onPlay: () => this.play(),
      onMenu: () => this.openMenu(),
      onCloseMenu: () => this.closeMenu(),
      onExit: () => this.exitToTitle(),
      settingsOpen: !!g.settingsOpen,
      slShow: this.opts.stopLines && this.curMap.hideStopLines !== true ? 1 : 0,
      loadShow: this.opts.loadBadge ? 1 : 0,
      busLoad: g.bus.load + '/' + this.cap,
      busBlocks: this.busView(g).blocks,
      nameShow: this.opts.stopNames ? 1 : 0,
      hudScale: this.opts.bigFont ? 1.22 : 1,
      optionList: this.OPTIONS.map(o => ({
        name: o.name, hint: o.hint,
        trackBg: this.opts[o.key] ? '#3f9b5c' : '#d9d5c8',
        knobLeft: this.opts[o.key] ? '21px' : '3px',
        onToggle: () => this.toggleOption(o.key)
      })),
      adminOpen: !!g.adminOpen,
      unlockedCount: Math.max(g.unlocked || 1, g.level),
      mapCount: Object.keys(this.MAPS).length,
      capInfo: this.cap + ' мест',
      adminLevels: this.ALL_NAMES.map((name, i) => {
        const n = i + 1, hasMap = !!this.MAPS[n], open = n <= Math.max(g.unlocked || 1, g.level);
        const cfg = n <= this.LEVELS.length ? this.level(n) : null;
        return { n, name,
          rules: cfg ? this.goalOf(n) + ' пас · ' + cfg.seconds + ' с' : 'правил нет',
          stateLabel: n === g.level ? 'ИДЁТ' : open ? 'OPEN' : 'LOCK',
          stateColor: n === g.level ? '#f2c14e' : open ? '#69c47f' : '#5f7367',
          border: n === g.level ? '#f2c14e' : open ? '#33453a' : '#26332a',
          btnLabel: hasMap ? 'ЗАПУСТИТЬ' : 'НЕТ КАРТЫ',
          btnBg: hasMap ? '#f2c14e' : '#26332a',
          btnFg: hasMap ? '#22190a' : '#5f7367',
          cursor: hasMap ? 'pointer' : 'default',
          onStart: hasMap ? () => { this.setUnlocked(Math.max(g.unlocked || 1, n)); this.startLevel(n); } : () => {} };
      }),
      onAdmin: () => this.openAdmin(),
      onCloseAdmin: () => this.closeAdmin(),
      onUnlockAll: () => this.setUnlocked(10),
      onLockAll: () => this.setUnlocked(1),
      onSettings: () => this.openSettings(),
      onCloseSettings: () => this.closeSettings(),
      onResetProgress: () => this.resetProgress(),
      levelPicker: this.ALL_NAMES.map((name, i) => {
        const n = i + 1, unlocked = n <= Math.max(g.unlocked || 1, g.level);
        const cfg = n <= this.LEVELS.length ? this.level(n) : null;
        return { n, name,
          goalLabel: cfg ? this.goalOf(n) + ' пас. · ' + cfg.seconds + ' с' : 'скоро',
          badge: n === g.level ? 'ИДЁТ' : unlocked ? 'ОТКРЫТ' : '🔒',
          badgeColor: n === g.level ? '#3f9b5c' : unlocked ? '#8b8677' : '#b0aa9c',
          border: n === g.level ? '#3f9b5c' : '#e4dfd0',
          cursor: unlocked ? 'pointer' : 'default',
          opacity: unlocked ? 1 : 0.5,
          onPick: unlocked ? () => this.startLevel(n) : () => {} };
      }),
      onUp: () => this.go('up'), onDown: () => this.go('down'), onMid: () => this.go('mid'),
      onStep: () => this.go(null), onReset: () => this.reset()
    } };
  }
}
