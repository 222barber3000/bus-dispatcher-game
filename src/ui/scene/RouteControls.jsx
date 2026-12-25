// Стрелки выбора маршрута, кнопки выезда и развилки.
import { each } from '../helpers.js';
import MapButton from './MapButton.jsx';

const UP = 'art/btn-down.png', DOWN = 'art/btn-up.png';   // имена исторические: см. tools/make-arrows.mjs

export default function RouteControls({ g }) {
  return (
    <>
      {g?.waitingUp ? (
        <>
          {g?.hasUp ? <MapButton z="6" x={g?.arrowX} y={g?.arrowUpY} size={g?.arrowW} img={UP} hot={g?.upDangerOp} tint={g?.upTint} onClick={g?.onUp} /> : null}
          <MapButton z="6" x={g?.arrowDX} y={g?.arrowDownY} size={g?.arrowW} img={DOWN} rot={g?.downRot} hot={g?.downDangerOp} tint={g?.downTint} onClick={g?.onDown} />
          {g?.hasMid ? <MapButton z="6" x={g?.arrowMidX} y={g?.arrowMidY} size={g?.arrowW} img={UP} rot={g?.midRot} hot={g?.midDangerOp} tint={g?.midTint} onClick={g?.onMid} /> : null}
        </>
      ) : null}
      {each(g?.exitBtns).map((e, i) => (
        <MapButton key={i} z="6" x={e?.x} y={e?.y} img={e?.img} rot={e?.rot} hot={e?.dangerOp} tint={e?.tint} ring={e?.dot} ringOn={e?.dotOn} onClick={e?.pick} />
      ))}
      {g?.j2Fork ? (
        <>
          <MapButton z="6" x={g?.forkSX} y={g?.forkSY} size={26} img={DOWN} rot={g?.forkSRot} hot={g?.forkSDangerOp} tint={g?.forkSTint} onClick={g?.onForkStraight} />
          <MapButton z="6" x={g?.forkLX} y={g?.forkLY} size={26} img={UP} rot={g?.forkLRot} hot={g?.forkLDangerOp} tint={g?.forkLTint} onClick={g?.onForkLeft} />
        </>
      ) : null}
    </>
  );
}
