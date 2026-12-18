import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  // относительные пути, чтобы собранную игру можно было выложить в любую папку сайта
  base: './',
  plugins: [react()],
});
