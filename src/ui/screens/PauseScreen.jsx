// Пауза посреди уровня: время, автобус, машины и пешеходы стоят, пока игрок не нажмёт «Продолжить».
// Открывается кнопкой «Пауза» на панели, клавишами Пробел / P / Esc и сама, если свернуть вкладку.
import { show } from '../helpers.js';
import { PlayIcon, RestartIcon, HomeIcon } from '../icons.jsx';

export default function PauseScreen({ g }) {
  if (!g?.pauseOpen || g?.over) return null;
  return (
    <div data-pause-card="1" onClick={g?.onResume} style={{ position: "absolute", inset: "0", zIndex: "9", background: "rgba(15,20,16,.58)", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div onClick={e => e.stopPropagation()} style={{ background: "#f7f3e8", borderRadius: "24px", padding: "24px 34px 26px", display: "flex", flexDirection: "column", alignItems: "center", gap: "10px", width: "330px", boxShadow: "0 20px 44px rgba(0,0,0,.4)" }}>
        <div style={{ font: "800 9.6px/1 ui-monospace,Menlo,monospace", color: "#8b8677", letterSpacing: ".14em" }}>
          {show(g?.levelKicker)}
        </div>
        <div style={{ font: "800 27.2px/1 Unbounded", color: "#1b241d" }}>
          Пауза
        </div>
        <div style={{ font: "600 10.4px/1.4 Onest", color: "#6b675c", textAlign: "center" }}>
          {show(g?.pauseLine)}
        </div>
        <div className="btn btn-primary" data-resume="1" onClick={g?.onResume} style={{ "--d": "5px", marginTop: "6px", padding: "13px 30px", borderRadius: "14px", font: "800 12px/1 Unbounded" }}>
          <PlayIcon size={15} />
          ПРОДОЛЖИТЬ
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <div className="btn btn-light" onClick={g?.onRestart} style={{ padding: "11px 16px", borderRadius: "14px", font: "800 9.6px/1 Onest" }}>
            <RestartIcon size={15} />
            ЗАНОВО
          </div>
          <div className="btn btn-light" onClick={g?.onExit} style={{ padding: "11px 16px", borderRadius: "14px", font: "800 9.6px/1 Onest" }}>
            <HomeIcon size={15} />
            В МЕНЮ
          </div>
        </div>
        <div style={{ font: "600 8.8px/1 Onest", color: "#a8a294" }}>
          Прогресс и монеты сохраняются сами
        </div>
      </div>
    </div>
  );
}
