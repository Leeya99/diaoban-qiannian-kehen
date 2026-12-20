import { useCallback, useEffect, useRef, useState } from 'react'
import PageHead from '../components/PageHead.jsx'
import StepTutorial from '../components/practice/StepTutorial.jsx'
import MaterialStep from '../components/practice/MaterialStep.jsx'
import DraftStep from '../components/practice/DraftStep.jsx'
import CarveStep from '../components/practice/CarveStep.jsx'
import PrintStep from '../components/practice/PrintStep.jsx'
import ResultStep from '../components/practice/ResultStep.jsx'
import { useWork } from '../context/WorkContext.jsx'
import { useLang } from '../i18n/LangContext.jsx'
import { isTutorialRead, markTutorialRead } from '../utils/tutorial.js'

const STEPS = [
  { id: 'material', key: 'practice.step.material' },
  { id: 'draft', key: 'practice.step.draft' },
  { id: 'carve', key: 'practice.step.carve' },
  { id: 'print', key: 'practice.step.print' },
  { id: 'result', key: 'practice.step.result' },
]
const STEP_NO = {
  zh: ['壹', '贰', '叁', '肆', '伍'],
  en: ['I', 'II', 'III', 'IV', 'V'],
}
// step-7：五步全部接入；成果页是展示页，不弹操作引导
const IMPLEMENTED = ['material', 'draft', 'carve', 'print', 'result']
const TUT_STEPS = ['material', 'draft', 'carve', 'print']

export default function Practice() {
  const { t, lang } = useLang()
  const { state, dispatch, persistOk, restored } = useWork()
  const [tut, setTut] = useState(null)
  const [resetArm, setResetArm] = useState(false)
  const resetTimer = useRef(null)

  // 每个工序首次进入自动弹出图文引导（成果页除外）
  useEffect(() => {
    const s = state.step
    if (TUT_STEPS.includes(s) && !isTutorialRead(s)) setTut(s)
  }, [state.step])

  useEffect(
    () => () => {
      if (resetTimer.current) window.clearTimeout(resetTimer.current)
    },
    []
  )

  const closeTutorial = useCallback(() => {
    if (tut) markTutorialRead(tut)
    setTut(null)
  }, [tut])

  const doneMap = {
    material: !!state.material,
    draft: !!state.draft,
    carve: !!state.carve,
    print: !!state.print,
    result: false,
  }

  const resetAll = () => {
    if (!resetArm) {
      setResetArm(true)
      if (resetTimer.current) window.clearTimeout(resetTimer.current)
      resetTimer.current = window.setTimeout(() => setResetArm(false), 3200)
      return
    }
    if (resetTimer.current) window.clearTimeout(resetTimer.current)
    setResetArm(false)
    dispatch({ type: 'RESET_ALL' })
  }

  return (
    <section className="practice-app" aria-labelledby="practice-title">
      <PageHead
        titleId="practice-title"
        kicker="practice.kicker"
        title="practice.title"
        lead="practice.lead"
      />

      <p className="practice-hint">{t('practice.hint')}</p>

      {/* —— 工序条 —— */}
      <nav className="practice-steps" aria-label={t('practice.stepperAria')}>
        <ol className="practice-step-list">
          {STEPS.map((s, i) => {
            const done = doneMap[s.id]
            const current = state.step === s.id && !done
            const status = done ? 'done' : current ? 'current' : 'locked'
            const label =
              status === 'done'
                ? t('practice.step.done')
                : status === 'current'
                  ? t('practice.step.current')
                  : t('practice.step.locked')
            return (
              <li key={s.id} className={`practice-step is-${status}`} title={label}>
                <span className="practice-step__no" aria-hidden="true">
                  {done ? '✓' : STEP_NO[lang === 'en' ? 'en' : 'zh'][i]}
                </span>
                <span className="practice-step__name">{t(s.key)}</span>
                <span className="visually-hidden">{label}</span>
              </li>
            )
          })}
        </ol>
        <button
          type="button"
          className={`p-btn p-btn--ghost p-btn--sm practice-reset${resetArm ? ' is-arming' : ''}`}
          onClick={resetAll}
        >
          {resetArm ? t('practice.resetAllConfirm') : t('practice.resetAll')}
        </button>
      </nav>
      <div className="practice-subbar">
        <p className="practice-session">
          {restored && state.step !== 'material'
            ? t('practice.restoredNote').replace('{step}', t(`practice.step.${state.step}`))
            : t('practice.sessionNote')}
        </p>
        {TUT_STEPS.includes(state.step) ? (
          <button type="button" className="p-btn p-btn--ghost p-btn--sm" onClick={() => setTut(state.step)}>
            {t('practice.tutOpen')}
          </button>
        ) : null}
      </div>

      {!persistOk ? (
        <p className="p-error practice-persist-warn" role="status">
          {t('practice.noPersist')}
        </p>
      ) : null}

      {/* —— 当前工序 —— */}
      <div className="practice-stage is-active" key={state.step}>
        {state.step === 'material' ? <MaterialStep /> : null}
        {state.step === 'draft' ? <DraftStep /> : null}
        {state.step === 'carve' ? <CarveStep /> : null}
        {state.step === 'print' ? <PrintStep /> : null}
        {state.step === 'result' ? <ResultStep /> : null}
      </div>

      <StepTutorial step={tut} onClose={closeTutorial} />
    </section>
  )
}
