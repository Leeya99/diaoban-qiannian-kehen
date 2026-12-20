import { useMemo, useRef, useState } from 'react'
import { WOODS, WOOD_BY_ID } from '../../data/woods.js'
import { useWork } from '../../context/WorkContext.jsx'
import { pick, useLang } from '../../i18n/LangContext.jsx'
import { scoreMaterial } from '../../utils/scoring.js'

const SHAVE_DONE = 0.82

// 一种木料的切片木纹（SVG）：线数、波幅、配色都来自 woods.js
function SliceGrain({ wood }) {
  const g = wood.grain
  const lines = useMemo(() => {
    const n = g.count + 2
    return Array.from({ length: n }, (_, i) => {
      const y = 16 + ((i + 0.5) * 168) / n
      const amp = g.amp * (0.65 + ((i * 7) % 5) / 10)
      const d = `M-24 ${y} C 70 ${y - amp}, 150 ${y + amp}, 250 ${y} S 420 ${y - amp}, 500 ${y} S 600 ${y + amp}, 660 ${y}`
      return { d, w: 1.2 + ((i * 3) % 4) * 0.45, o: 0.42 + ((i * 5) % 3) * 0.1 }
    })
  }, [g])

  return (
    <svg className="mat-grain" viewBox="0 0 620 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="matSliceBg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={g.base} stopOpacity="1" />
          <stop offset="1" stopColor={g.line} stopOpacity="0.28" />
        </linearGradient>
      </defs>
      <rect width="620" height="200" fill={g.base} />
      <rect width="620" height="200" fill="url(#matSliceBg)" />
      <g className="mat-grain__flow">
        {lines.map((l, i) => (
          <path key={i} d={l.d} fill="none" stroke={g.line} strokeWidth={l.w} strokeOpacity={l.o} strokeLinecap="round" />
        ))}
        {/* 一两处木节，让切片不显得像条纹纸 */}
        <g transform={`translate(${110 + ((g.count * 53) % 330)} ${58 + ((g.amp * 9) % 84)})`} fill="none" stroke={g.line} strokeOpacity="0.5">
          <ellipse rx="26" ry="9" strokeWidth="1.4" />
          <ellipse rx="15" ry="5" strokeWidth="1.3" />
          <ellipse rx="6" ry="2" strokeWidth="1.2" />
        </g>
      </g>
    </svg>
  )
}

// 原木（未刨）的树皮面
function LogBark() {
  return (
    <svg className="mat-log__art" viewBox="0 0 720 200" preserveAspectRatio="none" aria-hidden="true">
      <rect x="0" y="18" width="720" height="164" rx="26" fill="#6f4d33" />
      {Array.from({ length: 26 }, (_, i) => {
        const x = 18 + i * 27
        return (
          <path
            key={i}
            d={`M${x} 30 C ${x + 8} 72, ${x - 8} 118, ${x + 4} 170`}
            fill="none"
            stroke="#4c3220"
            strokeWidth={i % 3 === 0 ? 3 : 1.6}
            strokeOpacity="0.6"
            strokeLinecap="round"
          />
        )
      })}
      {/* 刨刀推过留下的浅色刀口 */}
      <rect x="0" y="18" width="720" height="10" fill="#8a6444" opacity="0.35" />
    </svg>
  )
}

// 原木（已刨开）的细木面：用所选木料（未选时用梨木）的纹理
function LogShaved({ wood }) {
  const g = wood.grain
  const lines = Array.from({ length: g.count + 3 }, (_, i) => {
    const y = 26 + ((i + 0.5) * 150) / (g.count + 3)
    const amp = g.amp * (0.7 + ((i * 5) % 4) / 10)
    return `M-16 ${y} C 110 ${y - amp}, 210 ${y + amp}, 340 ${y} S 560 ${y - amp}, 740 ${y}`
  })
  return (
    <svg className="mat-log__art mat-log__art--shaved" viewBox="0 0 720 200" preserveAspectRatio="none" aria-hidden="true">
      <rect x="0" y="18" width="720" height="164" rx="26" fill={g.base} />
      <g className="mat-log__flow">
        {lines.map((d, i) => (
          <path key={i} d={d} fill="none" stroke={g.line} strokeWidth={1.5 + (i % 3) * 0.4} strokeOpacity="0.5" />
        ))}
      </g>
      <rect x="0" y="18" width="720" height="164" rx="26" fill="none" stroke="rgba(58,40,24,.35)" strokeWidth="2" />
    </svg>
  )
}

function PlaneIcon() {
  return (
    <svg viewBox="0 0 96 64" aria-hidden="true" focusable="false">
      {/* 刨身 */}
      <rect x="8" y="30" width="80" height="22" rx="7" fill="#8b5e3b" stroke="#4a3018" strokeWidth="2" />
      <rect x="8" y="30" width="80" height="7" rx="3.5" fill="#a8764d" />
      {/* 刨铁（斜插） */}
      <path d="M58 12 L72 12 L64 40 L50 40 Z" fill="#b9b4a8" stroke="#4a4034" strokeWidth="1.6" />
      <path d="M50 40 L64 40 L62 46 L52 46 Z" fill="#8e887c" />
      {/* 把手 */}
      <path d="M18 30 C 16 16, 30 10, 36 20 C 38 25, 34 30, 30 30 Z" fill="#6e4729" stroke="#3d2714" strokeWidth="1.6" />
      {/* 木花 */}
      <path d="M2 52 q 14 -12 26 -2 q 8 7 -2 9 q -9 1 -6 -6" fill="none" stroke="#d8b582" strokeWidth="3" strokeLinecap="round" />
    </svg>
  )
}

export default function MaterialStep() {
  const { t, lang } = useLang()
  const { dispatch } = useWork()
  const [shave, setShave] = useState(0)
  const [shaved, setShaved] = useState(false)
  const [woodId, setWoodId] = useState(null)
  const [dried, setDried] = useState(false)
  const [drag, setDrag] = useState(false)

  const logRef = useRef(null)
  const shaveRef = useRef(0)
  const shavedRef = useRef(false)
  const draggingRef = useRef(false)

  const wood = woodId ? WOOD_BY_ID[woodId] : null
  const previewWood = wood || WOOD_BY_ID.pear
  const result = wood ? scoreMaterial(wood, dried) : null

  const setShaveTo = (next) => {
    const v = Math.min(1, Math.max(0, next))
    if (v > shaveRef.current) {
      shaveRef.current = v
      setShave(v)
    }
    if (!shavedRef.current && shaveRef.current >= SHAVE_DONE) {
      // 木花起透：整段原木都露出木面
      shavedRef.current = true
      shaveRef.current = 1
      setShave(1)
      setShaved(true)
    }
  }

  const fromPointer = (e) => {
    const el = logRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const ratio = (e.clientX - rect.left) / rect.width
    // 刨刀从 6% 走到 90%，留出两端把手位置
    setShaveTo((ratio - 0.06) / 0.84)
  }

  const onPointerDown = (e) => {
    if (shavedRef.current) return
    draggingRef.current = true
    setDrag(true)
    try {
      e.currentTarget.setPointerCapture(e.pointerId)
    } catch {
      // 某些旧浏览器不支持指针捕获，不影响拖动
    }
    fromPointer(e)
  }

  const onPointerMove = (e) => {
    if (!draggingRef.current) return
    fromPointer(e)
  }

  const endDrag = () => {
    draggingRef.current = false
    setDrag(false)
  }

  const onKeyDown = (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault()
      setShaveTo(shaveRef.current + 0.1)
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault()
      setShaveTo(shaveRef.current - 0.1)
    }
  }

  const planeOnce = () => {
    if (shavedRef.current) return
    // 每次刨一刀前进 0.34：约三下刨到切片
    setShaveTo(Math.max(shaveRef.current + 0.34, 0.34))
  }

  const confirm = () => {
    if (!wood || !shaved) return
    dispatch({
      type: 'SET_MATERIAL',
      payload: {
        wood: wood.id,
        hardness: wood.hardness,
        grainDensity: wood.density,
        dried,
        score: result.score,
      },
    })
  }

  const pct = Math.round(shave * 100)
  const planeLeft = 6 + shave * 78 // 刨刀在轨道上的位置（%）

  return (
    <section className="p-step mat" aria-labelledby="mat-title">
      <header className="p-step__head">
        <h2 id="mat-title" className="p-step__title">
          {t('mat.title')}
        </h2>
        <p className="p-step__lead">{t('mat.lead')}</p>
      </header>

      {/* —— 刨木台 —— */}
      <div className="mat-stage">
        <p className="mat-stage__hint" aria-live="polite">
          <span className={`mat-dot${shaved ? ' is-done' : ''}`} aria-hidden="true" />
          {shaved ? t('mat.dragDone') : t('mat.dragHint')}
        </p>

        <div
          ref={logRef}
          className={`mat-log${drag ? ' is-dragging' : ''}${shaved ? ' is-shaved' : ''}`}
          role="slider"
          tabIndex={0}
          aria-label={t('mat.dragHint')}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={pct}
          aria-valuetext={`${pct}%`}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onKeyDown={onKeyDown}
        >
          <LogBark />
          <div
            className="mat-log__reveal"
            style={{ clipPath: `inset(0 ${100 - pct}% 0 0)` }}
            aria-hidden="true"
          >
            <LogShaved wood={previewWood} />
          </div>
          {/* 端面年轮 */}
          <span className="mat-log__cap" aria-hidden="true">
            <svg viewBox="0 0 80 120" preserveAspectRatio="none">
              <ellipse cx="40" cy="60" rx="34" ry="58" fill="#c59b66" stroke="#6f4d33" strokeWidth="5" />
              <ellipse cx="40" cy="60" rx="24" ry="42" fill="none" stroke="#9a6f42" strokeWidth="2.4" />
              <ellipse cx="40" cy="60" rx="14" ry="25" fill="none" stroke="#9a6f42" strokeWidth="2.2" />
              <ellipse cx="40" cy="60" rx="5" ry="9" fill="#8a6038" />
            </svg>
          </span>
          {/* 刨刀 */}
          <div className="mat-plane" style={{ left: `${planeLeft}%` }} aria-hidden="true">
            <PlaneIcon />
          </div>
          {/* 木花卷 */}
          <span className="mat-curls" aria-hidden="true" style={{ opacity: shave > 0.08 ? 1 : 0 }}>
            <i style={{ left: `${8 + shave * 66}%` }} />
            <i style={{ left: `${4 + shave * 58}%`, top: '58%' }} />
          </span>
        </div>

        <div className="mat-stage__tools">
          <button type="button" className="p-btn p-btn--ghost p-btn--sm" onClick={planeOnce} disabled={shaved}>
            {t('mat.planeOnce')}
          </button>
          <span className="mat-stage__pct" aria-hidden="true">
            {pct}%
          </span>
        </div>
      </div>

      {/* —— 切片与木料 —— */}
      <div className="mat-grid">
        <figure className={`mat-slice${shaved ? ' is-shown' : ''}`}>
          <div className="mat-slice__frame">
            <SliceGrain wood={previewWood} />
          </div>
          <figcaption className="mat-slice__cap">
            <span>{t('mat.slice')}</span>
            <strong>{wood ? pick(wood.name, lang) : t('mat.slicePending')}</strong>
          </figcaption>
        </figure>

        <div className="mat-choose">
          <h3 className="p-subhead">{t('mat.pick')}</h3>
          <div className="mat-woods" role="radiogroup" aria-label={t('mat.pick')}>
            {WOODS.map((w) => {
              const active = w.id === woodId
              return (
                <button
                  key={w.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  className={`mat-wood${active ? ' is-active' : ''}`}
                  disabled={!shaved}
                  onClick={() => setWoodId(w.id)}
                >
                  <span className="mat-wood__chip" style={{ background: w.grain.base, borderColor: w.grain.line }} aria-hidden="true" />
                  <span className="mat-wood__name">{pick(w.name, lang)}</span>
                </button>
              )
            })}
          </div>

          <div className={`mat-attrs${wood ? ' is-on' : ''}`} aria-live="polite">
            {wood ? (
              <>
                <div className="mat-attr">
                  <span className="mat-attr__label">{t('mat.attr.hardness')}</span>
                  <span className="mat-attr__bar" role="img" aria-label={`${wood.hardness} / 5`}>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <i key={n} className={n <= wood.hardness ? 'is-on' : ''} />
                    ))}
                  </span>
                  <span className="mat-attr__val">{pick(wood.hardnessText, lang)}</span>
                </div>
                <div className="mat-attr">
                  <span className="mat-attr__label">{t('mat.attr.density')}</span>
                  <span className="mat-attr__bar" role="img" aria-label={`${wood.density} / 5`}>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <i key={n} className={n <= wood.density ? 'is-on' : ''} />
                    ))}
                  </span>
                  <span className="mat-attr__val">{pick(wood.densityText, lang)}</span>
                </div>
                <div className="mat-attr mat-attr--line">
                  <span className="mat-attr__label">{t('mat.attr.prints')}</span>
                  <span className="mat-attr__val">{pick(wood.prints, lang)}</span>
                </div>
                <div className="mat-attr mat-attr--line">
                  <span className="mat-attr__label">{t('mat.attr.use')}</span>
                  <span className="mat-attr__val">{pick(wood.use, lang)}</span>
                </div>
              </>
            ) : (
              <p className="mat-attrs__empty">{shaved ? t('mat.needWood') : t('mat.needShave')}</p>
            )}
          </div>

          <label className={`mat-dried${dried ? ' is-on' : ''}`} htmlFor="mat-dried">
            <span className="mat-dried__text">
              <strong>{t('mat.dried')}</strong>
              <small>{t('mat.driedHint')}</small>
            </span>
            <input
              id="mat-dried"
              type="checkbox"
              className="mat-dried__input"
              checked={dried}
              onChange={(e) => setDried(e.target.checked)}
            />
            <span className="mat-dried__switch" aria-hidden="true">
              <i />
            </span>
          </label>

          <div className="p-confirm">
            {result ? (
              <p className="p-score">
                <span>{t('practice.scorePreview')}</span>
                <strong>{result.score}</strong>
                <em>{dried ? t('mat.driedPlus') : t('mat.driedMinus')}</em>
              </p>
            ) : null}
            <button type="button" className="p-btn" disabled={!shaved || !wood} onClick={confirm}>
              {t('mat.confirm')}
            </button>
            {!shaved ? <p className="p-confirm__note">{t('mat.needShave')}</p> : null}
            {shaved && !wood ? <p className="p-confirm__note">{t('mat.needWood')}</p> : null}
          </div>
        </div>
      </div>
    </section>
  )
}
