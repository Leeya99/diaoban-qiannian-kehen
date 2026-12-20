import { useEffect, useRef, useState } from 'react'
import { useWork } from '../../context/WorkContext.jsx'
import { DRAFT_DEFAULT_TEXT, DRAFT_FONTS, DRAFT_FONT_STACK, DRAFT_PRESETS } from '../../data/draft.js'
import { useLang } from '../../i18n/LangContext.jsx'
import { DRAFT_CHAR_MAX, DRAFT_CHAR_MIN, scoreDraft } from '../../utils/scoring.js'

// 字体表与默认字样统一在 data/draft.js 定义（界面预览与 Canvas 制版共用同一字体栈）
export { DRAFT_FONTS, DRAFT_FONT_STACK }

const FLIP_MS = 760

function defaultText(lang) {
  return DRAFT_DEFAULT_TEXT[lang] || DRAFT_DEFAULT_TEXT.zh
}

export default function DraftStep() {
  const { t, lang } = useLang()
  const { dispatch } = useWork()

  const initial = useRef(defaultText(lang))
  const [text, setText] = useState(initial.current)
  const [font, setFont] = useState('song')
  const [mirrored, setMirrored] = useState(false)
  const [flipping, setFlipping] = useState(false)
  const [touched, setTouched] = useState(false)
  const [error, setError] = useState(null)
  const timerRef = useRef(null)

  useEffect(
    () => () => {
      if (timerRef.current) window.clearTimeout(timerRef.current)
    },
    []
  )

  const chars = Array.from(text.trim()).length
  const fontStack = DRAFT_FONT_STACK[font] || DRAFT_FONT_STACK.song
  const presets = DRAFT_PRESETS[lang] || DRAFT_PRESETS.zh

  const invalidate = () => {
    if (timerRef.current) window.clearTimeout(timerRef.current)
    setFlipping(false)
    setMirrored(false)
    setError(null)
  }

  const onTextChange = (e) => {
    const v = e.target.value
    setText(v)
    if (v.trim() !== initial.current) setTouched(true)
    invalidate()
  }

  // 现成字样：点选即填入，翻面状态回到正面，需重新「写样」
  const onPreset = (p) => {
    setText(p)
    if (p !== initial.current) setTouched(true)
    invalidate()
  }

  const onFontChange = (id) => {
    setFont(id)
    if (id !== 'song') setTouched(true)
    invalidate()
  }

  const onSubmit = (e) => {
    if (e) e.preventDefault()
    const raw = text.trim()
    const n = Array.from(raw).length
    if (n < DRAFT_CHAR_MIN || n > DRAFT_CHAR_MAX) {
      setError(t('draft.errLen').replace('{n}', String(n)))
      return
    }
    if (!/^[\u3400-\u9FFF A-Za-z0-9]+$/u.test(raw)) {
      setError(t('draft.errChar'))
      return
    }
    setError(null)
    setMirrored(true)
    setFlipping(true)
    if (timerRef.current) window.clearTimeout(timerRef.current)
    timerRef.current = window.setTimeout(() => {
      setFlipping(false)
      timerRef.current = null
    }, FLIP_MS)
  }

  const preview = scoreDraft({ text, font, adjusted: touched })
  const shown = text.trim() || defaultText(lang)

  const confirm = () => {
    if (!mirrored) return
    dispatch({
      type: 'SET_DRAFT',
      payload: {
        text: shown,
        font,
        mirrored: true,
        score: preview.score,
      },
    })
  }

  return (
    <section className="p-step draft" aria-labelledby="draft-title">
      <header className="p-step__head">
        <h2 id="draft-title" className="p-step__title">
          {t('draft.title')}
        </h2>
        <p className="p-step__lead">{t('draft.lead')}</p>
      </header>

      <div className="draft-grid">
        {/* —— 左：输入与字体 —— */}
        <form className="draft-form" onSubmit={onSubmit} noValidate>
          <div className="p-field">
            <div className="p-field__top">
              <label className="p-label" htmlFor="draft-text">
                {t('draft.label')}
              </label>
              <span className={`p-counter${chars > DRAFT_CHAR_MAX || chars < DRAFT_CHAR_MIN ? ' is-warn' : ''}`}>
                {t('draft.counter').replace('{n}', String(chars))}
              </span>
            </div>
            <input
              id="draft-text"
              className="p-input"
              type="text"
              inputMode="text"
              autoComplete="off"
              spellCheck="false"
              value={text}
              placeholder={t('draft.placeholder')}
              onChange={onTextChange}
              aria-invalid={error ? 'true' : 'false'}
              aria-describedby={error ? 'draft-error' : undefined}
            />
            {error ? (
              <p id="draft-error" className="p-error" role="alert">
                {error}
              </p>
            ) : null}
          </div>

          <div className="p-field draft-preset-field">
            <span className="p-label" id="draft-presets-label">
              {t('draft.presetsLabel')}
            </span>
            <div className="draft-presets" role="group" aria-labelledby="draft-presets-label">
              {presets.map((p) => {
                const active = text.trim() === p
                return (
                  <button
                    key={p}
                    type="button"
                    className={`draft-preset${active ? ' is-active' : ''}`}
                    onClick={() => onPreset(p)}
                    aria-pressed={active}
                  >
                    {p}
                  </button>
                )
              })}
            </div>
          </div>

          <fieldset className="p-field p-field--fonts">
            <legend className="p-label">{t('draft.font')}</legend>
            <div className="draft-fonts">
              {DRAFT_FONTS.map((f) => {
                const active = f.id === font
                return (
                  <label key={f.id} className={`draft-font${active ? ' is-active' : ''}`}>
                    <input
                      type="radio"
                      name="draft-font"
                      value={f.id}
                      checked={active}
                      onChange={() => onFontChange(f.id)}
                    />
                    <span className="draft-font__glyph" style={{ fontFamily: f.stack }} aria-hidden="true">
                      {lang === 'en' ? 'Aa' : '永'}
                    </span>
                    <span className="draft-font__name">{t(f.key)}</span>
                    <span className="draft-font__note">{t(f.note)}</span>
                  </label>
                )
              })}
            </div>
          </fieldset>

          <div className="draft-actions">
            <button type="submit" className="p-btn p-btn--outline" disabled={flipping}>
              {flipping ? t('draft.writing') : mirrored ? t('draft.again') : t('draft.write')}
            </button>
          </div>
        </form>

        {/* —— 右：纸样 —— */}
        <div className="draft-paper-side">
          <div className="draft-stage">
            <div
              className={`draft-sheet${mirrored ? ' is-mirrored' : ''}${flipping ? ' is-flipping' : ''}`}
              aria-live="polite"
            >
              {['front', 'back'].map((face) => (
                <div
                  key={face}
                  className={`draft-face draft-face--${face}`}
                  aria-hidden={face === 'front' ? mirrored : !mirrored}
                >
                  <span className="draft-face__label">{t('draft.sample')}</span>
                  <p
                    className="draft-text"
                    style={{ fontFamily: fontStack }}
                    data-face={face}
                  >
                    {shown}
                  </p>
                  <span className="draft-face__rule" aria-hidden="true" />
                </div>
              ))}
            </div>
            <span className={`draft-axis${mirrored ? ' is-flipped' : ''}`} aria-hidden="true" />
          </div>

          {/* 屏幕阅读器可读的镜像说明 */}
          <p className="visually-hidden" aria-live="polite">
            {mirrored ? t('draft.mirrorText') : t('draft.needFlip')}
          </p>

          <div className={`draft-bubble${mirrored && !flipping ? ' is-shown' : ''}`} aria-hidden={!(mirrored && !flipping)}>
            <strong>{t('draft.mirrorTitle')}</strong>
            <span>{t('draft.mirrorText')}</span>
          </div>

          <div className="p-confirm p-confirm--draft">
            {mirrored ? (
              <p className="p-score">
                <span>{t('practice.scorePreview')}</span>
                <strong>{preview.score}</strong>
              </p>
            ) : null}
            <button type="button" className="p-btn" disabled={!mirrored || flipping} onClick={confirm}>
              {t('draft.confirm')}
            </button>
            {!mirrored ? <p className="p-confirm__note">{t('draft.needFlip')}</p> : null}
            {mirrored && !touched ? <p className="p-confirm__note p-confirm__note--warn">{t('draft.skipNote')}</p> : null}
          </div>
        </div>
      </div>
    </section>
  )
}
