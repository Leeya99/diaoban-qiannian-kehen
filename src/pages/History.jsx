import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import PageHead from '../components/PageHead.jsx'
import SlidePanel from '../components/SlidePanel.jsx'
import TimelineNode from '../components/TimelineNode.jsx'
import { eras } from '../data/history.js'
import { relics } from '../data/relics.js'
import { sourceLabels } from '../data/sources.js'
import { pick, useLang } from '../i18n/LangContext.jsx'
import { useReducedMotion } from '../utils/useReducedMotion.js'

const relicById = Object.fromEntries(relics.map((r) => [r.id, r]))
const total = String(eras.length).padStart(2, '0')

// 千年雕版（step-4）：8 节点时间轴 + 侧滑详情
// 当前节点记在 URL 查询参数 ?era= 里：可分享、可直接打开、关闭后回到列表
export default function History() {
  const { t, lang } = useLang()
  const reduced = useReducedMotion()
  const [params, setParams] = useSearchParams()
  const [shown, setShown] = useState(reduced)
  const wrapRef = useRef(null)

  const eraParam = params.get('era')
  const activeIndex = eras.findIndex((e) => e.id === eraParam)
  const active = activeIndex >= 0 ? eras[activeIndex] : null

  // 进入视口后：轴线拉出 + 节点依次浮现（600–900 ms）
  useEffect(() => {
    if (shown) return undefined
    const el = wrapRef.current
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
      { threshold: 0.12, rootMargin: '0px 0px -6% 0px' }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [shown])

  const openEra = useCallback((id) => setParams({ era: id }, { replace: true }), [setParams])
  const closeEra = useCallback(() => setParams({}, { replace: true }), [setParams])

  return (
    <section className="history" aria-labelledby="history-title">
      <PageHead
        titleId="history-title"
        kicker="history.kicker"
        title="history.title"
        lead="history.lead"
      />

      <p className="page-hint">{t('history.hint')}</p>

      <div ref={wrapRef} className={`timeline-wrap${shown ? ' is-shown' : ''}`}>
        <ol className="timeline" aria-label={t('history.timelineAria')}>
          {eras.map((era, i) => (
            <li key={era.id} className="timeline__item" style={{ '--i': i }}>
              <TimelineNode era={era} index={i} active={era.id === eraParam} onSelect={openEra} />
            </li>
          ))}
        </ol>
      </div>

      <SlidePanel open={!!active} onClose={closeEra} titleId="slide-panel-title" closeLabel={t('panel.close')}>
        {active ? (
          <article className="era-detail">
            <p className="era-detail__kicker">
              {t('history.kicker')} · {String(activeIndex + 1).padStart(2, '0')} / {total}
            </p>
            <p className="era-detail__years">{pick(active.years, lang)}</p>
            <h2 id="slide-panel-title" className="era-detail__title">
              {pick(active.dynasty, lang)} · {pick(active.title, lang)}
            </h2>
            <p className="era-detail__summary">{pick(active.summary, lang)}</p>
            <p className="era-detail__body">{pick(active.body, lang)}</p>

            <dl className="detail-list">
              <div className="detail-list__row">
                <dt>{t('history.detail.facts')}</dt>
                <dd>{pick(active.facts, lang)}</dd>
              </div>
              <div className="detail-list__row">
                <dt>{t('history.detail.works')}</dt>
                <dd>{pick(active.works, lang)}</dd>
              </div>
              <div className="detail-list__row">
                <dt>{t('history.detail.centers')}</dt>
                <dd>
                  <ul className="chip-list">
                    {active.centers.map((c, i) => (
                      <li key={i} className="chip">
                        {pick(c, lang)}
                      </li>
                    ))}
                  </ul>
                </dd>
              </div>
              {active.relics?.length ? (
                <div className="detail-list__row">
                  <dt>{t('history.detail.relics')}</dt>
                  <dd>
                    <ul className="link-list">
                      {active.relics.map((rid) => {
                        const relic = relicById[rid]
                        if (!relic) return null
                        return (
                          <li key={rid}>
                            <Link to={`/relics?open=${rid}`} className="link-chip">
                              {pick(relic.name, lang)} <i aria-hidden="true">→</i>
                            </Link>
                          </li>
                        )
                      })}
                    </ul>
                  </dd>
                </div>
              ) : null}
            </dl>

            <footer className="detail-source">
              <p className="detail-source__label">{t('history.detail.source')}</p>
              <ul className="detail-source__list">
                {sourceLabels(active.source, lang).map((label, i) => (
                  <li key={i}>{label}</li>
                ))}
              </ul>
            </footer>
          </article>
        ) : null}
      </SlidePanel>
    </section>
  )
}
