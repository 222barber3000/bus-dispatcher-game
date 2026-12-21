// Зал славы: все достижения, медали и прогресс до платины. Открывается с заставки.
// Значения — из parts/trophies.js (trophyVals).
import { show, each } from '../helpers.js';
import { BackIcon, CoinIcon, Medal } from '../icons.jsx';

function Card({ t }) {
  const wide = t.platinum;
  return (
    <div data-trophy={t.id} data-have={t.have ? 1 : 0} style={{ gridColumn: wide ? '1 / -1' : undefined, display: 'flex', alignItems: 'center', gap: wide ? '14px' : '10px',
      background: t.have ? (wide ? 'linear-gradient(100deg,#eefcff 0%,#fff 60%)' : '#fff') : '#f1ede2',
      border: '2px solid ' + (t.isNew ? '#e8a33d' : t.have ? t.colors[0] : '#e4dfd0'), borderRadius: '14px',
      padding: wide ? '9px 14px' : '7px 10px', position: 'relative', minHeight: wide ? '50px' : '52px', boxSizing: 'border-box' }}>
      {/* платина видна в своём цвете и до получения — как цель */}
      <div style={{ opacity: t.platinum && !t.have ? 0.6 : 1, flex: 'none' }}>
        <Medal colors={t.colors} size={wide ? 40 : 32} locked={!t.have && !t.platinum} secret={t.secret} platinum={t.platinum} />
      </div>
      <div style={{ flex: '1', minWidth: 0, display: 'flex', flexDirection: 'column', gap: '3px' }}>
        <div style={{ font: (wide ? '800 13px/1.05 Unbounded' : '800 10.6px/1.1 Onest'), color: t.have ? '#1b241d' : '#6b675c' }}>
          {show(t.name)}
        </div>
        <div style={{ font: '600 8.6px/1.25 Onest', color: '#8b8677' }}>
          {show(t.about)}
        </div>
        {t.pct ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '1px' }}>
            <div style={{ flex: '1', height: '5px', borderRadius: '3px', background: '#e0dbcd', overflow: 'hidden' }}>
              <div style={{ width: t.pct, height: '100%', background: t.colors[0] }}></div>
            </div>
            <div style={{ font: '800 8px/1 Onest', color: '#8b8677', flex: 'none' }}>{show(t.note)}</div>
          </div>
        ) : t.have ? (
          <div style={{ font: '700 8px/1 Onest', color: '#3f9b5c' }}>{show(t.note)}</div>
        ) : null}
      </div>
      <div style={{ flex: 'none', display: 'flex', alignItems: 'center', gap: '3px', font: '800 9px/1 Onest', color: t.have ? '#b07d14' : '#b0aa9c', opacity: t.have ? 1 : 0.85 }}>
        <CoinIcon size={12} />
        {show(t.reward)}
      </div>
      {t.isNew ? (
        <div style={{ position: 'absolute', top: '-7px', right: '8px', background: '#e8a33d', color: '#fff', font: '800 7px/1 Onest', letterSpacing: '.08em', padding: '3px 6px', borderRadius: '999px' }}>
          НОВОЕ
        </div>
      ) : null}
    </div>
  );
}

export default function HallOfFame({ g }) {
  if (!g?.hallOpen) return null;
  return (
    <div style={{ position: 'absolute', inset: '0', zIndex: '13', background: '#f7f3e8', padding: '16px 22px 0', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', gap: '10px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <div className="btn btn-light btn-sm" onClick={g?.onCloseHall} style={{ width: '34px', height: '34px', borderRadius: '11px', font: '800 13px/1 Onest' }} aria-label="Назад">
          <BackIcon size={16} />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          <div style={{ font: '800 20px/1 Unbounded', color: '#1b241d' }}>
            Зал славы
          </div>
          <div style={{ font: '600 9.6px/1 Onest', color: '#a8a294' }}>
            {show(g?.hallHint)}
          </div>
        </div>
        <div style={{ flex: '1' }}></div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: '#fff', border: '2px solid #e4dfd0', borderRadius: '13px', padding: '5px 10px' }}>
          {each(g?.hallTiers).map(t => (
            <div key={t.tier} style={{ display: 'flex', alignItems: 'center', gap: '3px', font: '800 10px/1 Onest', color: '#1b241d' }}>
              <Medal colors={t.colors} size={18} platinum={t.tier === 'platinum'} />
              {t.n}/{t.of}
            </div>
          ))}
          <div style={{ width: '1px', alignSelf: 'stretch', background: '#e4dfd0' }}></div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', width: '74px' }}>
            <div style={{ font: '800 9px/1 Onest', color: '#1b241d' }}>{show(g?.hallCount)}</div>
            <div style={{ height: '5px', borderRadius: '3px', background: '#e0dbcd', overflow: 'hidden' }}>
              <div style={{ width: g?.hallPct, height: '100%', background: '#3f9b5c' }}></div>
            </div>
          </div>
        </div>
      </div>
      <div className="hall-scroll" style={{ flex: '1', minHeight: 0, overflowY: 'auto', padding: '6px 2px 16px', margin: '0 -2px',
        display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '9px', alignContent: 'start' }}>
        {each(g?.hallList).map(t => <Card key={t.id} t={t} />)}
      </div>
    </div>
  );
}

// всплывающая плашка «Достижение получено»: слева, под панелью уровня, поверх всех экранов.
// Слева у экрана итогов свободное место: карточка итогов стоит по центру и плашку не закрывает.
export function TrophyToast({ g }) {
  const t = g?.trophyToast;
  if (!t) return null;
  return (
    <div key={t.key} data-trophy-toast="1" style={{ position: 'absolute', top: '70px', left: '10px', width: '192px', zIndex: '40', pointerEvents: 'none', animation: 'trophyin 3.6s ease both' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '9px', background: '#1b241d', borderRadius: '16px', padding: '9px 12px 9px 9px', boxShadow: '0 10px 26px rgba(0,0,0,.35)', border: '2px solid ' + t.colors[0] }}>
        <Medal colors={t.colors} size={38} platinum={t.tier === 'platinum'} />
        <div style={{ flex: '1', minWidth: 0, display: 'flex', flexDirection: 'column', gap: '4px' }}>
          <div style={{ font: '800 7px/1 Onest', letterSpacing: '.14em', color: t.colors[2] }}>
            {t.tier === 'platinum' ? 'ПЛАТИНА!' : 'ДОСТИЖЕНИЕ · ' + t.tierName.toUpperCase()}
          </div>
          <div style={{ font: '800 10.4px/1.12 Unbounded', color: '#fff' }}>{show(t.name)}</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', font: '800 9.6px/1 Onest', color: '#f2c14e' }}>
            <CoinIcon size={12} />
            {show(t.reward)}
          </div>
        </div>
      </div>
    </div>
  );
}
