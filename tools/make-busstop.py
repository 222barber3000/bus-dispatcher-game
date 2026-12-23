"""Остановка в новом стиле: карман из асфальта, платформа из плитки и павильон.

Карман берём из старой картинки art-src/busstop/busstop.webp, платформа там же, где была (PLAT),
чтобы не сдвинулись ни автобус, ни пешеходные дорожки. Карман и платформу заливаем фактурами
asphalt.webp и paving.webp (tools/make-road.py), траву делаем прозрачной (под ней трава карты),
ставим павильон art-src/shelter-h.png (Gemini, со своей плиткой и знаком) за платформой.
busstop_r — зеркальная копия (лестница справа), busstop_v — повёрнутая (дорога справа),
у неё павильон, повёрнутый вдоль дороги, art-src/shelter-v.png (см. vertical()).

Запуск: python3 tools/make-busstop.py (после make-road.py и make-plants.py)
"""
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
import importlib.util

_spec = importlib.util.spec_from_file_location('buses', 'tools/make-buses.py')
buses = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(buses)

KIT, SRC, S = Path('public/art/kit'), Path('art-src/busstop/busstop.webp'), 3   # S — во сколько раз крупнее показа
W, H = 177, 65.5                     # размер на сцене (STAMPS.busstop)
SHELTER_W = 50                       # павильон с плиткой и знаком, сам навес длиной с автобус (docs/style.md)
SHELTER_V = 36                       # ширина павильона у вертикальной остановки: слева от платформы 34 px травы
CURB, LINE = (220, 209, 190, 255), (242, 193, 78, 255)



def tile(name, size):
    t = Image.open(KIT / name).convert('RGBA')
    out = Image.new('RGBA', size)
    for y in range(0, size[1], t.height):
        for x in range(0, size[0], t.width):
            out.alpha_composite(t, (x, y))
    return out


PLAT = (5, 12, 152, 31)      # платформа на сцене: x0, y0, x1, y1 (как у старой картинки)
STAIRS = 17                  # лестница — от x0 платформы до этого x


def bay_mask(size):
    """Карман: тёмные пиксели старой картинки (2×) выше платформы, растянутые до 3×."""
    old = np.array(Image.open(SRC).convert('RGBA').resize(size, Image.NEAREST)).astype(int)
    dark = (old[..., :3].max(axis=2) < 110) & (old[..., 3] > 10)
    dark[PLAT[1] * S:] = False
    m = Image.fromarray((dark * 255).astype(np.uint8)).filter(ImageFilter.MedianFilter(7))
    return m


def build(shelter=True):
    size = (round(W * S), round(H * S))
    x0, y0, x1, y1 = (v * S for v in PLAT)
    out = Image.new('RGBA', size, (0, 0, 0, 0))
    # мягкая тень платформы на траву (вниз вправо, как у всех)
    sh = Image.new('L', size, 0)
    ImageDraw.Draw(sh).rectangle([x0, y0, x1, y1], fill=95)
    sh = sh.filter(ImageFilter.GaussianBlur(4))
    shadow = Image.new('RGBA', size, (25, 40, 20, 0)); shadow.putalpha(sh)
    out.alpha_composite(shadow, (5, 7))
    out.paste(tile('asphalt.webp', size), mask=bay_mask(size))
    pm = Image.new('L', size, 0)
    ImageDraw.Draw(pm).rounded_rectangle([x0, y0, x1, y1], radius=6, fill=255)
    out.paste(tile('paving.webp', size), mask=pm)
    d = ImageDraw.Draw(out)
    d.rounded_rectangle([x0, y0, x1, y1], radius=6, outline=CURB, width=4)          # бордюр платформы
    d.line([(x0 + STAIRS * S - x0 + 6, y0 + 9), (x1 - 8, y0 + 9)], fill=LINE, width=3)  # жёлтая линия у края
    for k in range(4):                                                               # ступени лестницы
        x = x0 + 8 + k * ((STAIRS - PLAT[0]) * S - 12) // 3
        d.line([(x, y0 + 16), (x, y1 - 8)], fill=(150, 142, 128, 255), width=3)
    if shelter:   # павильон Gemini (art-src/shelter-h.png) за платформой, по центру: его плитка вплотную
        # к платформе снизу, стеклянная крыша нависает над платформой
        shel = buses.cutout('art-src/shelter-h.png')
        k = SHELTER_W * S / shel.width
        shel = shel.resize((round(shel.width * k), round(shel.height * k)), Image.LANCZOS)
        pad_top = round(shel.height * 0.36)      # верх плитки на картинке
        out.alpha_composite(shel, ((x0 + x1) // 2 - shel.width // 2, y1 - 2 * S - pad_top))
    return out


def load(name, w):
    """Картинка из kit, обрезанная по рисунку, шириной w px на сцене (в S раз крупнее)."""
    im = Image.open(KIT / name).convert('RGBA')
    im = im.crop(im.getbbox())
    k = w * S / im.width
    return im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)


def vertical():
    """Остановка вдоль вертикальной дороги: павильон Gemini art-src/shelter-v.png (длинной стороной вдоль
    дороги, открыт вправо, со своей плиткой, лавочкой и знаком) стоит на траве слева от платформы,
    своей плиткой вплотную к ней."""
    img = build(shelter=False).transpose(Image.ROTATE_270)
    shel = buses.cutout('art-src/shelter-v.png')
    k = SHELTER_V * S / shel.width
    shel = shel.resize((round(shel.width * k), round(shel.height * k)), Image.LANCZOS)
    x = round((H - PLAT[3]) * S) - 2            # левый край платформы после поворота
    pad = round(shel.height * 0.41)             # плитка — нижние 59 % картинки, выше нависает крыша
    img.alpha_composite(shel, (x + 2 * S - shel.width, img.height // 2 - (shel.height + pad) // 2))
    return img


def main():
    img = build()
    img.save(KIT / 'busstop.webp', quality=90)
    img.transpose(Image.FLIP_LEFT_RIGHT).save(KIT / 'busstop_r.webp', quality=90)
    vertical().save(KIT / 'busstop_v.webp', quality=90)
    print('busstop', img.size)


if __name__ == '__main__':
    main()
