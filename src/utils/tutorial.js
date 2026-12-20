// 教程弹层已读状态（S2）：每个工序模块首次进入自动弹出图文引导，可跳过
// 存储不可用时静默降级：本次会话内用内存集合记住，刷新后可能再次弹出（不影响功能）
const KEY = 'diaoban.tutorial.v1'

const memory = new Set()

function readAll() {
  try {
    const raw = window.localStorage.getItem(KEY)
    if (!raw) return []
    const list = JSON.parse(raw)
    return Array.isArray(list) ? list.filter((x) => typeof x === 'string') : []
  } catch {
    return Array.from(memory)
  }
}

export function isTutorialRead(step) {
  return readAll().includes(step) || memory.has(step)
}

export function markTutorialRead(step) {
  memory.add(step)
  try {
    const list = readAll()
    if (!list.includes(step)) {
      list.push(step)
      window.localStorage.setItem(KEY, JSON.stringify(list))
    }
  } catch {
    // 隐私模式 / 存储被禁用：保留内存记录
  }
}
