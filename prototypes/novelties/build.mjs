// Собирает страницу с пробами в prototypes/novelties/dist: node prototypes/novelties/build.mjs
import { build } from 'vite';
import { cpSync, copyFileSync, readFileSync, writeFileSync } from 'node:fs';
const D = 'prototypes/novelties/';
await build({ configFile: D + 'vite.config.js', logLevel: 'warn' });
// обычный скрипт вместо модуля: страница открывается и в изолированной рамке
const G = D + 'dist/game.html';
writeFileSync(G, readFileSync(G, 'utf8').replace('type="module" crossorigin', 'defer').replace('rel="stylesheet" crossorigin', 'rel="stylesheet"'));
copyFileSync(D + 'page.html', D + 'dist/index.html');
// из картинок игры — только нужные пробам
const take = f => cpSync('public/art/' + f, D + 'dist/art/' + f);
for (const n of [4, 5, 6, 'lit-5']) take(`maps/${n}.webp`);
for (const f of ['btn-down.png', 'btn-up.png', 'btn-go.png', 'stopline.png', 'stopline-active.png', 'car', 'pax']) cpSync('public/art/' + f, D + 'dist/art/' + f, { recursive: true, filter: s => !/mark|-white|old-green/.test(s) });
for (const m of ['city', 'mini']) for (const c of ['yellow', 'red', 'blue']) { take(`spin/${m}-${c}.webp`); take(`spin/icon/${m}-${c}.webp`); }
