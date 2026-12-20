import { useEffect, useRef } from 'react'
import { useLang } from '../../i18n/LangContext.jsx'

function TutArt({ step }) {
  if (step === 'material') {
    return (
      <svg viewBox="0 0 140 90" aria-hidden="true" focusable="false">
        <rect x="14" y="36" width="112" height="30" rx="12" fill="#d9b98c" stroke="#7a5638" strokeWidth="2" />
        <path d="M24 46 h92 M24 54 h92" stroke="#a8794a" strokeWidth="2" strokeLinecap="round" opacity="0.6" />
        <g transform="translate(72 16)">
          <rect x="0" y="12" width="34" height="14" rx="4" fill="#8b5e3b" stroke="#4a3018" strokeWidth="1.5" />
          <path d="M20 2 L27 2 L24 14 L17 14 Z" fill="#b9b4a8" stroke="#4a4034" strokeWidth="1.2" />
        </g>
        <path d="M36 78 q 10 -10 20 -2 q 6 5 -3 6" fill="none" stroke="#c9a06b" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
    )
  }
  if (step === 'draft') {
    return (
      <svg viewBox="0 0 140 90" aria-hidden="true" focusable="false">
        <g transform="rotate(-3 70 45)">
          <rect x="34" y="8" width="62" height="74" rx="2" fill="#f8f1e2" stroke="#bfa98a" strokeWidth="1.6" />
          <path d="M44 18 h42" stroke="#d8c6a6" strokeWidth="1.2" strokeLinecap="round" />
          <g transform="translate(130 0) scale(-1 1)">
            <text x="65" y="58" textAnchor="middle" fontSize="32" fill="#2e2216" fontFamily="serif">
              字
            </text>
          </g>
        </g>
        <path d="M102 45 h22 M118 37 l8 8 l-8 8" fill="none" stroke="#a83a2c" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    )
  }
  if (step === 'print') {
    return (
      <svg viewBox="0 0 140 90" aria-hidden="true" focusable="false">
        <rect x="18" y="12" width="104" height="64" rx="3" fill="#c79d6d" stroke="#6b4a2c" strokeWidth="2" />
        <rect x="30" y="20" width="80" height="48" fill="rgba(34,18,8,0.26)" />
        <g fill="#f3e1bd" fontFamily="serif" fontSize="24" textAnchor="middle">
          <text x="56" y="52">印</text>
          <text x="84" y="52">刷</text>
        </g>
        <rect x="58" y="24" width="62" height="46" rx="2" fill="#f6efdf" stroke="#bfa98a" strokeWidth="1.4" opacity="0.92" />
        <path d="M70 34 h38 M70 42 h38 M70 50 h30 M70 58 h34" stroke="#3a342c" strokeWidth="1.6" strokeLinecap="round" opacity="0.55" />
        <path d="M104 10 L118 4" stroke="#a83a2c" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M106 16 q 8 -8 4 -12" fill="none" stroke="#a83a2c" strokeWidth="1.6" strokeLinecap="round" />
        <circle cx="46" cy="70" r="7" fill="#7a5638" opacity="0.85" />
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 140 90" aria-hidden="true" focusable="false">
      <rect x="16" y="14" width="108" height="62" rx="5" fill="#d9b98c" stroke="#6b4a2c" strokeWidth="2" />
      <rect x="30" y="24" width="80" height="42" fill="none" stroke="#3a2a1a" strokeWidth="1.6" strokeDasharray="4 3" />
      <text x="70" y="57" textAnchor="middle" fontSize="26" fill="#f3e1bd" stroke="#4a2e12" strokeWidth="0.8" fontFamily="serif">
        刻
      </text>
      <path d="M42 76 L98 10" stroke="#a83a2c" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="42" cy="76" r="3" fill="#a83a2c" />
    </svg>
  )
}

// 使用教程弹层（S2）：每个工序首次进入自动弹出，图文说明要点，可跳过
export default function StepTutorial({ step, onClose }) {
  const { t } = useLang()
  const startRef = useRef(null)
  const open = !!step

  useEffect(() => {
    if (!open) return undefined
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    const id = window.setTimeout(() => startRef.current?.focus(), 30)
    return () => {
      window.clearTimeout(id)
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [open, onClose])

  if (!open) return null
  const count = step === 'carve' || step === 'print' ? 4 : 3
  const points = Array.from({ length: count }, (_, i) => t(`tut.${step}.p${i + 1}`))

  return (
    <div className="tut-layer" role="dialog" aria-modal="true" aria-labelledby="tut-title">
      <div className="tut-backdrop" onClick={onClose} aria-hidden="true" />
      <div className="tut-panel">
        <button type="button" className="tut-close" onClick={onClose} aria-label={t('practice.tutClose')}>
          ×
        </button>
        <div className="tut-art">
          <TutArt step={step} />
        </div>
        <h2 id="tut-title" className="tut-title">
          {t(`tut.${step}.title`)}
        </h2>
        <ol className="tut-list">
          {points.map((p, i) => (
            <li key={i}>
              <span className="tut-list__no" aria-hidden="true">
                {i + 1}
              </span>
              <p>{p}</p>
            </li>
          ))}
        </ol>
        <div className="tut-actions">
          <button type="button" className="p-btn p-btn--ghost p-btn--sm" onClick={onClose}>
            {t('practice.tutSkip')}
          </button>
          <button type="button" className="p-btn" ref={startRef} onClick={onClose}>
            {t('practice.tutStart')}
          </button>
        </div>
      </div>
    </div>
  )
}
