# Шаттл из обычного автобуса (art/hero-bus.png): вырезаем середину (второе окно и дверь).
import sys
from PIL import Image
src, out = sys.argv[1], sys.argv[2]
hero = Image.open(src).convert('RGBA'); W, H = hero.size
XT, SHIFT = 136, 189          # шов вверху (стойка между окнами), сколько вырезаем
XB = 178                      # шов внизу (сразу за задним колесом)
YS = 196                      # ниже этой строки шов XB, выше — XT
# передняя часть без кондиционера на крыше
fr = hero.copy(); p = fr.load()
for x in range(300, 362):
    for y in range(40): p[x, y] = hero.getpixel((362, y))
out_w = W - SHIFT
img = Image.new('RGBA', (out_w, H), (0, 0, 0, 0))
# задняя часть, слегка вытянутая вверх, чтобы крыша сошлась с передней
SC = 1.03; AY = 332
rear = hero.crop((0, 0, XB + 8, H))
nh = round(H * SC); rear_s = rear.resize((rear.width, nh), Image.LANCZOS)
rear2 = Image.new('RGBA', (rear.width, H), (0, 0, 0, 0)); rear2.alpha_composite(rear_s.crop((0, nh - H - round(AY * (SC - 1)) + (H - AY) - round((H - AY)*SC) + round((H-AY)*SC) - (H - AY) , rear.width, nh - round(AY * (SC - 1)) )) if False else rear_s.crop((0, round(AY * SC) - AY, rear.width, round(AY * SC) - AY + H)), (0, 0))
front = fr.crop((XT + SHIFT - 8, 0, W, H))
img.alpha_composite(front, (XT - 8, 0))
# задняя часть поверх, с мягким краем шва
rp = rear2.load(); F = 8
for y in range(H):
    seam = XT if y < YS else XB
    for x in range(min(seam + F, rear2.width)):
        r, g, b, a = rp[x, y]
        if not a: continue
        k = 1.0 if x < seam else max(0.0, 1 - (x - seam + 1) / F)
        if k <= 0: continue
        bp = img.getpixel((x, y))
        if bp[3] == 0 or k >= 1: img.putpixel((x, y), (r, g, b, a if k >= 1 else int(a * k)))
        else:
            img.putpixel((x, y), tuple(int(bp[i] * (1 - k) + (r, g, b, a)[i] * k) for i in range(4)))
# внизу между задним колесом и передней частью — передняя часть видна от XB
img.save(out, quality=92, method=6) if out.endswith('.webp') else img.save(out)
print(img.size)
