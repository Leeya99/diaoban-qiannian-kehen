// 版上乾坤 · 文物图鉴 10 件（定稿）
// 依据 design.md 附录 A.2 / A.4 / A.6；文本字段统一 { zh, en }
// image 为 public 下路径（页面用 src/utils/asset.js 的 asset() 拼接站点 base）；
// isIllustration=true 表示无实物图、用示意图占位，图注由 imageCredit 如实标注。
// moreImages 为详情页补充图（康熙字典：正文页、御制序；北平笺谱：书名页、牌记）。
// source 为 sources.js 中的 id 数组。

export const relics = [
  {
    id: 'jingangjing',
    name: { zh: '金刚般若波罗蜜经', en: 'Diamond Sutra' },
    era: { zh: '唐·咸通九年（868）', en: 'Tang, 9th year of Xiantong (868)' },
    holder: { zh: '大英图书馆（英国伦敦）', en: 'British Library, London' },
    type: { zh: '刻本 · 卷轴装', en: 'Block-printed scroll' },
    reading: {
      zh: '现存最早有确切纪年的雕版印刷品。卷首扉画《祇树给孤独园》与经文同版刻印；1900 年出土于敦煌藏经洞，今藏大英图书馆。',
      en: "The earliest surviving dated woodblock print. Its frontispiece, the Buddha preaching at Jetavana, was printed from the same blocks as the text; found in 1900 in the Dunhuang library cave and now in the British Library.",
    },
    image: '/images/relics/diamond-sutra-868.webp',
    isIllustration: false,
    imageCredit: {
      zh: '唐咸通九年（868）刻本 · 卷首扉画《祇树给孤独园》与经文（Or.8210/P.2）｜来源：大英图书馆（British Library）Flickr Commons，No known copyright restrictions（公共领域）',
      en: 'Frontispiece and text, 868 edition (Or.8210/P.2) | Source: British Library via Flickr Commons, no known copyright restrictions (public domain)',
    },
    source: ['ihchina', 'catalog', 'british-library'],
  },
  {
    id: 'kaibaozang',
    name: { zh: '开宝藏', en: 'Kaibao Canon' },
    era: {
      zh: '北宋·开宝四年（971）开雕—太平兴国八年（983）',
      en: 'Northern Song, carved 971 (Kaibao 4) to 983 (Taiping Xingguo 8)',
    },
    holder: {
      zh: '中国国家图书馆、高平市博物馆等（残卷）',
      en: 'National Library of China, Gaoping Museum and others (fragments)',
    },
    type: { zh: '刻本 · 官刻大藏经', en: 'Official block-printed Buddhist canon' },
    reading: {
      zh: '第一部官刻汉文大藏经，共刻版 13 万块、1076 部 5048 卷；完整单卷存世仅约 12 件。',
      en: 'The first official Chinese Buddhist canon in print: 130,000 blocks, 1,076 titles in 5,048 scrolls. Only about twelve complete scrolls survive.',
    },
    image: '/images/relics/kaibao-canon.webp',
    isIllustration: false,
    imageCredit: {
      zh: '北宋开宝年间刻本《大云经》残卷（局部）｜来源：高平市人民政府网《高平市博物馆馆藏文物精赏——开宝藏》（图源：高平市博物馆）',
      en: 'Fragment of the Mahāmegha Sūtra, Northern Song Kaibao edition | Source: Gaoping Municipal People’s Government website, “Treasures of Gaoping Museum: Kaibao Canon”',
    },
    source: ['ihchina', 'catalog', 'gaoping-gov'],
  },
  {
    id: 'zifusi-jingangjing',
    name: { zh: '金刚经注解（资福寺本）', en: 'Diamond Sutra Commentary (Zifusi edition)' },
    era: { zh: '元·至元六年（1340）', en: 'Yuan, 6th year of Zhiyuan (1340)' },
    holder: { zh: '中国台湾“国家图书馆”', en: 'National Central Library, Taiwan, China' },
    type: { zh: '朱墨套印刻本', en: 'Vermilion-and-black overprinted block print' },
    reading: {
      zh: '现存最早木刻朱墨套色印本，比欧洲套印早百余年。元至元六年（1340）中兴路资福寺（今湖北荆州）刊。',
      en: 'The earliest surviving woodblock print in two colours, more than a century before colour printing in Europe. Printed in 1340 at Zifusi on the Zhongxing Circuit (modern Jingzhou, Hubei).',
    },
    image: '/images/relics/zifusi-diamond-sutra-commentary.webp',
    isIllustration: false,
    imageCredit: {
      zh: '元至正元年（1341）中兴路资福寺刊朱墨套印本 · 经折装展开｜来源：中国新闻网 2012-12-04 报道（原件藏中国台湾“国家图书馆”）',
      en: 'Zifusi edition, 1341, vermilion-and-black overprint, accordion fold open | Source: China News Service, 4 Dec 2012 (original: National Central Library, Taiwan, China)',
    },
    source: ['ihchina', 'catalog', 'chinanews'],
  },
  {
    id: 'shizhuzhai-shuhuapu',
    name: { zh: '十竹斋书画谱', en: 'Ten Bamboo Studio Painting and Calligraphy Manual' },
    era: { zh: '明·1619 始刻，1633 汇订', en: 'Ming, carving begun 1619, collected 1633' },
    holder: {
      zh: '待核（中国国家图书馆等有藏）',
      en: 'To be confirmed (held at the National Library of China and elsewhere)',
    },
    type: { zh: '饾版套印本', en: 'Douban colour-block edition' },
    reading: {
      zh: '胡正言辑，饾版分色套印的代表作；1619 年始刻，1627 年刻成，1633 年汇订。',
      en: 'Compiled by Hu Zhengyan and the classic of douban colour printing: carving began in 1619, was completed in 1627, and the set was bound in 1633.',
    },
    image: '/images/relics/shizhuzhai-shuhuapu.webp',
    isIllustration: false,
    imageCredit: {
      zh: '明崇祯六年（1633）汇订本 · 花鸟页｜来源：大都会艺术博物馆 Open Access（藏品编号 63366，CC0）',
      en: 'Flower-and-bird leaf, 1633 edition | Source: The Metropolitan Museum of Art, Open Access (object 63366, CC0)',
    },
    source: ['ihchina', 'catalog', 'met-open-access'],
  },
  {
    id: 'shizhuzhai-jianpu',
    name: { zh: '十竹斋笺谱', en: 'Ten Bamboo Studio Letter Papers' },
    era: { zh: '明·崇祯十七年（1644）', en: 'Ming, 17th year of Chongzhen (1644)' },
    holder: {
      zh: '中国国家图书馆（郑振铎捐赠初刻本）',
      en: 'National Library of China (first edition donated by Zheng Zhenduo)',
    },
    type: { zh: '饾版拱花套印本', en: 'Douban and gonghua edition' },
    reading: {
      zh: '饾版分色套印与拱花压印并用，被视为传统木版水印的巅峰；胡正言在南京刊行。',
      en: 'Combining douban colour blocks with gonghua blind embossing, it is regarded as the summit of traditional woodblock colour printing; published by Hu Zhengyan in Nanjing.',
    },
    image: '/images/relics/shizhuzhai-jianpu.webp',
    isIllustration: false,
    imageCredit: {
      zh: '民国二十三年（1934）荣宝斋重刻本 · 鹤与蝶笺（两开）｜来源：书格（shuge.org），中央美术学院图书馆藏本',
      en: 'Rongbaozhai recut edition, 1934, crane and butterfly letter papers (two leaves) | Source: Shuge (shuge.org), copy held by the CAFA Library',
    },
    source: ['ihchina', 'shuge', 'catalog'],
  },
  {
    id: 'kangxi-dictionary',
    name: { zh: '康熙字典（武英殿本）', en: 'Kangxi Dictionary (Wuying Hall edition)' },
    era: { zh: '清·康熙五十五年（1716）', en: 'Qing, 55th year of Kangxi (1716)' },
    holder: { zh: '故宫博物院等', en: 'Palace Museum and other institutions' },
    type: { zh: '殿本 · 内府刻本', en: 'Palace edition (Wuying Hall)' },
    reading: {
      zh: '清代殿本代表，武英殿修书处刊刻，收字 47035 个；正文页可见四周双边与界行。',
      en: 'The model of the Qing palace edition, printed at the Wuying Hall Book Office; it contains 47,035 head characters. The text pages show the double-line border and column rules.',
    },
    image: '/images/relics/kangxi-dictionary-cover.webp',
    isIllustration: false,
    imageCredit: {
      zh: '清康熙五十五年（1716）内府刊本 · 书名页（双龙纹）｜来源：书格（shuge.org）公共领域扫描',
      en: 'Title page with double-dragon border, imperial edition of 1716 | Source: Shuge (shuge.org), public-domain scan',
    },
    moreImages: [
      {
        src: '/images/relics/kangxi-dictionary-page.webp',
        caption: { zh: '正文页：四周双边、界行', en: 'Text page: double-line border and column rules' },
        credit: {
          zh: '清康熙五十五年（1716）内府刊本｜来源：书格（shuge.org）公共领域扫描',
          en: 'Imperial Palace edition, 1716 | Source: Shuge (shuge.org), public-domain scan',
        },
      },
      {
        src: '/images/relics/kangxi-dictionary-preface.webp',
        caption: { zh: '御制序', en: 'Imperial preface' },
        credit: {
          zh: '清康熙五十五年（1716）内府刊本｜来源：书格（shuge.org）公共领域扫描',
          en: 'Imperial Palace edition, 1716 | Source: Shuge (shuge.org), public-domain scan',
        },
      },
    ],
    source: ['ihchina', 'shuge', 'catalog'],
  },
  {
    id: 'longzang-woodblock',
    name: { zh: '龙藏经版', en: 'Longzang Sutra Blocks' },
    era: { zh: '清·1735 开雕—1738 竣工', en: 'Qing, carved 1735–1738' },
    holder: { zh: '中国国家版本馆（2022 年起入藏）', en: 'China National Archives of Publications and Culture (since 2022)' },
    type: { zh: '梨木雕版', en: 'Pearwood printing blocks' },
    reading: {
      zh: '共 79036 块，1670 部 7240 卷；每块约 75×29×4 厘米、双面刻、梨木，重约 400 吨。',
      en: 'Some 79,036 pearwood blocks for 1,670 titles in 7,240 scrolls; each block measures about 75 × 29 × 4 cm and is carved on both sides, about 400 tonnes in all.',
    },
    image: '/images/relics/longzang-woodblock.webp',
    isIllustration: false,
    imageCredit: {
      zh: '作者 liya 摄于中国国家版本馆，2026-12-11',
      en: 'Photograph by liya at the China National Archives of Publications and Culture, 11 Dec 2026',
    },
    source: ['version-museum', 'author-photo'],
  },
  {
    id: 'jinling-kejing',
    name: { zh: '金陵刻经处经版', en: 'Jinling Sutra Printing House Blocks' },
    era: { zh: '清—民国', en: 'Qing to Republic' },
    holder: {
      zh: '南京金陵刻经处（全国重点文物保护单位）',
      en: 'Jinling Sutra Printing House, Nanjing (Major Historical and Cultural Site Protected at the National Level)',
    },
    type: { zh: '木刻经版', en: 'Carved sutra blocks' },
    reading: {
      zh: '藏经版 12.5 万余片，是世界最大的汉文木刻佛教经版收藏；1866 年由杨仁山（杨文会）创办。',
      en: 'More than 125,000 carved sutra blocks, the largest collection of Chinese woodblock Buddhist printing blocks in the world. Founded in 1866 by Yang Renshan (Yang Wenhui).',
    },
    image: '/images/relics/jinling-kejing-blocks.webp',
    isIllustration: false,
    imageCredit: {
      zh: '金陵刻经处 · 传承人在棠梨木经版上镌刻（2022 年）｜来源：新华网《新华全媒+丨我在金陵刻经处“雕”古籍》，新华社记者 李博 摄',
      en: 'An inheritor carving a pearwood sutra block at the Jinling Sutra Printing House (2022) | Source: Xinhua, 22 Apr 2022, photo by Li Bo',
    },
    source: ['catalog', 'ihchina', 'xinhua'],
  },
  {
    id: 'beiping-jianpu',
    name: { zh: '北平笺谱', en: 'Beiping Letter Papers' },
    era: { zh: '民国·1933', en: 'Republic, 1933' },
    holder: { zh: '各图书馆有藏', en: 'Held in various libraries' },
    type: { zh: '饾版套印笺谱', en: 'Douban colour-printed letter papers' },
    reading: {
      zh: '鲁迅、郑振铎编选，荣宝斋刻印，近代笺谱抢救之作；牌记记 1933 年 9 月选材、印造一百部。',
      en: 'Compiled by Lu Xun and Zheng Zhenduo and printed by Rongbaozhai, a rescue of the letter-paper tradition; the colophon records that materials were chosen in September 1933 and a hundred copies printed.',
    },
    image: '/images/relics/beiping-jianpu-goldfish.webp',
    isIllustration: false,
    imageCredit: {
      zh: '民国二十二年（1933）刊本 · 金鱼笺（彩色套印）｜来源：书格（shuge.org）公共领域扫描',
      en: 'Goldfish letter paper (colour woodblock), 1933 edition | Source: Shuge (shuge.org), public-domain scan',
    },
    moreImages: [
      {
        src: '/images/relics/beiping-jianpu-title.webp',
        caption: { zh: '书名页（沈尹默题签）', en: 'Title page (inscription by Shen Yinmo)' },
        credit: {
          zh: '民国二十二年（1933）刊本｜来源：书格（shuge.org）公共领域扫描',
          en: '1933 edition | Source: Shuge (shuge.org), public-domain scan',
        },
      },
      {
        src: '/images/relics/beiping-jianpu-colophon.webp',
        caption: { zh: '牌记：记选材、印造一百部', en: 'Colophon: materials chosen, one hundred copies printed' },
        credit: {
          zh: '民国二十二年（1933）刊本｜来源：书格（shuge.org）公共领域扫描',
          en: '1933 edition | Source: Shuge (shuge.org), public-domain scan',
        },
      },
    ],
    source: ['ihchina', 'shuge', 'catalog'],
  },
  {
    id: 'dege-parkhang',
    name: { zh: '德格印经院雕版', en: 'Derge Parkhang Woodblocks' },
    era: { zh: '清—民国', en: 'Qing to Republic' },
    holder: { zh: '四川德格印经院', en: 'Derge Parkhang, Sichuan' },
    type: { zh: '藏文木刻雕版', en: 'Tibetan woodblocks' },
    reading: {
      zh: '藏文雕版库，至今仍用于印刷，活态传承；2006 年“德格印经院藏族雕版印刷技艺”列入第一批国家级非遗名录。',
      en: 'A working library of Tibetan woodblocks still used for printing today; in 2006 the Derge Parkhang Tibetan woodblock printing craft entered the first national ICH list.',
    },
    image: '/images/relics/derge-parkhang.webp',
    isIllustration: false,
    imageCredit: {
      zh: '德格印经院 · 经版库房与架上经版（2021 年）｜来源：新华网《“飞阅”中国：走进德格印经院》，新华网 张可凡 摄',
      en: 'Storehouse of woodblocks at the Derge Parkhang (2021) | Source: Xinhua, 15 Oct 2021, photo by Zhang Kefan',
    },
    source: ['ihchina', 'catalog', 'xinhua'],
  },
]
