/** Hand spray wand (distributor hand-spray lance). The nozzle tip sits at (0,0) of the element. */
export function SprayWand({ spraying = false, tone = 'y', size = 1 }: { spraying?: boolean; tone?: 'y' | 'black'; size?: number }) {
  const grip = tone === 'y' ? '#FFC423' : '#2A2D30'
  return (
    <svg width={190 * size} height={170 * size} viewBox="-10 -14 190 170" style={{ position: 'absolute', left: -10 * size, top: -14 * size, overflow: 'visible', pointerEvents: 'none' }} aria-hidden="true">
      {spraying && (
        <g opacity=".85">
          <ellipse cx="-6" cy="-6" rx="26" ry="16" fill="rgba(20,20,22,.55)" transform="rotate(-38 -6 -6)" />
          <ellipse cx="-14" cy="-12" rx="40" ry="22" fill="rgba(20,20,22,.25)" transform="rotate(-38 -14 -12)" />
        </g>
      )}
      {/* nozzle */}
      <path d="M0 0 L10 -4 L18 8 L8 12 Z" fill="#B9C0C6" stroke="#5c646b" strokeWidth="1.5" />
      {/* lance */}
      <path d="M14 4 L118 92" stroke="#9AA3AA" strokeWidth="7" strokeLinecap="round" />
      <path d="M14 4 L118 92" stroke="#E3E7EA" strokeWidth="2" strokeLinecap="round" opacity=".8" />
      {/* valve body */}
      <rect x="104" y="80" width="30" height="22" rx="5" transform="rotate(40 119 91)" fill="#6E767D" stroke="#3a3f44" strokeWidth="1.5" />
      {/* grip with texture: the affordance */}
      <g transform="rotate(40 130 108)">
        <rect x="122" y="96" width="62" height="24" rx="10" fill={grip} stroke="#1B1D1F" strokeWidth="2" />
        {[0, 1, 2, 3, 4, 5].map((i) => <line key={i} x1={134 + i * 8} y1="99" x2={134 + i * 8} y2="117" stroke="#1B1D1F" strokeOpacity=".35" strokeWidth="2" />)}
        {/* trigger */}
        <path d="M126 120 q6 16 18 14" fill="none" stroke="#1B1D1F" strokeWidth="4" strokeLinecap="round" />
      </g>
      {/* hose */}
      <path d="M170 150 q10 20 40 24" fill="none" stroke="#111" strokeWidth="8" strokeLinecap="round" />
    </svg>
  )
}
