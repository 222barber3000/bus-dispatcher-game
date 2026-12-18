// Экран «Поверните телефон»: виден только на сенсорном экране в вертикальном положении
// (показ и скрытие целиком в stage.css, без логики игры).
export default function RotateHint() {
  return (
    <div className="rotate-hint" role="alert">
      <svg className="rotate-phone" width="74" height="74" viewBox="0 0 74 74" aria-hidden="true">
        <rect x="22" y="8" width="30" height="58" rx="6" fill="#fff" stroke="#1b241d" strokeWidth="4" />
        <rect x="33" y="14" width="8" height="3" rx="1.5" fill="#1b241d" />
      </svg>
      <div className="rotate-title">Поверните телефон</div>
      <div className="rotate-text">Игра идёт в горизонтальном положении</div>
    </div>
  );
}
