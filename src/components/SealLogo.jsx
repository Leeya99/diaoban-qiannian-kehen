import { Link } from 'react-router-dom'
import { useLang } from '../i18n/LangContext.jsx'

// 朱红方形印章，全站唯一强色点（与页脚印章合计一屏 ≤2 处）
export default function SealLogo({ small = false, className = '' }) {
  return (
    <span
      className={`seal${small ? ' seal--sm' : ''}${className ? ' ' + className : ''}`}
      aria-hidden="true"
    >
      雕版
    </span>
  )
}

export function BrandLink() {
  const { t } = useLang()
  return (
    <Link to="/" className="brand" aria-label={t('brand.home')}>
      <SealLogo />
      <span className="brand__name">{t('brand.name')}</span>
    </Link>
  )
}
