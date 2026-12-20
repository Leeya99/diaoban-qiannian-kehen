// 制版四小步的 Canvas 引擎（design.md 6.3）
// 一块共享版面：上版（拖纸对正）→ 刻版（沿轮廓描线）→ 打空（凿去空白）→ 拉线（版框界行）
// 全部交互与计分状态都在引擎内，React 只负责按钮、读数与流程切换。
// v2.13（step-7）：结果里另带逐字轮廓覆盖率 glyphCover 与打空格栅掩码 mask，
// 印品合成据此还原「哪几个字刻漏了、哪几处字身被误伤」。

import {
  BOARD,
  BOARD_RECT,
  CHISEL_WIDTH,
  GRID_CELL,
  GRID_H,
  GRID_W,
  KNIFE_RADIUS,
  LINE_TOL_CSS,
  TRAIL_H,
  TRAIL_SCALE,
  TRAIL_W,
  eachGlyph,
  glyphFont,
} from './carveLayout.js'
import { packMask } from './carveMask.js'

const TAU = Math.PI * 2
const clamp = (v, a, b) => Math.min(b, Math.max(a, v))

function makeCanvas(w, h) {
  const c = document.createElement('canvas')
  c.width = Math.round(w)
  c.height = Math.round(h)
  return c
}

function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2)
  ctx.beginPath()
  ctx.moveTo(x + rr, y)
  ctx.lineTo(x + w - rr, y)
  ctx.arcTo(x + w, y, x + w, y + rr, rr)
  ctx.lineTo(x + w, y + h - rr)
  ctx.arcTo(x + w, y + h, x + w - rr, y + h, rr)
  ctx.lineTo(x + rr, y + h)
  ctx.arcTo(x, y + h, x, y + h - rr, rr)
  ctx.lineTo(x, y + rr)
  ctx.arcTo(x, y, x + rr, y, rr)
  ctx.closePath()
}

function lcg(seed) {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }
}

// —— 图层绘制 ——

function drawSurface(canvas, wood) {
  const ctx = canvas.getContext('2d')
  const rect = BOARD_RECT
  const g = (wood && wood.grain) || { base: '#dcbd8f', line: '#a8794a', count: 9, amp: 11 }
  ctx.clearRect(0, 0, BOARD.w, BOARD.h)
  ctx.save()
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 10)
  ctx.clip()
  ctx.fillStyle = g.base
  ctx.fillRect(rect.x, rect.y, rect.w, rect.h)
  const n = g.count + 1
  const step = rect.h / n
  for (let i = 0; i < n; i += 1) {
    const y = rect.y + (i + 0.5) * step + ((i * 29) % 17) - 8
    const amp = g.amp * (0.7 + ((i * 13) % 7) / 10)
    ctx.beginPath()
    ctx.moveTo(rect.x - 24, y)
    ctx.bezierCurveTo(rect.x + rect.w * 0.24, y - amp, rect.x + rect.w * 0.36, y + amp, rect.x + rect.w * 0.5, y)
    ctx.bezierCurveTo(rect.x + rect.w * 0.64, y - amp, rect.x + rect.w * 0.78, y + amp, rect.x + rect.w + 24, y)
    ctx.strokeStyle = g.line
    ctx.globalAlpha = 0.3 + ((i * 5) % 3) * 0.08
    ctx.lineWidth = 1.4 + ((i * 3) % 4) * 0.5
    ctx.stroke()
  }
  ctx.globalAlpha = 1
  const grad = ctx.createLinearGradient(0, rect.y, 0, rect.y + rect.h)
  grad.addColorStop(0, 'rgba(255,246,226,0.2)')
  grad.addColorStop(0.45, 'rgba(255,255,255,0)')
  grad.addColorStop(1, 'rgba(40,24,10,0.18)')
  ctx.fillStyle = grad
  ctx.fillRect(rect.x, rect.y, rect.w, rect.h)
  ctx.restore()
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 10)
  ctx.strokeStyle = 'rgba(58,36,16,0.66)'
  ctx.lineWidth = 2.5
  ctx.stroke()
}

function drawPit(canvas) {
  const ctx = canvas.getContext('2d')
  const rect = BOARD_RECT
  ctx.clearRect(0, 0, BOARD.w, BOARD.h)
  ctx.save()
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 10)
  ctx.clip()
  ctx.fillStyle = '#4b3320'
  ctx.fillRect(rect.x, rect.y, rect.w, rect.h)
  const rnd = lcg(20261219)
  for (let i = 0; i < 540; i += 1) {
    const x = rect.x + rnd() * rect.w
    const y = rect.y + rnd() * rect.h
    const len = 14 + rnd() * 38
    const lift = (rnd() - 0.5) * 8
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.quadraticCurveTo(x + len * 0.5, y + lift, x + len, y + lift * 0.6)
    ctx.strokeStyle = rnd() > 0.5 ? 'rgba(24,14,6,0.5)' : 'rgba(124,92,60,0.34)'
    ctx.lineWidth = 1 + rnd() * 2.2
    ctx.stroke()
  }
  const vg = ctx.createRadialGradient(
    rect.x + rect.w / 2,
    rect.y + rect.h / 2,
    rect.h * 0.2,
    rect.x + rect.w / 2,
    rect.y + rect.h / 2,
    rect.w * 0.62
  )
  vg.addColorStop(0, 'rgba(0,0,0,0)')
  vg.addColorStop(1, 'rgba(10,6,2,0.45)')
  ctx.fillStyle = vg
  ctx.fillRect(rect.x, rect.y, rect.w, rect.h)
  ctx.restore()
}

function drawGlyphLayer(canvas, layout) {
  const ctx = canvas.getContext('2d')
  ctx.clearRect(0, 0, BOARD.w, BOARD.h)
  // 字身投影（凸起感）
  eachGlyph(ctx, layout, (g) => {
    ctx.fillStyle = 'rgba(38,22,8,0.38)'
    ctx.fillText(g.ch, 2, 3)
  })
  // 字边
  eachGlyph(ctx, layout, (g) => {
    ctx.strokeStyle = 'rgba(74,46,18,0.85)'
    ctx.lineWidth = 3.5
    ctx.lineJoin = 'round'
    ctx.strokeText(g.ch, 0, 0)
  })
  // 字面（比版面略浅的凸起木色）
  eachGlyph(ctx, layout, (g) => {
    ctx.fillStyle = '#f3e1bd'
    ctx.fillText(g.ch, 0, 0)
  })
}

function buildTargets(layout) {
  // 字身掩膜（按 4px 格栅统计）
  const mask = makeCanvas(BOARD.w, BOARD.h)
  const mctx = mask.getContext('2d', { willReadFrequently: true })
  eachGlyph(mctx, layout, (g) => {
    mctx.fillStyle = '#fff'
    mctx.fillText(g.ch, 0, 0)
  })
  const mimg = mctx.getImageData(0, 0, BOARD.w, BOARD.h).data
  const body = new Uint8Array(GRID_W * GRID_H)
  const regionCells = new Uint8Array(GRID_W * GRID_H)
  let totalBody = 0
  let totalBlank = 0
  const reg = layout.region
  for (let gy = 0; gy < GRID_H; gy += 1) {
    const py = gy * GRID_CELL + GRID_CELL / 2
    for (let gx = 0; gx < GRID_W; gx += 1) {
      const px = gx * GRID_CELL + GRID_CELL / 2
      const idx = gy * GRID_W + gx
      const isBody = mimg[(py * BOARD.w + px) * 4 + 3] > 100
      if (isBody) {
        body[idx] = 1
        totalBody += 1
      }
      if (px >= reg.x && px <= reg.x + reg.w && py >= reg.y && py <= reg.y + reg.h) {
        regionCells[idx] = 1
        if (!isBody) totalBlank += 1
      }
    }
  }

  // 轮廓目标点（半分辨率坐标，供刻版覆盖率判定）
  const out = makeCanvas(BOARD.w, BOARD.h)
  const octx = out.getContext('2d', { willReadFrequently: true })
  eachGlyph(octx, layout, (g) => {
    octx.strokeStyle = '#fff'
    octx.lineWidth = 7
    octx.lineJoin = 'round'
    octx.strokeText(g.ch, 0, 0)
  })
  const oimg = octx.getImageData(0, 0, BOARD.w, BOARD.h).data
  const pts = []
  const stepPx = 3
  for (let y = 0; y < BOARD.h; y += stepPx) {
    for (let x = 0; x < BOARD.w; x += stepPx) {
      if (oimg[(y * BOARD.w + x) * 4 + 3] > 90) {
        pts.push(x * TRAIL_SCALE, y * TRAIL_SCALE)
      }
    }
  }
  return {
    body,
    regionCells,
    totalBody,
    totalBlank,
    outlinePts: Float32Array.from(pts),
    outlineCount: pts.length / 2,
    glyphPts: buildGlyphOutlinePts(layout),
  }
}

function buildOutlineArt(layout) {
  const c = makeCanvas(TRAIL_W, TRAIL_H)
  const ctx = c.getContext('2d')
  ctx.scale(TRAIL_SCALE, TRAIL_SCALE)
  eachGlyph(ctx, layout, (g) => {
    ctx.strokeStyle = '#2a180c'
    ctx.lineWidth = 11
    ctx.lineJoin = 'round'
    ctx.strokeText(g.ch, 0, 0)
  })
  return c
}

// 逐字轮廓采样点（TRAIL 坐标）：供印品合成判断哪个字的轮廓没刻全（缺笔画）
function buildGlyphOutlinePts(layout) {
  const tmp = makeCanvas(TRAIL_W, TRAIL_H)
  const ctx = tmp.getContext('2d', { willReadFrequently: true })
  return layout.glyphs.map((g) => {
    ctx.clearRect(0, 0, TRAIL_W, TRAIL_H)
    ctx.save()
    ctx.scale(TRAIL_SCALE, TRAIL_SCALE)
    ctx.translate(g.x, g.y)
    ctx.scale(-1, 1)
    ctx.font = glyphFont(layout)
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.strokeStyle = '#fff'
    ctx.lineWidth = 7
    ctx.lineJoin = 'round'
    ctx.strokeText(g.ch, 0, 0)
    ctx.restore()
    const data = ctx.getImageData(0, 0, TRAIL_W, TRAIL_H).data
    const pts = []
    const stepPx = 3
    for (let y = 0; y < BOARD.h; y += stepPx) {
      for (let x = 0; x < BOARD.w; x += stepPx) {
        const tx = Math.round(x * TRAIL_SCALE)
        const ty = Math.round(y * TRAIL_SCALE)
        if (data[(ty * TRAIL_W + tx) * 4 + 3] > 90) pts.push(tx, ty)
      }
    }
    return Float32Array.from(pts)
  })
}

export function createCarveEngine(canvas, opts) {
  const { layout, wood, onMetrics, onTip, onSub, onBusy, onAlignErr } = opts
  let ctx = null
  try {
    ctx = canvas.getContext('2d')
  } catch {
    ctx = null
  }
  if (!ctx) return null

  const dpr = Math.min(2, window.devicePixelRatio || 1)
  canvas.width = Math.round(BOARD.w * dpr)
  canvas.height = Math.round(BOARD.h * dpr)

  const targets = buildTargets(layout)

  const surfaceBase = makeCanvas(BOARD.w, BOARD.h)
  drawSurface(surfaceBase, wood)
  const glyphBase = makeCanvas(BOARD.w, BOARD.h)
  drawGlyphLayer(glyphBase, layout)
  const pit = makeCanvas(BOARD.w, BOARD.h)
  drawPit(pit)

  const surface = makeCanvas(BOARD.w, BOARD.h)
  surface.getContext('2d').drawImage(surfaceBase, 0, 0)
  const glyph = makeCanvas(BOARD.w, BOARD.h)
  glyph.getContext('2d').drawImage(glyphBase, 0, 0)
  const trail = makeCanvas(TRAIL_W, TRAIL_H)
  const outlineArt = buildOutlineArt(layout)

  const sctx = surface.getContext('2d')
  const gctx = glyph.getContext('2d')
  const trailCtx = trail.getContext('2d')

  const startedAt = Date.now()

  function errOf(dx, dy) {
    return (Math.hypot(dx, dy) / BOARD_RECT.w) * 100
  }

  const state = {
    sub: 'align',
    toolR: KNIFE_RADIUS.def,
    chiselW: CHISEL_WIDTH.def,
    paper: { dx: 148, dy: -76 },
    drag: null,
    wet: null,
    align: { liveErr: 0, commitErr: null },
    cover: 0,
    glyphCover: [],
    carve: { strokes: [], drawing: null },
    clear: {
      strokes: [],
      drawing: null,
      cleared: new Uint8Array(GRID_W * GRID_H),
      damaged: new Uint8Array(GRID_W * GRID_H),
      clearedCount: 0,
      damagedCount: 0,
    },
    line: {
      lines: layout.segments.map((s) => ({ ...s, status: 'pending', dev: null })),
      active: 0,
      stroke: null,
    },
    retouched: false,
    retouch: null,
    assist: null,
    busy: null,
    assisted: false,
  }
  state.align.liveErr = errOf(state.paper.dx, state.paper.dy)

  // —— 读数 ——
  function snapshot() {
    const blank = targets.totalBlank
    const body = targets.totalBody
    return {
      alignErr: state.align.liveErr,
      committedErr: state.align.commitErr,
      cover: state.cover,
      glyphCover: state.glyphCover,
      clean: blank ? state.clear.clearedCount / blank : 0,
      damage: body ? state.clear.damagedCount / body : 0,
      lines: state.line.lines.map((l) => ({ status: l.status, dev: l.dev })),
      activeLine: state.line.active,
      retouched: state.retouched,
      assisted: state.assisted,
      sub: state.sub,
      busy: state.busy,
    }
  }
  function emit() {
    if (onMetrics) onMetrics(snapshot())
  }
  function emitAlign() {
    if (onAlignErr) onAlignErr(state.align.liveErr)
  }
  function tip(key, params) {
    if (onTip) onTip(key, params)
  }

  function refreshCoverage() {
    const n = targets.outlineCount
    if (!n) {
      state.cover = 0
      state.glyphCover = []
      return
    }
    const data = trailCtx.getImageData(0, 0, TRAIL_W, TRAIL_H).data
    const pts = targets.outlinePts
    let hit = 0
    for (let i = 0; i < n; i += 1) {
      const x = Math.round(pts[i * 2])
      const y = Math.round(pts[i * 2 + 1])
      if (data[(y * TRAIL_W + x) * 4 + 3] > 20) hit += 1
    }
    state.cover = hit / n
    // 逐字覆盖率：沿轮廓采样的点里被刻刀走过的比例（刻漏的字 → 覆盖低 → 印出来缺笔画）
    state.glyphCover = targets.glyphPts.map((gp) => {
      const cnt = gp.length / 2
      if (!cnt) return 0
      let h = 0
      for (let i = 0; i < cnt; i += 1) {
        const x = Math.round(gp[i * 2])
        const y = Math.round(gp[i * 2 + 1])
        if (data[(y * TRAIL_W + x) * 4 + 3] > 20) h += 1
      }
      return Math.round((h / cnt) * 1000) / 1000
    })
  }

  // —— 绘制 ——
  function drawPaper(now) {
    const dx = state.paper.dx
    const dy = state.paper.dy
    const f = layout.frame
    const sheet = {
      x: BOARD.w / 2 - f.w / 2 - 56 + dx,
      y: BOARD.h / 2 - f.h / 2 - 48 + dy,
      w: f.w + 112,
      h: f.h + 96,
    }
    ctx.save()
    ctx.shadowColor = 'rgba(30,18,8,0.35)'
    ctx.shadowBlur = 20
    ctx.shadowOffsetY = 8
    roundRect(ctx, sheet.x, sheet.y, sheet.w, sheet.h, 4)
    ctx.fillStyle = 'rgba(247, 239, 220, 0.92)'
    ctx.fill()
    ctx.restore()

    roundRect(ctx, sheet.x, sheet.y, sheet.w, sheet.h, 4)
    ctx.strokeStyle = 'rgba(120, 96, 64, 0.42)'
    ctx.lineWidth = 1.5
    ctx.stroke()

    // 纸上的反字（与版面目标同位，便于对正）
    ctx.save()
    ctx.fillStyle = 'rgba(44, 28, 16, 0.88)'
    eachGlyph(ctx, layout, (g) => ctx.fillText(g.ch, 0, 0), dx, dy)
    ctx.restore()

    if (state.wet) {
      const p = clamp((now - state.wet.t0) / state.wet.dur, 0, 1)
      const bandX = sheet.x - 120 + (sheet.w + 240) * p
      ctx.save()
      roundRect(ctx, sheet.x, sheet.y, sheet.w, sheet.h, 4)
      ctx.clip()
      const grad = ctx.createLinearGradient(bandX - 150, 0, bandX + 150, 0)
      grad.addColorStop(0, 'rgba(92, 132, 142, 0)')
      grad.addColorStop(0.5, 'rgba(92, 132, 142, 0.34)')
      grad.addColorStop(1, 'rgba(92, 132, 142, 0)')
      ctx.fillStyle = grad
      ctx.fillRect(sheet.x, sheet.y, sheet.w, sheet.h)
      ctx.fillStyle = `rgba(244, 234, 212, ${0.34 * p})`
      ctx.fillRect(sheet.x, sheet.y, sheet.w, sheet.h)
      ctx.restore()
    }
  }

  function strokeGroove(x1, y1, x2, y2, color, width) {
    ctx.save()
    ctx.lineCap = 'round'
    ctx.strokeStyle = 'rgba(18, 10, 4, 0.55)'
    ctx.lineWidth = width + 2.5
    ctx.beginPath()
    ctx.moveTo(x1, y1)
    ctx.lineTo(x2, y2)
    ctx.stroke()
    ctx.strokeStyle = color
    ctx.lineWidth = width
    ctx.beginPath()
    ctx.moveTo(x1, y1)
    ctx.lineTo(x2, y2)
    ctx.stroke()
    ctx.strokeStyle = 'rgba(246, 228, 196, 0.28)'
    ctx.lineWidth = 1.2
    ctx.beginPath()
    ctx.moveTo(x1, y1 - 0.6)
    ctx.lineTo(x2, y2 - 0.6)
    ctx.stroke()
    ctx.restore()
  }

  function dot(x, y, r, color) {
    ctx.save()
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.arc(x, y, r, 0, TAU)
    ctx.fill()
    ctx.restore()
  }

  function ring(x, y, r, color) {
    ctx.save()
    ctx.strokeStyle = color
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.arc(x, y, r, 0, TAU)
    ctx.stroke()
    ctx.restore()
  }

  function drawLines() {
    const ln = state.line
    ln.lines.forEach((seg) => {
      if (seg.status === 'done') {
        strokeGroove(seg.x1, seg.y1, seg.x2, seg.y2, 'rgba(32, 19, 8, 0.92)', 5)
      } else if (seg.status === 'failed') {
        ctx.save()
        ctx.setLineDash([10, 8])
        ctx.strokeStyle = 'rgba(168, 58, 44, 0.7)'
        ctx.lineWidth = 3
        ctx.lineCap = 'round'
        ctx.beginPath()
        ctx.moveTo(seg.x1, seg.y1)
        ctx.lineTo(seg.x2, seg.y2)
        ctx.stroke()
        ctx.restore()
      }
    })

    const st = ln.stroke
    if (st) {
      const seg = ln.lines[st.idx]
      const len = Math.hypot(seg.x2 - seg.x1, seg.y2 - seg.y1) || 1
      const ux = (seg.x2 - seg.x1) / len
      const uy = (seg.y2 - seg.y1) / len
      const tx = seg.x1 + ux * (st.maxT * len)
      const ty = seg.y1 + uy * (st.maxT * len)
      strokeGroove(seg.x1, seg.y1, tx, ty, 'rgba(32, 19, 8, 0.94)', 5)
      dot(tx, ty, 7, '#a83a2c')
      ring(tx, ty, 13, 'rgba(168, 58, 44, 0.45)')
      return
    }

    const idx = ln.active
    if (idx != null && ln.lines[idx] && ln.lines[idx].status === 'pending') {
      const seg = ln.lines[idx]
      ctx.save()
      ctx.setLineDash([12, 9])
      ctx.strokeStyle = 'rgba(252, 236, 204, 0.88)'
      ctx.lineWidth = 2.4
      ctx.lineCap = 'round'
      ctx.beginPath()
      ctx.moveTo(seg.x1, seg.y1)
      ctx.lineTo(seg.x2, seg.y2)
      ctx.stroke()
      ctx.restore()
      dot(seg.x1, seg.y1, 8, '#a83a2c')
      ring(seg.x1, seg.y1, 15, 'rgba(168, 58, 44, 0.55)')
      ring(seg.x1, seg.y1, 24, 'rgba(168, 58, 44, 0.28)')
      dot(seg.x2, seg.y2, 6, 'rgba(252, 236, 204, 0.95)')
      ring(seg.x2, seg.y2, 12, 'rgba(252, 236, 204, 0.55)')
    }
  }

  function drawRetouch(now) {
    const p = clamp((now - state.retouch.t0) / state.retouch.dur, 0, 1)
    const r = BOARD_RECT
    const bx = r.x - 160 + (r.w + 320) * p
    ctx.save()
    roundRect(ctx, r.x, r.y, r.w, r.h, 10)
    ctx.clip()
    const grad = ctx.createLinearGradient(bx - 130, 0, bx + 130, 0)
    grad.addColorStop(0, 'rgba(255, 246, 224, 0)')
    grad.addColorStop(0.5, 'rgba(255, 246, 224, 0.32)')
    grad.addColorStop(1, 'rgba(255, 246, 224, 0)')
    ctx.fillStyle = grad
    ctx.fillRect(r.x, r.y, r.w, r.h)
    ctx.restore()
  }

  function render() {
    const now = performance.now()
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, BOARD.w, BOARD.h)

    if (state.sub === 'align') {
      ctx.drawImage(surface, 0, 0)
      ctx.save()
      ctx.globalAlpha = 0.26
      ctx.drawImage(glyph, 0, 0)
      ctx.restore()
      drawPaper(now)
      return
    }

    ctx.drawImage(pit, 0, 0)
    ctx.drawImage(surface, 0, 0)
    ctx.drawImage(glyph, 0, 0)

    ctx.save()
    // 刻版时刻痕要醒目；进入打空、拉线后压淡，让凸起的字身更清楚
    ctx.globalAlpha = state.sub === 'carve' ? 0.8 : 0.38
    ctx.drawImage(trail, 0, 0, BOARD.w, BOARD.h)
    ctx.restore()

    if (state.assist && state.assist.type === 'carve') {
      const p = clamp((now - state.assist.t0) / state.assist.dur, 0, 1)
      ctx.save()
      ctx.beginPath()
      ctx.rect(0, 0, BOARD.w * p, BOARD.h)
      ctx.clip()
      ctx.globalAlpha = 0.85
      ctx.drawImage(outlineArt, 0, 0, BOARD.w, BOARD.h)
      ctx.restore()
    }

    if (state.sub === 'line') drawLines()
    if (state.retouch) drawRetouch(now)
  }

  // —— 刻版：刀痕 ——
  function trailDot(x, y, r) {
    trailCtx.save()
    trailCtx.setTransform(1, 0, 0, 1, 0, 0)
    trailCtx.fillStyle = '#2a180c'
    trailCtx.beginPath()
    trailCtx.arc(x * TRAIL_SCALE, y * TRAIL_SCALE, Math.max(0.8, r * TRAIL_SCALE), 0, TAU)
    trailCtx.fill()
    trailCtx.restore()
  }

  function trailSegment(x0, y0, x1, y1, r) {
    trailCtx.save()
    trailCtx.setTransform(1, 0, 0, 1, 0, 0)
    trailCtx.strokeStyle = '#2a180c'
    trailCtx.lineWidth = Math.max(1.6, r)
    trailCtx.lineCap = 'round'
    trailCtx.lineJoin = 'round'
    trailCtx.beginPath()
    trailCtx.moveTo(x0 * TRAIL_SCALE, y0 * TRAIL_SCALE)
    trailCtx.lineTo(x1 * TRAIL_SCALE, y1 * TRAIL_SCALE)
    trailCtx.stroke()
    trailCtx.restore()
  }

  function rebuildTrail() {
    trailCtx.save()
    trailCtx.setTransform(1, 0, 0, 1, 0, 0)
    trailCtx.clearRect(0, 0, TRAIL_W, TRAIL_H)
    trailCtx.restore()
    state.carve.strokes.forEach((st) => {
      if (st.pts.length === 1) {
        trailDot(st.pts[0][0], st.pts[0][1], st.r)
        return
      }
      for (let i = 1; i < st.pts.length; i += 1) {
        trailSegment(st.pts[i - 1][0], st.pts[i - 1][1], st.pts[i][0], st.pts[i][1], st.r)
      }
    })
  }

  // —— 打空：凿子 ——
  function resetChisel() {
    sctx.save()
    sctx.setTransform(1, 0, 0, 1, 0, 0)
    sctx.globalCompositeOperation = 'source-over'
    sctx.clearRect(0, 0, BOARD.w, BOARD.h)
    sctx.drawImage(surfaceBase, 0, 0)
    sctx.restore()

    gctx.save()
    gctx.setTransform(1, 0, 0, 1, 0, 0)
    gctx.globalCompositeOperation = 'source-over'
    gctx.clearRect(0, 0, BOARD.w, BOARD.h)
    gctx.drawImage(glyphBase, 0, 0)
    gctx.restore()

    state.clear.cleared.fill(0)
    state.clear.damaged.fill(0)
    state.clear.clearedCount = 0
    state.clear.damagedCount = 0
  }

  function stampChisel(px, py, R) {
    const reg = layout.region
    if (px < reg.x || px > reg.x + reg.w || py < reg.y || py > reg.y + reg.h) return

    sctx.save()
    sctx.globalCompositeOperation = 'destination-out'
    sctx.beginPath()
    sctx.arc(px, py, R, 0, TAU)
    sctx.fill()
    sctx.restore()

    const Ri = R * 0.42
    gctx.save()
    gctx.globalCompositeOperation = 'destination-out'
    gctx.beginPath()
    gctx.arc(px, py, Ri, 0, TAU)
    gctx.fill()
    gctx.restore()

    const cell = GRID_CELL
    const x0 = Math.max(0, Math.floor((px - R) / cell))
    const x1 = Math.min(GRID_W - 1, Math.floor((px + R) / cell))
    const y0 = Math.max(0, Math.floor((py - R) / cell))
    const y1 = Math.min(GRID_H - 1, Math.floor((py + R) / cell))
    const R2 = R * R
    const Ri2 = Ri * Ri
    const clear = state.clear
    for (let gy = y0; gy <= y1; gy += 1) {
      const cy = gy * cell + cell / 2
      for (let gx = x0; gx <= x1; gx += 1) {
        const cx = gx * cell + cell / 2
        const d2 = (cx - px) * (cx - px) + (cy - py) * (cy - py)
        const idx = gy * GRID_W + gx
        if (d2 <= R2 && targets.regionCells[idx] && !targets.body[idx] && !clear.cleared[idx]) {
          clear.cleared[idx] = 1
          clear.clearedCount += 1
        } else if (d2 <= Ri2 && targets.body[idx] && !clear.damaged[idx]) {
          clear.damaged[idx] = 1
          clear.damagedCount += 1
        }
      }
    }
  }

  function stampChiselSegment(x0, y0, x1, y1, R) {
    const dist = Math.hypot(x1 - x0, y1 - y0)
    const stepLen = Math.max(2, R * 0.4)
    const n = Math.max(1, Math.ceil(dist / stepLen))
    for (let i = 1; i <= n; i += 1) {
      const t = i / n
      stampChisel(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, R)
    }
  }

  function replayChiselStroke(st) {
    const pts = st.pts
    if (!pts.length) return
    stampChisel(pts[0][0], pts[0][1], st.r)
    for (let i = 1; i < pts.length; i += 1) {
      stampChiselSegment(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], st.r)
    }
  }

  // —— 拉线 ——
  function linePoint(seg, p) {
    const dx = seg.x2 - seg.x1
    const dy = seg.y2 - seg.y1
    const len2 = dx * dx + dy * dy || 1
    const t = clamp(((p.x - seg.x1) * dx + (p.y - seg.y1) * dy) / len2, 0, 1)
    const perp = Math.abs((p.x - seg.x1) * dy - (p.y - seg.y1) * dx) / Math.sqrt(len2)
    return { t, perp }
  }

  function finishLineStroke(p, scale) {
    const ln = state.line
    const st = ln.stroke
    if (!st) return
    const seg = ln.lines[st.idx]
    const endGap = Math.hypot(p.x - seg.x2, p.y - seg.y2)
    const devLogical = Math.max(st.maxPerp, endGap)
    const devCss = Math.round(devLogical * scale * 10) / 10
    const pass = devCss <= LINE_TOL_CSS && st.maxT >= 0.9
    seg.status = pass ? 'done' : 'failed'
    seg.dev = devCss
    ln.stroke = null
    const next = ln.lines.findIndex((l) => l.status === 'pending')
    ln.active = next >= 0 ? next : null
    if (pass) tip('carve.lineOk')
    else tip('carve.lineFail', { d: String(devCss) })
    emit()
    render()
  }

  function retryFailed() {
    if (state.sub !== 'line' || state.line.stroke || state.busy) return
    const ln = state.line
    const failed = ln.lines.map((l, i) => (l.status === 'failed' ? i : -1)).filter((i) => i >= 0)
    if (!failed.length) return
    failed.forEach((i) => {
      ln.lines[i].status = 'pending'
      ln.lines[i].dev = null
    })
    ln.active = failed[0]
    emit()
    render()
  }

  // —— 动效循环：上版刷水 / 辅助刻 / 辅助打空 / 修版 ——
  let raf = null

  function finishWet() {
    state.wet = null
    state.busy = null
    if (onBusy) onBusy(null)
    state.sub = 'carve'
    if (onSub) onSub('carve')
    if (onAlignErr) onAlignErr(state.align.commitErr)
    emit()
    render()
  }

  function finishAssistCarve() {
    trailCtx.save()
    trailCtx.setTransform(1, 0, 0, 1, 0, 0)
    trailCtx.globalCompositeOperation = 'source-over'
    trailCtx.drawImage(outlineArt, 0, 0)
    trailCtx.restore()
    state.assist = null
    state.busy = null
    refreshCoverage()
    if (onBusy) onBusy(null)
    emit()
    render()
  }

  function stepAssistClear(now) {
    const a = state.assist
    if (!a || a.type !== 'clear') return
    const p = clamp((now - a.t0) / a.dur, 0, 1)
    const targetCount = Math.floor(p * a.list.length)
    if (targetCount <= a.cursor) return
    sctx.save()
    sctx.globalCompositeOperation = 'destination-out'
    sctx.fillStyle = '#000'
    for (let i = a.cursor; i < targetCount; i += 1) {
      const idx = a.list[i]
      const gx = idx % GRID_W
      const gy = Math.floor(idx / GRID_W)
      const cx = gx * GRID_CELL + GRID_CELL / 2
      const cy = gy * GRID_CELL + GRID_CELL / 2
      if (!state.clear.cleared[idx]) {
        state.clear.cleared[idx] = 1
        state.clear.clearedCount += 1
      }
      sctx.fillRect(cx - 2.6, cy - 2.6, 5.2, 5.2)
    }
    sctx.restore()
    a.cursor = targetCount
  }

  function finishAssistClear() {
    stepAssistClear(state.assist.t0 + state.assist.dur)
    state.assist = null
    state.busy = null
    if (onBusy) onBusy(null)
    emit()
    render()
  }

  let assistEmitAt = 0
  function pump(now) {
    raf = null
    if (state.wet && now - state.wet.t0 >= state.wet.dur) finishWet()
    if (state.assist) {
      const a = state.assist
      if (now - a.t0 >= a.dur) {
        if (a.type === 'carve') finishAssistCarve()
        else finishAssistClear()
      } else if (a.type === 'clear') {
        stepAssistClear(now)
        if (now - assistEmitAt > 160) {
          assistEmitAt = now
          emit()
        }
      }
    }
    if (state.retouch && now - state.retouch.t0 >= state.retouch.dur) {
      state.retouch = null
      state.busy = null
      if (onBusy) onBusy(null)
    }
    render()
    if (state.wet || state.assist || state.retouch) {
      raf = requestAnimationFrame(pump)
    }
  }

  function ensureLoop() {
    if (!raf && (state.wet || state.assist || state.retouch)) {
      raf = requestAnimationFrame(pump)
    }
  }

  // —— 对外动作 ——
  function pressPaper() {
    if (state.sub !== 'align' || state.wet || state.busy) return
    state.align.commitErr = errOf(state.paper.dx, state.paper.dy)
    state.wet = { t0: performance.now(), dur: 660 }
    state.busy = 'wet'
    if (onBusy) onBusy('wet')
    ensureLoop()
  }

  function assistCarve() {
    if (state.sub !== 'carve' || state.busy) return
    state.assist = { type: 'carve', t0: performance.now(), dur: 2400 }
    state.assisted = true
    state.busy = 'assistCarve'
    if (onBusy) onBusy('assistCarve')
    emit()
    ensureLoop()
  }

  function assistClear() {
    if (state.sub !== 'clear' || state.busy) return
    const list = []
    for (let idx = 0; idx < GRID_W * GRID_H; idx += 1) {
      if (targets.regionCells[idx] && !targets.body[idx] && !state.clear.cleared[idx]) list.push(idx)
    }
    if (!list.length) return
    state.assist = { type: 'clear', t0: performance.now(), dur: 1700, list, cursor: 0 }
    state.assisted = true
    state.busy = 'assistClear'
    if (onBusy) onBusy('assistClear')
    emit()
    ensureLoop()
  }

  function retouch() {
    if (state.sub !== 'clear' || state.retouched || state.busy) return
    state.retouched = true
    state.retouch = { t0: performance.now(), dur: 760 }
    state.busy = 'retouch'
    if (onBusy) onBusy('retouch')
    emit()
    ensureLoop()
  }

  function undo() {
    if (state.busy) return
    if (state.sub === 'carve') {
      if (!state.carve.strokes.length) {
        tip('carve.noUndo')
        return
      }
      state.carve.strokes.pop()
      rebuildTrail()
      refreshCoverage()
    } else if (state.sub === 'clear') {
      if (!state.clear.strokes.length) {
        tip('carve.noUndo')
        return
      }
      state.clear.strokes.pop()
      resetChisel()
      state.clear.strokes.forEach((st) => replayChiselStroke(st))
    } else if (state.sub === 'line') {
      const ln = state.line
      let last = -1
      for (let i = ln.lines.length - 1; i >= 0; i -= 1) {
        if (ln.lines[i].status !== 'pending') {
          last = i
          break
        }
      }
      if (last < 0) {
        tip('carve.noUndo')
        return
      }
      ln.lines[last].status = 'pending'
      ln.lines[last].dev = null
      ln.active = last
      ln.stroke = null
    } else {
      tip('carve.noUndo')
      return
    }
    emit()
    render()
  }

  function enterSub(next) {
    if (state.busy) return
    state.sub = next
    if (next === 'clear') refreshCoverage()
    if (next === 'line' && state.line.active == null) {
      const first = state.line.lines.findIndex((l) => l.status === 'pending')
      state.line.active = first >= 0 ? first : null
    }
    if (onSub) onSub(next)
    emit()
    render()
  }

  function getCarveData() {
    refreshCoverage()
    const attempted = state.line.lines.filter((l) => l.status !== 'pending')
    const devs = attempted.map((l) => l.dev).filter((d) => typeof d === 'number')
    return {
      alignErr: Math.round((state.align.commitErr ?? state.align.liveErr) * 10) / 10,
      outlineCover: Math.round(state.cover * 1000) / 1000,
      cleanRate: Math.round((targets.totalBlank ? state.clear.clearedCount / targets.totalBlank : 0) * 1000) / 1000,
      damageRate: Math.round((targets.totalBody ? state.clear.damagedCount / targets.totalBody : 0) * 1000) / 1000,
      lineStraight: state.line.lines.every((l) => l.status === 'done'),
      lineDev: devs.length ? Math.round((devs.reduce((a, b) => a + b, 0) / devs.length) * 10) / 10 : 0,
      retouched: !!state.retouched,
      assisted: !!state.assisted,
      glyphCover: state.glyphCover.map((v) => Math.round(v * 1000) / 1000),
      // 打空结果掩码（2 bit / 格）：印品合成据此判断哪些空白没凿净、哪些字身被误伤
      mask: packMask(state.clear.cleared, state.clear.damaged, GRID_W * GRID_H),
    }
  }

  // —— 指针交互 ——
  function pointFrom(e) {
    const rect = canvas.getBoundingClientRect()
    if (!rect.width || !rect.height) return null
    return {
      x: ((e.clientX - rect.left) / rect.width) * BOARD.w,
      y: ((e.clientY - rect.top) / rect.height) * BOARD.h,
      scale: rect.width / BOARD.w,
    }
  }

  function onDown(e) {
    if (e.pointerType === 'mouse' && e.button !== 0) return
    const p = pointFrom(e)
    if (!p) return
    if (state.busy || state.wet) return
    e.preventDefault()
    try {
      canvas.setPointerCapture(e.pointerId)
    } catch {
      // 旧浏览器不支持指针捕获时仍可拖动（只要指针不离开画布）
    }

    if (state.sub === 'align') {
      state.drag = { ox: state.paper.dx, oy: state.paper.dy, sx: p.x, sy: p.y }
      canvas.classList.add('is-dragging')
      return
    }
    if (state.sub === 'carve') {
      const r = state.toolR
      state.carve.drawing = { r, pts: [[p.x, p.y]] }
      trailDot(p.x, p.y, r)
      render()
      scheduleMetrics()
      return
    }
    if (state.sub === 'clear') {
      const R = state.chiselW / 2
      state.clear.drawing = { r: R, pts: [[p.x, p.y]] }
      stampChisel(p.x, p.y, R)
      render()
      scheduleMetrics()
      return
    }
    if (state.sub === 'line') {
      const ln = state.line
      if (ln.stroke) return
      const idx = ln.active
      if (idx == null || !ln.lines[idx] || ln.lines[idx].status !== 'pending') {
        tip('carve.tip.pending')
        return
      }
      const seg = ln.lines[idx]
      if (Math.hypot(p.x - seg.x1, p.y - seg.y1) > 64) {
        tip('carve.tip.start')
        return
      }
      const proj = linePoint(seg, p)
      ln.stroke = { idx, maxPerp: proj.perp, maxT: proj.t, scale: p.scale }
      render()
    }
  }

  function onMove(e) {
    const p = pointFrom(e)
    if (!p) return
    if (state.sub === 'align') {
      const d = state.drag
      if (!d) return
      state.paper.dx = clamp(d.ox + (p.x - d.sx), -330, 330)
      state.paper.dy = clamp(d.oy + (p.y - d.sy), -300, 300)
      state.align.liveErr = errOf(state.paper.dx, state.paper.dy)
      emitAlign()
      render()
      return
    }
    if (state.busy || state.wet) return

    if (state.sub === 'carve') {
      const dr = state.carve.drawing
      if (!dr) return
      const last = dr.pts[dr.pts.length - 1]
      if (Math.hypot(p.x - last[0], p.y - last[1]) < 1.2) return
      trailSegment(last[0], last[1], p.x, p.y, dr.r)
      dr.pts.push([p.x, p.y])
      render()
      scheduleMetrics()
      return
    }
    if (state.sub === 'clear') {
      const dr = state.clear.drawing
      if (!dr) return
      const last = dr.pts[dr.pts.length - 1]
      if (Math.hypot(p.x - last[0], p.y - last[1]) < 1) return
      stampChiselSegment(last[0], last[1], p.x, p.y, dr.r)
      dr.pts.push([p.x, p.y])
      render()
      scheduleMetrics()
      return
    }
    if (state.sub === 'line') {
      const st = state.line.stroke
      if (!st) return
      const seg = state.line.lines[st.idx]
      const proj = linePoint(seg, p)
      if (proj.perp > st.maxPerp) st.maxPerp = proj.perp
      if (proj.t > st.maxT) st.maxT = proj.t
      render()
    }
  }

  function onUp(e) {
    canvas.classList.remove('is-dragging')
    if (state.sub === 'align') {
      state.drag = null
      return
    }
    if (e.type === 'pointercancel') {
      if (state.sub === 'carve') state.carve.drawing = null
      else if (state.sub === 'clear') state.clear.drawing = null
      else if (state.sub === 'line') state.line.stroke = null
      render()
      return
    }
    const p = pointFrom(e)
    if (!p) return

    if (state.sub === 'carve') {
      const dr = state.carve.drawing
      if (!dr) return
      state.carve.drawing = null
      state.carve.strokes.push({ r: dr.r, pts: dr.pts })
      refreshCoverage()
      emit()
      render()
      return
    }
    if (state.sub === 'clear') {
      const dr = state.clear.drawing
      if (!dr) return
      state.clear.drawing = null
      state.clear.strokes.push({ r: dr.r, pts: dr.pts })
      emit()
      render()
      return
    }
    if (state.sub === 'line') {
      const st = state.line.stroke
      if (!st) return
      finishLineStroke(p, st.scale)
    }
  }

  let metricsTimer = null
  function scheduleMetrics() {
    if (metricsTimer) return
    metricsTimer = window.setTimeout(() => {
      metricsTimer = null
      refreshCoverage()
      emit()
    }, 120)
  }

  canvas.addEventListener('pointerdown', onDown)
  canvas.addEventListener('pointermove', onMove)
  canvas.addEventListener('pointerup', onUp)
  canvas.addEventListener('pointercancel', onUp)

  function destroy() {
    canvas.removeEventListener('pointerdown', onDown)
    canvas.removeEventListener('pointermove', onMove)
    canvas.removeEventListener('pointerup', onUp)
    canvas.removeEventListener('pointercancel', onUp)
    if (raf) cancelAnimationFrame(raf)
    if (metricsTimer) clearTimeout(metricsTimer)
    raf = null
    metricsTimer = null
    canvas.classList.remove('is-dragging')
  }

  emitAlign()
  emit()
  render()

  return {
    getStartedAt: () => startedAt,
    getMetrics: snapshot,
    getAlignErr: () => state.align.liveErr,
    setToolR: (r) => {
      const v = Number(r)
      state.toolR = clamp(Number.isFinite(v) ? v : KNIFE_RADIUS.def, KNIFE_RADIUS.min, KNIFE_RADIUS.max)
    },
    setChiselW: (w) => {
      const v = Number(w)
      state.chiselW = clamp(Number.isFinite(v) ? v : CHISEL_WIDTH.def, CHISEL_WIDTH.min, CHISEL_WIDTH.max)
    },
    pressPaper,
    assistCarve,
    assistClear,
    retouch,
    undo,
    enterSub,
    retryFailed,
    getCarveData,
    destroy,
  }
}
