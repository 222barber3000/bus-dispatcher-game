import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';
import assetManifest from '../tools/vite-asset-manifest.js';
export default defineConfig({ root: resolve(import.meta.dirname), base: './', publicDir: resolve(import.meta.dirname, '../public'), plugins: [react(), assetManifest()],
  build: { outDir: '/tmp/prevdist', emptyOutDir: true, copyPublicDir: false, assetsInlineLimit: 0 } });
