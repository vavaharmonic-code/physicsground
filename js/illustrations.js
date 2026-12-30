/* Studio-grade custom SVG card illustrations for all 10 Physics Ground games */

export const CARD_ILLUSTRATIONS = {
  lens: `
    <svg viewBox="0 0 200 100" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="lensBg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#0F172A"/>
          <stop offset="48%" stop-color="#311B4F"/>
          <stop offset="100%" stop-color="#1E3A5F"/>
        </linearGradient>
        <radialGradient id="lensHalo" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#FDE047" stop-opacity="0.75"/>
          <stop offset="100%" stop-color="#FDE047" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="prismGlass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.95"/>
          <stop offset="100%" stop-color="#93C5FD" stop-opacity="0.38"/>
        </linearGradient>
        <linearGradient id="lensGlass" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#DBEAFE" stop-opacity="0.78"/>
          <stop offset="50%" stop-color="#FFFFFF" stop-opacity="0.35"/>
          <stop offset="100%" stop-color="#60A5FA" stop-opacity="0.72"/>
        </linearGradient>
      </defs>
      <rect width="200" height="100" fill="url(#lensBg)"/>
      <!-- Ambient optics grid -->
      <path d="M0 50 H200 M50 0 V100 M100 0 V100 M150 0 V100" stroke="rgba(148,163,184,0.12)" stroke-width="1"/>
      <!-- Glowing incoming beam -->
      <line x1="0" y1="28" x2="52" y2="54" stroke="#F87171" stroke-width="9" stroke-opacity="0.38" stroke-linecap="round"/>
      <line x1="0" y1="28" x2="52" y2="54" stroke="#FEE2E2" stroke-width="2.6" stroke-linecap="round"/>
      <!-- Rainbow dispersion fan inside prism -->
      <line x1="52" y1="54" x2="122" y2="45" stroke="#F87171" stroke-width="2.4" opacity="0.85"/>
      <line x1="52" y1="54" x2="122" y2="50" stroke="#FACC15" stroke-width="2.8" opacity="0.92"/>
      <line x1="52" y1="54" x2="122" y2="55" stroke="#38BDF8" stroke-width="2.4" opacity="0.85"/>
      <!-- Focused beam to star -->
      <line x1="122" y1="50" x2="167" y2="50" stroke="#FDE047" stroke-width="8" stroke-opacity="0.38"/>
      <line x1="122" y1="50" x2="167" y2="50" stroke="#FFFFFF" stroke-width="2.6"/>
      <!-- Prism -->
      <polygon points="62,20 26,84 96,84" fill="url(#prismGlass)" stroke="#FFFFFF" stroke-width="1.8" stroke-linejoin="round"/>
      <line x1="62" y1="22" x2="36" y2="78" stroke="#FFFFFF" stroke-width="1.4" opacity="0.65"/>
      <!-- Convex Lens -->
      <ellipse cx="122" cy="50" rx="10.5" ry="34" fill="url(#lensGlass)" stroke="#E0F2FE" stroke-width="1.8"/>
      <line x1="122" y1="19" x2="122" y2="81" stroke="#FFFFFF" stroke-width="1" stroke-dasharray="3 3" opacity="0.65"/>
      <!-- Glowing Target Star -->
      <circle cx="170" cy="50" r="24" fill="url(#lensHalo)"/>
      <polygon points="170,34 174.5,44.5 186,45.5 177.2,52.8 180,64 170,58 160,64 162.8,52.8 154,45.5 165.5,44.5"
               fill="#FACC15" stroke="#FFFBEB" stroke-width="1.6"/>
    </svg>
  `,

  gravity: `
    <svg viewBox="0 0 200 100" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="spBg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#1E1042"/>
          <stop offset="50%" stop-color="#3B0764"/>
          <stop offset="100%" stop-color="#172554"/>
        </linearGradient>
        <radialGradient id="neb" cx="35%" cy="35%" r="55%">
          <stop offset="0%" stop-color="#A78BFA" stop-opacity="0.45"/>
          <stop offset="100%" stop-color="#A78BFA" stop-opacity="0"/>
        </radialGradient>
        <radialGradient id="moonG" cx="32%" cy="30%" r="72%">
          <stop offset="0%" stop-color="#FEF3C7"/>
          <stop offset="55%" stop-color="#F59E0B"/>
          <stop offset="100%" stop-color="#78350F"/>
        </radialGradient>
      </defs>
      <rect width="200" height="100" fill="url(#spBg)"/>
      <circle cx="66" cy="40" r="68" fill="url(#neb)"/>
      <!-- Twinkling stars -->
      <circle cx="18" cy="16" r="1.5" fill="#FFF"/>
      <circle cx="76" cy="12" r="1.1" fill="#DDD6FE"/>
      <circle cx="118" cy="18" r="1.6" fill="#FFF"/>
      <circle cx="176" cy="14" r="1.3" fill="#FFF"/>
      <circle cx="38" cy="84" r="1.4" fill="#C4B5FD"/>
      <circle cx="94" cy="78" r="1.0" fill="#FFF"/>
      <!-- Gravity well rings & curved trajectory -->
      <circle cx="174" cy="96" r="62" fill="none" stroke="rgba(253,224,71,0.16)" stroke-dasharray="3 5"/>
      <path d="M 10 92 C 62 86, 126 60, 148 25" fill="none" stroke="#C4B5FD" stroke-width="2" stroke-dasharray="4 4"/>
      <path d="M 108 50 Q 128 31 148 25" fill="none" stroke="#FBBF24" stroke-width="2.6" stroke-linecap="round"/>
      <!-- Ringed Saturn -->
      <ellipse cx="42" cy="36" rx="24" ry="6.2" transform="rotate(-16 42 36)" fill="none" stroke="#FDE68A" stroke-width="3" opacity="0.82"/>
      <circle cx="42" cy="36" r="11.5" fill="url(#moonG)"/>
      <!-- Huge textured planet -->
      <circle cx="176" cy="96" r="46" fill="url(#moonG)"/>
      <circle cx="160" cy="82" r="6.5" fill="#92400E" opacity="0.32"/>
      <circle cx="184" cy="76" r="4.5" fill="#92400E" opacity="0.28"/>
      <!-- Goal Portal -->
      <circle cx="152" cy="22" r="11" fill="rgba(74,222,128,0.22)" stroke="#4ADE80" stroke-width="2" stroke-dasharray="5 3"/>
      <circle cx="152" cy="22" r="4.5" fill="#DCFCE7"/>
      <!-- Detailed Space Probe -->
      <g transform="translate(95,58) rotate(-32)">
        <rect x="-24" y="-6" width="14" height="12" rx="1.5" fill="#3B82F6" stroke="#E0F2FE" stroke-width="1.2"/>
        <rect x="10" y="-6" width="14" height="12" rx="1.5" fill="#3B82F6" stroke="#E0F2FE" stroke-width="1.2"/>
        <line x1="-17" y1="-6" x2="-17" y2="6" stroke="#BFDBFE" stroke-width="0.9"/>
        <line x1="17" y1="-6" x2="17" y2="6" stroke="#BFDBFE" stroke-width="0.9"/>
        <rect x="-8" y="-11" width="16" height="22" rx="3.5" fill="#F8FAFC" stroke="#64748B" stroke-width="1.4"/>
        <circle cx="0" cy="-2" r="3.2" fill="#0EA5E9"/>
        <polygon points="-4,11 4,11 0,26" fill="#FDE047"/>
      </g>
    </svg>
  `,

  pendulum: `
    <svg viewBox="0 0 200 100" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="pBg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#0F766E"/>
          <stop offset="55%" stop-color="#0D9488"/>
          <stop offset="100%" stop-color="#064E3B"/>
        </linearGradient>
        <radialGradient id="bobL" cx="35%" cy="32%" r="65%">
          <stop offset="0%" stop-color="#FFFFFF"/>
          <stop offset="40%" stop-color="#38BDF8"/>
          <stop offset="100%" stop-color="#0369A1"/>
        </radialGradient>
        <radialGradient id="bobR" cx="35%" cy="32%" r="65%">
          <stop offset="0%" stop-color="#FFFFFF"/>
          <stop offset="40%" stop-color="#4ADE80"/>
          <stop offset="100%" stop-color="#047857"/>
        </radialGradient>
      </defs>
      <rect width="200" height="100" fill="url(#pBg)"/>
      <!-- Stage spotlight -->
      <ellipse cx="100" cy="70" rx="52" ry="30" fill="rgba(167,243,208,0.16)"/>
      <!-- Beat pulse rings -->
      <circle cx="100" cy="70" r="24" fill="none" stroke="#FEF08A" stroke-width="1.5" opacity="0.7" stroke-dasharray="4 4"/>
      <circle cx="100" cy="70" r="36" fill="none" stroke="#A7F3D0" stroke-width="1.1" opacity="0.4"/>
      <!-- Top crossbar -->
      <rect x="62" y="4" width="76" height="6" rx="3" fill="#CCFBF1"/>
      <line x1="88" y1="10" x2="72" y2="68" stroke="#E2E8F0" stroke-width="2.4"/>
      <line x1="112" y1="10" x2="128" y2="68" stroke="#E2E8F0" stroke-width="2.4"/>
      <!-- Glossy Spheres -->
      <circle cx="72" cy="70" r="15" fill="url(#bobL)" stroke="#E0F2FE" stroke-width="1.8"/>
      <circle cx="128" cy="70" r="15" fill="url(#bobR)" stroke="#DCFCE7" stroke-width="1.8"/>
      <!-- Golden impact burst -->
      <g stroke="#FEF08A" stroke-width="2.2" stroke-linecap="round">
        <line x1="100" y1="50" x2="100" y2="60"/>
        <line x1="100" y1="80" x2="100" y2="90"/>
        <line x1="90" y1="58" x2="95" y2="65"/>
        <line x1="110" y1="58" x2="105" y2="65"/>
        <line x1="90" y1="82" x2="95" y2="75"/>
        <line x1="110" y1="82" x2="105" y2="75"/>
      </g>
    </svg>
  `,

  bridge: `
    <svg viewBox="0 0 200 100" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="brSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#FB923C"/>
          <stop offset="60%" stop-color="#FED7AA"/>
          <stop offset="100%" stop-color="#FFEDD5"/>
        </linearGradient>
      </defs>
      <rect width="200" height="100" fill="url(#brSky)"/>
      <circle cx="164" cy="24" r="18" fill="rgba(255,251,235,0.65)"/>
      <polygon points="0,58 34,58 46,100 0,100" fill="#9A3412"/>
      <polygon points="166,58 200,58 200,100 154,100" fill="#9A3412"/>
      <rect x="0" y="58" width="35" height="7" fill="#D97706"/>
      <rect x="165" y="58" width="35" height="7" fill="#D97706"/>
      <rect x="34" y="88" width="132" height="12" fill="#38BDF8" opacity="0.55"/>
      <!-- Steel Truss Bridge -->
      <line x1="30" y1="58" x2="170" y2="58" stroke="#475569" stroke-width="5"/>
      <polyline points="36,58 58,40 142,40 164,58" fill="none" stroke="#10B981" stroke-width="3.2" stroke-linejoin="round"/>
      <g stroke="#F59E0B" stroke-width="2.4">
        <line x1="58" y1="40" x2="58" y2="58"/>
        <line x1="80" y1="40" x2="80" y2="58"/>
        <line x1="100" y1="40" x2="100" y2="58"/>
        <line x1="120" y1="40" x2="120" y2="58"/>
        <line x1="142" y1="40" x2="142" y2="58"/>
        <line x1="58" y1="40" x2="80" y2="58"/>
        <line x1="80" y1="58" x2="100" y2="40"/>
        <line x1="100" y1="40" x2="120" y2="58"/>
        <line x1="120" y1="58" x2="142" y2="40"/>
      </g>
      <!-- Shaded 3D Cargo Van -->
      <g transform="translate(82,25)">
        <polygon points="0,3 5,-2 26,-2 31,3" fill="#FFFFFF" stroke="#94A3B8" stroke-width="0.9"/>
        <path d="M0,3 L26,3 L34,9 L36,16 L0,16 Z" fill="#F1F5F9" stroke="#334155" stroke-width="1.3"/>
        <rect x="0" y="10" width="35" height="3" fill="#2563EB"/>
        <polygon points="18,5 25,5 30,9 18,9" fill="#0EA5E9"/>
        <circle cx="9" cy="17" r="4" fill="#0F172A" stroke="#CBD5E1" stroke-width="1.3"/>
        <circle cx="27" cy="17" r="4" fill="#0F172A" stroke="#CBD5E1" stroke-width="1.3"/>
      </g>
    </svg>
  `,

  echo: `
    <svg viewBox="0 0 200 100" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
      <rect width="200" height="100" fill="#0B1020"/>
      <radialGradient id="ecG" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#38BDF8" stop-opacity="0.38"/>
        <stop offset="100%" stop-color="#38BDF8" stop-opacity="0"/>
      </radialGradient>
      <circle cx="48" cy="50" r="44" fill="url(#ecG)"/>
      <circle cx="48" cy="50" r="11" fill="none" stroke="#38BDF8" stroke-width="2" opacity="0.9"/>
      <circle cx="48" cy="50" r="24" fill="none" stroke="#38BDF8" stroke-width="1.6" opacity="0.55"/>
      <circle cx="48" cy="50" r="38" fill="none" stroke="#60A5FA" stroke-width="1.2" opacity="0.32"/>
      <line x1="48" y1="50" x2="112" y2="20" stroke="#7DD3FC" stroke-width="6" stroke-opacity="0.28"/>
      <line x1="48" y1="50" x2="112" y2="20" stroke="#E0F2FE" stroke-width="2.4" stroke-linecap="round"/>
      <line x1="112" y1="20" x2="158" y2="58" stroke="#FDE047" stroke-width="6" stroke-opacity="0.28"/>
      <line x1="112" y1="20" x2="158" y2="58" stroke="#FEF08A" stroke-width="2.4" stroke-linecap="round"/>
      <rect x="90" y="13" width="46" height="6" rx="3" transform="rotate(8 113 16)" fill="#E0F2FE"/>
      <circle cx="48" cy="50" r="6.5" fill="#38BDF8" stroke="#FFFFFF" stroke-width="1.5"/>
      <circle cx="158" cy="60" r="18" fill="rgba(253,224,71,0.22)"/>
      <path d="M158 46a9 9 0 0 0-9 9v6l-2 2h22l-2-2v-6a9 9 0 0 0-9-9z" fill="#FACC15" stroke="#FFFBEB" stroke-width="1.2"/>
      <circle cx="158" cy="66" r="2.6" fill="#FEF08A"/>
    </svg>
  `,

  magnet: `
    <svg viewBox="0 0 200 100" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
      <linearGradient id="mgBg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#EFF6FF"/>
        <stop offset="100%" stop-color="#DBEAFE"/>
      </linearGradient>
      <rect width="200" height="100" fill="url(#mgBg)"/>
      <path d="M36 80 Q100 -10 164 80" fill="none" stroke="#60A5FA" stroke-width="2" stroke-dasharray="4 5"/>
      <path d="M58 80 Q100 18 142 80" fill="none" stroke="#3B82F6" stroke-width="1.6" stroke-dasharray="3 4"/>
      <circle cx="50" cy="52" r="22" fill="rgba(239,68,68,0.18)"/>
      <circle cx="50" cy="52" r="16" fill="#EF4444" stroke="#FFFFFF" stroke-width="2.5"/>
      <text x="50" y="57" text-anchor="middle" fill="#FFFFFF" font-size="14" font-weight="800" font-family="Inter, sans-serif">N</text>
      <circle cx="150" cy="52" r="22" fill="rgba(25,118,210,0.18)"/>
      <circle cx="150" cy="52" r="16" fill="#1976D2" stroke="#FFFFFF" stroke-width="2.5"/>
      <text x="150" y="57" text-anchor="middle" fill="#FFFFFF" font-size="14" font-weight="800" font-family="Inter, sans-serif">S</text>
      <circle cx="100" cy="30" r="11" fill="#64748B" stroke="#FFFFFF" stroke-width="2"/>
      <circle cx="96" cy="26" r="3.4" fill="#FFFFFF" opacity="0.85"/>
      <circle cx="100" cy="78" r="11" fill="rgba(16,185,129,0.22)" stroke="#10B981" stroke-width="2.6"/>
    </svg>
  `,

  glider: `
    <svg viewBox="0 0 200 100" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="glSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#38BDF8"/>
          <stop offset="55%" stop-color="#BAE6FD"/>
          <stop offset="100%" stop-color="#F0F9FF"/>
        </linearGradient>
      </defs>
      <rect width="200" height="100" fill="url(#glSky)"/>
      <circle cx="160" cy="18" r="16" fill="rgba(255,251,235,0.72)"/>
      <ellipse cx="44" cy="26" rx="22" ry="9" fill="rgba(255,255,255,0.62)"/>
      <path d="M18 76 C58 64 102 46 178 32" fill="none" stroke="#FFFFFF" stroke-width="2.2" stroke-dasharray="5 5"/>
      <path d="M22 84 C65 76 112 64 166 48" fill="none" stroke="#0EA5E9" stroke-width="1.6" opacity="0.65"/>
      <g transform="translate(106,39) rotate(-14)">
        <polygon points="-24,-7 26,0 -24,12 -10,2" fill="#FFFFFF" stroke="#0284C7" stroke-width="1.8" stroke-linejoin="round"/>
        <polygon points="-10,2 26,0 -19,10" fill="#CBD5E1"/>
      </g>
      <circle cx="48" cy="74" r="16" fill="#0F172A" stroke="#E2E8F0" stroke-width="2"/>
      <path d="M48 60 L54 74 L42 74 Z" fill="#38BDF8"/>
      <path d="M62 74 L48 80 L48 68 Z" fill="#7DD3FC"/>
      <rect x="174" y="16" width="14" height="36" rx="3" fill="#DCFCE7" stroke="#10B981" stroke-width="2.6"/>
    </svg>
  `,

  chain: `
    <svg viewBox="0 0 200 100" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
      <linearGradient id="chBg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#FEF3C7"/>
        <stop offset="100%" stop-color="#FFFBEB"/>
      </linearGradient>
      <rect width="200" height="100" fill="url(#chBg)"/>
      <line x1="16" y1="24" x2="78" y2="58" stroke="#92400E" stroke-width="7" stroke-linecap="round"/>
      <line x1="16" y1="23" x2="78" y2="57" stroke="#D97706" stroke-width="3" stroke-linecap="round"/>
      <circle cx="34" cy="24" r="9" fill="#1976D2" stroke="#FFFFFF" stroke-width="1.5"/>
      <circle cx="31" cy="21" r="2.6" fill="#93C5FD"/>
      <path d="M84 74 L90 61 L96 74 L102 61 L108 74" fill="none" stroke="#10B981" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>
      <rect x="122" y="45" width="7.5" height="34" rx="1.5" transform="rotate(15 125 79)" fill="#F59E0B" stroke="#92400E" stroke-width="1.1"/>
      <rect x="140" y="45" width="7.5" height="34" rx="1.5" transform="rotate(6 143 79)" fill="#F97316" stroke="#92400E" stroke-width="1.1"/>
      <rect x="156" y="45" width="7.5" height="34" rx="1.5" fill="#FB923C" stroke="#92400E" stroke-width="1.1"/>
      <rect x="172" y="58" width="18" height="22" rx="3" fill="#10B981"/>
      <circle cx="181" cy="51" r="5.5" fill="#EF4444" stroke="#FFFFFF" stroke-width="1.2"/>
      <line x1="10" y1="82" x2="192" y2="82" stroke="#78350F" stroke-width="4"/>
    </svg>
  `,

  car: `
    <svg viewBox="0 0 200 100" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="carSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#3B82F6"/>
          <stop offset="60%" stop-color="#93C5FD"/>
          <stop offset="100%" stop-color="#EFF6FF"/>
        </linearGradient>
      </defs>
      <rect width="200" height="100" fill="url(#carSky)"/>
      <circle cx="164" cy="20" r="14" fill="rgba(255,251,235,0.75)"/>
      <path d="M0 78 Q50 50 105 68 T200 48 L200 100 L0 100 Z" fill="#15803D"/>
      <path d="M0 78 Q50 50 105 68 T200 48" fill="none" stroke="#4ADE80" stroke-width="6"/>
      <circle cx="144" cy="40" r="6.5" fill="#FACC15" stroke="#B45309" stroke-width="1.5"/>
      <circle cx="160" cy="33" r="6.5" fill="#FACC15" stroke="#B45309" stroke-width="1.5"/>
      <rect x="172" y="25" width="15" height="17" rx="3" fill="#EF4444" stroke="#FFFFFF" stroke-width="1.5"/>
      <text x="179.5" y="37" text-anchor="middle" fill="#FFFFFF" font-size="9.5" font-weight="800" font-family="Inter, sans-serif">F</text>
      <g transform="translate(82,52) rotate(-14)">
        <polygon points="-32,2 -46,6 -32,10" fill="#38BDF8" opacity="0.85"/>
        <rect x="-28" y="-9" width="56" height="16" rx="5" fill="#DC2626" stroke="#7F1D1D" stroke-width="1.6"/>
        <path d="M-16 -9 L-8 -20 L13 -20 L22 -9 Z" fill="#0F172A"/>
        <path d="M3 -17 L12 -17 L18 -10 L3 -10 Z" fill="#93C5FD"/>
        <rect x="24" y="-4" width="4.5" height="4.5" rx="1" fill="#FEF08A"/>
        <circle cx="-17" cy="10" r="8.5" fill="#0F172A" stroke="#E2E8F0" stroke-width="2.2"/>
        <circle cx="17" cy="10" r="8.5" fill="#0F172A" stroke="#E2E8F0" stroke-width="2.2"/>
      </g>
    </svg>
  `,

  bike: `
    <svg viewBox="0 0 200 100" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="bkSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#F97316"/>
          <stop offset="55%" stop-color="#FDE68A"/>
          <stop offset="100%" stop-color="#FFFBEB"/>
        </linearGradient>
      </defs>
      <rect width="200" height="100" fill="url(#bkSky)"/>
      <circle cx="164" cy="24" r="18" fill="rgba(255,251,235,0.72)"/>
      <path d="M0 92 Q60 54 114 74 L114 100 L0 100 Z" fill="#9A3412"/>
      <path d="M0 92 Q60 54 114 74" fill="none" stroke="#FB923C" stroke-width="5.5"/>
      <path d="M36 56 C78 14 142 14 176 48" fill="none" stroke="#38BDF8" stroke-width="2.4" stroke-dasharray="5 5"/>
      <g transform="translate(114,38) rotate(-28)">
        <polygon points="-24,2 -42,6 -24,10" fill="#38BDF8" opacity="0.88"/>
        <polygon points="-24,-2 -4,-8 18,-6 25,-13 21,2 -18,6" fill="#1976D2" stroke="#0F2342" stroke-width="1.3"/>
        <line x1="-6" y1="-8" x2="-4" y2="-20" stroke="#0F172A" stroke-width="4.4" stroke-linecap="round"/>
        <line x1="-4" y1="-20" x2="12" y2="-11" stroke="#0F172A" stroke-width="3.6" stroke-linecap="round"/>
        <circle cx="-4" cy="-24" r="6.5" fill="#E53935" stroke="#FFFFFF" stroke-width="1.5"/>
        <circle cx="-18" cy="10" r="8.5" fill="#0F172A" stroke="#E2E8F0" stroke-width="2.2"/>
        <circle cx="18" cy="10" r="8.5" fill="#0F172A" stroke="#E2E8F0" stroke-width="2.2"/>
      </g>
    </svg>
  `,

  ragdoll: `
    <svg viewBox="0 0 200 100" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="rgBg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#FB923C"/>
          <stop offset="100%" stop-color="#FEF3C7"/>
        </linearGradient>
      </defs>
      <rect width="200" height="100" fill="url(#rgBg)"/>
      <!-- Staircase -->
      <polygon points="0,30 48,30 48,48 76,48 76,66 106,66 106,84 136,84 136,100 0,100" fill="#475569"/>
      <rect x="42" y="30" width="6" height="18" fill="#FACC15"/>
      <rect x="70" y="48" width="6" height="18" fill="#FACC15"/>
      <rect x="100" y="66" width="6" height="18" fill="#FACC15"/>
      <!-- Tumbling Ragdoll -->
      <g transform="translate(116,42) rotate(52)">
        <rect x="-8" y="-14" width="16" height="28" rx="5" fill="#F97316" stroke="#0F172A" stroke-width="1.6"/>
        <rect x="-24" y="-10" width="16" height="6" rx="3" fill="#F59E0B" stroke="#0F172A" stroke-width="1.4"/>
        <rect x="8" y="-10" width="16" height="6" rx="3" fill="#F59E0B" stroke="#0F172A" stroke-width="1.4"/>
        <rect x="-7" y="13" width="6" height="20" rx="3" fill="#334155" stroke="#0F172A" stroke-width="1.4"/>
        <rect x="1" y="13" width="6" height="20" rx="3" fill="#334155" stroke="#0F172A" stroke-width="1.4"/>
        <circle cx="0" cy="-24" r="9.5" fill="#FDE047" stroke="#0F172A" stroke-width="1.6"/>
      </g>
      <!-- Comic burst -->
      <circle cx="152" cy="70" r="14" fill="#38BDF8" stroke="#FFFFFF" stroke-width="2.5"/>
      <text x="48" y="20" text-anchor="middle" fill="#7C2D12" font-size="11" font-weight="800" font-family="Inter, sans-serif">WHOA!</text>
    </svg>
  `,

  wheels: `
    <svg viewBox="0 0 200 100" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
      <linearGradient id="whBg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#86EFAC"/>
        <stop offset="100%" stop-color="#ECFCCB"/>
      </linearGradient>
      <rect width="200" height="100" fill="url(#whBg)"/>
      <rect x="0" y="76" width="200" height="24" fill="#15803D"/>
      <rect x="0" y="76" width="200" height="5" fill="#22C55E"/>
      <!-- Spinning saw blade -->
      <circle cx="144" cy="64" r="18" fill="#94A3B8" stroke="#DC2626" stroke-width="3" stroke-dasharray="6 3"/>
      <circle cx="144" cy="64" r="5" fill="#EF4444"/>
      <!-- Bike rider -->
      <g transform="translate(68,54) rotate(-14)">
        <circle cx="-18" cy="14" r="10" fill="#0F172A" stroke="#E2E8F0" stroke-width="2"/>
        <circle cx="18" cy="14" r="10" fill="#0F172A" stroke="#E2E8F0" stroke-width="2"/>
        <polyline points="-18,14 0,0 18,14 10,-12" fill="none" stroke="#16A34A" stroke-width="3.5" stroke-linejoin="round"/>
        <line x1="-2" y1="-2" x2="-1" y2="-20" stroke="#0F172A" stroke-width="4.5" stroke-linecap="round"/>
        <circle cx="-1" cy="-26" r="7" fill="#FDE68A" stroke="#0F172A" stroke-width="1.4"/>
      </g>
      <rect x="112" y="24" width="18" height="10" rx="3" transform="rotate(24 121 29)" fill="#EF4444"/>
    </svg>
  `,

  tabs: `
    <svg viewBox="0 0 200 100" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
      <rect width="200" height="100" fill="#86EFAC"/>
      <line x1="100" y1="0" x2="100" y2="100" stroke="rgba(255,255,255,0.65)" stroke-width="2.5" stroke-dasharray="6 5"/>
      <!-- Blue Wobbler Squad -->
      <g transform="translate(46,56) rotate(12)">
        <rect x="-10" y="-18" width="20" height="32" rx="9" fill="#2563EB" stroke="#0F172A" stroke-width="1.6"/>
        <circle cx="1" cy="-8" r="3" fill="#FFF"/><circle cx="6" cy="-8" r="3" fill="#FFF"/>
        <circle cx="2" cy="-8" r="1.4" fill="#0F172A"/><circle cx="7" cy="-8" r="1.4" fill="#0F172A"/>
      </g>
      <g transform="translate(76,42) rotate(-14)">
        <rect x="-9" y="-16" width="18" height="28" rx="8" fill="#0284C7" stroke="#0F172A" stroke-width="1.5"/>
        <rect x="5" y="-14" width="7" height="18" rx="2" fill="#CBD5E1" stroke="#0F172A" stroke-width="1.2"/>
      </g>
      <!-- Red Wobbler Squad -->
      <g transform="translate(132,46) rotate(-16)">
        <rect x="-12" y="-22" width="24" height="40" rx="11" fill="#DC2626" stroke="#0F172A" stroke-width="1.8"/>
        <circle cx="-4" cy="-10" r="3.4" fill="#FFF"/><circle cx="2" cy="-10" r="3.4" fill="#FFF"/>
        <circle cx="-5" cy="-10" r="1.5" fill="#0F172A"/><circle cx="1" cy="-10" r="1.5" fill="#0F172A"/>
      </g>
      <text x="102" y="24" text-anchor="middle" fill="#FDE047" stroke="#0F172A" stroke-width="2.5" paint-order="stroke" font-size="14" font-weight="800" font-family="Inter, sans-serif">BONK!</text>
    </svg>
  `,

  bottle: `
    <svg viewBox="0 0 200 100" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
      <linearGradient id="btBg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#BAE6FD"/>
        <stop offset="100%" stop-color="#F8FAFC"/>
      </linearGradient>
      <rect width="200" height="100" fill="url(#btBg)"/>
      <!-- Spinning fan -->
      <circle cx="38" cy="48" r="20" fill="#0F172A"/>
      <ellipse cx="38" cy="36" rx="5" ry="10" fill="#38BDF8"/>
      <ellipse cx="28" cy="54" rx="10" ry="5" fill="#38BDF8"/>
      <ellipse cx="48" cy="54" rx="10" ry="5" fill="#38BDF8"/>
      <path d="M62 40 H155 M62 50 H168 M62 60 H148" stroke="#38BDF8" stroke-width="2" stroke-dasharray="6 6" opacity="0.7"/>
      <!-- Table -->
      <rect x="86" y="76" width="94" height="12" rx="4" fill="#92400E"/>
      <!-- Flipping water bottle -->
      <g transform="translate(128,42) rotate(36)">
        <rect x="-11" y="-14" width="22" height="36" rx="6" fill="rgba(226,232,240,0.8)" stroke="#334155" stroke-width="1.8"/>
        <rect x="-10" y="6" width="20" height="15" rx="4" fill="#0EA5E9"/>
        <rect x="-6" y="-22" width="12" height="9" rx="2" fill="#1D4ED8"/>
      </g>
    </svg>
  `,

  cupstack: `
    <svg viewBox="0 0 200 100" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
      <linearGradient id="csBg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#F3E8FF"/>
        <stop offset="100%" stop-color="#FCE7F3"/>
      </linearGradient>
      <rect width="200" height="100" fill="url(#csBg)"/>
      <rect x="24" y="80" width="152" height="10" rx="4" fill="#92400E"/>
      <!-- Cup pyramid collapsing -->
      <polygon points="56,56 76,56 73,80 59,80" fill="#EC4899" stroke="#0F172A" stroke-width="1.3"/>
      <polygon points="82,56 102,56 99,80 85,80" fill="#8B5CF6" stroke="#0F172A" stroke-width="1.3"/>
      <g transform="translate(124,68) rotate(28)">
        <polygon points="-10,-12 10,-12 7,12 -7,12" fill="#F59E0B" stroke="#0F172A" stroke-width="1.3"/>
      </g>
      <g transform="translate(88,36) rotate(-18)">
        <polygon points="-10,-12 10,-12 7,12 -7,12" fill="#3B82F6" stroke="#0F172A" stroke-width="1.3"/>
      </g>
      <g transform="translate(114,26) rotate(42)">
        <polygon points="-10,-12 10,-12 7,12 -7,12" fill="#10B981" stroke="#0F172A" stroke-width="1.3"/>
      </g>
      <!-- Comic shoe kicking -->
      <rect x="2" y="64" width="38" height="16" rx="7" fill="#EF4444" stroke="#0F172A" stroke-width="1.6"/>
    </svg>
  `,

  hammer: `
    <svg viewBox="0 0 200 100" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
      <linearGradient id="hmBg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#38BDF8"/>
        <stop offset="100%" stop-color="#E0F2FE"/>
      </linearGradient>
      <rect width="200" height="100" fill="url(#hmBg)"/>
      <!-- Cliffs -->
      <rect x="0" y="68" width="110" height="32" rx="8" fill="#475569" stroke="#0F172A" stroke-width="1.8"/>
      <rect x="116" y="34" width="84" height="66" rx="8" fill="#334155" stroke="#0F172A" stroke-width="1.8"/>
      <!-- Summit Flag -->
      <line x1="168" y1="34" x2="168" y2="6" stroke="#0F172A" stroke-width="3"/>
      <polygon points="168,6 192,14 168,22" fill="#FACC15"/>
      <!-- Climber in pot with Hammer -->
      <g transform="translate(88,58)">
        <line x1="0" y1="-6" x2="40" y2="-32" stroke="#92400E" stroke-width="4.5" stroke-linecap="round"/>
        <rect x="34" y="-41" width="12" height="20" rx="2.5" transform="rotate(-32 40 -31)" fill="#334155" stroke="#0F172A" stroke-width="1.4"/>
        <path d="M-13,0 A13,13 0 0 0 13,0 Z" fill="#1E293B" stroke="#0F172A" stroke-width="1.4"/>
        <rect x="-6" y="-12" width="12" height="12" fill="#EF4444"/>
        <circle cx="0" cy="-18" r="7" fill="#FDE68A" stroke="#0F172A" stroke-width="1.4"/>
      </g>
      <text x="48" y="24" text-anchor="middle" fill="#B91C1C" font-size="11" font-weight="800" font-family="Inter, sans-serif">OOPS!</text>
    </svg>
  `,

  magbot: `
    <svg viewBox="0 0 200 100" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
      <rect width="200" height="100" fill="#0B1220"/>
      <path d="M0 50 H200 M100 0 V100" stroke="rgba(148,163,184,0.12)"/>
      <circle cx="46" cy="52" r="24" fill="none" stroke="rgba(239,68,68,0.45)" stroke-dasharray="4 4" stroke-width="2"/>
      <circle cx="46" cy="52" r="16" fill="#EF4444" stroke="#FFFFFF" stroke-width="2"/>
      <text x="46" y="57" text-anchor="middle" fill="#FFF" font-size="13" font-weight="800" font-family="Inter, sans-serif">N</text>
      <circle cx="154" cy="52" r="16" fill="#2563EB" stroke="#FFFFFF" stroke-width="2"/>
      <text x="154" y="57" text-anchor="middle" fill="#FFF" font-size="13" font-weight="800" font-family="Inter, sans-serif">S</text>
      <line x1="64" y1="52" x2="136" y2="52" stroke="#38BDF8" stroke-dasharray="4 4" stroke-width="2"/>
      <circle cx="100" cy="52" r="13" fill="#E2E8F0" stroke="#38BDF8" stroke-width="2.4"/>
      <rect x="98" y="45" width="10" height="14" rx="4" fill="#0F172A"/>
      <circle cx="103" cy="49" r="1.8" fill="#38BDF8"/>
      <circle cx="103" cy="55" r="1.8" fill="#38BDF8"/>
    </svg>
  `,

  gravrun: `
    <svg viewBox="0 0 200 100" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
      <rect width="200" height="100" fill="#0A0F1F"/>
      <rect x="0" y="0" width="200" height="14" fill="#1E293B"/>
      <rect x="0" y="14" width="200" height="3" fill="#38BDF8"/>
      <rect x="0" y="86" width="200" height="14" fill="#1E293B"/>
      <rect x="0" y="83" width="200" height="3" fill="#6366F1"/>
      <polygon points="82,83 94,55 106,83" fill="#EF4444" stroke="#FCA5A5" stroke-width="1.2"/>
      <polygon points="142,17 154,44 166,17" fill="#EF4444" stroke="#FCA5A5" stroke-width="1.2"/>
      <path d="M48 64 L78 32" stroke="rgba(56,189,248,0.6)" stroke-dasharray="4 4" stroke-width="2.4"/>
      <rect x="40" y="60" width="18" height="18" rx="4" fill="#38BDF8" stroke="#FFFFFF" stroke-width="2"/>
      <circle cx="122" cy="50" r="6" fill="#FACC15"/>
      <circle cx="140" cy="50" r="6" fill="#FACC15"/>
    </svg>
  `,

  buoyancy: `
    <svg viewBox="0 0 200 100" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
      <rect width="200" height="100" fill="#F0F9FF"/>
      <rect x="46" y="12" width="108" height="78" rx="8" fill="#FFFFFF" stroke="#475569" stroke-width="3"/>
      <rect x="48" y="34" width="104" height="18" fill="rgba(250,204,21,0.75)"/>
      <rect x="48" y="52" width="104" height="18" fill="rgba(56,189,248,0.75)"/>
      <rect x="48" y="70" width="104" height="18" fill="rgba(180,83,9,0.82)"/>
      <rect x="52" y="44" width="96" height="18" fill="none" stroke="#10B981" stroke-width="2" stroke-dasharray="4 3"/>
      <circle cx="100" cy="52" r="11" fill="#4F46E5" stroke="#FFFFFF" stroke-width="2"/>
      <text x="100" y="55" text-anchor="middle" fill="#FFF" font-size="8" font-weight="800" font-family="Inter, sans-serif">1.0</text>
    </svg>
  `,

  swing: `
    <svg viewBox="0 0 200 100" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
      <rect width="200" height="100" fill="#0F172A"/>
      <line x1="100" y1="18" x2="142" y2="56" stroke="#E2E8F0" stroke-width="2.6"/>
      <circle cx="100" cy="18" r="7" fill="#38BDF8" stroke="#FFFFFF" stroke-width="2"/>
      <path d="M52 60 Q100 94 142 56 Q168 38 186 58" fill="none" stroke="#FDE047" stroke-width="2" stroke-dasharray="4 4"/>
      <circle cx="142" cy="56" r="9.5" fill="#F59E0B" stroke="#FFFFFF" stroke-width="2"/>
      <line x1="16" y1="36" x2="48" y2="36" stroke="#7DD3FC" stroke-width="2" opacity="0.6"/>
      <line x1="22" y1="48" x2="58" y2="48" stroke="#7DD3FC" stroke-width="2" opacity="0.5"/>
      <rect x="16" y="76" width="44" height="10" rx="4" fill="#475569"/>
      <rect x="150" y="72" width="40" height="10" rx="4" fill="#10B981"/>
    </svg>
  `,

  prism: `
    <svg viewBox="0 0 200 100" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
      <rect width="200" height="100" fill="#090E1A"/>
      <line x1="0" y1="50" x2="88" y2="50" stroke="#FFFFFF" stroke-width="3.5"/>
      <line x1="88" y1="50" x2="195" y2="22" stroke="#F87171" stroke-width="3"/>
      <line x1="88" y1="50" x2="195" y2="50" stroke="#4ADE80" stroke-width="3"/>
      <line x1="88" y1="50" x2="195" y2="78" stroke="#38BDF8" stroke-width="3"/>
      <polygon points="88,24 62,74 114,74" fill="rgba(186,230,253,0.38)" stroke="#E0F2FE" stroke-width="2"/>
      <circle cx="172" cy="28" r="7" fill="#F87171"/>
      <circle cx="172" cy="50" r="7" fill="#4ADE80"/>
      <circle cx="172" cy="72" r="7" fill="#38BDF8"/>
    </svg>
  `,

  magrail: `
    <svg viewBox="0 0 200 100" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
      <rect width="200" height="100" fill="#071021"/>
      <rect x="0" y="34" width="200" height="4" fill="#38BDF8"/>
      <rect x="0" y="74" width="200" height="4" fill="#38BDF8"/>
      <rect x="132" y="12" width="18" height="42" rx="6" fill="rgba(239,68,68,0.32)" stroke="#EF4444" stroke-width="2"/>
      <text x="141" y="38" text-anchor="middle" fill="#FFF" font-size="11" font-weight="800" font-family="Inter, sans-serif">N</text>
      <rect x="158" y="48" width="18" height="42" rx="6" fill="rgba(59,130,246,0.32)" stroke="#3B82F6" stroke-width="2"/>
      <text x="167" y="74" text-anchor="middle" fill="#FFF" font-size="11" font-weight="800" font-family="Inter, sans-serif">S</text>
      <rect x="46" y="46" width="42" height="24" rx="10" fill="#EF4444" stroke="#FFFFFF" stroke-width="2"/>
      <rect x="70" y="51" width="12" height="14" rx="3" fill="#E0F2FE"/>
      <text x="58" y="62" text-anchor="middle" fill="#FFF" font-size="11" font-weight="800" font-family="Inter, sans-serif">N</text>
      <circle cx="108" cy="60" r="6" fill="#FACC15" stroke="#FEF08A" stroke-width="1.5"/>
    </svg>
  `,

  dipolesling: `
    <svg viewBox="0 0 200 100" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
      <rect width="200" height="100" fill="#1E1B4B"/>
      <path d="M30 82 Q96 18 172 28" fill="none" stroke="#FDE047" stroke-width="2.4" stroke-dasharray="5 5"/>
      <circle cx="78" cy="48" r="14" fill="#EF4444" stroke="#FFFFFF" stroke-width="2"/>
      <text x="78" y="53" text-anchor="middle" fill="#FFF" font-size="11" font-weight="800" font-family="Inter, sans-serif">N</text>
      <circle cx="134" cy="62" r="14" fill="#2563EB" stroke="#FFFFFF" stroke-width="2"/>
      <text x="134" y="67" text-anchor="middle" fill="#FFF" font-size="11" font-weight="800" font-family="Inter, sans-serif">S</text>
      <circle cx="110" cy="28" r="7" fill="#FACC15" stroke="#FEF08A" stroke-width="1.5"/>
      <circle cx="32" cy="80" r="9" fill="#CBD5E1" stroke="#38BDF8" stroke-width="2"/>
      <circle cx="172" cy="28" r="11" fill="rgba(16,185,129,0.28)" stroke="#4ADE80" stroke-width="2.4"/>
    </svg>
  `,

  ferrodrops: `
    <svg viewBox="0 0 200 100" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
      <rect width="200" height="100" fill="#E2E8F0"/>
      <polyline points="132,42 132,88 182,88 182,42" fill="rgba(16,185,129,0.22)" stroke="#0F172A" stroke-width="3"/>
      <circle cx="54" cy="36" r="10" fill="#1E293B"/><circle cx="72" cy="42" r="8" fill="#334155"/>
      <circle cx="64" cy="54" r="9" fill="#0F172A"/><circle cx="84" cy="56" r="7" fill="#1E293B"/>
      <circle cx="146" cy="76" r="7" fill="#059669"/><circle cx="162" cy="78" r="8" fill="#059669"/>
      <circle cx="104" cy="32" r="14" fill="#EF4444" stroke="#FFFFFF" stroke-width="2.4"/>
      <text x="104" y="37" text-anchor="middle" fill="#FFF" font-size="11" font-weight="800" font-family="Inter, sans-serif">N</text>
      <circle cx="94" cy="76" r="11" fill="#EF4444" stroke="#FEE2E2" stroke-width="2" stroke-dasharray="4 3"/>
    </svg>
  `,

  magstack: `
    <svg viewBox="0 0 200 100" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
      <rect width="200" height="100" fill="#0F172A"/>
      <rect x="0" y="84" width="200" height="16" fill="#334155"/>
      <rect x="52" y="68" width="96" height="16" rx="4" fill="#475569" stroke="#FFF" stroke-width="1.6"/>
      <rect x="64" y="50" width="72" height="16" rx="4" fill="#EF4444" stroke="#FFF" stroke-width="1.6"/>
      <path d="M80 48 Q75 40 80 34 M100 48 Q105 40 100 34 M120 48 Q115 40 120 34" stroke="#38BDF8" fill="none" stroke-width="2"/>
      <rect x="64" y="18" width="72" height="16" rx="4" fill="#EF4444" stroke="#38BDF8" stroke-width="2"/>
      <text x="100" y="30" text-anchor="middle" fill="#FFF" font-size="10" font-weight="800" font-family="Inter, sans-serif">N</text>
      <text x="100" y="62" text-anchor="middle" fill="#FFF" font-size="10" font-weight="800" font-family="Inter, sans-serif">N</text>
    </svg>
  `,

  shadowbalance: `
    <svg viewBox="0 0 200 100" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
      <rect width="200" height="100" fill="#1E293B"/>
      <polygon points="74,8 28,74 126,74" fill="rgba(254,240,138,0.28)"/>
      <circle cx="74" cy="14" r="9" fill="#FDE047"/>
      <circle cx="62" cy="54" r="14" fill="rgba(15,23,42,0.75)" stroke="#FDE047" stroke-width="1.6"/>
      <polygon points="100,72 86,96 114,96" fill="#64748B"/>
      <rect x="34" y="68" width="132" height="8" rx="4" fill="#E2E8F0"/>
      <rect x="130" y="48" width="24" height="20" rx="4" fill="#D97706" stroke="#FEF3C7" stroke-width="1.5"/>
    </svg>
  `,

  polarityferry: `
    <svg viewBox="0 0 200 100" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
      <rect width="200" height="100" fill="#0284C7"/>
      <path d="M0 30 Q25 22 50 30 T100 30 T150 30 T200 30" stroke="rgba(255,255,255,0.22)" stroke-width="2" fill="none"/>
      <circle cx="48" cy="40" r="13" fill="#EF4444" stroke="#FFF" stroke-width="2"/>
      <text x="48" y="44" text-anchor="middle" fill="#FFF" font-size="10" font-weight="800" font-family="Inter, sans-serif">N</text>
      <circle cx="150" cy="60" r="13" fill="#1D4ED8" stroke="#FFF" stroke-width="2"/>
      <text x="150" y="64" text-anchor="middle" fill="#FFF" font-size="10" font-weight="800" font-family="Inter, sans-serif">S</text>
      <line x1="60" y1="44" x2="100" y2="54" stroke="#4ADE80" stroke-width="2" stroke-dasharray="4 3"/>
      <path d="M84,56 Q100,40 120,56 Q100,72 84,56 Z" fill="#B45309" stroke="#FEF3C7" stroke-width="1.8"/>
      <circle cx="102" cy="56" r="6" fill="#2563EB"/>
      <circle cx="170" cy="22" r="12" fill="rgba(16,185,129,0.28)" stroke="#4ADE80" stroke-width="2"/>
    </svg>
  `,

  bubblelift: `
    <svg viewBox="0 0 200 100" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
      <rect width="200" height="100" fill="#BAE6FD"/>
      <circle cx="100" cy="20" r="14" fill="#FFFFFF" stroke="#FACC15" stroke-width="2"/>
      <circle cx="84" cy="24" r="10" fill="#FFFFFF"/>
      <circle cx="116" cy="24" r="10" fill="#FFFFFF"/>
      <line x1="100" y1="74" x2="76" y2="52" stroke="#475569" stroke-width="1.4"/>
      <line x1="100" y1="74" x2="100" y2="48" stroke="#475569" stroke-width="1.4"/>
      <line x1="100" y1="74" x2="124" y2="52" stroke="#475569" stroke-width="1.4"/>
      <circle cx="76" cy="48" r="10" fill="#F472B6" stroke="#FFF" stroke-width="1.8" opacity="0.85"/>
      <circle cx="100" cy="42" r="11" fill="#38BDF8" stroke="#FFF" stroke-width="1.8" opacity="0.85"/>
      <circle cx="124" cy="48" r="10" fill="#34D399" stroke="#FFF" stroke-width="1.8" opacity="0.85"/>
      <rect x="80" y="70" width="40" height="22" rx="7" fill="#475569" stroke="#0F172A" stroke-width="2"/>
      <circle cx="158" cy="54" r="8" fill="#EF4444" stroke="#7F1D1D" stroke-width="2" stroke-dasharray="4 2"/>
    </svg>
  `,

  dosachef: `
    <svg viewBox="0 0 200 100" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
      <rect width="200" height="100" fill="#FEF3C7"/>
      <rect x="0" y="84" width="200" height="16" fill="#B45309"/>
      <rect x="14" y="68" width="44" height="10" rx="4" fill="#1E293B"/>
      <rect x="78" y="62" width="38" height="9" rx="4" fill="#10B981" stroke="#064E3B" stroke-width="1.5"/>
      <ellipse cx="160" cy="74" rx="26" ry="8" fill="#E2E8F0" stroke="#475569" stroke-width="2"/>
      <g transform="translate(106,30) rotate(-24)">
        <ellipse cx="0" cy="0" rx="24" ry="8" fill="#D97706" stroke="#92400E" stroke-width="2"/>
      </g>
      <path d="M36 62 Q86 8 156 64" fill="none" stroke="#DC2626" stroke-width="2" stroke-dasharray="4 4"/>
    </svg>
  `,

  gearchain: `
    <svg viewBox="0 0 200 100" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
      <rect width="200" height="100" fill="#E0F2FE"/>
      <rect x="0" y="82" width="200" height="18" fill="#16A34A"/>
      <circle cx="48" cy="52" r="22" fill="#FACC15" stroke="#0F172A" stroke-width="2.5" stroke-dasharray="8 4"/>
      <circle cx="48" cy="52" r="6" fill="#0F172A"/>
      <circle cx="96" cy="52" r="16" fill="#38BDF8" stroke="#0F172A" stroke-width="2.5" stroke-dasharray="6 3"/>
      <circle cx="96" cy="52" r="5" fill="#0F172A"/>
      <circle cx="144" cy="52" r="20" fill="#10B981" stroke="#0F172A" stroke-width="2.5" stroke-dasharray="8 4"/>
      <circle cx="144" cy="52" r="5" fill="#0F172A"/>
      <rect x="170" y="42" width="14" height="40" fill="#38BDF8" rx="6"/>
    </svg>
  `,
};
