import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import App from './App.jsx'
import { LangProvider } from './i18n/LangContext.jsx'

// 古风字体（均为 OFL 开源许可，unicode-range 分片，浏览器只下用到的字）
import '@fontsource/ma-shan-zheng/400.css' // 马善政毛笔楷书：竖排大标题、板块题名
import '@fontsource/zhi-mang-xing/400.css' // 志莽行书：写样「行书」字体（OFL）
import '@fontsource/liu-jian-mao-cao/400.css' // 刘建毛草：写样「草书」字体（OFL）
import 'lxgw-wenkai-screen-webfont/lxgwwenkaigbscreen.css' // 霞鹜文楷（屏幕版）：中文正文与界面
import '@fontsource/cormorant-garamond/400-italic.css' // Cormorant Garamond：英文标题（斜体）
import '@fontsource/cormorant-garamond/600-italic.css'
import '@fontsource/eb-garamond/400.css' // EB Garamond：英文正文

import './styles/tokens.css'
import './styles/global.css'
import './styles/backdrop.css'
import './styles/home.css'
import './styles/content.css'
import './styles/about.css'
import './styles/practice.css'
import './styles/transition.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <HashRouter>
      <LangProvider>
        <App />
      </LangProvider>
    </HashRouter>
  </StrictMode>
)
