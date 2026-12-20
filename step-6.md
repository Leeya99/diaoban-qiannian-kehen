# step-6　实践框架 + 选材 + 写样 + 制版四小步

> 对应 design.md：6.1、6.2、6.3；7.2 作品状态；M5、M6、M7；S2、S3；第十节降级
> 状态：已完成（2026-12-18，design.md v2.10 同步）　｜　依赖：step-1（令牌）、step-2（文字数据可选）

## 目标

搭起「亲手一试」的工序容器与共享状态（WorkContext），完成前三道工序：

- **选材**：拖动刨刀看木纹，从 5 种木料中选择并判定；
- **写样**：输入 2–6 字，一键"上样"翻转为镜像反字；
- **制版**：一块共享 Canvas 上连做四小步——上版 → 刻版 → 打空 → 拉线。

每一步都产出结构化数据，供后续评分与印刷使用；做到"做得好不好，数据会说话"。

## 输入

- 6.1 选材：5 种木材（梨 95 / 枣 93 / 黄杨 88 / 梓 85 / 银杏 72）、干燥 +5 / 未处理 −10；输出 `{ wood, hardness, grainDensity, dried, score }`
- 6.2 写样：2–6 字、字体（宋体 / 楷体 / 仿宋）、镜像翻转、反字提示；输出 `{ text, font, mirrored, score }`
- 6.3 制版四小步与评分公式（对齐偏差、轮廓覆盖率、刻净率/误伤率/修版、拉线偏差）；输出 `{ alignErr, outlineCover, cleanRate, damageRate, lineStraight, retouched, timeSpent, score }`
- 7.2 状态结构；6.3 技术风险对策：刻刀半径 8–24px 可调、移动端"辅助刻"模式

## 输出

1. **`src/pages/Practice.jsx` + 工序条**（`PracticeLayout` 以组件内 `nav.practice-steps` 实现）
   - 顶部工序条：选材 → 写样 → 制版 → 印刷 → 成果；当前步高亮，已完成步用 `--jade` 小勾；未解锁的后续步置灰并提示"先完成上一步"
   - 第一个进入时弹使用教程（S2）：图文说明本工序要点，可跳过；已读状态记入 localStorage
2. **`src/context/WorkContext.jsx`**
   - `useReducer` 管理 `{ step, material, draft, carve, print, total, grade, comment }`
   - 动作：`SET_MATERIAL` / `SET_DRAFT` / `SET_CARVE` / `SET_PRINT` / `RESET_STEP` / `RESET_ALL` / `HYDRATE`
   - 未完成前置步骤不能跳步；支持「重置本工序」
3. **工序一 选材（`MaterialStep.jsx`）**
   - 屏幕中央一段原木（SVG + 缓慢木纹位移）；横向拖动刨刀 → 刨出切片并露出木纹
   - 切片放大显示木纹动效；5 种木料可选，选中后右侧/下方显示属性条：硬度、纹理密度、耐印次数、常见用途
   - "是否经过干燥处理"开关；确认后按 6.1 公式算分并写入 `material`
4. **工序二 写样（`DraftStep.jsx`）**
   - 输入框（限 2–6 字，默认"雕版印刷"）、字体三选一
   - 点击「写样」：文字以 3D `rotateY` 翻转成镜像显示在纸样上
   - 翻转后出现反字提示气泡：为什么必须反写
   - 确认后按 6.2 公式算分，写入 `draft`
5. **工序三 制版（`CarveStep.jsx`）**
   - 一块共享 Canvas 版面，四小步依次进行，顶部显示当前小步（上版 / 刻版 / 打空 / 拉线）
   - **上版**：拖动纸样对正木板，实时显示对齐偏差；偏差 >5% 提示；点击「刷水压实」播放湿润渐变，记录 `alignErr`
   - **刻版**：光标变刻刀，沿字迹轮廓拖动描线；未描段落虚线闪烁提示；记录轮廓覆盖率 `outlineCover`
   - **打空**：切换凿子工具（宽度可调），`globalCompositeOperation = 'destination-out'` 擦除空白木质层 + 木屑粒子 + 凿痕纹理；实时显示刻净率与误伤率；完成后出现「修版」按钮（轻扫毛刺），记录 `retouched`
   - **拉线**：按住直尺沿边拖出直线，刻出版框与界行；判定直线偏差与闭合，记录 `lineStraight`
   - 刻刀半径 8–24px 可调（默认 14）；移动端提供「辅助刻」模式（自动沿轮廓刻，仅演示用）
   - 撤销上一步 / 重置本工序（S3）；总用时 >4 分钟提示"刻版是慢功夫"并 −5
   - 完成后按 6.3 公式汇总 `carve.score`，写入 `carve`
6. **降级**：Canvas 初始化失败时显示静态示意图 + "请使用 Chrome / Edge 最新版"

## 不做什么

- 不做印刷与成果页（step-7）
- 不接 AI 点评、不做持久化（step-7）、不做音效
- 不做真实 3D / WebGL；不使用外部图片素材
- 不因为"难"而简化掉四小步中的任何一步；评分公式按文档实现

## 怎么验证

1. 从 `/practice` 进入：选材 → 写样 → 制版，未完成前一步时后一步锁定；
2. **选材**：梨木 + 干燥 → 100 分；银杏木 + 未处理 → 62 分；选不同木料后续制版的手感/提示不同（至少体现干燥影响）；
3. **写样**：输入"雕版印刷"，上样后可见镜像反字；输入 1 字或 7 字被拦截提示；选宋体 +15、楷体 +10、仿宋 +8；
4. **制版**：乱刻/不刻 → 刻净率低、分数低；认真刻 → 刻净率 ≥92%、误伤 ≤3% 得高分；修版 +5；拉线不闭合只得 5 分；
5. 撤销/重置可用；375px 触屏可操作，辅助刻可用；
6. 控制台无报错；离开再进（未做持久化时）有明确提示。

## 怎么算完成

- [x] 选材、写样、制版（四小步）均可完整操作，产出字段齐全
- [x] 评分公式与 6.1–6.3 一致，故意做差分数确实下降
- [x] 教程弹层、撤销/重置、刻刀半径、辅助刻可用
- [x] Canvas 失败有降级提示；375px 可操作
- [x] 对应验收：M5、M6、M7；V4 前半段

---

## 完成记录（2026-12-18）

### 新增 / 改动文件

| 文件 | 内容 |
|---|---|
| `src/pages/Practice.jsx`（重写） | 页首 + 工序条（5 步：状态 done / current / locked / later，已完成 `--jade` ✓、未解锁置灰并 `aria-disabled` + 视觉隐藏提示"先完成上一步"）+「全部重来」两段式确认 + 会话说明 +「工序要点」重开教程；按 `work.step` 渲染 `MaterialStep / DraftStep / CarveStep / NextPreview`；首次进入自动弹 `StepTutorial` |
| `src/context/WorkContext.jsx`（新） | `useReducer` + `WorkProvider` + `useWork`；`STEP_ORDER = ['material','draft','carve','print','result']`；`SET_MATERIAL → step 'draft'`、`SET_DRAFT → 'carve'`、`SET_CARVE → 'print'`、`SET_PRINT → 'result'`；`RESET_STEP` 清空该步及之后字段并回到该步；`RESET_ALL` 回初始空状态；`HYDRATE` 留给 step-7 持久化；`print` 阶段为 `NextPreview` 汇总预览 |
| `src/data/woods.js`（新） | 5 种木料（梨 95 / 枣 93 / 黄杨 88 / 梓 85 / 银杏 72）：硬度、纹理密度（1–5）、耐印次数、常见用途（中英）、木纹配色参数、干燥 +5 / 未处理 −10 |
| `src/utils/scoring.js`（新） | `scoreMaterial / scoreDraft / carveBreakdown / percent`；`CARVE_MAX = 100`、`CARVE_OVERTIME_SECONDS = 240`、`DRAFT_SKIP_PENALTY = 5`、`FONT_SCORES` |
| `src/utils/tutorial.js`（新） | 教程已读：`localStorage['diaoban.tutorial.v1']`（JSON 数组），隐私模式降级为内存 Set |
| `src/utils/carveLayout.js`（新） | 版面几何 960×640：版框 `{x:70,y:50,w:820,h:540}`、竖排自上而下 / 列自右向左、2–3 字一列、先按阅读位置排再整体左右镜像；字形绘制 `translate + scale(-1,1)`；`segments` = 4 版框 + (列数−1) 界行；`GRID_CELL = 4`、`LINE_TOL_CSS = 10`、`KNIFE_RADIUS {8,24,14}`、`CHISEL_WIDTH {12,40,24}` |
| `src/utils/carveEngine.js`（新） | Canvas 2D 引擎（工厂函数 `createCarveEngine`）：离屏多层 `surface` 木面 / `pit` 凹坑底 / `glyph` 凸字 / `trail` 刻痕 / `outlineArt` 辅助刻图；上版拖动 + 刷水湿润压实时序；刻版采样覆盖；打空 4px 格栅位图统计字身误伤与空白清除；拉线直线偏差与行程判定、单线失败 `retryFailed`；修版光带扫描；`assistCarve` / `assistClear` 自动演示；`undo` / `destroy`；返回 `getCarveData()` |
| `src/components/practice/MaterialStep.jsx`（新） | 内联 SVG 原木 / 切片木纹 / 刨刀；横向拖动刨刀（`SHAVE_DONE = 0.82` 后整段露木面，键盘 ←/→ 步进、按钮「刨一刀」+0.34 作移动端替代）；木料选择在刨出后解锁；属性条（硬度 / 密度 5 格 + 耐印 + 用途）；干燥开关；未选木料时切片占位"选定木料后显示" |
| `src/components/practice/DraftStep.jsx`（新） | 文本 2–6 字 + 允许字符校验、字数计数；三字体；760 ms `rotateY` 双面卡片（背面 `.draft-text { scaleX(-1) }` 呈镜像反字，`backface-visibility: hidden`）；反字提示气泡；未调整参数 −5 警告；确认写入 `{ text, font, mirrored: true, score }` |
| `src/components/practice/CarveStep.jsx`（新） | 四子步页签 + 实时读数（对齐偏差 / 覆盖率 + 刻刀半径滑块 / 刻净率 + 误伤率 + 凿子宽度滑块 / 拉线进度 + 直线偏差）+ 预计制版分（`carveBreakdown` 分解）；撤销上一步、重置本工序（两段式，`initKey` 重建引擎）、辅助刻 / 辅助打空、修版、重拉失败线；超时红字；Canvas 初始化失败显示 `.carve-fallback` |
| `src/components/practice/StepTutorial.jsx`（新） | 工序图文教程弹层（`role="dialog"`，内联 SVG 插图 + 要点列表，Esc 关闭、锁定滚动、焦点管理） |
| `src/styles/practice.css`（新） | 实践模块全部样式；≤900px 双栏改单列，≤640px 工序条换行（`flex-wrap: wrap`）、字体选项单列、按钮加大触控区 |
| `src/i18n/ui.js` | 中英同步新增 `practice.*`、`tut.*`、`mat.*`、`draft.*`、`carve.*` 全部文案（含 `{n}` / `{i}` / `{name}` 等占位） |
| `src/main.jsx` / `src/App.jsx` | 引入 `practice.css`；`WorkProvider` 包在 `App` 外层 |
| `src/styles/global.css` | `prefers-reduced-motion` 全局压缩规则新增排除 `.practice-app`（用户主动操作反馈保留原时长） |
| `scripts/check-data.mjs` | 新增实践模块校验：5 种木料双语字段与刻度范围；7 条评分公式断言（梨+干 100、银杏未干 62、默认写样 30、5 字宋 35 / 楷 30 / 仿宋 28、1 字 15、制版满分 raw 110→100、消极 45、超时 −5、滑块范围）；`buildLayout` 2–6 字版面几何断言（字形数、线段数、落在版面内） |

### 实现口径（与 design.md 6.1–6.3 / 7.2 v2.10 批注一致）

- **制版六项满分合计 110**（上版 15 + 刻版 25 + 刻净 35 + 误伤 20 + 修版 5 + 拉线 10），`score = min(100, raw)` 封顶 100；超时另 −5 不封顶。
- **拉线容差**：`LINE_TOL_CSS = 10` CSS px（逻辑坐标下按版面宽度换算），且单线需从起点拉到终点、行程 ≥90% 才判"闭合"；原设计写 3px，实测鼠标 / 触屏抖动过大，放宽后在 CDP 与触屏下均可稳定通过。
- **上版偏差**：`hypot(dx,dy) / 版框宽 × 100`。
- **修版**：打空完成后出现「修版」按钮，760 ms 光带扫描，+5。
- **未做持久化**：离开再进清空并回到选材，工序条上方以说明文案明示"本次会话进度不会保存"（step-7 接入）。
- **`print` 阶段**：暂以 `NextPreview` 呈现已完成三步的读数与得分汇总 +「重置制版，再练一遍」，待 step-7 换为印刷工序。

### 验证结果（`.workbuddy/shot9.mjs` / `shot9b.mjs`，Edge headless CDP + preview 4173）

| 项目 | 结果 |
|---|---|
| `npm run check:data` | 通过（`实践模块：木料 5 种、评分公式 7 条、版面几何 2–6 字校验通过`；双语与来源 1778 项通过） |
| `npm run build` | 通过 |
| 教程弹层 | 首次进入自动弹出；点「开始」写入 `localStorage['diaoban.tutorial.v1'] = ["material"]`；刷新后不重复弹；可跳过 / Esc 关闭；「工序要点」可手动重开 |
| 选材 | 拖动刨刀触发并整段露木面；梨 + 干燥 = 100、枣 + 未处理 = 83、银杏 + 未处理 = 62；属性条与干燥开关正常 |
| 写样 | 1 字拦截「请写 2–6 个字（当前 1 个）」；5 字宋体翻面后文字为镜像（`matrix(-1, 0, 0, 1, 0, 0)`），得分 35；楷 30 / 仿宋 28；默认文字未调整 30 且显示 −5 警告；EN 默认 `PRINT` 同样镜像 |
| 制版·认真 | 对正 0.1%；辅助刻覆盖 99.5%（手描补足 100%）；辅助打空刻净 100% / 误伤 1.7%；修版 +5；首线故意拉坏（偏差 359.1px）提示并重拉通过；5 线全过；分解 +15 / +25 / +35 / +20 / +5 / +10，`score = 100` |
| 制版·消极 | 不拉正直接刷水 20.3%（+4）；不刻（+8）；不清（+8）；5 条短拉线（+20）；无修版（0）；合计 +45，`score = 45` |
| 汇总 | 高分路径 100 / 35 / 100；消极路径 62 / 30 / 45；`NextPreview` 分解标签完整；「重置制版，再练一遍」回到上版；「全部重来」清空回选材 |
| 双语 | 英文界面全流程文案正常、无溢出 |
| 移动端 | 390×844 无横向溢出、工序条换行 2 行、触屏可操作、教程弹层适配 |
| 控制台 | 0 报错 |

截图：`.workbuddy/shots/s9-*.png`、`s9b-*.png`。

---

## 追加记录 v2.11（2026-12-20）：写样扩字体 + 现成字样；守艺之人代表作「点开看实物」

作者追加需求（step-6 验收后）：① 写样可以加入更多字体，并提供一些默认字样；② 守艺之人模块中传承人代表作品，希望设计成可以点开看实物。实现如下（设计文档见 design.md v2.11）：

### 写样扩展
- `src/data/draft.js`（新）：6 种字体 `DRAFT_FONTS`（宋 15 / 隶 12 / 楷 10 / 行 9 / 仿宋 8 / 草 7，含 `stack`、`webFamily`）；现成字样 `DRAFT_PRESETS`（zh 6：雕版印刷 / 梨枣千年 / 纸寿千年 / 朱墨套印 / 刀笔生花 / 刷印成书；en 6：PRINT / BLOCK / SUTRA / PAPER / INK / FOLIO）；`DRAFT_DEFAULT_TEXT`；`DRAFT_FONT_STACK` 供界面与 Canvas 共用。
- 依赖：新增 `@fontsource/zhi-mang-xing@5.3.1`（行书）、`@fontsource/liu-jian-mao-cao@5.3.1`（草书），`main.jsx` 引入 400.css；隶书走系统字体栈（LiSu / STLiti / 华文隶书 / FZLiShu-S01S）回退。
- `DraftStep.jsx`：字体卡 3×2（「永」字试样 + 名称 + 风格说明）；现成字样 chips 一键填入并复位翻面；校验 / 翻面 / 气泡 / −5 规则不变。
- `CarveStep.jsx`：建引擎前等待 webfont `document.fonts.load`（2.5s 兜底，`carve.fontLoading` 徽标）；`carveLayout.js` 的 `CANVAS_FONTS` 直接复用 `DRAFT_FONT_STACK`。
- `scoring.js`：`FONT_SCORES` 改由 `data/draft.js` 提供。

### 代表作「看实物」
- `src/data/workObjects.js`（新）：27 件实物图录（3 件引用版上乾坤同类实物照片，24 件手绘 SVG 示意）；字段 `{ id, person, match, short, kind, relicId?, variant?, form, craft, note }`。
- `src/components/WorkPlate.jsx`（新）：六种形制内联 SVG（letter / book / set（含 tibetan 梵夹装）/ block / print / paper）+ `WorkIcon`。
- `src/components/WorkViewer.jsx`（新）：叠在人物侧滑面板之上的实物查看层（`createPortal`），照片多图切换 / SVG 示意、上一件 / 下一件、←/→、Esc 只关查看层、Tab 焦点圈闭、`returnFocus` 关闭后焦点回到触发它的作品卡、「在版上乾坤看全貌」跳转。
- `Inheritors.jsx`：代表作列表改为 `.work-chip` 卡片；`content.css` 新增 `work-chip / work-viewer / work-plate` 样式与移动端底部上滑；`ui.js` 增补中英 `draft.* / work.* / inheritors.worksHint|workOpen / carve.fontLoading`。
- `scripts/check-data.mjs`：新增字体 / 字样 / 实物图录校验，总计 2321 项通过。

### 验证（`.workbuddy/shot10.mjs`、`.workbuddy/shot10v.mjs`，Edge headless CDP + preview 4173，0 报错）

| 项目 | 结果 |
|---|---|
| 字体与得分 | 隶 32 / 行 29 / 草 27；界面纸样 `matrix(-1, 0, 0, 1, 0, 0)` 镜像；制版 Canvas 960×640 绘出对应字形（行 / 草 webfont check = true） |
| 现成字样 | 点击「梨枣千年」→ 输入框填入、计数 4 / 6、按钮高亮；英文 6 条正常 |
| 查看层 | 陈义时 5 件逐件翻看；北平笺谱 3 图缩略切换；绿杨笺谱 / 里堂道听录 / 唐诗三百首 / 四明丛书 SVG 正常；黄小建 4 件（2 照片参照 + 山水 + 书）；马力雕版；马萌青佛画 / 书法；夏吾他梵夹装（题字完整可读）；拥措藏纸 |
| 键盘与焦点 | ←/→ 翻件；Esc 只关查看层（面板保留）且焦点回到当前件作品卡；关闭按钮焦点回到触发件 |
| 跳转 | 「在版上乾坤看全貌」→ `#/relics?open=beiping-jianpu` 并打开文物详情 |
| 双语 / 移动端 | 英文界面查看层无溢出；390×844 查看层底部上滑、无横向溢出、下一件与关闭正常 |
| 排障记录 | 早期自动化在进入守艺之人约 3 s 时出现「查看器消失」：原因是金鱼转场（5.75 s）结束时 `App.jsx` 以 `enterSeq` 换 `<main>` key 重挂载整页子树，脚本 `.click()` 穿过遮罩提前操作所致（真实用户被遮罩拦住，非功能缺陷）；脚本改为等 `.gf` 消失后再操作后稳定通过。 |

截图：`.workbuddy/shots/s10-*.png`、`s10v-*.png`。
