import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { DRAFT_FONTS } from '../../data/draft.js'
import { WOOD_BY_ID } from '../../data/woods.js'
import { useWork } from '../../context/WorkContext.jsx'
import { useLang } from '../../i18n/LangContext.jsx'
import { BOARD, buildLayout, eachGlyph } from '../../utils/carveLayout.js'
import { evennessFromZones, printBreakdown, PRINT_RUBS_IDEAL } from '../../utils/scoring.js'
import { PRINT_ZONES, renderPrint } from '../../utils/printComposite.js'

// 工序四 · 印刷（design.md 6.4，step-7）
// 四动作连续：① 刷墨（往复拖刷，分区统计均匀度）→ ② 覆纸（从右向左拖纸盖上，判对齐偏移）
// → ③ 擦印（在纸背画圈，计圈数）→ ④ 揭纸（从右上角向上揭，过快撕裂）
// 结束后按 6.4 公式算分，写入 print 并进入成果页；印品图由 utils/printComposite.js 合成。

const WEB_FAMILY = Object.fromEntries(DRAFT_FONTS.filter((f) => f.webFamily).map((f) => [f.id, f.webFamily]))
const SUBS = ['brush', 'cover', 'rub', 'peel']
const SUB_KEY = {
  brush: 'print.sub.brush',
  cover: 'print.sub.cover',
  rub: 'print.sub.rub',
  peel: 'print.sub.peel',
}
const HINT_KEY = {
  brush: 'print.hint.brush',
  cover: 'print.hint.cover',
  rub: 'print.hint.rub',
  peel: 'print.hint.peel',
}

const ZC = PRINT_ZONES.cols
const ZR = PRINT_ZONES.rows
const ZONES = ZC * ZR
// 宣纸尺寸（版面坐标系，3:2，与印品画幅同比）：比版框四周宽出一圈
const PAPER = { w: 900, h: 600 }
const BRUSH_R = 80
const BRUSH_MIN_MEAN = 0.45 // 总着墨覆盖达到 45% 才让覆纸
const RUB_LAP = 460 // 擦子沿纸面行程每 460 版面像素记一圈（约 2π×73）
const PEEL_FAST_SPEED = 1150 // 揭纸瞬时速度阈值（版面像素/秒），超过即撕裂
const PEEL_DONE = 0.85 // 向上揭到这比例即整张揭下
const PAPER_START = { x: 960 + 40, y: BOARD.h / 2 }
const FRAME_CENTER = { x: BOARD.w / 2, y: BOARD.h / 2 }

const clamp = (v, a, b) => Math.min(b, Math.max(a, v))
const r2 = (v) => Math.round(v * 100) / 100
const r3 = (v) => Math.round(v * 1000) / 1000
const r4 = (v) => Math.round(v * 10000) / 10000

function lcg(seed) {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }
}

// 擦子画圈时圈数的文字判读（给用户即时反馈，也用于文案）
function rubLevel(rubs) {
  if (rubs < PRINT_RUBS_IDEAL.min) return 'low'
  if (rubs <= PRINT_RUBS_IDEAL.max) return 'good'
  if (rubs <= 35) return 'heavy'
  return 'over'
}

function pct0(v) {
  return `${Math.round(Math.max(0, Math.min(1, v)) * 100)}%`
}

export default function PrintStep() {
  const { t } = useLang()
  const { state, dispatch } = useWork()
  const wood = WOOD_BY_ID[state.material?.wood] || null
  const text = state.draft?.text || '雕版印刷'
  const font = state.draft?.font || 'song'
  const carve = state.carve || {}
  const layout = useMemo(() => buildLayout(text, font), [text, font])
  const frame = layout.frame

  const tRef = useRef(t)
  tRef.current = t

  const stageRef = useRef(null)
  const blockRef = useRef(null)
  const printRef = useRef(null)
  const tipTimer = useRef(null)
  const doneTimer = useRef(null)

  const [sub, setSub] = useState('brush')
  const [zones, setZones] = useState(() => new Array(ZONES).fill(0))
  const [paper, setPaper] = useState({ ...PAPER_START })
  const [offset, setOffset] = useState(null)
  const [rubs, setRubs] = useState(0)
  const [peel, setPeel] = useState({ progress: 0, fast: false })
  const [peelDone, setPeelDone] = useState(false)
  const [pointer, setPointer] = useState(null)
  const [tip, setTip] = useState(null)
  const [fail, setFail] = useState(false)
  const [fontLoading, setFontLoading] = useState(false)
  const [inkReady, setInkReady] = useState(false) // 刷过第一笔，允许重刷按钮出现

  const handlerRef = useRef({})
  const zonesRef = useRef(zones)
  const paperRef = useRef(paper)
  const offsetRef = useRef(offset)
  const rubsRef = useRef(0)
  const subRef = useRef(sub)
  const peelRef = useRef(peel)
  const peelDoneRef = useRef(false)
  const dragRef = useRef(null)
  const zoneStampRef = useRef(0)
  const ptrStampRef = useRef(0)
  const localSeedRef = useRef(1)
  zonesRef.current = zones
  paperRef.current = paper
  offsetRef.current = offset
  subRef.current = sub
  peelRef.current = peel
  peelDoneRef.current = peelDone

  const showTip = useCallback((key, params) => {
    let s = tRef.current(key)
    if (params) {
      Object.keys(params).forEach((k) => {
        s = s.replace(`{${k}}`, String(params[k]))
      })
    }
    setTip(s)
    if (tipTimer.current) window.clearTimeout(tipTimer.current)
    tipTimer.current = window.setTimeout(() => setTip(null), 2600)
  }, [])

  useEffect(
    () => () => {
      if (tipTimer.current) window.clearTimeout(tipTimer.current)
      if (doneTimer.current) window.clearTimeout(doneTimer.current)
    },
    []
  )

  /* ---------------- 版面（底版 + 已刷的墨） ---------------- */

  const drawBlock = useCallback(() => {
    const canvas = blockRef.current
    if (!canvas) {
      setFail(true)
      return
    }
    let ctx = null
    try {
      ctx = canvas.getContext('2d')
    } catch {
      ctx = null
    }
    if (!ctx) {
      setFail(true)
      return
    }
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    canvas.width = Math.round(BOARD.w * dpr)
    canvas.height = Math.round(BOARD.h * dpr)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    const grain = wood?.grain || { base: '#c79d6d', line: '#96683c', count: 10, amp: 9 }
    ctx.fillStyle = grain.base
    ctx.fillRect(0, 0, BOARD.w, BOARD.h)
    const rnd = lcg(20261221 + localSeedRef.current * 17)
    // 木纹
    ctx.strokeStyle = grain.line
    for (let i = 0; i < (grain.count || 10); i += 1) {
      const y0 = ((i + 0.5) / (grain.count || 10)) * BOARD.h + (rnd() - 0.5) * 18
      ctx.globalAlpha = 0.16 + rnd() * 0.16
      ctx.lineWidth = 1 + rnd() * 2.4
      ctx.beginPath()
      ctx.moveTo(0, y0)
      for (let x = 60; x <= BOARD.w; x += 60) {
        ctx.lineTo(x, y0 + Math.sin((x + i * 37) / 95) * (grain.amp || 9) + (rnd() - 0.5) * 4)
      }
      ctx.stroke()
    }
    ctx.globalAlpha = 1
    // 版框内已凿空（凹下去）：更深一层
    ctx.fillStyle = 'rgba(34,18,8,0.30)'
    ctx.fillRect(frame.x, frame.y, frame.w, frame.h)
    // 字身（阳文凸起，反字）
    ctx.lineJoin = 'round'
    eachGlyph(ctx, layout, (g) => {
      ctx.fillStyle = 'rgba(30,16,6,0.45)'
      ctx.fillText(g.ch, 2.5, 3.5)
    })
    eachGlyph(ctx, layout, (g) => {
      ctx.strokeStyle = 'rgba(78,48,20,0.9)'
      ctx.lineWidth = 3.5
      ctx.strokeText(g.ch, 0, 0)
    })
    eachGlyph(ctx, layout, (g) => {
      ctx.fillStyle = '#f4e2bd'
      ctx.fillText(g.ch, 0, 0)
    })
    // 版框线（凹槽）
    ctx.strokeStyle = 'rgba(46,26,10,0.55)'
    ctx.lineWidth = 5
    ctx.strokeRect(frame.x, frame.y, frame.w, frame.h)
    setFail(false)
  }, [layout, frame, wood])

  // 字体就绪后画版面（行书 / 草书等异步字库）
  useEffect(() => {
    let cancelled = false
    const family = WEB_FAMILY[font]
    if (family && typeof document !== 'undefined' && document.fonts?.load) {
      setFontLoading(true)
      const load = document.fonts.load(`400 100px "${family}"`, text).catch(() => [])
      const timeout = new Promise((resolve) => {
        window.setTimeout(resolve, 2500)
      })
      Promise.race([load, timeout]).then(() => {
        if (cancelled) return
        setFontLoading(false)
        drawBlock()
      })
    } else {
      drawBlock()
    }
    return () => {
      cancelled = true
    }
  }, [drawBlock, font, text])

  /* ---------------- 读数 ---------------- */

  const clampedZones = useMemo(() => zones.map((v) => clamp(v, 0, 1)), [zones])
  const mean = clampedZones.reduce((a, b) => a + b, 0) / ZONES
  const evenness = evennessFromZones(clampedZones)
  const canCover = mean >= BRUSH_MIN_MEAN

  const offsetMag = offset ? offset.mag : null
  const rubsNow = rubs
  const rubState = rubLevel(rubsNow)

  const livePrint = useCallback(
    (tear) => {
      const zs = zonesRef.current.map((v) => clamp(v, 0, 1))
      const off = offsetRef.current || { x: 0, y: 0, mag: 0 }
      const base = {
        evenness: r3(evennessFromZones(zs)),
        offset: r4(off.mag),
        shiftX: r4(off.x),
        shiftY: r4(off.y),
        rubs: rubsRef.current,
        tear: !!tear,
        zones: zs.map(r2),
      }
      return { ...base, score: printBreakdown(base).score }
    },
    []
  )

  const previewBd = useMemo(
    () =>
      printBreakdown({
        evenness,
        offset: offset ? offset.mag : 1,
        rubs: rubsNow,
        tear: peel.fast,
      }),
    [evenness, offset, rubsNow, peel.fast]
  )

  /* ---------------- 坐标与指针 ---------------- */

  const toBoard = (e) => {
    const el = stageRef.current
    if (!el) return null
    const rect = el.getBoundingClientRect()
    if (!rect.width || !rect.height) return null
    return {
      x: ((e.clientX - rect.left) / rect.width) * BOARD.w,
      y: ((e.clientY - rect.top) / rect.height) * BOARD.h,
    }
  }

  const updateZonesState = (force) => {
    const now = performance.now()
    if (!force && now - zoneStampRef.current < 80) return
    zoneStampRef.current = now
    setZones(Array.from(zonesRef.current))
  }

  // 一笔刷过：沿上一落点到当前点按 8px 步长落墨；每个墨点把「墨量」按笔触圆盘在各分区的覆盖比例摊给 12 个分区
  const strokeBrush = (from, to) => {
    const canvas = blockRef.current
    const ctx = canvas ? canvas.getContext('2d') : null
    const dist = Math.hypot(to.x - from.x, to.y - from.y)
    const steps = Math.max(1, Math.ceil(dist / 8))
    const sub = []
    for (let ring = 0; ring < 3; ring += 1) {
      const rr = (BRUSH_R * (ring + 0.5)) / 3
      const cnt = 6 + ring * 6
      for (let k = 0; k < cnt; k += 1) {
        const a = (k / cnt) * Math.PI * 2
        sub.push([Math.cos(a) * rr, Math.sin(a) * rr])
      }
    }
    sub.push([0, 0])
    const frameArea = frame.w * frame.h
    const zoneArea = frameArea / ZONES
    const diskArea = Math.PI * BRUSH_R * BRUSH_R
    const perDab = 0.026 * (diskArea / zoneArea) // 一个墨点摊给全部子点的总墨量（刷遍两遍左右刚好饱满）
    const perSub = perDab / sub.length
    for (let s = 1; s <= steps; s += 1) {
      const px = from.x + ((to.x - from.x) * s) / steps
      const py = from.y + ((to.y - from.y) * s) / steps
      if (ctx) {
        const g = ctx.createRadialGradient(px, py, 0, px, py, BRUSH_R)
        g.addColorStop(0, 'rgba(22,17,13,0.20)')
        g.addColorStop(0.72, 'rgba(22,17,13,0.13)')
        g.addColorStop(1, 'rgba(22,17,13,0)')
        ctx.fillStyle = g
        ctx.beginPath()
        ctx.arc(px, py, BRUSH_R, 0, Math.PI * 2)
        ctx.fill()
      }
      // 分区摊墨
      for (let k = 0; k < sub.length; k += 1) {
        const sx = px + sub[k][0]
        const sy = py + sub[k][1]
        if (sx < frame.x || sx > frame.x + frame.w || sy < frame.y || sy > frame.y + frame.h) continue
        const c = Math.min(ZC - 1, Math.floor(((sx - frame.x) / frame.w) * ZC))
        const r = Math.min(ZR - 1, Math.floor(((sy - frame.y) / frame.h) * ZR))
        const idx = r * ZC + c
        zonesRef.current[idx] = Math.min(1.25, zonesRef.current[idx] + perSub)
      }
    }
    updateZonesState(false)
  }

  const resetBrush = () => {
    zonesRef.current = new Array(ZONES).fill(0)
    setZones(new Array(ZONES).fill(0))
    setInkReady(false)
    localSeedRef.current += 1
    drawBlock()
    showTip('print.tip.rebrush')
  }

  /* ---------------- 揭纸前的印品底图 ---------------- */

  const paintPrint = useCallback(
    (tear) => {
      const canvas = printRef.current
      if (!canvas) return false
      return renderPrint(canvas, { layout, carve, print: livePrint(tear), width: 1200 })
    },
    [layout, carve, livePrint]
  )

  useEffect(() => {
    if (sub === 'peel' && !peelDone) paintPrint(peelRef.current.fast)
    // 只在进入揭纸时画一次底图；撕裂时由 move 处理器即时重画
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sub])

  const finishPeel = () => {
    const tear = peelRef.current.fast
    paintPrint(tear)
    setPeelDone(true)
    peelDoneRef.current = true
    if (doneTimer.current) window.clearTimeout(doneTimer.current)
    doneTimer.current = window.setTimeout(() => {
      dispatch({ type: 'SET_PRINT', payload: livePrint(tear) })
    }, 520)
  }

  /* ---------------- 指针事件 ---------------- */

  const onPointerDown = (e) => {
    if (fail || peelDone) return
    const p = toBoard(e)
    if (!p) return
    try {
      e.currentTarget.setPointerCapture(e.pointerId)
    } catch {
      /* 忽略 */
    }
    const cur = subRef.current
    if (cur === 'brush') {
      dragRef.current = { mode: 'brush', last: p }
      setPointer({ x: p.x, y: p.y })
      strokeBrush(p, p)
      setInkReady(true)
    } else if (cur === 'cover') {
      dragRef.current = { mode: 'paper', startP: p, startPos: { ...paperRef.current } }
    } else if (cur === 'rub') {
      const pc = paperRef.current
      dragRef.current = { mode: 'rub', last: p, travel: 0, center: pc }
      setPointer({ x: p.x, y: p.y })
    } else if (cur === 'peel') {
      const pc = paperRef.current
      const corner = { x: pc.x + PAPER.w / 2, y: pc.y - PAPER.h / 2 }
      const d = Math.hypot(p.x - corner.x, p.y - corner.y)
      if (d > 180) {
        showTip('print.tip.corner')
        return
      }
      dragRef.current = { mode: 'peel', startY: p.y, samples: [{ y: p.y, t: performance.now() }], fast: false }
      setPointer({ x: p.x, y: p.y })
    }
  }

  const onPointerMove = (e) => {
    if (fail) return
    const p = toBoard(e)
    if (!p) return
    const d = dragRef.current
    const now = performance.now()
    if (!d) return
    if (d.mode === 'brush') {
      strokeBrush(d.last, p)
      d.last = p
      if (now - ptrStampRef.current > 60) {
        ptrStampRef.current = now
        setPointer({ x: p.x, y: p.y })
      }
    } else if (d.mode === 'paper') {
      const nx = clamp(d.startPos.x + (p.x - d.startP.x), -60, BOARD.w + 180)
      const ny = clamp(d.startPos.y + (p.y - d.startP.y), -40, BOARD.h + 60)
      paperRef.current = { x: nx, y: ny }
      setPaper({ x: nx, y: ny })
    } else if (d.mode === 'rub') {
      const seg = Math.hypot(p.x - d.last.x, p.y - d.last.y)
      if (seg > 400) {
        d.last = p
        return
      }
      d.travel += seg
      d.last = p
      const next = Math.floor(d.travel / RUB_LAP)
      if (next !== rubsRef.current) {
        rubsRef.current = next
        setRubs(next)
        if (next === PRINT_RUBS_IDEAL.min) showTip('print.tip.rubsGood')
      }
      if (now - ptrStampRef.current > 60) {
        ptrStampRef.current = now
        setPointer({ x: p.x, y: p.y })
      }
    } else if (d.mode === 'peel') {
      const progress = clamp((d.startY - p.y) / (PAPER.h * 0.55), 0, 1)
      d.samples.push({ y: p.y, t: now })
      while (d.samples.length > 2 && now - d.samples[0].t > 90) d.samples.shift()
      const a = d.samples[0]
      const dt = Math.max(16, now - a.t)
      const v = (Math.abs(a.y - p.y) / dt) * 1000
      let fast = d.fast
      if (v > PEEL_FAST_SPEED && progress > 0.06) fast = true
      d.fast = fast
      const prev = peelRef.current
      if (Math.abs(prev.progress - progress) > 0.005 || prev.fast !== fast) {
        const next = { progress, fast }
        peelRef.current = next
        setPeel(next)
        if (fast && !prev.fast) {
          showTip('print.tip.tear')
          paintPrint(true)
        }
      }
    }
  }

  const endDrag = (e) => {
    const d = dragRef.current
    dragRef.current = null
    if (!d) return
    try {
      const el = stageRef.current
      if (e?.pointerId != null && el?.releasePointerCapture && el.hasPointerCapture?.(e.pointerId)) {
        el.releasePointerCapture(e.pointerId)
      }
    } catch {
      /* 忽略 */
    }
    if (d.mode === 'brush') {
      updateZonesState(true)
    } else if (d.mode === 'paper') {
      const pc = paperRef.current
      const dx = (pc.x - FRAME_CENTER.x) / PAPER.w
      const dy = (pc.y - FRAME_CENTER.y) / PAPER.w
      const off = { x: r4(dx), y: r4(dy), mag: r4(Math.hypot(dx, dy)) }
      offsetRef.current = off
      setOffset(off)
      rubsRef.current = 0
      setRubs(0)
      setSub('rub')
      setPointer(null)
    } else if (d.mode === 'rub') {
      updateZonesState(true)
      setPointer(null)
    } else if (d.mode === 'peel') {
      const cur = peelRef.current
      if (cur.progress >= PEEL_DONE) {
        setPointer(null)
        finishPeel()
      } else {
        // 没揭到位：纸落回去，再来
        const back = { progress: 0, fast: false }
        peelRef.current = back
        setPeel(back)
        setPointer(null)
        if (cur.progress > 0.05) showTip('print.tip.needPeel')
      }
    }
  }

  /* ---------------- 按钮 ---------------- */

  const goCover = () => {
    if (!canCover) {
      showTip('print.tip.needInk')
      return
    }
    setSub('cover')
    setPointer(null)
  }

  const redoCover = () => {
    rubsRef.current = 0
    setRubs(0)
    setSub('cover')
    setPointer(null)
  }

  const goPeel = () => {
    if (rubsRef.current < 1) {
      showTip('print.tip.needRub')
      return
    }
    setPeel({ progress: 0, fast: false })
    peelRef.current = { progress: 0, fast: false }
    setPeelDone(false)
    peelDoneRef.current = false
    setSub('peel')
    setPointer(null)
  }

  // 拖拽过程统一在 window 上收 move / up：指针拖出画布（如揭纸向上拖出舞台）也不断线，
  // 不依赖 setPointerCapture 在各浏览器 / 合成事件里的差异
  handlerRef.current = { move: onPointerMove, up: endDrag }
  useEffect(() => {
    const mv = (e) => handlerRef.current.move(e)
    const up = (e) => handlerRef.current.up(e)
    window.addEventListener('pointermove', mv)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
    return () => {
      window.removeEventListener('pointermove', mv)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
    }
  }, [])

  /* ---------------- 渲染 ---------------- */

  const subIdx = SUBS.indexOf(sub)
  const paperRect = {
    left: `${((paper.x - PAPER.w / 2) / BOARD.w) * 100}%`,
    top: `${((paper.y - PAPER.h / 2) / BOARD.h) * 100}%`,
    width: `${(PAPER.w / BOARD.w) * 100}%`,
    height: `${(PAPER.h / BOARD.h) * 100}%`,
  }
  const showPaper = sub === 'cover' || sub === 'rub' || sub === 'peel'
  const showPrint = sub === 'peel'
  const peelShow = peel.progress
  const cursor = pointer && (sub === 'brush' || sub === 'rub' || sub === 'peel')
  const stageCls = `print-stage is-${sub}${peelDone ? ' is-done' : ''}${peel.fast ? ' is-tear' : ''}`

  return (
    <section className="p-step print" aria-labelledby="print-title">
      <header className="p-step__head">
        <h2 id="print-title" className="p-step__title">
          {t('print.title')}
        </h2>
        <p className="p-step__lead">{t('print.lead')}</p>
      </header>

      <div className="carve-bar">
        <ol className="carve-tabs" aria-label={t('print.title')}>
          {SUBS.map((s, i) => {
            const cls = i < subIdx || (peelDone && i === subIdx) ? 'is-done' : i === subIdx ? 'is-current' : ''
            return (
              <li
                key={s}
                className={`carve-tab${cls ? ` ${cls}` : ''}`}
                aria-current={i === subIdx ? 'step' : undefined}
              >
                <span className="carve-tab__no" aria-hidden="true">
                  {i < subIdx || (peelDone && i === subIdx) ? '✓' : i + 1}
                </span>
                <span className="carve-tab__name">{t(SUB_KEY[s])}</span>
              </li>
            )
          })}
        </ol>
      </div>

      <p className="p-hint carve-hint">
        <span className="carve-hint__step">
          {t('carve.subOf').replace('{i}', String(subIdx + 1)).replace('{name}', t(SUB_KEY[sub]))}
        </span>
        {t(HINT_KEY[sub])}
      </p>

      <div
        ref={stageRef}
        className={stageCls}
        onPointerDown={onPointerDown}
      >
        <canvas ref={blockRef} className="print-canvas print-canvas--block" role="img" aria-label={t('print.aria')} />

        {showPrint ? (
          <canvas
            ref={printRef}
            className={`print-sheet${peelDone ? ' is-shown' : ''}`}
            style={paperRect}
            role="img"
            aria-label={t('print.resultAria')}
          />
        ) : null}

        {showPaper ? (
          <div
            className={`print-paper${sub === 'rub' ? ' is-rubbing' : ''}${peelDone ? ' is-peeled' : ''}`}
            style={{
              ...paperRect,
              clipPath: sub === 'peel' ? `inset(${peelShow * 100}% 0 0 0)` : undefined,
              transform: sub === 'peel' ? `translateY(${-peelShow * 2.4}%) rotate(${-peelShow * 1.4}deg)` : undefined,
            }}
            aria-hidden="true"
          >
            <span className="print-paper__fibers" />
            <span className="print-paper__rub" style={{ opacity: sub === 'rub' ? Math.min(0.5, rubsNow / 46) : 0 }} />
            {sub === 'peel' ? <span className="print-paper__lift" style={{ opacity: peelShow }} /> : null}
          </div>
        ) : null}

        {showPaper && sub !== 'peel' ? (
          <span className="print-corner-hint" style={{ left: `${((paper.x + PAPER.w / 2) / BOARD.w) * 100}%`, top: `${((paper.y - PAPER.h / 2) / BOARD.h) * 100}%` }} aria-hidden="true" />
        ) : null}

        {cursor ? (
          <span
            className={`print-cursor is-${sub}`}
            style={{ left: `${(pointer.x / BOARD.w) * 100}%`, top: `${(pointer.y / BOARD.h) * 100}%` }}
            aria-hidden="true"
          />
        ) : null}

        {fail ? (
          <div className="carve-fallback" role="alert">
            {t('print.fallback')}
          </div>
        ) : null}
        {fontLoading ? <span className="carve-badge">{t('carve.fontLoading')}</span> : null}
        {peelDone ? <span className="carve-badge">{t('print.goingResult')}</span> : null}
        {peel.fast && !peelDone ? <span className="carve-badge print-badge--warn">{t('print.tearBadge')}</span> : null}
      </div>

      <div className="carve-panel">
        {/* 刷墨：实时读数 + 12 分区着墨条 */}
        {sub === 'brush' ? (
          <>
            <div className="carve-panel__row">
              <p className={`p-metric${evenness >= 0.85 ? ' is-good' : evenness >= 0.7 ? ' is-mid' : ' is-bad'}`}>
                <span>{t('print.metric.even')}</span>
                <strong>{pct0(evenness)}</strong>
              </p>
              <p className={`p-metric${canCover ? ' is-good' : ' is-bad'}`}>
                <span>{t('print.metric.cov')}</span>
                <strong>{pct0(mean)}</strong>
              </p>
              <p className="print-zone-tip">{t('print.zoneTip')}</p>
            </div>
            <ul className="print-zones" aria-hidden="true">
              {zones.map((v, i) => (
                <li key={i} className="print-zone" style={{ '--v': clamp(v, 0, 1) }} />
              ))}
            </ul>
          </>
        ) : null}

        {sub === 'cover' ? (
          <div className="carve-panel__row">
            <p className="p-metric">
              <span>{t('print.metric.move')}</span>
              <strong>
                {Math.round(((paper.x - FRAME_CENTER.x) / PAPER.w) * 100)}% / {Math.round(((paper.y - FRAME_CENTER.y) / PAPER.w) * 100)}%
              </strong>
            </p>
            <p className="print-zone-tip">{t('print.coverTip')}</p>
          </div>
        ) : null}

        {sub === 'rub' ? (
          <div className="carve-panel__row">
            <p className={`p-metric${offset && offset.mag <= 0.05 ? ' is-good' : offset && offset.mag <= 0.12 ? ' is-mid' : ' is-bad'}`}>
              <span>{t('print.metric.offset')}</span>
              <strong>{offset ? `${Math.round(offset.mag * 1000) / 10}%` : '—'}</strong>
            </p>
            <p className={`p-metric${rubState === 'good' ? ' is-good' : rubState === 'low' ? ' is-bad' : ' is-mid'}`}>
              <span>{t('print.metric.rubs')}</span>
              <strong>{rubsNow}</strong>
              <em>{t(`print.rubs.${rubState}`)}</em>
            </p>
            <p className="print-zone-tip">{t('print.rubTip')}</p>
          </div>
        ) : null}

        {sub === 'peel' ? (
          <div className="carve-panel__row">
            <p className={`p-metric${peel.fast ? ' is-bad' : ' is-good'}`}>
              <span>{t('print.metric.peel')}</span>
              <strong>{peel.fast ? t('print.peelFast') : t('print.peelSteady')}</strong>
            </p>
            <p className="p-metric">
              <span>{t('print.metric.peelProgress')}</span>
              <strong>{pct0(peel.progress)}</strong>
            </p>
          </div>
        ) : null}

        <div className="carve-actions">
          {sub === 'brush' ? (
            <>
              {inkReady ? (
                <button type="button" className="p-btn p-btn--ghost p-btn--sm" onClick={resetBrush}>
                  {t('print.rebrush')}
                </button>
              ) : null}
              <button type="button" className="p-btn" onClick={goCover} disabled={!!fail}>
                {t('print.toCover')}
              </button>
            </>
          ) : null}

          {sub === 'cover' ? (
            <>
              <p className="print-zone-tip">{t('print.coverHint')}</p>
            </>
          ) : null}

          {sub === 'rub' ? (
            <>
              <button type="button" className="p-btn p-btn--ghost p-btn--sm" onClick={redoCover}>
                {t('print.redoCover')}
              </button>
              <button type="button" className="p-btn" onClick={goPeel} disabled={rubsNow < 1}>
                {t('print.toPeel')}
              </button>
            </>
          ) : null}

          {sub === 'peel' && !peelDone ? <p className="print-zone-tip">{t('print.peelHint')}</p> : null}
          {peelDone ? <p className="print-zone-tip">{t('print.doneNote')}</p> : null}
        </div>

        {sub !== 'brush' ? (
          <p className="p-score p-score--carve">
            <span>{t('print.preview')}</span>
            <strong>{previewBd.score}</strong>
            {peel.fast ? <em>{t('print.tearPenalty')}</em> : null}
          </p>
        ) : null}

        <div className="carve-foot">
          <p className="carve-tip" role="status" aria-live="polite">
            {tip || ''}
          </p>
          <span className="print-foot-note">
            {t('print.rangeNote').replace('{min}', String(PRINT_RUBS_IDEAL.min)).replace('{max}', String(PRINT_RUBS_IDEAL.max))}
          </span>
        </div>
      </div>
    </section>
  )
}
