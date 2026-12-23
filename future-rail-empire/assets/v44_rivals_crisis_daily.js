/* ==========================================================================
   V44.0 AI Rival Showdown & Codeshare (#051/#053/#057),
   Interactive Crisis Decision Cards (#055),
   Daily Seeded Challenge & 3 Difficulty Presets (#061/#062)
   assets/v44_rivals_crisis_daily.js
   ========================================================================== */
(function () {
  if (window.__V44_LOADED) return;
  window.__V44_LOADED = true;

  const STORAGE_KEY = 'orbit_v44_rivals_daily_v1';

  const DEFAULT_RIVALS = [
    {
      id: 'eurostarx',
      zh: '歐陸極速聯盟（EuroStarX）',
      en: 'EuroStarX High-Speed',
      color: '#2563eb',
      styleZh: '專攻高票價商務快線',
      styleEn: 'Premium business express specialist',
      corridors: '倫敦 ↔ 巴黎 ↔ 布魯塞爾 ↔ 法蘭克福',
      share: 26,
      allied: false
    },
    {
      id: 'sinomaglev',
      zh: '華夏磁浮集團（SinoMaglev）',
      en: 'SinoMaglev Corp',
      color: '#dc2626',
      styleZh: '重金爆鋪超高速磁浮樞紐',
      styleEn: 'Aggressive maglev hub expansion',
      corridors: '香港西九龍 ↔ 廣州南 ↔ 上海 ↔ 北京',
      share: 31,
      allied: false
    },
    {
      id: 'transeurasia',
      zh: '橫貫歐亞鐵路（TransEurasia）',
      en: 'TransEurasia Rail',
      color: '#d97706',
      styleZh: '長途跨國低價與貨運專列',
      styleEn: 'Long-haul budget & freight operator',
      corridors: '莫斯科 ↔ 阿拉木圖 ↔ 伊斯坦堡 ↔ 維也納',
      share: 19,
      allied: false
    }
  ];

  const CRISES = [
    {
      id: 'alps_snow',
      zhTitle: '❄️ 阿爾卑斯大雪引發訊號延誤',
      enTitle: '❄️ Alpine Blizzard Signal Delay',
      zhDesc: '歐洲中段遭遇十年一遇暴雪，若不緊急調派除雪與備用編組，準點率與品牌口碑將受挫。',
      enDesc: 'A severe Alpine blizzard threatens punctuality across European trunks unless emergency snow-clear crews deploy.',
      choices: [
        { zh: '急調高寒備用車 (-$140M，市佔 +4%)', en: 'Deploy Cold-Weather Fleet (-$140M, +4% Share)', cash: -140, shareDelta: 4 },
        { zh: '發放延誤補償券 (-$55M，口碑持平)', en: 'Issue Delay Vouchers (-$55M, Neutral)', cash: -55, shareDelta: 1 }
      ]
    },
    {
      id: 'jetfuel_spike',
      zhTitle: '⛽ 國際航空燃油暴漲 45%',
      enTitle: '⛽ Aviation Jet Fuel Spikes +45%',
      zhDesc: '民航短中程機票大幅加價，大量商務與觀光旅客湧向高鐵系統！這是擴大市佔的黃金窗口。',
      enDesc: 'Airlines hike fares sharply, sending a wave of passengers toward high-speed rail.',
      choices: [
        { zh: '加開夜間臨時專列 (+$260M，市佔 +6%)', en: 'Add Relief Trains (+$260M, +6% Share)', cash: 260, shareDelta: 6 },
        { zh: '維持原班次並適度提價 (+$340M，市佔 +2%)', en: 'Hold Frequency & Yield-Price (+$340M, +2% Share)', cash: 340, shareDelta: 2 }
      ]
    },
    {
      id: 'world_expo',
      zhTitle: '🎡 歐亞國際博覽會客潮爆發',
      enTitle: '🎡 Eurasia World Expo Passenger Surge',
      zhDesc: '大型國際博覽會帶動跨城觀光客流激增三倍，主辦方邀請你成為官方指定高鐵夥伴。',
      enDesc: 'A mega expo triples regional tourist demand; organizers invite you as Official Rail Partner.',
      choices: [
        { zh: '冠名贊助並推博覽通票 (+$310M，市佔 +5%)', en: 'Sponsor & Launch Expo Pass (+$310M, +5% Share)', cash: 310, shareDelta: 5 },
        { zh: '僅加密一般班次 (+$180M，市佔 +2%)', en: 'Standard Extra Departures (+$180M, +2% Share)', cash: 180, shareDelta: 2 }
      ]
    },
    {
      id: 'gauge_bottleneck',
      zhTitle: '🛤️ 跨軌距邊境口岸換裝排隊',
      enTitle: '🛤️ Cross-Gauge Border Bottleneck',
      zhDesc: '標準軌（1435mm）與寬軌（1520mm）邊境口岸積壓列車，急需升級自動可變軌距設備。',
      enDesc: 'Trains queue at the 1435mm/1520mm gauge-break border; variable-gauge tech can clear the jam.',
      choices: [
        { zh: '投資自動變軌站台 (-$180M，永久跨國優勢 +5%)', en: 'Build Automatic Gauge-Changer (-$180M, +5% Share)', cash: -180, shareDelta: 5 },
        { zh: '臨時分流轉乘接駁 (-$40M，市佔 +1%)', en: 'Temporary Shuttle Transfer (-$40M, +1% Share)', cash: -40, shareDelta: 1 }
      ]
    }
  ];

  const DAILY_HUBS_POOL = [
    '香港西九龍', '東京', '巴黎', '倫敦', '伊斯坦堡', '新加坡',
    '莫斯科', '米蘭', '法蘭克福', '北京', '上海', '首爾', '維也納', '杜拜', '曼谷'
  ];

  const DAILY_MODS = [
    { zh: '燃油雙倍：高鐵需求 +30%', en: 'Double Jet Fuel: HSR Demand +30%' },
    { zh: '基建免稅年：發債利率減半', en: 'Infra Tax Holiday: 50% Lower Bond Coupon' },
    { zh: '極速競賽：全線目標平均時速 ≥ 320 km/h', en: 'Speed Sprint: Target Avg Speed ≥ 320 km/h' },
    { zh: '樞紐考驗：至少打通 3 條跨線轉乘走廊', en: 'Hub Mastery: Connect ≥ 3 Transfer Corridors' }
  ];

  let store = loadStore();
  let activeTab = 'rivals';
  let currentCrisisIdx = 0;

  function loadStore() {
    try {
      const p = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') || {};
      return {
        difficulty: p.difficulty || 'standard',
        rivals: Array.isArray(p.rivals) && p.rivals.length === 3 ? p.rivals : JSON.parse(JSON.stringify(DEFAULT_RIVALS)),
        playerBonusShare: Number(p.playerBonusShare || 0),
        dailyCompletedDates: Array.isArray(p.dailyCompletedDates) ? p.dailyCompletedDates : [],
        crisesResolved: Number(p.crisesResolved || 0)
      };
    } catch (e) {
      return {
        difficulty: 'standard',
        rivals: JSON.parse(JSON.stringify(DEFAULT_RIVALS)),
        playerBonusShare: 0,
        dailyCompletedDates: [],
        crisesResolved: 0
      };
    }
  }

  function saveStore() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(store)); } catch (e) {}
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
      const stored = (localStorage.getItem('rail_lang') || '').toLowerCase();
      if (stored.startsWith('en')) return true;
      if (stored.startsWith('zh')) return false;
    } catch (e) {}
    return false;
  }

  function addCash(val) {
    try {
      if (window.__RAIL_API && typeof window.__RAIL_API.addCash === 'function') {
        window.__RAIL_API.addCash(val);
      }
    } catch (e) {}
  }

  function getTodaySeedData() {
    const today = new Date().toISOString().slice(0, 10);
    let h = 0;
    for (let i = 0; i < today.length; i++) h = ((h << 5) - h + today.charCodeAt(i)) | 0;
    h = Math.abs(h);
    const hubs = [];
    for (let k = 0; k < 3; k++) {
      const pick = DAILY_HUBS_POOL[(h + k * 5) % DAILY_HUBS_POOL.length];
      if (!hubs.includes(pick)) hubs.push(pick);
    }
    const mod = DAILY_MODS[h % DAILY_MODS.length];
    return {
      date: today,
      seedCode: `EUR-${today.replace(/-/g, '')}-${String(h % 900 + 100)}`,
      hubs,
      mod,
      completed: store.dailyCompletedDates.includes(today)
    };
  }

  function ensureOverlay() {
    let ov = document.getElementById('v44-overlay');
    if (ov) return ov;
    ov = document.createElement('div');
    ov.id = 'v44-overlay';
    ov.setAttribute('role', 'dialog');
    ov.setAttribute('aria-modal', 'true');
    ov.innerHTML = `<div id="v44-modal"></div>`;
    ov.addEventListener('click', (e) => { if (e.target === ov) closeV44(); });
    document.body.appendChild(ov);
    return ov;
  }

  function showMsg(txt) {
    const el = document.getElementById('v44-msg');
    if (!el) return;
    el.textContent = txt;
    el.classList.add('show');
  }

  function openV44(tab) {
    if (tab) activeTab = tab;
    const ov = ensureOverlay();
    ov.classList.add('open');
    renderV44();
  }

  function closeV44() {
    const ov = document.getElementById('v44-overlay');
    if (ov) ov.classList.remove('open');
  }

  function renderV44() {
    const modal = document.getElementById('v44-modal');
    if (!modal) return;
    const en = isEnglishUI();
    const rivalSum = store.rivals.reduce((s, r) => s + r.share, 0);
    const playerShare = Math.max(8, Math.min(92, 100 - rivalSum + store.playerBonusShare));
    const daily = getTodaySeedData();

    let bodyHtml = '';

    if (activeTab === 'rivals') {
      const cards = store.rivals.map((r) => `
        <div class="v44-card ${r.allied ? 'allied' : ''}">
          <h4>${en ? r.en : r.zh} ${r.allied ? `<span class="v44-pill ok">${en ? 'Codeshare Ally' : '代碼共享盟友'}</span>` : ''}</h4>
          <p>${en ? r.styleEn : r.styleZh}</p>
          <p><strong>${en ? 'Core Corridors:' : '主力走廊：'}</strong>${r.corridors}</p>
          <div class="v44-bar-bg"><div class="v44-bar-fill" style="width:${r.share}%;background:${r.color}"></div></div>
          <p><strong>${en ? 'Market Share:' : '歐亞市佔率：'} ${r.share}%</strong></p>
          <div class="v44-btn-row">
            <button type="button" class="v44-btn primary" data-blitz="${r.id}">${en ? '⚡ Speed/Fare Blitz (-$220M)' : '⚡ 提速搶客戰 (-$220M)'}</button>
            <button type="button" class="v44-btn ok" data-ally="${r.id}">${r.allied ? (en ? 'End Alliance' : '解除聯運') : (en ? '🤝 Sign Codeshare' : '🤝 簽署代碼共享')}</button>
          </div>
        </div>
      `).join('');

      bodyHtml = `
        <div class="v44-daily-banner">
          <div><strong>🏆 ${en ? `Your Empire Market Share: ${playerShare}%` : `你的歐亞高鐵帝國市佔率：${playerShare}%`}</strong> · <span class="v44-pill">${en ? `Difficulty: ${store.difficulty.toUpperCase()}` : `當前難度：${store.difficulty === 'ironman' ? '鐵人無悔' : (store.difficulty === 'sandbox' ? '休閒沙盒' : '標準經理')}`}</span></div>
          <div class="v44-bar-bg"><div class="v44-bar-fill" style="width:${playerShare}%;background:#0f766e"></div></div>
        </div>
        <div id="v44-msg" class="v44-msg"></div>
        <div class="v44-grid-3">${cards}</div>
      `;
    } else if (activeTab === 'crisis') {
      const c = CRISES[currentCrisisIdx % CRISES.length];
      const choiceBtns = c.choices.map((ch, idx) =>
        `<button type="button" class="v44-btn ${idx === 0 ? 'primary' : 'ok'}" data-crisis-choice="${idx}">${en ? ch.en : ch.zh}</button>`
      ).join('');
      bodyHtml = `
        <div id="v44-msg" class="v44-msg"></div>
        <div class="v44-crisis-box">
          <h4>${en ? c.enTitle : c.zhTitle}</h4>
          <p>${en ? c.enDesc : c.zhDesc}</p>
          <div class="v44-btn-row">${choiceBtns}</div>
        </div>
        <div class="v44-btn-row">
          <button type="button" class="v44-btn" id="v44-next-crisis">🎲 ${en ? 'Draw Next Operational Event' : '抽取下一張即時營運事件卡'}</button>
          <span style="font-size:12.5px;color:#475569;align-self:center;">${en ? `Resolved Events: ${store.crisesResolved}` : `累計已處理危機事件：${store.crisesResolved} 宗`}</span>
        </div>
      `;
    } else if (activeTab === 'daily') {
      const diffs = [
        { id: 'sandbox', zh: '🌿 休閒沙盒', en: '🌿 Casual Sandbox', descZh: '零破產壓力、專注設計五大風格歐亞路線圖。', descEn: 'Zero bankruptcy pressure; pure schematic map artistry.' },
        { id: 'standard', zh: '🚄 標準經理', en: '🚄 Standard Manager', descZh: '平衡資金、AI 競爭與債券利息，適合大多數玩家。', descEn: 'Balanced cashflow, AI rivals & bond finance.' },
        { id: 'ironman', zh: '🔥 鐵人無悔模式', en: '🔥 Ironman Mode', descZh: 'AI 更具侵略性、嚴格成本考驗，通關享雙倍榮譽。', descEn: 'Aggressive rivals & strict cash discipline for double prestige.' }
      ];
      const diffCards = diffs.map((d) => `
        <div class="v44-card ${store.difficulty === d.id ? 'allied' : ''}">
          <h4>${en ? d.en : d.zh}</h4>
          <p>${en ? d.descEn : d.descZh}</p>
          <div><button type="button" class="v44-btn ${store.difficulty === d.id ? 'ok' : 'primary'}" data-set-diff="${d.id}">${store.difficulty === d.id ? (en ? 'Active' : '目前啟用') : (en ? 'Select Preset' : '套用此難度')}</button></div>
        </div>
      `).join('');

      bodyHtml = `
        <div id="v44-msg" class="v44-msg"></div>
        <div class="v44-daily-banner">
          <div><span class="v44-pill">${en ? 'DAILY SEEDED CHALLENGE' : '每日全球統一條件種子挑戰'}</span> <strong>${daily.seedCode}</strong> ${daily.completed ? `<span class="v44-pill ok">✅ ${en ? 'Completed Today' : '今日已達標'}</span>` : ''}</div>
          <div><strong>${en ? 'Mandatory Hubs:' : '今日必連三大樞紐：'}</strong> ${daily.hubs.join(' ↔ ')}</div>
          <div><strong>${en ? 'Active Rule Modifier:' : '今日特殊規則：'}</strong> ${en ? daily.mod.en : daily.mod.zh}</div>
          <div class="v44-btn-row">
            <button type="button" class="v44-btn ok" id="v44-claim-daily">🏅 ${en ? 'Verify & Claim Daily S-Rank Bonus (+$350M)' : '驗證通車並領取每日 S 級獎金 (+$350M)'}</button>
          </div>
        </div>
        <div class="v44-grid-3">${diffCards}</div>
      `;
    }

    modal.innerHTML = `
      <div class="v44-head">
        <div>
          <h3>⚔️ ${en ? 'AI Rival Showdown, Crisis Cards & Daily Seeded Runs (V44)' : 'AI 實景對決、突發危機決策與每日種子挑戰（V44）'}</h3>
          <div class="v44-head-sub">${en ? 'Codeshare diplomacy · Operational crisis choices · Daily global seed & Ironman difficulty' : '代碼共享外交・互動危機決策卡・全球同日起跑種子與三檔難度預設'}</div>
        </div>
        <button type="button" class="v44-close" id="v44-close-btn">${en ? 'Close (Esc)' : '關閉 (Esc)'}</button>
      </div>
      <div class="v44-tabs">
        <button type="button" class="v44-tab ${activeTab === 'rivals' ? 'active' : ''}" data-tab="rivals">⚔️ ${en ? 'AI Rivals & Codeshare' : 'AI 對手與代碼共享'}</button>
        <button type="button" class="v44-tab ${activeTab === 'crisis' ? 'active' : ''}" data-tab="crisis">⚡ ${en ? 'Crisis Decision Cards' : '突發危機決策卡'}</button>
        <button type="button" class="v44-tab ${activeTab === 'daily' ? 'active' : ''}" data-tab="daily">🏆 ${en ? 'Daily Seed & Difficulty' : '每日種子與鐵人難度'}</button>
      </div>
      <div class="v44-body">${bodyHtml}</div>
    `;

    modal.querySelector('#v44-close-btn').addEventListener('click', closeV44);
    modal.querySelectorAll('.v44-tab').forEach((b) => {
      b.addEventListener('click', () => { activeTab = b.dataset.tab; renderV44(); });
    });

    modal.querySelectorAll('[data-blitz]').forEach((b) => {
      b.addEventListener('click', () => {
        const r = store.rivals.find((x) => x.id === b.dataset.blitz);
        if (!r) return;
        addCash(-220);
        r.share = Math.max(4, r.share - 6);
        saveStore();
        renderV44();
        showMsg(en ? `Speed/Fare Blitz succeeded! Captured 6% share from ${r.en}.` : `提速搶客戰奏效！成功從「${r.zh}」奪取 6% 歐亞市佔率。`);
      });
    });

    modal.querySelectorAll('[data-ally]').forEach((b) => {
      b.addEventListener('click', () => {
        const r = store.rivals.find((x) => x.id === b.dataset.ally);
        if (!r) return;
        r.allied = !r.allied;
        if (r.allied) addCash(120);
        saveStore();
        renderV44();
        showMsg(r.allied
          ? (en ? `Signed Codeshare Alliance with ${r.en}! Transfer revenue bonus +$120M.` : `已與「${r.zh}」簽署代碼共享聯運協定！跨網轉乘分潤 +$120M。`)
          : (en ? `Ended alliance with ${r.en}.` : `已解除與「${r.zh}」的聯運協定。`));
      });
    });

    modal.querySelectorAll('[data-crisis-choice]').forEach((b) => {
      b.addEventListener('click', () => {
        const c = CRISES[currentCrisisIdx % CRISES.length];
        const ch = c.choices[Number(b.dataset.crisisChoice)];
        if (!ch) return;
        addCash(ch.cash);
        store.playerBonusShare = Math.min(25, store.playerBonusShare + ch.shareDelta);
        store.crisesResolved++;
        currentCrisisIdx = (currentCrisisIdx + 1) % CRISES.length;
        saveStore();
        renderV44();
        showMsg(en ? `Decision executed (${ch.cash >= 0 ? '+' : ''}$${ch.cash}M, +${ch.shareDelta}% share).` : `危機決策已執行（現金 ${ch.cash >= 0 ? '+' : ''}$${ch.cash}M，市佔 +${ch.shareDelta}%）。`);
      });
    });

    const nextC = modal.querySelector('#v44-next-crisis');
    if (nextC) {
      nextC.addEventListener('click', () => {
        currentCrisisIdx = (currentCrisisIdx + 1) % CRISES.length;
        renderV44();
      });
    }

    modal.querySelectorAll('[data-set-diff]').forEach((b) => {
      b.addEventListener('click', () => {
        store.difficulty = b.dataset.setDiff;
        saveStore();
        renderV44();
        showMsg(en ? `Switched difficulty to ${store.difficulty.toUpperCase()}.` : `已切換遊戲難度預設。`);
      });
    });

    const claimBtn = modal.querySelector('#v44-claim-daily');
    if (claimBtn) {
      claimBtn.addEventListener('click', () => {
        if (!store.dailyCompletedDates.includes(daily.date)) {
          store.dailyCompletedDates.push(daily.date);
          addCash(350);
          saveStore();
          renderV44();
          showMsg(en ? `Daily Challenge ${daily.seedCode} stamped! +$350M awarded.` : `今日種子挑戰 ${daily.seedCode} 驗證通過！已發放 +$350M 獎金。`);
        } else {
          showMsg(en ? 'Today’s daily bonus already claimed!' : '今日的種子挑戰獎金已領取，明天將自動刷新新種子！');
        }
      });
    }
  }

  function wireIntoMoreMenu() {
    const menu = document.getElementById('v34-more-menu');
    if (!menu) return;
    const en = isEnglishUI();
    let btn = document.getElementById('v44-menu-rivals-btn');
    if (!btn) {
      btn = document.createElement('button');
      btn.id = 'v44-menu-rivals-btn';
      btn.type = 'button';
      btn.className = 'v34-more-item';
      btn.style.cssText = 'display:flex;align-items:center;gap:8px;width:100%;text-align:left;';
      btn.addEventListener('click', () => { menu.classList.remove('open'); openV44('rivals'); });
      menu.prepend(btn);
    }
    btn.textContent = en ? '⚔️ AI Showdown & Daily Seed (V44)' : '⚔️ AI 對決・危機卡・每日挑戰（V44）';
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const ov = document.getElementById('v44-overlay');
      if (ov && ov.classList.contains('open')) {
        closeV44();
        e.preventDefault();
        e.stopPropagation();
      }
    }
  });

  if (window.__RAIL_BUS && typeof window.__RAIL_BUS.onTick1s === 'function') {
    window.__RAIL_BUS.onTick1s((t) => { if (t <= 10 || t % 5 === 0) wireIntoMoreMenu(); });
  } else {
    setInterval(wireIntoMoreMenu, 2500);
  }
  setTimeout(wireIntoMoreMenu, 650);

  window.V44_RIVALS_DAILY = {
    version: '44.0',
    open: openV44,
    close: closeV44,
    getTodaySeedData,
    getDifficulty: () => store.difficulty
  };
})();
