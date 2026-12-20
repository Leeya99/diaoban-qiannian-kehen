import { pick } from '../i18n/LangContext.jsx'

// 代表作字段以「；」（英文用 "; "）分隔为条目：卡片取前 2 项，详情列全
export function workItems(field, lang) {
  const raw = pick(field, lang).trim()
  if (!raw) return []
  const sep = lang === 'zh' ? '；' : '; '
  return raw
    .split(sep)
    .map((item) => item.trim())
    .filter(Boolean)
}
