/* ==========================================================================
   V18 Modular Station Interior Architect (Zero SVG, 10 Real-Photo Modules)
   + Browseable World Stations & Ekiben Illustrated Encyclopedia Gallery
   assets/v18_station_architect.js
   ========================================================================== */
(function () {
  'use strict';

  const STORAGE_KEY = 'v18_station_modules';

  const SLOTS = [
    { id: 'hall',       label: '① 候車大堂格局',   short: '大堂格局' },
    { id: 'platform',   label: '② 月台與股道配置', short: '月台股道' },
    { id: 'gate',       label: '③ 檢票與通關系統', short: '檢票通關' },
    { id: 'commercial', label: '④ 商業與貴賓服務', short: '商業貴賓' },
    { id: 'transit',    label: '⑤ 站城接駁與聯運', short: '站城聯運' }
  ];

  const MODULES = {
    hall: [
      {
        id: 'hall_glass',
        name: '現代流線玻璃穹頂大堂',
        tag: '高運量標配',
        img: 'assets/station_modules/mod_hall_glass.webp',
        cost: 0,
        paxHr: 12000,
        clearanceSec: 0,
        rentM: 12,
        satBonus: 4,
        turnaroundPct: 5,
        desc: '大跨度無柱鋼網架與全採光流線天窗，視覺開闊且動線直覺，適合超高客流的高鐵樞紐。'
      },
      {
        id: 'hall_heritage',
        name: '古典石拱鐘樓大堂',
        tag: '百年地標美學',
        img: 'assets/station_modules/mod_hall_heritage.webp',
        cost: 180,
        paxHr: 9500,
        clearanceSec: 0,
        rentM: 22,
        satBonus: 11,
        turnaroundPct: 2,
        desc: '挑高石砌拱廊配搭復古黃銅鐘樓與自然天窗，大幅提升城市觀光魅力與商業品牌溢價。'
      }
    ],
    platform: [
      {
        id: 'plat_hsr',
        name: '雙島四線高鐵標準月台',
        tag: '高鐵標準',
        img: 'assets/station_modules/mod_plat_hsr.webp',
        cost: 0,
        paxHr: 10000,
        clearanceSec: 0,
        rentM: 6,
        satBonus: 3,
        turnaroundPct: 8,
        desc: '配備全高式防風安全幕門與 LED 動態車廂導引，支援 350 km/h 級高速動車組高頻折返。'
      },
      {
        id: 'plat_maglev',
        name: '高鐵＋600km/h 超導磁浮共構月台',
        tag: '極速雙層共構',
        img: 'assets/station_modules/mod_plat_maglev.webp',
        cost: 360,
        paxHr: 18500,
        clearanceSec: -4,
        rentM: 18,
        satBonus: 10,
        turnaroundPct: 22,
        desc: '上下雙層立體共構軌道，讓 350 km/h 高鐵與 600 km/h 超導磁浮實現同站垂直 3 分鐘極速轉乘。'
      }
    ],
    gate: [
      {
        id: 'gate_face',
        name: 'AI 人臉識別極速通關閘機陣列',
        tag: '無感秒過',
        img: 'assets/station_modules/mod_gate_face.webp',
        cost: 120,
        paxHr: 14000,
        clearanceSec: -18,
        rentM: 4,
        satBonus: 7,
        turnaroundPct: 6,
        desc: '32 通道生物識別與毫米波無感安檢陣列，尖峰時段旅客免掏證件 2 秒極速入閘。'
      },
      {
        id: 'gate_border',
        name: '跨境「一地兩檢」國際聯檢大廳',
        tag: '跨國樞紐專用',
        img: 'assets/station_modules/mod_gate_border.webp',
        cost: 280,
        paxHr: 11500,
        clearanceSec: -10,
        rentM: 16,
        satBonus: 9,
        turnaroundPct: 10,
        desc: '仿效香港西九龍與倫敦聖潘克拉斯國際聯檢架構，單站完成兩地海關手續，大幅刺激跨國長途客源。'
      }
    ],
    commercial: [
      {
        id: 'retail_ekiben',
        name: '駅弁美食街與鐵道手信商店街',
        tag: '高客流現金牛',
        img: 'assets/station_modules/mod_retail_ekiben.webp',
        cost: 140,
        paxHr: 3000,
        clearanceSec: 0,
        rentM: 38,
        satBonus: 8,
        turnaroundPct: 0,
        desc: '集結全國名物駅弁、現煮咖啡與鐵道限定模型商店，將候車人流轉化為穩定高毛利商業租金。'
      },
      {
        id: 'lounge_vip',
        name: '頭等艙行政貴賓廳與景觀酒廊',
        tag: '高端商務溢價',
        img: 'assets/station_modules/mod_lounge_vip.webp',
        cost: 240,
        paxHr: 1800,
        clearanceSec: -5,
        rentM: 28,
        satBonus: 14,
        turnaroundPct: 4,
        desc: '全景落地窗俯瞰軌道車陣，提供米芝蓮輕食、私密會議室與專屬直達月台電梯，鎖定高淨值商務客。'
      }
    ],
    transit: [
      {
        id: 'transit_metro',
        name: '地鐵無縫地下轉乘層',
        tag: '都會高頻通勤',
        img: 'assets/station_modules/mod_transit_metro.webp',
        cost: 160,
        paxHr: 15000,
        clearanceSec: -6,
        rentM: 14,
        satBonus: 7,
        turnaroundPct: 5,
        desc: '月台下方直連市區多條地鐵與快線，免出站淋雨即可快速疏散每小時數萬名通勤旅客。'
      },
      {
        id: 'transit_skyport',
        name: '空中花園觀景台與空鐵聯運接駁',
        tag: '全球頂級門戶',
        img: 'assets/station_modules/mod_transit_skyport.webp',
        cost: 340,
        paxHr: 12500,
        clearanceSec: -4,
        rentM: 34,
        satBonus: 15,
        turnaroundPct: 9,
        desc: '站頂打造綠意盎然的天空花園與預辦登機空鐵聯運航廈，直接串聯國際機場與城市天際線。'
      }
    ]
  };

  const DEFAULT_CONFIG = {
    hall: 'hall_glass',
    platform: 'plat_hsr',
    gate: 'gate_face',
    commercial: 'retail_ekiben',
    transit: 'transit_metro'
  };

  function escHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function getGameState() {
    return (window.__RAIL_API && window.__RAIL_API.getState) ? window.__RAIL_API.getState() : null;
  }

  function loadAllStationConfigs() {
    try {
      const d = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      return (d && typeof d === 'object') ? d : {};
    } catch (_) {
      return {};
    }
  }

  function saveAllStationConfigs(map) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(map)); } catch (_) {}
  }

  function getStationConfig(cityId) {
    const all = loadAllStationConfigs();
    const cur = all[cityId] || {};
    return {
      hall: cur.hall || DEFAULT_CONFIG.hall,
      platform: cur.platform || DEFAULT_CONFIG.platform,
      gate: cur.gate || DEFAULT_CONFIG.gate,
      commercial: cur.commercial || DEFAULT_CONFIG.commercial,
      transit: cur.transit || DEFAULT_CONFIG.transit,
      customized: Boolean(all[cityId])
    };
  }

  function findModule(slotId, modId) {
    const list = MODULES[slotId] || [];
    return list.find(m => m.id === modId) || list[0];
  }

  function computeStationKPIs(cityId) {
    const cfg = getStationConfig(cityId);
    let paxHr = 0;
    let clearanceSec = 42;
    let rentM = 0;
    let satBonus = 0;
    let turnaroundPct = 0;
    const chosen = {};
    SLOTS.forEach(s => {
      const m = findModule(s.id, cfg[s.id]);
      chosen[s.id] = m;
      paxHr += m.paxHr;
      clearanceSec += m.clearanceSec;
      rentM += m.rentM;
      satBonus += m.satBonus;
      turnaroundPct += m.turnaroundPct;
    });
    clearanceSec = Math.max(8, clearanceSec);
    return { cfg, chosen, paxHr, clearanceSec, rentM, satBonus, turnaroundPct };
  }

  window.getV18StationKPIs = computeStationKPIs;

  // ==========================================================================
  // 1. FULL-SCREEN 5-MODULE REAL-PHOTO STATION ARCHITECT MODAL
  // ==========================================================================
  let activeCityId = null;
  let activeSlotId = 'hall';
  let statusBanner = '';

  function ensureArchitectModal() {
    let m = document.getElementById('v18-architect-modal');
    if (m) return m;
    m = document.createElement('div');
    m.id = 'v18-architect-modal';
    m.innerHTML = `<div class="v18-arch-win" id="v18-arch-win" role="dialog" aria-label="車站內部5大模組實景設計器"></div>`;
    document.body.appendChild(m);
    m.addEventListener('click', (e) => { if (e.target === m) m.classList.remove('open'); });
    return m;
  }

  function renderArchitectModal() {
    const win = document.getElementById('v18-arch-win');
    if (!win || !activeCityId) return;
    const st = getGameState();
    const city = st && st.cities ? st.cities.find(c => c.id === activeCityId) : null;
    const cityName = city ? city.name : activeCityId;
    const cityRole = city ? (city.role || '高鐵樞紐站') : '高鐵樞紐站';
    const isSandbox = Boolean(st && st.sandboxMode);
    const cashVal = st && typeof st.cash === 'number' ? Math.round(st.cash) : null;

    const kpi = computeStationKPIs(activeCityId);
    const slotObj = SLOTS.find(s => s.id === activeSlotId) || SLOTS[0];
    const slotOpts = MODULES[activeSlotId] || [];

    win.innerHTML = `
      <div class="v18-arch-header">
        <div>
          <h2>🏗️ ${escHtml(cityName)}站 · 車站內部 5 大模組實景設計器</h2>
          <div class="v18-arch-header-sub">${escHtml(cityRole)} · 全實景建築組件（零 SVG）· 即時運算吞吐量、通關效率與商業租金${cashVal !== null ? ` · 公司現金：$${cashVal.toLocaleString()}M${isSandbox ? '（沙盒免費建造）' : ''}` : ''}</div>
        </div>
        <button type="button" class="v18-arch-close" id="v18-arch-close-btn">✕ 關閉設計器</button>
      </div>
      <div class="v18-arch-body">
        ${statusBanner ? `<div style="margin-bottom:12px;padding:9px 13px;border-radius:9px;background:#ecfdf5;border:1px solid #6ee7b7;color:#065f46;font-size:12.5px;font-weight:700;">${escHtml(statusBanner)}</div>` : ''}

        <div class="v18-kpi-strip">
          <div class="v18-kpi-box">
            <div class="v18-kpi-label">每小時旅客吞吐量</div>
            <div class="v18-kpi-val">${kpi.paxHr.toLocaleString()} 人</div>
            <div class="v18-kpi-sub">尖峰承載上限</div>
          </div>
          <div class="v18-kpi-box">
            <div class="v18-kpi-label">平均入閘通關時間</div>
            <div class="v18-kpi-val">${kpi.clearanceSec} 秒</div>
            <div class="v18-kpi-sub">越短越少排隊投訴</div>
          </div>
          <div class="v18-kpi-box">
            <div class="v18-kpi-label">車站商業月租收益</div>
            <div class="v18-kpi-val" style="color:#059669;">+$${kpi.rentM}M / 月</div>
            <div class="v18-kpi-sub">駅弁、貴賓廳與聯運商場</div>
          </div>
          <div class="v18-kpi-box">
            <div class="v18-kpi-label">旅客滿意度加成</div>
            <div class="v18-kpi-val" style="color:#0284c7;">+${kpi.satBonus}%</div>
            <div class="v18-kpi-sub">計入官網口碑與評分</div>
          </div>
          <div class="v18-kpi-box">
            <div class="v18-kpi-label">列車折返發車效率</div>
            <div class="v18-kpi-val" style="color:#7c3aed;">+${kpi.turnaroundPct}%</div>
            <div class="v18-kpi-sub">縮短月台停站時間</div>
          </div>
        </div>

        <div class="v18-blueprint-board">
          <div class="v18-blueprint-title">
            <h3>📸 當前車站 5 大內部實景組裝藍圖（點擊任意區塊即可更換模組）</h3>
            <span style="font-size:11.5px;color:#94a3b8;">已套用自訂配置會即時儲存至本機</span>
          </div>
          <div class="v18-blueprint-grid">
            ${SLOTS.map(s => {
              const mod = kpi.chosen[s.id];
              return `
                <div class="v18-slot-tile ${s.id === activeSlotId ? 'active' : ''}" data-slot="${s.id}">
                  <span class="v18-slot-badge">${escHtml(s.short)}</span>
                  <img src="${mod.img}" alt="${escHtml(mod.name)}">
                  <div class="v18-slot-caption">
                    <div class="v18-slot-caption-name">${escHtml(mod.name)}</div>
                    <div class="v18-slot-caption-meta">租金 +$${mod.rentM}M · 滿意 +${mod.satBonus}%</div>
                  </div>
                </div>`;
            }).join('')}
          </div>
        </div>

        <div class="v18-picker-panel">
          <div class="v18-picker-head">
            <h4>🔧 正在設計：${escHtml(slotObj.label)}</h4>
            <span style="font-size:12px;color:#64748b;">比較兩套實景方案的營運數據並點擊套用</span>
          </div>
          <div class="v18-options-grid">
            ${slotOpts.map(opt => {
              const isInstalled = kpi.cfg[activeSlotId] === opt.id;
              const displayCost = isSandbox ? 0 : opt.cost;
              return `
                <div class="v18-opt-card ${isInstalled ? 'installed' : ''}">
                  <div class="v18-opt-img-wrap">
                    <img src="${opt.img}" alt="${escHtml(opt.name)}">
                    <span class="v18-opt-tag">${isInstalled ? '✓ 運行中' : escHtml(opt.tag)}</span>
                  </div>
                  <div class="v18-opt-content">
                    <div class="v18-opt-title">${escHtml(opt.name)}</div>
                    <div class="v18-opt-desc">${escHtml(opt.desc)}</div>
                    <div class="v18-opt-stats">
                      <span class="v18-opt-stat-chip">👥 吞吐 +${opt.paxHr.toLocaleString()}/hr</span>
                      ${opt.clearanceSec !== 0 ? `<span class="v18-opt-stat-chip">⚡ 通關 ${opt.clearanceSec} 秒</span>` : ''}
                      <span class="v18-opt-stat-chip">💰 月租 +$${opt.rentM}M</span>
                      <span class="v18-opt-stat-chip">⭐ 滿意 +${opt.satBonus}%</span>
                      <span class="v18-opt-stat-chip">🚄 折返 +${opt.turnaroundPct}%</span>
                    </div>
                    <div class="v18-opt-actions">
                      <span style="font-size:12.5px;font-weight:800;color:${displayCost === 0 ? '#059669' : '#0f172a'};">
                        ${isInstalled ? '目前配置' : (displayCost === 0 ? '免費改建' : `改建預算：$${displayCost}M`)}
                      </span>
                      <button type="button" class="v18-install-btn ${isInstalled ? 'installed' : ''}" data-install-mod="${opt.id}" ${isInstalled ? 'disabled' : ''}>
                        ${isInstalled ? '✓ 已安裝此模組' : '套用並改建'}
                      </button>
                    </div>
                  </div>
                </div>`;
            }).join('')}
          </div>
        </div>
      </div>`;

    win.querySelector('#v18-arch-close-btn').addEventListener('click', () => {
      document.getElementById('v18-architect-modal').classList.remove('open');
    });

    win.querySelectorAll('.v18-slot-tile').forEach(tile => {
      tile.addEventListener('click', () => {
        activeSlotId = tile.getAttribute('data-slot');
        statusBanner = '';
        renderArchitectModal();
      });
    });

    win.querySelectorAll('[data-install-mod]').forEach(btn => {
      btn.addEventListener('click', () => {
        const modId = btn.getAttribute('data-install-mod');
        const mod = findModule(activeSlotId, modId);
        if (!mod) return;
        const curState = getGameState();
        const freeMode = Boolean(curState && curState.sandboxMode);
        const cost = freeMode ? 0 : mod.cost;
        if (curState && typeof curState.cash === 'number' && !freeMode && cost > 0) {
          if (curState.cash < cost) {
            statusBanner = `⚠️ 公司現金不足！改建「${mod.name}」需要 $${cost}M，目前餘額為 $${Math.round(curState.cash)}M。`;
            renderArchitectModal();
            return;
          }
          curState.cash -= cost;
        }
        const all = loadAllStationConfigs();
        const prev = getStationConfig(activeCityId);
        all[activeCityId] = {
          hall: prev.hall,
          platform: prev.platform,
          gate: prev.gate,
          commercial: prev.commercial,
          transit: prev.transit,
          [activeSlotId]: mod.id
        };
        saveAllStationConfigs(all);
        statusBanner = `✅ 已完成「${cityName}站」${slotObj.short}改建：啟用【${mod.name}】${cost > 0 ? `（投入預算 $${cost}M）` : '（免費改建）'}！`;
        renderArchitectModal();
        // Refresh station inspector badge if open
        const host = document.getElementById('v19-station-hero-host') || document.getElementById('station-detail-card');
        if (host) host.dataset.v18Updated = '';
      });
    });
  }

  window.openV18StationArchitect = function (cityId) {
    const st = getGameState();
    const targetId = cityId || (st && st.selectedStationId) || (st && st.cities && st.cities[0] ? st.cities[0].id : 'w_hk');
    activeCityId = targetId;
    activeSlotId = 'hall';
    statusBanner = '';
    const m = ensureArchitectModal();
    renderArchitectModal();
    m.classList.add('open');
  };

  // ==========================================================================
  // 2. PORTAL TABS: 🏗️ 車站設計 + 📖 全球風物圖鑑
  // ==========================================================================
  let galFilter = 'all';
  let archSearch = '';

  function renderPortalArchitectTab(st) {
    const cities = (st && st.cities) ? st.cities : [];
    const allCfg = loadAllStationConfigs();
    const filtered = cities.filter(c => {
      if (!archSearch) return true;
      return (c.name || '').includes(archSearch) || (c.role || '').includes(archSearch);
    }).slice(0, 36);

    const customizedCount = Object.keys(allCfg).length;
    let totalMonthlyRent = 0;
    Object.keys(allCfg).forEach(cid => { totalMonthlyRent += computeStationKPIs(cid).rentM; });

    return `
      <div class="v16-card" style="margin-bottom:14px;background:linear-gradient(135deg,#0f172a,#1e3a5f);color:#fff;border:none;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;">
          <div>
            <div style="font-size:12px;color:#7dd3fc;font-weight:800;">STATION INTERIOR ARCHITECTURE · 5 大實景模組</div>
            <h3 style="margin:4px 0 0 0;font-size:18px;font-weight:900;">🏗️ 全球車站內部與商業空間設計中心</h3>
            <p style="margin:4px 0 0 0;font-size:12.5px;color:#cbd5e1;">為旗下高鐵與磁浮車站自由組裝玻璃穹頂、超導磁浮雙層月台、AI 人臉通關、駅弁美食街與空中花園聯運。</p>
          </div>
          <div style="display:flex;gap:10px;">
            <div style="background:rgba(255,255,255,0.1);padding:8px 14px;border-radius:10px;text-align:center;">
              <div style="font-size:11px;color:#bae6fd;">已自訂車站</div>
              <div style="font-size:18px;font-weight:900;">${customizedCount} 座</div>
            </div>
            <div style="background:rgba(16,185,129,0.2);padding:8px 14px;border-radius:10px;text-align:center;">
              <div style="font-size:11px;color:#6ee7b7;">自訂站商業月租</div>
              <div style="font-size:18px;font-weight:900;">$${totalMonthlyRent}M</div>
            </div>
          </div>
        </div>
      </div>

      <div style="display:flex;gap:10px;align-items:center;margin-bottom:14px;flex-wrap:wrap;">
        <input id="v18-arch-search-input" type="text" value="${escHtml(archSearch)}" placeholder="搜尋全球 209 座城市車站（例：倫敦、香港、東京、威尼斯、北京、蘇黎世）..." style="flex:1;min-width:220px;padding:9px 12px;border-radius:9px;border:1px solid #cbd5e1;font-size:13px;">
      </div>

      <div class="v18-gallery-grid">
        ${filtered.map(c => {
          const vis = window.getStationVisualForCity ? window.getStationVisualForCity(c) : { img: 'assets/stations/style_europe_classic.webp' };
          const k = computeStationKPIs(c.id);
          return `
            <div class="v18-gal-card" data-open-arch-city="${escHtml(c.id)}">
              <img src="${vis.img}" alt="${escHtml(c.name)}">
              <div class="v18-gal-card-body">
                <div class="v18-gal-badge">${k.cfg.customized ? '✨ 已客製化 5 模組' : '🏛️ 標準配置'} · 租金 +$${k.rentM}M/月</div>
                <div class="v18-gal-title">${escHtml(c.name)}站</div>
                <div class="v18-gal-sub">吞吐 ${k.paxHr.toLocaleString()}/hr · 通關 ${k.clearanceSec} 秒 · 滿意 +${k.satBonus}%</div>
                <button type="button" class="v18-open-architect-btn" style="margin-top:8px;">🏗️ 進入 5 模組設計器</button>
              </div>
            </div>`;
        }).join('')}
      </div>`;
  }

  function renderPortalEncyclopediaTab() {
    const enc = window.V17_ENCYCLOPEDIA || { ICONIC_STATIONS: {}, REGIONAL_STATIONS: {}, REAL_EKIBEN: {} };
    const items = [];
    Object.entries(enc.ICONIC_STATIONS || {}).forEach(([k, v]) => {
      items.push({ key: 'ic_' + k, cat: 'iconic', badge: '🏛️ 世界地標名站', entry: v });
    });
    Object.entries(enc.REAL_EKIBEN || {}).forEach(([k, v]) => {
      items.push({ key: 'ek_' + k, cat: 'ekiben', badge: v.badge || '🍱 真實駅弁與鐵道美食', entry: v });
    });
    Object.entries(enc.REGIONAL_STATIONS || {}).forEach(([k, v]) => {
      items.push({ key: 'rg_' + k, cat: 'regional', badge: '🗺️ 區域車站建築風格', entry: v });
    });

    const shown = galFilter === 'all' ? items : items.filter(it => it.cat === galFilter);

    return `
      <div class="v16-card" style="margin-bottom:14px;">
        <h3 style="margin:0 0 4px 0;font-size:17px;font-weight:900;">📖 全球鐵道名站、區域建築與真實駅弁大圖圖鑑</h3>
        <p style="margin:0;font-size:12.5px;color:#475569;">點擊任意卡片即可開啟高清大圖與真實歷史、建築工藝與鐵道人文考據（收錄 ${Object.keys(enc.ICONIC_STATIONS || {}).length} 座世界名站、${Object.keys(enc.REGIONAL_STATIONS || {}).length} 種區域風格與 ${Object.keys(enc.REAL_EKIBEN || {}).length} 款經典鐵道名物）。</p>
      </div>

      <div class="v18-gallery-filter">
        <button type="button" class="v18-filter-btn ${galFilter === 'all' ? 'active' : ''}" data-galf="all">全部收錄 (${items.length})</button>
        <button type="button" class="v18-filter-btn ${galFilter === 'iconic' ? 'active' : ''}" data-galf="iconic">🏛️ 世界地標名站 (${Object.keys(enc.ICONIC_STATIONS || {}).length})</button>
        <button type="button" class="v18-filter-btn ${galFilter === 'ekiben' ? 'active' : ''}" data-galf="ekiben">🍱 真實駅弁美食 (${Object.keys(enc.REAL_EKIBEN || {}).length})</button>
        <button type="button" class="v18-filter-btn ${galFilter === 'regional' ? 'active' : ''}" data-galf="regional">🗺️ 區域建築風格 (${Object.keys(enc.REGIONAL_STATIONS || {}).length})</button>
      </div>

      <div class="v18-gallery-grid">
        ${shown.map((it, idx) => `
          <div class="v18-gal-card" data-gal-idx="${idx}">
            <img src="${it.entry.img}" alt="${escHtml(it.entry.title)}">
            <div class="v18-gal-card-body">
              <div class="v18-gal-badge">${escHtml(it.badge)}</div>
              <div class="v18-gal-title">${escHtml(it.entry.title)}</div>
              <div class="v18-gal-sub">${escHtml(it.entry.subtitle)}</div>
            </div>
          </div>`).join('')}
      </div>`;
  }

  function enhancePortalWithV18() {
    const modal = document.getElementById('v16-portal-modal');
    if (!modal) return;
    const nav = modal.querySelector('#v16-nav-tabs');
    const body = modal.querySelector('#v16-portal-body');
    if (!nav || !body) return;

    const tabs = [
      { id: 'v18-architect', label: '🏗️ 車站設計' },
      { id: 'v18-gallery',   label: '📖 全球風物圖鑑' }
    ];

    tabs.forEach(t => {
      if (!nav.querySelector(`[data-tab="${t.id}"]`)) {
        const btn = document.createElement('button');
        btn.className = 'v16-nav-tab';
        btn.setAttribute('data-tab', t.id);
        btn.textContent = t.label;
        btn.addEventListener('click', () => {
          nav.querySelectorAll('.v16-nav-tab').forEach(b => b.classList.toggle('active', b === btn));
          const renderCurrent = () => {
            const st = getGameState();
            if (t.id === 'v18-architect') {
              body.innerHTML = renderPortalArchitectTab(st);
              const inp = body.querySelector('#v18-arch-search-input');
              if (inp) {
                inp.addEventListener('input', (e) => {
                  archSearch = e.target.value.trim();
                  renderCurrent();
                  const nextInp = body.querySelector('#v18-arch-search-input');
                  if (nextInp) { nextInp.focus(); nextInp.setSelectionRange(archSearch.length, archSearch.length); }
                });
              }
              body.querySelectorAll('[data-open-arch-city]').forEach(card => {
                card.addEventListener('click', () => {
                  window.openV18StationArchitect(card.getAttribute('data-open-arch-city'));
                });
              });
            } else {
              body.innerHTML = renderPortalEncyclopediaTab();
              body.querySelectorAll('[data-galf]').forEach(fbtn => {
                fbtn.addEventListener('click', () => {
                  galFilter = fbtn.getAttribute('data-galf');
                  renderCurrent();
                });
              });
              const enc = window.V17_ENCYCLOPEDIA || { ICONIC_STATIONS: {}, REGIONAL_STATIONS: {}, REAL_EKIBEN: {} };
              const allItems = [];
              Object.values(enc.ICONIC_STATIONS || {}).forEach(v => allItems.push({ cat: 'iconic', entry: v }));
              Object.values(enc.REAL_EKIBEN || {}).forEach(v => allItems.push({ cat: 'ekiben', entry: v }));
              Object.values(enc.REGIONAL_STATIONS || {}).forEach(v => allItems.push({ cat: 'regional', entry: v }));
              const shown = galFilter === 'all' ? allItems : allItems.filter(it => it.cat === galFilter);
              body.querySelectorAll('[data-gal-idx]').forEach(card => {
                card.addEventListener('click', () => {
                  const idx = Number(card.getAttribute('data-gal-idx'));
                  if (shown[idx] && window.openV17Encyclopedia) {
                    window.openV17Encyclopedia(shown[idx].entry);
                  }
                });
              });
            }
          };
          renderCurrent();
        });
        nav.appendChild(btn);
      }
    });
  }

  // ==========================================================================
  // 3. ENHANCE STATION INSPECTOR CARD (#station-detail-card)
  // ==========================================================================
  function enhanceStationCardWithV18() {
    const host = document.getElementById('v19-station-hero-host') || document.getElementById('station-detail-card');
    const st = getGameState();
    if (!host || !st || !st.selectedStationId) return;
    const hero = host.querySelector('.v17-station-hero-card');
    if (!hero) return;
    const key = st.selectedStationId + '_' + JSON.stringify(getStationConfig(st.selectedStationId));
    if (host.dataset.v18Updated === key && hero.querySelector('.v18-open-architect-btn')) return;

    host.dataset.v18Updated = key;
    const oldBtn = hero.querySelector('.v18-open-architect-btn');
    if (oldBtn) oldBtn.remove();
    const oldKpi = hero.querySelector('.v18-station-kpi-mini');
    if (oldKpi) oldKpi.remove();

    const kpi = computeStationKPIs(st.selectedStationId);
    const kpiDiv = document.createElement('div');
    kpiDiv.className = 'v18-station-kpi-mini';
    kpiDiv.innerHTML = `
      <span>👥 ${kpi.paxHr.toLocaleString()}/hr</span>
      <span>⚡ 通關 ${kpi.clearanceSec}s</span>
      <span>💰 租金 +$${kpi.rentM}M/月</span>
      <span>⭐ 滿意 +${kpi.satBonus}%</span>`;
    hero.appendChild(kpiDiv);

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'v18-open-architect-btn';
    btn.textContent = '🏗️ 設計車站內部（5 大實景模組）';
    btn.addEventListener('click', () => window.openV18StationArchitect(st.selectedStationId));
    hero.appendChild(btn);
  }

  function bootV18() {
    setInterval(() => {
      enhancePortalWithV18();
      enhanceStationCardWithV18();
    }, 2500);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => setTimeout(bootV18, 550));
  } else {
    setTimeout(bootV18, 550);
  }
})();
