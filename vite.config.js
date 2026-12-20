import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// 本地 dev / preview 把 /api 代理到 Express 服务（server/index.js，默认 127.0.0.1:3001），
// 前端用同源 '/api/comment' 即可联调；线上由 Nginx 反代同一路径（见 server/nginx.conf.example）。
const apiProxy = {
  '/api': { target: 'http://127.0.0.1:3001', changeOrigin: false },
}

// base: './' 让产物可部署在任意子路径（如 GitHub Pages 的 /仓库名/）
export default defineConfig({
  base: './',
  plugins: [react()],
  server: { proxy: apiProxy },
  preview: { proxy: apiProxy },
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: false,
  },
})
