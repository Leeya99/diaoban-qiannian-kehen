import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import OpeningBloom from '../components/OpeningBloom.jsx'
import { useLang } from '../i18n/LangContext.jsx'
import { useReducedMotion } from '../utils/useReducedMotion.js'
import { setMotionPref } from '../utils/motionPref.js'
import { useWork } from '../context/WorkContext.jsx'
import { asset } from '../utils/asset.js'

const CARD_INDEX = { zh: ['壹', '贰', '叁', '肆'], en: ['I', 'II', 'III', 'IV'] }

// —— 手绘线描小图标（全站统一 1.5 描边、currentColor） ——
function IconScroll() {
  return (
    <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d="M19 13.5 H45 L44 50.5 H20 Z" />
      <path d="M14 13.5 H50 M14 50.5 H50" />
      <path d="M17 10 v3.5 M47 10 v3.5 M17 50.5 v3.5 M47 50.5 v3.5" />
      <path d="M25 23 H39 M25 29 H39 M25 35 H34 M28 42 H36" />
    </svg>
  )
}

function IconBlock() {
  return (
    <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <rect x="12" y="12" width="40" height="40" />
      <rect x="16.5" y="16.5" width="31" height="31" />
      <path d="M27.5 16.5 V47.5 M36.5 16.5 V47.5" />
      <path d="M32 19 l5 5 h-10 z" fill="currentColor" stroke="none" />
      <path d="M22 26 h1.5 M22 32 h1.5 M22 38 h1.5 M29 24 h1.5 M29 30 h1.5 M29 36 h1.5 M38 26 h1.5 M38 32 h1.5" />
    </svg>
  )
}

function IconKnife() {
  return (
    <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d="M41 21 L51 31 L25 53 L12 53 L12 40 Z" />
      <path d="M18 47 L43 25" />
      <path d="M43 12 q 8 0 9 6 q 1 5 -4 6 q -5 1 -6 -4" />
      <path d="M14 22 l6 6 M22 15 l4 4" />
    </svg>
  )
}

function IconPrint() {
  return (
    <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d="M13 11 H40 V50 H13 Z" />
      <path d="M19 20 H34 M19 26 H34 M19 32 H30 M19 40 H27" />
      <path d="M43 16 L50 23 L38 35 L31 37 L33 30 Z" />
      <path d="M40 19 L44 23" />
    </svg>
  )
}

const CARDS = [
  { key: 'history', to: '/history', Icon: IconScroll },
  { key: 'relics', to: '/relics', Icon: IconBlock },
  { key: 'inheritors', to: '/inheritors', Icon: IconKnife },
  { key: 'practice', to: '/practice', Icon: IconPrint },
]

export default function Home() {
  const { t, lang } = useLang()
  const { hasWork, resumeStep } = useWork()
  const reduced = useReducedMotion()
  // 开场始终播放（减少动态效果时由 OpeningBloom 降级为轻柔淡入，不直接跳过）
  const [opened, setOpened] = useState(false)
  const [bloomGone, setBloomGone] = useState(false)
  const [cardsShown, setCardsShown] = useState(reduced)
  const cardsRef = useRef(null)
  const reveal = useCallback(() => setOpened(true), [])
  const finishBloom = useCallback(() => setBloomGone(true), [])
  // v2.18：系统「减少动态效果」下可主动播放完整墨晕（记住选择；各页动效一并恢复）
  const enableFullMotion = useCallback(() => {
    setOpened(false)
    setBloomGone(false)
    setMotionPref('full')
  }, [])

  // 四张入口卡片：进入视口时依次浮现（IntersectionObserver）
  useEffect(() => {
    if (cardsShown) return undefined
    const el = cardsRef.current
    if (!el) return undefined
    if (typeof IntersectionObserver === 'undefined') {
      setCardsShown(true)
      return undefined
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setCardsShown(true)
          io.disconnect()
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.12 }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [cardsShown])

  const title = t('home.title')
  const isZh = lang === 'zh'
  // 中文导语按逗号断成两行（“用千年雕版，／印一张自己的纸。”），避免末行落单
  const leadLines = isZh ? t('home.lead').split('，') : null
  // 中文题名逐字出墨（竖排）；英文整句斜体一次出墨
  const titleNodes = isZh ? (
    Array.from(title).map((ch, i) => (
      <span
        key={`${ch}-${i}`}
        aria-hidden="true"
        className={ch === '·' ? 'home-hero__dot' : 'home-hero__char'}
        style={{ transitionDelay: opened ? `${i * 70}ms` : '0ms' }}
      >
        {ch}
      </span>
    ))
  ) : (
    <span aria-hidden="true" className="home-hero__char">
      {title}
    </span>
  )

  return (
    <>
      <section
        className={`home-hero ${opened ? 'is-opened' : 'is-waiting'}`}
        aria-label={t('home.aria')}
      >
        {/* 背景画单独一层：按视口高度整幅显示并在边缘羽化进宣纸，保证任何窗口比例都不裁掉画面主体 */}
        <div
          className="home-hero__art"
          aria-hidden="true"
          style={{ backgroundImage: `url("${asset('/images/backdrop/home-scene.webp')}")` }}
        />

        {bloomGone ? null : <OpeningBloom reduced={reduced} onReveal={reveal} onDone={finishBloom} />}

        <div className="home-hero__inner">
          <h1 className="home-hero__title" aria-label={title}>
            {titleNodes}
          </h1>

          <div className="home-hero__copy">
            <p className="home-hero__kicker">{t('home.kicker')}</p>
            <p className="home-hero__lead">
              {leadLines
                ? leadLines.map((line, i) => (
                    <span key={i} className="home-hero__lead-line">
                      {line}
                      {i < leadLines.length - 1 ? '，' : ''}
                    </span>
                  ))
                : t('home.lead')}
            </p>
            {hasWork ? (
              <Link to="/practice" className="home-resume">
                <span>{t('home.resume').replace('{step}', t(`practice.step.${resumeStep}`))}</span>
                <i aria-hidden="true">→</i>
              </Link>
            ) : null}
          </div>
        </div>

        {reduced ? (
          <button type="button" className="home-hero__motion" onClick={enableFullMotion}>
            {t('home.fullMotion')}
          </button>
        ) : null}

        <p className="home-hero__scroll" aria-hidden="true">
          {t('home.scroll')}
        </p>
      </section>

      <section className="home-volumes" aria-labelledby="home-volumes-title">
        <header className="home-volumes__head">
          <p className="home-volumes__kicker">{t('home.cards.kicker')}</p>
          <h2 className="home-volumes__title" id="home-volumes-title">
            {t('home.cards.title')}
          </h2>
          <p className="home-volumes__lead">{t('home.cards.lead')}</p>
        </header>

        <div ref={cardsRef} className={`home-cards ${cardsShown ? 'is-shown' : ''}`}>
          {CARDS.map(({ key, to, Icon }, i) => (
            <Link key={key} to={to} className="entry-card" style={{ '--i': i }}>
              <span className="entry-card__top">
                <span className="entry-card__idx">{CARD_INDEX[lang][i]}</span>
                <span className="entry-card__icon" aria-hidden="true">
                  <Icon />
                </span>
              </span>
              <span className="entry-card__title">{t(`nav.${key}`)}</span>
              <span className="entry-card__desc">{t(`home.card.${key}.desc`)}</span>
              <span className="entry-card__more" aria-hidden="true">
                {t('home.card.enter')}
                <i>→</i>
              </span>
            </Link>
          ))}
        </div>
      </section>
    </>
  )
}
