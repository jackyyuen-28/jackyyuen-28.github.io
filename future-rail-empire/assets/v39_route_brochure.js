/* ==========================================================================
   V39.0 Custom Line Color Picker + Official Route Brochure & Auto-Article
   assets/v39_route_brochure.js
   ========================================================================== */
(function () {
  if (window.__V39_BROCHURE_LOADED) return;
  window.__V39_BROCHURE_LOADED = true;

  const COLOR_STORAGE_KEY = 'orbit_v39_line_colors_v1';

  const PRESET_COLORS = [
    '#C8102E', '#0075C2', '#009E49', '#F7941D', '#7E3F98', '#0097A7',
    '#E5007E', '#003CA6', '#80C241', '#FCCC0A', '#8D5B2B', '#1E293B'
  ];

  const STOCK_SPECS = {
    ss8:          { zh: 'SS8 普速電力機車', en: 'SS8 Classic Electric', speed: 160, cap: 920, power: '4.8 MW', tractionZh: '交流電力牽引', tractionEn: 'AC Electric', amenZh: '軟臥／硬座、餐車', amenEn: 'Sleeper / Dining Car' },
    crh2a:        { zh: 'CRH2A 和諧城際動車組', en: 'CRH2A Intercity EMU', speed: 250, cap: 610, power: '7.2 MW', tractionZh: '動力分散式高鐵', tractionEn: 'Distributed EMU', amenZh: '高速 Wi-Fi、充電座、輕食吧', amenEn: 'Wi-Fi, Power Outlets, Café' },
    n700s:        { zh: 'N700S 希望號新幹線', en: 'Shinkansen N700S Supreme', speed: 300, cap: 1323, power: '17.0 MW', tractionZh: '全主動懸掛電力高鐵', tractionEn: 'Active-Suspension HSR', amenZh: '綠色車廂、靜音客艙、車站便當', amenEn: 'Green Car, Quiet Cabin, Ekiben' },
    tgv_m:        { zh: 'TGV-M 雙層高速列車', en: 'TGV-M Avelia Horizon', speed: 320, cap: 740, power: '11.2 MW', tractionZh: '多電壓跨國電力高鐵', tractionEn: 'Multi-System HSR', amenZh: '雙層觀景座、法式餐吧車廂', amenEn: 'Double-Deck Bistro Car' },
    e5_hayabusa:  { zh: 'E5 系隼號新幹線', en: 'Shinkansen E5 Hayabusa', speed: 320, cap: 731, power: '12.0 MW', tractionZh: '長鼻空氣動力高鐵', tractionEn: 'Aero-Nose HSR', amenZh: 'GranClass 特等艙、專屬乘務', amenEn: 'GranClass Suite, Attendant' },
    cr400af:      { zh: 'CR400AF 復興號標杆動車', en: 'CR400AF Fuxing HSR', speed: 350, cap: 1193, power: '10.4 MW', tractionZh: '標準動車組高鐵', tractionEn: 'Standard 350 HSR', amenZh: '商務魚骨艙、5G 覆蓋、熱食餐車', amenEn: 'Business Pods, 5G, Hot Dining' },
    ice4:         { zh: 'ICE 4 / 紅箭 1000', en: 'ICE 4 / Frecciarossa 1000', speed: 360, cap: 830, power: '13.6 MW', tractionZh: '歐盟四電壓跨國高鐵', tractionEn: 'Quad-Voltage Euro HSR', amenZh: '行政會議艙、全景窗、歐陸餐車', amenEn: 'Executive Lounge, Euro Bistro' },
    cr450:        { zh: 'CR450 新一代 400km/h 高鐵', en: 'CR450 Next-Gen 400 HSR', speed: 400, cap: 1050, power: '14.5 MW', tractionZh: '永磁同步超高速高鐵', tractionEn: 'PM-Sync 400 HSR', amenZh: '超靜音氣密客艙、智能調光窗', amenEn: 'Acoustic-Sealed, Smart Glass' },
    l0_maglev:    { zh: 'L0 系超導磁浮列車 ⚡', en: 'L0 Series SCMaglev ⚡', speed: 505, cap: 1000, power: '28.0 MW', tractionZh: '低溫超導磁懸浮', tractionEn: 'Superconducting Maglev', amenZh: '無輪軌零震動、頭等全景艙', amenEn: 'Zero-Friction Levitation Cabin' },
    cr600_maglev: { zh: 'CR600 歐亞高速磁浮 ⚡', en: 'CR600 Eurasia Maglev ⚡', speed: 600, cap: 960, power: '34.0 MW', tractionZh: '常導電磁高速磁浮', tractionEn: '600 km/h High-Speed Maglev', amenZh: '跨洲極速商務艙、衛星高速網', amenEn: 'Transcontinental Suites, Sat-WiFi' },
    cruise_royal: { zh: '👑 歐亞四季東方郵輪號', en: '👑 Royal Orient Rail Cruise', speed: 160, cap: 240, power: '6.5 MW', tractionZh: '奢華觀光專列', tractionEn: 'Luxury Heritage Express', amenZh: '獨立套房、米芝蓮餐車、觀景沙龍', amenEn: 'Private Suites, Fine Dining, Salon' }
  };

  let customColors = {};
  try {
    customColors = JSON.parse(localStorage.getItem(COLOR_STORAGE_KEY) || '{}') || {};
  } catch (e) { customColors = {}; }

  let currentTone = 'official'; // 'official' | 'magazine'
  let activeBrochureCtx = null;

  function saveColors() {
    try { localStorage.setItem(COLOR_STORAGE_KEY, JSON.stringify(customColors)); } catch (e) {}
  }

  function getLineColor(lineId, fallbackHex) {
    if (lineId && customColors[lineId]) return customColors[lineId];
    return fallbackHex || '#0075C2';
  }

  function setLineColor(lineId, hex) {
    if (!lineId || !/^#[0-9a-fA-F]{6}$/.test(hex)) return;
    customColors[lineId] = hex.toUpperCase();
    saveColors();
    // Sync to live game state.lines so main world map also reflects it
    try {
      const st = (typeof window.getEurasiaState === 'function' && window.getEurasiaState()) ||
                 (window.__RAIL_API && typeof window.__RAIL_API.getState === 'function' && window.__RAIL_API.getState());
      if (st && Array.isArray(st.lines)) {
        const target = st.lines.find(l => l && l.id === lineId);
        if (target) target.color = hex.toUpperCase();
      }
    } catch (e) {}
    if (window.V34_STUDIO && typeof window.V34_STUDIO.refresh === 'function') {
      window.V34_STUDIO.refresh();
    }
    if (activeBrochureCtx && activeBrochureCtx.line && activeBrochureCtx.line.id === lineId) {
      activeBrochureCtx.line.color = hex.toUpperCase();
      renderBrochure();
    }
  }

  function isEnglishUI() {
    try {
      const sp = new URLSearchParams(window.location.search || '');
      const qLang = (sp.get('lang') || '').toLowerCase();
      if (qLang.startsWith('zh')) return false;
      if (qLang.startsWith('en')) return true;
      const docLang = (document.documentElement.lang || '').toLowerCase();
      if (docLang.startsWith('zh')) return false;
      if (docLang.startsWith('en')) return true;
    } catch (e) {}
    return false;
  }

  function isLightHex(hex) {
    const c = String(hex || '#0075C2').replace('#', '');
    if (c.length !== 6) return false;
    const r = parseInt(c.slice(0, 2), 16);
    const g = parseInt(c.slice(2, 4), 16);
    const b = parseInt(c.slice(4, 6), 16);
    return (0.299 * r + 0.587 * g + 0.114 * b) > 175;
  }

  function escHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  /* ------------------------------------------------------------------------
     HAVERSINE DISTANCE, TRAVEL TIME, FARE & TIMETABLE MATH
     ------------------------------------------------------------------------ */
  function haversineKm(a, b) {
    if (!a || !b || typeof a.lat !== 'number' || typeof b.lat !== 'number') return 180;
    const toRad = d => (d * Math.PI) / 180;
    const R = 6371;
    const dLat = toRad(b.lat - a.lat);
    const dLon = toRad((b.lng || 0) - (a.lng || 0));
    const lat1 = toRad(a.lat);
    const lat2 = toRad(b.lat);
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
    const gc = 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
    // Apply 1.18 real-world railway alignment curvature factor
    return Math.max(25, Math.round(gc * 1.18));
  }

  function formatDuration(mins, en) {
    const m = Math.max(1, Math.round(mins));
    const h = Math.floor(m / 60);
    const rem = m % 60;
    if (h === 0) return en ? `${rem} min` : `${rem} 分鐘`;
    return en ? `${h}h ${String(rem).padStart(2, '0')}m` : `${h} 小時 ${String(rem).padStart(2, '0')} 分`;
  }

  function computeLineMetrics(line, net) {
    const stById = new Map((net.stations || []).map(s => [s.id, s]));
    const stock = STOCK_SPECS[line.stockId] || STOCK_SPECS.cr400af;
    const isExpress = line.serviceType === 'express' || line.serviceType === 'rapid';
    const avgSpeed = Math.round(stock.speed * (isExpress ? 0.84 : 0.74));
    const dwellMin = stock.speed >= 450 ? 4 : isExpress ? 3 : 4;
    const farePerKm = stock.speed >= 450 ? 0.24 : stock.speed >= 300 ? 0.16 : 0.11;

    const stops = (line.stops || []).map(id => stById.get(id)).filter(Boolean);
    const rows = [];
    let cumKm = 0;
    let cumMin = 0;

    stops.forEach((st, idx) => {
      let segKm = 0;
      let segMin = 0;
      if (idx > 0) {
        segKm = haversineKm(stops[idx - 1], st);
        segMin = Math.max(10, Math.round((segKm / avgSpeed) * 60) + (idx > 1 ? dwellMin : 0));
        cumKm += segKm;
        cumMin += segMin;
      }
      const stdFare = idx === 0 ? 0 : Math.max(8, Math.round(cumKm * farePerKm));
      rows.push({
        id: st.id,
        rawName: st.name,
        segKm,
        cumKm,
        cumMin,
        dwellMin: (idx === 0 || idx === stops.length - 1) ? 0 : dwellMin,
        stdFare
      });
    });

    const trains = Math.max(1, Number(line.trainCount) || 1);
    const roundTripMin = Math.max(40, cumMin * 2 + 30);
    const headwayMin = Math.max(6, Math.min(180, Math.round(roundTripMin / trains)));
    const dailyTrips = Math.max(2, Math.min(120, Math.round((17 * 60) / headwayMin)));
    const stdTotal = rows.length ? rows[rows.length - 1].stdFare : 45;

    return {
      stock,
      avgSpeed,
      rows,
      totalKm: cumKm,
      totalMin: cumMin,
      trains,
      headwayMin,
      dailyTrips,
      fares: {
        std: stdTotal,
        first: Math.round(stdTotal * 1.65),
        biz: Math.round(stdTotal * 2.55)
      }
    };
  }

  /* ------------------------------------------------------------------------
     AUTO-GENERATED EDITORIAL ROUTE ARTICLE (ZH & EN, 2 TONES)
     ------------------------------------------------------------------------ */
  function generateArticle(line, metrics, stopLabels, en, tone) {
    const origin = stopLabels[0] || '';
    const dest = stopLabels[stopLabels.length - 1] || '';
    const mids = stopLabels.slice(1, -1);
    const midStr = mids.length
      ? (en ? mids.slice(0, 3).join(', ') + (mids.length > 3 ? ` and ${mids.length - 3} more stations` : '') : mids.slice(0, 3).join('、') + (mids.length > 3 ? ` 等 ${mids.length} 座車站` : ''))
      : (en ? 'non-stop direct express' : '全線直達不停站');
    const spanZh = metrics.totalKm >= 2500 ? '跨洲際超長途幹線' : metrics.totalKm >= 800 ? '跨區域高速幹線' : '黃金都會城際快線';
    const spanEn = metrics.totalKm >= 2500 ? 'transcontinental flagship corridor' : metrics.totalKm >= 800 ? 'inter-regional high-speed trunk line' : 'metropolitan express corridor';
    const dur = formatDuration(metrics.totalMin, en);
    const stockName = en ? metrics.stock.en : metrics.stock.zh;

    if (!en) {
      if (tone === 'magazine') {
        return [
          `清晨 06:00，第一班「${line.name}」自 ${origin} 準時滑出月台。這條全長約 ${metrics.totalKm.toLocaleString()} 公里的${spanZh}，由最高營運時速達 ${metrics.stock.speed} km/h 的 ${stockName} 擔綱主力，沿途串連 ${midStr}，僅需 ${dur} 即可直抵終點 ${dest}。`,
          `車廂內配備${metrics.stock.amenZh}，平均每 ${metrics.headwayMin} 分鐘開出一班（每日對開約 ${metrics.dailyTrips} 班次）。無論是清晨趕赴會議的商務旅客，抑或渴望沿鐵道欣賞窗外地理風貌的慢旅者，都能以親民的 $${metrics.fares.std} 標準票價，享受穩定、準點且零塞車的陸路飛行體驗。`
        ];
      }
      return [
        `【官方路線簡介】「${line.name}」為本局重點營運之${spanZh}，起自 ${origin}、終抵 ${dest}，共設 ${stopLabels.length} 座車站（途經 ${midStr}），營業里程約 ${metrics.totalKm.toLocaleString()} 公里。全線採用 ${stockName}（${metrics.stock.tractionZh}，商業均速約 ${metrics.avgSpeed} km/h），全程標準行車時間約 ${dur}。`,
        `【班次與訂票須知】現時投入 ${metrics.trains} 列編組運行，首班車 06:00、末班車 23:00，平均班距約 ${metrics.headwayMin} 分鐘。旅客可於開車前預訂標準座（$${metrics.fares.std}）、頭等座（$${metrics.fares.first}）或商務／特等座（$${metrics.fares.biz}）；建議於節慶及商旅尖峰時段提前 3 天預訂指定席。`
      ];
    } else {
      if (tone === 'magazine') {
        return [
          `At 06:00 sharp, the first "${line.name}" glides smoothly out of ${origin}. Stretching ${metrics.totalKm.toLocaleString()} km as a ${spanEn}, this flagship service is powered by the ${stockName} (top speed ${metrics.stock.speed} km/h), linking ${midStr} before arriving at ${dest} in just ${dur}.`,
          `With ${metrics.stock.amenEn.toLowerCase()} onboard and departures roughly every ${metrics.headwayMin} minutes (~${metrics.dailyTrips} daily services), passengers trade airport queues for seamless city-center-to-city-center comfort starting at $${metrics.fares.std} Standard Class.`
        ];
      }
      return [
        `Official Service Overview: "${line.name}" operates as a premier ${spanEn} connecting ${origin} and ${dest} across ${stopLabels.length} stations (${midStr}), covering approximately ${metrics.totalKm.toLocaleString()} km. Served by ${stockName} (${metrics.stock.tractionEn}, average commercial speed ${metrics.avgSpeed} km/h), end-to-end journey time is ${dur}.`,
        `Schedule & Ticketing: Currently operated by ${metrics.trains} active trainset(s) from 06:00 to 23:00 at ~${metrics.headwayMin}-minute intervals. Reference end-to-end fares are $${metrics.fares.std} (Standard), $${metrics.fares.first} (First), and $${metrics.fares.biz} (Business/Suite). Seat reservations are recommended during peak travel waves.`
      ];
    }
  }

  /* ------------------------------------------------------------------------
     BROCHURE MODAL RENDERER
     ------------------------------------------------------------------------ */
  function openBrochure(line, net, styleId) {
    if (!window.V40_STATION_DB && window.__RAIL_LOADER && typeof window.__RAIL_LOADER.loadV40DB === 'function') {
      window.__RAIL_LOADER.loadV40DB().then(() => {
        const ov = document.getElementById('v39-brochure-overlay');
        if (ov && ov.classList.contains('open')) openBrochure(line, net, styleId);
      }).catch(() => {});
    }
    activeBrochureCtx = { line: Object.assign({}, line), net, styleId: styleId || 'mtr' };
    if (!document.getElementById('v39-brochure-backdrop')) {
      const bd = document.createElement('div');
      bd.id = 'v39-brochure-backdrop';
      bd.innerHTML = `<div id="v39-brochure-sheet" role="dialog" aria-modal="true"></div>`;
      bd.addEventListener('click', (e) => { if (e.target === bd) closeBrochure(); });
      document.body.appendChild(bd);
    }
    document.getElementById('v39-brochure-backdrop').classList.add('open');
    renderBrochure();
  }

  function closeBrochure() {
    const bd = document.getElementById('v39-brochure-backdrop');
    if (bd) bd.classList.remove('open');
  }

  function getDisplayPair(rawName, styleId) {
    try {
      if (window.V34_STUDIO && typeof window.V34_STUDIO.getStationLabelPair === 'function') {
        return window.V34_STUDIO.getStationLabelPair(rawName, styleId);
      }
    } catch (e) {}
    return { primary: rawName, secondary: '' };
  }

  function renderBrochure() {
    const sheet = document.getElementById('v39-brochure-sheet');
    if (!sheet || !activeBrochureCtx) return;
    const { line, net, styleId } = activeBrochureCtx;
    const en = isEnglishUI();
    const color = getLineColor(line.id, line.color);
    const darkInk = isLightHex(color);
    const metrics = computeLineMetrics(line, net);

    const stopPairs = metrics.rows.map(r => getDisplayPair(r.rawName, styleId));
    const stopPrimaries = stopPairs.map(p => p.primary);
    const origin = stopPrimaries[0] || '';
    const dest = stopPrimaries[stopPrimaries.length - 1] || '';
    const paragraphs = generateArticle(line, metrics, stopPrimaries, en, currentTone);

    const presetHtml = PRESET_COLORS.map(hex =>
      `<button type="button" class="v39-preset-dot" data-preset="${hex}" style="background:${hex}" title="${hex}"></button>`
    ).join('');

    sheet.innerHTML = `
      <div class="v39-masthead ${darkInk ? 'dark-ink' : ''}" style="background:${color}">
        <div class="v39-mast-left">
          <div class="v39-mast-kicker">${en ? 'OFFICIAL ROUTE LEAFLET & TIMETABLE' : '官方路線介紹單張 · 乘車時刻與車費指南'}</div>
          <div class="v39-mast-title">
            <span class="v39-code-pill">${escHtml((line.code || 'HSR').toUpperCase())}</span>
            <span>${escHtml(line.name)}</span>
          </div>
          <div class="v39-mast-termini">${escHtml(origin)} ⇄ ${escHtml(dest)} · ${metrics.rows.length} ${en ? 'Stations' : '座車站'} · ${metrics.totalKm.toLocaleString()} km</div>
        </div>
        <div class="v39-mast-actions">
          <button type="button" class="v39-mast-btn" id="v39-print-btn">🖨️ ${en ? 'Print / PDF' : '列印／另存單張'}</button>
          <button type="button" class="v39-mast-btn" id="v39-close-btn">✕</button>
        </div>
      </div>
      <div class="v39-color-bar">
        <span>🎨 ${en ? 'Line Color:' : '路線代表色（即時同步路線圖）：'}</span>
        ${presetHtml}
        <label class="v39-color-wrap" style="background:${color}" title="${en ? 'Custom color' : '自訂任意顏色'}">
          <input type="color" id="v39-custom-color" value="${color}">
        </label>
      </div>
      <div class="v39-body">
        <div class="v39-spec-strip">
          <div class="v39-spec-box"><div class="v39-spec-label">${en ? 'Total Distance' : '全線總里程'}</div><div class="v39-spec-val">${metrics.totalKm.toLocaleString()} km</div></div>
          <div class="v39-spec-box"><div class="v39-spec-label">${en ? 'Fastest Journey' : '全程乘車時間'}</div><div class="v39-spec-val">${formatDuration(metrics.totalMin, en)}</div></div>
          <div class="v39-spec-box"><div class="v39-spec-label">${en ? 'Avg Headway' : '預訂班距'}</div><div class="v39-spec-val">${en ? `Every ${metrics.headwayMin}m` : `每 ${metrics.headwayMin} 分鐘`}</div></div>
          <div class="v39-spec-box"><div class="v39-spec-label">${en ? 'Standard Fare' : '全程標準車費'}</div><div class="v39-spec-val">$${metrics.fares.std}</div></div>
        </div>

        <div class="v39-article-card" style="border-left-color:${color}">
          <div class="v39-article-head">
            <div class="v39-article-title">📰 ${en ? 'Route Feature & Guide' : '自動撰寫路線專文'}</div>
            <button type="button" class="v39-tone-btn" id="v39-tone-toggle">
              🔄 ${currentTone === 'official' ? (en ? 'Switch to Travel Feature' : '切換為：旅遊雜誌特寫') : (en ? 'Switch to Official Guide' : '切換為：官方乘車指南')}
            </button>
          </div>
          ${paragraphs.map(p => `<p class="v39-article-prose">${escHtml(p)}</p>`).join('')}
        </div>

        <div class="v39-two-col">
          <div class="v39-section-card">
            <div class="v39-section-h">
              <span>🚉 ${en ? 'Station Directory, Distances & Fares' : '沿途車站、站間距離、時間與車費表'}</span>
              <span style="font-size:11px;color:#64748b">${en ? 'From Origin' : '起點累計'}</span>
            </div>
            <table class="v39-stop-table">
              <thead>
                <tr>
                  <th>${en ? 'Station' : '車站名稱'}</th>
                  <th>${en ? 'Leg' : '站間'}</th>
                  <th>${en ? 'Total' : '累計'}</th>
                  <th>${en ? 'Time' : '時間'}</th>
                  <th>${en ? 'Fare' : '車費'}</th>
                </tr>
              </thead>
              <tbody>
                ${metrics.rows.map((r, idx) => {
                  const pair = stopPairs[idx];
                  const isTerm = idx === 0 || idx === metrics.rows.length - 1;
                  return `
                    <tr>
                      <td>
                        <div class="v39-stop-node">
                          <span class="v39-stop-dot ${isTerm ? 'term' : ''}" style="border-color:${color};${isTerm ? `background:${color}` : ''}"></span>
                          <div>
                            <div class="v40-stop-link" data-station="${escHtml(r.rawName)}" style="font-weight:700;color:#0f172a" title="${en ? 'Open station guide' : '閱讀本站深度專文'}">${escHtml(pair.primary)} <span style="font-size:10px;opacity:0.75">📖</span></div>
                            ${pair.secondary ? `<div class="v39-stop-sub">${escHtml(pair.secondary)}</div>` : ''}
                            ${(() => {
                              const rec = window.V40_STATION_GUIDE && window.V40_STATION_GUIDE.resolve ? window.V40_STATION_GUIDE.resolve(r.rawName) : null;
                              if (!rec || !rec.rec) return '';
                              const sight = String(rec.rec[4] || '').split(/[、,，/]/)[0].trim();
                              const food = String(rec.rec[5] || '').split(/[、,，/]/)[0].trim();
                              if (!sight && !food) return '';
                              return `<div class="v42-stop-culture">${sight ? `<span class="v42-culture-chip">🏛️ ${escHtml(sight)}</span>` : ''}${food ? `<span class="v42-culture-chip food">🍜 ${escHtml(food)}</span>` : ''}</div>`;
                            })()}
                          </div>
                        </div>
                      </td>
                      <td>${idx === 0 ? '—' : `${r.segKm} km`}</td>
                      <td><strong>${r.cumKm} km</strong></td>
                      <td>${idx === 0 ? '00:00' : formatDuration(r.cumMin, en)}</td>
                      <td><strong>${idx === 0 ? '—' : `$${r.stdFare}`}</strong></td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>

          <div style="display:flex;flex-direction:column;gap:14px;">
            <div class="v39-section-card">
              <div class="v39-section-h"><span>🚄 ${en ? 'Assigned Rolling Stock' : '使用車輛規格檔案'}</span></div>
              <div class="v39-kv-list">
                <div class="v39-kv"><span>${en ? 'Train Model' : '主力車型'}</span><strong>${escHtml(en ? metrics.stock.en : metrics.stock.zh)}</strong></div>
                <div class="v39-kv"><span>${en ? 'Top / Avg Speed' : '最高／商業均速'}</span><strong>${metrics.stock.speed} / ${metrics.avgSpeed} km/h</strong></div>
                <div class="v39-kv"><span>${en ? 'Traction' : '牽引動力'}</span><strong>${escHtml(en ? metrics.stock.tractionEn : metrics.stock.tractionZh)}</strong></div>
                <div class="v39-kv"><span>${en ? 'Capacity / Output' : '定額載客／功率'}</span><strong>${metrics.stock.cap} pax · ${metrics.stock.power}</strong></div>
                <div class="v39-kv"><span>${en ? 'Amenities' : '車廂設施'}</span><strong>${escHtml(en ? metrics.stock.amenEn : metrics.stock.amenZh)}</strong></div>
              </div>
            </div>

            <div class="v39-section-card">
              <div class="v39-section-h"><span>🎫 ${en ? 'Timetable & Fare Classes' : '預訂班次與三等艙車費'}</span></div>
              <div class="v39-kv-list">
                <div class="v39-kv"><span>${en ? 'Service Hours' : '首班／末班車'}</span><strong>06:00 – 23:00</strong></div>
                <div class="v39-kv"><span>${en ? 'Fleet / Daily Trips' : '投入編組／日班次'}</span><strong>${metrics.trains} ${en ? 'sets' : '列'} · ~${metrics.dailyTrips} ${en ? 'trips/day' : '班/日'}</strong></div>
                <div class="v39-kv"><span>${en ? 'Standard Class' : '標準座（二等座）'}</span><strong>$${metrics.fares.std}</strong></div>
                <div class="v39-kv"><span>${en ? 'First Class' : '頭等座（一等座）'}</span><strong>$${metrics.fares.first}</strong></div>
                <div class="v39-kv"><span>${en ? 'Business / Suite' : '商務／特等座'}</span><strong>$${metrics.fares.biz}</strong></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    sheet.querySelector('#v39-close-btn').addEventListener('click', closeBrochure);
    sheet.querySelectorAll('.v40-stop-link').forEach(el => {
      el.addEventListener('click', () => {
        if (window.V40_STATION_GUIDE) window.V40_STATION_GUIDE.open(el.dataset.station);
      });
    });
    sheet.querySelector('#v39-tone-toggle').addEventListener('click', () => {
      currentTone = currentTone === 'official' ? 'magazine' : 'official';
      renderBrochure();
    });
    sheet.querySelectorAll('[data-preset]').forEach(dot => {
      dot.addEventListener('click', () => setLineColor(line.id, dot.dataset.preset));
    });
    sheet.querySelector('#v39-custom-color').addEventListener('input', (e) => {
      setLineColor(line.id, e.target.value);
    });
    sheet.querySelector('#v39-print-btn').addEventListener('click', () => {
      const w = window.open('', '_blank', 'width=960,height=800');
      if (!w) { window.print(); return; }
      w.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>${escHtml(line.name)}</title><link rel="stylesheet" href="assets/v39_route_brochure.css?v=390"><style>body{margin:0;background:#fcfaf5;}#v39-brochure-sheet{width:100%;max-height:none;box-shadow:none;border:none;border-radius:0;}.v39-color-bar,.v39-mast-actions,.v39-tone-btn{display:none !important;}</style></head><body><div id="v39-brochure-sheet">${sheet.innerHTML}</div><script>setTimeout(()=>window.print(),350);</script></body></html>`);
      w.document.close();
    });
  }

  window.V39_BROCHURE = {
    version: '39.0',
    getLineColor,
    setLineColor,
    openBrochure,
    closeBrochure
  };
})();
