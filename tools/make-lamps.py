"""Фонари из листа Gemini (art-src/lamps.png): 3 столбца × 2 ряда на розовом фоне #FF00FF.

Ряд 1 — выключенные, ряд 2 — те же горящие: одиночный, двойной, парковый фонарь.
Вид строго сверху: плафон сверху, основание снизу. Картинки сохраняются в 3 раза крупнее показа
в public/art/kit/lamp_<вид>[_on].webp, пропорции пишутся в src/game/lampArt.js.

Запуск: python3 tools/make-lamps.py
"""
import importlib.util
from pathlib import Path
from PIL import Image

spec = importlib.util.spec_from_file_location('buses', 'tools/make-buses.py')
buses = importlib.util.module_from_spec(spec)
spec.loader.exec_module(buses)

SRC, OUT, SCALE, H = Path('art-src/lamps.png'), Path('public/art/kit'), 3, 18   # H — высота одиночного фонаря на сцене, px
KINDS = ['single', 'double', 'park']


def main():
    sheet = buses.cutout(SRC, crop=False)
    W, Hs = sheet.size
    art, k = {}, None
    for r, suffix in ((0, ''), (1, '_on')):
        for c, kind in enumerate(KINDS):
            cell = sheet.crop((c * W // 3, r * Hs // 2, (c + 1) * W // 3, (r + 1) * Hs // 2))
            cell = cell.crop(cell.getbbox())
            k = k or H * SCALE / cell.height          # один масштаб для всех: по одиночному фонарю
            img = cell.resize((round(cell.width * k), round(cell.height * k)), Image.LANCZOS)
            img.save(OUT / f'lamp_{kind}{suffix}.webp', quality=90)
            art[kind] = (round(img.width / SCALE, 1), round(img.height / SCALE, 1))
            print(f'lamp_{kind}{suffix:4} {img.width}×{img.height}')
    lines = ',\n'.join(f"  {n}: {{ w: {w}, h: {h} }}" for n, (w, h) in art.items())
    Path('src/game/lampArt.js').write_text(
        '// Создано tools/make-lamps.py — размеры фонарей на сцене, px. Плафон сверху, основание снизу.\n'
        f'export const LAMP_ART = {{\n{lines}\n}};\n')


if __name__ == '__main__':
    main()
