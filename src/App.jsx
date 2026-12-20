import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import SiteHeader from './components/SiteHeader.jsx'
import SiteFooter from './components/SiteFooter.jsx'
import MobileDrawer from './components/MobileDrawer.jsx'
import PageBackdrop from './components/PageBackdrop.jsx'
import GoldfishTransition from './components/GoldfishTransition.jsx'
import Home from './pages/Home.jsx'
import History from './pages/History.jsx'
import Relics from './pages/Relics.jsx'
import Inheritors from './pages/Inheritors.jsx'
import Practice from './pages/Practice.jsx'
import About from './pages/About.jsx'
import { useLang } from './i18n/LangContext.jsx'
import { useReducedMotion } from './utils/useReducedMotion.js'
import { WorkProvider } from './context/WorkContext.jsx'

// 每页一套背景暗纹（design.md 3.4.8「页页有底」）
const BACKDROP_BY_PATH = {
  '/': 'home',
  '/history': 'history',
  '/relics': 'relics',
  '/inheritors': 'inheritors',
  '/practice': 'practice',
  '/about': 'about',
}

// 四卷：进入这些页面时播「金鱼木版水印」转场（design.md 3.4.7）
const VOLUME_PATHS = new Set(['/history', '/relics', '/inheritors', '/practice'])

export default function App() {
  const location = useLocation()
  const { t } = useLang()
  const reduced = useReducedMotion()
  const prevPath = useRef(location.pathname)
  const [wipeKey, setWipeKey] = useState(null)
  const [enterSeq, setEnterSeq] = useState(0)

  // 路由变化：回顶；四卷播金鱼转场，其余页面走轻进场
  useLayoutEffect(() => {
    if (prevPath.current === location.pathname) return
    prevPath.current = location.pathname
    window.scrollTo(0, 0)
    if (VOLUME_PATHS.has(location.pathname)) {
      setWipeKey(`${location.pathname}-${Date.now()}`)
    } else {
      setWipeKey(null)
      setEnterSeq((n) => n + 1)
    }
  }, [location.pathname])

  // 转场结束：卸载蒙层，并让目标页的进场动效从头播一遍
  const handleWipeDone = useCallback(() => {
    setWipeKey(null)
    setEnterSeq((n) => n + 1)
  }, [])

  // 首屏 / 非四卷跳转：直接回顶
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [location.pathname])

  const focusMain = (e) => {
    // 注意：HashRouter 下不能改 hash，否则会被当成路由变化
    e.preventDefault()
    const main = document.getElementById('main')
    if (main) {
      main.focus({ preventScroll: true })
      main.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  const isHome = location.pathname === '/'

  return (
    <WorkProvider>
      <a className="skip-link" href="#main" onClick={focusMain}>
        {t('skip')}
      </a>
      <PageBackdrop variant={BACKDROP_BY_PATH[location.pathname] || 'home'} />
      <SiteHeader />
      <main
        id="main"
        className={`container page${isHome ? '' : ' page--enter'}`}
        key={`${location.pathname}:${enterSeq}`}
        tabIndex={-1}
      >
        <Routes location={location}>
          <Route path="/" element={<Home />} />
          <Route path="/history" element={<History />} />
          <Route path="/relics" element={<Relics />} />
          <Route path="/inheritors" element={<Inheritors />} />
          <Route path="/practice" element={<Practice />} />
          <Route path="/about" element={<About />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <SiteFooter />
      <MobileDrawer />
      {wipeKey ? (
        <GoldfishTransition key={wipeKey} reduced={reduced} onDone={handleWipeDone} />
      ) : null}
    </WorkProvider>
  )
}
