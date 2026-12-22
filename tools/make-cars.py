"""Легковые машины в новом стиле из листа Gemini art-src/cars.png (4 × 2, вид строго сверху, носом вправо,
белый кузов на розовом фоне #FF00FF).

Каждую модель перекрашиваем в цвета машин игры (белый кузов → цвет со светотенью, стёкла и колёса
остаются) и сохраняем в 3 раза крупнее показа: public/art/car/<модель>-<цвет>.webp. Такси всегда жёлтое.
Размеры моделей на сцене пишем в src/game/carArt.js (седан 26 px в длину, остальные в том же масштабе).
Ещё обновляем старые имена: art/car-red.png (пробка, режим «Вождение») и машины на стоянках
art/kit/car_<цвет>[_v].webp (_v — носом вверх).

Запуск: python3 tools/make-cars.py
"""
import importlib.util
from pathlib import Path
import numpy as np
from PIL import Image

spec = importlib.util.spec_from_file_location('buses', 'tools/make-buses.py')
buses = importlib.util.module_from_spec(spec); spec.loader.exec_module(buses)
spec = importlib.util.spec_from_file_location('plants', 'tools/make-plants.py')
plants = importlib.util.module_from_spec(spec); spec.loader.exec_module(plants)

SRC, OUT, KIT, S = Path('art-src/cars.png'), Path('public/art/car'), Path('public/art/kit'), 3
SEDAN_LEN = 26                     # длина седана на сцене, px (docs/style.md: машина 26 × 13,5)
MODELS = [['hatch', 'sedan', 'wagon', 'pickup'], ['taxi', 'van', 'coupe', 'mini']]
COLORS = {'red': (232, 82, 74), 'blue': (61, 143, 224), 'green': (69, 184, 100), 'yellow': (242, 193, 78), 'white': (236, 236, 232)}


def paint(img, rgb):
    """Белый кузов → цвет rgb: светлые малонасыщенные пиксели умножаем на цвет, светотень сохраняется."""
    a = np.array(img).astype(np.float32)
    c = a[..., :3]
    mx, mn = c.max(axis=2), c.min(axis=2)
    body = (mx > 150) & (mx - mn < 28) & (a[..., 3] > 0)
    k = (c[..., :3].mean(axis=2) / 236.0)[..., None]
    tint = np.clip(np.array(rgb, np.float32) * np.minimum(k, 1.08) + np.maximum(k - 1.0, 0) * 255, 0, 255)
    c[body] = tint[body]
    a[..., :3] = c
    return Image.fromarray(a.astype(np.uint8), 'RGBA')


def main():
    OUT.mkdir(exist_ok=True)
    sheet = buses.cutout(SRC, crop=False)
    W, H = sheet.size
    cells = {}
    for r, row in enumerate(MODELS):
        for c, name in enumerate(row):
            cells[name] = plants.main_part(sheet.crop((c * W // 4, r * H // 2, (c + 1) * W // 4, (r + 1) * H // 2)))
    k = SEDAN_LEN * S / cells['sedan'].width          # один масштаб для всех моделей
    sizes = {}
    for name, cell in cells.items():
        img = cell.resize((round(cell.width * k), round(cell.height * k)), Image.LANCZOS)
        sizes[name] = (round(img.width / S, 1), round(img.height / S, 1))
        for col, rgb in COLORS.items():
            out = paint(img, COLORS['yellow'] if name == 'taxi' else rgb)
            out.save(OUT / f'{name}-{col}.webp', quality=90)
    # старые имена: пробка и «Вождение» — красный седан; стоянки — седан и хэтчбек
    Image.open(OUT / 'sedan-red.webp').save('public/art/car-red.png')
    for col in ('red', 'blue', 'white', 'yellow'):
        model = 'sedan' if col in ('red', 'white') else 'hatch'
        im = Image.open(OUT / f'{model}-{col}.webp')
        im.save(KIT / f'car_{col}.webp', quality=90)
        im.transpose(Image.ROTATE_90).save(KIT / f'car_{col}_v.webp', quality=90)
    lines = ',\n'.join(f"  {n}: {{ w: {w}, h: {h} }}" for n, (w, h) in sizes.items())
    Path('src/game/carArt.js').write_text(
        '// Создано tools/make-cars.py — размеры моделей легковых машин на сцене, px (нос вправо).\n'
        f'export const CAR_ART = {{\n{lines}\n}};\nexport const CAR_MODELS = Object.keys(CAR_ART);\n')
    print(sizes)


if __name__ == '__main__':
    main()
