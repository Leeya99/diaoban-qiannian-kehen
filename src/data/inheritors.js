// 守艺之人 · 传承人（按独立项目分组：7 组 / 14 位主档：7 国家级 + 7 省级）
// 依据 design.md 附录 A.3；文本字段统一 { zh, en }
// 口径：级别只写「国家级」或「省级」（具体写「江苏省级」等），不用「省部级」
// 市级 / 县级 / 州级 / 代际传人只写进 group.note，不占主档
// quote 无可靠来源时留空 { zh: '', en: '' }，不编造
// works：以「；」（英文用 "; "）分隔的条目式代表作，卡片取前 2 项、详情列全；无可核代表作时留空 { zh: '', en: '' }
// photo：14 位全部有真实照片（已本地化到 public/images/inheritors/，600×600 方图），并写明出处与摄影者；
//        v2.12 起 13 位为本人报道照片，多吉登次未检索到本人公开照片、用展陈资料图并在 credit 如实注明
// source 为 sources.js 中的 id 数组

export const groups = [
  {
    id: 'yangzhou',
    projectCode: 'Ⅷ-78',
    projectName: { zh: '雕版印刷技艺（江苏扬州）', en: 'Woodblock Printing (Yangzhou, Jiangsu)' },
    region: { zh: '江苏扬州', en: 'Yangzhou, Jiangsu' },
    batch: { zh: '2006 年第一批', en: 'First batch, 2006' },
    note: {
      zh: '市级：张永林；原社长陆文彬（级别待核）',
      en: 'Municipal-level bearer Zhang Yonglin; former director Lu Wenbin (level unverified)',
    },
    source: ['ihchina', 'provincial'],
  },
  {
    id: 'liancheng',
    projectCode: 'Ⅷ-78',
    projectName: { zh: '雕版印刷技艺（福建连城四堡）', en: 'Woodblock Printing (Sibao, Liancheng, Fujian)' },
    region: { zh: '福建连城四堡', en: 'Sibao, Liancheng, Fujian' },
    batch: { zh: '2008 年第二批', en: 'Second batch, 2008' },
    note: { zh: '县级：马华骠', en: 'County-level bearer Ma Huabiao' },
    source: ['ihchina', 'provincial'],
  },
  {
    id: 'hangzhou',
    projectCode: 'Ⅷ-78',
    projectName: { zh: '雕版印刷技艺（杭州雕版印刷技艺）', en: 'Woodblock Printing (Hangzhou)' },
    region: { zh: '浙江杭州', en: 'Hangzhou, Zhejiang' },
    batch: { zh: '2011 年第三批', en: 'Third batch, 2011' },
    note: {
      zh: '市级：黄捷成（黄小建之子）',
      en: 'Municipal-level bearer Huang Jiecheng (son of Huang Xiaojian)',
    },
    source: ['ihchina'],
  },
  {
    id: 'tongren',
    projectCode: 'Ⅷ-78',
    projectName: { zh: '雕版印刷技艺（同仁刻版印刷技艺）', en: 'Woodblock Printing (Tongren block carving and printing)' },
    region: { zh: '青海同仁', en: 'Tongren, Qinghai' },
    batch: { zh: '2011 年第三批', en: 'Third batch, 2011' },
    note: {
      zh: '州级：桑杰加（夏吾他之子）',
      en: 'Prefectural-level bearer Sangjie Jia (son of Xiawu Ta)',
    },
    source: ['ihchina'],
  },
  {
    id: 'jinling',
    projectCode: 'Ⅷ-79',
    projectName: { zh: '金陵刻经印刷技艺', en: 'Jinling Sutra Printing and Block-carving Craft' },
    region: { zh: '江苏南京', en: 'Nanjing, Jiangsu' },
    batch: { zh: '2006 年第一批', en: 'First batch, 2006' },
    note: {
      zh: '第八代传人：王康（级别待核）',
      en: 'Eighth-generation bearer Wang Kang (level unverified)',
    },
    source: ['ihchina'],
  },
  {
    id: 'dege',
    projectCode: 'Ⅷ-80',
    projectName: { zh: '德格印经院藏族雕版印刷技艺', en: 'Derge Parkhang Tibetan Woodblock Printing Craft' },
    region: { zh: '四川德格', en: 'Derge, Sichuan' },
    batch: { zh: '2006 年第一批', en: 'First batch, 2006' },
    note: {
      zh: '代际传承人：充巴、白玛曲珍、巴拥（级别未查到公开认定）',
      en: 'Intergenerational bearers Chongba, Baima Quzhen and Bayong (level not publicly confirmed)',
    },
    source: ['ihchina', 'provincial'],
  },
  {
    id: 'boluo',
    projectCode: 'Ⅷ-80',
    projectName: { zh: '藏族雕版印刷技艺（波罗古泽刻版制作技艺）', en: 'Tibetan Woodblock Printing Craft (Boluo Guze block carving)' },
    region: { zh: '西藏江达', en: 'Jiangda, Tibet' },
    batch: { zh: '2008 年第二批', en: 'Second batch, 2008' },
    note: { zh: '未查到公开省级名单', en: 'No public provincial-level list found' },
    source: ['ihchina', 'provincial'],
  },
]

export const people = [
  {
    id: 'chenyishi',
    name: { zh: '陈义时', en: 'Chen Yishi' },
    birth: { zh: '1947.11', en: 'November 1947' },
    level: { zh: '国家级', en: 'National' },
    province: null,
    groupId: 'yangzhou',
    listing: '01-0191',
    org: { zh: '扬州广陵古籍刻印社', en: 'Guangling Ancient Books Block-printing House, Yangzhou' },
    craft: {
      zh: '雕版世家第四代传人，擅长宋体、楷体刻字；2026 年仍收徒传艺，传女陈美琦。',
      en: 'Fourth-generation carver from a family of block cutters; known for Song-type and regular-script carving. Still taking on apprentices in 2026; his daughter Chen Meiqi follows the craft.',
    },
    works: {
      zh: '《北平笺谱》（复刻）；《绿杨笺谱》（复刻）；《里堂道听录》；《唐诗三百首》；《四明丛书》',
      en: 'Beiping Letter Papers (re-carved); Lüyang Letter Papers (re-carved); Lidang Daoting Lu; Three Hundred Tang Poems; Siming Congshu',
    },
    photo: {
      src: '/images/inheritors/chenyishi.webp',
      credit: {
        zh: '扬州网《陈义时：毕生守祖艺 拳刀传非遗》（2021-10-17，张卓君 摄）',
        en: 'Yangzhou News, 17 Oct 2021 (photo: Zhang Zhuojun)',
      },
    },
    quote: { zh: '', en: '' },
    source: ['ihchina', 'media', 'yznews'],
  },
  {
    id: 'chenmeiqi',
    name: { zh: '陈美琦', en: 'Chen Meiqi' },
    birth: { zh: '1976', en: '1976' },
    level: { zh: '省级', en: 'Provincial' },
    province: { zh: '江苏省级', en: 'Jiangsu provincial level' },
    groupId: 'yangzhou',
    listing: null,
    org: {
      zh: '广陵古籍刻印社雕版印刷传习所所长',
      en: 'Director, Block-printing Training Institute, Guangling Ancient Books Block-printing House',
    },
    craft: {
      zh: '陈义时之女，江苏省级非遗代表性传承人、高级工艺美术师。',
      en: 'Daughter of Chen Yishi; Jiangsu provincial-level representative inheritor of intangible cultural heritage and senior industrial artist.',
    },
    works: { zh: '', en: '' },
    photo: {
      src: '/images/inheritors/chenmeiqi.webp',
      credit: {
        zh: '扬州网《陈义时：毕生守祖艺 拳刀传非遗》配图（2021-10-17，张卓君 摄）',
        en: 'Yangzhou News, 17 Oct 2021 (photo: Zhang Zhuojun)',
      },
    },
    quote: { zh: '', en: '' },
    source: ['provincial', 'media', 'yznews'],
  },
  {
    id: 'mali',
    name: { zh: '马力', en: 'Ma Li' },
    birth: { zh: '1984.10', en: 'October 1984' },
    level: { zh: '省级', en: 'Provincial' },
    province: { zh: '福建省级', en: 'Fujian provincial level' },
    groupId: 'liancheng',
    listing: null,
    org: { zh: '福建连城四堡镇', en: 'Sibao, Liancheng, Fujian' },
    craft: {
      zh: '四堡雕版第十六代传人，恢复明清四堡雕版流程，探索套色印刷。',
      en: 'Sixteenth-generation bearer of Sibao woodblock carving; revived the Ming–Qing Sibao workflow and experiments with colour printing.',
    },
    works: {
      zh: '巨型《兰亭集序》雕版（历时三个月刻成，可上墨印刷并卷筒装帧）；四堡雕版流程复原；套色印刷探索',
      en: 'Monumental block of the “Lantingji Xu” (Preface to the Orchid Pavilion), three months in the carving and printed as a handscroll; restoration of the Sibao workflow; experiments in colour printing',
    },
    photo: {
      src: '/images/inheritors/mali.webp',
      credit: {
        zh: '中国新闻网四堡雕版印刷报道配图（2015-08-20，张斌 摄）',
        en: 'China News Service report on Sibao printing, 20 Aug 2015 (photo: Zhang Bin)',
      },
    },
    quote: { zh: '', en: '' },
    source: ['provincial', 'media', 'chinanews'],
  },
  {
    id: 'zouyingsheng',
    name: { zh: '邹荧生', en: 'Zou Yingsheng' },
    birth: { zh: '1963.12', en: 'December 1963' },
    level: { zh: '省级', en: 'Provincial' },
    province: { zh: '福建省级', en: 'Fujian provincial level' },
    groupId: 'liancheng',
    listing: null,
    org: { zh: '福建连城四堡镇', en: 'Sibao, Liancheng, Fujian' },
    craft: {
      zh: '邹氏雕版第十五代传人，1978 年起师从邹志福。',
      en: 'Fifteenth-generation bearer of the Zou family carving tradition; apprenticed to Zou Zhifu from 1978.',
    },
    works: {
      zh: '《幼学故事琼林》；《三字经》；《增广贤文》；《邹氏族谱》',
      en: 'Yuxue Gushi Qionglin; Three Character Classic; Zengguang Xianwen; Zou Family Genealogy',
    },
    photo: {
      src: '/images/inheritors/zouyingsheng.webp',
      credit: {
        zh: '台海网转载中新网《探访明清著名雕版印刷基地——福建连城四堡》（2016-08-02，张斌 摄）',
        en: 'China News Service via Taihainet, 2 Aug 2016 (photo: Zhang Bin)',
      },
    },
    quote: { zh: '', en: '' },
    source: ['provincial', 'fjysg'],
  },
  {
    id: 'huangxiaojian',
    name: { zh: '黄小建', en: 'Huang Xiaojian' },
    birth: { zh: '1953.05', en: 'May 1953' },
    level: { zh: '国家级', en: 'National' },
    province: null,
    groupId: 'hangzhou',
    listing: '05-2774',
    org: { zh: '杭州黄小建雕版艺术工作室', en: 'Huang Xiaojian Woodblock Art Studio, Hangzhou' },
    craft: {
      zh: '恢复失传的饾版拱花技艺，复刻《十竹斋画谱》。',
      en: 'Recovered the lost douban and gonghua techniques and re-carved the Ten Bamboo Studio Painting Manual.',
    },
    works: {
      zh: '《十竹斋书画谱》（复刻，饾版拱花）；《十竹斋笺谱》；《湖山胜概》（2022 年入藏杭州国家版本馆）；《唐女郎鱼玄机诗》',
      en: 'Ten Bamboo Studio Painting and Calligraphy Manual (re-carved, douban and gonghua); Ten Bamboo Studio Letter Papers; Splendours of Lake and Mountain (2022, National Archives of Publications and Culture, Hangzhou); Poems of Lady Yu Xuanji',
    },
    photo: {
      src: '/images/inheritors/huangxiaojian.webp',
      credit: {
        zh: '腾讯新闻《文化中国行·长江之歌丨一把刻刀，雕琢千年光阴》（2024-11-05）',
        en: 'Tencent News, 5 Nov 2024, “One knife, a thousand years of carving”',
      },
    },
    quote: { zh: '', en: '' },
    source: ['ihchina', 'media', 'qqnews'],
  },
  {
    id: 'xiawuta',
    name: { zh: '夏吾他', en: 'Xiawu Ta' },
    birth: { zh: '1962.03', en: 'March 1962' },
    level: { zh: '国家级', en: 'National' },
    province: null,
    groupId: 'tongren',
    listing: '05-2775',
    org: { zh: '青海同仁市年都乎乡卓隆村', en: 'Zhuolong Village, Nianduhu Township, Tongren, Qinghai' },
    craft: {
      zh: '藏族，师从仁青先；1984 年起收徒传艺，学徒 230 余人；2015 年曾任青海省级代表性传承人。',
      en: 'Tibetan; apprenticed to Renqing Xian; has taken apprentices since 1984, more than 230 in all; held provincial-level status in Qinghai in 2015.',
    },
    works: {
      zh: '塔尔寺《嘉木样活佛作品全集》（十六卷）；四川格得寺《洛桑成勒作品集》（十二卷）',
      en: 'Collected Works of the Jamyang Living Buddha, Ta’er Monastery (16 volumes); Collected Works of Losang Tsültrim, Gete Monastery, Sichuan (12 volumes)',
    },
    photo: {
      src: '/images/inheritors/xiawuta.webp',
      credit: {
        zh: '青海新闻网《刻板上的“舞者”夏吾他》（2024-06-30，图片由受访者提供）',
        en: 'Qinghai News Network, 30 Jun 2024 (photo supplied by the interviewee)',
      },
    },
    quote: { zh: '', en: '' },
    source: ['ihchina', 'provincial', 'qhnews'],
  },
  {
    id: 'xiawulijia',
    name: { zh: '夏吾李加', en: 'Xiawu Lijia' },
    birth: { zh: '未公开', en: 'Not publicly available' },
    level: { zh: '省级', en: 'Provincial' },
    province: { zh: '青海省级', en: 'Qinghai provincial level' },
    groupId: 'tongren',
    listing: null,
    org: { zh: '青海同仁县', en: 'Tongren County, Qinghai' },
    craft: {
      zh: '同仁刻版印刷技艺省级代表性传承人（青海省非遗名录），长期从事刻版印刷。',
      en: 'Provincial-level representative inheritor of Tongren block carving and printing (Qinghai provincial ICH list); has long worked in carving and printing.',
    },
    works: { zh: '', en: '' },
    photo: {
      src: '/images/inheritors/xiawulijia.webp',
      credit: {
        zh: '青海日报《灿若繁星的高原“非遗”》（2023-12-13，王伟才 摄）',
        en: 'Qinghai Daily, 13 Dec 2023 (photo: Wang Weicai)',
      },
    },
    quote: { zh: '', en: '' },
    source: ['provincial', 'qhrb'],
  },
  {
    id: 'mamengqing',
    name: { zh: '马萌青', en: 'Ma Mengqing' },
    birth: { zh: '1963.09', en: 'September 1963' },
    level: { zh: '国家级', en: 'National' },
    province: null,
    groupId: 'jinling',
    listing: '04-1863',
    org: { zh: '南京金陵刻经处', en: 'Jinling Sutra Printing House, Nanjing' },
    craft: {
      zh: '回族，金陵刻经处第六代传人，为该技艺唯一国家级代表性传承人；擅长刻版与古版修复。',
      en: 'Hui; sixth-generation bearer at the Jinling Sutra Printing House and the only national-level representative inheritor of this craft; skilled in carving and restoring old blocks.',
    },
    works: {
      zh: '《西源录》；《上善栖霞》；《玄奘法师译经图》；《药师佛》；《观音佛》；《禅茶一味》',
      en: 'Xiyuan Lu; Shangshan Qixia; Xuanzang Translating the Sutras; Medicine Buddha; Guanyin; One Flavour of Chan and Tea',
    },
    photo: {
      src: '/images/inheritors/mamengqing.webp',
      credit: {
        zh: '搜狐《金陵刻经处第六代刻版传人马萌青，刀锋上的匠人》配图',
        en: 'Sohu report, “Ma Mengqing, sixth-generation carver of the Jinling Sutra Printing House”',
      },
    },
    quote: { zh: '', en: '' },
    source: ['ihchina', 'sohu'],
  },
  {
    id: 'dengqingzhi',
    name: { zh: '邓清之', en: 'Deng Qingzhi' },
    birth: { zh: '未公开', en: 'Not publicly available' },
    level: { zh: '省级', en: 'Provincial' },
    province: { zh: '江苏省级', en: 'Jiangsu provincial level' },
    groupId: 'jinling',
    listing: null,
    org: { zh: '南京金陵刻经处', en: 'Jinling Sutra Printing House, Nanjing' },
    craft: {
      zh: '师从马萌青，金陵刻经处第七代传人，为该处百余年来唯一女传人。',
      en: 'Apprenticed to Ma Mengqing; seventh-generation bearer and the only woman carver at the Jinling Sutra Printing House in more than a century.',
    },
    works: { zh: '', en: '' },
    photo: {
      src: '/images/inheritors/dengqingzhi.webp',
      credit: {
        zh: '现代快报《金陵刻经处雕版唯一女性传承人邓清之》（2023-06-15）',
        en: 'Modern Express, 15 Jun 2023, on Deng Qingzhi, the Jinling house’s only woman carver',
      },
    },
    quote: { zh: '', en: '' },
    source: ['provincial', 'media', 'xdkb'],
  },
  {
    id: 'pengcuozeren',
    name: { zh: '彭措泽仁', en: 'Pengcuo Zeren' },
    birth: { zh: '1955.10', en: 'October 1955' },
    level: { zh: '国家级', en: 'National' },
    province: null,
    groupId: 'dege',
    listing: '01-0192',
    org: { zh: '四川德格印经院', en: 'Derge Parkhang, Sichuan' },
    craft: {
      zh: '1980 年师从泽批，长期在德格印经院刻版，兼做校对与古版修复。',
      en: 'Apprenticed to Ze Pi in 1980; has carved at Derge Parkhang for decades, also proofreading and restoring old blocks.',
    },
    works: {
      zh: '刻版 5000 余张（另有 8000 余张一说）；参与《格萨尔》史诗雕版 500 余块；参与《大藏经》复刻',
      en: 'More than 5,000 blocks carved (another account says more than 8,000); more than 500 blocks for the Gesar epic; blocks for a reprint of the Tibetan canon',
    },
    photo: {
      src: '/images/inheritors/pengcuozeren.webp',
      credit: {
        zh: '中国非物质文化遗产网《你见过这些传承了千百年的民间艺术吗（十）》（韩斌、陈默 摄）',
        en: 'China ICH Network, “These folk arts handed down for centuries (10)” (photo: Han Bin, Chen Mo)',
      },
    },
    quote: { zh: '', en: '' },
    source: ['ihchina', 'media'],
  },
  {
    id: 'xiraopengcuo',
    name: { zh: '西绕彭措', en: 'Xirao Pengcuo' },
    birth: {
      zh: '1967（待核：2017 年德格县政府公示 54 岁）',
      en: '1967 (unverified: listed as 54 in a 2017 Derge County government notice)',
    },
    level: { zh: '省级', en: 'Provincial' },
    province: { zh: '四川省级', en: 'Sichuan provincial level' },
    groupId: 'dege',
    listing: null,
    org: { zh: '四川德格印经院', en: 'Derge Parkhang, Sichuan' },
    craft: {
      zh: '彭措泽仁之徒，长期在德格印经院从事雕版雕刻（雕版技艺）。',
      en: 'Disciple of Pengcuo Zeren; has long carved blocks at Derge Parkhang (block-carving craft).',
    },
    works: { zh: '', en: '' },
    photo: {
      src: '/images/inheritors/xiraopengcuo.webp',
      credit: {
        zh: '百科TA说 · 地道风物《雕版｜一辈子做一件事，直到眼睛看不见》（2019-12-23）',
        en: 'Baike Tashuo / Di Dao Feng Wu, “Block carving: one thing for a lifetime” (23 Dec 2019)',
      },
    },
    quote: { zh: '', en: '' },
    source: ['provincial'],
  },
  {
    id: 'yongcuo',
    name: { zh: '拥措', en: 'Yongcuo' },
    birth: { zh: '约 1968（2017 年 49 岁）', en: 'c. 1968 (aged 49 in 2017)' },
    level: { zh: '省级', en: 'Provincial' },
    province: { zh: '四川省级', en: 'Sichuan provincial level' },
    groupId: 'dege',
    listing: null,
    org: { zh: '四川德格印经院', en: 'Derge Parkhang, Sichuan' },
    craft: {
      zh: '掌握德格藏纸制作技艺（瑞香狼毒草为原料），所造纸张与雕版印刷配套。',
      en: 'Practises Derge Tibetan papermaking from the root of Stellera chamaejasme; the paper she makes supplies the parkhang’s printing.',
    },
    works: {
      zh: '德格藏纸制作（瑞香狼毒草根为原料，所造纸张供应印经院雕版印刷）；带徒授艺',
      en: 'Derge Tibetan papermaking from Stellera chamaejasme root, supplying the parkhang’s printing; training apprentices',
    },
    photo: {
      src: '/images/inheritors/yongcuo.webp',
      credit: {
        zh: '中国非物质文化遗产网《你见过这些传承了千百年的民间艺术吗（十）》（韩斌、陈默 摄）',
        en: 'China ICH Network, “These folk arts handed down for centuries (10)” (photo: Han Bin, Chen Mo)',
      },
    },
    quote: { zh: '', en: '' },
    source: ['provincial', 'ihchina'],
  },
  {
    id: 'duojidengci',
    name: { zh: '多吉登次', en: 'Duoji Dengci' },
    birth: { zh: '1924.04', en: 'April 1924' },
    level: { zh: '国家级', en: 'National' },
    province: null,
    groupId: 'boluo',
    listing: '03-1338',
    org: { zh: '西藏江达县波罗乡', en: 'Boluo Township, Jiangda County, Tibet' },
    craft: {
      zh: '以佛像版与精细花饰雕刻见长；1952 年前后参与德格印经院经版修复。',
      en: 'Known for Buddha-image blocks and fine ornament; took part in restoring the Derge Parkhang blocks around 1952.',
    },
    works: { zh: '', en: '' },
    // 未检索到可公开引用的本人照片；暂以波罗古泽刻版技艺展陈（含刻版与佛像版画）资料图代替，并在图注中如实注明
    photo: {
      src: '/images/inheritors/duojidengci.webp',
      credit: {
        zh: '资料图：波罗古泽刻版制作技艺展陈（搜狐号，2025-09-16；未检索到本人公开照片）',
        en: 'File photo: Boluo Guze block-carving display (Sohu, 16 Sep 2025; no public portrait of him found)',
      },
    },
    quote: { zh: '', en: '' },
    source: ['ihchina', 'media'],
  },
  {
    id: 'zepei',
    name: { zh: '泽培', en: 'Zepei' },
    birth: { zh: '1963.04', en: 'April 1963' },
    level: { zh: '国家级', en: 'National' },
    province: null,
    groupId: 'boluo',
    listing: '05-2776',
    org: { zh: '西藏江达县波罗乡', en: 'Boluo Township, Jiangda County, Tibet' },
    craft: {
      zh: '师从父亲桑培，1978 年起在德格印经院学艺五年；学徒 200 余人，曾任自治区级代表性传承人。',
      en: 'Apprenticed to his father Sangpei and trained for five years at Derge Parkhang from 1978; has taken on more than 200 apprentices and formerly held regional-level status.',
    },
    works: {
      zh: '《丹珠尔》大藏经经版刻制（六函，2000 余块）；带徒 200 余人',
      en: 'Blocks for six volumes of the Tengyur (more than 2,000 blocks); more than 200 apprentices trained',
    },
    photo: {
      src: '/images/inheritors/zepei.webp',
      credit: {
        zh: '新华社《国家级非遗传承人泽培：让“波罗木刻”生生不息》（詹彦 摄）',
        en: 'Xinhua, on Zepei, national inheritor of Boluo wood carving (photo: Zhan Yan)',
      },
    },
    quote: { zh: '', en: '' },
    source: ['ihchina', 'xinhua'],
  },
]
