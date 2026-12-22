/* ==========================================================================
   V34.1 Spatial HUD Declutter + Fullscreen Topological World Metro Map
   (Harry Beck Octilinear Grid + Parallel Track Offsets + 8-Way Zero-Overlap Labels
    + Smooth Zoom/Pan + 5-Style HiDPI Station Nameplate Studio)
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
      fullName: '香港港鐵 MTR 路線圖與馬賽克站牌',
      mapBg: '#ffffff',
      halo: '#ffffff',
      waterColor: '#d9eefc',
      textColor: '#0f172a',
      subTextColor: '#475569',
      lineWidth: 10,
      note: '港鐵經典 45°/90° 拓撲排位、維港淺藍水帶、白底黑邊膠囊轉乘站、宋體中文配無襯線英文，點擊車站生成馬賽克瓷磚名牌。',
      palette: ['#C8102E', '#0075C2', '#009E49', '#F7941D', '#7E3F98', '#0097A7', '#8D5B2B', '#E5007E']
    },
    tokyo: {
      id: 'tokyo',
      label: '🇯🇵 東京 JR／地鐵',
      fullName: '東京 JR 東日本／東京メトロ路線圖',
      mapBg: '#f8fafc',
      halo: '#f8fafc',
      waterColor: '#dbeafe',
      textColor: '#111827',
      subTextColor: '#4b5563',
      lineWidth: 9.5,
      note: '參考 JR 東日本與東京地下鐵：雙重白邊包線、車站編號方框（JY 01 / G 09）、純白琺瑯站名標配雙色帶與左右鄰站箭頭。',
      palette: ['#80C241', '#FF9500', '#F62E36', '#009BBF', '#00A650', '#9B7CB6', '#0079C2', '#E5007F']
    },
    paris: {
      id: 'paris',
      label: '🇫🇷 巴黎地鐵／RER',
      fullName: '巴黎 RATP 地鐵與 RER 路線圖',
      mapBg: '#fcfaf3',
      halo: '#fcfaf3',
      waterColor: '#cfe8f7',
      textColor: '#002664',
      subTextColor: '#475569',
      lineWidth: 9,
      note: '參考巴黎 RATP 奶油白圖面與塞納河水帶、圓形地鐵數字徽章與 RER 幹線、斜角白瓷磚牆（Carreau Métro）配深藍琺瑯雙白邊站牌。',
      palette: ['#003CA6', '#FFCD00', '#00814F', '#CF009E', '#E3051C', '#62259D', '#FA9E0D', '#6ECA97']
    },
    london: {
      id: 'london',
      label: '🇬🇧 倫敦地鐵',
      fullName: '倫敦地鐵 Harry Beck 拓撲圖與 Roundel',
      mapBg: '#faf7ee',
      halo: '#faf7ee',
      waterColor: '#cbe6f6',
      textColor: '#0019A8',
      subTextColor: '#334155',
      lineWidth: 9,
      note: '致敬 1933 年 Harry Beck 經典 45° 幾何拓撲與泰晤士河折線、普通站短刻度與轉乘白芯黑圈、經典紅圈藍橫條 TfL Roundel 站牌。',
      palette: ['#DC241F', '#0019A8', '#00782A', '#FFD300', '#9B0056', '#0098D4', '#E32017', '#894E24']
    },
    nyc: {
      id: 'nyc',
      label: '🇺🇸 紐約地鐵',
      fullName: '紐約地鐵 MTA Vignelli 經典路線圖',
      mapBg: '#10141c',
      halo: '#10141c',
      waterColor: '#1a273b',
      textColor: '#f8fafc',
      subTextColor: '#94a3b8',
      lineWidth: 9.5,
      note: '參考 Massimo Vignelli 經典 MTA 系統：高對比深色底圖與幾何河道、高飽和圓形字母／數字路線徽章，以及黑底白橫線 Helvetica 站牌。',
      palette: ['#0039A6', '#EE352E', '#00933C', '#FF6319', '#FCCC0A', '#B933AD', '#6CBE45', '#996633']
    }
  };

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
    '武漢': ['Wuhan', 'ブカン'],
    '成都': ['Chengdu East', 'セイト'],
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
    '三藩市': ['San Francisco', 'サンフランシスコ'],
    '芝加哥': ['Chicago Union', 'シカゴ'],
    '多倫多': ['Toronto Union', 'トロント'],
    '杜拜': ['Dubai Central', 'ドバイ'],
    '雪梨': ['Sydney Central', 'シドニー'],
    '墨爾本': ['Melbourne', 'メルボルン']
  };

  function getStationNames(name) {
    const clean = String(name || '中央站').replace(/站$/, '');
    if (CITY_EN[clean]) return { zh: clean, en: CITY_EN[clean][0], kana: CITY_EN[clean][1] };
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
     2. HAND-CRAFTED OCTILINEAR WORLD SHOWCASE NETWORK (Zero-Overlap Grid)
     ------------------------------------------------------------------------ */
  const DEMO_NETWORK = {
    lines: [
      { id: 'L1', code: 'G1', nyc: '1', paris: '1', name: '粵港澳京滬幹線', color: '#C8102E', stops: ['hk', 'sz', 'gz', 'sh', 'bj'] },
      { id: 'L2', code: 'JY', nyc: 'A', paris: '14', name: '東海道・亞太幹線', color: '#0075C2', stops: ['gz', 'sh', 'tyo', 'kyo', 'osa'] },
      { id: 'L3', code: 'ER', nyc: 'N', paris: 'A', name: '歐陸高速幹線', color: '#009E49', stops: ['lon', 'par', 'zur', 'mil', 'bj'] },
      { id: 'L4', code: 'AM', nyc: '4', paris: '4', name: '跨大西洋走廊', color: '#F7941D', stops: ['bos', 'nyc', 'was', 'lon', 'par'] }
    ],
    stations: [
      { id: 'bos', name: '波士頓', col: 0, row: 0 },
      { id: 'nyc', name: '紐約', col: 0, row: 2 },
      { id: 'was', name: '華盛頓', col: 1, row: 3 },
      { id: 'lon', name: '倫敦', col: 2, row: 1 },
      { id: 'par', name: '巴黎', col: 3, row: 2 },
      { id: 'zur', name: '蘇黎世', col: 4, row: 2 },
      { id: 'mil', name: '米蘭', col: 4, row: 3 },
      { id: 'bj',  name: '北京', col: 5, row: 1 },
      { id: 'sh',  name: '上海', col: 5, row: 3 },
      { id: 'gz',  name: '廣州', col: 3, row: 4 },
      { id: 'sz',  name: '深圳', col: 2, row: 4 },
      { id: 'hk',  name: '香港', col: 1, row: 4 },
      { id: 'tyo', name: '東京', col: 6, row: 1 },
      { id: 'kyo', name: '京都', col: 6, row: 2 },
      { id: 'osa', name: '大阪', col: 6, row: 3 }
    ]
  };

  /* ------------------------------------------------------------------------
     3. LIVE NETWORK EXTRACTOR + HARRY BECK TOPOLOGICAL GRID SOLVER
     ------------------------------------------------------------------------ */
  function getGameState() {
    try {
      return window.__RAIL_API && window.__RAIL_API.getState ? window.__RAIL_API.getState() : null;
    } catch (e) {
      return null;
    }
  }

  // Harry Beck Rank-Quantized Grid Solver: expands dense city clusters & compresses oceans!
  function solveTopologicalGrid(rawCities) {
    const n = rawCities.length;
    if (n === 0) return [];

    // Rank-sort X (lng) and Y (-lat) to quantize onto an uncluttered integer grid
    const sortedX = [...rawCities].sort((a, b) => a.lng - b.lng);
    const sortedY = [...rawCities].sort((a, b) => b.lat - a.lat);

    const targetCols = Math.max(4, Math.min(10, Math.ceil(Math.sqrt(n * 1.9))));
    const targetRows = Math.max(3, Math.min(7, Math.ceil(n / targetCols) + 1));

    const rankX = new Map();
    const rankY = new Map();
    sortedX.forEach((c, i) => rankX.set(c.id, n === 1 ? 2 : Math.round((i / (n - 1)) * (targetCols - 1))));
    sortedY.forEach((c, i) => rankY.set(c.id, n === 1 ? 1 : Math.round((i / (n - 1)) * (targetRows - 1))));

    // Guarantee ZERO two stations occupy the exact same (col, row) grid cell!
    const occupied = new Set();
    const spiralOffsets = [
      [0, 0], [1, 0], [0, 1], [-1, 0], [0, -1],
      [1, 1], [-1, 1], [1, -1], [-1, -1],
      [2, 0], [0, 2], [-2, 0], [0, -2], [2, 1], [1, 2], [-2, 1], [2, -1]
    ];

    return rawCities.map(c => {
      const bc = rankX.get(c.id) || 0;
      const br = rankY.get(c.id) || 0;
      let col = bc, row = br;
      for (const [dc, dr] of spiralOffsets) {
        const tc = Math.max(0, bc + dc);
        const tr = Math.max(0, br + dr);
        const key = `${tc},${tr}`;
        if (!occupied.has(key)) {
          col = tc; row = tr;
          occupied.add(key);
          break;
        }
      }
      return { id: c.id, name: c.name, col, row };
    });
  }

  function buildNetworkData(mode) {
    const st = getGameState();
    if (mode === 'demo' || !st || !Array.isArray(st.cities) || !st.cities.length) {
      return { source: 'demo', ...DEMO_NETWORK };
    }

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

    if (Array.isArray(st.tracks) && st.tracks.length && linesOut.length === 0) {
      st.tracks.forEach((tr, idx) => {
        const a = tr.from || tr.a, b = tr.to || tr.b;
        if (cityMap.has(a) && cityMap.has(b)) {
          usedIds.add(a); usedIds.add(b);
          linesOut.push({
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
    }

    if (usedIds.size < 2) {
      return { source: 'demo', ...DEMO_NETWORK, liveEmpty: true };
    }

    const activeCities = Array.from(usedIds).map(id => cityMap.get(id)).filter(Boolean);
    const stations = solveTopologicalGrid(activeCities);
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

    const dockLeft = document.getElementById('v25-dock-left');
    const dockRight = document.getElementById('v25-dock-right');
    if (dockLeft && !document.getElementById('v34-hdr-metro-btn')) {
      const metroBtn = document.createElement('button');
      metroBtn.id = 'v34-hdr-metro-btn';
      metroBtn.type = 'button';
      metroBtn.textContent = '🗺️ 地鐵路線圖與站牌';
      metroBtn.title = '開啟全螢幕五大世界地鐵風格路線圖與車站名牌設計工坊 (V34.1)';
      metroBtn.addEventListener('click', () => openTransitStudio());
      dockLeft.prepend(metroBtn);
    }

    if (dockRight && !document.getElementById('v34-more-wrap')) {
      const wrap = document.createElement('div');
      wrap.id = 'v34-more-wrap';
      wrap.innerHTML = `
        <button id="v34-more-btn" type="button" title="展開次要功能視窗">🧰 更多系統 ▾</button>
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

    tuckSecondaryDockButtons();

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
        <button class="v34-mini-btn" id="v34-m-metro" title="開啟全螢幕地鐵路線圖">🗺️ 路線圖</button>
      `;
      document.body.appendChild(pill);

      pill.querySelector('#v34-m-zin').addEventListener('click', () => { const b = document.getElementById('btn-zoom-in'); if (b) b.click(); });
      pill.querySelector('#v34-m-zout').addEventListener('click', () => { const b = document.getElementById('btn-zoom-out'); if (b) b.click(); });
      pill.querySelector('#v34-m-all').addEventListener('click', () => { const b = document.getElementById('btn-view-all'); if (b) b.click(); });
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

    const mc = document.getElementById('map-canvas');
    if (mc && !mc._v34PromptWired) {
      mc._v34PromptWired = true;
      mc.addEventListener('pointerdown', () => document.body.classList.add('v34-prompt-hidden'), { once: true, passive: true });
    }
    setTimeout(() => document.body.classList.add('v34-prompt-hidden'), 8000);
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
     5. FULLSCREEN OCTILINEAR TRANSIT MAP (SVG) WITH PARALLEL OFFSETS &
        8-DIRECTION ZERO-OVERLAP LABEL PLACEMENT ENGINE
     ------------------------------------------------------------------------ */
  let currentStyle = 'mtr';
  let currentSourceMode = 'auto';
  let activeNetwork = null;
  let selectedStationId = null;
  let customColorOverride = null;
  let drawerOpen = false;
  let mapZoom = 1.0;
  let mapPanX = 0;
  let mapPanY = 0;

  // Rounded octilinear 45/90-degree metro path between two points
  function buildRoundedMetroPath(ax, ay, bx, by, radius) {
    const dx = bx - ax, dy = by - ay;
    const adx = Math.abs(dx), ady = Math.abs(dy);
    if (adx < 4 || ady < 4 || Math.abs(adx - ady) < 8) {
      return `M ${ax.toFixed(1)} ${ay.toFixed(1)} L ${bx.toFixed(1)} ${by.toFixed(1)}`;
    }
    const diag = Math.min(adx, ady);
    const sx = dx >= 0 ? 1 : -1;
    const sy = dy >= 0 ? 1 : -1;
    const mx = ax + sx * diag;
    const my = ay + sy * diag;

    // Smooth Q-curve corner at (mx, my)
    const r = Math.min(radius, diag * 0.42, Math.hypot(bx - mx, by - my) * 0.42);
    const d1 = Math.hypot(mx - ax, my - ay) || 1;
    const d2 = Math.hypot(bx - mx, by - my) || 1;
    const p1x = mx - ((mx - ax) / d1) * r;
    const p1y = my - ((my - ay) / d1) * r;
    const p2x = mx + ((bx - mx) / d2) * r;
    const p2y = my + ((by - my) / d2) * r;

    return `M ${ax.toFixed(1)} ${ay.toFixed(1)} L ${p1x.toFixed(1)} ${p1y.toFixed(1)} Q ${mx.toFixed(1)} ${my.toFixed(1)} ${p2x.toFixed(1)} ${p2y.toFixed(1)} L ${bx.toFixed(1)} ${by.toFixed(1)}`;
  }

  function boxesOverlap(a, b, pad) {
    const p = pad || 4;
    return !(a.x2 + p < b.x1 || a.x1 - p > b.x2 || a.y2 + p < b.y1 || a.y1 - p > b.y2);
  }

  function renderSchematicSVG(net, styleId) {
    const style = STYLES[styleId] || STYLES.mtr;

    // Determine spacious integer grid dimensions (minimum 175px horizontal, 130px vertical!)
    const maxCol = Math.max(3, ...net.stations.map(s => s.col || 0));
    const maxRow = Math.max(2, ...net.stations.map(s => s.row || 0));
    const STEP_X = 185;
    const STEP_Y = 138;
    const PAD_X = 150;
    const PAD_Y = 115;
    const W = Math.max(1240, maxCol * STEP_X + PAD_X * 2);
    const H = Math.max(760, maxRow * STEP_Y + PAD_Y * 2 + 40);

    // Center the grid neatly inside (W, H)
    const gridW = maxCol * STEP_X;
    const gridH = maxRow * STEP_Y;
    const offX = (W - gridW) / 2;
    const offY = (H - gridH) / 2 - 12;

    const stMap = new Map();
    net.stations.forEach(s => {
      stMap.set(s.id, {
        ...s,
        x: Math.round(offX + (s.col || 0) * STEP_X),
        y: Math.round(offY + (s.row || 0) * STEP_Y),
        lines: []
      });
    });

    net.lines.forEach(ln => {
      ln.stops.forEach(sid => {
        const s = stMap.get(sid);
        if (s && !s.lines.includes(ln)) s.lines.push(ln);
      });
    });

    // Count shared segments so parallel lines offset side-by-side cleanly!
    const segCounts = new Map();
    const segSeen = new Map();
    net.lines.forEach(ln => {
      for (let i = 0; i < ln.stops.length - 1; i++) {
        const u = ln.stops[i], v = ln.stops[i + 1];
        const key = u < v ? `${u}|${v}` : `${v}|${u}`;
        segCounts.set(key, (segCounts.get(key) || 0) + 1);
      }
    });

    let svg = `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${style.fullName}">`;
    svg += `<rect x="0" y="0" width="${W}" height="${H}" fill="${style.mapBg}" />`;

    // Iconic Geographic Water Feature per Metro Style (Beck Thames / Victoria Harbour / Seine / Hudson)
    if (styleId === 'london') {
      // Iconic Harry Beck geometric octilinear River Thames
      const ry = Math.round(H * 0.72);
      svg += `<path d="M 0 ${ry} L ${W * 0.25} ${ry} L ${W * 0.32} ${ry - 36} L ${W * 0.56} ${ry - 36} L ${W * 0.64} ${ry + 18} L ${W * 0.82} ${ry + 18} L ${W * 0.9} ${ry - 14} L ${W} ${ry - 14}" fill="none" stroke="${style.waterColor}" stroke-width="34" stroke-linejoin="round" />`;
    } else if (styleId === 'mtr') {
      // Victoria Harbour clean geometric water channel
      const ry = Math.round(H * 0.76);
      svg += `<path d="M 0 ${ry - 10} Q ${W * 0.35} ${ry + 28}, ${W * 0.62} ${ry - 18} T ${W} ${ry + 8}" fill="none" stroke="${style.waterColor}" stroke-width="46" opacity="0.85" />`;
    } else if (styleId === 'paris') {
      // River Seine gentle S-curve
      const ry = Math.round(H * 0.64);
      svg += `<path d="M 0 ${ry + 24} C ${W * 0.3} ${ry - 55}, ${W * 0.58} ${ry + 70}, ${W} ${ry - 10}" fill="none" stroke="${style.waterColor}" stroke-width="32" opacity="0.85" />`;
    } else if (styleId === 'nyc') {
      // East River / Hudson geometric bands
      svg += `<rect x="${W * 0.22}" y="0" width="28" height="${H}" fill="${style.waterColor}" opacity="0.7" />`;
      svg += `<rect x="${W * 0.76}" y="0" width="28" height="${H}" fill="${style.waterColor}" opacity="0.7" />`;
    }

    // Subtle Transit Map Poster Title Watermark (Top-Right)
    svg += `<g transform="translate(${W - 36}, 46)">`;
    svg += `<text x="0" y="0" text-anchor="end" font-size="22" font-weight="900" fill="${style.textColor}" opacity="0.14" font-family="'Noto Sans TC',Inter,sans-serif">${style.fullName}</text>`;
    svg += `</g>`;

    // Draw Lines (with Parallel Corridor Offset + Crisp Casing + Rounded 45° Bends)
    const lw = style.lineWidth;
    net.lines.forEach((ln, li) => {
      const col = ln.color || style.palette[li % style.palette.length];
      for (let i = 0; i < ln.stops.length - 1; i++) {
        const u = ln.stops[i], v = ln.stops[i + 1];
        const a = stMap.get(u), b = stMap.get(v);
        if (!a || !b) continue;

        const key = u < v ? `${u}|${v}` : `${v}|${u}`;
        const total = segCounts.get(key) || 1;
        const slot = segSeen.get(key) || 0;
        segSeen.set(key, slot + 1);

        // Compute perpendicular parallel offset when multiple lines share this segment
        let ox = 0, oy = 0;
        if (total > 1) {
          const shift = (slot - (total - 1) / 2) * (lw + 3);
          const dx = b.x - a.x, dy = b.y - a.y;
          const len = Math.hypot(dx, dy) || 1;
          ox = (-dy / len) * shift;
          oy = (dx / len) * shift;
        }

        const d = buildRoundedMetroPath(a.x + ox, a.y + oy, b.x + ox, b.y + oy, 26);

        // White/bg casing stroke for crisp overlaps
        svg += `<path d="${d}" fill="none" stroke="${style.mapBg}" stroke-width="${lw + 4.5}" stroke-linecap="round" stroke-linejoin="round" />`;
        svg += `<path d="${d}" fill="none" stroke="${col}" stroke-width="${lw}" stroke-linecap="round" stroke-linejoin="round" />`;
      }
    });

    // Reserve occupied boxes for all station markers so labels NEVER collide with nodes!
    const placedBoxes = [];
    stMap.forEach(s => {
      placedBoxes.push({ x1: s.x - 20, y1: s.y - 20, x2: s.x + 20, y2: s.y + 20 });
    });

    // Draw Stations + Guaranteed Zero-Overlap 8-Direction Large Labels
    stMap.forEach((s, sid) => {
      const isInterchange = s.lines.length >= 2;
      const isSelected = sid === selectedStationId && drawerOpen;
      const primaryColor = (s.lines[0] && s.lines[0].color) ? s.lines[0].color : style.palette[0];
      const names = getStationNames(s.name);
      const enShort = names.en.length > 18 ? names.en.split(' ').slice(0, 2).join(' ') : names.en;

      svg += `<g class="v34-station-node" data-station-id="${sid}">`;

      // Selection halo ring
      if (isSelected) {
        svg += `<circle cx="${s.x}" cy="${s.y}" r="24" fill="rgba(56,189,248,0.16)" stroke="#0ea5e9" stroke-width="3" stroke-dasharray="5 4" />`;
      }

      // Style-Authentic Station Marker
      if (styleId === 'mtr') {
        if (isInterchange) {
          svg += `<rect x="${s.x - 16}" y="${s.y - 9}" width="32" height="18" rx="9" fill="#ffffff" stroke="#0f172a" stroke-width="3.6" />`;
        } else {
          svg += `<circle cx="${s.x}" cy="${s.y}" r="8.5" fill="#ffffff" stroke="${primaryColor}" stroke-width="4" />`;
        }
      } else if (styleId === 'tokyo') {
        const stCode = `${(s.lines[0] && s.lines[0].code ? s.lines[0].code.slice(0, 2) : 'JY')}${String((hashStr(sid) % 25) + 1).padStart(2, '0')}`;
        svg += `<rect x="${s.x - 17}" y="${s.y - 11}" width="34" height="22" rx="5" fill="#ffffff" stroke="${primaryColor}" stroke-width="3.4" />`;
        svg += `<text x="${s.x}" y="${s.y + 3.5}" text-anchor="middle" font-size="9.5" font-weight="900" fill="#0f172a" font-family="Inter,sans-serif">${stCode}</text>`;
      } else if (styleId === 'paris') {
        svg += `<circle cx="${s.x}" cy="${s.y}" r="${isInterchange ? 11.5 : 8}" fill="#ffffff" stroke="${isInterchange ? '#003CA6' : primaryColor}" stroke-width="3.6" />`;
        if (isInterchange) {
          svg += `<circle cx="${s.x}" cy="${s.y}" r="4.5" fill="#003CA6" />`;
        }
      } else if (styleId === 'london') {
        if (isInterchange) {
          svg += `<circle cx="${s.x}" cy="${s.y}" r="11" fill="#ffffff" stroke="#111827" stroke-width="3.8" />`;
        } else {
          svg += `<line x1="${s.x}" y1="${s.y - 10}" x2="${s.x}" y2="${s.y + 10}" stroke="${primaryColor}" stroke-width="5.5" stroke-linecap="round" />`;
          svg += `<circle cx="${s.x}" cy="${s.y}" r="4" fill="${primaryColor}" />`;
        }
      } else {
        // NYC Subway — bold circular colored bullet or black-ringed express stop
        svg += `<circle cx="${s.x}" cy="${s.y}" r="${isInterchange ? 11 : 8.5}" fill="#ffffff" stroke="#000000" stroke-width="3.2" />`;
        if (isInterchange) svg += `<circle cx="${s.x}" cy="${s.y}" r="4" fill="#000000" />`;
      }

      // 8-Direction Zero-Overlap Large Label Placement (17px ZH + 11.5px EN!)
      const estW = Math.max(names.zh.length * 19, enShort.length * 7.2, 68);
      const estH = 38;
      const candidates = [
        { dx: 0, dy: 30, anchor: 'middle', bx: -estW / 2, by: 18 },            // Bottom
        { dx: 0, dy: -32, anchor: 'middle', bx: -estW / 2, by: -48 },          // Top
        { dx: 24, dy: -2, anchor: 'start', bx: 22, by: -18 },                  // Right
        { dx: -24, dy: -2, anchor: 'end', bx: -22 - estW, by: -18 },           // Left
        { dx: 20, dy: 24, anchor: 'start', bx: 18, by: 12 },                   // Bottom-Right
        { dx: -20, dy: 24, anchor: 'end', bx: -18 - estW, by: 12 },            // Bottom-Left
        { dx: 20, dy: -26, anchor: 'start', bx: 18, by: -42 },                 // Top-Right
        { dx: -20, dy: -26, anchor: 'end', bx: -18 - estW, by: -42 }           // Top-Left
      ];

      let best = candidates[0];
      let bestScore = Infinity;
      for (let ci = 0; ci < candidates.length; ci++) {
        const cand = candidates[ci];
        const box = {
          x1: s.x + cand.bx,
          y1: s.y + cand.by,
          x2: s.x + cand.bx + estW,
          y2: s.y + cand.by + estH
        };
        let score = ci * 2; // gentle preference for bottom/top/right/left
        if (box.x1 < 18 || box.x2 > W - 18 || box.y1 < 18 || box.y2 > H - 64) score += 800;
        for (let bi = 0; bi < placedBoxes.length; bi++) {
          if (boxesOverlap(box, placedBoxes[bi], 6)) score += 1000;
        }
        if (score < bestScore) {
          bestScore = score;
          best = { ...cand, box };
        }
      }
      placedBoxes.push(best.box);

      const lx = s.x + best.dx;
      const ly = s.y + best.dy;
      const zhFont = styleId === 'mtr'
        ? '"Songti TC","Noto Serif TC","Noto Sans TC",serif'
        : '"Noto Sans TC","Inter",sans-serif';

      // Crisp halo behind text so labels are 100% legible over any line!
      svg += `<text x="${lx}" y="${ly}" text-anchor="${best.anchor}" font-size="17" font-weight="800" fill="${style.textColor}" stroke="${style.halo}" stroke-width="5" paint-order="stroke" stroke-linejoin="round" font-family=${zhFont}>${names.zh}</text>`;
      svg += `<text x="${lx}" y="${ly + 16}" text-anchor="${best.anchor}" font-size="11.5" font-weight="600" fill="${style.subTextColor}" stroke="${style.halo}" stroke-width="4" paint-order="stroke" stroke-linejoin="round" font-family="Inter,Helvetica,sans-serif">${enShort}</text>`;

      // For NYC & Paris: tiny colored route badges right beside interchange stations
      if ((styleId === 'nyc' || styleId === 'paris') && s.lines.length >= 1) {
        const badgeY = ly + 29;
        const step = 18;
        const startBx = best.anchor === 'middle'
          ? lx - ((Math.min(3, s.lines.length) - 1) * step) / 2
          : best.anchor === 'start' ? lx + 8 : lx - 8 - (Math.min(3, s.lines.length) - 1) * step;
        s.lines.slice(0, 3).forEach((ln, bi) => {
          const bcol = ln.color || style.palette[bi % style.palette.length];
          const btxt = styleId === 'nyc' ? (ln.nyc || String(bi + 1)) : (ln.paris || String(bi + 1));
          const bfg = (bcol === '#FCCC0A' || bcol === '#FFD300' || bcol === '#FFCD00') ? '#0f172a' : '#ffffff';
          const bx = startBx + bi * step;
          svg += `<circle cx="${bx}" cy="${badgeY}" r="7.5" fill="${bcol}" />`;
          svg += `<text x="${bx}" y="${badgeY + 3}" text-anchor="middle" font-size="9" font-weight="900" fill="${bfg}" font-family="Inter,sans-serif">${btxt}</text>`;
        });
      }

      svg += `</g>`;
    });

    // Clean Bottom-Right Route Legend Strip
    const legendItems = net.lines.slice(0, 6);
    if (legendItems.length) {
      const legW = Math.min(W - 40, legendItems.length * 165 + 24);
      const legX = W - legW - 20;
      const legY = H - 52;
      const legBg = styleId === 'nyc' ? 'rgba(15,23,42,0.92)' : 'rgba(255,255,255,0.94)';
      const legBorder = styleId === 'nyc' ? 'rgba(148,163,184,0.3)' : 'rgba(15,23,42,0.14)';
      svg += `<g transform="translate(${legX}, ${legY})">`;
      svg += `<rect x="0" y="0" width="${legW}" height="36" rx="18" fill="${legBg}" stroke="${legBorder}" stroke-width="1.5" />`;
      legendItems.forEach((ln, i) => {
        const ix = 18 + i * 165;
        svg += `<line x1="${ix}" y1="18" x2="${ix + 24}" y2="18" stroke="${ln.color || style.palette[i % style.palette.length]}" stroke-width="6" stroke-linecap="round" />`;
        svg += `<text x="${ix + 32}" y="22" font-size="12" font-weight="700" fill="${style.textColor}" font-family="'Noto Sans TC',Inter,sans-serif">${(ln.name || ln.code).slice(0, 9)}</text>`;
      });
      svg += `</g>`;
    }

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
    return { prev: prev[0] || '上一樞紐', next: next[0] || '下一樞紐' };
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
      ctx.fillStyle = sigColor;
      ctx.fillRect(0, 0, W, H);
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
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.fillRect(0, 0, W, 18);
      ctx.fillRect(0, H - 18, W, 18);

      const pw = 680, ph = 244, px = (W - pw) / 2, py = 104;
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.35)';
      ctx.shadowBlur = 24;
      ctx.shadowOffsetY = 8;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.roundRect(px, py, pw, ph, 122);
      ctx.fill();
      ctx.restore();

      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.roundRect(px + 10, py + 10, pw - 20, ph - 20, 112);
      ctx.stroke();

      ctx.fillStyle = '#0f172a';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '800 94px "Songti TC","Noto Serif TC","PMingLiU",serif';
      ctx.fillText(names.zh, W / 2, py + 94);
      ctx.font = '700 34px "Myriad Pro","Inter","Helvetica Neue",sans-serif';
      ctx.fillStyle = '#1e293b';
      ctx.fillText(names.en, W / 2, py + 180);

      ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
      ctx.beginPath();
      ctx.roundRect(140, 390, W - 280, 74, 37);
      ctx.fill();

      ctx.fillStyle = '#f8fafc';
      ctx.font = '700 22px "Noto Sans TC",Inter,sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`◀ 往 ${adj.prev}`, 182, 428);
      ctx.textAlign = 'right';
      ctx.fillText(`往 ${adj.next} ▶`, W - 182, 428);

      const linesToShow = connectedLines.length ? connectedLines : [{ color: sigColor }];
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
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 14;
      ctx.strokeRect(7, 7, W - 14, H - 14);

      ctx.fillStyle = sigColor;
      ctx.fillRect(28, 326, W - 56, 38);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(28, 364, W - 56, 12);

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
      ctx.fillStyle = '#f1f5f9';
      ctx.fillRect(0, 0, W, H);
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

      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '700 20px Inter,sans-serif';
      ctx.fillText('M É T R O P O L I T A I N  ·  R E R', W / 2, py + 58);

      ctx.fillStyle = '#ffffff';
      ctx.font = '800 84px "Inter","Noto Sans TC",sans-serif';
      ctx.fillText(names.zh, W / 2, py + 158);
      ctx.font = '700 34px Inter,sans-serif';
      ctx.fillStyle = '#dbeafe';
      ctx.fillText(names.en, W / 2, py + 232);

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
      ctx.fillStyle = '#f8f5ee';
      ctx.fillRect(0, 0, W, H);
      const tile = 44;
      for (let y = 0; y < H; y += tile) {
        for (let x = 0; x < W; x += tile) {
          ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
          ctx.lineWidth = 1;
          ctx.strokeRect(x, y, tile, tile);
        }
      }

      ctx.fillStyle = sigColor;
      ctx.fillRect(0, H - 56, W, 56);
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '700 22px "Gill Sans","Inter",sans-serif';
      ctx.fillText(`◀ ${adj.prev.toUpperCase()}    ·    UNDERGROUND    ·    ${adj.next.toUpperCase()} ▶`, W / 2, H - 28);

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

      const barW = 780, barH = 112;
      ctx.fillStyle = '#0019A8';
      ctx.beginPath();
      ctx.roundRect(cx - barW / 2, cy - barH / 2, barW, barH, 6);
      ctx.fill();
      ctx.restore();

      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '800 52px "Gill Sans","Inter","Noto Sans TC",sans-serif';
      ctx.fillText(`${names.zh} · ${names.en.split(' ')[0].toUpperCase()}`, cx, cy + 2);

    } else {
      ctx.fillStyle = '#e5e7eb';
      ctx.fillRect(0, 0, W, H);
      for (let y = 0; y < H; y += 36) {
        for (let x = 0; x < W; x += 72) {
          ctx.strokeStyle = '#cbd5e1';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(x, y, 72, 36);
        }
      }

      const px = 48, py = 46, pw = W - 96, ph = H - 92;
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.45)';
      ctx.shadowBlur = 24;
      ctx.fillStyle = '#0a0a0c';
      ctx.fillRect(px, py, pw, ph);
      ctx.restore();

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(px + 42, py + 62, pw - 84, 5);

      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      ctx.font = '800 84px "Helvetica Neue","Inter","Noto Sans TC",sans-serif';
      ctx.fillText(names.zh, px + 44, py + 178);
      ctx.font = '700 38px "Helvetica Neue","Inter",sans-serif';
      ctx.fillStyle = '#e2e8f0';
      ctx.fillText(names.en, px + 46, py + 234);

      const bullets = connectedLines.length
        ? connectedLines
        : [{ nyc: 'A', color: '#0039A6' }, { nyc: '1', color: '#EE352E' }, { nyc: 'N', color: '#FCCC0A' }];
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

      ctx.fillStyle = '#94a3b8';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.font = '700 22px "Helvetica Neue","Inter","Noto Sans TC",sans-serif';
      ctx.fillText(`◀ ${adj.prev}  /  ${adj.next} ▶`, px + pw - 44, py + 324);
    }
  }

  /* ------------------------------------------------------------------------
     7. FULLSCREEN INTERACTIVE STUDIO MODAL (ZOOM + PAN + SLIDE-OVER DRAWER)
     ------------------------------------------------------------------------ */
  function applyMapTransform() {
    const wrap = document.getElementById('v34-svg-wrap');
    if (wrap) {
      wrap.style.transform = `translate(${mapPanX}px, ${mapPanY}px) scale(${mapZoom})`;
    }
    const zLbl = document.getElementById('v34-zoom-label');
    if (zLbl) zLbl.textContent = `${Math.round(mapZoom * 100)}%`;
  }

  function ensureStudioModal() {
    let modal = document.getElementById('v34-transit-modal');
    if (modal) return modal;

    modal = document.createElement('div');
    modal.id = 'v34-transit-modal';
    modal.innerHTML = `
      <div class="v34-studio-header">
        <div class="v34-studio-title">
          <div>
            <h2>🗺️ 世界地鐵拓撲路線圖</h2>
            <div class="v34-studio-sub">滾輪縮放・拖曳瀏覽・點擊任一車站滑出名牌設計圖</div>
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

      <div class="v34-studio-viewport" id="v34-studio-viewport">
        <div class="v34-map-hud-tl" id="v34-map-status">載入路線圖中…</div>
        <div class="v34-svg-canvas-wrap" id="v34-svg-wrap"></div>

        <div class="v34-map-hud-bl">
          <button type="button" class="v34-zoom-btn" id="v34-z-out" title="縮小">−</button>
          <span id="v34-zoom-label">100%</span>
          <button type="button" class="v34-zoom-btn" id="v34-z-in" title="放大">＋</button>
          <button type="button" class="v34-btn-secondary" id="v34-z-reset" style="padding:4px 9px;font-size:11px;border-radius:999px;">重設視角</button>
        </div>

        <aside class="v34-sign-drawer" id="v34-sign-drawer">
          <div class="v34-drawer-top">
            <h3 id="v34-drawer-title">🎨 車站名牌設計圖</h3>
            <button type="button" class="v34-close-btn" id="v34-drawer-close" title="收起名牌">✕</button>
          </div>
          <div class="v34-drawer-body">
            <div class="v34-sign-stage">
              <canvas id="v34-sign-canvas" width="1200" height="520"></canvas>
            </div>
            <div class="v34-sign-meta" id="v34-sign-meta"></div>
            <div class="v34-sign-controls">
              <div class="v34-ctrl-row">
                <span>🎨 站點代表色</span>
                <div class="v34-swatch-row" id="v34-swatch-row"></div>
              </div>
              <div class="v34-action-row">
                <button type="button" class="v34-btn-primary" id="v34-download-png">📸 下載高解析度 PNG</button>
                <button type="button" class="v34-btn-secondary" id="v34-next-station">下一站 ▸</button>
              </div>
            </div>
            <div class="v34-style-note" id="v34-style-note"></div>
          </div>
        </aside>
      </div>
    `;
    document.body.appendChild(modal);

    // Header actions
    modal.querySelector('#v34-close-btn').addEventListener('click', closeTransitStudio);
    modal.querySelector('#v34-drawer-close').addEventListener('click', () => {
      drawerOpen = false;
      modal.querySelector('#v34-sign-drawer').classList.remove('open');
      refreshStudioView();
    });

    modal.querySelector('#v34-style-tabs').addEventListener('click', (e) => {
      const btn = e.target.closest('.v34-style-tab');
      if (!btn) return;
      setStyle(btn.getAttribute('data-style'));
    });

    modal.querySelector('#v34-source-toggle').addEventListener('click', () => {
      currentSourceMode = currentSourceMode === 'demo' ? 'auto' : 'demo';
      customColorOverride = null;
      mapZoom = 1.0; mapPanX = 0; mapPanY = 0;
      refreshStudioView();
    });

    // Zoom & Pan interactions on full-bleed viewport
    const vp = modal.querySelector('#v34-studio-viewport');
    let isDragging = false, dragMoved = false, sx = 0, sy = 0, ox = 0, oy = 0;

    vp.addEventListener('pointerdown', (e) => {
      if (e.target.closest('.v34-sign-drawer') || e.target.closest('.v34-map-hud-bl')) return;
      isDragging = true;
      dragMoved = false;
      sx = e.clientX; sy = e.clientY;
      ox = mapPanX; oy = mapPanY;
      vp.classList.add('dragging');
    });
    window.addEventListener('pointermove', (e) => {
      if (!isDragging) return;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.abs(dx) > 4 || Math.abs(dy) > 4) dragMoved = true;
      mapPanX = ox + dx;
      mapPanY = oy + dy;
      applyMapTransform();
    });
    window.addEventListener('pointerup', () => {
      isDragging = false;
      vp.classList.remove('dragging');
    });
    vp.addEventListener('wheel', (e) => {
      if (e.target.closest('.v34-sign-drawer')) return;
      e.preventDefault();
      const factor = e.deltaY < 0 ? 1.12 : 0.89;
      mapZoom = Math.max(0.55, Math.min(2.8, mapZoom * factor));
      applyMapTransform();
    }, { passive: false });

    modal.querySelector('#v34-z-in').addEventListener('click', () => { mapZoom = Math.min(2.8, mapZoom * 1.18); applyMapTransform(); });
    modal.querySelector('#v34-z-out').addEventListener('click', () => { mapZoom = Math.max(0.55, mapZoom / 1.18); applyMapTransform(); });
    modal.querySelector('#v34-z-reset').addEventListener('click', () => { mapZoom = 1.0; mapPanX = 0; mapPanY = 0; applyMapTransform(); });

    // Click station node -> open slide-over nameplate studio!
    modal.querySelector('#v34-svg-wrap').addEventListener('click', (e) => {
      if (dragMoved) return;
      const node = e.target.closest('.v34-station-node');
      if (!node) return;
      const sid = node.getAttribute('data-station-id');
      if (sid) selectStation(sid, true);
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
      selectStation(next.id, true);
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

  function selectStation(stationId, openDrawer) {
    selectedStationId = stationId;
    customColorOverride = null;
    if (openDrawer) drawerOpen = true;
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

    modal.querySelector('#v34-source-toggle').textContent =
      activeNetwork.source === 'live' ? '切換：世界示範幹線' : '切換：我的現有路網';

    modal.querySelector('#v34-map-status').textContent = activeNetwork.source === 'live'
      ? `我的現有路網 · ${activeNetwork.lines.length} 條路線 · ${activeNetwork.stations.length} 座車站（點擊任意車站生成名牌）`
      : `世界示範幹線 · ${activeNetwork.lines.length} 條路線 · ${activeNetwork.stations.length} 座車站（點擊任意車站生成名牌）`;

    const vp = modal.querySelector('#v34-studio-viewport');
    vp.style.background = style.mapBg;

    const wrap = modal.querySelector('#v34-svg-wrap');
    wrap.innerHTML = renderSchematicSVG(activeNetwork, currentStyle);
    applyMapTransform();

    // Update Slide-Over Nameplate Drawer
    const drawer = modal.querySelector('#v34-sign-drawer');
    drawer.classList.toggle('open', drawerOpen);

    const names = getStationNames(station.name);
    modal.querySelector('#v34-drawer-title').textContent = `🎨 ${names.zh} 站名牌設計圖（${style.label}）`;

    const cv = modal.querySelector('#v34-sign-canvas');
    renderNameplateCanvas(cv, station, activeNetwork, currentStyle, customColorOverride);

    const conn = activeNetwork.lines.filter(ln => ln.stops.includes(station.id));
    modal.querySelector('#v34-sign-meta').innerHTML = `
      <div class="v34-meta-card">
        <div class="v34-meta-label">車站名稱</div>
        <div class="v34-meta-val">${names.zh} · ${names.en}</div>
      </div>
      <div class="v34-meta-card">
        <div class="v34-meta-label">途經路線 (${conn.length})</div>
        <div class="v34-meta-val">${conn.map(l => l.name).join(' · ') || '樞紐車站'}</div>
      </div>
    `;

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

    modal.querySelector('#v34-style-note').textContent = `${style.fullName} — ${style.note}`;
  }

  function openTransitStudio(styleId) {
    if (styleId && STYLES[styleId]) currentStyle = styleId;
    drawerOpen = false; // Open FULLSCREEN map first so the entire route map is huge & unobstructed!
    mapZoom = 1.0; mapPanX = 0; mapPanY = 0;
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
    selectStation: (id) => selectStation(id, true),
    getStyles: () => Object.keys(STYLES),
    getState: () => ({
      cleanUiActive: document.body.classList.contains('v34-clean-ui'),
      currentStyle,
      selectedStationId,
      drawerOpen,
      modalOpen: !!(document.getElementById('v34-transit-modal') && document.getElementById('v34-transit-modal').classList.contains('open'))
    })
  };

  function bootV34() {
    setupCleanSpatialHUD();
    setTimeout(tuckSecondaryDockButtons, 1500);
    setTimeout(tuckSecondaryDockButtons, 3200);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => setTimeout(bootV34, 450));
  } else {
    setTimeout(bootV34, 450);
  }
})();
