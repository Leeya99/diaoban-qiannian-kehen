// 实践模块评分公式（design.md 6.1 / 6.2 / 6.3 / 6.4 / 6.5）
// 每一步都产出结构化数据，分数只由实际读数算出——做得好不好，数据会说话。

import { DRIED_BONUS, DRIED_PENALTY } from '../data/woods.js'
import { FONT_SCORES } from '../data/draft.js'

export { FONT_SCORES }
export const DRAFT_CHAR_MIN = 2
export const DRAFT_CHAR_MAX = 6
export const DRAFT_SKIP_PENALTY = 5

// 6.1 选材：木料基础分 + 干燥处理（+5 / −10）
export function scoreMaterial(wood, dried) {
  const raw = wood.base + (dried ? DRIED_BONUS : -DRIED_PENALTY)
  return {
    raw,
    score: Math.max(0, Math.min(100, raw)),
    driedDelta: dried ? DRIED_BONUS : -DRIED_PENALTY,
    base: wood.base,
  }
}

// 6.2 写样：字数适中 2–6 → +20；字体分见 data/draft.js（宋 +15 / 隶 +12 / 楷 +10 / 行 +9 / 仿宋 +8 / 草 +7）；未调整任何参数直接确认 → −5
export function scoreDraft({ text = '', font = 'song', adjusted = false }) {
  const n = Array.from(text.trim()).length
  const lengthOk = n >= DRAFT_CHAR_MIN && n <= DRAFT_CHAR_MAX
  const lengthPts = lengthOk ? 20 : 0
  const fontPts = FONT_SCORES[font] ?? 0
  const skipPenalty = adjusted ? 0 : -DRAFT_SKIP_PENALTY
  const raw = lengthPts + fontPts + skipPenalty
  return {
    raw,
    score: Math.max(0, raw),
    lengthPts,
    fontPts,
    skipPenalty,
    lengthOk,
    chars: n,
  }
}

// 6.3 制版：上版对齐 / 刻版轮廓覆盖 / 打空刻净与误伤 / 修版 / 拉线 / 超时
// 说明：六项满分相加为 110，最终得分封顶 100（design.md v2.10 注明）
export const CARVE_MAX = 100
export const CARVE_OVERTIME_SECONDS = 240

export function carveBreakdown(m) {
  const align =
    m.alignErr <= 5 ? 15 : m.alignErr <= 10 ? 10 : 4
  const outline =
    m.outlineCover >= 0.9 ? 25 : m.outlineCover >= 0.75 ? 18 : 8
  const clean =
    m.cleanRate >= 0.92 ? 35 : m.cleanRate >= 0.8 ? 26 : m.cleanRate >= 0.65 ? 16 : 8
  const damage =
    m.damageRate <= 0.03 ? 20 : m.damageRate <= 0.08 ? 14 : m.damageRate <= 0.15 ? 7 : 3
  const retouch = m.retouched ? 5 : 0
  const line = m.lineStraight ? 10 : 5
  const timeout = m.timeSpent > CARVE_OVERTIME_SECONDS ? -5 : 0
  const raw = align + outline + clean + damage + retouch + line + timeout
  return {
    align,
    outline,
    clean,
    damage,
    retouch,
    line,
    timeout,
    raw,
    score: Math.max(0, Math.min(CARVE_MAX, raw)),
  }
}

export function percent(v) {
  return Math.round(Math.max(0, Math.min(1, v)) * 1000) / 10
}

// 6.4 印刷：刷墨均匀度 / 覆纸对齐偏移 / 擦印圈数 / 揭纸平缓
// 输入读数为归一化后的原始读数：evenness 0–1、offset 0–1（偏移 ÷ 版框宽）、rubs 整数圈、tear 布尔
export const PRINT_MAX = 100
export const PRINT_RUBS_IDEAL = { min: 8, max: 20 }
export const PRINT_RUBS_OVER = 35

export function printBreakdown(m) {
  const evenness = m.evenness >= 0.85 ? 30 : m.evenness >= 0.7 ? 22 : 12
  const offset = m.offset <= 0.05 ? 25 : m.offset <= 0.12 ? 18 : 8
  const rubs =
    m.rubs >= PRINT_RUBS_IDEAL.min && m.rubs <= PRINT_RUBS_IDEAL.max
      ? 25
      : m.rubs > PRINT_RUBS_IDEAL.max && m.rubs <= PRINT_RUBS_OVER
        ? 18
        : 10
  const peel = m.tear ? 8 : 20
  const raw = evenness + offset + rubs + peel
  return {
    evenness,
    offset,
    rubs,
    peel,
    raw,
    score: Math.max(0, Math.min(PRINT_MAX, raw)),
  }
}

// 刷墨均匀度：把版面分成若干分区，每区记 0–1 的着墨覆盖；
// 均匀度 = 平均覆盖 × (1 − 变异系数)，刷得满且各处一致才接近 1，缺块或轻重悬殊都会掉下来
export function evennessFromZones(zones) {
  if (!Array.isArray(zones) || zones.length === 0) return 0
  const m = zones.reduce((a, b) => a + b, 0) / zones.length
  if (m <= 0) return 0
  const variance = zones.reduce((a, b) => a + (b - m) * (b - m), 0) / zones.length
  const cv = Math.sqrt(variance) / m
  return Math.max(0, Math.min(1, m * (1 - Math.min(1, cv))))
}

// 6.5 成果页：四项得分（选材 / 写样 / 制版 / 印刷，各 0–100）等权平均，四舍五入为百分制总分
// 等级：初学 <40 / 入门 40–59 / 熟练 60–74 / 匠人 75–89 / 大师 ≥90
export const STEP_SCORE_KEYS = ['material', 'draft', 'carve', 'print']
export const GRADES = [
  { id: 'master', min: 90 },
  { id: 'artisan', min: 75 },
  { id: 'skilled', min: 60 },
  { id: 'starter', min: 40 },
  { id: 'novice', min: 0 },
]

export function gradeOf(total) {
  const hit = GRADES.find((g) => total >= g.min)
  return hit ? hit.id : 'novice'
}

export function scoreTotal(parts) {
  const values = STEP_SCORE_KEYS.map((k) => parts?.[k]?.score)
  if (values.some((v) => typeof v !== 'number' || Number.isNaN(v))) return null
  const clamped = values.map((v) => Math.max(0, Math.min(100, v)))
  const total = Math.round(clamped.reduce((a, b) => a + b, 0) / clamped.length)
  return { parts: clamped, total, grade: gradeOf(total) }
}
