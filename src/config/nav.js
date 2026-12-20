// 站点导航配置：桌面顶栏与移动端抽屉共用
// label 与 sub 均为 { zh, en }；中文界面下主标签中文、副标签英文，英文界面反过来
export const NAV_ITEMS = [
  { to: '/', label: { zh: '首页', en: 'Home' }, sub: { zh: 'Home', en: '首页' } },
  { to: '/history', label: { zh: '千年雕版', en: 'Timeline' }, sub: { zh: 'Timeline', en: '千年雕版' } },
  { to: '/relics', label: { zh: '版上乾坤', en: 'Relics' }, sub: { zh: 'Relics', en: '版上乾坤' } },
  { to: '/inheritors', label: { zh: '守艺之人', en: 'Inheritors' }, sub: { zh: 'Inheritors', en: '守艺之人' } },
  { to: '/practice', label: { zh: '亲手一试', en: 'Practice' }, sub: { zh: 'Practice', en: '亲手一试' } },
  { to: '/about', label: { zh: '关于', en: 'About' }, sub: { zh: 'About', en: '关于' } },
]
