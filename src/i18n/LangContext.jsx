import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { UI } from './ui.js'

const STORAGE_KEY = 'diaoban.lang.v1'

const LangContext = createContext(null)

function readSaved() {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY)
    if (saved === 'zh' || saved === 'en') return saved
  } catch {
    // 隐私模式或禁用存储时忽略
  }
  return 'zh'
}

// 双语上下文：默认中文；切换后写入 localStorage，刷新不丢
export function LangProvider({ children }) {
  const [lang, setLang] = useState(readSaved)

  useEffect(() => {
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en'
    document.title = UI[lang]['meta.title']
    try {
      window.localStorage.setItem(STORAGE_KEY, lang)
    } catch {
      // 忽略
    }
  }, [lang])

  const t = useCallback(
    (key) => UI[lang][key] ?? UI.zh[key] ?? key,
    [lang]
  )

  const value = useMemo(() => ({ lang, setLang, t }), [lang, t])

  return <LangContext.Provider value={value}>{children}</LangContext.Provider>
}

export function useLang() {
  const ctx = useContext(LangContext)
  if (!ctx) throw new Error('useLang 必须在 <LangProvider> 内使用')
  return ctx
}

// 取双语字段：字段可以是字符串，也可以是 { zh, en }
export function pick(field, lang) {
  if (field == null) return ''
  if (typeof field === 'string') return field
  return field[lang] ?? field.zh ?? ''
}
