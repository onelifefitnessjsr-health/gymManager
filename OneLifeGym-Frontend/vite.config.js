import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import gymPlugin from './vite.gym-plugin.js'

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  // npm run dev supplies .env.example. Keep deployment values out of dev.
  envDir: mode === 'development' ? false : '.',
  plugins: [react(), tailwindcss(), gymPlugin()],
  resolve: {
    alias: {
      // "@/..." always points at src/, so imports don't break when files move
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    host: '0.0.0.0',
    port: 5173,
  },
}))
