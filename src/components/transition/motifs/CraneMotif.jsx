import { asset } from '../../../utils/asset.js'

// 丹顶鹤 · 守艺之人（v2.15）
// 淡墨勾出鹤身轮廓 → 翅羽浓墨渐显、飞白显出 → 丹顶点一粒朱砂 → 墨色落定 → 自丹顶晕开。
// 写意水墨底稿拆色三层：淡墨身形 / 浓墨翅尾 / 丹顶朱（1120×720 透明底 WebP）。
const LAYERS = [
  { key: 'light', src: '/images/transition/tr-crane-light.webp', bloom: true },
  { key: 'dark', src: '/images/transition/tr-crane-dark.webp', bloom: true },
  { key: 'crown', src: '/images/transition/tr-crane-crown.webp', bloom: false },
]

export default function CraneMotif() {
  return LAYERS.map((p) => (
    <div key={p.key} className={`tr-layer tr-crane-${p.key}${p.bloom ? ' tr-bloom' : ''}`}>
      <img className="tr-img" src={asset(p.src)} alt="" draggable="false" />
    </div>
  ))
}
