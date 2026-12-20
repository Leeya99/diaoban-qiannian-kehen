# step-2　内容数据层 + 图片资源落位

> 对应 design.md：第七节 数据结构、附录 A.1–A.3、A.6 素材清单、3.3 图片策略、**3.5 双语策略**
> 状态：已完成（2026-12-18）　｜　依赖：step-1（目录结构与 i18n 框架）

## 目标

把附录 A 的核实内容变成结构化数据文件（时间轴 8 节点、文物 10 件、传承人 7 组 14 位），**所有面向用户的文本字段一律写成 `{ zh, en }`**（英文按 design.md 3.5 术语表统一用词），把已备好的 7 张公版/自摄 WebP 放进站点资源目录，并写一个数据自检脚本，保证计数、字段与双语不漏。

这一步之后，页面只需要"取数据渲染"，不再边写页面边翻文档。

## 输入

- `design.md` 7.1 数据结构示例、7.3 持久化键名
- 附录 A.1（8 节点：大事 / 代表作 / 刻书中心）、A.2（10 件文物）、A.3（7 组 14 位 + 组内小字）
- 附录 A.6 素材清单（7 张 web-ready 文件与图注写法）
- `references/公版图/web-ready/` 下 7 个 WebP

## 输出

1. **`src/data/history.js`**：`export const eras = [...]`，8 项，每项字段：
   `id`、`dynasty / years / title（肇始/官刻发端/鼎盛/套印与活字/饾版拱花/殿本全盛/衰落与坚守/活态传承）/ summary（一句话）/ facts（大事）/ works（代表作）/ body`（以上文本字段均 `{ zh, en }`）、`centers`（刻书中心，`{ zh, en }` 数组）、`source`
2. **`src/data/relics.js`**：`export const relics = [...]`，10 项，字段：
   `id`、`name / era / holder / type / reading / source / imageCredit`（均 `{ zh, en }`）、`image`、`isIllustration`（true/false）
   - 7 件无实物图者 `image` 指向 `/images/illustrations/placeholder.svg`（统一占位，后续可逐件替换）
   - `imageCredit` 实物图写来源与许可；示意图写"示意图（AI 生成），非文物实拍"（中英各一份）
3. **`src/data/inheritors.js`**：
   - `export const groups = [...]`：7 组，字段 `id, projectCode（Ⅷ-78 / 79 / 80）, projectName, region, batch, note`（组内小字：市级/代际一行；文本字段 `{ zh, en }`）
   - `export const people = [...]`：14 位主档，字段 `id, name（中文名 + 拼音转写）, birth, level（'国家级' | '省级'，另存 `levelEn` 或双语对象）, province（省级填，如'江苏省级'）, groupId, org, craft（技艺特点）, works（代表作品）, quote（口述摘录，无可靠来源则留空，不编造）, source`
   - 硬约束：7 国家级 + 7 省级；多吉登次 `birth: '1924.04'`，不写生死；陈美琦、邓清之、马力、邹荧生、夏吾李加、西绕彭措、拥措均为省级
4. **`src/data/sources.js`**：统一"资料来源"列表（design.md 第十三节），About 页与各详情页共用（`{ zh, en }`）。
5. **图片资源**：复制 `references/公版图/web-ready/*.webp` → `public/images/relics/`，文件名保持：
   `kangxi-dictionary-cover.webp`、`kangxi-dictionary-page.webp`、`kangxi-dictionary-preface.webp`、`beiping-jianpu-goldfish.webp`、`beiping-jianpu-title.webp`、`beiping-jianpu-colophon.webp`、`longzang-woodblock.webp`
   另建 `public/images/illustrations/placeholder.svg`（通用示意图占位，含"示意图（AI 生成），非文物实拍"字样或可叠加文字）。
6. **`scripts/check-data.mjs`** + `npm run check:data`：
   - 计数 = 8 / 10 / 7 组 / 14 位
   - 国家级 7、省级 7
   - 每条 `source` 非空；`reading` / `facts` / `craft` 非空
   - **双语完整**：所有 `{ zh, en }` 字段的 `zh` 与 `en` 均非空（`quote` 允许为空，但须为 `{ zh: '', en: '' }` 形式）；不允许把文本写成裸字符串
   - 14 位人物 `groupId` 均能对应到 7 组之一
   - 10 件文物 `image` 文件在 `public/` 下存在

## 不做什么

- 不写任何页面 UI（页面在 step-3～5 做）
- 不编造未核实信息：附录里标"待核"的内容按原文保留备注，不自行补数
- 不下载新图片、不引入外链图片
- 不在数据文件里写 JSX 或样式

## 怎么验证

1. `npm run check:data` 输出全部通过；
2. 人工抽查 3 条（唐节点、《龙藏》经版、陈义时 / 多吉登次）与附录 A 逐字对照；
3. `ls public/images/relics/` 7 个文件齐全，浏览器直接访问 `/images/relics/kangxi-dictionary-cover.webp` 可见；
4. 网断掉后页面仍能取到全部数据（纯本地静态数据）。

## 怎么算完成

- [x] 8 / 10 / 7 组 / 14 位计数正确，7 国家级 + 7 省级
- [x] `npm run check:data` 全绿
- [x] 7 张 WebP 在 `public/images/relics/` 可访问
- [x] 每条内容都有 `source`，无空字段
- [x] 所有文本字段均为 `{ zh, en }` 且中英均非空（`check:data` 验证）
- [x] 对应验收：V3 的数据基础、V11 的数据部分

## 完成记录（2026-12-18）

- 新增 `src/data/history.js`（8 节点）、`relics.js`（10 件，含 `moreImages` 4 张补充图）、`inheritors.js`（7 组 + 14 位）、`sources.js`（8 条来源，含 `sourceById` / `sourceLabels()` 辅助）。
- 数据约定微调：
  - `source` 统一为 **sources.js 的 id 数组**（如 `['ihchina', 'catalog']`），避免中英重复维护、保证 About 页与详情页同源；
  - 文物 `moreImages` 承载详情页补充图（康熙字典：正文页 / 御制序；北平笺谱：书名页 / 牌记），字段 `{ src, caption, credit }`，均双语；
  - 人物 `listing` 存国家级项目序号（如 `01-0191`），省级为 `null`；`level` 为 `{ zh: '国家级'|'省级', en: 'National'|'Provincial' }`，省级另有 `province`；
  - 新增 `src/utils/asset.js` 的 `asset()`：把数据里 `/images/...` 转为相对站点 base 的地址，GitHub Pages 项目子路径下不 404（step-4 起页面统一用 `asset()` 取图）。
- 7 张 WebP 已复制到 `public/images/relics/`，另建 `public/images/illustrations/placeholder.svg`（版框 + 版片 + “示意图（AI 生成）· 非文物实拍” + 英文字样）。
- `scripts/check-data.mjs` 接入 `npm run check:data`：1467 项检查全绿（计数、级别 7/7、来源 id 存在性、双语非空、无裸字符串、图片文件存在、示意图 7 件 / 实物图 3 件、每组至少 1 人）。
- `npm run build` 通过，`dist/images/relics/` 7 张 + `dist/images/illustrations/placeholder.svg` 已进构建产物，本地预览 `http://localhost:4173/images/...` 返回 200。
- 备注：本机 `npm run build` 若在清空 `dist` 阶段报 `safe-delete … ETIMEDOUT`（沙箱回收站超时），先 `rm -rf dist` 再 build 即可。
