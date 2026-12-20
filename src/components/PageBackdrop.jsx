// 页页有底：全站背景底纹 + 主题背景画（design.md 3.4.8）
// v2.3：
//   - 首页改用整幅 AI 水墨背景画（见 Home.jsx / public/images/backdrop/home-scene.webp），
//     只在首屏铺开；本组件在首页只留宣纸底，不再叠暗纹或照片。
//   - 其余页面沿用内联 SVG 暗纹（零额外请求）：千年雕版 / 版框界行（版上乾坤、亲手一试）/ 守艺之人 / 关于。
//   - 经版实拍照片（woodblock-ink.webp）当底纹效果不好，已弃用并删除。
// 文物详情页可传 image（该件实物图 URL），复用已加载图片作虚化背景画（step-4 起用）。

const INK = '#3a342c'

// 千年雕版：云水纹 + 年轮
function HistoryPattern({ id }) {
  return (
    <pattern id={id} width="240" height="150" patternUnits="userSpaceOnUse">
      <g fill="none" stroke={INK} strokeWidth="1.1" strokeLinecap="round">
        <path d="M0 46 q 20 -22 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0" />
        <path d="M0 86 q 20 -22 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0" />
        <path d="M0 126 q 20 -22 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0" />
        <circle cx="60" cy="30" r="13" />
        <circle cx="60" cy="30" r="23" />
        <circle cx="180" cy="112" r="15" />
        <circle cx="180" cy="112" r="27" />
      </g>
    </pattern>
  )
}

// 版上乾坤：版框（四周双边）+ 界行 + 鱼尾
function RelicsPattern({ id }) {
  return (
    <pattern id={id} width="120" height="180" patternUnits="userSpaceOnUse">
      <g fill="none" stroke={INK} strokeWidth="1">
        <path d="M0 0 V180 M60 0 V180 M120 0 V180" strokeOpacity="0.5" />
        <path d="M0 22 H120 M0 27 H120 M0 153 H120 M0 158 H120" strokeOpacity="0.65" />
      </g>
      <g fill={INK} fillOpacity="0.6">
        <path d="M20 40 h20 l-10 13 z" />
        <path d="M20 145 h20 l-10 -13 z" />
        <path d="M80 40 h20 l-10 13 z" />
        <path d="M80 145 h20 l-10 -13 z" />
      </g>
    </pattern>
  )
}

// 守艺之人：刻刀 / 凿子 / 鬃刷线描 + 木屑
function InheritorsPattern({ id }) {
  return (
    <pattern id={id} width="240" height="170" patternUnits="userSpaceOnUse">
      <g fill="none" stroke={INK} strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 78 L52 48 L60 56 L30 86 L20 88 Z" />
        <path d="M40 60 L48 68" />
        <path d="M104 44 H114 V76 H104 Z" />
        <path d="M99 76 H119 L109 92 Z" />
        <path d="M104 52 H114" />
        <path d="M164 46 H204 V60 H164 Z" />
        <path d="M168 60 V80 M176 60 V80 M184 60 V80 M192 60 V80 M200 60 V80" />
        <path d="M136 124 q 6 -8 12 0 M74 128 q 5 -7 10 0 M210 128 q 6 -8 12 0 M30 132 q 8 -9 16 0" />
      </g>
    </pattern>
  )
}

// 关于：回纹 / 牌记式层叠方框
function AboutPattern({ id }) {
  return (
    <pattern id={id} width="200" height="200" patternUnits="userSpaceOnUse">
      <g fill="none" stroke={INK} strokeWidth="1.1">
        <rect x="34" y="34" width="132" height="132" />
        <rect x="52" y="52" width="96" height="96" />
        <rect x="70" y="70" width="60" height="60" />
        <rect x="88" y="88" width="24" height="24" />
        <path d="M34 48 H48 M166 152 H152 M152 34 V48 M48 166 V152" />
      </g>
    </pattern>
  )
}

const PATTERNS = {
  history: HistoryPattern,
  relics: RelicsPattern,
  // 亲手一试：版框 + 界行（雕版干活的地方，底纹也用版式）
  practice: RelicsPattern,
  inheritors: InheritorsPattern,
  about: AboutPattern,
}

export default function PageBackdrop({ variant = 'home', image }) {
  const key = variant in PATTERNS || variant === 'home' ? variant : 'home'
  const Pattern = PATTERNS[key]
  const patternId = `bd-${key}`
  return (
    <div className={`backdrop backdrop--${key}`} aria-hidden="true">
      {Pattern ? (
        <div className="backdrop__pattern">
          <svg width="100%" height="100%" focusable="false" aria-hidden="true">
            <defs>
              <Pattern id={patternId} />
            </defs>
            <rect width="100%" height="100%" fill={`url(#${patternId})`} />
          </svg>
        </div>
      ) : null}
      <div className="backdrop__wash" />
      {image ? (
        <div className="backdrop__art" style={{ backgroundImage: `url("${image}")` }} />
      ) : null}
    </div>
  )
}
