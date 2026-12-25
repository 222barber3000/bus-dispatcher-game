"""Готовит крупные рендеры (run.mjs hero-…) для игры: автобусы и зал гаража, улица заставки, дорога между мирами,
значки миров, автобус полосы загрузки. Размеры пишет в src/game/heroArt.js.
Кадры: hero-street, hero-road (масштаб 2); hero-room, hero-top, hero-topcars, hero-world-{city,night,village,mega},
hero-show-{city,van,mini,long,dd}-yellow-0, hero-show-city-yellow-{1…5}, hero-shadow-{модель}, hero-flat-{0…5} (масштаб 3).
Запуск из корня проекта: python3 tools/render-city/pack-hero.py [папка с рендером]"""
import json
import math
import sys
from pathlib import Path

import numpy as np
from PIL import Image

SRC = Path(sys.argv[1] if len(sys.argv) > 1 else '.render')
ART = Path('public/art')
LEN = {'city': 38, 'van': 27.5, 'mini': 33, 'long': 55.4, 'dd': 41}
PITCH, YAW, PERIOD = math.radians(18), math.radians(36), 126   # как в hero.js


def img(name):
    return Image.open(SRC / f'hero-{name}.png').convert('RGBA')


def save(im, path, q=86):
    p = Path(path)
    p.parent.mkdir(parents=True, exist_ok=True)
    im.save(p, quality=q, method=6)


def wheels(frames, box):
    """Где крутятся колёса: разница кадров распадается на два пятна по ширине. Возвращает доли кузова и лист 6×2."""
    a = np.stack([np.asarray(f.convert('RGB')).astype(int) for f in frames])
    diff = (a.max(0) - a.min(0)).max(-1) > 24
    cols = np.where(diff.any(0))[0]
    cut = cols[np.argmax(np.diff(cols))]
    out, crops = [], []
    for lo, hi in ((cols[0], cut), (cols[np.argmax(np.diff(cols)) + 1], cols[-1])):
        rows = np.where(diff[:, lo:hi + 1].any(1))[0]
        x0, y0, x1, y1 = lo - 2, rows[0] - 2, hi + 3, rows[-1] + 3
        crops.append((x0, y0, x1, y1))
        out.append([round(100 * v, 3) for v in ((x0 - box[0]) / (box[2] - box[0]), (y0 - box[1]) / (box[3] - box[1]), (x1 - x0) / (box[2] - box[0]), (y1 - y0) / (box[3] - box[1]))])
    w, h = max(c[2] - c[0] for c in crops), max(c[3] - c[1] for c in crops)
    sheet = Image.new('RGBA', (w * 6, h * 2))
    for j, c in enumerate(crops):
        for i, f in enumerate(frames):
            sheet.paste(f.crop(c).resize((w, h), Image.LANCZOS), (i * w, j * h))
    return out, sheet


info = {'bus': {}}
for m, L in LEN.items():
    im = img(f'show-{m}-yellow-0')
    k = 6 * 38 / max(38, L) * im.width / 300              # px файла на единицу
    x0, y0, x1, y1 = box = im.getbbox()
    save(im.crop(box), ART / f'garage/{m}-v3.webp', 88)
    ground = im.height / 2 + (10.5 if m == 'dd' else 7.5) * math.cos(PITCH) * k
    w, h = x1 - x0, y1 - y0
    info['bus'][m] = {'w': round(w / k, 2), 'foot': [round((im.width / 2 - x0) / w, 4), round((ground - y0) / h, 4)], 'ratio': round(h / w, 4)}
    # тень: кадр шире кузова на 15% ширины с каждой стороны, дальняя прозрачная дымка срезана
    e = round(w * 0.15)
    a = np.asarray(img(f'shadow-{m}').getchannel('A')).astype(float) / 255
    a = np.clip((a - 0.3) / 0.7, 0, 1) * 0.62
    sh = Image.fromarray((np.dstack([np.zeros(a.shape + (3,)) + (24, 28, 34), a * 255])).astype('uint8'), 'RGBA')
    save(sh.crop((x0 - e, y0 - e, x1 + e, y1 + e)).resize(((w + 2 * e) // 2, (h + 2 * e) // 2), Image.LANCZOS), ART / f'garage/shadow-{m}.webp', 70)
unit = info['bus']['city']['w']
for m in LEN:
    info['bus'][m]['w'] = round(info['bus'][m]['w'] / unit, 3)
info['unit'] = unit
frames = [img(f'show-city-yellow-{i}') for i in range(6)]
info['wheels'], sheet = wheels(frames, frames[0].getbbox())
save(sheet, ART / 'title/wheels.webp', 88)

flat = [img(f'flat-{i}') for i in range(6)]
box = flat[0].getbbox()
info['flatWheels'], sheet = wheels(flat, box)
info['flatRatio'] = round((box[3] - box[1]) / (box[2] - box[0]), 4)
save(flat[0].crop(box), 'src/art/load-bus.webp', 84)
save(sheet, 'src/art/load-wheels.webp', 84)

save(img('room').convert('RGB').resize((1688, 524), Image.LANCZOS), ART / 'garage/room.webp', 84)
street = img('street').convert('RGB')
save(street, ART / 'title/street.webp', 80)
info['street'] = {'w': street.width // 2, 'h': street.height // 2, 'dx': round(PERIOD * math.cos(YAW) * 6, 2), 'dy': round(PERIOD * math.sin(YAW) * math.sin(PITCH) * 6, 2)}
save(img('road').convert('RGB'), ART / 'drive/road.webp', 80)
top = img('top')
for i, m in enumerate(('city', 'van', 'mini', 'long', 'dd')):
    h = top.height // 5
    save(top.crop((0, i * h, top.width, (i + 1) * h)), ART / f'drive/bus-{m}.webp')
cars = img('topcars')
for i in range(4):
    h = cars.height // 4
    save(cars.crop((0, i * h, cars.width, (i + 1) * h)), ART / f'drive/car-{i}.webp')
for w in ('city', 'night', 'village', 'mega'):
    save(img(f'world-{w}'), ART / f'world/{w}.webp', 88)
Path('src/game/heroArt.js').write_text(
    '// Размеры крупных картинок. Файл пишет tools/render-city/pack-hero.py, руками не править.\n'
    '// bus: w — ширина относительно «Городского», foot — где на картинке земля под серединой автобуса (доли), ratio — высота к ширине;\n'
    '// wheels — колёса «Городского» [x, y, ширина, высота] в % картинки; street — улица заставки и её сдвиг за один период.\n'
    f'export const HERO = {json.dumps(info, indent=2)};\n')
print(json.dumps(info))
