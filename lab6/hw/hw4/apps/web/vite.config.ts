import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig(({ mode }) => ({
  base: './',
  plugins: [react()],
  server: { proxy: { '/api': 'http://127.0.0.1:3074' } },
  build: { outDir: mode === 'hw4-demo' ? 'dist/demo' : 'dist/production' },
}));
