import { useEffect, useRef, useState } from 'react'
import { useLang } from '../i18n/LangContext.jsx'

// 首页开场（v2.3）：整屏墨晕开场
// 序列（约 1.9 秒）：宣纸蒙版 → 墨滴自上方坠下 → 落点墨晕向四周散开、露出下面的背景画
// 可点「跳过开场」或按 Esc 立即结束；减少动态效果时由父组件直接不挂载本组件。
//
// 实现要点：canvas 盖在首屏背景画之上、题名文案之下；
// 用 destination-out 的径向渐变把「宣纸蒙版」按半径擦开，再沿洞口补一圈湿墨边。

const DURATION = 1900 // 总时长（ms）
const REVEAL_AT = 0.4 // 题名开始出墨（≈ 760ms，此时墨晕已盖过题名区）

const PAPER = '#f2eada' // 与 --paper-100 宣纸底色一致
const INK = '26, 23, 20'

const clamp01 = (v) => Math.max(0, Math.min(1, v))
const seg = (p, a, b) => clamp01((p - a) / (b - a))
const easeOut = (t) => 1 - Math.pow(1 - t, 3)
const easeIn = (t) => t * t * t

// 墨晕渐变的实心半径比例：0..SOLID 内全擦掉，SOLID..1 羽化到 0
const SOLID = 0.84

function draw(ctx, w, h, p) {
  if (w < 2 || h < 2) return
  ctx.clearRect(0, 0, w, h)

  // 宣纸蒙版（整屏）
  ctx.fillStyle = PAPER
  ctx.fillRect(0, 0, w, h)

  const narrow = w <= 960
  const cx = w * 0.5
  const cy = narrow ? h * 0.8 : h * 0.54
  const far = Math.hypot(Math.max(cx, w - cx), Math.max(cy, h - cy))
  const maxR = far / SOLID + 24 // 擦到 maxR 时四角也被完全擦净

  // 墨晕扩散
  const spread = easeOut(seg(p, 0.16, 0.92))
  const R = maxR * spread

  if (R > 0.5) {
    // ① destination-out：把宣纸蒙版擦出一个墨晕形的洞，露出下面的背景画
    //    三个稍微错位的圆叠出一点不规则边，不至于像圆规画的
    ctx.save()
    ctx.globalCompositeOperation = 'destination-out'
    const holes = [
      [cx, cy, R, 1],
      [cx + R * 0.1, cy - R * 0.07, R * 0.86, 0.82],
      [cx - R * 0.08, cy + R * 0.06, R * 0.9, 0.8],
      [cx + R * 0.02, cy + R * 0.11, R * 0.8, 0.72],
    ]
    for (const [hx, hy, hr, ha] of holes) {
      const g = ctx.createRadialGradient(hx, hy, hr * SOLID, hx, hy, hr)
      g.addColorStop(0, `rgba(0,0,0,${ha})`)
      g.addColorStop(0.7, `rgba(0,0,0,${ha})`)
      g.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.fillStyle = g
      ctx.beginPath()
      ctx.arc(hx, hy, hr, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.restore()

    // ② 湿墨边：沿洞口一圈墨色，随散开渐淡
    const edgeFade = 1 - seg(p, 0.55, 0.96)
    if (edgeFade > 0.01) {
      const a = 0.36 * edgeFade
      const g = ctx.createRadialGradient(cx, cy, R * 0.8, cx, cy, R * 1.04)
      g.addColorStop(0, `rgba(${INK}, 0)`)
      g.addColorStop(0.5, `rgba(${INK}, ${a * 0.25})`)
      g.addColorStop(0.8, `rgba(${INK}, ${a})`)
      g.addColorStop(0.93, `rgba(${INK}, ${a * 0.55})`)
      g.addColorStop(1, `rgba(${INK}, 0)`)
      ctx.fillStyle = g
      ctx.beginPath()
      ctx.arc(cx, cy, R * 1.04, 0, Math.PI * 2)
      ctx.fill()
    }
  }

  // ③ 落点残墨：墨滴撞上宣纸后的一小团墨，慢慢被晕开吞掉
  if (p >= 0.15 && p < 0.56) {
    const t = seg(p, 0.15, 0.56)
    const r = 9 + 30 * easeOut(t)
    const a = 0.42 * (1 - t)
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r)
    g.addColorStop(0, `rgba(${INK}, ${a})`)
    g.addColorStop(0.48, `rgba(${INK}, ${a * 0.5})`)
    g.addColorStop(1, `rgba(${INK}, 0)`)
    ctx.fillStyle = g
    ctx.beginPath()
    ctx.arc(cx, cy, r, 0, Math.PI * 2)
    ctx.fill()
  }

  // ④ 墨滴本体：从上方坠向落点，入纸一瞬淡去
  const fall = seg(p, 0, 0.17)
  if (fall > 0 && p < 0.3) {
    const t = easeIn(fall)
    const yNow = -30 + t * (cy + 30)
    const fade = 1 - seg(p, 0.17, 0.28)
    ctx.fillStyle = `rgba(${INK}, ${0.86 * fade * (0.35 + 0.65 * fall)})`
    ctx.beginPath()
    ctx.ellipse(cx, yNow, 3.8, 7.2 + (1 - fall) * 3.5, 0, 0, Math.PI * 2)
    ctx.fill()
  }
}

export default function OpeningBloom({ reduced = false, onReveal, onDone }) {
  const { t } = useLang()
  const hostRef = useRef(null)
  const canvasRef = useRef(null)
  const skipRef = useRef(null)
  const onRevealRef = useRef(onReveal)
  const onDoneRef = useRef(onDone)
  onRevealRef.current = onReveal
  onDoneRef.current = onDone
  const [running, setRunning] = useState(false)

  useEffect(() => {
    const host = hostRef.current
    const canvas = canvasRef.current

    // 减少动态效果：不播墨滴与墨晕，只留一层宣纸色蒙版轻柔淡出（约 0.7 秒）
    if (reduced) {
      let finished = false
      const finish = () => {
        if (finished) return
        finished = true
        onRevealRef.current?.()
        onDoneRef.current?.()
      }
      const revealTimer = setTimeout(() => onRevealRef.current?.(), 140)
      const doneTimer = setTimeout(finish, 720)
      const onKey = (e) => {
        if (e.key === 'Escape') {
          clearTimeout(revealTimer)
          clearTimeout(doneTimer)
          finish()
        }
      }
      window.addEventListener('keydown', onKey)
      return () => {
        clearTimeout(revealTimer)
        clearTimeout(doneTimer)
        window.removeEventListener('keydown', onKey)
      }
    }

    if (!host || !canvas) return undefined
    const ctx = canvas.getContext('2d')
    if (!ctx) {
      // 极旧浏览器无 Canvas：不播动画，直接露题名、撤蒙版
      onRevealRef.current?.()
      onDoneRef.current?.()
      return undefined
    }

    let raf = 0
    let ended = false
    let revealed = false
    let start = 0
    let progress = 0
    let w = 0
    let h = 0

    const sizeCanvas = () => {
      const rect = host.getBoundingClientRect()
      w = Math.max(1, Math.round(rect.width))
      h = Math.max(1, Math.round(rect.height))
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.max(1, Math.round(w * dpr))
      canvas.height = Math.max(1, Math.round(h * dpr))
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const paint = (p) => {
      if (!w || !h) return
      draw(ctx, w, h, p)
    }

    const reveal = () => {
      if (revealed) return
      revealed = true
      onRevealRef.current?.()
    }

    const finishNow = () => {
      if (ended) return
      ended = true
      if (raf) cancelAnimationFrame(raf)
      progress = 1
      reveal()
      setRunning(false)
      onDoneRef.current?.()
    }
    skipRef.current = finishNow

    sizeCanvas()
    setRunning(true)
    paint(0)

    const loop = (now) => {
      if (ended) return
      if (!start) start = now
      const t = Math.min(1, (now - start) / DURATION)
      progress = t
      if (t >= REVEAL_AT) reveal()
      paint(t)
      if (t >= 1) {
        ended = true
        setRunning(false)
        onDoneRef.current?.()
        return
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)

    const onKey = (e) => {
      if (e.key === 'Escape') finishNow()
    }
    window.addEventListener('keydown', onKey)

    const ro =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            sizeCanvas()
            paint(ended ? 1 : progress)
          })
        : null
    ro?.observe(host)

    return () => {
      ended = true
      cancelAnimationFrame(raf)
      window.removeEventListener('keydown', onKey)
      ro?.disconnect()
      skipRef.current = null
    }
  }, [reduced])

  if (reduced) {
    return (
      <div className="opening opening--calm" aria-hidden="true">
        <div className="opening__veil" />
      </div>
    )
  }

  return (
    <div className="opening" ref={hostRef}>
      <canvas ref={canvasRef} className="opening__canvas" aria-hidden="true" />
      {running ? (
        <button type="button" className="opening__skip" onClick={() => skipRef.current?.()}>
          {t('opening.skip')}
        </button>
      ) : null}
    </div>
  )
}
