"""Дорога в стиле «Мягкая игрушечная диорама»: асфальт с лёгкой фактурой, бордюр, тротуарная плитка.

Исходники: art-src/road/road_XXXX.webp — старые клетки дороги 112×112 (на сцене 56×56).
Из них берём только геометрию: где асфальт, где тротуар, где разметка. Фактуры рисуем заново
и сохраняем клетки в 3 раза крупнее показа (168×168) в public/art/kit/. Ещё пишем
public/art/kit/asphalt.webp и paving.webp — те же фактуры для карманов и площадок,
и grass.webp — газон. Плитка и газон нарисованы Gemini (art-src/ground.png), асфальт и бордюр — здесь.

Фактуры повторяются каждые 168 px, поэтому соседние клетки стыкуются без шва.
Асфальт остаётся серым: тест road.e2e.js находит дорогу по серому цвету.

Запуск: python3 tools/make-road.py
"""
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter

SRC, OUT = Path('art-src/road'), Path('public/art/kit')
N = 168                      # размер клетки в файле (56 px сцены × 3)
rng = np.random.default_rng(7)

ASPHALT = np.array([76, 77, 77])        # #4c4d4d
PAVE = np.array([214, 196, 168])        # средний тон плитки Gemini (для кромки у травы)
JOINT = np.array([170, 160, 143])
CURB = np.array([220, 209, 190])   # тёплый: тест дороги ищет асфальт по серому цвету


def wrap_blur(a, r):
    """Размытие с заворотом краёв: фактура остаётся бесшовной."""
    k = 2 * r + 1
    out = a.copy()
    for ax in (0, 1):
        acc = np.zeros_like(out)
        for d in range(-r, r + 1):
            acc += np.roll(out, d, axis=ax)
        out = acc / k
    return out


def asphalt_tex():
    fine = rng.normal(0, 1, (N, N))
    mid = wrap_blur(rng.normal(0, 1, (N, N)), 6)
    mid /= mid.std()
    big = wrap_blur(rng.normal(0, 1, (N, N)), 20)
    big /= big.std()
    v = fine * 3.2 + mid * 2.2 + big * 2.6
    # крошка: светлые и тёмные зёрна по 1–2 px, как щебень в асфальте
    grain = rng.random((N, N))
    v += (grain > 0.985) * 13 - (grain < 0.012) * 9
    v += (np.roll(grain, 1, 0) > 0.993) * 7
    # потёртости: пара размытых светлых пятен, где ездят чаще
    wear = wrap_blur((rng.random((N, N)) > 0.9994) * 255.0, 9)
    v += wear / max(wear.max(), 1) * 6
    img = ASPHALT[None, None, :] + v[..., None]
    return np.clip(img, 0, 255)


GROUND = Path('art-src/ground.png')   # Gemini: слева плитка 8×8, справа газон, между ними пурпур


def paving_tex():
    """Плитка Gemini: 6×6 плиток между швами (от середины шва до середины шва), сжатая в клетку 168 px —
    6 плиток по 28 px, как раньше. По краям по половине шва, поэтому при повторе шов целый."""
    a = Image.open(GROUND).convert('RGB').crop((82, 80, 588, 560)).resize((N, N), Image.LANCZOS)
    return np.array(a).astype(float)


def grass_tex(size=480):
    """Газон Gemini, сделанный бесшовным: к картинке подмешивается её же копия, сдвинутая на половину,
    у краёв берётся копия (её края сходятся при повторе), в середине — оригинал."""
    g = np.array(Image.open(GROUND).convert('RGB').crop((830, 0, 1470, 640))).astype(float)
    n = g.shape[0]
    r = np.roll(g, (n // 2, n // 2), axis=(0, 1))
    t = np.sin(np.linspace(0, np.pi, n)) ** 2
    w = np.minimum(t[:, None], t[None, :]) ** 0.6
    out = g * w[..., None] + r * (1 - w[..., None])
    return Image.fromarray(np.clip(out, 0, 255).astype(np.uint8)).resize((size, size), Image.LANCZOS)


def grow(mask, r):
    out = mask.copy()
    for _ in range(r):
        m = out.copy()
        m[1:, :] |= out[:-1, :]; m[:-1, :] |= out[1:, :]
        m[:, 1:] |= out[:, :-1]; m[:, :-1] |= out[:, 1:]
        out = m
    return out


def main():
    asph, pave = asphalt_tex(), paving_tex()
    Image.fromarray(asph.astype(np.uint8)).save(OUT / 'asphalt.webp', quality=88)
    Image.fromarray(pave.astype(np.uint8)).save(OUT / 'paving.webp', quality=88)
    grass_tex().save(OUT / 'grass.webp', quality=86)          # на сцене 160×160 (MapLayer.jsx)
    # тропинки в парках: ряд из 3 плиток той же плитки, с тёмной кромкой по длинным краям,
    # path_h 94×28 (на сцене 47×14, повтор по x), path_v — повёрнутая
    path = pave[:28, :84].copy()
    path[:2] = PAVE - 45
    path[-2:] = PAVE - 45
    ph = Image.fromarray(np.clip(path, 0, 255).astype(np.uint8)).resize((94, 28), Image.LANCZOS)
    ph.save(OUT / 'path_h.webp', quality=88)
    ph.transpose(Image.ROTATE_90).save(OUT / 'path_v.webp', quality=88)
    for f in sorted(SRC.glob('road_*.webp')):
        src = Image.open(f).convert('RGBA').resize((N, N), Image.LANCZOS)
        rgba = np.array(src).astype(float)
        a, alpha = rgba[..., :3], rgba[..., 3]
        lum = a.mean(axis=2)
        sat = a.max(axis=2) - a.min(axis=2)
        mark = (lum > 205) | ((a[..., 0] > 180) & (a[..., 2] < 120))      # белая и жёлтая разметка
        solid = alpha > 8
        dark = (lum < 120) & solid
        side = ~dark & ~mark & solid
        # тротуар — светлое, что касается края клетки и не разметка; асфальт — всё тёмное
        out = np.where(dark[..., None], asph, pave)
        # бордюр: светлая полоса тротуара шириной 4 px у асфальта, у самого асфальта тёмная грань
        near_road = grow(dark, 4) & side
        out[near_road] = CURB + rng.normal(0, 2, (near_road.sum(), 1))
        edge = grow(dark, 1) & side
        out[edge] = CURB - np.array([66, 70, 74])
        # внешний край тротуара (у травы, где клетка прозрачная): тонкая тёмная кромка
        rim = grow(~solid, 2) & side
        out[rim] = PAVE - 45
        # блик на верхнем крае бордюра (свет сверху слева)
        top = near_road & ~grow(dark, 3)
        out[top] += 10
        # тень бордюра на асфальте: 7 px, мягко, у бордюра асфальт темнее (там скапливается пыль)
        shade = np.zeros((N, N))
        ring = side.copy()
        for k in range(1, 8):
            nxt = grow(ring, 1)
            shade[nxt & dark & (shade == 0)] = (8 - k) * 3.2
            ring = nxt
        out = out - shade[..., None]
        # боковая грань бордюра: камера наклонена, поэтому у бордюра над дорогой видна его стенка, 3 px
        face = np.zeros((N, N), bool)
        for k in range(1, 4):
            sh = np.zeros_like(side); sh[k:] = side[:-k]
            face |= sh & dark
        # стенка серая, как бетон: тест road.e2e.js считает дорогой всё серое (разброс каналов ≤ 20),
        # а стенка лежит на асфальте клетки, и тёплый цвет сузил бы дорогу на 3 px
        out[face] = np.array([128, 127, 124])
        out[face & ~np.roll(face, 1, 0)] = np.array([150, 149, 145])   # светлее у верха стенки
        # разметка: берём старую как есть, со сглаженным краем
        m = np.array(Image.fromarray((mark * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.6))) / 255
        out = out * (1 - m[..., None]) + np.array([240, 238, 226]) * m[..., None]
        res = np.dstack([np.clip(out, 0, 255), alpha]).astype(np.uint8)
        Image.fromarray(res, 'RGBA').save(OUT / f.name, quality=90)
        print(f.name, 'ok')


if __name__ == '__main__':
    main()
