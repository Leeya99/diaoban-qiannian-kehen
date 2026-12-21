import { useEffect, useState } from 'react'
import { getMotionPref, subscribeMotion, syncMotionAttr } from './motionPref.js'

// 是否按「减少动态效果」降级：系统偏好为 reduce 且用户没有在站内主动选择完整动效
const isReduced = () =>
  getMotionPref() !== 'full' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

// v2.18：系统偏好变化或站内「播放完整墨晕」切换后，各页通过 subscribeMotion 立即同步
export function useReducedMotion() {
  const [reduced, setReduced] = useState(() => typeof window !== 'undefined' && isReduced())

  useEffect(() => {
    syncMotionAttr()
    const sync = () => setReduced(isReduced())
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    mq?.addEventListener?.('change', sync)
    const unsub = subscribeMotion(sync)
    sync()
    return () => {
      mq?.removeEventListener?.('change', sync)
      unsub()
    }
  }, [])

  return reduced
}
