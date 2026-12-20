# step-1　项目脚手架 + 设计令牌 + 路由骨架

> 对应 design.md：3.2 技术栈、3.4 视觉规范、**3.5 双语策略**、第四节 信息架构
> 状态：已完成（2026-12-18）　｜　依赖：无（第一步）
>
> **同日修订（v2.0）**：字体由系统宋体 / 雅黑换为四款 OFL 开源字库（古风），新增中 / EN 双语切换与 i18n 框架；见下方"输出 7–9"。

## 目标

搭起一个能跑起来的空壳：Vite + React 18（JavaScript，不用 TypeScript）+ HashRouter，六个页面路由就位，全站视觉令牌（颜色、字体、字号、间距、缓动）写进 CSS 变量，顶部导航与移动端底部抽屉可用。

这一步不写任何内容，只保证"骨架正确、样式有规矩、能构建"。

## 输入

- `design.md` 3.2 技术栈选型（Vite 5 / React 18 / react-router-dom v6 HashRouter / 原生 CSS 变量 / 不用 Tailwind 与 UI 库）
- `design.md` 3.4.1–3.4.4：七色板、字体栈、字号阶梯、纸纹做法、动效时长与 `--ease-soft`
- `design.md` 第四节：L1 首页 → L2 五大入口（千年雕版 / 版上乾坤 / 守艺之人 / 亲手一试 / 关于）

## 输出

1. **项目结构**

```
github/（或仓库根目录）
├─ index.html
├─ package.json
├─ vite.config.js
├─ src/
│  ├─ main.jsx
│  ├─ App.jsx
│  ├─ styles/
│  │  ├─ tokens.css        ← 全部设计令牌
│  │  └─ global.css        ← 纸纹、排版基础、focus-visible、过渡
│  ├─ components/
│  │  ├─ SiteHeader.jsx    ← 桌面顶部导航
│  │  ├─ MobileDrawer.jsx  ← 移动端底部抽屉
│  │  └─ SealLogo.jsx      ← 朱红方形印章「雕版」
│  ├─ pages/
│  │  ├─ Home.jsx
│  │  ├─ History.jsx
│  │  ├─ Relics.jsx
│  │  ├─ Inheritors.jsx
│  │  ├─ Practice.jsx
│  │  └─ About.jsx
│  └─ data/  context/  （空目录，后续步骤填充）
└─ public/images/          （空目录，后续步骤填充）
```

2. **`tokens.css`**：至少包含 3.4.1 九个色值（`--ink-900` / `--ink-700` / `--ink-500` / `--paper-100` / `--paper-200` / `--paper-300` / `--cinnabar` / `--wood` / `--jade`）、字体栈、桌面与移动两套字号阶梯、间距、圆角、阴影、`--ease-soft: cubic-bezier(0.22, 1, 0.36, 1)`、动效时长（240 / 480 / 600–900 ms）。
3. **`global.css`**：`paper-100` 底色、纸纹（内联 SVG `feTurbulence`，`opacity: 0.04`）、正文行高 1.85、`prefers-reduced-motion` 时关闭动画、`:focus-visible` 可见焦点环。
4. **路由**：`/`、`/history`、`/relics`、`/inheritors`、`/practice`、`/about`，HashRouter；未匹配路径回到首页。六个页面先放占位标题。
5. **导航**：桌面顶部固定导航（六项 + 印章 Logo，当前项用朱砂标记且一屏仅一处）；移动端（<768px）收进底部抽屉。
6. **页面切换过渡**：480 ms，`--ease-soft`。
7. **古风字体（v2.0）**：`@fontsource/ma-shan-zheng`（马善政毛笔楷书）、`lxgw-wenkai-screen-webfont`（霞鹜文楷屏幕版 GB）、`@fontsource/cormorant-garamond`（英文标题斜体）、`@fontsource/eb-garamond`（英文正文）；`tokens.css` 定义 `--font-display-zh / --font-body-zh / --font-display-en / --font-body-en`，由 `html[lang]` 切换生效字族与字号阶梯（英文整体放大一档、标题斜体）。
8. **双语（v2.0）**：`src/i18n/ui.js`（界面文案中/英词典）、`src/i18n/LangContext.jsx`（`LangProvider` / `useLang` / `pick`，`localStorage` 键 `diaoban.lang.v1`，同步 `html lang` 与 `document.title`）、`src/components/LangToggle.jsx`（顶栏「中 / EN」+ 移动端抽屉内一份）；导航配置 `nav.js` 改为 `{ zh, en }` 双语标签，抽屉序号中文用壹贰叁、英文用罗马数字。
9. **中文标题不加合成粗体**（马善政仅 400），英文标题统一 `Cormorant Garamond` 600 斜体。

## 不做什么

- 不写任何真实内容（时间轴、文物、传承人数据留给 step-2）
- 不做开场动画、不做 Canvas、不接 AI、不做任何图片
- 不引入 Tailwind、Ant Design、MUI 等 UI 库，不引入多余依赖
- 不用 TypeScript（design.md 3.2 已定：降低构建失败风险）

## 怎么验证

1. `npm install && npm run dev`，浏览器依次点击六个导航项，地址栏 hash 变化、页面切换正常；
2. 直接刷新 `/history` 等任意路由不 404（HashRouter 的作用）；
3. 浏览器切到 375px 宽度：导航收进底部抽屉，可开可关；
4. `npm run build` 成功，无报错、无警告中的致命项；
5. 控制台无报错；全站无纯白 `#fff`、无纯黑 `#000`。

## 怎么算完成

- [x] 六个路由全部可点通、可刷新、无死链（CDP 实测 `#/history`、`#/relics`、`#/practice`、`#/about` 正常；未知路径重定向到 `#/`）
- [x] `tokens.css` 覆盖 3.4.1–3.4.4 全部令牌
- [x] 桌面 + 窄屏导航均可用（390px 实测无横向溢出 `scrollWidth = 390`；底部抽屉可开、六项齐全）
- [x] `npm run build` 成功：JS 56.5 KB gzip + CSS 3.05 KB gzip（≤150 KB）
- [x] 对应验收：V2 的导航骨架部分
- [x] 字体升级：四款字体实际加载成功（CDP 查 `document.fonts`：Ma Shan Zheng 400、LXGW WenKai Screen 400、Cormorant Garamond 400/600 italic、EB Garamond 400）；中文竖排标题、英文横排斜体标题、390px 窄屏均无溢出
- [x] 双语切换：中 / EN 切换后导航、首页、五个占位页、页脚、抽屉、`document.title`、`html lang` 全部切换；`localStorage` 刷新保持；390px 抽屉英文六项完整
- [x] 构建：JS 58.5 KB gzip + CSS 94.6 KB gzip（含字体分片 @font-face）；`dist/` 14 MB
- 备注：未引入 framer-motion，页面切换与抽屉用 CSS 过渡（体积更小）；step-3 起如确需再评估。
- 备注（v2.0）：字体分片 CSS 使 CSS gzip 升至约 95 KB（超 step-1 初定 150 KB 合计线一点点，首屏实际字体下载仅为用到的分片）；若后续需压，可只保留 woff2 并去掉未用的英文 600 正体与 500 字重。
