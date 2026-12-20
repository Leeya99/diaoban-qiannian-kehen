# step-8　AI 师傅点评（前后端）+ 双端部署 + 收尾文档

> 对应 design.md：第八节接口、第九节部署、第十节错误处理、第十一节验收；S1、M11；V1、V7、V9、V10
> 状态：待开始　｜　依赖：step-3～7 全部完成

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
6. 检查仓库无 `.env`、无 key（`git grep -i "sk-"` 为空）；
7. GitHub Pages 上 AI 按钮置灰且提示正确（混合内容限制）。

## 怎么算完成

- [ ] AI 点评：有 key 真实返回、无 key/超时/429 均降级（V7）
- [ ] 两个线上地址可访问（V1），华为云全功能
- [ ] 仓库无密钥泄露；`npm ci && npm run build` 在干净环境成功（V10）
- [ ] README、QA_History、step 文件齐全且状态更新
- [ ] V1–V10 全部有结论与证据
- [ ] 对应验收：S1、M11、V1、V7、V9、V10
