// Автобус на заставке едет по городу: дорога, деревья и дома уезжают назад, колёса крутятся.
// Всё на CSS-анимациях (styles в hero.css), без перерисовок React.
// Скорости слоёв согласованы: дорога и колёса движутся с одной скоростью, город за ними (картинка Gemini) — медленнее.
import wheelRear from '../../art/hero-wheel-rear.webp';
import wheelFront from '../../art/hero-wheel-front.webp';
import './hero.css';

const W = 280;            // ширина автобуса на экране
const S = W / 700;        // масштаб относительно исходной картинки hero-bus.png (700×362)
// где диски на исходной картинке: x, y, ширина, высота
const WHEELS = [[wheelRear, 90, 252, 52, 67], [wheelFront, 406, 265, 58, 72]];

export default function HeroBus() {
  return (
    <div className="hero-scene">
      <div className="hero-layer hero-clouds" style={{ backgroundImage: "url(art/hero-clouds.webp)" }} />
      <div className="hero-layer hero-city" style={{ backgroundImage: "url(art/hero-city.webp)" }} />
      <div className="hero-road"><div className="hero-dash" /></div>
      <div className="hero-bus">
        <img className="hero-puff" src="art/hero-exhaust.png" alt="" />
        <img className="hero-shadow" src="art/hero-shadow.png" alt="" />
        <div className="hero-body">
          <img src="art/hero-bus.png" alt="" width={W} draggable="false" />
          {WHEELS.map(([src, x, y, w, h]) => (
            <div key={src} className="hero-wheel" style={{ left: x * S + 'px', top: y * S + 'px', width: w * S + 'px', height: h * S + 'px' }}>
              <img src={src} alt="" draggable="false" style={{ width: h * S + 'px', height: h * S + 'px', marginLeft: (w - h) / 2 * S + 'px', '--sx': w / h }} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
