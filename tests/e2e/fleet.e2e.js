// Два автобуса на карте одновременно: в гараже куплено два (см. src/game/parts/fleet.js).
// Игрок водит оба: у каждого свои стрелки и «вперёд». Проверяем, что оба выезжают, каждый нарисован
// там, где он по игре, едет по асфальту, автобусы не въезжают друг в друга, а меню ставит на паузу оба.
import { test, expect } from '@playwright/test';
import { LEVELS, BODY, MAX_OFF_ROAD, POSE_FN, openGame, startLevel, captureRoadMask, gameState, drive, tap } from './helpers.js';

// разные карты: улица с машинами, три дороги через мост, два выезда подряд, кольцо
const PICK = [3, 5, 7, 8];

for (const L of LEVELS.filter(l => PICK.includes(l.n))) {
  test(`уровень ${L.n}: два автобуса ездят одновременно и не въезжают друг в друга`, async ({ page }) => {
    test.setTimeout(120_000);
    const errors = await openGame(page, { garage: { buses: ['city', 'van'] } });
    await startLevel(page, L.n);
    await captureRoadMask(page);
    expect(await page.evaluate(() => window.__game.fleetN()), 'автобусов на уровне').toBe(2);
    await page.evaluate(({ body, poseSrc }) => {
      const G = window.__game, pose = eval(poseSrc), log = window.__fleet = { samples: 0, both: 0, minGap: 999, close: [], off: [], drift: [], jump: [], stall: 0 }, last = {};
      const scene = document.querySelector('.stage-scene');
      // когда браузер последний раз рисовал кадр: игра двигает картинку только в кадрах
      let frame = performance.now();
      const beat = () => { frame = performance.now(); if (window.__fleetTimer) requestAnimationFrame(beat); };
      window.__fleetTimer = setInterval(() => {
        if (!G.state.g || G.state.g.status !== 'play') return;
        // положение считаем, пока игра «сидит» в этом автобусе: у каждого свой вариант маршрута (с карманом или без)
        const buses = G.forBuses(id => { const g = G.state.g, spot = G.busSpot(g); return { id, hidden: G.busHidden(), node: g.bus.node, spot, v: G.speed, pose: spot && pose(G, spot.route, spot.d) }; });
        const still = performance.now() - frame, drawn = still < 60;
        log.stall = Math.max(log.stall, Math.round(still));
        const sr = scene.getBoundingClientRect(), k = sr.width / 844, shown = [];
        for (const b of buses) {
          if (b.hidden || !b.spot) continue;
          // по игре автобус едет плавно: за 40 мс (даже если проверка опоздала) не перескакивает вперёд
          const was = last[b.id], now = performance.now();
          if (was && was.route === b.spot.route && b.node === was.node && b.spot.d - was.d > 15 + (now - was.t) * 0.25)
            log.jump.push({ id: b.id, node: b.node, from: Math.round(was.d), to: Math.round(b.spot.d), ms: Math.round(now - was.t) });
          last[b.id] = { route: b.spot.route, node: b.node, d: b.spot.d, t: now };
          const { p, dir } = b.pose;
          const onMap = p[0] > 5 && p[0] < 839 && p[1] > 5 && p[1] < 385;
          if (onMap) shown.push({ id: b.id, p, node: b.node });
          const el = document.querySelector(`[data-bus][data-bus-id="${b.id}"]`);
          if (el && onMap) {
            const r = el.getBoundingClientRect(), x = (r.left - sr.left) / k, y = (r.top - sr.top) / k;
            const side = Math.abs(-dir[1] * (x - p[0]) + dir[0] * (y - p[1])), along = Math.abs(dir[0] * (x - p[0]) + dir[1] * (y - p[1]));
            // картинка обновляется раз в кадр и может отстать на несколько кадров: до 120 мс пути
            // (у «Городского» это 25 px, быстрый «Шаттл» за то же время проезжает больше).
            // На повороте такое отставание уводит её и вбок, поэтому там ищем ближайшую точку маршрута позади
            const lag = Math.max(25, Math.round(b.v * 0.12));
            const behind = () => { for (let back = 1; back <= lag; back++) { const q = pose(G, b.spot.route, Math.max(0, b.spot.d - back)).p; if (Math.hypot(x - q[0], y - q[1]) <= 3) return true; } return false; };
            const off = (side > 3 || along > lag) && !behind();
            // Один опоздавший кадр на загруженной машине проверки — не ошибка: настоящий сдвиг картинки держится,
            // поэтому засчитываем, только если картинка не там две проверки подряд (80 мс)
            // Если сам браузер на загруженной машине не рисовал кадров, двигать картинку было некому: такие проверки
            // не считаем, а долгую остановку кадров ловит log.stall
            if (off && drawn && was && was.drift) log.drift.push({ id: b.id, x: Math.round(x), y: Math.round(y), want: p.map(Math.round) });
            last[b.id].drift = off && drawn;
          }
          const r = window.__road.offRoad(p, dir, body);
          if (r.n >= 20 && r.frac > body.max) log.off.push({ id: b.id, x: Math.round(p[0]), y: Math.round(p[1]), off: Math.round(r.frac * 100) + '%' });
        }
        log.samples++;
        if (shown.length >= 2) {
          log.both++;
          const gap = Math.hypot(shown[0].p[0] - shown[1].p[0], shown[0].p[1] - shown[1].p[1]);
          log.minGap = Math.min(log.minGap, Math.round(gap));
          if (gap < 20) log.close.push({ a: shown[0].node, b: shown[1].node, at: shown[0].p.map(Math.round), gap: Math.round(gap) });
        }
      }, 40);
      requestAnimationFrame(beat);
    }, { body: { ...BODY, max: MAX_OFF_ROAD }, poseSrc: POSE_FN });

    await drive(page, 30_000);
    const log = await page.evaluate(() => { clearInterval(window.__fleetTimer); window.__fleetTimer = 0; return window.__fleet; });
    console.log(`уровень ${L.n}: проверок ${log.samples}, оба автобуса на карте ${log.both}, ближе всего ${log.minGap} px, самая долгая пауза между кадрами ${log.stall} мс, статус ${(await gameState(page)).status}`);
    expect(log.both, 'второй автобус должен был выехать, пока первый ещё на карте').toBeGreaterThan(50);
    expect(log.close.slice(0, 5), 'автобусы въехали друг в друга').toEqual([]);
    expect(log.off.slice(0, 5), 'автобус съехал с дороги').toEqual([]);
    expect(log.jump.slice(0, 5), 'автобус перескочил вперёд по дороге').toEqual([]);
    expect(log.drift.slice(0, 5), 'автобус нарисован не там, где он по игре').toEqual([]);
    expect(log.stall, 'кадры не останавливаются надолго, мс').toBeLessThan(2000);

    // меню ставит на паузу оба автобуса
    if ((await gameState(page)).status === 'play') {
      // само нажатие на «УРОВНИ» проверяет controls.e2e.js; здесь — что на паузе стоят оба автобуса
      await page.evaluate(() => window.__game.openMenu());
      await expect.poll(async () => (await gameState(page)).menuOpen).toBe(true);
      const at = () => page.evaluate(() => window.__game.forBuses(() => window.__game.visDist()));
      const a = await at();
      await page.waitForTimeout(1500);
      const b = await at();
      a.forEach((d, i) => expect(Math.abs(b[i] - d), `автобус ${i + 1} на паузе стоит`).toBeLessThan(0.5));
    }
    expect(errors, 'ошибки на странице').toEqual([]);
  });
}

test('любым из двух ждущих автобусов можно управлять пальцем, не трогая другой', async ({ page }) => {
  const errors = await openGame(page, { garage: { buses: ['city', 'van'] } });
  await startLevel(page, 2);
  const buses = () => page.evaluate(() => window.__game.busStates().map(s => ({ node: s.g.bus.node, waiting: s.g.waiting, moving: s.g.moving })));
  // оба автобуса отправляем вниз, к одной остановке
  const send = async (id, dir) => {
    await expect.poll(async () => { const b = (await buses())[id]; return b.node === 'j1' && b.waiting; }, { timeout: 20_000 }).toBe(true);
    await page.evaluate(([i, d]) => { const G = window.__game; G.useBus(i); G.go(d); }, [id, dir]);
  };
  await send(0, 'down'); await send(1, 'down');
  await expect.poll(async () => (await buses())[0], { timeout: 20_000 }).toMatchObject({ node: 'b', waiting: true });
  // дорога вниз занята первым: у второго остались стрелки, палец меняет выбор на «вверх»
  await expect(page.locator('[data-bus-wait]')).toHaveCount(1);
  const arrow = page.locator('.stage-scene .press-1').filter({ has: page.locator('img[src="art/btn-down.png"]') }).first();
  await tap(page, arrow);
  await expect.poll(async () => (await buses())[1], { timeout: 20_000 }).toMatchObject({ node: 'a', waiting: true });
  // «вперёд» есть у обоих; нажимаем у второго — первый остаётся на месте
  const go = page.locator('.stage-scene .press-1').filter({ has: page.locator('img[src="art/btn-go.png"]') });
  await expect(go).toHaveCount(2);
  const boxes = await go.evaluateAll(els => els.map((e, i) => ({ i, y: e.getBoundingClientRect().y })).sort((a, b) => a.y - b.y));
  await tap(page, go.nth(boxes[0].i));
  await expect.poll(async () => (await buses())[1].node).not.toBe('a');
  expect((await buses())[0]).toMatchObject({ node: 'b', waiting: true });
  expect(errors).toEqual([]);
});
