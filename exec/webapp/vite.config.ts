import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'
import * as path from 'path';
import tailwindcss from '@tailwindcss/vite'


// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '~': path.resolve(__dirname, './src'),
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 5560,
    proxy: {
      '/api': {
        target: 'http://localhost:5550',
        changeOrigin: true,
        secure: false,
      },
      '/_api': {
        target: 'http://localhost:5550',
        changeOrigin: true,
        secure: false,
      },
      '/login': {
        target: 'http://localhost:5550',
        changeOrigin: true,
        secure: false,
      },
      '/logout': {
        target: 'http://localhost:5550',
        changeOrigin: true,
        secure: false,
      },
    },
  },
})
