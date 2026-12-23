"""Город за автобусом на заставке (HeroBus.jsx, hero.css .hero-city).

Исходник art-src/title-city.png (Gemini, вид сбоку, дома как в игре, внизу тротуар). Края картинки не сходятся,
поэтому плитка = картинка + её зеркальная копия: так при повторе по горизонтали шва нет.
Выход: public/art/hero-city.webp (высота 605 ≈ 3× показа в 200 px).
"""
from PIL import Image, ImageOps

# снизу на картинке лишняя полоса дороги — отрезаем по бордюру (y = 605)
src = Image.open('art-src/title-city.png').convert('RGB')
src = src.crop((0, 0, src.width, 605))
tile = Image.new('RGB', (src.width * 2, src.height))
tile.paste(src, (0, 0))
tile.paste(ImageOps.mirror(src), (src.width, 0))
tile.save('public/art/hero-city.webp', 'WEBP', quality=86, method=6)
print(tile.size)
