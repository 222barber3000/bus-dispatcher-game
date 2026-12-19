// Объёмный автобус сбоку — та же картинка, что на витрине гаража, с выбранной моделью и покраской.
// Нужен там, где автобус показан «как игрушка»: на карте мира и на дороге между мирами.
// pic — { img, w, filter } из busPic() (src/game/parts/garage.js); width — ширина «Городского» в px,
// остальные модели шире или уже пропорционально витрине. glow — CSS-фильтр поверх (например, вспышка удара).
export default function SideBus({ pic, width, glow, style, ...rest }) {
  if (!pic) return null;
  const f = [pic.filter !== 'none' ? pic.filter : '', 'drop-shadow(0 2px 1.5px rgba(40,30,0,.28))', glow || ''].join(' ').trim();
  return <img src={pic.img} alt="" draggable="false" {...rest}
    style={{ display: "block", width: Math.round(width * pic.w) + "px", height: "auto", filter: f, pointerEvents: "none", ...style }} />;
}
