/* ==========================================================================
   V37.0 Core Ops Depth Engine
   1. Hub Platform Capacity & Congestion System (Real Monthly Penalties + Upgrades)
   2. AI Rival Operators & Corridor Market Share Battles (Tactical Counter-Moves)
   3. Dynamic Seasonal Demand Waves & Express/Local Split Bonuses
   4. Living City Growth & Permanent Monthly TOD Dividends
   assets/v37_core_ops_depth.js
   ========================================================================== */
(function () {
  if (window.__V37_OPS_LOADED) return;
  window.__V37_OPS_LOADED = true;

  const STORAGE_KEY = 'orbit_v37_ops_depth_v1';

  function loadStore() {
    const def = {
      hubLevels: {},       // cityId -> 0..3 extra platform levels
      cityXp: {},          // cityId -> cumulative service score
      lineBoosts: {},      // lineId -> { speedPush: bool, promoMonths: number, brandLv: number, expressSplit: bool }
      reliefUsedWave: '',  // last wave key where relief train was dispatched
      lastSettledYM: '',   // 'YYYY-MM'
      ledger: []           // [{ ym, zh, en, delta }]
    };
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      return Object.assign(def, raw, {
        hubLevels: Object.assign({}, raw.hubLevels || {}),
        cityXp: Object.assign({}, raw.cityXp || {}),
        lineBoosts: Object.assign({}, raw.lineBoosts || {}),
        ledger: Array.isArray(raw.ledger) ? raw.ledger.slice(0, 20) : []
      });
    } catch (e) {
      return def;
    }
  }

  const store = loadStore();
  let activeTab = 'hubs';
  let lastAppliedLang = null;

  function saveStore() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(store)); } catch (e) {}
  }

  /* ------------------------------------------------------------------------
     BILINGUAL ENGINE (Strict V36.1 Priority — Never Bleeds Across ZH/EN)
     ------------------------------------------------------------------------ */
  function isEnglishUI() {
    try {
      const sp = new URLSearchParams(window.location.search || '');
      const qLang = (sp.get('lang') || '').toLowerCase();
      if (qLang.startsWith('zh')) return false;
      if (qLang.startsWith('en')) return true;
      const docLang = (document.documentElement.lang || '').toLowerCase();
      if (docLang.startsWith('zh')) return false;
      if (docLang.startsWith('en')) return true;
      const path = (window.location.pathname || '').toLowerCase();
      if (/\/en(\/|$)|index[-_]en\.html/.test(path)) return true;
    } catch (e) {}
    return false;
  }

  const I18N = {
    zh: {
      hdrBtn: '⚙️ 營運引擎',
      hdrTitle: 'V37 核心營運深度：樞紐擁堵、AI 競爭對手、客流波峰與城市演化',
      title: '核心營運深度調度台',
      subtitle: '樞紐月台上限、AI 走廊爭奪戰、動態季節波峰與鐵路帶動城市成長',
      kpiNet: '本月營運淨影響',
      kpiCongested: '擁堵樞紐站',
      kpiShare: '平均走廊市佔',
      kpiTod: '城市演化月分紅',
      tabHubs: '🏛️ 樞紐擁堵',
      tabRivals: '⚔️ AI 競爭對手',
      tabWaves: '📈 客流波峰與快慢車',
      tabCities: '🌆 城市演化',
      emptyTitle: '尚未偵測到實際營運中的列車路線',
      emptyDesc: '請先在主地圖鋪設軌道、建立路線並派車運行，V37 營運引擎將即時接管樞紐負荷、競爭對手市佔與城市成長。',
      statusOk: '暢通',
      statusBusy: '繁忙',
      statusBad: '嚴重擁堵',
      platformLoad: '月台負荷',
      activeLines: '停靠線數',
      activeTrains: '運行車次',
      hubLv: '月台等級',
      upgradeBtn: '擴建月台',
      maxLv: '已達最高級',
      congestWarn: '超載誤點罰款',
      rivalLabel: '主要對手',
      yourShare: '我方市佔',
      rivalShare: '對手市佔',
      actSpeed: '⚡ 直達提速攻勢',
      actPromo: '🎫 促銷搶客（3個月）',
      actBrand: '🏆 品牌專線升級',
      waveCurrent: '當季全球客流波峰',
      waveBonus: '符合路線可獲額外月收益',
      waveReliefBtn: '🚄 加開季節加班車',
      waveReliefDone: '✅ 本季已加開加班車',
      splitBtnOn: '🔀 快慢車混跑：開',
      splitBtnOff: '🔀 啟用快慢車混跑',
      cityTierNames: ['區域站', '幹線樞紐', '國際都會', '超級鐵路大都會'],
      cityXpLabel: '累計鐵路活絡度',
      cityDivLabel: '月度 TOD 紅利',
      ledgerTitle: '最近營運結算紀錄（直接入帳至國庫資金）',
      ledgerEmpty: '等待下一個遊戲月度結算…',
      toastNoCash: '資金不足，需要 $',
      toastUpgraded: '已擴建月台！樞紐負荷大幅緩解。',
      toastTactic: '戰術已生效！走廊市佔與月度收益提升。',
      toastRelief: '季節加班車已投入運行！獲得即時客流紅利。',
      toastSplit: '已切換該路線快慢車混跑策略。'
    },
    en: {
      hdrBtn: '⚙️ Ops Depth',
      hdrTitle: 'V37 Core Ops Depth: Hub Congestion, AI Rivals, Demand Waves & City Growth',
      title: 'Core Ops Depth Console',
      subtitle: 'Hub platform caps, AI corridor battles, seasonal demand waves & living city evolution',
      kpiNet: 'Monthly Ops Impact',
      kpiCongested: 'Congested Hubs',
      kpiShare: 'Avg Market Share',
      kpiTod: 'Monthly TOD Dividend',
      tabHubs: '🏛️ Hub Congestion',
      tabRivals: '⚔️ AI Rivals',
      tabWaves: '📈 Demand & Express',
      tabCities: '🌆 City Growth',
      emptyTitle: 'No Active Operating Train Lines Yet',
      emptyDesc: 'Build tracks, create a line, and dispatch at least one running train. V37 will automatically track hub loads, rival market share, and city growth.',
      statusOk: 'Smooth',
      statusBusy: 'Busy',
      statusBad: 'Congested',
      platformLoad: 'Platform Load',
      activeLines: 'Active Lines',
      activeTrains: 'Running Trains',
      hubLv: 'Platform Lv.',
      upgradeBtn: 'Expand Platforms',
      maxLv: 'Max Level',
      congestWarn: 'Overload Penalty',
      rivalLabel: 'Main Rival',
      yourShare: 'Your Share',
      rivalShare: 'Rival Share',
      actSpeed: '⚡ Express Speed Push',
      actPromo: '🎫 Promo Fare Blitz (3m)',
      actBrand: '🏆 Brand Upgrade',
      waveCurrent: 'Active Seasonal Demand Wave',
      waveBonus: 'Matching lines earn bonus monthly cash',
      waveReliefBtn: '🚄 Dispatch Relief Train',
      waveReliefDone: '✅ Relief Train Active',
      splitBtnOn: '🔀 Express/Local Split: ON',
      splitBtnOff: '🔀 Enable Express/Local Split',
      cityTierNames: ['Regional Stop', 'Trunk Hub', 'Global Metropolis', 'Rail Megacity'],
      cityXpLabel: 'Rail Activity Score',
      cityDivLabel: 'Monthly TOD Bonus',
      ledgerTitle: 'Recent Monthly Ops Settlements (Applied Directly to Treasury)',
      ledgerEmpty: 'Waiting for next in-game monthly tick…',
      toastNoCash: 'Insufficient cash, requires $',
      toastUpgraded: 'Platforms expanded! Hub congestion relieved.',
      toastTactic: 'Tactic deployed! Corridor market share boosted.',
      toastRelief: 'Seasonal relief train dispatched! Instant surge revenue earned.',
      toastSplit: 'Toggled Express/Local mixed service on this line.'
    }
  };

  function T() { return isEnglishUI() ? I18N.en : I18N.zh; }

  function escHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  /* ------------------------------------------------------------------------
     GAME STATE BRIDGE
     ------------------------------------------------------------------------ */
  function getState() {
    try {
      if (typeof window.getEurasiaState === 'function') {
        const s = window.getEurasiaState();
        if (s) return s;
      }
      if (window.__RAIL_API && typeof window.__RAIL_API.getState === 'function') {
        const s = window.__RAIL_API.getState();
        if (s) return s;
      }
    } catch (e) {}
    return { year: 2026, month: 1, cash: 1000, lines: [], trains: [], cities: [], tracks: [] };
  }

  function adjustCash(deltaM) {
    const val = Math.round(deltaM);
    if (!val) return;
    try {
      if (window.__RAIL_API && typeof window.__RAIL_API.addCash === 'function') {
        window.__RAIL_API.addCash(val);
        return;
      }
      const st = getState();
      if (st && typeof st.cash === 'number') {
        st.cash = Math.round(st.cash + val);
      }
    } catch (e) {}
  }

  function getCityMap(st) {
    const map = {};
    const list = Array.isArray(st.cities) ? st.cities : [];
    for (let i = 0; i < list.length; i++) {
      const c = list[i];
      if (c && c.id) map[c.id] = c;
    }
    return map;
  }

  function getCityLabel(cityId, cityObj) {
    const rawZh = (cityObj && (cityObj.name || cityObj.zh)) || cityId;
    if (!isEnglishUI()) return rawZh;
    if (cityObj && cityObj.en) return cityObj.en;
    try {
      if (window.V34_STUDIO && typeof window.V34_STUDIO.getCityI18n === 'function') {
        const info = window.V34_STUDIO.getCityI18n(rawZh);
        if (info && info.en) return info.en;
      }
    } catch (e) {}
    return rawZh;
  }

  function getActiveLines(st) {
    const lines = Array.isArray(st.lines) ? st.lines : [];
    const trains = Array.isArray(st.trains) ? st.trains : [];
    const counts = {};
    for (let i = 0; i < trains.length; i++) {
      const lid = trains[i] && trains[i].lineId;
      if (lid) counts[lid] = (counts[lid] || 0) + 1;
    }
    return lines
      .filter(l => l && l.id && (counts[l.id] || 0) > 0 && Array.isArray(l.stops) && l.stops.length >= 2)
      .map(l => ({ line: l, trainCount: counts[l.id] || 0 }));
  }

  /* ------------------------------------------------------------------------
     CORE SIMULATION CALCULATIONS
     ------------------------------------------------------------------------ */
  const SEASONAL_WAVES = [
    { months: [1, 2], id: 'spring_festival', zh: '🧧 農曆新年與冬季返鄉潮', en: '🧧 Lunar New Year & Winter Rush', segZh: '探親／旅遊＋高頻客運', segEn: 'Holiday & High-Freq Pax', bonusPerLine: 42 },
    { months: [3, 4], id: 'sakura_biz', zh: '🌸 櫻花季與春季商務峰會', en: '🌸 Cherry Blossom & Spring Summits', segZh: '商務快車＋旅遊專線', segEn: 'Business Express & Tourism', bonusPerLine: 36 },
    { months: [5, 6], id: 'early_summer', zh: '☀️ 初夏商旅與跨國博覽會', en: '☀️ Early Summer Expo & Business', segZh: '跨城商務特快', segEn: 'Intercity Business Express', bonusPerLine: 32 },
    { months: [7, 8], id: 'summer_euro', zh: '🏖️ 暑期歐亞旅遊黃金高峰', en: '🏖️ Peak Summer Eurasia Tourism', segZh: '長途觀光＋快慢車混跑', segEn: 'Long-Haul Tourism & Mixed Ops', bonusPerLine: 45 },
    { months: [9, 10], id: 'autumn_freight', zh: '📦 秋季黃金週與歐亞貨運旺季', en: '📦 Golden Week & Eurasia Freight Surge', segZh: '貨運班列＋區域幹線', segEn: 'Freight Corridors & Trunk Lines', bonusPerLine: 38 },
    { months: [11, 12], id: 'xmas_year_end', zh: '🎄 聖誕跨年與年終商旅高峰', en: '🎄 Christmas & Year-End Travel Peak', segZh: '全網高準點特快', segEn: 'Network-Wide Punctual Express', bonusPerLine: 44 }
  ];

  function getCurrentWave(st) {
    const m = Math.max(1, Math.min(12, Number(st.month) || 1));
    for (let i = 0; i < SEASONAL_WAVES.length; i++) {
      if (SEASONAL_WAVES[i].months.includes(m)) return SEASONAL_WAVES[i];
    }
    return SEASONAL_WAVES[0];
  }

  function computeSnapshot() {
    const st = getState();
    const cityMap = getCityMap(st);
    const active = getActiveLines(st);

    // 1. Hubs & Congestion
    const hubAcc = {};
    for (let i = 0; i < active.length; i++) {
      const { line, trainCount } = active[i];
      const boost = store.lineBoosts[line.id] || {};
      const splitRelief = boost.expressSplit ? 0.85 : 1.0;
      const stops = line.stops || [];
      for (let j = 0; j < stops.length; j++) {
        const cid = stops[j];
        if (!hubAcc[cid]) hubAcc[cid] = { cityId: cid, lines: 0, trains: 0, load: 0 };
        hubAcc[cid].lines += 1;
        hubAcc[cid].trains += trainCount;
        // Terminus takes slightly heavier turnaround load
        const isTerm = (j === 0 || j === stops.length - 1);
        hubAcc[cid].load += (trainCount * (isTerm ? 1.35 : 1.0) + 0.8) * splitRelief;
      }
    }

    const hubs = Object.values(hubAcc).map(h => {
      const cObj = cityMap[h.cityId];
      const lv = Math.min(3, Math.max(0, store.hubLevels[h.cityId] || 0));
      const popFactor = cObj && cObj.pop ? Math.min(4, Math.floor(cObj.pop / 500)) : 1;
      const xp = store.cityXp[h.cityId] || 0;
      const cityTier = xp >= 60 ? 3 : xp >= 28 ? 2 : xp >= 10 ? 1 : 0;
      const capacity = 5 + popFactor + lv * 4 + cityTier * 2;
      const pct = Math.round((h.load / capacity) * 100);
      const status = pct >= 100 ? 'bad' : pct >= 75 ? 'warn' : 'ok';
      const penaltyM = pct >= 100 ? Math.round((pct - 95) * 0.9) : 0;
      const upgradeCost = lv < 3 ? (120 + lv * 140) : 0;
      return {
        cityId: h.cityId,
        name: getCityLabel(h.cityId, cObj),
        lines: h.lines,
        trains: h.trains,
        load: Number(h.load.toFixed(1)),
        capacity,
        pct,
        status,
        lv,
        upgradeCost,
        penaltyM,
        xp,
        cityTier,
        todDividendM: (cityTier + 1) * 12 + h.lines * 5
      };
    }).sort((a, b) => b.pct - a.pct);

    const congestedCount = hubs.filter(h => h.status === 'bad').length;
    const totalPenaltyM = hubs.reduce((s, h) => s + h.penaltyM, 0);
    const totalTodM = hubs.reduce((s, h) => s + h.todDividendM, 0);

    // 2. AI Rivals & Market Share per active line
    const rivalPool = [
      { id: 'skyjet', zh: '✈️ 天際航空聯盟 (SkyJet)', en: '✈️ SkyJet Aero Alliance' },
      { id: 'eurolink', zh: '🚆 歐陸私鐵集團 (EuroLink)', en: '🚆 EuroLink Private Rail' },
      { id: 'pacexp', zh: '🚅 環太平洋快運 (PacificExp)', en: '🚅 Pacific Express Corp' }
    ];

    const hubPctMap = {};
    hubs.forEach(h => { hubPctMap[h.cityId] = h.pct; });

    const rivals = active.map(({ line, trainCount }, idx) => {
      const rival = rivalPool[(idx + (line.stops ? line.stops.length : 0)) % rivalPool.length];
      const boost = store.lineBoosts[line.id] || {};
      const avgCong = (line.stops || []).reduce((s, cid) => s + (hubPctMap[cid] || 0), 0) / Math.max(1, (line.stops || []).length);
      let share = 52 + Math.min(18, trainCount * 5);
      if (line.serviceType === 'express' || line.serviceType === 'rapid') share += 8;
      if (boost.speedPush) share += 10;
      if ((boost.promoMonths || 0) > 0) share += 9;
      share += (boost.brandLv || 0) * 6;
      if (avgCong >= 100) share -= 16;
      else if (avgCong >= 75) share -= 6;
      share = Math.max(22, Math.min(96, Math.round(share)));
      const bonusM = Math.round((share - 50) * 0.85);
      return {
        lineId: line.id,
        lineName: line.name || line.id,
        trainCount,
        stopsCount: (line.stops || []).length,
        rivalName: isEnglishUI() ? rival.en : rival.zh,
        share,
        rivalShare: 100 - share,
        boost,
        bonusM
      };
    });

    const avgShare = rivals.length ? Math.round(rivals.reduce((s, r) => s + r.share, 0) / rivals.length) : 0;
    const totalRivalDeltaM = rivals.reduce((s, r) => s + r.bonusM, 0);

    // 3. Seasonal Demand Wave
    const wave = getCurrentWave(st);
    const waveKey = `${st.year || 2026}-${wave.id}`;
    const waveBonusM = active.reduce((sum, item) => {
      const b = store.lineBoosts[item.line.id] || {};
      return sum + Math.round(wave.bonusPerLine * (b.expressSplit ? 1.35 : 1.0));
    }, 0);

    const netMonthlyM = totalTodM + totalRivalDeltaM + waveBonusM - totalPenaltyM;

    return {
      st,
      active,
      hubs,
      rivals,
      wave,
      waveKey,
      congestedCount,
      avgShare,
      totalTodM,
      totalPenaltyM,
      totalRivalDeltaM,
      waveBonusM,
      netMonthlyM
    };
  }

  /* ------------------------------------------------------------------------
     MONTHLY SETTLEMENT TICK (Real Gameplay Feedback into state.cash)
     ------------------------------------------------------------------------ */
  function checkMonthlyTick() {
    const snap = computeSnapshot();
    if (!snap.active.length) return;
    const ym = `${snap.st.year || 2026}-${String(snap.st.month || 1).padStart(2, '0')}`;
    if (store.lastSettledYM === ym) return;
    store.lastSettledYM = ym;

    // Grow city XP for connected hubs
    snap.hubs.forEach(h => {
      store.cityXp[h.cityId] = (store.cityXp[h.cityId] || 0) + Math.min(6, h.lines + h.trains);
    });

    // Decrement promo timers
    Object.keys(store.lineBoosts).forEach(lid => {
      if (store.lineBoosts[lid] && store.lineBoosts[lid].promoMonths > 0) {
        store.lineBoosts[lid].promoMonths -= 1;
      }
    });

    // Apply real net cash delta
    if (snap.netMonthlyM !== 0) {
      adjustCash(snap.netMonthlyM);
    }

    const sign = snap.netMonthlyM >= 0 ? '+' : '';
    store.ledger.unshift({
      ym,
      delta: snap.netMonthlyM,
      zh: `${ym} 營運結算：TOD +$${snap.totalTodM}M · 波峰 +$${snap.waveBonusM}M · 競爭 ${snap.totalRivalDeltaM >= 0 ? '+' : ''}$${snap.totalRivalDeltaM}M · 擁堵 -$${snap.totalPenaltyM}M（淨額 ${sign}$${snap.netMonthlyM}M）`,
      en: `${ym} Settlement: TOD +$${snap.totalTodM}M · Wave +$${snap.waveBonusM}M · Rivals ${snap.totalRivalDeltaM >= 0 ? '+' : ''}$${snap.totalRivalDeltaM}M · Congestion -$${snap.totalPenaltyM}M (Net ${sign}$${snap.netMonthlyM}M)`
    });
    if (store.ledger.length > 20) store.ledger.length = 20;
    saveStore();
    updateHudBadge(snap);
    if (isModalOpen()) renderModal();
  }

  /* ------------------------------------------------------------------------
     PLAYER ACTIONS
     ------------------------------------------------------------------------ */
  let toastTimer = null;
  function showToast(msg) {
    let el = document.getElementById('v37-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'v37-toast';
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
  }

  function upgradeHub(cityId) {
    const snap = computeSnapshot();
    const hub = snap.hubs.find(h => h.cityId === cityId);
    if (!hub || hub.lv >= 3) return;
    if ((snap.st.cash || 0) < hub.upgradeCost) {
      showToast(`${T().toastNoCash}${hub.upgradeCost}M`);
      return;
    }
    adjustCash(-hub.upgradeCost);
    store.hubLevels[cityId] = hub.lv + 1;
    saveStore();
    showToast(`${hub.name} — ${T().toastUpgraded}`);
    renderModal();
  }

  function applyRivalTactic(lineId, kind) {
    const st = getState();
    const costs = { speed: 150, promo: 80, brand: 220 };
    const cost = costs[kind] || 100;
    if ((st.cash || 0) < cost) {
      showToast(`${T().toastNoCash}${cost}M`);
      return;
    }
    if (!store.lineBoosts[lineId]) store.lineBoosts[lineId] = { speedPush: false, promoMonths: 0, brandLv: 0, expressSplit: false };
    const b = store.lineBoosts[lineId];
    if (kind === 'speed' && b.speedPush) return;
    if (kind === 'brand' && (b.brandLv || 0) >= 3) return;

    adjustCash(-cost);
    if (kind === 'speed') b.speedPush = true;
    if (kind === 'promo') b.promoMonths = 3;
    if (kind === 'brand') b.brandLv = (b.brandLv || 0) + 1;
    saveStore();
    showToast(T().toastTactic);
    renderModal();
  }

  function toggleExpressSplit(lineId) {
    if (!store.lineBoosts[lineId]) store.lineBoosts[lineId] = { speedPush: false, promoMonths: 0, brandLv: 0, expressSplit: false };
    store.lineBoosts[lineId].expressSplit = !store.lineBoosts[lineId].expressSplit;
    saveStore();
    showToast(T().toastSplit);
    renderModal();
  }

  function dispatchReliefTrain() {
    const snap = computeSnapshot();
    if (!snap.active.length) return;
    if (store.reliefUsedWave === snap.waveKey) return;
    const reward = Math.max(45, Math.round(snap.waveBonusM * 0.9));
    adjustCash(reward);
    store.reliefUsedWave = snap.waveKey;
    saveStore();
    showToast(`${T().toastRelief} (+$${reward}M)`);
    renderModal();
  }

  /* ------------------------------------------------------------------------
     MODAL RENDERING
     ------------------------------------------------------------------------ */
  function isModalOpen() {
    const bd = document.getElementById('v37-modal-backdrop');
    return !!(bd && bd.classList.contains('open'));
  }

  function openModal(tab) {
    if (tab) activeTab = tab;
    ensureModal();
    document.getElementById('v37-modal-backdrop').classList.add('open');
    renderModal();
  }

  function closeModal() {
    const bd = document.getElementById('v37-modal-backdrop');
    if (bd) bd.classList.remove('open');
  }

  function ensureModal() {
    if (document.getElementById('v37-modal-backdrop')) return;
    const bd = document.createElement('div');
    bd.id = 'v37-modal-backdrop';
    bd.innerHTML = `<div id="v37-modal" role="dialog" aria-modal="true"></div>`;
    bd.addEventListener('click', (e) => { if (e.target === bd) closeModal(); });
    document.body.appendChild(bd);
  }

  function renderModal() {
    const modal = document.getElementById('v37-modal');
    if (!modal) return;
    const t = T();
    const snap = computeSnapshot();
    const en = isEnglishUI();
    updateHudBadge(snap);

    const netCls = snap.netMonthlyM > 0 ? 'pos' : snap.netMonthlyM < 0 ? 'neg' : '';
    const congCls = snap.congestedCount > 0 ? 'neg' : 'pos';

    let bodyHtml = '';
    if (!snap.active.length) {
      bodyHtml = `
        <div class="v37-empty">
          <h4>${escHtml(t.emptyTitle)}</h4>
          <p>${escHtml(t.emptyDesc)}</p>
        </div>
      `;
    } else if (activeTab === 'hubs') {
      bodyHtml = `<div class="v37-grid">` + snap.hubs.map(h => {
        const pillCls = h.status === 'bad' ? 'bad' : h.status === 'warn' ? 'warn' : 'ok';
        const pillText = h.status === 'bad' ? t.statusBad : h.status === 'warn' ? t.statusBusy : t.statusOk;
        const barColor = h.status === 'bad' ? '#ef4444' : h.status === 'warn' ? '#f59e0b' : '#22c55e';
        const cardCls = h.status === 'bad' ? 'congested' : h.status === 'warn' ? 'busy' : '';
        return `
          <div class="v37-card ${cardCls}">
            <div class="v37-card-top">
              <div class="v37-card-title">${escHtml(h.name)}</div>
              <span class="v37-pill ${pillCls}">${pillText} · ${h.pct}%</span>
            </div>
            <div class="v37-bar-wrap"><div class="v37-bar-fill" style="width:${Math.min(100, h.pct)}%;background:${barColor}"></div></div>
            <div class="v37-meta">
              <span>${t.platformLoad}: <strong>${h.load} / ${h.capacity}</strong></span>
              <span>${t.activeLines}: <strong>${h.lines}</strong></span>
              <span>${t.activeTrains}: <strong>${h.trains}</strong></span>
              <span>${t.hubLv}: <strong>Lv.${h.lv + 1}</strong></span>
              ${h.penaltyM > 0 ? `<span style="color:#f87171">${t.congestWarn}: <strong>-$${h.penaltyM}M/m</strong></span>` : ''}
            </div>
            <div class="v37-actions">
              ${h.lv < 3
                ? `<button class="v37-btn" data-act="upgrade-hub" data-id="${escHtml(h.cityId)}">🏗️ ${t.upgradeBtn} ($${h.upgradeCost}M)</button>`
                : `<button class="v37-btn" disabled>✅ ${t.maxLv}</button>`
              }
            </div>
          </div>
        `;
      }).join('') + `</div>`;
    } else if (activeTab === 'rivals') {
      bodyHtml = `<div class="v37-grid">` + snap.rivals.map(r => {
        const barColor = r.share >= 65 ? '#22c55e' : r.share >= 48 ? '#38bdf8' : '#f59e0b';
        return `
          <div class="v37-card">
            <div class="v37-card-top">
              <div class="v37-card-title">${escHtml(r.lineName)}</div>
              <span class="v37-pill info">${t.yourShare} ${r.share}%</span>
            </div>
            <div class="v37-bar-wrap"><div class="v37-bar-fill" style="width:${r.share}%;background:${barColor}"></div></div>
            <div class="v37-meta">
              <span>${t.rivalLabel}: <strong>${escHtml(r.rivalName)}</strong></span>
              <span>${t.rivalShare}: <strong>${r.rivalShare}%</strong></span>
              <span>${r.bonusM >= 0 ? `+$${r.bonusM}M/m` : `-$${Math.abs(r.bonusM)}M/m`}</span>
            </div>
            <div class="v37-actions">
              <button class="v37-btn" data-act="rival-speed" data-id="${escHtml(r.lineId)}" ${r.boost.speedPush ? 'disabled' : ''}>${t.actSpeed} ($150M)</button>
              <button class="v37-btn amber" data-act="rival-promo" data-id="${escHtml(r.lineId)}">${t.actPromo} ($80M)</button>
              <button class="v37-btn green" data-act="rival-brand" data-id="${escHtml(r.lineId)}" ${(r.boost.brandLv || 0) >= 3 ? 'disabled' : ''}>${t.actBrand} Lv.${(r.boost.brandLv || 0) + 1} ($220M)</button>
            </div>
          </div>
        `;
      }).join('') + `</div>`;
    } else if (activeTab === 'waves') {
      const reliefDone = store.reliefUsedWave === snap.waveKey;
      bodyHtml = `
        <div class="v37-wave-banner">
          <div>
            <div style="font-size:11px;color:#7dd3fc;font-weight:700;text-transform:uppercase">${t.waveCurrent}</div>
            <div style="font-size:16px;font-weight:700;color:#f8fafc;margin-top:2px">${escHtml(en ? snap.wave.en : snap.wave.zh)}</div>
            <div style="font-size:12px;color:#cbd5e1;margin-top:2px">${escHtml(en ? snap.wave.segEn : snap.wave.segZh)} · ${t.waveBonus}: <strong style="color:#4ade80">+$${snap.waveBonusM}M/m</strong></div>
          </div>
          <button class="v37-btn green" data-act="dispatch-relief" ${reliefDone ? 'disabled' : ''}>${reliefDone ? t.waveReliefDone : t.waveReliefBtn}</button>
        </div>
        <div class="v37-grid">
          ${snap.active.map(({ line, trainCount }) => {
            const b = store.lineBoosts[line.id] || {};
            const on = !!b.expressSplit;
            return `
              <div class="v37-card">
                <div class="v37-card-top">
                  <div class="v37-card-title">${escHtml(line.name || line.id)}</div>
                  <span class="v37-pill ${on ? 'ok' : 'info'}">${trainCount} ${en ? 'Trains' : '列車'}</span>
                </div>
                <div class="v37-meta">
                  <span>${en ? 'Stops' : '停站數'}: <strong>${line.stops.length}</strong></span>
                  <span>${en ? 'Wave Yield' : '波峰收益'}: <strong style="color:#4ade80">+$${Math.round(snap.wave.bonusPerLine * (on ? 1.35 : 1))}M/m</strong></span>
                </div>
                <div class="v37-actions">
                  <button class="v37-btn ${on ? 'green' : ''}" data-act="toggle-split" data-id="${escHtml(line.id)}">${on ? t.splitBtnOn : t.splitBtnOff}</button>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      `;
    } else if (activeTab === 'cities') {
      bodyHtml = `<div class="v37-grid">` + snap.hubs.map(h => {
        const tierName = t.cityTierNames[h.cityTier] || t.cityTierNames[0];
        const nextXp = h.cityTier === 0 ? 10 : h.cityTier === 1 ? 28 : h.cityTier === 2 ? 60 : 60;
        const pct = h.cityTier >= 3 ? 100 : Math.min(100, Math.round((h.xp / nextXp) * 100));
        return `
          <div class="v37-card">
            <div class="v37-card-top">
              <div class="v37-card-title">${escHtml(h.name)}</div>
              <span class="v37-pill ok">Lv.${h.cityTier + 1} · ${tierName}</span>
            </div>
            <div class="v37-bar-wrap"><div class="v37-bar-fill" style="width:${pct}%;background:#38bdf8"></div></div>
            <div class="v37-meta">
              <span>${t.cityXpLabel}: <strong>${h.xp}${h.cityTier < 3 ? ` / ${nextXp}` : ' (MAX)'}</strong></span>
              <span>${t.cityDivLabel}: <strong style="color:#4ade80">+$${h.todDividendM}M/m</strong></span>
            </div>
          </div>
        `;
      }).join('') + `</div>`;
    }

    const ledgerHtml = `
      <div class="v37-ledger">
        <div class="v37-ledger-title">${t.ledgerTitle}</div>
        <div class="v37-ledger-list">
          ${store.ledger.length
            ? store.ledger.slice(0, 6).map(item => `<div>• ${escHtml(en ? item.en : item.zh)}</div>`).join('')
            : `<div style="color:#64748b">${t.ledgerEmpty}</div>`
          }
        </div>
      </div>
    `;

    modal.innerHTML = `
      <div class="v37-header">
        <div class="v37-title-wrap">
          <div class="v37-title">⚙️ ${escHtml(t.title)} <span class="v37-badge">V37.0</span></div>
          <div class="v37-subtitle">${escHtml(t.subtitle)}</div>
        </div>
        <button class="v37-close-btn" id="v37-close-x" type="button" aria-label="Close">✕</button>
      </div>
      <div class="v37-kpi-bar">
        <div class="v37-kpi-card"><div class="v37-kpi-label">${t.kpiNet}</div><div class="v37-kpi-val ${netCls}">${snap.netMonthlyM >= 0 ? '+' : ''}$${snap.netMonthlyM}M</div></div>
        <div class="v37-kpi-card"><div class="v37-kpi-label">${t.kpiCongested}</div><div class="v37-kpi-val ${congCls}">${snap.congestedCount} / ${snap.hubs.length}</div></div>
        <div class="v37-kpi-card"><div class="v37-kpi-label">${t.kpiShare}</div><div class="v37-kpi-val">${snap.avgShare}%</div></div>
        <div class="v37-kpi-card"><div class="v37-kpi-label">${t.kpiTod}</div><div class="v37-kpi-val pos">+$${snap.totalTodM}M</div></div>
      </div>
      <div class="v37-tabs">
        <button class="v37-tab ${activeTab === 'hubs' ? 'active' : ''}" data-tab="hubs">${t.tabHubs}</button>
        <button class="v37-tab ${activeTab === 'rivals' ? 'active' : ''}" data-tab="rivals">${t.tabRivals}</button>
        <button class="v37-tab ${activeTab === 'waves' ? 'active' : ''}" data-tab="waves">${t.tabWaves}</button>
        <button class="v37-tab ${activeTab === 'cities' ? 'active' : ''}" data-tab="cities">${t.tabCities}</button>
      </div>
      <div class="v37-body">
        ${bodyHtml}
        ${ledgerHtml}
      </div>
    `;

    modal.querySelector('#v37-close-x').addEventListener('click', closeModal);
    modal.querySelectorAll('.v37-tab').forEach(btn => {
      btn.addEventListener('click', () => { activeTab = btn.dataset.tab; renderModal(); });
    });
    modal.querySelectorAll('[data-act]').forEach(btn => {
      btn.addEventListener('click', () => {
        const act = btn.dataset.act;
        const id = btn.dataset.id;
        if (act === 'upgrade-hub') upgradeHub(id);
        else if (act === 'rival-speed') applyRivalTactic(id, 'speed');
        else if (act === 'rival-promo') applyRivalTactic(id, 'promo');
        else if (act === 'rival-brand') applyRivalTactic(id, 'brand');
        else if (act === 'toggle-split') toggleExpressSplit(id);
        else if (act === 'dispatch-relief') dispatchReliefTrain();
      });
    });
  }

  /* ------------------------------------------------------------------------
     HUD MOUNTING & ANTI-FLICKER LANGUAGE SYNC
     ------------------------------------------------------------------------ */
  function updateHudBadge(snap) {
    const btn = document.getElementById('v37-hdr-ops-btn');
    if (!btn) return;
    const s = snap || computeSnapshot();
    btn.classList.remove('v37-alert', 'v37-warn');
    if (s.congestedCount > 0) btn.classList.add('v37-alert');
    else if (s.hubs.some(h => h.status === 'warn')) btn.classList.add('v37-warn');
  }

  function syncHudLang(force) {
    const en = isEnglishUI();
    if (!force && lastAppliedLang === en) return;
    lastAppliedLang = en;
    const btn = document.getElementById('v37-hdr-ops-btn');
    if (btn) {
      const labelEl = btn.querySelector('.v37-lbl');
      if (labelEl && labelEl.textContent !== T().hdrBtn) labelEl.textContent = T().hdrBtn;
      btn.title = T().hdrTitle;
    }
    if (isModalOpen()) renderModal();
  }

  function mountHudButton() {
    if (document.getElementById('v37-hdr-ops-btn')) return;
    const dockLeft = document.getElementById('v25-dock-left');
    if (!dockLeft) return;
    const btn = document.createElement('button');
    btn.id = 'v37-hdr-ops-btn';
    btn.type = 'button';
    btn.innerHTML = `<span class="v37-dot"></span><span class="v37-lbl">${escHtml(T().hdrBtn)}</span>`;
    btn.title = T().hdrTitle;
    btn.addEventListener('click', () => openModal());
    const metroBtn = document.getElementById('v34-hdr-metro-btn');
    if (metroBtn && metroBtn.nextSibling) {
      dockLeft.insertBefore(btn, metroBtn.nextSibling);
    } else {
      dockLeft.appendChild(btn);
    }
    lastAppliedLang = isEnglishUI();
    updateHudBadge();
  }

  function bootV37() {
    mountHudButton();
    checkMonthlyTick();
    syncHudLang(false);
  }

  window.V37_OPS = {
    version: '37.0',
    openModal,
    closeModal,
    getSnapshot: computeSnapshot,
    isEnglishUI,
    syncHudLang
  };

  setTimeout(bootV37, 650);
  setTimeout(bootV37, 1800);
  setInterval(() => {
    mountHudButton();
    checkMonthlyTick();
  }, 4000);

  // React cleanly when <html lang> changes (zero flicker)
  try {
    const mo = new MutationObserver(() => syncHudLang(false));
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  } catch (e) {}
})();
