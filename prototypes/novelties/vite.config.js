// Пробные уровни: npx vite --config prototypes/novelties/vite.config.js (или build). Самой игры не касается.
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';
const here = fileURLToPath(new URL('.', import.meta.url));
export default defineConfig({
  root: here, base: './', publicDir: here + '../../public', plugins: [react()],
  build: { outDir: here + 'dist', emptyOutDir: true, copyPublicDir: false, assetsInlineLimit: 0, rollupOptions: { input: here + 'game.html', output: { format: 'iife' } } },
  server: { fs: { allow: [here + '../..'] } },
});
