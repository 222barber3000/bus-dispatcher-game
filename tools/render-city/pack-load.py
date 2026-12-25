"""Готовит части экрана загрузки (run.mjs load-…) для игры: картинки в src/art/load, места на сцене в src/loading/cityArt.js.
Кадры: load-slab и для каждой части из PARTS load-ЧАСТЬ, а для тех, что отбрасывают тень, ещё load-ЧАСТЬ-sh (масштаб 2).
Запуск из корня проекта: python3 tools/render-city/pack-load.py [папка с рендером]"""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageChops, ImageFilter

SRC = Path(sys.argv[1] if len(sys.argv) > 1 else '.render')
OUT = Path('src/art/load')
PARTS = 'road walk trees lamps shop gable tall park people car bus green'.split()
FLAT = ('road', 'walk')   # лежат на земле, тени нет
SC = 2


def img(name):
    return Image.open(SRC / f'load-{name}.png').convert('RGBA')


art = {}


def save(im, name, q, step=1):
    """Обрезает пустое, запоминает место на сцене 844×390. step — во сколько раз уменьшить файл (тени мягкие, им хватает)."""
    x0, y0, x1, y1 = im.getchannel('A').point(lambda v: 255 if v > 6 else 0).getbbox()
    g = SC * step
    x0, y0, x1, y1 = x0 // g * g, y0 // g * g, -(-x1 // g) * g, -(-y1 // g) * g
    im = im.crop((x0, y0, x1, y1))
    if step > 1:
        im = im.resize((im.width // step, im.height // step), Image.LANCZOS)
    im.save(OUT / f'{name}.webp', quality=q, method=6)
    art[name] = [v // SC for v in (x0, y0, x1 - x0, y1 - y0)]


OUT.mkdir(parents=True, exist_ok=True)
slab = img('slab')
save(slab, 'slab', 84)
# тень видна только на верхней, зелёной грани площадки
rgb = np.asarray(slab.convert('RGB')).astype(int)
top = Image.fromarray(((rgb[..., 1] > rgb[..., 0] + 8) * 255).astype('uint8')).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.MinFilter(5))
for p in PARTS:
    save(img(p), p, 84)
    if p not in FLAT:
        a = ImageChops.multiply(img(p + '-sh').getchannel('A').point(lambda v: v // 2), top)
        save(Image.merge('RGBA', (*(Image.new('L', a.size, c) for c in (34, 38, 50)), a)), p + '-sh', 60, 2)
Path('src/loading/cityArt.js').write_text(
    '// Места частей города на экране загрузки: [слева, сверху, ширина, высота] на сцене 844×390; -sh — тени.\n'
    '// Файл пишет tools/render-city/pack-load.py, руками не править.\n'
    'export const CITY_ART = {\n' + ''.join(f'  {json.dumps(k)}: {json.dumps(v)},\n' for k, v in art.items()) + '};\n', encoding='utf-8')
print(sum(f.stat().st_size for f in OUT.iterdir()) // 1024, 'КБ')
