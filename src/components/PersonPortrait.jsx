// 人物示意插画（step-5）：统一手绘 SVG 木刻风半身剪影，不追求拟真肖像，不使用任何真实照片。
// 三种版式（界行 / 木纹 / 斜刀痕）按 index 轮换，仅背景与衣领不同；人物剪影为中性程式化形象。
// 图下须配文注「示意形象（手绘 SVG），非本人照片」（见 Inheritors.jsx / PersonCard 外的 figcaption）。

export default function PersonPortrait({ variant = 0, className = '' }) {
  const v = ((variant % 3) + 3) % 3
  const sealAt = v === 1 ? 'translate(18 150)' : 'translate(156 20)'

  return (
    <svg
      className={`portrait${className ? ` ${className}` : ''}`}
      viewBox="0 0 200 200"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
    >
      <rect className="portrait__bg" width="200" height="200" />

      {/* 底纹：界行（v0）/ 木纹（v1）/ 斜刀痕（v2） */}
      <g className="portrait__rules">
        {v === 0
          ? [24, 48, 72, 128, 152, 176].map((x) => <path key={x} d={`M${x} 8 V192`} />)
          : null}
        {v === 1
          ? [0, 1, 2, 3, 4, 5].map((i) => (
              <path key={i} d={`M4 ${30 + i * 28} q 48 -13 96 0 t 96 0`} />
            ))
          : null}
        {v === 2
          ? Array.from({ length: 10 }, (_, i) => (
              <path key={i} d={`M${-48 + i * 32} 0 L${72 + i * 32} 200`} />
            ))
          : null}
      </g>

      {/* 版框（四周双边） */}
      <g className="portrait__frame">
        <rect x="7" y="7" width="186" height="186" />
        <rect x="13" y="13" width="174" height="174" />
      </g>

      {/* 朱印：回纹小方印，位置随版式变化 */}
      <g className="portrait__seal" transform={sealAt}>
        <rect width="24" height="24" rx="1.5" />
        <path d="M6 6 H18 V18 H6 Z M10 10 H14 V14 H10 Z" />
      </g>

      {/* 中性半身剪影 + 刀痕留白 */}
      <g className="portrait__figure">
        <path className="portrait__body" d="M36 200 C36 162 60 142 88 136 L112 136 C140 142 164 162 164 200 Z" />
        <path className="portrait__neck" d="M87 112 H113 V140 H87 Z" />
        <ellipse className="portrait__head" cx="100" cy="86" rx="31" ry="37" />
        <path className="portrait__band" d="M69 74 C76 48 124 48 131 74" />
        <path className="portrait__cut" d="M76 82 C78 74 84 68 92 66" />
        <path className="portrait__cut" d="M79 112 C87 120 95 124 104 124" />
        <path className="portrait__cut portrait__cut--faint" d="M97 52 C88 58 84 66 82 76" />

        {v === 1 ? (
          <g className="portrait__collar">
            <path d="M84 138 L100 158 L116 138" />
            <path d="M90 136 L100 148 L110 136" />
          </g>
        ) : v === 2 ? (
          <g className="portrait__collar">
            <path d="M84 138 Q100 152 116 138" />
            <path d="M78 150 Q100 170 122 150" />
          </g>
        ) : (
          <g className="portrait__collar">
            <path d="M84 138 L100 156 L116 138" />
            <path d="M84 138 L76 156" />
            <path d="M116 138 L124 156" />
          </g>
        )}
      </g>

      <g className="portrait__cut-lines">
        <path d="M54 172 q 8 -10 18 -13" />
        <path d="M146 172 q -8 -10 -18 -13" />
        <path d="M62 186 q 10 -8 20 -10" />
        <path d="M138 186 q -10 -8 -20 -10" />
      </g>
    </svg>
  )
}
