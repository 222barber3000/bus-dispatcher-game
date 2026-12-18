# Гармошка из обычного автобуса (art/hero-bus.png): задний вагон + передняя секция + гармошка во всю высоту.
import sys
from PIL import Image, ImageDraw, ImageChops, ImageFilter
src, out = sys.argv[1], sys.argv[2]
hero = Image.open(src).convert('RGBA'); W, H = hero.size
TR_CUT, FR_CUT, GAP = 236, 22, 8

def frame_y(img, x):
    p = img.load()
    for y in range(40, 90):
        r, g, b, a = p[x, y]
        if a > 200 and r + g + b < 240: return y

# задний вагон: зад автобуса, без обрезка кондиционера на крыше
tr = hero.crop((0, 0, TR_CUT, H)); tp = tr.load()
for x in range(197, TR_CUT):
    for y in range(40): tp[x, y] = hero.getpixel((196, y))
# низ плавно поднимается к стыку (юбка под дверью была ниже)
X0 = 192
for x in range(X0, TR_CUT):
    t = (x - X0) / (TR_CUT - X0); lim = 305 - 14 * t * t
    for y in range(int(lim) - 3, H):
        r, g, b, al = tp[x, y]
        if not al: continue
        k = max(0.0, min(1.0, lim - y))
        if lim - y < 3 and k > 0: r, g, b = int(r * .6), int(g * .6), int(b * .6)
        tp[x, y] = (r, g, b, int(al * k))
# вагон чуть ниже (перспектива: дальняя часть ниже), низ колёс на месте
SC = 0.965; nh = round(H * SC)
tr2 = Image.new('RGBA', (TR_CUT, H), (0, 0, 0, 0))
tr2.alpha_composite(tr.resize((TR_CUT, nh), Image.LANCZOS), (0, H - nh - round((H - 332) * (1 - SC))))
tr = tr2

# передняя секция: без закруглённого зада, крыша выровнена по середине автобуса
fx = hero.copy(); fp = fx.load()
REF = 150; fr = frame_y(hero, REF)
fys = {x: frame_y(hero, x) for x in range(FR_CUT, 140)}
for x in range(FR_CUT, 140):
    f = fys[x] or fys[30]; sh = f - fr
    for y in range(f):
        sy = y - sh
        fp[x, y] = hero.getpixel((REF, sy)) if sy >= 0 else (0, 0, 0, 0)
front = fx.crop((FR_CUT, 0, W, H))

OW = TR_CUT + GAP + front.width
img = Image.new('RGBA', (OW, H), (0, 0, 0, 0))
img.alpha_composite(tr, (0, 0)); FX = TR_CUT + GAP
img.alpha_composite(front, (FX, 0))

# гармошка: чёрная, рифлёная, во всю высоту кузова, заходит на оба края
def top_of(im, x):
    a = im.split()[3]
    for y in range(H):
        if a.getpixel((x, y)) > 128: return y
bx0, bx1 = TR_CUT - 10, FX + 16
top = max(top_of(img, bx0 - 2), top_of(img, bx1 + 2)) + 2
bot = 292
bel = Image.new('RGBA', (OW, H), (0, 0, 0, 0)); d = ImageDraw.Draw(bel)
d.rounded_rectangle((bx0, top, bx1, bot), radius=9, fill=(30, 32, 36, 255))
for x in range(bx0 + 4, bx1 - 3, 5):
    d.line((x, top + 4, x, bot - 4), fill=(78, 82, 90, 255), width=2)
    d.line((x + 2, top + 4, x + 2, bot - 4), fill=(14, 15, 17, 255))
# блик сверху, тень снизу
g = Image.new('L', (1, H))
for y in range(H):
    t = (y - top) / (bot - top); g.putpixel((0, y), int(max(0, min(1, t)) * 90))
dk = Image.new('RGBA', (OW, H), (0, 0, 0, 255)); dk.putalpha(ImageChops.multiply(g.resize((OW, H)), bel.split()[3]))
bel.alpha_composite(dk)
# мягкая тень гармошки на кузов
sh = Image.new('RGBA', (OW, H), (0, 0, 0, 0))
ImageDraw.Draw(sh).rounded_rectangle((bx0 - 2, top + 2, bx1 + 5, bot + 2), radius=9, fill=(0, 0, 0, 80))
sh = sh.filter(ImageFilter.GaussianBlur(3)); sh.putalpha(ImageChops.multiply(sh.split()[3], img.split()[3]))
img.alpha_composite(sh); img.alpha_composite(bel)
img.save(out, quality=92, method=6) if out.endswith('.webp') else img.save(out)
print(img.size, top)
