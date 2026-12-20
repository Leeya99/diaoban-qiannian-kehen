import PersonPortrait from './PersonPortrait.jsx'
import { asset } from '../utils/asset.js'

// 人物图像：有可公开引用的本人报道照片时显示照片（图注另附来源）；
// 没有照片时回退 PersonPortrait 手绘示意形象（须在页面注明非本人照片）。
export default function PersonImage({ person, index, name, className = '' }) {
  if (person.photo?.src) {
    return (
      <img
        className={`portrait portrait--photo${className ? ` ${className}` : ''}`}
        src={asset(person.photo.src)}
        alt={name}
        loading="lazy"
        decoding="async"
      />
    )
  }
  return <PersonPortrait variant={index} className={className} />
}
