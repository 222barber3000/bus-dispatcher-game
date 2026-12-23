"""Город за автобусом на заставке (HeroBus.jsx, hero.css .hero-city, .hero-clouds).

Дома: art-src/title-houses.png — лист Gemini из 7 домов в том же ракурсе, что автобус заставки
(вид спереди-сверху, видна правая стена), на пурпурном фоне. Дома вырезаются по одному и ставятся
в ряд на тротуар с промежутками. Тротуар однородный по горизонтали, поэтому плитка повторяется без шва.
Выход: public/art/hero-city.webp (с прозрачностью, небо — цвет фона .hero-scene).

Облака: берутся с art-src/title-city.png (плоская улица Gemini, небо с облаками). Прозрачность облака =
насколько пиксель светлее неба в своей строке. Выход: public/art/hero-clouds.webp, края плитки
сведены в ноль, чтобы при повторе не было шва.
"""
import importlib.util

import numpy as np
from PIL import Image, ImageDraw

spec = importlib.util.spec_from_file_location('mb', 'tools/make-buses.py')
mb = importlib.util.module_from_spec(spec)
spec.loader.exec_module(mb)

# рамки домов на листе (x0, y0, x1, y1) в порядке на улице
BOXES = [(43, 20, 342, 376), (375, 20, 651, 376), (683, 20, 962, 376), (998, 20, 1300, 376),
         (138, 386, 428, 738), (523, 386, 826, 738), (914, 386, 1200, 738)]
GAP = 300         # промежуток между домами, px исходника: в нём деревья, кусты и фонарь
WALK = 70         # высота тротуара под домами
SINK = 34         # насколько низ дома заходит на тротуар
LAWN = 120        # высота газона за домами над тротуаром


def houses():
    sheet = mb.cutout('art-src/title-houses.png', crop=False)
    out = []
    for box in BOXES:
        h = sheet.crop(box)
        out.append(h.crop(h.getbbox()))
    return out


def street_lamp():
    """Фонарь сбоку, в цвет фонарей игры (тёмно-зелёный, тёплое стекло): 60×270."""
    im = Image.new('RGBA', (60, 270), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    ink, body, hi = (40, 52, 44, 255), (62, 85, 70, 255), (98, 124, 104, 255)
    d.rounded_rectangle((14, 250, 46, 268), 5, fill=body, outline=ink, width=3)     # основание
    d.rectangle((25, 60, 35, 252), fill=body, outline=ink, width=3)                  # столб
    d.line((28, 64, 28, 248), fill=hi, width=2)
    d.polygon([(12, 22), (48, 22), (42, 56), (18, 56)], fill=(255, 226, 150, 255), outline=ink)  # стекло
    d.line((30, 24, 30, 54), fill=ink, width=2)
    d.polygon([(6, 24), (30, 4), (54, 24)], fill=body, outline=ink)                  # крышка
    d.rectangle((16, 56, 44, 64), fill=body, outline=ink, width=3)
    return im


def city():
    hs = houses()
    top = max(h.height for h in hs)
    W = sum(h.width for h in hs) + GAP * len(hs)
    H = top + WALK - SINK
    tile = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(tile)
    y0 = H - WALK
    # газон за домами: под наклонной правой стеной дома иначе видно небо, и дом «висит»
    g0 = y0 - LAWN
    for y in range(g0, y0):
        t = (y - g0) / LAWN
        d.line((0, y, W, y), fill=(int(150 + 25 * t), int(190 + 15 * t), int(98 + 20 * t), 255))
    d.rectangle((0, g0, W, g0 + 5), fill=(118, 160, 80, 255))      # край газона
    d.rectangle((0, y0, W, H), fill=(220, 212, 193, 255))          # плитка тротуара
    d.rectangle((0, y0, W, y0 + 3), fill=(196, 186, 165, 255))     # шов у домов
    for x in range(0, W, 90):                                       # швы плитки
        d.line((x, y0 + 4, x, H - 10), fill=(206, 197, 177, 255), width=2)
    d.rectangle((0, H - 10, W, H), fill=(173, 162, 144, 255))      # бордюр
    def kit(n, k):
        im = np.array(Image.open(f'public/art/kit/{n}.webp').convert('RGBA')).astype(np.int16)
        ds = np.clip(np.minimum(im[..., 0], im[..., 2]) - im[..., 1], 0, None)   # пурпурная кайма по краю
        im[..., 0] -= ds
        im[..., 2] -= ds
        im = Image.fromarray(np.clip(im, 0, 255).astype(np.uint8), 'RGBA')
        return im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
    trees = [kit(n, 1.8) for n in ('tree_dark', 'tree_light', 'tree_dark2', 'pine2')]
    bushes = [kit(n, 1.3) for n in ('shrubs', 'shrubs2')]
    lamp = street_lamp()
    x = GAP // 2
    for i, h in enumerate(hs):
        # в промежутке перед домом: дерево на газоне, куст у тротуара, фонарь на тротуаре
        gx = x - GAP
        t = trees[i % len(trees)]
        tile.alpha_composite(t, ((gx + 40) % W, g0 + LAWN // 2 - t.height + 14))
        b = bushes[i % 2]
        tile.alpha_composite(b, ((gx + 120) % W, y0 - b.height + 26))
        tile.alpha_composite(lamp, ((gx + 250) % W, H - 14 - lamp.height))
        tile.alpha_composite(h, (x, top - h.height))   # низ дома на SINK px ниже края тротуара
        x += h.width + GAP
    tile.save('public/art/hero-city.webp', 'WEBP', quality=88, method=6)
    print('city', tile.size)


def clouds():
    src = np.array(Image.open('art-src/title-city.png').convert('RGB').crop((0, 0, 1493, 240))).astype(np.float32)
    lum = src.mean(-1)
    sky = np.median(lum, axis=1, keepdims=True)
    a = np.clip((lum - sky - 6) / (250 - sky - 6), 0, 1)
    fade = np.clip(np.minimum(np.arange(src.shape[1]), src.shape[1] - 1 - np.arange(src.shape[1])) / 40, 0, 1)
    a = a * fade[None, :]
    rgba = np.dstack([np.full_like(lum, 255), np.full_like(lum, 255), np.full_like(lum, 255), a * 255])
    rgba[..., :3] = np.clip(src + (255 - src) * 0.5, 0, 255)  # белее, тени облака сохраняются
    Image.fromarray(rgba.astype(np.uint8), 'RGBA').save('public/art/hero-clouds.webp', 'WEBP', quality=86, method=6)
    print('clouds', rgba.shape[1], rgba.shape[0])


city()
clouds()
