/* ==========================================================================
   Japanese Anime SVG Artwork: Villain Portrait & Interactive Crime Scenes
   ========================================================================== */

const AnimeArtwork = {
  // Custom anime villain portrait (Absinthe - Organization NOIR)
  absinthePortraitSVG() {
    return `
      <svg viewBox="0 0 240 240" class="w-full h-full object-cover" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="absBg" cx="50%" cy="35%" r="70%">
            <stop offset="0%" stop-color="#3b0714"/>
            <stop offset="60%" stop-color="#14060d"/>
            <stop offset="100%" stop-color="#05070d"/>
          </radialGradient>
          <linearGradient id="coatGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#1e293b"/>
            <stop offset="100%" stop-color="#090d16"/>
          </linearGradient>
          <filter id="emeraldGlow">
            <feGaussianBlur stdDeviation="2.5" result="blur"/>
            <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
          </filter>
        </defs>
        <rect width="240" height="240" fill="url(#absBg)"/>
        <!-- Floating dark raven feathers -->
        <path d="M22 48 Q42 32 58 46 Q40 50 22 48 Z" fill="#1e1b4b" opacity="0.6" transform="rotate(-20 40 42)"/>
        <path d="M185 38 Q208 25 222 40 Q202 44 185 38 Z" fill="#311026" opacity="0.75" transform="rotate(24 202 36)"/>
        <path d="M196 155 Q216 144 228 158 Q210 162 196 155 Z" fill="#4c0519" opacity="0.7" transform="rotate(-15 212 152)"/>
        <!-- Crimson rim light halo -->
        <ellipse cx="120" cy="115" rx="74" ry="86" fill="none" stroke="#f43f5e" stroke-width="1.2" opacity="0.28"/>
        <!-- High-collar Trench Coat -->
        <path d="M35 240 L52 162 L90 144 L120 175 L150 144 L188 162 L205 240 Z" fill="url(#coatGrad)" stroke="#f43f5e" stroke-opacity="0.35" stroke-width="1.5"/>
        <!-- Crimson Scarf / Ascot -->
        <path d="M98 152 L120 198 L142 152 L120 164 Z" fill="#9f1239"/>
        <path d="M108 156 L120 184 L132 156" fill="none" stroke="#fb7185" stroke-width="1.2" opacity="0.6"/>
        <!-- Neck & Face -->
        <path d="M106 132 L106 156 L134 156 L134 132 Z" fill="#cbd5e1"/>
        <path d="M84 82 C84 122 102 142 120 146 C138 142 156 122 156 82 Z" fill="#e2e8f0"/>
        <!-- Dramatic Shadow across upper face -->
        <path d="M82 78 L158 78 L155 106 C135 112 105 112 85 106 Z" fill="#0f172a" opacity="0.88"/>
        <!-- Silver anime hair strands -->
        <path d="M74 84 L68 126 L82 115 L84 136 L94 106 Z" fill="#cbd5e1"/>
        <path d="M166 84 L174 128 L158 115 L154 138 L146 106 Z" fill="#94a3b8"/>
        <!-- Piercing Glowing Emerald Eye -->
        <g filter="url(#emeraldGlow)">
          <path d="M128 102 Q140 96 150 102 Q140 108 128 102 Z" fill="#10b981"/>
          <circle cx="140" cy="102" r="2.6" fill="#ecfdf5"/>
        </g>
        <!-- Sinister Smirk -->
        <path d="M107 127 Q122 134 136 123" fill="none" stroke="#334155" stroke-width="2.2" stroke-linecap="round"/>
        <!-- Black Noir Fedora Hat -->
        <ellipse cx="120" cy="76" rx="76" ry="13" fill="#090d16" stroke="#f43f5e" stroke-opacity="0.45" stroke-width="1.5"/>
        <path d="M72 74 C76 34 100 24 120 26 C140 24 164 34 168 74 Z" fill="#0f172a"/>
        <path d="M73 66 Q120 74 167 66 L168 73 Q120 80 72 73 Z" fill="#be123c"/>
      </svg>
    `;
  },

  // Case 1: Luxury Charity Banquet Hall (ELISA Sweet-X Case)
  sceneBanquetSVG(mode = 'normal') {
    const isUV = mode === 'uv';
    const isLum = mode === 'luminol';
    return `
      <svg viewBox="0 0 960 540" class="w-full h-full block" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="hallWall" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${isUV ? '#120829' : isLum ? '#040814' : '#1b132b'}"/>
            <stop offset="100%" stop-color="${isUV ? '#0b051c' : isLum ? '#02050c' : '#0d111f'}"/>
          </linearGradient>
          <radialGradient id="chandelierLight" cx="50%" cy="15%" r="55%">
            <stop offset="0%" stop-color="${isUV ? '#7c3aed' : '#fbbf24'}" stop-opacity="${isLum ? '0.08' : '0.32'}"/>
            <stop offset="100%" stop-color="#000000" stop-opacity="0"/>
          </radialGradient>
          <linearGradient id="tableCloth" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${isUV ? '#312e81' : isLum ? '#1e293b' : '#f1f5f9'}"/>
            <stop offset="100%" stop-color="${isUV ? '#1e1b4b' : isLum ? '#0f172a' : '#cbd5e1'}"/>
          </linearGradient>
        </defs>

        <!-- Background Hall -->
        <rect width="960" height="540" fill="url(#hallWall)"/>
        <!-- Tall Arched Windows with night city -->
        <g opacity="${isLum ? '0.25' : '0.85'}">
          <path d="M90 290 L90 95 A55 55 0 0 1 200 95 L200 290 Z" fill="#0c1936" stroke="#334155" stroke-width="4"/>
          <path d="M760 290 L760 95 A55 55 0 0 1 870 95 L870 290 Z" fill="#0c1936" stroke="#334155" stroke-width="4"/>
          <circle cx="145" cy="110" r="18" fill="#e2e8f0" opacity="0.8"/>
          <rect x="105" y="210" width="22" height="75" fill="#1e293b"/>
          <rect x="135" y="180" width="28" height="105" fill="#1e293b"/>
          <rect x="780" y="195" width="30" height="90" fill="#1e293b"/>
          <rect x="820" y="165" width="26" height="120" fill="#1e293b"/>
        </g>

        <!-- Police Crime Scene Tape in background -->
        <g opacity="${isLum ? '0.35' : '0.9'}">
          <polygon points="0,255 960,228 960,244 0,271" fill="#eab308"/>
          <text x="80" y="261" fill="#0f172a" font-weight="900" font-size="11" letter-spacing="4" transform="rotate(-1.6 80 261)">KEEP OUT // CRIME SCENE // 鑑識封鎖線 // KEEP OUT // CRIME SCENE // 鑑識封鎖線</text>
        </g>

        <!-- Chandelier & Warm Spotlight -->
        <rect width="960" height="540" fill="url(#chandelierLight)"/>
        <g transform="translate(480, 35)" opacity="${isLum ? '0.3' : '0.95'}">
          <line x1="0" y1="-35" x2="0" y2="25" stroke="#fbbf24" stroke-width="3"/>
          <path d="M-85 30 Q0 65 85 30" fill="none" stroke="#f59e0b" stroke-width="3"/>
          <circle cx="-75" cy="24" r="6" fill="#fef08a"/>
          <circle cx="-35" cy="38" r="6" fill="#fef08a"/>
          <circle cx="0" cy="44" r="7" fill="#fef08a"/>
          <circle cx="35" cy="38" r="6" fill="#fef08a"/>
          <circle cx="75" cy="24" r="6" fill="#fef08a"/>
        </g>

        <!-- Banquet VIP Dessert Table -->
        <polygon points="90,340 870,340 930,540 30,540" fill="url(#tableCloth)"/>
        <rect x="90" y="335" width="780" height="12" fill="${isUV ? '#4338ca' : '#94a3b8'}" opacity="0.5"/>
        <!-- Crimson Table Runner -->
        <polygon points="360,340 600,340 640,540 320,540" fill="${isUV ? '#3b0764' : isLum ? '#1f1024' : '#881337'}" opacity="0.9"/>

        <!-- Object 1: Chef Alan's Apple Pie (Left) -->
        <g transform="translate(230, 395)">
          <ellipse cx="0" cy="22" rx="74" ry="22" fill="#e2e8f0" stroke="#94a3b8" stroke-width="2"/>
          <ellipse cx="0" cy="12" rx="60" ry="18" fill="#d97706"/>
          <path d="M-56 12 Q0 -18 56 12" fill="#f59e0b" stroke="#b45309" stroke-width="2"/>
          <!-- Lattice crust lines -->
          <path d="M-38 8 L22 -4 M-22 14 L38 2 M-32 -2 L28 12 M-14 -6 L42 8" stroke="#92400e" stroke-width="2.5" opacity="0.8"/>
          <!-- Nameplate -->
          <rect x="-46" y="42" width="92" height="20" rx="3" fill="#0f172a" stroke="#fbbf24"/>
          <text x="0" y="56" text-anchor="middle" fill="#fde68a" font-size="10" font-weight="bold">主廚 亞倫・蘋果派</text>
        </g>

        <!-- Object 2: Overturned Champagne Glass & Mayor's Place (Center) -->
        <g transform="translate(475, 420)">
          <!-- Spilled liquid puddle -->
          <ellipse cx="18" cy="20" rx="54" ry="16" fill="${isUV ? '#38bdf8' : '#fef08a'}" opacity="${isUV ? '0.65' : '0.35'}"/>
          <!-- Knocked over flute -->
          <g transform="rotate(-76)">
            <ellipse cx="0" cy="-32" rx="14" ry="5" fill="none" stroke="#e2e8f0" stroke-width="2"/>
            <path d="M-14 -32 L-8 8 L8 8 L14 -32" fill="rgba(226,232,240,0.28)" stroke="#f8fafc" stroke-width="2"/>
            <line x1="0" y1="8" x2="0" y2="42" stroke="#f8fafc" stroke-width="3"/>
            <ellipse cx="0" cy="42" rx="16" ry="5" fill="rgba(226,232,240,0.4)" stroke="#f8fafc" stroke-width="2"/>
          </g>
          <!-- Silver Napkin -->
          <polygon points="-70,35 -15,28 -5,58 -65,64" fill="#e2e8f0" stroke="#94a3b8"/>
        </g>

        <!-- Object 3: Patissier Betty's Vanilla Bundt Cake with Glaze (Right) -->
        <g transform="translate(715, 392)">
          <ellipse cx="0" cy="24" rx="76" ry="22" fill="#f8fafc" stroke="#94a3b8" stroke-width="2"/>
          <!-- Bundt cake body -->
          <path d="M-56 18 C-56 -28 -26 -38 0 -38 C26 -38 56 -28 56 18 Z" fill="#fde68a" stroke="#d97706" stroke-width="2"/>
          <ellipse cx="0" cy="-22" rx="16" ry="7" fill="#b45309"/>
          <!-- Glossy Vanilla Glaze dripping -->
          <path d="M-46 -12 C-34 -34 34 -34 46 -12 C52 -2 40 12 34 2 C26 -8 18 16 8 6 C0 -4 -10 18 -20 4 C-28 -6 -38 12 -46 -12 Z"
                fill="${isUV ? '#38bdf8' : '#ffffff'}" opacity="${isUV ? '0.92' : '0.95'}" stroke="${isUV ? '#7dd3fc' : '#e2e8f0'}" stroke-width="1.5"/>
          <rect x="-54" y="44" width="108" height="20" rx="3" fill="#0f172a" stroke="#fbbf24"/>
          <text x="0" y="58" text-anchor="middle" fill="#fde68a" font-size="10" font-weight="bold">貝蒂・香草糖霜蛋糕</text>
        </g>

        <!-- Object 4: Discarded NOIR Black Card near lower right edge -->
        <g transform="translate(835, 488) rotate(-14)">
          <rect x="-26" y="-16" width="52" height="32" rx="3" fill="#090d16" stroke="#f43f5e" stroke-width="1.5"/>
          <text x="0" y="4" text-anchor="middle" fill="#f43f5e" font-size="9" font-weight="bold" letter-spacing="2">NOIR</text>
          ${isUV ? `<text x="0" y="13" text-anchor="middle" fill="#38bdf8" font-size="7" font-weight="bold">SWEET-X #01</text>` : ''}
        </g>

        <!-- UV Hidden Fluorescence Layer -->
        ${isUV ? `
          <g class="animate-luminol">
            <circle cx="715" cy="382" r="24" fill="none" stroke="#38bdf8" stroke-width="2" stroke-dasharray="4 3"/>
            <text x="715" y="346" text-anchor="middle" fill="#7dd3fc" font-size="11" font-weight="bold">UV 365nm：糖霜表層偵測到異常螢光殘留！</text>
            <text x="830" y="462" text-anchor="middle" fill="#38bdf8" font-size="10" font-weight="bold">隱藏紫光編號：SWEET-X #01</text>
          </g>
        ` : ''}
      </svg>
    `;
  },

  // Case 2: Locked Biotech Lab (Luminol + PCR / Gel Electrophoresis)
  sceneBiolabSVG(mode = 'normal') {
    const isUV = mode === 'uv';
    const isLum = mode === 'luminol';
    return `
      <svg viewBox="0 0 960 540" class="w-full h-full block" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="labWall" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${isLum ? '#020612' : '#0c1629'}"/>
            <stop offset="100%" stop-color="${isLum ? '#01030a' : '#090f1d'}"/>
          </linearGradient>
          <linearGradient id="labFloor" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${isLum ? '#030816' : '#172338'}"/>
            <stop offset="100%" stop-color="${isLum ? '#02050f' : '#0b1220'}"/>
          </linearGradient>
        </defs>

        <!-- Wall & Moonlight Window -->
        <rect width="960" height="330" fill="url(#labWall)"/>
        <rect y="330" width="960" height="210" fill="url(#labFloor)"/>
        <!-- Floor Tile Grid -->
        <g stroke="#334155" stroke-opacity="${isLum ? '0.15' : '0.35'}" stroke-width="1">
          <line x1="0" y1="390" x2="960" y2="390"/>
          <line x1="0" y1="460" x2="960" y2="460"/>
          <line x1="200" y1="330" x2="100" y2="540"/>
          <line x1="480" y1="330" x2="480" y2="540"/>
          <line x1="760" y1="330" x2="860" y2="540"/>
        </g>

        <!-- Tall Lab Window -->
        <rect x="640" y="36" width="240" height="190" fill="#081226" stroke="#334155" stroke-width="4"/>
        <circle cx="810" cy="84" r="24" fill="#cbd5e1" opacity="${isLum ? '0.2' : '0.85'}"/>
        <line x1="760" y1="36" x2="760" y2="226" stroke="#334155" stroke-width="3"/>

        <!-- Biohazard Storage Cabinet (Back Left) -->
        <g transform="translate(70, 85)" opacity="${isLum ? '0.35' : '0.95'}">
          <rect width="145" height="245" rx="4" fill="#1e293b" stroke="#475569" stroke-width="2"/>
          <rect x="14" y="18" width="117" height="100" fill="#0f172a" stroke="#38bdf8" stroke-opacity="0.4"/>
          <circle cx="72" cy="68" r="16" fill="none" stroke="#eab308" stroke-width="2.5"/>
          <text x="72" y="72" text-anchor="middle" fill="#eab308" font-size="10" font-weight="bold">BIO-2</text>
          <rect x="14" y="135" width="117" height="92" fill="#0f172a"/>
        </g>

        <!-- Stainless Lab Bench (Center-Right) -->
        <g transform="translate(260, 210)" opacity="${isLum ? '0.45' : '1'}">
          <rect x="0" y="55" width="520" height="18" fill="#64748b"/>
          <rect x="15" y="73" width="490" height="82" fill="#1e293b" stroke="#334155"/>
          <!-- Glowing Computer Monitor -->
          <rect x="35" y="-28" width="126" height="78" rx="4" fill="#0f172a" stroke="#38bdf8" stroke-width="2"/>
          <rect x="42" y="-21" width="112" height="62" fill="#082f49"/>
          <text x="98" y="4" text-anchor="middle" fill="#38bdf8" font-size="9" font-family="monospace">LOG: 22:15 LOCKED</text>
          <text x="98" y="20" text-anchor="middle" fill="#f43f5e" font-size="9" font-family="monospace">NOIR_DATA_BACKUP</text>
          <rect x="88" y="50" width="20" height="8" fill="#475569"/>
          <!-- Micropipette Stand & Tubes -->
          <g transform="translate(245, 5)">
            <rect x="0" y="34" width="84" height="16" fill="#334155"/>
            <rect x="10" y="10" width="8" height="32" rx="3" fill="#38bdf8" opacity="0.7"/>
            <rect x="28" y="14" width="8" height="28" rx="3" fill="#f43f5e" opacity="0.7"/>
            <rect x="46" y="8" width="8" height="34" rx="3" fill="#a855f7" opacity="0.7"/>
            <rect x="64" y="16" width="8" height="26" rx="3" fill="#10b981" opacity="0.7"/>
          </g>
          <!-- Torn Lab Coat Fabric caught on bench corner -->
          <polygon points="485,68 518,76 508,108 476,94" fill="#f8fafc" stroke="#94a3b8" stroke-width="1.5"/>
        </g>

        <!-- Overturned Office Chair (Bottom Left) -->
        <g transform="translate(215, 420) rotate(-62)" opacity="${isLum ? '0.45' : '0.95'}">
          <rect x="-32" y="-28" width="64" height="44" rx="8" fill="#1e293b" stroke="#64748b" stroke-width="2"/>
          <rect x="-26" y="22" width="52" height="14" rx="4" fill="#334155"/>
          <line x1="0" y1="36" x2="0" y2="66" stroke="#94a3b8" stroke-width="5"/>
          <line x1="-28" y1="68" x2="28" y2="68" stroke="#94a3b8" stroke-width="4"/>
        </g>

        <!-- Wiped Floor Patch (Center Foreground) -->
        <ellipse cx="495" cy="445" rx="110" ry="42" fill="#38bdf8" opacity="${isLum ? '0.08' : '0.07'}"/>

        <!-- LUMINOL CHEMILUMINESCENCE HIDDEN BLOOD LAYER -->
        ${isLum ? `
          <g class="animate-luminol">
            <!-- Glowing Blue Blood Spatter & Drag Mark -->
            <path d="M415 445 Q455 415 510 432 Q565 448 590 426 Q570 468 505 475 Q440 480 415 445 Z" fill="#0ea5e9" opacity="0.78"/>
            <circle cx="430" cy="415" r="7" fill="#38bdf8"/>
            <circle cx="458" cy="408" r="5" fill="#7dd3fc"/>
            <circle cx="565" cy="462" r="8" fill="#38bdf8"/>
            <circle cx="595" cy="444" r="5" fill="#7dd3fc"/>
            <!-- Glowing Bloody Hand/Cipher Mark near bench -->
            <text x="498" y="452" text-anchor="middle" fill="#e0f2fe" font-size="14" font-weight="900" letter-spacing="2">Fe²⁺ 催化藍光：隱形血跡！</text>
            <!-- Glowing Blood Drops on Torn Lab Coat -->
            <circle cx="760" cy="296" r="6" fill="#38bdf8"/>
            <circle cx="772" cy="304" r="4" fill="#7dd3fc"/>
            <text x="760" y="274" text-anchor="middle" fill="#7dd3fc" font-size="10" font-weight="bold">殘留兇手微量血跡！</text>
          </g>
        ` : `
          <text x="495" y="448" text-anchor="middle" fill="#64748b" font-size="11" opacity="0.75">（地面異常乾淨，似乎剛被漂白水擦拭過…）</text>
        `}

        ${isUV ? `
          <text x="480" y="510" text-anchor="middle" fill="#a855f7" font-size="12" font-weight="bold">UV 提示：單純紫外光無法讓漂白過的血紅素發光，請切換「魯米諾噴霧 (Luminol)」！</text>
        ` : ''}
      </svg>
    `;
  },

  // Case 3: Grand Observatory VIP Lounge (TLC & Confirmatory Assay)
  sceneObservatorySVG(mode = 'normal') {
    const isUV = mode === 'uv';
    const isLum = mode === 'luminol';
    return `
      <svg viewBox="0 0 960 540" class="w-full h-full block" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="nightSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#04081a"/>
            <stop offset="65%" stop-color="#0f1738"/>
            <stop offset="100%" stop-color="#1e1b4b"/>
          </linearGradient>
          <linearGradient id="woodBar" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#3f1d28"/>
            <stop offset="100%" stop-color="#1f0d14"/>
          </linearGradient>
        </defs>

        <!-- Glass Dome Night Skyline -->
        <rect width="960" height="540" fill="url(#nightSky)"/>
        <!-- Stars -->
        <g fill="#f8fafc" opacity="0.8">
          <circle cx="120" cy="60" r="1.5"/><circle cx="260" cy="40" r="2"/><circle cx="420" cy="75" r="1.5"/>
          <circle cx="590" cy="45" r="2"/><circle cx="740" cy="68" r="1.5"/><circle cx="850" cy="52" r="2"/>
          <circle cx="330" cy="110" r="1.2"/><circle cx="670" cy="105" r="1.4"/>
        </g>
        <!-- Dome Ribs -->
        <g stroke="#38bdf8" stroke-opacity="0.22" stroke-width="3" fill="none">
          <path d="M0 240 Q480 -60 960 240"/>
          <path d="M160 320 Q480 -40 800 320"/>
          <line x1="480" y1="0" x2="480" y2="320"/>
        </g>
        <!-- City Skyline Silhouette -->
        <g fill="#090e21" opacity="0.92">
          <rect x="40" y="210" width="55" height="130"/><rect x="110" y="175" width="48" height="165"/>
          <rect x="175" y="225" width="70" height="115"/><rect x="270" y="155" width="52" height="185"/>
          <rect x="640" y="165" width="56" height="175"/><rect x="720" y="200" width="68" height="140"/>
          <rect x="810" y="145" width="54" height="195"/><rect x="880" y="215" width="60" height="125"/>
        </g>
        <!-- City Neon Accents -->
        <g fill="#f43f5e" opacity="0.65">
          <rect x="122" y="190" width="6" height="12"/><rect x="288" y="170" width="8" height="18"/>
          <rect x="826" y="160" width="8" height="14"/>
        </g>
        <g fill="#38bdf8" opacity="0.55">
          <rect x="655" y="185" width="12" height="4"/><rect x="655" y="198" width="12" height="4"/>
          <rect x="288" y="202" width="16" height="4"/>
        </g>

        <!-- Floor & Velvet Lounge Carpet -->
        <rect y="330" width="960" height="210" fill="#110c1c"/>
        <polygon points="80,350 880,350 960,540 0,540" fill="#1e132b"/>

        <!-- Security Electronic Keypad on Left Pillar -->
        <g transform="translate(86, 225)">
          <rect width="58" height="92" rx="6" fill="#0f172a" stroke="#38bdf8" stroke-width="2"/>
          <rect x="8" y="10" width="42" height="20" fill="#082f49"/>
          <text x="29" y="24" text-anchor="middle" fill="#38bdf8" font-size="9" font-family="monospace">VIP-09</text>
          <g fill="#475569">
            <rect x="10" y="38" width="10" height="8" rx="1"/><rect x="24" y="38" width="10" height="8" rx="1"/><rect x="38" y="38" width="10" height="8" rx="1"/>
            <rect x="10" y="52" width="10" height="8" rx="1"/><rect x="24" y="52" width="10" height="8" rx="1"/><rect x="38" y="52" width="10" height="8" rx="1"/>
            <rect x="10" y="66" width="10" height="8" rx="1"/><rect x="24" y="66" width="10" height="8" rx="1"/><rect x="38" y="66" width="10" height="8" rx="1"/>
          </g>
        </g>

        <!-- Mahogany VIP Wine Table (Center) -->
        <g transform="translate(275, 330)">
          <ellipse cx="205" cy="46" rx="195" ry="52" fill="url(#woodBar)" stroke="#7f1d1d" stroke-width="3"/>
          <!-- Crystal Wine Decanter -->
          <g transform="translate(175, -18)">
            <path d="M-12 -32 L12 -32 L10 -6 L38 38 C42 46 34 56 0 56 C-34 56 -42 46 -38 38 L-10 -6 Z" fill="rgba(248,250,252,0.18)" stroke="#e2e8f0" stroke-width="2"/>
            <path d="M-30 25 L30 25 L36 38 C38 44 28 52 0 52 C-28 52 -38 44 -36 38 Z" fill="#881337" opacity="0.9"/>
          </g>
          <!-- Wine Glass 1 (Poisoned) -->
          <g transform="translate(270, 22)">
            <path d="M-16 -24 L16 -24 C16 2 8 10 0 10 C-8 10 -16 2 -16 -24 Z" fill="rgba(248,250,252,0.2)" stroke="#e2e8f0" stroke-width="1.8"/>
            <path d="M-13 -8 L13 -8 C12 2 6 8 0 8 C-6 8 -12 2 -13 -8 Z" fill="#9f1239"/>
            <line x1="0" y1="10" x2="0" y2="34" stroke="#e2e8f0" stroke-width="2.5"/>
            <ellipse cx="0" cy="34" rx="14" ry="4" fill="rgba(226,232,240,0.4)"/>
          </g>
        </g>

        <!-- Shattered Glass Ampoule on Carpet (Bottom Left-Center) -->
        <g transform="translate(240, 470)">
          <polygon points="-18,6 -4,-10 14,0 2,14" fill="#cbd5e1" opacity="0.85" stroke="#38bdf8"/>
          <polygon points="16,-6 28,4 18,12" fill="#e2e8f0" opacity="0.8"/>
          <circle cx="8" cy="14" r="3" fill="${isUV ? '#10b981' : '#f43f5e'}"/>
          ${isUV ? `<circle cx="4" cy="4" r="24" fill="none" stroke="#10b981" stroke-width="2" stroke-dasharray="3 3" class="animate-luminol"/>` : ''}
        </g>

        <!-- Dropped Silver Cufflink with Raven Crest (Bottom Right) -->
        <g transform="translate(765, 455)">
          <ellipse cx="0" cy="0" rx="16" ry="12" fill="#cbd5e1" stroke="#64748b" stroke-width="2"/>
          <ellipse cx="0" cy="0" rx="10" ry="7" fill="#0f172a"/>
          <path d="M-6 2 Q0 -5 6 2 Q0 0 -6 2 Z" fill="#f43f5e"/>
          ${isUV ? `<text x="0" y="-22" text-anchor="middle" fill="#10b981" font-size="10" font-weight="bold">UV 254nm：袖扣縫隙沾有強螢光結晶粉！</text>` : ''}
        </g>
      </svg>
    `;
  },

  // Case 4: Midnight Harbor Warehouse (ABO/Rh Blood Typing)
  sceneHarborSVG(mode = 'normal') {
    const isUV = mode === 'uv';
    const isLum = mode === 'luminol';
    return `
      <svg viewBox="0 0 960 540" class="w-full h-full block" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="harborSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${isLum ? '#02050d' : '#061124'}"/>
            <stop offset="100%" stop-color="${isLum ? '#040a18' : '#132440'}"/>
          </linearGradient>
        </defs>
        <rect width="960" height="310" fill="url(#harborSky)"/>
        <rect y="310" width="960" height="230" fill="${isLum ? '#050914' : '#0f172a'}"/>
        <!-- Moon & Harbor Crane -->
        <circle cx="800" cy="78" r="28" fill="#e2e8f0" opacity="${isLum ? '0.2' : '0.85'}"/>
        <path d="M620 310 L650 110 L760 110 L710 310" fill="none" stroke="#1e293b" stroke-width="6"/>
        <!-- Shipping Containers -->
        <g opacity="${isLum ? '0.35' : '0.95'}">
          <rect x="40" y="140" width="230" height="175" fill="#7f1d1d" stroke="#450a0a" stroke-width="3"/>
          <line x1="80" y1="140" x2="80" y2="315" stroke="#450a0a" stroke-width="2"/>
          <line x1="130" y1="140" x2="130" y2="315" stroke="#450a0a" stroke-width="2"/>
          <line x1="180" y1="140" x2="180" y2="315" stroke="#450a0a" stroke-width="2"/>
          <line x1="230" y1="140" x2="230" y2="315" stroke="#450a0a" stroke-width="2"/>
          <text x="155" y="220" text-anchor="middle" fill="#fecaca" font-size="16" font-weight="900" opacity="0.65">NOIR-CARGO 04</text>
          <rect x="690" y="160" width="220" height="155" fill="#1e3a5f" stroke="#0f172a" stroke-width="3"/>
        </g>
        <!-- Shattered Wooden Shipping Crate (Center) -->
        <g transform="translate(360, 275)">
          <rect x="0" y="0" width="180" height="135" fill="#78350f" stroke="#451a03" stroke-width="3"/>
          <line x1="0" y1="0" x2="180" y2="135" stroke="#451a03" stroke-width="4"/>
          <line x1="180" y1="0" x2="0" y2="135" stroke="#451a03" stroke-width="4"/>
          <!-- Splintered Wood & Blood Drops -->
          <polygon points="150,25 198,10 185,55 150,48" fill="#92400e" stroke="#451a03"/>
          <circle cx="172" cy="34" r="7" fill="${isLum ? '#38bdf8' : '#dc2626'}" class="${isLum ? 'animate-luminol' : ''}"/>
          <circle cx="185" cy="48" r="5" fill="${isLum ? '#7dd3fc' : '#b91c1c'}" class="${isLum ? 'animate-luminol' : ''}"/>
        </g>
        <!-- Discarded Bandage near lower right -->
        <g transform="translate(740, 445) rotate(-18)">
          <rect x="-32" y="-11" width="64" height="22" rx="6" fill="#f1f5f9" stroke="#94a3b8"/>
          <rect x="-12" y="-8" width="24" height="16" rx="2" fill="${isLum ? '#38bdf8' : '#ef4444'}" opacity="0.85" class="${isLum ? 'animate-luminol' : ''}"/>
        </g>
        <!-- Manifest Clipboard (Bottom Left) -->
        <g transform="translate(175, 425) rotate(12)">
          <rect x="-36" y="-44" width="72" height="88" rx="4" fill="#334155" stroke="#94a3b8" stroke-width="2"/>
          <rect x="-28" y="-32" width="56" height="68" fill="#e2e8f0"/>
          <line x1="-20" y1="-16" x2="20" y2="-16" stroke="#475569" stroke-width="2"/>
          <line x1="-20" y1="-2" x2="18" y2="-2" stroke="#475569" stroke-width="2"/>
          <line x1="-20" y1="12" x2="12" y2="12" stroke="#475569" stroke-width="2"/>
          ${isUV ? `<text x="0" y="28" text-anchor="middle" fill="#7c3aed" font-size="8" font-weight="bold">NOIR-BLD</text>` : ''}
        </g>
        ${isLum ? `<text x="540" y="275" text-anchor="middle" fill="#7dd3fc" font-size="11" font-weight="bold" class="animate-luminol">魯米諾強藍光：木箱尖刺殘留新鮮血跡！</text>` : ''}
        ${isUV ? `<text x="190" y="368" text-anchor="middle" fill="#c084fc" font-size="11" font-weight="bold">UV 365nm：貨運單浮現黑鴉組織密印！</text>` : ''}
      </svg>
    `;
  },

  // Case 5: Mansion Study & Corroded Safe (Acid-Base Titration)
  sceneStudySVG(mode = 'normal') {
    const isUV = mode === 'uv';
    const isLum = mode === 'luminol';
    return `
      <svg viewBox="0 0 960 540" class="w-full h-full block" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="studyWall" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${isUV ? '#160b2e' : '#241418'}"/>
            <stop offset="100%" stop-color="${isUV ? '#090517' : '#120a0d'}"/>
          </linearGradient>
        </defs>
        <rect width="960" height="360" fill="url(#studyWall)"/>
        <rect y="360" width="960" height="180" fill="#1c1110"/>
        <!-- Bookshelf Left -->
        <g transform="translate(55, 70)" opacity="${isLum ? '0.4' : '0.95'}">
          <rect width="190" height="290" fill="#3b1d14" stroke="#1f0d08" stroke-width="4"/>
          <rect x="14" y="24" width="162" height="55" fill="#1a0b07"/>
          <rect x="14" y="102" width="162" height="55" fill="#1a0b07"/>
          <rect x="14" y="180" width="162" height="55" fill="#1a0b07"/>
          <rect x="24" y="34" width="16" height="45" fill="#991b1b"/><rect x="44" y="38" width="14" height="41" fill="#1e3a8a"/>
          <rect x="64" y="30" width="18" height="49" fill="#065f46"/><rect x="90" y="36" width="16" height="43" fill="#92400e"/>
        </g>
        <!-- Open Wall Safe (Center) -->
        <g transform="translate(360, 110)">
          <rect width="230" height="205" rx="8" fill="#1e293b" stroke="#64748b" stroke-width="5"/>
          <rect x="16" y="16" width="198" height="173" fill="#090d16"/>
          <!-- Corroded Will Parchment inside safe -->
          <path d="M40 130 L175 130 L165 178 Q125 162 95 182 Q65 165 40 176 Z" fill="#fef3c7" stroke="#d97706" stroke-width="1.5"/>
          <!-- Acid Puddle dripping down -->
          <ellipse cx="115" cy="175" rx="58" ry="12" fill="${isUV ? '#a3e635' : '#84cc16'}" opacity="0.65"/>
          <text x="115" y="105" text-anchor="middle" fill="#94a3b8" font-size="11" font-family="monospace">SAFE-05 // CORRODED</text>
        </g>
        <!-- Floor Acid Puddle & pH Strip -->
        <g transform="translate(475, 435)">
          <ellipse cx="0" cy="0" rx="85" ry="24" fill="${isUV ? '#bef264' : '#65a30d'}" opacity="0.45"/>
          <rect x="-24" y="-6" width="48" height="10" rx="2" fill="#ef4444" stroke="#fca5a5"/>
          <text x="0" y="34" text-anchor="middle" fill="#fca5a5" font-size="11" font-weight="bold">pH 試紙呈深紅 (強酸殘液！)</text>
        </g>
        <!-- Broken Glass Vial on Desk (Right) -->
        <g transform="translate(755, 385)">
          <rect x="-80" y="-25" width="160" height="90" rx="4" fill="#3f1d14" stroke="#1f0d08" stroke-width="3"/>
          <polygon points="-24,-8 -4,-22 18,-10 6,8" fill="#e2e8f0" opacity="0.85" stroke="#38bdf8"/>
          <circle cx="28" cy="-4" r="5" fill="#84cc16" opacity="0.8"/>
          ${isUV ? `<text x="0" y="-36" text-anchor="middle" fill="#a3e635" font-size="10" font-weight="bold">UV：瓶身標記「HCl 標準液批號」</text>` : ''}
        </g>
      </svg>
    `;
  },

  // Case 6: Midnight Bullet Train VIP Cabin (GC-MS Volatile Gas)
  sceneTrainSVG(mode = 'normal') {
    const isUV = mode === 'uv';
    const isLum = mode === 'luminol';
    return `
      <svg viewBox="0 0 960 540" class="w-full h-full block" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="cabinWall" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#0f172a"/>
            <stop offset="100%" stop-color="#1e293b"/>
          </linearGradient>
        </defs>
        <rect width="960" height="540" fill="url(#cabinWall)"/>
        <!-- Panoramic Bullet Train Window with streaking night lights -->
        <rect x="110" y="105" width="740" height="190" rx="22" fill="#040814" stroke="#475569" stroke-width="6"/>
        <g stroke="#38bdf8" stroke-width="2" opacity="0.55">
          <line x1="140" y1="165" x2="360" y2="165"/><line x1="480" y1="210" x2="810" y2="210"/>
        </g>
        <g stroke="#f43f5e" stroke-width="2.5" opacity="0.6">
          <line x1="220" y1="245" x2="540" y2="245"/><line x1="600" y1="150" x2="820" y2="150"/>
        </g>
        <!-- Overhead AC Vent (Center Top) -->
        <g transform="translate(480, 48)">
          <rect x="-110" y="-18" width="220" height="36" rx="6" fill="#090d16" stroke="#64748b" stroke-width="2"/>
          <line x1="-95" y1="-6" x2="95" y2="-6" stroke="#334155" stroke-width="3"/>
          <line x1="-95" y1="6" x2="95" y2="6" stroke="#334155" stroke-width="3"/>
          ${isUV ? `
            <path d="M-40 18 Q0 58 40 18" fill="none" stroke="#38bdf8" stroke-width="3" stroke-dasharray="5 3" class="animate-luminol"/>
            <text x="0" y="68" text-anchor="middle" fill="#7dd3fc" font-size="11" font-weight="bold">UV 365nm：出風口偵測到揮發性油霧殘留！</text>
          ` : ''}
        </g>
        <!-- VIP Leather Seat & Folding Table -->
        <rect x="140" y="340" width="240" height="170" rx="18" fill="#1e1b4b" stroke="#4338ca" stroke-width="3"/>
        <rect x="580" y="340" width="240" height="170" rx="18" fill="#1e1b4b" stroke="#4338ca" stroke-width="3"/>
        <rect x="380" y="365" width="200" height="18" rx="4" fill="#cbd5e1"/>
        <!-- Tampered Aroma Diffuser on Table -->
        <g transform="translate(480, 342)">
          <rect x="-18" y="-22" width="36" height="44" rx="8" fill="#334155" stroke="#38bdf8" stroke-width="2"/>
          <circle cx="0" cy="-4" r="6" fill="#10b981"/>
        </g>
        <!-- NOIR Express Ticket Stub on Left Seat -->
        <g transform="translate(260, 415) rotate(-12)">
          <rect x="-34" y="-18" width="68" height="36" rx="4" fill="#fef08a" stroke="#ca8a04" stroke-width="1.5"/>
          <text x="0" y="4" text-anchor="middle" fill="#0f172a" font-size="9" font-weight="900">SHINKANSEN</text>
        </g>
      </svg>
    `;
  },

  // Case 7: Biotech Reactor Control Room (Enzyme Kinetics Final Showdown)
  sceneControlRoomSVG(mode = 'normal') {
    const isUV = mode === 'uv';
    const isLum = mode === 'luminol';
    return `
      <svg viewBox="0 0 960 540" class="w-full h-full block" xmlns="http://www.w3.org/2000/svg">
        <rect width="960" height="540" fill="#050b16"/>
        <!-- Glowing Bio-Reactor Cylinders in Background -->
        <g opacity="${isLum ? '0.45' : '0.95'}">
          <rect x="95" y="65" width="120" height="275" rx="18" fill="#082f49" stroke="#38bdf8" stroke-width="3"/>
          <rect x="112" y="130" width="86" height="190" rx="10" fill="#0284c7" opacity="0.45"/>
          <rect x="745" y="65" width="120" height="275" rx="18" fill="#3b0714" stroke="#f43f5e" stroke-width="3"/>
          <rect x="762" y="130" width="86" height="190" rx="10" fill="#e11d48" opacity="0.45"/>
        </g>
        <!-- Giant Central Emergency Screen -->
        <g transform="translate(275, 55)">
          <rect width="410" height="215" rx="10" fill="#090d16" stroke="#f43f5e" stroke-width="3"/>
          <text x="205" y="55" text-anchor="middle" fill="#f43f5e" font-size="16" font-weight="900" font-family="monospace">ALERT // AChE INHIBITOR DETECTED</text>
          <text x="205" y="102" text-anchor="middle" fill="#fbbf24" font-size="32" font-weight="900" font-family="monospace">NOIR-OMEGA</text>
          <text x="205" y="148" text-anchor="middle" fill="#38bdf8" font-size="12" font-family="monospace">WATER SUPPLY BIO-FILTER STATUS: CRITICAL</text>
          <path d="M55 182 Q130 150 205 178 T355 172" fill="none" stroke="#10b981" stroke-width="2.5"/>
        </g>
        <!-- Control Console Desk -->
        <polygon points="80,355 880,355 940,540 20,540" fill="#0f172a" stroke="#334155" stroke-width="3"/>
        <!-- Dropped NOIR-00 Syringe on Console -->
        <g transform="translate(320, 430) rotate(-14)">
          <rect x="-44" y="-8" width="66" height="16" rx="3" fill="rgba(248,250,252,0.2)" stroke="#e2e8f0" stroke-width="2"/>
          <rect x="-32" y="-5" width="38" height="10" fill="#f43f5e" opacity="0.85"/>
          <line x1="22" y1="0" x2="54" y2="0" stroke="#cbd5e1" stroke-width="2.5"/>
        </g>
        <!-- UV Biochemical Formula Note on Right Console -->
        <g transform="translate(650, 425) rotate(8)">
          <rect x="-52" y="-32" width="104" height="64" rx="4" fill="#1e293b" stroke="${isUV ? '#38bdf8' : '#64748b'}" stroke-width="2"/>
          <text x="0" y="-4" text-anchor="middle" fill="${isUV ? '#7dd3fc' : '#64748b'}" font-size="10" font-family="monospace">Km' = Km(1+[I]/Ki)</text>
          <text x="0" y="16" text-anchor="middle" fill="${isUV ? '#34d399' : '#475569'}" font-size="9" font-weight="bold">${isUV ? 'UV：活性位點競爭公式！' : '（微弱字跡…）'}</text>
        </g>
      </svg>
    `;
  }
};
