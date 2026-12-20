import { NavLink } from 'react-router-dom'
import { NAV_ITEMS } from '../config/nav.js'
import { BrandLink } from './SealLogo.jsx'
import LangToggle from './LangToggle.jsx'
import { useLang, pick } from '../i18n/LangContext.jsx'
import { useWork } from '../context/WorkContext.jsx'

export default function SiteHeader() {
  const { lang, t } = useLang()
  const { hasWork } = useWork()
  return (
    <header className="site-header">
      <div className="container site-header__inner">
        <BrandLink />
        <div className="site-header__right">
          <nav className="site-nav" aria-label={t('nav.aria')}>
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) => (isActive ? 'active' : undefined)}
              >
                {pick(item.label, lang)}
                {hasWork && item.to === '/practice' ? (
                  <span className="site-nav__resume">{t('nav.resume')}</span>
                ) : null}
              </NavLink>
            ))}
          </nav>
          <LangToggle />
        </div>
      </div>
    </header>
  )
}
