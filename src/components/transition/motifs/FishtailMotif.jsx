import { asset } from '../../../utils/asset.js'

// 版心鱼尾 · 千年雕版（v2.15）
// 淡墨版框界行 → 版心鱼尾以淡墨浮出 → 整枚鱼尾染朱 → 墨线收定 → 自鱼尾中心晕开。
// 国画木版水印底稿（AI 水墨稿）拆色三层：墨线框 / 鱼尾淡墨 / 鱼尾朱砂（均为透明底 WebP）。
const LAYERS = [
  { key: 'frame', src: '/images/transition/tr-fishtail-frame.webp' },
  { key: 'tail-ink', src: '/images/transition/tr-fishtail-tail-ink.webp' },
  { key: 'tail-red', src: '/images/transition/tr-fishtail-tail-red.webp' },
]

export default function FishtailMotif() {
  return LAYERS.map((p) => (
    <div key={p.key} className={`tr-layer tr-bloom tr-fishtail-${p.key}`}>
      <img className="tr-img" src={asset(p.src)} alt="" draggable="false" />
    </div>
  ))
}
