// 印品合成（design.md 6.4 / 6.5，step-7）
// 把「刻成什么样」×「墨刷得匀不匀」×「擦了几圈」×「揭纸平不平缓」合成为一张印品图：
//   · 底版：以写样文字（镜像字形）为本，按逐字轮廓覆盖率 glyphCover 蚀去漏刻的笔画（刻漏 → 缺笔画）
//   · 打空：按 carve.mask 还原——误伤的字身格被挖去（字缺笔）、没凿净的空白格留着墨（糊版）
//   · 刷墨：print.zones（4×3 分区着墨）与擦印圈数决定各处墨色浓淡（墨不匀就真的印不匀）
//   · 揭纸：tear 为真时纸面出现撕裂与破角
// 同一个函数供屏幕展示（约 720–1440 px 宽）与导出 PNG（1800 px 宽）复用。

import { BOARD, GRID_H, GRID_W, glyphFont } from './carveLayout.js'
import { unpackMask } from './carveMask.js'

// 印品画幅基准（3:2，与版面同比例）；实际渲染按 width 等比缩放
export const PRINT_SHEET = { w: 1200, h: 800 }
// 刷墨分区：版面均分 4 列 × 3 行，共 12 区（PrintStep 与合成共用同一口径）
export const PRINT_ZONES = { cols: 4, rows: 3 }
export const PRINT_EXPORT_WIDTH = 1800

const INK = [32, 25, 19]
const PAPER_A = [247, 240, 225]
const PAPER_B = [232, 219, 194]
const SEAL_STROKES = ['雕', '版', '印', '刷']

function lcg(seed) {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }
}

function makeCanvas(w, h) {
  const c = document.createElement('canvas')
  c.width = Math.max(1, Math.round(w))
  c.height = Math.max(1, Math.round(h))
  return c
}

function roundRectPath(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2)
  ctx.beginPath()
  ctx.moveTo(x + rr, y)
  ctx.arcTo(x + w, y, x + w, y + h, rr)
  ctx.arcTo(x + w, y + h, x, y + h, rr)
  ctx.arcTo(x, y + h, x, y, rr)
  ctx.arcTo(x, y, x + w, y, rr)
  ctx.closePath()
}

// 蚀去半径：轮廓覆盖率越低，笔画被蚀得越细、断得越明显（0.95 以上不蚀）
function erodeRadius(cover) {
  if (typeof cover !== 'number' || cover >= 0.95) return 0
  return Math.max(1, Math.min(6, Math.round((0.95 - cover) * 8)))
}

const ERODE_OFFSETS = (() => {
  const cache = []
  for (let r = 0; r <= 8; r += 1) {
    const list = []
    for (let dy = -r; dy <= r; dy += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        if (dx * dx + dy * dy <= r * r + r * 0.5) list.push([dx, dy])
      }
    }
    cache.push(list)
  }
  return cache
})()

// 逐像素确定性噪声（同一版每次合成结果一致）
function hash01(x, y, seed) {
  let h = (x * 374761393 + y * 668265263 + seed * 69069) >>> 0
  h = ((h ^ (h >>> 13)) * 1274126177) >>> 0
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}

// 逐字生成字身覆盖（0–1，含按覆盖率做的腐蚀与断笔），写入 body（Float32Array，按版面像素）
function buildBodyMask(layout, glyphCover) {
  const W = BOARD.w
  const H = BOARD.h
  const body = new Float32Array(W * H)
  const covers = Array.isArray(glyphCover) && glyphCover.length === layout.glyphs.length ? glyphCover : null
  layout.glyphs.forEach((g, gi) => {
    const cover = covers ? Math.max(0, Math.min(1, Number(covers[gi]))) : 1
    const radius = erodeRadius(cover)
    const R = Math.ceil(layout.fontSize * 1.2)
    const size = R * 2
    const c = makeCanvas(size, size)
    const cctx = c.getContext('2d', { willReadFrequently: true })
    cctx.save()
    cctx.translate(R, R)
    cctx.scale(-1, 1)
    cctx.font = glyphFont(layout)
    cctx.textAlign = 'center'
    cctx.textBaseline = 'middle'
    cctx.fillStyle = '#fff'
    cctx.fillText(g.ch, 0, 0)
    cctx.restore()
    const data = cctx.getImageData(0, 0, size, size).data
    const gx0 = Math.round(g.x) - R
    const gy0 = Math.round(g.y) - R
    // 漏刻造成的断笔：按覆盖率随机凿掉一些 2×2 小块（覆盖率越低掉得越多）
    const dropProb = Math.max(0, Math.min(0.35, (0.95 - cover) * 0.35))
    const dropped = (bx, by) =>
      dropProb > 0 && hash01(Math.floor(bx / 3), Math.floor(by / 3), gi + 17) < dropProb
    const offs = ERODE_OFFSETS[radius]
    if (!radius) {
      for (let y = 0; y < size; y += 1) {
        const by = gy0 + y
        if (by < 0 || by >= H) continue
        for (let x = 0; x < size; x += 1) {
          const bx = gx0 + x
          if (bx < 0 || bx >= W) continue
          const a = data[(y * size + x) * 4 + 3]
          if (a > 6) {
            const v = a / 255
            const idx = by * W + bx
            if (v > body[idx]) body[idx] = v
          }
        }
      }
      return
    }
    // 腐蚀：输出像素 = 邻域内最小 alpha（笔画向内收缩，窄笔处直接断开 → 缺笔画）
    const alphaAt = (x, y) => (x < 0 || y < 0 || x >= size || y >= size ? 0 : data[(y * size + x) * 4 + 3])
    for (let y = 0; y < size; y += 1) {
      const by = gy0 + y
      if (by < 0 || by >= H) continue
      for (let x = 0; x < size; x += 1) {
        if (alphaAt(x, y) < 8) continue
        const bx = gx0 + x
        if (bx < 0 || bx >= W) continue
        if (dropped(bx, by)) continue
        let m = 255
        for (let k = 0; k < offs.length; k += 1) {
          const v = alphaAt(x + offs[k][0], y + offs[k][1])
          if (v < m) {
            m = v
            if (m === 0) break
          }
        }
        if (m > 24) {
          // 剩余笔画给实墨（不留半透明灰影，缺的就是缺，剩下的仍是黑字）
          const v = Math.min(1, 0.6 + (m / 255) * 0.4)
          const idx = by * W + bx
          if (v > body[idx]) body[idx] = v
        }
      }
    }
  })
  return body
}

// 打空掩码：优先用制版引擎导出的真实格栅掩码；缺失（旧存档）时按 cleanRate / damageRate 统计还原
function resolveMasks(carve, body, layout) {
  const n = GRID_W * GRID_H
  if (carve && typeof carve.mask === 'string' && carve.mask.length > 0) {
    return unpackMask(carve.mask, n)
  }
  const cleared = new Uint8Array(n)
  const damaged = new Uint8Array(n)
  const clean = typeof carve?.cleanRate === 'number' ? carve.cleanRate : 1
  const damage = typeof carve?.damageRate === 'number' ? carve.damageRate : 0
  const region = layout.region
  const rnd = lcg(20261220)
  for (let gy = 0; gy < GRID_H; gy += 1) {
    const py = gy * 4 + 2
    for (let gx = 0; gx < GRID_W; gx += 1) {
      const px = gx * 4 + 2
      const idx = gy * GRID_W + gx
      const inRegion = px >= region.x && px <= region.x + region.w && py >= region.y && py <= region.y + region.h
      const isBody = body[py * BOARD.w + px] > 0.3
      if (isBody) {
        if (rnd() < damage) damaged[idx] = 1
        cleared[idx] = 1
      } else if (inRegion) {
        // 没凿净的空白成片出现（8px 团块）+ 少量零散，避免像雪花噪点
        const clump = hash01(gx >> 1, gy >> 1, 91)
        const fine = hash01(gx, gy, 57)
        if (clump * 0.7 + fine * 0.3 < clean) cleared[idx] = 1
      } else {
        cleared[idx] = 1
      }
    }
  }
  return { cleared, damaged }
}

// 在版面坐标系里合出一张「版上墨层」（RGBA，黑墨按 alpha 沾在版面上）
function buildInkLayer(canvas, layout, carve, print) {
  const W = BOARD.w
  const H = BOARD.h
  const ctx = canvas.getContext('2d')
  const img = ctx.createImageData(W, H)
  const data = img.data
  const body = buildBodyMask(layout, carve?.glyphCover)
  const { cleared, damaged } = resolveMasks(carve, body, layout)
  const region = layout.region
  // 分区口径与 PrintStep 一致：按版框 layout.frame 均分（不是整块版面的边距）
  const zFrame = layout.frame || { x: 254, y: 100, w: 452, h: 440 }

  const zc = PRINT_ZONES.cols
  const zr = PRINT_ZONES.rows
  const zones =
    Array.isArray(print?.zones) && print.zones.length === zc * zr
      ? print.zones.map((v) => Math.max(0, Math.min(1.2, Number(v) || 0)))
      : new Array(zc * zr).fill(1)
  const rubs = typeof print?.rubs === 'number' ? print.rubs : 14
  const rubF = Math.max(0.2, Math.min(1, rubs / 13))
  const inkColor = print?.evenness === 0 && rubs === 0 ? 0.8 : 1

  // 分区查表：像素 → 分区
  const colAt = new Uint8Array(W)
  for (let x = 0; x < W; x += 1) {
    const fx = Math.min(0.9999, Math.max(0, (x - zFrame.x) / zFrame.w))
    colAt[x] = Math.floor(fx * zc)
  }
  const rowAt = new Uint8Array(H)
  for (let y = 0; y < H; y += 1) {
    const fy = Math.min(0.9999, Math.max(0, (y - zFrame.y) / zFrame.h))
    rowAt[y] = Math.floor(fy * zr)
  }

  const rnd = lcg(8675309)
  for (let y = 0; y < H; y += 1) {
    const zr0 = rowAt[y] * zc
    const inRow = y >= region.y && y <= region.y + region.h
    const gy = (y >> 2) * GRID_W
    for (let x = 0; x < W; x += 1) {
      const i = y * W + x
      const b = body[i]
      const cell = gy + (x >> 2)
      const zd = zones[zr0 + colAt[x]] ?? 1
      // 该处墨量：分区着墨（墨少的地方发虚发浅、墨多的地方浓黑）× 擦印转移 × 纸墨颗粒
      const grain = 0.86 + 0.28 * rnd()
      const dZone = 0.16 + 0.84 * Math.pow(Math.min(1, Math.max(0, zd)), 1.12)
      const dens = dZone * (0.32 + 0.68 * rubF) * grain * inkColor
      let a = 0
      if (b > 0.03) {
        // 字身：误伤处被凿掉 → 缺笔画；其余按墨量决定深浅（弱墨区字迹发浅，低到 0.2 左右）
        if (!damaged[cell]) a = Math.min(1, b * Math.max(0.2, Math.min(1, dens * 1.1)))
      } else if (inRow && x >= region.x && x <= region.x + region.w) {
        // 没凿净的空白：留着一层墨 → 糊版（字间灰墨块，边缘带飞白颗粒）
        if (!cleared[cell]) {
          const cloud = 0.55 + 0.45 * hash01(Math.floor(x / 9), Math.floor(y / 9), 23)
          const speck = 0.72 + 0.28 * hash01(Math.floor(x / 2), Math.floor(y / 2), 71)
          a = Math.min(0.8, 0.62 * Math.max(0.35, Math.min(1, dens)) * cloud * speck)
        }
      }
      if (a > 0.008) {
        const p = i * 4
        data[p] = INK[0]
        data[p + 1] = INK[1]
        data[p + 2] = INK[2]
        data[p + 3] = Math.round(Math.min(1, a) * 255)
      }
    }
  }
  ctx.putImageData(img, 0, 0)

  // 版框与界行（印刷后成为版框线）：线直为真画直线，否则按拉线偏差加一点抖动
  const straight = carve?.lineStraight !== false
  const avgZone = zones.reduce((a, b) => a + b, 0) / zones.length
  const lineInk = Math.max(0.35, Math.min(0.95, (0.25 + 0.75 * avgZone) * (0.4 + 0.6 * rubF) * 0.92))
  const jrnd = lcg(424242)
  ctx.strokeStyle = `rgba(${INK[0]},${INK[1]},${INK[2]},1)`
  ctx.lineCap = 'round'
  layout.segments.forEach((seg) => {
    const wob = straight ? 0 : 3.2
    ctx.globalAlpha = lineInk * (straight ? 1 : 0.72)
    ctx.lineWidth = seg.kind === 'frame' ? 6 : 4
    ctx.beginPath()
    const steps = 6
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps
      const jx = wob ? (jrnd() - 0.5) * 2 * wob : 0
      const jy = wob ? (jrnd() - 0.5) * 2 * wob : 0
      const px = seg.x1 + (seg.x2 - seg.x1) * t + jx
      const py = seg.y1 + (seg.y2 - seg.y1) * t + jy
      if (s === 0) ctx.moveTo(px, py)
      else ctx.lineTo(px, py)
    }
    ctx.stroke()
  })
  ctx.globalAlpha = 1
  return canvas
}

// 毛边纸张路径（在 1200×800 基准坐标里）
function paperPath(ctx, rnd) {
  const w = PRINT_SHEET.w
  const h = PRINT_SHEET.h
  const m = 10
  ctx.beginPath()
  const edge = (x0, y0, x1, y1, nx, ny) => {
    const len = Math.hypot(x1 - x0, y1 - y0)
    const n = Math.max(2, Math.round(len / 46))
    for (let i = 1; i <= n; i += 1) {
      const t = i / n
      const j = (rnd() - 0.5) * 2 * 5.5
      ctx.lineTo(x0 + (x1 - x0) * t + nx * j, y0 + (y1 - y0) * t + ny * j)
    }
  }
  ctx.moveTo(m + (rnd() - 0.5) * 6, m + (rnd() - 0.5) * 6)
  edge(m, m, w - m, m, 0, 1)
  edge(w - m, m, w - m, h - m, 1, 0)
  edge(w - m, h - m, m, h - m, 0, 1)
  edge(m, h - m, m, m, 1, 0)
  ctx.closePath()
}

function drawPaper(ctx, rnd) {
  const w = PRINT_SHEET.w
  const h = PRINT_SHEET.h
  const g = ctx.createLinearGradient(0, 0, w, h)
  g.addColorStop(0, `rgb(${PAPER_A[0]},${PAPER_A[1]},${PAPER_A[2]})`)
  g.addColorStop(0.55, 'rgb(242,233,214)')
  g.addColorStop(1, `rgb(${PAPER_B[0]},${PAPER_B[1]},${PAPER_B[2]})`)
  ctx.fillStyle = g
  ctx.fillRect(0, 0, w, h)
  // 纸纤维：细短横纹与淡斑
  for (let i = 0; i < 1500; i += 1) {
    const x = rnd() * w
    const y = rnd() * h
    const len = 4 + rnd() * 22
    const dark = rnd() < 0.55
    ctx.strokeStyle = dark ? `rgba(150,128,96,${0.035 + rnd() * 0.06})` : `rgba(255,252,240,${0.05 + rnd() * 0.08})`
    ctx.lineWidth = 0.6 + rnd() * 0.9
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.lineTo(x + len, y + (rnd() - 0.5) * 3.2)
    ctx.stroke()
  }
  for (let i = 0; i < 26; i += 1) {
    const x = rnd() * w
    const y = rnd() * h
    const r = 40 + rnd() * 130
    const rg = ctx.createRadialGradient(x, y, 0, x, y, r)
    const warm = rnd() < 0.5
    rg.addColorStop(0, warm ? 'rgba(176,150,108,0.05)' : 'rgba(255,250,236,0.08)')
    rg.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.fillStyle = rg
    ctx.beginPath()
    ctx.arc(x, y, r, 0, Math.PI * 2)
    ctx.fill()
  }
  // 四周略深（旧纸）
  const vg = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.34, w / 2, h / 2, Math.max(w, h) * 0.68)
  vg.addColorStop(0, 'rgba(0,0,0,0)')
  vg.addColorStop(1, 'rgba(120,96,60,0.16)')
  ctx.fillStyle = vg
  ctx.fillRect(0, 0, w, h)
}

// 朱印：右下角留白处，朱文方印「雕版印刷」
function drawSeal(ctx, rnd, strength) {
  const size = 66
  const sx = 1014
  const sy = 706
  ctx.save()
  ctx.translate(sx + size / 2, sy + size / 2)
  ctx.rotate((-3 * Math.PI) / 180)
  ctx.globalAlpha = Math.min(0.92, 0.55 + 0.35 * strength)
  ctx.fillStyle = '#a83a2c'
  roundRectPath(ctx, -size / 2, -size / 2, size, size, 5)
  ctx.fill()
  ctx.strokeStyle = 'rgba(247,240,225,0.9)'
  ctx.lineWidth = 1.6
  roundRectPath(ctx, -size / 2 + 4, -size / 2 + 4, size - 8, size - 8, 3)
  ctx.stroke()
  ctx.fillStyle = 'rgba(247,240,225,0.94)'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = '600 25px "Ma Shan Zheng", "LXGW WenKai Screen", Kaiti, serif'
  // 印文自右列起读：右列 雕、版；左列 印、刷
  const cells = [
    [size * 0.25, -size * 0.22, SEAL_STROKES[0]],
    [size * 0.25, size * 0.23, SEAL_STROKES[1]],
    [-size * 0.25, -size * 0.22, SEAL_STROKES[2]],
    [-size * 0.25, size * 0.23, SEAL_STROKES[3]],
  ]
  cells.forEach(([cx, cy, ch]) => ctx.fillText(ch, cx, cy + 1))
  // 印泥不匀：随机小缺口
  ctx.globalCompositeOperation = 'destination-out'
  for (let i = 0; i < 90; i += 1) {
    const px = (rnd() - 0.5) * size
    const py = (rnd() - 0.5) * size
    ctx.globalAlpha = 0.2 + rnd() * 0.4
    ctx.beginPath()
    ctx.arc(px, py, 0.4 + rnd() * 1.5, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.restore()
}

// 揭纸过快：出现撕裂裂纹与缺角
function drawTears(ctx, rnd) {
  const w = PRINT_SHEET.w
  const h = PRINT_SHEET.h
  ctx.save()
  ctx.globalCompositeOperation = 'destination-out'
  // 右上角撕去的缺角
  ctx.beginPath()
  ctx.moveTo(w - 4, 4)
  ctx.lineTo(w - 78, 4)
  ctx.lineTo(w - 52, 22)
  ctx.lineTo(w - 64, 44)
  ctx.lineTo(w - 34, 58)
  ctx.lineTo(w - 4, 84)
  ctx.closePath()
  ctx.fill()
  // 裂纹：从缺口向下左蜿蜒
  const cracks = [
    [w - 58, 34, -70, 300, 3.4],
    [w - 40, 50, 150, 250, 2.2],
  ]
  cracks.forEach(([x0, y0, dx, len, lw]) => {
    ctx.lineWidth = lw
    ctx.lineJoin = 'round'
    ctx.beginPath()
    ctx.moveTo(x0, y0)
    const n = 9
    for (let i = 1; i <= n; i += 1) {
      const t = i / n
      ctx.lineTo(x0 + dx * t + (rnd() - 0.5) * 22, y0 + len * t)
    }
    ctx.stroke()
  })
  ctx.restore()
  // 裂缝边上的浅色纸茬
  ctx.save()
  ctx.strokeStyle = 'rgba(250,244,230,0.9)'
  ctx.lineWidth = 1.2
  ctx.beginPath()
  ctx.moveTo(w - 58 + 4, 36)
  const n = 8
  for (let i = 1; i <= n; i += 1) {
    ctx.lineTo(w - 58 - 70 * (i / 9) + (rnd() - 0.5) * 14 + 4, 34 + 300 * (i / 9))
  }
  ctx.stroke()
  ctx.restore()
}

// 主入口：把印品画进给定 canvas（宽度 width px，高度按 3:2）
export function renderPrint(canvas, { layout, carve, print, wood, width = 1200 } = {}) {
  if (!canvas || typeof canvas.getContext !== 'function' || !layout) return false
  const ctx = canvas.getContext('2d')
  if (!ctx) return false
  const w = Math.max(240, Math.round(width))
  const h = Math.round((w * PRINT_SHEET.h) / PRINT_SHEET.w)
  canvas.width = w
  canvas.height = h
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  ctx.clearRect(0, 0, w, h)
  const scale = w / PRINT_SHEET.w
  ctx.setTransform(scale, 0, 0, scale, 0, 0)

  const rnd = lcg(13579246)
  // 1) 纸张底色（毛边外透明）
  ctx.save()
  paperPath(ctx, rnd)
  ctx.clip()
  drawPaper(ctx, rnd)

  // 2) 版上墨层 → 翻印到纸上（左右镜像：版上反字，印出正字；含对齐偏移）
  const inkCanvas = makeCanvas(BOARD.w, BOARD.h)
  buildInkLayer(inkCanvas, layout, carve || {}, print || {})
  const s = 1080 / BOARD.w
  const dx = (typeof print?.shiftX === 'number' ? print.shiftX : 0) * layout.frame.w * s
  const dy = (typeof print?.shiftY === 'number' ? print.shiftY : 0) * layout.frame.w * s
  // 版上反字、行序也反，翻印到纸上要整幅左右翻回来：bx → (60 + 1080 + dx) − bx·s，by → (40 + dy) + by·s
  ctx.save()
  ctx.translate(60 + 1080 + dx, 40 + dy)
  ctx.scale(-s, s)
  ctx.drawImage(inkCanvas, 0, 0)
  ctx.restore()

  // 3) 纸面浮着的细纤维（压在墨上，像是墨吃进纸里）
  for (let i = 0; i < 240; i += 1) {
    const x = rnd() * PRINT_SHEET.w
    const y = rnd() * PRINT_SHEET.h
    ctx.strokeStyle = `rgba(255,250,238,${0.03 + rnd() * 0.05})`
    ctx.lineWidth = 0.7
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.lineTo(x + 6 + rnd() * 12, y + (rnd() - 0.5) * 2)
    ctx.stroke()
  }

  // 4) 朱印：墨色越足、版面越完整，印记越实
  const inkStrength = typeof print?.evenness === 'number' ? print.evenness : 1
  drawSeal(ctx, rnd, inkStrength)

  // 5) 揭纸过快 → 撕裂
  if (print?.tear) drawTears(ctx, rnd)
  ctx.restore()
  return true
}

// 导出用：把 canvas 转成 PNG Blob（失败 / 不支持时回调 null，由界面给「长按保存」提示）
export function canvasToPngBlob(canvas) {
  return new Promise((resolve) => {
    try {
      if (typeof canvas.toBlob !== 'function') {
        resolve(null)
        return
      }
      canvas.toBlob((blob) => resolve(blob || null), 'image/png')
    } catch {
      resolve(null)
    }
  })
}
