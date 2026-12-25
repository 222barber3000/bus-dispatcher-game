"""Фигуры режима «Значки цветов» (для дальтоников): mark() рисует фигуру цвета поверх картинки.
Зовёт tools/render-city/pack.py: значки автобусов и человечки со значком."""
import math
from PIL import Image, ImageDraw

SHAPE = {'yellow': 'circle', 'red': 'triangle', 'blue': 'square', 'green': 'diamond', 'purple': 'star'}


def poly(shape, cx, cy, r):
    if shape == 'triangle':
        return [(cx + r * math.cos(math.radians(a)), cy + r * math.sin(math.radians(a))) for a in (-90, 30, 150)]
    if shape == 'square':
        s = r * 0.82
        return [(cx - s, cy - s), (cx + s, cy - s), (cx + s, cy + s), (cx - s, cy + s)]
    if shape == 'diamond':
        return [(cx, cy - r), (cx + r, cy), (cx, cy + r), (cx - r, cy)]
    if shape == 'star':
        pts = []
        for k in range(10):
            rr = r if k % 2 == 0 else r * 0.45
            a = math.radians(-90 + k * 36)
            pts.append((cx + rr * math.cos(a), cy + rr * math.sin(a)))
        return pts
    return None


def mark(img, shape, cx, cy, r, line):
    # рисуем в 4× и уменьшаем, чтобы края были гладкими
    k = 4
    big = Image.new('RGBA', (img.width * k, img.height * k), (0, 0, 0, 0))
    d = ImageDraw.Draw(big)
    for rad, fill in ((r + line, (27, 36, 29, 255)), (r, (255, 255, 255, 255))):
        p = poly(shape, cx * k, cy * k, rad * k * (1.12 if shape == 'triangle' else 1))
        if p:
            d.polygon(p, fill=fill)
        else:
            d.ellipse([(cx - rad) * k, (cy - rad) * k, (cx + rad) * k, (cy + rad) * k], fill=fill)
    small = big.resize(img.size, Image.LANCZOS)
    return Image.alpha_composite(img, small)
