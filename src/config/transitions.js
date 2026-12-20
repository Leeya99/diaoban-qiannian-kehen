// 转场配置（design.md 3.4.7，v2.15）
// 规则：
//   · 首页出发（from === '/'）→ 其余模块：一律播「金鱼木版水印」；
//   · 模块之间跳转 → 按「目标模块」播它的专属图案（千年雕版 / 版上乾坤 / 守艺之人 / 亲手一试 / 关于）；
//   · 回首页、同页、直接打开链接或刷新：不播转场，沿用轻进场。
// 所有转场共用 5.75 秒时间线（见 src/styles/transition.css），仅图案层、分段与收束圆心不同。
// 五个新图案与金鱼一样用「透明底色版位图」（public/images/transition/tr-*.webp，1120×720 = 2× 画心 560×360），
// 由 .workbuddy/drafts-v215 的国画底稿拆色而来（见 .workbuddy/make-transition-plates.py）。

export const TRANSITION_DURATION = 5750

// 三段式图例的编号（一 / 二 / 三；英文 I / II / III）
export const STEP_NOS = ['transition.plate.inkNo', 'transition.plate.ochreNo', 'transition.plate.zhuNo']

export const MOTIFS = {
  goldfish: {
    id: 'goldfish',
    kicker: 'transition.kicker',
    title: 'transition.title',
    steps: ['transition.plate.ink', 'transition.plate.ochre', 'transition.plate.zhu'],
    origin: '50% 46%', // 收尾晕开圆心
  },
  fishtail: {
    id: 'fishtail',
    kicker: 'transition.fishtail.kicker',
    title: 'transition.fishtail.title',
    steps: ['transition.fishtail.s1', 'transition.fishtail.s2', 'transition.fishtail.s3'],
    origin: '50% 30%', // 从版心鱼尾晕开（朱砂尾中心）
  },
  lotus: {
    id: 'lotus',
    kicker: 'transition.lotus.kicker',
    title: 'transition.lotus.title',
    steps: ['transition.lotus.s1', 'transition.lotus.s2', 'transition.lotus.s3'],
    origin: '37.5% 41%', // 从花心晕开
  },
  crane: {
    id: 'crane',
    kicker: 'transition.crane.kicker',
    title: 'transition.crane.title',
    steps: ['transition.crane.s1', 'transition.crane.s2', 'transition.crane.s3'],
    origin: '43.5% 9%', // 从丹顶晕开
  },
  seal: {
    id: 'seal',
    kicker: 'transition.seal.kicker',
    title: 'transition.seal.title',
    steps: ['transition.seal.s1', 'transition.seal.s2', 'transition.seal.s3'],
    origin: '50% 49%', // 从印心晕开
  },
  bamboo: {
    id: 'bamboo',
    kicker: 'transition.bamboo.kicker',
    title: 'transition.bamboo.title',
    steps: ['transition.bamboo.s1', 'transition.bamboo.s2', 'transition.bamboo.s3'],
    origin: '96% 93%', // 从右下朱印晕开
  },
}

// 模块路径 → 专属转场（首页出发仍为金鱼，不在此表）
export const MODULE_MOTIF = {
  '/history': 'fishtail',
  '/relics': 'lotus',
  '/inheritors': 'crane',
  '/practice': 'seal',
  '/about': 'bamboo',
}

// 根据「来路 → 去处」决定播哪个转场；null 表示不播（轻进场）
export function pickTransition(from, to) {
  if (!from || !to || from === to) return null
  if (to === '/') return null
  const motif = MODULE_MOTIF[to]
  if (!motif) return null
  return from === '/' ? 'goldfish' : motif
}
