// 写样字体风格与默认字样（step-6 扩展 v2.11）
// 字体栈同时供界面预览（DraftStep）与 Canvas 制版（carveLayout）使用，保证「写的字」与「刻的字」同形。
// 行书（志莽行书）、草书（刘建毛草）为自托管 OFL 开源字体，经 @fontsource 引入（unicode-range 分片，按用字下载）；
// 宋体、仿宋、隶书使用系统字族，缺字时按栈回退到通用衬线。

export const DRAFT_FONTS = [
  {
    id: 'song',
    key: 'draft.font.song',
    note: 'draft.font.songNote',
    score: 15,
    stack: '"SimSun", "Songti SC", "STSong", "Noto Serif CJK SC", "Source Han Serif SC", serif',
  },
  {
    id: 'kai',
    key: 'draft.font.kai',
    note: 'draft.font.kaiNote',
    score: 10,
    webFamily: 'LXGW WenKai Screen',
    stack: '"LXGW WenKai Screen", "KaiTi", "STKaiti", "Kaiti SC", serif',
  },
  {
    id: 'fang',
    key: 'draft.font.fang',
    note: 'draft.font.fangNote',
    score: 8,
    stack: '"FangSong", "STFangsong", "FangSong_GB2312", "Noto Serif CJK SC", "SimSun", serif',
  },
  {
    id: 'lishu',
    key: 'draft.font.lishu',
    note: 'draft.font.lishuNote',
    score: 12,
    stack: '"LiSu", "隶书", "STLiti", "华文隶书", "FZLiShu-S01S", "Songti SC", serif',
  },
  {
    id: 'xing',
    key: 'draft.font.xing',
    note: 'draft.font.xingNote',
    score: 9,
    webFamily: 'Zhi Mang Xing',
    stack: '"Zhi Mang Xing", "STXingkai", "华文行楷", "KaiTi", serif',
  },
  {
    id: 'cao',
    key: 'draft.font.cao',
    note: 'draft.font.caoNote',
    score: 7,
    webFamily: 'Liu Jian Mao Cao',
    stack: '"Liu Jian Mao Cao", "STXingkai", "华文行楷", "KaiTi", serif',
  },
]

export const DRAFT_FONT_STACK = Object.fromEntries(DRAFT_FONTS.map((f) => [f.id, f.stack]))

// 评分表由字体表派生，避免两处口径漂移（写样公式：scoreDraft 读取）
export const FONT_SCORES = Object.fromEntries(DRAFT_FONTS.map((f) => [f.id, f.score]))

// 默认可选字样（2–6 字，仅文字；须通过与输入框相同的校验规则）
export const DRAFT_PRESETS = {
  zh: ['雕版印刷', '梨枣千年', '纸寿千年', '朱墨套印', '刀笔生花', '刷印成书'],
  en: ['PRINT', 'BLOCK', 'SUTRA', 'PAPER', 'INK', 'FOLIO'],
}

export const DRAFT_DEFAULT_TEXT = { zh: '雕版印刷', en: 'PRINT' }
