// Фоновая жизнь города: прохожие на тротуарах и клюющие птицы (только для красоты).

export default function CityLife({ g }) {
  return (
    <>
      {g?.lifeOn ? (
        <>
          <div style={{ position: "absolute", left: "-30px", top: "169px", width: "0", height: "0", zIndex: "3", animationName: "pedR", animationDuration: "26s", animationTimingFunction: "linear", animationIterationCount: "infinite", animationDelay: "3s", animationPlayState: g?.carPlay }}>
            <div style={{ position: "absolute", left: "-5px", top: "-5px", width: "10px", height: "10px", backgroundImage: "url(art/pax-td-red.png)", backgroundSize: "contain", backgroundRepeat: "no-repeat", filter: "drop-shadow(0 1px 1px rgba(20,30,20,.35))", transform: "rotate(90deg)", animationName: "pedbob", animationDuration: ".42s", animationIterationCount: "infinite" }}></div>
          </div>
          <div style={{ position: "absolute", left: "-30px", top: "169px", width: "0", height: "0", zIndex: "3", animationName: "pedR", animationDuration: "26s", animationTimingFunction: "linear", animationIterationCount: "infinite", animationDelay: "16s", animationPlayState: g?.carPlay }}>
            <div style={{ position: "absolute", left: "-5px", top: "-5px", width: "10px", height: "10px", backgroundImage: "url(art/pax-td-blue.png)", backgroundSize: "contain", backgroundRepeat: "no-repeat", filter: "drop-shadow(0 1px 1px rgba(20,30,20,.35))", transform: "rotate(90deg)", animationName: "pedbob", animationDuration: ".42s", animationIterationCount: "infinite" }}></div>
          </div>
          <div style={{ position: "absolute", left: "870px", top: "174px", width: "0", height: "0", zIndex: "3", animationName: "pedL", animationDuration: "29s", animationTimingFunction: "linear", animationIterationCount: "infinite", animationDelay: "8s", animationPlayState: g?.carPlay }}>
            <div style={{ position: "absolute", left: "-5px", top: "-5px", width: "10px", height: "10px", backgroundImage: "url(art/pax-td-green.png)", backgroundSize: "contain", backgroundRepeat: "no-repeat", filter: "drop-shadow(0 1px 1px rgba(20,30,20,.35))", transform: "rotate(-90deg)", animationName: "pedbob", animationDuration: ".42s", animationIterationCount: "infinite" }}></div>
          </div>
          <div style={{ position: "absolute", left: "870px", top: "174px", width: "0", height: "0", zIndex: "3", animationName: "pedL", animationDuration: "29s", animationTimingFunction: "linear", animationIterationCount: "infinite", animationDelay: "21s", animationPlayState: g?.carPlay }}>
            <div style={{ position: "absolute", left: "-5px", top: "-5px", width: "10px", height: "10px", backgroundImage: "url(art/pax-td-purple.png)", backgroundSize: "contain", backgroundRepeat: "no-repeat", filter: "drop-shadow(0 1px 1px rgba(20,30,20,.35))", transform: "rotate(-90deg)", animationName: "pedbob", animationDuration: ".42s", animationIterationCount: "infinite" }}></div>
          </div>
          <div style={{ position: "absolute", left: "-30px", top: "283px", width: "0", height: "0", zIndex: "3", animationName: "pedR", animationDuration: "24s", animationTimingFunction: "linear", animationIterationCount: "infinite", animationDelay: "7s", animationPlayState: g?.carPlay }}>
            <div style={{ position: "absolute", left: "-5px", top: "-5px", width: "10px", height: "10px", backgroundImage: "url(art/pax-td-purple.png)", backgroundSize: "contain", backgroundRepeat: "no-repeat", filter: "drop-shadow(0 1px 1px rgba(20,30,20,.35))", transform: "rotate(90deg)", animationName: "pedbob", animationDuration: ".42s", animationIterationCount: "infinite" }}></div>
          </div>
          <div style={{ position: "absolute", left: "870px", top: "289px", width: "0", height: "0", zIndex: "3", animationName: "pedL", animationDuration: "27s", animationTimingFunction: "linear", animationIterationCount: "infinite", animationDelay: "11s", animationPlayState: g?.carPlay }}>
            <div style={{ position: "absolute", left: "-5px", top: "-5px", width: "10px", height: "10px", backgroundImage: "url(art/pax-td-blue.png)", backgroundSize: "contain", backgroundRepeat: "no-repeat", filter: "drop-shadow(0 1px 1px rgba(20,30,20,.35))", transform: "rotate(-90deg)", animationName: "pedbob", animationDuration: ".42s", animationIterationCount: "infinite" }}></div>
          </div>
          <div style={{ position: "absolute", left: "-30px", top: "283px", width: "0", height: "0", zIndex: "3", animationName: "pedR", animationDuration: "24s", animationTimingFunction: "linear", animationIterationCount: "infinite", animationDelay: "0s", animationPlayState: g?.carPlay }}>
            <div style={{ position: "absolute", left: "-5px", top: "-5px", width: "10px", height: "10px", backgroundImage: "url(art/pax-td-blue.png)", backgroundSize: "contain", backgroundRepeat: "no-repeat", filter: "drop-shadow(0 1px 1px rgba(20,30,20,.35))", transform: "rotate(90deg)", animationName: "pedbob", animationDuration: ".42s", animationIterationCount: "infinite" }}></div>
          </div>
          <div style={{ position: "absolute", left: "-30px", top: "283px", width: "0", height: "0", zIndex: "3", animationName: "pedR", animationDuration: "24s", animationTimingFunction: "linear", animationIterationCount: "infinite", animationDelay: "13s", animationPlayState: g?.carPlay }}>
            <div style={{ position: "absolute", left: "-5px", top: "-5px", width: "10px", height: "10px", backgroundImage: "url(art/pax-td-green.png)", backgroundSize: "contain", backgroundRepeat: "no-repeat", filter: "drop-shadow(0 1px 1px rgba(20,30,20,.35))", transform: "rotate(90deg)", animationName: "pedbob", animationDuration: ".42s", animationIterationCount: "infinite" }}></div>
          </div>
          <div style={{ position: "absolute", left: "870px", top: "289px", width: "0", height: "0", zIndex: "3", animationName: "pedL", animationDuration: "27s", animationTimingFunction: "linear", animationIterationCount: "infinite", animationDelay: "5s", animationPlayState: g?.carPlay }}>
            <div style={{ position: "absolute", left: "-5px", top: "-5px", width: "10px", height: "10px", backgroundImage: "url(art/pax-td-red.png)", backgroundSize: "contain", backgroundRepeat: "no-repeat", filter: "drop-shadow(0 1px 1px rgba(20,30,20,.35))", transform: "rotate(-90deg)", animationName: "pedbob", animationDuration: ".42s", animationIterationCount: "infinite" }}></div>
          </div>
          <div style={{ position: "absolute", left: "870px", top: "289px", width: "0", height: "0", zIndex: "3", animationName: "pedL", animationDuration: "27s", animationTimingFunction: "linear", animationIterationCount: "infinite", animationDelay: "18s", animationPlayState: g?.carPlay }}>
            <div style={{ position: "absolute", left: "-5px", top: "-5px", width: "10px", height: "10px", backgroundImage: "url(art/pax-td-purple.png)", backgroundSize: "contain", backgroundRepeat: "no-repeat", filter: "drop-shadow(0 1px 1px rgba(20,30,20,.35))", transform: "rotate(-90deg)", animationName: "pedbob", animationDuration: ".42s", animationIterationCount: "infinite" }}></div>
          </div>
          <div style={{ position: "absolute", left: "298px", top: "300px", width: "7px", height: "5px", zIndex: "3", transform: "scaleX(1)" }}>
            <div style={{ position: "absolute", left: "0", top: "0", width: "7px", height: "5px", transformOrigin: "70% 60%", animationName: "peck", animationDuration: "2.6s", animationIterationCount: "infinite", animationDelay: "0s" }}>
              <div style={{ position: "absolute", left: "0", top: ".5px", width: "5.5px", height: "4px", borderRadius: "50%", background: "#9aa0a6", boxShadow: "0 1px 1px rgba(20,30,20,.3)" }}></div>
              <div style={{ position: "absolute", left: "4px", top: "0", width: "3px", height: "3px", borderRadius: "50%", background: "#6c7379" }}></div>
              <div style={{ position: "absolute", left: "6.6px", top: "1.2px", width: "1.4px", height: ".8px", background: "#e0a33a" }}></div>
            </div>
          </div>
          <div style={{ position: "absolute", left: "306px", top: "304px", width: "7px", height: "5px", zIndex: "3", transform: "scaleX(-1)" }}>
            <div style={{ position: "absolute", left: "0", top: "0", width: "7px", height: "5px", transformOrigin: "70% 60%", animationName: "peck", animationDuration: "2.6s", animationIterationCount: "infinite", animationDelay: "0.9s" }}>
              <div style={{ position: "absolute", left: "0", top: ".5px", width: "5.5px", height: "4px", borderRadius: "50%", background: "#9aa0a6", boxShadow: "0 1px 1px rgba(20,30,20,.3)" }}></div>
              <div style={{ position: "absolute", left: "4px", top: "0", width: "3px", height: "3px", borderRadius: "50%", background: "#6c7379" }}></div>
              <div style={{ position: "absolute", left: "6.6px", top: "1.2px", width: "1.4px", height: ".8px", background: "#e0a33a" }}></div>
            </div>
          </div>
          <div style={{ position: "absolute", left: "338px", top: "270px", width: "7px", height: "5px", zIndex: "3", transform: "scaleX(1)" }}>
            <div style={{ position: "absolute", left: "0", top: "0", width: "7px", height: "5px", transformOrigin: "70% 60%", animationName: "peck", animationDuration: "2.6s", animationIterationCount: "infinite", animationDelay: "1.7s" }}>
              <div style={{ position: "absolute", left: "0", top: ".5px", width: "5.5px", height: "4px", borderRadius: "50%", background: "#9aa0a6", boxShadow: "0 1px 1px rgba(20,30,20,.3)" }}></div>
              <div style={{ position: "absolute", left: "4px", top: "0", width: "3px", height: "3px", borderRadius: "50%", background: "#6c7379" }}></div>
              <div style={{ position: "absolute", left: "6.6px", top: "1.2px", width: "1.4px", height: ".8px", background: "#e0a33a" }}></div>
            </div>
          </div>
        </>
      ) : null}
    </>
  );
}
