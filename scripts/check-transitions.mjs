// 转场配置离线检查（npm run check:transitions）：不联网，验证转场规则、文案键与样式骨架
import assert from 'node:assert/strict'
import { readFileSync, existsSync, statSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'
import {
  TRANSITION_DURATION,
  STEP_NOS,
  MOTIFS,
  MODULE_MOTIF,
  pickTransition,
} from '../src/config/transitions.js'
import { UI } from '../src/i18n/ui.js'

let passed = 0
const ok = (name, fn) => {
  fn()
  passed += 1
}

ok('总时长 5.75 秒与金鱼一致', () => {
  assert.equal(TRANSITION_DURATION, 5750)
})

ok('六个图案齐备（金鱼 + 五个模块）', () => {
  assert.deepEqual(Object.keys(MOTIFS).sort(), ['bamboo', 'crane', 'fishtail', 'goldfish', 'lotus', 'seal'])
})

ok('每个图案都有引题 / 标题 / 三段图例 / 收束圆心', () => {
  for (const m of Object.values(MOTIFS)) {
    assert.ok(m.kicker && m.title && m.steps.length === 3 && m.origin, m.id)
  }
})

ok('五个目标模块各对应一个专属图案', () => {
  assert.deepEqual(MODULE_MOTIF, {
    '/history': 'fishtail',
    '/relics': 'lotus',
    '/inheritors': 'crane',
    '/practice': 'seal',
    '/about': 'bamboo',
  })
})

ok('文案键中英齐备', () => {
  const keys = new Set([
    ...Object.values(MOTIFS).flatMap((m) => [m.kicker, m.title, ...m.steps]),
    ...STEP_NOS,
    'transition.skip',
  ])
  for (const k of keys) {
    assert.ok(UI.zh[k] && String(UI.zh[k]).trim(), 'zh missing ' + k)
    assert.ok(UI.en[k] && String(UI.en[k]).trim(), 'en missing ' + k)
  }
})

ok('首页出发 → 各模块均播金鱼', () => {
  for (const to of ['/history', '/relics', '/inheritors', '/practice', '/about']) {
    assert.equal(pickTransition('/', to), 'goldfish', to)
  }
})

ok('模块之间按目标模块播专属图案', () => {
  assert.equal(pickTransition('/relics', '/practice'), 'seal')
  assert.equal(pickTransition('/practice', '/history'), 'fishtail')
  assert.equal(pickTransition('/history', '/about'), 'bamboo')
  assert.equal(pickTransition('/about', '/relics'), 'lotus')
  assert.equal(pickTransition('/inheritors', '/practice'), 'seal')
})

ok('回首页 / 同页 / 无来源 / 未知路径不播转场', () => {
  assert.equal(pickTransition('/history', '/'), null)
  assert.equal(pickTransition('/history', '/history'), null)
  assert.equal(pickTransition(undefined, '/history'), null)
  assert.equal(pickTransition('', '/history'), null)
  assert.equal(pickTransition('/history', '/nope'), null)
})

const css = readFileSync(resolve(dirname(fileURLToPath(import.meta.url)), '../src/styles/transition.css'), 'utf8')

ok('样式与配置同一骨架（收框 4560ms、晕开 4860ms / 860ms）', () => {
  assert.match(css, /animation:\s*gfBloomOut 860ms var\(--gf-ease\) 4860ms both/)
  assert.match(css, /animation:\s*gfProgress 4560ms linear both/)
  assert.match(css, /animation:\s*gfFrameOut 420ms var\(--gf-ease\) 4560ms both/)
  assert.ok(4860 + 860 <= TRANSITION_DURATION && 4560 < 4860)
})

ok('五个新图案都在样式表里定义了自己的色版层', () => {
  for (const c of [
    'tr-fishtail-frame', 'tr-fishtail-tail-ink', 'tr-fishtail-tail-red',
    'tr-lotus-line', 'tr-lotus-light', 'tr-lotus-deep', 'tr-lotus-core',
    'tr-crane-light', 'tr-crane-dark', 'tr-crane-crown',
    'tr-seal-press', 'tr-seal-ink', 'tr-seal-red',
    'tr-bamboo-stalk', 'tr-bamboo-leaf', 'tr-bamboo-seal',
  ]) {
    assert.ok(css.includes('.' + c), c)
  }
})

ok('五个图案全部为透明底色版位图（组件无 SVG 残留，WebP 文件齐备）', () => {
  const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
  const comps = readFileSync(resolve(root, 'src/components/transition/Motif.jsx'), 'utf8')
  const files = ['FishtailMotif', 'LotusMotif', 'CraneMotif', 'SealMotif', 'BambooMotif']
  const used = new Set()
  for (const f of files) {
    assert.ok(comps.includes(f), 'Motif.jsx 未引用 ' + f)
    const src = readFileSync(resolve(root, `src/components/transition/motifs/${f}.jsx`), 'utf8')
    assert.ok(!/<svg/i.test(src), f + ' 仍有内联 SVG')
    assert.ok(src.includes('tr-img'), f + ' 未用位图层')
    for (const m of src.matchAll(/\/images\/transition\/([\w.-]+\.webp)/g)) used.add(m[1])
  }
  assert.equal(used.size, 15, '五个图案应有 15 张色版：' + [...used].join(','))
  for (const name of used) {
    const fp = resolve(root, 'public/images/transition', name)
    assert.ok(existsSync(fp), '缺色版文件 ' + name)
    const sz = statSync(fp).size
    assert.ok(sz > 1500 && sz < 400 * 1024, `${name} 体积异常 ${sz}`)
  }
})

ok('收尾晕开圆心使用 --tr-origin（各图案可不同）', () => {
  assert.ok(css.includes('circle at var(--tr-origin, 50% 46%)'))
})

ok('减少动效模式保留时间线（.gf--calm 仅弱化位移 / 缩放 / 弹跳）', () => {
  for (const c of [
    '.gf--calm .gf__sheet',
    '.gf--calm .tr-lotus-core',
    '.gf--calm .tr-crane-crown',
    '.gf--calm .tr-bamboo-seal',
    '.gf--calm .tr-seal-press',
  ]) {
    assert.ok(css.includes(c), c)
  }
  assert.ok(css.includes('@keyframes trSealPressCalm'))
})

ok('减少动效开场为纯纸色淡出、无一团墨，并可一键播放完整墨晕（v2.19）', () => {
  const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
  const bloom = readFileSync(resolve(root, 'src/components/OpeningBloom.jsx'), 'utf8')
  const home = readFileSync(resolve(root, 'src/pages/Home.jsx'), 'utf8')
  const homeCss = readFileSync(resolve(root, 'src/styles/home.css'), 'utf8')
  const globalCss = readFileSync(resolve(root, 'src/styles/global.css'), 'utf8')
  const pref = readFileSync(resolve(root, 'src/utils/motionPref.js'), 'utf8')
  assert.ok(bloom.includes('opening__veil'), '降级开场缺宣纸蒙版层')
  assert.ok(!bloom.includes('opening__ink'), '降级开场不应再挂墨团层')
  assert.ok(homeCss.includes('.opening__veil') && homeCss.includes('@keyframes openingCalm'))
  assert.ok(!homeCss.includes('.opening__ink') && !homeCss.includes('openingCalmInk'))
  assert.ok(home.includes('setMotionPref') && home.includes("home.fullMotion"))
  assert.ok(pref.includes("data-motion") && pref.includes('subscribeMotion'))
  assert.ok(globalCss.includes('html:not([data-motion="full"])'), '全局降级规则未给主动开启让路')
  assert.ok(UI.zh['home.fullMotion'] && UI.en['home.fullMotion'])
})

console.log(`转场配置与骨架（v2.15 / v2.19）：${passed} 项校验通过`)
