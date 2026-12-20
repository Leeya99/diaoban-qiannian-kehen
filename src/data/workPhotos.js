// 守艺之人 · 代表作真实照片（v2.12）
// 全部为公开网页可检索到的真实照片（已下载压缩到 public/images/works/ 自托管），并逐条标注来源；
// 不再使用手绘 SVG 示意。
//   src     站内路径
//   depict  这张照片实际拍的是什么（如实写明）
//   credit  来源（媒体 / 网站 / 文章 / 日期）
//   ref     true = 同类实物或同书他版参照（非传承人本人作品/原物照片）；false = 作品本身或同书实物
export const WORK_PHOTOS = {
  // —— 扬州 · 陈义时 ——
  'lvyang-jianpu': {
    src: '/images/works/lvyang-jianpu.webp',
    ref: false,
    depict: {
      zh: '《绿杨笺谱》角花笺（陈义时雕版，沐版社以 1985 年红星夹宣刷印）',
      en: 'Corner-flower letter papers from Lüyang Letter Papers (blocks by Chen Yishi, printed by Mubanshe on 1985 Xuan paper)',
    },
    credit: {
      zh: '沐版社《绿杨城郭是扬州 绿杨仿古名笺》（微信公众号）',
      en: 'Mubanshe, “Green Willows of Yangzhou: Lüyang antique letter papers” (WeChat article)',
    },
  },
  'litang-daotinglu': {
    src: '/images/works/litang-daotinglu.webp',
    ref: true,
    depict: {
      zh: '广陵书社整理本《里堂道听录》（现代排印，非雕版原书）',
      en: 'Guangling Press modern edition of Lidang Daoting Lu (letterpress, not the original block-printed book)',
    },
    credit: {
      zh: '孔夫子旧书网（旧书网书影）',
      en: 'Kongfz.com (book photograph)',
    },
  },
  'tangshi-shanbai': {
    src: '/images/works/tangshi-shanbai.webp',
    ref: true,
    depict: {
      zh: '清光绪扫叶山房刻本《唐诗三百首注疏》内页',
      en: 'A page of the 1891 Saoye Shanfang woodblock edition of Three Hundred Tang Poems',
    },
    credit: {
      zh: '孔夫子旧书网（拍品图）',
      en: 'Kongfz.com (auction photograph)',
    },
  },
  'siming-congshu': {
    src: '/images/works/siming-congshu.webp',
    ref: true,
    depict: {
      zh: '宁波天一阁藏《四明丛书》稿抄本',
      en: 'A manuscript copy of Siming Congshu in the Tianyi Pavilion collection, Ningbo',
    },
    credit: {
      zh: '中国宁波网《宁波天一阁新发现张寿镛〈四明丛书〉稿抄本》',
      en: 'China Ningbo Net, “Tianyi Pavilion discovers Zhang Shouyong’s Siming Congshu manuscripts”',
    },
  },

  // —— 福建连城 · 马力 ——
  'lanting-big-block': {
    src: '/images/works/lanting-big-block.webp',
    ref: false,
    depict: {
      zh: '马力与他刻成的《兰亭集序》巨型雕版合影（身后为朱砂刷印的《兰亭集序》拓片）',
      en: 'Ma Li holding the monumental block of the Lantingji Xu he carved, with a red-ink rubbing behind him',
    },
    credit: {
      zh: '闽西新闻网《龙岩连城非遗四堡雕版工艺传承人马力创作〈兰亭集序〉》（2014-07-15）',
      en: 'Minxi News, “Sibao block-carving inheritor Ma Li creates the Lantingji Xu” (15 Jul 2014)',
    },
  },

  // —— 福建连城 · 邹荧生 ——
  'youxue-gushi': {
    src: '/images/works/youxue-gushi.webp',
    ref: true,
    depict: {
      zh: '清末《新增绘图幼学故事琼林》书影',
      en: 'Cover of a late-Qing illustrated edition of Yuxue Gushi Qionglin',
    },
    credit: {
      zh: '孔夫子旧书网（旧书网拍品图）',
      en: 'Kongfz.com (book photograph)',
    },
  },
  'sanzi-jing': {
    src: '/images/works/sanzi-jing.webp',
    ref: true,
    depict: {
      zh: '清代绘图木刻线装本《三字经》内页',
      en: 'An interior page of a Qing illustrated woodblock edition of the Three Character Classic',
    },
    credit: {
      zh: '孔夫子旧书网（旧书网拍品图）',
      en: 'Kongfz.com (book photograph)',
    },
  },
  'zengguang-xianwen': {
    src: '/images/works/zengguang-xianwen.webp',
    ref: true,
    depict: {
      zh: '清木刻本《古版增广贤文》书影',
      en: 'Cover of a Qing woodblock edition of Zengguang Xianwen',
    },
    credit: {
      zh: '孔夫子旧书网（旧书网拍品图）',
      en: 'Kongfz.com (book photograph)',
    },
  },
  'zou-zupu': {
    src: '/images/works/zou-zupu.webp',
    ref: true,
    depict: {
      zh: '湖南《邹氏族谱》内页',
      en: 'A page from a Hunan Zou family genealogy',
    },
    credit: {
      zh: '孔夫子旧书网（旧书网拍品图）',
      en: 'Kongfz.com (book photograph)',
    },
  },

  // —— 杭州 · 黄小建 ——
  'hushan-shenggai': {
    src: '/images/works/hushan-shenggai.webp',
    ref: false,
    depict: {
      zh: '《湖山胜概》复刻印版与印件（2022 年亮相杭州）',
      en: 'Reprinted blocks and prints of Splendours of Lake and Mountain on show in Hangzhou, 2022',
    },
    credit: {
      zh: '中国新闻网《明代传世孤本〈湖山胜概〉复刻印版亮相浙江杭州》（2022-10-27）',
      en: 'China News Service, 27 Oct 2022',
    },
  },
  'yuxuanji-shi': {
    src: '/images/works/yuxuanji-shi.webp',
    ref: true,
    depict: {
      zh: '宋刻本《唐女郎鱼玄机诗集》书影',
      en: 'A Song-dynasty printed edition of the Poems of Lady Yu Xuanji',
    },
    credit: {
      zh: '网易号《宋刻本〈唐女郎鱼玄机诗集〉》',
      en: 'NetEase account article, “The Song edition of Yu Xuanji’s poems”',
    },
  },

  // —— 青海同仁 · 夏吾他 ——
  'jamyang-collection': {
    src: '/images/works/jamyang-collection.webp',
    ref: true,
    depict: {
      zh: '清康熙三十九年内府刊红印本藏文《甘珠尔·妙法莲华经》梵夹装',
      en: 'A 1700 imperial red-ink Tibetan pecha edition of the Lotus Sutra from the Kangyur',
    },
    credit: {
      zh: '拍好书（拍品图）',
      en: 'Paihaoshu auctions (lot photograph)',
    },
  },
  'losang-collection': {
    src: '/images/works/losang-collection.webp',
    ref: true,
    depict: {
      zh: '清木刻藏文经卷梵夹装',
      en: 'Qing woodblock Tibetan sutra volumes in pecha format',
    },
    credit: {
      zh: '孔夫子旧书网（旧书网拍品图）',
      en: 'Kongfz.com (book photograph)',
    },
  },

  // —— 南京金陵刻经处 · 马萌青 ——
  'xiyuan-lu': {
    src: '/images/works/xiyuan-lu.webp',
    ref: false,
    depict: {
      zh: '金陵刻经处刻本《西源录》内页（《西源语录序》）',
      en: 'A page from the Jinling Sutra Printing House edition of Xiyuan Lu',
    },
    credit: {
      zh: '中国收藏热线（997788，拍品图）',
      en: '997788.com (lot photograph)',
    },
  },
  'shangshan-qixia': {
    src: '/images/works/shangshan-qixia.webp',
    ref: false,
    depict: {
      zh: '马萌青作品《上善栖霞》题刻与雕版',
      en: 'Ma Mengqing’s “Shangshan Qixia”: calligraphy and its carved block',
    },
    credit: {
      zh: '微信公众号“大报恩寺遗址景区”《刀尖上的舞者——马萌青》（2016-07-07）',
      en: 'WeChat, “Da Bao’en Temple Ruins Park”, 7 Jul 2016',
    },
  },
  'xuanzang-image': {
    src: '/images/works/xuanzang-image.webp',
    ref: true,
    depict: {
      zh: '明代木刻版《洪武南藏》扉画《玄奘法师译经图》',
      en: 'Frontispiece “Xuanzang Translating the Sutras” from the Ming Hongwu Nan-zang woodblock canon',
    },
    credit: {
      zh: '搜狐 · 网易号文章配图（《洪武南藏》扉画）',
      en: 'Sohu / NetEase article illustration',
    },
  },
  'yaoshi-fo': {
    src: '/images/works/yaoshi-fo.webp',
    ref: true,
    depict: {
      zh: '明代或清初木刻本《药师琉璃光本愿功德经》内页',
      en: 'A Ming or early-Qing woodblock page of the Medicine Buddha Sutra',
    },
    credit: {
      zh: '孔夫子旧书网（旧书网拍品图）',
      en: 'Kongfz.com (book photograph)',
    },
  },
  'guanyin-fo': {
    src: '/images/works/guanyin-fo.webp',
    ref: true,
    depict: {
      zh: '清宣统三年新镌《观世音菩萨大悲陀罗尼经咒》木刻版画',
      en: 'Woodblock illustrations from the 1911 Guanyin dharani sutra',
    },
    credit: {
      zh: '孔夫子旧书网（旧书网拍品图）',
      en: 'Kongfz.com (book photograph)',
    },
  },
  'chancha-yiwei': {
    src: '/images/works/chancha-yiwei.webp',
    ref: true,
    depict: {
      zh: '弘一法师书法《禅茶一味》',
      en: 'Master Hongyi’s calligraphy “One Flavour of Chan and Tea”',
    },
    credit: {
      zh: '孔夫子旧书网（旧书网拍品图）',
      en: 'Kongfz.com (lot photograph)',
    },
  },

  // —— 四川德格印经院 · 彭措泽仁 ——
  'derge-blocks': {
    src: '/images/works/derge-blocks.webp',
    ref: true,
    depict: {
      zh: '德格印经院藏版库经架',
      en: 'Shelves of printing blocks in the Derge Parkhang store',
    },
    credit: {
      zh: '中国西藏网《实拍｜德格印经院》（2019-07-23）',
      en: 'China Tibet Online, 23 Jul 2019',
    },
  },
  'gesar-blocks': {
    src: '/images/works/gesar-blocks.webp',
    ref: true,
    depict: {
      zh: '《格萨尔》史诗古籍书影',
      en: 'Pages from an old edition of the Gesar epic',
    },
    credit: {
      zh: '封面新闻《关于格萨尔王的传奇 这套古籍影印版值得一看》（2019-11-29）',
      en: 'The Cover, 29 Nov 2019',
    },
  },
  'tibetan-canon': {
    src: '/images/works/tibetan-canon.webp',
    ref: true,
    depict: {
      zh: '德格印经院晒版场景',
      en: 'Blocks laid out to dry at Derge Parkhang',
    },
    credit: {
      zh: '微博 · 德格印经院晒版（图源：微博）',
      en: 'Weibo post on Derge Parkhang',
    },
  },

  // —— 四川德格印经院 · 拥措 ——
  'derge-paper': {
    src: '/images/works/derge-paper.webp',
    ref: false,
    depict: {
      zh: '德格印经院藏纸（瑞香狼毒草根所造）',
      en: 'Derge sutra paper made from Stellera root',
    },
    credit: {
      zh: '华夏收藏网（拍品图）',
      en: 'Cang.com (lot photograph)',
    },
  },

  // —— 西藏江达 · 泽培 ——
  'tengyur-blocks': {
    src: '/images/works/tengyur-blocks.webp',
    ref: true,
    depict: {
      zh: '波罗古泽木刻艺人朗加刻版（《丹珠尔》经版所在地区的刻版场景）',
      en: 'Boluo Guze carver Lang Jia at work on a block',
    },
    credit: {
      zh: '工人日报《波罗古泽木刻大师朗加的“木刻经”》（2018-05-26）',
      en: 'Workers’ Daily, 26 May 2018',
    },
  },
}
