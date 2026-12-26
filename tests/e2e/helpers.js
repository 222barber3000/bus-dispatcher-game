// Общие помощники для браузерных тестов.
// Игра в режиме разработки (npm run dev) отдаёт себя в window.__game — через неё тесты
// читают состояние (где автобус, идёт ли время), а нажимают на кнопки как игрок: пальцем по экрану.
import { expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { LEVELS as ALL_LEVELS } from '../../src/levels/index.js';

const FONTS = new URL('./fonts/', import.meta.url);

// все построенные уровни игры: новый уровень из src/levels сам попадает во все браузерные проверки
export const LEVELS = ALL_LEVELS.map(l => ({ n: l.n, name: l.name, goal: `0 / ${l.crowd * (l.stops || 2)} пас.` }));

// Корпус автобуса для проверки «на дороге»: от точки маршрута 20 px назад и 10 px вперёд,
// по 5 px в обе стороны от середины полосы. Это сам кузов, без зеркал и тени
// (картинка автобуса 34×16.6 px, точка маршрута у неё ближе к носу).
export const BODY = { back: 20, front: 10, half: 5 };
// Сколько точек корпуса может быть не на асфальте: края полосы, бордюр кармана, разметка.
// Сейчас худшее место во всех уровнях — 9 %; старая ошибка 1-го уровня (автобус на тротуаре) — 57 %.
export const MAX_OFF_ROAD = 0.15;
// На посадке от середины автобуса до бордюра платформы (со стороны дверей) не дальше, px.
// В кармане сейчас 8.5–10 px; автобус, вставший у края полосы, а не в кармане, — 15 px и больше.
export const MAX_CURB_GAP = 12;

/** Открыть игру: все уровни открыты, ошибки страницы собираются в список. */
export async function openGame(page, { unlocked = LEVELS.length, opts, garage } = {}) {
  const errors = [];
  page.on('pageerror', e => errors.push('JS: ' + e.message));
  page.on('console', m => { if (m.type() === 'error' && !m.text().startsWith('Failed to load resource')) errors.push('console: ' + m.text()); });
  page.on('response', r => { if (r.status() >= 400 && !/fonts\.(googleapis|gstatic)/.test(r.url())) errors.push('HTTP ' + r.status() + ' ' + decodeURI(r.url())); });
  // шрифты Google отдаём из tests/e2e/fonts: без сети и всегда одни и те же
  await page.route(/fonts\.googleapis\.com/, r => r.fulfill({ contentType: 'text/css', body: readFileSync(new URL('fonts.css', FONTS)) }));
  await page.route(/fonts\.gstatic\.com/, r => {
    const name = new URL(r.request().url()).pathname.replace(/^\/s\//, '').replaceAll('/', '_');
    try { return r.fulfill({ contentType: 'font/woff2', body: readFileSync(new URL(name, FONTS)) }); } catch (e) { return r.abort(); }
  });
  await page.addInitScript(([u, o, gar]) => {
    localStorage.setItem('busdisp.unlocked', String(u));
    if (o) localStorage.setItem('busdisp.opts', JSON.stringify(o));
    // гараж (купленные автобусы): только при первой загрузке, чтобы перезагрузка страницы не стирала покупки
    if (gar && !sessionStorage.getItem('e2e.garage')) { localStorage.setItem('busdisp.garage', JSON.stringify(gar)); sessionStorage.setItem('e2e.garage', '1'); }
  }, [unlocked, opts || null, garage || null]);
  await page.goto('/');
  await page.getByText('ИГРАТЬ', { exact: true }).waitFor({ timeout: 30_000 });
  await page.waitForFunction(() => !!window.__game);
  // прелоадер плавно исчезает: ждём, пока на странице останется одна сцена — игры
  await expect(page.locator('.stage-scene')).toHaveCount(1, { timeout: 15_000 });
  return errors;
}

/**
 * Запустить уровень так, как это делает игрок: ИГРАТЬ → название маршрута.
 * buses — сколько автобусов пустить (по умолчанию как в уровне). Проверки, которые следят
 * за одним автобусом (дорога, жители, нажатия), запускают уровень с buses: 1.
 */
export async function startLevel(page, n, { buses = 0 } = {}) {
  await page.evaluate(b => { window.__game.forceBuses = b || 0; }, buses);
  await page.getByText('ИГРАТЬ', { exact: true }).click();
  await page.getByText(LEVELS[n - 1].name, { exact: true }).first().click();
  await expect(page.getByText(`УРОВЕНЬ ${n}`, { exact: true })).toBeVisible();
  await page.waitForFunction(lv => window.__game.state.g.level === lv && !window.__game.state.g.titleOpen, n);
}

/** Состояние игры (копия нужных полей). */
export function gameState(page) {
  return page.evaluate(() => {
    const G = window.__game, g = G.state.g;
    return { level: g.level, status: g.status, timeLeft: g.timeLeft, node: g.bus.node, load: g.bus.load, moving: g.moving,
      waiting: g.waiting, boarding: g.boarding, delivered: g.delivered, menuOpen: g.menuOpen, coinsRun: g.coinsRun || 0,
      bonus: g.bonus, bonusGot: g.bonusGot || 0, route: g.route, dir: g.dir, dist: G.visDist() };
  });
}

/** Нажать пальцем в центр элемента. */
export async function tap(page, locator) {
  const box = await locator.boundingBox();
  if (!box) throw new Error('элемент не виден, нажать нельзя');
  await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
}

/**
 * Дождаться, пока картинки карты (фон, плитки дороги, дома) загрузятся и будут нарисованы:
 * под нагрузкой часть плиток появляется не сразу, и на снимке на их месте была бы трава.
 */
export async function mapLoaded(page) {
  await page.evaluate(async () => {
    const urls = new Set();
    for (const el of document.querySelectorAll('.stage-scene *')) {
      const bg = getComputedStyle(el).backgroundImage;
      for (const m of bg.matchAll(/url\("?([^")]+)"?\)/g)) if (!m[1].startsWith('data:')) urls.add(m[1]);
    }
    await Promise.all([...urls].map(u => { const i = new Image(); i.src = u; return i.decode().catch(() => {}); }));
    await Promise.all([...document.images].map(i => i.decode().catch(() => {})));
    await document.fonts.ready;
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
  });
}

/**
 * Снять «чистую» карту текущего уровня: только фон, дорога и декор, без автобуса, машин,
 * пассажиров и кнопок. По ней в браузере строится маска асфальта (window.__road).
 * Асфальт и разметка на всех картах серые (каналы цвета почти равны), трава, тротуар
 * и плитка — цветные; по этому признаку и отличаем дорогу.
 */
export async function captureRoadMask(page) {
  await mapLoaded(page);
  await page.evaluate(() => {
    const sc = document.querySelector('.stage-scene');
    // первые слои сцены — MapLayer: два фона, плитки карты и две стоп-линии (см. src/ui/scene/MapLayer.jsx)
    const keep = 4 + (window.__game.curMap.tiles || []).length;
    [...sc.children].forEach((c, i) => { if (i >= keep) c.style.visibility = 'hidden'; });
  });
  const png = await page.locator('.stage-scene').screenshot({ animations: 'disabled' });
  await page.evaluate(() => { [...document.querySelector('.stage-scene').children].forEach(c => { c.style.visibility = ''; }); });
  await page.evaluate(async b64 => {
    const img = new Image(); img.src = 'data:image/png;base64,' + b64; await img.decode();
    const cv = document.createElement('canvas'); cv.width = img.width; cv.height = img.height;
    const cx = cv.getContext('2d'); cx.drawImage(img, 0, 0);
    const D = cx.getImageData(0, 0, cv.width, cv.height).data, W = cv.width, H = cv.height;
    const sx = W / 844, sy = H / 390;
    const road = (x, y) => {
      const px = Math.round(x * sx), py = Math.round(y * sy);
      if (px < 0 || py < 0 || px >= W || py >= H) return null;
      const i = (py * W + px) * 4, r = D[i], g = D[i + 1], b = D[i + 2];
      return Math.max(r, g, b) - Math.min(r, g, b) <= 20;
    };
    // тёмный асфальт (без светлой разметки, бордюра и платформы)
    const dark = (x, y) => {
      const px = Math.round(x * sx), py = Math.round(y * sy);
      if (px < 0 || py < 0 || px >= W || py >= H) return null;
      const i = (py * W + px) * 4, r = D[i], g = D[i + 1], b = D[i + 2];
      return Math.max(r, g, b) - Math.min(r, g, b) <= 20 && Math.max(r, g, b) < 120;
    };
    // доля точек корпуса автобуса не на дороге; p — точка маршрута, dir — единичный вектор хода
    const offRoad = (p, dir, body) => {
      let n = 0, off = 0, center = 0;
      for (let a = -body.back; a <= body.front; a += 2) for (let s = -body.half; s <= body.half; s += body.half / 2) {
        const x = p[0] + dir[0] * a - dir[1] * s, y = p[1] + dir[1] * a + dir[0] * s;
        if (x < 3 || x > 841 || y < 3 || y > 387) continue;     // за краем карты автобус въезжает и выезжает
        const ok = road(x, y); if (ok == null) continue;
        n++; if (!ok) { off++; if (s === 0) center++; }
      }
      return { n, frac: n ? off / n : 0, center };
    };
    window.__road = { road, dark, offRoad };
  }, png.toString('base64'));
}

/** Точка маршрута и направление хода на расстоянии d (по данным игры). */
export const POSE_FN = `(G, route, d) => {
  const cum = G.cum(route), L = cum[cum.length - 1];
  const p = G.pointAt(route, d), a = G.pointAt(route, Math.max(0, d - 2)), b = G.pointAt(route, Math.min(L, d + 2));
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  return { p, dir: [(b[0] - a[0]) / l, (b[1] - a[1]) / l] };
}`;

/**
 * Играть уровень ms миллисекунд, как игрок: когда автобус ждёт, нажать пальцем одну из кнопок на карте
 * (стрелки, «вперёд», развилки), по очереди разные, чтобы проехать разные ветки. Красные кнопки
 * (там сейчас едет машина) не нажимаем, чтобы не было аварии.
 */
export async function drive(page, ms) {
  let turn = 0;
  const end = Date.now() + ms;
  while (Date.now() < end) {
    const s = await gameState(page);
    if (s.status !== 'play') break;
    if (s.waiting) {
      const safe = await page.evaluate(() => [...document.querySelectorAll('.stage-scene .press-1')]
        .map((el, i) => ({ i, el })).filter(({ el }) => el.offsetParent && getComputedStyle(el.firstElementChild).opacity !== '1').map(c => c.i));
      if (safe.length) await tap(page, page.locator('.stage-scene .press-1').nth(safe[turn++ % safe.length])).catch(() => {});
    }
    await page.waitForTimeout(150);
  }
}

/**
 * Играть уровень ms миллисекунд с умом: на каждом выборе ехать туда, где ждут пассажиры цвета этого автобуса
 * (решает автопилот супер-режима). drive() жмёт стрелки по очереди вслепую и на цветном уровне может долго
 * проезжать мимо своих: цвет автобуса каждый раз случайный.
 */
export async function driveToPax(page, ms) {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    await page.evaluate(() => { window.__game.autoStep(); });
    await page.waitForTimeout(100);
  }
}
