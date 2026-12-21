# 雕版 · 千年刻痕｜设计文档 design.md

> 课程：《出版与人工智能》大作业
> 作者：liya
> 版本：v2.20　最后更新：2026-12-21
> 状态：实现中（step-1～step-6 完成：骨架、字体与双语、内容数据层、首页 AI 水墨背景画 + 整屏墨晕开场、时间轴 8 节点、文物图鉴 10 件实物照片；守艺之人 7 组 14 位传承人档案与人物详情，11 位配本人报道照片 + 可点开看实物的代表作图录（v2.11）；四卷进场金鱼木版水印进度转场 v2.8；v2.9 修复减少动效下转场被全局规则压成 0.01ms 的一闪而过；v2.10「亲手一试」实践框架 + 选材 / 写样 / 制版四小步；v2.11 写样扩至 6 种字体 + 12 条现成字样、代表作实物查看层与 27 件实物图录；v2.12 守艺之人 14 位传承人与 27 件代表作全部换成真实照片并逐张标注来源（手绘 SVG 示意退场）；v2.13 step-7 落地：印刷四动作、印品合成、成果页与雷达图、导出 PNG、localStorage 持久化与降级；v2.14 step-8 落地：AI 师傅点评（Express + DeepSeek，前端降级与静态置灰）、部署脚本与 README / QA_History；v2.15 转场系统：首页出发仍播金鱼，模块之间按目标模块播专属国画转场——版心鱼尾 / 宝相花 / 丹顶鹤 / 朱文印「千年刻痕」/ 墨竹朱印，全部为透明底色版位图、同一套 5.75 s 时间线；v2.16 关于页落地：项目说明 / 资料来源（20 条分三类）/ 图片与素材许可 / AI 使用声明 / 更新记录，最后一处占位清空，转场顶部小字去重；v2.17 移除守艺之人组内「备注」小字，首页开场墨晕延长至 3.4 s 并加重墨色；v2.18 电脑「看不到墨痕」定位为系统动画效果关闭使浏览器报告 prefers-reduced-motion，开场降级改为仍留一团静态墨痕，并加首页「播放完整墨晕」一键主动开启完整动效；v2.19 减少动效开场改为纯宣纸色约 1 s 淡出，删去被作者评为「像糊了一团东西」的静态墨团；v2.20 双端上线：华为云 Flexus 完整功能版（Nginx + pm2 + 真实 DeepSeek 点评）与 GitHub Pages 纯静态版，含 pm2 fork 入口修复与部署文档）
>
> **变更记录**
> - v2.20（2026-12-21）：**双端上线：华为云完整功能 + GitHub Pages 纯静态，真实 DeepSeek 点评联调通过**。① GitHub：作者提供 PAT（无 workflow 权限）→ 移除 `.github/workflows/deploy.yml`（备份至本地 `.workbuddy/workflow-deploy.yml.bak`），改用 `git commit-tree` 把本地构建的 `dist/` 推成 `gh-pages` 分支并调用 Pages API 开启，默认分支 `master`；地址 `https://github.com/Leeya99/diaoban-qiannian-kehen`、`https://leeya99.github.io/diaoban-qiannian-kehen/`（纯静态，点评走备用文案）。② 服务器 `113.44.172.70`（Ubuntu）：装 Nginx / Node 22 / npm / pm2；前端 `dist/` → `/var/www/diaoban`；后端 `server/` → `/opt/diaoban/server`（`.env` 含 `DEEPSEEK_API_KEY`、`PORT=3001`、`TRUST_PROXY=1`）；Nginx 站点参考 `server/nginx.conf.example` 反代 `/api/` → `127.0.0.1:3001`；`pm2 start ecosystem.config.cjs && pm2 save && pm2 startup`。③ 修复 `server/`：移除 `package.json` 中把根项目当依赖的 `"diaoban-qiannian-kehen": "file:.."` 并重生成锁文件（`npm ci --omit=dev` 可独立运行）；pm2 7 fork 模式下 `process.argv[1]` 为 pm2 wrapper，`index.js` 入口判定改为 `isDirectRun || process.env.pm_id !== undefined`，`ecosystem.config.cjs` 补 `exec_mode: 'fork'`。④ 联调：公网 `curl --noproxy '*' http://113.44.172.70/` 200、`/api/health` `{ok:true,configured:true}`、`/api/comment` 经 Nginx → pm2 → DeepSeek 返回 127 字拟人点评；`shot22.mjs` 经 SSH 隧道（本机无头 Edge 访问公网 HTTP 被报 `ERR_BLOCKED_BY_CLIENT`）在线上成果页点「请师傅点评」1.14 s 出「AI 师傅」徽标、`fallback:false`、375 px 无横向溢出、0 JS 报错。⑤ 文档：README 新增「在线地址」与华为云实际部署信息、V1/V7 更新；本文件 9.1 / 9.2 / 9.3 修正；`QA_History.md` 第十三节。
> - v2.19（2026-12-21）：**减少动效开场改为纯宣纸色淡出（删去静态墨团）**。① 起因：作者看过 v2.18 的降级开场后说「这个开场有点丑……像糊了一团东西」，要求另想几个方案再选；给出「纯纸色淡出 / 题签落款 / 版框界行 / 整版刷墨」四个方案，作者选定 **纯纸色淡出**。② 诊断：那团静态墨痕是用 CSS 径向渐变 + `blur(1.4px)` 硬拼的椭圆墨核与几片淡晕，没有真实宣纸吸墨的毛边与纹理，压在手绘背景画中央就是一块发虚的黑斑，像污渍不像墨。③ 改动：`OpeningBloom.jsx` 减少动效分支删去 `.opening__ink`，只留 `.opening__veil`；时长 1900 → 1000 ms，题名出墨 380 → 340 ms；`home.css` 删除 `.opening__ink` 与 `openingCalmInk` 关键帧，`openingCalm` 改 1000 ms（0–18% 保持、随后淡到 0）。重播入口不变——系统报告 reduce 时首屏右上角仍有「播放完整墨晕 / Play full ink reveal」按钮，点一下即播完整 3.4 s 墨滴墨晕，并把本站转场 / 进场动效一并恢复完整版。④ 校验：`scripts/check-transitions.mjs` 同一条（第 14 项）改断言「有 `.opening__veil`、无 `.opening__ink` / `openingCalmInk`」，仍为 14 项；`npm run check` 全过（数据 2631 + AI 15 + 转场 14 + 服务端 11）；构建 `index-ByjU10-Q.js` / `index-Y4i9PEAP.css`。⑤ 浏览器复核（`shot21.mjs`，无头 Edge 模拟 reduce）：`.opening__ink` 为 0、`.opening__veil` 动画 `1s`；60 ms 纯宣纸面 → 500 ms 背景画已完整露面且无任何黑斑 → 750 ms 题名开始出墨 → 约 1 s 开场卸载、`home-hero` 为 `is-opened`；375 px 无横向溢出；0 报错。
> - v2.18（2026-12-21）：**修复「电脑看不到墨痕」：减少动效下开场仍留静态墨痕 + 首页可一键播放完整墨晕**。① 起因：作者说「电脑看不到墨痕」，而 v2.17 刚把开场墨晕延长到 3.4 s。② 诊断：用真实有窗口的 Edge（不做媒体模拟）实测本机 `matchMedia('(prefers-reduced-motion: reduce)').matches === true`——Windows 动画效果关闭（`WindowMetrics\MinAnimate=0`）时浏览器向所有站点报告减少动效；本站 v2.3 起降级开场只做 0.7 s 宣纸蒙版淡出、不画墨滴墨晕，转场走 `.gf--calm`，所以这台电脑上看不到任何墨痕。③ 降级开场改为仍见墨痕：`OpeningBloom.jsx` 减少动效分支新增 `.opening__ink`（宣纸蒙版 1.9 s 内渐隐 + 一团静态墨痕：墨核 + 几片错位淡墨晕，只动透明度、无位移无缩放无扩散），题名出墨推迟到 0.38 s；`home.css` 新增 `.opening__ink` 与 `openingCalm / openingCalmInk` 关键帧。④ 站内主动开启完整动效：新建 `src/utils/motionPref.js`（`localStorage['diaoban.motion.v1'] = 'full'`，同步 `<html data-motion="full">`，订阅通知），`useReducedMotion.js` 改为「系统 reduce 且未选 full」才降级；`Home.jsx` 在降级时于首屏右上角显示「播放完整墨晕 / Play full ink reveal」按钮（`home.fullMotion`），点击写入偏好、重置 `opened / bloomGone` 立即重播完整 3.4 s 墨晕（含墨滴拖尾、溅墨环、湿墨边、径向扩散），转场与页面进场同时恢复完整动效；`global.css / transition.css / about.css` 的 `@media (prefers-reduced-motion: reduce)` 规则加 `html:not([data-motion="full"])` 前缀，主动开启时让路。⑤ 校验：`scripts/check-transitions.mjs` 增 1 项（共 14 项）；`npm run check` 全过（数据 2631 + AI 15 + 转场 14 + 服务端 11）；构建 `index-b5NqfxE8.js` / `index-C35Ho1n1.css`。⑥ 浏览器复核：无头 Edge 模拟 reduce 时 `shot20b.mjs` 逐帧可见降级墨痕（0.52 s 墨团初显 → 0.9 s 蒙版化开、墨痕压在背景画上 → 1.8 s 淡去）；点「播放完整墨晕」后 `pref=full / data-motion=full`、canvas 出现，0.6 s 见墨滴带尾、1.7 s 见墨晕与湿墨边、2.5 s 题名出墨，3.4 s 收净；随后进「千年雕版」转场类名为 `gf tr tr--goldfish`（非 `gf--calm`）；`shot20c.mjs` 375 px 降级开场无横向溢出、按钮让到题名下一行（top 68px）、英文按钮「Play full ink reveal」；0 报错。
> - v2.17（2026-12-21）：**守艺之人移除组内「备注」栏 + 首页开场墨晕延长加重**。① 起因：作者反馈守艺之人各组末尾的「备注」小字（如「市级：张永林；原社长陆文彬（级别待核）」）像没做完、看不懂，要求删除；并觉得首页开篇墨水进场不明显，希望延长。② 备注：`src/data/inheritors.js` 删除 7 组 `note` 字段；`Inheritors.jsx` 删除组末 `.group-note` 渲染；`ui.js` 删 `inheritors.groupNoteLabel`（中英）；`content.css` 删 `.group-note / ::before / __label`；`check-data.mjs` 分组必填键去掉 `note`（检查项 2659 → 2631）。研究底稿仍保留在附录 A.3，站内不再展示。③ 开场：`OpeningBloom.jsx` `DURATION 1900 → 3400 ms`、`REVEAL_AT 0.4 → 0.42`（≈1.43 s 题名出墨）；墨滴放大并加一道拖尾，落点新增细小溅墨环与大一号残墨，湿墨边从 0.72R 起晕、浓度 0.36 → 0.5、带宽加宽，墨晕扩散区间 0.16–0.92 → 0.14–0.94；减少动效分支（0.7 s 蒙版淡出）不变。④ 复核：`npm run check` 全过；构建 `index-RE5PRKbQ.js` / `index-B38gBZhl.css`；`shot19c.mjs` 守艺之人 7 组 14 卡、`.group-note` 0 处、正文无「备注」与旧备注文字、无横向溢出；`shot19b.mjs` CDP 录屏逐帧目检开场：墨滴带尾坠落 → 溅环与残墨 → 湿墨边推开的墨晕 → 题名逐字出墨 → 约 3.4 s 收净，0 报错。
> - v2.16（2026-12-21）：**关于页落地（版面最后一处占位清空）+ 转场顶部小字去重**。① 起因：作者发现关于页仍显示「本页骨架已就绪；完整说明将在 step-8 填充」，并指出转场顶部小字重复（墨竹「墨竹笺 · 朱印 · 墨竹朱印」、宝相花与鱼尾的 kicker 与 title 同名）。② 关于页：新建 `src/data/about.js`（项目说明两段、6 条项目信息、5 条图片与素材许可、7 条 AI 使用声明、10 条更新记录，均中英双语），重写 `src/pages/About.jsx`：页首 + 五节栏内跳转（项目说明 / 资料来源 / 图片与素材许可 / AI 使用声明 / 更新记录）；资料来源直接读 `sources.js` 20 条按 `content / image / reference` 分组，带 `url` 的条目新窗口打开（`rel="noopener noreferrer"`）；③ HashRouter 下不能用 `#` 锚点（改 hash 会被当成路由跳转），栏内跳转改用 `<button>` + `scrollIntoView`（减少动效时 `auto`），并把焦点交给目标标题（`tabIndex=-1`）；④ 新增 `src/styles/about.css`（墨纸两色、朱色只用于 AI 声明序号 01–07；≤767px 栏目横滑、许可表改单列、事实表收窄），`main.jsx` 引入；删除 `src/components/PageStub.jsx` 与 `global.css` 的 `.stub*` 占位样式，`ui.js` 删 `about.note`、增 `about.tocAria / nav.* / sec.* / factsAria / sourcesHint / srcCat.*`；⑤ 转场顶部小字（kicker · title）删去重复的图案名：鱼尾「宋版版式 · 版心鱼尾」、宝相花「饾版分色 · 宝相花」、丹顶鹤「笺谱墨线 · 丹顶鹤」、墨竹朱印「文人写意 · 墨竹朱印」（原「墨竹笺 · 朱印 · 墨竹朱印」）；金鱼「木版水印 · 分版套色 · 金鱼」与朱文印「阳文反字 · 朱文印 · 千年刻痕」不动；英文同步（图注同 `ui.js`）；⑥ 第十四节 AI 声明按 v2.12 实况改写（13 位本人照片或供图 + 1 位展陈资料图；新增 v2.16 数据来源条），与关于页文案一致。⑦ 复核：`npm run check` 全过；CDP `shot18.mjs`（1440 桌面 / 390 手机 / EN）：关于页全文 5275 px、五节齐全、点「更新记录」后 `location.hash` 仍为 `#/about`、焦点落在 `about-log-h`、手机无横向溢出、0 报错；`shot17.mjs` 复核五个转场顶部小字（`宋版版式 · 版心鱼尾` / `饾版分色 · 宝相花` / `笺谱墨线 · 丹顶鹤` / `阳文反字 · 朱文印 · 千年刻痕` / `文人写意 · 墨竹朱印`，英文 `LITERATI FREEHAND · BAMBOO & SEAL`）。
> - v2.15（2026-12-20～21）：**转场系统升级：首页出发仍是金鱼，五个模块之间各播自己的国画转场**。① 起因：作者反馈「五个模块的转场都是小金鱼，看多了未免乏味」，要求每个模块不一样、但转场逻辑与时间控制同金鱼，并把金鱼留给「首页 → 其他模块」。② 图案定为：千年雕版 = 版心鱼尾（宋版版框界行 + 朱砂鱼尾）、版上乾坤 = 宝相花、守艺之人 = 丹顶鹤、亲手一试 = 朱文印「千年刻痕」、关于 = 墨竹朱印；统一 5.75 s，可点击 / Esc / Enter / 空格跳过。③ 过程：先做了一版内联 SVG 分层，作者判「画风像儿童画」，改为 **AI 国画底稿 + 拆色位图**——写意水墨（仙鹤、墨竹）、木版水印（鱼尾）、工笔重彩（宝相花），与金鱼同一路数；朱文印初版 AI 楷隶印蜕经作者要求改为 **元代赵体**（字库「汉标赵孟頫行楷闲居赋」，保留原印蜕的朱砂斑驳与纸底，收束圆心按主体重定）。④ 实现：新增 `src/config/transitions.js`（`TRANSITION_DURATION=5750`、`MOTIFS` 六图案 + 三段图例 + `origin`、`MODULE_MOTIF`、`pickTransition(from,to)`：首页出发→金鱼；模块间→目标模块专属；回首页 / 同页 / 无来源 / 未知→`null` 轻进场）、`src/components/transition/TransitionOverlay.jsx`、`Motif.jsx` 与 5 个位图 motif 组件（`motifs/*.jsx`）；`transition.css` 重写（`.tr-layer/.tr-img/.tr-bloom/trBloomIn/trSettle/trSealPress` 镜像翻正 /`trCorePop`/`trCrownPop`/`trSealStamp` + `.gf--calm` 覆盖）；删 `GoldfishTransition.jsx` 与旧 `SealMark.jsx`；`App.jsx` 改用 `pickTransition` 与 `<TransitionOverlay>`。⑤ 素材：`public/images/transition/tr-*.webp` 15 张透明底色版（1120×720 = 2× 画心 560×360）：去纸底（二次曲面拟合 + 反混色）→ 按 motif 分色 → WebP；底稿原图归档 `generated-images/transition-*.jpg`。⑥ 校验：`scripts/check-transitions.mjs` 13 项接入 `npm run check`；CDP `shot15.mjs` 六次转场实测 5752–5768 ms、点击跳过 27 ms、回首页 / 刷新不播、减少动效保留时间线、英文文案与 375 px 无溢出、0 报错；`shot16.mjs` 暂停 seek 关键帧逐图案目检。
> - v2.14（2026-12-20）：**step-8 落地：AI 师傅点评（Express + DeepSeek）与前端接入、部署脚本、交付文档**。① 新建 `server/`：`index.js`（Express 5 单文件；`createApp(options)` 可注入 fetch / 时钟便于离线测试，仅直接运行时监听 `127.0.0.1:3001`）：`POST /api/comment` 白名单校验并夹紧读数（文字 ≤24 字符、数值 0–100；非法 400 `bad_request` / `bad_json`，>8 KB 413）、同 IP 每分钟 5 次限流（超限 429 `rate_limited` + `Retry-After`）、CORS 仅放行 `ALLOWED_ORIGIN`、`TRUST_PROXY=1` 时取 `X-Forwarded-For`、8 秒上游超时（504 `timeout`）、无 Key 503 `not_configured`、上游报错 / 空内容 502；错误只回 `{ error }` 不回传 Key / 堆栈；`GET /api/health` 只回 `{ ok, configured }`；② 提示词：中文「扬州雕版刻印社老刻工师傅」人设（80–150 字、先具体肯定再指出一处最值得改进、不夸张、不加标题列表）；`lang=en` 同人设英文 ≤90 词并保留一句中文行话加英文解释（如「刷墨 (inking the block)」）；用户消息只拼读数（木料 / 字体名中英对应、擦印圈数判读、撕裂与否、综合分）；③ `server/package.json`（express ^5）、`server/.env.example`、`server/index.test.js`（11 项离线测试）、`server/ecosystem.config.cjs`（pm2）、`server/nginx.conf.example`、`server/README.md`；根 `scripts/deploy.sh`（本机检查与构建 → 上传 `dist/` → `nginx -t && reload`；`--with-api` 另传 `server/` 并 `npm ci --omit=dev` + `pm2 restart`；`server/.env` 只在服务器维护、不上传）；④ 前端 `src/utils/aiComment.js`：`aiConfig()`（`VITE_API_BASE`：空 = 同源 `/api`；`off / static` = 纯静态置灰；https 页面 + http 接口 = 混合内容置灰）、`buildCommentPayload()`（把 0–1 读数换算成百分数，对齐 8.1 示例）、`requestComment()`（`AbortController` 8 秒超时，非 2xx / 空点评 / 网络错误均抛错）；`scripts/check-ai.mjs` 15 项离线检查并入 `npm run check`；⑤ `ResultStep.jsx`：「请师傅点评」展开面板先显示「师傅正在看你的印品和四项读数……」，成功显示点评 +「AI 师傅」徽章并 `SET_COMMENT` 入档（`{ lang, text, fallback: false }`，同语言再点只展开不重复请求）；失败静默显示内置兜底文案 +「师傅这会儿正忙，先替他说一句：」（中英各一份，兜底不入档，可再点重试）；静态 / 混合内容时按钮 `disabled` 并显示 `result.commentOffline`「完整功能请访问公网演示地址」；⑥ `WorkContext.sanitizeSaved` 恢复并校验 `comment`（`comment` 只在成果数据齐全时恢复，结构 `{ lang, text, fallback }`）；`ui.js` 增 `result.commentBtnClose / commentAiTag / commentBusy / commentBusyNote / commentFallback / commentOffline`，移除占位键 `commentStub`；`practice.css` 增徽章 / 说明 / 忙碌 / 离线样式；⑦ `vite.config.js` 增 dev / preview 代理 `/api → 127.0.0.1:3001`；新增根 `.env.pages`（`VITE_API_BASE=off`）与 `npm run build:pages`；`package.json` 增 `server / build:pages / check:ai / test:server / check` 脚本；⑧ 交付文档：根 `README.md`、`QA_History.md`、`docs/screenshots/` 15 张（webp 约 398 KB）；`.gitignore` 增 `dist-pages/`；⑨ 验证：`server` 11 项 + `check-ai` 15 项 + `check:data` 2659 项全过；CDP 无头 Edge（`.workbuddy/shot13.mjs` fallback / success / static，`stub-deepseek.mjs` 假上游）——无 Key 时 503×5 → 第 6 次 429 仍显示中文兜底、英文界面英文兜底、刷新不入档；接假上游时 200 显示点评与徽章、写档 `{ lang, text, fallback:false }`、同语言重开 0 次新请求、切英文重新请求（lang=en）、刷新后从存档恢复且 0 次新请求；静态构建按钮置灰 + 离线提示且强制点击不出面板；直连 API 连续 6 次 200×5 → 429 `Retry-After: 60`；Git 初始化并首次提交（180 文件），本地 clone → `npm ci && npm run build` 成功（V10）；2 Mbps 限速首屏 FCP 1.87 s / DOMContentLoaded 1.78 s。⑩ 尚未完成（需作者提供凭据 / 服务器）：GitHub 仓库创建与推送、GitHub Pages 开启与线上地址验证（V1 之一）、华为云上传与真实 `DEEPSEEK_API_KEY` 联调（V1 之二、V7 真 Key 段）。
> - v2.13（2026-12-20）：**step-7 落地：工序四「印刷」四动作 + 印品合成 + 成果页 + localStorage 持久化**。① 评分口径 `src/utils/scoring.js` 新增 `printBreakdown`（均匀度 ≥0.85→30 / ≥0.70→22 / 其余 12；对齐偏移 ≤0.05→25 / ≤0.12→18 / 其余 8；擦印圈数 8–20→25 / 21–35→18 / 其余 10；揭纸平缓 20 / 撕裂 8，满分 100）、`evennessFromZones(zones) = 均值 ×（1 − 变异系数）`（12 分区着墨 0–1）、`STEP_SCORE_KEYS = ['material','draft','carve','print']`、`scoreTotal(parts)`（四项等权平均，缺项返回 null）与 `GRADES / gradeOf(total)`（<40 初学 novice / 40–59 入门 starter / 60–74 熟练 skilled / 75–89 匠人 artisan / ≥90 大师 master）；② 制版引擎 `carveEngine.js` 结果扩展：逐字轮廓覆盖率 `glyphCover[]`（按 TRAIL 0.5 采样，1–2 ms）与打空 4px 格栅掩码 `mask`（240×160 格、2 bit/格、自写 base64，约 12.8 KB，随存档保存），另建 `src/utils/carveMask.js`（`packMask / unpackMask`，坏输入回全 0）；③ 新建 `src/utils/printComposite.js`：`renderPrint(canvas,{layout,carve,print,wood,width})` 合成印品——底层宣纸（渐变 + 纤维 + 晕斑 + 毛边 clip），版上墨层按 `glyphCover` 逐字腐蚀缺笔（半径 `clamp(round((0.95−cover)×8),1,6)`，并按 3px 团块随机断笔 `dropProb=(0.95−cover)×0.35`）、按 `mask` 的 `damaged` 格挖去字身、未 `cleared` 的空白糊墨（成片 8px 团块 + 云斑颗粒，上限 alpha 0.8），墨色浓淡由 `print.zones`（按版框 `layout.frame` 均分 4 列 × 3 行，与 PrintStep 同一口径）与擦印圈数 `rubs` 决定（弱墨区分区系数低至 0.16，字迹明显发虚发浅）；整幅左右翻印到纸（`translate(60+1080+dx,40+dy); scale(-s,s)`，`s=1080/960`，`dx/dy` 取 `print.shiftX / shiftY × 版框宽`，实现版上反字→纸上正字），右下朱文方印「雕版印刷」（`destination-out` 随机缺口做印泥不匀），`print.tear` 时右上缺角 + 两条裂纹 + 纸茬；展示宽 1200（PrintStep 揭纸）/ 1320（成果页），导出宽 1800 + 196px 页脚；④ 新建 `src/components/practice/PrintStep.jsx`（约 660 行）：四子步 `brush / cover / rub / peel`，pointer 事件挂在 window（`handlerRef`）以便揭纸拖出画布——① 刷墨：分区 `zonesRef` 12 区按每次墨点 `0.026 × 落点面积/分区面积` 累积（单点约 +0.016/区，往复两遍刷满），总着墨覆盖 ≥45% 才可覆纸（`BRUSH_MIN_MEAN=0.45`）；② 覆纸：拖动纸张从右盖上（屏幕位移换算版面坐标），松手记 `shiftX / shiftY`（÷900）与偏移 `offset = hypot(shiftX, shiftY)`；③ 擦印：按指针行程每 460 版面像素记 1 圈（`RUB_LAP`），即时文字判读 偏少 / 正好 / 偏多 / 过多；④ 揭纸：须先在右上角 180px 内按住再向上拖，`progress = Δy / (600×0.55)`，任一 90 ms 窗口速度 > 1150 版面 px/s 且 progress > 0.06 判 `tear=true`，progress ≥ 0.85 松手完成（否则弹回），完成后 520 ms 写入 `print`（含 `evenness/offset/shiftX/shiftY/rubs/tear/zones/score`）；面板实时显示 12 格着墨条（`.print-zones`）与预计印刷分；⑤ 新建 `src/components/practice/ResultStep.jsx`：印品图（1320×880）+ 总分（`result-total__num`）+ 等级徽章与五级刻度（`初学/入门/熟练/匠人/大师`）+ 手写 SVG 四轴雷达图（300×280，`radar__grid/axis/area/dot/label`，数值与四项分一致）+ 四项分卡；「请师傅点评」先展开占位（step-8 接接口，显示 `result.commentStub`）；「导出图片」新建 1800×(1200+196) 画布合成印品 + 页脚（总分 / 等级 / 四项 / 站名 / 朱点）→ `canvasToPngBlob` → 下载 `diaoban-print.png`，失败提示长按保存；「重新刻一版」两段确认 → `RESET_ALL`；缺数据时显示 `result.missing*` 并回对应工序；⑥ `src/context/WorkContext.jsx` 重写持久化：`localStorage['diaoban.work.v1']`，启动 `readSaved()`（先探测存储可用性 `persistOk`、`sanitizeSaved` 校验并截断到完整前缀、`deriveStep` 依据已完成字段推出当前工序），状态变化即写（空状态 `removeItem`），写失败置 `persistOk=false` 显示 `practice.noPersist`；`SET_PRINT` 同时算 `total / grade` 并清空 `comment`，新增 `SET_COMMENT`；`useWork()` 提供 `{ state, dispatch, persistOk, restored, hasWork, resumeStep }`；⑦ `src/pages/Practice.jsx` 重写：五步全接实装（删除 step-6 的 `NextPreview` 占位与预览数据），`restored && step !== 'material'` 时显示「已恢复上次进度，接着做「…」」，`!persistOk` 显示 `.practice-persist-warn`；`Home.jsx` hero 增加「继续上次 →」（`.home-resume`），`SiteHeader.jsx` 在 `/practice` 导航项加「续」章（`.site-nav__resume`）；`StepTutorial.jsx` 增印刷四步教程（`tut.print.*`，`count = 4`）；⑧ `ui.js` 增补中英各约 80 个键（`print.*`、`result.*`、`home.resume`、`nav.resume`、`practice.restoredNote / noPersist`，删去 step-6 的 `NextPreview` 相关键）；`src/styles/practice.css` 追加 `.print-* / .result-* / .radar__* / .practice-persist-warn`（900px / 640px 断点），`global.css / home.css` 增 resume 入口样式；⑨ `scripts/check-data.mjs` 新增 step-7 校验：`printBreakdown` 各档边界、`evennessFromZones`、`scoreTotal`（83 → artisan）、`gradeOf` 10 个阈值、`packMask / unpackMask` 逐格往返与空串 / 截断输入安全，总计 **2659 项**全过；⑩ CDP 无头 Edge 端到端（`.workbuddy/shot12.mjs`，真实鼠标轨迹，0 报错）：选材→写样→制版→印刷四动作（刷墨 100% / 对齐偏移 0.9% / 擦印 15 圈「正好」/ 慢揭平缓）→ 成果页 `83 匠人`（四项 100 / 30 / 100 / 100；雷达 `150,54 175.2,138 150,222 66,138` 与四项一致；1320×880；无溢出）→ 导出 `diaoban-print.png` 2.9 MB → 存档 13.2 KB（`mask` 12800 字符、`glyphCover [1,1,1,1]`、`print.zones` 12 格）→ 刷新恢复印刷步并显示恢复提示 → 成果页刷新仍在成果页 → 「重新刻一版」两段确认清档、导航与首页 resume 入口消失 → V5 对比（`hit` 直接改存档）：均匀 vs 弱墨三区（印品右列「雕版」明显发浅，总分 83 → 58 入门）、撕裂（右上缺角 + 裂纹，58）、刻漏 + 未凿净（`glyphCover [0.2,0.55,1,1]`、`cleanRate 0.7`：右列字缺笔画、版框内泛墨点，总分仍 83 但印品明显劣化）→ 缺 `print` 存档自动回到印刷步 → 注入禁用 localStorage 显示 noPersist 且流程可走 → 375px 四动作走通、成果页无溢出（radar 308 / print 325）。排障记录：初版墨不匀视觉差异过小，原因是 `printComposite` 分区按整块版面 `BOARD_RECT` 映射而 `PrintStep` 按版框 `layout.frame` 映射（版框只占版面中部，弱墨区落在页边空白），已统一为 `layout.frame`；另调强低墨量区的淡化、未凿净空白糊墨与逐字腐蚀断笔，重跑后 V5 差异肉眼可辨。
> - v2.12（2026-12-20）：**守艺之人：14 位传承人照片、27 件代表作全部换成真实照片并逐张标注来源，手绘 SVG 示意退场**。① 补齐全 14 位传承人照片（`public/images/inheritors/<id>.webp`，600×600 方图 WebP）：原 11 位报道照片不变，新增邹荧生（台海网转载中新网《探访明清著名雕版印刷基地——福建连城四堡》2016-08-02，张斌 摄）、西绕彭措（百科TA说 · 地道风物《雕版｜一辈子做一件事，直到眼睛看不见》2019-12-23）两位本人报道照片；多吉登次未检索到本人公开照片，改用展陈资料图（波罗古泽刻版制作技艺展陈，搜狐号 2025-09-16）并在 `photo.credit` 如实写明「资料图……未检索到本人公开照片」，不再以手绘形象顶替；② 新建 `src/data/workPhotos.js`（`WORK_PHOTOS`，键为 `workObjects` 的实物 id）：**27 件代表作全部真实照片** = 3 件引用版上乾坤文物照片作「实物参照」（北平笺谱、十竹斋书画谱、十竹斋笺谱，`relicId`）+ 24 件实拍照片（`public/images/works/`，共 24 张 WebP；6 件为本作品或同书实物 `ref:false`、18 件为同类实物 / 同书他版参照 `ref:true`）；每条含 `src`、`ref`、`depict`（这张照片实际拍的是什么，如实写明，例如「广陵书社整理本《里堂道听录》（现代排印，非雕版原书）」这类非原物情况）、`credit`（来源：媒体 / 网站 / 文章 / 日期，中英双语）；新增马力《兰亭集序》巨型雕版照片（闽西新闻网《龙岩连城非遗四堡雕版工艺传承人马力创作〈兰亭集序〉》2014-07-15，图有「闽西新闻网」水印，如实保留署名）；③ `WorkViewer.jsx` 改读 `WORK_PHOTOS`：照片标签区分「实物照片 / 同类实物参照」（`work.photoTag / work.photoRefTag`），照片下显示来源 `credit`，右栏新增「配图内容」`work.depict` 一栏，参照件另加 `work.photoRefNote` 说明「此处为同类实物 / 同书他版照片，非传承人本人作品照片」；④ 删除手绘 SVG 例题组件 `src/components/WorkPlate.jsx`（六种形制 SVG）与 `ui.js` 中 `work.svgTag / svgNote` 等手绘口径文案，`workObjects.js` 仅保留形制 / 工艺 / 释读元数据；`PersonImage.jsx` 保留 `PersonPortrait.jsx` 仅作图片加载失败兜底（当前无传承人条目引用）；⑤ `ui.js` 增 `work.photoTag / photoRefTag / depict / photoRefNote` 中英键；`content.css` 调整查看层照片与「配图内容」排版（桌面双栏 / 移动端单栏）；⑥ `scripts/check-data.mjs`：每条 `inheritors` 必须有 `photo.src` 且文件存在（14/14）、`WORK_PHOTOS` 覆盖全部 27 个实物 id 且文件存在、`credit / depict` 中英非空、`ref` 为布尔、并核对 27 件全部有真实照片（3 件文物参照 + 24 件 `WORK_PHOTOS` 照片，原「3 参考 + 24 手绘示意」断言改为全部真实照片），CSV 式计数更新（现 2659 项）；⑦ CDP 无头 Edge 复核（`.workbuddy/shot11.mjs`、`shot11b.mjs`，0 报错）：守艺之人卡片 14/14 真实照片加载（无 SVG 回退），逐一打开人物详情 14 人照片均 600×600 加载成功；27 件代表作查看器图片 27/27 加载成功、`svg=false`；马力《兰亭集序》查看器显示「实物照片 + 来源 + 配图内容」；英文界面标签「Reference object / Photo shows」正常；375px 无溢出。
> - v2.11（2026-12-19～20）：**写样扩字体 + 现成字样；守艺之人代表作可点开看实物**。① 写样字体由 3 种扩为 **6 种**：宋体 +15 / 隶书 +12 / 楷体 +10 / 行书 +9 / 仿宋 +8 / 草书 +7（新增隶、行、草三档；原宋 / 楷 / 仿宋分值不变）；新增自托管 OFL 字体 `@fontsource/zhi-mang-xing@5.3.1`（志莽行书，行书）与 `@fontsource/liu-jian-mao-cao@5.3.1`（刘建毛草，草书，随 `main.jsx` 引入 `400.css`，unicode-range 分片按需加载），隶书用系统字体栈（`LiSu / STLiti / 华文隶书 / FZLiShu-S01S`，缺失时回退雅黑 / SimSun）；② 新建 `src/data/draft.js` 统一字体（`DRAFT_FONTS` 6 项：id、name、note、`stack`、`webFamily`、`score`；`DRAFT_FONT_STACK`；`FONT_SCORES`；`DRAFT_DEFAULT_TEXT` zh「雕版印刷」/ en `PRINT`）与 **12 条现成字样** `DRAFT_PRESETS`（zh：雕版印刷 / 梨枣千年 / 纸寿千年 / 朱墨套印 / 刀笔生花 / 刷印成书；en：PRINT / BLOCK / SUTRA / PAPER / INK / FOLIO），`scoring.js` 的 `FONT_SCORES` 改为从此导入、`carveLayout.js` 的 `CANVAS_FONTS` 改为复用 `DRAFT_FONT_STACK`（界面预览与制版 Canvas 同一套字形）；③ `DraftStep.jsx` 重写：字体卡 3 列 × 2 行（每张显示「永」字试样、名称、一句风格说明），现成字样 chips 一键填入（`aria-pressed`，点击即重置翻面状态），校验、翻面、反字气泡、−5 警告不变；`CarveStep.jsx` 建引擎前对含 `webFamily` 的字体先 `document.fonts.load` 等待（2.5 s 超时兜底，等待期间显示 `carve.fontLoading` 徽标），确保行 / 草书在 Canvas 上以真字形刻版；④ **守艺之人·代表作看实物**：新建 `src/data/workObjects.js` 实物图录 **27 件**（按 `person.id` + 中文作品条目原文 `match` 索引：`id / short / kind / relicId? / variant? / form / craft / note`），据 `inheritors.js`、`relics.js` 既有资料与通行印刷史常识撰写形制、工艺与释读，不虚构尺寸与递藏；其中 **3 件为「实物参照」**（引用版上乾坤同类文物照片：北平笺谱→`beiping-jianpu` 三图、十竹斋书画谱→`shizhuzhai-shuhuapu`、十竹斋笺谱→`shizhuzhai-jianpu`，可看多图并「在版上乾坤看全貌」）、**24 件为「实物示意」**（内联手绘 SVG，非照片）；⑤ 新建 `src/components/WorkPlate.jsx`：六种形制 `letter` 笺纸 / `book` 线装书 / `set` 函套与 `tibetan` 梵夹装（束带分列题签两侧不遮题字）/ `block` 雕版 / `print` 佛画·山水·书法 / `paper` 藏纸，全部内联 SVG 不引用外部图片，另导出 `WorkIcon` 供列表小图标；⑥ 新建 `src/components/WorkViewer.jsx`（v2.11 焦点管理修正：查看层按作品 index 换 key 重挂载，关闭 / Esc 后焦点借 `returnFocus` 回到触发它的那张作品卡）：`createPortal` 叠在人物侧滑面板之上，左侧图版（照片多图缩略切换 / SVG 示意）+ 图注标签「实物参照 / 实物示意」+ 藏品来源与「此处展示同类实物照片，非传承人本人作品照片」提示，右侧形制 / 工艺 / 作品条目 / 实物藏地（仅参照件）/ 释读 / 「在版上乾坤看全貌」链接；底部上一件 · 圆点 · 下一件，捕获阶段接管 ←/→ 翻件、Tab 焦点圈闭、Esc 只关查看层不连带关人物面板；⑦ `Inheritors.jsx` 详情代表作改为 `.work-chip` 可点卡片（缩略图或形制小图标 + 作品名 + 形制元信息 + 「看实物 →」），有实物的条目可点开，非实物条目（如「带徒授艺」「套色印刷探索」）保持纯文字；列表上方提示「点开作品卡，看实物图与形制说明」；⑧ `ui.js` 增补中英键：`draft.presetsLabel / draft.font.*`（lishu / xing / cao 及 note）、`carve.fontLoading`、`inheritors.worksHint / inheritors.workOpen`（更新 `inheritors.hint`、`tut.draft.p2` 六体）、`work.*`（kicker / close / by / form / craft / work / relicHolder / prev / next / relicRef / svgTag / relicNote / svgNote / toRelic）；`content.css` 新增 `work-chip / work-viewer / work-plate` 样式（查看层桌面居中浮层、移动端底部上滑，`html[lang=en]` 标签列加宽 98px）；`practice.css` 新增字样 chips、字体卡 2 行，≤640px 字体卡 3 列紧凑（说明小字隐藏）；⑨ `scripts/check-data.mjs` 新增校验：字体 6 种（字段、stack、分值）、字样 12 条（2–6 字 / 英文 4–6 字符）、`scoreDraft` 6 字体分值断言（宋 35 / 隶 32 / 楷 30 / 行 29 / 仿宋 28 / 草 27）、实物图录 27 件（`match` 必须存在于该人 `works`、`kind` 合法、`relicId` 必须存在于 relics、3 件参照 + 24 件示意）；总计 **2321 项**全过；⑩ CDP 无头 Edge 复核（`.workbuddy/shot10.mjs`、`shot10v.mjs`，0 报错）：隶 / 行 / 草 写样镜像 `matrix(-1,0,0,1,0,0)` 与得分 32 / 29 / 27，行 / 草 webfont `document.fonts.check` 为 true 且制版 Canvas 960×640 正确绘出镜像字形；查看层 5 件逐件翻看（参照 3 图 + SVG + 书 / 函套）、←/→、Esc 关层后焦点回到对应作品卡（Esc 回当前件、关闭按钮回触发件）、跳转版上乾坤 `#/relics?open=beiping-jianpu`；英文界面与 390×844 手机端无溢出；梵夹装题字完整可读。另注：进入四卷的金鱼转场约 5.75 s，结束时 `App.jsx` 以 `enterSeq` 换 `<main>` key 重放进场动效（整页子树重挂载），转场遮罩期间用户无法点击，属预期行为；自动化脚本须等 `.gf` 消失后再操作。
> - v2.10（2026-12-18）：**step-6「亲手一试」实践框架 + 选材 + 写样 + 制版四小步落地**。① 工序容器 `src/pages/Practice.jsx` + `src/context/WorkContext.jsx`（`useReducer`，状态 `{ step, material, draft, carve, print, total, grade, comment }`；动作 `SET_MATERIAL / SET_DRAFT / SET_CARVE / SET_PRINT / RESET_STEP / RESET_ALL / HYDRATE`；未完成前置不可跳步；顶部工序条 5 步：当前高亮、已完成 `--jade` 小勾、未解锁置灰并提示"先完成上一步"；每工序首次进入自动弹图文教程 `StepTutorial.jsx`（`localStorage['diaoban.tutorial.v1']` 记已读，可跳过 / Esc 关闭，可手动「工序要点」重开）；「重置本工序」两段式确认；「全部重来」清空全部；step 为 `print` 时暂为「下一步」汇总预览卡，不做持久化）；② 选材 `src/components/practice/MaterialStep.jsx`：原木 + 刨刀横向拖动（或键盘 ←/→、按钮「刨一刀」）刨过 ≥82% 后整段露木面，切片放大显示所选木料木纹（全部内联 SVG，无外部图片）；5 种木料属性条（硬度 / 纹理密度 / 耐印次数 / 常见用途）+ 干燥开关，确认写入 `{ wood, hardness, grainDensity, dried, score }`；未选木料时切片占位提示"选定木料后显示"；③ 写样 `DraftStep.jsx`：2–6 字校验（默认「雕版印刷」/ EN `PRINT`）、宋 / 楷 / 仿宋三字体、760 ms `rotateY` 翻面成镜像反字（背面 `.draft-face--back .draft-text { scaleX(-1) }` 使字迹本身为镜像）、反字提示气泡、未调整任何参数 −5 警告，写入 `{ text, font, mirrored: true, score }`；④ 制版 `CarveStep.jsx` + `src/utils/carveEngine.js`（共享 Canvas 逻辑 960×640，离屏多层合成：木面 / 凹坑底 / 字身 / 刻痕 / 辅助刻图，4px 格栅位图统计刻净率与误伤率）：上版拖动对正（实时偏差，>5% 提示，刷水 660 ms 湿润渐变压实）、刻版沿轮廓描线（未描段落虚线闪烁）、打空凿子宽 12–40px 可调 `destination-out` 擦空白 + 凿痕（完成后可「修版」+5）、拉线 4 版框 + (列数−1) 界行（单线失败可重拉）；刻刀半径 8–24px（默认 14）；撤销上一步；移动端「辅助刻」「辅助打空」自动演示；>4 分钟超时提示"刻版是慢功夫"并 −5；⑤ 版面几何 `src/utils/carveLayout.js`（竖排自上而下、列自右向左、2–3 字一列、先排阅读位置再整体左右镜像，纸样与版面共用坐标）；⑥ 评分 `src/utils/scoring.js`（`scoreMaterial / scoreDraft / carveBreakdown`；制版六项满分合计 110、`score = min(100, raw)`，超时另 −5）；⑦ 数据 `src/data/woods.js`（5 种木料基础分 95 / 93 / 88 / 85 / 72，干燥 +5 / 未处理 −10）；`src/utils/tutorial.js`；`src/styles/practice.css`；`src/i18n/ui.js` 中英同步新增 `practice.* / tut.* / mat.* / draft.* / carve.*`；`global.css` 的 reduced-motion 规则新增排除 `.practice-app`（翻转、刨木、刻刀等由用户触发的操作反馈保留原时长）；`scripts/check-data.mjs` 新增木料数据、7 条评分公式与 2–6 字版面几何断言；⑧ CDP 无头 Edge 复核（`.workbuddy/shot9.mjs` / `shot9b.mjs`）：梨 + 干燥 = 100、银杏 + 未处理 = 62、默认写样 = 30（−5 提示）、5 字宋 35 / 楷 30 / 仿宋 28、1 字拦截；制版认真刻 100（偏差 0.1% / 覆盖 99.5% / 刻净 100% / 误伤 1.7% / 修版 / 5 线全过），消极路径 45（未对正 20.3% / 未刻 / 未清 / 5 条短拉线）；中英双语桌面 1440×900 与 390×844 无溢出、教程弹层首次弹出且刷新不重弹、控制台 0 报错。
> - v2.9（2026-12-18）：**修复「减少动态效果」下金鱼转场一闪而过**。作者录屏反馈仍一闪而过；逐帧核对录屏（三次转场都只出现静态成品鱼 + 满格进度线，随即直接切到下一页）判断浏览器处于 `prefers-reduced-motion: reduce`。根因两条：① `global.css` 的 `@media (prefers-reduced-motion: reduce)` 对 `*, *::before, *::after` 统一 `animation-duration: 0.01ms !important`，把转场动画压成瞬时；② v2.8 的 `.gf--calm` 只显示成品静帧并 0.76 s 淡出，等于跳过了染红过程。修复：`global.css` 的全局时限排除 `.gf, .gf *`（并顺带排除 `.opening, .opening *`，让首页开场的宣纸蒙版淡出在减少动效下生效）；删除 `.gf--calm` 的静帧/去动画覆盖与 `gfCalmOut`，减少动效下完整播放同一条 5.75 s 进度时间线，仅把卡片缩放入场换成纯淡入 `gfSheetFade`（无位移、无缩放、无缩放弹出）；`GoldfishTransition.jsx` 统一 `DURATION = 5750`（删除 `CALM_DURATION = 760`），点击 / Esc / Enter / Space 跳过不变。CDP 模拟 reduce 复核：0.3 s 进度 6.5% / 空白纸 → 1.3 s 28.5% / 淡墨 → 1.8 s 墨稿 + 赭尾 → 2.3 s 红头起染 → 2.7 s 红至鱼身 → 3.1 s 68% / 整鱼染红 → 3.9 s 染红淡出 → 4.2 s 92% / 落回成品 → 4.9 s 框体轻隐 → 5.1 s 中心晕开露出下一页 → 5.55 s 下一页完整；实时 5.83 s 卸载，首页开场蒙版 700 ms 淡出恢复正常，手机 390×844 无溢出，正常模式不受影响，控制台 0 报错。
> - v2.8（2026-12-18）：**金鱼转场改为「跳转进度条」并延长观赏节奏**。作者反馈首版 2.3 s「一闪而过」，要求「作为一个网页跳转的进度条，金鱼从白慢慢染上红色，缓缓晕染开下个节目」：① 新增整鱼朱砂「染版」`public/images/transition/goldfish-dye.webp`（1400×900，62 KB，由墨/赭/朱三版联合轮廓生成的朱砂水色鱼，头深尾浅、保留笔触浓淡），仅用于染红阶段、随后淡出，成品仍为作者认可的墨身·朱头·赭尾；② `GoldfishTransition.jsx` 时长 2.3 s → **5.75 s**：淡墨起稿（0.23 s 起，自鱼身中部晕开）→ 赭石染尾（1.32 s 起）→ 朱砂自鱼头缓缓染遍整鱼（2.10 s 起，1.65 s 晕开；3.78 s 起 0.68 s 淡出、落回成品）→ 框体轻隐（4.56 s）→ 蒙层自中心软边晕开露出下一页（4.86 s 起 0.86 s，顶部进度条 4.56 s 走满并随框体淡去）；③ 各层改用 `radial-gradient` 软遮罩 + `@property --gf-bloom`（百分比）逐版晕开，新增慢速缓动 `--gf-ease: cubic-bezier(0.33, 0.08, 0.28, 1)`；收尾用 `@property --gf-open`（vmax）驱赶圆形透明孔外扩，蒙层先透明再由中心晕开、露出目标页；④ 新增顶部 3px 朱砂渐变进度条 `.gf__progress`；⑤ 跳过（点击 / Esc / Enter / Space）与 `prefers-reduced-motion` 保留（成品静帧 + 进度满格，0.76 s 淡出）；⑥ `transition.css`、`GoldfishTransition.jsx` 更新，`design.md` 3.4.7 / A.6 同步。CDP 定格复核：0.3 s 空白纸 → 0.7 s 淡墨 → 1.7 s 墨稿 → 2.6 s 红已染至鱼身 → 3.3 s 全鱼染红 → 4.2 s 落回成品 → 5.2 s 中心晕开 → 5.5 s 下一页完整露出；桌面 1440×900 / 手机 390×844 实时走完 5.75 s 正常卸载，跳过即时生效，reduced 静帧正常，控制台 0 报错。
> - v2.7（2026-12-18）：**守艺之人·传承人照片与代表作落地 + 文案/转场定稿**。① 14 位传承人中 **11 位补入可公开引用的本人或本人工作场景报道照片**（统一裁 600×600 方图 WebP，存 `public/images/inheritors/<id>.webp`，单张 24–86 KB）：陈义时、陈美琦（扬州网 2021-10-17，张卓君 摄）、马力（中国新闻网 2015-08-20，张斌 摄）、黄小建（腾讯新闻 2024-11-05）、夏吾他（青海新闻网 2024-06-30，受访者供图）、夏吾李加（青海日报 2023-12-13，王伟才 摄）、马萌青（搜狐）、邓清之（现代快报 2023-06-15）、彭措泽仁与拥措（中国非物质文化遗产网专题，韩斌、陈默 摄）、泽培（新华社，詹彦 摄）；照片源网站配图均属课程教学合理使用，详情页图注逐张署名并标"仅作课程教学引用"；② 邹荧生、西绕彭措、多吉登次 3 位暂无可靠本人照片，保留 `PersonPortrait` 手绘示意并注"示意形象（手绘 SVG），非本人照片"（邹荧生仅检索到无面部的手部特写，未采用）；③ `PersonImage.jsx` 统一取图（有 `photo` 用照片、无则回退手绘），`inheritors.js` 每位新增 `photo: { src, credit } | null`；`sources.js` 新增 `yznews` / `qqnews` / `qhnews` / `qhrb` / `xdkb` / `sohu` / `fjysg` 7 条（共 20 条）；④ **代表作联网核实**：`works` 改为「；」分条的完整清单（英文 "; "），卡片显示前 2 项 + 省略号、详情逐条列出；无可靠代表作者 `works` 留空，详情显示"公开报道未列具体代表作品。"（不编造）：陈义时《北平笺谱》《绿杨笺谱》《里堂道听录》《唐诗三百首》《四明丛书》；马力巨型《兰亭集序》雕版与流程复原；邹荧生《幼学故事琼林》《三字经》《增广贤文》《邹氏族谱》；黄小建《十竹斋书画谱》《十竹斋笺谱》《湖山胜概》《唐女郎鱼玄机诗》；夏吾他塔尔寺《嘉木样活佛作品全集》、格得寺《洛桑成勒作品集》；马萌青《西源录》《上善栖霞》《玄奘法师译经图》等；彭措泽仁刻版 5000 余张 / 《格萨尔》史诗 500 余块；拥措德格藏纸；泽培《丹珠尔》六函 2000 余块；⑤ `check-data.mjs` 新增 `works` 中英条目数一致与 `photo.src` 文件存在性校验（1660 项全过，真实照片 11 / 手绘示意 3）；⑥ 同时收录本轮早前确认的文案定稿（首页标语「一刀一刻，印见千年。」、四卷导语与卡片描述换新标语、删除各页 meta 小字与首页 intro）、首页题名缩入留白、页页转场（四卷进金鱼三版套色转场、其余轻进场 `pageRise`）、`prefers-reduced-motion` 下墨晕开场淡入与金鱼成品淡出。
> - v2.6（2026-12-18）：**step-5「守艺之人」落地**。① 页首 + 顶部 7 项 sticky 分组跳转导航（点击平滑滚动到组、随滚动高亮当前组、移动端横滑）；② 按 A.3 顺序呈现 7 个项目组：项目编号（Ⅷ-78 / Ⅷ-79 / Ⅷ-80）+ 项目名 + 申报地 / 批次 chips + 在列人数，组内人物卡，组末一行「备注」小字（市级 / 县级 / 州级 / 代际传人只在 note，不作主档）；③ 14 张人物卡（国家级 7 / 省级 7）：左统一手绘 SVG 木刻风半身剪影（`PersonPortrait.jsx`，三种版式轮换，`aria-hidden`，不描摹特定人、不用任何真实照片）+ 右姓名 / 级别标签（文字直接读 `person.level`：国家级墨色实底、省级描边，均带文字）/ 单位 / 生年；④ 人物详情写入 `?open=<id>`（可直开），首句固定「×××，〈项目名〉代表性传承人（国家级 / 省级），项目：……」（英文 `Name, national-level representative inheritor of … · Programme: …`），字段：生年、级别（省级注明省份，如「江苏省级」）、项目与批次（含名录序号 `listing`，如有）、单位 / 地区、技艺特点、代表作品、口述摘录（`quote` 为空不渲染，现 14 位均无可靠公开引语、不编造）、资料来源；图下注「示意形象（手绘 SVG），非本人照片」；⑤ 多吉登次不写生死状态；⑥ 动效 480 ms `--ease-soft` 错峰浮现，`prefers-reduced-motion` 时直接显示。同步 3.3、十四、step-5 验收；`ui.js` 删除占位 `inheritors.note`。
> - v2.5（2026-12-18）：**10 件文物全部换上实物照片**（不再使用任何示意图）。最后 7 件经联网检索逐张溯源并下载：① 金刚经 868 —— 大英图书馆 Flickr Commons（Or.8210/P.2，No known copyright restrictions）；② 开宝藏 —— 高平市人民政府网《高平市博物馆馆藏文物精赏》（图源高平市博物馆，原右下"高平文物"水印已用纸边纹理遮盖）；③ 资福寺金刚经 1340 —— 中国新闻网 2012-12-04 报道书影；④ 十竹斋书画谱 —— 大都会艺术博物馆 Open Access（object 63366，CC0）；⑤ 十竹斋笺谱 —— 书格《十竹斋笺谱初集》荣宝斋民国二十三年刊本鹤与蝶笺两开；⑥ 金陵刻经处经版 —— 新华网 2022-04-22 报道（李博 摄）；⑦ 德格印经院雕版 —— 新华网 2021-10-15 报道（张可凡 摄）。统一处理为 **1200×900（4:3）WebP**（`scripts`外的 `.workbuddy/process_relic_photos.py`：取图像四边中位色补边到 4:3，不裁不拉伸；经折装 / 长卷保持全貌）；`relics.js` 7 条改 `isIllustration:false` + 新 `imageCredit`（中英，含来源与授权性质）、`sources.js` 新增 `british-library` / `met-open-access` / `xinhua` / `gaoping-gov` / `chinanews`（`image` 类）；`check-data.mjs` 断言改为实物 10 / 示意 0；`ui.js` 文案由"含示意图"改为"实物图版 · 来源逐一标注"。媒体与政府网站配图（新华网 2 张、高平政府网 1 张、中新网 1 张）版权归原发布方，本站仅课程教学引用并逐张署名，来源列表（`sources.js` 的 `note`）注明"如权利人异议即删除替换"。3.3、十四、A.4、A.5、A.6 同步；`public/images/illustrations/placeholder.svg` 仅留作图片加载失败 / 无图时的兜底占位，无条目引用。
> - v2.4（2026-12-18）：step-4 落地「千年雕版」时间轴与「版上乾坤」文物图鉴，均为 **L2 列表 + L3 详情** 的 URL 可分享形态：① 时间轴当前节点写入 `?era=<id>`，8 节点横排（≤900px 改纵向），点击右侧滑出 / 底部上滑详情（大事、代表作、刻书中心、相关文物、来源）；② 文物当前条目写入 `?open=<id>`，10 件卡片网格（3 / 2 / 1 列）点击弹层；有补充图版的康熙字典、北平笺谱可在弹层内切换（主图 + 缩略图），实物图在弹层顶部放大虚化作衬底（`relic-detail__backdrop`，复用同一 URL）；③ 时间轴「相关文物」↔ 文物「所属时代」可互相跳转；④ 共用 `SlidePanel.jsx`（Esc / 遮罩 / 关闭按钮、焦点陷阱、关闭后归还焦点、锁定页面滚动、退场保留内容）；图片 `onError` 降级为斜纹色块 + 文字，不出现破图图标。
> - v2.3（2026-12-18）：① **首页首屏改用 AI 手绘水墨背景画**——《晾纸场》水墨长卷（晾纸架、刻工、远山；`public/images/backdrop/home-scene.webp`，1536×940，167 KB）。起因：把经版实拍照片正片叠底当底纹，作者反馈"太丑、像砖头"，点名要《千年调》那种整幅手绘场景。画面只铺首页首屏（`cover`、底对齐；≤960px 改为整幅按宽铺在页脚，手机上抬到底栏上方）；裁去平台自带"AI生成"水印并把纸色校到 `--paper-100`，按"AI 生成示意"标注。② **开场改为整屏墨晕开场**（`OpeningBloom.jsx` 取代 `OpeningCanvas.jsx`）：宣纸蒙版 → 墨滴坠下 → 墨晕向四周洞开露出背景画 → 题名逐字出墨，约 1.9 s，可跳过 / Esc，减少动态效果时直接不挂载。③ 首页与「亲手一试」不再用经版照片底纹，`woodblock-ink.webp` 已删除；首页底只留素纸，「亲手一试」改用版框界行纹。④ 3.3、3.4.5、3.4.8、A.6 及 step-3 验收同步。
> - v2.2（2026-12-18，试验未留）：曾把作者自摄的《龙藏》经版照片透视校正、墨色双色调后正片叠底作首页 /「亲手一试」底纹（`backdrop__photo`）。经作者看图否决，v2.3 起弃用并删除该文件。
> - v2.1（2026-12-18）：新增 **3.4.8「页页有底」**——参考 CGTN《千年调》每屏封面与古物页均铺暗纹 / 主题背景画（而非纯色底）的做法，六个页面各设一层低对比背景（内联 SVG 暗纹为主，文物详情页用该件实物图虚化作背景画），零额外请求、不压正文对比度；第十三节补记馆藏机构著录来源；step-2 内容数据层（history / relics / inheritors / sources + 自检脚本）落地。
> - v2.0（2026-12-18）：① **字体升级为古风自托管字库**（马善政毛笔楷书标题 + 霞鹜文楷正文；英文 Cormorant Garamond 斜体 + EB Garamond），全部 OFL 开源、unicode-range 分片按需加载，见 3.4.2；② **新增中 / EN 双语**：顶部「中 / EN」切换、偏好持久化、`html[lang]` 切换字族与排版，界面文案与全部内容数据按 `{ zh, en }` 双语维护，英文视觉仿参考站点《千年调》，新增 3.5 双语策略（含术语对照表）；③ 新增功能 M12、验收 V11；从「不做清单」移除多语言。
> - v1.9（2026-12-15）：作者署名定为 **liya**；文物 10 件 / 传承人 7 组 14 位定稿；公版实物图落地——Wikimedia 下载服务器在本机与作者网络均不可达，改用**国内可直连的书格（shuge.org）公共领域扫描**，已下载并压好 7 张 WebP（康熙字典 3 页、北平笺谱 3 页、龙藏经版自摄 1 张），见新增附录 A.6。
> - v1.8（2026-12-15）：① 级别称谓定为"**省级**"（对标"国家级"，不再用"省部级"）；② 图片策略改为**公版实物图优先**：在 Wikimedia Commons 逐张核查许可，10 件文物中 6 件有 PD/CC 实物图（金刚经、十竹斋书画谱、十竹斋笺谱、康熙字典、龙藏、德格印经院），另得扬州雕版版片、金陵刻经处、开封木版年画等实物图；新增待下载清单（A.5）。
> - v1.7（2026-12-15）：守艺之人改为**按独立项目分组**呈现（Ⅷ-78 扬州 / 连城 / 杭州 / 同仁、Ⅷ-79 金陵刻经、Ⅷ-80 德格 / 波罗古泽，共 7 个组），每组分别列**国家级**与**省级**传承人并在人物介绍中写明级别；主档由 7 位扩为 **14 位（7 国家级 + 7 省级）**，市级（张永林、黄捷成）等仅作组内小字。同步改 M4、V3、A.3、A.4、A.5。
> - v1.6（2026-12-15）：补全传承人清单——由 5 位（3 国家级 + 2 省级）改为 **7 位国家级**，补入黄小建（杭州，Ⅷ-78）、夏吾他（青海同仁，Ⅷ-78）、多吉登次（西藏波罗古泽，Ⅷ-80）、泽培（西藏波罗古泽，Ⅷ-80）；更正原稿"仅 3 位国家级"的局限性（雕版类国家级非遗分 Ⅷ-78 / Ⅷ-79 / Ⅷ-80 三个项目编号，另有 Ⅷ-77 木版水印）。省级传人陈美琦、邓清之等降为附注，不占主档。
> - v1.5（2026-12-15）：内容核实并新增「附录 A 内容清单（核实版）」——8 个时间节点、10 件文物、传承人的具体条目与出处；更正广陵刻印社年份（1958 筹建 / 1960 成立）、大英图书馆名称。
> - v1.4（2026-12-15）：3.4.7 增记后期可选「金鱼木版水印」转场构想（Canvas/SVG 原创分版套色，非 Must），附版权取舍说明。
> - v1.3（2026-12-15）：精简栏目——取消「田野记录」独立板块，恢复为四大板块；作者实地拍摄照片不再上站，仅作为内容依据存档于 `references/`。
> - v1.2（2026-12-15）：据中国国家版本馆实地考察（2026-12-11，作者自摄）修订「制版」环节为四步（上版 → 刻版 → 打空 → 拉线）；文物图鉴增至 10 件。
> - v1.1（2026-12-04）：新增 3.4 视觉规范，参考 CGTN《千年调》确立色彩、排版、动效与开场方案。
> - v1.0（2026-12-04）：初稿。

---

## 一、项目背景

### 1.1 为什么做这个

雕版印刷是中国出版的起点，2009 年入选联合国教科文组织《人类非物质文化遗产代表作名录》。但它在公众认知里长期处于"知识碎片化"状态：知道"四大发明"，却说不清一块版是怎么刻出来的；见过古籍书影，却分不清版框、界行、鱼尾。

现有非遗数字平台普遍存在两个问题：

| 问题 | 表现 |
|---|---|
| 只"看"不"做" | 图文陈列为主，用户是被动浏览者，看完即忘 |
| 视觉陈旧 | 卡片墙 + 灰白底色，缺少当代数字媒介应有的叙事节奏 |

本项目试图回答一个问题：**能不能让一个人在一小时内，既读懂雕版的历史脉络，又亲手"刻"出一块版、"印"出一张纸？**

### 1.2 选题与课程的关联

本项目不是"用 AI 做一个非遗网站"这么简单。它有三层 AI 参与：

1. **开发过程**：全程使用 AI 辅助开发（Vibe Coding），流程本身就是课程内容；
2. **功能内核**：AI 扮演"师傅"角色，依据用户在四个实践模块中的操作数据给出个性化点评；
3. **方法论**：把"只能口传身授"的手工经验，转化为可量化、可反馈的数据指标——这是 AI 介入传统技艺传承的一种可能路径。

### 1.3 竞品调研

| 参考对象 | 借鉴点 | 我们要改进的 |
|---|---|---|
| 剪纸模拟器（2026.anji.work/69/jz/） | 左图形库 + 中画布 + 右参数面板 + 底部工具栏的三区布局；分步操作流程感；展开预览；撤销/重置；导出 PNG；独立的使用教程弹层 | 我们把它从"单工具"扩展为"四段连续工序"，并加入操作质量评分 |
| 剪纸非遗实践平台（fyjyai.com） | 档案式卡片组织；分类标签（影像记录/实地照片/扫描原作）；来源与时长标注；原图可放大 | 视觉上加入动态叙事：滚动刻痕、墨晕、朱印，摆脱静态卡片墙 |

调研结论：**第一版不做大而全的数字博物馆，只做"一条清晰的叙事线 + 四个能上手的小工具 + 一个 AI 师傅"**。

---

## 二、目标用户与核心场景

### 2.1 目标用户

| 用户 | 需求 |
|---|---|
| 主用户：出版 / 中文 / 历史专业本科生与研究生 | 需要准确、有出处的雕版知识，用于课程作业与论文背景写作 |
| 次用户：中小学研学团体与非遗体验课参与者 | 需要简单、好玩、能出成果的动手体验 |
| 教师 / 讲解员 | 需要一个可投屏演示、可控制节奏的教学辅助工具 |

### 2.2 核心场景

**场景 A（学习）**：研究生写论文需要说明"雕版的工艺流程"，打开网站「千年雕版」板块，沿时间轴找到宋代，展开「开宝藏」条目，复制其中的关键数据与出处。

**场景 B（体验）**：研学学生进入「亲手一试」，依次完成选材、写样、雕刻、印刷，得到一张自己"印"出的作品图和一段师傅点评。

**场景 C（演示）**：教师在课堂上投屏，从首页逐层点击进入雕版模拟器，现场演示"阳文反字"的原理。

---

## 三、产品形态与技术栈

### 3.1 产品形态

**单页应用（SPA）型的多层互动网站**，桌面与移动端自适应。

选择理由：实践模块依赖 Canvas 实时交互，纯静态多页 HTML 难以共享状态（例如：选材结果要传给写样、雕刻、印刷）；SPA 用统一状态管理可以做到"四步流水线"。

### 3.2 技术栈

| 层次 | 选型 | 理由 |
|---|---|---|
| 构建工具 | Vite 5 | 冷启动快、打包体积小、配置简单 |
| 框架 | React 18（**JavaScript，不用 TypeScript**） | 组件化利于四个交互模块复用；不用 TS 是为了降低构建失败风险，一个月周期内稳妥优先 |
| 路由 | react-router-dom v6，**HashRouter** | GitHub Pages 是静态托管，用 hash 路由可彻底避免刷新 404，无需额外配置 |
| 样式 | 原生 CSS + CSS 变量（设计令牌） | 不引入 Tailwind/UI 库，避免体积与配置负担，样式完全可控 |
| 动画 | CSS Animation + IntersectionObserver 为主；framer-motion 仅用于页面切换与列表出入场 | 兼顾"动态设计感"与打包体积（2 Mbps 带宽下，每 100 KB 约需 0.4 秒） |
| 图形 | 全部手绘 SVG + Canvas | 见 3.3 图片策略 |
| 状态 | React Context + useReducer | 四个模块共享"作品状态"，无需 Redux |
| 持久化 | localStorage | 保存进行中的作品，刷新不丢 |
| 后端 | Node.js + Express（极简，单文件） | 只做两件事：代理 DeepSeek 接口、限流 |
| AI | DeepSeek API（deepseek-chat） | 国内可直连、成本极低（约 ¥1/百万 tokens） |
| 部署 | GitHub Pages（主仓库演示）+ 华为云 Flexus（Nginx + Node） | 详见第九节 |

### 3.3 图片策略（v2.12：10 件文物、14 位传承人、27 件代表作全部为真实照片并逐张标注来源；全站无手绘示意）

**原则**：能拿到**公有领域 / 开放许可 / 可署名引用**的**实物图 / 报道照片**就用实拍，拿不到（或授权不明）的条目才退回手绘 SVG / AI 示意图并如实标注。**现状（v2.12）：10 件文物均为实物照片、示意图 0 件；14 位传承人全部为真实照片（`public/images/inheritors/`，600×600 方图 WebP），其中 13 位为可确认本人的报道照片，多吉登次未检索到本人公开照片，改用展陈资料图并在 `photo.credit` 如实注明；27 件代表作全部为真实照片（`public/images/works/`，24 张 WebP）= 3 件引用版上乾坤文物照片的「实物参照」+ 24 件 `workPhotos.js` 实拍照片（6 件 `ref:false` 本作品 / 同书实物 + 18 件 `ref:true` 同类参照），手绘 SVG 例题组件 `WorkPlate.jsx` 已删除**。`placeholder.svg` 仅作加载失败兜底，无条目引用；`PersonPortrait.jsx` 仅作人物图加载失败兜底，无条目引用。

| 来源 | 用在哪 | 标注方式 |
|---|---|---|
| **公版 / 开放许可实物图** | 金刚经 868（大英图书馆 Flickr Commons，No known copyright restrictions）、十竹斋书画谱（大都会艺术博物馆 Open Access，CC0）、十竹斋笺谱（书格，荣宝斋民国刊本）、康熙字典（书格，清内府刊本）、北平笺谱（书格，民国刊本） | 逐张写明版本 / 页面 + "来源：xxx"，并标授权性质（公共领域 / CC0 / No known copyright restrictions） |
| **作者自摄** | 《龙藏》经版（`references/国家版本馆/05-实物-清代大藏经雕版.jpg`） | "作者 liya 摄于中国国家版本馆，2026-12-11" |
| **媒体 / 网站报道照片（课程教学引用）** | 文物：开宝藏（高平市人民政府网，图源高平市博物馆）、资福寺金刚经 1340（中国新闻网 2012-12-04 报道）、金陵刻经处经版（新华网 2022-04-22，李博 摄）、德格印经院雕版（新华网 2021-10-15，张可凡 摄）；**传承人照片 11 张**：陈义时、陈美琦（扬州网 2021-10-17，张卓君 摄）、马力（中国新闻网 2015-08-20，张斌 摄）、黄小建（腾讯新闻 2024-11-05）、夏吾他（青海新闻网 2024-06-30，受访者供图）、夏吾李加（青海日报 2023-12-13，王伟才 摄）、马萌青（搜狐）、邓清之（现代快报 2023-06-15）、彭措泽仁、拥措（中国非物质文化遗产网专题，韩斌、陈默 摄）、泽培（新华社，詹彦 摄） | 逐张写"来源：媒体 / 网站名 + 报道标题 + 摄影记者"；人物详情图注另加"仅作课程教学引用"；`sources.js` 的 `note`（About 页共用）注明"仅作课程教学引用，版权归原发布方 / 新华社；如权利人提出异议即删除替换" |
| **传承人本人报道照片（14 位，v2.12）** | 陈义时、陈美琦（扬州网 2021-10-17，张卓君 摄）、马力（中国新闻网 2015-08-20，张斌 摄）、邹荧生（台海网转载中新网 2016-08-02，张斌 摄）、黄小建（腾讯新闻 2024-11-05）、夏吾他（青海新闻网 2024-06-30，受访者供图）、夏吾李加（青海日报 2023-12-13，王伟才 摄）、马萌青（搜狐）、邓清之（现代快报 2023-06-15）、彭措泽仁、拥措（中国非物质文化遗产网专题，韩斌、陈默 摄）、西绕彭措（百科TA说 · 地道风物 2019-12-23）、泽培（新华社，詹彦 摄） | 人物图注与详情写明"来源：媒体 / 网站 + 报道标题 + 摄影记者"；仅作课程教学引用 |
| **传承人资料图（非本人，1 位）** | 多吉登次（波罗古泽刻版制作技艺展陈资料图，搜狐号 2025-09-16；未检索到本人公开照片） | `photo.credit` 如实写明"资料图：……展陈（未检索到本人公开照片）"，不冒充本人照片 |
| **代表作真实照片（27 件，v2.12）** | 3 件引用版上乾坤文物照片（`relicId`，标「实物参照」）+ 24 件 `src/data/workPhotos.js` 实拍照片（6 件本作品 / 同书实物 `ref:false`，18 件同类实物 / 同书他版参照 `ref:true`；来源：沐版社公众号、孔夫子旧书网书影 / 拍品图、中国宁波网、闽西新闻网（马力《兰亭集序》雕版）、中国新闻网（《湖山胜概》复刻印版）、网易号、拍好书、中国收藏热线、大报恩寺遗址景区公众号、搜狐 / 网易号、中国西藏网、封面新闻、微博、华夏收藏网、工人日报） | 查看器按 `ref` 显示「实物照片 / 同类实物参照」标签，照片下写 `credit`（来源 + 文章 + 日期），右栏「配图内容」写 `depict`（这张照片实际拍的是什么，含"现代排印非原书"等如实说明）；参照件另注"此处为同类实物 / 同书他版照片，非传承人本人作品照片" |
| **AI 生成插画 / 手绘 SVG** | 版式示意、工具与工序示意、**首页首屏背景画《晾纸场》**（`public/images/backdrop/home-scene.webp`，v2.3，见 A.6）、**金鱼转场三色版**（v2.6，AI 生成国画写意金鱼拆版）；守艺之人已无手绘人物形象 | 背景画："AI 生成示意插画"（关于页 AI 声明 + 图注）；金鱼转场按 3.4.7 说明；人物与代表作不再出现 SVG 示意 |

具体做法：

1. **文物实物图 10 件（共 14 张，含补充图版）**：统一 WebP，卡片主图一律 **1200×900（4:3）**，单张 22–283 KB，14 张合计约 1.15 MB，存于 `public/images/relics/`；源图与处理脚本见附录 A.6；
2. **代表作照片（v2.12）**：统一 WebP，存 `public/images/works/`（24 张），查看器以 `object-fit: contain` 展示全图（不裁主体）；源图较小的（如马力《兰亭集序》雕版 600×454，带「闽西新闻网」水印）保留原水印并在 `credit` 写明来源；
3. **长卷 / 经折装不裁切**：源图比例非 4:3 的（金刚经、开宝藏、资福寺本），取图像四边像素中位色作补边底色，等比缩放居中贴入 1200×900 画布（`object-fit: cover` 卡片与 `contain` 详情都不再二次裁切主体）；不足 1200 宽的小图（资福寺本 561×374）只放大 1.6× 以内，避免糊；
3. **署名与水印**：`imageCredit` 中英双语逐张写明"版本 / 页面｜来源：机构 + 授权"；高平政府网原图右下"公众号：高平文物"水印已用左侧纸边纹理以 `remove_watermark_patch` 羽化覆盖；新华网图片保留原有新华社水印并在署名中写明摄影记者；
4. **版式结构讲解**：纯手绘 SVG，可点击、可标注（不改）；
5. **工具与工序示意**（刻刀、鬃刷、擦子、制版四步动作）：手绘 SVG 线性插画（不改）；
6. **体积控制**：文物图一律 WebP（q84），单张 ≤300 KB，14 张合计约 1.15 MB（卡片与缩略图 `loading="lazy"`）；首页背景画 1536×940、167 KB（WebP，q82），全站首屏只多这 1 个图片请求。

> **网络可达性说明（2026-12-18 实测）**：本机环境下 `commons.wikimedia.org` / `upload.wikimedia.org` / `archive.org` 与各类图片代理均不可达，`live.staticflickr.com`（需带 `Referer: https://www.flickr.com/` 与浏览器 UA）、大都会 API（`collection/v1.1`，v1 已下线 410）、克利夫兰开放获取 API、书格 WordPress REST、新华网 / 中新网 / 高平政府网图片可直连。后续若网络变化可再补更高分辨率版本，只需替换文件并保持 1200×900 4:3。

> 许可说明：书格为公共领域数字图书馆，声明"不会在已发布书籍资源上声明新的版权，鼓励自由再加工、再创造、再发布"，仅建议保留来源链接。站内图注写清"来源：书格（shuge.org）"，合规且诚实。媒体 / 政府网站配图不属于开放许可，本站按《著作权法》课堂教学合理使用范畴仅用于课程作业展示、非商业用途并逐张署名，来源页公开声明并接受权利人异议。

---

### 3.4 视觉规范（v1.1 新增）

**参考来源**：CGTN《千年调·宋代山水花鸟》数字特展（2023）。其"古色古香 + 影像化开场"的质感与雕版气质高度契合，作为本项目的主要视觉参考。

值得注意的一点：该项目技术说明中明确提到，为兼顾加载速度与视觉冲击，**开场动画采用"底层嵌入三维特效视频"的方式，而非实时 3D 渲染**。这说明"用预渲染视频做开场"是成熟的专业选择，而非取巧。

#### 3.4.1 色彩

整体原则：**只用墨、纸、朱三方颜色，木色作过渡，青灰作极少量点缀。** 不出现高饱和度色块。

| 令牌 | 色值 | 用途 |
|---|---|---|
| `--ink-900` | `#1A1714` | 主文字、刻痕、深色底 |
| `--ink-700` | `#3A342C` | 次级标题、边框 |
| `--ink-500` | `#6B6155` | 辅助文字 |
| `--paper-100` | `#F2EADA` | 页面底色（宣纸） |
| `--paper-200` | `#E4D8C0` | 卡片底、分区背景 |
| `--paper-300` | `#D2C3A6` | 旧绢色，用于分隔与阴影 |
| `--cinnabar` | `#A83A2C` | 印章、强调、当前项标记（全站仅此一处亮色） |
| `--wood` | `#7A5638` | 木版、木纹、实践模块主色 |
| `--jade` | `#4E6B62` | 青灰，仅用于"已完成"状态 |

配色约束：`--cinnabar` 在一屏内出现不超过 2 处，否则"古"味会散。

#### 3.4.2 字体与排版（v2.0：改为古风自托管字库）

**为什么换字体**：v1.9 用的是系统宋体 / 雅黑，在 Windows 上会落到 SimSun 与微软雅黑，像 Word 文档，缺少"古意"。v2.0 改用四款 **OFL 开源字体自托管**，全部本地打包，不依赖任何外部 CDN。

| 用途 | 中文字体 | 英文字体 |
|---|---|---|
| 标题（竖排大标题、板块题名、页脚站名） | **马善政毛笔楷书**（Ma Shan Zheng，手写楷书，有笔锋） | **Cormorant Garamond** 600 斜体（对照《千年调》英文标题） |
| 正文与界面（导航、按钮、正文、注记） | **霞鹜文楷 屏幕版**（LXGW WenKai Screen，楷体书卷气、屏幕可读） | **EB Garamond**（古典衬线，长文耐读） |
| 回退 | `Kaiti SC` / `STKaiti` / `KaiTi` / `Songti SC` | `Georgia` / `Times New Roman` |

**加载策略（2 Mbps 下的取舍）**：

- 三款中文字库均按 **`unicode-range` 分片**（马善政 186 片、霞鹜文楷 GB 屏幕版 97 片），浏览器**只下载页面实际用到的字**所在的分片，每片约 20–90 KB；英文只加载 latin 子集（每款约 23 KB）。
- `font-display: swap`，先用回退字体顶上，字库到了再换，不白屏。
- 全部通过 npm 包（`@fontsource/*`、`lxgw-wenkai-screen-webfont`）引入，构建进站点自身，**国内访问不依赖 Google Fonts**。
- **v2.11 实践模块专用字体**（自托管 OFL，仅写样与制版使用）：行书 `@fontsource/zhi-mang-xing`（Zhi Mang Xing，志莽行书）、草书 `@fontsource/liu-jian-mao-cao`（Liu Jian Mao Cao，刘建毛草），均为 400 单字重、unicode-range 分片；隶书不入库，用系统字体栈回退。界面字体表仍为上表四款，两者互不影响。
- 中文标题不用合成粗体（马善政只有 400 一档），避免笔锋糊成一团；英文标题统一斜体、加粗 600。

| 项目 | 规则 |
|---|---|
| 竖排 | `writing-mode: vertical-rl`，**仅用于首页首屏与四大板块封面标题**；正文一律横排，保证可读性；**英文界面下标题改横排斜体** |
| 字号阶梯（中文·桌面） | 56 / 32 / 20 / 15 / 13 px |
| 字号阶梯（中文·移动） | 36 / 26 / 17 / 14 / 13 px |
| 字号阶梯（英文·桌面） | 64 / 40 / 22 / 16 / 13 px（衬线拉丁字显小，整体略放大） |
| 字号阶梯（英文·移动） | 40 / 29 / 19 / 15 / 13 px |
| 字距 | 中文标题 `0.08em`、正文 `0.02em`；英文标题 `0.01em`、导航大写 `0.16em` |
| 行高 | 中文正文 `1.85`；英文正文 `1.72` |

> 体积实测（step-1 构建）：`dist/` 14 MB（含全部字体分片）；首屏 CSS 约 95 KB gzip、JS 约 58 KB gzip；单页首次实际下载的字片以浏览器统计为准，验收 V9 仍按 2 Mbps 模拟核查。

#### 3.4.3 质感手段（四项零成本）

1. **纸纹**：SVG `feTurbulence` 生成噪点，全站统一叠加 `opacity: 0.04`；
2. **墨晕**：径向渐变 + 轻微模糊，用于卡片 hover 与按钮按下；
3. **木纹**：手绘 SVG 路径 + 极缓慢的位移动画，用于实践模块的版片；
4. **朱印**：页脚与成果页固定一枚方形印章（`雕版` 二字，反白），作为全站唯一的强色点。

#### 3.4.4 动效节奏

| 项目 | 取值 |
|---|---|
| 入场 | 600–900 ms |
| Hover / 状态切换 | 240 ms |
| 页面切换 | 480 ms |
| 缓动曲线 | `--ease-soft: cubic-bezier(0.22, 1, 0.36, 1)` |

**原则：宁可慢半拍，不要"弹"。** 全站不使用 spring / bounce 类弹性动画——弹跳是现代 App 的语言，不是雕版的语言。落笔、压印、揭纸都是"有重量"的动作，动效要跟着这个重量走。

#### 3.4.5 开场设计（首页第一屏，v2.3 改版）

**现行：整屏墨晕开场 + AI 水墨背景画**（`src/components/OpeningBloom.jsx`，取代原右侧 Canvas 版片动画 `OpeningCanvas.jsx`）

1. 首屏先盖一层宣纸色蒙版（`#f2eada`），一粒墨滴带一道拖尾自上方坠下（约 0.55 s，v2.17 放大并加墨尾）；
2. 墨滴落纸的一瞬，先荡开一圈细小溅墨环，再以落点为心、墨晕向四周散开——用 Canvas `destination-out` 的径向渐变把蒙版"洞开"（几个错位圆叠出略不规则的边），洞口沿边补一圈加宽的湿墨（从 0.72R 起晕），随散开淡去；
3. 约 1.43 s 时题名开始逐字出墨（中文竖排逐字 / 英文整句斜体），文案随后淡入；约 3.4 s 全部结束、蒙版卸载，背景画（晾纸架、刻工、远山）完全露出（v2.17 自 1.9 s 延长，落墨与晕开更从容、更明显）。
4. 可点右上角「跳过开场」或按 Esc 立即到终帧；无 Canvas 的极旧浏览器直接露出、不阻塞。窄屏（≤960px）下墨晕落点移到页脚背景画中心（`cy = h * 0.8`）。
5. **减少动效（`prefers-reduced-motion: reduce`，v2.19 改）**：不播墨滴坠落与扩散，也**不摆静态墨团**（v2.18 曾用 CSS 径向渐变画一团静态墨痕，作者评为「像糊了一团东西」，v2.19 删除）；只留宣纸色蒙版约 1 s 淡出（`openingCalm`：0–18% 保持、随后淡到 0），题名 0.34 s 出墨，纯透明度变化、无位移 / 缩放。若系统关闭了动画效果（Windows「动画效果」关时 Edge / Chrome 会报告 reduce），首屏右上角另给「播放完整墨晕」按钮，用户主动点击后写入 `localStorage['diaoban.motion.v1']='full'` 与 `<html data-motion="full">`，立即重播完整 3.4 s 墨晕，其余转场 / 进场动效同步恢复完整版（仅影响本站，不改系统设置；CSS 的 `@media (prefers-reduced-motion: reduce)` 降级规则以 `html:not([data-motion="full"])` 让路）。

**为什么改成整屏**：v2.3 起首页是一整幅手绘背景画（见 3.4.8），原"右侧小画布"的版片动画会与背景画打架；整屏墨晕刚好承担《千年调》那种"视频导入"的仪式感，同时仍是 ~0 KB 的 Canvas 程序化方案。

**备选与不做**：
- 不做 AI 生成的 6 秒水墨短片（原方案 B）：2 Mbps 带宽下加载慢、弱网体验差（见 3.4.6）；
- 不自动播放第三方视频；始终保留「跳过」入口，任何情况下用户不被锁死。

#### 3.4.6 明确不借鉴的部分

| 参考站有 | 我们不做 | 原因 |
|---|---|---|
| 4K 地图切片放大 | 不做 | 图源需数百 MB |
| 实时 3D / 裸眼 3D | 不做 | 超出一个月周期与带宽 |
| 300 幅高清宋画 | 不做 | 版权与体积 |
| 专家访谈视频 | 不做 | 2 Mbps 带宽无法支撑 |

> 参考站的「中英双语」原列在不做项，**v2.0 起改为必做**，见 3.5。

**借鉴的原则是"取神不取形"**：我们没有 300 幅高清古画，但可以用留白、竖排、墨色层次、纸纹和缓慢动效，做出同样的"古意"。这五样东西零成本，且恰恰是气质的主要来源。

#### 3.4.7 后期可选：金鱼木版水印转场（非 Must）

**灵感来源**：作者 2026-12-11 摄于中国国家版本馆的展板《吴作人〈金鱼〉木版水印流程》（照片见 `references/国家版本馆/03-展板-吴作人金鱼木版水印流程.jpg`）。

**构思**：以「木版水印分版套色」过程做一个转场动画——3 块色版（墨线版 → 赭石版 → 朱砂版）依次刷色、覆纸、压印、揭纸，一条金鱼逐层显形。用在首页进入板块、或「写样 → 制版」的过渡处，每次会话只播一次。**v2.8 定稿为「跳转进度条」**：约 5.75 s，淡墨起稿 → 赭石染尾 → 朱砂自鱼头缓缓染遍整鱼（染红）→ 落回成品 → 蒙层自中心软边晕开露出下一页；顶部 3px 朱砂渐变进度线同步走满，点击 / Esc 可跳过。

**为什么值得做**：木版水印（荣宝斋）本身就是雕版印刷的衍支——用雕版分版套色复制国画。这比"单纯好看的一段转场"更有内容，答辩时可作为"雕版在当代仍有活的延续"的例证。

**版权与技术取舍（重要）**：
- 吴作人（1908–1997）作品仍在版权保护期内（至 2047 年底）；网上流传的《金鱼》高清图多来自荣宝斋、拍卖图录或媒体翻拍，直接下载放到公网属侵权风险，且单张体积也超出 2 Mbps 带宽的承受能力；
- **做法：不下载原图，也不用卡通化矢量重绘**。作者 2026-12-18 对照实拍展板指出首版 SVG"太卡通"，改为 **AI 生成国画写意金鱼**（墨色鱼身、朱砂鱼头、赭墨长尾，写意笔触，朝左游），再用图像处理按木版水印分版逻辑拆成三张透明底版（`goldfish-ink/ochre/zhu.webp`，1400×900，合计约 82 KB）；v2.8 另生成一张整鱼朱砂「染版」`goldfish-dye.webp`（1400×900，62 KB，由三版联合轮廓着色，头深尾浅），仅用于染红阶段并随即淡出，成品仍为墨身·朱头·赭尾；赭石、朱砂两层 `multiply` 叠印在宣纸底上；成品与展板所示三版套印顺序一致，但不是吴作人原作的复制；
- 实拍展板照仅作动作与分版顺序的参照，不入站。**v2.8 节奏（5.75 s）**：0.23 s 淡墨起稿（自鱼身中部晕开）→ 1.32 s 赭石染尾 → 2.10 s 朱砂自鱼头染遍整鱼（整鱼染红）→ 3.78 s 染红淡出、落回成品 → 4.56 s 框体轻隐、进度条走满 → 4.86 s 蒙层自中心软边晕开、露出下一页（5.72 s 结束）。各版用 `radial-gradient` 软遮罩 + `@property --gf-bloom` 逐版晕开（慢速缓动 `--gf-ease: cubic-bezier(0.33, 0.08, 0.28, 1)`），收尾以 `@property --gf-open` 驱动圆形透明孔外扩（`mask-image` 软边），`prefers-reduced-motion` 时（v2.9）同样完整走完 5.75 s 时间线，仅把卡片缩放入场改为纯淡入（无位移、无缩放），`global.css` 的减少动效全局限时不再作用于 `.gf`；点击 / Esc / Enter / Space 随时跳过。

**优先级**：第一版不做；v2.6 已在进入四卷（千年雕版 / 版上乾坤 / 守艺之人 / 亲手一试）时接入，非四卷切页改用轻进场 `pageRise`。

> **v2.15 更新**：金鱼保留给「首页 → 任一模块」；模块之间改播各目标模块的专属国画转场（含「关于」的墨竹朱印），详见 3.4.7.b。

#### 3.4.7.b 模块专属国画转场（v2.15）

**起因**：v2.8 把进入四卷的转场统一成「金鱼木版水印」，作者用后反馈：「五个模块的转场都是小金鱼，看多了未免乏味。多设计几个图案转场，每个模块都不一样，但都和金鱼转场的逻辑和时间控制一致。金鱼转场放到『首页』到其他模块，其他的模块间跳转改成其他设计感转场。」并给出四个构思 + 备选（版心鱼尾 / 宝相花 / 仙鹤 / 朱文印 / 墨竹朱印）。

**规则（`src/config/transitions.js`）**：

| 来路 → 去处 | 播放 |
|---|---|
| 首页 → 任一模块 | 金鱼（原四层色版不变） |
| 模块 → 模块 | 按**目标模块**播专属图案：`/history` 版心鱼尾 · `/relics` 宝相花 · `/inheritors` 丹顶鹤 · `/practice` 朱文印 · `/about` 墨竹朱印 |
| 回首页 / 同页 / 直接打开或刷新 / 未知路径 | 不播，走轻进场 `pageRise` |

`pickTransition(from, to)` 只做这一件事；`TRANSITION_DURATION = 5750` 与金鱼同长。

**图案与画风**：初版用内联 SVG 分层（鱼尾 / 莲花 / 仙鹤 / 朱印 / 墨竹），作者否决：「完全是儿童画风格。鱼尾、宝相花、仙鹤和朱文印我都要和金鱼一样的国画风格，要古色古香的感觉」。改为 **AI 生成国画底稿再拆色为透明底位图**（与金鱼 v2.6 同一做法）：仙鹤、墨竹为写意水墨，鱼尾为木版水印版式，宝相花为工笔重彩；朱文印「千年刻痕」先出 AI 楷隶印蜕，作者再要求「改为元代赵体」，最终以免费商用字库「汉标赵孟頫行楷闲居赋」（字形取自赵孟頫《闲居赋》行书）重排印面，并沿用 AI 印蜕的朱砂斑驳、缺墨白点与洇边。原稿归档 `generated-images/transition-*.jpg`。

**色版拆层**（`public/images/transition/tr-*.webp`，1120×720 = 2× 画心 560×360，15 张约 1.1 MB）：

| 图案 | 色版（按 DOM 自下而上） | 拆法 |
|---|---|---|
| 版心鱼尾 | `tr-fishtail-frame`（墨线版框界行）/ `tr-fishtail-tail-ink`（鱼尾淡墨）/ `tr-fishtail-tail-red`（鱼尾朱砂） | 红度阈值分朱 / 墨；淡墨层取朱尾形状改灰墨色 |
| 宝相花 | `tr-lotus-line`（墨线）/ `tr-lotus-light`（浅朱外瓣）/ `tr-lotus-deep`（深朱内瓣）/ `tr-lotus-core`（花心浓朱） | 红度分墨线 / 浅朱 / 深朱；花心按椭圆区域单独成层并从深朱层扣除 |
| 丹顶鹤 | `tr-crane-light`（淡墨身形）/ `tr-crane-dark`（浓墨翅尾）/ `tr-crane-crown`（丹顶朱） | 亮度软阈值分淡墨 / 浓墨，红度分离丹顶 |
| 朱文印 | `tr-seal-ink`（淡墨反字）/ `tr-seal-red`（朱砂印面） | 同一印蜕出两版；反字由容器 `scaleX(-1)` 镜像得到，钤盖时翻正 |
| 墨竹朱印 | `tr-bamboo-stalk`（淡墨竹竿）/ `tr-bamboo-leaf`（浓墨竹叶）/ `tr-bamboo-seal`（右下朱印） | 亮度软阈值分竿 / 叶，红度分离朱印 |

拆色口径：底稿 1536×1024 居中裁 14:9（1536×987）→ 缩 1120×720；对纸底做二次曲面拟合（每通道 6 项）；以亮度差做软阈值 alpha（9–36），α > 0.09 时反混色得颜料 RGB；再按 motif 以「红度 = R −(G+B)/2 −10」与明度软权重把 alpha 分到各层（层间权重和为 1，合成≈底稿）；AI 生成平台的右下角「AI生成」角标区域按坐标抹除（墨竹的朱印恰在其上方，保留）。基线纸色为站点画心 `#f8f2e3`。

**时间线（与金鱼同一骨架）**：0.23 s 起墨 → 1.29 s 起色 → 2.10 s 深色 / 朱砂 → 2.88–3.04 s 朱点（花心 / 丹顶）或 2.84–2.98 s 钤盖 / 朱印 → 3.5–3.9 s 落定（`trSettle` 墨色略沉 / 钤盖翻正）→ 4.56 s 收框与进度条走满 → 4.86–5.72 s 蒙层自 `--tr-origin` 径向晕开 → 5.75 s 卸载。进度线 `gfProgress 4560ms`、`.gf__sheet` 尺寸与边框、三段图例 `gf__plate--s1/s2/s3`（210 / 1290 / 2090 ms）全部沿用。各图案 `origin` 按主体位置设定：鱼尾 `50% 30%`、宝相花 `37.5% 41%`、丹顶鹤 `43.5% 9%`、朱印 `50% 49%`、墨竹 `96% 93%`、金鱼仍 `50% 46%`。

**动效实现（`src/styles/transition.css`）**：通用 `.tr-layer`（绝对定位满铺）+ `.tr-img`（`object-fit: contain`）+ `.tr-bloom`（径向 mask，`--bloom-at` 为圆心，`--gf-bloom` 由 `@property` 注册、`trBloomIn` 从 −22% 到 92% 驱动）；各层用 `animation: trBloomIn … both` 依次晕开。特殊动效：花心 `trCorePop`（scale 0.4→1.1→1）、丹顶 `trCrownPop`、墨竹朱印 `trSealStamp`（scale 1.2 rotate −3° 落下）、朱印容器 `.tr-seal-press` 的 `trSealPress`（悬起 → 下压并 `scaleX(-1)→scaleX(1)` 翻正）。`--bloom-at` 用 `var()` 传给 `-webkit-mask-image` 与 `mask-image` 两份。`.gf--calm`（减少动效）：保留同一 5.75 s 时间线、保留遮罩晕染与淡入淡出，仅把弹跳 / 缩放 / 位移改为 `trFadeIn`，朱印只保留 `trSealPressCalm`（纯翻正）。

**可访问性与细节**：遮罩层 `aria-hidden`、`pointer-events` 仅外层响应点击跳过；`gf__frame` 与进度条 4.56 s 起 `gfFrameOut`；窄屏（≤560 px）图例缩字号；图片 `draggable=false`、`user-select: none`。字体授权：「汉标赵孟頫行楷闲居赋」（真迹小字库 / 字格网 5ifont.cn 页面标注免费商用）仅用于把「千年刻痕」四字渲染进位图，不向站点分发字体文件；正式公网上线前建议留存授权页截图复核。

**验证**：`scripts/check-transitions.mjs`（13 项：时长、六图案配置、三段图例与圆心、中英文案、`pickTransition` 规则、CSS 同骨架、96 行样式与 15 张 WebP 存在 / 体积、`--tr-origin`、`.gf--calm` 覆盖）；`.workbuddy/shot15.mjs`（真实转场六次 durMs 5752–5768、点击跳过 27 ms、回首页 / 刷新不播、calm 分类与耗时、英文文案与 375 px 无横溢、`ERRORS none`）；`.workbuddy/shot16.mjs`（暂停全部动画并 seek 到 1200 / 2600 / 3500 / 5100 ms 截图，逐图案目检：鱼尾 1.2 s 只有版框界行、2.6 s 红尾、3.6 s 落定；宝相花 2.6 s 花心留白、3.5 s 花心点朱；仙鹤 1.2 s 淡墨、2.6 s 浓墨翅尾、3.5 s 丹顶；朱印 1.2 s 淡墨反字、2.4 s 朱砂反字、3.3 s 翻正；墨竹 1.2 s 淡墨竿、2.6 s 浓墨叶、3.4 s 朱印）。

#### 3.4.8 页页有底：暗纹与主题背景画（v2.1 新增）

**依据**：2026-12-18 作者对照 CGTN《千年调》数字特展提出——该站封面页与介绍古物的每一屏，背景都不是纯色，而是有暗纹或与内容相应的主题背景画。本项目同样采用，**六页无一纯白/纯纸色平底**，让每页一进来就有"一屏一景"的气韵，同时守住两件事：正文可读、2 Mbps 带宽不加负担。

**做法原则（三条硬约束）**

1. **除首页外零额外请求**：其余五页暗纹全部为内联 SVG / CSS 渐变、`data:` 或独立 SVG symbol，**不新增位图**；文物详情页的背景画复用该件文物已加载的 WebP（同一 URL，浏览器不再次下载）。首页首屏是唯一一张位图背景画（167 KB WebP，v2.3）。
2. **低对比、纸色打底**：底色仍为 `--paper-100` 宣纸色；暗纹只用墨色 4%–8% 透明度或纸色加深一档的"同色系深一度"，**不铺彩图、不压正文**——正文与背景的对比度须仍满足 ≥ 7:1（墨 `#1A1714` 对纸 `#F2EADA`）。首页背景画是低饱和淡彩水墨，画面纸色已校到 `--paper-100`，题名与文案全部压在画面上半留白处；底部以纸色渐变渐隐接到下方的入口卡片区。
3. **一屏两层**：首页 = 首屏整幅背景画（`background-size: cover`、底对齐；窄屏按整幅宽铺在页脚）+ 素纸底；其余页 = ① 全页重复暗纹（SVG pattern，`opacity .05–.08`，固定铺底）。`backdrop` 层 `z-index: 0`，正文 `z-index: 1+`；`pointer-events: none`。

**六页底纹与背景画对照**

| 页面 | ① 全页暗纹（SVG pattern，0 KB） | ② 主题背景画 / 意象 | 备注 |
|---|---|---|---|
| 首页 Home | 无（素纸底；首屏被背景画盖满） | **整幅 AI 水墨背景画《晾纸场》**（晾纸架、刻工、远山；`public/images/backdrop/home-scene.webp`，1536×940，167 KB）：首屏 `cover` 铺满、底对齐；≤960px 按整幅宽铺在页脚；≤767px 抬到底部导航上方（`--mobile-bar-h`） | v2.3；实拍经版照片底纹已弃用 |
| 千年雕版 History | 年轮木纹 + 云水波纹（唐卷子的织锦纹意象） | 页首远山长卷墨线剪影（SVG 手绘，山形 + 留白） | 纯墨线，不追宋画复刻 |
| 版上乾坤 Relics | 版框（四周双边）+ 界行 + 鱼尾纹样（古籍版刻语言） | 页首/封面：用该期代表文物实物图（金鱼笺 / 康熙字典书名页）裁切放大、低透明度作衬底；**文物详情页**用该件自己的 `image` 放大虚化（`opacity .12`、`filter: blur(10px) saturate(.8)`、scale 1.15）作背景画 | 无实物图的条目用暗纹 + 手绘版片暖光，不硬凑图 |
| 守艺之人 Inheritors | 刻刀 / 凿子 / 鬃刷线描符号横向重复 | 页首：一方阳文版片剪影 + 刀口细线 | 符号由 SVG `<symbol>` 复用 |
| 亲手一试 Practice | 版框（四周双边）+ 界行 + 鱼尾（与版上乾坤同一套 pattern） | —（首屏以工序交互为主） | v2.3 改用版式纹，不再用经版照片 |
| 关于 About | 印章纹样 + 牌记边框（双线直角） | 页首：一枚放大的朱红印章淡纹（< 6% 透明度，不作第二枚"朱印"） | 朱砂仍每屏 ≤2 处：此处为纹样，不算实色色点 |

**实现约定（step-3 起落地）**

- 统一组件 `src/components/PageBackdrop.jsx`：由 `App.jsx` 按路由挂载一份（`variant` 取 `home | history | relics | inheritors | practice | about`），内联 SVG pattern 定义 + 晕染层 + 可选 `image`；pattern id 以 `bd-<variant>` 前缀避免冲突；样式在 `src/styles/backdrop.css`。注：step-4 起文物详情改为侧滑弹层，实物图的虚化衬底做在弹层内部（`relic-detail__backdrop`，复用主图同一 URL），`PageBackdrop` 的 `image` 参数暂未启用。
- 首页背景画不走 `PageBackdrop`，由 `src/pages/Home.jsx` 用 `asset('/images/backdrop/home-scene.webp')` 内联 `background-image` 铺在 `.home-hero` 上（通栏 `100vw` 破出 `.container`，`body { overflow-x: clip }` 防横向滚动）；底部 `.home-hero::after` 用纸色渐变接住下方卡片区。注意：不要写成 CSS 变量里的 `url()`——`var()` 里的相对 URL 会按样式表路径解析，构建后会指向 `/assets/images/...` 而 404（构建时踩过）。
- 各页暗纹透明度可在 `backdrop.css` 按页微调（现状：relics / practice .07、about .06，移动端 .06，其余 .085）。
- 首页首屏只多 1 个图片请求（背景画 167 KB）；其余页不引额外图片。
- 背景不做视差与浮动（与"宁可慢半拍，不要弹"一致）；`prefers-reduced-motion: reduce` 下无任何背景动效。
- 板块封面整体版式参考《千年调》：**题名压在画面上半留白处（中文竖排居左、英文横排斜体），画面主体（晾纸架与刻工）在下半与左右**；页面块内留白 ≥ 40%。

---

#### 3.5 双语策略（中 / EN，v2.0 新增）

**目标**：站内所有界面与内容（时间轴、文物、传承人、实践引导、AI 点评）均可在**中文 / 英文**之间切换；英文版不是机翻贴片，而是**对照参考站点《千年调》做的英文排版**：衬线斜体标题 + 古典衬线正文 + 大写宽字距导航。

| 项目 | 规则 |
|---|---|
| 切换入口 | 顶栏右侧「中 / EN」；移动端顶栏同样可见，抽屉头部再放一份；当前语言墨色下划线，不用朱砂 |
| 默认与记忆 | 默认 `zh`；选择写入 `localStorage`（`diaoban.lang.v1`），刷新与再次访问保持 |
| 语义标记 | 同步设置 `<html lang="zh-CN">` / `<html lang="en">`，并更新 `document.title`；字族、字号、字距由 `html[lang]` 整体切换 |
| 界面文案 | 集中于 `src/i18n/ui.js`（`UI.zh` / `UI.en`），组件只取 key，不写死文字 |
| 内容数据 | `src/data/*.js` 全部文本字段写成 `{ zh, en }`，由 `pick(field, lang)` 取值；**不允许只有中文的字段**（年份、专名等拉丁转写也须补 en） |
| 英文排版 | 标题 `Cormorant Garamond` 600 斜体、横排；正文 `EB Garamond`；导航大写 `letter-spacing: .16em`；字号整体放大一档 |
| AI 点评 | 提示词携带当前界面语言：zh 返回师傅口吻中文（80–150 字）；en 返回 English comment in the same master-craftsman voice（≤90 words）；**降级兜底文案**也须中英各一份 |
| 导出 PNG | 印品画面是用户所刻的字与纸，不含界面语言；成果卡片文字按当前语言生成（中文印品配中文落款，英文界面配英文落款） |
| 不译项 | 印章「雕版」、版片上的反字、文物原题名（牌记、书名页原文）——保留中文原貌，旁边给英文说明 |

**英文术语对照（全站统一，禁止同一概念多种译法）**

| 中文 | English |
|---|---|
| 雕版印刷（技艺） | woodblock printing |
| 雕版 / 版片 | woodblock / printing block |
| 选材 | choosing the wood |
| 写样 | drafting the text |
| 上版 | mounting the proof |
| 刻版 | carving the block |
| 打空 | clearing the background (hollowing) |
| 拉线 | ruling the border |
| 刷墨 | inking the block |
| 覆纸 | laying the sheet |
| 擦印 | rubbing |
| 揭纸 | lifting the print |
| 阳文 / 反字 | relief characters / mirror characters |
| 版框 / 界行 / 鱼尾 | border / column rules / fishtail |
| 饾版 / 拱花 | douban (assembled colour blocks) / gonghua (blind embossing) |
| 官刻 / 坊刻 / 家刻 | official / commercial / private publishing |
| 刻本 / 殿本 | block-printed edition / palace edition |
| 经版 | sutra blocks |
| 国家级 / 省级代表性传承人 | national / provincial-level representative inheritor |
| 非物质文化遗产 | intangible cultural heritage (ICH) |
| 金陵刻经处 | Jinling Sutra Printing House |
| 广陵古籍刻印社 | Guangling Ancient Books Block-printing House |
| 德格印经院 | Derge Parkhang (Derge Sutra Printing House) |

> 英文为课程作业语境下的工作翻译，不追求与学术出版物完全一致的转写；专名首次出现时可括注中文原词（如 `douban (饾版)`）。

---

## 四、信息架构（多层级导航）

```
L1  首页 Home
    └─ 首屏意象 + 四大板块入口 + 一句话导语

L2  千年雕版 History        时间轴（唐→当代，8 个节点）
    └─ L3  朝代详情（侧滑面板：大事、代表作、刻书中心）

L2  版上乾坤 Relics         文物图鉴（10 件）
    └─ L3  文物详情（大图 + 释读 + 版式标注 + 出处）

L2  守艺之人 Inheritors     按项目分组：Ⅷ-78（4 组）/ Ⅷ-79 / Ⅷ-80（2 组），14 位（7 国家级 + 7 省级）
    └─ L3  人物详情（小传 + 级别与项目批次 + 技艺特点 + 代表作品 + 口述摘录）

L2  亲手一试 Practice       四段工序
    ├─ 工序一 选材 Material
    ├─ 工序二 写样 Draft
    ├─ 工序三 制版 Blockmaking（上版 → 刻版 → 打空 → 拉线）
    └─ 工序四 印刷 Print
        └─ 成果 Result（印品 + 评分 + AI 师傅点评 + 导出 PNG）

L2  关于 About              项目说明、资料来源、图片与素材许可、AI 使用声明、更新记录（v2.16 落地）
```

导航形式：顶部固定导航（桌面）+ 底部抽屉（移动端）。Logo 处放一枚朱红方形印章「雕版」二字，点击返回首页。

---

## 五、功能清单（MoSCoW）

### Must have（第一版必须有）

| 编号 | 功能 | 验收要点 |
|---|---|---|
| M1 | 首页：宣纸质感首屏 + 四大板块入口卡片 | 首屏动画在 2 秒内完成，不阻塞交互 |
| M2 | 历史时间轴：8 个节点，点击侧滑展开详情 | 每个节点均有朝代、年代、一句话概括、详情正文 |
| M3 | 文物图鉴：10 件，卡片网格 + 详情弹层 | 每件含名称、年代、藏地、释读、配图（有公版实物图则用实物图，否则示意图并标注） |
| M4 | 传承人：按 7 个项目组展示，主档 14 位（7 国家级 + 7 省级），卡片 + 详情 | 每组有项目名与编号；人物卡标"国家级/省级"，详情首段写明级别、批次与技艺特点 |
| M5 | 实践模块一「选材」：木料切片观察 + 选择 + 评分 | 5 种木材可选，每种有硬度/纹理/耐印度属性，选择后给出判定 |
| M6 | 实践模块二「写样」：输入文字 → 生成反字版样 | 输入"雕版印刷"可正确镜像显示，笔画完整 |
| M7 | 实践模块三「制版」：上版 → 刻版 → 打空 → 拉线 四小步 | 四步依次可完成；每步有实时读数（对齐偏差 / 轮廓覆盖 / 刻净率与误伤率 / 直线偏差） |
| M8 | 实践模块四「印刷」：刷墨 → 覆纸 → 擦印 → 揭纸 | 四步可依序完成，墨量均匀度与压力影响最终印品深浅 |
| M9 | 成果页：合成印品图 + 四项评分 + 等级 | 可导出 PNG |
| M10 | 响应式：桌面 ≥1280 / 平板 768–1279 / 手机 <768 | 手机端四个模块可完整操作 |
| M11 | 双端部署：GitHub Pages + 华为云 | 两个地址均可访问 |
| M12 | 双语切换（中 / EN）：界面文案 + 全部内容数据双语；顶栏与移动端均可切换，`localStorage` 记忆 | 切换后所有页面无漏译、无中英混排错位；刷新保持；`html lang` 同步；英文排版按 3.5 |

### Should have（应该有，可简化）

| 编号 | 功能 | 说明 |
|---|---|---|
| S1 | AI 师傅点评 | 将四项评分数据 + 关键操作指标提交 DeepSeek，返回 80–150 字师傅口吻点评；失败时降级为内置文案 |
| S2 | 使用教程弹层 | 参考剪纸模拟器，每个模块首次进入自动弹出图文引导 |
| S3 | 撤销 / 重置 | 雕刻与印刷模块支持撤销上一步 |
| S4 | 进度保存 | localStorage 保存当前工序进度，刷新后可继续 |

### Could have（有更好）

| 编号 | 功能 |
|---|---|
| C1 | 首次进入的"启封"过场（一张宣纸缓缓展开，点击入内） |
| C2 | 全局 AI 问答浮窗「问师傅」 |
| C3 | 音效：刻木声、刷墨声（Web Audio 合成，不加载音频文件） |
| C4 | 成果卡片分享图（带二维码） |

### Won't have now（明确不做）

- 用户注册 / 登录 / 后台管理
- 数据库与服务端持久化
- 真实 3D 建模与 WebGL 场景
- 视频播放（带宽只有 2 Mbps，会严重卡顿）
- 在线支付、文创商城
- 文物高清大图下载

---

## 六、实践模块详细设计（核心）

四个模块共同遵循一条规则：**每一步都产出结构化数据，供下一步使用，并最终汇总为评分。**

### 6.1 工序一 · 选材

**知识点**：雕版选材讲究"纹理细密、质地均匀、软硬适中"。常用枣木、梨木、梓木、黄杨木、银杏木。木材需经干透、水浸或蒸煮处理以防变形。

**交互**：
1. 屏幕中央一块原木，可横向拖动"刨刀"刨出切片，露出木纹；
2. 切片放大后显示纹理动效（SVG 路径 + 缓慢流动）；
3. 用户从 5 种木材中选择一种，右侧面板显示属性条：硬度、纹理密度、耐印次数、常见用途；
4. 可额外选择"是否经过干燥处理"（影响后续雕刻难度）。

**评分逻辑**：

| 木材 | 基础分 | 说明 |
|---|---|---|
| 梨木 | 95 | 最经典，纹理细、耐印 |
| 枣木 | 93 | 硬度高，适合精细文字 |
| 黄杨木 | 88 | 极细，但价高、易裂 |
| 梓木 | 85 | 传统常用，稍软 |
| 银杏木 | 72 | 多用于大版画，不耐细刻 |

干燥处理 +5；未处理 −10（并在雕刻阶段表现为"木纹干扰"）。

**输出数据**：`{ wood, hardness, grainDensity, dried, score }`

> **v2.10 实现口径**：`score = clamp(base + (dried ? +5 : −10))` —— 梨 + 干燥 = 100、枣 + 未处理 = 83、银杏 + 未处理 = 62；`hardness / grainDensity` 为 1–5 星刻度；`dried=false` 时制版木面木纹更粗、提示文案不同。

### 6.2 工序二 · 写样

**知识点**：写样由书工将文字**反写**于薄纸（生纸）上，笔划需符合版刻审美。因为刻完刷印出来才是正的，所以版上必须是镜像字。

**交互**：
1. 输入框输入 2–6 个字（默认"雕版印刷"）；
2. 选择字体风格：宋体（横细竖粗、有衬线）/ 隶书（蚕头燕尾）/ 楷体 / 行书 / 仿宋 / 草书（v2.11 扩至六体，另提供 12 条现成字样一键填入：中文 6 条 + 英文 6 条）；
3. 点击「写样」，文字以镜像方式显示在"纸样"上，播放翻转动画（3D rotateY）；
4. 镜像后出现"反字提示"气泡：说明为何要反写；
5. 写好的纸样交给下一环节「上版」（见 6.3）。

**评分逻辑**：
- 字数适中（2–6 字）+20；
- 选用宋体（最接近版刻传统）+15，隶书 +12，楷体 +10，行书 +9，仿宋 +8，草书 +7（草书连绵难刻，示意其审美价值高但刻版风险大）；
- 未调整任何参数直接跳过 −5（提示"写样是决定版刻审美的关键一步"）。

**输出数据**：`{ text, font, mirrored: true, score }`

> **v2.10 实现口径**：`score = 20（字数 2–6 合规）+ 字体分（宋 15 / 楷 10 / 仿宋 8）+（未改动文字且未换字体 ? −5 : 0）`；默认"雕版印刷"+宋体不动直接确认 = 30；`text` 存用户输入原文，纸样以镜像反字呈现；长度越界（1 字 / 7 字）与非允许字符被拦截并给出中文 / 英文错误提示，不进入翻面。

> **v2.11 实现口径**：字体数据统一在 `src/data/draft.js`（`DRAFT_FONTS` 六体，`score` 宋 15 / 隶 12 / 楷 10 / 行 9 / 仿宋 8 / 草 7；`DRAFT_PRESETS` 中文 6 条：雕版印刷 / 梨枣千年 / 纸寿千年 / 朱墨套印 / 刀笔生花 / 刷印成书，英文 6 条：PRINT / BLOCK / SUTRA / PAPER / INK / FOLIO；`DRAFT_DEFAULT_TEXT` 随语言切换）。行书（`@fontsource/zhi-mang-xing` 志莽行书）与草书（`@fontsource/liu-jian-mao-cao` 刘建毛草）为自托管 OFL 字体，界面与制版 Canvas 共用同一字体栈（`DRAFT_FONT_STACK`），进入制版前等待 `document.fonts.load` 就绪（2.5 s 兜底，期间显示「载入字形…」徽标）；隶书优先系统字体 `LiSu / 隶书 / STLiti / 华文隶书 / FZLiShu-S01S`，无则回退楷 / 宋 / 雅黑。点击现成字样即填入输入框并取消已翻面状态（需重新点「写样」）；选择不同于默认「雕版印刷」的字样，或换成宋体以外的任何字体，即视为调整过；只有文字仍为默认且字体仍为宋体时，翻面后才显示 −5 警告。得分示例：默认「雕版印刷」+ 宋体 = 30；5 字宋体 = 35；隶 32、楷 30、行 29、仿宋 28、草 27（4 字）。

### 6.3 工序三 · 制版（核心难点）

> **v1.2 修订**：依据中国国家版本馆「雕版制版图」展板，本环节由原来的单一步骤改为四步：**上版 → 刻版 → 打空 → 拉线**（作者 2026-12-11 实地拍摄，原始照片见 `references/国家版本馆/02-展板-雕版制版图.jpg`）。

**知识点**：雕版制版，是在木板上把"反字"变成"凸字"的过程。四步各司其职：

| 步骤 | 做什么 | 要点 |
|---|---|---|
| ① 上版 | 把写好的反字纸样反贴到木板上，刷水、压实、待干 | 对正、无气泡，纸要贴牢 |
| ② 刻版 | 沿字迹轮廓下刀，刻出字身轮廓线 | 刀走中锋，线条连贯不断 |
| ③ 打空 | 用凿子凿去字与字、行与行之间的空白木料 | 只去空白，不伤字身——这就是"阳文" |
| ④ 拉线 | 用直尺压住版面，沿边刻出版框与界行 | 线要直，间距要匀 |

刻工用平刀、圆刀、斜刀等十余种刀具，讲究"刀走中锋""三分刻，七分修"。

**交互（四小步连做，共享一块 Canvas 版面）**：

1. **上版**：拖动纸样到木板上，需对正（偏差 ≤5%）；点击「刷水压实」，纸样贴合，播放湿润渐变；偏差过大出现气泡提示；
2. **刻版**：光标变刻刀，沿字迹轮廓拖动描线；未描到的段落以虚线闪烁提示。判定：轮廓覆盖率；
3. **打空**：用凿子（可切换工具宽度）凿除空白区，`destination-out` 擦除 + 木屑粒子 + 凿痕纹理；判定：空白清除率、误伤字身率；
4. **拉线**：按住直尺，沿直尺用刻刀拖出直线，刻出版框与界行；判定：直线偏差（偏离直尺距离）、是否闭合。

**评分逻辑**：

```
上版：对齐偏差 ≤5% → 15；≤10% → 10；>10% → 4
刻版：轮廓覆盖率 ≥90% → 25；75–90% → 18；<75% → 8
打空：空白清除率 ≥92% → 35；80–92% → 26；65–80% → 16；<65% → 8
      误伤字身 ≤3% → 20；3–8% → 14；8–15% → 7；>15% → 3
      完成修版（轻扫一遍毛刺）→ +5
拉线：直线偏差 ≤10 CSS px 且从起点拉到终点（行程 ≥90%）→ 10；否则 5
处理超时（>4 分钟）→ −5（提示"刻版是慢功夫"）
```

> **v2.10 实现口径**：① 六项计分满分合计 110（15 + 25 + 35 + 20 + 5 + 10），`score = min(100, raw)`（`CARVE_MAX = 100`，即全项达标封顶 100 分）；超时另 −5，不受封顶影响。② **拉线容差由 3px 放宽为 10 CSS px**（按版面映射到 960×640 逻辑坐标，兼容鼠标与触屏抖动），并要求单条线从起点拉到终点、行程 ≥ 版面对应长度的 90% 才判定为"闭合"；单线失败给出偏差读数并允许「重拉此线」，全部线至少尝试一次才可提交。③ 上版偏差按版框宽百分比计（`hypot(dx, dy) / 版框宽 × 100`）。④ 打空阶段除手动凿空外，另提供「辅助打空」按预计算空白区列表分批自动清除（与「辅助刻」同为移动端演示，不计入手动水平以外的额外分）。⑤ 修版为打空完成后的可选动作（+5，760 ms 光带扫描）。⑥ 计时自进入制版起累计，切到其他工序仍在会话内保留；`carve` 结果对象如实输出 `{ alignErr, outlineCover, cleanRate, damageRate, lineStraight, retouched, timeSpent, score }`。⑦ `prefers-reduced-motion: reduce` 下 `.practice-app` 内的操作反馈动画（刨木、翻面、刻刀、辅助刻 / 辅助打空、修版）保留原时长，仅页面级装饰动效随全局规则压缩。

**技术风险**：不同设备指针精度差异大，触摸屏误触概率高。对策——刻刀半径可在 8–24px 间调节，默认 14px；提供"辅助刻"模式（自动沿轮廓刻，仅用于移动端演示）。

**输出数据**：`{ alignErr, outlineCover, cleanRate, damageRate, lineStraight, retouched, timeSpent, score }`

### 6.4 工序四 · 印刷

**知识点**：固定印版，用鬃刷蘸松烟墨均匀刷墨；覆宣纸；用棕榈皮"擦子"施压擦印；揭起即得印品。要求"心手相应"——墨轻则虚浮，墨重则损纸。

**交互（四个连续动作）**：

| 步骤 | 操作 | 判定指标 |
|---|---|---|
| ① 刷墨 | 按住鼠标在版面上往复拖动，墨色随覆盖次数加深 | 覆盖均匀度（分区统计标准差） |
| ② 覆纸 | 拖动纸张从右向左盖上版面 | 是否对齐（偏移量） |
| ③ 擦印 | 用擦子在纸背画圈，圈数影响墨色转移 | 圈数与压力是否适中 |
| ④ 揭纸 | 从右上角向上拖拽揭开 | 揭纸速度（过快会撕纸） |

**评分逻辑**：
```
均匀度（标准差越低越好）≥85 → 30；70–85 → 22；<70 → 12
对齐偏移 ≤5%   → 25；5–12% → 18；>12% → 8
擦印圈数 8–20  → 25；20–35 → 18；<8 或多于 35 → 10
揭纸平缓       → 20；过快 → 8（画面出现撕裂纹）
```

> **v2.13 实现口径**（`PrintStep.jsx` + `printComposite.js` + `scoring.js`）：
> - **四动作连续**：`brush → cover → rub → peel`，顶部/面板复用制版面板版式，底部 12 格 `.print-zones` 实时显示版框内 4 列 × 3 行分区的着墨深浅。
> - **① 刷墨**：在版面上往复拖动（落点半径 80 版面 px），每个墨点把 `perDab = 0.026 × 落点面积 / 分区面积` 均分到覆盖的 12 个分区的面积权重上；总着墨覆盖 `mean(zones)` 达 **0.45** 才解锁「覆纸 →」；`evenness = evennessFromZones(zones) = 均值 ×（1 − 变异系数）`。分区按版框 `layout.frame` 均分（不是整块版面的边距），与印品合成同一口径。
> - **② 覆纸**：纸张默认停在版面右侧，按住拖到版面上方（屏幕位移换算版面坐标），松手记 `shiftX / shiftY`（版面 px ÷ 900）与偏移 `offset = hypot(shiftX, shiftY)`（0.9% 即 0.009 ≈ 对齐误差 8 px 量级，实际为 0.0093）。
> - **③ 擦印**：在纸背画圈，按指针行程累计，每 **460 版面 px** 记 1 圈（`RUB_LAP`）；即时判读 偏少（<8）/ 正好（8–20）/ 偏多（21–35）/ 过多（>35）。`rubs` 同时影响印品墨色转移（`rubF = clamp(rubs/13, 0.2, 1)`）。
> - **④ 揭纸**：须先在纸张右上角 180 px 内按住，再向上拖出；`progress = (startY − y) / (600 × 0.55)`，任一 90 ms 窗口速度 > **1150 版面 px/s** 且 `progress > 0.06` 即判 `tear = true`（揭纸过快）；`progress ≥ 0.85` 松手完成，否则纸张弹回可重揭；完成后 520 ms 写入 `print`。
> - **印刷分**：`printBreakdown` 按上表档位计分（`PRINT_MAX = 100`）；`print` 存档字段 `{ evenness, offset, shiftX, shiftY, rubs, tear, zones, score }`。
> - **印品合成**（`renderPrint(canvas, { layout, carve, print, wood, width })`，展示 1200（PrintStep 揭纸预览）/ 1320（成果页），导出 1800）：宣纸底（渐变 + 纤维 + 晕斑 + 毛边 clip）→ 版上墨层（RGBA）→ 整幅左右翻印（`translate(60+1080+dx, 40+dy); scale(-s, s)`，`s = 1080/960`；`dx/dy = shiftX / shiftY × 版框宽 × s`）→ 浮纤维 → 朱文方印「雕版印刷」（`destination-out` 做印泥缺口）→ `tear` 时右上缺角 + 裂纹。墨层的三条“手艺留痕”规则：
>   1. **刻漏 → 缺笔画**：按 `carve.glyphCover[]`（每字轮廓覆盖率）逐字腐蚀，半径 `clamp(round((0.95 − cover) × 8), 1, 6)`，并按 3 px 团块随机断笔 `dropProb = (0.95 − cover) × 0.35`（上限 0.35）；覆盖率 ≥0.95 不处理；
>   2. **误伤 / 没凿净**：按 `carve.mask`（240×160 格、4 px/格、2 bit/格：`cleared` 凿净 / `damaged` 误伤）——`damaged` 的字身格整格挖空（缺字口）；版框内未 `cleared` 的空白格上墨糊版（成片 8 px 团块 + 云斑颗粒，上限 alpha 0.8）；旧存档无 `mask` 时按 `cleanRate / damageRate` 用固定种子统计还原；
>   3. **墨不匀 / 擦印不足 → 墨色浓淡**：每像素墨量 `dZone = 0.16 + 0.84 × zd^1.12`（`zd` 为该分区着墨 0–1）× `rubF` × 纸墨颗粒（0.86–1.14）；字身 alpha = `body × clamp(dens × 1.1, 0.2, 1)`——弱墨区的字迹最低只剩两成墨、明显发虚发浅，强墨区浓黑。
> - **降级**：印品 Canvas 无法取得 2D 上下文时不报错（`renderPrint` 返回 false），由 `PrintStep` / `ResultStep` 显示静态占位；导出 `canvas.toBlob` 不可用 / 返回空时提示「请长按（或右键）上方印品图保存」。

**输出**：合成一张印品图（Canvas 导出），字迹深浅由前述指标决定——**墨不匀就真的印不匀**，这是本模块最有趣的地方。

### 6.5 成果页

- 展示印品图（含宣纸纹理、边缘毛边、可选朱印）
- 四项评分雷达图（SVG）+ 总分 + 等级
- 等级划分：初学（<40）/ 入门（40–59）/ 熟练（60–74）/ 匠人（75–89）/ 大师（≥90）
- AI 师傅点评（S1）
- 「重新刻一版」/「导出图片」按钮

> **v2.13 实现口径**（`ResultStep.jsx` + `scoring.js`）：① 总分 `scoreTotal = round(mean(material, draft, carve, print))`（四项等权平均，四舍五入；缺任一项返回 null 并回对应工序）；等级 `gradeOf(total)`：<40 `novice` 初学 / 40–59 `starter` 入门 / 60–74 `skilled` 熟练 / 75–89 `artisan` 匠人 / ≥90 `master` 大师（`GRADES` 含中英文案与一句评语 `gradeDesc`），页面底部有五级刻度 `.result-scale`（当前级高亮）。② 雷达图手写 SVG（300×280，中心 (150,138)，外接半径 84）：四轴顺序 上 选材 / 右 写样 / 下 制版 / 左 印刷，面积 `radar__area`、轴点 `radar__dot`、轴标 `radar__label`，`aria-label` 读出四项分数；分值为 0 时轴点在中心（不是缺省）。③ 四项分卡显示各项拆分：选材（木料 + 干燥）、写样（字样 + 字体）、制版（刻净率 + 误伤率）、印刷（均匀度 + 擦印圈数 + 揭纸平缓 / 撕裂）。④ 「请师傅点评」本步先展开占位卡（`result.comment`，显示 `result.commentStub`，step-8 接 `/api/comment` 后替换为接口返回）；存档中 `SET_PRINT` 会将 `comment` 置 null，新增 `SET_COMMENT` 写入点评。⑤ 「导出图片」：新建 1800 × (1200 + 196) 画布，上部以 `renderPrint(..., width: 1800)` 重绘印品，下部 196 px 页脚（纸色底、朱点、总分 · 等级、四项分、站名「雕版 · 千年刻痕」），`canvasToPngBlob` → `a.download = 'diaoban-print.png'` 触发下载；成功显示 `result.exportOk`（含文件名），失败 / 不支持显示 `result.exportFail`「请长按（或右键）上方印品图保存」。⑥ 「重新刻一版」两段式确认（第一次点变为「再点一次，清空存档重新开始」，第二次 `RESET_ALL` 清状态与 `localStorage` 并回选材步）。

---

## 七、数据结构

### 7.1 内容数据（静态，存于 `src/data/`）

```js
// 文本字段统一双语：{ zh, en }；展示时用 pick(field, lang)（src/i18n/LangContext.jsx）

// history.js
export const eras = [
  { id: 'tang',
    dynasty: { zh: '唐', en: 'Tang' },
    years: { zh: '618–907', en: '618–907' },
    title: { zh: '肇始', en: 'Beginnings' },
    summary: { zh: '雕版印刷在这一时期出现并用于民间历书、佛经。',
               en: 'Woodblock printing emerges, first applied to almanacs and Buddhist sutras.' },
    body: { zh: '……', en: '……' },
    works: { zh: '……', en: '……' }, centers: [{ zh: '……', en: '……' }],
    relics: ['jingangjing'], source: '……' }
]

// relics.js
export const relics = [
  { id: 'jingangjing',
    name: { zh: '金刚般若波罗蜜经', en: 'Diamond Sutra' },
    era: { zh: '唐·咸通九年（868）', en: 'Tang, 9th year of Xiantong (868)' },
    holder: { zh: '大英图书馆', en: 'British Library' },
    type: { zh: '刻本', en: 'block-printed scroll' },
    image: '/images/relics/…', isIllustration: false,
    reading: { zh: '……', en: '……' }, source: '……',
    imageCredit: { zh: '……', en: '……' } }
]

// inheritors.js
export const people = [
  { id: 'chenyishi',
    name: { zh: '陈义时', en: 'Chen Yishi' },
    org: { zh: '扬州广陵古籍刻印社', en: 'Guangling Ancient Books Block-printing House' },
    level: { zh: '国家级', en: 'National' },
    craft: { zh: '……', en: '……' }, quote: { zh: '', en: '' }, source: '……' }
]
```

> 说明：所有条目的 `source` 字段必须填写，页面底部统一展示"资料来源"列表。人物生卒年、职务等易变动信息以中国非物质文化遗产网（ihchina.cn）为准，定稿前逐条校核。**v2.0 起所有面向用户的文本字段一律 `{ zh, en }`，英文译文按 3.5 术语表统一用词。**
>
> **v2.11 新增内容数据**：
> - `src/data/draft.js`：写样字体 `DRAFT_FONTS`（6 种：`song / lishu / kai / xing / fang / cao`）与现成字样 `DRAFT_PRESETS`（zh 6 条名句 + en 6 条 4–6 字母词），另含 `DRAFT_FONT_STACK`、`FONT_SCORES`、`DRAFT_DEFAULT_TEXT`；`check:data` 校验其与 `scoreDraft` 分值一致。
> - `src/data/workObjects.js`：代表作实物图录 `WORK_OBJECTS`（27 件，字段 `{ id, person, match, short, kind, relicId?, variant?, form, craft, note }`，`kind ∈ WORK_KINDS = ['letter','book','set','block','print','paper']`；`match` 为 `inheritors.js` 中文 `works` 按「；」切分后的条目原文，用 `findWorkObject(personId, zhItem)` 取用；有 `relicId` 时"实物参照"引用 `relics.js` 对应文物的 `image` 与 `moreImages`，否则为手绘 SVG"实物示意"）。
> - `src/utils/works.js` 仍负责按「；」/ "; " 切分中英代表作条目，供列表与 `workObjects` 匹配（中英条目数一致由 `check:data` 保证）。

### 7.2 作品状态（运行时，Context）

```js
{
  step: 'material' | 'draft' | 'carve' | 'print' | 'result',
  material: { wood: 'pear', hardness: 4, grainDensity: 5, dried: true, score: 100 },   // v2.10 已实现
  draft:    { text: '雕版印刷', font: 'song', mirrored: true, score: 30 },             // v2.10 已实现
  carve:    { alignErr, outlineCover, cleanRate, damageRate, lineStraight, retouched,
              timeSpent, score,
              glyphCover: [1,1,1,1], mask: '<base64，12800 字符>' },                      // v2.10 已实现；v2.13 追加后两项
  print:    { evenness: 1, offset: 0.0093, shiftX: 0.0004, shiftY: -0.0093,
              rubs: 15, tear: false, zones: [1×12], score: 100 },                       // v2.13 已实现
  total: 83, grade: 'artisan',                                                          // v2.13 已实现（等级键）
  comment: null   // AI 师傅点评（step-8）
}
```

> v2.13 状态管理见 `src/context/WorkContext.jsx`：`useReducer` + `useMemo` 的 `WorkProvider` 挂在 `App.jsx` 外层；`RESET_STEP` 清空该步及之后所有字段并回到该步（「重置本工序」）；`RESET_ALL` 回到 `step: 'material'` 的初始空状态并清除存档；未完成前置步骤时不可进入后续步骤。`SET_PRINT` 同时用 `scoreTotal / gradeOf` 写 `total / grade` 并清空 `comment`；`SET_COMMENT` 写点评；`deriveStep(state)` 依据已完成字段推出当前工序（存档里的 `step` 只作参考，以数据完整度为准）。

### 7.3 持久化

`localStorage` key：`diaoban.work.v1`，保存上述对象。刷新页面后自动恢复到上次工序。

> **v2.13 实现口径**：`WorkProvider` 启动时 `readSaved()`：先探测存储可用性（`persistOk`；读 / 写 / 删失败即视为不可用），再用 `sanitizeSaved` 逐字段校验并截断到「完整前缀」——`material / draft / carve / print` 任一缺关键字段则丢弃该项及其后各项；`carve` 保留 `glyphCover`（数字数组）与 `mask`（base64 字符串），`print` 保留 `zones`（12 个数字）、`shiftX / shiftY`；数值越界（如 `zones` 元素 >1.2、`rubs` 为负、未知 `step`）一律夹紧 / 归位；最终由 `deriveStep` 推当前工序。状态每次变化即写（空状态 `removeItem`）；若 `setItem` 抛错（配额 / 隐私模式）置 `persistOk = false`，`Practice` 顶部显示 `practice.noPersist`「浏览器未开启本地存储（隐私模式或存储空间已满）：本次进度不会被保存，刷新后会从头开始」，流程仍可继续（内存态）。`restored` 为真且 `step !== 'material'` 时工序副栏显示 `practice.restoredNote`「已恢复上次进度，接着做「…」」；`hasWork` 为真时首页 hero 显示「继续上次 →」（`.home-resume`）、导航「亲手一试」加「续」章（`.site-nav__resume`）。存档体积实测约 13.2 KB（其中 `mask` 12800 字符）。

---

## 八、接口设计

### 8.1 唯一接口：AI 师傅点评

```
POST /api/comment
Content-Type: application/json

{
  "material": { "wood": "梨木", "dried": true },
  "draft":    { "text": "雕版印刷", "font": "宋体" },
  "carve":    { "cleanRate": 94, "damageRate": 2, "timeSpent": 186 },
  "print":    { "evenness": 88, "offset": 3, "rubs": 14, "tear": false },
  "total": 79
}
```

响应：

```json
{ "comment": "墨刷得匀，手上已经有几分稳当了……", "cached": false }
```

### 8.2 服务端实现要点

- Express 单文件，`POST /api/comment` 转发至 DeepSeek `chat/completions`；
- 系统提示词固定为"扬州雕版刻印社老师傅"的人设，要求 80–150 字、口语、先肯定再指出一处具体问题、不夸张；
- **API Key 只存于服务器环境变量 `DEEPSEEK_API_KEY`**，绝不进入前端代码与 Git 仓库；
- 限流：同一 IP 每分钟最多 5 次，超过返回 429 + 内置兜底文案；
- 超时 8 秒，超时或报错一律降级为内置文案（保证演示不卡壳）。

### 8.3 环境变量

```
server/.env
DEEPSEEK_API_KEY=（在此填写平台申请的 Key；留空则接口降级）
PORT=3001
ALLOWED_ORIGIN=https://<用户名>.github.io,http://<公网IP>
```

`server/.env` 必须写入 `.gitignore`；仓库中只保留 `server/.env.example`。

> **v2.14 实现口径**（`server/index.js` + `src/utils/aiComment.js` + `ResultStep.jsx`）：① 请求体字段：`lang`（`zh` / `en`）、`material:{ wood, dried }`、`draft:{ text, font }`、`carve:{ cleanRate, damageRate, timeSpent }`、`print:{ evenness, offset, rubs, tear }`、`total`；前端把 0–1 的率换算为百分数（`cleanRate 100`、`offset 0.9`、`evenness 100`），`wood / font` 传 id（`pear / song` 等），由服务端映射中英文名写入提示词。② 服务端 `sanitizePayload`：只保留白名单字段，`text` 去控制字符、≤24 字符（2–6 字规则在前端写样时已校验）；`wood` 仅允许 `[a-z0-9_-]`；数值夹紧 0–100（时间 0–86400、圈数 0–999），非法结构返回 400。③ 响应：成功 `{ comment, cached: false }`；失败 `{ error }`（`bad_request / bad_json / too_large / rate_limited / not_configured / upstream_error / upstream_empty / timeout / not_found / server_error`），HTTP 400 / 413 / 429 / 502 / 503 / 504，`429` 带 `Retry-After`。④ 前端 `VITE_API_BASE`：未设 → 同源 `/api`（`vite.config.js` 的 `server.proxy / preview.proxy` 与线上 Nginx 反代同一路径）；`off / static`（`.env.pages` + `npm run build:pages`）→ 纯静态置灰；`http://…` 且页面为 https → 混合内容置灰；超时 8000 ms。⑤ 缓存与降级：成功点评写入 `state.comment = { lang, text, fallback:false }` 并持久化到 `diaoban.work.v1`，同一语言下再次点开只展开不重发；失败时显示内置 `result.commentFallback`（中英各一份）并附 `result.commentBusyNote`，不写入存档（下次点开可再请教）。

---

## 九、部署方案

### 9.1 双目标部署

| 目标 | 地址形态 | 用途 |
|---|---|---|
| GitHub Pages | `https://leeya99.github.io/diaoban-qiannian-kehen/` | 代码托管 + 主演示入口（纯静态，随 `gh-pages` 分支发布；点评失败静默用备用文案） |
| 华为云 Flexus | `http://113.44.172.70/` | 完整功能演示（含真实 DeepSeek 点评），答辩现场试用 |

### 9.2 服务器约束与应对

| 约束 | 应对 |
|---|---|
| 2 Mbps 峰值带宽（≈250 KB/s） | 实测首屏：CSS 251 KB + JS 139 KB（gzip）+ 首页背景画 168 KB（WebP）→ FCP 约 1.9 s；图片全部 WebP，字体按 unicode-range 分片按需加载；不使用视频或大图轮播 |
| 2 GiB 内存 | **不在服务器上构建**。本地 `npm run build`，只把 `dist/` 用 `scp` 传上去 |
| Ubuntu 24.04 | Nginx 托管 `dist/`，Node 仅跑 comment 服务，用 pm2 守护 |
| 大陆机房 | 不绑域名（备案需 2–3 周，来不及），直接用 IP 访问；安全组放行 22 / 80（3001 只绑 `127.0.0.1`，无需对外） |
| HTTPS 混合内容 | GitHub Pages 为 https 页面，无法请求华为云 http 接口（会被浏览器拦截）。Pages 版采用默认构建：点评按钮可点击，接口不通时静默切换站内备用文案；要真实点评请访问华为云地址（`build:pages` 置灰版保留为可选） |
| 4 个月后到期 | 代码以 GitHub 为唯一真实源；服务器仅作演示副本，到期不影响作业 |

### 9.3 部署脚本思路

```
scripts/deploy.sh
  1. npm run check && rm -rf dist && npm run build
  2. scp -r dist/* root@<IP>:/var/www/diaoban/
  3. ssh root@<IP> "nginx -t && systemctl reload nginx"
  4. --with-api：上传 server/{index.js,package.json,package-lock.json,ecosystem.config.cjs} → npm ci --omit=dev → pm2 start|restart diaoban-api
```

> **v2.14 实现**：`scripts/deploy.sh` 已按上述流程写好（环境变量 `DEPLOY_HOST` / `DEPLOY_DIR` / `DEPLOY_PORT` / `API_DIR` / `SKIP_BUILD`）；服务器侧配置模板见 `server/nginx.conf.example`（80 端口 + `/api/` 反代 + 静态资源缓存）与 `server/ecosystem.config.cjs`（pm2，`TRUST_PROXY=1`）；`server/.env` 只在服务器填写，脚本不上传。GitHub Pages 纯静态构建：`npm run build:pages`（读根 `.env.pages` → `VITE_API_BASE=off`，AI 按钮置灰）。

> **v2.20 上线实况**：华为云 `113.44.172.70` 已按本节部署（`/var/www/diaoban`、`/opt/diaoban/server`、`pm2` 守护 `diaoban-api`、Nginx 反代 `/api/`）；GitHub Pages 实际走 `gh-pages` 分支（PAT 无 workflow 权限），地址见 9.1。更新前端只需本地 `npm run check && npm run build` 后 `scp -r dist/* root@113.44.172.70:/var/www/diaoban/`；改后端则同步 `server/` 到 `/opt/diaoban/server` 后 `pm2 restart diaoban-api`。

---

## 十、错误处理

| 场景 | 处理 |
|---|---|
| AI 接口超时 / 报错 / 无 key | 静默降级为内置文案，不弹错误框，不阻断流程 |
| Canvas 初始化失败（极旧浏览器） | 显示静态示意图 + 文字说明"请使用 Chrome / Edge 最新版"（v2.10 `CarveStep` 已实现 `.carve-fallback` 降级面板） |
| localStorage 不可用（隐私模式 / 配额满） | v2.13：`WorkContext` 探测写失败即置 `persistOk = false`，降级为内存状态并在实践页顶部提示 `practice.noPersist`「本次进度不会被保存，刷新后会从头开始」，流程不阻断（`tutorial.js` 教程已读记录同样降级为内存 Set）；存档损坏 / 缺项由 `sanitizeSaved` 截断到完整前缀，缺 `print` 时 `deriveStep` 回到印刷步 |
| 手机端触摸误触 | 刻刀半径加大；提供"辅助刻"模式 |
| 用户中途离开实践流程 | 顶部显示"继续上次"入口 |
| 导出 PNG 失败（`toBlob` 不支持 / 返回空） | v2.13：显示 `result.exportFail`「导出失败：请长按（或右键）上方印品图保存」，不弹错误框；印品仍可从成果页保存 |
| 成果页缺数据（绕过流程直接进入） | `ResultStep` 显示 `result.missingTitle / missingLead` 与返回按钮（派发 `RESET_STEP` 回缺少的工序）；正常流程下 `deriveStep` 已阻止无数据进入成果页 |

---

## 十一、验收标准（第一版完成 = 全部满足）

| 编号 | 标准 | 验证方式 |
|---|---|---|
| V1 | 两个部署地址均可正常打开首页 | 浏览器访问截图 |
| V2 | 三层导航（首页→板块→详情）全部可点通，无死链 | 手工遍历 |
| V3 | 历史 / 文物 / 传承人内容齐全（8/10/14 条，传承人分 7 组） | 条目计数 |
| V4 | 四段工序（含制版四小步）可从第一步连续走到成果页 | 完整走一遍 |
| V5 | 刻漏、墨不匀会真实影响印品与分数 | 故意乱刻、乱刷，验证分数下降 |
| V6 | 成果页可导出 PNG，图片上能看到自己刻的字 | 下载查看 |
| V7 | AI 点评可返回（断网/无 key 时为兜底文案） | 拔网线测试 |
| V8 | 手机端（375px 宽）四个模块可完整操作 | Chrome 设备模拟 |
| V9 | 首屏加载 < 3 秒（2 Mbps 模拟） | DevTools 限速 |
| V10 | `npm ci && npm run build` 在干净环境可成功 | 全新 clone 后执行 |
| V11 | 中 / EN 切换：六个页面界面 + 全部内容数据完整切换，无漏译；刷新后保持；`html lang` 同步；英文下标题横排斜体、导航不换行不溢出 | 中英文各走一遍 + 窄屏检查 |

---

## 十二、暂不实现内容（明确边界）

- 用户系统、后台管理、数据库
- 真实 3D / WebGL
- 音视频内容
- 中 / 英以外的其他语言（v2.0 起中英双语为必做，见 3.5）
- 在线交易与文创
- 文物高清原图下载
- 除"师傅点评"以外的任何 AI 功能（问答浮窗列为 Could have，不进第一版）

---

## 十三、资料来源

| 内容 | 来源 |
|---|---|
| 非遗名录、项目编号、保护单位、传承人（国家级） | 中国非物质文化遗产网 · 中国非物质文化遗产数字博物馆 ihchina.cn |
| 省级传承人（青海 / 四川 / 江苏 / 福建） | 青海省非遗网、四川省德格县政府公示（2017）、江苏省 / 福建省文旅公开信息、地方媒体 |
| 历史沿革、工艺流程、工艺特征 | 同上；《中国雕版印刷技艺》词条 |
| 文物基本信息、藏地与著录 | 各馆藏机构公开著录（大英图书馆、中国国家图书馆、故宫博物院、南京金陵刻经处、德格印经院等） |
| 传承人故事、口述 | 公开媒体报道（腾讯新闻《与时光对刻，五代人的雕版春秋》等） |
| 制版四步（上版 / 刻版 / 打空 / 拉线）、清代《龙藏》经版数据 | 中国国家版本馆展陈，2026-12-11 作者实地拍摄（存档于 `references/国家版本馆/`） |
| 参考产品形态 | 剪纸模拟器、剪纸非遗实践平台 |
| 视觉参考 | CGTN《千年调·宋代山水花鸟》数字特展（2023） |

> 核实说明（v1.5）：广陵古籍刻印社为 **1958 年筹建、1960 年正式成立**（广陵书社官网作 1960 年成立；人民网 2019 年报道称 1958 年"搭建雏形"；扬州市商务局 2021 年简介作"始建于 1958 年"），两种说法各有依据，统一表述为"1958 年筹建、1960 年成立"。
> 传承人级别以中国非物质文化遗产网传承人条目为准（国家级），省级以各省文旅部门 / 非遗名录及地方政府公示为准（v1.7）：陈美琦 2026 年 9 月扬州市图书馆讲座公告明确为"江苏省非物质文化遗产项目雕版印刷技艺代表性传承人"（1976 年生于雕版世家）。

---

## 十四、AI 使用声明（写在 About 页）

1. 本站的开发过程全程使用 AI 辅助（需求梳理、设计、编码、调试），开发记录见 `QA_History.md`；
2. 站内「师傅点评」由大语言模型（DeepSeek）实时生成，非真人留言；
3. 文物配图 **10 件均为实物照片**并逐图标注来源与授权：开放许可 / 公共领域（大英图书馆 Flickr Commons、大都会艺术博物馆 Open Access CC0、书格 shuge.org 公共领域扫描）、作者自摄（《龙藏》经版，2026-12-11 摄于中国国家版本馆）、媒体与政府网站报道配图（新华网、中国新闻网、高平市人民政府网，仅作课程教学引用、版权归原发布方并已署名）；**全站文物无 AI 生成示意图**；
4. 人物配图 14 位均为真实照片（v2.12）：13 位为本人公开报道照片或受访者供图，1 位（多吉登次）为展陈资料图并在图注中如实注明；代表作照片区分「实物照片 / 同类实物参照」，写明「配图内容」与实际来源；
5. 金鱼与五个模块转场的国画图案（版心鱼尾 / 宝相花 / 丹顶鹤 / 墨竹朱印，以及朱文印的印泥底稿）为 AI 生成的水墨示意画，不是文物原件或名家真迹；**首页首屏背景画《晾纸场》为 AI 生成的水墨示意插画（非历史场景实拍）**；朱文印「千年刻痕」四字用「汉标赵孟頫行楷闲居赋」字库（赵孟頫《闲居赋》行书字形，字格网标注免费商用）以图像方式排入，字体文件不随站点分发；画面为示意，不作版本鉴定依据；
6. 站内「师傅点评」在接口不可用时回落到内置兜底文案，不冒充 AI 生成；
7. 所有史实与非遗信息以中国非物质文化遗产网（ihchina.cn）及各馆藏机构、政府公开信息为准，并已在 About 页「资料来源」中逐条列出（v2.16 落地，与本节一致）。

---

## 附录 A　内容清单（核实版，2026-12-15）

> **核查说明**：逐条检索中国非物质文化遗产网（ihchina.cn）、故宫博物院、中国国家图书馆、光明日报 / 新华日报 / 人民网 / 中国新闻社等公开资料，并对照 2026-12-11 中国国家版本馆实地照片。
> **相对前稿的更正**：① 传承人清单经两轮补全——雕版类非遗分 Ⅷ-78 / Ⅷ-79 / Ⅷ-80 三个独立项目编号、7 个申报地组，主档最终为 **14 位（7 国家级 + 7 省级）**，按项目分组呈现（详见 A.3）；② 广陵古籍刻印社 **1958 年筹建、1960 年成立**；③ 藏地统一写作"大英图书馆（British Library）"。
> **定稿说明（v1.9）**：文物 10 件、传承人 7 组 14 位、作者署名（liya）均已确认；标"待核"者是正文小字里的次要信息（如市级传人级别、个别藏地），不影响主档，开发时按现稿写、答辩前若查到再补。

### A.1 千年雕版 · 时间轴 8 节点（唐 → 当代）

| # | 节点 | 大事 | 代表作 | 刻书中心 |
|---|---|---|---|---|
| 1 | 唐（618–907）· 肇始 | 雕版印刷出现，早期多印佛经、经咒、历书与字书 | 《金刚般若波罗蜜经》（咸通九年，868；敦煌藏经洞出土，今藏大英图书馆） | 长安、成都、敦煌 |
| 2 | 五代（907–960）· 官刻发端 | 后唐长兴三年（932）冯道、李愚奏请依《开成石经》校刻《九经》，国子监主持；历后唐、后晋、后汉、后周，至后周广顺三年（953）成，历时约 22 年，世称"五代监本九经" | 《监本九经》（已佚）；敦煌出土五代刻本残卷 | 开封（国子监）、成都、杭州、金陵、福州 |
| 3 | 宋（960–1279）· 鼎盛 | 开宝四年（971）太祖命张从信赴益州（成都）雕造大藏经，太平兴国八年（983）成，刻版 13 万块、1076 部 5048 卷，世称《开宝藏》；庆历间（1041–1048）毕昇发明泥活字；官刻、坊刻、家刻三大系统形成 | 《开宝藏》；宋刻本《金刚经》 | 汴京（开封）、临安（杭州）、成都、建阳（福建） |
| 4 | 元（1271–1368）· 套印与活字 | 至元六年（1340）中兴路资福寺（今湖北荆州）刊朱墨套印《金刚经注解》，现存最早木刻套色印本；王祯创木活字与转轮排字盘，大德二年（1298）试印《旌德县志》 | 《金刚经注解》（1340）；王祯《造活字印书法》（附《农书》） | 杭州、建阳、平阳（今山西临汾） |
| 5 | 明（1368–1644）· 饾版拱花 | 胡正言在南京刊《十竹斋书画谱》（1619 始刻，1627 成，1633 汇订）与《十竹斋笺谱》（崇祯十七年，1644）；饾版分色套印、拱花压印成熟；闵、凌套印本与版画插图鼎盛 | 《十竹斋书画谱》《十竹斋笺谱》 | 北京、南京、杭州、建阳（刻工以徽州虬村黄氏最著） |
| 6 | 清（1644–1911）· 殿本全盛 | 康熙十九年（1680）设武英殿修书处；康熙五十五年（1716）《康熙字典》武英殿刻本；雍正十三年（1735）—乾隆三年（1738）刻成《龙藏》，雕版 79036 块；扬州诗局刻《全唐诗》 | 《康熙字典》（殿本）、《龙藏》经版 | 北京（武英殿）、扬州（诗局）、苏州、杭州 |
| 7 | 近现代（1840–1949）· 衰落与坚守 | 同治五年（1866）杨仁山（杨文会）在南京创办金陵刻经处，世称"金陵本"；1933 年鲁迅、郑振铎编《北平笺谱》，荣宝斋刻印；1934 年荣宝斋重刻《十竹斋笺谱》 | 金陵刻经处刻本；《北平笺谱》 | 南京（金陵刻经处）、北平（琉璃厂荣宝斋）、扬州（陈恒和书林） |
| 8 | 当代（1949– ）· 活态传承 | 1958 年扬州筹建、1960 年成立广陵古籍刻印社；2006 年扬州"雕版印刷技艺"、南京"金陵刻经印刷技艺"、德格"德格印经院藏族雕版印刷技艺"同入第一批国家级非遗名录；2009 年"中国雕版印刷技艺"入选联合国教科文组织人类非遗代表作名录；2022 年《龙藏》经版入藏中国国家版本馆中央总馆 | 当代复刻《金刚经》《十竹斋笺谱》等 | 扬州、南京、德格（四川甘孜） |

### A.2 版上乾坤 · 文物图鉴 10 件（定稿）

| # | 名称 | 年代 | 藏地 / 地点 | 一句释读 |
|---|---|---|---|---|
| 1 | 金刚般若波罗蜜经 | 唐·咸通九年（868） | 大英图书馆（英国伦敦） | 现存最早有确切纪年的雕版印刷品，卷首扉画《祇树给孤独园》 |
| 2 | 开宝藏 | 北宋·开宝四年（971）开雕—太平兴国八年（983） | 中国国家图书馆、高平市博物馆等（残卷） | 第一部官刻汉文大藏经，13 万块版；完整单卷存世仅约 12 件 |
| 3 | 金刚经注解（资福寺本） | 元·至元六年（1340） | 中国台湾"国家图书馆" | 现存最早木刻朱墨套色印本，比欧洲套印早百余年 |
| 4 | 十竹斋书画谱 | 明·1619 始刻，1633 汇订 | 待核（中国国家图书馆等有藏） | 胡正言辑，饾版分色套印代表 |
| 5 | 十竹斋笺谱 | 明·崇祯十七年（1644） | 中国国家图书馆（郑振铎捐赠初刻本） | 饾版 + 拱花，传统木版水印的巅峰 |
| 6 | 康熙字典（武英殿本） | 清·康熙五十五年（1716） | 故宫博物院等 | 清代殿本代表，武英殿修书处刊刻，收字 47035 个 |
| 7 | 龙藏经版 | 清·1735 开雕—1738 竣工 | 中国国家版本馆（2022 年起入藏） | 共 79036 块，1670 部 7240 卷；每块 75×29×4 cm、双面刻、梨木，重约 400 吨 |
| 8 | 金陵刻经处经版 | 清—民国 | 南京金陵刻经处（全国重点文保） | 藏经版 12.5 万余片，世界最大汉文木刻佛教经版收藏 |
| 9 | 北平笺谱 | 民国·1933 | 各图书馆有藏 | 鲁迅、郑振铎编选，荣宝斋刻印，近代笺谱抢救之作 |
| 10 | 德格印经院雕版 | 清—民国 | 四川德格印经院 | 藏文雕版库，至今仍用于印刷，活态传承 |

> 备选 / 可替换：第 4、9、10 件均可换成"菩萨像捺印版"（唐五代捺印佛像）。但"捺印"属印章式压印，与雕版刷印工艺有别，建议只在释读文字中提一句，不单列条目；若作者偏好，替换第 10 件即可。

### A.3 守艺之人 · 传承人（按独立项目分组：国家级 / 省级）

> 分组依据：中国非物质文化遗产网国家级项目清单。雕版不是单一项目，而是 **Ⅷ-78 / Ⅷ-79 / Ⅷ-80 三个独立编号**；Ⅷ-78 下另有 4 个申报地（扬州、连城、杭州、同仁），共 **7 个组**。Ⅷ-77 木版水印（荣宝斋等）属另一项目，不列入主档。

**分组总览**

| 组 | 项目编号与名称（申报地 · 批次） | 国家级传承人 | 省级传承人 | 组内其他（研究底稿，v2.17 起站内不展示） |
|---|---|---|---|---|
| 1 | Ⅷ-78 雕版印刷技艺（江苏扬州 · 2006 第一批） | 陈义时 | 陈美琦（江苏省级） | 扬州市级：张永林；原社长陆文彬（级别待核） |
| 2 | Ⅷ-78 雕版印刷技艺（福建连城四堡 · 2008 第二批） | — | 马力、邹荧生（福建省级） | 县级：马华骠 |
| 3 | Ⅷ-78 雕版印刷技艺（杭州雕版印刷技艺）（浙江杭州 · 2011 第三批） | 黄小建 | — | 杭州市级：黄捷成（黄小建之子） |
| 4 | Ⅷ-78 雕版印刷技艺（同仁刻版印刷技艺）（青海同仁 · 2011 第三批） | 夏吾他 | 夏吾李加（青海省级） | 州级：桑杰加（夏吾他之子） |
| 5 | Ⅷ-79 金陵刻经印刷技艺（江苏南京 · 2006 第一批） | 马萌青 | 邓清之（江苏省级） | 第八代：王康（级别待核） |
| 6 | Ⅷ-80 德格印经院藏族雕版印刷技艺（四川德格 · 2006 第一批） | 彭措泽仁 | 西绕彭措（雕版）、拥措（造纸）（四川省级） | 代际传承人：充巴、白玛曲珍、巴拥（级别未查到公开认定） |
| 7 | Ⅷ-80 藏族雕版印刷技艺（波罗古泽刻版制作技艺）（西藏江达 · 2008 第二批） | 多吉登次、泽培 | —（未查到公开省级名单） | 无 |

**主档人物（14 位）**

| # | 姓名 | 生年 | 级别 | 项目组 / 批次（序号） | 单位 / 地区 | 介绍中要写的要点 |
|---|---|---|---|---|---|---|
| 1 | 陈义时 | 1947.11 | **国家级** | Ⅷ-78 扬州 · 第一批（01-0191） | 扬州广陵古籍刻印社 | 雕版世家第四代，擅宋体、楷体；传女陈美琦；2026 年仍收徒 |
| 2 | 陈美琦 | 1976 | **省级**（江苏省级） | Ⅷ-78 扬州 · 江苏省级 | 广陵古籍刻印社雕版印刷传习所所长 | 陈义时之女，江苏省级非遗代表性传承人、高级工艺美术师 |
| 3 | 马力 | 1984.10 | **省级**（福建省级） | Ⅷ-78 连城四堡 · 福建省级 | 福建连城四堡镇 | 四堡雕版第十六代传人；恢复明清四堡雕版流程、探索套色印刷 |
| 4 | 邹荧生 | 1963.12 | **省级**（福建省级） | Ⅷ-78 连城四堡 · 福建省级 | 福建连城四堡镇 | 邹氏雕版第十五代传人，1978 年起师从邹志福 |
| 5 | 黄小建 | 1953.05 | **国家级** | Ⅷ-78 杭州 · 第五批（05-2774） | 杭州黄小建雕版艺术工作室 | 恢复失传的饾版拱花术，复刻《十竹斋画谱》 |
| 6 | 夏吾他 | 1962.03 | **国家级** | Ⅷ-78 同仁 · 第五批（05-2775） | 青海同仁市年都乎乡卓隆村 | 藏族，师从仁青先；1984 年起收徒，学徒 230 余人；2015 年曾任青海省级 |
| 7 | 夏吾李加 | 未公开 | **省级**（青海省级） | Ⅷ-78 同仁 · 2015 年青海省第三批省级 | 青海同仁县 | 同仁刻版印刷技艺省级代表性传承人（青海省非遗名录） |
| 8 | 马萌青 | 1963.09 | **国家级** | Ⅷ-79 金陵刻经 · 第四批（04-1863） | 南京金陵刻经处 | 回族，第六代传人，该技艺唯一国家级；刻版与古版修复 |
| 9 | 邓清之 | 未公开 | **省级**（江苏省级） | Ⅷ-79 金陵刻经 · 江苏省级 | 南京金陵刻经处 | 师从马萌青，第七代传人，金陵刻经处百余年来唯一女传人 |
| 10 | 彭措泽仁 | 1955.10 | **国家级** | Ⅷ-80 德格印经院 · 第一批（01-0192） | 四川德格印经院 | 1980 年师从泽批，刻版 5000 余张（另有 8000 余张说），兼校对修复 |
| 11 | 西绕彭措 | 1967（待核：2017 年德格县政府公示 54 岁） | **省级**（四川省级） | Ⅷ-80 德格印经院 · 四川省级（雕版技艺） | 四川德格印经院 | 彭措泽仁之徒，长期在印经院从事雕版 |
| 12 | 拥措 | 约 1968（2017 年 49 岁） | **省级**（四川省级） | Ⅷ-80 德格印经院 · 四川省级（造纸技艺） | 四川德格印经院 | 德格藏纸（瑞香狼毒草）制作技艺，与雕版印刷配套 |
| 13 | 多吉登次 | 1924.04 | **国家级** | Ⅷ-80 波罗古泽 · 第三批（03-1338） | 西藏江达县波罗乡 | 佛像版与精细花饰见长；1952 年前后参与德格经院经版修复；**在世情况未查到公开信息，页面不写"已故"也不写"在世"** |
| 14 | 泽培 | 1963.04 | **国家级** | Ⅷ-80 波罗古泽 · 第五批（05-2776） | 西藏江达县波罗乡 | 师从父亲桑培，1978 年在德格印经院学艺五年；学徒 200 余人；曾任自治区级 |

> **写法要求（M4 与卡片文案）**：每张人物卡必须有级别标签（**国家级** / **省级**），人物介绍首句写成"×××，×××代表性传承人（国家级/省级），项目：……"；不得把省级传人笼统写成"国家级传承人"。
> **口径**（用户 2026-12-15 定）：用"**省级**"对标"国家级"，不用"省部级"；具体条目仍注明所属省份（如"江苏省级"）。
> **未列入 / 待核**：张永林、黄捷成等市级传人、王康等代际传人、陆文彬（级别两说）以及充巴、白玛曲珍、巴拥（德格印经院代际传承人，未查到省级以上认定）仅作研究底稿记录；**v2.17 起站内已移除组内「备注」栏，不再展示**。
> **未纳入的独立项目**：Ⅷ-77 木版水印技艺（荣宝斋崇德福、王丽菊、高文英、肖刚；朵云轩；杭州十竹斋）——项目名与雕版不同，不占主档，仅在《十竹斋笺谱》文物条目中提及饾版拱花。

### A.4 配图落实情况（v2.5：10 件全部实物照片，2026-12-18）

| 文物 | 实际采用配图 | 来源 / 许可 | 站内文件（`public/images/relics/`） | 备注 |
|---|---|---|---|---|
| 1 金刚经（868） | **实物照片**：卷首扉画《祇树给孤独园》与经文（Or.8210/P.2） | 大英图书馆 Flickr Commons，No known copyright restrictions（公共领域） | `diamond-sutra-868.webp`（1200×900，283 KB） | 源图 1023×616；补边色为装裱纸色；来源 https://www.flickr.com/photos/britishlibrary/12459240784 |
| 2 开宝藏（971–983） | **实物照片**：北宋开宝年间刻本《大云经》残卷（局部） | 高平市人民政府网《高平市博物馆馆藏文物精赏——开宝藏》，图源高平市博物馆（课程教学引用） | `kaibao-canon.webp`（1200×900，223 KB） | 源图 1080×627；原右下"公众号：高平文物"水印已用纸边纹理羽化覆盖 |
| 3 资福寺金刚经（1340） | **实物照片**：元至正元年资福寺刊朱墨套印本，经折装展开 | 中国新闻网 2012-12-04 报道《世存最早的朱墨双色印本国宝级〈金刚般若波罗蜜经〉》（课程教学引用） | `zifusi-diamond-sutra-commentary.webp`（1200×900，77 KB） | 源图仅 561×374，放大 1.6× 并补白边，清晰度一般（可后续换高情图） |
| 4 十竹斋书画谱（1633） | **实物照片**：明崇祯六年汇订本花鸟页 | 大都会艺术博物馆 Open Access，object 63366，**CC0** | `shizhuzhai-shuhuapu.webp`（1200×900，32 KB） | 源图 4000×2667（仅缩到 1200×900，细节最好的一张） |
| 5 十竹斋笺谱（1644） | **实物照片**：民国二十三年荣宝斋重刻本，鹤与蝶笺两开 | 书格（shuge.org）《十竹斋笺谱初集》民国刊本，公共领域 | `shizhuzhai-jianpu.webp`（1200×900，32 KB） | 源图 939×5000 长卷，取 y3750–5000 一段（含上下两开），补边色为纸色；`imageCredit` 亦写"两开" |
| 6 康熙字典（1716 武英殿本） | **实物照片**：书名页（双龙纹）、正文页、御制序 | 书格（shuge.org）公共领域扫描；清康熙五十五年（1716）内府刊本 | `kangxi-dictionary-cover.webp` / `-page.webp` / `-preface.webp` | 书名页有"御製康熙字典"双龙纹，辨识度最高；正文页可见四周双边、界行 |
| 7 龙藏经版（79036 块） | **作者自摄**实物照 | 作者 liya，2026-12-11 摄于中国国家版本馆 | `longzang-woodblock.webp`（1200×900，52 KB） | 文物本身（1738 年竣工）已过著作权保护期；馆方/媒体所摄经版照片有摄影著作权，故用自摄 |
| 8 金陵刻经处经版 | **实物照片**：传承人在棠梨木经版上镌刻（2022） | 新华网 2022-04-22《新华全媒+丨我在金陵刻经处"雕"古籍》，新华社记者 李博 摄（课程教学引用，版权归新华社） | `jinling-kejing-blocks.webp`（1200×900，60 KB） | 源图 1023×682；画面内保留新华社水印并在署名写明记者 |
| 9 北平笺谱（1933） | **实物照片**：金鱼笺（彩色套印）、书名页（沈尹默题签）、牌记 | 书格（shuge.org）公共领域扫描 | `beiping-jianpu-goldfish.webp` / `-title.webp` / `-colophon.webp` | 金鱼笺与 3.4.7「金鱼木版水印转场」恰好呼应；牌记记录"1933 年 9 月……选材、印造一百部" |
| 10 德格印经院雕版 | **实物照片**：经版库房与架上经版走廊（2021） | 新华网 2021-10-15《"飞阅"中国：走进德格印经院》，张可凡 摄（课程教学引用，版权归新华社） | `derge-parkhang.webp`（1200×900，56 KB） | 源图 800×533，轻度放大至 1200×900；tibet.cn / degeparkhang.org 图片多为造纸花果，改用新华网组图第 6 张 |

**结论**：10 件文物 **10 件均为实物照片（共 14 张，含康熙字典、北平笺谱的补充图版）**，示意图 0 件；每张的 `imageCredit`（中英双语）写明版本 / 页面与来源，来源性质分四类——公共领域 / 开放许可 6 件、作者自摄 1 件、媒体与政府网站配图 4 张（仅课程教学引用并署名）。原 AI 示意图草稿（`.workbuddy/relic-ai/`，用户否决）未入站；`public/images/illustrations/placeholder.svg` 仅留作加载失败占位，无条目引用。

### A.4.b 守艺之人照片与代表作配图（v2.12，2026-12-20）

**传承人照片 14 / 14 真实照片**（`public/images/inheritors/`，600×600 WebP；13 位本人报道照片 + 1 位展陈资料图如实注明）：

| # | 传承人 | 来源 / 摄影 | 性质 | 站内文件 |
|---|---|---|---|---|
| 1 | 陈义时 | 扬州网《陈义时：毕生守祖艺 拳刀传非遗》（2021-10-17，张卓君 摄） | 本人报道照片 | `chenyishi.webp`（600×600） |
| 2 | 陈美琦 | 扬州网《陈义时：毕生守祖艺 拳刀传非遗》配图（2021-10-17，张卓君 摄） | 本人报道照片 | `chenmeiqi.webp`（600×600） |
| 3 | 马力 | 中国新闻网四堡雕版印刷报道配图（2015-08-20，张斌 摄） | 本人报道照片 | `mali.webp`（600×600） |
| 4 | 邹荧生 | 台海网转载中新网《探访明清著名雕版印刷基地——福建连城四堡》（2016-08-02，张斌 摄） | 本人报道照片（v2.12 新增） | `zouyingsheng.webp`（600×600） |
| 5 | 黄小建 | 腾讯新闻《文化中国行·长江之歌丨一把刻刀，雕琢千年光阴》（2024-11-05） | 本人报道照片 | `huangxiaojian.webp`（600×600） |
| 6 | 夏吾他 | 青海新闻网《刻板上的“舞者”夏吾他》（2024-06-30，受访者供图） | 本人报道照片 | `xiawuta.webp`（600×600） |
| 7 | 夏吾李加 | 青海日报《灿若繁星的高原“非遗”》（2023-12-13，王伟才 摄） | 本人报道照片 | `xiawulijia.webp`（600×600） |
| 8 | 马萌青 | 搜狐《金陵刻经处第六代刻版传人马萌青，刀锋上的匠人》配图 | 本人报道照片 | `mamengqing.webp`（600×600） |
| 9 | 邓清之 | 现代快报《金陵刻经处雕版唯一女性传承人邓清之》（2023-06-15） | 本人报道照片 | `dengqingzhi.webp`（600×600） |
| 10 | 彭措泽仁 | 中国非物质文化遗产网《你见过这些传承了千百年的民间艺术吗（十）》（韩斌、陈默 摄） | 本人报道照片 | `pengcuozeren.webp`（600×600） |
| 11 | 西绕彭措 | 百科TA说 · 地道风物《雕版｜一辈子做一件事，直到眼睛看不见》（2019-12-23） | 本人报道照片（v2.12 新增） | `xiraopengcuo.webp`（600×600） |
| 12 | 拥措 | 中国非物质文化遗产网《你见过这些传承了千百年的民间艺术吗（十）》（韩斌、陈默 摄） | 本人报道照片 | `yongcuo.webp`（600×600） |
| 13 | 多吉登次 | 资料图：波罗古泽刻版制作技艺展陈（搜狐号，2025-09-16；未检索到本人公开照片） | 展陈资料图（非本人，v2.12 起用） | `duojidengci.webp`（600×600） |
| 14 | 泽培 | 新华社《国家级非遗传承人泽培：让“波罗木刻”生生不息》（詹彦 摄） | 本人报道照片 | `zepei.webp`（600×600） |

**代表作实物照片 27 / 27 真实照片**（`public/images/works/` 24 张 WebP + 3 件引用版上乾坤文物照片；逐条写入 `src/data/workPhotos.js`，`ref:false` 标「实物照片」6 件、`ref:true` 标「同类实物参照」18 件、文物参照 3 件）：

| # | 传承人 | 代表作（图录名） | 配图标签 | 来源 / 配图说明 |
|---|---|---|---|---|
| 1 | 陈义时 | 北平笺谱 | 实物参照（版上乾坤·北平笺谱） | 民国二十二年（1933）刊本金鱼笺｜书格公共领域扫描 |
| 2 | 陈义时 | 绿杨笺谱 | 实物照片 | 沐版社《绿杨城郭是扬州 绿杨仿古名笺》（微信公众号） |
| 3 | 陈义时 | 里堂道听录 | 同类实物参照 | 孔夫子旧书网（书影；广陵书社现代排印本，非雕版原书） |
| 4 | 陈义时 | 唐诗三百首 | 同类实物参照 | 孔夫子旧书网（拍品图；清光绪扫叶山房刻本内页） |
| 5 | 陈义时 | 四明丛书 | 同类实物参照 | 中国宁波网《宁波天一阁新发现张寿镛〈四明丛书〉稿抄本》 |
| 6 | 马力 | 兰亭集序雕版 | 实物照片 | 闽西新闻网《龙岩连城非遗四堡雕版工艺传承人马力创作〈兰亭集序〉》（2014-07-15） |
| 7 | 邹荧生 | 幼学故事琼林 | 同类实物参照 | 孔夫子旧书网（拍品图） |
| 8 | 邹荧生 | 三字经 | 同类实物参照 | 孔夫子旧书网（拍品图） |
| 9 | 邹荧生 | 增广贤文 | 同类实物参照 | 孔夫子旧书网（拍品图） |
| 10 | 邹荧生 | 邹氏族谱 | 同类实物参照 | 孔夫子旧书网（拍品图） |
| 11 | 黄小建 | 十竹斋书画谱 | 实物参照（版上乾坤·十竹斋书画谱） | 明崇祯六年汇订本花鸟页｜大都会艺术博物馆 Open Access，CC0 |
| 12 | 黄小建 | 十竹斋笺谱 | 实物参照（版上乾坤·十竹斋笺谱） | 民国二十三年荣宝斋重刻本鹤与蝶笺两开｜书格 |
| 13 | 黄小建 | 湖山胜概 | 实物照片 | 中国新闻网《明代传世孤本〈湖山胜概〉复刻印版亮相浙江杭州》（2022-10-27） |
| 14 | 黄小建 | 唐女郎鱼玄机诗 | 同类实物参照 | 网易号《宋刻本〈唐女郎鱼玄机诗集〉》 |
| 15 | 夏吾他 | 嘉木样活佛全集 | 同类实物参照 | 拍好书（拍品图；清康熙内府刊红印本藏文梵夹装） |
| 16 | 夏吾他 | 洛桑成勒作品集 | 同类实物参照 | 孔夫子旧书网（拍品图） |
| 17 | 马萌青 | 西源录 | 实物照片 | 中国收藏热线（997788，拍品图；金陵刻经处刻本内页） |
| 18 | 马萌青 | 上善栖霞 | 实物照片 | 微信公众号“大报恩寺遗址景区”《刀尖上的舞者——马萌青》（2016-07-07） |
| 19 | 马萌青 | 玄奘法师译经图 | 同类实物参照 | 搜狐 · 网易号文章配图（《洪武南藏》扉画） |
| 20 | 马萌青 | 药师佛 | 同类实物参照 | 孔夫子旧书网（拍品图） |
| 21 | 马萌青 | 观音佛 | 同类实物参照 | 孔夫子旧书网（拍品图） |
| 22 | 马萌青 | 禅茶一味 | 同类实物参照 | 孔夫子旧书网（拍品图；弘一法师书法） |
| 23 | 彭措泽仁 | 德格经版 | 同类实物参照 | 中国西藏网《实拍｜德格印经院》（2019-07-23） |
| 24 | 彭措泽仁 | 格萨尔雕版 | 同类实物参照 | 封面新闻《关于格萨尔王的传奇 这套古籍影印版值得一看》（2019-11-29） |
| 25 | 彭措泽仁 | 大藏经复刻 | 同类实物参照 | 微博 · 德格印经院晒版（图源：微博） |
| 26 | 拥措 | 德格藏纸 | 实物照片 | 华夏收藏网（拍品图） |
| 27 | 泽培 | 丹珠尔经版 | 同类实物参照 | 工人日报《波罗古泽木刻大师朗加的“木刻经”》（2018-05-26） |

**结论（v2.12）**：守艺之人模块手绘 SVG 人物形象与 `WorkPlate.jsx` 六形制 SVG 例题均已退场（`PersonPortrait.jsx` 仅作人物图加载失败兜底，当前无条目引用）；人物 14 张（`public/images/inheritors/`）与作品 24 张（`public/images/works/`）均为公开网页可检索的真实照片，逐张在卡面 / 查看器写明来源与「配图内容」，其中 18 件作品照片与 3 件文物参照明确标为「同类实物参照 / 实物参照」并注明非传承人本人作品照片，不冒充原物。

### A.5 已确认事项（v2.5 全部落定）

1. **文物实物图**：已完成。v1.9 落 7 张（书格公共领域扫描 + 作者自摄）；v2.5 联网检索补齐其余 7 件（大英图书馆 Flickr Commons、大都会 CC0、书格、新华网 ×2、中新网、高平政府网），10 件全部为实物照片，见 A.4 / A.6。
2. **《龙藏》经版**：用作者自摄实物照；无公版经版实物高清图（见 A.4 第 7 行说明）。
3. **作者署名**：**liya**（`design.md` 与站点 About 页统一用此名）。
4. **文物 10 件名单**：定稿（附录 A.2）。
5. **传承人 7 组 14 位**（7 国家级 + 7 省级）：定稿（附录 A.3）。
6. **传承人配图与代表作（v2.12 定稿）**：14 位传承人全部真实照片（13 位本人报道照片 + 多吉登次展陈资料图并注明），27 件代表作全部真实照片（3 件文物参照 + 24 件 `workPhotos.js` 实拍 / 同类参照，明细见 A.4.b）；手绘 SVG 示意不再使用。代表作 `works`（「；」分条）卡片显示前 2 项、详情列全，未查到者留空并显示“公开报道未列具体代表作品。”，不编造。
7. **媒体 / 政府网站图片**：文物 4 张（新华网 2 张、中国新闻网 1 张、高平市人民政府网 1 张）+ 传承人照片 11 张，按课程教学合理使用引用；站内逐张署名，`sources.js` 的 `note` 注明版权归原发布方、如权利人异议即删除替换（About 页来源列表呈现）。

> 可选升级（非必须）：① 资福寺金刚经现用源图仅 561×374，清晰度一般，日后找到更高清图可原样替换（保持 1200×900）；② 若网络能访问 Wikimedia Commons，可考虑把媒体来源的 4 张替换为 PD / CC BY-SA 版本（需逐张标作者与许可）。

### A.6 已备图片素材清单（v1.9，2026-12-15）

**源文件**（`references/公版图/`）

| 文件 | 来源 URL | 许可 | 像素 |
|---|---|---|---|
| `康熙字典-书名页.jpg` | https://www.shuge.org/view/kang_xi_zi_dian/ （原图 02） | 公共领域 | 1500×1299 |
| `康熙字典-正文页.jpg` | 同上（原图 06） | 公共领域 | 1500×1311 |
| `康熙字典-御制序.jpg` | 同上（原图 23） | 公共领域 | 1000×1745 |
| `北平笺谱-金鱼笺.jpg` | https://www.shuge.org/view/beiping_jian_pu/ （原图 14） | 公共领域 | 1500×1294 |
| `北平笺谱-书名页.jpg` | 同上（原图 04） | 公共领域 | 1500×1253 |
| `北平笺谱-牌记.jpg` | 同上（原图 30） | 公共领域 | 1360×2346 |
| `北平笺谱-鲁迅题字.jpg` | 同上（原图 03，沈尹默题签 + 鲁迅手书） | 公共领域 | 877×1447 |

**站内用文件**（`references/公版图/web-ready/`，开发时复制到 `public/images/relics/`）

| 文件 | 尺寸 | 体积 | 用途 |
|---|---|---|---|
| `kangxi-dictionary-cover.webp` | 1000×866 | 91 KB | 康熙字典 · 卡片主图 |
| `kangxi-dictionary-page.webp` | 1000×874 | 88 KB | 康熙字典 · 详情页（正文，版框/界行） |
| `kangxi-dictionary-preface.webp` | 700×1222 | 104 KB | 康熙字典 · 详情页（御制序） |
| `beiping-jianpu-goldfish.webp` | 1000×863 | 22 KB | 北平笺谱 · 卡片主图（金鱼笺，彩色套印） |
| `beiping-jianpu-title.webp` | 1000×835 | 27 KB | 北平笺谱 · 详情页（书名页） |
| `beiping-jianpu-colophon.webp` | 800×1380 | 38 KB | 北平笺谱 · 详情页（牌记） |
| `longzang-woodblock.webp` | 1200×900 | 52 KB | 龙藏经版 · 卡片主图（作者自摄） |

> 图注统一写法示例："清康熙五十五年（1716）内府刊本 · 书名页｜来源：书格（shuge.org）公共领域扫描"；"作者 liya 摄于中国国家版本馆，2026-12-11"。

**AI 生成背景画（v2.3，`public/images/backdrop/`）**

| 文件 | 尺寸 | 体积 | 来源与处理 |
|---|---|---|---|
| `home-scene.webp` | 1536×940 | 167 KB | 首页首屏背景画《晾纸场》（晾纸架、刻工、远山）。2026-12-18 用 WorkBuddy ImageGen 生成 3 张候选（A 对称重彩作坊 / B 雕版特写 / C 淡彩水墨），作者选定 C；原图 1536×1024，裁去底部 84 px 去掉平台自带"AI生成 WORKBUDDY"水印，逐通道校色使纸底均值 = `--paper-100`（243,235,219），转 WebP q82。候选原图在 `.workbuddy/bgproposals/`（不入库）。标注：AI 生成示意插画。 |

**金鱼转场色版（v2.6 / v2.8，`public/images/transition/`）**

| 文件 | 尺寸 / 体积 | 说明 |
|---|---|---|
| `goldfish-ink.webp` | 1400×900 / 32 KB | 墨版：墨色鱼身与淡墨尾（AI 生成国画写意金鱼的墨色层） |
| `goldfish-ochre.webp` | 1400×900 / 35 KB | 赭石版：赭色长尾与鳍（`multiply` 叠印） |
| `goldfish-zhu.webp` | 1400×900 / 15 KB | 朱砂版：朱红鱼头与背斑（`multiply` 叠印） |
| `goldfish-dye.webp` | 1400×900 / 62 KB | 染版（v2.8）：整鱼朱砂水色，头深尾浅；只用于染红阶段，3.78 s 起淡出 |

**模块转场色版（v2.15，`public/images/transition/`）**

| 文件 | 尺寸 / 体积 | 说明 |
|---|---|---|
| `tr-fishtail-frame.webp` | 1120×720 / 130 KB | 鱼尾·墨线版：宋版双边版框 + 界行 + 中缝 |
| `tr-fishtail-tail-ink.webp` | 1120×720 / 15 KB | 鱼尾·淡墨版（由朱尾形状改灰墨） |
| `tr-fishtail-tail-red.webp` | 1120×720 / 35 KB | 鱼尾·朱砂版 |
| `tr-lotus-line.webp` / `light` / `deep` / `core` | 1120×720 / 149 / 218 / 100 / 13 KB | 宝相花：墨线 / 浅朱外瓣 / 深朱内瓣 / 花心浓朱 |
| `tr-crane-light.webp` / `dark` / `crown` | 1120×720 / 95 / 30 / 3 KB | 丹顶鹤：淡墨身形 / 浓墨翅尾 / 丹顶朱 |
| `tr-seal-ink.webp` / `tr-seal-red.webp` | 1120×720 / 13 / 46 KB | 朱文印（赵体「千年刻痕」）：淡墨反字版 / 朱砂印面版 |
| `tr-bamboo-stalk.webp` / `leaf` / `seal` | 1120×720 / 180 / 67 / 4 KB | 墨竹朱印：淡墨竹竿 / 浓墨竹叶 / 朱印 |

- 底稿均为 AI 生成稿（WorkBuddy ImageGen，1536×1024，输入提示强调「传统水墨写意 / 木版水印 / 十竹斋笺谱 / 不题字不落款无水印」），原图转 JPEG 归档在 `generated-images/transition-{fishtail,lotus,crane,bamboo,seal-zhao}.jpg`。朱文印的印面文字不是 AI 直出：先用 AI 印蜕，后按作者要求改用「汉标赵孟頫行楷闲居赋」字库重制并叠加原朱砂质感。
- 拆色与合成由本地脚本 `.workbuddy/make-transition-plates.py` 完成（`.workbuddy/` 不入库）：去纸底 → 反混色 → 分色 → 去平台角标 → WebP（quality 88）。目检对比图在 `.workbuddy/drafts-v215/preview/plates-<motif>.jpg`。
- 字体授权：汉标赵孟頫行楷闲居赋（真迹小字库）—— 字格网（5ifont.cn）页面标注「免费商用」；本站只把四字渲染为位图，不分发字体文件。若日后公开上线，上线前复核授权页并留存截图。

> 已弃用并删除：`public/images/textures/woodblock-ink.webp`（清代大藏经雕版照片转的墨褐色底纹，v2.2 试验；作者否决"像砖头 / 太丑"）。原始照片仍在 `references/国家版本馆/05-实物-清代大藏经雕版.jpg`，文物条目里继续用。

**新增 7 张文物实物照片（v2.5，2026-12-18，`public/images/relics/`）**

| 站内文件 | 尺寸 / 体积 | 源图（`.workbuddy/photo-candidates/`） | 来源页（原始出处） | 授权 / 使用性质 | 处理 |
|---|---|---|---|---|---|
| `diamond-sutra-868.webp` | 1200×900 / 283 KB | `bl-diamond_b.jpg` 1023×616（`live.staticflickr.com/5533/12459240784_0e648f93f8_b.jpg`） | 大英图书馆 Flickr Commons：https://www.flickr.com/photos/britishlibrary/12459240784 | No known copyright restrictions（公共领域） | 补装裱纸色边到 4:3 |
| `kaibao-canon.webp` | 1200×900 / 223 KB | `kaibao-281389.jpg` 1080×627 | 高平市人民政府网《高平市博物馆馆藏文物精赏——开宝藏》：https://www.sxgp.gov.cn/zjgp/lsrw_426/202605/t20260506_2347321.shtml （图源高平市博物馆） | 政府网站发布配图，课程教学引用，署名高平市博物馆 | 补纸色边；`remove_watermark_patch(im,(745,560,1080,625),dx=-340)` 覆盖右下"公众号：高平文物"水印 |
| `zifusi-diamond-sutra-commentary.webp` | 1200×900 / 77 KB | `cns-116D.jpg` 561×374 | 中国新闻网 2012-12-04《世存最早的朱墨双色印本国宝级〈金刚般若波罗蜜经〉》：https://www.chinanews.com.cn/tw/2012/12-04/4381302.shtml | 媒体报道配图，课程教学引用，署名中国新闻网 | 补白边，放大 1.6×（上限） |
| `shizhuzhai-shuhuapu.webp` | 1200×900 / 32 KB | `met-LC-CP51_001.jpg` 4000×2667 | 大都会艺术博物馆 Open Access，object 63366：https://www.metmuseum.org/art/collection/search/63366 | **CC0（公共领域）** | 直接缩到 1200×900 |
| `shizhuzhai-jianpu.webp` | 1200×900 / 32 KB | `shuge-jianpu-1.jpg` 939×5000 | 书格《十竹斋笺谱初集（胡正言辑）民国二十三年荣宝斋刊本》：https://www.shuge.org/meet/topic/108918 | 公共领域扫描（书格） | 取 y3750–5000（含上下两开）补纸色边 |
| `jinling-kejing-blocks.webp` | 1200×900 / 60 KB | `xhjl-1.jpg` 1023×682 | 新华网 2022-04-22《新华全媒+丨我在金陵刻经处"雕"古籍》，新华社记者 李博 摄 | 新闻图片，课程教学引用，版权归新华社，已署名 | 补边到 4:3；保留原新华社水印 |
| `derge-parkhang.webp` | 1200×900 / 56 KB | `xhdege-6.jpg` 800×533 | 新华网 2021-10-15《"飞阅"中国：走进德格印经院》组图，张可凡 摄 | 新闻图片，课程教学引用，版权归新华社，已署名 | 补边到 4:3，放大 1.5× |

> **统一处理脚本**：`.workbuddy/process_relic_photos.py`（仅依赖 Pillow；`edge_color` 取四边像素中位色作补边底色 → `fit_4x3` 等比缩放居中贴入 1200×900 → WebP q84；`remove_watermark_patch` 做羽化遮盖；末尾输出 `.workbuddy/photo-candidates/final-sheet.jpg` 拼版供目视复核）。原始候选图约 3 MB 留在 `.workbuddy/photo-candidates/`，不入库。
>
> **未入站草稿**：`.workbuddy/relic-ai/`（2026-12-18 先用 ImageGen 生成的 4 张淡彩水墨示意图，作者看后否决"我要雕版文物实物照片"，已弃用，不引用）。
>
> **复核记录（2026-12-18，Edge headless CDP，`localhost:4173`）**：`#/relics` 中英桌面 1440×900 与移动 390×844 截图各 10 张卡片全部加载（`naturalWidth>0`，无坏图），无横向溢出；7 件新文物详情弹层（`?open=<id>`）大图 4:3 显示正常、图注署名与"资料来源"列表渲染完整，控制台 0 报错。
