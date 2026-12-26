// Бонусная монета на карте: появление, вращение, кольцо-таймер, полёт к счётчику, «пуф».
// Монету забирают нажатием: вокруг неё невидимая зона нажатия побольше самой монеты (картинка нажатий не ловит).
// Монета лежит под кнопками на карте (у них zIndex 6): если они всё же встретятся, нажимается кнопка.
// Лицо монеты — золотой кружок с ободком и номиналом (25 или 75), без значков шрифта.
const coinStyle = big => ({
  position: "absolute", inset: "0", borderRadius: "50%",
  background: "radial-gradient(circle at 35% 30%,#fff3c4,#f2c14e 50%,#c98f1c)",
  boxShadow: big ? "inset 0 0 0 1.5px #b9801a,inset 0 0 0 3px #ffe39a,0 0 8px 2px rgba(255,220,120,.9)" : "inset 0 0 0 1.5px #b9801a,inset 0 0 0 3px #ffe39a",
  display: "flex", alignItems: "center", justifyContent: "center", font: "800 7.5px/1 Unbounded", color: "#8a5d0c", letterSpacing: "-.04em",
});
const CoinFace = ({ big, value, spin, state }) => <div className={spin ? "bonus-spin" : undefined} style={{ ...coinStyle(big), animationPlayState: state }}>{value}</div>;

export default function Bonus({ g }) {
  const b = g?.bonus, f = g?.bonusFly, pf = g?.bonusPuff;
  return (
    <>
      {b ? (
        <div key={b.key} data-bonus="1" style={{ position: "absolute", left: b.x + "px", top: b.y + "px", width: "0", height: "0", zIndex: "5" }}>
          <div style={{ position: "absolute", left: "-30px", top: "-30px", width: "60px", height: "60px", transform: `scale(${b.scale})`, pointerEvents: "none" }}>
            <div className="bonus-spark" style={{ animationPlayState: b.state }}></div>
            <div style={{ position: "absolute", left: "21px", top: "36px", width: "18px", height: "5px", borderRadius: "50%", background: "rgba(30,40,25,.3)", filter: "blur(1px)" }}></div>
            <svg width="60" height="60" style={{ position: "absolute", left: "0", top: "0", transform: "rotate(-90deg)" }}>
              <circle cx="30" cy="30" r="14" fill="none" stroke="rgba(255,255,255,.55)" strokeWidth="3" />
              <circle className="bonus-ring" cx="30" cy="30" r="14" fill="none" stroke="#ffd45a" strokeWidth="3" strokeDasharray="88"
                style={{ animationDuration: `${b.life},${b.life}`, animationDelay: `0s,${b.blinkDelay}`, animationPlayState: `${b.state},${b.state}` }} />
            </svg>
            <div className="bonus-pop" style={{ position: "absolute", left: "20px", top: "20px", width: "20px", height: "20px", animationPlayState: b.state }}>
              <div className="bonus-bob" style={{ position: "absolute", inset: "0", animationPlayState: b.state }}>
                <div className="bonus-blink" style={{ position: "absolute", inset: "0", animationDelay: b.blinkDelay, animationPlayState: b.state }}>
                  <CoinFace big={b.big} value={b.value} spin state={b.state} />
                </div>
              </div>
            </div>
          </div>
          <div data-bonus-tap="1" onPointerDown={e => { e.stopPropagation(); b.onTap(); }}
            style={{ position: "absolute", left: -b.tap / 2 + "px", top: -b.tap / 2 + "px", width: b.tap + "px", height: b.tap + "px", borderRadius: "50%", cursor: "pointer", touchAction: "manipulation" }}></div>
        </div>
      ) : null}
      {f ? (
        <div key={f.key} style={{ position: "absolute", left: f.x + "px", top: f.y + "px", width: "0", height: "0", zIndex: "9", pointerEvents: "none" }}>
          <div className="bonus-plus">{f.plus}</div>
          <div className="bonus-fly-x" style={{ "--dx": f.dx }}>
            <div className="bonus-fly-y" style={{ "--dy": f.dy, position: "absolute", left: "-10px", top: "-10px", width: "20px", height: "20px" }}>
              <CoinFace value={f.value} />
            </div>
          </div>
        </div>
      ) : null}
      {pf ? (
        <div key={pf.key} style={{ position: "absolute", left: pf.x + "px", top: pf.y + "px", width: "0", height: "0", zIndex: "6", pointerEvents: "none" }}>
          <div className="bonus-puff-coin" style={{ position: "absolute", left: "-10px", top: "-10px", width: "20px", height: "20px" }}><CoinFace value={pf.value} /></div>
          <div className="bonus-puff-cloud"></div>
        </div>
      ) : null}
    </>
  );
}
