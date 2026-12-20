import { asset } from '../../../utils/asset.js'

// 宝相花 · 版上乾坤（v2.15）
// 淡墨勾线 → 外瓣染浅朱 → 内瓣叠深朱 → 花心点一笔浓朱 → 自花心晕开。
// 国画工笔重彩底稿拆色四层：墨线 / 浅朱 / 深朱 / 花心浓朱（1120×720 透明底 WebP）。
const LAYERS = [
  { key: 'line', src: '/images/transition/tr-lotus-line.webp', bloom: true },
  { key: 'light', src: '/images/transition/tr-lotus-light.webp', bloom: true },
  { key: 'deep', src: '/images/transition/tr-lotus-deep.webp', bloom: true },
  { key: 'core', src: '/images/transition/tr-lotus-core.webp', bloom: false },
]

export default function LotusMotif() {
  return LAYERS.map((p) => (
    <div key={p.key} className={`tr-layer tr-lotus-${p.key}${p.bloom ? ' tr-bloom' : ''}`}>
      <img className="tr-img" src={asset(p.src)} alt="" draggable="false" />
    </div>
  ))
}
