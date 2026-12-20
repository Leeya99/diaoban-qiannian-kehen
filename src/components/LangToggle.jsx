import { useLang } from '../i18n/LangContext.jsx'

// 中 / EN 切换：仿参考站点的双字母，不用朱砂（朱砂留给印章）
export default function LangToggle() {
  const { lang, setLang, t } = useLang()

  return (
    <div className="lang-toggle" role="group" aria-label={t('lang.aria')}>
      <button
        type="button"
        className={`lang-toggle__btn${lang === 'zh' ? ' is-active' : ''}`}
        aria-pressed={lang === 'zh'}
        onClick={() => setLang('zh')}
      >
        {t('lang.zh')}
      </button>
      <span className="lang-toggle__sep" aria-hidden="true">
        /
      </span>
      <button
        type="button"
        className={`lang-toggle__btn${lang === 'en' ? ' is-active' : ''}`}
        aria-pressed={lang === 'en'}
        onClick={() => setLang('en')}
      >
        {t('lang.en')}
      </button>
    </div>
  )
}
