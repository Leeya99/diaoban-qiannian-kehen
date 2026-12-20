# step-7　印刷四动作 + 印品合成 + 成果页 + 持久化

> 对应 design.md：6.4、6.5、7.2、7.3；M8、M9；S4；验收 V4、V5、V6
> 状态：已完成（2026-12-20）　｜　依赖：step-6（前三道工序与 WorkContext）

## 目标

完成第四道工序「印刷」（刷墨 → 覆纸 → 擦印 → 揭纸），把前四步的操作质量合成为一张真实反映手艺的印品图；做出成果页（印品 + 四项评分雷达图 + 总分 + 等级 + 重新刻一版 + 导出 PNG）；用 localStorage 保存进度，刷新可续。

**核心验证点：前面刻得怎么样、墨刷得匀不匀，印出来那张纸真的不一样。**

## 输入

- 6.4 印刷：四动作与判定指标（均匀度、对齐偏移、擦印圈数 8–20、揭纸速度）
- 6.4 评分公式；6.5 成果页（雷达图、总分、等级：初学 <40 / 入门 40–59 / 熟练 60–74 / 匠人 75–89 / 大师 ≥90）
- 7.3 持久化：`localStorage` key `diaoban.work.v1`
- 第十节：localStorage 不可用降级为内存状态并提示；导出 PNG 失败降级为长按保存

## 输出

1. **工序四 印刷（`PrintStep.jsx`）**
   - 一块 Canvas：以 step-6 的刻版结果（已刻净的字身）为底版
   - **① 刷墨**：按住拖动在版面往复刷墨，墨色随覆盖次数加深；分区统计 → 均匀度 `evenness`
   - **② 覆纸**：拖动纸张从右向左盖上版面，判定对齐偏移 `offset`
   - **③ 擦印**：用擦子在纸背画圈，记录圈数 `rubs`（8–20 最佳）
   - **④ 揭纸**：从右上角向上拖拽揭开，速度过快判定 `tear = true`（出现撕裂纹）
   - 完成后按 6.4 公式算 `print.score` 写入 `print`
2. **印品合成**（`src/utils/printComposite.js` 或 Canvas 组件内）
   - 输出印品图：宣纸底 + 墨色文字，**字迹深浅由刷墨均匀度决定；刻漏（刻净率不足）的字真的缺笔画；误伤处字身缺损**；可加毛边与朱印
   - 揭纸过快时画面出现裂纹/破损效果
   - 印品图可被成果页与导出复用（保留两个分辨率：展示用、导出用）
3. **成果页（`ResultStep.jsx`）**
   - 印品图展示（带宣纸纹理、边缘毛边、朱印）
   - 四项评分（选材 / 写样 / 制版 / 印刷）SVG 雷达图 + 各分项分数
   - 总分（百分制，四项加权或加总后归一，按 6.5 口径）、等级文案
   - 按钮：「请师傅点评」（AI 接口在 step-8 接，本步先留位/绑定事件）、「导出图片」、「重新刻一版」
   - 导出 PNG：Canvas `toBlob` → 下载 `diaoban-print.png`；失败时提示"长按图片保存"
4. **持久化（`useWorkPersistence` hook 或 Context 内）**
   - 每次状态变化写入 `localStorage['diaoban.work.v1']`；进入 `/practice` 时自动恢复并跳到上次工序
   - 首页/导航显示"继续上次"入口（有存档时）
   - localStorage 不可用（隐私模式/满载）：降级为内存状态，并提示"本次进度不会被保存"
   - 「重新刻一版」清空作品状态与存档
5. **边界情况**：未完成前置步骤不能进入成果页；数据缺项时提示回到对应工序

## 不做什么

- 不接 AI 真实请求（step-8）；不做分享图/二维码（Could have）
- 不做音效；不引入图表库（雷达图用手写 SVG）
- 不把印品存到服务器，图片只存在于浏览器内

## 怎么验证

1. 从选材一路走到印刷、成果页，全程无阻断（V4）；
2. **V5 验证**：故意乱刷墨 vs 均匀刷墨，印品深浅差异肉眼可见，`print.score` 与总分下降；故意刻漏几个字，印品上该字缺笔画；
3. **V6 验证**：点击导出 PNG，下载图片能看到自己刻的字、印品肌理与分数；
4. 中途刷新页面：恢复到上次工序与进度（S4）；「重新刻一版」后存档清空；
5. 隐私模式（或手动禁用 localStorage）下仍有提示、流程不崩；
6. 雷达图四项数值与各项分数一致；总分与等级按 6.5 阈值正确；
7. 375px 宽度下四动作可完成、成果页可读。

## 怎么算完成

- [x] 印刷四动作可完整操作，指标与评分按 6.4 计算
- [x] 印品图真实反映刻版与刷墨质量（V5）
- [x] 成果页四项评分、雷达图、总分、等级正确
- [x] 导出 PNG 可用且含印品（V6）；失败有降级提示
- [x] localStorage 保存/恢复/清空正常（S4），异常有降级
- [x] 对应验收：M8、M9、V4、V5、V6

---

## 完成记录（2026-12-20）

| 项 | 实现 |
|---|---|
| 印刷四动作 `PrintStep.jsx`（新） | 四子步 `brush/cover/rub/peel` 连续；Canvas 底版（木纹取自所选木料）+ 已刷墨；window 级 pointermove/up/cancel（`handlerRef`）以支持揭纸拖出画布。① 刷墨：12 分区（按版框 `layout.frame` 均分 4 列×3 行）按落点面积累积，`perDab = 0.026 × 落点面积/分区面积`（约两遍刷满），覆盖 ≥0.45 解锁覆纸；② 覆纸：拖纸自右盖上，松手记 `shiftX/shiftY`（÷900）与 `offset`；③ 擦印：每 460 版面 px 记 1 圈，判读 偏少/正好/偏多/过多；④ 揭纸：右上角 180px 内按住上拖，`progress = Δy/(600×0.55)`，90ms 窗口速度 >1150 版面 px/s 且 progress>0.06 判 `tear`，progress ≥0.85 松手完成，否则弹回；完成后 520ms 写 `SET_PRINT` |
| 印品合成 `src/utils/printComposite.js`（新） | `renderPrint(canvas,{layout,carve,print,wood,width})`：宣纸底（渐变+纤维+晕斑+毛边 clip）→ 版上墨层 → 整幅左右翻印（`translate(60+1080+dx,40+dy); scale(-s,s)`，s=1080/960，dx/dy 取 shiftX/shiftY×版框宽×s）→ 浮纤维 → 朱印「雕版印刷」（destination-out 缺口）→ `tear` 缺角+裂纹。墨层：`glyphCover` 逐字腐蚀（半径 `clamp(round((0.95−cover)×8),1,6)` + 3px 团块随机断笔 `(0.95−cover)×0.35`，上限 0.35）；`mask` 的 `damaged` 格挖空、未 `cleared` 空白糊墨（8px 成片 + 云斑颗粒，上限 alpha 0.8）；弱墨区系数低至 0.16、字身 alpha = `body × clamp(dens×1.1, 0.2, 1)`。分区映射与 PrintStep 统一为 `layout.frame`（修过：初版用 `BOARD_RECT` 导致弱墨区落在页边、V5 看不出差异） |
| 制版引擎扩展 | `carveEngine.js`：逐字 `glyphCover[]`（TRAIL 0.5 采样）与 `mask`（240×160 格、4px/格、2bit/格 base64，约 12.8KB）；新 `src/utils/carveMask.js`（`packMask/unpackMask`，坏输入全 0） |
| 评分 `scoring.js` | `printBreakdown`（均匀度 ≥0.85→30 / ≥0.70→22 / 其余 12；偏移 ≤0.05→25 / ≤0.12→18 / 其余 8；圈数 8–20→25 / 21–35→18 / 其余 10；平缓 20 / 撕裂 8）、`evennessFromZones = 均值×(1−变异系数)`、`STEP_SCORE_KEYS`、`scoreTotal`（四项等权平均）、`GRADES / gradeOf`（<40 novice / 40–59 starter / 60–74 skilled / 75–89 artisan / ≥90 master） |
| 成果页 `ResultStep.jsx`（新） | 印品 1320×880；总分 + 等级徽章 + 五级刻度 + 评语；手写 SVG 四轴雷达（300×280，中心 150,138 r=84，上选材/右写样/下制版/左印刷，点与数值一致）；四项分卡（拆分项齐全）；「请师傅点评」先展开占位（step-8 接接口）；「导出图片」1800×(1200+196) 含页脚 → `diaoban-print.png`，失败提示长按保存；「重新刻一版」两段确认 → `RESET_ALL`；缺数据显示 `result.missing*` 并回对应工序 |
| 持久化 `WorkContext.jsx` | `localStorage['diaoban.work.v1']`；启动 `readSaved()`：探测存储可用性 `persistOk` → `sanitizeSaved` 校验并截断到完整前缀 → `deriveStep` 推工序；状态变化即写（空状态 `removeItem`），写失败置 `persistOk=false` 显示 `practice.noPersist`；`SET_PRINT` 同写 `total/grade` 并清空 `comment`；新增 `SET_COMMENT`；`useWork()` 暴露 `{ state, dispatch, persistOk, restored, hasWork, resumeStep }` |
| 入口与文案 | `Practice.jsx` 五步全实装（删 step-6 `NextPreview`）＋恢复提示；`Home.jsx` hero「继续上次 →」；`SiteHeader.jsx` 导航「续」章；`StepTutorial.jsx` 增印刷四步教程；`ui.js` 中英各约 80 新键；`practice.css / global.css / home.css` 新样式；`check:data` 新增 step-7 校验（总计 **2659 项**全过） |

### 验证（`.workbuddy/shot12.mjs`，Edge headless CDP + preview 4173，真实鼠标轨迹，0 报错）

| 项目 | 结果 |
|---|---|
| 全流程 V4 / M8 / M9 | 选材→写样→制版 5 线→印刷四动作（刷墨 100% / 对齐偏移 0.9% / 擦印 15 圈「正好」/ 慢揭平缓）→ 成果页「一纸印成」`83 匠人`；四项 100 / 30 / 100 / 100；雷达 `150,54 175.2,138 150,222 66,138` 与四项一致；print 1320×880；无溢出 |
| V6 导出 | 下载 `diaoban-print.png`（2.9MB），含印品、页脚分数与朱点；镜像/字序正确（右列雕版、左列印刷）；页面提示导出成功 |
| 存档与刷新 S4 | 存档约 13.2KB（`mask` 12800 字符、`glyphCover [1,1,1,1]`、`print.zones` 12 格、`total 83 / grade artisan / step result`）；刷新后仍在成果页；印刷步刷新显示「已恢复上次进度，接着做「印刷」。」 |
| 重新刻一版 | 两段确认后回到选材、存档清空、导航「续」章与首页「继续上次」入口消失 |
| V5 对比（直接改存档） | 均匀（83）vs 弱墨 6 区（印品右列「雕版」明显发浅，58 入门）；撕裂（右上缺角 + 裂纹，58）；刻漏 `glyphCover [0.2,0.55,1,1]` + 未凿净 `cleanRate 0.7`（右列缺笔画、版框内泛墨点）；缺 `print` 存档自动回到印刷步 |
| 降级 | 注入禁用 `Storage.prototype` 后显示 `practice.noPersist`，仍可走完选材进入写样；无报错 |
| 375px | 四动作全部走通，无横向溢出；成果页 83 / 匠人、radar 308、print 325 |
| 控制台 | 0 报错 |

截图：`.workbuddy/shots/s12-*.png`（v5 对比见 `s12-v5-compare3.png`）。
