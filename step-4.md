# step-4　千年雕版时间轴 + 版上乾坤文物图鉴

> 对应 design.md：附录 A.1、A.2、A.4、A.6；功能 M2、M3；验收 V2、V3
> 状态：已完成（2026-12-18）　｜　依赖：step-2（数据与图片）

## 目标

完成两个内容浏览板块：

- **千年雕版**：8 个节点的时间轴，点击节点侧滑展开详情（大事、代表作、刻书中心）；
- **版上乾坤**：10 件文物卡片网格，点击打开详情弹层（大图 + 释读 + 出处 + 图注）。

这是三层导航里"L2 板块 → L3 详情"的主体，要保证所有条目都能点开、字段齐全、图注诚实。

## 输入

- `src/data/history.js`、`src/data/relics.js`（step-2）
- 附录 A.4 配图落实情况（v2.5）：**10 件全部为实物照片**（书格 6 张、作者自摄 1 张、大英图书馆 Flickr Commons 1 张、大都会 CC0 1 张、新华网 2 张、中新网 1 张、高平政府网 1 张，合计 14 张含补充图版）
- 附录 A.6 图注写法：逐张写"版本 / 页面｜来源：机构 + 授权性质"，中英双语
- 第十节错误处理：图片加载失败要有替代显示

## 输出

1. **`src/pages/History.jsx`**
   - 桌面：横向时间轴（可横向滚动或按 8 等分排布），节点圆点 + 朝代 + 年份 + 标题（肇始……活态传承）
   - 移动：纵向时间轴
   - 点击节点 → 右侧滑出面板（桌面）/ 底部上滑面板（移动）：显示 `dynasty`、`years`、`summary`、`facts`、`works`（可列出）、`centers`（标签）、`source`
   - 面板可 Esc 关闭、遮罩点击关闭、关闭按钮；打开时焦点进入面板，关闭后回到原节点
   - 节点之间的连线带缓慢显现动效（滚动进入视口触发，600–900 ms）
2. **`src/pages/Relics.jsx`**
   - 10 件卡片网格（桌面 3–4 列，移动 1–2 列）；卡片含缩略图、名称、年代、藏地
   - 点击卡片 → 详情弹层：大图（`<img>` + 固定宽高比，懒加载）、图注（`imageCredit`）、名称、年代、藏地、释读、出处
   - 实物图（10 件 / 14 张）直接显示 WebP（卡片 4:3 `cover`、详情 4:3 `contain`）；`isIllustration` 分支（占位 SVG + "示意图（AI 生成）"标注）保留为无图条目的兜底，当前无条目使用
   - 弹层支持 Esc / 遮罩 / 关闭按钮关闭，焦点管理同 History
   - 图片 `onError` 时显示替代色块 + 文字，不出现破图图标
3. **共用组件**：
   - `SlidePanel.jsx`（侧滑/上滑面板，含遮罩、Esc、焦点陷阱的最小实现）
   - `RelicCard.jsx`、`TimelineNode.jsx`
4. **动效**：卡片与节点入场 480 ms `--ease-soft`，遵守 `prefers-reduced-motion`

## 不做什么

- 不做版式热点标注（design.md 里属可选项，本版不做）
- 不请求任何网络图片、不做高清原图下载
- 不新增/删减条目：严格按 8 节点、10 件渲染
- 不在前端硬编码文案，全部从 `src/data/` 读取

## 怎么验证

1. History：8 个节点逐个点开，核对"大事 / 代表作 / 刻书中心"三字段均有内容；切换节点内容正确；
2. Relics：10 件逐一点开，核对名称、年代、藏地、释读、图注；10 件实物图均能显示且图注来源与 A.4 一致；
3. 刷新 `/relics` 不 404；
4. 375px 宽度下时间轴变纵向、卡片单列、弹层可滚动可关闭；
5. 键盘：Tab 可聚焦节点/卡片，Enter 打开，Esc 关闭，焦点回到触发元素；
6. 断网后页面仍正常（无外部资源依赖）。

## 怎么算完成

- [x] 时间轴 8 节点全部可点开，详情三字段齐全
- [x] 文物 10 件全部可点开，图片与图注与附录 A.4 一致
- [x] 无死链、无控制台报错、无破图
- [x] 375px 与桌面均可完整操作
- [x] 对应验收：M2、M3、V2（L2→L3）、V3（历史 8 / 文物 10）

## 完成记录（2026-12-18）

**新增 / 改写文件**
- `src/pages/History.jsx`：时间轴 8 节点（桌面 8 列横排；≤900px 纵向轴线），当前节点写入 `?era=<id>`（`replace`，可直开可分享）；详情面板含朝代、年代、摘要、正文、大事、代表作、刻书中心、相关文物（跳 `/relics?open=<id>`）、资料来源。IntersectionObserver 触发轴线拉出 900ms + 节点错峰浮现。
- `src/pages/Relics.jsx`：10 件卡片网格（桌面 3 列 / ≤900px 2 列 / ≤767px 横向单列条目）；当前文物写入 `?open=<id>`；`RelicDetail` 支持 `moreImages` 缩略图切换（康熙字典、北平笺谱各 3 张）、实物图虚化衬底、所属时代（跳 `/history?era=<id>`）、来源。
- `src/components/SlidePanel.jsx`：通用侧滑 / 底部上滑面板（portal 到 body）：Esc / 遮罩 / 关闭按钮；Tab 焦点陷阱；关闭后焦点归还触发元素；`body.overflow=hidden` 锁滚动，卸载时恢复；退场 380ms 期间用 ref 保留最后内容，避免收拢时闪空。
- `src/components/PageHead.jsx`、`TimelineNode.jsx`、`RelicCard.jsx`（卡片 `onError` 降级为斜纹色块 + “图片暂时无法显示”；示意图角标“示意图 / Illustration”仅 `isIllustration` 为真时出现，v2.5 后无条目触发）。
- `src/styles/content.css`（新增，`main.jsx` 引入）：页首、时间轴（含 ≤900px 纵向）、卡片网格、面板、详情排印、响应式。
- `src/i18n/ui.js`：补 `history.*` / `relics.*` / `panel.close` 中英词条，删除两条占位 note。

**实测（`.workbuddy/shot5.mjs`、`kbd5.mjs`、`cross5.mjs`）**
- 8 节点逐项字段、10 件文物字段与图注核对通过；10 个卡片图全部加载成功（v2.5 补齐后 10 件均为实物照片，示意图角标 0 个）。
- 直接访问 `#/history?era=ming`、`#/relics?open=beiping-jianpu` 均能直开详情；相关文物 ↔ 所属时代跨页跳转后仍保持单个面板且滚动锁定正常，关闭后 `body.overflow` 恢复。
- 键盘：Tab 聚焦卡片 / 节点 → Enter 打开 → 焦点进入面板 → 连按 Tab 12 次焦点始终在面板内 → Esc 关闭且焦点回到原卡片 / 原节点。
- 图片 `onError` 兜底显示“图片暂时无法显示 / Image unavailable”。
- 视口：1920 / 1440 / 1366 / 1024 / 768 / 390 / 375 中英均 `overflowX = 0`；console 无报错；reduced-motion 下卡片直接显示（opacity 1）。
- `npm run build` 通过，`npm run check:data` 1467 项全绿。

**已知待办（不阻塞本步）**
- ~~7 件示意图目前共用一张 `placeholder.svg`；后续可另出一轮 AI 示意图~~ → **v2.5（2026-12-18）已解决**：其余 7 件改用联网检索的实物照片（见下「v2.5 增补」）；AI 示意图草稿（`.workbuddy/relic-ai/`）经作者否决未入站。
- `PageBackdrop` 的 `image` 参数未启用（虚化衬底改做在弹层内）；design.md 3.4.8 已注明。

## v2.5 增补（2026-12-18）：7 件文物换实物照片

**背景**：原 7 件（金刚经、开宝藏、资福寺金刚经、十竹斋书画谱、十竹斋笺谱、金陵刻经处经版、德格印经院雕版）用示意图占位。作者要求"所有有侵权风险的图都用实物照片"，先试 AI 示意图被否决（"我要雕版文物实物照片"），改为联网检索并逐张标注来源。

**改动的文件**
- `public/images/relics/` 新增 7 张 1200×900（4:3）WebP：`diamond-sutra-868.webp`（283 KB）、`kaibao-canon.webp`（223 KB）、`zifusi-diamond-sutra-commentary.webp`（77 KB）、`shizhuzhai-shuhuapu.webp`（32 KB）、`shizhuzhai-jianpu.webp`（32 KB）、`jinling-kejing-blocks.webp`（60 KB）、`derge-parkhang.webp`（56 KB）。
- `src/data/relics.js`：上述 7 条 `image` 改指向新文件、`isIllustration: true → false`、`imageCredit` 重写为中英双语（版本 / 页面｜来源 + 授权性质）、`source` 追加新来源 id（`british-library` / `gaoping-gov` / `chinanews` / `met-open-access` / `xinhua`；金陵为 `['catalog','ihchina','xinhua']`，德格为 `['ihchina','catalog','xinhua']`）。
- `src/data/sources.js`：新增 5 条 `image` 类来源 `british-library`（Flickr Commons，公共领域）、`met-open-access`（CC0）、`xinhua`（新闻图片，仅课程教学引用、版权归新华社）、`gaoping-gov`（政府网站，版权归原发布方）、`chinanews`（媒体报道配图）；`shuge` 备注补《十竹斋笺谱初集》荣宝斋民国刊本鹤与蝶笺两开。
- `src/i18n/ui.js`：`home.card.relics.meta/desc`、`relics.lead`、`relics.meta` 改为"10 件文物 · 实物图版 · 来源逐一标注"（EN: "10 objects · photographed · sources credited"）。
- `scripts/check-data.mjs`：实物 / 示意图断言改为 `realCount === 10 / illustrationCount === 0`，文案同步。
- `.workbuddy/process_relic_photos.py`（源图位于 `.workbuddy/photo-candidates/`）：`edge_color` 取四边中位色补边 → `fit_4x3` 等比缩放居中贴 1200×900 → 可选 `remove_watermark_patch` 羽化去水印 → WebP q84；输出拼版 `final-sheet.jpg`。开宝藏右下"公众号：高平文物"水印已遮盖；新华网 2 张保留原水印并在署名写明记者。

**复核（`.workbuddy/shot6.mjs`、`shot6b.mjs`，Edge headless CDP + `vite preview` 4173）**
- `npm run check:data`：1519 项全部通过（文物图鉴 10 件：实物 10 / 示意 0；备用占位图 1 张）；`npm run build` 成功（JS 228.76 kB / CSS 263.06 kB）。
- `#/relics` 桌面中文 / 英文 1440×900 与移动 390×844：10 张卡片图全部 `naturalWidth > 0`、无角标、`overflowX = 0`；cards 截图目视 4:3 无拉伸，长卷 / 经折装补边色与纸色协调。
- 详情弹层 `?open=jingangjing / kaibaozang / zifusi-jingangjing / shizhuzhai-shuhuapu / shizhuzhai-jianpu / jinling-kejing / dege-parkhang`：大图 1200×900、`relic-detail__backdrop` 生效、图注署名完整、底部"资料来源"列表含新增来源；英文版（`?open=kaibaozang`、`shizhuzhai-shuhuapu`）换行正常无溢出；控制台 0 报错。
- 已知小瑕疵（不阻塞）：资福寺本源图仅 561×374，放大 1.6× 后细节一般，可日后再换高清图。（十竹斋笺谱图注已由"对开"改为"两开"，与画面含上下两开一致。）
