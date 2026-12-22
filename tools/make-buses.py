"""Готовит картинки автобусов сверху для карты из исходников от Gemini (стиль docs/style.md).

Запуск из корня проекта:  python3 tools/make-buses.py

Исходники: art-src/bus-<модель>.png — автобус строго сверху, нос вправо, жёлтый, на розовом фоне #FF00FF.
Для каждой модели, у которой есть исходник, скрипт делает в public/art/bus/:
  <модель>[-open][-red|-blue|-green].webp        — обычные картинки (жёлтый без суффикса)
  mark/<модель>[-open][-цвет].webp               — то же со значком формы цвета на крыше (режим «Значки цветов»)
-open — кадр с открытыми дверями: тёмный проём и ступенька по правому борту (внизу картинки), у передней двери.
Цвет кузова перекрашивается из жёлтого: меняется только жёлтый цвет, стёкла, колёса и фары остаются.
Размер — в 3 раза больше, чем автобус виден на сцене (правило 6 в docs/style.md).
В конце скрипт записывает src/game/busArt.js: какие модели уже нарисованы и их пропорции.
"""
import colorsys
import importlib.util
import json
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

SRC = Path('art-src')
OUT = Path('public/art/bus')
SCALE = 3
VIS = 1.3           # на карте автобус рисуется на 30% длиннее, чем его длина в правилах (docs/style.md)
MODEL_VIS = {'long': 1.12}   # гармошка ещё длиннее: она должна сразу выделяться
BASE_LEN = 34       # src/game/garage.js
MODELS = {'city': 1, 'van': 0.7, 'mini': 0.85, 'long': 1.35, 'dd': 1.1}   # длины из src/game/garage.js
COLORS = {'': None, '-red': '#e8524a', '-blue': '#3d8fe0', '-green': '#45b864'}
SHAPE = {'': 'yellow', '-red': 'red', '-blue': 'blue', '-green': 'green'}

spec = importlib.util.spec_from_file_location('marks', 'tools/make-color-marks.py')
marks = importlib.util.module_from_spec(spec)
spec.loader.exec_module(marks)


def cutout(path, crop=True):
    """Розовый фон → прозрачность, без розовой каймы; обрезка пустых краёв."""
    im = np.array(Image.open(path).convert('RGB')).astype(np.int16)
    r, g, b = im[..., 0], im[..., 1], im[..., 2]
    spill = np.minimum(r, b) - g
    m = np.clip((spill - 60) / 100, 0, 1)
    out = im.copy()
    # краска фона в контуре (r и b выше g) убирается у всех пикселей, не только прозрачных:
    # иначе тёмный контур по краю остаётся сиреневым
    ds = np.clip(spill, 0, None)
    out[..., 0] = np.clip(r - ds, 0, 255)
    out[..., 2] = np.clip(b - ds, 0, 255)
    rgba = np.dstack([out, ((1 - m) * 255)]).astype(np.uint8)
    img = Image.fromarray(rgba, 'RGBA')
    return img.crop(img.getbbox()) if crop else img


def recolor(img, hexcol):
    """Жёлтые пиксели кузова → цвет hexcol, сохраняя светотень."""
    a = np.array(img).astype(np.float32) / 255
    rgb = a[..., :3]
    mx, mn = rgb.max(-1), rgb.min(-1)
    sat = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1e-6), 0)
    # оттенок по формуле HSV (в долях круга)
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    d = np.maximum(mx - mn, 1e-6)
    h = np.where(mx == r, ((g - b) / d) % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) / 6
    body = (h > 0.06) & (h < 0.19) & (sat > 0.3) & (mx > 0.25)
    tr, tg, tb = (int(hexcol[i:i + 2], 16) / 255 for i in (1, 3, 5))
    th, ts, tv = colorsys.rgb_to_hsv(tr, tg, tb)
    # средняя яркость и насыщенность жёлтого кузова — к ним привязываем новый цвет
    v0, s0 = np.median(mx[body]), np.median(sat[body])
    v = np.clip(mx * tv / v0, 0, 1)
    s = np.clip(sat * ts / s0, 0, 1)
    i = np.floor(th * 6)
    f = th * 6 - i
    p, q, t = v * (1 - s), v * (1 - s * f), v * (1 - s * (1 - f))
    i = int(i) % 6
    new = [(v, t, p), (q, v, p), (p, v, t), (p, q, v), (t, p, v), (v, p, q)][i]
    for k in range(3):
        rgb[..., k] = np.where(body, new[k], rgb[..., k])
    a[..., :3] = rgb
    return Image.fromarray((a * 255).round().astype(np.uint8), 'RGBA')


# Где на картинке двери (доля длины от хвоста), как они нарисованы на правом борту (низ картинки).
DOORS = {'city': [(0.39, 0.485), (0.80, 0.905)],
         'long': [(0.25, 0.325), (0.62, 0.69), (0.89, 0.955)],
         'dd': [(0.83, 0.93)],
         'mini': [(0.47, 0.58)],
         'van': [(0.33, 0.50)]}


# Где на рисунке гармошки гофра (доля длины от хвоста). Игра режет картинку на секции
# по artic.js: задняя 0–42 %, гофра 42–50 %, передняя 50–100 % — растягиваем куски под эти доли.
JOINT = {'long': (0.387, 0.476)}
ARTIC = (0.42, 0.50)


def fit_joint(img, model):
    if model not in JOINT:
        return img
    w, h = img.size
    src = [0, JOINT[model][0], JOINT[model][1], 1]
    dst = [0, ARTIC[0], ARTIC[1], 1]
    out = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    for i in range(3):
        a, b = round(src[i] * w), round(src[i + 1] * w)
        c, d = round(dst[i] * w), round(dst[i + 1] * w)
        out.paste(img.crop((a, 0, b, h)).resize((d - c, h), Image.LANCZOS), (c, 0))
    return out


def open_doors(img, model=''):
    """Кадр «двери открыты»: проём и выдвинутая ступенька по правому борту (низ картинки) у дверей."""
    w, h = img.size
    pad = round(h * 0.16)
    out = Image.new('RGBA', (w, h + pad), (0, 0, 0, 0))
    out.alpha_composite(img, (0, 0))
    k = 4
    big = Image.new('RGBA', (w * k, (h + pad) * k), (0, 0, 0, 0))
    d = ImageDraw.Draw(big)
    edge = h * 0.93
    for a, b in DOORS.get(model, [(0.60, 0.78)]):
        x0, x1 = a * w, b * w
        d.rounded_rectangle([x0 * k, (edge - h * 0.06) * k, x1 * k, (edge + h * 0.03) * k], radius=h * 0.03 * k, fill=(27, 36, 29, 255))
        d.rounded_rectangle([(x0 + w * 0.01) * k, (edge + h * 0.02) * k, (x1 - w * 0.01) * k, (edge + pad * 0.95) * k],
                            radius=h * 0.03 * k, fill=(196, 200, 196, 255), outline=(60, 66, 62, 255), width=max(1, int(h * 0.012 * k)))
    out.alpha_composite(big.resize(out.size, Image.LANCZOS))
    return out


def save(img, path):
    path.parent.mkdir(parents=True, exist_ok=True)
    img.save(path, 'WEBP', quality=88, alpha_quality=95, method=5)


def main():
    meta = {}
    for model, ln in MODELS.items():
        src = SRC / f'bus-{model}.png'
        if not src.exists():
            continue
        base = fit_joint(cutout(src), model)
        vis = round(VIS * MODEL_VIS.get(model, 1), 3)
        W = round(BASE_LEN * ln * vis * SCALE)
        H = round(W * base.height / base.width)
        base = base.resize((W, H), Image.LANCZOS)
        meta[model] = {'aspect': round(base.width / base.height, 3), 'openPad': 0.16, 'vis': vis}
        for suf, col in COLORS.items():
            body = base if col is None else recolor(base, col)
            for opn in ('', '-open'):
                img = open_doors(body, model) if opn else body
                save(img, OUT / f'{model}{opn}{suf}.webp')
                m = marks.mark(img, marks.SHAPE[SHAPE[suf]], W * 0.42, H * 0.5, H * 0.2, max(1.5, H * 0.04))
                save(m, OUT / 'mark' / f'{model}{opn}{suf}.webp')
        print(f'{model:5} {W}×{H}')
    Path('src/game/busArt.js').write_text(
        '// Нарисованные модели автобусов сверху (public/art/bus/) и их пропорции.\n'
        '// Файл пишет tools/make-buses.py — руками не править. Модели, которых тут нет, рисуются старой картинкой bus-td.\n'
        f'export const VIS = {VIS};\n'
        f'export const BUS_ART = {json.dumps(meta, ensure_ascii=False)};\n', encoding='utf-8')


if __name__ == '__main__':
    main()
