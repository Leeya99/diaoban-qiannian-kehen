import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { DRAFT_FONTS } from '../../data/draft.js'
import { WOOD_BY_ID } from '../../data/woods.js'
import { useWork } from '../../context/WorkContext.jsx'
import { pick, useLang } from '../../i18n/LangContext.jsx'
import { buildLayout } from '../../utils/carveLayout.js'
import { percent } from '../../utils/scoring.js'
import { canvasToPngBlob, PRINT_EXPORT_WIDTH, PRINT_SHEET, renderPrint } from '../../utils/printComposite.js'
import { aiConfig, buildCommentPayload, requestComment } from '../../utils/aiComment.js'

// 成果页（design.md 6.5 / 8.1，step-7 / step-8）
// 印品展示（合成自刻版与印刷质量）+ 四项评分 SVG 雷达图 + 总分与等级 + 导出 PNG
// + 请师傅点评（POST /api/comment → 成功则记入存档并缓存；失败静默降级为内置文案；纯静态部署按钮置灰）+ 重新刻一版

const WEB_FAMILY = Object.fromEntries(DRAFT_FONTS.filter((f) => f.webFamily).map((f) => [f.id, f.webFamily]))
const AXES = ['material', 'draft', 'carve', 'print']
const GRADES = ['novice', 'starter', 'skilled', 'artisan', 'master']
const EXPORT_FOOTER = 196

// 雷达图几何（300×280 视口，四轴在上 / 右 / 下 / 左）
const RC = { x: 150, y: 138, r: 84 }
function axisPoint(i, ratio) {
  const a = -Math.PI / 2 + (i * Math.PI) / 2
  return [RC.x + Math.cos(a) * RC.r * ratio, RC.y + Math.sin(a) * RC.r * ratio]
}
function polyPoints(ratios) {
  return ratios.map((v, i) => axisPoint(i, v).map((n) => Math.round(n * 10) / 10).join(',')).join(' ')
}

export default function ResultStep() {
  const { t, lang } = useLang()
  const { state, dispatch, persistOk } = useWork()
  const { material, draft, carve, print, total, grade } = state
  const printRef = useRef(null)
  const [fontReady, setFontReady] = useState(false)
  const [commentOpen, setCommentOpen] = useState(false)
  const [commentBusy, setCommentBusy] = useState(false)
  const [commentFailed, setCommentFailed] = useState(false)
  const [exportState, setExportState] = useState('idle') // idle | busy | ok | fail
  const ai = useMemo(() => aiConfig(), [])
  // 同一语言下已取得的 AI 点评才缓存复用（不重复消耗额度）；兜底文案不入存档，下次点开可再请教
  const cachedComment = state.comment && state.comment.lang === lang ? state.comment : null
  const hasAiComment = !!(cachedComment && !cachedComment.fallback)
  const commentDisabled = !ai.enabled && !hasAiComment
  const [resetArm, setResetArm] = useState(false)
  const resetTimer = useRef(null)

  const missing = useMemo(() => {
    if (!material) return 'material'
    if (!draft) return 'draft'
    if (!carve) return 'carve'
    if (!print) return 'print'
    return null
  }, [material, draft, carve, print])

  const layout = useMemo(
    () => (draft ? buildLayout(draft.text || '雕版印刷', draft.font || 'song') : null),
    [draft]
  )
  const wood = material ? WOOD_BY_ID[material.wood] || null : null

  // 字体（行书 / 草书等）就绪后再画印品，避免印品上的字掉回回退字体
  useEffect(() => {
    if (missing) return undefined
    let cancelled = false
    const family = draft ? WEB_FAMILY[draft.font] : null
    if (family && typeof document !== 'undefined' && document.fonts?.load) {
      const load = document.fonts.load(`400 100px "${family}"`, draft.text || '').catch(() => [])
      const timeout = new Promise((resolve) => {
        window.setTimeout(resolve, 2500)
      })
      Promise.race([load, timeout]).then(() => {
        if (!cancelled) setFontReady(true)
      })
    } else {
      setFontReady(true)
    }
    return () => {
      cancelled = true
    }
  }, [missing, draft])

  // 画印品
  useEffect(() => {
    if (missing || !fontReady || !layout) return
    renderPrint(printRef.current, { layout, carve, print, width: 1320 })
  }, [missing, fontReady, layout, carve, print])

  useEffect(
    () => () => {
      if (resetTimer.current) window.clearTimeout(resetTimer.current)
    },
    []
  )

  const scores = {
    material: material?.score ?? 0,
    draft: draft?.score ?? 0,
    carve: carve?.score ?? 0,
    print: print?.score ?? 0,
  }
  const ratios = AXES.map((k) => Math.max(0, Math.min(100, scores[k])) / 100)
  const radarLabel =
    `${t('result.radarAlt')}: ` + AXES.map((k) => `${t(`practice.step.${k}`)} ${scores[k]}`).join('，')

  const onReset = () => {
    if (!resetArm) {
      setResetArm(true)
      if (resetTimer.current) window.clearTimeout(resetTimer.current)
      resetTimer.current = window.setTimeout(() => setResetArm(false), 3600)
      return
    }
    if (resetTimer.current) window.clearTimeout(resetTimer.current)
    setResetArm(false)
    dispatch({ type: 'RESET_ALL' })
  }

  // 请师傅点评：已缓存则只展开；否则请求 /api/comment，失败静默降级为内置文案（不弹错、不阻断）
  const onAskMaster = useCallback(async () => {
    if (commentDisabled) return
    if (commentOpen) {
      setCommentOpen(false)
      return
    }
    setCommentOpen(true)
    if (cachedComment && !cachedComment.fallback) {
      setCommentFailed(false)
      return
    }
    if (commentBusy || !ai.enabled) return
    const payload = buildCommentPayload(state, lang)
    if (!payload) {
      setCommentFailed(true)
      return
    }
    setCommentBusy(true)
    setCommentFailed(false)
    try {
      const { comment } = await requestComment(payload, { config: ai })
      dispatch({ type: 'SET_COMMENT', payload: { lang, text: comment, fallback: false } })
      setCommentFailed(false)
    } catch {
      setCommentFailed(true)
    } finally {
      setCommentBusy(false)
    }
  }, [commentDisabled, commentOpen, cachedComment, commentBusy, ai, state, lang, dispatch])

  const onExport = useCallback(async () => {
    if (exportState === 'busy') return
    setExportState('busy')
    let blob = null
    let url = null
    try {
      const W = PRINT_EXPORT_WIDTH
      const PH = Math.round((W * PRINT_SHEET.h) / PRINT_SHEET.w)
      const out = document.createElement('canvas')
      out.width = W
      out.height = PH + EXPORT_FOOTER
      const ctx = out.getContext('2d')
      if (!ctx) throw new Error('no-ctx')
      // 底：宣纸底色
      ctx.fillStyle = '#efe5d1'
      ctx.fillRect(0, 0, out.width, out.height)
      // 印品
      const tmp = document.createElement('canvas')
      if (!renderPrint(tmp, { layout, carve, print, width: W })) throw new Error('render-fail')
      ctx.drawImage(tmp, 0, 0)
      // 页脚：总分 / 等级 / 四项分数（V6：导出图里看得到自己的字、印品肌理与分数）
      const fy = PH + 58
      ctx.fillStyle = '#1a1714'
      ctx.textBaseline = 'middle'
      ctx.font = '400 56px "Ma Shan Zheng", "LXGW WenKai Screen", Kaiti, serif'
      ctx.fillText(`${total}`, 96, fy)
      const numW = ctx.measureText(`${total}`).width
      ctx.font = '400 40px "LXGW WenKai Screen", Kaiti, serif'
      ctx.fillText(`· ${t(`result.grade.${grade}`)}`, 96 + numW + 26, fy + 2)
      ctx.fillStyle = 'rgba(58,52,44,0.86)'
      ctx.font = '400 30px "LXGW WenKai Screen", Kaiti, serif'
      const items = AXES.map((k) => `${t(`practice.step.${k}`)} ${scores[k]}`).join('   ·   ')
      ctx.fillText(items, 96, fy + 78)
      ctx.fillStyle = 'rgba(107,97,85,0.85)'
      ctx.font = '400 22px "LXGW WenKai Screen", Kaiti, serif'
      ctx.fillText(t('result.exportFooter'), out.width - 96 - ctx.measureText(t('result.exportFooter')).width, fy + 80)
      // 朱印小点
      ctx.fillStyle = '#a83a2c'
      ctx.beginPath()
      ctx.arc(60, fy + 2, 9, 0, Math.PI * 2)
      ctx.fill()

      blob = await canvasToPngBlob(out)
      if (!blob) {
        setExportState('fail')
        return
      }
      url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'diaoban-print.png'
      document.body.appendChild(a)
      a.click()
      a.remove()
      setExportState('ok')
      window.setTimeout(() => setExportState('idle'), 3600)
    } catch {
      setExportState('fail')
    } finally {
      if (url) window.setTimeout(() => URL.revokeObjectURL(url), 4000)
    }
  }, [exportState, layout, carve, print, total, grade, scores, t])

  if (missing) {
    return (
      <section className="p-step result" aria-labelledby="result-title">
        <header className="p-step__head">
          <p className="p-step__kicker">{t('result.kicker')}</p>
          <h2 id="result-title" className="p-step__title">
            {t('result.missingTitle')}
          </h2>
          <p className="p-step__lead">{t('result.missingLead').replace('{step}', t(`practice.step.${missing}`))}</p>
        </header>
        <div className="result-missing">
          <button
            type="button"
            className="p-btn"
            onClick={() => dispatch({ type: 'RESET_STEP', step: missing })}
          >
            {t('result.missingBack').replace('{step}', t(`practice.step.${missing}`))}
          </button>
        </div>
      </section>
    )
  }

  const draftFontName = t(`draft.font.${draft.font || 'song'}`)
  const printTearText = print.tear ? t('result.print.torn') : t('result.print.steady')

  return (
    <section className="p-step result" aria-labelledby="result-title">
      <header className="p-step__head">
        <p className="p-step__kicker">{t('result.kicker')}</p>
        <h2 id="result-title" className="p-step__title">
          {t('result.title')}
        </h2>
        <p className="p-step__lead">{t('result.lead')}</p>
      </header>

      {!persistOk ? (
        <p className="p-error result-warn" role="status">
          {t('practice.noPersist')}
        </p>
      ) : null}

      <div className="result-layout">
        {/* —— 印品 —— */}
        <figure className="result-print-wrap">
          <div className="result-print__frame">
            <canvas ref={printRef} className="result-print" role="img" aria-label={t('result.printAria')} />
          </div>
          <figcaption className="result-print__cap">
            <span className="result-print__title">
              {draft.text} · {t('result.by')} {wood ? pick(wood.name, lang) : ''} · {draftFontName}
            </span>
            <span className="result-print__sub">{t('result.printHint')}</span>
          </figcaption>
        </figure>

        {/* —— 总分 + 雷达图 —— */}
        <div className="result-score-col">
          <div className="result-total">
            <p className="result-total__label">{t('result.totalLabel')}</p>
            <p className="result-total__num">
              <strong>{total ?? '—'}</strong>
              <span>/ 100</span>
            </p>
            <p className="result-total__grade">
              <span className={`result-grade result-grade--${grade}`}>{t(`result.grade.${grade}`)}</span>
            </p>
            <p className="result-total__desc">{t(`result.gradeDesc.${grade}`)}</p>
            <ul className="result-scale" aria-hidden="true">
              {GRADES.map((g) => (
                <li key={g} className={g === grade ? 'is-on' : ''}>
                  {t(`result.grade.${g}`)}
                </li>
              ))}
            </ul>
          </div>

          <figure className="result-radar">
            <svg viewBox="0 0 300 280" role="img" aria-label={radarLabel}>
              {[0.25, 0.5, 0.75, 1].map((ring) => (
                <polygon
                  key={ring}
                  className="radar__grid"
                  points={polyPoints([ring, ring, ring, ring])}
                />
              ))}
              {[0, 1, 2, 3].map((i) => {
                const [x, y] = axisPoint(i, 1)
                return <line key={i} className="radar__axis" x1={RC.x} y1={RC.y} x2={x} y2={y} />
              })}
              <polygon className="radar__area" points={polyPoints(ratios)} />
              {ratios.map((r, i) => {
                const [x, y] = axisPoint(i, r)
                return <circle key={i} className="radar__dot" cx={x} cy={y} r={4} />
              })}
              <text className="radar__label" x={RC.x} y={26} textAnchor="middle">
                {t('practice.step.material')}
              </text>
              <text className="radar__label" x={296} y={RC.y + 4} textAnchor="end">
                {t('practice.step.draft')}
              </text>
              <text className="radar__label" x={RC.x} y={272} textAnchor="middle">
                {t('practice.step.carve')}
              </text>
              <text className="radar__label" x={4} y={RC.y + 4} textAnchor="start">
                {t('practice.step.print')}
              </text>
            </svg>
            <figcaption className="visually-hidden">{radarLabel}</figcaption>
          </figure>
        </div>
      </div>

      {/* —— 四项分项 —— */}
      <ul className="result-items">
        <li className="result-item">
          <p className="result-item__head">
            <span>{t('practice.step.material')}</span>
            <strong>{scores.material}</strong>
          </p>
          <p className="result-item__desc">
            {wood ? pick(wood.name, lang) : '—'} · {material.dried ? t('practice.summary.driedYes') : t('practice.summary.driedNo')}
          </p>
        </li>
        <li className="result-item">
          <p className="result-item__head">
            <span>{t('practice.step.draft')}</span>
            <strong>{scores.draft}</strong>
          </p>
          <p className="result-item__desc">
            {draft.text} · {draftFontName}
          </p>
        </li>
        <li className="result-item">
          <p className="result-item__head">
            <span>{t('practice.step.carve')}</span>
            <strong>{scores.carve}</strong>
          </p>
          <p className="result-item__desc">
            {t('result.print.clean')} {percent(carve.cleanRate)}% · {t('result.print.damage')} {percent(carve.damageRate)}%
          </p>
        </li>
        <li className="result-item">
          <p className="result-item__head">
            <span>{t('practice.step.print')}</span>
            <strong>{scores.print}</strong>
          </p>
          <p className="result-item__desc">
            {t('print.metric.even')} {percent(print.evenness)}% · {t('print.metric.rubs')} {print.rubs} · {printTearText}
          </p>
        </li>
      </ul>

      {/* —— 按钮 —— */}
      <div className="result-actions">
        <button
          type="button"
          className="p-btn p-btn--outline"
          onClick={onAskMaster}
          disabled={commentDisabled || commentBusy}
          aria-expanded={commentOpen}
          title={commentDisabled ? t('result.commentOffline') : undefined}
        >
          {commentOpen && !commentBusy ? t('result.commentBtnClose') : t('result.commentBtn')}
        </button>
        <button type="button" className="p-btn" onClick={onExport} disabled={exportState === 'busy'}>
          {exportState === 'busy' ? t('result.exporting') : t('result.exportBtn')}
        </button>
        <button type="button" className={`p-btn p-btn--ghost${resetArm ? ' is-arming' : ''}`} onClick={onReset}>
          {resetArm ? t('result.resetConfirm') : t('result.reset')}
        </button>
      </div>

      {exportState === 'ok' ? (
        <p className="result-note" role="status">
          {t('result.exportOk')}
        </p>
      ) : null}
      {exportState === 'fail' ? (
        <p className="p-error result-note" role="alert">
          {t('result.exportFail')}
        </p>
      ) : null}

      {commentDisabled ? (
        <p className="result-note result-comment__offline">{t('result.commentOffline')}</p>
      ) : null}

      {commentOpen ? (
        <div className="result-comment" role="note" aria-live="polite">
          <p className="result-comment__title">
            <span>{t('result.commentTitle')}</span>
            {hasAiComment ? <span className="result-comment__badge">{t('result.commentAiTag')}</span> : null}
          </p>
          {commentBusy ? (
            <p className="result-comment__body result-comment__body--busy">{t('result.commentBusy')}</p>
          ) : hasAiComment || commentFailed || (cachedComment && cachedComment.fallback) ? (
            <>
              {hasAiComment ? null : <p className="result-comment__meta">{t('result.commentBusyNote')}</p>}
              <p className="result-comment__body">{cachedComment ? cachedComment.text : t('result.commentFallback')}</p>
            </>
          ) : (
            <p className="result-comment__body result-comment__body--busy">{t('result.commentBusy')}</p>
          )}
        </div>
      ) : null}

      {carve.assisted ? <p className="result-note">{t('carve.assistNote')}</p> : null}
    </section>
  )
}
