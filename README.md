# Bus Dispatcher — игра «Автобус»

Браузерная игра на React, собирается с помощью [Vite](https://vite.dev).
Изначально сделана в Claude Design, сейчас переносится на обычную модульную структуру.

## Как запустить

Один раз установите [Node.js](https://nodejs.org) (версия 20.19 или новее), затем в папке проекта:

    npm install      # скачать библиотеки (один раз и после изменения package.json)
    npm run dev      # запустить игру, откройте адрес из консоли (обычно http://localhost:5173)

Игра обновляется в браузере сама, как только вы сохраните файл.

Другие команды:

    npm run build    # собрать игру для публикации в папку dist/
    npm run preview  # открыть собранную версию из dist/
    npm run smoke    # быстрая автопроверка: игра открывается, все 4 уровня запускаются

Перед первым `npm run smoke` один раз выполните `npx playwright install chromium`.

## Что где лежит

- `index.html` — страница, в которую монтируется игра.
- `src/main.jsx` — точка входа.
- `src/game/GameLogic.js` — правила и состояние игры (уровни, движение, машины, пассажиры).
  Будет разбит на модули на следующих шагах.
- `src/game/constants.js` — вместимость и скорость автобуса.
- `src/ui/GameView.jsx` — разметка экрана; значения берёт из `GameLogic.renderVals()`.
- `src/engine/` — связка логики с React.
- `src/styles/global.css` — общие стили и анимации.
- `public/art/` — спрайты и фоны. Папки `b/`, `park/`, `tiles/` — заготовки, в игре пока не используются.
- `public/legacy.dc.html` и `public/support.js` — старая версия из Claude Design, оставлена для
  сравнения (http://localhost:5173/legacy.dc.html). Будет удалена в конце переноса.
- `tools/` — скрипты, которыми собиралась карта 1-го уровня в Claude Design.
- `tests/smoke.mjs` — автопроверка запуска.

## Проверка перед слиянием

`npm run smoke` и список ручной проверки: [docs/manual-checklist.md](docs/manual-checklist.md).

Не включены в репозиторий: крупные исходные спрайт-листы (art/tiles/src-*, ground-*, tex-*,
art/blocks/, черновики art/_*.png, level*-base/map) и исходные картинки (~150 МБ). Игре они не нужны.
