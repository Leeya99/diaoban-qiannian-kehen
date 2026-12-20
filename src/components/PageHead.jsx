import { useLang } from '../i18n/LangContext.jsx'

// 内容页页首（step-4 起）：板块序号 + 题名 + 导语 + 一条元信息（节点 / 文物数量）
export default function PageHead({ kicker, title, lead, meta, titleId }) {
  const { t } = useLang()
  return (
    <header className="page-head">
      <p className="page-head__kicker">{t(kicker)}</p>
      <h1 className="page-head__title" id={titleId}>
        {t(title)}
      </h1>
      <p className="page-head__lead">{t(lead)}</p>
      {meta ? <p className="page-head__meta">{meta}</p> : null}
    </header>
  )
}
