import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 31103,
    proxy: {
      '/rides': 'http://localhost:31102',
      '/drivers': 'http://localhost:31102',
      '/ws': 'http://localhost:31102',
    }
  }
})
