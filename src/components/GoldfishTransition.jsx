import { useEffect, useRef } from 'react'
import { useLang } from '../i18n/LangContext.jsx'
import { asset } from '../utils/asset.js'

// 金鱼木版水印转场（design.md 3.4.7）
// 鱼图为 AI 生成的国画写意金鱼（墨色鱼身、朱砂鱼头、赭墨长尾，朝左游）。
// 作为进入四卷时的"进度条"：约 5.75 秒——
//   淡墨起稿 → 赭石染尾 → 朱砂自鱼头缓缓晕染整条鱼（全鱼染红）→ 落回成品（墨身、朱头、赭尾）
//   → 蒙层自中心晕开、软边外扩，露出下一页；顶部一条朱砂进度线同步走完。
// 点击任意处或按 Esc 可随时跳过。
// 减少动态效果时：保留完整的进度与染红时间线（约 5.75 秒），仅弱化动效——
// 卡片不做缩放入场、改纯淡入，其余晕染节奏不变。

const DURATION = 5750 // 约 5.75 秒（含末段晕开）

// 四层色版：墨版、赭石版、朱砂版，外加一层"整鱼朱砂染版"（只用于染红阶段，随后淡出）
const LAYERS = [
  { key: 'ink', src: '/images/transition/goldfish-ink.webp' },
  { key: 'ochre', src: '/images/transition/goldfish-ochre.webp' },
  { key: 'zhu', src: '/images/transition/goldfish-zhu.webp' },
  { key: 'dye', src: '/images/transition/goldfish-dye.webp' },
]

export default function GoldfishTransition({ reduced = false, onDone }) {
  const { t } = useLang()
  const doneRef = useRef(false)
  const onDoneRef = useRef(onDone)
  onDoneRef.current = onDone

  useEffect(() => {
    const finish = () => {
      if (doneRef.current) return
      doneRef.current = true
      onDoneRef.current?.()
    }
    const timer = setTimeout(finish, DURATION)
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
  }, [])

  const finish = () => {
    if (doneRef.current) return
    doneRef.current = true
    onDoneRef.current?.()
  }

  const plates = [
    { key: 'ink', no: t('transition.plate.inkNo'), label: t('transition.plate.ink') },
    { key: 'ochre', no: t('transition.plate.ochreNo'), label: t('transition.plate.ochre') },
    { key: 'zhu', no: t('transition.plate.zhuNo'), label: t('transition.plate.zhu') },
  ]

  return (
    <div
      className={`gf${reduced ? ' gf--calm' : ''}`}
      onPointerDown={finish}
      aria-hidden="true"
    >
      <div className="gf__progress">
        <span className="gf__progress-fill" />
      </div>

      <div className="gf__frame">
        <p className="gf__kicker">
          <span>{t('transition.kicker')}</span>
          <span className="gf__kicker-dot">·</span>
          <span>{t('transition.title')}</span>
        </p>

        <div className="gf__sheet">
          {LAYERS.map((p) => (
            <div key={p.key} className={`gf__layer gf__layer--${p.key}`}>
              <img className="gf__img" src={asset(p.src)} alt="" draggable="false" />
            </div>
          ))}
        </div>

        <ol className="gf__plates">
          {plates.map((p) => (
            <li key={p.key} className={`gf__plate gf__plate--${p.key}`}>
              <span className="gf__plate-no">{p.no}</span>
              <span className="gf__plate-label">{p.label}</span>
            </li>
          ))}
        </ol>
      </div>

      <p className="gf__hint">{t('transition.skip')}</p>
    </div>
  )
}
