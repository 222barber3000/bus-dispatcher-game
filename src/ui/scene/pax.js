// Человечек на карте (public/art/pax/): картинка 12×16 px, ноги в точке (6, 14.5).
// Место человека — точка на земле: PAX_AT ставит картинку от неё, PAX — внутри клетки очереди 10×10 px, где эта точка в середине.
const SIZE = { position: "absolute", width: "12px", height: "16px" };
export const PAX_AT = { ...SIZE, left: "-6px", top: "-11.5px" };
export const PAX = { ...SIZE, left: "-1px", top: "-6.5px" };
