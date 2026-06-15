import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 10888,
  },
  base: './',
  build: {
    outDir: 'dist',
  },
    define: {
    global: 'window', // Вот эта строчка решает проблему
  },
});