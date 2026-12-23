"""Дорога в стиле «Мягкая игрушечная диорама»: асфальт с лёгкой фактурой, бордюр, тротуарная плитка.

Исходники: art-src/road/road_XXXX.webp — старые клетки дороги 112×112 (на сцене 56×56).
Из них берём только геометрию: где асфальт, где тротуар, где разметка. Фактуры рисуем заново
и сохраняем клетки в 3 раза крупнее показа (168×168) в public/art/kit/. Ещё пишем
public/art/kit/asphalt.webp и paving.webp — те же фактуры для карманов и площадок.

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
PAVE = np.array([200, 192, 176])        # чуть светлее старого #c8c0ae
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


def paving_tex():
    """Плитка 28×28 px файла (≈9 px сцены), швы, лёгкая разница тона у плиток. 6 плиток на клетку."""
    s = 28
    img = np.zeros((N, N, 3))
    for i in range(N // s):
        for j in range(N // s):
            tone = rng.normal(0, 4)
            img[i * s:(i + 1) * s, j * s:(j + 1) * s] = PAVE + tone
    img += rng.normal(0, 2.2, (N, N))[..., None]
    y, x = np.mgrid[0:N, 0:N]
    seam = ((y % s) < 2) | ((x % s) < 2)
    img[seam] = JOINT
    # блик на верхнем-левом крае плитки, тень на нижнем-правом: свет сверху слева
    hi = ((y % s) == 2) | ((x % s) == 2)
    lo = ((y % s) == s - 1) | ((x % s) == s - 1)
    img[hi & ~seam] += 8
    img[lo & ~seam] -= 7
    return np.clip(img, 0, 255)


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
        out[face] = CURB - np.array([48, 50, 52])
        out[face & ~np.roll(face, 1, 0)] = CURB - np.array([30, 32, 34])   # светлее у верха стенки
        # разметка: берём старую как есть, со сглаженным краем
        m = np.array(Image.fromarray((mark * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.6))) / 255
        out = out * (1 - m[..., None]) + np.array([240, 238, 226]) * m[..., None]
        res = np.dstack([np.clip(out, 0, 255), alpha]).astype(np.uint8)
        Image.fromarray(res, 'RGBA').save(OUT / f.name, quality=90)
        print(f.name, 'ok')


if __name__ == '__main__':
    main()
