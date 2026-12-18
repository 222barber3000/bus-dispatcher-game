// Гараж: модели автобуса, улучшения и покраска за монеты. Открывается с заставки.
import { Fragment } from 'react';
import { show, each } from '../helpers.js';

const card = { background: "#fff", border: "2px solid #e4dfd0", borderRadius: "14px", padding: "10px 12px", boxSizing: "border-box", display: "flex", flexDirection: "column", gap: "6px" };
const btn = { height: "28px", borderRadius: "9px", display: "flex", alignItems: "center", justifyContent: "center", font: "800 10px/1 Onest", cursor: "pointer", border: "2px solid #e4dfd0" };

export default function Garage({ g }) {
  if (!g?.garageOpen) return null;
  return (
    <div data-garage="1" style={{ position: "absolute", inset: "0", zIndex: "12", background: "#f7f3e8", padding: "18px 24px", boxSizing: "border-box", display: "flex", flexDirection: "column", gap: "10px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
        <div className="hover-5" onClick={g?.onCloseGarage} style={{ width: "32px", height: "32px", borderRadius: "10px", background: "#fff", border: "2px solid #e4dfd0", display: "flex", alignItems: "center", justifyContent: "center", font: "800 13px/1 Onest", color: "#4c4a41", cursor: "pointer" }}>
          ‹
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: "3px" }}>
          <div style={{ font: "800 20px/1 Unbounded", color: "#1b241d" }}>Гараж</div>
          <div style={{ font: "600 9.6px/1 Onest", color: "#a8a294" }}>Выбранная модель и улучшения работают на всех уровнях</div>
        </div>
        <div style={{ flex: "1" }}></div>
        <div data-garage-coins="1" style={{ height: "32px", padding: "0 14px", borderRadius: "10px", background: "#fff4d8", border: "2px solid #ecc97a", display: "flex", alignItems: "center", gap: "6px", font: "800 12px/1 Unbounded", color: "#22190a" }}>
          🪙 {show(g?.coins)}
        </div>
      </div>
      <div style={{ display: "flex", gap: "8px" }}>
        {each(g?.garageTabs).map((t, i) => (
          <div key={i} className="hover-5" data-garage-tab={i} onClick={t.onPick} style={{ ...btn, padding: "0 16px", background: t.on ? "#1b241d" : "#fff", color: t.on ? "#fff" : "#4c4a41", borderColor: t.on ? "#1b241d" : "#e4dfd0" }}>{show(t.name)}</div>
        ))}
      </div>
      {g?.garageTab === 'models' ? (
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "10px" }}>
        {each(g?.garageModels).map((m, i) => (
          <Fragment key={i}>
            <div style={{ ...card, borderColor: m.border }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", height: "26px" }}>
                <div style={{ font: "800 13px/1 Unbounded", color: "#1b241d" }}>{show(m.name)}</div>
                <img src={m.img} style={{ width: m.lenW, height: "26px" }} />
              </div>
              <div style={{ font: "700 10px/1 Onest", color: "#4c4a41" }}>{show(m.seats)} · {show(m.speed)}</div>
              <div style={{ font: "600 9px/1.35 Onest", color: "#8b8677", minHeight: "36px" }}>{show(m.about)}</div>
              <div className="hover-5" data-garage-model={i} onClick={m.onPick} style={{ ...btn, background: m.btnBg, color: m.btnFg }}>{show(m.btnLabel)}</div>
            </div>
          </Fragment>
        ))}
      </div>
      ) : null}
      {g?.garageTab === 'upgrades' ? (
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
        {each(g?.garageUpgrades).map((u, i) => (
          <Fragment key={i}>
            <div style={{ ...card, flexDirection: "row", alignItems: "center", gap: "10px" }}>
              <div style={{ flex: "1", display: "flex", flexDirection: "column", gap: "4px" }}>
                <div style={{ font: "800 12px/1 Unbounded", color: "#1b241d" }}>{show(u.name)}</div>
                <div style={{ font: "600 9px/1.35 Onest", color: "#8b8677" }}>{show(u.about)}</div>
                <div style={{ font: "700 9px/1 Onest", color: "#4c4a41" }}>{show(u.levelLabel)}</div>
              </div>
              <div className="hover-5" data-garage-upgrade={i} onClick={u.onBuy} style={{ ...btn, width: "92px", background: u.btnBg, color: u.btnFg }}>{show(u.btnLabel)}</div>
            </div>
          </Fragment>
        ))}
      </div>
      ) : null}
      {g?.garageTab === 'paints' ? (
        <>
          <div style={{ font: "600 9.6px/1.3 Onest", color: "#8b8677" }}>Раскраска видна на уровнях, где цвет автобуса ничего не значит. На цветных уровнях автобус в цвете своих пассажиров.</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(5,1fr)", gap: "10px" }}>
            {each(g?.garagePaints).map((p, i) => (
              <div key={i} style={{ ...card, borderColor: p.border, alignItems: "center" }}>
                <div style={{ position: "relative", width: "88px", height: "43px" }}>
                  <img src={p.img} style={{ position: "absolute", inset: "0", width: "100%", height: "100%", filter: p.filter }} />
                  {p.overlay !== 'none' ? <div style={{ position: "absolute", inset: "0", background: p.overlay, WebkitMaskImage: `url(${p.img})`, maskImage: `url(${p.img})`, WebkitMaskSize: "100% 100%", maskSize: "100% 100%" }}></div> : null}
                </div>
                <div style={{ font: "800 11px/1 Unbounded", color: "#1b241d" }}>{show(p.name)}</div>
                <div className="hover-5" data-garage-paint={i} onClick={p.onPick} style={{ ...btn, alignSelf: "stretch", background: p.btnBg, color: p.btnFg }}>{show(p.btnLabel)}</div>
              </div>
            ))}
          </div>
        </>
      ) : null}
    </div>
  );
}
