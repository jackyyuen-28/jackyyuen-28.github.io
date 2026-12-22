/* ==========================================================================
   V38.0 Classic Scenarios & Legendary Corridor Passport
   1. 5 Classic Challenge Scenarios (Live Objectives, Grants, S/A/B Grading)
   2. 8 Legendary Rail Corridors Passport (Auto-Detect Live Network + Stamp)
   3. Career Rank & Hall of Fame (Integrates V37 Ops Snapshot)
   assets/v38_scenarios_and_passport.js
   ========================================================================== */
(function () {
  if (window.__V38_SCENARIOS_LOADED) return;
  window.__V38_SCENARIOS_LOADED = true;

  const STORAGE_KEY = 'orbit_v38_scenarios_passport_v1';

  function loadStore() {
    const def = {
      activeScenarioId: null,
      activeStartYM: null,     // { y, m }
      grantClaimed: {},        // scenarioId -> true
      clearedScenarios: {},    // scenarioId -> { grade: 'S'|'A'|'B', months, dateStr }
      stamps: {}               // corridorId -> { dateStr, rewardM }
    };
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      return Object.assign(def, raw, {
        grantClaimed: Object.assign({}, raw.grantClaimed || {}),
        clearedScenarios: Object.assign({}, raw.clearedScenarios || {}),
        stamps: Object.assign({}, raw.stamps || {})
      });
    } catch (e) {
      return def;
    }
  }

  const store = loadStore();
  let activeTab = 'scenarios';
  let lastAppliedLang = null;

  function saveStore() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(store)); } catch (e) {}
  }

  /* ------------------------------------------------------------------------
     BILINGUAL ENGINE (Strict V36.1 Priority)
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
      hdrBtn: '🏆 劇本與護照',
      hdrTitle: 'V38 經典劇本挑戰模式與傳奇走廊鐵道護照',
      title: '經典劇本與傳奇鐵道護照',
      subtitle: '挑戰五大時代劇本奪取 S 級勳章，實際開通世界傳奇走廊蓋章領獎',
      tabScn: '🎯 經典劇本挑戰',
      tabPass: '🛂 傳奇走廊護照',
      tabHall: '🏅 榮譽殿堂',
      startBtn: '🚀 啟動劇本挑戰',
      activeTag: '進行中',
      grantBtn: '💰 領取啟動津貼 +$300M',
      claimBtn: '🏆 達成目標！領取評級獎勵',
      abortBtn: '結束此劇本',
      elapsed: '已用時長',
      monthsUnit: '個月',
      rewardLabel: '通關獎勵',
      stampReady: '✨ 網絡已貫通！蓋章領獎',
      stampDone: '已蓋章入冊',
      stampLocked: '尚未以營運列車貫通兩端',
      rankLabel: '目前鐵道局職級',
      scnProgress: '劇本通關進度',
      passProgress: '傳奇護照印章',
      sCount: 'S 級榮譽勳章',
      ranks: ['見習調度員', '區域總工程師', '洲際鐵道局長', '全球高鐵大亨', '傳奇世界鐵道締造者'],
      toastStart: '已啟動劇本挑戰：',
      toastGrant: '已發放劇本啟動津貼 +$300M 至國庫！',
      toastClear: '恭喜通關！獲得評級 ',
      toastStamp: '已蓋上專屬走廊印章！獎金已入帳。'
    },
    en: {
      hdrBtn: '🏆 Scenarios',
      hdrTitle: 'V38 Classic Challenge Scenarios & Legendary Corridor Passport',
      title: 'Classic Scenarios & Rail Passport',
      subtitle: 'Conquer 5 era challenges for S-rank medals & stamp 8 legendary world rail corridors',
      tabScn: '🎯 Challenge Scenarios',
      tabPass: '🛂 Corridor Passport',
      tabHall: '🏅 Hall of Fame',
      startBtn: '🚀 Start Challenge',
      activeTag: 'ACTIVE',
      grantBtn: '💰 Claim Startup Grant +$300M',
      claimBtn: '🏆 Objectives Met! Claim Reward',
      abortBtn: 'Leave Scenario',
      elapsed: 'Elapsed',
      monthsUnit: 'mo',
      rewardLabel: 'Completion Reward',
      stampReady: '✨ Connected! Stamp & Claim',
      stampDone: 'STAMPED',
      stampLocked: 'Not yet linked by active trains',
      rankLabel: 'Rail Director Rank',
      scnProgress: 'Scenarios Cleared',
      passProgress: 'Passport Stamps',
      sCount: 'S-Rank Medals',
      ranks: ['Junior Dispatcher', 'Regional Chief Engineer', 'Continental Rail Director', 'Global HSR Tycoon', 'Legendary World Rail Architect'],
      toastStart: 'Scenario started: ',
      toastGrant: 'Startup grant +$300M deposited to treasury!',
      toastClear: 'Scenario cleared! Achieved Grade ',
      toastStamp: 'Corridor stamped in passport! Bonus cash deposited.'
    }
  };

  function T() { return isEnglishUI() ? I18N.en : I18N.zh; }
  function escHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  /* ------------------------------------------------------------------------
     GAME STATE & ACTIVE NETWORK GRAPH HELPERS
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

  function addCash(deltaM) {
    const val = Math.round(deltaM);
    if (!val) return;
    try {
      if (window.__RAIL_API && typeof window.__RAIL_API.addCash === 'function') {
        window.__RAIL_API.addCash(val);
        return;
      }
      const st = getState();
      if (st && typeof st.cash === 'number') st.cash = Math.round(st.cash + val);
    } catch (e) {}
  }

  function buildActiveNetwork() {
    const st = getState();
    const lines = Array.isArray(st.lines) ? st.lines : [];
    const trains = Array.isArray(st.trains) ? st.trains : [];
    const cities = Array.isArray(st.cities) ? st.cities : [];
    const cityMap = {};
    cities.forEach(c => { if (c && c.id) cityMap[c.id] = c; });

    const trainCounts = {};
    trains.forEach(tr => {
      if (tr && tr.lineId) trainCounts[tr.lineId] = (trainCounts[tr.lineId] || 0) + 1;
    });

    const activeLines = lines.filter(l => l && l.id && (trainCounts[l.id] || 0) > 0 && Array.isArray(l.stops) && l.stops.length >= 2);
    const totalActiveTrains = activeLines.reduce((s, l) => s + (trainCounts[l.id] || 0), 0);

    // Undirected adjacency list across all active operating lines
    const adj = {};
    const connectedIds = new Set();
    activeLines.forEach(l => {
      const stops = l.stops || [];
      for (let i = 0; i < stops.length; i++) {
        const a = stops[i];
        connectedIds.add(a);
        if (!adj[a]) adj[a] = new Set();
        if (i + 1 < stops.length) {
          const b = stops[i + 1];
          if (!adj[b]) adj[b] = new Set();
          adj[a].add(b);
          adj[b].add(a);
        }
      }
    });

    function matchCityToken(cid, tokens) {
      const c = cityMap[cid];
      const hay = [cid, c && c.name, c && c.zh, c && c.en].filter(Boolean).join('|').toLowerCase();
      return tokens.some(tok => hay.includes(tok.toLowerCase()));
    }

    function findConnectedMatching(tokens) {
      const out = [];
      connectedIds.forEach(cid => { if (matchCityToken(cid, tokens)) out.push(cid); });
      return out;
    }

    function areGroupsConnected(tokensA, tokensB) {
      const starts = findConnectedMatching(tokensA);
      const targets = new Set(findConnectedMatching(tokensB));
      if (!starts.length || !targets.size) return false;
      const visited = new Set(starts);
      const q = starts.slice();
      while (q.length) {
        const cur = q.shift();
        if (targets.has(cur)) return true;
        const nbs = adj[cur];
        if (!nbs) continue;
        nbs.forEach(nb => {
          if (!visited.has(nb)) {
            visited.add(nb);
            q.push(nb);
          }
        });
      }
      return false;
    }

    let v37 = null;
    try {
      if (window.V37_OPS && typeof window.V37_OPS.getSnapshot === 'function') {
        v37 = window.V37_OPS.getSnapshot();
      }
    } catch (e) {}

    return {
      st,
      activeLines,
      totalActiveTrains,
      connectedCount: connectedIds.size,
      findConnectedMatching,
      areGroupsConnected,
      v37
    };
  }

  /* ------------------------------------------------------------------------
     5 CLASSIC SCENARIOS
     ------------------------------------------------------------------------ */
  const SCENARIOS = [
    {
      id: 'tokaido_1964',
      eraZh: '1964 · 東京奧運紀元',
      eraEn: '1964 · Tokyo Olympics Era',
      titleZh: '東海道新幹線極速通車',
      titleEn: 'Tokaido Shinkansen Sprint',
      descZh: '貫通東京、名古屋與大阪黃金走廊，並以零樞紐擁堵維持世界級準點營運。',
      descEn: 'Link Tokyo, Nagoya, and Osaka with active trains while maintaining zero hub congestion.',
      rewardM: 500,
      medalZh: '🚅 東海道先驅',
      medalEn: '🚅 Tokaido Pioneer',
      sMonths: 18, aMonths: 28,
      eval(net) {
        const linkTO = net.areGroupsConnected(['tyo', '東京', 'tokyo'], ['osa', '大阪', 'osaka']);
        const hasNgo = net.findConnectedMatching(['ngo', '名古屋', 'nagoya']).length > 0;
        const trainsOk = net.totalActiveTrains >= 2;
        const noCong = !net.v37 || net.v37.congestedCount === 0;
        return [
          { ok: linkTO && hasNgo, zh: '以營運列車貫通 東京 ↔ 名古屋 ↔ 大阪', en: 'Connect Tokyo ↔ Nagoya ↔ Osaka with active trains' },
          { ok: trainsOk, zh: `全網至少 2 列營運列車（現有 ${net.totalActiveTrains}）`, en: `Run at least 2 active trains (now ${net.totalActiveTrains})` },
          { ok: noCong, zh: 'V37 樞紐零嚴重擁堵', en: 'Zero congested hubs in V37 Ops' }
        ];
      }
    },
    {
      id: 'hk_mainland_trunk',
      eraZh: '2018 · 大灣區與神州動脈',
      eraEn: '2018 · Greater Bay & Trunk HSR',
      titleZh: '京港黃金幹線大貫通',
      titleEn: 'Hong Kong–Mainland Trunk HSR',
      descZh: '從香港西九龍出發，接通廣州並延伸至北京、上海或武漢，同時在 AI 競爭中站穩市佔。',
      descEn: 'Connect Hong Kong to Guangzhou and a major Chinese hub (Beijing/Shanghai/Wuhan) with strong market share.',
      rewardM: 650,
      medalZh: '🇭🇰 縱貫神州',
      medalEn: '🇭🇰 Trunk Connector',
      sMonths: 20, aMonths: 32,
      eval(net) {
        const hkGz = net.areGroupsConnected(['hk', '香港', 'hong kong'], ['gz', '廣州', 'guangzhou']);
        const hkMajor = net.areGroupsConnected(['hk', '香港', 'hong kong'], ['北京', 'beijing', '上海', 'shanghai', '武漢', 'wuhan']);
        const trainsOk = net.totalActiveTrains >= 4;
        const share = net.v37 ? net.v37.avgShare : 0;
        return [
          { ok: hkGz && hkMajor, zh: '貫通 香港 ↔ 廣州 並直達北京／上海／武漢', en: 'Link Hong Kong ↔ Guangzhou & Beijing/Shanghai/Wuhan' },
          { ok: trainsOk, zh: `營運至少 4 列列車（現有 ${net.totalActiveTrains}）`, en: `Operate at least 4 active trains (now ${net.totalActiveTrains})` },
          { ok: share >= 60, zh: `V37 平均市佔率達 60%（現有 ${share}%）`, en: `Reach 60% avg market share in V37 (now ${share}%)` }
        ];
      }
    },
    {
      id: 'eurostar_alpine',
      eraZh: '1994 · 英法海峽與阿爾卑斯',
      eraEn: '1994 · Channel & Alpine Express',
      titleZh: '歐洲之星與阿爾卑斯快線',
      titleEn: 'Eurostar & Alpine Network',
      descZh: '打通倫敦至巴黎跨海走廊，並將歐陸高鐵網延伸至米蘭、蘇黎世、維也納或柏林。',
      descEn: 'Link London to Paris and extend your European HSR network to Milan, Zurich, Vienna, or Berlin.',
      rewardM: 750,
      medalZh: '🇪🇺 歐陸黃金網',
      medalEn: '🇪🇺 Euro Golden Net',
      sMonths: 22, aMonths: 34,
      eval(net) {
        const lonPar = net.areGroupsConnected(['lon', '倫敦', 'london'], ['par', '巴黎', 'paris']);
        const parAlp = net.areGroupsConnected(['par', '巴黎', 'paris'], ['mil', '米蘭', 'milan', 'zur', '蘇黎世', 'zurich', 'vie', '維也納', 'vienna', 'ber', '柏林', 'berlin']);
        const trainsOk = net.totalActiveTrains >= 3;
        return [
          { ok: lonPar, zh: '以營運列車貫通 倫敦 ↔ 巴黎', en: 'Connect London ↔ Paris with active trains' },
          { ok: parAlp, zh: '巴黎延伸接通 米蘭／蘇黎世／維也納／柏林', en: 'Extend from Paris to Milan/Zurich/Vienna/Berlin' },
          { ok: trainsOk, zh: `營運至少 3 列列車（現有 ${net.totalActiveTrains}）`, en: `Operate at least 3 active trains (now ${net.totalActiveTrains})` }
        ];
      }
    },
    {
      id: 'eurasia_2035',
      eraZh: '2035 · 跨洲超級網絡',
      eraEn: '2035 · Transcontinental Network',
      titleZh: '新歐亞大陸橋遠征',
      titleEn: 'New Eurasian Land Bridge',
      descZh: '建構覆蓋至少 10 座城市的跨區高鐵網，並將 V37 每月營運淨紅利推升至 +$120M 以上。',
      descEn: 'Build an active network spanning 10+ cities and reach +$120M/m net ops impact in V37.',
      rewardM: 1200,
      medalZh: '🌍 歐亞大貫通',
      medalEn: '🌍 Eurasian Architect',
      sMonths: 26, aMonths: 40,
      eval(net) {
        const netM = net.v37 ? net.v37.netMonthlyM : 0;
        return [
          { ok: net.connectedCount >= 10, zh: `營運網絡覆蓋 ≥ 10 座城市（現有 ${net.connectedCount}）`, en: `Connect ≥ 10 cities (now ${net.connectedCount})` },
          { ok: net.activeLines.length >= 3 && net.totalActiveTrains >= 6, zh: `至少 3 條營運線與 6 列列車（現有 ${net.activeLines.length} 線 / ${net.totalActiveTrains} 車）`, en: `Run ≥ 3 lines & ≥ 6 trains (now ${net.activeLines.length}L / ${net.totalActiveTrains}T)` },
          { ok: netM >= 120, zh: `V37 月度營運淨影響 ≥ +$120M（現有 ${netM >= 0 ? '+' : ''}$${netM}M）`, en: `V37 monthly net ops ≥ +$120M (now ${netM >= 0 ? '+' : ''}$${netM}M)` }
        ];
      }
    },
    {
      id: 'global_megacity_2050',
      eraZh: '2050 · 全球鐵道霸權',
      eraEn: '2050 · Global Rail Empire',
      titleZh: '世界超級都會高速帝國',
      titleEn: 'Global Megacity Rail Empire',
      descZh: '連結 15 座以上世界名城，培育至少 3 座城市演化至 Lv.2+ 樞紐，並奪取 70% 全球市佔率。',
      descEn: 'Connect 15+ world cities, grow 3+ cities to Lv.2+ in V37, and hold 70%+ avg market share.',
      rewardM: 2000,
      medalZh: '👑 世界鐵道霸主',
      medalEn: '👑 Global Rail Sovereign',
      sMonths: 36, aMonths: 54,
      eval(net) {
        const grown = net.v37 ? net.v37.hubs.filter(h => h.cityTier >= 1).length : 0;
        const share = net.v37 ? net.v37.avgShare : 0;
        return [
          { ok: net.connectedCount >= 15, zh: `營運網絡覆蓋 ≥ 15 座城市（現有 ${net.connectedCount}）`, en: `Connect ≥ 15 cities (now ${net.connectedCount})` },
          { ok: grown >= 3, zh: `V37 培育 ≥ 3 座 Lv.2+ 演化城市（現有 ${grown}）`, en: `Grow ≥ 3 Lv.2+ cities in V37 (now ${grown})` },
          { ok: share >= 70, zh: `V37 平均走廊市佔率 ≥ 70%（現有 ${share}%）`, en: `Hold ≥ 70% avg market share (now ${share}%)` }
        ];
      }
    }
  ];

  /* ------------------------------------------------------------------------
     8 LEGENDARY CORRIDORS PASSPORT
     ------------------------------------------------------------------------ */
  const CORRIDORS = [
    { id: 'tokaido', icon: '🗼', zh: '東海道新幹線', en: 'Tokaido Shinkansen', routeZh: '東京 ↔ 大阪', routeEn: 'Tokyo ↔ Osaka', a: ['tyo', '東京', 'tokyo'], b: ['osa', '大阪', 'osaka'], rewardM: 180 },
    { id: 'gz_hk', icon: '🇭🇰', zh: '廣深港高鐵', en: 'Guangzhou–HK XRL', routeZh: '香港 ↔ 廣州', routeEn: 'Hong Kong ↔ Guangzhou', a: ['hk', '香港', 'hong kong'], b: ['gz', '廣州', 'guangzhou'], rewardM: 150 },
    { id: 'eurostar', icon: '🌊', zh: '歐洲之星 Eurostar', en: 'Eurostar Channel Line', routeZh: '倫敦 ↔ 巴黎', routeEn: 'London ↔ Paris', a: ['lon', '倫敦', 'london'], b: ['par', '巴黎', 'paris'], rewardM: 220 },
    { id: 'alpine', icon: '🏔️', zh: '阿爾卑斯穿越幹線', en: 'Trans-Alpine Express', routeZh: '蘇黎世 ↔ 米蘭', routeEn: 'Zurich ↔ Milan', a: ['zur', '蘇黎世', 'zurich'], b: ['mil', '米蘭', 'milan'], rewardM: 200 },
    { id: 'orient', icon: '🎩', zh: '經典東方快車', en: 'Classic Orient Express', routeZh: '巴黎 ↔ 維也納／伊斯坦堡', routeEn: 'Paris ↔ Vienna / Istanbul', a: ['par', '巴黎', 'paris'], b: ['vie', '維也納', 'vienna', '伊斯坦堡', 'istanbul'], rewardM: 320 },
    { id: 'bj_sh', icon: '🐉', zh: '京滬黃金高鐵', en: 'Beijing–Shanghai HSR', routeZh: '北京 ↔ 上海', routeEn: 'Beijing ↔ Shanghai', a: ['北京', 'beijing'], b: ['上海', 'shanghai'], rewardM: 240 },
    { id: 'trans_sib', icon: '❄️', zh: '西伯利亞大鐵路', en: 'Trans-Siberian Railway', routeZh: '莫斯科 ↔ 海參崴／北京', routeEn: 'Moscow ↔ Vladivostok / Beijing', a: ['莫斯科', 'moscow'], b: ['海參崴', 'vladivostok', '北京', 'beijing'], rewardM: 380 },
    { id: 'acela', icon: '🗽', zh: '美國東北走廊 Acela', en: 'Northeast Corridor Acela', routeZh: '紐約 ↔ 華盛頓／波士頓', routeEn: 'New York ↔ Washington / Boston', a: ['紐約', 'new york'], b: ['華盛頓', 'washington', '波士頓', 'boston'], rewardM: 220 }
  ];

  /* ------------------------------------------------------------------------
     ACTIONS
     ------------------------------------------------------------------------ */
  let toastTimer = null;
  function showToast(msg) {
    let el = document.getElementById('v38-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'v38-toast';
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2800);
  }

  function getElapsedMonths(st) {
    if (!store.activeStartYM) return 0;
    const curY = Number(st.year) || 2026;
    const curM = Number(st.month) || 1;
    return Math.max(0, (curY - store.activeStartYM.y) * 12 + (curM - store.activeStartYM.m));
  }

  function startScenario(scnId) {
    const scn = SCENARIOS.find(s => s.id === scnId);
    if (!scn) return;
    const st = getState();
    store.activeScenarioId = scnId;
    store.activeStartYM = { y: Number(st.year) || 2026, m: Number(st.month) || 1 };
    saveStore();
    showToast(`${T().toastStart}${isEnglishUI() ? scn.titleEn : scn.titleZh}`);
    updateHudChip();
    renderModal();
  }

  function claimGrant(scnId) {
    if (store.grantClaimed[scnId]) return;
    store.grantClaimed[scnId] = true;
    addCash(300);
    saveStore();
    showToast(T().toastGrant);
    renderModal();
  }

  function claimScenarioReward(scnId) {
    const scn = SCENARIOS.find(s => s.id === scnId);
    if (!scn) return;
    const net = buildActiveNetwork();
    const objs = scn.eval(net);
    if (!objs.every(o => o.ok)) return;
    const elapsed = getElapsedMonths(net.st);
    const grade = elapsed <= scn.sMonths ? 'S' : elapsed <= scn.aMonths ? 'A' : 'B';
    const prev = store.clearedScenarios[scnId];
    if (!prev) addCash(scn.rewardM);
    const rankOrder = { S: 3, A: 2, B: 1 };
    const bestGrade = (prev && rankOrder[prev.grade] > rankOrder[grade]) ? prev.grade : grade;
    store.clearedScenarios[scnId] = {
      grade: bestGrade,
      months: elapsed,
      dateStr: `${net.st.year || 2026}/${String(net.st.month || 1).padStart(2, '0')}`
    };
    if (store.activeScenarioId === scnId) {
      store.activeScenarioId = null;
      store.activeStartYM = null;
    }
    saveStore();
    showToast(`${T().toastClear}${grade} (+$${prev ? 0 : scn.rewardM}M)`);
    updateHudChip();
    renderModal();
  }

  function abortScenario() {
    store.activeScenarioId = null;
    store.activeStartYM = null;
    saveStore();
    updateHudChip();
    renderModal();
  }

  function stampCorridor(cid) {
    if (store.stamps[cid]) return;
    const cor = CORRIDORS.find(c => c.id === cid);
    if (!cor) return;
    const net = buildActiveNetwork();
    if (!net.areGroupsConnected(cor.a, cor.b)) return;
    addCash(cor.rewardM);
    store.stamps[cid] = {
      dateStr: `${net.st.year || 2026}/${String(net.st.month || 1).padStart(2, '0')}`,
      rewardM: cor.rewardM
    };
    saveStore();
    showToast(`${cor.icon} ${isEnglishUI() ? cor.en : cor.zh} — ${T().toastStamp} (+$${cor.rewardM}M)`);
    updateHudChip();
    renderModal();
  }

  /* ------------------------------------------------------------------------
     MODAL RENDERING
     ------------------------------------------------------------------------ */
  function isModalOpen() {
    const bd = document.getElementById('v38-modal-backdrop');
    return !!(bd && bd.classList.contains('open'));
  }

  function openModal(tab) {
    if (tab) activeTab = tab;
    if (!document.getElementById('v38-modal-backdrop')) {
      const bd = document.createElement('div');
      bd.id = 'v38-modal-backdrop';
      bd.innerHTML = `<div id="v38-modal" role="dialog" aria-modal="true"></div>`;
      bd.addEventListener('click', (e) => { if (e.target === bd) closeModal(); });
      document.body.appendChild(bd);
    }
    document.getElementById('v38-modal-backdrop').classList.add('open');
    renderModal();
  }

  function closeModal() {
    const bd = document.getElementById('v38-modal-backdrop');
    if (bd) bd.classList.remove('open');
  }

  function renderModal() {
    const modal = document.getElementById('v38-modal');
    if (!modal) return;
    const t = T();
    const en = isEnglishUI();
    const net = buildActiveNetwork();
    const elapsed = getElapsedMonths(net.st);

    let bodyHtml = '';
    if (activeTab === 'scenarios') {
      bodyHtml = `<div class="v38-grid">` + SCENARIOS.map(scn => {
        const objs = scn.eval(net);
        const allOk = objs.every(o => o.ok);
        const isActive = store.activeScenarioId === scn.id;
        const cleared = store.clearedScenarios[scn.id];
        const cardCls = isActive ? 'active-scn' : cleared ? 'cleared' : '';
        const grantDone = !!store.grantClaimed[scn.id];
        return `
          <div class="v38-card ${cardCls}">
            <div class="v38-card-top">
              <div>
                <div class="v38-era">${escHtml(en ? scn.eraEn : scn.eraZh)}</div>
                <div class="v38-card-title">${escHtml(en ? scn.titleEn : scn.titleZh)}</div>
              </div>
              ${cleared
                ? `<span class="v38-grade ${cleared.grade}">${cleared.grade}</span>`
                : isActive
                  ? `<span class="v38-grade run">${t.activeTag} · ${elapsed}${t.monthsUnit}</span>`
                  : ''
              }
            </div>
            <div class="v38-desc">${escHtml(en ? scn.descEn : scn.descZh)}</div>
            <div class="v38-obj-list">
              ${objs.map(o => `<div class="v38-obj ${o.ok ? 'done' : ''}"><span>${o.ok ? '✅' : '⬜'}</span><span>${escHtml(en ? o.en : o.zh)}</span></div>`).join('')}
            </div>
            <div style="font-size:11px;color:#94a3b8">${t.rewardLabel}: <strong style="color:#4ade80">+$${scn.rewardM}M</strong> · ${escHtml(en ? scn.medalEn : scn.medalZh)}</div>
            <div class="v38-actions">
              ${allOk && (isActive || !cleared)
                ? `<button class="v38-btn green" data-act="claim-scn" data-id="${scn.id}">${t.claimBtn}</button>`
                : !isActive
                  ? `<button class="v38-btn" data-act="start-scn" data-id="${scn.id}">${t.startBtn}</button>`
                  : `<button class="v38-btn muted" data-act="abort-scn">${t.abortBtn}</button>`
              }
              ${isActive && !grantDone ? `<button class="v38-btn" data-act="grant-scn" data-id="${scn.id}">${t.grantBtn}</button>` : ''}
            </div>
          </div>
        `;
      }).join('') + `</div>`;
    } else if (activeTab === 'passport') {
      bodyHtml = `<div class="v38-grid">` + CORRIDORS.map(cor => {
        const stamped = store.stamps[cor.id];
        const linked = net.areGroupsConnected(cor.a, cor.b);
        return `
          <div class="v38-card ${stamped ? 'cleared' : linked ? 'active-scn' : ''}">
            <div class="v38-card-top">
              <div>
                <div class="v38-card-title">${cor.icon} ${escHtml(en ? cor.en : cor.zh)}</div>
                <div class="v38-era" style="margin-top:2px">${escHtml(en ? cor.routeEn : cor.routeZh)}</div>
              </div>
              ${stamped ? `<span class="v38-stamp-seal">✓ ${t.stampDone}</span>` : `<span style="font-size:12px;font-weight:700;color:#4ade80">+$${cor.rewardM}M</span>`}
            </div>
            <div class="v38-actions">
              ${stamped
                ? `<span style="font-size:11px;color:#86efac">${stamped.dateStr} · +$${stamped.rewardM}M</span>`
                : linked
                  ? `<button class="v38-btn green" data-act="stamp-cor" data-id="${cor.id}">${t.stampReady} (+$${cor.rewardM}M)</button>`
                  : `<button class="v38-btn muted" disabled>${t.stampLocked}</button>`
              }
            </div>
          </div>
        `;
      }).join('') + `</div>`;
    } else {
      const clearedCount = Object.keys(store.clearedScenarios).length;
      const stampCount = Object.keys(store.stamps).length;
      const sMedals = Object.values(store.clearedScenarios).filter(x => x.grade === 'S').length;
      const totalPts = clearedCount * 2 + stampCount + sMedals;
      const rankIdx = totalPts >= 14 ? 4 : totalPts >= 9 ? 3 : totalPts >= 5 ? 2 : totalPts >= 2 ? 1 : 0;
      bodyHtml = `
        <div class="v38-career-banner">
          <div class="v38-stat-box"><div class="v38-stat-label">${t.rankLabel}</div><div class="v38-stat-val">🎖️ ${escHtml(t.ranks[rankIdx])}</div></div>
          <div class="v38-stat-box"><div class="v38-stat-label">${t.scnProgress}</div><div class="v38-stat-val">${clearedCount} / ${SCENARIOS.length}</div></div>
          <div class="v38-stat-box"><div class="v38-stat-label">${t.passProgress}</div><div class="v38-stat-val">${stampCount} / ${CORRIDORS.length}</div></div>
          <div class="v38-stat-box"><div class="v38-stat-label">${t.sCount}</div><div class="v38-stat-val" style="color:#fde047">${sMedals}</div></div>
        </div>
        <div class="v38-grid">
          ${SCENARIOS.map(scn => {
            const c = store.clearedScenarios[scn.id];
            return `
              <div class="v38-card ${c ? 'cleared' : ''}">
                <div class="v38-card-top">
                  <div class="v38-card-title">${escHtml(en ? scn.medalEn : scn.medalZh)}</div>
                  ${c ? `<span class="v38-grade ${c.grade}">${c.grade}</span>` : `<span style="font-size:11px;color:#64748b">—</span>`}
                </div>
                <div class="v38-desc">${escHtml(en ? scn.titleEn : scn.titleZh)}${c ? ` · ${c.dateStr} (${c.months}${t.monthsUnit})` : ''}</div>
              </div>
            `;
          }).join('')}
        </div>
      `;
    }

    modal.innerHTML = `
      <div class="v38-header">
        <div>
          <div class="v38-title">🏆 ${escHtml(t.title)} <span class="v38-badge">V38.0</span></div>
          <div class="v38-subtitle">${escHtml(t.subtitle)}</div>
        </div>
        <button class="v38-close-btn" id="v38-close-x" type="button" aria-label="Close">✕</button>
      </div>
      <div class="v38-tabs">
        <button class="v38-tab ${activeTab === 'scenarios' ? 'active' : ''}" data-tab="scenarios">${t.tabScn}</button>
        <button class="v38-tab ${activeTab === 'passport' ? 'active' : ''}" data-tab="passport">${t.tabPass}</button>
        <button class="v38-tab ${activeTab === 'hall' ? 'active' : ''}" data-tab="hall">${t.tabHall}</button>
      </div>
      <div class="v38-body">${bodyHtml}</div>
    `;

    modal.querySelector('#v38-close-x').addEventListener('click', closeModal);
    modal.querySelectorAll('.v38-tab').forEach(btn => {
      btn.addEventListener('click', () => { activeTab = btn.dataset.tab; renderModal(); });
    });
    modal.querySelectorAll('[data-act]').forEach(btn => {
      btn.addEventListener('click', () => {
        const act = btn.dataset.act;
        const id = btn.dataset.id;
        if (act === 'start-scn') startScenario(id);
        else if (act === 'grant-scn') claimGrant(id);
        else if (act === 'claim-scn') claimScenarioReward(id);
        else if (act === 'abort-scn') abortScenario();
        else if (act === 'stamp-cor') stampCorridor(id);
      });
    });
  }

  /* ------------------------------------------------------------------------
     HUD MOUNTING & ANTI-FLICKER LANGUAGE SYNC
     ------------------------------------------------------------------------ */
  function updateHudChip() {
    const btn = document.getElementById('v38-hdr-scn-btn');
    if (!btn) return;
    const chip = btn.querySelector('.v38-chip');
    if (!chip) return;
    const stamps = Object.keys(store.stamps).length;
    if (store.activeScenarioId) {
      const scn = SCENARIOS.find(s => s.id === store.activeScenarioId);
      const net = buildActiveNetwork();
      const objs = scn ? scn.eval(net) : [];
      const done = objs.filter(o => o.ok).length;
      chip.textContent = `🎯 ${done}/${objs.length}`;
      chip.style.display = '';
    } else if (stamps > 0) {
      chip.textContent = `${stamps}/${CORRIDORS.length}`;
      chip.style.display = '';
    } else {
      chip.style.display = 'none';
    }
  }

  function syncHudLang(force) {
    const en = isEnglishUI();
    if (!force && lastAppliedLang === en) return;
    lastAppliedLang = en;
    const btn = document.getElementById('v38-hdr-scn-btn');
    if (btn) {
      const lbl = btn.querySelector('.v38-lbl');
      if (lbl && lbl.textContent !== T().hdrBtn) lbl.textContent = T().hdrBtn;
      btn.title = T().hdrTitle;
    }
    if (isModalOpen()) renderModal();
  }

  function mountHudButton() {
    if (document.getElementById('v38-hdr-scn-btn')) return;
    const dockLeft = document.getElementById('v25-dock-left');
    if (!dockLeft) return;
    const btn = document.createElement('button');
    btn.id = 'v38-hdr-scn-btn';
    btn.type = 'button';
    btn.innerHTML = `<span class="v38-lbl">${escHtml(T().hdrBtn)}</span><span class="v38-chip" style="display:none"></span>`;
    btn.title = T().hdrTitle;
    btn.addEventListener('click', () => openModal());
    const v37Btn = document.getElementById('v37-hdr-ops-btn');
    if (v37Btn && v37Btn.nextSibling) {
      dockLeft.insertBefore(btn, v37Btn.nextSibling);
    } else {
      dockLeft.appendChild(btn);
    }
    lastAppliedLang = isEnglishUI();
    updateHudChip();
  }

  function bootV38() {
    mountHudButton();
    updateHudChip();
    syncHudLang(false);
  }

  window.V38_SCENARIOS = {
    version: '38.0',
    openModal,
    closeModal,
    startScenario,
    claimScenarioReward,
    stampCorridor,
    isEnglishUI,
    syncHudLang
  };

  setTimeout(bootV38, 800);
  setTimeout(bootV38, 2000);
  setInterval(() => {
    mountHudButton();
    updateHudChip();
  }, 4500);

  try {
    const mo = new MutationObserver(() => syncHudLang(false));
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  } catch (e) {}
})();
