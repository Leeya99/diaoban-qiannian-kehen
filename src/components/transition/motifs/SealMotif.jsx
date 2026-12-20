import { asset } from '../../../utils/asset.js'

// 朱文印 · 亲手一试（v2.15）
// 空白印面 → 阳文反字「千年刻痕」淡墨浮凸 → 印面蘸满朱砂（仍是反字）→ 钤盖落下、整层由镜像翻正 → 自印心晕开。
// 印蜕为元代赵体（赵孟頫行楷）朱文方印；反字由 .tr-seal-press 的 scaleX(-1) 镜像得到，钤盖时翻正。
// 两版同形：浅墨版（反字浮凸）与朱砂版（印面），均为透明底 WebP。
export default function SealMotif() {
  return (
    <div className="tr-seal-press">
      <div className="tr-layer tr-bloom tr-seal-ink">
        <img className="tr-img" src={asset('/images/transition/tr-seal-ink.webp')} alt="" draggable="false" />
      </div>
      <div className="tr-layer tr-bloom tr-seal-red">
        <img className="tr-img" src={asset('/images/transition/tr-seal-red.webp')} alt="" draggable="false" />
      </div>
    </div>
  )
}
