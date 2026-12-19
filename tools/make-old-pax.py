"""Рисует пожилых пассажиров: та же фигурка, но седая голова (цвет одежды — цвет пассажира).
Результат: public/art/pax-td-old-<цвет>.png и копии со значком цвета в public/art/mark/.
Запуск из корня проекта: python3 tools/make-old-pax.py"""
from pathlib import Path
from PIL import Image, ImageDraw

ART = Path('public/art')
COLORS = ['yellow', 'red', 'blue', 'green', 'purple']
CX, CY, R = 32, 25, 18          # голова на спрайте 64×64


def silver(img):
    img = img.convert('RGBA')
    px = img.load()
    for y in range(img.height):
        for x in range(img.width):
            r, g, b, a = px[x, y]
            if a < 10 or (x - CX) ** 2 + (y - CY) ** 2 > R * R:
                continue
            lum = (r * 299 + g * 587 + b * 114) // 1000
            if lum < 70:                      # контур оставляем
                continue
            v = min(255, 150 + lum // 2)      # седина с сохранением объёма
            px[x, y] = (v, v, min(255, v + 6), a)
    # пучок волос на затылке
    k = 4
    big = Image.new('RGBA', (img.width * k, img.height * k), (0, 0, 0, 0))
    d = ImageDraw.Draw(big)
    bx, by, br = CX, CY - 11, 5
    d.ellipse([(bx - br - 1.5) * k, (by - br - 1.5) * k, (bx + br + 1.5) * k, (by + br + 1.5) * k], fill=(40, 40, 44, 255))
    d.ellipse([(bx - br) * k, (by - br) * k, (bx + br) * k, (by + br) * k], fill=(205, 205, 212, 255))
    return Image.alpha_composite(img, big.resize(img.size, Image.LANCZOS))


for c in COLORS:
    silver(Image.open(ART / f'pax-td-{c}.png')).save(ART / f'pax-td-old-{c}.png')
    # режим «Значки цветов»: седина поверх копии со значком (сначала запустите make-color-marks.py)
    silver(Image.open(ART / 'mark' / f'pax-td-{c}.png')).save(ART / 'mark' / f'pax-td-old-{c}.png')
print('ok')
