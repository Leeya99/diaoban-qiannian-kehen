import { createContext, useContext, useEffect, useMemo, useReducer, useRef, useState } from 'react'
import { scoreTotal } from '../utils/scoring.js'

// 实践模块共享状态（design.md 7.2 / 7.3，step-7 版：接入 localStorage 持久化）
// step 表示当前解锁到哪道工序：material → draft → carve → print → result
// 各工序完成后写入自己的数据，下一步才能进行；「重置本工序」会清掉该步及其后的数据。
// 每次状态变化写入 localStorage['diaoban.work.v1']；刷新后由 applySaved() 恢复并跳到上次工序。
// localStorage 不可用（隐私模式 / 存储被禁 / 配额满）时降级为内存状态：persistOk = false，界面提示本次进度不会被保存。

export const WORK_STORAGE_KEY = 'diaoban.work.v1'

const initialState = {
  step: 'material',
  material: null, // { wood, hardness, grainDensity, dried, score }
  draft: null, // { text, font, mirrored, score }
  carve: null, // { alignErr, outlineCover, cleanRate, damageRate, lineStraight, retouched, assisted, glyphCover, mask, score }
  print: null, // { evenness, offset, rubs, tear, shiftX, shiftY, zones, score }
  total: null, // 百分制总分（四项平均）
  grade: null, // 等级 id：novice / starter / skilled / artisan / master
  comment: null, // AI 师傅点评：{ lang: 'zh'|'en', text, fallback }（step-8；fallback=true 表示内置兜底）
}

export const STEP_ORDER = ['material', 'draft', 'carve', 'print', 'result']

// 重置某一步时，同时清空它之后的所有数据，保证前后数据一致
function clearFrom(state, step) {
  const i = STEP_ORDER.indexOf(step)
  const next = { ...state, step }
  const fields = ['material', 'draft', 'carve', 'print', 'total', 'grade', 'comment']
  fields.forEach((f, idx) => {
    if (idx >= i) next[f] = null
  })
  return next
}

export function workReducer(state, action) {
  switch (action.type) {
    case 'SET_MATERIAL':
      return { ...state, material: action.payload, step: 'draft' }
    case 'SET_DRAFT':
      return { ...state, draft: action.payload, step: 'carve' }
    case 'SET_CARVE':
      return { ...state, carve: action.payload, step: 'print' }
    case 'SET_PRINT': {
      const print = action.payload
      const res = scoreTotal({
        material: state.material,
        draft: state.draft,
        carve: state.carve,
        print,
      })
      return {
        ...state,
        print,
        total: res ? res.total : null,
        grade: res ? res.grade : null,
        comment: null,
        step: 'result',
      }
    }
    case 'SET_COMMENT':
      return { ...state, comment: action.payload }
    case 'RESET_STEP':
      return clearFrom(state, action.step)
    case 'RESET_ALL':
      return { ...initialState }
    case 'HYDRATE':
      return { ...initialState, ...action.payload }
    default:
      return state
  }
}

// —— 存档读写 ——

function hasStorage() {
  try {
    const k = '__diaoban_probe__'
    window.localStorage.setItem(k, '1')
    window.localStorage.removeItem(k)
    return true
  } catch {
    return false
  }
}

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v)

// 由已完成的数据推出应该停在哪道工序（缺哪步就回哪步，避免「数据缺项还停在成果页」）
export function deriveStep(s) {
  if (!s.material) return 'material'
  if (!s.draft) return 'draft'
  if (!s.carve) return 'carve'
  if (!s.print) return 'print'
  return 'result'
}

// 只接受结构完整的字段，坏掉的字段连同其后一并丢弃；合法数据照常恢复
export function sanitizeSaved(obj) {
  const out = {}
  if (!isObj(obj)) return out
  const m = obj.material
  if (isObj(m) && typeof m.wood === 'string' && typeof m.score === 'number') {
    out.material = {
      wood: m.wood,
      hardness: Number(m.hardness) || 0,
      grainDensity: Number(m.grainDensity) || 0,
      dried: !!m.dried,
      score: m.score,
    }
  }
  const d = obj.draft
  if (out.material && isObj(d) && typeof d.text === 'string' && typeof d.font === 'string' && typeof d.score === 'number') {
    out.draft = { text: d.text, font: d.font, mirrored: true, score: d.score }
  }
  const c = obj.carve
  if (
    out.draft &&
    isObj(c) &&
    typeof c.score === 'number' &&
    ['alignErr', 'outlineCover', 'cleanRate', 'damageRate'].every((k) => typeof c[k] === 'number')
  ) {
    out.carve = {
      alignErr: c.alignErr,
      outlineCover: c.outlineCover,
      cleanRate: c.cleanRate,
      damageRate: c.damageRate,
      lineStraight: !!c.lineStraight,
      retouched: !!c.retouched,
      assisted: !!c.assisted,
      lineDev: typeof c.lineDev === 'number' ? c.lineDev : 0,
      glyphCover: Array.isArray(c.glyphCover) ? c.glyphCover.filter((v) => typeof v === 'number') : undefined,
      mask: typeof c.mask === 'string' ? c.mask : undefined,
      score: c.score,
    }
  }
  const p = obj.print
  if (
    out.carve &&
    isObj(p) &&
    typeof p.score === 'number' &&
    typeof p.evenness === 'number' &&
    typeof p.offset === 'number' &&
    typeof p.rubs === 'number'
  ) {
    out.print = {
      evenness: p.evenness,
      offset: p.offset,
      rubs: p.rubs,
      tear: !!p.tear,
      shiftX: typeof p.shiftX === 'number' ? p.shiftX : p.offset,
      shiftY: typeof p.shiftY === 'number' ? p.shiftY : 0,
      zones: Array.isArray(p.zones) ? p.zones.filter((v) => typeof v === 'number') : undefined,
      score: p.score,
    }
  }
  if (out.print) {
    const res = scoreTotal({ material: out.material, draft: out.draft, carve: out.carve, print: out.print })
    out.total = res ? res.total : null
    out.grade = res ? res.grade : null
    out.step = 'result'
  } else {
    out.total = null
    out.grade = null
    out.step = deriveStep(out)
  }
  if (out.total == null) out.step = deriveStep(out)
  // AI 师傅点评（step-8）：{ lang, text, fallback }；只在成果数据齐全时恢复
  const cm = obj.comment
  if (
    out.print &&
    isObj(cm) &&
    (cm.lang === 'zh' || cm.lang === 'en') &&
    typeof cm.text === 'string' &&
    cm.text.trim()
  ) {
    out.comment = { lang: cm.lang, text: cm.text.trim().slice(0, 600), fallback: cm.fallback === true }
  } else {
    out.comment = null
  }
  return out
}

function readSaved() {
  if (!hasStorage()) return { saved: null, persistOk: false }
  try {
    const raw = window.localStorage.getItem(WORK_STORAGE_KEY)
    if (!raw) return { saved: null, persistOk: true }
    const obj = JSON.parse(raw)
    const clean = sanitizeSaved(obj)
    return { saved: clean.material ? clean : null, persistOk: true }
  } catch {
    // 内容损坏：丢弃存档，不视为存储不可用
    return { saved: null, persistOk: true }
  }
}

const WorkContext = createContext(null)

export function WorkProvider({ children }) {
  const boot = useRef(null)
  if (boot.current === null) boot.current = readSaved()
  const [state, dispatch] = useReducer(
    workReducer,
    boot.current.saved ? { ...initialState, ...boot.current.saved } : initialState
  )
  const [persistOk, setPersistOk] = useState(boot.current.persistOk)
  const [restored, setRestored] = useState(!!boot.current.saved)
  const firstWrite = useRef(true)

  // 状态变化即写存档；回到空状态（「重新刻一版」）时清掉存档
  useEffect(() => {
    if (!persistOk) return
    try {
      const empty = !state.material && !state.draft && !state.carve && !state.print && state.step === 'material'
      if (empty) {
        window.localStorage.removeItem(WORK_STORAGE_KEY)
      } else {
        const data = {
          v: 1,
          step: deriveStep(state),
          material: state.material,
          draft: state.draft,
          carve: state.carve,
          print: state.print,
          total: state.total,
          grade: state.grade,
          comment: state.comment,
        }
        window.localStorage.setItem(WORK_STORAGE_KEY, JSON.stringify(data))
      }
      firstWrite.current = false
    } catch {
      setPersistOk(false)
    }
  }, [state, persistOk])

  const hasWork = !!(state.material || state.draft || state.carve || state.print)
  // 上次做到哪一步（用于首页 / 导航「继续上次」的工序名）
  const resumeStep = deriveStep(state)

  const value = useMemo(
    () => ({ state, dispatch, persistOk, restored, hasWork, resumeStep }),
    [state, persistOk, restored, hasWork, resumeStep]
  )
  return <WorkContext.Provider value={value}>{children}</WorkContext.Provider>
}

export function useWork() {
  const ctx = useContext(WorkContext)
  if (!ctx) throw new Error('useWork 必须在 <WorkProvider> 内使用')
  return ctx
}
