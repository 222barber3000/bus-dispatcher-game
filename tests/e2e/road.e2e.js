// Автобус едет по дороге: не заезжает на тротуар, траву и бордюр, а на остановке встаёт в карман.
// Ловит ошибки вроде той, что была на 1-м уровне: линия маршрута сдвинулась от дороги на картинке,
// и автобус ехал по тротуару.
import { test, expect } from '@playwright/test';
import { LEVELS, BODY, MAX_OFF_ROAD, MAX_CURB_GAP, POSE_FN, openGame, startLevel, captureRoadMask, gameState, drive, driveToPax } from './helpers.js';

for (const L of LEVELS) {
  test.describe(`уровень ${L.n}: ${L.name}`, () => {
    let errors;
    test.beforeEach(async ({ page }) => {
      errors = await openGame(page);
      await startLevel(page, L.n, { buses: 1 });
      await captureRoadMask(page);
    });

    // Все маршруты уровня целиком, шаг 2 px: и с заездом в карманы, и без них (полный автобус)
    test('все маршруты идут по асфальту', async ({ page }) => {
      const bad = await page.evaluate(({ body, poseSrc }) => {
        const G = window.__game, pose = eval(poseSrc), out = [];
        const routes = new Set();
        for (const k of Object.keys(G.ROUTES)) routes.add(k);
        const m = G.curMap;
        // варианты маршрутов без карманов (k~) игра берёт, когда автобус полный
        const variants = [false, true];
        for (const noBay of variants) {
          G.noBay = noBay;
          for (const k of routes) {
            const cum = G.cum(k), total = cum[cum.length - 1];
            for (let d = 0; d <= total; d += 2) {
              const { p, dir } = pose(G, k, d), r = window.__road.offRoad(p, dir, body);
              if (r.n >= 20 && r.frac > body.max) out.push({ route: k + (noBay && m[k + '~'] ? ' (без кармана)' : ''), x: Math.round(p[0]), y: Math.round(p[1]), off: Math.round(r.frac * 100) + '%' });
            }
          }
        }
        G.noBay = false;
        return out;
      }, { body: { ...BODY, max: MAX_OFF_ROAD }, poseSrc: POSE_FN });
      // одно сообщение на маршрут: где начинается съезд с дороги
      const first = Object.values(Object.fromEntries(bad.reverse().map(b => [b.route, b])));
      expect(first, 'автобус съезжает с дороги (маршрут, точка на карте, доля корпуса не на асфальте)').toEqual([]);
    });

    // Настоящая поездка: игрок нажимает стрелки и «вперёд», автобус едет; каждые 40 мс
    // проверяем, где автобус нарисован на экране, и что на остановке он стоит в кармане.
    test('во время поездки автобус на дороге и встаёт в карман', async ({ page }) => {
      test.setTimeout(120_000);
      await page.evaluate(({ body, poseSrc }) => {
        const G = window.__game, pose = eval(poseSrc), log = window.__ride = { poses: 0, off: [], drift: [], stops: [] };
        const scene = document.querySelector('.stage-scene');
        // когда браузер последний раз рисовал кадр: игра ставит картинку автобуса только в кадре
        let drawn = performance.now();
        const onFrame = () => { drawn = performance.now(); requestAnimationFrame(onFrame); };
        requestAnimationFrame(onFrame);
        window.__rideTimer = setInterval(() => {
          const g = G.state.g; if (!g || g.status !== 'play') return;
          const spot = G.busSpot(g); if (!spot) return;
          const { p, dir } = pose(G, spot.route, spot.d);
          // где автобус на самом деле нарисован: точка элемента автобуса на экране
          const el = document.querySelector('[data-bus]'), sr = scene.getBoundingClientRect(), k = sr.width / 844;
          if (el) {
            const r = el.getBoundingClientRect(), x = (r.left - sr.left) / k, y = (r.top - sr.top) / k; window.__dom = [Math.round(x), Math.round(y), el.style.offsetDistance];
            // вдоль пути картинка может отставать на кадр, а вбок от линии маршрута — нет
            const side = Math.abs(-dir[1] * (x - p[0]) + dir[0] * (y - p[1])), along = Math.abs(dir[0] * (x - p[0]) + dir[1] * (y - p[1]));
            // На повороте отставание на кадр уводит картинку и вбок, поэтому там ищем ближайшую точку маршрута позади
            // Кадр опоздал (машина проверки занята) — картинка законно отстаёт на путь за это время, но не больше чем за полсекунды
            const late = Math.min(500, performance.now() - drawn);
            const lag = Math.max(25, Math.round(G.speed * (0.12 + late / 1000)));
            const behind = () => { for (let back = 1; back <= lag; back++) { const q = pose(G, spot.route, Math.max(0, spot.d - back)).p; if (Math.hypot(x - q[0], y - q[1]) <= 3) return true; } return false; };
            const off = x > 5 && x < 839 && y > 5 && y < 385 && (side > 3 || along > lag) && !behind();
            // Один опоздавший кадр на загруженной машине проверки — не ошибка: настоящий сдвиг картинки держится,
            // поэтому засчитываем, только если картинка не там две проверки подряд (80 мс)
            if (off && log.prevDrift) log.drift.push({ x: Math.round(x), y: Math.round(y), want: p.map(Math.round) });
            log.prevDrift = off;
          }
          const r = window.__road.offRoad(p, dir, body);
          if (r.n < 20) return;
          log.poses++;
          if (r.frac > body.max) log.off.push({ route: spot.route, node: g.bus.node, x: Math.round(p[0]), y: Math.round(p[1]), off: Math.round(r.frac * 100) + '%', dbg: { d: Math.round(spot.d), moving: g.moving, waiting: g.waiting, boarding: g.boarding, noBay: G.noBay, dom: window.__dom, t: Date.now() % 100000 } });
          // посадка: автобус стоит у остановки — справа по ходу (сторона дверей) сразу за корпусом
          // должен быть бордюр или платформа, а не асфальт соседней полосы
          if (g.boarding && !g.moving) {
            // насколько далеко справа (со стороны дверей) от середины автобуса кончается асфальт:
            // в кармане бордюр платформы сразу за бортом, а без кармана между ними ещё полоса
            const gaps = [];
            for (let a = -16; a <= 6; a += 2) {
              let gap = 40;
              for (let s = 4; s <= 40; s += 0.5) {
                const dark = window.__road.dark(p[0] + dir[0] * a - dir[1] * s, p[1] + dir[1] * a + dir[0] * s);
                if (dark === false) { gap = s; break; }
              }
              gaps.push(gap);
            }
            gaps.sort((x, y) => x - y);
            log.stops.push({ stop: g.boarding, x: Math.round(p[0]), y: Math.round(p[1]), gap: gaps[gaps.length >> 1] });
          }
        }, 40);
      }, { body: { ...BODY, max: MAX_OFF_ROAD }, poseSrc: POSE_FN });

      // ездим 30 секунд, по очереди выбирая разные стрелки, чтобы проехать разные ветки
      await drive(page, 30_000);
      // на цветных уровнях автобус берёт только своих и пропускает чужие остановки, а пассажиры
      // выходят из домов не сразу: если за 30 секунд посадки не было, ещё до 30 секунд едем туда, где ждут свои
      for (let i = 0; i < 6 && !(await page.evaluate(() => window.__ride.stops.length)); i++) await driveToPax(page, 5_000);
      const ride = await page.evaluate(() => { clearInterval(window.__rideTimer); return window.__ride; });
      console.log(`уровень ${L.n}: проверено положений автобуса ${ride.poses}, посадок ${new Set(ride.stops.map(s => s.stop + s.x)).size}, до бордюра ${Math.max(...ride.stops.map(s => s.gap))} px, статус ${(await gameState(page)).status}`);
      expect(ride.poses, 'автобус должен был поездить').toBeGreaterThan(100);
      expect(ride.off.slice(0, 5), 'автобус съехал с дороги').toEqual([]);
      expect(ride.drift.slice(0, 5), 'автобус нарисован не там, где он по игре').toEqual([]);
      expect(ride.stops.length, 'за минуту автобус должен был хоть раз сажать пассажиров').toBeGreaterThan(0);
      const notInBay = ride.stops.filter(s => s.gap > MAX_CURB_GAP);
      expect(notInBay.slice(0, 3), 'на посадке автобус стоит не в кармане у платформы (gap — px от середины автобуса до бордюра)').toEqual([]);
      expect(errors, 'ошибки на странице').toEqual([]);
    });
  });
}
