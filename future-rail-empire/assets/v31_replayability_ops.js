/* ==========================================================================
   V31 Replayability Expansion:
   1. Seasonal Extreme Weather Dispatch (3-Way Operational Choices)
   2. Global Mega-Event Challenges & Permanent Medals
   3. Fast/Slow Train Overtake & Swiss-Grade Punctuality Strategy + Fare Policy
   assets/v31_replayability_ops.js
   ========================================================================== */
(function () {
  if (window.__V31_REPLAYABILITY_LOADED) return;
  window.__V31_REPLAYABILITY_LOADED = true;

  const STORAGE_KEY = 'orbit_v31_ops_v1';
  function loadState() {
    try {
      return Object.assign(
        { claimedEvents: {}, resolvedWeatherKeys: {}, farePolicy: 'balanced', lastSeasonKey: '', activeWeather: null, opsLog: [] },
        JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}')
      );
    } catch (e) {
      return { claimedEvents: {}, resolvedWeatherKeys: {}, farePolicy: 'balanced', lastSeasonKey: '', activeWeather: null, opsLog: [] };
    }
  }
  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(v31)); } catch (e) {}
  }
  function escHtml(s) {
    return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  const v31 = loadState();
  let activeTab = 'punctuality';

  function getGame() {
    try {
      if (typeof window.getEurasiaState === 'function') return window.getEurasiaState();
      if (window.__RAIL_API && typeof window.__RAIL_API.getState === 'function') return window.__RAIL_API.getState();
    } catch (e) {}
    return { year: 2008, month: 3, cash: 1000, lines: [], tracks: [], cities: [], trains: [] };
  }

  function addCash(amountM) {
    try {
      if (window.__RAIL_API && typeof window.__RAIL_API.addCash === 'function') {
        window.__RAIL_API.addCash(amountM);
        return;
      }
      const st = getGame();
      if (st && typeof st.cash === 'number') st.cash += amountM;
    } catch (e) {}
  }

  function pushLog(msg) {
    const st = getGame();
    v31.opsLog.unshift(`${st.year || 2008}/${st.month || 1} · ${msg}`);
    if (v31.opsLog.length > 12) v31.opsLog.length = 12;
    saveState();
  }

  /* ------------------------------------------------------------------------
     1. SEASONAL EXTREME WEATHER DISPATCH SCENARIOS
     ------------------------------------------------------------------------ */
  const WEATHER_SCENARIOS = {
    spring: {
      id: 'spring_rush',
      seasonLabel: '🌸 春季調度警報',
      title: '櫻花季與跨城春運極限爆客潮',
      desc: '沿線各大樞紐候車客流暴增 +45%，月台出現排隊人龍，正是檢驗排班彈性與待避線容量的黃金時刻。',
      choices: [
        { id: 'relief', label: '🚄 插針加開紅眼臨客（營收 +$95M）', deltaCash: 95, note: '成功疏運高峰客流，社群大讚加開迅速！' },
        { id: 'safety', label: '🛡️ 優先維持 99% 準點節奏（+$45M 聲望獎金）', deltaCash: 45, note: '全網零延誤通過春季考驗，商務客忠誠度上升。' },
        { id: 'bento', label: '🍱 聯乘沿線駅弁推賞櫻便當（+$70M）', deltaCash: 70, note: '車廂餐飲與月台限定便當雙雙售罄！' }
      ]
    },
    summer: {
      id: 'summer_typhoon',
      seasonLabel: '☀️ 夏季極端天氣',
      title: '強颱風致區域航班大面積停飛＋40°C 高溫軌道檢測',
      desc: '周邊機場被迫取消逾百班短途航班，大批滯留商務客湧向你的高鐵站；同時高溫考驗鋼軌耐受度。',
      choices: [
        { id: 'absorb_air', label: '✈️ 全面接收航空轉移客流（+$120M）', deltaCash: 120, note: '高鐵憑藉準點與全天候優勢大勝航空，單季營收創高！' },
        { id: 'cool_track', label: '🧊 派員噴淋降溫與保守限速（-$20M 保零事故）', deltaCash: -20, note: '軌道零膨脹零磨損，獲交通部門頒發安全標竿認證。' },
        { id: 'premium', label: '🥂 開啟頭等靜音清涼車廂專場（+$80M）', deltaCash: 80, note: '冰鎮氣泡飲與靜音車廂獲旅遊博主一致好評！' }
      ]
    },
    autumn: {
      id: 'autumn_fog',
      seasonLabel: '🍂 秋季濃霧與觀光峰',
      title: '山谷濃霧低能見度 × 紅葉全景列車熱潮',
      desc: '清晨河谷與阿爾卑斯山口濃霧瀰漫，需要倚重 CTCS/ETCS 信號自動駕駛；同時觀光客搶訂全景窗席位。',
      choices: [
        { id: 'atcs', label: '📡 切換全自動信號閉塞模式（+$55M）', deltaCash: 55, note: '憑藉精準列控系統在濃霧中依然準點飛馳！' },
        { id: 'scenic', label: '🍁 加掛紅葉雙層全景觀景車廂（+$90M）', deltaCash: 90, note: '全景窗車票開賣 5 分鐘秒殺，車窗抓拍熱度爆棚。' },
        { id: 'maint', label: '🔧 夜間空窗期徹底打磨鋼軌（-$15M 穩健營運）', deltaCash: -15, note: '提前消除軌道波磨，為冬季暴雪做好萬全準備。' }
      ]
    },
    winter: {
      id: 'winter_blizzard',
      seasonLabel: '❄️ 冬季暴雪調度考驗',
      title: '寒潮暴雪道岔結冰 × 跨年返鄉大遷徙',
      desc: '高緯度與山岳幹線遭遇強降雪，若不及時除雪融冰將導致紅燈待避連環延誤。',
      choices: [
        { id: 'deice', label: '🔥 啟動道岔電熱融冰＋除雪先導車（+$60M 補貼）', deltaCash: 60, note: '頂住暴雪維持全線暢通，成為市民心中最可靠的大動脈！' },
        { id: 'sleeper', label: '🌙 加開雪國暖氣夜行臥鋪專列（+$110M）', deltaCash: 110, note: '窗外大雪紛飛、車內熱茶飄香，夜行臥鋪一票難求！' },
        { id: 'consolidate', label: '⏱️ 合併部分班次改 16 節重聯（+$75M）', deltaCash: 75, note: '減少區間發車密度同時維持運能，成功避開雪地塞車。' }
      ]
    }
  };

  function getSeasonForMonth(m) {
    if (m >= 3 && m <= 5) return 'spring';
    if (m >= 6 && m <= 8) return 'summer';
    if (m >= 9 && m <= 11) return 'autumn';
    return 'winter';
  }

  /* ------------------------------------------------------------------------
     2. FAST / SLOW OVERTAKE & SWISS-GRADE PUNCTUALITY ANALYZER
     ------------------------------------------------------------------------ */
  function analyzePunctuality(st) {
    const cities = st.cities || [];
    const tracks = st.tracks || [];
    const lines = st.lines || [];

    // Count how many lines serve each city (corridor density)
    const cityLineCount = {};
    lines.forEach(l => {
      (l.stops || []).forEach(cid => {
        cityLineCount[cid] = (cityLineCount[cid] || 0) + 1;
      });
    });

    const bottlenecks = [];
    let sidingCount = 0;
    cities.forEach(c => {
      if (c.hasSiding) sidingCount++;
      const cnt = cityLineCount[c.id] || 0;
      if (cnt >= 2 && !c.hasSiding) {
        bottlenecks.push({ id: c.id, name: c.name, linesServing: cnt });
      }
    });

    const quadOrMaglev = tracks.filter(t => t.specId === 'quad' || t.specId === 'maglev').length;
    const singleTracks = tracks.filter(t => !t.specId || t.specId === 'single').length;

    // Calculate realistic Swiss-grade punctuality score (78%–99.8%)
    let score = 96.5;
    score -= bottlenecks.length * 2.8;
    score -= singleTracks * 1.1;
    score += Math.min(3.3, quadOrMaglev * 0.7 + sidingCount * 0.35);
    if (v31.farePolicy === 'luxury') score += 0.6;
    if (v31.farePolicy === 'commuter') score -= 0.8;
    score = Math.max(76.0, Math.min(99.8, Number(score.toFixed(1))));

    const grade = score >= 99.0 ? '🇨🇭 瑞士鐘錶級' : score >= 95.0 ? '🇯🇵 新幹線優良' : score >= 88.0 ? '⚠️ 局部排點吃緊' : '🚨 嚴重慢車擋快車';
    return { score, grade, bottlenecks, sidingCount, quadOrMaglev, singleTracks, lineCount: lines.length };
  }

  /* ------------------------------------------------------------------------
     3. GLOBAL MEGA-EVENT CHALLENGES (6 REPLAYABLE GOALS)
     ------------------------------------------------------------------------ */
  function evaluateMegaEvents(st, punc) {
    const lines = st.lines || [];
    const tracks = st.tracks || [];
    const cities = st.cities || [];
    const ekibenCount = cities.filter(c => c.ekibenUnlocked).length;
    const maglevCount = tracks.filter(t => t.specId === 'maglev').length;
    const maxStops = lines.reduce((mx, l) => Math.max(mx, (l.stops || []).length), 0);
    const servedCities = new Set();
    lines.forEach(l => (l.stops || []).forEach(id => servedCities.add(id)));

    return [
      {
        id: 'ev_olympics',
        badge: '🏅 金牌疏運局',
        title: '國際體育盛會高密度專運',
        desc: '開行至少 3 條高鐵交路，並確保全網具備 3 座以上待避線樞紐，輕鬆承接奧運級觀賽人潮。',
        cur: Math.min(lines.length, 3) + Math.min(punc.sidingCount, 3),
        target: 6,
        unit: '項達標',
        reward: 180
      },
      {
        id: 'ev_expo',
        badge: '🎡 世博官方鐵道',
        title: '世界博覽會黃金美食走廊',
        desc: '鋪設至少 8 段軌道，並在沿線車站開發至少 2 款地方駅弁美食吸引轉乘觀光客。',
        cur: Math.min(tracks.length, 8) + Math.min(ekibenCount, 2),
        target: 10,
        unit: '項達標',
        reward: 220
      },
      {
        id: 'ev_zerocarbon',
        badge: '🌿 綠色減碳先鋒',
        title: '歐亞零碳航空替代戰',
        desc: '營運至少 5 條高速交路並串聯 8 座以上樞紐城市，讓短途商務客全面「棄飛改鐵」。',
        cur: Math.min(lines.length, 5) + Math.min(servedCities.size, 8),
        target: 13,
        unit: '項達標',
        reward: 300
      },
      {
        id: 'ev_sleeper',
        badge: '🌙 星空臥鋪名門',
        title: '跨國夕發朝至長途幹線',
        desc: '規劃並開通 1 條串聯 5 座以上城市的超長途直通幹線，重現經典歐亞夜行列車傳奇。',
        cur: maxStops,
        target: 5,
        unit: '站串聯',
        reward: 260
      },
      {
        id: 'ev_maglev',
        badge: '⚡ 音速陸橋締造者',
        title: '超導磁浮破壁工程',
        desc: '鋪設至少 2 段 500–1,200 km/h 超導磁浮導軌，帶領帝國邁入貼地飛行紀元。',
        cur: maglevCount,
        target: 2,
        unit: '段磁浮',
        reward: 450
      },
      {
        id: 'ev_swiss',
        badge: '⏱️ 鐘錶級準點傳奇',
        title: '瑞士級 99% 零延誤運行網',
        desc: '在開行至少 4 條線路的情況下，善用待避線與四線越行將全網準點率推升至 98.5% 以上！',
        cur: lines.length >= 4 ? Math.round(punc.score) : 0,
        target: 99,
        unit: '% 準點',
        reward: 380
      }
    ];
  }

  /* ------------------------------------------------------------------------
     4. MODAL UI (PUNCTUALITY + WEATHER DISPATCH + MEGA-EVENTS)
     ------------------------------------------------------------------------ */
  function buildModal() {
    let m = document.getElementById('v31-modal');
    if (m) return m;
    m = document.createElement('div');
    m.id = 'v31-modal';
    m.innerHTML = `
      <div class="v31-shell" role="dialog" aria-label="V31 調度挑戰：快慢車待避準點、季節天氣與世界盛事">
        <div class="v31-topbar">
          <div class="v31-tabs">
            <button type="button" class="v31-tab active" data-v31tab="punctuality">⏱️ 待避準點與票價</button>
            <button type="button" class="v31-tab" data-v31tab="weather">🌦️ 季節天氣調度</button>
            <button type="button" class="v31-tab" data-v31tab="events">🏆 世界盛事挑戰</button>
          </div>
          <button type="button" class="v22-close-btn" id="v31-close" title="關閉">✕</button>
        </div>
        <div class="v31-body" id="v31-body"></div>
      </div>`;
    document.body.appendChild(m);
    m.addEventListener('click', e => { if (e.target === m) m.classList.remove('open'); });
    m.querySelector('#v31-close').addEventListener('click', () => m.classList.remove('open'));
    m.querySelectorAll('[data-v31tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        activeTab = btn.getAttribute('data-v31tab');
        updateTabs();
        renderBody();
      });
    });
    window.addEventListener('keydown', e => { if (e.key === 'Escape') m.classList.remove('open'); });
    return m;
  }

  function updateTabs() {
    document.querySelectorAll('#v31-modal [data-v31tab]').forEach(b => {
      b.classList.toggle('active', b.getAttribute('data-v31tab') === activeTab);
    });
  }

  function renderBody() {
    const body = document.getElementById('v31-body');
    if (!body) return;
    const st = getGame();
    const punc = analyzePunctuality(st);

    if (activeTab === 'punctuality') {
      const fares = [
        { id: 'commuter', title: '🚇 通勤薄利模式', desc: '票價親民吸引大量日常通勤客流，社群好評率上升，但尖峰時段待避壓力較高。' },
        { id: 'balanced', title: '⚖️ 黃金平衡模式（預設）', desc: '兼顧商務準點與觀光客群，適合大多數歐亞幹線長期穩健擴張。' },
        { id: 'luxury', title: '🥂 商務頭等尊榮模式', desc: '主打高單價頭等艙與靜音準點（準點率 +0.6%），吸引商務客與旅遊 KOL 打卡。' }
      ];
      body.innerHTML = `
        <div class="v31-banner">
          <div>
            <div style="font-size:17px;font-weight:800;color:#f8fafc;">⏱️ 快慢車待避越行與全網準點率中心</div>
            <div style="font-size:12px;color:#cbd5e1;margin-top:3px;">多條交路交會的車站若缺少待避線（Siding），容易發生「慢車擋快車」拖累準點率。補建待避線即可邁向瑞士鐘錶級準點！</div>
          </div>
          <div style="font-size:13px;font-weight:800;color:#6ee7b7;background:rgba(15,23,42,0.7);padding:6px 14px;border-radius:999px;border:1px solid rgba(52,211,153,0.4);">
            ${punc.grade} · ${punc.score}%
          </div>
        </div>

        <div class="v31-kpi-grid">
          <div class="v31-kpi"><div class="v31-kpi-lbl">全網即時準點率</div><div class="v31-kpi-val" style="color:${punc.score >= 95 ? '#34d399' : '#fbbf24'};">${punc.score}%</div></div>
          <div class="v31-kpi"><div class="v31-kpi-lbl">已建待避線車站</div><div class="v31-kpi-val">${punc.sidingCount} 座</div></div>
          <div class="v31-kpi"><div class="v31-kpi-lbl">四線／磁浮高速段</div><div class="v31-kpi-val">${punc.quadOrMaglev} 段</div></div>
          <div class="v31-kpi"><div class="v31-kpi-lbl">快慢車瓶頸樞紐</div><div class="v31-kpi-val" style="color:${punc.bottlenecks.length ? '#f87171' : '#34d399'};">${punc.bottlenecks.length} 處</div></div>
        </div>

        <div class="v31-card">
          <div style="font-size:14px;font-weight:800;color:#f8fafc;">🔧 瓶頸車站診斷與一鍵加裝待避線（$320M / 站）</div>
          ${punc.bottlenecks.length === 0
            ? `<div style="font-size:12.5px;color:#6ee7b7;">✅ 太棒了！目前全網所有多線交會樞紐均無待避瓶頸，快慢車越行流暢。</div>`
            : `<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:4px;">
                ${punc.bottlenecks.map(b => `
                  <button type="button" class="v31-btn primary" data-v31-siding="${escHtml(b.id)}">
                    🔧 ${escHtml(b.name)}（${b.linesServing}線交會）加裝待避線 -$320M
                  </button>
                `).join('')}
              </div>`
          }
        </div>

        <div>
          <div style="font-size:13.5px;font-weight:800;color:#f8fafc;margin-bottom:8px;">💼 全網票價與客群定位策略</div>
          <div class="v31-fare-row">
            ${fares.map(f => `
              <button type="button" class="v31-fare-opt${v31.farePolicy === f.id ? ' active' : ''}" data-v31-fare="${f.id}">
                <div style="font-size:13.5px;font-weight:800;color:#f8fafc;">${f.title}</div>
                <div style="font-size:11.5px;color:#cbd5e1;margin-top:4px;line-height:1.45;">${f.desc}</div>
              </button>
            `).join('')}
          </div>
        </div>`;

      body.querySelectorAll('[data-v31-siding]').forEach(btn => {
        btn.addEventListener('click', () => {
          const cid = btn.getAttribute('data-v31-siding');
          const city = (st.cities || []).find(c => c.id === cid);
          if (!city || city.hasSiding) return;
          if (st.mode === 'career' && typeof st.cash === 'number' && st.cash < 320) {
            if (window.V30_IMMERSION && window.V30_IMMERSION.playChime) {
              window.V30_IMMERSION.playChime('hk', '⚠️ 資金不足 $320M，無法於該站加裝待避線。');
            }
            return;
          }
          addCash(-320);
          city.hasSiding = true;
          pushLog(`於「${city.name}」完成待避線改造，全網越行效率上升！`);
          if (window.V30_IMMERSION && window.V30_IMMERSION.playChime) {
            window.V30_IMMERSION.playChime('sbb', `🔧 「${city.name}」待避線啟用！快慢車越行暢通無阻。`);
          }
          renderBody();
        });
      });

      body.querySelectorAll('[data-v31-fare]').forEach(btn => {
        btn.addEventListener('click', () => {
          v31.farePolicy = btn.getAttribute('data-v31-fare');
          saveState();
          pushLog(`全網票價策略切換為「${v31.farePolicy}」`);
          renderBody();
        });
      });
    } else if (activeTab === 'weather') {
      const season = getSeasonForMonth(Number(st.month || 3));
      const scen = WEATHER_SCENARIOS[season];
      const seasonKey = `${st.year || 2008}_${season}`;
      const resolved = !!v31.resolvedWeatherKeys[seasonKey];

      body.innerHTML = `
        <div class="v31-banner" style="background:linear-gradient(135deg,rgba(30,58,138,0.85),rgba(15,23,42,0.92));border-color:rgba(56,189,248,0.35);">
          <div>
            <div style="font-size:17px;font-weight:800;color:#f8fafc;">${scen.seasonLabel} · ${st.year || 2008}年${st.month || 3}月</div>
            <div style="font-size:12px;color:#cbd5e1;margin-top:3px;">每個季節均會觸發真實極端天氣與節日調度事件，選擇應對方案即可即時結算營運成效。</div>
          </div>
          <div style="font-size:12px;font-weight:700;color:${resolved ? '#6ee7b7' : '#fcd34d'};">
            ${resolved ? '✅ 本季調度已完成' : '⚡ 等待調度指令'}
          </div>
        </div>

        <div class="v31-card">
          <div style="font-size:16px;font-weight:800;color:#fde68a;">${escHtml(scen.title)}</div>
          <div style="font-size:13px;color:#e2e8f0;line-height:1.6;">${escHtml(scen.desc)}</div>
          <div style="display:flex;flex-direction:column;gap:8px;margin-top:6px;">
            ${scen.choices.map(ch => `
              <button type="button" class="v31-btn${resolved ? '' : ' primary'}" data-v31-wch="${ch.id}" ${resolved ? 'disabled' : ''} style="text-align:left;padding:10px 14px;">
                <div style="font-size:13px;font-weight:800;">${escHtml(ch.label)}</div>
                <div style="font-size:11.5px;opacity:0.86;margin-top:2px;">${escHtml(ch.note)}</div>
              </button>
            `).join('')}
          </div>
        </div>

        <div class="v31-card">
          <div style="font-size:13.5px;font-weight:800;color:#7dd3fc;">📋 近期調度紀事紀錄</div>
          ${v31.opsLog.length === 0
            ? `<div style="font-size:12px;color:#94a3b8;">尚無調度紀錄，選擇上方本季天氣方案即可留下記錄。</div>`
            : v31.opsLog.map(l => `<div style="font-size:12px;color:#cbd5e1;border-bottom:1px solid rgba(148,163,184,0.12);padding:4px 0;">• ${escHtml(l)}</div>`).join('')
          }
        </div>`;

      body.querySelectorAll('[data-v31-wch]').forEach(btn => {
        btn.addEventListener('click', () => {
          if (v31.resolvedWeatherKeys[seasonKey]) return;
          const ch = scen.choices.find(x => x.id === btn.getAttribute('data-v31-wch'));
          if (!ch) return;
          v31.resolvedWeatherKeys[seasonKey] = ch.id;
          addCash(ch.deltaCash);
          pushLog(`[${scen.seasonLabel}] ${ch.note} (${ch.deltaCash >= 0 ? '+' : ''}$${ch.deltaCash}M)`);
          saveState();
          if (window.V30_IMMERSION && window.V30_IMMERSION.playChime) {
            window.V30_IMMERSION.playChime('sncf', `🌦️ 調度執行完成：${ch.note}`);
          }
          renderBody();
        });
      });
    } else if (activeTab === 'events') {
      const events = evaluateMegaEvents(st, punc);
      const claimedCnt = events.filter(e => v31.claimedEvents[e.id]).length;
      body.innerHTML = `
        <div class="v31-banner">
          <div>
            <div style="font-size:17px;font-weight:800;color:#f8fafc;">🏆 世界盛事限時挑戰與帝國勳章</div>
            <div style="font-size:12px;color:#cbd5e1;margin-top:3px;">完成各項中後期策略目標即可領取巨額政府補貼與永久鐵道勳章。</div>
          </div>
          <div style="font-size:12.5px;font-weight:800;color:#fde68a;">已獲得 ${claimedCnt} / ${events.length} 枚勳章</div>
        </div>
        <div class="v31-grid">
          ${events.map(ev => {
            const done = !!v31.claimedEvents[ev.id];
            const ready = !done && ev.cur >= ev.target;
            const pct = Math.min(100, Math.round((ev.cur / Math.max(1, ev.target)) * 100));
            return `
              <article class="v31-card${ready ? ' ready' : ''}${done ? ' done' : ''}">
                <div style="font-size:11.5px;font-weight:800;color:#38bdf8;">${escHtml(ev.badge)}</div>
                <div style="font-size:14.5px;font-weight:800;color:#f8fafc;">${escHtml(ev.title)}</div>
                <div style="font-size:12px;color:#cbd5e1;line-height:1.5;">${escHtml(ev.desc)}</div>
                <div style="display:flex;justify-content:space-between;font-size:11.5px;color:#94a3b8;">
                  <span>進度</span><strong>${ev.cur} / ${ev.target} ${ev.unit} (${pct}%)</strong>
                </div>
                <div class="v31-prog-bar"><span style="width:${pct}%"></span></div>
                <div style="margin-top:auto;padding-top:6px;display:flex;justify-content:space-between;align-items:center;">
                  <span style="font-size:12px;font-weight:800;color:#6ee7b7;">獎勵 +$${ev.reward}M</span>
                  ${done
                    ? `<button type="button" class="v31-btn" disabled>✅ 已獲勳章</button>`
                    : ready
                      ? `<button type="button" class="v31-btn primary" data-v31-claim="${ev.id}">🎁 領獎與授勳</button>`
                      : `<button type="button" class="v31-btn" disabled>進行中…</button>`
                  }
                </div>
              </article>`;
          }).join('')}
        </div>`;

      body.querySelectorAll('[data-v31-claim]').forEach(btn => {
        btn.addEventListener('click', () => {
          const id = btn.getAttribute('data-v31-claim');
          const ev = events.find(x => x.id === id);
          if (!ev || v31.claimedEvents[id]) return;
          v31.claimedEvents[id] = true;
          addCash(ev.reward);
          pushLog(`達成世界盛事「${ev.title}」，獲授 ${ev.badge}（+$${ev.reward}M）！`);
          saveState();
          if (window.V30_IMMERSION && window.V30_IMMERSION.playChime) {
            window.V30_IMMERSION.playChime('maglev', `🏆 達成盛事挑戰《${ev.title}》！獲授「${ev.badge}」及 +$${ev.reward}M！`);
          }
          renderBody();
        });
      });
    }
  }

  function openOpsModal(tab = 'punctuality') {
    const m = buildModal();
    activeTab = tab;
    updateTabs();
    renderBody();
    m.classList.add('open');
  }

  /* ------------------------------------------------------------------------
     5. NON-BLOCKING SEASONAL WEATHER TOAST + DOCK ENTRY PILL
     ------------------------------------------------------------------------ */
  let wToastTimer = null;
  function showWeatherToast(scen) {
    let el = document.getElementById('v31-weather-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'v31-weather-toast';
      document.body.appendChild(el);
    }
    el.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
        <span style="font-size:11px;font-weight:800;color:#7dd3fc;">${escHtml(scen.seasonLabel)}</span>
        <button type="button" id="v31-wt-x" style="background:none;border:none;color:#94a3b8;cursor:pointer;">✕</button>
      </div>
      <div style="font-size:13.5px;font-weight:800;color:#f8fafc;">${escHtml(scen.title)}</div>
      <div style="font-size:11.5px;color:#cbd5e1;margin:4px 0 8px;line-height:1.45;">${escHtml(scen.desc)}</div>
      <button type="button" class="v31-btn primary" id="v31-wt-open" style="width:100%;">🎯 立即選擇調度方案</button>`;
    el.querySelector('#v31-wt-x').addEventListener('click', () => el.classList.remove('show'));
    el.querySelector('#v31-wt-open').addEventListener('click', () => {
      el.classList.remove('show');
      openOpsModal('weather');
    });
    el.classList.add('show');
    if (wToastTimer) clearTimeout(wToastTimer);
    wToastTimer = setTimeout(() => el.classList.remove('show'), 9000);
  }

  function mountDockButton() {
    const rightSlot = document.getElementById('v25-dock-right');
    if (!rightSlot || document.getElementById('v31-quick-ops')) return;
    const btn = document.createElement('button');
    btn.id = 'v31-quick-ops';
    btn.type = 'button';
    btn.className = 'v25-dock-pill';
    btn.style.background = 'linear-gradient(135deg, rgba(5,150,105,0.32), rgba(15,23,42,0.92))';
    btn.style.borderColor = 'rgba(52,211,153,0.5)';
    btn.style.color = '#6ee7b7';
    btn.textContent = '🎯 調度挑戰';
    btn.title = '打開 V31 快慢車待避準點儀表、季節天氣調度與世界盛事挑戰';
    btn.addEventListener('click', () => openOpsModal('punctuality'));
    rightSlot.prepend(btn);
  }

  function tickV31() {
    mountDockButton();
    const st = getGame();
    const season = getSeasonForMonth(Number(st.month || 3));
    const key = `${st.year || 2008}_${season}`;
    if (v31.lastSeasonKey && v31.lastSeasonKey !== key && !v31.resolvedWeatherKeys[key]) {
      showWeatherToast(WEATHER_SCENARIOS[season]);
    }
    v31.lastSeasonKey = key;
  }

  window.V31_OPS = {
    open: openOpsModal,
    getStats: () => {
      const st = getGame();
      const punc = analyzePunctuality(st);
      return {
        punctuality: punc.score,
        grade: punc.grade,
        bottlenecks: punc.bottlenecks.length,
        farePolicy: v31.farePolicy,
        claimedEvents: Object.keys(v31.claimedEvents).length,
        totalEvents: 6
      };
    }
  };

  setTimeout(tickV31, 1600);
  setInterval(tickV31, 4500);
})();
