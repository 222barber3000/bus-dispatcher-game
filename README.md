# Bus Dispatcher — игра «Автобус» (tower defense)

Экспорт из Claude Design. Игра — одна HTML-страница на React (формат `.dc.html`).

## Как запустить
Нужен любой статический веб-сервер (через `file://` не откроется):

    cd project
    python3 -m http.server 8000
    # открыть http://localhost:8000/Bus%20Dispatcher%20Game.dc.html

Нужен интернет: `support.js` подгружает React 18.3.1, ReactDOM 18.3.1 и
@babel/standalone 7.29.0 с unpkg.com, шрифты Unbounded и Onest с Google Fonts.

## Что внутри
- `project/Bus Dispatcher Game.dc.html` — вся игра: разметка, стили, логика.
- `project/support.js` — рантайм формата `.dc.html` (сгенерированный, не редактировать).
- `project/art/` — спрайты и фоны. Игра использует: `kit/`, `level1-v2.webp`,
  `bus-td*.png`, `pax-td-*.png`, `car-red.png`, `hero-*.png`, `btn-*.png`, `stopline*.png`.
  Папки `b/`, `park/`, `tiles/` — дополнительные спрайты, в коде сейчас не используются.
- `project/tools/` — скрипты, которыми собиралась карта 1-го уровня.
- `project/compat.json` — метаданные проекта.

## Проверка перед слиянием
Список ручной проверки: [docs/manual-checklist.md](docs/manual-checklist.md).

Не включены: крупные исходные спрайт-листы (art/tiles/src-*, ground-*, tex-*,
art/blocks/, черновики art/_*.png, level*-base/map) и папка uploads/ с исходными
картинками (~150 МБ). Игре они не нужны.
