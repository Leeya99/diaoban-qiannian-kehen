// 制版版面几何（design.md 6.3）：一块 960 × 640 的逻辑版面，四小步共用
// 文字按传统竖排：每列自上而下，列自右向左；2–3 字一列，4–6 字两列
// 版面字形一律左右镜像（版上刻的是反字）；纸样与版面共用同一套坐标，对正后完全重合

import { DRAFT_FONT_STACK } from '../data/draft.js'

export const BOARD = { w: 960, h: 640 }
export const BOARD_RECT = { x: 70, y: 50, w: 820, h: 540 }

// 界面与 Canvas 共用的字体族（统一取自 data/draft.js，避免写样与刻版字形不一致）
export const CANVAS_FONTS = DRAFT_FONT_STACK

export const GRID_CELL = 4
export const GRID_W = BOARD.w / GRID_CELL // 240
export const GRID_H = BOARD.h / GRID_CELL // 160
export const TRAIL_SCALE = 0.5
export const TRAIL_W = BOARD.w * TRAIL_SCALE // 480
export const TRAIL_H = BOARD.h * TRAIL_SCALE // 320

// 拉线直线偏差容差（CSS 像素）。design.md 原始理想值为 3px，实测鼠标 / 触屏抖动过大，
// 按可操作性放宽为 10px（v2.10 记录），判定同时要求拉到终点（行程 ≥ 90%）
export const LINE_TOL_CSS = 10

export const KNIFE_RADIUS = { min: 8, max: 24, def: 14 }
export const CHISEL_WIDTH = { min: 12, max: 40, def: 24 }

export function buildLayout(text, font) {
  const raw = Array.from(String(text || '雕版印刷')).filter((c) => c.trim())
  const chars = raw.slice(0, 6)
  const n = chars.length || 2
  const cols = Math.ceil(n / 3)
  const rows = Math.ceil(n / cols)

  const padX = 46
  const padY = 42
  const colStep = 180
  const frameW = cols * colStep + padX * 2
  const frameH = 440
  const frame = {
    x: (BOARD.w - frameW) / 2,
    y: (BOARD.h - frameH) / 2,
    w: frameW,
    h: frameH,
  }
  const rowH = (frameH - padY * 2) / rows
  const fontSize = Math.min(150, Math.floor(Math.min(colStep, rowH) * 0.86))

  // 先按阅读位置排字，再整体左右镜像（x → BOARD.w − x），使版上为反字
  const glyphs = chars.map((ch, i) => {
    const c = Math.floor(i / rows)
    const r = i % rows
    const ox = frame.x + frame.w - padX - colStep / 2 - c * colStep
    const oy = frame.y + padY + rowH * (r + 0.5)
    return { ch, x: BOARD.w - ox, y: oy }
  })

  // 拉线线段：版框四边（顺时针）+ 界行（分列竖线）
  const segments = [
    { id: 'frame-top', kind: 'frame', x1: frame.x, y1: frame.y, x2: frame.x + frame.w, y2: frame.y },
    { id: 'frame-right', kind: 'frame', x1: frame.x + frame.w, y1: frame.y, x2: frame.x + frame.w, y2: frame.y + frame.h },
    { id: 'frame-bottom', kind: 'frame', x1: frame.x + frame.w, y1: frame.y + frame.h, x2: frame.x, y2: frame.y + frame.h },
    { id: 'frame-left', kind: 'frame', x1: frame.x, y1: frame.y + frame.h, x2: frame.x, y2: frame.y },
  ]
  for (let k = 1; k < cols; k += 1) {
    const x = frame.x + padX + k * colStep
    segments.push({ id: `rule-${k}`, kind: 'rule', x1: x, y1: frame.y, x2: x, y2: frame.y + frame.h })
  }

  // 打空计分区域：版框内缩 14px（含字周围的空白）
  const region = { x: frame.x + 14, y: frame.y + 14, w: frame.w - 28, h: frame.h - 28 }

  return { text: chars.join(''), font, fontSize, cols, rows, frame, glyphs, segments, region }
}

export function glyphFont(layout) {
  const stack = CANVAS_FONTS[layout.font] || CANVAS_FONTS.song
  return `400 ${layout.fontSize}px ${stack}`
}

// 在同一个字形变换下绘制（版上反字：绕自身中心左右翻转）
export function eachGlyph(ctx, layout, draw, ox = 0, oy = 0) {
  const font = glyphFont(layout)
  layout.glyphs.forEach((g) => {
    ctx.save()
    ctx.translate(g.x + ox, g.y + oy)
    ctx.scale(-1, 1)
    ctx.font = font
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    draw(g)
    ctx.restore()
  })
}
