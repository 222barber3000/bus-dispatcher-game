// Размеры моделей легковых машин на дороге, px (нос вправо). Рисунки — tools/render-city (CARS в models.js).
export const CAR_ART = {
  hatch: { w: 22.3, h: 13.0 },
  sedan: { w: 26.0, h: 13.0 },
  wagon: { w: 26.0, h: 13.0 },
  pickup: { w: 24.7, h: 13.3 },
  taxi: { w: 24.3, h: 12.7 },
  van: { w: 25.0, h: 13.3 },
  coupe: { w: 25.3, h: 12.7 },
  mini: { w: 17.7, h: 12.3 }
};
export const CAR_MODELS = Object.keys(CAR_ART);
