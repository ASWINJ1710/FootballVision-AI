// Crisp vector-rendered hero stage artwork for Squad Poster & Team Lineup modes
const SQUAD_POSTER_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 820" fill="none">
  <defs>
    <radialGradient id="g1" cx="50%" cy="40%" r="55%">
      <stop offset="0%" stop-color="#7dfaa8" stop-opacity="0.32"/>
      <stop offset="60%" stop-color="#10704a" stop-opacity="0.16"/>
      <stop offset="100%" stop-color="#040a14" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="jersey" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#163b4d"/>
      <stop offset="100%" stop-color="#091824"/>
    </linearGradient>
    <linearGradient id="trim" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#7dfaa8"/>
      <stop offset="100%" stop-color="#22c55e"/>
    </linearGradient>
  </defs>
  <rect width="640" height="820" fill="url(#g1)"/>
  <!-- Tactical pitch radar rings -->
  <circle cx="320" cy="400" r="260" stroke="#7dfaa8" stroke-opacity="0.18" stroke-width="1.5" stroke-dasharray="8 8"/>
  <circle cx="320" cy="400" r="185" stroke="#7dfaa8" stroke-opacity="0.25" stroke-width="1"/>
  <line x1="60" y1="400" x2="580" y2="400" stroke="#7dfaa8" stroke-opacity="0.14" stroke-width="1"/>
  <line x1="320" y1="120" x2="320" y2="700" stroke="#7dfaa8" stroke-opacity="0.14" stroke-width="1"/>

  <!-- Left wing player silhouette -->
  <g opacity="0.72" transform="translate(-85, 80) scale(0.84)">
    <circle cx="240" cy="180" r="42" fill="#0d2233" stroke="#7dfaa8" stroke-opacity="0.4" stroke-width="2"/>
    <path d="M160 270 C160 232, 320 232, 320 270 L345 480 L135 480 Z" fill="url(#jersey)" stroke="#7dfaa8" stroke-opacity="0.35" stroke-width="2"/>
    <text x="240" y="385" text-anchor="middle" fill="#7dfaa8" font-family="sans-serif" font-weight="800" font-size="44" opacity="0.6">07</text>
  </g>

  <!-- Right wing player silhouette -->
  <g opacity="0.72" transform="translate(245, 85) scale(0.84)">
    <circle cx="240" cy="180" r="42" fill="#0d2233" stroke="#7dfaa8" stroke-opacity="0.4" stroke-width="2"/>
    <path d="M160 270 C160 232, 320 232, 320 270 L345 480 L135 480 Z" fill="url(#jersey)" stroke="#7dfaa8" stroke-opacity="0.35" stroke-width="2"/>
    <text x="240" y="385" text-anchor="middle" fill="#7dfaa8" font-family="sans-serif" font-weight="800" font-size="44" opacity="0.6">11</text>
  </g>

  <!-- Center Hero Striker with AI Tracking Bounding Box & Pose Skeleton -->
  <g transform="translate(80, 40)">
    <!-- Head -->
    <circle cx="240" cy="175" r="48" fill="#122c40" stroke="url(#trim)" stroke-width="3"/>
    <!-- Torso -->
    <path d="M145 275 C145 225, 335 225, 335 275 L368 535 L112 535 Z" fill="url(#jersey)" stroke="url(#trim)" stroke-width="3"/>
    <!-- Kit stripes -->
    <path d="M210 240 L210 535 M270 240 L270 535" stroke="#7dfaa8" stroke-opacity="0.22" stroke-width="6"/>
    <text x="240" y="420" text-anchor="middle" fill="#ffffff" font-family="sans-serif" font-weight="800" font-size="68">10</text>

    <!-- AI Pose Keypoints & Skeleton -->
    <line x1="240" y1="223" x2="240" y2="335" stroke="#7dfaa8" stroke-width="2" stroke-dasharray="4 3"/>
    <line x1="165" y1="285" x2="315" y2="285" stroke="#7dfaa8" stroke-width="2"/>
    <circle cx="165" cy="285" r="5" fill="#7dfaa8"/>
    <circle cx="315" cy="285" r="5" fill="#7dfaa8"/>
    <circle cx="240" cy="223" r="5" fill="#7dfaa8"/>
    <circle cx="240" cy="335" r="5" fill="#7dfaa8"/>

    <!-- CV Bounding Box -->
    <rect x="92" y="108" width="296" height="448" rx="14" stroke="#7dfaa8" stroke-width="2" stroke-dasharray="10 6"/>
    <rect x="92" y="82" width="168" height="24" rx="6" fill="#7dfaa8"/>
    <text x="102" y="98" fill="#04170f" font-family="monospace" font-weight="700" font-size="13">ID #10 • 31.4 km/h • 98%</text>
  </g>

  <!-- Bottom pitch arc -->
  <ellipse cx="320" cy="690" rx="210" ry="38" stroke="#7dfaa8" stroke-opacity="0.4" stroke-width="2" fill="#7dfaa8" fill-opacity="0.06"/>
</svg>
`;

const TEAM_LINEUP_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 820" fill="none">
  <defs>
    <radialGradient id="g2" cx="50%" cy="45%" r="55%">
      <stop offset="0%" stop-color="#ffc83d" stop-opacity="0.25"/>
      <stop offset="65%" stop-color="#1d4fa8" stop-opacity="0.18"/>
      <stop offset="100%" stop-color="#090818" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="640" height="820" fill="url(#g2)"/>

  <!-- 3D Perspective Pitch Board -->
  <g transform="translate(70, 90)">
    <rect x="20" y="30" width="460" height="620" rx="24" fill="#09152b" fill-opacity="0.88" stroke="#ffc83d" stroke-opacity="0.45" stroke-width="2"/>
    <rect x="44" y="54" width="412" height="572" rx="12" stroke="#ffffff" stroke-opacity="0.2" stroke-width="1.5"/>
    <line x1="44" y1="340" x2="456" y2="340" stroke="#ffffff" stroke-opacity="0.2" stroke-width="1.5"/>
    <circle cx="250" cy="340" r="64" stroke="#ffffff" stroke-opacity="0.2" stroke-width="1.5"/>
    <rect x="145" y="54" width="210" height="88" stroke="#ffffff" stroke-opacity="0.2" stroke-width="1.5"/>
    <rect x="145" y="538" width="210" height="88" stroke="#ffffff" stroke-opacity="0.2" stroke-width="1.5"/>

    <!-- Passing Network Edges -->
    <g stroke="#ffc83d" stroke-opacity="0.55" stroke-width="2.5">
      <line x1="250" y1="575" x2="155" y2="465"/>
      <line x1="250" y1="575" x2="345" y2="465"/>
      <line x1="155" y1="465" x2="250" y2="360"/>
      <line x1="345" y1="465" x2="250" y2="360"/>
      <line x1="250" y1="360" x2="125" y2="250"/>
      <line x1="250" y1="360" x2="375" y2="250"/>
      <line x1="125" y1="250" x2="250" y2="145"/>
      <line x1="375" y1="250" x2="250" y2="145"/>
    </g>

    <!-- Formation 4-3-3 Nodes -->
    <g font-family="sans-serif" font-weight="700" font-size="14" text-anchor="middle">
      <circle cx="250" cy="575" r="20" fill="#1d4fa8" stroke="#ffc83d" stroke-width="2.5"/>
      <text x="250" y="580" fill="#fff">GK</text>

      <circle cx="95" cy="465" r="18" fill="#1d4fa8" stroke="#ffc83d" stroke-width="2"/>
      <text x="95" y="470" fill="#fff">LB</text>
      <circle cx="185" cy="475" r="18" fill="#1d4fa8" stroke="#ffc83d" stroke-width="2"/>
      <text x="185" y="480" fill="#fff">LCB</text>
      <circle cx="315" cy="475" r="18" fill="#1d4fa8" stroke="#ffc83d" stroke-width="2"/>
      <text x="315" y="480" fill="#fff">RCB</text>
      <circle cx="405" cy="465" r="18" fill="#1d4fa8" stroke="#ffc83d" stroke-width="2"/>
      <text x="405" y="470" fill="#fff">RB</text>

      <circle cx="150" cy="340" r="18" fill="#1d4fa8" stroke="#ffc83d" stroke-width="2"/>
      <text x="150" y="345" fill="#fff">LCM</text>
      <circle cx="250" cy="360" r="20" fill="#ffc83d"/>
      <text x="250" y="365" fill="#090818">CDM</text>
      <circle cx="350" cy="340" r="18" fill="#1d4fa8" stroke="#ffc83d" stroke-width="2"/>
      <text x="350" y="345" fill="#fff">RCM</text>

      <circle cx="125" cy="215" r="18" fill="#1d4fa8" stroke="#ffc83d" stroke-width="2"/>
      <text x="125" y="220" fill="#fff">LW</text>
      <circle cx="250" cy="145" r="22" fill="#ffc83d"/>
      <text x="250" y="150" fill="#090818">ST</text>
      <circle cx="375" cy="215" r="18" fill="#1d4fa8" stroke="#ffc83d" stroke-width="2"/>
      <text x="375" y="220" fill="#fff">RW</text>
    </g>
  </g>
</svg>
`;

const toDataUri = (svg: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(svg.trim())}`;

export const HERO_MEDIA_SRC = [
  toDataUri(SQUAD_POSTER_SVG),
  toDataUri(TEAM_LINEUP_SVG),
];
