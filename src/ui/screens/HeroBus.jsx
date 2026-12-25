// Автобус на заставке едет по объёмной улице: улица уезжает назад по диагонали, колёса крутятся.
// Картинки готовит tools/render-city (hero.js, pack-hero.py). Всё на CSS-анимациях (hero.css), без перерисовок React.
import { HERO } from '../../game/heroArt.js';
import './hero.css';

const PX = 6;                             // px на единицу модели, как у улицы
const W = HERO.unit * PX;                 // ширина автобуса
const { foot, ratio } = HERO.bus.city;
const AT = [193, 281];                    // где стоит середина автобуса: правая полоса
const { street } = HERO;

export default function HeroBus() {
  return (
    <div className="hero-scene">
      <div className="hero-street" style={{ backgroundImage: "url(art/title/street.webp)", width: street.w + 'px', height: street.h + 'px', '--dx': -street.dx + 'px', '--dy': -street.dy + 'px' }} />
      <div className="hero-bus" style={{ left: AT[0] - W * foot[0] + 'px', top: AT[1] - W * ratio * foot[1] + 'px', width: W + 'px', height: W * ratio + 'px' }}>
        <img className="hero-shadow" src="art/garage/shadow-city.webp" alt="" />
        <img className="hero-puff" src="art/hero-exhaust.png" alt="" />
        <div className="hero-body">
          <img src="art/garage/city-v3.webp" alt="" draggable="false" />
          {HERO.wheels.map(([x, y, w, h], i) => (
            <div key={i} className="hero-wheel" style={{ left: x + '%', top: y + '%', width: w + '%', height: h + '%', backgroundImage: "url(art/title/wheels.webp)", '--row': i * 100 + '%' }} />
          ))}
        </div>
      </div>
    </div>
  );
}
