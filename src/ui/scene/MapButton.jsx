// Круглая кнопка со стрелкой на карте. hot — поворот сейчас грозит аварией; ring — цвет конечной, куда ведёт дорога.
import '../hud.css';
import { str } from '../helpers.js';

export default function MapButton({ x, y, size = 28, img, rot = '0deg', hot, tint, ring, ringOn, z, onClick }) {
  return (
    <div className="press-1 map-btn" onClick={onClick} style={{ position: "absolute", left: `${str(x)}px`, top: `${str(y)}px`, width: `${str(size)}px`, height: `${str(size)}px`, zIndex: z }}>
      <div className="map-btn-hot" style={{ opacity: hot }}></div>
      {ring ? <div className="map-btn-ring" style={{ boxShadow: `0 0 0 ${ringOn ? 3.2 : 2}px ${ring}${ringOn ? ", 0 0 0 4.6px #fff" : ""}` }}></div> : null}
      <img src={img} style={{ width: `${str(size)}px`, height: `${str(size)}px`, transform: `rotate(${str(rot)})`, filter: tint || undefined }} />
    </div>
  );
}
