# server/ —— AI 师傅点评接口（Express 单文件）

成果页「请师傅点评」的后端：`POST /api/comment` 接收四项工序读数，转发 DeepSeek `chat/completions`，按「扬州雕版刻印社老师傅」人设写一段点评。无 Key / 断网 / 超时 / 限流时返回结构化失败，前端自动降级为内置文案，不弹错、不阻断流程。

## 文件

| 文件 | 作用 |
|---|---|
| `index.js` | Express 5 单文件服务：CORS 白名单、JSON 限 8 KB、字段校验与夹紧、同 IP 每分钟 5 次限流、8 秒上游超时、错误不回传密钥/堆栈；`GET /api/health` 只报告 `{ ok, configured }` |
| `index.test.js` | `node --test` 离线测试（注入假上游，不连真实 DeepSeek）：校验 / 提示词 / 降级 / 限流 / CORS 共 11 项 |
| `.env.example` | 环境变量模板；复制为 `.env` 使用（`.env` 已在根 `.gitignore`，绝不提交） |
| `ecosystem.config.cjs` | pm2 进程配置（`TRUST_PROXY=1`，经 Nginx 反代时取真实 IP） |
| `nginx.conf.example` | 站点 Nginx 示例：80 端口托管 `dist/`，`/api/` 反代到 `127.0.0.1:3001` |

## 本地运行

```bash
# 1. 安装依赖（仅首次）
npm install --prefix server

# 2. 启动接口（无 Key 也能启动，此时 /api/comment 返回 503 not_configured，前端走兜底文案）
node server/index.js                       # 或 npm run server
# 有 Key 时：复制 server/.env.example → server/.env 填入 DEEPSEEK_API_KEY 后同样启动

# 3. 另开一个终端启动前端（vite dev / preview 已把 /api 代理到 127.0.0.1:3001）
npm run dev        # http://localhost:5173
npm run preview    # http://localhost:4173（需先 npm run build）
```

自测：

```bash
npm run test:server    # 11 项离线测试
curl -s http://127.0.0.1:3001/api/health                               # {"ok":true,"configured":false}
curl -s -X POST http://127.0.0.1:3001/api/comment -H 'Content-Type: application/json' \
  -d '{"lang":"zh","material":{"wood":"pear","dried":true},"draft":{"text":"雕版印刷","font":"song"},"carve":{"cleanRate":100,"damageRate":0,"timeSpent":186},"print":{"evenness":100,"offset":0.9,"rubs":15,"tear":false},"total":83}'
```

## 接口

`POST /api/comment`

```json
{
  "lang": "zh",
  "material": { "wood": "pear", "dried": true },
  "draft": { "text": "雕版印刷", "font": "song" },
  "carve": { "cleanRate": 100, "damageRate": 0, "timeSpent": 186 },
  "print": { "evenness": 100, "offset": 0.9, "rubs": 15, "tear": false },
  "total": 83
}
```

- `lang`：`zh`（默认）/ `en`（同样师傅口吻，≤90 词，保留一句中文行话并附英文解释）
- `cleanRate / damageRate / evenness / offset` 为百分数（0–100）；`text` 2–6 字（上限 24 字符）；字段白名单化并夹紧取值

成功（200）：`{ "comment": "……", "cached": false }`

失败（结构化 `{ "error": code }`，前端一律降级兜底）：

| HTTP | error | 含义 |
|---|---|---|
| 400 | `bad_request` / `bad_json` | 结构或字段不合法 / 非法 JSON |
| 404 | `not_found` | 未知路径 |
| 413 | `too_large` | 请求体超过 8 KB |
| 429 | `rate_limited` | 同 IP 每分钟超过 5 次（带 `Retry-After`） |
| 502 | `upstream_error` / `upstream_empty` | DeepSeek 报错或返回空内容 |
| 503 | `not_configured` | 未配置 `DEEPSEEK_API_KEY` |
| 504 | `timeout` | 上游超过 8 秒未返回 |

`GET /api/health` → `{ "ok": true, "configured": true|false }`（不含密钥）

## 环境变量

见 `.env.example`：`DEEPSEEK_API_KEY`、`PORT`（默认 3001）、`ALLOWED_ORIGIN`（逗号分隔，同源访问可留空）、`TRUST_PROXY=1`（Nginx 反代时）、可选 `DEEPSEEK_API_URL` / `DEEPSEEK_MODEL`（默认 `deepseek-chat`）。

## 部署到华为云（概要）

1. 本机 `DEPLOY_HOST=root@<公网IP> ./scripts/deploy.sh --with-api`（本地 `npm run build` → 上传 `dist/` 与 `server/` → reload Nginx → pm2 重启）。
2. 服务器上 `server/.env` 写入 `DEEPSEEK_API_KEY`（不上传、不进仓库）；`pm2 start ecosystem.config.cjs`。
3. `/etc/nginx/sites-available/diaoban` 使用 `nginx.conf.example`，安全组放行 22 / 80（3001 只绑 127.0.0.1，无需放行）。

> 若部署到 GitHub Pages（纯静态，https）：用 `npm run build:pages` 构建，此时 `VITE_API_BASE=off`，成果页「请师傅点评」置灰并提示去公网演示地址（https 页面访问 http 接口会被浏览器按混合内容拦截）。
