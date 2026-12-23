// Панель разработчика: открыть или закрыть уровни.
import { Fragment } from 'react';
import { BackIcon } from '../icons.jsx';
import { show, str, each, press } from '../helpers.js';

export default function AdminPanel({ g }) {
  return (
    <>
      {g?.adminOpen ? (
        <>
          <div style={{ position: "absolute", inset: "0", zIndex: "13", background: "#12140f", padding: "20px 24px", boxSizing: "border-box", display: "flex", flexDirection: "column", gap: "12px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <div className="btn btn-dark btn-sm" {...press(g?.onCloseAdmin)} style={{ width: "30px", height: "30px", borderRadius: "9px", font: "800 12px/1 Onest" }} aria-label="Назад">
                <BackIcon size={15} />
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "3px" }}>
                <div style={{ font: "800 17px/1 Unbounded", color: "#f7f3e8" }}>
                  Админ-панель
                </div>
                <div style={{ font: "600 8.8px/1 ui-monospace,Menlo,monospace", color: "#8fa392" }}>
                  открытие уровней и быстрый запуск
                </div>
              </div>
              <div style={{ flex: "1" }}></div>
              <div className="btn btn-green btn-sm" {...press(g?.onUnlockAll)} style={{ height: "30px", padding: "0 13px", borderRadius: "9px", font: "800 8.8px/1 Onest", "--ink": "#0e1a12" }}>
                ОТКРЫТЬ ВСЕ
              </div>
              <div className="btn btn-dark btn-sm" {...press(g?.onLockAll)} style={{ height: "30px", padding: "0 13px", borderRadius: "9px", font: "800 8.8px/1 Onest" }}>
                СБРОСИТЬ ДО 1
              </div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(5,1fr)", gap: "9px" }}>
              {each(g?.adminLevels).map((lv, i12) => (
                <Fragment key={i12}>
                  <div style={{ background: "#1b241d", border: `2px solid ${str(lv?.border)}`, borderRadius: "12px", padding: "9px 10px", display: "flex", flexDirection: "column", gap: "6px" }}>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                      <div style={{ font: "800 10px/1 Unbounded", color: "#f7f3e8" }}>
                        {show(lv?.n)}
                      </div>
                      <div style={{ font: "700 7.2px/1 ui-monospace,Menlo,monospace", color: lv?.stateColor }}>
                        {show(lv?.stateLabel)}
                      </div>
                    </div>
                    <div style={{ font: "700 8px/1.2 Onest", color: "#8fa392" }}>
                      {show(lv?.name)}
                    </div>
                    <div style={{ font: "600 7.2px/1 ui-monospace,Menlo,monospace", color: "#5f7367" }}>
                      {show(lv?.rules)}
                    </div>
                    <div className={"btn btn-sm btn-" + lv?.btnKind} {...press(lv?.onStart)} style={{ "--d": "2px", height: "24px", borderRadius: "7px", font: "800 7.6px/1 Onest" }}>
                      {show(lv?.btnLabel)}
                    </div>
                  </div>
                </Fragment>
              ))}
            </div>
            <div style={{ marginTop: "auto", display: "flex", alignItems: "center", gap: "14px", font: "600 8px/1.4 ui-monospace,Menlo,monospace", color: "#5f7367" }}>
              <div>
                открыто: {show(g?.unlockedCount)} / 10
              </div>
              <div>
                карт в сборке: {show(g?.mapCount)}
              </div>
              <div>
                вместимость автобуса: {show(g?.capInfo)}
              </div>
            </div>
          </div>
        </>
      ) : null}
    </>
  );
}
