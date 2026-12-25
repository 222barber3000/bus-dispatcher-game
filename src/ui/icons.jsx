// Все иконки интерфейса в одном стиле: сетка 24×24, толстая скруглённая линия
// цвета текста кнопки (currentColor) и жёлтый акцент игры там, где он к месту.
// Эмодзи и символы шрифта в интерфейсе не используем: на разных устройствах они выглядят по-разному.

export const AMBER = '#e8a33d';
const COIN = '#f2c14e', COIN_EDGE = '#c98f1c';

const line = { fill: 'none', stroke: 'currentColor', strokeWidth: 2.4, strokeLinecap: 'round', strokeLinejoin: 'round' };
const thin = { ...line, strokeWidth: 1.8 };

function Svg({ size = 16, color, style, children, title }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden={title ? undefined : 'true'} role={title ? 'img' : undefined}
      style={{ flex: 'none', display: 'block', color, overflow: 'visible', ...style }}>
      {title ? <title>{title}</title> : null}
      {children}
    </svg>
  );
}

// домик с жёлтой дверкой — «главное меню»
export const HomeIcon = p => (
  <Svg {...p}>
    <path d="M4 11.2 12 4.5l8 6.7" {...line} />
    <path d="M6.3 9.6V18a1.6 1.6 0 0 0 1.6 1.6h8.2a1.6 1.6 0 0 0 1.6-1.6V9.6" {...line} />
    <path d="M10 19.6v-4.1a2 2 0 0 1 4 0v4.1z" {...thin} fill={AMBER} />
  </Svg>
);

// сложенная карта с пунктирной дорогой — «карта мира»
export const MapIcon = p => (
  <Svg {...p}>
    <path d="M3.5 6.5 9 4.5l6 2 5.5-2v13l-5.5 2-6-2-5.5 2z" {...line} />
    <path d="M6.5 15.5c2-3 4-1 5.5-4s3.5-2.5 5-4" {...thin} strokeDasharray="1.6 2.2" stroke={AMBER} />
  </Svg>
);
// стрелки перестроения: вверх и вниз
export const UpIcon = p => (<Svg {...p}><path d="M5.5 14.5 12 8l6.5 6.5" {...line} strokeWidth={3.2} /></Svg>);
export const DownIcon = p => (<Svg {...p}><path d="M5.5 9.5 12 16l6.5-6.5" {...line} strokeWidth={3.2} /></Svg>);

// уголок «назад» и «вперёд»
export const BackIcon = p => (<Svg {...p}><path d="M14.5 5.5 8 12l6.5 6.5" {...line} strokeWidth={2.8} /></Svg>);
export const NextIcon = p => (<Svg {...p}><path d="M9.5 5.5 16 12l-6.5 6.5" {...line} strokeWidth={2.8} /></Svg>);

// пауза: две скруглённые полоски; «продолжить»: треугольник с жёлтой заливкой; «заново»: круговая стрелка
export const PauseIcon = p => (<Svg {...p}><path d="M9 6.5v11M15 6.5v11" {...line} strokeWidth={3.2} /></Svg>);
export const PlayIcon = p => (<Svg {...p}><path d="M8.5 5.8v12.4a.8.8 0 0 0 1.2.7l9.6-6.2a.8.8 0 0 0 0-1.4L9.7 5.1a.8.8 0 0 0-1.2.7z" {...line} strokeWidth={2.2} fill="currentColor" /></Svg>);
export const RestartIcon = p => (
  <Svg {...p}>
    <path d="M5.5 12a6.5 6.5 0 1 0 2-4.7" {...line} />
    <path d="M7.2 3.8v3.8H11" {...line} />
  </Svg>
);

// маршруты: путь от точки к точке с жёлтым флажком финиша
export const RoutesIcon = p => (
  <Svg {...p}>
    <circle cx="6" cy="18" r="2.2" {...line} strokeWidth={2} />
    <path d="M8.2 18h5.3a3 3 0 0 0 0-6h-3a3 3 0 0 1 0-6H16" {...line} />
    <path d="M17 3.2v6.4" {...line} />
    <path d="M17 3.6h3.6l-1 1.6 1 1.6H17z" {...thin} fill={AMBER} />
  </Svg>
);

// шестерёнка — «настройки»
export const GearIcon = p => (
  <Svg {...p}>
    <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" {...line} strokeWidth={2.2} />
    <circle cx="12" cy="12" r="3" {...thin} strokeWidth={2} fill={AMBER} />
  </Svg>
);

// пассажир — счётчик в панели уровня
export const PersonIcon = p => (
  <Svg {...p}>
    <circle cx="12" cy="7.8" r="3.7" {...line} />
    <path d="M4.8 20c.6-4.4 3.5-6.4 7.2-6.4s6.6 2 7.2 6.400" {...line} />
  </Svg>
);

// автобус спереди: жёлтое стекло, фары, колёса — «гараж»
export const BusIcon = p => (
  <Svg {...p}>
    <rect x="5" y="3.5" width="14" height="15" rx="3" {...line} />
    <path d="M7.6 6.6h8.8v4.8H7.6z" {...thin} fill={AMBER} />
    <path d="M8 18.5v2M16 18.5v2" {...line} />
    <path d="M8.4 15h.01M15.6 15h.01" {...line} strokeWidth={2.8} />
  </Svg>
);

// кубок с жёлтой чашей — «Зал славы»
export const TrophyIcon = p => (
  <Svg {...p}>
    <path d="M7.5 4h9v5.2a4.5 4.5 0 0 1-9 0z" {...line} fill={AMBER} />
    <path d="M7.5 6H4.8v1.4a3 3 0 0 0 2.9 3M16.5 6h2.7v1.4a3 3 0 0 1-2.9 3" {...thin} strokeWidth={2} />
    <path d="M12 13.7v3.6M8.3 20.3h7.4M9.6 17.3h4.8" {...line} />
  </Svg>
);

// медаль достижения: круг цвета медали (colors = [основной, край, блик]) и кубок внутри;
// locked — серая, secret — со знаком вопроса
export function Medal({ colors, size = 34, locked, secret, platinum }) {
  const [c, edge, hi] = locked ? ['#e9e5da', '#cfc9b9', '#f7f4ec'] : colors;
  const ink = locked ? '#b4ad9c' : edge;
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true" style={{ flex: 'none', display: 'block', overflow: 'visible' }}>
      {platinum && !locked ? <path d="M20 1.5 24 6l6-.6.6 6 4.4 4-3.4 4.6 3.4 4.6-4.4 4-.6 6-6-.6-4 4.5-4-4.5-6 .6-.6-6L5 24.6l3.4-4.6L5 15.4l4.4-4 .6-6 6 .6z" fill={hi} stroke={edge} strokeWidth="1.4" strokeLinejoin="round" /> : null}
      <circle cx="20" cy="20" r="14.5" fill={c} stroke={edge} strokeWidth="2.4" />
      <circle cx="20" cy="20" r="10.6" fill="none" stroke={hi} strokeWidth="1.3" opacity=".85" />
      {secret ? (
        <path d="M16.6 16.2a3.5 3.5 0 1 1 5 3.2c-1 .5-1.6 1.2-1.6 2.3M20 26h.01" fill="none" stroke={ink} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      ) : (
        <g fill="none" stroke={ink} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M15.6 12.6h8.8v4.4a4.4 4.4 0 0 1-8.8 0z" fill={hi} />
          <path d="M15.6 14h-2.2v1a2.6 2.6 0 0 0 2.5 2.6M24.4 14h2.2v1a2.6 2.6 0 0 1-2.5 2.6M20 21.4v3M16.8 27.3h6.4M17.9 24.4h4.2" />
        </g>
      )}
    </svg>
  );
}

// замок
// open — открытый замок (дужка откинута вправо)
export const LockIcon = ({ open, ...p }) => (
  <Svg {...p}>
    <path d={open ? "M8 10.5V7a4 4 0 0 1 7.8-1.2" : "M8 10.5V8a4 4 0 0 1 8 0v2.5"} {...line} />
    <rect x="5.5" y="10.5" width="13" height="10" rx="2.6" {...line} />
    <path d="M12 14.5v2" {...line} />
  </Svg>
);

// часы — цвет приходит снаружи (краснеют, когда время кончается)
export const ClockIcon = p => (
  <Svg {...p}>
    <circle cx="12" cy="12.5" r="8" {...line} />
    <path d="M12 8.5v4.2l2.8 1.8" {...line} />
  </Svg>
);

// монета игры: жёлтая, с ободком и звёздочкой, как бонус на карте
export const CoinIcon = p => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="9" fill={COIN} stroke={COIN_EDGE} strokeWidth="2" />
    <circle cx="12" cy="12" r="6.2" fill="none" stroke="#ffe39a" strokeWidth="1.2" opacity=".9" />
    <path d="m12 7.9 1.2 2.6 2.8.3-2.1 1.9.6 2.8L12 14.1l-2.5 1.4.6-2.8L8 10.8l2.8-.3z" fill={COIN_EDGE} />
  </Svg>
);

// звезда оценки: on — жёлтая, иначе пустой контур
export const StarIcon = ({ on, ...p }) => (
  <Svg {...p}>
    <path d="m12 3.6 2.5 5.2 5.7.8-4.1 4 1 5.7L12 16.6l-5.1 2.7 1-5.7-4.1-4 5.7-.8z"
      fill={on ? AMBER : 'none'} stroke={on ? '#c07f24' : '#c9c3b4'} strokeWidth="2" strokeLinejoin="round" />
  </Svg>
);
// pop — звёзды по очереди «впрыгивают» с искрой (экран итогов, класс star-pop в pseudo.css)
export function Stars({ n = 0, of = 3, size = 16, gap = 2, pop = false }) {
  return (
    <span style={{ display: 'inline-flex', gap: gap + 'px', alignItems: 'center' }} aria-label={'звёзд: ' + n + ' из ' + of} role="img">
      {Array.from({ length: of }, (_, i) => pop && i < n
        ? <span key={i} className="star-pop" style={{ '--i': i }}><StarIcon on size={size} /></span>
        : <StarIcon key={i} on={i < n} size={size} />)}
    </span>
  );
}

// рука, которая показывает, куда нажать (кончик пальца — в точке 8,2)
export const HandIcon = p => (
  <Svg {...p}>
    <path d="M6 12.8V4a2 2 0 0 1 4 0v5.6l7 1.3a3 3 0 0 1 2.4 3.3l-.6 4.3a4 4 0 0 1-4 3.4h-3.2a4 4 0 0 1-3.1-1.5L3.4 14.8a1.7 1.7 0 0 1 2.6-2.2z"
      fill="#fff" stroke="#1b241d" strokeWidth="1.7" strokeLinejoin="round" />
    <path d="M10 9.6v2.6M13.3 10.2v2.4M16.5 10.8v2.2" fill="none" stroke="#1b241d" strokeWidth="1.3" strokeLinecap="round" />
  </Svg>
);

// значки подсказок обучения
// молния — «супер-режим»
export const BoltIcon = p => (<Svg {...p}><path d="M13.5 3 5.5 13.5h6L10.5 21l8-10.5h-6z" {...line} strokeWidth={2} fill={AMBER} /></Svg>);
export const CheckIcon = p => (<Svg {...p}><path d="m5.5 12.5 4.2 4.2 8.8-9" {...line} strokeWidth={2.8} /></Svg>);
export const ArrowIcon = p => (<Svg {...p}><path d="M5 12h13M13 6.5l5.5 5.5-5.5 5.5" {...line} strokeWidth={2.6} /></Svg>);
export const AlertIcon = p => (<Svg {...p}><path d="M12 5.5v8" {...line} strokeWidth={3} /><path d="M12 18.4h.01" {...line} strokeWidth={3.4} /></Svg>);
export const WalkIcon = p => (
  <Svg {...p}>
    <circle cx="13" cy="4.6" r="1.9" fill="currentColor" />
    <path d="m9.5 20 2.3-5.5 2.6 2.3V21M11.8 14.5l.9-5.4 3.1 3 2.4.6M12.7 9.1 9.3 10.6 8.2 13.4" {...line} strokeWidth={2.2} />
  </Svg>
);
export const PaletteIcon = p => (
  <Svg {...p}>
    <path d="M12 3.8a8.2 8.2 0 1 0 0 16.4c1.3 0 1.9-.8 1.9-1.7 0-1.2-1.1-1.6-1.1-2.7 0-1 .8-1.7 1.9-1.7h2.1a3.5 3.5 0 0 0 3.4-3.5c0-3.8-3.7-6.8-8.2-6.8z" {...line} strokeWidth={2} />
    <circle cx="7.8" cy="11.5" r="1.4" fill="#e8524a" />
    <circle cx="10.4" cy="7.6" r="1.4" fill="#3f9b5c" />
    <circle cx="15" cy="7.8" r="1.4" fill="#3a7bd5" />
  </Svg>
);

// вспышка аварии на карте
export const CrashIcon = p => (
  <Svg {...p}>
    <path d="m12 2 2.2 5.3 5.2-2.6-1.9 5.5 5 2-5 2 2 5.4-5.3-2.4L12 22l-2.2-4.8-5.3 2.4 2-5.4-5-2 5-2-1.9-5.5 5.2 2.6z"
      fill="#f2c14e" stroke="#e8524a" strokeWidth="1.8" strokeLinejoin="round" />
    <path d="M12 8.6v4.4M12 16h.01" stroke="#7a1d18" strokeWidth="2.4" strokeLinecap="round" />
  </Svg>
);

// значок шага обучения по его коду
const STEP = { '✓': CheckIcon, '→': ArrowIcon, '!': AlertIcon, walk: WalkIcon, paint: PaletteIcon };
export function StepIcon({ step, size = 13 }) {
  const I = STEP[step];
  return I ? <I size={size} /> : step;
}
