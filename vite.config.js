import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// 本地 dev / preview 把 /api 代理到 Express 服务（server/index.js，默认 127.0.0.1:3001），
// 前端用同源 '/api/comment' 即可联调；线上由 Nginx 反代同一路径（见 server/nginx.conf.example）。
const apiProxy = {
  '/api': { target: 'http://127.0.0.1:3001', changeOrigin: false },
}

// 发布沙箱会注入 PORT（如 3000）并要求服务监听 0.0.0.0；Vite 不自动读 PORT，这里显式对齐，本地未设时仍用 Vite 默认
const envPort = Number(process.env.PORT)
const devPort = Number.isInteger(envPort) && envPort > 0 && envPort < 65536 ? envPort : undefined

// base: './' 让产物可部署在任意子路径（如 GitHub Pages 的 /仓库名/）
// host 0.0.0.0 + allowedHosts 供线上发布（反向代理域名访问）；本地用 localhost 访问不受影响
export default defineConfig({
  base: './',
  plugins: [react()],
  server: { host: '0.0.0.0', allowedHosts: true, port: devPort, proxy: apiProxy },
  preview: { host: '0.0.0.0', allowedHosts: true, proxy: apiProxy },
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: false,
  },
})
