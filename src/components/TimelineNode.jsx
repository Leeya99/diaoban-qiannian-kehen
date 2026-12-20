import { pick, useLang } from '../i18n/LangContext.jsx'

// 时间轴节点（step-4）：序号 + 朝代 + 年代（轴线上方）· 圆点 · 标题（轴线下方）
export default function TimelineNode({ era, index, active, onSelect }) {
  const { lang } = useLang()
  return (
    <button
      type="button"
      className={`timeline-node${active ? ' is-active' : ''}`}
      onClick={() => onSelect(era.id)}
      aria-haspopup="dialog"
    >
      <span className="timeline-node__top">
        <span className="timeline-node__idx" aria-hidden="true">
          {String(index + 1).padStart(2, '0')}
        </span>
        <span className="timeline-node__dynasty">{pick(era.dynasty, lang)}</span>
        <span className="timeline-node__years">{pick(era.years, lang)}</span>
      </span>
      <span className="timeline-node__rail" aria-hidden="true">
        <span className="timeline-node__dot" />
      </span>
      <span className="timeline-node__title">{pick(era.title, lang)}</span>
    </button>
  )
}
