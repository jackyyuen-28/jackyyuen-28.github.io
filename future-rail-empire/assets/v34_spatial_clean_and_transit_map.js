/* ==========================================================================
   V34 Spatial HUD Declutter + 5-Style World Metro Schematic & Station Nameplate Studio
   (Hong Kong MTR / Tokyo JR-Metro / Paris Métro-RER / London Underground / NYC Subway)
   assets/v34_spatial_clean_and_transit_map.js
   ========================================================================== */
(function () {
  if (window.__V34_STUDIO_LOADED) return;
  window.__V34_STUDIO_LOADED = true;

  /* ------------------------------------------------------------------------
     1. 5 WORLD METRO DESIGN SYSTEMS & BILINGUAL STATION DICTIONARY
     ------------------------------------------------------------------------ */
  const STYLES = {
    mtr: {
      id: 'mtr',
      label: '🇭🇰 香港 MTR',
      fullName: '香港港鐵 MTR 經典馬賽克設計',
      mapBg: '#ffffff',
      mapGrid: 'rgba(15, 23, 42, 0.04)',
      textColor: '#0f172a',
      subTextColor: '#475569',
      note: '參考港鐵經典色系馬賽克瓷磚牆、白底黑邊圓角站名牌、宋體中文配無襯線英文，以及 45°/90° 膠囊轉乘站圖示。',
      palette: ['#C8102E', '#0075C2', '#009E49', '#F7941D', '#7E3F98', '#0097A7', '#8D5B2B', '#E5007E']
    },
    tokyo: {
      id: 'tokyo',
      label: '🇯🇵 東京 JR／地鐵',
      fullName: '東京 JR 東日本／東京メトロ站名標',
      mapBg: '#f8fafc',
      mapGrid: 'rgba(15, 23, 42, 0.04)',
      textColor: '#111827',
      subTextColor: '#4b5563',
      note: '參考 JR 東日本與東京地下鐵站名標：純白琺瑯看板、上下雙色識別帶、四位數車站編號方框（如 JY 01）及左右鄰站方向箭頭。',
      palette: ['#80C241', '#FF9500', '#F62E36', '#009BBF', '#00A650', '#9B7CB6', '#B5B5AC', '#0079C2']
    },
    paris: {
      id: 'paris',
      label: '🇫🇷 巴黎地鐵／RER',
      fullName: '巴黎 RATP 琺瑯深藍站牌與白磚牆',
      mapBg: '#fcfaf5',
      mapGrid: 'rgba(0, 60, 166, 0.04)',
      textColor: '#002664',
      subTextColor: '#4b5563',
      note: '參考巴黎地鐵經典斜角白瓷磚牆（Carreau Métro）、深藍琺瑯白邊站名牌、Parisine 風格字體與圓形地鐵／方框 RER 路線徽章。',
      palette: ['#003CA6', '#FFCD00', '#00814F', '#CF009E', '#E3051C', '#62259D', '#FA9E0D', '#6ECA97']
    },
    london: {
      id: 'london',
      label: '🇬🇧 倫敦地鐵',
      fullName: '倫敦地鐵 TfL Roundel 與 Harry Beck 拓撲圖',
      mapBg: '#faf7f0',
      mapGrid: 'rgba(0, 25, 168, 0.035)',
      textColor: '#0019A8',
      subTextColor: '#374151',
      note: '參考 1933 年 Harry Beck 經典 45° 拓撲線圖（普通站短刻度、轉乘站白芯黑圈），以及經典紅圈藍橫條 TfL Roundel 站名牌。',
      palette: ['#DC241F', '#0019A8', '#00782A', '#FFD300', '#9B0056', '#0098D4', '#A0A5A9', '#E32017']
    },
    nyc: {
      id: 'nyc',
      label: '🇺🇸 紐約地鐵',
      fullName: '紐約地鐵 MTA Vignelli 黑底白線與圓徽',
      mapBg: '#111827',
      mapGrid: 'rgba(255, 255, 255, 0.05)',
      textColor: '#f8fafc',
      subTextColor: '#94a3b8',
      note: '參考 Massimo Vignelli 經典 MTA 視覺系統：深黑琺瑯看板、上方俐落白橫線、左對齊 Helvetica 白字，以及高飽和度圓形字母／數字路線徽章。',
      palette: ['#0039A6', '#EE352E', '#00933C', '#FF6319', '#FCCC0A', '#B933AD', '#6CBE45', '#996633']
    }
  };

  // Curated English / Kana lookup for major cities (fallback auto-romanizes gracefully)
  const CITY_EN = {
    '香港': ['Hong Kong West Kowloon', 'ホンコン'],
    '深圳': ['Shenzhen North', 'シンセン'],
    '廣州': ['Guangzhou South', 'コウシュウ'],
    '澳門': ['Macau', 'マカオ'],
    '珠海': ['Zhuhai', 'シュカイ'],
    '東莞': ['Dongguan', 'トウカン'],
    '佛山': ['Foshan', 'ブツザン'],
    '上海': ['Shanghai Hongqiao', 'シャンハイ'],
    '北京': ['Beijing South', 'ペキン'],
    '台北': ['Taipei Main', 'タイペイ'],
    '東京': ['Tokyo', 'とうきょう'],
    '大阪': ['Shin-Osaka', 'しんおおさか'],
    '京都': ['Kyoto', 'きょうと'],
    '名古屋': ['Nagoya', 'なごや'],
    '福岡': ['Hakata', 'はかた'],
    '札幌': ['Sapporo', 'さっぽろ'],
    '首爾': ['Seoul Station', 'ソウル'],
    '釜山': ['Busan', 'プサン'],
    '新加坡': ['Singapore Jurong', 'シンガポール'],
    '曼谷': ['Bangkok Bang Sue', 'バンコク'],
    '巴黎': ['Paris Gare de Lyon', 'パリ'],
    '倫敦': ['London St Pancras', 'ロンドン'],
    '法蘭克福': ['Frankfurt Hbf', 'フランクフルト'],
    '柏林': ['Berlin Hbf', 'ベルリン'],
    '蘇黎世': ['Zürich HB', 'チューリッヒ'],
    '米蘭': ['Milano Centrale', 'ミラノ'],
    '羅馬': ['Roma Termini', 'ローマ'],
    '馬德里': ['Madrid Atocha', 'マドリード'],
    '阿姆斯特丹': ['Amsterdam Centraal', 'アムステルダム'],
    '布魯塞爾': ['Bruxelles-Midi', 'ブリュッセル'],
    '維也納': ['Wien Hbf', 'ウィーン'],
    '紐約': ['New York Penn', 'ニューヨーク'],
    '波士頓': ['Boston South', 'ボストン'],
    '華盛頓': ['Washington Union', 'ワシントン'],
    '洛杉磯': ['Los Angeles Union', 'ロサンゼルス'],
    '三藩市': ['San Francisco Transbay', 'サンフランシスコ'],
    '芝加哥': ['Chicago Union', 'シカゴ'],
    '多倫多': ['Toronto Union', 'トロント'],
    '杜拜': ['Dubai Al Maktoum', 'ドバイ'],
    '雪梨': ['Sydney Central', 'シドニー'],
    '墨爾本': ['Melbourne Southern Cross', 'メルボルン']
  };

  function getStationNames(name) {
    const clean = String(name || '中央站').replace(/站$/, '');
    if (CITY_EN[clean]) return { zh: clean, en: CITY_EN[clean][0], kana: CITY_EN[clean][1] };
    // Try partial match
    for (const k of Object.keys(CITY_EN)) {
      if (clean.includes(k)) return { zh: clean, en: CITY_EN[k][0], kana: CITY_EN[k][1] };
    }
    return { zh: clean, en: clean + ' Central', kana: 'セントラル' };
  }

  function hashStr(s) {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return Math.abs(h);
  }

  /* ------------------------------------------------------------------------
     2. DEMO SHOWCASE NETWORK (Used when player has <2 built stations or toggles Showcase)
     ------------------------------------------------------------------------ */
  const DEMO_NETWORK = {
    lines: [
      { id: 'L1', code: 'G1', nyc: '1', paris: '1', name: '粵港澳幹線', color: '#C8102E', stops: ['hk', 'sz', 'gz', 'sh', 'bj'] },
      { id: 'L2', code: 'JY', nyc: 'A', paris: '14', name: '東海道・歐亞幹線', color: '#0075C2', stops: ['sh', 'tyo', 'kyo', 'osa'] },
      { id: 'L3', code: 'ER', nyc: 'N', paris: 'A', name: '歐洲之星幹線', color: '#009E49', stops: ['lon', 'par', 'zur', 'mil'] },
      { id: 'L4', code: 'AM', nyc: '4', paris: '4', name: '大西洋走廊', color: '#F7941D', stops: ['bos', 'nyc', 'was', 'lon'] }
    ],
    stations: [
      { id: 'hk', name: '香港', gx: 1, gy: 4 },
      { id: 'sz', name: '深圳', gx: 2, gy: 4 },
      { id: 'gz', name: '廣州', gx: 3, gy: 3 },
      { id: 'sh', name: '上海', gx: 5, gy: 3 },
      { id: 'bj', name: '北京', gx: 5, gy: 1 },
      { id: 'tyo', name: '東京', gx: 7, gy: 2 },
      { id: 'kyo', name: '京都', gx: 7, gy: 3.5 },
      { id: 'osa', name: '大阪', gx: 7, gy: 4.8 },
      { id: 'lon', name: '倫敦', gx: 3, gy: 1.5 },
      { id: 'par', name: '巴黎', gx: 3.8, gy: 2.2 },
      { id: 'zur', name: '蘇黎世', gx: 4.8, gy: 2.2 },
      { id: 'mil', name: '米蘭', gx: 5.8, gy: 4.4 },
      { id: 'bos', name: '波士頓', gx: 1.2, gy: 1 },
      { id: 'nyc', name: '紐約', gx: 1.2, gy: 2.2 },
      { id: 'was', name: '華盛頓', gx: 2, gy: 2.8 }
    ]
  };

  /* ------------------------------------------------------------------------
     3. EXTRACT LIVE NETWORK FROM GAME STATE (or Fallback to Showcase)
     ------------------------------------------------------------------------ */
  function getGameState() {
    try {
      return window.__RAIL_API && window.__RAIL_API.getState ? window.__RAIL_API.getState() : null;
    } catch (e) {
      return null;
    }
  }

  function buildNetworkData(mode) {
    const st = getGameState();
    if (mode === 'demo' || !st || !Array.isArray(st.cities) || !st.cities.length) {
      return { source: 'demo', ...DEMO_NETWORK };
    }

    // Collect stations that are either built, on a line, or connected by a track
    const cityMap = new Map();
    st.cities.forEach(c => cityMap.set(c.id, c));

    const usedIds = new Set();
    const linesOut = [];
    const defaultColors = ['#C8102E', '#0075C2', '#009E49', '#F7941D', '#7E3F98', '#0097A7', '#E5007E', '#8D5B2B'];
    const nycBullets = ['1', 'A', '4', 'N', 'E', '7', 'F', 'Q', 'B', 'D'];

    if (Array.isArray(st.lines) && st.lines.length) {
      st.lines.forEach((ln, idx) => {
        const stops = (ln.stops || []).filter(id => cityMap.has(id));
        if (stops.length >= 2) {
          stops.forEach(id => usedIds.add(id));
          linesOut.push({
            id: ln.id || `L${idx + 1}`,
            code: (ln.code || ln.name || `L${idx + 1}`).slice(0, 3).toUpperCase(),
            nyc: nycBullets[idx % nycBullets.length],
            paris: String(idx + 1),
            name: ln.name || `幹線 ${idx + 1}`,
            color: ln.color || defaultColors[idx % defaultColors.length],
            stops
          });
        }
      });
    }

    // Also include tracks not yet assigned to a line
    if (Array.isArray(st.tracks) && st.tracks.length && linesOut.length === 0) {
      const pairStops = [];
      st.tracks.forEach((tr, idx) => {
        const a = tr.from || tr.a, b = tr.to || tr.b;
        if (cityMap.has(a) && cityMap.has(b)) {
          usedIds.add(a); usedIds.add(b);
          pairStops.push({
            id: `T${idx + 1}`,
            code: `T${idx + 1}`,
            nyc: nycBullets[idx % nycBullets.length],
            paris: String(idx + 1),
            name: `${cityMap.get(a).name}—${cityMap.get(b).name}`,
            color: defaultColors[idx % defaultColors.length],
            stops: [a, b]
          });
        }
      });
      linesOut.push(...pairStops);
    }

    if (usedIds.size < 2) {
      return { source: 'demo', ...DEMO_NETWORK, liveEmpty: true };
    }

    // Normalize lat/lng of active stations onto a clean 8 x 5 schematic grid
    const activeCities = Array.from(usedIds).map(id => cityMap.get(id)).filter(Boolean);
    let minLng = Infinity, maxLng = -Infinity, minLat = Infinity, maxLat = -Infinity;
    activeCities.forEach(c => {
      if (c.lng < minLng) minLng = c.lng;
      if (c.lng > maxLng) maxLng = c.lng;
      if (c.lat < minLat) minLat = c.lat;
      if (c.lat > maxLat) maxLat = c.lat;
    });
    const spanLng = Math.max(0.5, maxLng - minLng);
    const spanLat = Math.max(0.5, maxLat - minLat);

    const stations = activeCities.map(c => {
      const gx = 0.8 + ((c.lng - minLng) / spanLng) * 6.4;
      const gy = 0.8 + (1 - (c.lat - minLat) / spanLat) * 4.0;
      return { id: c.id, name: c.name, gx, gy };
    });

    return { source: 'live', lines: linesOut, stations };
  }

  /* ------------------------------------------------------------------------
     4. SPATIAL HUD DECLUTTER ENGINE (Clean Top Dock + Single Bottom-Left Pill)
     ------------------------------------------------------------------------ */
  const TUCK_IDS = [
    { id: 'v16-hdr-portal-btn', label: '🎫 官方訂票與追蹤', tag: '入口' },
    { id: 'v22-hdr-cabin-btn', label: '🪟 車廂實景影院', tag: '體驗' },
    { id: 'v23-hdr-rd-btn', label: '🧪 科技研發中心', tag: '研發' },
    { id: 'v23-hdr-air-btn', label: '✈️ 航空客流對決', tag: '市場' },
    { id: 'v24-hdr-mag-btn', label: '📰 月刊與總圖鑑', tag: '圖鑑' },
    { id: 'v24-hdr-soc-btn', label: '💬 鐵道社群動態', tag: '社群' },
    { id: 'v30-passport-btn', label: '🛂 鐵道護照與車票', tag: '收藏' },
    { id: 'v25-perf-toggle', label: '🚀 極致順滑 V32 切換', tag: '效能' }
  ];

  function setupCleanSpatialHUD() {
    document.body.classList.add('v34-clean-ui', 'v34-filter-collapsed');

    // 1. Mount Top Dock Primary Button ("🗺️ 地鐵路線圖") + "🧰 更多系統 ▾" Dropdown
    const dockLeft = document.getElementById('v25-dock-left');
    const dockRight = document.getElementById('v25-dock-right');
    if (dockLeft && !document.getElementById('v34-hdr-metro-btn')) {
      const metroBtn = document.createElement('button');
      metroBtn.id = 'v34-hdr-metro-btn';
      metroBtn.type = 'button';
      metroBtn.textContent = '🗺️ 地鐵路線圖與站牌';
      metroBtn.title = '開啟五大世界地鐵風格路線圖與車站名牌設計工坊 (V34)';
      metroBtn.addEventListener('click', () => openTransitStudio());
      dockLeft.prepend(metroBtn);
    }

    if (dockRight && !document.getElementById('v34-more-wrap')) {
      const wrap = document.createElement('div');
      wrap.id = 'v34-more-wrap';
      wrap.innerHTML = `
        <button id="v34-more-btn" type="button" title="展開所有次要功能視窗">🧰 更多系統 ▾</button>
        <div id="v34-more-menu" role="menu"></div>
      `;
      dockRight.appendChild(wrap);

      const moreBtn = wrap.querySelector('#v34-more-btn');
      const moreMenu = wrap.querySelector('#v34-more-menu');

      moreBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        rebuildMoreMenu(moreMenu);
        moreMenu.classList.toggle('open');
      });
      document.addEventListener('click', () => moreMenu.classList.remove('open'));
    }

    // Tuck noisy secondary top-dock buttons into the dropdown
    tuckSecondaryDockButtons();

    // 2. Mount Ultra-Compact Single Bottom-Left Utility Pill (#v34-mini-dock)
    if (!document.getElementById('v34-mini-dock')) {
      const pill = document.createElement('div');
      pill.id = 'v34-mini-dock';
      pill.innerHTML = `
        <button class="v34-mini-btn" id="v34-m-zin" title="放大地圖">＋</button>
        <button class="v34-mini-btn" id="v34-m-zout" title="縮小地圖">－</button>
        <button class="v34-mini-btn" id="v34-m-all" title="顯示全圖">全圖</button>
        <span class="v34-mini-sep"></span>
        <button class="v34-mini-btn" id="v34-m-radio" title="開關鐵道音樂電台">🎵</button>
        <button class="v34-mini-btn" id="v34-m-pip" title="開關即時駕駛室 PiP">🪟</button>
        <button class="v34-mini-btn" id="v34-m-filter" title="開關路線篩選列">🔍</button>
        <span class="v34-mini-sep"></span>
        <button class="v34-mini-btn" id="v34-m-metro" title="開啟純淨地鐵路線圖與站牌工坊">🗺️ 路線圖</button>
      `;
      document.body.appendChild(pill);

      pill.querySelector('#v34-m-zin').addEventListener('click', () => {
        const b = document.getElementById('btn-zoom-in'); if (b) b.click();
      });
      pill.querySelector('#v34-m-zout').addEventListener('click', () => {
        const b = document.getElementById('btn-zoom-out'); if (b) b.click();
      });
      pill.querySelector('#v34-m-all').addEventListener('click', () => {
        const b = document.getElementById('btn-view-all'); if (b) b.click();
      });

      pill.querySelector('#v34-m-radio').addEventListener('click', (e) => {
        const w = document.getElementById('v19-radio-widget');
        if (!w) return;
        const willOpen = w.classList.contains('minimized');
        w.classList.toggle('minimized', !willOpen);
        e.currentTarget.classList.toggle('active', willOpen);
      });

      pill.querySelector('#v34-m-pip').addEventListener('click', (e) => {
        const p = document.getElementById('v8-cab-pip');
        if (!p) return;
        const willOpen = p.classList.contains('v8-pip-mini');
        p.classList.toggle('v8-pip-mini', !willOpen);
        e.currentTarget.classList.toggle('active', willOpen);
      });

      pill.querySelector('#v34-m-filter').addEventListener('click', (e) => {
        const collapsed = document.body.classList.toggle('v34-filter-collapsed');
        e.currentTarget.classList.toggle('active', !collapsed);
      });

      pill.querySelector('#v34-m-metro').addEventListener('click', () => openTransitStudio());
    }

    // 3. Auto-hide permanent map hint bar on first map interaction so map breathes
    const mc = document.getElementById('map-canvas');
    if (mc && !mc._v34PromptWired) {
      mc._v34PromptWired = true;
      mc.addEventListener('pointerdown', () => {
        document.body.classList.add('v34-prompt-hidden');
      }, { once: true, passive: true });
    }
    setTimeout(() => {
      document.body.classList.add('v34-prompt-hidden');
    }, 8000);

    // 4. Auto-fade V30 chronicle toast after 9 seconds so it never camps over the map
    setTimeout(() => {
      const t = document.getElementById('v30-chronicle-toast');
      if (t && t.classList.contains('show')) t.classList.remove('show');
    }, 9000);
  }

  function tuckSecondaryDockButtons() {
    TUCK_IDS.forEach(item => {
      const el = document.getElementById(item.id);
      if (el) el.classList.add('v34-tucked-btn');
    });
  }

  function rebuildMoreMenu(menuEl) {
    menuEl.innerHTML = '';
    TUCK_IDS.forEach(item => {
      const orig = document.getElementById(item.id);
      if (!orig) return;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'v34-menu-item';
      const dynamicLabel = item.id === 'v25-perf-toggle' ? (orig.textContent.trim() || item.label) : item.label;
      btn.innerHTML = `<span>${dynamicLabel}</span><span class="v34-menu-tag">${item.tag}</span>`;
      btn.addEventListener('click', () => {
        menuEl.classList.remove('open');
        orig.click();
      });
      menuEl.appendChild(btn);
    });
  }

  /* ------------------------------------------------------------------------
     5. SCHEMATIC TRANSIT MAP (SVG) RENDERER — 5 WORLD METRO STYLES
     ------------------------------------------------------------------------ */
  let currentStyle = 'mtr';
  let currentSourceMode = 'auto'; // 'auto' | 'demo'
  let activeNetwork = null;
  let selectedStationId = null;
  let customColorOverride = null;

  function renderSchematicSVG(net, styleId) {
    const style = STYLES[styleId] || STYLES.mtr;
    const W = 760, H = 520;
    const padX = 76, padY = 64;
    const stMap = new Map();

    // Map gx (0..8), gy (0..5.5) -> SVG coordinates
    net.stations.forEach(s => {
      const x = padX + (s.gx / 8) * (W - padX * 2);
      const y = padY + (s.gy / 5.4) * (H - padY * 2);
      stMap.set(s.id, { ...s, x: Math.round(x), y: Math.round(y), lines: [] });
    });

    net.lines.forEach(ln => {
      ln.stops.forEach(sid => {
        const s = stMap.get(sid);
        if (s) s.lines.push(ln);
      });
    });

    // Helper: octilinear 45-degree metro elbow path between two points
    function metroPath(a, b) {
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const adx = Math.abs(dx), ady = Math.abs(dy);
      if (adx < 6 || ady < 6 || Math.abs(adx - ady) < 10) {
        return `M ${a.x} ${a.y} L ${b.x} ${b.y}`;
      }
      const diag = Math.min(adx, ady);
      const sx = dx >= 0 ? 1 : -1;
      const sy = dy >= 0 ? 1 : -1;
      const mx = a.x + sx * diag;
      const my = a.y + sy * diag;
      return `M ${a.x} ${a.y} L ${mx} ${my} L ${b.x} ${b.y}`;
    }

    let svg = `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${style.fullName}">`;

    // Subtle style-specific backdrop watermark / river
    svg += `<rect x="0" y="0" width="${W}" height="${H}" fill="${style.mapBg}" rx="10" />`;
    if (styleId === 'london' || styleId === 'paris') {
      const riverCol = styleId === 'london' ? '#cde7f5' : '#d6eaf8';
      svg += `<path d="M -20 ${H * 0.66} Q ${W * 0.28} ${H * 0.56}, ${W * 0.52} ${H * 0.68} T ${W + 20} ${H * 0.60}" fill="none" stroke="${riverCol}" stroke-width="22" stroke-linecap="round" opacity="0.7" />`;
    }
    if (styleId === 'mtr') {
      // Victoria Harbour water band hint
      svg += `<path d="M -20 ${H * 0.72} Q ${W * 0.45} ${H * 0.64}, ${W + 20} ${H * 0.70}" fill="none" stroke="#dbeafe" stroke-width="26" opacity="0.65" />`;
    }

    // Subtle engineering grid
    for (let gx = 60; gx < W; gx += 60) {
      svg += `<line x1="${gx}" y1="0" x2="${gx}" y2="${H}" stroke="${style.mapGrid}" stroke-width="1" />`;
    }
    for (let gy = 60; gy < H; gy += 60) {
      svg += `<line x1="0" y1="${gy}" x2="${W}" y2="${gy}" stroke="${style.mapGrid}" stroke-width="1" />`;
    }

    // Draw Transit Lines
    const strokeW = styleId === 'nyc' ? 7 : styleId === 'london' ? 6.5 : 7.5;
    net.lines.forEach((ln, li) => {
      const col = ln.color || style.palette[li % style.palette.length];
      for (let i = 0; i < ln.stops.length - 1; i++) {
        const a = stMap.get(ln.stops[i]);
        const b = stMap.get(ln.stops[i + 1]);
        if (!a || !b) continue;
        const d = metroPath(a, b);
        if (styleId === 'tokyo') {
          svg += `<path d="${d}" fill="none" stroke="#ffffff" stroke-width="${strokeW + 3}" stroke-linecap="round" stroke-linejoin="round" />`;
        }
        svg += `<path d="${d}" fill="none" stroke="${col}" stroke-width="${strokeW}" stroke-linecap="round" stroke-linejoin="round" />`;
      }
      // Line terminus badge (Paris / NYC / Tokyo)
      const firstSt = stMap.get(ln.stops[0]);
      if (firstSt) {
        const bx = Math.max(24, firstSt.x - 24);
        const by = Math.max(24, firstSt.y - 22);
        const badgeText = styleId === 'nyc' ? (ln.nyc || 'A') : styleId === 'paris' ? (ln.paris || '1') : (ln.code || `L${li + 1}`);
        const badgeFg = col === '#FFD300' || col === '#FCCC0A' || col === '#FFCD00' ? '#0f172a' : '#ffffff';
        svg += `<g transform="translate(${bx},${by})">`;
        if (styleId === 'tokyo') {
          svg += `<rect x="-13" y="-10" width="26" height="20" rx="5" fill="${col}" stroke="#fff" stroke-width="1.5"/>`;
        } else {
          svg += `<circle cx="0" cy="0" r="11" fill="${col}" stroke="${style.mapBg}" stroke-width="1.5"/>`;
        }
        svg += `<text x="0" y="3.5" text-anchor="middle" font-size="9.5" font-weight="800" fill="${badgeFg}" font-family="Inter,Helvetica,sans-serif">${badgeText}</text></g>`;
      }
    });

    // Draw Stations (Clickable!)
    stMap.forEach((s, sid) => {
      const isInterchange = s.lines.length >= 2;
      const isSelected = sid === selectedStationId;
      const primaryColor = (s.lines[0] && s.lines[0].color) ? s.lines[0].color : style.palette[0];
      const names = getStationNames(s.name);

      svg += `<g class="v34-station-node" data-station-id="${sid}" transform="translate(${s.x},${s.y})">`;

      if (isSelected) {
        svg += `<circle cx="0" cy="0" r="17" fill="none" stroke="#38bdf8" stroke-width="2.5" stroke-dasharray="4 3" />`;
      }

      if (styleId === 'mtr') {
        if (isInterchange) {
          svg += `<rect x="-11" y="-6.5" width="22" height="13" rx="6.5" fill="#ffffff" stroke="#0f172a" stroke-width="2.6" />`;
        } else {
          svg += `<circle cx="0" cy="0" r="6" fill="#ffffff" stroke="${primaryColor}" stroke-width="3" />`;
        }
      } else if (styleId === 'tokyo') {
        svg += `<rect x="-10" y="-7" width="20" height="14" rx="4" fill="#ffffff" stroke="${primaryColor}" stroke-width="2.6" />`;
        svg += `<circle cx="0" cy="0" r="2.5" fill="${primaryColor}" />`;
      } else if (styleId === 'paris') {
        svg += `<circle cx="0" cy="0" r="${isInterchange ? 8 : 5.5}" fill="#ffffff" stroke="${isInterchange ? '#003CA6' : primaryColor}" stroke-width="2.8" />`;
      } else if (styleId === 'london') {
        if (isInterchange) {
          svg += `<circle cx="0" cy="0" r="7.5" fill="#ffffff" stroke="#111827" stroke-width="2.8" />`;
        } else {
          svg += `<line x1="0" y1="-7" x2="0" y2="7" stroke="${primaryColor}" stroke-width="4" stroke-linecap="round" />`;
          svg += `<circle cx="0" cy="0" r="3" fill="${primaryColor}" />`;
        }
      } else {
        // NYC Subway
        svg += `<circle cx="0" cy="0" r="${isInterchange ? 8 : 5.5}" fill="#ffffff" stroke="#000000" stroke-width="2.5" />`;
        if (isInterchange) {
          svg += `<circle cx="0" cy="0" r="3" fill="#000000" />`;
        }
      }

      // Crisp bilingual station label
      const ly = s.y > H - 90 ? -15 : 22;
      svg += `<text x="0" y="${ly}" text-anchor="middle" font-size="12" font-weight="800" fill="${style.textColor}" font-family="'Noto Sans TC',Inter,sans-serif">${names.zh}</text>`;
      svg += `<text x="0" y="${ly + 12}" text-anchor="middle" font-size="8.5" font-weight="600" fill="${style.subTextColor}" font-family="Inter,Helvetica,sans-serif">${names.en.split(' ')[0]}</text>`;
      svg += `</g>`;
    });

    // Bottom-right Style Legend Stamp
    svg += `<g transform="translate(${W - 14}, ${H - 12})">`;
    svg += `<text x="0" y="0" text-anchor="end" font-size="10" font-weight="700" fill="${style.subTextColor}" opacity="0.85">${style.fullName} · 點擊任意車站生成名牌</text>`;
    svg += `</g>`;

    svg += `</svg>`;
    return svg;
  }

  /* ------------------------------------------------------------------------
     6. HIGH-RES (1200 x 520) STATION NAMEPLATE DESIGNER (5 AUTHENTIC STYLES)
     ------------------------------------------------------------------------ */
  function getAdjacentStations(net, stationId) {
    const prev = [], next = [];
    const stById = new Map(net.stations.map(s => [s.id, s]));
    net.lines.forEach(ln => {
      const idx = ln.stops.indexOf(stationId);
      if (idx === -1) return;
      if (idx > 0 && stById.has(ln.stops[idx - 1])) prev.push(stById.get(ln.stops[idx - 1]).name);
      if (idx < ln.stops.length - 1 && stById.has(ln.stops[idx + 1])) next.push(stById.get(ln.stops[idx + 1]).name);
    });
    return {
      prev: prev[0] || '上一樞紐',
      next: next[0] || '下一樞紐'
    };
  }

  function renderNameplateCanvas(canvas, station, net, styleId, colorHex) {
    const W = 1200, H = 520;
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    const style = STYLES[styleId] || STYLES.mtr;
    const names = getStationNames(station.name);
    const connectedLines = net.lines.filter(ln => ln.stops.includes(station.id));
    const adj = getAdjacentStations(net, station.id);
    const seed = hashStr(station.id + station.name);
    const sigColor = colorHex || (connectedLines[0] && connectedLines[0].color) || style.palette[seed % style.palette.length];

    ctx.clearRect(0, 0, W, H);

    if (styleId === 'mtr') {
      // === 1. HONG KONG MTR MOSAIC TILE WALL + CALLIGRAPHY PILL ===
      ctx.fillStyle = sigColor;
      ctx.fillRect(0, 0, W, H);

      // Authentic MTR ceramic mosaic tile grid with subtle tonal variation
      const tile = 26;
      for (let y = 0; y < H; y += tile) {
        for (let x = 0; x < W; x += tile) {
          const v = ((x * 37 + y * 17 + seed) % 11) - 5;
          ctx.fillStyle = v > 0 ? `rgba(255,255,255,${v * 0.018})` : `rgba(0,0,0,${-v * 0.022})`;
          ctx.fillRect(x + 1, y + 1, tile - 2, tile - 2);
          ctx.strokeStyle = 'rgba(0,0,0,0.16)';
          ctx.lineWidth = 1;
          ctx.strokeRect(x, y, tile, tile);
        }
      }

      // Top & bottom subtle architectural rail trim
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.fillRect(0, 0, W, 18);
      ctx.fillRect(0, H - 18, W, 18);

      // Iconic MTR white rounded station pill
      const pw = 660, ph = 240, px = (W - pw) / 2, py = 108;
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.35)';
      ctx.shadowBlur = 24;
      ctx.shadowOffsetY = 8;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.roundRect(px, py, pw, ph, 120);
      ctx.fill();
      ctx.restore();

      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.roundRect(px + 10, py + 10, pw - 20, ph - 20, 110);
      ctx.stroke();

      // MTR Calligraphy-style Chinese + clean English
      ctx.fillStyle = '#0f172a';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '800 94px "Songti TC","Noto Serif TC","PMingLiU",serif';
      ctx.fillText(names.zh, W / 2, py + 94);
      ctx.font = '700 34px "Myriad Pro","Inter","Helvetica Neue",sans-serif';
      ctx.fillStyle = '#1e293b';
      ctx.fillText(names.en, W / 2, py + 178);

      // Bottom MTR Direction & Line Strip
      ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
      ctx.beginPath();
      ctx.roundRect(140, 390, W - 280, 74, 37);
      ctx.fill();

      ctx.fillStyle = '#f8fafc';
      ctx.font = '700 22px "Noto Sans TC",Inter,sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`◀ 往 ${adj.prev}`, 182, 428);
      ctx.textAlign = 'right';
      ctx.fillText(`往 ${adj.next} ▶`, W - 182, 428);

      // Center line badges
      const linesToShow = connectedLines.length ? connectedLines : [{ name: '高鐵幹線', color: sigColor }];
      const startX = W / 2 - ((linesToShow.length - 1) * 44) / 2;
      linesToShow.slice(0, 4).forEach((ln, i) => {
        ctx.fillStyle = ln.color || sigColor;
        ctx.beginPath();
        ctx.arc(startX + i * 44, 427, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.5;
        ctx.stroke();
      });

    } else if (styleId === 'tokyo') {
      // === 2. TOKYO JR EAST / TOKYO METRO PLATFORM BOARD ===
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, W, H);

      // Subtle brushed metallic frame
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 14;
      ctx.strokeRect(7, 7, W - 14, H - 14);

      // JR Dual-tone horizontal stripe across lower middle
      ctx.fillStyle = sigColor;
      ctx.fillRect(28, 326, W - 56, 38);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(28, 364, W - 56, 12);

      // Official Station Numbering Square Badge (e.g., JY 08)
      const stNum = String((seed % 28) + 1).padStart(2, '0');
      const code = (connectedLines[0] && connectedLines[0].code) ? connectedLines[0].code.slice(0, 2) : 'JY';
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = sigColor;
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.roundRect(145, 92, 118, 126, 16);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = sigColor;
      ctx.fillRect(150, 97, 108, 42);
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '900 26px Inter,Helvetica,sans-serif';
      ctx.fillText(code, 204, 119);
      ctx.fillStyle = '#0f172a';
      ctx.font = '900 50px Inter,Helvetica,sans-serif';
      ctx.fillText(stNum, 204, 178);

      // Main Station Name (Kanji + Kana + Romaji)
      ctx.fillStyle = '#0f172a';
      ctx.textAlign = 'center';
      ctx.font = '800 104px "Noto Sans JP","Noto Sans TC",sans-serif';
      ctx.fillText(names.zh, W / 2 + 44, 144);
      ctx.font = '700 30px "Noto Sans JP","Noto Sans TC",sans-serif';
      ctx.fillStyle = '#334155';
      ctx.fillText(names.kana, W / 2 + 44, 232);
      ctx.font = '700 32px Inter,Helvetica,sans-serif';
      ctx.fillStyle = '#0f172a';
      ctx.fillText(names.en, W / 2 + 44, 282);

      // Adjacent stations with directional arrows in bottom strip
      ctx.fillStyle = '#0f172a';
      ctx.font = '700 32px "Noto Sans TC",sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`◀  ${adj.prev}`, 68, 436);
      ctx.textAlign = 'right';
      ctx.fillText(`${adj.next}  ▶`, W - 68, 436);
      ctx.textAlign = 'center';
      ctx.font = '600 18px Inter,sans-serif';
      ctx.fillStyle = '#64748b';
      ctx.fillText('EURASIA HIGH-SPEED RAIL · PLATFORM 1-2', W / 2, 438);

    } else if (styleId === 'paris') {
      // === 3. PARIS MÉTRO / RER BEVELED WHITE TILES + DEEP BLUE ENAMEL PLAQUE ===
      ctx.fillStyle = '#f1f5f9';
      ctx.fillRect(0, 0, W, H);

      // Authentic Parisian chamfered brick-bond white subway tiles (Carreau Métro)
      const tw = 96, th = 44;
      for (let row = 0; row * th < H + th; row++) {
        const offset = (row % 2) * (tw / 2);
        for (let x = -tw; x < W + tw; x += tw) {
          const rx = x + offset, ry = row * th;
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(rx + 2, ry + 2, tw - 4, th - 4);
          ctx.strokeStyle = '#cbd5e1';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(rx + 1, ry + 1, tw - 2, th - 2);
          ctx.strokeStyle = '#e2e8f0';
          ctx.strokeRect(rx + 6, ry + 5, tw - 12, th - 10);
        }
      }

      // Deep Parisian Cobalt Enamel Plaque (#003CA6) with white double rim
      const px = 110, py = 74, pw = W - 220, ph = 372;
      ctx.save();
      ctx.shadowColor = 'rgba(15, 23, 42, 0.35)';
      ctx.shadowBlur = 24;
      ctx.shadowOffsetY = 10;
      ctx.fillStyle = '#003CA6';
      ctx.beginPath();
      ctx.roundRect(px, py, pw, ph, 14);
      ctx.fill();
      ctx.restore();

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.roundRect(px + 18, py + 18, pw - 36, ph - 36, 8);
      ctx.stroke();

      // Header "MÉTROPOLITAIN · RER"
      ctx.fillStyle = 'rgba(255,255,255,0.82)';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '700 20px "Inter","Helvetica Neue",sans-serif';
      ctx.fillText('M É T R O P O L I T A I N  ·  R E R', W / 2, py + 58);

      // Main Station Name in bold Parisine-inspired white
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 84px "Inter","Noto Sans TC",sans-serif';
      ctx.fillText(names.zh, W / 2, py + 158);
      ctx.font = '700 34px "Inter","Helvetica Neue",sans-serif';
      ctx.fillStyle = '#dbeafe';
      ctx.fillText(names.en, W / 2, py + 232);

      // Circular Métro + Rounded-square RER Badges
      const badges = connectedLines.length ? connectedLines : [{ paris: '1', color: '#FFCD00' }, { paris: 'A', color: '#E3051C' }];
      const bx0 = W / 2 - ((badges.length - 1) * 76) / 2;
      badges.slice(0, 5).forEach((ln, i) => {
        const bx = bx0 + i * 76, by = py + 312;
        const col = ln.color || style.palette[i % style.palette.length];
        const txt = ln.paris || String(i + 1);
        const fg = (col === '#FFCD00' || col === '#FFD300' || col === '#FCCC0A') ? '#0f172a' : '#ffffff';
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(bx, by, 26, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.fillStyle = fg;
        ctx.font = '900 24px Inter,sans-serif';
        ctx.fillText(txt, bx, by + 2);
      });

    } else if (styleId === 'london') {
      // === 4. LONDON UNDERGROUND TfL ROUNDEL ON CERAMIC TILE WALL ===
      ctx.fillStyle = '#f8f5ee';
      ctx.fillRect(0, 0, W, H);

      // Cream ceramic subway tiles
      const tile = 44;
      for (let y = 0; y < H; y += tile) {
        for (let x = 0; x < W; x += tile) {
          ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
          ctx.lineWidth = 1;
          ctx.strokeRect(x, y, tile, tile);
        }
      }

      // Line color frieze stripe across bottom
      ctx.fillStyle = sigColor;
      ctx.fillRect(0, H - 56, W, 56);
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '700 22px "Inter","Gill Sans",sans-serif';
      ctx.fillText(`◀ ${adj.prev.toUpperCase()}    ·    UNDERGROUND    ·    ${adj.next.toUpperCase()} ▶`, W / 2, H - 28);

      // Authentic TfL Roundel (Vivid Red Ring + Deep Blue Bar)
      const cx = W / 2, cy = 228, r = 152;
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.22)';
      ctx.shadowBlur = 18;
      ctx.shadowOffsetY = 6;
      ctx.strokeStyle = '#DC241F';
      ctx.lineWidth = 54;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();

      // Deep Blue Horizontal Bar
      const barW = 760, barH = 112;
      ctx.fillStyle = '#0019A8';
      ctx.beginPath();
      ctx.roundRect(cx - barW / 2, cy - barH / 2, barW, barH, 6);
      ctx.fill();
      ctx.restore();

      // Uppercase Johnston-inspired White Station Name centered inside Blue Bar
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '800 54px "Gill Sans","Inter","Noto Sans TC",sans-serif';
      ctx.fillText(`${names.zh} · ${names.en.split(' ')[0].toUpperCase()}`, cx, cy + 2);

    } else {
      // === 5. NYC SUBWAY MTA VIGNELLI BLACK ENAMEL SIGN + WHITE STRIPE + CIRCULAR BULLETS ===
      ctx.fillStyle = '#e5e7eb';
      ctx.fillRect(0, 0, W, H);
      // White subway tile border
      for (let y = 0; y < H; y += 36) {
        for (let x = 0; x < W; x += 72) {
          ctx.strokeStyle = '#cbd5e1';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(x, y, 72, 36);
        }
      }

      // Jet-black MTA enamel panel
      const px = 48, py = 46, pw = W - 96, ph = H - 92;
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.45)';
      ctx.shadowBlur = 24;
      ctx.fillStyle = '#0a0a0c';
      ctx.fillRect(px, py, pw, ph);
      ctx.restore();

      // Signature Crisp White Horizontal Rule across upper third
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(px + 42, py + 62, pw - 84, 5);

      // Bold Left-Aligned Helvetica Station Name
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      ctx.font = '800 84px "Helvetica Neue","Inter","Noto Sans TC",sans-serif';
      ctx.fillText(names.zh, px + 44, py + 178);
      ctx.font = '700 38px "Helvetica Neue","Inter",sans-serif';
      ctx.fillStyle = '#e2e8f0';
      ctx.fillText(names.en, px + 46, py + 234);

      // Iconic High-Saturation Circular MTA Bullets
      const bullets = connectedLines.length
        ? connectedLines
        : [
            { nyc: 'A', color: '#0039A6' },
            { nyc: 'C', color: '#0039A6' },
            { nyc: '1', color: '#EE352E' },
            { nyc: 'N', color: '#FCCC0A' }
          ];
      bullets.slice(0, 6).forEach((ln, i) => {
        const bx = px + 84 + i * 94, by = py + 324;
        const col = ln.color || style.palette[i % style.palette.length];
        const fg = (col === '#FCCC0A' || col === '#FFD300') ? '#0a0a0c' : '#ffffff';
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(bx, by, 38, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = fg;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = '900 44px "Helvetica Neue","Inter",sans-serif';
        ctx.fillText(ln.nyc || String(i + 1), bx, by + 3);
      });

      // Right-aligned Uptown/Downtown direction
      ctx.fillStyle = '#94a3b8';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.font = '700 22px "Helvetica Neue","Inter","Noto Sans TC",sans-serif';
      ctx.fillText(`◀ ${adj.prev}  /  ${adj.next} ▶`, px + pw - 44, py + 324);
    }
  }

  /* ------------------------------------------------------------------------
     7. MODAL UI & INTERACTIVE CONTROLS
     ------------------------------------------------------------------------ */
  function ensureStudioModal() {
    let modal = document.getElementById('v34-transit-modal');
    if (modal) return modal;

    modal = document.createElement('div');
    modal.id = 'v34-transit-modal';
    modal.innerHTML = `
      <div class="v34-studio-shell">
        <div class="v34-studio-header">
          <div class="v34-studio-title">
            <div>
              <h2>🗺️ 世界地鐵路線圖與車站名牌工坊</h2>
              <div class="v34-studio-sub">點擊左側路線圖任意車站，即時生成 5 大世界級地鐵設計風格站牌</div>
            </div>
          </div>
          <div class="v34-style-tabs" id="v34-style-tabs">
            ${Object.values(STYLES).map(s => `
              <button type="button" class="v34-style-tab ${s.id === currentStyle ? 'active' : ''}" data-style="${s.id}">${s.label}</button>
            `).join('')}
          </div>
          <div class="v34-header-actions">
            <button type="button" class="v34-source-btn" id="v34-source-toggle">切換：示範幹線</button>
            <button type="button" class="v34-close-btn" id="v34-close-btn" title="關閉">✕</button>
          </div>
        </div>

        <div class="v34-studio-body">
          <div class="v34-map-pane">
            <div class="v34-map-toolbar">
              <span id="v34-map-status">載入路線圖中…</span>
              <span>💡 點擊任一站點即可生成站牌</span>
            </div>
            <div class="v34-svg-stage" id="v34-svg-stage"></div>
          </div>

          <div class="v34-sign-pane">
            <div class="v34-sign-stage">
              <canvas id="v34-sign-canvas" width="1200" height="520"></canvas>
            </div>

            <div class="v34-sign-meta" id="v34-sign-meta"></div>

            <div class="v34-sign-controls">
              <div class="v34-ctrl-row">
                <span>🎨 站點代表色（馬賽克／色帶）</span>
                <div class="v34-swatch-row" id="v34-swatch-row"></div>
              </div>
              <div class="v34-action-row">
                <button type="button" class="v34-btn-primary" id="v34-download-png">📸 下載高解析度站名牌 PNG</button>
                <button type="button" class="v34-btn-secondary" id="v34-next-station">下一站 ▸</button>
              </div>
            </div>

            <div class="v34-style-note" id="v34-style-note"></div>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    // Event wiring
    modal.querySelector('#v34-close-btn').addEventListener('click', closeTransitStudio);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeTransitStudio();
    });

    modal.querySelector('#v34-style-tabs').addEventListener('click', (e) => {
      const btn = e.target.closest('.v34-style-tab');
      if (!btn) return;
      setStyle(btn.getAttribute('data-style'));
    });

    modal.querySelector('#v34-source-toggle').addEventListener('click', () => {
      currentSourceMode = currentSourceMode === 'demo' ? 'auto' : 'demo';
      customColorOverride = null;
      refreshStudioView();
    });

    modal.querySelector('#v34-svg-stage').addEventListener('click', (e) => {
      const node = e.target.closest('.v34-station-node');
      if (!node) return;
      const sid = node.getAttribute('data-station-id');
      if (sid) selectStation(sid);
    });

    modal.querySelector('#v34-download-png').addEventListener('click', () => {
      const cv = document.getElementById('v34-sign-canvas');
      if (!cv || !activeNetwork) return;
      const st = activeNetwork.stations.find(s => s.id === selectedStationId) || activeNetwork.stations[0];
      const a = document.createElement('a');
      a.download = `station_${st.name}_${currentStyle}.png`;
      a.href = cv.toDataURL('image/png');
      a.click();
    });

    modal.querySelector('#v34-next-station').addEventListener('click', () => {
      if (!activeNetwork || !activeNetwork.stations.length) return;
      const idx = activeNetwork.stations.findIndex(s => s.id === selectedStationId);
      const next = activeNetwork.stations[(idx + 1) % activeNetwork.stations.length];
      selectStation(next.id);
    });

    return modal;
  }

  function setStyle(styleId) {
    if (!STYLES[styleId]) return;
    currentStyle = styleId;
    customColorOverride = null;
    document.querySelectorAll('.v34-style-tab').forEach(b => {
      b.classList.toggle('active', b.getAttribute('data-style') === styleId);
    });
    refreshStudioView();
  }

  function selectStation(stationId) {
    selectedStationId = stationId;
    customColorOverride = null;
    refreshStudioView();
  }

  function refreshStudioView() {
    const modal = ensureStudioModal();
    activeNetwork = buildNetworkData(currentSourceMode);
    if (!activeNetwork.stations.some(s => s.id === selectedStationId)) {
      selectedStationId = activeNetwork.stations[0].id;
    }
    const station = activeNetwork.stations.find(s => s.id === selectedStationId) || activeNetwork.stations[0];
    const style = STYLES[currentStyle];

    // Update source toggle button & status
    const srcBtn = modal.querySelector('#v34-source-toggle');
    srcBtn.textContent = activeNetwork.source === 'live' ? '切換：世界示範幹線' : '切換：我的現有路網';

    const statusEl = modal.querySelector('#v34-map-status');
    statusEl.textContent = activeNetwork.source === 'live'
      ? `我的現有路網 · ${activeNetwork.lines.length} 條路線 · ${activeNetwork.stations.length} 個車站`
      : `世界示範幹線（建路後自動同步你的路網）· ${activeNetwork.lines.length} 條路線 · ${activeNetwork.stations.length} 個車站`;

    // Render Schematic SVG
    const stage = modal.querySelector('#v34-svg-stage');
    stage.style.background = style.mapBg;
    stage.innerHTML = renderSchematicSVG(activeNetwork, currentStyle);

    // Render Nameplate Canvas
    const cv = modal.querySelector('#v34-sign-canvas');
    renderNameplateCanvas(cv, station, activeNetwork, currentStyle, customColorOverride);

    // Update Meta Cards
    const names = getStationNames(station.name);
    const conn = activeNetwork.lines.filter(ln => ln.stops.includes(station.id));
    modal.querySelector('#v34-sign-meta').innerHTML = `
      <div class="v34-meta-card">
        <div class="v34-meta-label">車站名稱</div>
        <div class="v34-meta-val">${names.zh} (${names.en})</div>
      </div>
      <div class="v34-meta-card">
        <div class="v34-meta-label">途經路線 (${conn.length})</div>
        <div class="v34-meta-val">${conn.map(l => l.name).join(' · ') || '樞紐車站'}</div>
      </div>
    `;

    // Update Color Swatches
    const swRow = modal.querySelector('#v34-swatch-row');
    swRow.innerHTML = '';
    style.palette.forEach(hex => {
      const sw = document.createElement('button');
      sw.type = 'button';
      sw.className = 'v34-swatch' + (customColorOverride === hex ? ' active' : '');
      sw.style.background = hex;
      sw.title = hex;
      sw.addEventListener('click', () => {
        customColorOverride = hex;
        refreshStudioView();
      });
      swRow.appendChild(sw);
    });

    // Update Style Note
    modal.querySelector('#v34-style-note').textContent = `${style.fullName} — ${style.note}`;
  }

  function openTransitStudio(styleId) {
    if (styleId && STYLES[styleId]) currentStyle = styleId;
    const modal = ensureStudioModal();
    modal.classList.add('open');
    refreshStudioView();
  }

  function closeTransitStudio() {
    const modal = document.getElementById('v34-transit-modal');
    if (modal) modal.classList.remove('open');
  }

  /* ------------------------------------------------------------------------
     8. PUBLIC API & BOOTSTRAP
     ------------------------------------------------------------------------ */
  window.V34_STUDIO = {
    open: openTransitStudio,
    close: closeTransitStudio,
    setStyle,
    selectStation,
    getStyles: () => Object.keys(STYLES),
    getState: () => ({
      cleanUiActive: document.body.classList.contains('v34-clean-ui'),
      currentStyle,
      selectedStationId,
      modalOpen: !!(document.getElementById('v34-transit-modal') && document.getElementById('v34-transit-modal').classList.contains('open'))
    })
  };

  function bootV34() {
    setupCleanSpatialHUD();
    // Re-tuck once after late-loading modules (V30/V31/V33) finish mounting
    setTimeout(tuckSecondaryDockButtons, 1500);
    setTimeout(tuckSecondaryDockButtons, 3200);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => setTimeout(bootV34, 450));
  } else {
    setTimeout(bootV34, 450);
  }
})();
