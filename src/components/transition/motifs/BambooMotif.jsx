import { asset } from '../../../utils/asset.js'

// 墨竹朱印 · 关于（v2.15）
// 淡墨竹竿自右下斜出 → 浓墨竹叶铺开 → 右下朱印落定 → 墨色收定 → 自朱印晕开。
// 写意墨竹底稿拆色三层：淡墨竹竿 / 浓墨竹叶 / 朱印（1120×720 透明底 WebP）。
const LAYERS = [
  { key: 'stalk', src: '/images/transition/tr-bamboo-stalk.webp', bloom: true },
  { key: 'leaf', src: '/images/transition/tr-bamboo-leaf.webp', bloom: true },
  { key: 'seal', src: '/images/transition/tr-bamboo-seal.webp', bloom: false },
]

export default function BambooMotif() {
  return LAYERS.map((p) => (
    <div key={p.key} className={`tr-layer tr-bamboo-${p.key}${p.bloom ? ' tr-bloom' : ''}`}>
      <img className="tr-img" src={asset(p.src)} alt="" draggable="false" />
    </div>
  ))
}
