# step-8　AI 师傅点评（前后端）+ 双端部署 + 收尾文档

> 对应 design.md：第八节接口、第九节部署、第十节错误处理、第十一节验收；S1、M11；V1、V7、V9、V10
> 状态：本地已完成（2026-12-20）；双端线上部署待作者提供 GitHub 凭据与服务器 IP / 私钥　｜　依赖：step-3～7 全部完成

## 目标

把"AI"这件事做实：成果页的「请师傅点评」调用自建后端（Express）转发 DeepSeek，把四步操作数据变成一段老师傅口吻的点评（中 / 英随界面语言）；无 key / 断网 / 超时一律降级为内置文案。随后完成 GitHub 与华为云双端部署，补齐 README、QA_History 等交付文档，按 V1–V11 验收。

## 输入

- 8.1 接口 `POST /api/comment` 请求体与响应格式
- 8.2 服务端要点：系统提示词（扬州雕版老师傅人设，80–150 字，口语，先肯定再指出一处具体问题，不夸张）、限流每 IP 每分钟 5 次、超时 8 秒
- 8.3 环境变量：`DEEPSEEK_API_KEY`、`PORT=3001`、`ALLOWED_ORIGIN`
- 9.1 双目标部署、9.2 服务器约束（2 Mbps / 2 GiB / 不备案 / https 混合内容）、9.3 部署脚本思路
- 第十一节 V1–V10；第十二节"暂不实现"边界

## 输出

1. **前端 AI 点评**
   - 成果页「请师傅点评」：组装 `{material, draft, carve, print, total, lang}` → `POST ${API_BASE}/api/comment`，8 秒超时；**`lang` 取当前界面语言（zh / en）**
   - 成功：显示返回的 `comment`（可缓存本次结果，同一作品不重复消耗额度）
   - 失败（无 key / 断网 / 超时 / 429）：**静默降级为内置兜底文案**，不弹报错框、不阻断流程；可提示"师傅正在忙，先说一句"；**兜底文案中英各一份**，随当前语言取用
   - 纯静态部署（GitHub Pages / 无 API 配置）时按钮置灰并提示"完整功能请访问公网演示地址"（说明 https→http 混合内容限制）
2. **后端 `server/`**
   - `server/index.js`：Express 单文件；CORS 仅允许 `ALLOWED_ORIGIN`；`POST /api/comment` 转发 DeepSeek `chat/completions`（`deepseek-chat`）
   - 系统提示词固定为"扬州雕版刻印社老师傅"人设（中文 80–150 字，先肯定再指出一处具体问题，不夸张）；**`lang === 'en'` 时指令模型用同样的师傅口吻写英文点评（≤90 words），保留一句中文行话并附简短英文解释**；输入做长度限制与基础校验
   - 限流：同 IP 每分钟 ≤5 次，超过返回 429
   - 超时 8 秒；任何错误返回结构化失败，不泄露密钥/堆栈
   - `server/.env.example`（不含真实 key）；`server/package.json`；`server/README` 或主 README 说明启动方式
   - 根 `.gitignore` 必须包含：`node_modules/`、`dist/`、`server/.env`、`*.log`
3. **本地联调**
   - 无 key：验证降级路径（V7）
   - 有 key（作者提供后写入 `server/.env`）：验证真实返回、限流、超时
4. **GitHub 部署**
   - `git init`、首次提交（含 `design.md`、`step-1~8.md`、`QA_History.md`、`README.md`、源码与素材）
   - 创建仓库并推送（`gh` 登录后操作；仓库公开）
   - 开启 GitHub Pages（`gh-pages` 分支或 Actions，`vite build` 产物发布），确认 `https://<用户名>.github.io/<仓库名>/` 可访问，HashRouter 刷新不 404
5. **华为云部署**
   - 本地 `npm run build`；`scp -r dist/* root@<IP>:/var/www/diaoban/`（不在服务器上构建，避免 2 GiB 内存溢出）
   - Nginx：80 端口托管静态文件；`/api/` 反代到 `127.0.0.1:3001`；安全组放行 22 / 80 / 3001
   - 后端：`pm2` 守护 `server/index.js`，`DEEPSEEK_API_KEY` 写在服务器环境变量，不进仓库
   - `scripts/deploy.sh`（构建 → 上传 → reload nginx → 按需重启 pm2）
   - 验证 `http://<IP>/` 全功能可用（含 AI 点评）
6. **收尾文档**
   - `README.md`：项目简介、功能、技术栈、目录结构、本地运行、环境变量、部署说明、素材来源与许可、AI 使用声明、验收结果
   - `QA_History.md`：开发过程中的关键问答、决策、问题与修复记录（按时间顺序）
   - 本目录 `step-1.md`～`step-8.md` 状态更新为"已完成"
   - 截图：首页、三个内容板块、实践模块、成果页、两个线上地址
7. **验收自测**：逐项核对 V1–V10，把结果（通过/未通过 + 证据）写入 `QA_History.md`

## 不做什么

- 不做登录、数据库、后台管理；不做视频；中 / 英双语已在 v2.0 纳入，不再做其他语言
- 不把 `DEEPSEEK_API_KEY` 写入前端代码、仓库、截图或文档
- 不做 3.4.7 金鱼转场（后期可选，核心完成后再看时间）
- 不在服务器上跑 `npm install` / `npm run build`

## 怎么验证

1. **V7**：断开后端（或删掉 key）点击「请师傅点评」→ 返回兜底文案，页面不报错；有 key 时返回 80–150 字师傅口吻点评；
2. 连续点击 6 次 → 第 6 次返回 429 并降级；
3. **V1**：GitHub Pages 与华为云 IP 两个地址均可打开首页；
4. **V9**：DevTools 限速 2 Mbps，首屏 <3 秒；
5. **V10**：全新目录 `git clone` → `npm ci && npm run build` 成功；
6. 检查仓库无 `.env`、无真实密钥（`.env` 未入库；`server/.env.example` 只有空占位；测试只用明显假值）；
7. GitHub Pages 上 AI 按钮置灰且提示正确（混合内容限制）。

## 怎么算完成

- [x] AI 点评：无 Key / 429 / 超时 / 空内容 / 网络错降级 + 假上游成功链路与缓存（V7 链路完成；真实 DeepSeek Key 待作者填入复测）
- [ ] 两个线上地址可访问（V1），华为云全功能 —— **待办**：需作者提供 GitHub 账号 / 仓库权限与服务器 IP、SSH 私钥
- [x] 仓库无密钥泄露；`npm ci && npm run build` 在干净环境成功（V10：本地 clone → npm ci 72 包 → build 同哈希）
- [x] README、QA_History、step 文件齐全且状态更新
- [x] V1–V11 均有结论与证据（V1 结论为「未完成（待部署）」；V7 真 Key 段待复测）
- [ ] 对应验收：S1、M11、V9、V10 通过；V7 链路通过（真实 Key 待测）；V1 待部署

---

## 完成记录（2026-12-20，本地部分）

| 项 | 实现 |
|---|---|
| 服务端 `server/index.js`（新） | Express 5 单文件；`createApp(options)` 支持注入 `fetchImpl / now / apiKey / allowedOrigin / timeoutMs`，直接运行才监听 `127.0.0.1:3001`；`POST /api/comment` 白名单校验（`sanitizePayload`，文字 ≤24 字符、数值夹紧、非法 400 `bad_request` / 非法 JSON 400 `bad_json` / 超 8KB 413）、同 IP 每分钟 5 次限流（429 + `Retry-After`）、CORS 仅放行 `ALLOWED_ORIGIN`、`TRUST_PROXY=1` 取 `X-Forwarded-For`、8 秒上游超时（504）、无 Key 503 `not_configured`、上游报错 / 空内容 502；错误只回 `{ error }`，不回传 Key / 堆栈；`GET /api/health` → `{ ok, configured }` |
| 提示词 | `systemPrompt(lang)`：中文「扬州雕版刻印社老刻工师傅」80–150 字、先具体肯定再指一处最值得改进、不夸张、无标题列表；英文同人设 ≤90 词、保留一句中文行话加英文解释（如「刷墨 (inking the block)」）；`userPrompt` 把读数拼成中 / 英消息（木料、字体名映射，擦印圈数判读，撕裂与否）；`tidyComment` 清理开场标签与包裹引号 |
| 服务端配套 | `server/package.json`（express ^5.1，`npm run start / test`）、`.env.example`、`index.test.js`（11 项离线测试）、`ecosystem.config.cjs`（pm2，`TRUST_PROXY=1`）、`nginx.conf.example`（80 端口 + `/api/` 反代 + 静态缓存）、`server/README.md`；根 `scripts/deploy.sh`（本机 `check` + 构建 → 上传 dist → `nginx -t && reload`；`--with-api` 上传 server 并 `npm ci --omit=dev` + pm2 重启；不上传 `.env`） |
| 前端 `src/utils/aiComment.js`（新） | `aiConfig()`：`VITE_API_BASE` 空 = 同源 `/api`；`off/static` = 纯静态置灰；https 页面 + http 接口 = 混合内容置灰；`buildCommentPayload()` 把 0–1 读数换算为百分数（`cleanRate 100`、`offset 0.9`、`evenness 100`）；`requestComment()` 8 秒 `AbortController` 超时、非 2xx / 空点评 / 网络错抛错；`scripts/check-ai.mjs` 15 项离线检查并入 `npm run check` |
| 成果页 `ResultStep.jsx` | 按钮「请师傅点评 / 收起点评」：展开先显示「师傅正在看你的印品和四项读数……」，成功显示点评 +「AI 师傅」徽章并 `SET_COMMENT` 入档（`{ lang, text, fallback:false }`，同语言再点只展开不重发）；失败静默显示内置兜底 +「师傅这会儿正忙，先替他说一句：」（中英各一份，不入档，可再点重试）；静态 / 混合内容时 `disabled` + `title` 与页内 `result.commentOffline` 提示 |
| 状态与样式 | `WorkContext.sanitizeSaved` 恢复并校验 `comment`（仅成果数据齐全时）；`ui.js` 增 `result.commentBtnClose / commentAiTag / commentBusy / commentBusyNote / commentFallback / commentOffline`，删 `commentStub`；`practice.css` 增徽章 / 说明 / 忙碌 / 离线样式；`vite.config.js` 增 dev / preview 代理 `/api → 127.0.0.1:3001`；`.env.pages` + `npm run build:pages`；`package.json` 增 `server / build:pages / check:ai / test:server / check` |
| 交付文档 | `README.md`（简介、功能、技术栈、目录、本地运行、环境变量、部署、素材来源与许可、AI 声明、验收结果、已知限制）、`QA_History.md`（需求、配图、印品、AI、踩坑、验收自测与待办）、`docs/screenshots/` 15 张 webp（约 398 KB）、`.gitignore` 增 `dist-pages/`；Git 初始化并首次提交 180 文件 |

### 验证（本地，0 报错）

| 项目 | 结果 |
|---|---|
| 离线校验 `npm run check` | `check:data` **2659** 项 + `check:ai` **15** 项 + `server/index.test.js` **11** 项全过 |
| API 实连（带假上游，无浏览器） | 非法 JSON 400 `bad_json`；坏结构 400 `bad_request`；30 字正文 400；连续 6 次合法请求 `200×5 → 429`（`Retry-After: 60`） |
| AI 降级（CDP，`.workbuddy/shot13.mjs fallback`，接口无 Key） | 点击后显示兜底：「师傅这会儿正忙，先替他说一句：」+ 中文兜底；请求状态 `[503,503,503,503,503,429]` 第 6 次仍兜底；存档 `comment=null`；英文界面显示英文兜底并带英文前言；刷新后仍可再点；无报错 |
| AI 成功 / 缓存 / 双语（`stub-deepseek.mjs` 假上游） | 200 → 显示点评 +「AI 师傅」徽章，约 0.3 s；存档 `{"lang":"zh","text":"木料选得稳，刻净率 100%……","fallback":false}`；收起再开 0 次新上游请求；切英文重新请求（上游收到 `lang=en` 英文读数提示），存档改为 `lang:"en"`；刷新后从存档恢复且 0 次新请求；假上游日志显示 `model=deepseek-chat`、`Authorization: Bearer …` 存在且不出现在响应里；375px 点评面板无溢出 |
| 纯静态模式（`vite build --mode pages` → 4174） | 按钮 `disabled=true`，`title` 与页内提示「完整功能请访问公网演示地址：当前为纯静态演示，AI 师傅点评需要连接后端服务。」；强制点击不出现点评面板；0 报错 |
| 部署就绪 | `scripts/deploy.sh` 可执行、`server/nginx.conf.example`、`server/ecosystem.config.cjs`、`npm run build:pages` 产物 `VITE_API_BASE:"off"` 已注入 |
| V10 干净构建 | 本地 `git clone` → `npm ci`（72 包）→ `npm run build` 成功（`index-CA5SVq_5.css` / `index-AL5UXmdX.js`） |
| V9 首屏（2 Mbps / 禁缓存 / 新 profile） | FCP **1.87 s**、DOMContentLoaded **1.78 s**；完全加载 10.2 s（首屏书法字体分片后台补齐）；首页背景画 168 KB、CSS 251 KB、JS 139 KB（gzip） |
| 密钥检查 | 仓库无 `.env`；`server/.env.example` 与文档只有空占位；服务端测试只用明显假值（`unit-test-key-*`）且断言响应不含 Key |

### 待作者执行（线上部分）

1. 推送本仓库到 GitHub 公开仓库；`npm run build:pages` 产物发布到 `gh-pages` 分支（或 Actions），开启 Pages，确认 `https://<用户名>.github.io/<仓库名>/` 可访问、刷新不 404；纯静态版确认 AI 按钮置灰与提示（V1、V11）。
2. 华为云：按 `server/README.md` 配好 Nginx 与 pm2，`server/.env` 填真实 `DEEPSEEK_API_KEY`；`DEPLOY_HOST=root@<IP> ./scripts/deploy.sh --with-api`；安全组放行 22 / 80；验证 `http://<IP>/` 全功能（V1）。
3. 用真实 Key 复测 V7：正常返回 80–150 字师傅口吻点评、英文 ≤90 词含一句中文行话、第 6 次 429 降级、断网 / 超时降级。
