import { useLang } from '../i18n/LangContext.jsx'

// step-1 通用页面占位：各页仅验证路由与版式，内容将在后续 step 填充
export default function PageStub({ kicker, title, lead, note }) {
  const { t } = useLang()
  return (
    <section className="stub" aria-label={t(title)}>
      <p className="stub__kicker">{t(kicker)}</p>
      <h1 className="stub__title">{t(title)}</h1>
      <p className="stub__lead">{t(lead)}</p>
      <p className="stub__note">{t(note)}</p>
    </section>
  )
}
