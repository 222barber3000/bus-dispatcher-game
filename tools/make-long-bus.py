import sys
from PIL import Image, ImageDraw, ImageFilter, ImageChops
src, out = sys.argv[1], sys.argv[2]
hero = Image.open(src).convert('RGBA'); W, H = hero.size
TR_CUT, FR_CUT, GAP, PAD = 236, 20, 30, 10

# --- задняя секция: зад автобуса, убираем обрезок кондиционера на крыше
tr = hero.crop((0, 0, TR_CUT, H))
px = tr.load(); ref = 196
for x in range(ref + 1, TR_CUT):
    for y in range(0, 40):
        px[x, y] = hero.getpixel((ref, y))
def round_end(img, side, rt=18, rb=22, rim=4, shade=16):
    w, h = img.size
    a = img.split()[3]
    ys = [y for y in range(h) if a.getpixel((w - 3 if side == 'right' else 2, y)) > 128]
    top, bot = ys[0], ys[-1]
    m = Image.new('L', (w * 4, h * 4), 255); d = ImageDraw.Draw(m)
    ex = (w * 4 - 1) if side == 'right' else 0
    for (cy, r, sgn) in ((top, rt, 1), (bot, rb, -1)):
        cy4, r4 = cy * 4, r * 4
        if side == 'right':
            box = (ex - 2 * r4, cy4 if sgn > 0 else cy4 - 2 * r4, ex, cy4 + 2 * r4 if sgn > 0 else cy4)
            cut = (ex - r4, cy4 if sgn > 0 else cy4 - r4, ex + 4, cy4 + r4 if sgn > 0 else cy4)
        else:
            box = (0, cy4 if sgn > 0 else cy4 - 2 * r4, 2 * r4, cy4 + 2 * r4 if sgn > 0 else cy4)
            cut = (-4, cy4 if sgn > 0 else cy4 - r4, r4, cy4 + r4 if sgn > 0 else cy4)
        d.rectangle(cut, fill=0)
        d.ellipse(box, fill=255)
        # выше крыши / ниже низа — ничего
    m = m.resize((w, h), Image.LANCZOS)
    img.putalpha(ImageChops.multiply(a, m))
    # тень у края (кузов заворачивает) + резиновый уплотнитель
    p = img.load()
    for x in range(shade):
        xx = (w - 1 - x) if side == 'right' else x
        k = 0.55 if x < rim else 1 - 0.18 * (1 - (x - rim) / (shade - rim))
        for y in range(h):
            r_, g, b, al = p[xx, y]
            if al:
                if x < rim: r_, g, b = 52 + (r_ - 52) * 0.15, 55 + (g - 55) * 0.15, 60 + (b - 60) * 0.15
                else: r_, g, b = r_ * k, g * k, b * k
                p[xx, y] = (int(r_), int(g), int(b), al)
    return top, bot


front = hero.copy()
tp = tr.load()
X0 = 192
for x in range(X0, TR_CUT):
    t = (x - X0) / (TR_CUT - X0)
    lim = 304 - 34 * t * t
    for y in range(int(lim) - 4, H):
        r, g, b, al = tp[x, y]
        if not al: continue
        k = max(0.0, min(1.0, lim - y))
        if lim - y < 4 and k > 0:  # тёмная кромка юбки
            r, g, b = int(r * .6), int(g * .6), int(b * .6)
        tp[x, y] = (r, g, b, int(al * k))
t1, b1 = round_end(tr, 'right', rb=4)
GAP = 4
OW = tr.width + GAP + W
outim = Image.new('RGBA', (OW, H), (0, 0, 0, 0))
outim.alpha_composite(tr, (0, 0))
outim.alpha_composite(front, (tr.width + GAP, 0))
fx0 = tr.width + GAP
bx0, bx1 = tr.width - 6, fx0 + 22
top, bot = 34, 268
bel = Image.new('RGBA', (OW, H), (0, 0, 0, 0)); d = ImageDraw.Draw(bel)
d.rounded_rectangle((bx0, top, bx1, bot), radius=7, fill=(58, 62, 68, 255))
for x in range(bx0 + 3, bx1 - 3, 5):
    d.rectangle((x, top + 3, x + 2, bot - 3), fill=(98, 104, 112, 255))
    d.line((x + 3, top + 3, x + 3, bot - 3), fill=(32, 34, 38, 255))
grad = Image.new('L', (1, H))
for y in range(H): grad.putpixel((0, y), int(max(0, min(255, 255 * (y - top) / (bot - top)))))
sh = Image.new('RGBA', (OW, H), (0, 0, 0, 255)); sh.putalpha(ImageChops.multiply(grad.resize((OW, H)), bel.split()[3]).point(lambda v: v * 80 // 255))
bel.alpha_composite(sh)
# тень гармошки на кузов
shadow = Image.new('RGBA', (OW, H), (0, 0, 0, 0)); ImageDraw.Draw(shadow).rounded_rectangle((bx0, top+2, bx1 + 4, bot + 2), radius=7, fill=(0, 0, 0, 60))
from PIL import ImageFilter
shadow = shadow.filter(ImageFilter.GaussianBlur(3))
sa = ImageChops.multiply(shadow.split()[3], outim.split()[3]); shadow.putalpha(sa)
outim.alpha_composite(shadow)
outim.alpha_composite(bel)
outim.save(out)
print(outim.size)
