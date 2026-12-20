import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import PageHead from '../components/PageHead.jsx'
import RelicCard from '../components/RelicCard.jsx'
import SlidePanel from '../components/SlidePanel.jsx'
import { relics } from '../data/relics.js'
import { eras } from '../data/history.js'
import { sourceLabels } from '../data/sources.js'
import { pick, useLang } from '../i18n/LangContext.jsx'
import { useReducedMotion } from '../utils/useReducedMotion.js'
import { asset } from '../utils/asset.js'

const total = String(relics.length).padStart(2, '0')

// 文物详情（step-4）：大图 / 更多图版（康熙字典与北平笺谱有补充图）+ 释读 + 出处
function RelicDetail({ relic, index }) {
  const { t, lang } = useLang()
  const name = pick(relic.name, lang)
  const gallery = [
    { src: relic.image, caption: null, credit: relic.imageCredit },
    ...(relic.moreImages || []),
  ]
  const [active, setActive] = useState(0)
  const [failedSrc, setFailedSrc] = useState(null)
  const current = gallery[active] || gallery[0]
  const failed = failedSrc === current.src
  const isIllustration = !!relic.isIllustration
  // 反向索引：这件文物出现在哪个时代节点（数据来自 history.js 的 relics 字段）
  const era = eras.find((e) => e.relics?.includes(relic.id))

  return (
    <article className="relic-detail">
      {!isIllustration ? (
        <div
          className="relic-detail__backdrop"
          aria-hidden="true"
          style={{ backgroundImage: `url("${asset(relic.image)}")` }}
        />
      ) : null}

      <header className="relic-detail__head">
        <p className="relic-detail__kicker">
          {t('relics.kicker')} · {String(index + 1).padStart(2, '0')} / {total}
        </p>
        <h2 id="slide-panel-title" className="relic-detail__name">
          {name}
        </h2>
        <p className="relic-detail__era">{pick(relic.era, lang)}</p>
      </header>

      <figure className={`relic-detail__figure${isIllustration ? ' is-illustration' : ''}`}>
        <div className={`relic-detail__plate${isIllustration ? ' is-illustration' : ''}`}>
          {failed ? (
            <span className="relic-detail__fallback">{t('relics.imgError')}</span>
          ) : (
            <img
              key={current.src}
              className="relic-detail__img"
              src={asset(current.src)}
              alt={current.caption ? `${name} · ${pick(current.caption, lang)}` : name}
              decoding="async"
              onError={() => setFailedSrc(current.src)}
            />
          )}
        </div>
        <figcaption className="relic-detail__caption">
          {current.caption ? <span className="relic-detail__caption-title">{pick(current.caption, lang)}</span> : null}
          <span className="relic-detail__credit">{pick(current.credit, lang)}</span>
        </figcaption>
      </figure>

      {gallery.length > 1 ? (
        <div className="relic-detail__thumbs" role="group" aria-label={t('relics.morePlates')}>
          {gallery.map((img, i) => (
            <button
              key={img.src}
              type="button"
              className={`relic-thumb${i === active ? ' is-active' : ''}`}
              onClick={() => {
                setActive(i)
                setFailedSrc(null)
              }}
              aria-pressed={i === active}
              aria-label={img.caption ? pick(img.caption, lang) : name}
            >
              <img src={asset(img.src)} alt="" loading="lazy" decoding="async" />
            </button>
          ))}
        </div>
      ) : null}

      <dl className="detail-list">
        <div className="detail-list__row">
          <dt>{t('relics.field.era')}</dt>
          <dd>{pick(relic.era, lang)}</dd>
        </div>
        <div className="detail-list__row">
          <dt>{t('relics.field.holder')}</dt>
          <dd>{pick(relic.holder, lang)}</dd>
        </div>
        <div className="detail-list__row">
          <dt>{t('relics.field.type')}</dt>
          <dd>{pick(relic.type, lang)}</dd>
        </div>
        <div className="detail-list__row">
          <dt>{t('relics.field.reading')}</dt>
          <dd>{pick(relic.reading, lang)}</dd>
        </div>
        {era ? (
          <div className="detail-list__row">
            <dt>{t('relics.field.period')}</dt>
            <dd>
              <Link to={`/history?era=${era.id}`} className="link-chip">
                {pick(era.dynasty, lang)} · {pick(era.title, lang)} <i aria-hidden="true">→</i>
              </Link>
            </dd>
          </div>
        ) : null}
      </dl>

      <footer className="detail-source">
        <p className="detail-source__label">{t('relics.field.source')}</p>
        <ul className="detail-source__list">
          {sourceLabels(relic.source, lang).map((label, i) => (
            <li key={i}>{label}</li>
          ))}
        </ul>
      </footer>
    </article>
  )
}

// 版上乾坤（step-4）：10 件文物卡片网格 + 详情弹层
// 当前文物记在 URL 查询参数 ?open= 里：可从时间轴的「相关文物」直接跳进来
export default function Relics() {
  const { t } = useLang()
  const reduced = useReducedMotion()
  const [params, setParams] = useSearchParams()
  const [shown, setShown] = useState(reduced)
  const gridRef = useRef(null)

  const openId = params.get('open')
  const activeIndex = relics.findIndex((r) => r.id === openId)
  const active = activeIndex >= 0 ? relics[activeIndex] : null

  // 卡片进入视口后依次浮现（480–560 ms，--ease-soft）
  useEffect(() => {
    if (shown) return undefined
    const el = gridRef.current
    if (!el) return undefined
    if (typeof IntersectionObserver === 'undefined') {
      setShown(true)
      return undefined
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShown(true)
          io.disconnect()
        }
      },
      { threshold: 0.06, rootMargin: '0px 0px -4% 0px' }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [shown])

  const openRelic = useCallback((id) => setParams({ open: id }, { replace: true }), [setParams])
  const closeRelic = useCallback(() => setParams({}, { replace: true }), [setParams])

  return (
    <section className="relics" aria-labelledby="relics-title">
      <PageHead
        titleId="relics-title"
        kicker="relics.kicker"
        title="relics.title"
        lead="relics.lead"
      />

      <p className="page-hint">{t('relics.hint')}</p>

      <ul ref={gridRef} className={`relic-grid${shown ? ' is-shown' : ''}`} aria-label={t('relics.gridAria')}>
        {relics.map((relic, i) => (
          <li key={relic.id} className="relic-grid__item">
            <RelicCard relic={relic} index={i} onOpen={() => openRelic(relic.id)} />
          </li>
        ))}
      </ul>

      <SlidePanel open={!!active} onClose={closeRelic} titleId="slide-panel-title" closeLabel={t('panel.close')} size="wide">
        {active ? <RelicDetail key={active.id} relic={active} index={activeIndex} /> : null}
      </SlidePanel>
    </section>
  )
}
