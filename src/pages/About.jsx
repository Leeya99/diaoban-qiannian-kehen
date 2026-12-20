import PageHead from '../components/PageHead.jsx'
import { sources } from '../data/sources.js'
import { ABOUT_AI, ABOUT_FACTS, ABOUT_LICENCES, ABOUT_LOG, ABOUT_STATEMENT } from '../data/about.js'
import { pick, useLang } from '../i18n/LangContext.jsx'
import { useReducedMotion } from '../utils/useReducedMotion.js'

// 关于（v2.16）：项目说明 · 资料来源（按来源类别分组）· 图片与素材许可 · AI 使用声明 · 更新记录
// 注意：HashRouter 下不能写 href="#about-..."（改 hash 会被当成路由跳转），栏内跳转用按钮 + scrollIntoView
const SECTIONS = [
  { id: 'project', nav: 'about.nav.project', title: 'about.sec.project' },
  { id: 'sources', nav: 'about.nav.sources', title: 'about.sec.sources' },
  { id: 'licences', nav: 'about.nav.licences', title: 'about.sec.licences' },
  { id: 'ai', nav: 'about.nav.ai', title: 'about.sec.ai' },
  { id: 'log', nav: 'about.nav.log', title: 'about.sec.log' },
]
const NUMS = { zh: ['一', '二', '三', '四', '五'], en: ['I', 'II', 'III', 'IV', 'V'] }
const CATS = ['content', 'image', 'reference']

export default function About() {
  const { t, lang } = useLang()
  const reduced = useReducedMotion()
  const nums = NUMS[lang] || NUMS.zh

  const jump = (id) => () => {
    const el = document.getElementById(id)
    if (!el) return
    el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' })
    const h = document.getElementById(`${id}-h`)
    if (h) h.focus({ preventScroll: true })
  }

  const secTitle = (i, key) => (
    <h2 className="about__h" id={`about-${SECTIONS[i].id}-h`} tabIndex={-1}>
      <span className="about__no" aria-hidden="true">
        {nums[i]}
      </span>
      {t(key)}
    </h2>
  )

  return (
    <div className="about">
      <PageHead
        titleId="about-title"
        kicker="about.kicker"
        title="about.title"
        lead="about.lead"
      />

      <nav className="about__toc" aria-label={t('about.tocAria')}>
        {SECTIONS.map((s, i) => (
          <button key={s.id} type="button" className="about__toc-item" onClick={jump(`about-${s.id}`)}>
            <span className="about__toc-no" aria-hidden="true">
              {nums[i]}
            </span>
            {t(s.nav)}
          </button>
        ))}
      </nav>

      <section className="about__sec" id="about-project" aria-labelledby="about-project-h">
        {secTitle(0, 'about.sec.project')}
        <div className="about__prose">
          {ABOUT_STATEMENT.map((p, i) => (
            <p key={i}>{pick(p, lang)}</p>
          ))}
        </div>
        <dl className="about__facts" aria-label={t('about.factsAria')}>
          {ABOUT_FACTS.map((f) => (
            <div className="about__fact" key={f.k.zh}>
              <dt>{pick(f.k, lang)}</dt>
              <dd>{pick(f.v, lang)}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="about__sec" id="about-sources" aria-labelledby="about-sources-h">
        {secTitle(1, 'about.sec.sources')}
        <p className="about__hint">{t('about.sourcesHint')}</p>
        {CATS.map((cat) => {
          const items = sources.filter((s) => s.category === cat)
          if (!items.length) return null
          return (
            <div className="about-srcgroup" key={cat}>
              <h3 className="about-srcgroup__title">{t(`about.srcCat.${cat}`)}</h3>
              <ol className="about-sources">
                {items.map((s) => (
                  <li className="about-source" key={s.id}>
                    <p className="about-source__label">
                      {s.url ? (
                        <a
                          className="about-source__link"
                          href={s.url}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          {pick(s.label, lang)}
                          <span className="about-source__ext" aria-hidden="true">
                            {' '}↗
                          </span>
                        </a>
                      ) : (
                        pick(s.label, lang)
                      )}
                    </p>
                    <p className="about-source__note">{pick(s.note, lang)}</p>
                  </li>
                ))}
              </ol>
            </div>
          )
        })}
      </section>

      <section className="about__sec" id="about-licences" aria-labelledby="about-licences-h">
        {secTitle(2, 'about.sec.licences')}
        <ul className="about-licences">
          {ABOUT_LICENCES.map((l) => (
            <li className="about-licence" key={l.kind.zh}>
              <p className="about-licence__kind">{pick(l.kind, lang)}</p>
              <p className="about-licence__detail">{pick(l.detail, lang)}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="about__sec" id="about-ai" aria-labelledby="about-ai-h">
        {secTitle(3, 'about.sec.ai')}
        <ol className="about-ai">
          {ABOUT_AI.map((p, i) => (
            <li key={i}>
              <p>{pick(p, lang)}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="about__sec about__sec--last" id="about-log" aria-labelledby="about-log-h">
        {secTitle(4, 'about.sec.log')}
        <ol className="about-log">
          {ABOUT_LOG.map((e) => (
            <li className="about-log__item" key={e.v}>
              <p className="about-log__meta">
                <span className="about-log__v">{e.v}</span>
                <span className="about-log__date">{pick(e.date, lang)}</span>
              </p>
              <p className="about-log__text">{pick(e.text, lang)}</p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  )
}
