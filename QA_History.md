# QA_History —— 关键问答、决策、问题与修复记录

> 按时间顺序整理本项目开发中的关键问答、取舍、踩坑与验收自测。更细的口径以 `design.md` 与 `step-1.md ~ step-8.md` 为准。

## 一、需求与范围（2026-12-15 ~ 12-18）

**Q：网站给谁看、最重要的一件事是什么？**
A：面向对传统出版与非遗感兴趣的大学生与大众读者，核心是「读懂雕版印刷，再亲手做一遍」。因此站点分为四卷内容（时间轴 / 文物 / 传承人 / 关于）+ 一个可完整操作的实践模块「亲手一试」；不做登录、数据库、后台与视频。

**Q：内容条数怎么定？会不会编造？**
A：定稿为 8 个时间节点、10 件文物、7 组 14 位传承人（7 国家级 + 7 省级，按 Ⅷ-78 扬州 / 连城 / 杭州 / 同仁、Ⅷ-79 金陵刻经、Ⅷ-80 德格 / 波罗古泽分组）。所有史实以公开资料为准，无可靠来源的引语留空或写「公开报道未列」，不编造（`check-data.mjs` 对双语字段、来源引用做断言）。

**Q：技术栈与部署形态？**
A：Vite 5 + React 18（JS，无 TS），HashRouter，`base: './'`，可放任意子路径；不用 UI 库与图表库，雷达图 / 示意图手写 SVG；图片全部本地化在 `public/images/`，不引用外部图链。理由是静态可部署（GitHub Pages）且弱网可用，另有一台华为云 Flexus 跑 AI 点评接口。

## 二、内容配图（2026-12-15 ~ 12-21）

**Q：文物图用示意图还是实物照片？**
A：v2.5 起 10 件文物全部改为实物照片（共 14 张，1200×900 WebP）。实测 Wikimedia 在本机不可达，改用可直连的书格（公共领域扫描）、大英图书馆 Flickr Commons、大都会博物馆 Open Access（CC0），以及新华网 / 中新网 / 高平政府网报道图（课堂合理使用、逐张署名）。作者自摄《龙藏》经版 1 张。原 AI 示意图草稿未入站。

**Q：守艺之人为什么有「手绘示意」到「真实照片」的反复？**
A：v2.7 时只有 11 位传承人找到可确认本人的报道照片，邹荧生、西绕彭措、多吉登次 3 位用 `PersonPortrait` 手绘剪影并标注「非本人照片」；代表作 27 件中 24 件为 `WorkPlate` 手绘 SVG。作者 v2.12 明确要求「全部换成真实照片、标注来源、不要 SVG」后：
- 补到邹荧生（台海网转载中新网 2016-08-02，张斌 摄）、西绕彭措（百科TA说·地道风物 2019-12-23）两位报道照；
- 多吉登次确无本人公开照片，改用波罗古泽刻版技艺展陈资料图，并在 `credit` 如实写「资料图……未检索到本人公开照片」——不拿别人照片冒充本人；
- 27 件代表作新建 `workPhotos.js`：24 张实拍照片 + 3 件引用版上乾坤文物图。**如实区分**：6 件为本作品 / 同书实物（`ref:false` 标「实物照片」），18 件为同类实物或同书他版（`ref:true` 标「同类实物参照」），3 件为文物参照；查看器新增「配图内容」写明这张照片实际拍的是什么（如「广陵书社现代排印本，非雕版原书」）。删除 `WorkPlate.jsx`，`PersonPortrait.jsx` 仅留作加载失败兜底。

**Q：为什么马力《兰亭集序》用带水印的新闻图？**
A：东南网同文图片链接已 404，闽西新闻网 2014-07-15 报道配图为马力举着刻成的巨型雕版合影（600×454，带「闽西新闻网」水印）。保留原水印并在来源写明；该图作为「实物照片」展示，与词条「《兰亭集序》雕版」对应。

## 三、实践模块与印品合成（2026-12-18 ~ 12-20）

**Q：实践模块怎么保证「真的影响印品」而不是随机分数？**
A：每一步的读数都进入印品合成（`printComposite.js`）与评分（`scoring.js`）：
- 刻漏 → `carve.glyphCover[]` 逐字轮廓覆盖率决定腐蚀半径与断笔；
- 误伤 / 没凿净 → 制版 4 px 格栅 `mask`（`cleared` / `damaged`，2 bit/格 base64 ≈ 12.8 KB）进入存档与合成；
- 墨不匀 → `print.zones` 12 分区（版框 4×3）决定墨量；擦印圈数决定总体墨色转移（<8 偏少、8–20 最佳、>35 过多）；
- 揭纸过快 → `print.tear` 触发缺角与裂纹。

**Q：V5 第一次对比「乱刷墨 vs 均匀刷墨」几乎看不出差异，为什么？**
A：`printComposite.js` 的分区映射用了整块版面的 `BOARD_RECT`，而 `PrintStep.jsx` 刷墨分区按版框 `layout.frame` 统计；版框只占版面中部，弱墨区实际落在页边空白上，印品上的字几乎不受影响。两处统一为 `layout.frame` 后，再调整墨量模型（弱墨区字身 alpha 下限降到约 0.2、未凿净空白成片糊墨上限 0.8、字身按覆盖率腐蚀并加 3 px 团块断笔），重跑后弱墨区「雕版」明显发浅、缺笔画与糊版肉眼可辨（见 `docs/screenshots` 与 `.workbuddy/shots/s12-v5-compare3.png`）。

**Q：关于「减少动效」与转场？**
A：进入四卷会播约 5.75 s 的金鱼木版水印转场；`prefers-reduced-motion` 下全局压缩规则排除了 `.gf / .opening / .practice-app`，避免转场一闪而过或用户操作反馈被压掉。

**Q：持久化怎么处理坏数据与隐私模式？**
A：`WorkContext` 启动 `readSaved()` → `sanitizeSaved` 逐字段校验并截断到「完整前缀」→ `deriveStep` 推出当前工序；写失败或存储被禁置 `persistOk=false`，页面顶部提示「本次进度不会被保存」并降级为内存状态。空状态时 `removeItem`；「重新刻一版」清档并回选材。

## 四、AI 师傅点评（2026-12-20）

**Q：为什么后端是独立 Express，而不是把 Key 放前端？**
A：Key 只能存在服务器环境变量 / `server/.env`（已 `.gitignore`），前端通过 `POST /api/comment` 调自建后端，后端再转发 DeepSeek；响应与日志不回传 Key 或堆栈。

**Q：没有 Key / 断网 / 超时 / 限流时用户体验怎么办？**
A：一律静默降级：页面显示内置兜底文案（中英各一份）并注明「师傅这会儿正忙，先替他说一句」；不弹错、不阻断；兜底文案不入存档，可再次点击重试。真实点评成功才写入 `state.comment = { lang, text, fallback:false }`，同一语言再次点开只展开、不重复消耗额度；切到另一种语言会重新请求。

**Q：GitHub Pages 纯静态部署时如何处理 AI 按钮？**
A：用 `npm run build:pages`（`.env.pages` → `VITE_API_BASE=off`）构建，按钮置灰并显示「完整功能请访问公网演示地址」；若显式配置 http 接口而页面为 https，也会按浏览器混合内容限制置灰（`aiConfig()` 的 `mixed` 分支）。

**Q：怎么在没有真实 Key 的情况下验证全链路？**
A：分三层：① `node --test server/` 注入假 `fetchImpl` 验证校验、提示词、健康检查、无 Key 503、成功清理开场标签、上游 500 / 空内容 / 超时、限流第 6 次 429、非法 JSON、CORS、404（11 项）；② `npm run check:ai` 验证前端配置判定、请求体百分数换算、成功 / 503 / 429 / 504 / 空点评 / 网络错 / 超时 / 静态禁用（15 项）；③ 浏览器 CDP：无 Key 模式（503×5 → 第 6 次 429，仍显示兜底，刷新不入档）、本地假上游（`stub-deepseek.mjs` 返回固定点评）验证成功 / 徽章 / 缓存 / 切英文 / 刷新恢复 / 375px、静态构建模式验证置灰 + 提示。真实 DeepSeek Key 待作者填入后复测。

**Q：限流计数与非法请求？**
A：限流在参数校验之前执行（所有 `POST /api/comment` 都计数），实测 5 次合法请求后第 6 次返回 429 + `Retry-After: 60`；非法 JSON / 结构 / 超长文字返回 400，不消耗上游额度。部署在 Nginx 之后需设 `TRUST_PROXY=1`，否则所有请求同 IP 计数。

**Q：仓库里为什么有一些类似测试 Key 的字符串？**
A：`server/index.test.js` 与本机联调只使用明显的假值（如 `unit-test-key-1`），测试断言响应不含 Key；`.env` 不入库。检查仓库：无 `.env` 文件，`DEEPSEEK_API_KEY=` 只出现在 `server/.env.example`（空值）与文档占位说明中。直接 `git grep "sk-"` 会命中 CSS 的 `mask-image` 等词，属假阳性，不代表存在密钥。

## 五、工程踩坑与修复

| 现象 | 根因 | 处理 |
|---|---|---|
| 直接 `npm run build` 偶发 ETIMEDOUT | Windows 下 safe-delete 回收分片超时 | 先 `rm -rf dist` 再 `npm run build`；`scripts/deploy.sh` 同样先清 dist |
| 印刷步拖动覆纸 / 擦印 / 揭纸偶发无响应 | `setPointerCapture` 在合成事件下不一致，拖出画布后 move / up 丢失 | 改为 window 级 pointermove / pointerup / pointercancel，舞台只留 onPointerDown，`handlerRef` 取最新处理函数 |
| 印品文字左右颠倒且列序错 | `drawImage(..., -1080, 720, 1080, 720)` 不是正确整体镜像 | 改为 `translate(60+1080+dx, 40+dy); scale(-s, s); drawImage(inkCanvas,0,0)`（s=1080/960），重检导出图「右列雕版、左列印刷」正确 |
| 自动化脚本看到的页面是空白 / 转场图 | 进入四卷播 5.75 s 金鱼转场，结束时 `App.jsx` 换 `<main>` key 整页重挂载；脚本 `.click()` 穿透遮罩 | 脚本一律等 `.gf` 消失再操作；截图等转场结束 |
| 拉线判定过严 | 鼠标 / 触屏抖动远超 3 px | 容差放宽到 10 CSS px，且要求行程 ≥90%（design.md 6.3 v2.10 口径） |
| 弱墨区落在页边、V5 对比无差异 | 合成与刷墨分区基准不一致（`BOARD_RECT` vs `layout.frame`） | 统一按版框 `layout.frame` 4×3 分 12 区，见上文 |
| 首屏统计 2 Mbps 下完全加载 10.2 s | 书法字体按 unicode-range 分片，首屏渲染后仍陆续拉取分片 | 首屏可读（FCP 1.87 s）已达标；记录为已知限制，未再瘦身 |
| 预览端口 4173 启动 exit 1 | 端口已有进程（`--strictPort`） | `netstat -ano | grep ":4173"` 找到 PID 后 `taskkill //PID <pid> //F`；重建后无需重启预览（每次读磁盘） |
| `shot11.mjs` 移动端段报错 | 旧脚本在转场中取 `.work-plate` 为 null | 改用 `shot11b.mjs` 单独验证移动端；非产品缺陷 |
| `shot12.mjs`「缺数据边界」显示回到印刷步而非 `result.missing*` | `sanitizeSaved` / `deriveStep` 按数据完整度把缺 `print` 的存档推回印刷步（预期行为） | 视为正确行为；`ResultStep` 的缺数据视图保留作兜底 |

## 六、验收自测（2026-12-20）

| 编号 | 结论 | 证据 |
|---|---|---|
| V1 双端线上 | **未完成** | 缺 GitHub 凭据 / 服务器 IP 与 SSH 私钥；本地仓库已提交（180 文件），`scripts/deploy.sh`、`server/nginx.conf.example`、`server/ecosystem.config.cjs`、`npm run build:pages` 已就绪。本地 `http://localhost:4173/` 全功能可用 |
| V2 导航 | 通过 | `shot10 / shot11b / shot12` 脚本遍历页面与详情、返回按钮、页脚链接 |
| V3 内容 | 通过 | `npm run check:data` 2659 项；`shot11b` 卡片 14/14、作品 27/27 照片加载 |
| V4 全流程 | 通过 | `shot12.mjs`：83 分匠人，雷达点 `150,54 175.2,138 150,222 66,138` |
| V5 印品反馈 | 通过 | 均匀 83 vs 弱墨 58 vs 撕裂 58；刻漏 + 未凿净缺笔与糊墨可见 |
| V6 导出 | 通过 | `diaoban-print.png` 1800×1396，2.9 MB，含印品与页脚分数 |
| V7 AI 点评 | 部分通过 | 无 Key 降级 / 假上游成功 / 缓存 / 双语 / 429 / 超时 / 静态置灰均实测；**真实 Key 未测**（本机无 Key） |
| V8 手机端 | 通过 | 375×812：印刷四动作、成果页（radar 308 / print 325）、点评面板无溢出 |
| V9 首屏 | 通过 | 2 Mbps + 禁用缓存 + 新 profile：FCP 1.87 s、DOMContentLoaded 1.78 s（完全加载 10.2 s 为字体分片后台补齐） |
| V10 干净构建 | 通过 | 本地 clone → `npm ci`（72 包）→ `npm run build` 成功 |
| V11 双语 | 通过 | 中英页面、英文点评与英文兜底、`html lang` 切换、刷新保持 |

**一键复跑**：`npm run check`（`check:data` 2659 + `check:ai` 15 + `server/index.test.js` 11）。
**浏览器验收脚本**（需本地 4173 预览与 3001 接口，位于 `.workbuddy/`，不随仓库提交）：`shot12.mjs`（实践全流程）、`shot13.mjs fallback|success|static`（AI 点评三态）、`shot14.mjs`（文档配图）。

### 待作者执行（部署清单）

1. 在 GitHub 创建公开仓库并推送本仓库；`npm run build:pages` 后发布 `dist/` 到 `gh-pages`（或 Actions），Settings → Pages 选择该分支；确认 `https://<用户名>.github.io/<仓库名>/` 可访问、刷新不 404，把地址填入 README。
2. 华为云 Flexus：按 `server/README.md` 准备 Nginx 站点与 pm2；`server/.env` 写入真实 `DEEPSEEK_API_KEY`；`DEPLOY_HOST=root@<IP> ./scripts/deploy.sh --with-api`；安全组放行 22 / 80。
3. 用真实 Key 复测 V7：连续 6 次点评第 6 次 429、断网 / 超时降级、英文点评含一句中文行话。
4. 补测 V1：两个线上地址首页截图，更新 README 与 QA_History。
