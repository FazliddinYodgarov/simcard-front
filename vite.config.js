import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import svgr from 'vite-plugin-svgr'

export default defineConfig({
  plugins: [react(), svgr()],
  resolve: {
    alias: {
      '@': '/src',
    },
  },
  server: {
    host: '0.0.0.0', // Barcha tarmoq interfeyslarida tinglash
    port: 5173,      // Port (o'zgartirishingiz mumkin)
    strictPort: false,
  },
})
