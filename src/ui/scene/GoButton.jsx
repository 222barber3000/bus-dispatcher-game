// Кнопка «ехать дальше» у автобуса.
import MapButton from './MapButton.jsx';

export default function GoButton({ g }) {
  return g?.goShow ? <MapButton z="6" x={g?.goX} y={g?.goY} img="art/btn-go.png" rot={g?.goRot} hot={g?.goDangerOp} tint={g?.goTint} onClick={g?.onStep} /> : null;
}
