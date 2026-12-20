import { useState } from 'react'
import { pick, useLang } from '../i18n/LangContext.jsx'
import { asset } from '../utils/asset.js'

// 文物卡片（step-4）：缩略图 + 示意图角标 + 名称 / 年代 / 藏地
// 整张卡片是一个按钮，点击打开详情弹层；图片 onError 时换成替代色块，不出现破图图标
export default function RelicCard({ relic, index, onOpen }) {
  const { t, lang } = useLang()
  const [failed, setFailed] = useState(false)
  const badge = relic.isIllustration ? t('relics.illustrationBadge') : ''

  return (
    <button type="button" className="relic-card" onClick={onOpen} aria-haspopup="dialog" style={{ '--i': index }}>
      <span className={`relic-card__frame${relic.isIllustration ? ' is-illustration' : ''}`}>
        {failed ? (
          <span className="relic-card__fallback">{t('relics.imgError')}</span>
        ) : (
          <img
            className="relic-card__img"
            src={asset(relic.image)}
            alt=""
            loading="lazy"
            decoding="async"
            onError={() => setFailed(true)}
          />
        )}
        {badge ? <span className="relic-card__badge">{badge}</span> : null}
        <span className="relic-card__idx" aria-hidden="true">
          {String(index + 1).padStart(2, '0')}
        </span>
      </span>
      <span className="relic-card__body">
        <span className="relic-card__name">{pick(relic.name, lang)}</span>
        <span className="relic-card__era">{pick(relic.era, lang)}</span>
        <span className="relic-card__holder">{pick(relic.holder, lang)}</span>
      </span>
    </button>
  )
}
