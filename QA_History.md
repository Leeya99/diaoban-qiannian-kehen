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

## 七、转场系统 v2.15（2026-12-20 ~ 12-21）

**Q：为什么要把五个模块的转场都换掉？**
A：v2.8 之后所有入口都播同一只金鱼。作者用后反馈「看多了未免乏味」，要求五个模块各不一样、但逻辑与时间控制同金鱼，并明确「金鱼转场放到首页到其他模块，其他的模块间跳转改成其他设计感转场」。于是定下：`pickTransition(from, to)` —— 首页出发一律金鱼；模块之间按**目标模块**播专属图案（时间轴=版心鱼尾、图鉴=宝相花、守艺之人=丹顶鹤、亲手一试=朱文印「千年刻痕」、关于=墨竹朱印）；回首页 / 同页 / 直接打开不播。全部共用 5.75 s 骨架（0.23 起墨 / 1.29 起色 / 2.1–2.9 深色与朱 / 2.88–3.04 朱点或钤盖 / 3.5–3.9 落定 / 4.56 收框 / 4.86–5.72 晕开）。

**Q：第一版为什么返工？**
A：第一版按「SVG 分层」实现并跑通了逻辑、时长、跳过与 calm 模式，但作者看后直说「画风（尤其仙鹤）完全是儿童画风格，要和金鱼一样国画风、古色古香」。这是画风问题而非功能问题，因此保留全部逻辑与样式骨架，把五个图案的**绘制**改为与金鱼同一路数：先让 guofeng-ink-atelier 技能出提示词结构，再用 ImageGen 生成 1536×1024 的现实国画底稿（写意水墨仙鹤、墨竹，木版水印鱼尾，工笔重彩宝相花），然后把每张底稿拆成透明底色版位图。作者对四幅点头后，只对朱文印提出「改一个字体，改为元代赵体」：下载字格网标注免费商用的「汉标赵孟頫行楷闲居赋」，以 PIL 重排 2×2 印面（右列千年、左列刻痕），沿用原印蜕的朱砂斑驳 / 缺墨白点 / 洇边与纸底；预览确认后接入。

**Q：底稿怎样变成色版？**
A：`.workbuddy/make-transition-plates.py`：① 1536×1024 居中裁 14:9 → 1120×720（2× 画心 560×360）；② 对纸底做二次曲面拟合（每通道 6 项），避免把宣纸渐变压进 alpha；③ 以亮度差软阈值（9–36）得 alpha，α > 0.09 时反混色求颜料 RGB；④ 按 motif 以红度（R − (G+B)/2 − 10）与明度软权重把 alpha 分给 2–4 层（权重和为 1，合成≈底稿）：鱼尾=墨线框 / 淡墨尾 / 朱尾；宝相花=墨线 / 浅朱 / 深朱 / 花心（椭圆按中心扣出，保留「花心最后点朱」）；仙鹤=淡墨 / 浓墨 / 丹顶；朱印=淡墨版 / 朱砂版（容器镜像实现反字）；墨竹=淡墨竿 / 浓墨叶 / 朱印；⑤ 抹掉平台在右下角的「AI生成」角标（墨竹朱印恰在其上方，保留）；⑥ WebP quality 88 输出 15 张共约 1.1 MB。

**Q：位图怎么做出「逐层晕开」？**
A：沿用 v2.8 金鱼那套 `@property --gf-bloom` + 径向 `mask-image` + `trBloomIn`（−22% → 92%）；每层一个 `.tr-layer.tr-bloom`，以 `--bloom-at` 指定圆心、delay 对齐时间线。特殊动效：花心 `trCorePop`、丹顶 `trCrownPop`、朱印 `.tr-seal-press` 的 `trSealPress`（悬起 → 按下时 `scaleX(-1)→scaleX(1)`，整层翻正，不需要再叠一张正字副本）、墨竹朱印 `trSealStamp`。`--tr-origin` 按画面主体重新设定：鱼尾 50% 30%、宝相花 37.5% 41%、仙鹤 43.5% 9%、朱印 50% 49%、墨竹 96% 93%。`.gf--calm` 只把弹跳 / 缩放 / 位移换成 `trFadeIn`，朱印只留 `trSealPressCalm`（直翻正），时间线不动。

**踩坑与修复（v2.15）**：
- 朱体印蜕**补纸**：初版用旁边干净宣纸补掉旧印，`Image.new('RGB')` 未覆盖处为黑色，右侧补块羽化时叠出一条贯穿全高的黑竖条；改用 AI 原稿左侧 460 px 干净纸条**镜像平铺**整张纸底，彻底无接缝。
- 鱼尾 1.2 s 出现淡淡尾巴残影：版框层只按 `redw(18..46)` 排除红色，朱尾边缘的淡红（红度 10–18）被留进墨线层；把红度阈值放宽到 `sstep(rd, 10, 30)` 重出色版后消失。
- 朱印「淡墨反字」像黑章：色版本身是实色，CSS 给 `.tr-seal-ink` 补 `opacity: .5` 并把 `trSealInkOut` 改为 0.5→0。
- 拆分预览里「合成」出现黑尾：`flat_composite` 应按 DOM 自下而上叠，写成了 `reversed(layers)`；仅预览函数问题，组件 DOM 顺序（frame → tail-ink → tail-red）本身正确。
- 吃力不讨好处：纯 Python 逐像素拆 5 张 1120×720，一次全量约 2.5 分钟；后续调参只重跑单个 motif（`make-transition-plates.py <motif>`）。

**验收（v2.15）**：`npm run check` = 数据 2659 + AI 客户端 15 + 转场 13 + 服务端 11 全过（`check:transitions` 覆盖规则 / 文案 / CSS 同骨架 / 15 张色版存在与体积 / calm 覆盖 / 组件无 SVG 残留）；`shot15.mjs` 实测六个转场 durMs 5752–5768、点击跳过 27 ms、回首页与刷新不播、calm 保留时间线、英文标题与图例、375 px 无横溢、`ERRORS none`；`shot16.mjs` 暂停全部动画 seek 1200 / 2600 / 3500 / 5100 ms 截图目检（含改前/改后对照），`npm run build` 产物 `index-B-_hy1ZP.js` / `index-BM5Tok-3.css`。文档：`design.md` v2.15（3.4.7.b、附录 A.6）、README、本记录；底稿原图归档 `generated-images/transition-*.jpg`。

## 八、关于页落地与转场小字去重 v2.16（2026-12-21）

**Q：关于页为什么一直显示占位？**
A：关于页从 step-1 起就是 `PageStub` 骨架，`about.note` 写着「本页骨架已就绪；完整说明将在 step-8 填充」，而 step-8 只做了 AI 访谈接口与部署，没回头清这处占位——README 里却已按「资料来源、图片许可、AI 使用声明、更新记录」描述，属文档先行、页面未落。v2.16 补上：新建 `src/data/about.js`（项目说明两段、6 条项目信息、5 条图片与素材许可、7 条 AI 使用声明、10 条更新记录，全部中英双语），重写 `src/pages/About.jsx` 为五节：项目说明 / 资料来源 / 图片与素材许可 / AI 使用声明 / 更新记录。资料来源不另抄一遍，直接读 `sources.js` 的 20 条，按 `content / image / reference` 分组；有 `url` 的条目以新窗口打开（`rel="noopener noreferrer"`）。

**Q：栏内跳转为什么不直接用 `#about-sources` 锚点？**
A：全站用 HashRouter，`location.hash` 就是路由：点 `href="#about-sources"` 会被解析成路径 `/about-sources`，随即被 `*` 路由重定向回首页。因此改成 `<button>` + `scrollIntoView`（`prefers-reduced-motion` 时用 `auto`），滚动后把焦点交给目标标题（`tabIndex=-1`），并用 CSS `scroll-margin-top: calc(var(--header-h) + 18px)` 避开固定顶栏。实测点「更新记录」后 `location.hash` 仍是 `#/about`、`scrollY≈3952`、标题 `getBoundingClientRect().top≈82`、`activeElement.id = about-log-h`。

**Q：转场顶部小字哪里重复？**
A：顶部一行是 `kicker · title`。原先鱼尾是「宋版版式 · 版心鱼尾 · 版心鱼尾」、宝相花是「饾版分色 · 宝相花 · 宝相花」、仙鹤是「笺谱墨线 · 仙鹤 · 丹顶鹤」、墨竹是「墨竹笺 · 朱印 · 墨竹朱印」——kicker 后半段与 title 重复。按「删掉重复的那一个」处理：kicker 只留出处与工艺，「宋版版式」「饾版分色」「笺谱墨线」，墨竹改为「文人写意」（避免「墨竹笺 · 墨竹朱印」再撞「墨竹」）；金鱼「木版水印 · 分版套色 · 金鱼」与朱文印「阳文反字 · 朱文印 · 千年刻痕」本不重复，不动。英文同步：`Song-dynasty page design` / `Douban colour blocks` / `Stationery album` / `Literati freehand`。

**Q：AI 使用声明前后不一致？**
A：design.md 第十四节还是 v1.7 口径（11 位本人照片 + 3 位手绘 SVG 剪影），但 v2.12 已把 14 位全部换成真实照片（13 位本人报道照或受访者供图 + 多吉登次为展陈资料图并如实注明），守艺之人已无手绘人物。关于页按 v2.12 实况写，并把 design.md 第十四节同步改写为 7 条，与页面逐条对应。

**踩坑与修复（v2.16）**：
- 删 `PageStub.jsx` 后 `global.css` 的 `.stub*` 成了死样式，一并删除（`.home-stub` 是更早的首页占位残留，与本轮无关，暂留待清）。
- 关于页正文默认 `46em` 宽，1440 桌面右侧留白较大；与既有 `page-head`（`max-width: 820px`）同一路数，不拉伸正文行长，保留阅读栏宽度。
- 事实表 / 许可表在 390 px 改为单列或收窄标签列；栏目条横向滚动（隐藏滚动条），沿用守艺之人分组导航的做法。

**验收（v2.16）**：`npm run check` 全过（数据 2659 + AI 客户端 15 + 转场 13 + 服务端 11）；`npm run build` → `index-B0CCfp6N.js` / `index-Cafr0Zjn.css`；`shot18.mjs`：关于页桌面全文 5275 px、五节齐全、栏目 5 项、跳转不破路由、英文标题 `I Project notes`、390 px 无横溢、0 报错；`shot17.mjs`：五个转场顶部小字中文与英文均正确、0 报错；关于页截图存入 `docs/screenshots/16-about.webp`（1040×3810，165 KB）。文档：`design.md` v2.16（变更记录、层级表、第十四节）、README（关于行、验收 V12/V13、版本、截图）、本记录。

## 九、守艺之人去备注与开场墨晕延长 v2.17（2026-12-21）

**Q：守艺之人每组末尾那行「备注」是什么？为什么要删？**
A：它是「市级 / 县级 / 州级 / 代际传人」等未列入主档人物的研究记录（如「市级：张永林；原社长陆文彬（级别待核）」），由 `groups[].note` 提供，组末 `.group-note` 渲染。作者反馈这些字出现在成品页里像没做完、看不懂，要求删掉。v2.17 删除 `inheritors.js` 7 组的 `note` 字段、`Inheritors.jsx` 的 `.group-note` 渲染、`ui.js` 的 `inheritors.groupNoteLabel`（中英）与 `content.css` 的 `.group-note*` 样式，`check-data.mjs` 分组必填键去掉 `note`（数据检查项 2659 → 2631）。这些资料仍保留在 `design.md` 附录 A.3 作为研究底稿，站内不再出现。

**Q：首页开篇的墨水进场为什么不明显，怎么改的？**
A：原 `OpeningBloom.jsx` 总长仅 1.9 s：墨滴小（3.8×7 px）、无拖尾，湿墨边只有 0.36 透明度的一圈细晕，晕开很快（0.16–0.92），肉眼容易错过。v2.17 把它延长到 3.4 s（`DURATION 1900 → 3400`），题名出墨点顺延到 0.42（≈1.43 s）；同时把墨滴放大并加一道渐隐拖尾、落点加细小溅墨环、残墨放大加浓，湿墨边浓度 0.36 → 0.5、从 0.72R 起晕并加宽；墨晕扩散区间改为 0.14–0.94。`prefers-reduced-motion` 下仍是 0.7 s 宣纸蒙版淡出，不播墨滴。跳过按钮、Esc 行为不变。

**踩坑与修复（v2.17）**：
- 复核脚本首次用 `Page.captureScreenshot` 逐张抓帧，单张耗时长导致采样点全部错位（“120 ms” 实际已到 931 ms）——改为 CDP `Page.startScreencast` 连续帧流，并按 canvas 出现时刻对齐取帧。
- 无头 Edge 默认 `prefers-reduced-motion: reduce`，抓到的是 0.7 s 蒙版淡出（无 canvas）；需 `Emulation.setEmulatedMedia` 设 `no-preference` 才播完整墨晕。
- 截图时从 `#/history` 进 `#/inheritors` 会触发仙鹤转场，画面被转场盖住；改为从 `about:blank` 直接打开目标 hash，才拿到无转场的干净版面。

**验收（v2.17）**：`npm run check` 全过（数据 2631 + AI 客户端 15 + 转场 13 + 服务端 11）；`npm run build` → `index-RE5PRKbQ.js` / `index-B38gBZhl.css`；`shot19c.mjs`：守艺之人 7 组 14 卡、`.group-note` 0 处、正文无「备注」及旧备注文字、无横溢、0 报错；`shot19b.mjs` 录屏逐帧目检：墨滴带尾坠落 → 溅墨环与残墨 → 湿墨边推开的墨晕 → 题名逐字出墨 → 约 3.4 s 收净。文档：`design.md` v2.17（变更记录、3.4.5、A.3）、README（版本、检查项数、验收 V14）、本记录。



## 十、电脑看不到墨痕：减少动效降级与站内一键开启完整动效 v2.18（2026-12-21）

**Q：v2.17 不是刚把首页开场延长到 3.4 s 吗，为什么作者电脑上还是「看不到墨痕」？**
A：根因不在动画时长，而在系统偏好。用**有窗口的真实 Edge（不做媒体模拟）**在本机探测 `matchMedia('(prefers-reduced-motion: reduce)').matches` 返回 `true`，注册表 `HKCU\Control Panel\Desktop\WindowMetrics\MinAnimate=0`（Windows 动画效果关闭）。Windows 关闭动画效果时，Chromium 内核浏览器会向所有网站报告「减少动态效果」。本站从 v2.3 起在 reduce 下把首页开场降级为 0.7 s 宣纸蒙版淡出（不挂 Canvas、不画墨滴与墨晕），转场走 `.gf--calm`，所以这台电脑上首页完全看不到墨迹——延长到 3.4 s 的完整墨晕只有系统开启动画效果的访客才看得到。此前无头测试一直「看到墨痕」，是因为脚本用 `Emulation.setEmulatedMedia` 强制成了 `no-preference`，掩盖了这个真实环境差异。

**Q：怎么改的？**
A：
1. **降级开场仍见墨痕**：`OpeningBloom.jsx` 的 reduced 分支新增 `.opening__ink`；`home.css` 里宣纸蒙版 `openingCalm` 改为 1.9 s（前 24% 保持、随后渐隐），墨痕 `openingCalmInk` 0 → 1（18%）→ 保持（54%）→ 0；墨痕用五片错位径向渐变（墨核 + 几片淡墨晕，`mix-blend-mode: multiply`，`blur(1.4px)`）叠成不规则墨渍，只动透明度，无位移 / 缩放 / 扩散。题名出墨从 0.14 s 推迟到 0.38 s。
2. **站内主动开启完整动效**：新增 `src/utils/motionPref.js`（`localStorage['diaoban.motion.v1']='full'`，同步 `<html data-motion="full">`，订阅通知）；`useReducedMotion.js` 改为「系统 reduce 且未选 full」才为 true，并监听偏好变化；`Home.jsx` 在 reduced 时于首屏右上角渲染 `.home-hero__motion` 按钮（文案 `home.fullMotion`：播放完整墨晕 / Play full ink reveal），点击重置 `opened / bloomGone` 并写入 full → 立即重播完整 3.4 s 墨晕（`OpeningBloom` 以 `reduced=false` 重挂载），随后进模块的转场也恢复完整动效（不再 `.gf--calm`）。只看本站、不改系统设置；≤767px 按钮下移到题名下一行（top 68px）。
3. **CSS 让路**：`global.css`（全局压动画时限）、`transition.css`（页面进场淡入）、`about.css`（关于页过渡）三处 `@media (prefers-reduced-motion: reduce)` 规则加 `html:not([data-motion="full"])` 前缀，主动开启后不再被压成 0.01ms。

**踩坑与修复（v2.18）**：
- 先只改 `useReducedMotion` 的逻辑不够：三处 CSS 媒体查询仍按系统 reduce 生效，即使 JS 不降级，全局 `*:not(...)` 规则仍会把动画压成 0.01ms；必须同时给 `html[data-motion="full"]` 让路。
- 有窗口但移出屏幕（`--window-position=-2400,-2400`）的 Edge 无法做 CDP 录屏（0 帧、定时器被节流），真实偏好探测只用于 `matchMedia` 判定；画面复核改回无头 Edge + 模拟 reduce。
- 初版降级墨痕是对称椭圆 + 同心环，截图看着像「眼睛 / 靶心」；去掉闭合环、改成错位淡墨晕片并加大模糊后才像墨渍。
- 375px 下按钮与横排题名挤在同一行（rect 相接）；加 ≤767px 断点让到下一行右侧后不重叠、无溢出。

**验收（v2.18）**：`npm run check` 全过（数据 2631 + AI 客户端 15 + 转场 14 + 服务端 11；`check-transitions.mjs` 新增 1 项）；`npm run build` → `index-b5NqfxE8.js` / `index-C35Ho1n1.css`；`shot20b.mjs`（模拟 reduce）：0.52 s 纸面墨团 → 0.9 s 蒙版化开墨痕压在背景画 → 1.8 s 淡去；点按钮后 `pref=full / data-motion=full`、canvas 出现，0.6 s 墨滴带尾 → 1.7 s 墨晕湿墨边 → 2.5 s 题名出墨 → 3.4 s 收净；再进 `#/history` 转场类名 `gf tr tr--goldfish`（无 `gf--calm`）；`shot20c.mjs`：375 px 降级开场无横溢、按钮 rect 在题名下一行、英文文案正确；0 报错。文档：`design.md` v2.18（变更记录、3.4.5 第 5 条）、README（转场段后增首页开场说明、检查项数、验收 V15）、本记录。

## 十一、降级开场「像糊了一团」：改为纯宣纸色淡出 v2.19（2026-12-21）

**Q：v2.18 加的静态墨痕不是解决「看不到墨痕」了吗，为什么又改？**
A：作者看过实际画面后反馈「这个开场有点丑……像糊了一团东西」。原因在做法：那团墨痕是 CSS 径向渐变叠几片淡晕再加 `blur(1.4px)` 拼出来的，没有宣纸吸墨的毛边、飞白与纹理，压在整幅手绘背景画正中央就是一块发虚的黑斑，像污渍不像落墨。静态画面下它既没有动态的「晕开」来解释自己，又抢了背景画的主体，反而比不放更糟。

**Q：考虑过哪些替代方案？**
A：给了四个并请作者选：① **纯纸色淡出**——整屏宣纸色约 1 s 淡出，题名与背景画直接浮现，零位移零黑块；② **题签落款**——纸幕上先淡入竖排小字题签与一方朱印，再淡出露首屏；③ **版框界行**——先用淡墨线描出宋版版框（四周双边、界行、版心鱼尾）再淡出；④ **整版刷墨**——整屏均匀淡入一层淡墨再整屏淡出，只有整体明暗呼吸。作者选了 ①。

**Q：怎么改的？**
A：`OpeningBloom.jsx` 减少动效分支删去 `.opening__ink`，只留 `.opening__veil`；`doneTimer` 1900 → 1000 ms、`revealTimer` 380 → 340 ms；`home.css` 删除 `.opening__ink` 与 `openingCalmInk`，`openingCalm` 改 1000 ms（0–18% 保持、随后淡到 0）。系统 reduce 时首屏右上角的「播放完整墨晕 / Play full ink reveal」按钮与 `motionPref` 逻辑原样保留：点了仍播完整 3.4 s 墨滴墨晕，并把本站转场 / 进场动效恢复完整版。`scripts/check-transitions.mjs` 第 14 项改为断言「有 `.opening__veil`、无 `.opening__ink` / `openingCalmInk`」。

**验收（v2.19）**：`npm run check` 全过（数据 2631 + AI 15 + 转场 14 + 服务端 11）；`npm run build` → `index-ByjU10-Q.js` / `index-Y4i9PEAP.css`；`shot21.mjs`（模拟 reduce）：`.opening__ink` 为 0、`.opening__veil` 动画 `1s`，60 ms 纯纸面 → 500 ms 背景画完整露出且无任何黑斑 → 750 ms 题名开始出墨 → 约 1 s 开场卸载、`home-hero` 带 `is-opened`；375 px 无横向溢出；0 报错。文档：`design.md` v2.19（变更记录、3.4.5 第 5 条）、README（首页开场说明、验收 V15）、本记录。

## 十二、提交作业：网页呈现、他人可访问、上传 GitHub，是否需要华为云（2026-12-21）

**Q：作业要以网页呈现、其他人能点开互动，还要传 GitHub，是不是必须买华为云？**
A：不需要。本站是纯前端单页应用（Vite 构建，`base: './'` + HashRouter，子路径刷新不会 404），三种上线方式都不用华为云：
1. **WorkBuddy 发布链接**（已上线）：`https://diaoban-print.app.workbuddy.host/?sharecode=ZM46GEDAYT`，手机流量 / 任意 Wi-Fi 都能打开，别人点开就能完整互动。
2. **GitHub Pages**（免费，随仓库走）：新增 `.github/workflows/deploy.yml`，推送到 `master` 后自动 `npm ci → npm run check → npm run build` 并发布 `dist/`；首次在仓库 Settings → Pages → Source 选「GitHub Actions」即可，地址 `https://<用户名>.github.io/<仓库名>/`。另加 `public/.nojekyll` 避免 Pages 走 Jekyll。
3. 只有一种情况才需要服务器（如华为云 Flexus 或任意带 Node 的机器）：老师要现场试「AI 师傅点评」的真实大模型输出，需同时跑 `server/` 并配 `DEEPSEEK_API_KEY`；否则纯静态下该按钮仍可点，接口不通时静默改用内置备用点评文案（`build:pages` / `VITE_API_BASE=off` 则置灰）。

**仓库现状**：本地 git 214 个文件、最大 2.1 MB（`generated-images/` 下线稿 PNG），`.workbuddy/` 已在 `.gitignore`，无需再精简即可推送 GitHub；当前无 remote、本机无 `gh`，需作者提供 GitHub 用户名 / 仓库名 / PAT（或自行 `git remote add` + `git push -u origin master`）。

文档：README「部署 → GitHub Pages」改写为 Actions 自动部署口径。

## 十三、双端上线：GitHub Pages 与华为云真实 AI 点评（2026-12-21）

**Q：GitHub 推送遇到什么？**
A：作者提供的 PAT 没有 `workflow` 权限，推送包含 `.github/workflows/deploy.yml` 的提交被 GitHub 拒绝。处理：把工作流文件移到本地 `.workbuddy/workflow-deploy.yml.bak` 并提交移除，改走「本地构建 → `git commit-tree` 把 `dist/` 写成 `gh-pages` 分支提交 → 推 `gh-pages` → 调 Pages API 开启 / 更新」；默认分支设为 `master`。上线地址 `https://leeya99.github.io/diaoban-qiannian-kehen/`（纯静态，点评失败静默走站内备用文案）。仓库：`https://github.com/Leeya99/diaoban-qiannian-kehen`。

**Q：华为云部署（Ubuntu 24.04，`113.44.172.70`）实际做了什么？**
A：① 服务器重置密码后用临时密码 SSH 登录，装入本机公钥（`~/.ssh/authorized_keys`），后续用密钥免密；② 安装 Nginx、Node.js 22、npm、pm2（npm 源用 `registry.npmmirror.com`）；③ 前端 `dist/` 上传到 `/var/www/diaoban`（含 `.nojekyll`）；④ 后端上传到 `/opt/diaoban/server`，写 `.env`（`DEEPSEEK_API_KEY`、`PORT=3001`、`TRUST_PROXY=1`，权限 600）；⑤ Nginx 站点照 `server/nginx.conf.example` 写入 `/etc/nginx/sites-available/diaoban` 并启用、移除 `default`；⑥ `pm2 start ecosystem.config.cjs && pm2 save && pm2 startup`。

**Q：部署中踩了哪些坑？**
A：① `server/package.json` 残留把根项目当依赖的 `"diaoban-qiannian-kehen": "file:.."`，在服务器上 `npm install` 会把整个前端再装一遍；已删除该依赖并重生成 `package-lock.json`，在隔离目录验证 `node_modules` 只含 express 依赖链。② pm2 启动后 `diaoban-api` 显示 online 但 3001 不监听、日志为空：pm2 7 默认 fork 模式会把 `process.argv[1]` 改成 pm2 的 wrapper（`ProcessContainerFork.js`），`server/index.js` 原来用「argv[1] 是否等于本文件」判断是否直接运行，于是没有调用 `listen`。改为 `isDirectRun || process.env.pm_id !== undefined`，并在 `ecosystem.config.cjs` 显式写 `exec_mode: 'fork'`，重启后 `/api/health` 正常。③ 作者反馈华为云「安全组添加规则失败」：但直接 `curl --noproxy '*' http://113.44.172.70/` 返回 200、22/80 端口均可直连，说明默认规则已放通，无需再添加。④ 本机无头 Edge 访问 `http://113.44.172.70/` 报 `net::ERR_BLOCKED_BY_CLIENT`（沙箱 / Edge 对公网 HTTP 导航拦截），而 `curl` 直连正常；改用 `ssh -N -L 127.0.0.1:9490:127.0.0.1:80 root@113.44.172.70` 建隧道，让浏览器走 `http://127.0.0.1:9490/` 访问线上同一套 Nginx + pm2 + DeepSeek 做端到端验证。

**Q：真实 DeepSeek 点评验证结果？**
A：`/api/health` → `{"ok":true,"configured":true}`；`POST /api/comment` 返回 127 字口语化点评（「后生，刷墨均匀度做到100%、擦印15圈也合适……最想说的是制版那栏『用时0秒、刻净率100%』，这读数不合常理」）。`shot22.mjs`（经隧道，1440 桌面 + 375 手机）：成果页 83 分「一纸印成 · 匠人」→ 点「请师傅点评」1.14 s 出现「AI 师傅」徽标，存档 `{fallback:false, len:127, lang:'zh'}`；手机端 `scrollWidth === innerWidth`，首页桌面 / 手机无溢出、0 JS 报错。截图 `.workbuddy/shots/s22-live-result.png`、`s22-live-m.png`、`s22-live-home.png`。

**Q：发给老师的提交信息？**
A：仓库 `https://github.com/Leeya99/diaoban-qiannian-kehen`；**可现场试用真实 AI 点评的公开地址 `http://113.44.172.70/`**（华为云，Nginx + Node pm2 + DeepSeek `deepseek-chat`，不需要老师装任何东西）；纯静态备用 `https://leeya99.github.io/diaoban-qiannian-kehen/` 与 `https://diaoban-print.app.workbuddy.host/?sharecode=ZM46GEDAYT`；Agent 工具为 WorkBuddy（含浏览器 / 文件 / 终端能力），模型 DeepSeek-V4.1-Flash 辅助开发，AI 点评用 DeepSeek API（作者自己的 Key，约 1 元级额度即可完成答辩演示）。

**安全提醒**：部署中使用的服务器临时密码、对话中贴出的 DeepSeek Key 与 GitHub PAT 建议在作业提交后重置 / 作废并重新生成；本仓库不含任何密钥（`server/.env` 只存在于服务器，`.gitignore` 已排除）。
