import { useEffect, useMemo, useRef, useState } from 'react'
import { DRAFT_FONTS } from '../../data/draft.js'
import { WOOD_BY_ID } from '../../data/woods.js'
import { useWork } from '../../context/WorkContext.jsx'
import { useLang } from '../../i18n/LangContext.jsx'
import { buildLayout, CHISEL_WIDTH, KNIFE_RADIUS } from '../../utils/carveLayout.js'
import { createCarveEngine } from '../../utils/carveEngine.js'
import { carveBreakdown } from '../../utils/scoring.js'

// 需异步载入的自托管字体（行书 / 草书等）：建引擎前按本次用字等待字库分片
const WEB_FAMILY = Object.fromEntries(DRAFT_FONTS.filter((f) => f.webFamily).map((f) => [f.id, f.webFamily]))

const SUBS = ['align', 'carve', 'clear', 'line']
const SUB_KEY = {
  align: 'carve.sub.align',
  carve: 'carve.sub.carve',
  clear: 'carve.sub.clear',
  line: 'carve.sub.line',
}
const HINT_KEY = {
  align: 'carve.hint.align',
  carve: 'carve.hint.carve',
  clear: 'carve.hint.clear',
  line: 'carve.hint.line',
}

const EMPTY_METRICS = {
  alignErr: 0,
  committedErr: null,
  cover: 0,
  clean: 0,
  damage: 0,
  lines: [],
  activeLine: 0,
  retouched: false,
  assisted: false,
}

function fmtTime(sec) {
  const s = Math.max(0, Math.floor(sec))
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
}

function pctText(v) {
  return `${Math.round(v * 1000) / 10}%`
}

export default function CarveStep() {
  const { t } = useLang()
  const { state, dispatch } = useWork()
  const wood = WOOD_BY_ID[state.material?.wood] || null
  const text = state.draft?.text || '雕版印刷'
  const font = state.draft?.font || 'song'

  const layout = useMemo(() => buildLayout(text, font), [text, font])

  const tRef = useRef(t)
  tRef.current = t

  const canvasRef = useRef(null)
  const engineRef = useRef(null)
  const tipTimer = useRef(null)
  const resetTimer = useRef(null)

  const [sub, setSub] = useState('align')
  const [alignErr, setAlignErr] = useState(0)
  const [metrics, setMetrics] = useState(EMPTY_METRICS)
  const [busy, setBusy] = useState(null)
  const [tip, setTip] = useState(null)
  const [toolR, setToolR] = useState(KNIFE_RADIUS.def)
  const [chiselW, setChiselW] = useState(CHISEL_WIDTH.def)
  const [time, setTime] = useState(0)
  const [fail, setFail] = useState(false)
  const [fontLoading, setFontLoading] = useState(false)
  const [resetArm, setResetArm] = useState(false)
  const [initKey, setInitKey] = useState(0)

  const showTip = (key, params) => {
    let text2 = tRef.current(key)
    if (params) {
      Object.keys(params).forEach((k) => {
        text2 = text2.replace(`{${k}}`, String(params[k]))
      })
    }
    setTip(text2)
    if (tipTimer.current) window.clearTimeout(tipTimer.current)
    tipTimer.current = window.setTimeout(() => setTip(null), 2600)
  }

  // 建引擎（重置制版时换 initKey 重建）；写样选了自托管字体时，先等字库分片载入再交给 Canvas
  useEffect(() => {
    let cancelled = false
    let cleanup = null

    const boot = () => {
      if (cancelled) return
      const canvas = canvasRef.current
      if (!canvas) {
        setFail(true)
        return
      }
      let engine = null
      try {
        engine = createCarveEngine(canvas, {
          layout,
          wood,
          onMetrics: (m) => setMetrics(m),
          onAlignErr: (e) => setAlignErr(e),
          onSub: (s) => setSub(s),
          onBusy: (b) => setBusy(b),
          onTip: (key, params) => showTip(key, params),
        })
      } catch {
        engine = null
      }
      if (!engine) {
        setFail(true)
        return
      }
      engineRef.current = engine
      engine.setToolR(toolR)
      engine.setChiselW(chiselW)
      setFail(false)
      setSub('align')
      setBusy(null)
      setTip(null)
      setAlignErr(engine.getAlignErr())
      setMetrics(engine.getMetrics())
      setTime(0)
      const started = engine.getStartedAt()
      const iv = window.setInterval(() => {
        setTime(Math.round((Date.now() - started) / 1000))
      }, 1000)
      cleanup = () => {
        window.clearInterval(iv)
        engine.destroy()
        engineRef.current = null
      }
    }

    const family = WEB_FAMILY[font]
    if (family && typeof document !== 'undefined' && document.fonts?.load) {
      setFontLoading(true)
      // 以本次要刻的字为样本载入对应 unicode-range 分片；最多等 2.5 秒，超时按回退字体照常开刻
      const load = document.fonts.load(`400 100px "${family}"`, text).catch(() => [])
      const timeout = new Promise((resolve) => {
        window.setTimeout(resolve, 2500)
      })
      Promise.race([load, timeout]).then(() => {
        if (cancelled) return
        setFontLoading(false)
        boot()
      })
    } else {
      setFontLoading(false)
      boot()
    }

    return () => {
      cancelled = true
      if (cleanup) cleanup()
    }
    // 只在版面 / 木料 / 重置时重建
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [layout, wood, initKey])

  useEffect(() => {
    engineRef.current?.setToolR(toolR)
  }, [toolR, initKey])

  useEffect(() => {
    engineRef.current?.setChiselW(chiselW)
  }, [chiselW, initKey])

  useEffect(
    () => () => {
      if (tipTimer.current) window.clearTimeout(tipTimer.current)
      if (resetTimer.current) window.clearTimeout(resetTimer.current)
    },
    []
  )

  const lines = metrics.lines
  const attempted = lines.filter((l) => l.status !== 'pending').length
  const failedCount = lines.filter((l) => l.status === 'failed').length
  const pendingCount = lines.filter((l) => l.status === 'pending').length
  const allAttempted = lines.length > 0 && attempted === lines.length
  const lastDev = [...lines].reverse().find((l) => typeof l.dev === 'number')?.dev
  const overtime = time > 240
  const subIdx = SUBS.indexOf(sub)

  const previewBd = useMemo(() => {
    if (sub === 'align') return null
    return carveBreakdown({
      alignErr: metrics.committedErr ?? alignErr,
      outlineCover: metrics.cover,
      cleanRate: metrics.clean,
      damageRate: metrics.damage,
      retouched: metrics.retouched,
      lineStraight: lines.length > 0 && lines.every((l) => l.status === 'done'),
      timeSpent: time,
    })
  }, [sub, metrics.committedErr, alignErr, metrics.cover, metrics.clean, metrics.damage, metrics.retouched, lines, time])

  const onPress = () => engineRef.current?.pressPaper()
  const onAssist = () => {
    if (sub === 'carve') engineRef.current?.assistCarve()
    else if (sub === 'clear') engineRef.current?.assistClear()
  }
  const onUndo = () => engineRef.current?.undo()
  const onRetouch = () => engineRef.current?.retouch()
  const onRetry = () => engineRef.current?.retryFailed()

  const onNext = () => {
    const eng = engineRef.current
    if (!eng) return
    if (sub === 'carve') {
      eng.enterSub('clear')
      return
    }
    if (sub === 'clear') {
      eng.enterSub('line')
      return
    }
    if (sub === 'line') {
      const mm = eng.getMetrics()
      if (mm.lines.some((l) => l.status === 'pending')) {
        showTip('carve.tip.pending')
        return
      }
      const data = eng.getCarveData()
      const bd = carveBreakdown(data)
      dispatch({ type: 'SET_CARVE', payload: { ...data, score: bd.score } })
    }
  }

  const onReset = () => {
    if (!resetArm) {
      setResetArm(true)
      if (resetTimer.current) window.clearTimeout(resetTimer.current)
      resetTimer.current = window.setTimeout(() => setResetArm(false), 3200)
      return
    }
    if (resetTimer.current) window.clearTimeout(resetTimer.current)
    setResetArm(false)
    dispatch({ type: 'RESET_STEP', step: 'carve' })
    setInitKey((k) => k + 1)
  }

  return (
    <section className="p-step carve" aria-labelledby="carve-title">
      <header className="p-step__head">
        <h2 id="carve-title" className="p-step__title">
          {t('carve.title')}
        </h2>
        <p className="p-step__lead">{t('carve.lead')}</p>
      </header>

      <div className="carve-bar">
        <ol className="carve-tabs" aria-label={t('carve.title')}>
          {SUBS.map((s, i) => {
            const cls = i < subIdx ? 'is-done' : i === subIdx ? 'is-current' : ''
            return (
              <li
                key={s}
                className={`carve-tab${cls ? ` ${cls}` : ''}`}
                aria-current={i === subIdx ? 'step' : undefined}
              >
                <span className="carve-tab__no" aria-hidden="true">
                  {i < subIdx ? '✓' : i + 1}
                </span>
                <span className="carve-tab__name">{t(SUB_KEY[s])}</span>
              </li>
            )
          })}
        </ol>
        <p className="carve-time">
          <span>{t('carve.metric.time')}</span>
          <strong>{fmtTime(time)}</strong>
        </p>
      </div>

      <p className="p-hint carve-hint">
        <span className="carve-hint__step">
          {t('carve.subOf').replace('{i}', String(subIdx + 1)).replace('{name}', t(SUB_KEY[sub]))}
        </span>
        {t(HINT_KEY[sub])}
      </p>

      <div className={`carve-stage is-${sub}`}>
        <canvas ref={canvasRef} className="carve-canvas" role="img" aria-label={t('carve.aria')} />
        {fail ? (
          <div className="carve-fallback" role="alert">
            {t('carve.fallback')}
          </div>
        ) : null}
        {busy === 'wet' ? <span className="carve-badge">{t('carve.align.wetting')}</span> : null}
        {fontLoading ? <span className="carve-badge">{t('carve.fontLoading')}</span> : null}
        {busy === 'assistCarve' || busy === 'assistClear' ? (
          <span className="carve-badge">{t('carve.assistBusy')}</span>
        ) : null}
      </div>

      <div className="carve-panel">
        {sub === 'align' ? (
          <div className="carve-panel__row">
            <p className={`p-metric${alignErr <= 5 ? ' is-good' : alignErr <= 10 ? ' is-mid' : ' is-bad'}`}>
              <span>{t('carve.align.err')}</span>
              <strong>{alignErr.toFixed(1)}%</strong>
              <em>{alignErr <= 10 ? (alignErr <= 5 ? t('carve.align.fine') : '') : t('carve.align.bad')}</em>
            </p>
          </div>
        ) : null}

        {sub === 'carve' ? (
          <div className="carve-panel__row">
            <p className={`p-metric${metrics.cover >= 0.9 ? ' is-good' : metrics.cover >= 0.75 ? ' is-mid' : ' is-bad'}`}>
              <span>{t('carve.metric.cover')}</span>
              <strong>{pctText(metrics.cover)}</strong>
            </p>
            <label className="p-range" htmlFor="carve-tool">
              <span>
                {t('carve.toolRadius')} <b>{toolR}px</b>
              </span>
              <input
                id="carve-tool"
                type="range"
                min={KNIFE_RADIUS.min}
                max={KNIFE_RADIUS.max}
                step="1"
                value={toolR}
                onChange={(e) => setToolR(Number(e.target.value))}
                disabled={!!busy || fail}
              />
            </label>
          </div>
        ) : null}

        {sub === 'clear' ? (
          <div className="carve-panel__row">
            <p className={`p-metric${metrics.clean >= 0.92 ? ' is-good' : metrics.clean >= 0.8 ? ' is-mid' : ' is-bad'}`}>
              <span>{t('carve.metric.clean')}</span>
              <strong>{pctText(metrics.clean)}</strong>
            </p>
            <p className={`p-metric${metrics.damage <= 0.03 ? ' is-good' : metrics.damage <= 0.08 ? ' is-mid' : ' is-bad'}`}>
              <span>{t('carve.metric.damage')}</span>
              <strong>{pctText(metrics.damage)}</strong>
            </p>
            <label className="p-range" htmlFor="carve-chisel">
              <span>
                {t('carve.chiselWidth')} <b>{chiselW}px</b>
              </span>
              <input
                id="carve-chisel"
                type="range"
                min={CHISEL_WIDTH.min}
                max={CHISEL_WIDTH.max}
                step="1"
                value={chiselW}
                onChange={(e) => setChiselW(Number(e.target.value))}
                disabled={!!busy || fail}
              />
            </label>
          </div>
        ) : null}

        {sub === 'line' ? (
          <div className="carve-panel__row">
            <p className={`p-metric${allAttempted && !failedCount ? ' is-good' : failedCount ? ' is-bad' : ''}`}>
              <span>{t('carve.lineProgress').replace('{done}', String(attempted - failedCount)).replace('{total}', String(lines.length))}</span>
            </p>
            <p className={`p-metric${failedCount ? ' is-bad' : allAttempted ? ' is-good' : ''}`}>
              <span>{t('carve.metric.lineDev')}</span>
              <strong>{typeof lastDev === 'number' ? `${lastDev}px` : '—'}</strong>
            </p>
          </div>
        ) : null}

        <div className="carve-actions">
          {sub === 'align' ? (
            <button type="button" className="p-btn" onClick={onPress} disabled={!!busy || fail}>
              {t('carve.align.press')}
            </button>
          ) : null}

          {sub === 'carve' ? (
            <>
              <button type="button" className="p-btn p-btn--outline" onClick={onAssist} disabled={!!busy || fail}>
                {busy === 'assistCarve' ? t('carve.assistBusy') : t('carve.assistCarve')}
              </button>
              <button type="button" className="p-btn p-btn--ghost p-btn--sm" onClick={onUndo} disabled={!!busy || fail}>
                {t('carve.undo')}
              </button>
              <button type="button" className="p-btn" onClick={onNext} disabled={!!busy || fail}>
                {t('carve.nextCarve')}
              </button>
            </>
          ) : null}

          {sub === 'clear' ? (
            <>
              <button type="button" className="p-btn p-btn--outline" onClick={onAssist} disabled={!!busy || fail}>
                {busy === 'assistClear' ? t('carve.assistBusy') : t('carve.assistClear')}
              </button>
              <button
                type="button"
                className="p-btn p-btn--outline"
                onClick={onRetouch}
                disabled={!!busy || fail || metrics.retouched || metrics.clean < 0.5}
              >
                {metrics.retouched ? t('carve.retouched') : t('carve.retouch')}
              </button>
              <button type="button" className="p-btn p-btn--ghost p-btn--sm" onClick={onUndo} disabled={!!busy || fail}>
                {t('carve.undo')}
              </button>
              <button type="button" className="p-btn" onClick={onNext} disabled={!!busy || fail}>
                {t('carve.nextClear')}
              </button>
            </>
          ) : null}

          {sub === 'line' ? (
            <>
              {failedCount > 0 ? (
                <button type="button" className="p-btn p-btn--outline" onClick={onRetry} disabled={!!busy || fail}>
                  {t('carve.lineRetry')}
                </button>
              ) : null}
              <button type="button" className="p-btn p-btn--ghost p-btn--sm" onClick={onUndo} disabled={!!busy || fail}>
                {t('carve.undo')}
              </button>
              <button type="button" className="p-btn" onClick={onNext} disabled={!!busy || fail || pendingCount > 0}>
                {t('carve.nextLine')}
              </button>
            </>
          ) : null}
        </div>

        {sub !== 'align' && previewBd ? (
          <p className="p-score p-score--carve">
            <span>{t('carve.preview')}</span>
            <strong>{previewBd.score}</strong>
            {metrics.assisted ? <em>{t('carve.assistNote')}</em> : null}
          </p>
        ) : null}

        {overtime ? <p className="p-error carve-overtime">{t('carve.overtime')}</p> : null}

        {sub === 'line' && allAttempted ? (
          <p className="p-confirm__note">{failedCount ? t('carve.lineSomeFailed') : t('carve.lineAllDone')}</p>
        ) : null}

        <div className="carve-foot">
          <p className="carve-tip" role="status" aria-live="polite">
            {tip || ''}
          </p>
          <button
            type="button"
            className={`p-btn p-btn--ghost p-btn--sm${resetArm ? ' is-arming' : ''}`}
            onClick={onReset}
          >
            {resetArm ? t('carve.resetConfirm') : t('carve.reset')}
          </button>
        </div>
      </div>
    </section>
  )
}
