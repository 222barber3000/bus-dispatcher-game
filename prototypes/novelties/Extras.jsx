// Всё, что новинки рисуют поверх карты: баннеры, вечер, дорожные работы, облачка пассажиров.
import works1 from './art/works-1.webp';
import works2 from './art/works-2.webp';
import market from './art/market.webp';
import { PAX_AT } from '../../src/ui/scene/pax.js';
import { hexOf } from '../../src/game/colors.js';

const at = (x, y, o) => ({ position: 'absolute', left: x + 'px', top: y + 'px', ...o });
const STOP = { a: [365, 100, 311, 149], b: [365, 324, 311, 373], c: [365, 212, 311, 261] };   // платформы карты 5: середина и табличка

const Basket = ({ s = 10, c = '#8d55cf' }) => <svg width={s} height={s} viewBox="0 0 16 16" fill="none" stroke={c} strokeWidth="1.900" strokeLinecap="round" strokeLinejoin="round"><path d="M1.800 6.500h12.400l-1.600 7.200H3.400zM4.800 6.500 7 2M11.200 6.500 9 2M6 9.200v2M10 9.200v2" /></svg>;
const Crowd = ({ s = 14, c = 'currentColor' }) => <svg width={s} height={s} viewBox="0 0 16 16" fill={c}><circle cx="8" cy="4.200" r="2.400" /><path d="M3.900 13.800c0-3.400 1.600-6 4.100-6s4.100 2.600 4.100 6z" /><circle cx="2.900" cy="5.800" r="1.700" /><circle cx="13.100" cy="5.800" r="1.700" /><path d="M0 13c0-2.600 1-4.700 2.900-4.700.7 0 1.200.2 1.600.6-1 1.200-1.500 2.700-1.600 4.100zM16 13c0-2.600-1-4.700-2.900-4.700-.7 0-1.200.2-1.600.6 1 1.200 1.500 2.700 1.600 4.100z" /></svg>;
const Works = ({ s = 14 }) => <svg width={s} height={s} viewBox="0 0 16 16"><path d="M8 .8 15.600 15H.4z" fill="#f2c14e" stroke="#d9382c" strokeWidth="1.700" strokeLinejoin="round" /><path d="M8 6v4.200M8 12v.6" stroke="#1b241d" strokeWidth="1.700" strokeLinecap="round" /></svg>;

// баннер события под панелью: значок, что случилось, полоска оставшегося времени
function Banner({ icon, title, text, frac, tone = '#f2c14e', k, low }) {
  return (
    <div key={k} className={'ev-banner glass' + (low ? ' low' : '')}>
      <div className="ev-icon" style={{ background: tone }}>{icon}</div>
      <div><b>{title}</b><span>{text}</span></div>
      {frac != null ? <i><em style={{ width: Math.max(0, frac * 100) + '%', background: tone }} /></i> : null}
    </div>
  );
}

// под машинами и автобусами
export function Under({ g }) {
  const r = g.rush, w = g.works;
  return (
    <>
      {g.demo === 'rush' ? <div className={'ev-dusk' + (r?.on ? ' on' : '')} /> : null}
      {g.demo === 'rush' ? <img className={'ev-lit' + (r?.on ? ' on' : '')} src="art/maps/lit-5.webp" alt="" /> : null}
      {r ? <div className={'ev-glow' + (r.on ? ' on' : '')} style={at(STOP[r.stop][0] - 78, STOP[r.stop][1] - 6, { '--c': hexOf(r.color) })} /> : null}
      {w?.closed ? <svg className="ev-detour" viewBox="0 0 844 390"><path d={'M' + w.closed.line.map(p => p.join(' ')).join('L')} /></svg> : null}
      {w?.closed ? (
        <div className="ev-works" key={w.closed.id} style={at(w.closed.at[0] - 40, w.closed.at[1] - 50)}>
          <img src={works1} alt="" /><img src={works2} alt="" className="b" style={{ animationPlayState: g.playing ? 'running' : 'paused' }} />
        </div>
      ) : null}
      {w?.soon ? <div className="ev-soon" style={at(w.soon.at[0] - 19, w.soon.at[1] - 27)}><Works s={20} /><b>{w.soon.n}</b></div> : null}
      {w?.opened ? <div className="ev-open" style={at(w.opened.at[0], w.opened.at[1])}>Открыто!</div> : null}
      {g.guestUI ? <img src={market} alt="" style={at(653, 233, { width: '82px', height: '56px', filter: 'drop-shadow(3px 0 1.500px rgba(20,28,40,.3))' })} /> : null}
    </>
  );
}

// над автобусами
export function Over({ g }) {
  const r = g.rush, w = g.works, u = g.guestUI;
  const waiting = u ? (g.queueB?.list || []).filter(p => p.opIdle && p.op !== '0' && /purple/.test(p.idle)) : [];
  return (
    <>
      {r ? <div className="ev-pin" style={at(STOP[r.stop][2] + 104, STOP[r.stop][3] - 5)}><div style={{ background: hexOf(r.color), color: r.color === 'yellow' ? '#22190a' : '#fff' }}><Crowd s={15} />{r.on ? '×2' : r.soon}</div></div> : null}
      {r ? <Banner k={r.stop + r.on} tone={hexOf(r.color)} icon={<Crowd s={15} c={r.color === 'yellow' ? '#22190a' : '#fff'} />}
        title={r.on ? 'Час пик · ' + cap(r.name) : 'Скоро час пик · ' + cap(r.name)} text={r.on ? 'Монеты ×2, ещё ' + r.left + ' с' : 'Толпа выйдет через ' + r.soon + ' с'} frac={r.on ? r.frac : null} /> : null}
      {w?.sign ? <div className="ev-no" style={at(w.closed.pick === 'straight' ? 466 : 466, w.closed.pick === 'straight' ? 170 : 212)}><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="#d9382c" stroke="#fff" strokeWidth="1.600" /><rect x="5.500" y="10" width="13" height="4" rx="1" fill="#fff" /></svg></div> : null}
      {w?.closed ? <Banner low k={w.closed.id} tone="#f2c14e" icon={<Works s={17} />} title={w.closed.id === 'top' ? 'Закрыт проезд вверх' : 'Закрыт проезд вниз'} text={(w.closed.id === 'top' ? 'К жёлтой конечной — в объезд' : 'На Заводскую не проехать, красных — в объезд') + (w.left ? ', ещё ' + w.left + ' с' : '')} frac={w.frac} />
        : w?.soon ? <Banner low k="soon" tone="#f2c14e" icon={<Works s={17} />} title="Скоро ремонт" text={'Дорогу перекроют через ' + w.soon.n + ' с'} /> : null}
      {waiting.map((p, i) => <div key={i} className="ev-bubble" style={at(parseFloat(p.left) - 1.5, parseFloat(p.top) - 20)}><Basket s={8.500} /></div>)}
      {u ? <div className={'ev-goal' + (u.buses.some(b => b.n && !b.hidden) ? ' on' : '')} style={at(714, 222)}><Basket s={13} c="#fff" /></div> : null}
      {u?.buses.filter(b => b.n && !b.hidden).map(b => (
        <div key={b.id} data-bus="1" data-bus-id={b.id} style={at(0, 0, { width: 0, height: 0, offsetPath: `path('${g.buses.find(x => x.id === b.id)?.path}')`, offsetRotate: '0deg', offsetDistance: g.buses.find(x => x.id === b.id)?.dist })}>
          <div className="ev-aboard"><Basket s={9} />{b.n}</div>
        </div>
      ))}
      {u?.walk.map(p => (
        <div key={p.id} className="ev-guest" style={at(0, 0, { offsetPath: `path('M${p.door[0]} ${p.door[1]}L${p.door[0]} ${p.door[1] + 20}L${p.x} ${p.door[1] + 26}L${p.x} ${g.guestUI.goal[1]}')`, animationDelay: p.delay + 's', animationPlayState: g.playing || g.endWin ? 'running' : 'paused' })}>
          <div style={{ ...PAX_AT, backgroundImage: 'url(art/pax/purple.webp)', backgroundSize: 'contain', animation: 'paxstep .36s infinite' }} />
        </div>
      ))}
    </>
  );
}
const cap = s => s.charAt(0) + s.slice(1).toLowerCase();

export function End({ g }) {
  if (!g.endShow) return null;
  return (
    <div className="ui-dim" style={at(0, 0, { width: '844px', height: '390px', zIndex: 30, display: 'flex', alignItems: 'center', justifyContent: 'center' })}>
      <div className="ui-window ev-end">
        <h2>{g.endTitle}</h2><p>{g.endText}</p><p>Монет: {g.coinsRun}{g.boost ? ', из них ' + g.boost + ' за час пик' : ''}</p>
        <div className="btn btn-primary" onClick={g.onAgain} role="button" tabIndex={0}>ЕЩЁ РАЗ</div>
      </div>
    </div>
  );
}
