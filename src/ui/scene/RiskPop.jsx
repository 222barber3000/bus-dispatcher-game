// Надпись «Проезд на красную» над автобусом в момент, когда игрок поехал на красную стрелку.
// В первый раз за уровень — ещё и звезда с минусом: третьей звезды за этот заезд уже не будет.
// Сама гаснет через пару секунд (.risk-pop в ui/hud.css), нажатиям не мешает.
import { StarIcon } from '../icons.jsx';

export default function RiskPop({ g }) {
  const r = g?.riskPop;
  return r ? (
    <div key={r.key} className="risk-pop" data-risk-pop="1" role="status" style={{ left: r.x + "px", top: r.y + "px" }}>
      Проезд на красную{r.star ? <span className="risk-pop-star">−<StarIcon on size={13} /></span> : null}
    </div>
  ) : null;
}
