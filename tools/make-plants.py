"""Деревья, кусты, клумбы, дома и предметы в парке из листов Gemini (art-src/plants.png, houses.png, props.png).

Лист: 4 (у предметов 3) столбца × 2 ряда на розовом фоне #FF00FF. Каждое растение вырезается из своей клетки,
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
PROPS = {   # лист 3 × 2; урна (1, 2) пока не нужна
    (0, 0): ['bench'], (0, 1): ['gazebo'], (0, 2): ['fountain'], (1, 0): ['pond'], (1, 1): ['shelter'],
}
SHEETS = [(Path('art-src/plants.png'), PLANTS, 4), (Path('art-src/houses.png'), HOUSES, 4), (Path('art-src/props.png'), PROPS, 3)]


def main_part(cell):
    """Оставляет в клетке только сам предмет: кусок соседнего рисунка (например корни дерева из ряда выше)
    отделён от него пустой полосой, по ней и отрезаем. Берём самую большую сплошную полосу строк и столбцов."""
    import numpy as np
    a = np.array(cell)[..., 3] > 20

    def longest(mask):
        best, start, run = (0, 0), None, []
        for i, v in enumerate(list(mask) + [False]):
            if v and start is None:
                start = i
            elif not v and start is not None:
                run.append((start, i)); start = None
        return max(run, key=lambda r: r[1] - r[0]) if run else (0, len(mask))
    y0, y1 = longest(a.any(axis=1))
    x0, x1 = longest(a[y0:y1].any(axis=0))
    return cell.crop((x0, y0, x1, y1))


def deglass(img):
    """Стекло павильона Gemini рисует полупрозрачным, сквозь него просвечивает розовый фон:
    такие пиксели делаем светлым голубоватым стеклом."""
    import numpy as np
    a = np.array(img).astype(np.int16)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    pink = (r - g > 18) & (b - g > 18)
    a[pink, 0], a[pink, 1], a[pink, 2] = 205, 228, 232
    a[pink, 3] = (a[pink, 3] * 0.55).astype(np.int16)
    return Image.fromarray(a.astype(np.uint8), 'RGBA')


def stamps():
    txt = Path('src/game/gridMap.js').read_text(encoding='utf-8')
    return {k: (float(w), float(h)) for k, w, h in re.findall(r'(\w+): \[([\d.]+), ([\d.]+)\]', txt)}


def main():
    st = stamps()
    for src, cells, cols in SHEETS:
        cut(src, cells, cols, st)


def cut(src, cells, cols, st):
    sheet = buses.cutout(src, crop=False)   # фон прозрачный; клетки считаем по всему листу
    W, H = sheet.size
    for (r, c), names in cells.items():
        cell = sheet.crop((c * W // cols, r * H // 2, (c + 1) * W // cols, (r + 1) * H // 2))
        cell = cell.crop(cell.getbbox()) if 'shelter' in names else main_part(cell)   # у павильона знак стоит отдельно
        if 'shelter' in names:
            cell = deglass(cell)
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
