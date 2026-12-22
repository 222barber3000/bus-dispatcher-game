"""Пассажиры в новом стиле из принятых образцов docs/style/ref/pax-<цвет>.webp (лист Gemini, стиль утверждён).

Каждый образец обрезается по рисунку и вписывается в 64×64 (на сцене 10–12 px, то есть с запасом больше 3×):
public/art/pax-td-<цвет>.png. Пожилой пассажир (шляпа и трость) есть только красный, остальные цвета
перекрашиваем из него. Потом копии со значком цвета для режима «Значки цветов» (public/art/mark/).

Запуск: python3 tools/make-pax.py (заменяет и make-old-pax.py, и пассажиров в make-color-marks.py)
"""
import colorsys
import importlib.util
from pathlib import Path
import numpy as np
from PIL import Image

spec = importlib.util.spec_from_file_location('marks', 'tools/make-color-marks.py')
marks = importlib.util.module_from_spec(spec)
spec.loader.exec_module(marks)

REF, ART, SIZE = Path('docs/style/ref'), Path('public/art'), 64
COLORS = {'yellow': '#f2c14e', 'red': '#e8524a', 'blue': '#3d8fe0', 'green': '#45b864', 'purple': '#9b5de5'}


def fit(img):
    img = img.convert('RGBA')
    img = img.crop(img.getbbox())
    k = (SIZE - 2) / max(img.size)
    img = img.resize((round(img.width * k), round(img.height * k)), Image.LANCZOS)
    out = Image.new('RGBA', (SIZE, SIZE))
    out.alpha_composite(img, ((SIZE - img.width) // 2, (SIZE - img.height) // 2))
    # в игре верх спрайта — куда человечек смотрит и идёт; на образце лицо и руки смотрят вниз
    return out.rotate(180)


def recolor(img, hexc):
    """Красную одежду перекрашиваем в цвет hexc, сохраняя светотень; лицо, шляпа и трость остаются."""
    a = np.array(img).astype(float) / 255
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    red = (r - np.maximum(g, b) > 0.18) & (a[..., 3] > 0.05)
    th, tl, ts = colorsys.rgb_to_hls(*(int(hexc[i:i + 2], 16) / 255 for i in (1, 3, 5)))
    _, rl, _ = colorsys.rgb_to_hls(232 / 255, 82 / 255, 74 / 255)    # базовый красный
    for y, x in zip(*np.nonzero(red)):
        h, l, s = colorsys.rgb_to_hls(r[y, x], g[y, x], b[y, x])
        nl = min(1, max(0, tl + (l - rl)))
        a[y, x, :3] = colorsys.hls_to_rgb(th, nl, min(1, s * ts / 0.77))
    return Image.fromarray((a * 255).astype(np.uint8), 'RGBA')


def main():
    old = fit(Image.open(REF / 'pax-old-red.webp'))
    for c, hexc in COLORS.items():
        young = fit(Image.open(REF / f'pax-{c}.webp'))
        elder = old if c == 'red' else recolor(old, hexc)
        young.save(ART / f'pax-td-{c}.png')
        elder.save(ART / f'pax-td-old-{c}.png')
        shape = marks.SHAPE[c]
        for name, img in ((f'pax-td-{c}', young), (f'pax-td-old-{c}', elder)):
            marks.mark(img, shape, 32, 24, 13, 4).save(ART / 'mark' / f'{name}.png')
    print('ok')


if __name__ == '__main__':
    main()
