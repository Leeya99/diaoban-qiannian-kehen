// 数据自检脚本：npm run check:data
// 校验 design.md 附录 A / 7.1 / 3.5 的硬约束：计数、级别、出处、双语完整、图片文件存在
// 纯 Node（无第三方依赖），直接 import src/data 下的 ESM 数据文件

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const PUBLIC_DIR = path.join(ROOT, 'public')

const load = (rel) => import(pathToFileURL(path.join(ROOT, rel)).href)

const errors = []
let checks = 0

function ok(cond, message) {
  checks += 1
  if (!cond) errors.push(message)
  return cond
}

const isPlainObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v)

function isBilingual(v) {
  return isPlainObject(v) && typeof v.zh === 'string' && typeof v.en === 'string'
}

// 双语文本字段：必须为 { zh, en }，默认两者均非空；allowEmpty 时只要求是字符串
function checkText(v, where, { allowEmpty = false } = {}) {
  if (!ok(isBilingual(v), `${where}：必须为 { zh, en } 对象，实际为 ${JSON.stringify(v)}`)) return
  if (!allowEmpty) {
    ok(v.zh.trim().length > 0, `${where}.zh：不得为空`)
    ok(v.en.trim().length > 0, `${where}.en：不得为空`)
  }
}

function checkUniqueIds(list, label) {
  const seen = new Set()
  for (const item of list) {
    ok(typeof item.id === 'string' && item.id.length > 0, `${label}：存在缺少 id 的条目`)
    if (seen.has(item.id)) errors.push(`${label}：id 重复 ${item.id}`)
    seen.add(item.id)
  }
  return seen
}

function publicFileExists(publicPath) {
  if (typeof publicPath !== 'string' || !publicPath.startsWith('/')) return false
  const abs = path.join(PUBLIC_DIR, publicPath.replace(/^\/+/, ''))
  return fs.existsSync(abs) && fs.statSync(abs).isFile()
}

const { eras } = await load('src/data/history.js')
const { relics } = await load('src/data/relics.js')
const { groups, people } = await load('src/data/inheritors.js')
const { sources, sourceById } = await load('src/data/sources.js')

const sourceIds = new Set(sources.map((s) => s.id))

function checkSources(rec, where) {
  ok(Array.isArray(rec.source) && rec.source.length > 0, `${where}.source：不得为空（应为 sources.js 的 id 数组）`)
  if (!Array.isArray(rec.source)) return
  for (const id of rec.source) {
    ok(typeof id === 'string' && sourceIds.has(id), `${where}.source：未知来源 id「${id}」`)
  }
}

// ---------- sources.js ----------
{
  ok(Array.isArray(sources) && sources.length >= 5, 'sources：条目过少或不是数组')
  checkUniqueIds(sources, 'sources')
  for (const s of sources) {
    const at = `sources[${s.id}]`
    ok(['content', 'image', 'reference'].includes(s.category), `${at}.category 非法：${s.category}`)
    checkText(s.label, `${at}.label`)
    checkText(s.note, `${at}.note`)
    if (s.url !== undefined) ok(/^https?:\/\//.test(s.url), `${at}.url 应为 http(s) 链接`)
  }
}

// ---------- history.js：8 节点 ----------
ok(Array.isArray(eras) && eras.length === 8, `history：应为 8 个节点，实际 ${eras?.length}`)
const eraIds = checkUniqueIds(eras, 'history')
const relicIdSet = new Set(relics.map((r) => r.id))
for (const e of eras) {
  const at = `history[${e.id}]`
  for (const key of ['dynasty', 'years', 'title', 'summary', 'facts', 'works', 'body']) {
    checkText(e[key], `${at}.${key}`)
  }
  ok(Array.isArray(e.centers) && e.centers.length > 0, `${at}.centers：至少一个刻书中心`)
  if (Array.isArray(e.centers)) e.centers.forEach((c, i) => checkText(c, `${at}.centers[${i}]`))
  checkSources(e, at)
  ok(Array.isArray(e.relics), `${at}.relics 应为数组`)
  if (Array.isArray(e.relics)) {
    for (const rid of e.relics) ok(relicIdSet.has(rid), `${at}.relics：未知文物 id「${rid}」`)
  }
  // 通用兜底：未列入 NON_TEXT 的字段不得是裸字符串
  for (const [k, v] of Object.entries(e)) {
    if (['id', 'relics', 'source'].includes(k)) continue
    if (k === 'centers') continue
    ok(isBilingual(v), `${at}.${k}：文本字段必须是 { zh, en }，不能是裸字符串`)
  }
}
ok(eraIds.size === 8, 'history：id 数量应为 8')

// ---------- relics.js：10 件 ----------
ok(Array.isArray(relics) && relics.length === 10, `relics：应为 10 件，实际 ${relics?.length}`)
checkUniqueIds(relics, 'relics')
let realCount = 0
let illustrationCount = 0
let imageFileCount = 0
const PLACEHOLDER = '/images/illustrations/placeholder.svg'
for (const r of relics) {
  const at = `relics[${r.id}]`
  for (const key of ['name', 'era', 'holder', 'type', 'reading', 'imageCredit']) {
    checkText(r[key], `${at}.${key}`)
  }
  checkSources(r, at)
  ok(typeof r.isIllustration === 'boolean', `${at}.isIllustration 应为布尔值`)
  ok(typeof r.image === 'string' && r.image.startsWith('/images/'), `${at}.image 应为 /images/… 路径`)
  ok(publicFileExists(r.image), `${at}.image 文件不存在：public${r.image}`)
  if (publicFileExists(r.image)) imageFileCount += 1
  if (r.isIllustration === true) {
    illustrationCount += 1
    ok(r.image === PLACEHOLDER, `${at}：示意图条目 image 应指向 ${PLACEHOLDER}`)
  } else if (r.isIllustration === false) {
    realCount += 1
    ok(r.image !== PLACEHOLDER, `${at}：实物图条目不应使用占位图`)
  }
  if (r.moreImages !== undefined) {
    ok(Array.isArray(r.moreImages), `${at}.moreImages 应为数组`)
    for (const [i, m] of (r.moreImages || []).entries()) {
      const mat = `${at}.moreImages[${i}]`
      ok(isPlainObject(m) && typeof m.src === 'string', `${mat}.src 缺失`)
      ok(publicFileExists(m.src), `${mat}.src 文件不存在：public${m.src}`)
      if (publicFileExists(m.src)) imageFileCount += 1
      checkText(m.caption, `${mat}.caption`)
      checkText(m.credit, `${mat}.credit`)
    }
  }
  for (const [k, v] of Object.entries(r)) {
    if (['id', 'image', 'moreImages', 'source', 'isIllustration'].includes(k)) continue
    ok(isBilingual(v), `${at}.${k}：文本字段必须是 { zh, en }，不能是裸字符串`)
  }
}
ok(realCount === 10, `relics：10 件均应有实物照片（isIllustration=false），实际 ${realCount}`)
ok(illustrationCount === 0, `relics：示意图条目应为 0 件，实际 ${illustrationCount}`)
ok(publicFileExists(PLACEHOLDER), `备用占位图缺失：public${PLACEHOLDER}`)

// ---------- inheritors.js：7 组 / 14 位 ----------
ok(Array.isArray(groups) && groups.length === 7, `groups：应为 7 组，实际 ${groups?.length}`)
const groupIdSet = checkUniqueIds(groups, 'groups')
const PROJECT_CODES = new Set(['Ⅷ-78', 'Ⅷ-79', 'Ⅷ-80'])
for (const g of groups) {
  const at = `groups[${g.id}]`
  ok(PROJECT_CODES.has(g.projectCode), `${at}.projectCode 应为 Ⅷ-78 / Ⅷ-79 / Ⅷ-80，实际 ${g.projectCode}`)
  for (const key of ['projectName', 'region', 'batch', 'note']) checkText(g[key], `${at}.${key}`)
  checkSources(g, at)
  for (const [k, v] of Object.entries(g)) {
    if (['id', 'projectCode', 'source'].includes(k)) continue
    ok(isBilingual(v), `${at}.${k}：文本字段必须是 { zh, en }，不能是裸字符串`)
  }
}

ok(Array.isArray(people) && people.length === 14, `people：应为 14 位，实际 ${people?.length}`)
checkUniqueIds(people, 'people')
let national = 0
let provincial = 0
let inheritorPhotos = 0
const membersByGroup = new Map(groups.map((g) => [g.id, 0]))
for (const p of people) {
  const at = `people[${p.id}]`
  for (const key of ['name', 'birth', 'level', 'org', 'craft']) checkText(p[key], `${at}.${key}`)
  checkText(p.works, `${at}.works`, { allowEmpty: true })
  ok(isPlainObject(p.works), `${at}.works：须为 { zh, en } 形式`)
  if (isBilingual(p.works)) {
    const zh = p.works.zh.trim()
    const en = p.works.en.trim()
    ok(Boolean(zh) === Boolean(en), `${at}.works：中英文须同时填写或同时留空`)
    if (zh && en) {
      const zhCount = zh.split('；').filter((s) => s.trim()).length
      const enCount = en.split(';').filter((s) => s.trim()).length
      ok(zhCount === enCount, `${at}.works：中英文条目数应一致（zh ${zhCount} / en ${enCount}）`)
    }
  }
  // photo：null，或 { src, credit: {zh,en} }；src 必须在 public 下真实存在
  if (p.photo === null || p.photo === undefined) {
    ok(p.photo === null, `${at}.photo：无照片时须显式写 null`)
  } else {
    ok(isPlainObject(p.photo), `${at}.photo：须为 null 或 { src, credit }`)
    ok(typeof p.photo?.src === 'string' && publicFileExists(p.photo.src), `${at}.photo.src：public 下找不到图片 ${p.photo?.src}`)
    checkText(p.photo?.credit, `${at}.photo.credit`)
    inheritorPhotos += 1
  }
  checkText(p.quote, `${at}.quote`, { allowEmpty: true })
  ok(isPlainObject(p.quote) && 'zh' in p.quote && 'en' in p.quote, `${at}.quote：须为 { zh: '', en: '' } 形式，不可省略`)
  ok(groupIdSet.has(p.groupId), `${at}.groupId：找不到对应项目组「${p.groupId}」`)
  if (groupIdSet.has(p.groupId)) membersByGroup.set(p.groupId, membersByGroup.get(p.groupId) + 1)
  checkSources(p, at)

  ok(isBilingual(p.level), `${at}.level 须为双语对象`)
  if (isBilingual(p.level)) {
    ok(['国家级', '省级'].includes(p.level.zh), `${at}.level.zh 只能是「国家级」或「省级」，实际「${p.level.zh}」`)
    if (p.level.zh === '国家级') {
      national += 1
      ok(p.province === null || p.province === undefined, `${at}：国家级传承人 province 应为 null`)
    }
    if (p.level.zh === '省级') {
      provincial += 1
      checkText(p.province, `${at}.province`)
      if (isBilingual(p.province)) {
        ok(p.province.zh.includes('省级'), `${at}.province.zh 应写明「××省级」，实际「${p.province.zh}」`)
      }
    }
  }
  if (p.listing !== undefined && p.listing !== null) {
    ok(typeof p.listing === 'string', `${at}.listing 应为字符串（如 01-0191）`)
  }
  for (const [k, v] of Object.entries(p)) {
    if (['id', 'groupId', 'listing', 'province', 'source', 'photo'].includes(k)) continue
    ok(isBilingual(v), `${at}.${k}：文本字段必须是 { zh, en }，不能是裸字符串`)
  }
}
ok(national === 7, `people：国家级应为 7 位，实际 ${national}`)
ok(provincial === 7, `people：省级应为 7 位，实际 ${provincial}`)
ok(national + provincial === 14, `people：级别合计应为 14，实际 ${national + provincial}`)
for (const [gid, n] of membersByGroup) ok(n > 0, `groups[${gid}]：没有任何主档人物`)

// ---------- 实践模块：木料数据、评分公式与版面几何（step-6） ----------
const { WOODS } = await load('src/data/woods.js')
const { scoreMaterial, scoreDraft, carveBreakdown } = await load('src/utils/scoring.js')
const { buildLayout, BOARD, KNIFE_RADIUS, CHISEL_WIDTH } = await load('src/utils/carveLayout.js')

ok(WOODS.length === 5, `woods：应为 5 种木料，实际 ${WOODS.length}`)
for (const w of WOODS) {
  checkText(w.name, `woods[${w.id}].name`)
  checkText(w.use, `woods[${w.id}].use`)
  checkText(w.prints, `woods[${w.id}].prints`)
  checkText(w.hardnessText, `woods[${w.id}].hardnessText`)
  checkText(w.densityText, `woods[${w.id}].densityText`)
  ok(w.base >= 70 && w.base <= 100, `woods[${w.id}].base 应在 70–100`)
  ok(w.hardness >= 1 && w.hardness <= 5 && w.density >= 1 && w.density <= 5, `woods[${w.id}]：硬度/密度刻度应为 1–5`)
}
const woodById = Object.fromEntries(WOODS.map((w) => [w.id, w]))
ok(scoreMaterial(woodById.pear, true).score === 100, 'scoreMaterial：梨木 + 干燥应为 100')
ok(scoreMaterial(woodById.ginkgo, false).score === 62, 'scoreMaterial：银杏 + 未处理应为 62')
ok(scoreDraft({ text: '雕版印刷', font: 'song', adjusted: false }).score === 30, 'scoreDraft：默认参数直接确认应为 30')
ok(scoreDraft({ text: '雕版印刷术', font: 'song', adjusted: true }).score === 35, 'scoreDraft：5 字 + 宋体应为 35')
ok(scoreDraft({ text: '雕版印刷', font: 'kai', adjusted: true }).score === 30, 'scoreDraft：楷体应为 30')
ok(scoreDraft({ text: '雕版印刷', font: 'fang', adjusted: true }).score === 28, 'scoreDraft：仿宋应为 28')
ok(scoreDraft({ text: '雕', font: 'song', adjusted: true }).score === 15, 'scoreDraft：1 字应只计字体分')
const fullCarve = carveBreakdown({ alignErr: 0, outlineCover: 1, cleanRate: 1, damageRate: 0, retouched: true, lineStraight: true, timeSpent: 60 })
ok(fullCarve.raw === 110 && fullCarve.score === 100, 'carveBreakdown：六项满分相加 110，封顶 100')
const lowCarve = carveBreakdown({ alignErr: 20.3, outlineCover: 0, cleanRate: 0, damageRate: 0, retouched: false, lineStraight: false, timeSpent: 60 })
ok(lowCarve.score === 45, `carveBreakdown：消极操作应为 45，实际 ${lowCarve.score}`)
const overtimeCarve = carveBreakdown({ alignErr: 0, outlineCover: 1, cleanRate: 1, damageRate: 0, retouched: true, lineStraight: true, timeSpent: 300 })
ok(overtimeCarve.raw === 105 && overtimeCarve.timeout === -5, 'carveBreakdown：超过 4 分钟应 −5')
ok(KNIFE_RADIUS.min === 8 && KNIFE_RADIUS.max === 24, '刻刀半径范围应为 8–24')
ok(CHISEL_WIDTH.min === 12 && CHISEL_WIDTH.max === 40, '凿子宽度范围应为 12–40')
for (const n of [2, 3, 4, 5, 6]) {
  const layout = buildLayout('雕版印刷术艺'.slice(0, n), 'song')
  ok(layout.glyphs.length === n, `buildLayout：${n} 字应排出 ${n} 个字形`)
  ok(layout.segments.length === 4 + (Math.ceil(n / 3) - 1), `buildLayout：${n} 字应有版框 4 线 + 界行`)
  ok(
    layout.glyphs.every((g) => g.x > 0 && g.x < BOARD.w && g.y > 0 && g.y < BOARD.h),
    `buildLayout：${n} 字字形应落在版面内`
  )
  ok(
    layout.region.x > layout.frame.x && layout.region.y > layout.frame.y,
    `buildLayout：${n} 字计分区域应在版框内`
  )
}

// ---------- 写样字体与现成字样（v2.11） ----------
const { DRAFT_FONTS, DRAFT_FONT_STACK, FONT_SCORES, DRAFT_PRESETS, DRAFT_DEFAULT_TEXT } = await load('src/data/draft.js')
ok(DRAFT_FONTS.length === 6, `draft：字体应为 6 种，实际 ${DRAFT_FONTS.length}`)
const draftFontIds = new Set()
for (const f of DRAFT_FONTS) {
  ok(!draftFontIds.has(f.id), `draft：字体 id 重复 ${f.id}`)
  draftFontIds.add(f.id)
  ok(typeof f.stack === 'string' && f.stack.length > 10 && f.stack.includes('serif'), `draft[${f.id}].stack 应为完整字体栈`)
  ok(FONT_SCORES[f.id] === f.score && f.score > 0, `draft[${f.id}].score 应与 FONT_SCORES 一致且为正`)
  ok(DRAFT_FONT_STACK[f.id] === f.stack, `draft[${f.id}]：DRAFT_FONT_STACK 未同步`)
  ok(typeof f.key === 'string' && typeof f.note === 'string', `draft[${f.id}]：缺少文案键`)
  if (f.webFamily) ok(f.stack.includes(f.webFamily), `draft[${f.id}]：webFamily 应包含在字体栈中`)
}
ok(
  FONT_SCORES.song === 15 && FONT_SCORES.lishu === 12 && FONT_SCORES.kai === 10 && FONT_SCORES.xing === 9 && FONT_SCORES.fang === 8 && FONT_SCORES.cao === 7,
  'draft：字体得分应为 宋15 / 隶12 / 楷10 / 行9 / 仿宋8 / 草7'
)
ok(scoreDraft({ text: '雕版印刷', font: 'lishu', adjusted: true }).score === 32, 'scoreDraft：隶书应为 32')
ok(scoreDraft({ text: '雕版印刷', font: 'xing', adjusted: true }).score === 29, 'scoreDraft：行书应为 29')
ok(scoreDraft({ text: '雕版印刷', font: 'cao', adjusted: true }).score === 27, 'scoreDraft：草书应为 27')
for (const lang of ['zh', 'en']) {
  const list = DRAFT_PRESETS[lang]
  ok(Array.isArray(list) && list.length >= 4, `draft：${lang} 现成字样应至少 4 条`)
  ok(new Set(list).size === list.length, `draft：${lang} 现成字样不应重复`)
  ok(list.includes(DRAFT_DEFAULT_TEXT[lang]), `draft：${lang} 默认文字应包含在现成字样中`)
  for (const p of list) {
    const n = Array.from(p).length
    ok(n >= 2 && n <= 6, `draft：${lang} 字样「${p}」应为 2–6 字`)
    ok(/^[\u3400-\u9FFF A-Za-z0-9]+$/u.test(p), `draft：${lang} 字样「${p}」含不允许的字符`)
  }
}

// ---------- 代表作实物图录（v2.12：全部为真实照片） ----------
const { WORK_OBJECTS, WORK_KINDS, findWorkObject } = await load('src/data/workObjects.js')
const { WORK_PHOTOS } = await load('src/data/workPhotos.js')
const personById = Object.fromEntries(people.map((p) => [p.id, p]))
const zhWorkItems = (p) => (p.works.zh.trim() ? p.works.zh.trim().split('；').map((s) => s.trim()).filter(Boolean) : [])
ok(WORK_OBJECTS.length >= 20, `workObjects：条目过少（${WORK_OBJECTS.length}）`)
ok(new Set(WORK_OBJECTS.map((o) => `${o.person}::${o.match}`)).size === WORK_OBJECTS.length, 'workObjects：同一传承人下 match 不应重复')
const workObjIds = new Set()
let relicRefCount = 0
let workPhotoCount = 0
for (const o of WORK_OBJECTS) {
  const at = `workObjects[${o.id}]`
  ok(!workObjIds.has(o.id), `${at}：id 重复`)
  workObjIds.add(o.id)
  const owner = personById[o.person]
  ok(!!owner, `${at}：未知传承人 ${o.person}`)
  if (owner) ok(zhWorkItems(owner).includes(o.match), `${at}：match 不在 ${o.person} 的中文代表作条目中`)
  ok(WORK_KINDS.includes(o.kind), `${at}：kind 非法 ${o.kind}`)
  if (o.variant) ok(typeof o.variant === 'string', `${at}.variant 应为字符串`)
  checkText(o.short, `${at}.short`)
  checkText(o.form, `${at}.form`)
  checkText(o.craft, `${at}.craft`)
  checkText(o.note, `${at}.note`)
  if (o.relicId) {
    relicRefCount += 1
    ok(relicIdSet.has(o.relicId), `${at}：未知文物 id ${o.relicId}`)
    ok(!WORK_PHOTOS[o.id], `${at}：已引用文物照片，不应再配 workPhotos`)
  } else {
    const ph = WORK_PHOTOS[o.id]
    ok(!!ph, `${at}：缺少真实照片（workPhotos.js）`)
    if (ph) {
      workPhotoCount += 1
      ok(typeof ph.src === 'string' && ph.src.startsWith('/images/works/'), `${at}.photo.src 应为 /images/works/… 路径`)
      ok(publicFileExists(ph.src), `${at}.photo.src 文件不存在：public${ph.src}`)
      if (publicFileExists(ph.src)) imageFileCount += 1
      checkText(ph.depict, `${at}.photo.depict`)
      checkText(ph.credit, `${at}.photo.credit`)
      ok(typeof ph.ref === 'boolean', `${at}.photo.ref 应为布尔值`)
    }
  }
}
for (const id of Object.keys(WORK_PHOTOS)) ok(workObjIds.has(id), `workPhotos：多余的 id「${id}」`)
let workMatched = 0
for (const p of people) {
  for (const z of zhWorkItems(p)) {
    const o = findWorkObject(p.id, z)
    if (o) {
      workMatched += 1
      ok(o.match === z, `workObjects[${o.id}]：match 与条目原文不一致`)
      ok(o.relicId || (o.photo && o.photo.src), `workObjects[${o.id}]：findWorkObject 应带出 photo`)
    }
  }
}
ok(workMatched === WORK_OBJECTS.length, `workObjects：应全部命中（命中 ${workMatched} / 条目 ${WORK_OBJECTS.length}）`)
ok(relicRefCount >= 1, 'workObjects：至少一条引用版上乾坤实物照片')
ok(relicRefCount + workPhotoCount === WORK_OBJECTS.length, `workObjects：每件代表作都应有真实照片（文物 ${relicRefCount} + 实拍 ${workPhotoCount}）`)

// ---------- 印刷、成果与存档（step-7 / v2.13） ----------
const { printBreakdown, evennessFromZones, scoreTotal, gradeOf, PRINT_RUBS_IDEAL } = await load('src/utils/scoring.js')
const { packMask, unpackMask } = await load('src/utils/carveMask.js')
const { PRINT_SHEET, PRINT_ZONES, PRINT_EXPORT_WIDTH } = await load('src/utils/printComposite.js')
const { GRID_W, GRID_H } = await load('src/utils/carveLayout.js')

ok(PRINT_RUBS_IDEAL.min === 8 && PRINT_RUBS_IDEAL.max === 20, 'printBreakdown：擦印圈数理想区间应为 8–20')
ok(PRINT_SHEET.w === 1200 && PRINT_SHEET.h === 800, 'printComposite：印品画幅基准应为 1200×800（3:2）')
ok(PRINT_ZONES.cols === 4 && PRINT_ZONES.rows === 3, 'printComposite：刷墨分区应为 4×3')
ok(PRINT_EXPORT_WIDTH === 1800, 'printComposite：导出宽度应为 1800px')
const perfectPrint = printBreakdown({ evenness: 0.9, offset: 0.03, rubs: 14, tear: false })
ok(perfectPrint.raw === 100 && perfectPrint.score === 100, `printBreakdown：四项满分应为 100，实际 ${perfectPrint.score}`)
ok(printBreakdown({ evenness: 0.85, offset: 0.05, rubs: 8, tear: false }).score === 100, 'printBreakdown：边界值（0.85 / 5% / 8 圈）应判满分')
ok(printBreakdown({ evenness: 0.849, offset: 0.051, rubs: 21, tear: false }).raw === 22 + 18 + 18 + 20, 'printBreakdown：越过边界应降档（22+18+18+20）')
ok(printBreakdown({ evenness: 0.7, offset: 0.12, rubs: 20, tear: false }).raw === 22 + 18 + 25 + 20, 'printBreakdown：中档边界（0.70 / 12% / 20 圈）')
ok(printBreakdown({ evenness: 0.699, offset: 0.121, rubs: 7, tear: true }).raw === 12 + 8 + 10 + 8, 'printBreakdown：低档（0.699 / 12.1% / 7 圈 / 撕裂）应为 38')
ok(printBreakdown({ evenness: 0.9, offset: 0.03, rubs: 36, tear: false }).raw === 30 + 25 + 10 + 20, 'printBreakdown：超过 35 圈应为 10 分档')
ok(printBreakdown({ evenness: 0.9, offset: 0.03, rubs: 14, tear: true }).score === 88, 'printBreakdown：揭纸过快应少 12 分（88）')
const evenAll = evennessFromZones(new Array(12).fill(1))
const evenMid = evennessFromZones(new Array(12).fill(0.8))
const evenUneven = evennessFromZones([1, 1, 1, 1, 1, 1, 0.2, 0.2, 0.2, 0.2, 1, 1])
ok(evenAll === 1, `evennessFromZones：每区刷满应为 1，实际 ${evenAll}`)
ok(Math.abs(evenMid - 0.8) < 1e-9, `evennessFromZones：每区 0.8 应为 0.8，实际 ${evenMid}`)
ok(evenUneven < evenMid, `evennessFromZones：轻重不均（${evenUneven.toFixed(3)}）应低于均匀（0.8）`)
ok(evennessFromZones([]) === 0 && evennessFromZones(new Array(12).fill(0)) === 0, 'evennessFromZones：空 / 全 0 应为 0')
const totalRes = scoreTotal({ material: { score: 100 }, draft: { score: 30 }, carve: { score: 100 }, print: { score: 100 } })
ok(totalRes && totalRes.total === 83 && totalRes.grade === 'artisan', `scoreTotal：100/30/100/100 应为 83 匠人，实际 ${totalRes && totalRes.total} ${totalRes && totalRes.grade}`)
ok(scoreTotal({ material: { score: 100 } }) === null, 'scoreTotal：缺项应返回 null（不硬算）')
const gradeCases = [[0, 'novice'], [39, 'novice'], [40, 'starter'], [59, 'starter'], [60, 'skilled'], [74, 'skilled'], [75, 'artisan'], [89, 'artisan'], [90, 'master'], [100, 'master']]
gradeCases.forEach(([v, g]) => ok(gradeOf(v) === g, `gradeOf：${v} 分应为 ${g}，实际 ${gradeOf(v)}`))
// 制版格栅掩码：打包 → 解包应逐格一致；损坏输入按全 0 处理
const maskN = GRID_W * GRID_H
const cleared = new Uint8Array(maskN)
const damaged = new Uint8Array(maskN)
for (let i = 0; i < maskN; i += 7) cleared[i] = 1
for (let i = 3; i < maskN; i += 97) damaged[i] = 1
const packed = packMask(cleared, damaged, maskN)
const un = unpackMask(packed, maskN)
let maskDiff = 0
for (let i = 0; i < maskN; i += 1) {
  if (un.cleared[i] !== cleared[i] || un.damaged[i] !== damaged[i]) maskDiff += 1
}
ok(typeof packed === 'string' && packed.length > 0 && /^[A-Za-z0-9+/]+$/.test(packed), 'carveMask：打包结果应为 base64 字符串')
ok(maskDiff === 0, `carveMask：打包 / 解包应逐格一致（不一致 ${maskDiff} 格）`)
const unEmpty = unpackMask('', maskN)
const unShort = unpackMask(packed.slice(0, 8), maskN)
ok(unEmpty.cleared.every((v) => v === 0) && unEmpty.damaged.every((v) => v === 0), 'carveMask：空字符串应回归全 0（按未凿、未伤处理）')
ok(unShort.cleared.length === maskN && unShort.damaged.length === maskN, 'carveMask：截断数据不应越界，仍返回完整长度')

// ---------- 输出 ----------
for (const e of errors) console.log(`  ✗ ${e}`)

if (errors.length === 0) {
  console.log('数据自检通过 ✓')
  console.log(`  · 时间轴节点：${eras.length}（唐 → 当代）`)
  console.log(`  · 文物图鉴：${relics.length}（实物照片 ${realCount} 件 / 示意图 ${illustrationCount} 件）`)
  console.log(`  · 项目分组：${groups.length} 组（Ⅷ-78 ${groups.filter((g) => g.projectCode === 'Ⅷ-78').length} / Ⅷ-79 ${groups.filter((g) => g.projectCode === 'Ⅷ-79').length} / Ⅷ-80 ${groups.filter((g) => g.projectCode === 'Ⅷ-80').length}）`)
  console.log(`  · 主档传承人：${people.length} 位（国家级 ${national} / 省级 ${provincial}；真实照片 ${inheritorPhotos} 位，手绘示意 ${people.length - inheritorPhotos} 位）`)
  console.log(`  · 资料来源：${sources.length} 条（${[...new Set(sources.map((s) => s.category))].join(' / ')}）`)
  console.log(`  · 图片文件核对：${imageFileCount} 张（含 moreImages 补充图）+ 备用占位图 1 张`)
  console.log(`  · 实践模块：木料 ${WOODS.length} 种、写样字体 ${DRAFT_FONTS.length} 种、现成字样 ${DRAFT_PRESETS.zh.length + DRAFT_PRESETS.en.length} 条、评分公式与版面几何 2–6 字校验通过`)
  console.log(`  · 代表作实物：${WORK_OBJECTS.length} 件（全部配真实照片：文物图 ${relicRefCount} 件 / 实拍照片 ${workPhotoCount} 件）`)
  console.log(`  · 印刷与成果（step-7）：印刷评分公式、均匀度、四项平均与五级等级阈值、格栅掩码编解码校验通过`)
  console.log(`  · 双语字段与来源引用：${checks} 项检查全部通过`)
} else {
  console.error(`\n数据自检未通过：${errors.length} 项问题（共 ${checks} 项检查）`)
  process.exit(1)
}
