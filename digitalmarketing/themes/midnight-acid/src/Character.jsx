// Original flat illustrated avatar of the founder (Ankit Sharma): glasses, stubble,
// collar shirt (nod to Italian Collar) and a laptop showing growth.
export default function Character({ className = '' }) {
  const k = '#101014', o = 'currentColor', w = '#fff', skin = '#E3A777'
  const s = { stroke: k, strokeWidth: 4, strokeLinejoin: 'round', strokeLinecap: 'round' }
  return (
    <svg className={`char ${className}`} viewBox="0 0 400 500" role="img" aria-label="Illustration of Ankit Sharma with a laptop showing growth">
      <rect width="400" height="500" fill={o} />
      <circle cx="200" cy="230" r="170" fill={k} />
      <g className="coin c1"><circle cx="70" cy="110" r="30" fill={w} {...s} /><text x="70" y="121" textAnchor="middle" fontFamily="Bricolage Grotesque" fontWeight="800" fontSize="32" fill={k}>₹</text></g>
      <g className="coin c2"><circle cx="338" cy="170" r="24" fill={o} {...s} stroke={w} /><text x="338" y="180" textAnchor="middle" fontFamily="Bricolage Grotesque" fontWeight="800" fontSize="26" fill={w}>₹</text></g>
      <g className="coin c3"><rect x="262" y="48" width="112" height="44" fill={w} {...s} /><text x="318" y="78" textAnchor="middle" fontFamily="Bricolage Grotesque" fontWeight="800" fontSize="22" fill={k}>ROAS 5.4x</text></g>

      {/* shoulders + shirt */}
      <path d="M40 500 C40 400 100 360 160 340 L240 340 C300 360 360 400 360 500 Z" fill={k} {...s} stroke={w} />
      <path d="M160 340 L200 410 L240 340 Z" fill={skin} {...s} />
      {/* collar */}
      <path d="M160 340 L198 418 L150 400 Z" fill={w} {...s} />
      <path d="M240 340 L202 418 L250 400 Z" fill={w} {...s} />
      <path d="M200 418 L200 500" stroke={w} strokeWidth="3" />
      <circle cx="200" cy="445" r="4" fill={w} /><circle cx="200" cy="475" r="4" fill={w} />

      {/* neck */}
      <path d="M172 300 L172 345 L228 345 L228 300 Z" fill={skin} {...s} />
      {/* ears */}
      <ellipse cx="128" cy="215" rx="13" ry="20" fill={skin} {...s} />
      <ellipse cx="272" cy="215" rx="13" ry="20" fill={skin} {...s} />
      {/* head */}
      <path d="M130 200 C130 130 165 110 200 110 C235 110 270 130 270 200 C270 270 238 318 200 318 C162 318 130 270 130 200 Z" fill={skin} {...s} />
      {/* hair */}
      <path d="M126 205 C112 120 160 82 205 84 C255 86 292 125 274 205 C268 170 258 148 238 140 C205 150 165 146 150 134 C138 150 130 175 126 205 Z" fill={k} {...s} />
      {/* stubble */}
      <path d="M140 250 C150 300 175 316 200 316 C225 316 250 300 260 250 C248 270 228 280 200 280 C172 280 152 270 140 250 Z" fill={k} opacity=".85" />
      {/* brows */}
      <path d="M154 188 L184 182" stroke={k} strokeWidth="6" strokeLinecap="round" />
      <path d="M216 182 L246 188" stroke={k} strokeWidth="6" strokeLinecap="round" />
      {/* eyes */}
      <circle cx="170" cy="208" r="6" fill={k} /><circle cx="230" cy="208" r="6" fill={k} />
      {/* glasses */}
      <rect x="145" y="190" width="52" height="40" rx="10" fill="none" {...s} />
      <rect x="203" y="190" width="52" height="40" rx="10" fill="none" {...s} />
      <path d="M197 205 L203 205" {...s} />
      {/* nose + smile */}
      <path d="M200 215 L194 248 L206 248" fill="none" stroke={k} strokeWidth="3" strokeLinecap="round" />
      <path d="M172 272 C190 292 210 292 228 272" fill={w} {...s} />

      {/* laptop */}
      <path d="M70 500 L90 392 L310 392 L330 500 Z" fill="#111" {...s} stroke={w} />
      <rect x="104" y="402" width="192" height="88" fill={w} {...s} />
      <rect x="120" y="450" width="22" height="32" fill={k} /><rect x="152" y="436" width="22" height="46" fill={k} />
      <rect x="184" y="424" width="22" height="58" fill={k} /><rect x="216" y="414" width="22" height="68" fill={o} />
      <path d="M118 440 L170 420 L200 428 L262 412 L282 410" fill="none" stroke={o} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M268 406 L284 410 L274 424" fill="none" stroke={o} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
