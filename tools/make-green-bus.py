"""Зелёный автобус: перекрашивает синие части кузова синего автобуса в зелёный.
Результат: public/art/bus-td-green.png и bus-td-open-green.png.
Запуск из корня проекта: python3 tools/make-green-bus.py, потом python3 tools/make-color-marks.py"""
import colorsys
from PIL import Image


def shift(src, dst):
    im = Image.open(src).convert('RGBA')
    px = im.load()
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = px[x, y]
            if a == 0:
                continue
            h, s, v = colorsys.rgb_to_hsv(r / 255, g / 255, b / 255)
            if s > 0.25 and 0.5 < h < 0.72:          # синие части кузова
                r2, g2, b2 = colorsys.hsv_to_rgb((h - 0.215) % 1, min(1, s * 0.95), min(1, v * 0.92))
                px[x, y] = (int(r2 * 255), int(g2 * 255), int(b2 * 255), a)
    im.save(dst)


for kind in ('bus-td', 'bus-td-open'):
    shift(f'public/art/{kind}-blue.png', f'public/art/{kind}-green.png')
print('ok')
