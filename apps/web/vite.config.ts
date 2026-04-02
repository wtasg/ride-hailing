import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 31103,
    proxy: {
      '/rides': 'http://localhost:31102',
      '/drivers': 'http://localhost:31102',
      '/ws': 'http://localhost:31102',
    }
  }
})
