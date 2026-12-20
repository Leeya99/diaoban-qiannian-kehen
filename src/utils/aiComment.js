// 成果页 AI 师傅点评客户端（design.md 第八节 / step-8）
// 接口：POST ${VITE_API_BASE}/api/comment，8 秒超时；任何失败都抛错，由页面静默降级为内置文案。
// VITE_API_BASE 约定：
//   · 未设置 / 空串 → 同源 '/api'（本地 vite dev / preview 代理到 127.0.0.1:3001；线上 Nginx 反代）
//   · 'off' / 'static' → 纯静态部署（GitHub Pages 等）：按钮置灰并提示去公网演示地址
//   · 'http://host:3001' → 显式跨域地址；若页面是 https 而接口是 http，浏览器按混合内容拦截，同样置灰
// 请求体把四项读数换算成百分数（与 design.md 8.1 示例一致）：刻净率 100（%）、偏移 0.9（%）等。

const ENV = import.meta.env || {}
const RAW_BASE = String(ENV.VITE_API_BASE || '').trim()
export const AI_TIMEOUT_MS = 8000

// 当前部署下 AI 点评是否可用：{ enabled, base, reason }；reason = 'static' | 'mixed' | null
export function aiConfig(env = {}) {
  const proto = env.protocol ?? (typeof window !== 'undefined' ? window.location.protocol : 'http:')
  const base = String(env.base !== undefined ? env.base : RAW_BASE).trim()
  const lower = base.toLowerCase()
  if (['off', 'static', 'disabled', 'none'].includes(lower)) return { enabled: false, base: '', reason: 'static' }
  if (/^http:\/\//i.test(base) && proto === 'https:') return { enabled: false, base, reason: 'mixed' }
  if (/^https?:\/\//i.test(base)) return { enabled: true, base: base.replace(/\/+$/, ''), reason: null }
  return { enabled: true, base: '', reason: null }
}

const pct1 = (v) => Math.round(Math.max(0, Math.min(1, Number(v) || 0)) * 1000) / 10

// 组装 /api/comment 请求体；四步数据不齐返回 null
export function buildCommentPayload(state, lang) {
  const { material, draft, carve, print, total } = state || {}
  if (!material || !draft || !carve || !print || typeof total !== 'number') return null
  return {
    lang: lang === 'en' ? 'en' : 'zh',
    material: { wood: material.wood, dried: !!material.dried },
    draft: { text: draft.text, font: draft.font },
    carve: {
      cleanRate: pct1(carve.cleanRate),
      damageRate: pct1(carve.damageRate),
      timeSpent: Math.max(0, Math.round(Number(carve.timeSpent) || 0)),
    },
    print: {
      evenness: pct1(print.evenness),
      offset: pct1(print.offset),
      rubs: Math.max(0, Math.round(Number(print.rubs) || 0)),
      tear: !!print.tear,
    },
    total: Math.max(0, Math.min(100, Math.round(total))),
  }
}

// 请求点评：成功返回 { comment, cached }；失败抛 Error（err.code 标明原因：timeout / disabled / http_* / <server error>）
export async function requestComment(payload, options = {}) {
  const cfg = options.config || aiConfig()
  if (!cfg.enabled) {
    const e = new Error(cfg.reason || 'disabled')
    e.code = cfg.reason || 'disabled'
    throw e
  }
  if (!payload) {
    const e = new Error('missing_payload')
    e.code = 'missing_payload'
    throw e
  }
  const timeoutMs = options.timeoutMs || AI_TIMEOUT_MS
  const fetchImpl = options.fetchImpl || (typeof fetch === 'function' ? fetch : null)
  if (!fetchImpl) {
    const e = new Error('no_fetch')
    e.code = 'no_fetch'
    throw e
  }
  const ctrl = typeof AbortController === 'function' ? new AbortController() : null
  const timer = setTimeout(() => {
    if (ctrl) ctrl.abort()
  }, timeoutMs)
  try {
    const res = await fetchImpl(`${cfg.base}/api/comment`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: ctrl ? ctrl.signal : undefined,
    })
    let data = null
    try {
      data = await res.json()
    } catch {
      data = null
    }
    if (!res.ok) {
      const err = new Error((data && data.error) || `http_${res.status}`)
      err.code = (data && data.error) || 'http_error'
      err.status = res.status
      throw err
    }
    const comment = data && typeof data.comment === 'string' ? data.comment.trim() : ''
    if (!comment) {
      const err = new Error('empty')
      err.code = 'empty'
      throw err
    }
    return { comment, cached: !!(data && data.cached) }
  } catch (err) {
    if (err && err.name === 'AbortError') {
      const e = new Error('timeout')
      e.code = 'timeout'
      throw e
    }
    throw err
  } finally {
    clearTimeout(timer)
  }
}
