// pm2 进程配置（服务器上守护 server/index.js；DEEPSEEK_API_KEY 写在 server/.env，不进仓库）
// 用法（服务器上，仓库已拷到 /opt/diaoban/server 或按实际路径改 cwd）：
//   pm2 start ecosystem.config.cjs
//   pm2 save && pm2 startup
module.exports = {
  apps: [
    {
      name: 'diaoban-api',
      script: 'index.js',
      cwd: __dirname,
      instances: 1,
      // pm2 7 fork 模式：子进程 argv[1] 为 wrapper，index.js 用 pm_id 判断入口
      exec_mode: 'fork',
      autorestart: true,
      max_memory_restart: '200M',
      env: {
        NODE_ENV: 'production',
        PORT: 3001,
        // 经 Nginx 反代：让 Express 从 X-Forwarded-For 取真实 IP（限流按客户端 IP）
        TRUST_PROXY: '1',
        // 同源访问时留空即可；若前端独立域名再写来源，逗号分隔
        ALLOWED_ORIGIN: '',
      },
    },
  ],
}
