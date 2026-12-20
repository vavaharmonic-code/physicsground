/* Crisp custom SVG card illustrations matching the Physics Ground mockup */

export const CARD_ILLUSTRATIONS = {
  lens: `
    <svg viewBox="0 0 200 100" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="lensBg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#E85A56"/>
          <stop offset="60%" stop-color="#B08BB8"/>
          <stop offset="100%" stop-color="#58A8DE"/>
        </linearGradient>
        <linearGradient id="prismGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.9"/>
          <stop offset="100%" stop-color="#BFDBFE" stop-opacity="0.55"/>
        </linearGradient>
      </defs>
      <rect width="200" height="100" fill="url(#lensBg)"/>
      <!-- Incoming & refracted rays -->
      <line x1="0" y1="30" x2="54" y2="54" stroke="#FDE2E1" stroke-width="6" stroke-opacity="0.45"/>
      <line x1="0" y1="30" x2="54" y2="54" stroke="#FFFFFF" stroke-width="2.4"/>
      <line x1="54" y1="54" x2="124" y2="51" stroke="#FDE047" stroke-width="5" stroke-opacity="0.3"/>
      <line x1="54" y1="54" x2="124" y2="51" stroke="#FEF08A" stroke-width="2.2"/>
      <line x1="124" y1="51" x2="162" y2="51" stroke="#FDE047" stroke-width="5" stroke-opacity="0.35"/>
      <line x1="124" y1="51" x2="162" y2="51" stroke="#FFFFFF" stroke-width="2.4"/>
      <!-- Prism -->
      <polygon points="62,22 30,82 94,82" fill="url(#prismGrad)" stroke="#FFFFFF" stroke-width="2"/>
      <!-- Convex Lens -->
      <ellipse cx="122" cy="51" rx="10" ry="34" fill="#DBEAFE" fill-opacity="0.5" stroke="#FFFFFF" stroke-width="2"/>
      <line x1="122" y1="19" x2="122" y2="83" stroke="#FFFFFF" stroke-width="1" stroke-dasharray="3 3" opacity="0.7"/>
      <!-- Target Star -->
      <circle cx="171" cy="51" r="16" fill="#FDE047" fill-opacity="0.28"/>
      <polygon points="171,36 175.2,46 186,46.8 177.8,53.8 180.4,64.2 171,58.5 161.6,64.2 164.2,53.8 156,46.8 166.8,46"
               fill="#FACC15" stroke="#FFFBEB" stroke-width="1.5"/>
    </svg>
  `,

  gravity: `
    <svg viewBox="0 0 200 100" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="spaceBg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#2E1065"/>
          <stop offset="55%" stop-color="#4C1D95"/>
          <stop offset="100%" stop-color="#7C3AED"/>
        </linearGradient>
        <radialGradient id="planetGlow" cx="35%" cy="35%" r="70%">
          <stop offset="0%" stop-color="#FDE68A"/>
          <stop offset="70%" stop-color="#D97706"/>
          <stop offset="100%" stop-color="#92400E"/>
        </radialGradient>
      </defs>
      <rect width="200" height="100" fill="url(#spaceBg)"/>
      <!-- Twinkling Stars -->
      <circle cx="22" cy="18" r="1.4" fill="#FFF" opacity="0.9"/>
      <circle cx="78" cy="14" r="1.1" fill="#DDD6FE" opacity="0.8"/>
      <circle cx="122" cy="22" r="1.5" fill="#FFF" opacity="0.85"/>
      <circle cx="176" cy="16" r="1.2" fill="#FFF" opacity="0.8"/>
      <circle cx="48" cy="84" r="1.3" fill="#DDD6FE" opacity="0.7"/>
      <!-- Orbit Trajectory -->
      <path d="M 14 96 C 65 88, 128 60, 146 28" fill="none" stroke="#C4B5FD" stroke-width="2" stroke-dasharray="4 4"/>
      <path d="M 110 49 Q 128 32 146 25" fill="none" stroke="#FBBF24" stroke-width="2.4" stroke-linecap="round"/>
      <!-- Ringed Saturn -->
      <ellipse cx="42" cy="36" rx="22" ry="6" transform="rotate(-16 42 36)" fill="none" stroke="#E9D5FF" stroke-width="3" opacity="0.85"/>
      <circle cx="42" cy="36" r="11" fill="#E5C07B"/>
      <!-- Large Moon/Planet bottom right -->
      <circle cx="176" cy="96" r="44" fill="url(#planetGlow)"/>
      <circle cx="160" cy="82" r="6" fill="#B45309" opacity="0.35"/>
      <circle cx="182" cy="76" r="4" fill="#B45309" opacity="0.3"/>
      <!-- Target Planet -->
      <circle cx="152" cy="23" r="6.5" fill="#F97316" stroke="#FEF3C7" stroke-width="1.2"/>
      <!-- Space Probe -->
      <g transform="translate(96,57) rotate(-32)">
        <rect x="-24" y="-6" width="14" height="12" rx="1.5" fill="#60A5FA" stroke="#E0F2FE" stroke-width="1.2"/>
        <rect x="10" y="-6" width="14" height="12" rx="1.5" fill="#60A5FA" stroke="#E0F2FE" stroke-width="1.2"/>
        <rect x="-8" y="-11" width="16" height="22" rx="3" fill="#F8FAFC" stroke="#94A3B8" stroke-width="1.5"/>
        <circle cx="0" cy="-2" r="3" fill="#38BDF8"/>
        <polygon points="-4,11 4,11 0,24" fill="#FBBF24"/>
      </g>
    </svg>
  `,

  pendulum: `
    <svg viewBox="0 0 200 100" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="pendBg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#14B8A6"/>
          <stop offset="100%" stop-color="#047857"/>
        </linearGradient>
      </defs>
      <rect width="200" height="100" fill="url(#pendBg)"/>
      <!-- Pivot beam -->
      <line x1="65" y1="6" x2="135" y2="6" stroke="#CCFBF1" stroke-width="3" stroke-linecap="round"/>
      <!-- Left Pendulum string & bob -->
      <line x1="90" y1="6" x2="72" y2="69" stroke="#0F172A" stroke-width="2.2" stroke-opacity="0.75"/>
      <circle cx="72" cy="70" r="14" fill="#38BDF8" stroke="#E0F2FE" stroke-width="2"/>
      <circle cx="67" cy="65" r="4" fill="#FFFFFF" opacity="0.6"/>
      <!-- Right Pendulum wavy energy string & bob -->
      <path d="M 110 6 Q 118 14 112 22 T 118 38 T 124 54 L 128 69" fill="none" stroke="#0F172A" stroke-width="2.2" stroke-opacity="0.75"/>
      <circle cx="128" cy="70" r="14" fill="#4ADE80" stroke="#DCFCE7" stroke-width="2"/>
      <circle cx="123" cy="65" r="4" fill="#FFFFFF" opacity="0.6"/>
      <!-- Collision pulse sparks -->
      <g stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round">
        <line x1="100" y1="54" x2="100" y2="62"/>
        <line x1="100" y1="78" x2="100" y2="86"/>
        <line x1="90" y1="60" x2="95" y2="66"/>
        <line x1="110" y1="60" x2="105" y2="66"/>
        <line x1="90" y1="80" x2="95" y2="74"/>
        <line x1="110" y1="80" x2="105" y2="74"/>
      </g>
      <circle cx="100" cy="70" r="22" fill="none" stroke="#A7F3D0" stroke-width="1.4" stroke-dasharray="3 4" opacity="0.8"/>
    </svg>
  `,

  bridge: `
    <svg viewBox="0 0 200 100" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="bridgeSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#FB923C"/>
          <stop offset="65%" stop-color="#FED7AA"/>
          <stop offset="100%" stop-color="#FFEDD5"/>
        </linearGradient>
      </defs>
      <rect width="200" height="100" fill="url(#bridgeSky)"/>
      <!-- Cliffs -->
      <polygon points="0,58 34,58 46,100 0,100" fill="#B45309"/>
      <polygon points="166,58 200,58 200,100 154,100" fill="#B45309"/>
      <polygon points="0,58 34,58 37,65 0,65" fill="#D97706"/>
      <polygon points="166,58 200,58 200,65 163,65" fill="#D97706"/>
      <!-- Truss Bridge -->
      <line x1="30" y1="58" x2="170" y2="58" stroke="#7C2D12" stroke-width="4"/>
      <path d="M 38 78 Q 100 62 162 78" fill="none" stroke="#9A3412" stroke-width="4"/>
      <polyline points="38,58 58,40 142,40 162,58" fill="none" stroke="#9A3412" stroke-width="3.2" stroke-linejoin="round"/>
      <g stroke="#B45309" stroke-width="2.4">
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
      <!-- Little Truck -->
      <g transform="translate(86,25)">
        <rect x="0" y="0" width="22" height="14" rx="2" fill="#FDE68A" stroke="#7C2D12" stroke-width="1.6"/>
        <path d="M 22 4 L 30 4 L 33 9 L 33 14 L 22 14 Z" fill="#EF4444" stroke="#7C2D12" stroke-width="1.6"/>
        <circle cx="8" cy="15" r="3.5" fill="#1E293B"/>
        <circle cx="26" cy="15" r="3.5" fill="#1E293B"/>
      </g>
    </svg>
  `,

  echo: `
    <svg viewBox="0 0 200 100" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
      <rect width="200" height="100" fill="#0B1020"/>
      <circle cx="46" cy="50" r="10" fill="none" stroke="#38BDF8" stroke-width="2" opacity="0.9"/>
      <circle cx="46" cy="50" r="24" fill="none" stroke="#38BDF8" stroke-width="1.6" opacity="0.55"/>
      <circle cx="46" cy="50" r="38" fill="none" stroke="#60A5FA" stroke-width="1.2" opacity="0.32"/>
      <line x1="46" y1="50" x2="112" y2="20" stroke="#7DD3FC" stroke-width="2.6" stroke-linecap="round"/>
      <line x1="112" y1="20" x2="158" y2="58" stroke="#FDE047" stroke-width="2.6" stroke-linecap="round"/>
      <rect x="90" y="13" width="46" height="6" rx="3" transform="rotate(8 113 16)" fill="#E0F2FE"/>
      <circle cx="46" cy="50" r="6.5" fill="#38BDF8"/>
      <circle cx="158" cy="60" r="14" fill="rgba(253,224,71,0.22)"/>
      <path d="M158 47a9 9 0 0 0-9 9v6l-2 2h22l-2-2v-6a9 9 0 0 0-9-9z" fill="#FACC15"/>
      <circle cx="158" cy="67" r="2.4" fill="#FEF08A"/>
    </svg>
  `,

  magnet: `
    <svg viewBox="0 0 200 100" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
      <rect width="200" height="100" fill="#EFF6FF"/>
      <path d="M36 80 Q100 -10 164 80" fill="none" stroke="#93C5FD" stroke-width="2" stroke-dasharray="4 5"/>
      <path d="M58 80 Q100 18 142 80" fill="none" stroke="#60A5FA" stroke-width="1.6" stroke-dasharray="3 4"/>
      <circle cx="50" cy="52" r="17" fill="#EF4444" stroke="#FEE2E2" stroke-width="2.5"/>
      <text x="50" y="57" text-anchor="middle" fill="#FFFFFF" font-size="14" font-weight="800" font-family="Inter, sans-serif">N</text>
      <circle cx="150" cy="52" r="17" fill="#1976D2" stroke="#DBEAFE" stroke-width="2.5"/>
      <text x="150" y="57" text-anchor="middle" fill="#FFFFFF" font-size="14" font-weight="800" font-family="Inter, sans-serif">S</text>
      <circle cx="100" cy="30" r="11" fill="#94A3B8" stroke="#FFFFFF" stroke-width="2"/>
      <circle cx="96" cy="26" r="3" fill="#FFFFFF" opacity="0.75"/>
      <circle cx="100" cy="78" r="10.5" fill="#DCFCE7" stroke="#10B981" stroke-width="2.5"/>
    </svg>
  `,

  glider: `
    <svg viewBox="0 0 200 100" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="gliderSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#BAE6FD"/>
          <stop offset="100%" stop-color="#F0F9FF"/>
        </linearGradient>
      </defs>
      <rect width="200" height="100" fill="url(#gliderSky)"/>
      <path d="M18 76 C58 64 102 46 178 32" fill="none" stroke="#0EA5E9" stroke-width="2" stroke-dasharray="5 5"/>
      <path d="M22 84 C65 76 112 64 166 48" fill="none" stroke="#38BDF8" stroke-width="1.5" opacity="0.65"/>
      <g transform="translate(106,39) rotate(-14)">
        <polygon points="-22,-6 24,0 -22,12 -10,2" fill="#FFFFFF" stroke="#0284C7" stroke-width="1.8" stroke-linejoin="round"/>
        <polygon points="-10,2 24,0 -18,10" fill="#CBD5E1"/>
      </g>
      <circle cx="48" cy="74" r="15" fill="#1E293B" stroke="#94A3B8" stroke-width="2"/>
      <path d="M48 61 L53 74 L43 74 Z" fill="#38BDF8"/>
      <path d="M61 74 L48 79 L48 69 Z" fill="#7DD3FC"/>
      <rect x="174" y="16" width="14" height="36" rx="3" fill="#DCFCE7" stroke="#10B981" stroke-width="2.5"/>
    </svg>
  `,

  chain: `
    <svg viewBox="0 0 200 100" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
      <rect width="200" height="100" fill="#FFFBEB"/>
      <line x1="16" y1="24" x2="78" y2="58" stroke="#B45309" stroke-width="6" stroke-linecap="round"/>
      <circle cx="34" cy="24" r="8.5" fill="#1976D2"/>
      <path d="M84 74 L90 61 L96 74 L102 61 L108 74" fill="none" stroke="#10B981" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
      <rect x="122" y="45" width="7.5" height="34" rx="1.5" transform="rotate(14 125 79)" fill="#F59E0B" stroke="#92400E" stroke-width="1"/>
      <rect x="140" y="45" width="7.5" height="34" rx="1.5" transform="rotate(6 143 79)" fill="#F59E0B" stroke="#92400E" stroke-width="1"/>
      <rect x="156" y="45" width="7.5" height="34" rx="1.5" fill="#F59E0B" stroke="#92400E" stroke-width="1"/>
      <rect x="172" y="58" width="18" height="22" rx="3" fill="#10B981"/>
      <circle cx="181" cy="51" r="5" fill="#EF4444"/>
      <line x1="14" y1="82" x2="190" y2="82" stroke="#78350F" stroke-width="3.5"/>
    </svg>
  `,

  car: `
    <svg viewBox="0 0 200 100" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="carSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#93C5FD"/>
          <stop offset="100%" stop-color="#EFF6FF"/>
        </linearGradient>
      </defs>
      <rect width="200" height="100" fill="url(#carSky)"/>
      <path d="M0 78 Q50 52 105 68 T200 48 L200 100 L0 100 Z" fill="#15803D"/>
      <path d="M0 78 Q50 52 105 68 T200 48" fill="none" stroke="#22C55E" stroke-width="6"/>
      <!-- Coins & Fuel -->
      <circle cx="144" cy="40" r="6" fill="#FACC15" stroke="#B45309" stroke-width="1.5"/>
      <circle cx="160" cy="33" r="6" fill="#FACC15" stroke="#B45309" stroke-width="1.5"/>
      <rect x="172" y="25" width="14" height="16" rx="2.5" fill="#EF4444" stroke="#FFFFFF" stroke-width="1.4"/>
      <text x="179" y="36" text-anchor="middle" fill="#FFFFFF" font-size="9" font-weight="800" font-family="Inter, sans-serif">F</text>
      <!-- Rally SUV -->
      <g transform="translate(82,52) rotate(-14)">
        <rect x="-26" y="-8" width="52" height="15" rx="4" fill="#E53935" stroke="#7F1D1D" stroke-width="1.5"/>
        <path d="M-16 -8 L-8 -18 L12 -18 L20 -8 Z" fill="#1E293B"/>
        <path d="M2 -16 L10 -16 L16 -9 L2 -9 Z" fill="#93C5FD"/>
        <circle cx="-17" cy="10" r="8" fill="#0F172A" stroke="#CBD5E1" stroke-width="2"/>
        <circle cx="17" cy="10" r="8" fill="#0F172A" stroke="#CBD5E1" stroke-width="2"/>
      </g>
    </svg>
  `,

  bike: `
    <svg viewBox="0 0 200 100" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="bikeSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#FECACA"/>
          <stop offset="100%" stop-color="#FEF3C7"/>
        </linearGradient>
      </defs>
      <rect width="200" height="100" fill="url(#bikeSky)"/>
      <path d="M0 92 Q60 54 112 72 L112 100 L0 100 Z" fill="#9A3412"/>
      <path d="M0 92 Q60 54 112 72" fill="none" stroke="#F97316" stroke-width="5"/>
      <path d="M40 52 C80 18 140 16 172 48" fill="none" stroke="#38BDF8" stroke-width="2.2" stroke-dasharray="5 5"/>
      <!-- Mid-air stunt dirt bike -->
      <g transform="translate(114,38) rotate(-28)">
        <polygon points="-24,-2 -4,-8 18,-6 24,-12 20,2 -18,6" fill="#1976D2" stroke="#0F2342" stroke-width="1.3"/>
        <line x1="-6" y1="-8" x2="-4" y2="-20" stroke="#0F172A" stroke-width="4" stroke-linecap="round"/>
        <line x1="-4" y1="-20" x2="12" y2="-11" stroke="#0F172A" stroke-width="3.5" stroke-linecap="round"/>
        <circle cx="-4" cy="-24" r="6" fill="#E53935" stroke="#FFFFFF" stroke-width="1.4"/>
        <circle cx="-18" cy="10" r="8" fill="#0F172A" stroke="#CBD5E1" stroke-width="2"/>
        <circle cx="18" cy="10" r="8" fill="#0F172A" stroke="#CBD5E1" stroke-width="2"/>
      </g>
    </svg>
  `,
};
