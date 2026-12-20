import PersonImage from './PersonImage.jsx'
import { pick, useLang } from '../i18n/LangContext.jsx'
import { workItems } from '../utils/works.js'

// 传承人卡片（step-5）：左侧人物照片（无照片时为手绘示意形象）+ 右侧姓名 / 级别 / 单位 / 生年 / 精选代表作
// 级别标签文字直接取 person.level（数据为「国家级」或「省级」），样式只做区分、不靠颜色单独表意
export default function PersonCard({ person, index, onOpen }) {
  const { t, lang } = useLang()
  const isNational = person.level?.zh === '国家级'
  const name = pick(person.name, lang)
  const works = workItems(person.works, lang)
  const brief = works.slice(0, 2).join(lang === 'zh' ? '；' : '; ')

  return (
    <button
      type="button"
      className="person-card"
      onClick={onOpen}
      aria-haspopup="dialog"
      style={{ '--i': index }}
    >
      <span className="person-card__frame">
        <PersonImage person={person} index={index} name={name} />
      </span>
      <span className="person-card__body">
        <span className="person-card__top">
          <span className="person-card__name">{name}</span>
          <span className={`level-badge level-badge--${isNational ? 'national' : 'provincial'}`}>
            {pick(person.level, lang)}
          </span>
        </span>
        <span className="person-card__org">{pick(person.org, lang)}</span>
        <span className="person-card__birth">
          {t('inheritors.card.birth')} · {pick(person.birth, lang)}
        </span>
        {brief ? (
          <span className="person-card__works">
            <span className="person-card__works-label">{t('inheritors.card.works')}</span>
            {brief}
            {works.length > 2 ? '…' : ''}
          </span>
        ) : null}
      </span>
    </button>
  )
}
