# step-3　首页 + 开场动画（方案 A，v2.3 改版：水墨背景画 + 整屏墨晕开场）

> 对应 design.md：3.4.5 开场设计、**3.4.8 页页有底**、第四节 L1、功能 M1、验收 V9
> 状态：已完成（2026-12-18，v2.3 修订见文末）　｜　依赖：step-1（骨架与令牌）、step-2（数据层）

## 目标

完成首页第一屏：Canvas 程序化开场（墨滴落纸 → 晕开 → 一道刻痕推过 → 版片轮廓浮现 → 站名竖排出墨），2 秒内完成且随时可跳过；下方是四大板块入口卡片与一句话导语。

## 输入

- 3.4.5：方案 A 默认（Canvas 程序化生成，~0 KB），先静帧后动画，始终提供「跳过」，不自动锁死用户
- 3.4.4 动效原则：宁可慢半拍，不要"弹"；`--ease-soft`
- 第四节：首页放"首屏意象 + 四大板块入口 + 一句话导语"
- 3.4.1 配色约束：`--cinnabar` 一屏 ≤2 处

## 输出

1. **`src/components/OpeningCanvas.jsx`**
   - 动画序列：① 墨滴自上方落入宣纸 → ② 径向晕开（墨色渐淡）→ ③ 一道刻痕沿水平方向推过（露出木色细线）→ ④ 版片矩形轮廓与界行浮现 → ⑤ 站名「雕版 · 千年刻痕」竖排出墨（`writing-mode: vertical-rl`）
   - 总时长 ≤2 秒；使用 `requestAnimationFrame` + 缓动，非弹性、非弹跳
   - 首帧即有静态画面（纯 SVG/CSS 兜底，不依赖外部图片、不等 JS 也能看到内容）
   - 「跳过」按钮常驻右上角；点击/按 Esc 立即到终帧
   - `prefers-reduced-motion: reduce` 时直接显示终帧，不播动画
   - 组件卸载时取消 rAF、移除监听
2. **首页内容区**（`src/pages/Home.jsx`）
   - 一句话导语："用千年雕版，印一张自己的纸。" 或等效短句（≤20 字）
   - 四张板块入口卡片：千年雕版（8 个历史节点）/ 版上乾坤（10 件文物）/ 守艺之人（7 组 14 位传承人）/ 亲手一试（四道工序），各配手绘 SVG 小图标与一行说明
   - 卡片入场用 IntersectionObserver 触发，480 ms，`--ease-soft`
   - 页脚一枚朱红方形印章「雕版」（全站唯一强色点）
3. **纸纹与墨晕**：沿用 step-1 的全局纸纹；卡片 hover 使用墨晕径向渐变（轻微，240 ms）
4. **`src/components/PageBackdrop.jsx`（3.4.8「页页有底」，六页共用）**
   - 接口：`<PageBackdrop variant="home" | "history" | "relics" | "inheritors" | "practice" | "about" />`，默认 slot 形式放在 `<main>` 最底层（`z-index: 0`、`pointer-events: none`、`aria-hidden="true"`）
   - 每页两层：① 全页 SVG pattern 暗纹（内联 `<svg><defs><pattern>` 或 CSS `data:image/svg+xml`，`opacity .05–.08`，纸色打底）；② 页首/封面一块主题背景画区域（占屏 ≤45%，纸色渐变蒙版向正文淡出）
   - 本步只需把六种 variant 的底纹与首页背景画做到位（首页：木版刻痕纹 + 开场 Canvas 静态终帧复用）；**relics 详情页的「文物实物图虚化作背景画」在 step-4 接入**，其余页的专用背景画在 step-4/5/8 各自小节替换/完善，先给占位底纹
   - 约束：全部内联 SVG，**不新增位图、不新增网络请求**；不视差、不浮动；`prefers-reduced-motion` 下无背景动效
   - 同页多个 pattern id 加页面前缀；样式写入新建的 `src/styles/backdrop.css`（在 `main.jsx` 引入）

## 不做什么

- 不做方案 B 的 AI 生成视频（3.4.5 已定先 A 后 B，本版只做 A）
- 不做 3.4.7 金鱼木版水印转场（明确标为后期可选、非 Must）
- 不引入任何图片/视频/大字体文件；不使用 spring/bounce 动画库
- 不做 C1"启封"过场（Could have，不进第一版）
- 背景暗纹/背景画只用内联 SVG 与 CSS 渐变，不下载、不生成新位图

## 怎么验证

1. 清缓存打开首页：1 秒内应有静态画面，动画 ≤2 秒结束；
2. 动画播放中点击「跳过」、按 Esc 均立即到终帧；
3. 系统开启"减少动态效果"后打开首页，直接显示终帧；
4. 动画结束后可立即点击四张卡片跳转；
5. 375px 宽度下首屏不溢出、站名仍可读；
6. DevTools 限速 2 Mbps 刷新，首屏（HTML+CSS+JS）3 秒内可见（V9 的首页部分）；
7. 首页及任一内页背景**不是纯色**：能看出对应暗纹/背景画，正文与背景对比清晰（3.4.8），Network 面板无因背景新增的图片请求。

## 怎么算完成

- [x] 开场动画可播、可跳过、不阻塞导航
- [x] 四张板块卡片可点，分别进入 `/history`、`/relics`、`/inheritors`、`/practice`
- [x] 减少动态效果模式下无动画
- [x] 控制台无报错，卸载无残留监听
- [x] `PageBackdrop` 六种 variant 可用，首页背景有暗纹 + 主题画、非纯色，无额外图片请求
- [x] 对应验收：M1、V2（首页入口）、V9（首页加载）

## 完成记录（2026-12-18）

**新增 / 修改文件**

- `src/components/OpeningCanvas.jsx`：Canvas 开场（墨滴 → 墨晕 → 刻痕推过 → 版框四边 / 界行 / 鱼尾），`DURATION 1500ms`、题名 `REVEAL_AT 0.42`（≈630ms）开始出墨，整体 ≤2s；`跳过开场` 按钮常驻右上角、Esc 同效；`prefers-reduced-motion` 直接绘制终帧不播动画；`ResizeObserver` 重绘、`Abort` 式清理（cancelAnimationFrame / removeEventListener / disconnect）；无 Canvas 时直接显示终帧题名。
- `src/pages/Home.jsx`：竖排逐字题名（中文 7 字错峰 70ms 出墨，英文整句斜体一次出墨）；导语切行；开场画布；四张入口卡片（手绘线描图标：卷轴 / 版框 / 刻刀 / 纸与刷）接入 `IntersectionObserver` 错峰浮现；卡片链接指向四个板块。
- `src/components/PageBackdrop.jsx` + `src/styles/backdrop.css`：六种内联 SVG pattern（home 木刻痕 / history 云水纹 + 年轮 / relics 版框 + 界行 + 鱼尾 / inheritors 刻刀·凿·鬃刷 / practice 木纹 + 墨点 / about 回纹方框）+ 极淡晕染 wash；支持 `image` 参数（文物详情页虚化背景画，step-4 接入）；按页微调透明度（relics .075、about .06，移动端 .075）。App 按路由挂载；`main.page` 与页脚 `z-index: 1` 置于背景之上。
- `src/styles/home.css`：首屏网格（竖排题名 / 文案 / 开场画）、英文版式（标题 + 文案在左、画在右，标题两行均衡）、卡片 4→2→1 列响应式、hover 墨晕 240ms；`translate` 属性做入场位移，避免与 hover 的 `transform` 互相拖延迟。
- `src/utils/useReducedMotion.js`、`src/utils/asset.js`（step-2 已建）；`src/i18n/ui.js` 增补 `home.intro/scroll/cards.*/card.*/opening.skip`，删除 `home.note`；`src/main.jsx` 引入 `backdrop.css`、`home.css`。

**实测（`.workbuddy/shot3.mjs` / `.workbuddy/perf3.mjs`，Edge CDP）**

- 桌面 1440：终帧 `waiting:false, skip:false, canvasPainted:1815`；中途 380ms `skip:true`；点「跳过开场」与按 Esc 后均立即到终帧；`console errors: []`。
- `prefers-reduced-motion: reduce`：无跳过按钮、题名与终帧画布直接可见、卡片直接显示。
- 390px：中 / 英文 `innerWidth === scrollWidth`（无横向溢出）；四张卡片在 390 下为单列、底部导航不遮内容。
- 英文：`html lang="en"`、`document.title` 同步；标题「A Thousand Years of / Cut Traces」两行均衡；kicker 单行。
- 背景：六页均呈现对应暗纹（`history .085 / relics .075 / inheritors .085 / practice .085 / about .06`）；首页 Network **无任何图片请求**（image requests: []）。
- 2 Mbps 限速 + 禁缓存：FCP **876ms**、首屏可见 < 3s（V9 首屏部分达标）；全量资源 33 个约 2.0 MB，load 8.3s——主要来自自托管中文字库的分片 woff2（31 个）。文字 `font-display: swap` 不阻塞阅读；**待优化项**：step-8 视情况对实际用字做子集化或合并分片，并在 README 说明。
- 截图：`.workbuddy/shots/s3-*.png`（首页 zh/en 桌面 + 移动、卡片、中途、跳过、减少动态、其余五页背景）。

> 说明：文物详情页的实物图虚化背景画（`PageBackdrop image`）与其余页的专属封面画分别在 step-4 / step-5 / step-8 替换对应的 PageStub 时接入。

---

## v2.3 修订（2026-12-18 晚）：首页换成 AI 水墨背景画 + 整屏墨晕开场

**起因**：经版照片当底纹在作者眼里"太丑、像砖头"；作者对照《千年调》要一幅手绘场景画。AI 画了 A 对称重彩作坊 / B 雕版特写 / C 淡彩水墨三张候选，作者选定 **C**，并定下：只铺首页首屏、开场改整屏墨晕。

**改动**
- 新增 `public/images/backdrop/home-scene.webp`（1536×940，167 KB）：C 图裁去底部 84 px 水印 + 纸色校到 `--paper-100`。
- 新增 `src/components/OpeningBloom.jsx`（删除 `OpeningCanvas.jsx`）：Canvas 盖满首屏——宣纸蒙版 → 墨滴自上方坠下 → `destination-out` 径向渐变把蒙版洞开（四个错位圆 + 湿墨边 + 落点残墨）约 1.9 s（`DURATION 1900`，`REVEAL_AT 0.4`）；「跳过开场」/ Esc 立即结束；减少动态效果不挂载。
- `src/pages/Home.jsx`：去掉右侧画布列；`.home-hero` 内联 `backgroundImage`（`asset()`）通栏 100vw 铺画；`bloomGone` 卸载蒙版。
- `src/styles/home.css`：首屏 `100vw` 通栏 + `padding-bottom` 给下半画面留位；底部 `::after` 纸色渐隐；`opening` 改为 `absolute inset:0 z-index:2`；入卷提示改右上方竖排（英文改横排小字），开场结束后淡入；≤960 px 背景 `100% auto` 按整幅宽铺页脚；≤767 px 再抬到 `--mobile-bar-h` 上方、渐隐层跟提。
- `src/components/PageBackdrop.jsx` / `backdrop.css`：去掉 `PHOTOS` 与 `backdrop__photo`，首页只剩素纸底；`practice` 改用 `RelicsPattern`（版框 + 界行）；删除 `public/images/textures/woodblock-ink.webp`。
- `src/styles/global.css`：`body { overflow-x: clip }`，接受通栏 100vw 背景。
- 踩坑：把 `url()` 放进 CSS 自定义属性 `--hero-scene`，`var()` 解析时按样式表所在 `/assets/` 取相对地址 → 404 显不出图；改为内联 `background-image` 后正常。

**实测（`.workbuddy/shot4.mjs` / `shot4b.mjs` / `frames4.mjs`，Edge CDP）**
- 1440 / 1920 / 1366 / 1024 / 768 / 390 中英文：`overflowX = 0`，无控制台报错；首页 Network 只多 `home-scene.webp` 1 个请求（167 KB）。
- 开场：中途 `opening:true, is-waiting`（蒙版 + 墨晕洞开 + 墨滴）；终帧 `opening:false, is-opened` 并卸载；点「跳过开场」立即到终帧；`prefers-reduced-motion: reduce` 无 `.opening`、直接终帧。
- 390 px：背景画整幅显示在底部导航上方、底部渐隐融入纸色；卡片单列。
- 数据自检 `npm run check:data` 仍 1467 项全绿。
