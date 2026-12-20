import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

const FOCUSABLE = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',')

// 通用侧滑面板（design.md 第四节 L3）：
// 桌面右侧滑出，手机底部上滑；Esc / 点遮罩 / 关闭按钮均可关闭。
// 焦点管理的最小实现：打开时焦点进入面板并限制在面板内，关闭后回到触发元素；
// 打开期间锁定页面滚动，卸载时（如跨页跳转）恢复。
export default function SlidePanel({ open, onClose, titleId = 'slide-panel-title', closeLabel, size = 'default', children }) {
  const [mounted, setMounted] = useState(open)
  const [shown, setShown] = useState(false)
  const panelRef = useRef(null)
  const restoreRef = useRef(null)
  // 退场动画期间 children 已变为 null，保留最后一次内容，避免面板收拢时突然空白
  const lastChildren = useRef(children)
  if (open) lastChildren.current = children

  // 挂载 / 退场
  useEffect(() => {
    if (open) {
      restoreRef.current = document.activeElement
      setMounted(true)
      const raf = requestAnimationFrame(() => setShown(true))
      return () => cancelAnimationFrame(raf)
    }
    setShown(false)
    const timer = setTimeout(() => setMounted(false), 380)
    return () => clearTimeout(timer)
  }, [open])

  // 焦点进入面板；关闭后归还给触发元素
  useEffect(() => {
    if (open) {
      if (!mounted) return undefined
      const raf = requestAnimationFrame(() => panelRef.current?.focus())
      return () => cancelAnimationFrame(raf)
    }
    const el = restoreRef.current
    if (el && typeof el.focus === 'function' && el.isConnected) el.focus({ preventScroll: true })
    restoreRef.current = null
    return undefined
  }, [open, mounted])

  // 滚轮锁定 + Esc + Tab 焦点陷阱
  useEffect(() => {
    if (!open) return undefined
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        onClose()
        return
      }
      if (e.key !== 'Tab') return
      const panel = panelRef.current
      if (!panel) return
      const nodes = Array.from(panel.querySelectorAll(FOCUSABLE)).filter((n) => n.getClientRects().length > 0)
      if (!nodes.length) {
        e.preventDefault()
        panel.focus()
        return
      }
      const first = nodes[0]
      const last = nodes[nodes.length - 1]
      const active = document.activeElement
      if (e.shiftKey) {
        if (active === first || active === panel || !panel.contains(active)) {
          e.preventDefault()
          last.focus()
        }
      } else if (active === last || !panel.contains(active)) {
        e.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = prevOverflow
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open, onClose])

  if (!mounted) return null
  const content = open ? children : lastChildren.current
  const visible = shown && open

  return createPortal(
    <div className={`slide-panel-layer${visible ? ' is-open' : ''}`}>
      <div className="slide-panel__overlay" aria-hidden="true" onClick={onClose} />
      <aside
        ref={panelRef}
        className={`slide-panel slide-panel--${size}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
      >
        <button type="button" className="slide-panel__close" onClick={onClose} aria-label={closeLabel}>
          <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" aria-hidden="true" focusable="false">
            <path d="M2.5 2.5 L13.5 13.5 M13.5 2.5 L2.5 13.5" />
          </svg>
        </button>
        <div className="slide-panel__body">{content}</div>
      </aside>
    </div>,
    document.body
  )
}
