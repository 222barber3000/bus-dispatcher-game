// Всё, что движется, кроме автобуса: машины ездят только по дороге, жители ходят по тротуарам,
// дорожкам и пешеходным переходам — не по проезжей части и не сквозь дома.
// Тест играет уровень 40 секунд и каждые 50 мс смотрит, где на экране нарисованы машины и люди.
import { test, expect } from '@playwright/test';
import { LEVELS, openGame, startLevel, captureRoadMask, drive } from './helpers.js';

// Корпус машины для проверки «на дороге»: от центра ±12 px вдоль и ±4 px поперёк
// (место машины на дороге — [data-car], src/ui/scene/Traffic.jsx). Допуск, как у автобуса, — 15 % точек не на асфальте.
const CAR = { half: 12, side: 4, max: 0.15 };
// Человек внутри дома: его точка на земле глубже этого в основание дома, px
// (у края дома дверь, оттуда жители выходят).
const HOUSE_INSET = 6;
// Человечек стоит (src/ui/scene/pax.js): точка на земле, по которой он идёт, на столько px выше низа картинки.
const FEET = 4.5;

for (const L of LEVELS) {
  test(`уровень ${L.n}: машины на дороге, жители не на проезжей части и не в домах`, async ({ page }) => {
    test.setTimeout(90_000);
    const errors = await openGame(page);
    await startLevel(page, L.n, { buses: 1 });
    await captureRoadMask(page);
    await page.evaluate(async ({ CAR, HOUSE_INSET, FEET }) => {
      const { SCENES } = await import('/src/game/scenes.js');
      const G = window.__game, grid = G.curMap.grid || {}, sc = document.querySelector('.stage-scene');
      // переходы: [x1, x2, y, 'v'] через вертикальную дорогу, [y1, y2, x, 'h'] через горизонтальную
      const zebras = (grid.zebras || []).map(z => z[3] === 'v' ? [z[0] - 2, z[2] - 9, z[1] + 2, z[2] + 9] : [z[2] - 9, z[0] - 2, z[2] + 9, z[1] + 2]);
      // дома на готовой карте: все, и из уровня, и достроенные вокруг (основания — game/scenes.js)
      const houses = SCENES[G.curMap.scene].houses.map(([x0, y0, x1, y1]) => ({ name: 'дом ' + x0 + ',' + y1,
        r: [x0 + HOUSE_INSET, y0 + HOUSE_INSET, x1 - HOUSE_INSET, y1 - HOUSE_INSET],
        // весь дом на картинке, с крышей и ступенями: серые стены маска асфальта принимает за дорогу
        all: [x0 - 2, y0 - 32, x1 + 2, y1 + 4] }));
      const inR = (r, x, y) => x >= r[0] && x <= r[2] && y >= r[1] && y <= r[3];
      const log = window.__life = { cars: 0, peds: 0, carOff: [], pedRoad: [], pedHouse: [] };
      const note = (list, item) => { if (!list.some(o => Math.hypot(o.x - item.x, o.y - item.y) < 12)) list.push(item); };
      window.__lifeTimer = setInterval(() => {
        const g = G.state.g; if (!g || g.status !== 'play') return;
        const sr = sc.getBoundingClientRect(), k = sr.width / 844;
        const center = el => { const r = el.getBoundingClientRect(); return { w: r.width / k, h: r.height / k, x: (r.left + r.width / 2 - sr.left) / k, y: (r.top + r.height / 2 - sr.top) / k }; };
        const shown = el => el.checkVisibility({ opacityProperty: true, visibilityProperty: true });
        // машины
        for (const el of sc.querySelectorAll('[data-car]')) {
          if (!shown(el)) continue;
          const c = center(el);
          if (c.x < 15 || c.x > 829 || c.y < 10 || c.y > 380) continue;     // въезжает из-за края карты
          log.cars++;
          const horiz = c.w > c.h; let n = 0, off = 0;
          for (let a = -CAR.half; a <= CAR.half; a += 3) for (let s = -CAR.side; s <= CAR.side; s += 2) {
            const ok = window.__road.road(c.x + (horiz ? a : s), c.y + (horiz ? s : a));
            if (ok == null) continue; n++; if (!ok) off++;
          }
          if (n && off / n > CAR.max) note(log.carOff, { x: Math.round(c.x), y: Math.round(c.y), off: Math.round(off / n * 100) + '%' });
        }
        // где автобус: когда он стоит у остановки, люди заходят с платформы в двери через асфальт кармана — это можно
        const spot = G.busSpot(g), bus = spot && spot.p;
        // значки пассажиров на табличках (data-icon) — не люди
        for (const el of sc.querySelectorAll('[style*="art/pax/"]:not([data-icon])')) {
          if (!shown(el)) continue;
          const c = center(el); c.y += c.h / 2 - FEET * c.h / 16;
          if (c.w < 2 || c.x < 3 || c.x > 841 || c.y < 3 || c.y > 387) continue;
          log.peds++;
          const x = Math.round(c.x), y = Math.round(c.y);
          const where = el.parentElement && el.parentElement.style.offsetPath ? 'идёт по ' + el.parentElement.style.offsetPath : 'стоит или гуляет';
          const h = houses.find(o => inR(o.r, c.x, c.y));
          if (h) note(log.pedHouse, { x, y, house: h.name, where });
          else if (window.__road.dark(c.x, c.y) && !houses.some(o => inR(o.all, c.x, c.y)) && !zebras.some(r => inR(r, c.x, c.y)) && !(!g.moving && bus && Math.hypot(bus[0] - c.x, bus[1] - c.y) < 45))
            note(log.pedRoad, { x, y, where });
        }
      }, 50);
    }, { CAR, HOUSE_INSET, FEET });

    await drive(page, 40_000);
    const life = await page.evaluate(() => { clearInterval(window.__lifeTimer); return window.__life; });
    console.log(`уровень ${L.n}: проверено положений машин ${life.cars}, людей ${life.peds}`);
    expect(life.peds, 'на уровне должны быть люди').toBeGreaterThan(100);
    if (L.n > 1) expect(life.cars, 'на уровне должны ездить машины').toBeGreaterThan(50);
    expect(life.carOff.slice(0, 5), 'машина съехала с дороги (точка на карте, доля корпуса не на асфальте)').toEqual([]);
    expect(life.pedRoad.slice(0, 5), 'человек на проезжей части не на переходе').toEqual([]);
    expect(life.pedHouse.slice(0, 5), 'человек прошёл сквозь дом').toEqual([]);
    expect(errors, 'ошибки на странице').toEqual([]);
  });
}
