// Гараж: модели автобуса, улучшения и покраска за монеты. Открывается с заставки.
import { Fragment, useRef, useEffect } from 'react';
import { BackIcon, NextIcon, CoinIcon, LockIcon } from '../icons.jsx';
import { show, each, press } from '../helpers.js';
import { bandClip } from '../../game/colors.js';
import './garage.css';

const card = { background: "#fff", border: "2px solid #e4dfd0", borderRadius: "14px", padding: "10px 12px", boxSizing: "border-box", display: "flex", flexDirection: "column", gap: "6px" };
const btn = { height: "30px", borderRadius: "10px", font: "800 10px/1 Onest" };

export default function Garage({ g }) {
  if (!g?.garageOpen) return null;
  return (
    <div data-garage="1" className="ui-screen" style={{ zIndex: "12", padding: "12px 18px", boxSizing: "border-box", display: "flex", flexDirection: "column", gap: "10px" }}>
      {g?.garageTab === 'models' ? <Showcase s={g?.garageShow} f={g?.garageFleet} /> : null}
      <div style={{ position: "relative", zIndex: "3", display: "flex", alignItems: "center", gap: "10px" }}>
        <div className="btn btn-light btn-sm" {...press(g?.onCloseGarage)} style={{ width: "34px", height: "34px", borderRadius: "11px", font: "800 13px/1 Onest" }} aria-label="Назад">
          <BackIcon size={16} />
        </div>
        <div className={g?.garageTab === 'models' ? "glass" : undefined} style={{ height: "32px", padding: g?.garageTab === 'models' ? "0 12px" : "0", borderRadius: "10px", font: "700 15px/32px Unbounded" }}>Гараж</div>
        <div style={{ display: "flex", gap: "6px", marginLeft: "4px" }}>
          {each(g?.garageTabs).map((t, i) => (
            <div key={i} className={"btn btn-sm " + (t.on ? "btn-ink" : "btn-light")} data-garage-tab={i} {...press(t.onPick)} style={{ ...btn, height: "32px", padding: "0 14px" }}>{show(t.name)}</div>
          ))}
        </div>
        <div style={{ flex: "1" }}></div>
        <div data-garage-coins="1" style={{ height: "32px", padding: "0 14px", borderRadius: "10px", background: "#fff4d8", border: "2px solid #ecc97a", display: "flex", alignItems: "center", gap: "6px", font: "800 12px/1 Unbounded", color: "#22190a" }}>
          <CoinIcon size={16} /> {show(g?.coins)}
        </div>
      </div>
      {g?.garageTab === 'upgrades' ? <div style={{ font: "600 9.6px/1 Onest", color: "#a8a294" }}>Улучшения работают на всех автобусах парка и на всех уровнях</div> : null}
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
              <div className={"btn btn-sm btn-" + u.btnKind} data-garage-upgrade={i} {...press(u.onBuy)} style={{ ...btn, width: "92px" }}>{show(u.btnLabel)}{u.btnCoin ? <CoinIcon size={13} /> : null}</div>
            </div>
          </Fragment>
        ))}
      </div>
      ) : null}
      {g?.garageTab === 'paints' ? (
        <>
          <div style={{ font: "600 9.6px/1.3 Onest", color: "#8b8677" }}>Раскраска видна на уровнях, где цвет автобуса ничего не значит. На цветных уровнях автобус в цвете своих пассажиров, а «Цветной кузов» добавляет ему цвета.</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(5,1fr)", gap: "10px" }}>
            {each(g?.garagePaints).map((p, i) => (
              <div key={i} style={{ ...card, borderColor: p.border, alignItems: "center" }}>
                <div style={{ position: "relative", width: "88px", height: "43px" }}>
                  <img src={p.img} style={{ position: "absolute", inset: "0", width: "100%", height: "100%", filter: p.filter }} />
                  {p.overlay !== 'none' ? <div style={{ position: "absolute", inset: "4% 0 48% 0", background: p.overlay }}></div> : null}
                </div>
                <div style={{ font: "800 11px/1 Unbounded", color: "#1b241d" }}>{show(p.name)}</div>
                <div className={"btn btn-sm btn-" + p.btnKind} data-garage-paint={i} {...press(p.onPick)} style={{ ...btn, alignSelf: "stretch" }}>{show(p.btnLabel)}{p.btnCoin ? <CoinIcon size={13} /> : null}</div>
              </div>
            ))}
          </div>
          {g?.garageMulti ? <MultiCard m={g.garageMulti} /> : null}
        </>
      ) : null}
    </div>
  );
}

// «Цветной кузов»: перекраска в несколько цветов, на цветных уровнях автобус берёт пассажиров каждого.
function MultiCard({ m }) {
  return (
    <div data-garage-multi="1" style={{ ...card, flexDirection: "row", alignItems: "center", gap: "14px", padding: "8px 12px" }}>
      <div style={{ position: "relative", width: "88px", height: "43px", flex: "none" }}>
        <img src={m.img} style={{ position: "absolute", inset: "0", width: "100%", height: "100%", objectFit: "contain" }} />
        {m.bands.map(b => <img key={b.c} src={b.img} style={{ position: "absolute", inset: "0", width: "100%", height: "100%", objectFit: "contain", clipPath: bandClip(b) }} />)}
      </div>
      <div style={{ flex: "1", display: "flex", flexDirection: "column", gap: "4px" }}>
        <div style={{ font: "800 12px/1 Unbounded", color: "#1b241d" }}>{show(m.name)}</div>
        <div style={{ font: "600 9px/1.35 Onest", color: "#8b8677" }}>{show(m.about)}</div>
        <div style={{ font: "700 9px/1 Onest", color: "#4c4a41" }}>{show(m.levelLabel)}{m.nextLabel ? ' · ' + m.nextLabel : ''}</div>
      </div>
      <div className={"btn btn-sm btn-" + m.btnKind} data-garage-multi-buy="1" {...press(m.onBuy)} style={{ ...btn, width: "92px" }}>{show(m.btnLabel)}{m.btnCoin ? <CoinIcon size={13} /> : null}</div>
    </div>
  );
}

// Витрина: автобус на платформе, стрелки и свайп, ниже характеристики и кнопка.
function Showcase({ s, f }) {
  const sx = useRef(null);
  useEffect(() => {
    if (!s) return undefined;
    const onKey = e => { if (e.key === 'ArrowLeft') s.onPrev(); else if (e.key === 'ArrowRight') s.onNext(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [s?.onPrev, s?.onNext]);
  if (!s) return null;
  const down = e => { sx.current = e.clientX; };
  const up = e => {
    if (sx.current == null) return;
    const dx = e.clientX - sx.current; sx.current = null;
    if (Math.abs(dx) > 40) (dx < 0 ? s.onNext : s.onPrev)();
  };
  return (
    <>
      <div className="gar-stage" data-garage-stage="1" style={{ backgroundImage: "url(art/garage/room.webp)", backgroundSize: "100% 100%" }} onPointerDown={down} onPointerUp={up} onPointerCancel={() => { sx.current = null; }}>
        <div className="glass gar-name" data-garage-name="1">
          {show(s.name)}
          {s.chip ? <div><span className={"gar-chip" + (s.chipNew ? " new" : "") + (s.chipHave ? " have" : "") + (s.chipLock ? " lock" : "")}>{s.chipLock ? <LockIcon size={10} /> : null}{show(s.chip)}</span></div> : null}
        </div>
        {f ? <Fleet f={f} /> : null}
        <div className="gar-dots">{each(s.dots).map((on, i) => <i key={i} className={on ? "on" : ""}></i>)}</div>
        <div key={s.key} className={"gar-bus" + (s.dir ? " gar-in-" + s.dir : "") + (s.locked ? " gar-locked" : "")} style={{ '--fx': s.foot[0] * -100 + '%', '--fy': s.foot[1] * -100 + '%' }}>
          <img className="gar-shadow" src={s.shadow} alt="" />
          <img src={s.img} alt="" draggable="false" style={{ width: s.imgW, filter: s.locked || s.paintFilter === 'none' ? undefined : s.paintFilter }} />
          {s.locked ? (
            <div className="gar-lock" data-garage-lock="1">
              <div className="gar-lock-ic"><LockIcon size={30} /></div>
              <div className="gar-lock-t">{show(s.lockText)}</div>
            </div>
          ) : null}
        </div>
        <div className="btn btn-light gar-arr" data-garage-prev="1" onPointerDown={e => e.stopPropagation()} {...press(s.onPrev)} style={{ left: "22px" }} aria-label="Предыдущая модель"><BackIcon size={22} /></div>
        <div className="btn btn-light gar-arr" data-garage-next="1" onPointerDown={e => e.stopPropagation()} {...press(s.onNext)} style={{ right: "22px" }} aria-label="Следующая модель"><NextIcon size={22} /></div>
      </div>
      <div className="gar-panel">
        <div className="gar-stats">
          {each(s.stats).map((t, i) => (
            <div key={i} className="gar-st">
              <span>{show(t.name)}</span>
              <div className="gar-bar">{[1, 2, 3, 4, 5].map(k => <i key={k} className={k <= t.n ? "f " + t.cls : ""}></i>)}</div>
              <b>{show(t.val)}</b>
            </div>
          ))}
        </div>
        <div className="gar-buy">
          <div className="gar-about">{show(s.about)}</div>
          <div className="gar-price" data-garage-price="1">{show(s.priceNote)}</div>
          <div className={"btn btn-" + s.btnKind} data-garage-buy="1" {...press(s.onPick)} style={{ height: "38px", borderRadius: "11px", font: "800 12px/1 Onest" }}>{s.btnLock ? <LockIcon size={15} /> : null}{show(s.btnLabel)}{s.btnCoin ? <CoinIcon size={15} /> : null}</div>
        </div>
      </div>
    </>
  );
}

// Парк: все купленные автобусы. Каждый — ещё одно место на маршруте (на уровне едут одновременно).
function Fleet({ f }) {
  return (
    <div className="glass gar-fleet" data-garage-fleet="1" onPointerDown={e => e.stopPropagation()}>
      <div className="gar-fleet-t">{show(f.title)}</div>
      <div className="gar-fleet-pics">
        {each(f.pics).map((p, i) => <img key={i} src={p.img} alt={p.name} title={p.name} draggable="false" style={{ width: p.w }} />)}
      </div>
      <div className="gar-fleet-h">{show(f.hint)}</div>
    </div>
  );
}
