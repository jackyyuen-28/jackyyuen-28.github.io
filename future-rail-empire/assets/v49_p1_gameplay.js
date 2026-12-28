/* ==========================================================================
   V49.0 P1 Gameplay Upgrade:
   1. Line Health Diagnostics, Issues-Only Filter & 1-Click Actions
   2. On-Map Bottleneck Alert Pill
   3. V48 Chronicle First-Arrival Tourism Boom (+$180M & 30-day 1.35x yield)
   4. 8 Global World Corridor Contracts with Permanent Monthly Empire Perks
   ========================================================================== */
(function () {
  'use strict';

  const CORRIDOR_STORE_KEY = 'fre_v49_corridors_done';
  const BOOM_DAYS = 30;
  const CHRONICLE_GRANT_M = 180;

  const WORLD_CORRIDORS = [
    {
      id: 'cor_china_spine',
      cities: ['w_hk', 'w_sha', 'w_bjs'],
      nameZh: '🐉 華夏縱貫大動脈',
      nameEn: '🐉 China North–South Spine',
      routeZh: '香港西九龍 ↔ 上海 ↔ 北京',
      routeEn: 'Hong Kong ↔ Shanghai ↔ Beijing',
      reward: 1200,
      monthlyPerkM: 120,
      perkZh: '永久特權：大灣區商旅紅利（每月 +$120M 樞紐補貼）',
      perkEn: 'Permanent Perk: GBA Business Hub Dividend (+$120M / mo)'
    },
    {
      id: 'cor_japan_archipelago',
      cities: ['w_tyo', 'w_spk'],
      nameZh: '🗻 日本列島縱貫新幹線',
      nameEn: '🗻 Japan Archipelago Shinkansen',
      routeZh: '東京 ↔ 札幌（貫通津輕海峽）',
      routeEn: 'Tokyo ↔ Sapporo (Seikan Corridor)',
      reward: 1400,
      monthlyPerkM: 140,
      perkZh: '永久特權：青函抗寒保養返還（每月 +$140M）',
      perkEn: 'Permanent Perk: Seikan Cold-Weather Maintenance Rebate (+$140M / mo)'
    },
    {
      id: 'cor_himalaya_sky',
      cities: ['w_lxa', 'w_ktm'],
      nameZh: '🏔️ 喜馬拉雅雲端天路',
      nameEn: '🏔️ Trans-Himalayan Sky Rail',
      routeZh: '拉薩 ↔ 加德滿都',
      routeEn: 'Lhasa ↔ Kathmandu',
      reward: 2200,
      monthlyPerkM: 220,
      perkZh: '永久特權：世界屋脊觀光分紅（每月 +$220M）',
      perkEn: 'Permanent Perk: Roof-of-the-World Tourism Dividend (+$220M / mo)'
    },
    {
      id: 'cor_silk_road',
      cities: ['w_urc', 'w_skd', 'w_ist'],
      nameZh: '🐪 新絲綢之路歐亞貫通',
      nameEn: '🐪 New Silk Road Trans-Eurasia',
      routeZh: '烏魯木齊 ↔ 撒馬爾罕 ↔ 伊斯坦堡',
      routeEn: 'Urumqi ↔ Samarkand ↔ Istanbul',
      reward: 2600,
      monthlyPerkM: 260,
      perkZh: '永久特權：歐亞陸橋跨國運費分紅（每月 +$260M）',
      perkEn: 'Permanent Perk: Eurasian Landbridge Freight Bonus (+$260M / mo)'
    },
    {
      id: 'cor_euro_alps',
      cities: ['w_lon', 'w_par', 'w_zur', 'w_mil'],
      nameZh: '🚇 歐陸黃金跨海翻山線',
      nameEn: '🚇 Channel-to-Alps Golden Corridor',
      routeZh: '倫敦 ↔ 巴黎 ↔ 蘇黎世 ↔ 米蘭',
      routeEn: 'London ↔ Paris ↔ Zurich ↔ Milan',
      reward: 1800,
      monthlyPerkM: 180,
      perkZh: '永久特權：歐陸直通聯運紅利（每月 +$180M）',
      perkEn: 'Permanent Perk: Euro-Alpine Through-Ticket Bonus (+$180M / mo)'
    },
    {
      id: 'cor_pan_asia_tropics',
      cities: ['w_km', 'w_bkk', 'w_kul', 'w_sin'],
      nameZh: '🌴 泛亞熱帶國際快線',
      nameEn: '🌴 Pan-Asian Tropical Express',
      routeZh: '昆明 ↔ 曼谷 ↔ 吉隆坡 ↔ 新加坡',
      routeEn: 'Kunming ↔ Bangkok ↔ Kuala Lumpur ↔ Singapore',
      reward: 1600,
      monthlyPerkM: 160,
      perkZh: '永久特權：東協商旅走廊紅利（每月 +$160M）',
      perkEn: 'Permanent Perk: ASEAN Tourism Corridor Bonus (+$160M / mo)'
    },
    {
      id: 'cor_trans_siberian',
      cities: ['w_bjs', 'w_uln', 'w_mos'],
      nameZh: '🚂 草原與西伯利亞大幹線',
      nameEn: '🚂 Trans-Mongolian & Siberian Trunk',
      routeZh: '北京 ↔ 烏蘭巴托 ↔ 莫斯科',
      routeEn: 'Beijing ↔ Ulaanbaatar ↔ Moscow',
      reward: 2400,
      monthlyPerkM: 240,
      perkZh: '永久特權：亞歐快運霸權分紅（每月 +$240M）',
      perkEn: 'Permanent Perk: Trans-Continental Express Bonus (+$240M / mo)'
    },
    {
      id: 'cor_andes_mist',
      cities: ['w_lim', 'w_cuz', 'w_cus'],
      nameZh: '⛰️ 安第斯雲霧秘境線',
      nameEn: '⛰️ Andes Cloud-Forest Line',
      routeZh: '利馬 ↔ 庫斯科 ↔ 馬丘比丘',
      routeEn: 'Lima ↔ Cusco ↔ Machu Picchu',
      reward: 2000,
      monthlyPerkM: 200,
      perkZh: '永久特權：世界遺產觀光溢價（每月 +$200M）',
      perkEn: 'Permanent Perk: World Heritage Scenic Premium (+$200M / mo)'
    }
  ];

  let doneCorridors = new Set();
  try {
    const raw = JSON.parse(localStorage.getItem(CORRIDOR_STORE_KEY) || '[]');
    if (Array.isArray(raw)) doneCorridors = new Set(raw);
  } catch (_) {}

  function saveCorridors() {
    try { localStorage.setItem(CORRIDOR_STORE_KEY, JSON.stringify(Array.from(doneCorridors))); } catch (_) {}
  }

  let filterIssuesOnly = false;
  let isUpdatingDiag = false;
  let observedList = null;
  let lastMonthPaid = -1;
  let activeBooms = new Map(); // cityId -> { endDay, baseYield }
  let isCorridorsOpen = false;

  function isEn() {
    return (document.documentElement.lang || '').toLowerCase().startsWith('en');
  }

  function getApi() { return window.__RAIL_API || null; }
  function getState() {
    const api = getApi();
    return api && api.getState ? api.getState() : null;
  }
  function getCity(state, id) {
    return state && Array.isArray(state.cities) ? state.cities.find(c => c.id === id) : null;
  }

  function showBannerToast(msg) {
    const tc = document.getElementById('toast-container');
    if (!tc) return;
    const el = document.createElement('div');
    el.className = 'px-3 py-2 rounded-lg text-xs font-bold shadow-lg border bg-emerald-950/95 border-emerald-400/60 text-emerald-100';
    el.textContent = msg;
    tc.appendChild(el);
    setTimeout(() => { el.style.opacity = '0'; el.style.transition = 'opacity 0.3s'; setTimeout(() => el.remove(), 350); }, 4200);
  }

  /* ========================================================================
     PART A: LINE HEALTH DIAGNOSTICS + FILTER BAR + 1-CLICK ACTIONS
     ======================================================================== */
  function buildTrackLookup(state) {
    const map = new Map();
    if (!state || !Array.isArray(state.tracks)) return map;
    for (const tr of state.tracks) {
      map.set(`${tr.a}|${tr.b}`, tr);
      map.set(`${tr.b}|${tr.a}`, tr);
    }
    return map;
  }

  function diagnoseLine(state, line, trackMap) {
    const api = getApi();
    const stocks = api && api.getRollingStock ? api.getRollingStock() : [];
    const specs = api && api.getTrackSpecs ? api.getTrackSpecs() : {};
    const stock = stocks.find(s => s.id === line.stockId);
    const trains = (state.trains || []).filter(t => t.lineId === line.id);

    // 1. Overcrowding check
    let totalWaiting = 0;
    let worstCity = null;
    let worstWait = 0;
    let worstCongCity = null;
    let worstCong = 0;
    for (const sid of (line.stops || [])) {
      const c = getCity(state, sid);
      if (!c) continue;
      let w = 0;
      if (c.waiting) for (const k in c.waiting) w += c.waiting[k] || 0;
      totalWaiting += w;
      if (w > worstWait) { worstWait = w; worstCity = c; }
      if ((c.congestion || 0) > worstCong) { worstCong = c.congestion || 0; worstCongCity = c; }
    }
    const avgLoadPct = trains.length
      ? Math.round(trains.reduce((acc, tr) => acc + ((tr.totalPax || 0) / Math.max(1, tr.cap || 550)), 0) / trains.length * 100)
      : 0;

    if (avgLoadPct >= 85 || totalWaiting >= 380) {
      return {
        status: 'overcrowded',
        labelZh: `🔴 爆滿（載客 ${avgLoadPct}% · 候車 ${Math.round(totalWaiting)}）`,
        labelEn: `🔴 Packed (${avgLoadPct}% load · ${Math.round(totalWaiting)} waiting)`,
        actionType: 'add_train',
        actionZh: '+1 車組',
        actionEn: '+1 Train',
        targetCity: worstCity
      };
    }

    // 2. Delay / congestion / single-track bottleneck check
    const otp = line.arrivals > 0 ? Math.round((line.onTime / line.arrivals) * 100) : 100;
    let hasSingleBottle = false;
    let singleCity = null;
    let minTrackSpeed = 9999;
    let allMaglevTrack = true;
    for (let i = 0; i < (line.stops || []).length - 1; i++) {
      const tr = trackMap.get(`${line.stops[i]}|${line.stops[i + 1]}`);
      if (tr) {
        const sp = specs[tr.specId];
        const spd = sp ? sp.maxSpeed : 280;
        if (spd < minTrackSpeed) minTrackSpeed = spd;
        if (!sp || !sp.maglev) allMaglevTrack = false;
        if (tr.specId === 'single' && trains.length >= 2) {
          hasSingleBottle = true;
          singleCity = getCity(state, line.stops[i]);
        }
      }
    }

    if ((line.arrivals >= 2 && otp < 80) || worstCong >= 0.85 || hasSingleBottle) {
      const bottle = worstCongCity || singleCity || getCity(state, line.stops[0]);
      const bName = bottle ? bottle.name : '';
      return {
        status: 'congested',
        labelZh: hasSingleBottle
          ? `🟠 單線會車瓶頸（${bName}）`
          : `🟠 準點 ${otp}% · 瓶頸：${bName}`,
        labelEn: hasSingleBottle
          ? `🟠 Single-track bottleneck (${bName})`
          : `🟠 OTP ${otp}% · Bottleneck: ${bName}`,
        actionType: 'focus_city',
        actionZh: '🔍 定位瓶頸',
        actionEn: '🔍 Focus',
        targetCity: bottle
      };
    }

    // 3. Faster track ready for stock upgrade
    if (stock && !stock.maglev && minTrackSpeed < 9999 && minTrackSpeed >= stock.maxSpeed + 80) {
      const fasterUnlocked = stocks.some(s => !s.maglev && s.era <= (state.era || 1) && s.maxSpeed >= stock.maxSpeed + 60);
      if (fasterUnlocked) {
        return {
          status: 'upgrade',
          labelZh: `⚡ 軌道達 ${minTrackSpeed}km/h，可換更快車型`,
          labelEn: `⚡ Track supports ${minTrackSpeed}km/h — faster train ready`,
          actionType: null
        };
      }
    }

    // 4. Low ROI check (only after line has run a few arrivals)
    const perTrain = Math.round((line.revMonth || 0) / Math.max(1, trains.length));
    if (line.arrivals >= 4 && perTrain < 30 && line.serviceType !== 'cargo') {
      return {
        status: 'low_roi',
        labelZh: `💸 單列效率偏低（$${perTrain}M/列），可調票價或提速`,
        labelEn: `💸 Low ROI ($${perTrain}M/tr) — tune fare or speed`,
        actionType: null
      };
    }

    return {
      status: 'healthy',
      labelZh: `🟢 營運健康 · 載客 ${avgLoadPct}%`,
      labelEn: `🟢 Healthy · ${avgLoadPct}% load`,
      actionType: null
    };
  }

  function ensureHealthSummaryBar(list) {
    if (!list || !list.parentElement) return null;
    let bar = document.getElementById('v49-line-health-bar');
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'v49-line-health-bar';
      bar.innerHTML = `
        <div class="v49-hb-counts" id="v49-hb-counts"></div>
        <button type="button" id="v49-filter-issues-btn"></button>
      `;
      list.parentElement.insertBefore(bar, list);
      bar.querySelector('#v49-filter-issues-btn').addEventListener('click', () => {
        filterIssuesOnly = !filterIssuesOnly;
        updateLineDiagnostics();
      });
    }
    return bar;
  }

  function updateLineDiagnostics() {
    if (isUpdatingDiag) return;
    const state = getState();
    const list = document.getElementById('active-lines-list');
    if (!state || !Array.isArray(state.lines) || !list) return;

    attachListObserver(list);
    const bar = ensureHealthSummaryBar(list);
    const en = isEn();
    const trackMap = buildTrackLookup(state);

    isUpdatingDiag = true;
    try {
      const counts = { healthy: 0, overcrowded: 0, congested: 0, upgrade: 0, low_roi: 0 };
      const cards = Array.from(list.children);

      state.lines.forEach((line, idx) => {
        const card = cards[idx];
        if (!card) return;
        const diag = diagnoseLine(state, line, trackMap);
        counts[diag.status] = (counts[diag.status] || 0) + 1;

        const isIssue = diag.status !== 'healthy';
        card.style.display = (filterIssuesOnly && !isIssue) ? 'none' : '';

        let row = card.querySelector('.v49-diag-row');
        if (!row) {
          row = document.createElement('div');
          const firstRow = card.firstElementChild;
          if (firstRow && firstRow.nextSibling) card.insertBefore(row, firstRow.nextSibling);
          else card.appendChild(row);
        }
        row.className = `v49-diag-row v49-diag-${diag.status}`;

        const labelText = en ? diag.labelEn : diag.labelZh;
        const actLabel = diag.actionType ? (en ? diag.actionEn : diag.actionZh) : '';
        const sig = `${diag.status}|${labelText}|${actLabel}`;
        if (row.dataset.v49Sig !== sig) {
          row.dataset.v49Sig = sig;
          row.innerHTML = '';
          const span = document.createElement('span');
          span.textContent = labelText;
          row.appendChild(span);

          if (diag.actionType === 'add_train') {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'v49-diag-act danger';
            btn.textContent = actLabel;
            btn.addEventListener('click', (e) => {
              e.stopPropagation();
              const nativeBtn = card.querySelector('[data-add-train]');
              if (nativeBtn) nativeBtn.click();
            });
            row.appendChild(btn);
          } else if (diag.actionType === 'focus_city' && diag.targetCity) {
            const target = diag.targetCity;
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'v49-diag-act warn';
            btn.textContent = actLabel;
            btn.addEventListener('click', (e) => {
              e.stopPropagation();
              const api = getApi();
              if (api && api.focusLatLng) api.focusLatLng(target.lat, target.lng, 8.0);
            });
            row.appendChild(btn);
          }
        }
      });

      if (bar) {
        const issueTotal = counts.overcrowded + counts.congested + counts.upgrade + counts.low_roi;
        const countsEl = bar.querySelector('#v49-hb-counts');
        const parts = [];
        parts.push(`<span class="v49-hb-chip">🟢 ${counts.healthy} ${en ? 'OK' : '健康'}</span>`);
        if (counts.overcrowded) parts.push(`<span class="v49-hb-chip" style="color:#fca5a5;">🔴 ${counts.overcrowded} ${en ? 'Packed' : '爆滿'}</span>`);
        if (counts.congested) parts.push(`<span class="v49-hb-chip" style="color:#fcd34d;">🟠 ${counts.congested} ${en ? 'Delay' : '延誤'}</span>`);
        if (counts.upgrade) parts.push(`<span class="v49-hb-chip" style="color:#7dd3fc;">⚡ ${counts.upgrade} ${en ? 'Upgrade' : '可提速'}</span>`);
        if (counts.low_roi) parts.push(`<span class="v49-hb-chip" style="color:#d8b4fe;">💸 ${counts.low_roi} ${en ? 'Low ROI' : '低效'}</span>`);
        countsEl.innerHTML = parts.join('');

        const fBtn = bar.querySelector('#v49-filter-issues-btn');
        fBtn.classList.toggle('active', filterIssuesOnly);
        fBtn.textContent = filterIssuesOnly
          ? (en ? `Showing Issues (${issueTotal})` : `只看異常 (${issueTotal})`)
          : (en ? `Issues Only (${issueTotal})` : `篩選異常 (${issueTotal})`);
      }
    } finally {
      isUpdatingDiag = false;
    }
  }

  function attachListObserver(list) {
    if (observedList === list || typeof MutationObserver === 'undefined') return;
    observedList = list;
    const mo = new MutationObserver(() => {
      if (isUpdatingDiag) return;
      requestAnimationFrame(updateLineDiagnostics);
    });
    mo.observe(list, { childList: true, subtree: false });
  }

  /* ========================================================================
     PART B: ON-MAP BOTTLENECK ALERT PILL
     ======================================================================== */
  function updateBottleneckPill() {
    const state = getState();
    let pill = document.getElementById('v49-bottleneck-pill');
    if (!pill) {
      pill = document.createElement('button');
      pill.id = 'v49-bottleneck-pill';
      pill.type = 'button';
      document.body.appendChild(pill);
    }
    if (!state || !Array.isArray(state.cities)) {
      pill.classList.remove('show');
      return;
    }
    const hotspots = [];
    for (const c of state.cities) {
      let wait = 0;
      if (c.waiting) for (const k in c.waiting) wait += c.waiting[k] || 0;
      if ((c.congestion || 0) >= 0.85 || wait >= 480) {
        hotspots.push({ city: c, wait: Math.round(wait), cong: Math.round((c.congestion || 0) * 100) });
      }
    }
    if (!hotspots.length) {
      pill.classList.remove('show');
      return;
    }
    hotspots.sort((a, b) => (b.wait + b.cong * 5) - (a.wait + a.cong * 5));
    const top = hotspots[0];
    const en = isEn();
    pill.textContent = en
      ? `⚠️ Hub Alert: ${top.city.name} (${top.wait} pax${hotspots.length > 1 ? ` · +${hotspots.length - 1}` : ''})`
      : `⚠️ 樞紐爆滿：${top.city.name}（${top.wait}人${hotspots.length > 1 ? ` · 另${hotspots.length - 1}站` : ''}）`;
    pill.title = en ? 'Click to jump camera to the busiest bottleneck station' : '點擊立即定位至最擁擠的瓶頸車站';
    pill.onclick = () => {
      const api = getApi();
      if (api && api.focusLatLng) api.focusLatLng(top.city.lat, top.city.lng, 8.5);
    };
    pill.classList.add('show');
  }

  /* ========================================================================
     PART C: V48 CHRONICLE FIRST-ARRIVAL TOURISM BOOM
     ======================================================================== */
  function onChronicleDiscovered(cityId) {
    const state = getState();
    if (!state) return null;
    const city = getCity(state, cityId);
    if (!city) return null;

    // Grant career milestone bonus
    if (state.mode === 'career') {
      state.cash = (state.cash || 0) + CHRONICLE_GRANT_M;
    }

    // Apply 30-day 1.35x yieldMul tourism boom
    const curDay = state.day || 1;
    if (!activeBooms.has(cityId)) {
      const baseYield = city.yieldMul || 1.2;
      activeBooms.set(cityId, { endDay: curDay + BOOM_DAYS, baseYield });
      city.yieldMul = Number((baseYield * 1.35).toFixed(2));
    } else {
      activeBooms.get(cityId).endDay = curDay + BOOM_DAYS;
    }

    // Spawn celebratory tourist demand toward connected neighbor cities
    if (Array.isArray(state.tracks) && city.waiting) {
      const neighbors = [];
      for (const tr of state.tracks) {
        if (tr.a === cityId) neighbors.push(tr.b);
        else if (tr.b === cityId) neighbors.push(tr.a);
      }
      if (neighbors.length) {
        const perDest = Math.max(40, Math.round(180 / neighbors.length));
        neighbors.forEach(nid => {
          city.waiting[nid] = (city.waiting[nid] || 0) + perDest;
        });
      }
    }

    return { grantM: CHRONICLE_GRANT_M, days: BOOM_DAYS, cityName: city.name };
  }

  function tickActiveBooms() {
    const state = getState();
    if (!state) return;
    const curDay = state.day || 1;
    for (const [cityId, info] of activeBooms.entries()) {
      if (curDay >= info.endDay) {
        const city = getCity(state, cityId);
        if (city) city.yieldMul = info.baseYield;
        activeBooms.delete(cityId);
      }
    }
  }

  /* ========================================================================
     PART D: 8 WORLD CORRIDOR CONTRACTS + PERMANENT MONTHLY PERKS
     ======================================================================== */
  function isChainConnected(state, cityIds) {
    if (!state || !Array.isArray(state.tracks) || cityIds.length < 2) return false;
    // Build adjacency list from all player or leased tracks
    const adj = new Map();
    for (const tr of state.tracks) {
      if (tr.owner === 'rival' && state.rivalStatus === 'closed') continue;
      if (!adj.has(tr.a)) adj.set(tr.a, []);
      if (!adj.has(tr.b)) adj.set(tr.b, []);
      adj.get(tr.a).push(tr.b);
      adj.get(tr.b).push(tr.a);
    }
    const start = cityIds[0];
    if (!adj.has(start)) return false;
    const visited = new Set([start]);
    const q = [start];
    while (q.length) {
      const cur = q.shift();
      for (const nxt of (adj.get(cur) || [])) {
        if (!visited.has(nxt)) { visited.add(nxt); q.push(nxt); }
      }
    }
    return cityIds.every(id => visited.has(id));
  }

  function checkWorldCorridors() {
    const state = getState();
    if (!state || !Array.isArray(state.tracks)) return;
    const en = isEn();

    for (const cor of WORLD_CORRIDORS) {
      if (doneCorridors.has(cor.id)) continue;
      if (isChainConnected(state, cor.cities)) {
        doneCorridors.add(cor.id);
        saveCorridors();
        if (state.mode === 'career') state.cash = (state.cash || 0) + cor.reward;
        showBannerToast(en
          ? `🏆 Corridor Complete: ${cor.nameEn} (+$${cor.reward}M & +$${cor.monthlyPerkM}M/mo perk!)`
          : `🏆 世界走廊貫通：${cor.nameZh}（+$${cor.reward}M ＋ 永久月紅利 +$${cor.monthlyPerkM}M）`);
      }
    }

    // Pay monthly corridor perks once per in-game month
    const curMonthKey = (state.year || 2008) * 12 + (state.month || 1);
    if (lastMonthPaid === -1) {
      lastMonthPaid = curMonthKey;
    } else if (curMonthKey > lastMonthPaid) {
      lastMonthPaid = curMonthKey;
      let totalPerk = 0;
      for (const cor of WORLD_CORRIDORS) {
        if (doneCorridors.has(cor.id)) totalPerk += cor.monthlyPerkM;
      }
      if (totalPerk > 0 && state.mode === 'career') {
        state.cash = (state.cash || 0) + totalPerk;
        showBannerToast(en
          ? `🌍 World Corridor Monthly Perks: +$${totalPerk}M`
          : `🌍 世界走廊永久紅利入帳：+$${totalPerk}M`);
      }
    }
  }

  function ensureCorridorsModal() {
    let el = document.getElementById('v49-corridors-backdrop');
    if (el) return el;
    el = document.createElement('div');
    el.id = 'v49-corridors-backdrop';
    el.addEventListener('click', (e) => { if (e.target === el) closeCorridorsModal(); });
    document.body.appendChild(el);
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && isCorridorsOpen) closeCorridorsModal(); });
    return el;
  }

  function closeCorridorsModal() {
    const el = document.getElementById('v49-corridors-backdrop');
    if (el) el.classList.remove('open');
    isCorridorsOpen = false;
  }

  function openCorridorsModal() {
    const en = isEn();
    const state = getState();
    const el = ensureCorridorsModal();
    let totalMonthly = 0;
    for (const cor of WORLD_CORRIDORS) {
      if (doneCorridors.has(cor.id)) totalMonthly += cor.monthlyPerkM;
    }

    el.innerHTML = `
      <div class="v49-modal">
        <div class="v49-modal-head">
          <div>
            <h2 class="v49-modal-title">${en ? '🌍 World Corridor Contracts' : '🌍 世界級走廊合約與永久特權'}</h2>
            <p class="v49-modal-sub">${en
              ? `Completed ${doneCorridors.size} / ${WORLD_CORRIDORS.length} · Active Monthly Perks: +$${totalMonthly}M/mo`
              : `已貫通 ${doneCorridors.size} / ${WORLD_CORRIDORS.length} 條走廊 · 累計永久月紅利：+$${totalMonthly}M/月`}</p>
          </div>
          <button type="button" class="v49-modal-close" id="v49-cor-close">✕</button>
        </div>
        <div class="v49-modal-body">
          ${WORLD_CORRIDORS.map(cor => {
            const done = doneCorridors.has(cor.id);
            return `
              <div class="v49-corridor-card ${done ? 'done' : ''}">
                <div class="v49-cc-top">
                  <div class="v49-cc-name">${en ? cor.nameEn : cor.nameZh}</div>
                  <span class="v49-cc-status">${done ? (en ? '✓ Completed' : '✓ 已貫通') : (en ? 'In Progress' : '待貫通')}</span>
                </div>
                <div class="v49-cc-route">${en ? cor.routeEn : cor.routeZh}</div>
                <div class="v49-cc-perk">${en ? cor.perkEn : cor.perkZh}</div>
                <div class="v49-cc-foot">
                  <span class="v49-cc-reward">${en ? `Grant: +$${cor.reward}M` : `貫通獎金：+$${cor.reward}M`}</span>
                  <button type="button" class="v49-cc-focus" data-cor-focus="${cor.cities[0]}">${en ? '🔍 Jump to Start' : '🔍 飛往起點'}</button>
                </div>
              </div>
            `;
          }).join('')}
        </div>
        <div class="v49-modal-foot">
          <span>${en
            ? 'Connect all listed cities with continuous rail tracks to claim the grant and permanent monthly perk.'
            : '用鐵路將走廊上的城市連通，即可自動領取貫通獎金並永久啟動月度特權！'}</span>
          <button type="button" class="v49-cc-focus" id="v49-cor-ok">${en ? 'Close' : '關閉'}</button>
        </div>
      </div>
    `;
    el.querySelector('#v49-cor-close').addEventListener('click', closeCorridorsModal);
    el.querySelector('#v49-cor-ok').addEventListener('click', closeCorridorsModal);
    el.querySelectorAll('[data-cor-focus]').forEach(btn => {
      btn.addEventListener('click', () => {
        const cid = btn.getAttribute('data-cor-focus');
        const city = getCity(state, cid);
        const api = getApi();
        if (city && api && api.focusLatLng) {
          closeCorridorsModal();
          api.focusLatLng(city.lat, city.lng, 5.2);
        }
      });
    });
    el.classList.add('open');
    isCorridorsOpen = true;
  }

  function injectCorridorsButton() {
    let btn = document.getElementById('v49-corridors-open-btn');
    if (!btn) {
      btn = document.createElement('button');
      btn.id = 'v49-corridors-open-btn';
      btn.type = 'button';
      btn.addEventListener('click', openCorridorsModal);
      document.body.appendChild(btn);
    }
    const en = isEn();
    btn.textContent = en
      ? `🌍 Corridors ${doneCorridors.size}/${WORLD_CORRIDORS.length}`
      : `🌍 世界走廊 ${doneCorridors.size}/${WORLD_CORRIDORS.length}`;
    btn.title = en ? 'View 8 Global Corridor Contracts & Permanent Perks' : '檢視 8 條世界級走廊合約與永久特權';
  }

  function tick() {
    injectCorridorsButton();
    updateLineDiagnostics();
    updateBottleneckPill();
    tickActiveBooms();
    checkWorldCorridors();
  }

  window.V49_GAMEPLAY = {
    onChronicleDiscovered,
    openCorridorsModal,
    getCorridors: () => WORLD_CORRIDORS,
    getDoneCorridors: () => Array.from(doneCorridors)
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      tick();
      setInterval(tick, 1800);
    });
  } else {
    tick();
    setInterval(tick, 1800);
  }
})();
