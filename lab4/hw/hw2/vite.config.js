import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: { port: 5175, proxy: { '/api': 'http://127.0.0.1:3002' } },
  test: { environment: 'jsdom', include: ['src/**/*.test.{js,jsx}', 'shared/**/*.test.js', 'server/**/*.test.js'] },
})
