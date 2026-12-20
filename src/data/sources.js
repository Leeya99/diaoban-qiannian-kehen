// 统一「资料来源」列表（design.md 第十三节）
// About 页与各详情页共用；数据文件里的 `source` 存本文件的 id 数组
// category：content 内容依据 / image 图片素材 / reference 视觉参考

export const sources = [
  {
    id: 'ihchina',
    category: 'content',
    label: {
      zh: '中国非物质文化遗产网 · 中国非物质文化遗产数字博物馆',
      en: 'China Intangible Cultural Heritage Network · Digital Museum (ihchina.cn)',
    },
    url: 'https://www.ihchina.cn/',
    note: {
      zh: '非遗名录、项目编号、保护单位、国家级代表性传承人；历史沿革、工艺流程与工艺特征；传承人彭措泽仁、拥措照片（中国非物质文化遗产网专题《你见过这些传承了千百年的民间艺术吗（十）》，韩斌、陈默 摄）',
      en: 'ICH lists, project codes, protecting units and national-level inheritors; history, craft process and characteristics; portraits of Pengcuo Zeren and Yongcuo (China ICH Network feature, photos by Han Bin and Chen Mo)',
    },
  },
  {
    id: 'provincial',
    category: 'content',
    label: {
      zh: '省级文旅部门与地方政府公开公示',
      en: 'Provincial cultural-tourism authorities and local government notices',
    },
    note: {
      zh: '省级代表性传承人认定与公示（青海、四川、江苏、福建、西藏）',
      en: 'Provincial-level inheritor recognition and public notices (Qinghai, Sichuan, Jiangsu, Fujian, Tibet)',
    },
  },
  {
    id: 'media',
    category: 'content',
    label: { zh: '公开媒体报道', en: 'Public media reports' },
    note: {
      zh: '传承人经历与口述（如腾讯新闻《与时光对刻，五代人的雕版春秋》等）',
      en: 'Inheritors’ stories and oral accounts (e.g. Tencent News, “Five Generations of Carving against Time”)',
    },
  },
  {
    id: 'version-museum',
    category: 'content',
    label: {
      zh: '中国国家版本馆展陈（作者 2026-12-11 实地拍摄）',
      en: 'China National Archives of Publications and Culture, exhibition (author’s field visit, 11 Dec 2026)',
    },
    note: {
      zh: '雕版制版四步（上版 / 刻版 / 打空 / 拉线）与清代《龙藏》经版数据',
      en: 'The four block-making steps (mounting, carving, clearing, ruling) and data on the Qing Longzang blocks',
    },
  },
  {
    id: 'catalog',
    category: 'content',
    label: { zh: '各馆藏机构公开著录', en: 'Public catalogues of holding institutions' },
    note: {
      zh: '文物基本信息、年代与藏地（大英图书馆、中国国家图书馆、故宫博物院、南京金陵刻经处、德格印经院等）',
      en: 'Basic object data, dates and locations (British Library, National Library of China, Palace Museum, Jinling Sutra Printing House, Derge Parkhang and others)',
    },
  },
  {
    id: 'shuge',
    category: 'image',
    label: { zh: '书格（shuge.org）公共领域古籍扫描', en: 'Shuge (shuge.org) public-domain scans of Chinese rare books' },
    url: 'https://www.shuge.org/',
    note: {
      zh: '《康熙字典》《北平笺谱》公版书影（各 3 张 WebP）与《十竹斋笺谱初集》荣宝斋民国刊本鹤与蝶笺两开；公共领域，仅建议保留来源链接',
      en: 'Scans of the Kangxi Dictionary and Beiping Letter Papers (three WebP images each) and a crane-and-butterfly double leaf from the 1934 Rongbaozhai Ten Bamboo Studio Letter Papers; public domain, source link retained as a courtesy',
    },
  },
  {
    id: 'author-photo',
    category: 'image',
    label: { zh: '作者 liya 实地拍摄', en: 'Photographs by the author, liya' },
    note: {
      zh: '《龙藏》经版，2026-12-11 摄于中国国家版本馆',
      en: 'Longzang sutra blocks, photographed at the China National Archives of Publications and Culture, 11 Dec 2026',
    },
  },
  {
    id: 'british-library',
    category: 'image',
    label: {
      zh: '大英图书馆（British Library）Flickr Commons',
      en: 'British Library via Flickr Commons',
    },
    url: 'https://www.flickr.com/photos/britishlibrary/12459240784',
    note: {
      zh: '《金刚般若波罗蜜经》（868）卷首扉画与经文（Or.8210/P.2）；Flickr Commons「No known copyright restrictions」（公共领域）',
      en: 'Frontispiece and text of the Diamond Sutra (868), Or.8210/P.2; Flickr Commons, no known copyright restrictions (public domain)',
    },
  },
  {
    id: 'met-open-access',
    category: 'image',
    label: {
      zh: '大都会艺术博物馆 Open Access（CC0）',
      en: 'The Metropolitan Museum of Art, Open Access (CC0)',
    },
    url: 'https://www.metmuseum.org/art/collection/search/63366',
    note: {
      zh: '《十竹斋书画谱》1633 年初版叶（藏品编号 63366）；CC0 公共领域',
      en: 'Leaf from the 1633 Ten Bamboo Studio Painting and Calligraphy Manual (object 63366); CC0 public domain',
    },
  },
  {
    id: 'xinhua',
    category: 'image',
    label: { zh: '新华网（news.cn）', en: 'Xinhua News (news.cn)' },
    url: 'https://www.news.cn/',
    note: {
      zh: '德格印经院经版库房（张可凡 摄，2021-10-15）；金陵刻经处刻版（李博 摄，2022-04-22）；泽培在波罗乡制作木刻（詹彦 摄）；仅作课程教学引用，版权归新华社',
      en: 'Derge Parkhang block storehouse (Zhang Kefan, 15 Oct 2021); Jinling block carving (Li Bo, 22 Apr 2022); Zepei carving in Boluo (Zhan Yan); quoted for course use, © Xinhua',
    },
  },
  {
    id: 'gaoping-gov',
    category: 'image',
    label: {
      zh: '高平市人民政府网 · 高平市博物馆馆藏文物精赏',
      en: 'Gaoping Municipal People’s Government · Treasures of Gaoping Museum',
    },
    url: 'https://www.sxgp.gov.cn/zjgp/lsrw_426/202605/t20260506_2347321.shtml',
    note: {
      zh: '《开宝藏》残卷实物图（高平市博物馆藏）；仅作课程教学引用，版权归原作者/发布方',
      en: 'Photograph of the Kaibao Canon fragment (Gaoping Museum); quoted for course use, rights with the original publisher',
    },
  },
  {
    id: 'chinanews',
    category: 'image',
    label: { zh: '中国新闻网（chinanews.com.cn）', en: 'China News Service (chinanews.com.cn)' },
    url: 'https://www.chinanews.com.cn/tw/2012/12-04/4381302.shtml',
    note: {
      zh: '《世存最早的朱墨双色印本国宝级〈金刚般若波罗蜜经〉》（2012-12-04）书影；马力刻版照（2015-08-20，张斌 摄）；仅作课程教学引用',
      en: 'Report of 4 Dec 2012 on the Zifusi Diamond Sutra commentary; Ma Li carving (20 Aug 2015, photo: Zhang Bin); quoted for course use',
    },
  },
  {
    id: 'yznews',
    category: 'image',
    label: { zh: '扬州网（yznews.com.cn）', en: 'Yangzhou News (yznews.com.cn)' },
    url: 'http://www.yznews.com.cn/wap/2021-10/17/content_7322677.html',
    note: {
      zh: '《陈义时：毕生守祖艺 拳刀传非遗》（2021-10-17，记者 王鑫，摄影 张卓君）配图：陈义时持经版、陈美琦刻版；仅作课程教学引用',
      en: '“Chen Yishi: a life guarding the family craft” (17 Oct 2021, photo: Zhang Zhuojun): Chen Yishi with a carved block and Chen Meiqi carving; quoted for course use',
    },
  },
  {
    id: 'qqnews',
    category: 'image',
    label: { zh: '腾讯新闻（news.qq.com）', en: 'Tencent News (news.qq.com)' },
    url: 'https://news.qq.com/rain/a/20241105A02ZBT00',
    note: {
      zh: '《文化中国行·长江之歌丨一把刻刀，雕琢千年光阴》（2024-11-05）配图：黄小建灯下刻版；仅作课程教学引用',
      en: '“One knife, a thousand years of carving” (5 Nov 2024): Huang Xiaojian carving under a lamp; quoted for course use',
    },
  },
  {
    id: 'qhnews',
    category: 'image',
    label: { zh: '青海新闻网（qhnews.com）', en: 'Qinghai News Network (qhnews.com)' },
    url: 'https://www.qhnews.com/index/system/2024/06/30/030232693.shtml',
    note: {
      zh: '《【文化中国行】刻板上的“舞者”夏吾他》（2024-06-30）配图：夏吾他刻版，图片由受访者提供；仅作课程教学引用',
      en: '“Xiawu Ta, dancer on the block” (30 Jun 2024): Xiawu Ta carving, photo supplied by the interviewee; quoted for course use',
    },
  },
  {
    id: 'qhrb',
    category: 'image',
    label: { zh: '青海日报数字报（epaper.tibet3.com）', en: 'Qinghai Daily digital edition' },
    url: 'https://epaper.tibet3.com/qhrb/html/202312/13/content_158973.html',
    note: {
      zh: '《灿若繁星的高原“非遗”》（2023-12-13，王伟才 摄）：夏吾李加刻版；仅作课程教学引用',
      en: '“Intangible heritage on the plateau” (13 Dec 2023, photo: Wang Weicai): Xiawu Lijia carving; quoted for course use',
    },
  },
  {
    id: 'xdkb',
    category: 'image',
    label: { zh: '现代快报（xdkb.net）', en: 'Modern Express (xdkb.net)' },
    url: 'https://www.xdkb.net/p1/nj/20230615/408986.html',
    note: {
      zh: '《金陵刻经处雕版唯一女性传承人邓清之》（2023-06-15）配图；仅作课程教学引用',
      en: 'Report on Deng Qingzhi, the Jinling house’s only woman carver (15 Jun 2023); quoted for course use',
    },
  },
  {
    id: 'sohu',
    category: 'image',
    label: { zh: '搜狐（sohu.com）', en: 'Sohu (sohu.com)' },
    url: 'https://m.sohu.com/a/167708893_99909071',
    note: {
      zh: '《金陵刻经处第六代刻版传人马萌青，刀锋上的匠人》配图：马萌青刻版；仅作课程教学引用',
      en: '“Ma Mengqing, sixth-generation carver of the Jinling Sutra Printing House”: Ma Mengqing carving; quoted for course use',
    },
  },
  {
    id: 'fjysg',
    category: 'content',
    label: { zh: '福建省艺术馆 · 福建省非物质文化遗产保护中心', en: 'Fujian Arts Centre · Fujian ICH Protection Centre' },
    url: 'https://www.fjysg.net/',
    note: {
      zh: '邹荧生（连城四堡雕版印刷技艺）项目与代表作信息',
      en: 'Programme and representative works of Zou Yingsheng (Sibao woodblock printing, Liancheng)',
    },
  },
  {
    id: 'cgtn',
    category: 'reference',
    label: { zh: 'CGTN《千年调·宋代山水花鸟》数字特展（2023）', en: 'CGTN, “The Song Painted Nature” digital exhibition (2023)' },
    url: 'https://news.cgtn.com/event/2023/The-Song-Painted-Nature/index.html',
    note: {
      zh: '视觉、排版与英文呈现参考（design.md 3.4 视觉规范、3.5 双语策略）',
      en: 'Visual, typographic and English-layout reference (design.md 3.4, 3.5)',
    },
  },
]

export const sourceById = Object.fromEntries(sources.map((s) => [s.id, s]))

// 取某条数据的 source id 数组对应的当前语言标签（去重、保序）
export function sourceLabels(ids, lang) {
  const seen = new Set()
  const out = []
  for (const id of ids || []) {
    const item = sourceById[id]
    if (!item || seen.has(id)) continue
    seen.add(id)
    const text = item.label?.[lang] ?? item.label?.zh ?? ''
    if (text) out.push(text)
  }
  return out
}
