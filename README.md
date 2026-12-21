# 雕版 · 千年刻痕

> 中国雕版印刷技艺交互式非遗研学网站 ｜《出版与人工智能》课程大作业 ｜ 作者：liya

用一条时间轴、十件实物、十四位守艺人读懂千年雕版，再亲手走一遍**选材 → 写样 → 制版 → 印刷**四道工序，让「刻得怎么样、墨刷得匀不匀」真的决定你印出来的那张纸。中英双语，桌面与手机皆可。

![首页](docs/screenshots/01-home.webp)

## 功能一览

| 板块 | 内容 | 看点 |
|---|---|---|
| 千年雕版（时间轴） | 唐 618 至当代 8 个节点：肇始、官刻发端、鼎盛、套印与活字、饾版拱花、殿本全盛、衰落与坚守、活态传承 | 点开节点看大事、代表作与刻书中心 |
| 版上乾坤（文物图鉴） | 10 件文物 14 张**实物照片**：金刚经 868、开宝藏、资福寺金刚经、十竹斋书画谱 / 笺谱、康熙字典、龙藏经版、金陵刻经处经版、北平笺谱、德格印经院雕版 | 逐张标注版本与来源（公共领域 / 开放许可 / 自摄 / 课程教学引用） |
| 守艺之人 | 7 组（Ⅷ-78 / Ⅷ-79 / Ⅷ-80）14 位传承人（7 国家级 + 7 省级）；**27 件代表作全部真实照片** | 人物照片 14/14 真实照片；代表作查看器区分「实物照片 / 同类实物参照 / 实物参照」并写明来源与「配图内容」 |
| 亲手一试 | ① 选材：5 种木料 + 刨木 + 干燥处理<br>② 写样：6 种字体 + 12 条现成字样 + 760 ms 翻面成反字<br>③ 制版：上版对正 → 描刻 → 打空 → 拉线（4 边框 + 界行）→ 修版；4 px 格栅统计刻净率 / 误伤率<br>④ 印刷：刷墨（12 分区均匀度）→ 覆纸（对齐偏移）→ 擦印（圈数）→ 揭纸（过快撕裂）<br>⑤ 成果：印品合成、四项雷达图、总分与五级等级、导出 PNG、请师傅点评、重新刻一版 | **印品真实反映手艺**：刻漏的字缺笔画、误伤挖空、没凿净糊墨、弱墨区发虚发浅、揭纸过快缺角裂纹；进度存 `localStorage`，刷新可续、隐私模式降级 |
| 关于 | 项目说明、资料来源（20 条分内容 / 图片 / 参考三类）、图片与素材许可、AI 使用声明 7 条、更新记录 10 条 | 全站可切中文 / English；栏内跳转不破坏路由 |

**转场**：从首页进入任意板块，播「金鱼木版水印」转场；板块之间跳转则换播目标板块自己的国画转场——千年雕版 = 版心鱼尾、版上乾坤 = 宝相花、守艺之人 = 丹顶鹤、亲手一试 = 朱文印「千年刻痕」、关于 = 墨竹朱印。时长统一 5.75 s，点击 / Esc / Enter / 空格可跳过；`prefers-reduced-motion` 下保留整条时间线，只去掉位移与弹跳。

**首页开场**：整屏墨晕（3.4 s）——墨滴带尾坠下、落点溅墨、湿墨边推开的墨晕露出背景画，题名逐字出墨；可点右上角「跳过开场」或按 Esc。若系统关闭了动画效果（浏览器会报告 `prefers-reduced-motion: reduce`），开场降级为约 1 s 的纯宣纸色淡出（不做墨团），题名与背景画直接浮现；此时首屏右上角另给「播放完整墨晕」按钮，点一下即可立即重播完整墨晕，并让本站转场 / 进场动效恢复完整版（记在本站 `localStorage`，不改系统设置）。

| 成果页与 AI 点评 | 印品（1320 px）与导出图（1800 px + 页脚） |
|---|---|
| ![成果页](docs/screenshots/10-result.webp) | ![AI 师傅点评](docs/screenshots/11-ai-master-comment.webp) |

更多截图见 `docs/screenshots/`（时间轴、文物、传承人、选材 / 写样 / 制版 / 印刷各步、手机端、关于页 `16-about.webp`）。

## 技术栈

- **前端**：Vite 5 + React 18 + `react-router-dom`（HashRouter，`base: './'`，可部署在任意子路径）；Canvas 2D（制版、印品合成）与手写 SVG（雷达图、工序示意）；无 UI 库、无图表库
- **样式**：原生 CSS 变量 + 响应式（1440 桌面 / 390–375 手机）；`prefers-reduced-motion` 下压缩页面级动效
- **字体**：界面 4 款（马善政、霞鹜文楷屏幕版、Cormorant Garamond、EB Garamond），写样 / 制版另用志莽行书、刘建毛草（均自托管 OFL，按 unicode-range 分片加载）；隶书用系统字体栈回退
- **后端**：Express 5 单文件服务 `server/index.js`，转发 DeepSeek `chat/completions` 生成「师傅点评」；限流 5 次 / 分 / IP、8 秒超时、结构化失败
- **数据**：全部为仓库内 `src/data/*.js`（中英双语字段），所有图片本地化到 `public/images/`，无外部图片链接

## 目录结构

```
.
├── design.md               设计主档（v2.19，含变更记录、公式口径、素材来源附录）
├── step-1.md ~ step-8.md   分步任务与完成记录
├── QA_History.md           开发过程中的关键问答、问题与修复、验收自测
├── README.md
├── index.html
├── vite.config.js          构建配置；dev / preview 代理 /api → 127.0.0.1:3001
├── .env.pages              GitHub Pages 构建模式：VITE_API_BASE=off
├── docs/screenshots/       交付配图（webp）
├── public/images/          全部图片（relics 文物 14、inheritors 传承人 14、works 代表作 24、backdrop 等）
├── scripts/
│   ├── check-data.mjs      数据与评分公式校验（2631 项）
│   ├── check-ai.mjs        AI 点评客户端离线检查（15 项）
│   ├── check-transitions.mjs  转场配置 / 样式骨架 / 15 张色版 / 纯纸色降级开场与主动开启动效检查（14 项）
│   └── deploy.sh           华为云部署脚本（构建 → 上传 → Nginx → 可选 pm2）
├── server/                 AI 师傅点评接口（Express 单文件）
│   ├── index.js / index.test.js / package.json
│   ├── .env.example / ecosystem.config.cjs / nginx.conf.example / README.md
├── src/
│   ├── data/               传承人、文物、来源、木料、字体、代表作图录与照片（workPhotos.js）
│   ├── utils/              carveEngine / carveLayout / printComposite / scoring / aiComment 等
│   ├── components/         practice/（五步组件）与页面组件
│   ├── pages/              Home / History / Relics / Inheritors / Practice / About
│   ├── context/            WorkContext（作品状态 + localStorage 持久化）
│   ├── i18n/               ui.js（中英全部文案）与 LangContext
│   └── styles/
├── references/             素材来源原图与资料（课程作业留档）
└── generated-images/       首页背景画、金鱼与五幅模块转场的 AI 生成原稿
```

## 本地运行

要求 Node ≥ 18（开发使用 Node 22）。

```bash
# 前端
npm ci
npm run dev            # http://localhost:5173
# 或按生产方式预览
npm run build && npm run preview    # http://localhost:4173

# 后端（AI 师傅点评，可选；不启动时前端自动用内置兜底文案）
npm install --prefix server
node server/index.js   # http://127.0.0.1:3001（或 npm run server）

# 校验与测试
npm run check          # = check:data（2631 项）+ check:ai（15 项）+ check:transitions（14 项）+ server 离线测试（11 项）
```

`npm run dev` / `npm run preview` 已把 `/api` 代理到 `127.0.0.1:3001`，所以本地不用配置跨域。

### 环境变量

| 位置 | 变量 | 说明 |
|---|---|---|
| 前端（构建时） | `VITE_API_BASE` | 留空 = 同源 `/api`（推荐，配合代理 / Nginx）；`off` / `static` = 纯静态置灰 AI 入口；也可写 `http://host:3001`（页面为 https 时自动按混合内容置灰） |
| 后端 `server/.env` | `DEEPSEEK_API_KEY` | DeepSeek API Key；**只写在本机 / 服务器，不进仓库**（`server/.env` 已在 `.gitignore`） |
| 后端 | `PORT` | 默认 `3001` |
| 后端 | `ALLOWED_ORIGIN` | 跨域白名单，逗号分隔；同源 / Nginx 反代可留空 |
| 后端 | `TRUST_PROXY=1` | 部署在 Nginx 之后时设为 1，让限流按真实客户端 IP |
| 后端（可选） | `DEEPSEEK_API_URL` / `DEEPSEEK_MODEL` | 默认 `https://api.deepseek.com/chat/completions`、`deepseek-chat` |

配置 Key：`cp server/.env.example server/.env`，编辑填入 `DEEPSEEK_API_KEY=...`，重启 `node server/index.js`。接口约定与错误码见 `server/README.md`。

### 实际操作路径

1. 首页 →「亲手一试」→ 依次完成 选材 → 写样 → 制版 → 印刷 → 成果页（每道工序首次进入会弹图文教程，可跳过；顶部工序条显示进度）。
2. 制版可手动刻（刻刀 / 凿子 / 拉线）或点「辅助刻」「辅助打空」演示；印刷四步均用鼠标 / 触摸拖动完成。
3. 成果页：查看印品与四项评分 →「请师傅点评」→「导出图片」下载 `diaoban-print.png` →「重新刻一版」两段确认清空存档。
4. 中途刷新会恢复到上次工序；首页 hero 与导航会出现「继续上次 / 续」入口。

## 在线地址

| 地址 | 说明 |
|---|---|
| **http://113.44.172.70/** | 华为云 Flexus 自建（Nginx + pm2 + DeepSeek 后端）：全部功能，成果页「请师傅点评」返回**真实大模型点评** |
| https://leeya99.github.io/diaoban-qiannian-kehen/ | GitHub Pages（纯静态，随仓库 `gh-pages` 分支发布）：无后端，点评走站内备用文案，其余功能一致 |
| https://github.com/Leeya99/diaoban-qiannian-kehen | 源码仓库 |
| https://diaoban-print.app.workbuddy.host/?sharecode=ZM46GEDAYT | WorkBuddy 托管的纯静态镜像（v2.19） |

## 部署

### 华为云 Flexus（已部署，完整功能含真实 AI 点评）

当前线上实例：`113.44.172.70`（Ubuntu），Nginx 80 端口托管前端并反代 `/api/` → `127.0.0.1:3001`，pm2 守护 `diaoban-api`（`exec_mode: fork`，开机自启 `pm2 startup` + `pm2 save`）。

| 位置 | 内容 |
|---|---|
| `/var/www/diaoban` | 前端 `dist/`（`npm run build` 产物） |
| `/opt/diaoban/server` | 后端 + `node_modules` + `.env`（`DEEPSEEK_API_KEY`、`PORT=3001`、`TRUST_PROXY=1`） |
| `/etc/nginx/sites-available/diaoban` | 站点配置（参考 `server/nginx.conf.example`，已软链到 `sites-enabled` 并删除 `default`） |
| `/opt/diaoban/server/ecosystem.config.cjs` | pm2 配置（`npm start` = `pm2 start ecosystem.config.cjs && pm2 save`） |

更新发布（本地执行，需要 `DEPLOY_HOST` 与 SSH 公钥）：

```bash
DEPLOY_HOST=root@113.44.172.70 ./scripts/deploy.sh --with-api   # check + 构建 + 上传 dist 与 server + reload nginx + pm2 重启
```

脚本流程：本地 `npm run check` + 构建 → 上传 `dist/` 到 `/var/www/diaoban` → `nginx -t && systemctl reload nginx` →（`--with-api`）上传 `server/`、`npm ci --omit=dev`、`pm2 start|restart diaoban-api`。服务器一次性准备：

1. Nginx 站点：80 端口托管 `dist/`，`/api/` 反代 `127.0.0.1:3001`（`proxy_read_timeout` ≥ 60s，供模型生成）。
2. 后端环境：`/opt/diaoban/server/.env` 写 `DEEPSEEK_API_KEY=sk-...`、`TRUST_PROXY=1`；`pm2 start ecosystem.config.cjs && pm2 save`。
3. 安全组放行 22 / 80（3001 只绑 `127.0.0.1`，无需对外；本机实测未额外加规则的 80 端口已可从公网访问）。
4. 排查要点：pm2 7 的 fork 模式会把 `process.argv[1]` 换成 pm2 wrapper，`server/index.js` 以 `isDirectRun || process.env.pm_id !== undefined` 判断入口，否则进程不监听 3001 且日志为空。

### GitHub Pages（已上线，纯静态）

`https://leeya99.github.io/diaoban-qiannian-kehen/` 由 `gh-pages` 分支发布（内容为本地 `npm run build` 的 `dist/`，`.nojekyll` 防止走 Jekyll）。PAT 无 `workflow` 权限，故未使用 Actions（原工作流备份在本地 `.workbuddy/workflow-deploy.yml.bak`）；后续更新可重新构建后用 `git commit-tree` 把 `dist/` 推成 `gh-pages` 分支，或在仓库 **Settings → Pages → Source** 选择 `gh-pages` 分支 `/(root)`。

- 产物为相对路径（`base: './'`）+ HashRouter，子路径刷新不 404；`public/.nojekyll` 防止 Pages 走 Jekyll。
- 纯静态版**没有后端**：成果页「请师傅点评」仍可点击，接口不通时静默改用内置的备用点评文案，其余功能（刻版、印刷、导出图片、本地存档）完全一样；要真实大模型点评请访问上面的华为云地址。

## 素材来源与许可

| 类别 | 数量 | 来源性质 | 标注方式 |
|---|---|---|---|
| 文物实物图 `public/images/relics/` | 10 件 14 张 | 公共领域 / 开放许可（书格、大英图书馆 Flickr Commons、大都会博物馆 CC0）、作者自摄 1 张、媒体与政府网站课程教学引用 4 张 | 每张 `imageCredit` 中英写明版本与来源；About 页来源列表 |
| 传承人照片 `public/images/inheritors/` | 14 位 14 张 | 13 位本人报道照片（扬州网、中新网、腾讯新闻、青海新闻网、青海日报、搜狐、现代快报、中国非遗网、新华社、台海网、百科TA说等）；多吉登次为展陈资料图并如实注明 | `photo.credit` 写明媒体 / 报道 / 摄影者 |
| 代表作照片 `public/images/works/` | 24 张（+ 3 件引用文物图） | 作品本身或同类实物 / 同书他版参照；来源如沐版社公众号、孔夫子旧书网、中国宁波网、闽西新闻网、中新网、中国西藏网、封面新闻、工人日报等 | `workPhotos.js` 的 `credit` + `depict`（这张照片实际拍的是什么）；「实物照片 / 同类实物参照」标签与说明 |
| 字体 | 界面 4 + 写样 2 自托管 | SIL OFL（`@fontsource` 包）；隶书走系统字体 | 见 `package.json` 与样式文件 |
| AI 生成图 | 首页背景画《晾纸场》、金鱼转场三色版、五幅模块转场国画色版（鱼尾 / 宝相花 / 丹顶鹤 / 墨竹 + 朱文印印蜕底稿） | AI 生成示意插画，非历史照片（原稿在 `generated-images/`） | 图注、design.md 附录与 AI 声明 |
| 字体（仅渲染为图） | 汉标赵孟頫行楷闲居赋（仅用于转场朱文印「千年刻痕」四字生成位图，不分发字体文件） | 真迹小字库；字格网 5ifont.cn 页面标注免费商用（公网上线前建议复核授权） | design.md 附录 A.6 |

- 媒体与网站配图不属于开放许可，本站按《著作权法》课堂教学合理使用，仅用于课程作业展示、非商业用途，逐张署名并接受权利人异议（如有异议即删除替换）。详见 `design.md` 3.3 / 附录 A.4 / A.6 与 `src/data/sources.js`。

## AI 使用声明

- **AI 生成素材**：首页背景画、金鱼转场三色版与五幅模块转场国画（鱼尾 / 宝相花 / 丹顶鹤 / 墨竹，及朱文印的印泥底稿）为 AI 生成示意插画，非历史照片、非文物原件；朱文印「千年刻痕」四字用赵体字库（汉标赵孟頫行楷闲居赋）以图像方式排入，字体文件不随站点分发。
- **AI 辅助开发**：本项目的代码与文档在 AI 编程助手协助下完成，作者负责选题、内容核实、设计与验收。
- **AI 师傅点评**：成果页「请师傅点评」把四项读数发送到本站后端，由 DeepSeek 生成一段拟人化的老师傅口吻点评，属**生成内容**而非史实或专业鉴定；模型未配置 / 超时 / 限流时显示站内固定的兜底文案（界面标明「师傅这会儿正忙，先替他说一句」），点评结果只保存在本机浏览器，不会上传或分享印品图。

## 验收结果（2026-12-20，v2.15–v2.19 补充 12-21）

| 编号 | 标准 | 结果与证据 |
|---|---|---|
| V1 | 两个线上地址可打开首页 | 通过：`http://113.44.172.70/`（华为云，Nginx + pm2）与 `https://leeya99.github.io/diaoban-qiannian-kehen/`（GitHub Pages）均 200；仓库 `https://github.com/Leeya99/diaoban-qiannian-kehen`；手机 / 外网可访问（本机直连 `curl --noproxy '*'` 200、首页 JS/CSS 均 200） |
| V2 | 三层导航无死链 | 通过：首页 / 四板块 / 详情（人物面板、实物查看器、文物详情）与页脚链接经 CDP 脚本遍历（`shot10/11/12`） |
| V3 | 历史 / 文物 / 传承人内容齐全 | 通过：`npm run check:data` 2631 项；8 节点 / 10 文物 14 图 / 14 位传承人 / 27 件代表作真实照片 |
| V4 | 四道工序连续走到成果页 | 通过：`shot12.mjs` 真实鼠标轨迹 选材→写样→制版（5 线）→印刷四动作→成果页「一纸印成 83 匠人」 |
| V5 | 刻漏、墨不匀真实影响印品与分数 | 通过：对比 `s12-v5-compare3.png`——均匀 83 vs 弱墨 3 区 58（右列发浅）、撕裂 58（缺角裂纹）、刻漏 + 未凿净（缺笔画 + 墨点糊版） |
| V6 | 导出 PNG 含印品与分数 | 通过：下载 `diaoban-print.png` 1800×1396（约 2.9 MB），含印品、朱印、页脚总分 / 等级 / 四项分；失败提示长按保存 |
| V7 | AI 点评：有 Key 真实返回，无 Key / 超时 / 429 降级 | 通过：真实 DeepSeek（华为云线上后端）`POST /api/comment` 返回 127 字拟人化点评（如指出制版「用时0秒」不合常理），`shot22.mjs`（经 SSH 隧道到线上 Nginx）成果页点「请师傅点评」1.14 s 出现「AI 师傅」徽标、`fallback:false`、无 JS 报错；无 Key 503 → 兜底（503×5 → 第 6 次 429 仍兜底，中英各一份）；假上游验证成功链路 / 缓存 / 双语 / 存档恢复 / 超时 |
| V8 | 375px 手机端可完整操作 | 通过：`shot12` 四动作全通、成果页无溢出（radar 308 / print 325）；`shot13` 手机端点评面板正常 |
| V9 | 首屏 < 3 秒（2 Mbps 模拟） | 通过：CDP 限速 2 Mbps、禁用缓存、全新 profile：FCP 1.87 s、DOMContentLoaded 1.78 s；完全加载 10.2 s 主要为首屏书法字体分片在后台补齐（不影响阅读） |
| V10 | 全新目录 `npm ci && npm run build` 成功 | 通过：本地 clone 仓库 → `npm ci`（72 包）→ 构建成功（同产物哈希 `index-AL5UXmdX.js` / `index-CA5SVq_5.css`） |
| V11 | 中英切换完整、刷新保持 | 通过：`shot10/12/13` 中英界面；成果页英文点评、英文兜底；`html lang` 同步 |
| V12 | 转场：首页出发播金鱼，板块之间各播专属国画转场，5.75 s、可跳过、少量动效可用 | 通过：`npm run check:transitions` 14 项（v2.18 增 1 项）；`shot15.mjs` 六次转场实测 5752–5768 ms、点击跳过 27 ms、回首页 / 刷新不播、减少动效保留时间线、英文文案与 375 px 无横溢、0 报错；`shot16.mjs` 关键帧逐图案目检；`shot17.mjs` 顶部小字去重复查（宋版版式 · 版心鱼尾 / 饾版分色 · 宝相花 / 笺谱墨线 · 丹顶鹤 / 阳文反字 · 朱文印 · 千年刻痕 / 文人写意 · 墨竹朱印） |
| V13 | 关于页：项目说明、资料来源、图片与素材许可、AI 使用声明、更新记录齐全，中英与手机端可读 | 通过：`shot18.mjs` 桌面全文 5275 px、五节齐全（资料来源 20 条分三类）、点「更新记录」后 `location.hash` 仍为 `#/about`、焦点落在 `about-log-h`、390 px 无横向溢出、0 报错；截图 `docs/screenshots/16-about.webp` |
| V14 | 守艺之人不再出现组内「备注」小字；首页开场墨晕延长至 3.4 s 且更明显 | 通过：`shot19c.mjs` 7 组 14 卡、`.group-note` 0 处、正文无「备注」与旧备注文字、无横向溢出；`shot19b.mjs` 录屏逐帧确认墨滴带尾 → 溅环残墨 → 湿墨边墨晕 → 题名逐字出墨 → 约 3.4 s 收净，0 报错 |

| V15 | 减少动效（如系统关闭动画效果）下开场为约 1 s 纯宣纸色淡出、无墨团；首页可一键播放完整墨晕并恢复全站完整动效 | 通过：真实有窗口 Edge 在本机测得 `prefers-reduced-motion: reduce`（`MinAnimate=0`）；`shot21.mjs`（模拟 reduce）`.opening__ink` 0 处、`.opening__veil` 动画 1 s，60 ms 纯纸面 → 500 ms 背景画完整露出且无黑斑 → 750 ms 题名出墨 → 约 1 s 卸载；`shot20b.mjs` 点「播放完整墨晕」后 `pref=full / data-motion=full`，0.6 s 墨滴带尾、1.7 s 墨晕湿墨边、2.5 s 题名出墨、3.4 s 收净，随后进「千年雕版」转场为 `gf tr tr--goldfish`（非 `gf--calm`）；`shot20c.mjs` 375 px 无横向溢出、英文「Play full ink reveal」；0 报错 |

> 说明：`npm run check` 可一键复跑离线校验（数据 2631 + AI 客户端 15 + 转场 14 + 服务端 11）。

## 已知限制

- 真实 AI 点评需在 `server/.env` 填入 `DEEPSEEK_API_KEY`；本仓库不含任何 Key。华为云线上已配置，纯静态镜像（GitHub Pages / WorkBuddy）无后端，点评走备用文案。
- 线上地址见上「在线地址」；华为云为 HTTP + IP（无域名 / HTTPS），若需 HTTPS 可后续绑域名加证书。
- 制版步骤中「辅助刻 / 辅助打空」为移动端演示模式（会标注「已用辅助（演示模式），不扣分」）。
- 首页完全加载约 10 秒（2 Mbps 限速）：大量书法字体分片在首屏渲染后继续加载，未做进一步瘦身。
- 设计主档 `design.md`、分步记录 `step-1.md ~ step-8.md`（v2.15 转场记在 design.md 3.4.7.b）与问题记录 `QA_History.md` 记录了完整口径与踩坑过程。
