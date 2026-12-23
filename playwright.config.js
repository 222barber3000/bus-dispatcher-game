// Автотесты в браузере (Playwright): механика уровней, нажатия и сравнение скриншотов с эталонами.
// Запуск: npm run e2e   (один раз перед этим: npx playwright install chromium)
// Обновить эталоны скриншотов после задуманного изменения вида: npm run e2e:docker
import { defineConfig, devices } from '@playwright/test';

const PORT = 5199;

export default defineConfig({
  testDir: 'tests/e2e',
  testMatch: '*.e2e.js',            // *.test.js — это тесты Vitest (npm test)
  outputDir: 'test-results/e2e',
  snapshotPathTemplate: 'tests/e2e/screenshots/{arg}{ext}',
  timeout: 90_000,
  fullyParallel: true,
  workers: process.env.CI ? 2 : undefined,
  retries: 0,
  reporter: process.env.CI
    // json — для статистики нестабильных тестов (tools/flaky-tests.mjs)
    ? [['github'], ['list'], ['html', { open: 'never', outputFolder: 'test-results/e2e-report' }], ['json', { outputFile: 'test-results/e2e-results.json' }]]
    : [['list'], ['html', { open: 'never', outputFolder: 'test-results/e2e-report' }]],
  expect: {
    // небольшая разница сглаживания шрифтов между компьютерами допустима, сдвиг или новая картинка — нет
    toHaveScreenshot: { maxDiffPixelRatio: 0.01, threshold: 0.2, animations: 'disabled', caret: 'hide' },
  },
  use: {
    baseURL: `http://localhost:${PORT}/`,
    // сцена игры 844×390: при таком окне 1 пиксель сцены = 1 пиксель экрана
    ...devices['Desktop Chrome'],
    viewport: { width: 844, height: 390 },
    deviceScaleFactor: 1,
    hasTouch: true,                 // нажатия пальцем (touchscreen.tap), как на телефоне
    trace: 'off',
    screenshot: 'only-on-failure',
  },
  // размеры экранов на GitHub проверяем ещё и в WebKit — движке Safari: он есть в образе Playwright,
  // а на своём компьютере его надо ставить отдельно (npx playwright install webkit)
  projects: [
    { name: 'chromium' },
    ...(process.env.CI ? [{ name: 'safari', testMatch: 'devices.e2e.js', use: { browserName: 'webkit', userAgent: devices['Desktop Safari'].userAgent } }] : []),
  ],
  webServer: {
    command: `npx vite --port ${PORT} --strictPort`,
    url: `http://localhost:${PORT}/`,
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
});
