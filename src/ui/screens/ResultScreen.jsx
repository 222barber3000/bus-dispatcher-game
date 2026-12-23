// Итоги уровня: победа или поражение, звёзды, рекорд.
import { show, each, press } from '../helpers.js';
import { Stars, StarIcon, CoinIcon, HomeIcon, LockIcon } from '../icons.jsx';

export default function ResultScreen({ g }) {
  // много строк (новый автобус, бонусные монеты, ушедшие торопыги): окно шире и плотнее,
  // чтобы целиком поместиться в высоту сцены, 390 точек
  const tight = [g?.newBus, g?.bestLine, g?.bonusLine, g?.goneLine, g?.coinsLine].filter(Boolean).length > 2;
  return (
    <>
      {g?.over ? (
        <>
          <div className="ui-dim" style={{ background: "rgba(15,20,16,.74)" }}>
            <div className="ui-window" data-result="1" style={{ padding: tight ? "15px 30px 17px" : "26px 34px", display: "flex", flexDirection: "column", alignItems: "center", gap: tight ? "6px" : "10px", width: tight ? "440px" : "390px" }}>
              <div style={{ font: "800 9.6px/1 ui-monospace,Menlo,monospace", color: "#8b8677", letterSpacing: ".14em" }}>
                {show(g?.levelKicker)}
              </div>
              <div style={{ font: "800 27.2px/1 Unbounded", color: "#1b241d" }}>
                {show(g?.overTitle)}
              </div>
              <Stars n={g?.stars} size={26} gap={4} pop />
              {each(g?.starGoals).length ? (
                <div style={{ display: "flex", flexDirection: "column", gap: "4px", alignSelf: "stretch", padding: "2px 6px" }}>
                  {each(g?.starGoals).map((sg, i13) => (
                    <div key={i13} style={{ display: "flex", alignItems: "center", gap: "7px", font: "700 10px/1.2 Onest", color: sg?.color }}>
                      <StarIcon on={sg?.on} size={13} />
                      {show(sg?.text)}
                    </div>
                  ))}
                </div>
              ) : null}
              <div style={{ font: "600 10.4px/1.4 Onest", color: "#6b675c", textAlign: "center" }}>
                {show(g?.overText)}
              </div>
              {g?.bestLine ? (
                <div style={{ font: "800 9.6px/1.3 Onest", color: "#3f9b5c", textAlign: "center" }}>
                  {show(g?.bestLine)}
                </div>
              ) : null}
              {g?.bonusLine || g?.goneLine ? (
                <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: tight ? "4px 16px" : "10px 16px" }}>
                  {g?.bonusLine ? (
                    <div style={{ font: "700 9.6px/1.3 Onest", color: "#b07d14", textAlign: "center" }}>
                      {show(g?.bonusLine)}
                    </div>
                  ) : null}
                  {g?.goneLine ? (
                    <div style={{ font: "700 9.6px/1.3 Onest", color: "#c0453e", textAlign: "center" }}>
                      {show(g?.goneLine)}
                    </div>
                  ) : null}
                </div>
              ) : null}
              {g?.newBus ? (
                <div data-new-bus="1" style={{ alignSelf: "stretch", display: "flex", alignItems: "center", gap: "10px", background: "#fff4d8", border: "2px solid #ecc97a", borderRadius: "14px", padding: "6px 10px" }}>
                  <div style={{ position: "relative", flex: "none", width: "64px", display: "flex", justifyContent: "center" }}>
                    <img src={g.newBus.img} alt="" draggable="false" style={{ width: g.newBus.w, maxWidth: "64px", display: "block" }} />
                    <div style={{ position: "absolute", right: "-4px", top: "-10px", width: "22px", height: "22px", borderRadius: "50%", background: "#3f9b5c", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 0 0 2px #fff" }}>
                      <LockIcon size={13} open />
                    </div>
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: "3px" }}>
                    <div style={{ font: "800 11px/1.1 Unbounded", color: "#1b241d" }}>{show(g.newBus.title)}</div>
                    <div style={{ font: "600 9px/1.35 Onest", color: "#6b675c" }}>{show(g.newBus.text)}</div>
                  </div>
                </div>
              ) : null}
              {g?.coinsLine ? (
                <>
                  <div style={{ display: "flex", alignItems: "center", gap: "6px", font: `800 ${tight ? 10 : 12}px/1.25 Unbounded`, color: "#b07d14" }}>
                    <CoinIcon size={16} />
                    {show(g?.coinsLine)}
                  </div>
                </>
              ) : null}
              <div style={{ marginTop: tight ? "2px" : "6px", display: "flex", alignItems: "center", gap: "10px" }}>
                <div className="btn btn-primary" {...press(g?.onReset)} style={{ "--d": "5px", padding: "13px 28px", borderRadius: "14px", font: "800 12px/1 Unbounded" }}>
                  {show(g?.overBtn)}
                </div>
                <div className="btn btn-light" {...press(g?.onExit)} style={{ padding: "13px 18px", borderRadius: "14px", font: "800 9.6px/1 Onest" }}>
                  <HomeIcon size={16} />
                  В МЕНЮ
                </div>
              </div>
            </div>
          </div>
        </>
      ) : null}
    </>
  );
}
