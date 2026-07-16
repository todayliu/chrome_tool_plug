import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { crx } from '@crxjs/vite-plugin'
import manifest from './manifest.json'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    vue(),
    crx({ manifest }),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    port: 5173,
    strictPort: true,
    // 允许 chrome-extension:// 页面在开发态拉取 Vite 模块
    cors: {
      origin: [/chrome-extension:\/\//, /^https?:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?$/],
    },
    hmr: {
      port: 5173,
    },
  },

  build: {
    outDir: 'dist',
    emptyOutDir: true,
  },
})
