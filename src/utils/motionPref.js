// 动效偏好（v2.18）：
// auto（默认）= 跟随系统「减少动态效果 / 动画效果」；full = 用户主动选择播放完整动效
// （存 localStorage，站点各页共用；只影响本站，不改系统设置）
const KEY = 'diaoban.motion.v1'
const listeners = new Set()

export function getMotionPref() {
  try {
    return localStorage.getItem(KEY) === 'full' ? 'full' : 'auto'
  } catch {
    return 'auto'
  }
}

// 同步到 <html data-motion="full">，供 CSS 的 @media (prefers-reduced-motion) 降级规则让路
export function syncMotionAttr() {
  if (typeof document === 'undefined') return
  const root = document.documentElement
  if (getMotionPref() === 'full') root.setAttribute('data-motion', 'full')
  else root.removeAttribute('data-motion')
}

export function setMotionPref(v) {
  try {
    if (v === 'full') localStorage.setItem(KEY, 'full')
    else localStorage.removeItem(KEY)
  } catch {
    /* 无存储权限时仅本次会话按内存状态生效（下面仍会通知） */
  }
  syncMotionAttr()
  listeners.forEach((fn) => fn())
}

export function subscribeMotion(fn) {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

syncMotionAttr()
