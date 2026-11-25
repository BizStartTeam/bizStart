import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  base: '/app/',
  plugins: [react()],
  server: {
    // Django runs on :8000 – proxying /api avoids CORS in development.
    proxy: {
      '/api': 'http://localhost:8000',
    },
  },
})
