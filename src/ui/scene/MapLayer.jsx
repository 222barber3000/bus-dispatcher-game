// Фон карты, плитки дороги и декора, стоп-линии, ночной слой, ночные огни.
import { Fragment } from 'react';
import { str, each } from '../helpers.js';
import { tintOf } from './Weather.jsx';
import NightLights from './NightLights.jsx';

export default function MapLayer({ g }) {
  return (
    <>
      <div style={{ position: "absolute", left: "0", top: "0", width: "844px", height: "390px", backgroundImage: g?.bgUrl, backgroundSize: "844px 390px", backgroundRepeat: "no-repeat" }}></div>
      <div style={{ position: "absolute", left: "0", top: "0", width: "844px", height: "390px", backgroundImage: g?.grassUrl, backgroundSize: "160px 160px", backgroundRepeat: "repeat" }}></div>
      {each(g?.mapTiles).map((t, i8) => (
        <Fragment key={i8}>
          <div style={{ position: "absolute", left: `${str(t?.x)}px`, top: `${str(t?.y)}px`, width: `${str(t?.w)}px`, height: `${str(t?.h)}px`, backgroundImage: t?.img, backgroundColor: t?.bg, borderRadius: t?.br, backgroundSize: t?.bs, backgroundRepeat: t?.rep, clipPath: t?.clip, transform: t?.tf, filter: t?.fl, pointerEvents: "none" }}></div>
        </Fragment>
      ))}
      <div style={{ position: "absolute", left: `${str(g?.sl1X)}px`, top: `${str(g?.sl1Y)}px`, width: `${str(g?.slLen)}px`, height: "6px", transform: "rotate(90deg)", opacity: g?.slShow, transition: "opacity .2s" }}>
        <img src="art/stopline.png" style={{ position: "absolute", left: "0", top: "-3px", width: "48px" }} />
        <img src="art/stopline-active.png" style={{ position: "absolute", left: "0", top: "-3px", width: "48px", opacity: g?.slA, transition: "opacity .2s" }} />
      </div>
      <div style={{ position: "absolute", left: `${str(g?.sl2X)}px`, top: `${str(g?.sl2Y)}px`, width: `${str(g?.slLen)}px`, height: "6px", transform: "rotate(90deg)", opacity: g?.slShow, transition: "opacity .2s" }}>
        <img src="art/stopline.png" style={{ position: "absolute", left: "0", top: "-3px", width: "48px" }} />
        <img src="art/stopline-active.png" style={{ position: "absolute", left: "0", top: "-3px", width: "48px", opacity: g?.slB, transition: "opacity .2s" }} />
      </div>
      {/* ночная карта (map.night): тёмно-синий слой поверх дорог и домов, под машинами и людьми */}
      {g?.nightOn ? <div data-night="1" style={{ position: "absolute", left: "0", top: "0", width: "844px", height: "390px", background: "rgba(18,26,78,.68)", mixBlendMode: "multiply", pointerEvents: "none" }}></div> : null}
      {/* погода (map.weather): дождь затемняет карту, снег её выбеливает; капли и снежинки — в Weather.jsx */}
      {tintOf(g?.weather, g?.nightOn) ? <div data-weather-tint="1" style={{ position: "absolute", left: "0", top: "0", width: "844px", height: "390px", pointerEvents: "none", ...tintOf(g?.weather, g?.nightOn) }}></div> : null}
      {/* ночью: горящие окна и фонари — поверх темноты и дождя, под машинами и людьми */}
      <NightLights g={g} />
    </>
  );
}
