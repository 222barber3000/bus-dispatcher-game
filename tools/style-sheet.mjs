// Снимает лист-образец стиля docs/style/sheet.html в картинку docs/style/sheet.png (2048 px в ширину).
// Запуск: node tools/style-sheet.mjs   (нужен установленный Playwright: npx playwright install chromium)
// Шрифты берутся из tests/e2e/fonts, чтобы картинка не зависела от интернета.
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = new URL('../', import.meta.url);
const FONTS = new URL('tests/e2e/fonts/', root);
const b = await chromium.launch();
const page = await b.newPage({ viewport: { width: 2048, height: 600 } });
await page.route(/fonts\.googleapis\.com/, r => r.fulfill({ contentType: 'text/css', body: readFileSync(new URL('fonts.css', FONTS)) }));
await page.route(/fonts\.gstatic\.com/, r => {
  const name = new URL(r.request().url()).pathname.replace(/^\/s\//, '').replaceAll('/', '_');
  try { return r.fulfill({ contentType: 'font/woff2', body: readFileSync(new URL(name, FONTS)) }); } catch (e) { return r.abort(); }
});
await page.goto(pathToFileURL(fileURLToPath(new URL('docs/style/sheet.html', root))).href);
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(300);
await page.screenshot({ fullPage: true, path: fileURLToPath(new URL('docs/style/sheet.png', root)) });
await b.close();
console.log('docs/style/sheet.png готов');
