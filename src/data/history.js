// 千年雕版 · 时间轴 8 节点（唐 → 当代）
// 依据 design.md 附录 A.1 与 3.5 术语表；所有面向用户的文本字段统一为 { zh, en }
// `source` 为 sources.js 中的 id 数组，页面展示时经 sources.js 的 sourceLabels() 取当前语言

export const eras = [
  {
    id: 'tang',
    dynasty: { zh: '唐', en: 'Tang' },
    years: { zh: '618–907', en: '618–907' },
    title: { zh: '肇始', en: 'Beginnings' },
    summary: {
      zh: '雕版印刷出现，早期多印佛经、经咒、历书与字书。',
      en: 'Woodblock printing emerges, used at first for Buddhist sutras, dharani, almanacs and primers.',
    },
    facts: {
      zh: '雕版印刷出现，早期多印佛经、经咒、历书与字书。',
      en: 'Woodblock printing appears; early products are mostly Buddhist sutras, dharani, almanacs and character primers.',
    },
    works: {
      zh: '《金刚般若波罗蜜经》（咸通九年，868）',
      en: 'The Diamond Sutra (Xiantong 9, 868)',
    },
    body: {
      zh: '唐咸通九年（868）的《金刚般若波罗蜜经》是现存最早有确切纪年的雕版印刷品，1900 年出土于敦煌藏经洞，今藏大英图书馆。卷首扉画《祇树给孤独园》与经文同版刻印，说明当时雕版技术已相当成熟。',
      en: 'The Diamond Sutra of 868, found in 1900 in the sealed library cave at Dunhuang and now in the British Library, is the earliest surviving dated woodblock print. Its frontispiece, the Buddha preaching at Jetavana, was carved and printed from the same blocks as the text — a sign that the craft was already mature.',
    },
    centers: [
      { zh: '长安', en: "Chang'an" },
      { zh: '成都', en: 'Chengdu' },
      { zh: '敦煌', en: 'Dunhuang' },
    ],
    relics: ['jingangjing'],
    source: ['ihchina', 'catalog'],
  },
  {
    id: 'wudai',
    dynasty: { zh: '五代', en: 'Five Dynasties' },
    years: { zh: '907–960', en: '907–960' },
    title: { zh: '官刻发端', en: 'Official Printing Begins' },
    summary: {
      zh: '国子监主持校刻《九经》，官刻由此发端。',
      en: 'The Directorate of Education carves the Nine Classics, and official publishing begins.',
    },
    facts: {
      zh: '后唐长兴三年（932），冯道、李愚奏请依《开成石经》校刻《九经》，国子监主持；历后唐、后晋、后汉、后周，至后周广顺三年（953）刻成，历时约 22 年，世称“五代监本九经”。',
      en: 'In 932 Feng Dao and Li Yu petition to collate and carve the Nine Classics after the Kaicheng Stone Classics, under the Directorate of Education. Work runs through the Later Tang, Jin, Han and Zhou and is finished in 953 (Guangshun 3), about 22 years on: the “Directorate edition Nine Classics”.',
    },
    works: {
      zh: '《监本九经》（已佚）；敦煌出土五代刻本残卷',
      en: 'Directorate edition of the Nine Classics (lost); Five Dynasties printed fragments from Dunhuang',
    },
    body: {
      zh: '五代虽短，却出现了第一次由国家主持的大规模刻书工程。依石经校刻经书，使文字有了标准底本，官刻（国子监）与民间坊刻、家刻并行的格局也由此酝酿。',
      en: 'Short as it was, the Five Dynasties saw the first large state-sponsored printing project. Collating the classics against the stone inscriptions gave the texts a standard, and the pattern of official, commercial and private publishing began to take shape.',
    },
    centers: [
      { zh: '开封（国子监）', en: 'Kaifeng (Directorate of Education)' },
      { zh: '成都', en: 'Chengdu' },
      { zh: '杭州', en: 'Hangzhou' },
      { zh: '金陵', en: 'Jinling' },
      { zh: '福州', en: 'Fuzhou' },
    ],
    relics: [],
    source: ['ihchina'],
  },
  {
    id: 'song',
    dynasty: { zh: '宋', en: 'Song' },
    years: { zh: '960–1279', en: '960–1279' },
    title: { zh: '鼎盛', en: 'The Golden Age' },
    summary: {
      zh: '《开宝藏》开雕，毕昇发明泥活字，官刻、坊刻、家刻三大系统形成。',
      en: 'The Kaibao Canon is carved, Bi Sheng invents clay movable type, and official, commercial and private publishing take shape.',
    },
    facts: {
      zh: '开宝四年（971）太祖命张从信赴益州（成都）雕造大藏经，太平兴国八年（983）刻成，共 13 万块版、1076 部 5048 卷，世称《开宝藏》；庆历间（1041–1048）毕昇发明泥活字；官刻、坊刻、家刻三大系统形成。',
      en: 'In 971 Emperor Taizu sends Zhang Congxin to Yizhou (Chengdu) to carve the Buddhist canon; it is completed in 983 in 130,000 blocks, 1,076 titles and 5,048 scrolls, known as the Kaibao Canon. Between 1041 and 1048 Bi Sheng invents movable type in clay. Official, commercial and private publishing form three systems.',
    },
    works: {
      zh: '《开宝藏》；宋刻本《金刚经》',
      en: 'The Kaibao Canon; Song block-printed Diamond Sutra',
    },
    body: {
      zh: '宋代是雕版印刷的高峰。官刻以《开宝藏》为代表，坊刻与家刻遍布南北；科举与读书风气带来庞大的刻书需求，杭州、建阳、成都成为刻书重镇，浙本、蜀本、建本各具面目。',
      en: 'The Song is the watershed of the craft. The Kaibao Canon led official publishing, while commercial houses and private collectors grew across the country. The examination system and a widening readership created huge demand; Hangzhou, Jianyang and Chengdu became great centres, each with its own style of edition.',
    },
    centers: [
      { zh: '汴京（开封）', en: 'Bianjing (Kaifeng)' },
      { zh: '临安（杭州）', en: "Lin'an (Hangzhou)" },
      { zh: '成都', en: 'Chengdu' },
      { zh: '建阳（福建）', en: 'Jianyang (Fujian)' },
    ],
    relics: ['kaibaozang'],
    source: ['ihchina', 'catalog'],
  },
  {
    id: 'yuan',
    dynasty: { zh: '元', en: 'Yuan' },
    years: { zh: '1271–1368', en: '1271–1368' },
    title: { zh: '套印与活字', en: 'Colour Overprinting and Movable Type' },
    summary: {
      zh: '朱墨套印《金刚经注解》问世，王祯创木活字与转轮排字盘。',
      en: 'The two-colour Diamond Sutra Commentary appears; Wang Zhen creates wooden movable type and a revolving typecase.',
    },
    facts: {
      zh: '至元六年（1340）中兴路资福寺（今湖北荆州）刊朱墨套印《金刚经注解》，为现存最早木刻套色印本；王祯创木活字与转轮排字盘，大德二年（1298）试印《旌德县志》。',
      en: 'In 1340 Zifusi on the Zhongxing Circuit (modern Jingzhou, Hubei) prints a vermilion-and-black overprinted Diamond Sutra commentary, the earliest surviving woodblock colour print. Wang Zhen creates wooden movable type with a revolving typecase and prints the Jingde County Gazetteer in 1298.',
    },
    works: {
      zh: '《金刚经注解》（1340）；王祯《造活字印书法》（附《农书》）',
      en: 'Diamond Sutra Commentary (1340); Wang Zhen, “Method of Making Movable Type” (appended to the Book of Agriculture)',
    },
    body: {
      zh: '元代刻书在两条路上同时试探：一条用朱、墨两色分版套印，把正文与注解区分开来；一条用木活字并配转轮排字盘，让排字省力。两者都为明清更繁复的套印与活字实验铺了路。',
      en: 'Yuan printers experimented in two directions. Two-colour overprinting set text and commentary in different inks; Wang Zhen’s wooden type and revolving typecase made typesetting practical. Both pointed towards the more ambitious colour and type work of the Ming and Qing.',
    },
    centers: [
      { zh: '杭州', en: 'Hangzhou' },
      { zh: '建阳', en: 'Jianyang' },
      { zh: '平阳（今山西临汾）', en: 'Pingyang (modern Linfen, Shanxi)' },
    ],
    relics: ['zifusi-jingangjing'],
    source: ['ihchina', 'catalog'],
  },
  {
    id: 'ming',
    dynasty: { zh: '明', en: 'Ming' },
    years: { zh: '1368–1644', en: '1368–1644' },
    title: { zh: '饾版拱花', en: 'Douban and Gonghua' },
    summary: {
      zh: '胡正言刊《十竹斋书画谱》《十竹斋笺谱》，饾版分色套印与拱花压印成熟。',
      en: 'Hu Zhengyan publishes the Ten Bamboo Studio works; douban colour separation and gonghua embossing mature.',
    },
    facts: {
      zh: '胡正言在南京刊《十竹斋书画谱》（1619 始刻，1627 成，1633 汇订）与《十竹斋笺谱》（崇祯十七年，1644）；饾版分色套印、拱花压印成熟；闵、凌套印本与版画插图鼎盛。',
      en: 'Hu Zhengyan in Nanjing publishes the Ten Bamboo Studio Painting and Calligraphy Manual (carving begun 1619, completed 1627, collected 1633) and the Ten Bamboo Studio Letter Papers (1644). Douban colour separation and gonghua blind embossing mature; the Min and Ling family overprints and illustrated books flourish.',
    },
    works: {
      zh: '《十竹斋书画谱》《十竹斋笺谱》',
      en: 'Ten Bamboo Studio Painting and Calligraphy Manual; Ten Bamboo Studio Letter Papers',
    },
    body: {
      zh: '饾版把一图分色成多块小版，逐色套印；拱花不施墨，以压力在纸上压出凹凸纹样。两法并用，把木版印刷从“复制文字”推进到“表现笔墨与层次”，南京、杭州与徽州虬村黄氏刻工共同成就了这一段高峰。',
      en: 'With douban, each colour had its own small block and the parts were printed in register; gonghua pressed raised patterns into the paper without ink. Together they carried woodblock printing from copying texts to rendering brushwork and tone. Nanjing, Hangzhou and the Huang family carvers of Guochuan in Huizhou led the field.',
    },
    centers: [
      { zh: '北京', en: 'Beijing' },
      { zh: '南京', en: 'Nanjing' },
      { zh: '杭州', en: 'Hangzhou' },
      { zh: '建阳（刻工以徽州虬村黄氏最著）', en: 'Jianyang (carvers led by the Huang family of Guochuan, Huizhou)' },
    ],
    relics: ['shizhuzhai-shuhuapu', 'shizhuzhai-jianpu'],
    source: ['ihchina', 'catalog'],
  },
  {
    id: 'qing',
    dynasty: { zh: '清', en: 'Qing' },
    years: { zh: '1644–1911', en: '1644–1911' },
    title: { zh: '殿本全盛', en: 'Palace Editions at Their Height' },
    summary: {
      zh: '武英殿修书处设立，《康熙字典》《龙藏》经版相继问世。',
      en: 'The Wuying Hall Book Office is founded; the Kangxi Dictionary and the Longzang blocks follow.',
    },
    facts: {
      zh: '康熙十九年（1680）设武英殿修书处；康熙五十五年（1716）《康熙字典》武英殿刻本；雍正十三年（1735）至乾隆三年（1738）刻成《龙藏》，雕版 79036 块；扬州诗局刻《全唐诗》。',
      en: 'In 1680 the Wuying Hall Book Office is established; in 1716 the Kangxi Dictionary is printed there. From 1735 to 1738 the Longzang (Qianlong Buddhist Canon) is carved in 79,036 blocks. The Yangzhou Poetry Bureau prints the Complete Tang Poems.',
    },
    works: {
      zh: '《康熙字典》（殿本）、《龙藏》经版',
      en: 'Kangxi Dictionary (Wuying Hall edition); Longzang sutra blocks',
    },
    body: {
      zh: '清代宫廷把刻书当作国家文治的一部分。武英殿修书处所刻“殿本”纸墨精良、校勘谨严，成为官刻的标准；《康熙字典》收字 47035 个，《龙藏》经版则以梨木双面刻成，是现存规模最大的一批雕版实物。',
      en: 'The Qing court made printing part of state scholarship. Wuying Hall editions set the standard in paper, ink and collation; the Kangxi Dictionary lists 47,035 head characters, and the Longzang blocks, carved on both sides of pearwood, remain the largest surviving set of woodblocks in China.',
    },
    centers: [
      { zh: '北京（武英殿）', en: 'Beijing (Wuying Hall)' },
      { zh: '扬州（诗局）', en: 'Yangzhou (Poetry Bureau)' },
      { zh: '苏州', en: 'Suzhou' },
      { zh: '杭州', en: 'Hangzhou' },
    ],
    relics: ['kangxi-dictionary', 'longzang-woodblock'],
    source: ['ihchina', 'version-museum', 'catalog'],
  },
  {
    id: 'modern',
    dynasty: { zh: '近现代', en: 'Modern' },
    years: { zh: '1840–1949', en: '1840–1949' },
    title: { zh: '衰落与坚守', en: 'Decline and Holding On' },
    summary: {
      zh: '金陵刻经处与《北平笺谱》在出版变革中守住雕版一脉。',
      en: 'The Jinling Sutra Printing House and the Beiping Letter Papers keep the craft alive amid a publishing revolution.',
    },
    facts: {
      zh: '同治五年（1866）杨仁山（杨文会）在南京创办金陵刻经处，世称“金陵本”；1933 年鲁迅、郑振铎编《北平笺谱》，荣宝斋刻印；1934 年荣宝斋重刻《十竹斋笺谱》。',
      en: 'In 1866 Yang Renshan (Yang Wenhui) founds the Jinling Sutra Printing House in Nanjing, known for its “Jinling editions”. In 1933 Lu Xun and Zheng Zhenduo compile the Beiping Letter Papers, printed by Rongbaozhai; in 1934 Rongbaozhai re-carves the Ten Bamboo Studio Letter Papers.',
    },
    works: {
      zh: '金陵刻经处刻本；《北平笺谱》',
      en: 'Jinling Sutra Printing House editions; the Beiping Letter Papers',
    },
    body: {
      zh: '石印、铅印传入之后，雕版印刷退居边缘，但仍有刻经处与笺纸铺在坚守。金陵刻经处以刻经流通为志业，荣宝斋则借重刻笺谱，使饾版套印的传统延续到民国。',
      en: 'With lithography and lead type established, woodblock printing was pushed to the margins, yet a line of sutra houses and letter-paper shops held on. The Jinling house carried Buddhist publishing through the Republic, while Rongbaozhai’s new letter-paper sets kept the douban tradition alive.',
    },
    centers: [
      { zh: '南京（金陵刻经处）', en: 'Nanjing (Jinling Sutra Printing House)' },
      { zh: '北平（琉璃厂荣宝斋）', en: 'Beiping (Rongbaozhai, Liulichang)' },
      { zh: '扬州（陈恒和书林）', en: 'Yangzhou (Chen Henghe bookshop)' },
    ],
    relics: ['jinling-kejing', 'beiping-jianpu'],
    source: ['ihchina', 'catalog'],
  },
  {
    id: 'contemporary',
    dynasty: { zh: '当代', en: 'Contemporary' },
    years: { zh: '1949–', en: '1949–' },
    title: { zh: '活态传承', en: 'Living Heritage' },
    summary: {
      zh: '非遗认定与当代复刻并进，雕版印刷成为仍在运转的活态技艺。',
      en: 'Heritage recognition and contemporary reprinting go hand in hand; woodblock printing remains a working craft.',
    },
    facts: {
      zh: '1958 年扬州筹建、1960 年成立广陵古籍刻印社；2006 年扬州“雕版印刷技艺”、南京“金陵刻经印刷技艺”、德格“德格印经院藏族雕版印刷技艺”同入第一批国家级非遗名录；2009 年“中国雕版印刷技艺”入选联合国教科文组织人类非物质文化遗产代表作名录；2022 年《龙藏》经版入藏中国国家版本馆中央总馆。',
      en: 'Guangling Ancient Books Block-printing House is prepared in 1958 and founded in 1960. In 2006 Yangzhou woodblock printing, Nanjing Jinling sutra printing and Derge Parkhang Tibetan woodblock printing all enter the first national ICH list; in 2009 Chinese woodblock printing is inscribed on UNESCO’s Representative List of the Intangible Cultural Heritage of Humanity; in 2022 the Longzang blocks enter the China National Archives of Publications and Culture.',
    },
    works: {
      zh: '当代复刻《金刚经》《十竹斋笺谱》等',
      en: 'Contemporary reprints of the Diamond Sutra, the Ten Bamboo Studio Letter Papers and other classics',
    },
    body: {
      zh: '今天的雕版印刷不只陈列在博物馆：扬州、南京、德格仍有作坊在刻版、刷印、带徒，复刻古籍与笺纸。技术没有停在过去，它换了一个身份继续生长。',
      en: 'Woodblock printing today is not only a museum exhibit: workshops in Yangzhou, Nanjing and Derge still carve, print and train apprentices, reprinting old books and letter papers. The craft has not stopped in the past; it continues under a new identity.',
    },
    centers: [
      { zh: '扬州', en: 'Yangzhou' },
      { zh: '南京', en: 'Nanjing' },
      { zh: '德格（四川甘孜）', en: 'Derge (Garzê, Sichuan)' },
    ],
    relics: ['dege-parkhang'],
    source: ['ihchina', 'version-museum'],
  },
]
