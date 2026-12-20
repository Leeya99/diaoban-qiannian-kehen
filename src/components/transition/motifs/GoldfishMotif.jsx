import { asset } from '../../../utils/asset.js'

// 首页出发：金鱼木版水印（原 GoldfishTransition 的四层色版图，时间线不变）
const LAYERS = [
  { key: 'ink', src: '/images/transition/goldfish-ink.webp' },
  { key: 'ochre', src: '/images/transition/goldfish-ochre.webp' },
  { key: 'zhu', src: '/images/transition/goldfish-zhu.webp' },
  { key: 'dye', src: '/images/transition/goldfish-dye.webp' },
]

export default function GoldfishMotif() {
  return LAYERS.map((p) => (
    <div key={p.key} className={`gf__layer gf__layer--${p.key}`}>
      <img className="gf__img" src={asset(p.src)} alt="" draggable="false" />
    </div>
  ))
}
