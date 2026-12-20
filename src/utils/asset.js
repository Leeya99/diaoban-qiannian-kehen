// 把 public 下的绝对路径（如 /images/relics/x.webp）转成相对站点 base 的地址
// base 为 './' 时（GitHub Pages 子路径部署）得到 './images/...'，为 '/' 时保持 '/images/...'
export function asset(path) {
  if (!path) return path
  if (/^(https?:)?\/\//.test(path) || path.startsWith('data:')) return path
  const base = import.meta.env.BASE_URL || './'
  return base.replace(/\/+$/, '') + '/' + path.replace(/^\/+/, '')
}
