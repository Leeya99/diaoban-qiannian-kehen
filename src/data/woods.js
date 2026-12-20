// 工序一 · 选材：五种常用雕版木料（design.md 6.1）
// base 为基础分；hardness / density 为 1–5 的相对刻度（界面画属性条用）；grain 为木纹配色与线数
export const WOODS = [
  {
    id: 'pear',
    name: { zh: '梨木', en: 'Pear wood' },
    base: 95,
    hardness: 3,
    density: 5,
    hardnessText: { zh: '中硬', en: 'Medium-hard' },
    densityText: { zh: '极细密', en: 'Very fine' },
    prints: { zh: '高', en: 'High' },
    use: { zh: '经史、诗文、版画', en: 'Classics, poetry and prints' },
    grain: { base: '#dcbd8f', line: '#a8794a', count: 9, amp: 11 },
  },
  {
    id: 'jujube',
    name: { zh: '枣木', en: 'Jujube wood' },
    base: 93,
    hardness: 5,
    density: 4,
    hardnessText: { zh: '硬', en: 'Hard' },
    densityText: { zh: '细密', en: 'Fine' },
    prints: { zh: '高', en: 'High' },
    use: { zh: '精细文字、佛经', en: 'Fine text and sutras' },
    grain: { base: '#bb8a61', line: '#7b4c2d', count: 8, amp: 9 },
  },
  {
    id: 'boxwood',
    name: { zh: '黄杨木', en: 'Boxwood' },
    base: 88,
    hardness: 4,
    density: 5,
    hardnessText: { zh: '较硬', en: 'Fairly hard' },
    densityText: { zh: '极细', en: 'Extremely fine' },
    prints: { zh: '中', en: 'Moderate' },
    use: { zh: '精细插图、小字', en: 'Fine illustrations and small characters' },
    grain: { base: '#e6d2a4', line: '#ba9a62', count: 12, amp: 5 },
  },
  {
    id: 'catalpa',
    name: { zh: '梓木', en: 'Catalpa wood' },
    base: 85,
    hardness: 2,
    density: 3,
    hardnessText: { zh: '偏软', en: 'Softish' },
    densityText: { zh: '匀细', en: 'Even' },
    prints: { zh: '中', en: 'Moderate' },
    use: { zh: '民间刻书、年画', en: 'Popular books and New Year prints' },
    grain: { base: '#d1ab80', line: '#946b45', count: 6, amp: 12 },
  },
  {
    id: 'ginkgo',
    name: { zh: '银杏木', en: 'Ginkgo wood' },
    base: 72,
    hardness: 1,
    density: 2,
    hardnessText: { zh: '软', en: 'Soft' },
    densityText: { zh: '较疏', en: 'Coarser' },
    prints: { zh: '偏低', en: 'Low' },
    use: { zh: '大版画、粗刻', en: 'Large prints and bold cuts' },
    grain: { base: '#e2c894', line: '#b08e5e', count: 4, amp: 14 },
  },
]

export const WOOD_BY_ID = Object.fromEntries(WOODS.map((w) => [w.id, w]))

// 干燥处理对选材分的影响（design.md 6.1）
export const DRIED_BONUS = 5
export const DRIED_PENALTY = 10
