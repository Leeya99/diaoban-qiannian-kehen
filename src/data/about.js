// 关于页内容（design.md 第十三、十四节 + 变更记录）
// 全部中英双语；资料来源直接读 sources.js，不在此重复

export const ABOUT_STATEMENT = [
  {
    zh: '「雕版 · 千年刻痕」是一座放在浏览器里的中国雕版印刷技艺小馆：先沿一条时间轴从唐走到当代，看清雕版如何从官刻发端、经饾版拱花到今天的活态传承；再翻十件实物、识十四位守艺人；最后亲手走一遍选材、写样、制版、印刷四道工序——刻得怎么样、墨刷得匀不匀，都会如实落在你印出来的那张纸上。',
    en: '“Woodblock · A Thousand Years of Cut Traces” is a small museum of Chinese woodblock printing that lives in your browser: walk a timeline from the Tang to the present and see how the craft grew from state-sponsored carving through colour-block printing to its living practice today; leaf through ten objects and fourteen keepers of the craft; then try the four stages yourself — choosing wood, drafting, carving and printing. However well you carve and ink, that is exactly what comes off the paper.',
  },
  {
    zh: '全站中英双语，桌面与手机皆可阅读；键盘可完成主要操作，系统开启「减少动态效果」时页面动效会相应收敛。文字、图片与数据全部随站点本地加载，不依赖外部图床。',
    en: 'The whole site is bilingual in Chinese and English and reads well on desktop and phone; key tasks can be done from the keyboard, and page motion is toned down when your system asks for reduced motion. All text, images and data are served locally with the site — no external image hosts.',
  },
]

export const ABOUT_FACTS = [
  {
    k: { zh: '课程', en: 'Course' },
    v: { zh: '《出版与人工智能》课程大作业', en: 'Final project for the course Publishing and AI' },
  },
  {
    k: { zh: '作者', en: 'Author' },
    v: { zh: 'liya', en: 'liya' },
  },
  {
    k: { zh: '板块', en: 'Sections' },
    v: {
      zh: '千年雕版（时间轴）· 版上乾坤（文物图鉴）· 守艺之人 · 亲手一试 · 关于',
      en: 'Timeline · Relics · Inheritors · Practice · About',
    },
  },
  {
    k: { zh: '内容', en: 'Contents' },
    v: {
      zh: '8 个时间节点 · 10 件文物 14 张实物照片 · 7 组 14 位传承人 · 27 件代表作 · 四道工序的互动实践',
      en: '8 timeline nodes · 10 objects in 14 photographs · 14 inheritors in 7 groups · 27 representative works · a four-stage interactive workshop',
    },
  },
  {
    k: { zh: '技术', en: 'Built with' },
    v: {
      zh: 'Vite 5 + React 18（HashRouter）· Canvas 2D 与手写 SVG · Express 5 转发 DeepSeek · 原生 CSS，无 UI 库',
      en: 'Vite 5 + React 18 (HashRouter) · Canvas 2D and hand-written SVG · Express 5 proxying DeepSeek · plain CSS, no UI library',
    },
  },
  {
    k: { zh: '版本', en: 'Version' },
    v: { zh: 'v2.15（2026-12-21）', en: 'v2.15 (21 Dec 2026)' },
  },
]

export const ABOUT_LICENCES = [
  {
    kind: { zh: '文物实物照片 · 10 件 14 张', en: 'Object photographs · 10 objects, 14 images' },
    detail: {
      zh: '全部为实物照片：公共领域与 CC0（大英图书馆 Flickr Commons、大都会艺术博物馆 Open Access、书格公共领域扫描）、作者自摄（《龙藏》经版，2026-12-11 摄于中国国家版本馆）、媒体与政府网站报道配图（新华网、中国新闻网、高平市人民政府网；仅作课程教学引用，版权归原发布方）。每张都在图注中署名。',
      en: 'All are photographs of real objects: public domain and CC0 (British Library via Flickr Commons, The Met Open Access, Shuge public-domain scans), a photograph by the author (the Longzang blocks, China National Archives of Publications and Culture, 11 Dec 2026), and press images from media and government sites (Xinhua, China News Service, Gaoping Municipal People’s Government; quoted for course use only, rights with the original publishers). Each image is credited in its caption.',
    },
  },
  {
    kind: { zh: '传承人照片 · 14 位', en: 'Portraits · 14 inheritors' },
    detail: {
      zh: '均为公开报道照片、受访者供图或展陈资料图（多吉登次），仅作课程教学引用；逐张在图注中署名，不使用手绘想象肖像。',
      en: 'Public report photographs, pictures supplied by interviewees, or an exhibition reference image (Dorje Tendzin), quoted for course use only; each is credited in its caption, and no imagined portrait drawings are used.',
    },
  },
  {
    kind: { zh: '代表作照片 · 27 件', en: 'Representative works · 27' },
    detail: {
      zh: '24 件为实拍照片或同书他版照片，3 件引用文物照片作实物参照；查看器区分「实物照片 / 同类实物参照」，并写明「配图内容」与实际来源。',
      en: '24 are photographs of the work or of another copy, and 3 cite object photographs as reference objects; the viewer marks “photograph” versus “reference object” and states what each picture actually shows and where it comes from.',
    },
  },
  {
    kind: { zh: 'AI 生成图像', en: 'AI-generated images' },
    detail: {
      zh: '首页首屏背景画《晾纸场》、金鱼与五个模块的国画转场色版、工序示意插图，均为 AI 生成或 AI 辅助绘制的水墨示意画；不是文物原件、历史场景实拍或名家真迹。',
      en: 'The home backdrop “The Paper-Drying Yard”, the goldfish and five module transition plates, and process diagrams are AI-generated or AI-assisted ink-wash illustrations; they are not real objects, historical photographs or authentic works by named artists.',
    },
  },
  {
    kind: { zh: '字体', en: 'Typefaces' },
    detail: {
      zh: '界面与写样字体均为开源 OFL 许可（马善政毛笔楷书、霞鹜文楷、Cormorant Garamond、EB Garamond、志莽行书、刘建毛草），自托管随站分发；朱文印「千年刻痕」用「汉标赵孟頫行楷闲居赋」字库渲染为位图，字体文件不随站点分发。',
      en: 'Interface and drafting typefaces are open source under the SIL OFL (Ma Shan Zheng, LXGW WenKai, Cormorant Garamond, EB Garamond, Zhi Mang Xing, Liu Jian Mao Cao) and self-hosted with the site; the seal “Thousand-Year Carving” was rendered to a bitmap with the Hanbiao Zhao Mengfu typeface, and the font file itself is not distributed.',
    },
  },
]

export const ABOUT_AI = [
  {
    zh: '本站的开发过程全程使用 AI 辅助（需求梳理、设计、编码、调试），逐轮记录存档于项目仓库的 QA_History.md。',
    en: 'This site was developed with AI assistance throughout (requirements, design, coding, debugging); the round-by-round record is kept in the project repository as QA_History.md.',
  },
  {
    zh: '站内「师傅点评」由大语言模型（DeepSeek）实时生成，是 AI 师傅的口吻，不是真人留言；接口未配置或不可用时显示内置兜底文案。',
    en: 'The “master’s comment” on the result page is generated live by a large language model (DeepSeek) in the voice of an old master carved hand; it is not a human message. When the API is unconfigured or unavailable, a built-in fallback text is shown.',
  },
  {
    zh: '文物配图为 10 件实物照片，逐图标注来源与授权：公共领域 / CC0（大英图书馆 Flickr Commons、大都会艺术博物馆 Open Access、书格公共领域扫描）、作者自摄（《龙藏》经版）、媒体与政府网站报道配图（课程教学引用）；站内文物没有 AI 生成示意图。',
    en: 'Object illustrations are photographs of 10 real objects, each labelled with its source and licence: public domain / CC0 (British Library Flickr Commons, The Met Open Access, Shuge scans), the author’s own photograph (Longzang blocks), and press images from media and government sites (course use only). No object is illustrated with an AI-generated image.',
  },
  {
    zh: '传承人配图中，13 位为本人公开报道照片或受访者供图，1 位（多吉登次）为展陈资料图并已在图注中如实注明；代表作照片区分实物照片与同类实物参照，均写明「配图内容」。',
    en: 'Of the inheritor portraits, 13 are public report photographs or pictures supplied by the interviewees, and one (Dorje Tendzin) is an exhibition reference image, labelled as such; work photographs distinguish a photograph of the work from a reference object and state what the picture shows.',
  },
  {
    zh: '首页首屏背景画《晾纸场》为 AI 生成的水墨示意插画，不是历史场景实拍。',
    en: 'The home backdrop “The Paper-Drying Yard” is an AI-generated ink-wash illustration, not a photograph of a historical scene.',
  },
  {
    zh: '转场图案（金鱼，以及版心鱼尾、宝相花、丹顶鹤、墨竹朱印与朱文印的印泥底稿）为 AI 生成的水墨示意画，不是文物原件或名家真迹；朱文印「千年刻痕」四字以「汉标赵孟頫行楷闲居赋」字库（赵孟頫《闲居赋》行书字形）按图像方式排入，字体文件不随站点分发。画面仅作示意，不作版本鉴定依据。',
    en: 'The transition motifs (the goldfish, the fishtail, the Baoxiang lotus, the red-crowned crane, the ink bamboo with seal, and the seal-paste base of the seal) are AI-generated ink-wash illustrations, not original objects or authentic works by named artists. The four characters of the seal were set as a bitmap with the Hanbiao Zhao Mengfu typeface (after Zhao Mengfu’s running-script “Rhapsody on Idle Living”); the font file is not distributed. The images are illustrative only and are not grounds for dating any edition.',
  },
  {
    zh: '所有史实与非遗信息以中国非物质文化遗产网（ihchina.cn）及各馆藏机构、政府公开信息为准，并在下方「资料来源」中逐条列出。',
    en: 'All historical and intangible-heritage facts follow the China Intangible Cultural Heritage Network (ihchina.cn) and public catalogues or government notices; they are listed item by item under Sources below.',
  },
]

export const ABOUT_LOG = [
  {
    v: 'v2.15',
    date: { zh: '2026-12-20／21', en: '20–21 Dec 2026' },
    text: {
      zh: '转场系统升级：首页出发仍是金鱼木版水印；模块之间换播各自的国画转场——版心鱼尾、宝相花、丹顶鹤、赵体朱文印「千年刻痕」、墨竹朱印，统一 5.75 秒，可跳过。',
      en: 'Transition system upgraded: leaving the home page still plays the goldfish watermark print; moves between modules now play each destination’s own ink-wash motif — fishtail, Baoxiang lotus, red-crowned crane, the Zhao-style vermilion seal and ink bamboo — all on one 5.75 s timeline, skippable.',
    },
  },
  {
    v: 'v2.14',
    date: { zh: '2026-12-20', en: '20 Dec 2026' },
    text: {
      zh: '「师傅点评」上线：Express 5 转发 DeepSeek，含限流、超时与失败兜底；补部署脚本与交付文档。',
      en: 'Master’s comment added: Express 5 proxies DeepSeek with rate limiting, timeouts and a fallback; deployment scripts and delivery docs follow.',
    },
  },
  {
    v: 'v2.13',
    date: { zh: '2026-12-20', en: '20 Dec 2026' },
    text: {
      zh: '工序四「印刷」四动作、印品合成、成果页与四项雷达图、导出 PNG；进度存于本机浏览器，刷新可续。',
      en: 'Stage four, printing: four actions, composite rendering of the print, a result page with a four-axis radar chart and PNG export; progress is kept in the browser and survives reloads.',
    },
  },
  {
    v: 'v2.10–2.12',
    date: { zh: '2026-12-18／20', en: '18–20 Dec 2026' },
    text: {
      zh: '「亲手一试」落地：选材（5 种木料与刨木）、写样（6 种字体 + 12 条现成字样，翻面成反字）、制版四小步；守艺之人 14 位传承人与 27 件代表作全部换成真实照片并逐张署名。',
      en: 'Practice section launched: choosing wood (5 timbers and planing), drafting (6 typefaces, 12 ready-made texts, flipped into mirror characters) and four carving steps, followed by printing. All 14 inheritor portraits and 27 work photographs were replaced with real photographs, each credited.',
    },
  },
  {
    v: 'v2.7–2.9',
    date: { zh: '2026-12-18', en: '18 Dec 2026' },
    text: {
      zh: '金鱼木版水印转场定稿：5.75 秒进度线，淡墨起稿、赭石染尾、朱砂染遍；修复「减少动态效果」下一闪而过的问题。',
      en: 'Goldfish watermark transition settled: a 5.75 s progress line — pale ink first, ochre for the tail, then vermilion over the body; fixed the flash under reduced-motion settings.',
    },
  },
  {
    v: 'v2.4–2.6',
    date: { zh: '2026-12-18', en: '18 Dec 2026' },
    text: {
      zh: '「千年雕版」时间轴、版上乾坤文物图鉴（10 件实物照片）、守艺之人（7 组 14 位）相继落地；节点与文物详情可直连分享。',
      en: 'Timeline, relic gallery (10 objects in real photographs) and inheritors (7 groups, 14 people) go live in turn, with shareable links to every node and object.',
    },
  },
  {
    v: 'v2.1–2.3',
    date: { zh: '2026-12-18', en: '18 Dec 2026' },
    text: {
      zh: '页页有底；首页首屏改用 AI 水墨长卷《晾纸场》，开场改为宣纸墨晕展开。',
      en: 'Each page gains its own quiet backdrop; the home hero becomes an AI ink-wash scroll, “The Paper-Drying Yard”, opened by an ink bloom on paper.',
    },
  },
  {
    v: 'v2.0',
    date: { zh: '2026-12-18', en: '18 Dec 2026' },
    text: {
      zh: '字体升级为古风自托管字库（马善政 + 霞鹜文楷；英文 Cormorant Garamond + EB Garamond）；全站中英双语。',
      en: 'Typefaces upgraded to self-hosted literary Chinese and Latin families; the whole site becomes bilingual.',
    },
  },
  {
    v: 'v1.5–1.9',
    date: { zh: '2026-12-15', en: '15 Dec 2026' },
    text: {
      zh: '内容核实定稿：8 个时间节点、10 件文物、7 组 14 位传承人；公版实物图落地，作者署名与图片来源写法统一。',
      en: 'Content verified and settled: 8 timeline nodes, 10 objects, 14 inheritors in 7 groups; public-domain photographs secured and image credit conventions fixed.',
    },
  },
  {
    v: 'v1.0–1.4',
    date: { zh: '2026-12-04／15', en: '4–15 Dec 2026' },
    text: {
      zh: '选题与设计初稿：四大板块、功能清单与验收口径；参考 CGTN《千年调·宋代山水花鸟》数字特展确立色彩、排版与动效规范。',
      en: 'Topic and first design: four sections, feature list and acceptance criteria; colours, typography and motion set with reference to CGTN’s digital exhibition “The Song Painted Nature”.',
    },
  },
]
