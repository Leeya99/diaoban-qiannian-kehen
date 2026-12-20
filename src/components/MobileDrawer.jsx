import { useEffect, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { NAV_ITEMS } from '../config/nav.js'
import LangToggle from './LangToggle.jsx'
import { useLang, pick } from '../i18n/LangContext.jsx'
import { NAV_INDEX } from '../i18n/ui.js'

// 移动端（<768px）底部条 + 底部抽屉导航
export default function MobileDrawer() {
  const [open, setOpen] = useState(false)
  const { lang, t } = useLang()
  const location = useLocation()

  const current =
    NAV_ITEMS.find((item) =>
      item.to === '/' ? location.pathname === '/' : location.pathname.startsWith(item.to)
    ) || NAV_ITEMS[0]

  // 路由变化时自动收起
  useEffect(() => {
    setOpen(false)
  }, [location.pathname])

  // 打开时：Esc 关闭 + 锁定页面滚动
  useEffect(() => {
    if (!open) return undefined
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setOpen(false)
    }
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  return (
    <>
      <div className="mobile-bar">
        <span className="mobile-bar__current">
          <strong>{pick(current.label, lang)}</strong>
          <span>{pick(current.sub, lang)}</span>
        </span>
        <button
          type="button"
          className="mobile-bar__btn"
          aria-expanded={open}
          aria-controls="mobile-drawer"
          onClick={() => setOpen((v) => !v)}
        >
          <span className="mobile-bar__btn-icon" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
          {t('mobile.menu')}
        </button>
      </div>

      {open && (
        <>
          <div
            className="drawer-overlay"
            aria-hidden="true"
            onClick={() => setOpen(false)}
          />
          <aside
            id="mobile-drawer"
            className="drawer"
            role="dialog"
            aria-modal="true"
            aria-label={t('drawer.aria')}
          >
            <div className="drawer__head">
              <span className="drawer__title">{t('drawer.title')}</span>
              <span className="drawer__tools">
                <LangToggle />
                <button type="button" className="drawer__close" onClick={() => setOpen(false)}>
                  {t('drawer.close')}
                </button>
              </span>
            </div>
            <nav className="drawer__nav" aria-label={t('nav.mobileAria')}>
              {NAV_ITEMS.map((item, i) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  onClick={() => setOpen(false)}
                  className={({ isActive }) =>
                    `drawer__link${isActive ? ' is-active' : ''}`
                  }
                >
                  <span className="drawer__idx">{NAV_INDEX[lang][i]}</span>
                  <span className="drawer__label">{pick(item.label, lang)}</span>
                  <span className="drawer__sub">{pick(item.sub, lang)}</span>
                </NavLink>
              ))}
            </nav>
          </aside>
        </>
      )}
    </>
  )
}
