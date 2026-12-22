// Переключатель сложности: три кнопки в ряд. Стоит в меню маршрутов и в настройках.
import { show, each } from './helpers.js';

export default function DifficultyPicker({ g, where }) {
  return (
    <div data-difficulty={where} role="radiogroup" aria-label="Сложность" style={{ display: "flex", flex: "none", gap: "3px", padding: "3px", borderRadius: "11px", background: "#e4dfd0" }}>
      {each(g?.difficulties).map(d => (
        <div key={d.id} data-difficulty-id={d.id} role="radio" aria-checked={!!d.on} tabIndex={0} onClick={d.onPick}
          onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); d.onPick(); } }}
          style={{ height: "24px", padding: "0 10px", borderRadius: "8px", display: "flex", alignItems: "center", font: "800 9.6px/1 Onest", cursor: "pointer", color: d.on ? "#fff" : "#6b675c", background: d.on ? "#3f9b5c" : "transparent", transition: "background .18s" }}>
          {show(d.name)}
        </div>
      ))}
    </div>
  );
}
