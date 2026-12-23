"""Фонари из листа Gemini (art-src/lamps-tilt.png): 3 столбца × 2 ряда на розовом фоне #FF00FF.

Ряд 1 — выключенные, ряд 2 — те же горящие: одиночный, двойной, парковый фонарь.
Вид сверху с наклоном, как дома и деревья: виден столб от основания до плафона. Картинки сохраняются
в 3 раза крупнее показа в public/art/kit/lamp_<вид>[_on].webp. В src/game/lampArt.js пишутся размеры
на сцене (w, h), середина основания по x (bx) и середина плафона по x (hx): фонарь ставится основанием
в точку на тротуаре, пятно света ложится под плафон.

Запуск: python3 tools/make-lamps.py
"""
import importlib.util
from pathlib import Path
import numpy as np
from PIL import Image

spec = importlib.util.spec_from_file_location('buses', 'tools/make-buses.py')
buses = importlib.util.module_from_spec(spec)
spec.loader.exec_module(buses)

SRC, OUT, SCALE, H = Path('art-src/lamps-tilt.png'), Path('public/art/kit'), 3, 24   # H — высота одиночного фонаря на сцене, px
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
            a = np.array(img)[..., 3] > 128
            base = np.nonzero(a[-max(3, img.height // 30):].any(0))[0]          # нижние строки — основание
            head = np.nonzero(a[img.height // 6: img.height // 3].any(0))[0]    # полоса плафонов
            # у одиночного плафон справа от столба, у двойного и паркового — над ним
            hx = head.max() - (head.max() - head.min()) * 0.15 if kind == 'single' else (head.min() + head.max()) / 2
            if suffix == '':
                art[kind] = (round(img.width / SCALE, 1), round(img.height / SCALE, 1),
                             round((base.min() + base.max()) / 2 / SCALE, 1), round(hx / SCALE, 1))
            print(f'lamp_{kind}{suffix:4} {img.width}×{img.height}')
    lines = ',\n'.join(f"  {n}: {{ w: {w}, h: {h}, bx: {bx}, hx: {hx} }}" for n, (w, h, bx, hx) in art.items())
    Path('src/game/lampArt.js').write_text(
        '// Создано tools/make-lamps.py — фонари на сцене, px: размер (w, h), середина основания (bx)\n'
        '// и середина плафона (hx) от левого края. Вид с наклоном: основание внизу, плафон наверху.\n'
        f'export const LAMP_ART = {{\n{lines}\n}};\n')


if __name__ == '__main__':
    main()
