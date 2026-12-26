"""Готовит рендер (run.mjs) для игры: карты и ночные окна в public/art/maps, автобусы и их значки в public/art/spin,
машины в public/art/car,
люди в public/art/pax, список домов в src/game/scenes.js.
Запуск из корня проекта: python3 tools/render-city/pack.py [папка с рендером]"""
import json
import re
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

sys.path.insert(0, 'tools')
from importlib import import_module

SRC = Path(sys.argv[1] if len(sys.argv) > 1 else '.render')
ART = Path('public/art')
COLORS = ['yellow', 'red', 'blue', 'green', 'purple']
marks = import_module('make-color-marks')


def out(name):
    p = ART / name
    p.parent.mkdir(parents=True, exist_ok=True)
    return p


def night(src, dst):
    """Маска светящихся окон → тёплый свет с ореолом на прозрачном фоне."""
    m = Image.open(src).convert('L').resize((1688, 780), Image.LANCZOS)
    near, far = m.filter(ImageFilter.GaussianBlur(4)), m.filter(ImageFilter.GaussianBlur(11))
    a = np.maximum(np.asarray(m, float), np.asarray(near, float) * 1.1 + np.asarray(far, float) * 0.9).clip(0, 255)
    k = (np.asarray(m, float) / 255)[..., None]
    rgb = np.array([255, 176, 82]) * (1 - k) + np.array([255, 222, 150]) * k
    Image.fromarray(np.dstack([rgb, a]).astype('uint8'), 'RGBA').save(dst, quality=80, method=6)


for f in sorted(SRC.glob('map-*.png')):
    n = f.stem[4:]   # 7, village-7, mega-7
    full = Image.open(f).convert('RGB')
    full.save(out(f'maps/{n}.webp'), quality=80, method=6)
    full.resize((460, 213), Image.LANCZOS).save(out(f'maps/thumb-{n}.webp'), quality=78, method=6)   # карточка в списке маршрутов
    night(SRC / f'lit-{n}.png', out(f'maps/lit-{n}.webp'))
for f in sorted(SRC.glob('bus-*.png')):
    Image.open(f).save(out(f'spin/{f.stem[4:]}.webp'), quality=82, method=6)

# значки автобусов сбоку: обрезаны по кузову, чтобы их можно было делить на цветные части
if (SRC / 'icons.png').exists():
    sheet = Image.open(SRC / 'icons.png').convert('RGBA')
    k = sheet.width // 320
    for i, c in enumerate(COLORS[:4]):
        for j, m in enumerate(('city', 'van', 'mini', 'dd', 'long')):
            one = sheet.crop((i * 80 * k, j * 40 * k, (i + 1) * 80 * k, (j + 1) * 40 * k))
            one = one.crop(one.getbbox())
            one.save(out(f'spin/icon/{m}-{c}.webp'), quality=88, method=6)
            marks.mark(one, marks.SHAPE[c], one.width / 2, one.height * 0.38, 5 * k, 0.9 * k).save(out(f'spin/icon/mark/{m}-{c}.webp'), quality=88, method=6)

# машины: полоска из 4 кадров (вправо, вниз, влево, вверх)
if (SRC / 'cars.png').exists():
    sheet = Image.open(SRC / 'cars.png').convert('RGBA')
    k = sheet.width // 720
    for j, m in enumerate(('sedan', 'hatch', 'wagon', 'coupe', 'mini', 'taxi', 'van', 'pickup')):
        for i, c in enumerate(('red', 'blue', 'white', 'yellow', 'green')):
            sheet.crop((i * 144 * k, j * 36 * k, (i + 1) * 144 * k, (j + 1) * 36 * k)).save(out(f'car/{m}-{c}.webp'), quality=84, method=6)

if (SRC / 'men.png').exists():
    men = Image.open(SRC / 'men.png').convert('RGBA')
    k = men.width // 120
    for i, c in enumerate(COLORS):
        for row, pre in enumerate(('', 'old-')):
            one = men.crop((i * 24 * k, row * 24 * k, (i * 24 + 12) * k, (row * 24 + 16) * k))
            one.save(out(f'pax/{pre}{c}.webp'), quality=90, method=6)
            # «Значки цветов»: фигура на груди
            marks.mark(one, marks.SHAPE[c], 6 * k, 9.6 * k, 2.5 * k, 0.6 * k).save(out(f'pax/mark/{pre}{c}.webp'), quality=90, method=6)

# прохожие: одежда в приглушённых цветах (FOLK в models.js)
if (SRC / 'folk.png').exists():
    folk = Image.open(SRC / 'folk.png').convert('RGBA')
    k = folk.width // 72
    for i, c in enumerate(('sand', 'stone', 'cocoa')):
        folk.crop((i * 24 * k, 0, (i * 24 + 12) * k, 16 * k)).save(out(f'pax/walk-{c}.webp'), quality=90, method=6)

SCENES = Path('src/game/scenes.js')
# карты, которые сейчас не перерисовывали, остаются в списке как были
infos = {k.strip("'"): json.loads(v) for k, v in re.findall(r"^  ('?[\w-]+'?): (\{.*\}),$", SCENES.read_text(), re.M)}
infos |= {f.stem[5:]: json.loads(f.read_text()) for f in SRC.glob('info-*.json')}
if infos:
    order = sorted(infos, key=lambda k: (['', 'village', 'mega'].index(k.rpartition('-')[0]), int(k.rpartition('-')[2])))
    lines = [f'''  {k if k.isdigit() else f"'{k}'"}: {json.dumps(infos[k])},''' for k in order]
    SCENES.write_text(
        '// Что стоит на готовых картах public/art/maps. Файл пишет tools/render-city/pack.py, руками не править.\n'
        '// houses — основания домов [x0, y0, x1, y1]; shops — магазины и кафе [середина, низ фасада, ширина, цвет неона].\n'
        'export const SCENES = {\n' + '\n'.join(lines) + '\n};\n')
print('готово')
