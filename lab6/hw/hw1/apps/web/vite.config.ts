import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig(({ mode }) => ({
  base: './',
  plugins: [react()],
  server: { proxy: { '/api': 'http://127.0.0.1:3071' } },
  build: { outDir: mode === 'hw1-demo' ? 'dist/demo' : 'dist/production' },
}));
