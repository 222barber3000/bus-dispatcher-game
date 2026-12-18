import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import assetManifest from './tools/vite-asset-manifest.js';

export default defineConfig({
  // относительные пути, чтобы собранную игру можно было выложить в любую папку сайта
  base: './',
  // assetManifest — список картинок и звуков для прелоадера (src/loading/)
  plugins: [react(), assetManifest()],
});
