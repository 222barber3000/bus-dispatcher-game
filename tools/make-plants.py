"""Деревья, кусты, клумбы и дома в новом стиле из листов Gemini (art-src/plants.png, art-src/houses.png).

Лист: 4 столбца × 2 ряда на розовом фоне #FF00FF. Каждое растение вырезается из своей клетки,
фон убирается, картинка сохраняется в 3 раза крупнее показа под старым именем из public/art/kit/,
поэтому уровни менять не нужно. Размер на сцене берётся из STAMPS (src/game/gridMap.js).

Запуск: python3 tools/make-plants.py
"""
import importlib.util
import re
from pathlib import Path
from PIL import Image

spec = importlib.util.spec_from_file_location('buses', 'tools/make-buses.py')
buses = importlib.util.module_from_spec(spec)
spec.loader.exec_module(buses)

OUT, SCALE = Path('public/art/kit'), 3
# клетка листа (ряд, столбец) → имена в игре
PLANTS = {
    (0, 0): ['tree_dark', 'tree_dark2'],      # большое тёмно-зелёное
    (0, 1): ['tree_yellow'],                   # жёлто-зелёное
    (0, 2): ['tree_round'],                    # осеннее оранжевое
    (0, 3): ['tree_pine', 'pine2'],            # ель
    (1, 0): ['tree_light'],                    # светлое маленькое
    (1, 1): ['shrubs', 'shrubs2'],             # группа кустов
    (1, 2): ['flowers', 'flowers2'],           # клумба
    (1, 3): ['tree_olive'],                    # оливковый куст
}
HOUSES = {
    (0, 0): ['house_red'], (0, 1): ['house_orange'], (0, 2): ['house_shop'], (0, 3): ['house_cafe'],
    (1, 0): ['house_villa'], (1, 1): ['house_green'], (1, 2): ['house_blue'], (1, 3): ['house_yellow'],
}
SHEETS = [(Path('art-src/plants.png'), PLANTS), (Path('art-src/houses.png'), HOUSES)]


def stamps():
    txt = Path('src/game/gridMap.js').read_text(encoding='utf-8')
    return {k: (float(w), float(h)) for k, w, h in re.findall(r'(\w+): \[([\d.]+), ([\d.]+)\]', txt)}


def main():
    st = stamps()
    for src, cells in SHEETS:
        cut(src, cells, st)


def cut(src, cells, st):
    sheet = buses.cutout(src)          # фон прозрачный, лист обрезан по краям рисунков
    W, H = sheet.size
    for (r, c), names in cells.items():
        cell = sheet.crop((c * W // 4, r * H // 2, (c + 1) * W // 4, (r + 1) * H // 2))
        cell = cell.crop(cell.getbbox())
        for n in names:
            w, h = st[n]
            k = min(w * SCALE / cell.width, h * SCALE / cell.height)
            img = cell.resize((round(cell.width * k), round(cell.height * k)), Image.LANCZOS)
            box = Image.new('RGBA', (round(w * SCALE), round(h * SCALE)), (0, 0, 0, 0))
            box.alpha_composite(img, ((box.width - img.width) // 2, (box.height - img.height) // 2))
            box.save(OUT / f'{n}.webp', quality=90)
            print(f'{n:12} {box.width}×{box.height}')


if __name__ == '__main__':
    main()
