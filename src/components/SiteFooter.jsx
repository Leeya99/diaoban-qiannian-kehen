import SealLogo from './SealLogo.jsx'
import { useLang } from '../i18n/LangContext.jsx'

export default function SiteFooter() {
  const { t } = useLang()
  return (
    <footer className="site-footer">
      <div className="container site-footer__inner">
        <div className="site-footer__brand">
          <SealLogo small />
          <div>
            <div className="site-footer__name">{t('footer.name')}</div>
            <div className="site-footer__meta">{t('footer.tagline')}</div>
          </div>
        </div>
        <div className="site-footer__meta">
          <div>{t('footer.copyright')}</div>
          <div>{t('footer.source')}</div>
        </div>
      </div>
    </footer>
  )
}
