import { useEffect, useRef } from 'react'
import { useLang } from '../../i18n/LangContext.jsx'
import { MOTIFS, STEP_NOS, TRANSITION_DURATION } from '../../config/transitions.js'
import Motif from './Motif.jsx'

// 全站模块转场（design.md 3.4.7，v2.15）
// 首页出发 = 金鱼木版水印；模块之间按目标模块播专属图案（鱼尾 / 宝相花 / 丹顶鹤 / 朱文印 / 墨竹朱印）。
// 共用同一套 5.75 秒骨架：色版依次晕染 → 落定 → 4.56 s 收框 → 4.86–5.72 s 蒙层自收束圆心径向晕开；
// 顶部朱砂进度线同步走完。点击任意处或 Esc / Enter / 空格可跳过；
// 减少动效（.gf--calm）保留完整时间线，仅弱化位移与缩放。
export default function TransitionOverlay({ motif = 'goldfish', reduced = false, onDone }) {
  const { t } = useLang()
  const meta = MOTIFS[motif] || MOTIFS.goldfish
  const doneRef = useRef(false)
  const onDoneRef = useRef(onDone)
  onDoneRef.current = onDone

  const finish = () => {
    if (doneRef.current) return
    doneRef.current = true
    onDoneRef.current?.()
  }

  useEffect(() => {
    const timer = setTimeout(finish, TRANSITION_DURATION)
    const onKey = (e) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        finish()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('keydown', onKey)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div
      className={`gf tr tr--${meta.id}${reduced ? ' gf--calm' : ''}`}
      style={{ '--tr-origin': meta.origin }}
      onPointerDown={finish}
      aria-hidden="true"
    >
      <div className="gf__progress">
        <span className="gf__progress-fill" />
      </div>

      <div className="gf__frame">
        <p className="gf__kicker">
          <span>{t(meta.kicker)}</span>
          <span className="gf__kicker-dot">·</span>
          <span>{t(meta.title)}</span>
        </p>

        <div className={`gf__sheet tr-sheet tr-sheet--${meta.id}`}>
          <Motif motif={meta.id} />
        </div>

        <ol className="gf__plates">
          {meta.steps.map((key, i) => (
            <li key={key} className={`gf__plate gf__plate--s${i + 1}`}>
              <span className="gf__plate-no">{t(STEP_NOS[i])}</span>
              <span className="gf__plate-label">{t(key)}</span>
            </li>
          ))}
        </ol>
      </div>

      <p className="gf__hint">{t('transition.skip')}</p>
    </div>
  )
}
