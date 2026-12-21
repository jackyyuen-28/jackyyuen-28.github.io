/* ==========================================================================
   V17 Empire Expansion: Journey Experience, Feedback Center, Press & ESG,
   Custom Executive Builder & Station Inspector Encyclopedia Integration
   assets/v17_empire_exp.js
   ========================================================================== */
(function () {
  'use strict';

  const EXEC_KEY = 'v17_custom_executives';
  const PASS_KEY = 'v17_railpass_data';
  const PROMISE_KEY = 'v17_passenger_promises';

  const PORTRAIT_LIBRARY = [
    { id: 'exec_ceo_m',        label: '行政總裁（男）', url: 'assets/operator/exec_ceo_m.webp' },
    { id: 'exec_ceo_f',        label: '董事長（女）',   url: 'assets/operator/exec_ceo_f.webp' },
    { id: 'staff_dispatcher',  label: '首席調度長',     url: 'assets/operator/staff_dispatcher.webp' },
    { id: 'staff_engineer',    label: '總磁浮工程師',   url: 'assets/operator/staff_engineer.webp' },
    { id: 'staff_hospitality', label: '客運體驗總監',   url: 'assets/operator/staff_hospitality.webp' },
    { id: 'exec_cfo_m',        label: '財務總監',       url: 'assets/operator/exec_cfo_m.webp' },
    { id: 'exec_ops_f',        label: '全球營運總監',   url: 'assets/operator/exec_ops_f.webp' },
    { id: 'exec_arch_m',       label: '首席建築師',     url: 'assets/operator/exec_arch_m.webp' },
    { id: 'exec_pr_f',         label: '品牌公關副總裁', url: 'assets/operator/exec_pr_f.webp' }
  ];

  const PERKS = [
    { id: 'timetable', name: '⏱️ 精準時刻表大師', desc: '全網準點形象 +5%，延誤投訴減緩' },
    { id: 'infra',     name: '🏗️ 基建談判專家',   desc: '跨洲橋隧造價評估優勢與高工效' },
    { id: 'dining',    name: '🍽️ 餐飲與服務達人', desc: '餐車與頭等艙口碑提升，客評加分' },
    { id: 'finance',   name: '📈 資本運作高手',   desc: '提升集團股價估值與投資人信心' },
    { id: 'brand',     name: '🌐 國際品牌領袖',   desc: '跨國客源與觀光路線吸引力提升' }
  ];

  const DEFAULT_EXECS = [
    { id: 'ceo',   name: '陳志衡',          title: '集團董事長兼行政總裁 (CEO)', nation: '香港 / 亞太',   motto: '以鋼軌與磁浮縮短人類文明的距離。', perk: 'brand',     img: 'assets/operator/exec_ceo_m.webp' },
    { id: 'occ',   name: '林映彤',          title: '首席行車調度長 (Chief OCC)', nation: '台北 / 東亞',   motto: '分秒不差的準點，是對每一位旅人的承諾。', perk: 'timetable', img: 'assets/operator/staff_dispatcher.webp' },
    { id: 'eng',   name: 'Dr. Lukas Weber', title: '總磁浮與基建工程師 (CTO)',   nation: '蘇黎世 / 歐洲', motto: '克服阿爾卑斯與海峽，沒有到不了的終點。', perk: 'infra',     img: 'assets/operator/staff_engineer.webp' },
    { id: 'guest', name: 'Priya Sharma',    title: '客運體驗與餐飲總監 (CXO)',   nation: '孟買 / 倫敦',   motto: '讓每趟車程都成為值得珍藏的風景與味道。', perk: 'dining',    img: 'assets/operator/staff_hospitality.webp' }
  ];

  function escHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function getGameState() {
    return (window.__RAIL_API && window.__RAIL_API.getState) ? window.__RAIL_API.getState() : null;
  }

  function loadExecs() {
    try {
      const saved = JSON.parse(localStorage.getItem(EXEC_KEY) || 'null');
      if (Array.isArray(saved) && saved.length >= 3) return saved;
    } catch (_) {}
    return DEFAULT_EXECS.map(x => ({ ...x }));
  }

  function saveExecs(list) {
    try { localStorage.setItem(EXEC_KEY, JSON.stringify(list)); } catch (_) {}
  }
  window.getV17Executives = loadExecs;

  function loadRailPass() {
    try {
      const d = JSON.parse(localStorage.getItem(PASS_KEY) || 'null');
      if (d && Array.isArray(d.stamps)) return d;
    } catch (_) {}
    return { totalKm: 0, rides: 0, stamps: [] };
  }

  function saveRailPass(d) {
    try { localStorage.setItem(PASS_KEY, JSON.stringify(d)); } catch (_) {}
  }

  function loadPromises() {
    try {
      const d = JSON.parse(localStorage.getItem(PROMISE_KEY) || 'null');
      if (Array.isArray(d)) return d;
    } catch (_) {}
    return [];
  }

  function savePromises(d) {
    try { localStorage.setItem(PROMISE_KEY, JSON.stringify(d)); } catch (_) {}
  }

  function getRailTier(km) {
    if (km >= 10000) return { name: '💎 鑽石環球常客', color: '#7c3aed' };
    if (km >= 3500)  return { name: '🥇 金卡特快會員', color: '#d97706' };
    if (km >= 800)   return { name: '🥈 銀卡鐵道旅人', color: '#475569' };
    return { name: '🎫 普通會員', color: '#0284c7' };
  }

  // ==========================================================================
  // 1. IMMERSIVE POST-BOOKING JOURNEY EXPERIENCE MODAL
  // ==========================================================================
  let jState = null;

  function ensureJourneyModal() {
    let m = document.getElementById('v17-journey-modal');
    if (m) return m;
    m = document.createElement('div');
    m.id = 'v17-journey-modal';
    m.innerHTML = `<div class="v17-journey-win" id="v17-journey-win" role="dialog" aria-label="沉浸式乘車互動體驗"></div>`;
    document.body.appendChild(m);
    m.addEventListener('click', (e) => { if (e.target === m) m.classList.remove('open'); });
    return m;
  }

  function renderJourneyModal() {
    const win = document.getElementById('v17-journey-win');
    if (!win || !jState) return;
    const t = jState.ticket;
    const st = getGameState();
    const fromCity = st && st.cities ? st.cities.find(c => c.name === t.fromName) : null;
    const toCity = st && st.cities ? st.cities.find(c => c.name === t.toName) : null;
    const originVis = window.getStationVisualForCity ? window.getStationVisualForCity(fromCity) : { img: 'assets/stations/style_europe_classic.webp' };
    const destVis = window.getStationVisualForCity ? window.getStationVisualForCity(toCity) : { img: 'assets/stations/style_japan_shinkansen.webp' };
    const cabinImg = t.cabinId === 'business' ? 'assets/operator/cabin_business.webp'
      : t.cabinId === 'sleeper' ? 'assets/operator/cabin_sleeper.webp'
      : t.cabinId === 'dining' ? 'assets/operator/cabin_dining.webp'
      : 'assets/operator/cabin_standard.webp';

    const bannerImg = jState.stage === 0 ? originVis.img : (jState.stage === 2 ? destVis.img : cabinImg);
    const speedVal = jState.stage === 1 ? (jState.speedKmh || 320) : 0;

    let bodyHtml = '';
    if (jState.stage === 0) {
      bodyHtml = `
        <div class="v17-pa-box">
          📢 <strong>車站雙語廣播：</strong>「各位旅客您好，開往 <strong>${escHtml(t.toName)}</strong> 的 <strong>${escHtml(t.lineName)}</strong> 現正於 <strong>${escHtml(t.platform)} 號月台</strong> 開始檢票。請持有 <strong>${escHtml(t.cabinName)}（Car ${escHtml(t.car)} · ${escHtml(t.seat)}）</strong> 車票的旅客依序掃碼入閘。」
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:14px;">
          <div class="v16-card">
            <div style="font-size:12px;color:#64748b;font-weight:700;">出發車站建築風格</div>
            <div style="font-size:14px;font-weight:800;margin-top:4px;">${escHtml(originVis.title || t.fromName)}</div>
            <button type="button" id="v17-j-origin-info" class="v16-primary-btn" style="margin-top:10px;padding:6px 12px;font-size:12px;background:#334155;">📖 查看出發站大圖與歷史</button>
          </div>
          <div class="v16-card">
            <div style="font-size:12px;color:#64748b;font-weight:700;">驗票狀態</div>
            <div style="font-size:14px;font-weight:800;color:#059669;margin-top:4px;">✓ QR 電子車票（${escHtml(t.pnr)}）有效</div>
            <button type="button" id="v17-j-board" class="v16-primary-btn" style="margin-top:10px;width:100%;">🚄 刷碼入閘 · 登車出發</button>
          </div>
        </div>`;
    } else if (jState.stage === 1) {
      const scenes = [
        '列車緩緩駛離城市高架樞紐，流線型隔音屏外掠過繁華都會天際線。',
        '列車加速至巡航時速！窗外展開壯闊的山谷、田野與跨河大橋。',
        '餐車服務員推著精緻餐車經過走道，車廂內瀰漫著現煮咖啡與熱騰騰駅弁的香氣。',
        '列車平穩穿過長大隧道並接近終點都市圈，車廂螢幕顯示預計準點抵達。'
      ];
      const scIdx = Math.min(scenes.length - 1, Math.floor((jState.progress / 100) * scenes.length));
      const evtHtml = jState.event && !jState.eventResolved ? `
        <div style="margin-top:12px;background:#fffbeb;border:1px solid #fcd34d;border-radius:10px;padding:12px 14px;">
          <div style="font-size:13px;font-weight:800;color:#92400e;">✨ 旅途突發事件：${escHtml(jState.event.title)}</div>
          <p style="font-size:12.5px;color:#78350f;margin:4px 0 10px 0;">${escHtml(jState.event.desc)}</p>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            ${jState.event.choices.map((ch, i) => `<button type="button" class="v16-primary-btn v17-j-evt-btn" data-cidx="${i}" style="padding:6px 12px;font-size:12px;">${escHtml(ch.label)}</button>`).join('')}
          </div>
        </div>` : (jState.eventNote ? `<div style="margin-top:10px;font-size:12.5px;color:#047857;font-weight:700;">✓ ${escHtml(jState.eventNote)}</div>` : '');

      bodyHtml = `
        <div class="v17-pa-box">
          🚄 <strong>行車實況：</strong>${scenes[scIdx]}
        </div>
        <div style="margin-top:12px;">
          <div style="display:flex;justify-content:space-between;font-size:12px;font-weight:800;color:#334155;">
            <span>${escHtml(t.fromName)}</span>
            <span>旅程進度 ${jState.progress}% · 舒適度 ${jState.comfort}%</span>
            <span>${escHtml(t.toName)}</span>
          </div>
          <div class="v17-progress-track"><div class="v17-progress-fill" style="width:${jState.progress}%;"></div></div>
        </div>
        ${evtHtml}
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:14px;">
          <button type="button" id="v17-j-advance" class="v16-primary-btn" style="flex:1;">⏩ 推進旅程（+34%）</button>
          <button type="button" id="v17-j-ekiben" class="v16-primary-btn" style="background:#b45309;">🍱 點購沿線駅弁（${escHtml((toCity && toCity.ekiben) || '特選便當')}）</button>
          <button type="button" id="v17-j-bento-story" class="v16-primary-btn" style="background:#334155;">📖 閱讀此駅弁典故</button>
        </div>`;
    } else {
      const rp = loadRailPass();
      const tier = getRailTier(rp.totalKm);
      bodyHtml = `
        <div class="v17-pa-box" style="border-left-color:#10b981;color:#a7f3d0;">
          🔔 <strong>抵站廣播：</strong>「各位旅客，本列車已準點抵達終點站 <strong>${escHtml(t.toName)}</strong>。感謝乘搭本公司班次，祝您旅途愉快！」
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:14px;">
          <div class="v16-card" style="text-align:center;">
            <div style="font-size:11.5px;color:#64748b;font-weight:700;">已自動蓋印至您的 RailPass 護照</div>
            <div class="v17-stamp-badge" style="margin:10px auto;max-width:210px;">
              <div style="font-size:18px;">🔖</div>
              <div>${escHtml(t.toName)} 紀念章</div>
              <div style="font-size:10px;opacity:0.8;">${new Date().toISOString().slice(0, 10)} · +${t.km || 420} km</div>
            </div>
            <div style="font-size:12px;font-weight:800;color:${tier.color};">目前等級：${tier.name}（累計 ${rp.totalKm.toLocaleString()} km）</div>
          </div>
          <div class="v16-card">
            <div style="font-size:13px;font-weight:800;margin-bottom:8px;">⭐ 為這趟旅程評分（同步計入乘客口碑）</div>
            <div style="display:flex;gap:6px;margin-bottom:10px;">
              ${[5, 4, 3].map(s => `<button type="button" class="v16-primary-btn v17-j-rate" data-stars="${s}" style="padding:6px 10px;font-size:12px;background:${jState.rated === s ? '#059669' : '#475569'};">${'★'.repeat(s)}</button>`).join('')}
            </div>
            <div style="font-size:12px;color:#059669;font-weight:700;">${jState.rated ? `已提交 ${jState.rated} 星乘客評價！感謝微服出巡。` : '點擊星數留下您的乘車體驗回饋。'}</div>
            <button type="button" id="v17-j-dest-info" class="v16-primary-btn" style="margin-top:10px;width:100%;background:#1e3a8a;">📖 探索「${escHtml(t.toName)}」車站風物志</button>
          </div>
        </div>`;
    }

    win.innerHTML = `
      <div class="v17-journey-banner">
        <img src="${bannerImg}" alt="">
        <button type="button" id="v17-j-close" class="v17-encyc-close">✕ 結束乘車</button>
        <div class="v17-journey-hud">
          <div>
            <div style="font-size:11px;color:#93c5fd;font-weight:700;">${escHtml(t.lineName)} · ${escHtml(t.cabinName)} · Car ${escHtml(t.car)} ${escHtml(t.seat)}</div>
            <div style="font-size:17px;font-weight:900;">${escHtml(t.fromName)} ➔ ${escHtml(t.toName)}</div>
          </div>
          <div style="text-align:right;font-family:ui-monospace,monospace;">
            <div style="font-size:20px;font-weight:900;color:#38bdf8;">${speedVal} <span style="font-size:11px;">km/h</span></div>
            <div style="font-size:11px;color:#cbd5e1;">${jState.stage === 0 ? '候車入閘中' : jState.stage === 1 ? '高速巡航中' : '已安全抵達'}</div>
          </div>
        </div>
      </div>
      <div style="padding:18px 22px 22px 22px;">${bodyHtml}</div>`;

    win.querySelector('#v17-j-close')?.addEventListener('click', () => {
      document.getElementById('v17-journey-modal')?.classList.remove('open');
    });
    win.querySelector('#v17-j-origin-info')?.addEventListener('click', () => {
      if (window.openV17Encyclopedia) window.openV17Encyclopedia(originVis);
    });
    win.querySelector('#v17-j-dest-info')?.addEventListener('click', () => {
      if (window.openV17Encyclopedia) window.openV17Encyclopedia(destVis);
    });
    win.querySelector('#v17-j-board')?.addEventListener('click', () => {
      jState.stage = 1;
      jState.progress = 12;
      jState.speedKmh = t.lineName.includes('M') ? 582 : 346;
      renderJourneyModal();
    });
    win.querySelector('#v17-j-ekiben')?.addEventListener('click', () => {
      jState.comfort = Math.min(100, jState.comfort + 12);
      jState.eventNote = `已於車上享用「${(toCity && toCity.ekiben) || '沿線特選駅弁'}」，旅途舒適度大幅提升！`;
      renderJourneyModal();
    });
    win.querySelector('#v17-j-bento-story')?.addEventListener('click', () => {
      if (window.openV17Encyclopedia && window.getEkibenEntryForCity) {
        window.openV17Encyclopedia(window.getEkibenEntryForCity(toCity || fromCity));
      }
    });
    win.querySelector('#v17-j-advance')?.addEventListener('click', () => {
      jState.progress = Math.min(100, jState.progress + 34);
      if (jState.progress >= 40 && !jState.event) {
        const pool = [
          {
            title: '列車長禮貌查票與問候',
            desc: '列車長認出您是常客會員，微笑詢問對車廂空調與座椅空間的感受。',
            choices: [
              { label: '👍 稱讚車廂整潔與準點', note: '列車長感謝您的肯定，並送上免費迎賓熱茶（舒適度 +8%）。', delta: 8 },
              { label: '📝 建議加強夜間靜音提示', note: '意見已即時回報至客運體驗總監團隊（舒適度 +5%）。', delta: 5 }
            ]
          },
          {
            title: '全景餐車限量駅弁開賣',
            desc: '廣播宣布本班次僅餘最後 3 盒「主廚現做沿線特色駅弁」！',
            choices: [
              { label: '🍱 立即預訂一份（HK$ 98）', note: '成功搶到限量熱騰騰駅弁，窗外山景配美食太治癒！（舒適度 +10%）', delta: 10 },
              { label: '☕ 只要一杯精品手沖咖啡', note: '香醇咖啡伴隨高速風景，寫意無比（舒適度 +5%）。', delta: 5 }
            ]
          }
        ];
        jState.event = pool[Math.floor(Math.random() * pool.length)];
      }
      if (jState.progress >= 100) {
        jState.stage = 2;
        const rp = loadRailPass();
        rp.totalKm += (t.km || 420);
        rp.rides += 1;
        if (!rp.stamps.includes(t.toName)) rp.stamps.push(t.toName);
        saveRailPass(rp);
      }
      renderJourneyModal();
    });
    win.querySelectorAll('.v17-j-evt-btn').forEach(b => {
      b.addEventListener('click', () => {
        const c = jState.event.choices[parseInt(b.getAttribute('data-cidx'), 10)];
        jState.eventResolved = true;
        jState.comfort = Math.min(100, jState.comfort + (c.delta || 5));
        jState.eventNote = c.note;
        renderJourneyModal();
      });
    });
    win.querySelectorAll('.v17-j-rate').forEach(b => {
      b.addEventListener('click', () => {
        jState.rated = parseInt(b.getAttribute('data-stars'), 10);
        renderJourneyModal();
      });
    });
  }

  window.openV17JourneyModal = function (ticket) {
    if (!ticket) return;
    jState = { ticket, stage: 0, progress: 0, comfort: 82, event: null, eventResolved: false, eventNote: '', rated: 0 };
    ensureJourneyModal().classList.add('open');
    renderJourneyModal();
  };

  // ==========================================================================
  // 2. PASSENGER FEEDBACK CENTER (Survey + Live Diagnostics + Branching Interviews)
  // ==========================================================================
  let activeInterviewIdx = 0;
  let interviewStep = 0;

  const INTERVIEWEES = [
    {
      name: '張嘉豪 · 跨國投資銀行總監',
      tag: '商務常客',
      img: 'assets/operator/exec_cfo_m.webp',
      q: '「我每週都要搭高鐵穿梭兩大金融樞紐。你們的準點率讓我願意放棄搭飛機，但如果高峰期班次能再加密一點、頭等艙再多配高速 Wi-Fi 簡報桌就完美了！」',
      replies: [
        { label: '✅ 承諾：為熱門幹線增派列車班次', promise: '在任一條高載客路線增購至少 1 組新車組', res: '「太好了！班次加密後我們公司整組團隊都會轉簽貴司的商務年票！」' },
        { label: '🛋️ 承諾：推廣綠色頭等艙與靜音商務車廂', promise: '維持或加開具備綠色頭等艙的高速交路', res: '「這正是商務旅客最在意的細節，我會把貴司推薦給香港與歐洲的客戶。」' }
      ]
    },
    {
      name: '高橋美咲 · 鐵道與飲食專欄攝影師',
      tag: '文化旅人',
      img: 'assets/operator/exec_pr_f.webp',
      q: '「我專程為了拍攝 270 度全景觀景餐車和各地駅弁而搭你們的跨洲特快！希望每一條長途線都能掛上餐車，別讓旅途只剩匆忙趕路。」',
      replies: [
        { label: '🍽️ 承諾：長途跨城交路優先加掛全景餐車', promise: '確保至少 2 條營運交路附掛景觀餐車', res: '「太期待了！下期專欄我一定把貴司的餐車與車站建築做成封面特輯！」' },
        { label: '🏛️ 承諾：開通更多歷史古都與名勝支線', promise: '將軌道延伸至至少 1 座新旅遊名城', res: '「坐火車直達古蹟和雪山才是旅行的浪漫，謝謝你們保留這份情懷！」' }
      ]
    },
    {
      name: '王明德 · 跨城通勤工程師',
      tag: '日常通勤',
      img: 'assets/operator/exec_arch_m.webp',
      q: '「早上八點那班車最近幾乎次次滿座，有時票價倍率調高到 1.4x 以上對我們每日通勤的人壓力真的不小……」',
      replies: [
        { label: '💰 承諾：檢視高倍率路線，維持親民票價', promise: '將全網平均票價倍率控制在 1.25x 以下', res: '「真的非常感謝公司願意傾聽基層通勤族的聲音，我們一定長期支持！」' },
        { label: '🔗 承諾：將爆滿路線升格為 16 節重聯編組', promise: '將任一條高負荷路線升級為 16 節重聯編組', res: '「運能翻倍就不怕早上擠不上車了，這才是有擔當的鐵道營運商！」' }
      ]
    }
  ];

  function renderFeedbackTab(st) {
    const lines = (st && st.lines) || [];
    const trains = (st && st.trains) || [];
    const avgOtp = lines.length ? Math.round(lines.reduce((a, l) => a + ((l.onTime || 0) / Math.max(1, l.arrivals || 1)) * 100, 0) / lines.length) : 95;
    const avgFare = lines.length ? (lines.reduce((a, l) => a + (l.fareMul || 1), 0) / lines.length) : 1.0;
    const diningRatio = lines.length ? (lines.filter(l => l.dining).length / lines.length) : 0.5;
    const greenRatio = lines.length ? (lines.filter(l => l.green).length / lines.length) : 0.5;

    const scores = [
      { label: '⏱️ 準點可靠度', val: Math.min(99, Math.max(45, avgOtp)) },
      { label: '💰 票價合理性', val: Math.min(98, Math.max(38, Math.round(115 - avgFare * 26))) },
      { label: '🛋️ 車廂舒適度', val: Math.min(98, Math.round(74 + greenRatio * 22)) },
      { label: '🍱 餐飲與駅弁', val: Math.min(98, Math.round(68 + diningRatio * 28)) },
      { label: '🔄 樞紐換乘率', val: Math.min(96, Math.round(70 + Math.min(25, lines.length * 4))) }
    ];

    // Operational Pain-Point Diagnostics
    const issues = [];
    lines.forEach(l => {
      const lTrains = trains.filter(t => t.lineId === l.id);
      const cap = lTrains.reduce((a, t) => a + (t.cap || 400), 0) || 400;
      const pax = lTrains.reduce((a, t) => a + (t.pax || 0), 0);
      const load = Math.round((pax / cap) * 100);
      const otp = Math.round(((l.onTime || 0) / Math.max(1, l.arrivals || 1)) * 100);
      if (load >= 85) issues.push({ sev: 'rose', title: `【${l.name}】載客率高達 ${load}%，尖峰期極度擁擠`, tip: '建議增購車組或升格 16 節重聯編組。', lid: l.id });
      if ((l.fareMul || 1) >= 1.4) issues.push({ sev: 'amber', title: `【${l.name}】票價倍率達 ${l.fareMul.toFixed(1)}x，旅客反映偏貴`, tip: '可適度下調票價以提升客流與口碑。', lid: l.id });
      if (otp < 85 && (l.arrivals || 0) > 2) issues.push({ sev: 'rose', title: `【${l.name}】準點率僅 ${otp}%`, tip: '檢查是否單線會車衝突，建議升級複線或四線緩急分離。', lid: l.id });
    });
    if (issues.length === 0) {
      issues.push({ sev: 'green', title: '全網營運指標健康，暫無重大旅客投訴熱點！', tip: '可考慮持續擴張跨洲新路線或增設景觀餐車提升客單價。', lid: null });
    }

    const iv = INTERVIEWEES[activeInterviewIdx % INTERVIEWEES.length];
    const promises = loadPromises();

    return `
      <div style="display:grid;grid-template-columns:1.1fr 1fr;gap:14px;">
        <div class="v16-card">
          <div class="v16-section-title">
            <span>📊 線上滿意度問卷統計（即時連動營運）</span>
            <span class="v16-pill green">有效樣本 ${(1280 + trains.length * 145).toLocaleString()} 份</span>
          </div>
          ${scores.map(s => `
            <div class="v17-bar-row">
              <span>${s.label}</span>
              <div class="v17-bar-bg"><div class="v17-bar-fill" style="width:${s.val}%;"></div></div>
              <span style="text-align:right;color:#0f294d;">${s.val}分</span>
            </div>`).join('')}
        </div>
        <div class="v16-card">
          <div class="v16-section-title"><span>🔍 營運痛點數據診斷（Top 3）</span></div>
          <div style="display:flex;flex-direction:column;gap:8px;">
            ${issues.slice(0, 3).map(it => `
              <div style="padding:10px 12px;border-radius:9px;background:${it.sev === 'rose' ? '#fff1f2' : it.sev === 'amber' ? '#fffbeb' : '#ecfdf5'};border:1px solid ${it.sev === 'rose' ? '#fecdd3' : it.sev === 'amber' ? '#fde68a' : '#a7f3d0'};">
                <div style="font-size:12.5px;font-weight:800;color:#0f172a;">${escHtml(it.title)}</div>
                <div style="font-size:11.5px;color:#475569;margin-top:3px;">${escHtml(it.tip)}</div>
              </div>`).join('')}
          </div>
        </div>
      </div>

      <div class="v16-card" style="margin-top:14px;">
        <div class="v16-section-title">
          <span>🎙️ 乘客深度專訪與互動對話</span>
          <div style="display:flex;gap:6px;">
            ${INTERVIEWEES.map((p, idx) => `<button type="button" class="v16-primary-btn v17-iv-pick" data-idx="${idx}" style="padding:4px 10px;font-size:11.5px;background:${idx === activeInterviewIdx ? '#1d4ed8' : '#64748b'};">${escHtml(p.tag)}</button>`).join('')}
          </div>
        </div>
        <div style="display:flex;gap:14px;align-items:flex-start;flex-wrap:wrap;">
          <img src="${iv.img}" alt="" style="width:74px;height:74px;border-radius:50%;object-fit:cover;border:3px solid #dbeafe;flex-shrink:0;">
          <div style="flex:1;min-width:240px;">
            <div style="font-size:14px;font-weight:800;color:#0f172a;margin-bottom:6px;">${escHtml(iv.name)}</div>
            <div class="v17-interview-bubble">${escHtml(iv.q)}</div>
            ${interviewStep === 0 ? `
              <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px;">
                ${iv.replies.map((r, rIdx) => `<button type="button" class="v16-primary-btn v17-iv-reply" data-ridx="${rIdx}" style="font-size:12px;">${escHtml(r.label)}</button>`).join('')}
              </div>` : `
              <div style="margin-top:10px;padding:10px 14px;border-radius:10px;background:#ecfdf5;border:1px solid #a7f3d0;font-size:12.5px;color:#065f46;font-weight:700;">
                💬 受訪者回應：${escHtml(iv.replies[interviewStep - 1].res)}
              </div>`}
          </div>
        </div>
      </div>

      <div class="v16-card" style="margin-top:14px;">
        <div class="v16-section-title"><span>📋 您的營運承諾清單（已記錄 ${promises.length} 項）</span></div>
        ${promises.length ? promises.map((p, i) => `
          <div style="display:flex;justify-content:space-between;align-items:center;padding:7px 10px;border-bottom:1px solid #e2e8f0;font-size:12.5px;">
            <span><strong>[${escHtml(p.who)}]</strong> ${escHtml(p.text)}</span>
            <button type="button" class="v17-promise-done" data-pidx="${i}" style="background:#059669;color:#fff;border:none;border-radius:6px;padding:3px 9px;font-size:11px;font-weight:700;cursor:pointer;">✓ 標記已兌現</button>
          </div>`).join('') : `<div style="font-size:12px;color:#64748b;">在上方深度專訪中回應乘客訴求，即可建立營運承諾任務。</div>`}
      </div>`;
  }

  // ==========================================================================
  // 3. PRESS ROOM, ESG SUSTAINABILITY, RAILPASS STAMPS & LOST-AND-FOUND
  // ==========================================================================
  function renderPressTab(st) {
    const execs = loadExecs();
    const ceo = execs[0] || DEFAULT_EXECS[0];
    const tracks = (st && st.tracks) || [];
    const lines = (st && st.lines) || [];
    const totalKm = Math.round(tracks.reduce((a, t) => a + (t.distKm || 0), 0));
    const totalPax = Math.round(lines.reduce((a, l) => a + (l.paxMonth || 0), 0));
    const co2Tons = Math.round((totalPax * Math.max(250, totalKm / Math.max(1, lines.length)) * 0.145) / 1000) + tracks.length * 180;
    const trees = Math.round(co2Tons * 45);
    const rp = loadRailPass();
    const tier = getRailTier(rp.totalKm);

    const pressItems = [
      {
        date: `${(st && st.year) || 2026}-${String((st && st.month) || 1).padStart(2, '0')}`,
        tag: '集團公告',
        title: `營業里程突破 ${totalKm.toLocaleString()} 公里：${ceo.name} 宣布啟動全球無縫聯運新紀元`,
        body: `董事長 ${ceo.name} 表示，目前全線已開通 ${lines.length} 條主力交路，未來將持續以低碳高速鐵道取代短中程高排碳航班。`
      },
      {
        date: `${(st && st.year) || 2026}-${String((st && st.month) || 1).padStart(2, '0')}`,
        tag: '永續 ESG',
        title: `本季鐵道運輸累計為地球減少 ${co2Tons.toLocaleString()} 公噸碳排放`,
        body: `相當於種植 ${trees.toLocaleString()} 棵成年喬木，榮獲「國際綠色軌道交通金獎」肯定。`
      },
      {
        date: '常態公告',
        tag: '夜間天窗',
        title: '每日 00:00–04:30 實施綜合檢測車巡軌與接觸網保養作業',
        body: '夜間除豪華寢台臥鋪專列按減速安全閉塞運行外，其餘高速路線將進行精密軌道幾何檢測。'
      }
    ];

    const lostItems = [
      '🧣 在 04 號車廂行李架拾獲「撒馬爾罕手工青金藍絲巾」一條（暫存失物中心）',
      '🍱 在全景餐車座位拾獲未拆封的「明石章魚陶壺飯紀念空壺」一個',
      '📷 在京都—東京特快窗邊拾獲底片相機鏡頭蓋一枚',
      '☂️ 在西九龍站貴賓廳拾獲深藍色木柄長傘一把'
    ];

    return `
      <div style="display:grid;grid-template-columns:1.2fr 1fr;gap:14px;">
        <div class="v16-card">
          <div class="v16-section-title"><span>📰 官方企業新聞室（Press Room）</span></div>
          ${pressItems.map(p => `
            <div style="padding:10px 0;border-bottom:1px solid #e2e8f0;">
              <div style="display:flex;gap:8px;align-items:center;margin-bottom:4px;">
                <span class="v16-pill">${escHtml(p.tag)}</span>
                <span style="font-size:11px;color:#64748b;">${escHtml(p.date)}</span>
              </div>
              <div style="font-size:13.5px;font-weight:800;color:#0f172a;">${escHtml(p.title)}</div>
              <div style="font-size:12px;color:#475569;margin-top:3px;line-height:1.5;">${escHtml(p.body)}</div>
            </div>`).join('')}
        </div>
        <div style="display:flex;flex-direction:column;gap:14px;">
          <div class="v16-card" style="background:linear-gradient(135deg,#ecfdf5,#f0f9ff);">
            <div class="v16-section-title"><span>🌿 ESG 綠色減碳永續報告</span></div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;text-align:center;">
              <div style="background:#fff;padding:10px;border-radius:10px;border:1px solid #a7f3d0;">
                <div style="font-size:11px;color:#047857;">較民航減少 CO₂</div>
                <div style="font-size:20px;font-weight:900;color:#065f46;">${co2Tons.toLocaleString()} t</div>
              </div>
              <div style="background:#fff;padding:10px;border-radius:10px;border:1px solid #bae6fd;">
                <div style="font-size:11px;color:#0369a1;">等同植樹減碳</div>
                <div style="font-size:20px;font-weight:900;color:#0c4a6e;">${trees.toLocaleString()} 棵</div>
              </div>
            </div>
          </div>
          <div class="v16-card">
            <div class="v16-section-title">
              <span>🛂 您的 RailPass 鐵道護照</span>
              <span style="font-size:12px;font-weight:800;color:${tier.color};">${tier.name}</span>
            </div>
            <div style="font-size:12px;color:#475569;margin-bottom:10px;">微服出巡累計 <strong>${rp.rides}</strong> 趟 · <strong>${rp.totalKm.toLocaleString()} km</strong>（在訂票頁買票並「憑票入閘乘車」即可收集車站紀念章！）</div>
            <div class="v17-stamp-grid">
              ${rp.stamps.length ? rp.stamps.map(s => `<div class="v17-stamp-badge">🔖 ${escHtml(s)}</div>`).join('') : '<div style="font-size:12px;color:#94a3b8;">尚未收集紀念章</div>'}
            </div>
          </div>
        </div>
      </div>

      <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:14px;">
        <div class="v16-card">
          <div class="v16-section-title"><span>🎒 失物招領看板（Lost & Found）</span></div>
          <ul style="margin:0;padding-left:18px;font-size:12px;color:#334155;line-height:1.8;">
            ${lostItems.map(x => `<li>${escHtml(x)}</li>`).join('')}
          </ul>
        </div>
        <div class="v16-card">
          <div class="v16-section-title"><span>📑 旅客須知與退改簽條款</span></div>
          <div style="font-size:12px;color:#475569;line-height:1.7;">
            • 開車前 30 分鐘可於本官網免費改簽同日班次一次。<br>
            • 每位旅客可免費攜帶兩件大件行李（單件不超過 28 公斤）及隨身背囊。<br>
            • 持有商務頭等艙／豪華臥鋪車票可免費使用各大樞紐行政貴賓室。
          </div>
        </div>
      </div>`;
  }

  // ==========================================================================
  // 4. CUSTOM EXECUTIVE BOARD BUILDER (9 Portraits + Custom Photo Upload)
  // ==========================================================================
  let editingExecIdx = 0;

  function renderBoardTab() {
    const execs = loadExecs();
    const cur = execs[editingExecIdx] || execs[0];
    return `
      <div class="v16-section-title">
        <span>👔 董事會與核心高層自訂（打造您的專屬鐵道帝國團隊）</span>
        <button type="button" id="v17-board-reset" class="v16-primary-btn" style="padding:5px 12px;font-size:11.5px;background:#64748b;">♻️ 恢復預設高層</button>
      </div>
      <div class="v16-photo-grid-2" style="margin-bottom:14px;">
        ${execs.map((e, idx) => {
          const pk = PERKS.find(p => p.id === e.perk) || PERKS[0];
          return `
            <div class="v16-card v17-exec-select" data-eidx="${idx}" style="display:flex;gap:12px;align-items:center;cursor:pointer;${idx === editingExecIdx ? 'border:2px solid #2563eb;box-shadow:0 0 0 3px rgba(37,99,235,0.14);' : ''}">
              <img src="${e.img}" alt="" style="width:72px;height:72px;border-radius:50%;object-fit:cover;border:2px solid #bfdbfe;flex-shrink:0;">
              <div style="min-width:0;flex:1;">
                <div style="font-size:14.5px;font-weight:800;color:#0f172a;">${escHtml(e.name)}</div>
                <div style="font-size:11.5px;color:#2563eb;font-weight:700;">${escHtml(e.title)} · ${escHtml(e.nation)}</div>
                <div style="font-size:11px;color:#047857;font-weight:700;margin-top:3px;">${escHtml(pk.name)}</div>
                <div style="font-size:11.5px;color:#64748b;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">「${escHtml(e.motto)}」</div>
              </div>
            </div>`;
        }).join('')}
      </div>

      <div class="v16-card">
        <div class="v16-section-title"><span>✏️ 編輯高層檔案：${escHtml(cur.name)}</span></div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
          <div class="v16-field"><label>高層姓名</label><input id="v17-ex-name" value="${escHtml(cur.name)}"></div>
          <div class="v16-field"><label>職銜 Title</label><input id="v17-ex-title" value="${escHtml(cur.title)}"></div>
          <div class="v16-field"><label>駐地 / 國籍</label><input id="v17-ex-nation" value="${escHtml(cur.nation)}"></div>
          <div class="v16-field">
            <label>營運專長 Perk</label>
            <select id="v17-ex-perk">
              ${PERKS.map(p => `<option value="${p.id}" ${p.id === cur.perk ? 'selected' : ''}>${escHtml(p.name)}（${escHtml(p.desc)}）</option>`).join('')}
            </select>
          </div>
          <div class="v16-field" style="grid-column:1 / -1;"><label>個人座右銘 / 營運宣言</label><input id="v17-ex-motto" value="${escHtml(cur.motto)}"></div>
        </div>
        <div style="margin-top:12px;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
            <label style="font-size:11.5px;font-weight:700;color:#475569;">選擇官方肖像庫（9 款）或上傳自訂頭像照片：</label>
            <label style="background:#0f294d;color:#fff;padding:5px 11px;border-radius:7px;font-size:11.5px;font-weight:700;cursor:pointer;">
              📷 上傳自己的照片作為頭像
              <input type="file" id="v17-ex-upload" accept="image/*" style="display:none;">
            </label>
          </div>
          <div class="v17-portrait-picker">
            ${PORTRAIT_LIBRARY.map(p => `
              <button type="button" class="v17-portrait-opt ${cur.img === p.url ? 'selected' : ''}" data-purl="${p.url}" title="${escHtml(p.label)}">
                <img src="${p.url}" alt="${escHtml(p.label)}">
              </button>`).join('')}
          </div>
        </div>
        <div style="margin-top:14px;display:flex;justify-content:flex-end;">
          <button type="button" id="v17-ex-save" class="v16-primary-btn">💾 儲存這位高層設定</button>
        </div>
      </div>`;
  }

  // ==========================================================================
  // 5. HOOK INTO V16 PORTAL TABS, E-TICKET & STATION INSPECTOR
  // ==========================================================================
  function bindV17TabHandlers(tab, body, rerender) {
    if (tab === 'v17-feedback') {
      body.querySelectorAll('.v17-iv-pick').forEach(b => {
        b.addEventListener('click', () => {
          activeInterviewIdx = parseInt(b.getAttribute('data-idx'), 10);
          interviewStep = 0;
          rerender();
        });
      });
      body.querySelectorAll('.v17-iv-reply').forEach(b => {
        b.addEventListener('click', () => {
          const rIdx = parseInt(b.getAttribute('data-ridx'), 10);
          const iv = INTERVIEWEES[activeInterviewIdx % INTERVIEWEES.length];
          interviewStep = rIdx + 1;
          const ps = loadPromises();
          ps.unshift({ who: iv.tag, text: iv.replies[rIdx].promise });
          savePromises(ps.slice(0, 8));
          rerender();
        });
      });
      body.querySelectorAll('.v17-promise-done').forEach(b => {
        b.addEventListener('click', () => {
          const idx = parseInt(b.getAttribute('data-pidx'), 10);
          const ps = loadPromises();
          ps.splice(idx, 1);
          savePromises(ps);
          rerender();
        });
      });
    }
    if (tab === 'v17-board') {
      body.querySelectorAll('.v17-exec-select').forEach(card => {
        card.addEventListener('click', () => {
          editingExecIdx = parseInt(card.getAttribute('data-eidx'), 10);
          rerender();
        });
      });
      body.querySelectorAll('.v17-portrait-opt').forEach(btn => {
        btn.addEventListener('click', () => {
          const list = loadExecs();
          list[editingExecIdx].img = btn.getAttribute('data-purl');
          saveExecs(list);
          rerender();
        });
      });
      body.querySelector('#v17-ex-upload')?.addEventListener('change', (e) => {
        const f = e.target.files && e.target.files[0];
        if (!f) return;
        const reader = new FileReader();
        reader.onload = () => {
          const img = new Image();
          img.onload = () => {
            const c = document.createElement('canvas');
            c.width = 192; c.height = 192;
            const ctx = c.getContext('2d');
            const side = Math.min(img.width, img.height);
            ctx.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, 192, 192);
            const dataUrl = c.toDataURL('image/jpeg', 0.82);
            const list = loadExecs();
            list[editingExecIdx].img = dataUrl;
            saveExecs(list);
            rerender();
          };
          img.src = String(reader.result || '');
        };
        reader.readAsDataURL(f);
      });
      body.querySelector('#v17-ex-save')?.addEventListener('click', () => {
        const list = loadExecs();
        const cur = list[editingExecIdx];
        cur.name = document.getElementById('v17-ex-name')?.value.trim() || cur.name;
        cur.title = document.getElementById('v17-ex-title')?.value.trim() || cur.title;
        cur.nation = document.getElementById('v17-ex-nation')?.value.trim() || cur.nation;
        cur.perk = document.getElementById('v17-ex-perk')?.value || cur.perk;
        cur.motto = document.getElementById('v17-ex-motto')?.value.trim() || cur.motto;
        saveExecs(list);
        rerender();
      });
      body.querySelector('#v17-board-reset')?.addEventListener('click', () => {
        saveExecs(DEFAULT_EXECS.map(x => ({ ...x })));
        editingExecIdx = 0;
        rerender();
      });
    }
  }

  function enhancePortalDom() {
    const modal = document.getElementById('v16-portal-modal');
    if (!modal) return;
    const nav = modal.querySelector('#v16-nav-tabs');
    const body = modal.querySelector('#v16-portal-body');
    if (!nav || !body) return;

    // 1. Add 3 V17 corporate tabs to portal nav if not present
    const extraTabs = [
      { id: 'v17-feedback', label: '🗣️ 乘客意見' },
      { id: 'v17-press',    label: '📰 新聞與ESG' },
      { id: 'v17-board',    label: '👔 自訂高層' }
    ];
    extraTabs.forEach(t => {
      if (!nav.querySelector(`[data-tab="${t.id}"]`)) {
        const btn = document.createElement('button');
        btn.className = 'v16-nav-tab';
        btn.setAttribute('data-tab', t.id);
        btn.textContent = t.label;
        btn.addEventListener('click', () => {
          nav.querySelectorAll('.v16-nav-tab').forEach(b => b.classList.toggle('active', b === btn));
          const st = getGameState();
          const renderThis = () => {
            if (t.id === 'v17-feedback') body.innerHTML = renderFeedbackTab(st);
            else if (t.id === 'v17-press') body.innerHTML = renderPressTab(st);
            else body.innerHTML = renderBoardTab();
            bindV17TabHandlers(t.id, body, renderThis);
          };
          renderThis();
        });
        nav.appendChild(btn);
      }
    });

    // 2. Inject "🎟️ 憑票入閘乘車（實景互動體驗）" button onto any rendered E-Ticket!
    const stub = body.querySelector('.v16-eticket-stub');
    if (stub && !stub.querySelector('#v17-start-journey-btn')) {
      const btn = document.createElement('button');
      btn.id = 'v17-start-journey-btn';
      btn.type = 'button';
      btn.className = 'v16-primary-btn';
      btn.style.cssText = 'padding:6px 10px;font-size:11.5px;background:linear-gradient(135deg,#059669,#0d9488);width:100%;';
      btn.textContent = '🎟️ 憑票入閘乘車';
      btn.addEventListener('click', () => {
        const ticket = window.__V16_CURRENT_ETICKET;
        if (ticket) window.openV17JourneyModal(ticket);
      });
      stub.appendChild(btn);
    }
  }

  // Enhance Station Inspector via external sibling #v19-station-hero-host (Zero Flicker!)
  function enhanceStationInspector() {
    const card = document.getElementById('station-detail-card');
    const st = getGameState();
    if (!card || !card.parentNode || !st || !st.selectedStationId) return;

    let host = document.getElementById('v19-station-hero-host');
    if (!host) {
      host = document.createElement('div');
      host.id = 'v19-station-hero-host';
      card.parentNode.insertBefore(host, card);
    }
    // Remove any legacy hero mistakenly placed inside #station-detail-card
    const stray = card.querySelector('.v17-station-hero-card');
    if (stray) stray.remove();

    const city = (st.cities || []).find(c => c.id === st.selectedStationId);
    if (!city || !window.getStationVisualForCity) return;
    if (host.dataset.v17City === city.id && host.querySelector('.v17-station-hero-card')) return;

    host.dataset.v17City = city.id;
    const vis = window.getStationVisualForCity(city);
    const ekiben = window.getEkibenEntryForCity ? window.getEkibenEntryForCity(city) : null;

    host.innerHTML = '';
    const hero = document.createElement('div');
    hero.className = 'v17-station-hero-card';
    hero.innerHTML = `
      <img src="${vis.img}" alt="${escHtml(vis.title)}" title="點擊查看大圖與真實人文風物志">
      <div class="v17-station-hero-actions">
        <button type="button" class="v17-open-st-encyc">📖 車站大圖與風物志</button>
        <button type="button" class="v17-open-ek-encyc">🍱 駅弁典故</button>
      </div>`;
    const gameMeta = `<strong>遊戲站點數據：</strong>${escHtml(city.name)}（${escHtml(city.role || '')}）· 月台 ${city.platforms || 4} 股 · 站弁：${escHtml(city.ekiben || '地方名物')}`;
    const openSt = () => window.openV17Encyclopedia && window.openV17Encyclopedia(vis, gameMeta);
    hero.querySelector('img').addEventListener('click', openSt);
    hero.querySelector('.v17-open-st-encyc').addEventListener('click', openSt);
    hero.querySelector('.v17-open-ek-encyc').addEventListener('click', () => {
      if (ekiben && window.openV17Encyclopedia) window.openV17Encyclopedia(ekiben);
    });
    host.appendChild(hero);
  }

  function bootV17() {
    setInterval(() => {
      enhancePortalDom();
      enhanceStationInspector();
    }, 2500);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => setTimeout(bootV17, 450));
  } else {
    setTimeout(bootV17, 450);
  }
})();
