// 守艺之人 · 代表作「实物」图录（v2.11）
// 每位传承人代表作品条目（按中文「；」分隔后的原文）对应一件可点开查看的实物：
//   - kind：手绘 SVG 实物示意类型（letter 笺纸 / book 线装书 / set 函套或梵夹装 / block 雕版 / print 版画 / paper 藏纸）
//   - relicId：若版上乾坤已有同类实物照片，直接引用该文物图（含出处与多图版），并标注为「实物参照」
//   - form 形制 / craft 工艺 / note 释读：内容均据 inheritors.js、relics.js 既有资料与通行印刷史常识，不虚构尺寸与递藏
// 未列入本表的代表作条目（如「带徒授艺」「套色印刷探索」）不是可看的实物，详情中保持纯文字。
// v2.12：24 件非文物参照作品均配真实照片（见 workPhotos.js），不再使用手绘 SVG 示意。

import { WORK_PHOTOS } from './workPhotos.js'

export const WORK_KINDS = ['letter', 'book', 'set', 'block', 'print', 'paper']

export const WORK_OBJECTS = [
  // —— 扬州 · 陈义时 ——
  {
    id: 'beiping-jianpu',
    person: 'chenyishi',
    match: '《北平笺谱》（复刻）',
    short: { zh: '北平笺谱', en: 'Beiping Letter Papers' },
    kind: 'letter',
    relicId: 'beiping-jianpu',
    form: { zh: '笺纸 · 木版套色', en: 'Letter paper, colour woodblock' },
    craft: { zh: '饾版套印 · 复刻', en: 'Douban colour printing, re-carved' },
    note: {
      zh: '鲁迅、郑振铎编选、荣宝斋刻印的近代笺谱；陈义时以扬州刻工手艺复刻。此处实物参照为民国二十二年（1933）刊本金鱼笺（书格公共领域扫描）。',
      en: 'The modern letter-paper anthology compiled by Lu Xun and Zheng Zhenduo and printed by Rongbaozhai; Chen Yishi re-carved it. The reference object is a goldfish letter paper from the 1933 edition (public-domain scan via Shuge).',
    },
  },
  {
    id: 'lvyang-jianpu',
    person: 'chenyishi',
    match: '《绿杨笺谱》（复刻）',
    short: { zh: '绿杨笺谱', en: 'Lüyang Letter Papers' },
    kind: 'letter',
    variant: 'willow',
    form: { zh: '笺纸 · 木版套色', en: 'Letter paper, colour woodblock' },
    craft: { zh: '饾版套印 · 复刻', en: 'Douban colour printing, re-carved' },
    note: {
      zh: '以扬州旧笺为底本复刻的笺谱。笺纸是文人题诗、写信用的小幅彩笺，多以淡彩套印花鸟山水；「绿杨」出自「绿杨城郭是扬州」的典故。',
      en: 'A letter-paper anthology re-carved from old Yangzhou sheets. Letter papers are small colour-printed sheets for poems and letters; the name alludes to the line “the green willows wall the city of Yangzhou”.',
    },
  },
  {
    id: 'litang-daotinglu',
    person: 'chenyishi',
    match: '《里堂道听录》',
    short: { zh: '里堂道听录', en: 'Lidang Daoting Lu' },
    kind: 'book',
    form: { zh: '线装刻本 · 一册', en: 'Thread-bound printed book' },
    craft: { zh: '雕版刻字（宋楷）', en: 'Carved in Song and Kai scripts' },
    note: {
      zh: '线装书：书页对折后以纸捻、丝线穿订，封面左上贴题签；陈义时擅长宋体、楷体刻字。',
      en: 'A thread-bound book: folded leaves sewn with paper twists and silk thread, a title slip pasted on the cover. Chen Yishi is known for Song- and Kai-script carving.',
    },
  },
  {
    id: 'tangshi-shanbai',
    person: 'chenyishi',
    match: '《唐诗三百首》',
    short: { zh: '唐诗三百首', en: 'Three Hundred Tang Poems' },
    kind: 'book',
    form: { zh: '线装刻本 · 诗集', en: 'Thread-bound poetry collection' },
    craft: { zh: '雕版刻字', en: 'Block-carved lettering' },
    note: {
      zh: '竖排右起的传统版式：每半页若干行，四周单边或双边，书名与卷次多写在书口与题签上。',
      en: 'Traditional page layout: vertical columns read from right to left, a single or double rule around each half-leaf, the title carried in the centre fold and on the cover slip.',
    },
  },
  {
    id: 'siming-congshu',
    person: 'chenyishi',
    match: '《四明丛书》',
    short: { zh: '四明丛书', en: 'Siming Congshu' },
    kind: 'set',
    form: { zh: '线装丛书 · 多册分函', en: 'Multi-volume thread-bound set' },
    craft: { zh: '雕版刻字 · 汇编刻印', en: 'Compiling and block printing' },
    note: {
      zh: '丛书把多种书汇刻成一部，分册装订、以函套收贮，便于插架与保存。',
      en: 'A congshu gathers many works into one series, bound in separate volumes and kept in cloth cases for shelving and protection.',
    },
  },

  // —— 福建连城 · 马力 ——
  {
    id: 'lanting-big-block',
    person: 'mali',
    match: '巨型《兰亭集序》雕版（历时三个月刻成，可上墨印刷并卷筒装帧）',
    short: { zh: '兰亭集序雕版', en: 'Lantingji Xu Block' },
    kind: 'block',
    form: { zh: '巨型木刻雕版', en: 'Monumental woodblock' },
    craft: { zh: '雕版刻字 · 上墨印刷', en: 'Carving, inking and printing' },
    note: {
      zh: '马力历时三个月刻成的巨型《兰亭集序》雕版，可上墨印刷并卷筒装帧；版面上是反字，印出来才是正字。',
      en: 'A monumental block of the “Lantingji Xu” (Preface to the Orchid Pavilion) that took Ma Li three months to carve; it can be inked and printed as a handscroll. Letters are cut in reverse so the print reads correctly.',
    },
  },

  // —— 福建连城 · 邹荧生（四堡坊刻） ——
  {
    id: 'youxue-gushi',
    person: 'zouyingsheng',
    match: '《幼学故事琼林》',
    short: { zh: '幼学故事琼林', en: 'Yuxue Gushi Qionglin' },
    kind: 'book',
    form: { zh: '线装刻本 · 蒙学课本', en: 'Thread-bound primer' },
    craft: { zh: '坊刻雕版', en: 'Commercial block printing' },
    note: {
      zh: '旧时蒙学读物，把典故与常识编成对句；连城四堡是清代重要坊刻中心，所刻蒙书行销各地。',
      en: 'A traditional primer that packs allusions and common knowledge into parallel phrases. Sibao in Liancheng was a major commercial printing centre in the Qing, its primers sold widely.',
    },
  },
  {
    id: 'sanzi-jing',
    person: 'zouyingsheng',
    match: '《三字经》',
    short: { zh: '三字经', en: 'Three Character Classic' },
    kind: 'book',
    form: { zh: '线装刻本 · 蒙学韵语', en: 'Thread-bound primer' },
    craft: { zh: '坊刻雕版', en: 'Commercial block printing' },
    note: {
      zh: '三字一句的蒙学韵语，篇幅短小、刊刻简便，是坊刻印量最大的读本之一。',
      en: 'A primer in three-character lines — short and easy to cut, one of the most frequently printed commercial texts.',
    },
  },
  {
    id: 'zengguang-xianwen',
    person: 'zouyingsheng',
    match: '《增广贤文》',
    short: { zh: '增广贤文', en: 'Zengguang Xianwen' },
    kind: 'book',
    form: { zh: '线装刻本 · 劝世韵语', en: 'Thread-bound maxims' },
    craft: { zh: '坊刻雕版', en: 'Commercial block printing' },
    note: {
      zh: '汇集谚语格言的劝世读本，句式整齐，便于诵读与流传。',
      en: 'A book of proverbs and maxims in neat parallel lines, made for reciting and passing on.',
    },
  },
  {
    id: 'zou-zupu',
    person: 'zouyingsheng',
    match: '《邹氏族谱》',
    short: { zh: '邹氏族谱', en: 'Zou Family Genealogy' },
    kind: 'book',
    form: { zh: '线装刻本 · 谱牒', en: 'Thread-bound genealogy' },
    craft: { zh: '雕版刻字', en: 'Block-carved lettering' },
    note: {
      zh: '族谱记一姓世系、世表与家规，多由族中集资刊刻；版式常分格列世次，便于查检。',
      en: 'A genealogy records a clan’s lineage and house rules, often carved with clan funds; tables lay out the generations for easy reference.',
    },
  },

  // —— 杭州 · 黄小建 ——
  {
    id: 'shizhuzhai-shuhuapu',
    person: 'huangxiaojian',
    match: '《十竹斋书画谱》（复刻，饾版拱花）',
    short: { zh: '十竹斋书画谱', en: 'Ten Bamboo Studio Painting Manual' },
    kind: 'book',
    relicId: 'shizhuzhai-shuhuapu',
    form: { zh: '画谱 · 饾版套印', en: 'Painting manual, douban colour printing' },
    craft: { zh: '饾版 · 拱花（复刻）', en: 'Douban and gonghua, re-carved' },
    note: {
      zh: '胡正言辑，饾版分色套印的代表作；黄小建复刻。实物参照为明崇祯六年（1633）汇订本花鸟页（大都会艺术博物馆 Open Access）。',
      en: 'Compiled by Hu Zhengyan and the classic of douban colour printing; Huang Xiaojian re-carved it. The reference object is a flower-and-bird leaf from the 1633 edition (The Met Open Access).',
    },
  },
  {
    id: 'shizhuzhai-jianpu',
    person: 'huangxiaojian',
    match: '《十竹斋笺谱》',
    short: { zh: '十竹斋笺谱', en: 'Ten Bamboo Studio Letter Papers' },
    kind: 'letter',
    relicId: 'shizhuzhai-jianpu',
    form: { zh: '笺谱 · 饾版拱花', en: 'Letter-paper album' },
    craft: { zh: '饾版套印 · 拱花', en: 'Douban colour printing and gonghua' },
    note: {
      zh: '饾版分色套印与拱花压印并用的巅峰之作；实物参照为 1934 年荣宝斋重刻本鹤与蝶笺（书格）。',
      en: 'The summit of douban colour printing combined with gonghua embossing. The reference object is a crane-and-butterfly letter paper from the 1934 Rongbaozhai recut (Shuge).',
    },
  },
  {
    id: 'hushan-shenggai',
    person: 'huangxiaojian',
    match: '《湖山胜概》（2022 年入藏杭州国家版本馆）',
    short: { zh: '湖山胜概', en: 'Splendours of Lake and Mountain' },
    kind: 'print',
    variant: 'landscape',
    form: { zh: '山水图册 · 木版水印', en: 'Landscape album, woodblock print' },
    craft: { zh: '饾版套印', en: 'Douban colour printing' },
    note: {
      zh: '以湖山风景为题材的图册，2022 年入藏杭州国家版本馆（据公开报道）。',
      en: 'A landscape album of lake and mountain views; acquired by the National Archives of Publications and Culture, Hangzhou, in 2022 (as publicly reported).',
    },
  },
  {
    id: 'yuxuanji-shi',
    person: 'huangxiaojian',
    match: '《唐女郎鱼玄机诗》',
    short: { zh: '唐女郎鱼玄机诗', en: 'Poems of Lady Yu Xuanji' },
    kind: 'book',
    form: { zh: '线装刻本 · 诗集', en: 'Thread-bound poetry collection' },
    craft: { zh: '雕版影刻 · 仿宋版式', en: 'Facsimile carving after a Song edition' },
    note: {
      zh: '唐代女诗人鱼玄机诗集的仿宋本雕版，行款疏朗，字画挺秀。',
      en: 'Yu Xuanji’s poems carved in the manner of a Song edition — open spacing and crisp, upright strokes.',
    },
  },

  // —— 青海同仁 · 夏吾他 ——
  {
    id: 'jamyang-collection',
    person: 'xiawuta',
    match: '塔尔寺《嘉木样活佛作品全集》（十六卷）',
    short: { zh: '嘉木样活佛全集', en: 'Works of the Jamyang Living Buddha' },
    kind: 'set',
    variant: 'tibetan',
    form: { zh: '藏文木刻 · 十六卷', en: 'Tibetan woodblock print, 16 volumes' },
    craft: { zh: '藏文雕版 · 梵夹装', en: 'Tibetan block carving, pecha format' },
    note: {
      zh: '塔尔寺藏文木刻全集，共十六卷。藏文经书多用梵夹装：长条散页叠放，上下两块夹板束带。',
      en: 'A sixteen-volume Tibetan woodblock collection from Ta’er Monastery. Tibetan books use the pecha format: loose long leaves stacked between two boards and bound with a strap.',
    },
  },
  {
    id: 'losang-collection',
    person: 'xiawuta',
    match: '四川格得寺《洛桑成勒作品集》（十二卷）',
    short: { zh: '洛桑成勒作品集', en: 'Works of Losang Tsültrim' },
    kind: 'set',
    variant: 'tibetan',
    form: { zh: '藏文木刻 · 十二卷', en: 'Tibetan woodblock print, 12 volumes' },
    craft: { zh: '藏文雕版 · 梵夹装', en: 'Tibetan block carving, pecha format' },
    note: {
      zh: '四川格得寺藏文木刻全集，共十二卷，形制同梵夹装。',
      en: 'A twelve-volume Tibetan woodblock collection from Gete Monastery in Sichuan, in the same pecha format.',
    },
  },

  // —— 南京金陵刻经处 · 马萌青 ——
  {
    id: 'xiyuan-lu',
    person: 'mamengqing',
    match: '《西源录》',
    short: { zh: '西源录', en: 'Xiyuan Lu' },
    kind: 'book',
    form: { zh: '线装刻本 · 经书', en: 'Thread-bound sutra volume' },
    craft: { zh: '雕版刻字 · 古版修复', en: 'Carving and restoration of old blocks' },
    note: {
      zh: '金陵刻经处校勘谨严，所刻经书采用传统线装，竖排右起；马萌青擅长刻版与古版修复。',
      en: 'The Jinling Sutra Printing House is known for careful collation; its books are thread-bound with vertical columns read right to left. Ma Mengqing is skilled in carving and restoring old blocks.',
    },
  },
  {
    id: 'shangshan-qixia',
    person: 'mamengqing',
    match: '《上善栖霞》',
    short: { zh: '上善栖霞', en: 'Shangshan Qixia' },
    kind: 'book',
    form: { zh: '线装刻本', en: 'Thread-bound printed book' },
    craft: { zh: '雕版刻字', en: 'Block-carved lettering' },
    note: {
      zh: '刻本封面贴题签，内页四周单边、竖排右起，是传统线装书的典型样式。',
      en: 'A title slip on the cover, a single rule around each page and vertical columns read right to left — the classic look of a thread-bound book.',
    },
  },
  {
    id: 'xuanzang-image',
    person: 'mamengqing',
    match: '《玄奘法师译经图》',
    short: { zh: '玄奘法师译经图', en: 'Xuanzang Translating the Sutras' },
    kind: 'print',
    variant: 'buddha',
    form: { zh: '佛画版刻 · 单页', en: 'Single-sheet Buddhist print' },
    craft: { zh: '版画刻印', en: 'Relief block print' },
    note: {
      zh: '佛画用木刻线条表现人物与场景，刷墨后可单页张挂；版画以线为主，少用大片墨底。',
      en: 'Buddhist prints use carved lines to depict figures and scenes, inked and hung as single sheets; linework dominates over heavy black areas.',
    },
  },
  {
    id: 'yaoshi-fo',
    person: 'mamengqing',
    match: '《药师佛》',
    short: { zh: '药师佛', en: 'Medicine Buddha' },
    kind: 'print',
    variant: 'buddha',
    form: { zh: '佛画版刻 · 单页', en: 'Single-sheet Buddhist print' },
    craft: { zh: '版画刻印', en: 'Relief block print' },
    note: {
      zh: '药师佛为东方净琉璃世界教主，佛画刻本多作居中坐像、背光圆满。',
      en: 'The Medicine Buddha is lord of the Eastern Pure Land of Lapis Lazuli; prints usually show him seated at the centre within a full halo.',
    },
  },
  {
    id: 'guanyin-fo',
    person: 'mamengqing',
    match: '《观音佛》',
    short: { zh: '观音佛', en: 'Guanyin' },
    kind: 'print',
    variant: 'buddha',
    form: { zh: '佛画版刻 · 单页', en: 'Single-sheet Buddhist print' },
    craft: { zh: '版画刻印', en: 'Relief block print' },
    note: {
      zh: '观音以大慈大悲、寻声救苦闻名，刻本多作立像或坐莲台之形。',
      en: 'Guanyin is revered for compassion and for answering those who call; prints often show a standing figure or one seated on a lotus.',
    },
  },
  {
    id: 'chancha-yiwei',
    person: 'mamengqing',
    match: '《禅茶一味》',
    short: { zh: '禅茶一味', en: 'One Flavour of Chan and Tea' },
    kind: 'print',
    variant: 'calligraphy',
    form: { zh: '书法版刻 · 四字横披', en: 'Calligraphic block print' },
    craft: { zh: '雕版刻字', en: 'Block-carved lettering' },
    note: {
      zh: '「禅茶一味」为四字法语，常以行楷刻版刷印，装裱成横披或挂轴。',
      en: 'The four-character saying “One Flavour of Chan and Tea” is often carved in running-regular script and mounted as a horizontal or hanging scroll.',
    },
  },

  // —— 四川德格印经院 · 彭措泽仁 ——
  {
    id: 'derge-blocks',
    person: 'pengcuozeren',
    match: '刻版 5000 余张（另有 8000 余张一说）',
    short: { zh: '德格经版', en: 'Derge Sutra Blocks' },
    kind: 'block',
    form: { zh: '藏文经版 · 累积刻版', en: 'Tibetan sutra blocks' },
    craft: { zh: '藏文雕版', en: 'Tibetan block carving' },
    note: {
      zh: '彭措泽仁长期在德格印经院刻版，累计逾 5000 张（另有 8000 余张一说）；藏文经版通常双面刻字、上架插放。',
      en: 'Pengcuo Zeren has carved at Derge Parkhang for decades — more than 5,000 blocks (another account says more than 8,000). Tibetan blocks are usually carved on both sides and stored upright on shelves.',
    },
  },
  {
    id: 'gesar-blocks',
    person: 'pengcuozeren',
    match: '参与《格萨尔》史诗雕版 500 余块',
    short: { zh: '格萨尔雕版', en: 'Gesar Epic Blocks' },
    kind: 'block',
    form: { zh: '藏文雕版 · 史诗', en: 'Epic blocks' },
    craft: { zh: '藏文雕版', en: 'Tibetan block carving' },
    note: {
      zh: '《格萨尔》是藏族口传史诗，刻成经版后可长期刷印流传；彭措泽仁参与刻版 500 余块。',
      en: 'The Gesar epic was long transmitted orally; carving it into blocks let it be printed and circulated for good. Pengcuo Zeren carved more than 500 blocks for it.',
    },
  },
  {
    id: 'tibetan-canon',
    person: 'pengcuozeren',
    match: '参与《大藏经》复刻',
    short: { zh: '大藏经复刻', en: 'Tibetan Canon Recarving' },
    kind: 'set',
    variant: 'tibetan',
    form: { zh: '藏文木刻 · 大藏经', en: 'Tibetan canon blocks' },
    craft: { zh: '藏文雕版', en: 'Tibetan block carving' },
    note: {
      zh: '藏文大藏经分《甘珠尔》（佛语）与《丹珠尔》（论疏）两部，木刻卷帙浩繁。',
      en: 'The Tibetan canon falls into the Kangyur (words of the Buddha) and the Tengyur (commentaries); its woodblock editions run to vast numbers of volumes.',
    },
  },

  // —— 四川德格印经院 · 拥措 ——
  {
    id: 'derge-paper',
    person: 'yongcuo',
    match: '德格藏纸制作（瑞香狼毒草根为原料，所造纸张供应印经院雕版印刷）',
    short: { zh: '德格藏纸', en: 'Derge Tibetan Paper' },
    kind: 'paper',
    form: { zh: '手工藏纸 · 瑞香狼毒草根', en: 'Handmade paper from Stellera root' },
    craft: { zh: '藏纸制作', en: 'Tibetan papermaking' },
    note: {
      zh: '以瑞香狼毒草根为原料捣浆抄纸；纤维粗长、耐折耐蛀，专供印经院雕版印刷。',
      en: 'Made by pulping the root of Stellera chamaejasme; the long, tough fibres resist folding and insects, and the paper supplies the parkhang’s block printing.',
    },
  },

  // —— 西藏江达 · 泽培 ——
  {
    id: 'tengyur-blocks',
    person: 'zepei',
    match: '《丹珠尔》大藏经经版刻制（六函，2000 余块）',
    short: { zh: '丹珠尔经版', en: 'Tengyur Blocks' },
    kind: 'block',
    form: { zh: '藏文经版 · 六函二千余块', en: 'Tengyur blocks, six volumes' },
    craft: { zh: '藏文雕版', en: 'Tibetan block carving' },
    note: {
      zh: '《丹珠尔》为藏文大藏经的论疏部；泽培参与刻制经版六函、2000 余块。',
      en: 'The Tengyur is the commentary section of the Tibetan canon; Zepei carved or helped carve six volumes — more than 2,000 blocks.',
    },
  },
]

const INDEX = new Map(WORK_OBJECTS.map((o) => [`${o.person}::${o.match}`, o]))

export function findWorkObject(personId, zhItem) {
  const o = INDEX.get(`${personId}::${zhItem}`) || null
  if (!o) return null
  const photo = o.relicId ? null : WORK_PHOTOS[o.id] || null
  return photo ? { ...o, photo } : o
}
