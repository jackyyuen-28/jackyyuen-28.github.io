/* ==========================================================================
   V30 Immersion & Zero-RAM Pure-Text Annual Gimmicks
   1. Multilingual Station PA Melodies (Pure WebAudio, 0 Audio Files)
   2. Commemorative Foil Boarding Pass Printer + Hole-Punch + PNG Export
   3. Cabin Cinema Landmark Photo-Snap Easter Egg
   4. 2008-2050 Annual Pure-Text Chronicle, Lost & Found & Railfan Trivia
   assets/v30_immersion_gimmicks.js
   ========================================================================== */
(function () {
  if (window.__V30_IMMERSION_LOADED) return;
  window.__V30_IMMERSION_LOADED = true;

  const STORAGE_TICKETS = 'orbit_v30_tickets_v1';
  const STORAGE_SNAPS = 'orbit_v30_snaps_v1';
  const STORAGE_CHRON = 'orbit_v30_chron_seen_v1';

  function loadJson(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key) || 'null') || fallback; } catch (e) { return fallback; }
  }
  function saveJson(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {}
  }
  function escHtml(s) {
    return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  const stateV30 = {
    tickets: loadJson(STORAGE_TICKETS, []),
    snaps: loadJson(STORAGE_SNAPS, []),
    seenYears: loadJson(STORAGE_CHRON, {}),
    activeTab: 'tickets',
    lastKnownLineCount: -1,
    lastKnownYear: -1
  };

  /* ------------------------------------------------------------------------
     1. PURE WEBAUDIO STATION MELODIES & MULTILINGUAL PA TICKER
     ------------------------------------------------------------------------ */
  const CHIMES = [
    {
      id: 'jr',
      flag: '🇯🇵',
      name: 'JR 新幹線發車旋律',
      sub: '東京／京都／札幌月台清脆電子鐘',
      pa: 'まもなく新幹線が発車いたします。閉まるドアにご注意ください。｜新幹線即將開出，請留意車門。',
      notes: [[523.25, 0, 0.14], [659.25, 0.14, 0.14], [783.99, 0.28, 0.14], [1046.5, 0.42, 0.34]],
      wave: 'triangle'
    },
    {
      id: 'sncf',
      flag: '🇫🇷',
      name: '法鐵 SNCF 經典四音符',
      sub: '巴黎里昂站標誌性 Do-Sol-La-Mi 電鈴',
      pa: 'Mesdames et Messieurs, le TGV à grande vitesse va partir.｜各位旅客，高速列車即將啟程。',
      notes: [[523.25, 0, 0.22], [392.0, 0.24, 0.22], [440.0, 0.48, 0.22], [329.63, 0.72, 0.42]],
      wave: 'sine'
    },
    {
      id: 'hk',
      flag: '🇭🇰',
      name: '西九龍三語進站提示音',
      sub: '粵語・普通話・英語高鐵月台播報',
      pa: '各位乘客，列車即將開出，請小心月台空隙。Please mind the platform gap.',
      notes: [[587.33, 0, 0.18], [880.0, 0.2, 0.38]],
      wave: 'sine'
    },
    {
      id: 'sbb',
      flag: '🇨🇭',
      name: '瑞士 SBB 鐘錶準點提示',
      sub: '蘇黎世 HB 德／法／意三語清澈三連音',
      pa: 'Bitte einsteigen, Türen schließen.｜列車將準點發車，請盡快登車。',
      notes: [[440.0, 0, 0.16], [554.37, 0.18, 0.16], [659.25, 0.36, 0.34]],
      wave: 'triangle'
    },
    {
      id: 'maglev',
      flag: '🚀',
      name: '超導磁浮／真空艙和鳴',
      sub: '2035 未來總站低頻磁吸啟動音效',
      pa: 'Maglev superconducting lock engaged. Target cruise: 600–1,200 km/h.｜超導磁浮鎖定完成，即將加速。',
      notes: [[220.0, 0, 0.25], [329.63, 0.15, 0.28], [440.0, 0.32, 0.32], [659.25, 0.48, 0.45]],
      wave: 'sine'
    }
  ];

  let audioCtx = null;
  function isMuted() {
    const btn = document.getElementById('btn-mute');
    return !!(btn && (btn.textContent || '').includes('🔇'));
  }

  function playStationChime(chimeId, customPaText) {
    const chime = CHIMES.find(c => c.id === chimeId) || CHIMES[0];
    showPaTicker(`${chime.flag} ${chime.name}`, customPaText || chime.pa);

    if (isMuted()) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const now = audioCtx.currentTime;
      chime.notes.forEach(([freq, delay, dur]) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = chime.wave || 'sine';
        osc.frequency.setValueAtTime(freq, now + delay);
        gain.gain.setValueAtTime(0.0001, now + delay);
        gain.gain.exponentialRampToValueAtTime(0.11, now + delay + 0.025);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + delay + dur);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now + delay);
        osc.stop(now + delay + dur + 0.03);
      });
    } catch (e) {}
  }

  let paTimer = null;
  function showPaTicker(badge, text) {
    let el = document.getElementById('v30-pa-ticker');
    if (!el) {
      el = document.createElement('div');
      el.id = 'v30-pa-ticker';
      el.innerHTML = `<span class="v30-pa-badge" id="v30-pa-b"></span><span id="v30-pa-t"></span>`;
      document.body.appendChild(el);
    }
    el.querySelector('#v30-pa-b').textContent = badge;
    el.querySelector('#v30-pa-t').textContent = text;
    el.classList.add('show');
    if (paTimer) clearTimeout(paTimer);
    paTimer = setTimeout(() => el.classList.remove('show'), 4200);
  }

  function inferChimeForMap(mapId, isMaglev) {
    if (isMaglev) return 'maglev';
    if (mapId === 'jp') return 'jr';
    if (mapId === 'eu') return 'sncf';
    return 'hk';
  }

  /* ------------------------------------------------------------------------
     2. PURE-TEXT ANNUAL CHRONICLE & GIMMICK TIMELINE (2008–2050, ZERO RAM!)
     ------------------------------------------------------------------------ */
  const ANNUAL_CHRONICLES = [
    { year: 2008, cat: 'headline', tag: '🗞️ 2008 創刊號外', title: '高鐵黎明：東亞與歐陸步入 300 km/h 時代', text: '京津城際通車、歐陸高速網串聯加速。媒體評論：「從今天起，城市之間的距離不再用公里算，而是用一杯咖啡的時間來算。」', bonus: 20 },
    { year: 2009, cat: 'lost', tag: '🧳 2009 失物招領趣聞', title: '月台便當盒裡的一張手繪路線圖', text: '有鐵道迷在終點站遺下筆記本，畫滿你設計的高鐵時刻表與車次編號。站務員掃描存檔後送回本人，他在論壇寫下長文大讚貴司服務！', bonus: 15 },
    { year: 2010, cat: 'headline', tag: '🗞️ 2010 年度紀事', title: '雙層高鐵與商務靜音車廂掀起辦公革命', text: '愈來愈多跨城商務客放棄短途航班，改在寬敞高鐵餐桌打開筆電；航空公司開始在財報中點名「高速鐵路競爭壓力」。', bonus: 25 },
    { year: 2011, cat: 'trivia', tag: '✨ 2011 鐵道冷知識', title: '智慧手機 QR Code 閘機全面試點', text: '「嗶一聲」0.3 秒刷碼入閘成為新日常，不過依然有不少老派旅人堅持在服務台索取紙本車票留作旅行書籤。', bonus: 15 },
    { year: 2012, cat: 'lost', tag: '🧳 2012 車廂溫情時刻', title: '忘記帶走的京都抹茶大福緊急接力', text: '有乘客落車時遺下剛買的限定抹茶大福，車長用保冷袋妥善保管並交由下一班特快免費送回，相關貼文在社群狂吸 3 萬讚！', bonus: 20 },
    { year: 2013, cat: 'headline', tag: '🗞️ 2013 年度紀事', title: '車站美食經濟爆發：駅弁成為獨立旅遊景點', text: '旅遊雜誌選出「十大為了吃一口便當而專程搭車的車站」，沿線開發特色餐飲的樞紐站轉乘客流顯著攀升。', bonus: 25 },
    { year: 2014, cat: 'trivia', tag: '🎂 2014 歷史里程碑', title: '世界高速鐵路誕生 50 週年紀念', text: '自 1964 年東海道新幹線通車半世紀以來，全球高鐵網總客運量已突破百億人次，零重大事故紀錄被譽為工程奇蹟。', bonus: 30 },
    { year: 2015, cat: 'lost', tag: '🎻 2015 車廂奇遇', title: '暴雪臨停期間的餐車即興巴哈獨奏', text: '一位大提琴手在雪山段待避期間於餐車拉奏無伴奏組曲，全車乘客靜靜聽完並自發鼓掌，成為當年最溫暖的鐵道短片。', bonus: 20 },
    { year: 2016, cat: 'headline', tag: '🗞️ 2016 年度紀事', title: '夜間高鐵臥鋪復興：睡一覺直達市中心', text: '年輕旅人掀起「夕發朝至」慢活熱潮，省去機場安檢與接駁車折騰，一睜眼就置身另一座首都的咖啡香氣之中。', bonus: 30 },
    { year: 2017, cat: 'trivia', tag: '✨ 2017 鐵道冷知識', title: '「追車拍大景」攝影地圖爆紅', text: '各地跨海大橋與雪山高架旁出現大批「撮り鉄」攝影愛好者，黃金時刻捕捉流線車頭掠過雲海成為 IG 熱門標籤。', bonus: 20 },
    { year: 2018, cat: 'headline', tag: '🗞️ 2018 年度紀事', title: '跨境一地兩檢與直通高鐵重塑生活圈', text: '跨區通關時間壓縮至十數分鐘內，「早上飲早茶、中午開跨城會議、晚上看音樂劇」成為真實可行的單日行程。', bonus: 35 },
    { year: 2019, cat: 'lost', tag: '🧳 2019 失物招領趣聞', title: '來自 1988 年的舊火車懷錶', text: '清潔員在頭等艙縫隙拾獲一只刻有年份的機械懷錶，失主是退休老火車司機——他含淚笑說：「你們現在的速度，是我當年想都不敢想的。」', bonus: 25 },
    { year: 2020, cat: 'headline', tag: '🗞️ 2020 時代考驗', title: '無接觸智慧檢票與醫療級車廂換氣系統上線', text: '全車隊升級每 3 分鐘全車廂換氣一次的高效濾網，加上冷鏈高鐵快運專列支援民生物資，展現軌道運輸的強大韌性。', bonus: 40 },
    { year: 2022, cat: 'trivia', tag: '🌿 2022 綠色趨勢', title: '歐洲與亞洲興起「棄飛改鐵」減碳浪潮', text: '多國企業差旅政策明文規定：4 小時內可達的城市優先搭乘高鐵，你的高速軌道成為減碳經濟最大受惠者。', bonus: 35 },
    { year: 2024, cat: 'headline', tag: '🗞️ 2024 技術突破', title: '400–450 km/h 世代測試車創下新能耗紀錄', text: '碳纖維車體與永磁同步牽引技術成熟，列車提速的同時能耗反降 15%，車廂噪音低至圖書館等級。', bonus: 45 },
    { year: 2026, cat: 'lost', tag: '📱 2026 社群熱話', title: '「鐵道印章簿」引發全國蓋章打卡熱潮', text: '各大樞紐站特別推出的限量紀念印章在 Threads 與 IG 瘋傳，不少旅客為了集齊 12 站印章專程購買週遊券！', bonus: 35 },
    { year: 2028, cat: 'headline', tag: '🗞️ 2028 未來紀元', title: 'AI 毫秒級動態運行圖與超導磁浮商轉', text: '無接觸超導磁浮正式投入高密度城際幹線，傳統輪軌磨耗大幅下降，準點率邁向 99.5% 鐘錶級境界。', bonus: 60 },
    { year: 2030, cat: 'trivia', tag: '✨ 2030 未來冷知識', title: '太靜音反而睡不著？「懷舊叩隆聲」頻道上線', text: '因磁浮車廂過於安靜，公司順應旅客許願在耳機系統加入「模擬舊式鐵軌叩隆叩隆節奏」助眠白噪音，意外成為最受歡迎功能！', bonus: 40 },
    { year: 2033, cat: 'headline', tag: '🗞️ 2033 洲際突破', title: '新絲綢之路歐亞超高速大動脈全線貫通', text: '橫越沙漠、高山與草原的太陽能遮陽高架軌道把東亞與歐洲緊密相連，百年歐亞陸橋夢想終於化為每日班次。', bonus: 80 },
    { year: 2035, cat: 'headline', tag: '🚀 2035 超迴路元年', title: 'Hyperloop 1200 低真空管道開啟近音速陸運', text: '時速 1,200 公里的零壓膠囊正式載客，跨洲商務會議不再需要忍受 12 小時機艙時差，航空業迎來史上最大轉型。', bonus: 100 },
    { year: 2040, cat: 'trivia', tag: '🌐 2040 黃金年代', title: '「早餐東京、午餐中亞、晚餐巴黎」成為日常', text: '聯合國交通年報稱你的全球高速軌道網為「二十一世紀最優雅的人類工程傑作」，鐵道博物館迎來第千萬名訪客。', bonus: 120 }
  ];

  function getGameSnapshot() {
    let st = null;
    try {
      if (typeof window.getEurasiaState === 'function') st = window.getEurasiaState();
      else if (window.__RAIL_API && typeof window.__RAIL_API.getState === 'function') st = window.__RAIL_API.getState();
    } catch (e) {}
    return st || { year: 2008, month: 3, mapId: 'cn', lines: [], cities: [], trains: [] };
  }

  function awardCash(amountM) {
    try {
      if (window.__RAIL_API && typeof window.__RAIL_API.addCash === 'function') {
        window.__RAIL_API.addCash(amountM);
        return;
      }
      const st = getGameSnapshot();
      if (st && typeof st.cash === 'number') st.cash += amountM;
    } catch (e) {}
  }

  let chronToastTimer = null;
  function showChronicleToast(item) {
    let el = document.getElementById('v30-chronicle-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'v30-chronicle-toast';
      document.body.appendChild(el);
    }
    el.innerHTML = `
      <div class="v30-ct-head">
        <span class="v30-ct-tag">${escHtml(item.tag)}</span>
        <button type="button" class="v30-ct-close" id="v30-ct-x" title="關閉">✕</button>
      </div>
      <div class="v30-ct-title">${escHtml(item.title)}</div>
      <div class="v30-ct-body">${escHtml(item.text)}</div>
      <div class="v30-ct-foot">
        <span style="font-size:11px;color:#6ee7b7;font-weight:700;">🎁 時代話題紅利 +$${item.bonus}M</span>
        <button type="button" class="v30-ct-btn" id="v30-ct-open">📖 查看編年史</button>
      </div>`;
    el.querySelector('#v30-ct-x').addEventListener('click', () => el.classList.remove('show'));
    el.querySelector('#v30-ct-open').addEventListener('click', () => {
      el.classList.remove('show');
      openPassportModal('chronicle');
    });
    el.classList.add('show');
    if (chronToastTimer) clearTimeout(chronToastTimer);
    chronToastTimer = setTimeout(() => el.classList.remove('show'), 8500);
  }

  function checkAnnualChronicle(st) {
    const yr = Number(st.year || 2008);
    if (yr === stateV30.lastKnownYear) return;
    stateV30.lastKnownYear = yr;

    // Trigger matching year chronicle once
    const match = ANNUAL_CHRONICLES.find(c => c.year === yr);
    if (match && !stateV30.seenYears[yr]) {
      stateV30.seenYears[yr] = true;
      saveJson(STORAGE_CHRON, stateV30.seenYears);
      awardCash(match.bonus);
      showChronicleToast(match);
    }
  }

  /* ------------------------------------------------------------------------
     3. COMMEMORATIVE FOIL BOARDING PASS PRINTER + PNG EXPORT
     ------------------------------------------------------------------------ */
  function generateSeatCode() {
    const car = String(1 + Math.floor(Math.random() * 12)).padStart(2, '0');
    const row = String(1 + Math.floor(Math.random() * 16)).padStart(2, '0');
    const col = ['A（靠窗）', 'D（走廊）', 'F（富士／景觀側）'][Math.floor(Math.random() * 3)];
    return `${car}車 ${row}${col}`;
  }

  function mintCommemorativeTicket(opts = {}) {
    const st = getGameSnapshot();
    const lines = st.lines || [];
    const cities = st.cities || [];
    const line = opts.line || lines[lines.length - 1];

    let fromName = opts.fromName || '香港西九龍';
    let toName = opts.toName || '東京丸之內';
    let trainNo = opts.trainNo || `ORBIT-${100 + Math.floor(Math.random() * 890)}`;
    let lineName = opts.lineName || '歐亞旗艦首航紀念特快';
    let isMaglev = false;

    if (line && Array.isArray(line.stops) && line.stops.length >= 2) {
      const cA = cities.find(c => c.id === line.stops[0]);
      const cB = cities.find(c => c.id === line.stops[line.stops.length - 1]);
      if (cA) fromName = cA.name;
      if (cB) toName = cB.name;
      lineName = line.name || lineName;
      isMaglev = /maglev|l0|cr600|hyper|tflight/i.test(String(line.stockId || ''));
      const prefix = isMaglev ? 'M' : st.mapId === 'jp' ? 'NOZOMI ' : st.mapId === 'eu' ? 'TGV ' : 'G';
      trainNo = `${prefix}${101 + (lines.length * 17) % 880}`;
    }

    const ticket = {
      id: 'tk_' + Date.now() + '_' + Math.floor(Math.random() * 999),
      trainNo,
      lineName,
      fromName,
      toName,
      year: st.year || 2008,
      month: st.month || 3,
      seat: generateSeatCode(),
      cabin: isMaglev ? '超導磁浮頭等全景艙' : '商務特等景觀席',
      punched: false
    };

    stateV30.tickets.unshift(ticket);
    if (stateV30.tickets.length > 24) stateV30.tickets.length = 24;
    saveJson(STORAGE_TICKETS, stateV30.tickets);

    playStationChime(
      inferChimeForMap(st.mapId, isMaglev),
      `🎫 首航紀念車票已出票：${ticket.trainNo}（${ticket.fromName} → ${ticket.toName}）· ${ticket.seat}`
    );
    return ticket;
  }

  function downloadTicketPng(tk) {
    const cv = document.createElement('canvas');
    cv.width = 960;
    cv.height = 420;
    const ctx = cv.getContext('2d');

    // Warm gold foil card background
    const g = ctx.createLinearGradient(0, 0, 960, 420);
    g.addColorStop(0, '#fffbeb');
    g.addColorStop(0.55, '#fef3c7');
    g.addColorStop(1, '#fde68a');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 960, 420);

    // Outer double border
    ctx.strokeStyle = '#b45309';
    ctx.lineWidth = 6;
    ctx.strokeRect(18, 18, 924, 384);
    ctx.strokeStyle = 'rgba(180,83,9,0.4)';
    ctx.lineWidth = 2;
    ctx.strokeRect(30, 30, 900, 360);

    // Header
    ctx.fillStyle = '#92400e';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText('ORBIT EURASIA HIGH-SPEED RAIL · 首航紀念乘車券', 52, 74);
    ctx.textAlign = 'right';
    ctx.fillText(`${tk.year}年${tk.month}月 · ${tk.trainNo}`, 908, 74);
    ctx.textAlign = 'left';

    // Dashed divider
    ctx.setLineDash([8, 6]);
    ctx.beginPath(); ctx.moveTo(52, 96); ctx.lineTo(908, 96); ctx.stroke();
    ctx.setLineDash([]);

    // Route
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 46px sans-serif';
    ctx.fillText(`${tk.fromName}  →  ${tk.toName}`, 52, 185);

    ctx.fillStyle = '#334155';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText(`路線：${tk.lineName}`, 52, 232);

    // Metadata box
    ctx.fillStyle = 'rgba(255,255,255,0.72)';
    ctx.fillRect(52, 260, 856, 98);
    ctx.fillStyle = '#78350f';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText('艙等', 74, 292);
    ctx.fillText('座位編號', 360, 292);
    ctx.fillText('檢票狀態', 680, 292);

    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText(tk.cabin, 74, 330);
    ctx.fillText(tk.seat, 360, 330);
    ctx.fillStyle = tk.punched ? '#dc2626' : '#059669';
    ctx.fillText(tk.punched ? '✂️ 已剪票入閘' : '✨ 全新珍藏未剪票', 680, 330);

    // Trigger browser download
    const a = document.createElement('a');
    a.download = `ORBIT_Ticket_${tk.trainNo.replace(/\s+/g, '_')}.png`;
    a.href = cv.toDataURL('image/png');
    a.click();
  }

  /* ------------------------------------------------------------------------
     4. CABIN CINEMA LANDMARK PHOTO-SNAP EASTER EGG
     ------------------------------------------------------------------------ */
  const SNAP_CAPTIONS = [
    { loc: '富士山南麓高架段', gear: 'f/2.8 · 1/1250s · ISO 100', quote: '剛好避開電線桿，把雪頂富士山與車窗咖啡杯收進同一格構圖！' },
    { loc: '阿爾卑斯聖哥達雪谷', gear: 'f/4.0 · 1/1000s · ISO 200', quote: '列車剛衝出 57 公里長隧道，整片陽光灑在冰川山谷的瞬間太震撼了。' },
    { loc: '維多利亞港海濱跨海段', gear: 'f/2.0 · 1/640s · ISO 400', quote: '黃昏藍調時刻掠過海面，遠方摩天樓的燈火像星河一樣倒映在窗玻璃上。' },
    { loc: '新絲綢之路金色沙海走廊', gear: 'f/5.6 · 1/2000s · ISO 100', quote: '時速 600 公里滑過夕陽沙丘，竟然連桌上的熱茶水面都幾乎沒有波紋！' },
    { loc: '未來霓虹海灣磁浮大橋', gear: 'f/1.8 · 1/500s · ISO 800', quote: '窗外流光拉成一條條賽博光軌，這就是 2035 年陸地飛行的浪漫。' }
  ];

  function triggerCabinLandmarkSnap() {
    // Shutter flash
    let flash = document.getElementById('v30-shutter-flash');
    if (!flash) {
      flash = document.createElement('div');
      flash.id = 'v30-shutter-flash';
      document.body.appendChild(flash);
    }
    flash.classList.add('flash');
    setTimeout(() => flash.classList.remove('flash'), 180);

    const st = getGameSnapshot();
    const pick = SNAP_CAPTIONS[Math.floor(Math.random() * SNAP_CAPTIONS.length)];
    const snap = {
      id: 'snap_' + Date.now(),
      year: st.year || 2008,
      month: st.month || 3,
      loc: pick.loc,
      gear: pick.gear,
      quote: pick.quote
    };
    stateV30.snaps.unshift(snap);
    if (stateV30.snaps.length > 20) stateV30.snaps.length = 20;
    saveJson(STORAGE_SNAPS, stateV30.snaps);
    awardCash(15);

    playStationChime('jr', `📸 車窗抓拍成功：《${snap.loc}》（${snap.gear}）· 獲旅遊宣傳紅利 +$15M！`);
  }

  function injectCabinCinemaControls() {
    const cinema = document.getElementById('v22-cinema-modal');
    if (!cinema || cinema.querySelector('#v30-cabin-snap-btn')) return;
    const bar = cinema.querySelector('#v22-open-gallery-from-cinema')?.parentElement;
    if (!bar) return;

    const btnSnap = document.createElement('button');
    btnSnap.id = 'v30-cabin-snap-btn';
    btnSnap.type = 'button';
    btnSnap.className = 'v22-pill';
    btnSnap.style.background = 'linear-gradient(135deg,#d97706,#b45309)';
    btnSnap.style.color = '#fff';
    btnSnap.textContent = '📸 抓拍窗外地標';
    btnSnap.title = '即時抓拍車窗地標收錄至鐵道護照，並獲 +$15M 宣傳紅利';
    btnSnap.addEventListener('click', triggerCabinLandmarkSnap);

    const btnChime = document.createElement('button');
    btnChime.id = 'v30-cabin-chime-btn';
    btnChime.type = 'button';
    btnChime.className = 'v22-pill';
    btnChime.textContent = '🎵 車站廣播';
    btnChime.title = '播放經典鐵道發車旋律與多語月台廣播';
    btnChime.addEventListener('click', () => {
      const st = getGameSnapshot();
      playStationChime(inferChimeForMap(st.mapId, false));
    });

    bar.prepend(btnChime);
    bar.prepend(btnSnap);
  }

  /* ------------------------------------------------------------------------
     5. RAILFAN PASSPORT MODAL (TICKETS + CHIME SOUNDBOARD + CHRONICLE + SNAPS)
     ------------------------------------------------------------------------ */
  function buildPassportModal() {
    let m = document.getElementById('v30-modal');
    if (m) return m;
    m = document.createElement('div');
    m.id = 'v30-modal';
    m.innerHTML = `
      <div class="v30-shell" role="dialog" aria-label="鐵道護照：紀念車票、車站廣播與年度編年史">
        <div class="v30-topbar">
          <div class="v30-tabs">
            <button type="button" class="v30-tab active" data-v30tab="tickets">🎫 首航紀念車票</button>
            <button type="button" class="v30-tab" data-v30tab="chronicle">🗞️ 年度編年史</button>
            <button type="button" class="v30-tab" data-v30tab="chimes">🎵 車站發車旋律</button>
            <button type="button" class="v30-tab" data-v30tab="snaps">📸 車窗抓拍誌</button>
          </div>
          <button type="button" class="v22-close-btn" id="v30-close" title="關閉">✕</button>
        </div>
        <div class="v30-body" id="v30-body"></div>
      </div>`;
    document.body.appendChild(m);
    m.addEventListener('click', e => { if (e.target === m) m.classList.remove('open'); });
    m.querySelector('#v30-close').addEventListener('click', () => m.classList.remove('open'));
    m.querySelectorAll('[data-v30tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        stateV30.activeTab = btn.getAttribute('data-v30tab');
        updatePassportTabs();
        renderPassportBody();
      });
    });
    window.addEventListener('keydown', e => { if (e.key === 'Escape') m.classList.remove('open'); });
    return m;
  }

  function updatePassportTabs() {
    document.querySelectorAll('#v30-modal [data-v30tab]').forEach(b => {
      b.classList.toggle('active', b.getAttribute('data-v30tab') === stateV30.activeTab);
    });
  }

  function renderPassportBody() {
    const body = document.getElementById('v30-body');
    if (!body) return;
    const st = getGameSnapshot();
    const curYear = Number(st.year || 2008);

    if (stateV30.activeTab === 'tickets') {
      body.innerHTML = `
        <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;background:rgba(30,41,59,0.72);border:1px solid rgba(251,191,36,0.3);border-radius:12px;padding:12px 16px;">
          <div>
            <div style="font-size:16px;font-weight:800;color:#fde68a;">🎫 個人鐵道護照 · 首航燙金紀念車票</div>
            <div style="font-size:12px;color:#cbd5e1;margin-top:2px;">每次開通新線路會自動打印首航車票，亦可隨時手動打印當前旗艦路線紀念券並下載 PNG！</div>
          </div>
          <button type="button" class="v30-act-btn" id="v30-mint-now" style="background:linear-gradient(135deg,#d97706,#b45309);border-color:#fbbf24;">🖨️ 立即打印紀念車票</button>
        </div>
        ${stateV30.tickets.length === 0 ? `<div style="text-align:center;padding:28px;color:#94a3b8;font-size:13px;">尚未印製紀念車票，點擊右上角「🖨️ 立即打印紀念車票」或於地圖開通新線路即可獲得！</div>` : ''}
        <div style="display:flex;flex-direction:column;gap:14px;">
          ${stateV30.tickets.map((tk, idx) => `
            <div class="v30-ticket${tk.punched ? ' punched' : ''}">
              <div class="v30-ticket-top">
                <span>ORBIT EURASIA HSR · 紀念乘車券</span>
                <span>${tk.year}年${tk.month}月 · 班次 ${escHtml(tk.trainNo)}</span>
              </div>
              <div class="v30-ticket-route">
                <span>${escHtml(tk.fromName)}</span>
                <span style="font-size:15px;color:#b45309;">━━🚄━━▶</span>
                <span>${escHtml(tk.toName)}</span>
              </div>
              <div class="v30-ticket-meta">
                <div><strong>營運路線</strong>${escHtml(tk.lineName)}</div>
                <div><strong>乘車艙等</strong>${escHtml(tk.cabin)}</div>
                <div><strong>指定席位</strong>${escHtml(tk.seat)}</div>
              </div>
              <div class="v30-ticket-actions">
                <button type="button" class="v30-act-btn" data-v30-punch="${idx}">${tk.punched ? '✅ 已剪票入閘' : '✂️ 模擬剪票打孔'}</button>
                <button type="button" class="v30-act-btn" data-v30-dl="${idx}" style="background:#0284c7;">💾 下載高解析 PNG</button>
              </div>
            </div>
          `).join('')}
        </div>`;

      body.querySelector('#v30-mint-now').addEventListener('click', () => {
        mintCommemorativeTicket();
        renderPassportBody();
      });
      body.querySelectorAll('[data-v30-punch]').forEach(btn => {
        btn.addEventListener('click', () => {
          const i = Number(btn.getAttribute('data-v30-punch'));
          if (stateV30.tickets[i]) {
            stateV30.tickets[i].punched = true;
            saveJson(STORAGE_TICKETS, stateV30.tickets);
            playStationChime('hk', `✂️ 剪票完成！祝您搭乘 ${stateV30.tickets[i].trainNo} 旅途愉快。`);
            renderPassportBody();
          }
        });
      });
      body.querySelectorAll('[data-v30-dl]').forEach(btn => {
        btn.addEventListener('click', () => {
          const i = Number(btn.getAttribute('data-v30-dl'));
          if (stateV30.tickets[i]) downloadTicketPng(stateV30.tickets[i]);
        });
      });
    } else if (stateV30.activeTab === 'chronicle') {
      const unlocked = ANNUAL_CHRONICLES.filter(c => c.year <= curYear || stateV30.seenYears[c.year]);
      const upcoming = ANNUAL_CHRONICLES.filter(c => c.year > curYear && !stateV30.seenYears[c.year]);
      body.innerHTML = `
        <div style="background:rgba(30,41,59,0.72);border:1px solid rgba(56,189,248,0.28);border-radius:12px;padding:12px 16px;">
          <div style="font-size:16px;font-weight:800;color:#7dd3fc;">🗞️ 《歐亞軌道編年史》純文字時代誌（目前年份：${curYear}）</div>
          <div style="font-size:12px;color:#cbd5e1;margin-top:3px;">隨年份推進自動解鎖時代頭條、車廂失物招領趣聞與鐵道迷冷知識（純文字零記憶體佔用，已解鎖 ${unlocked.length} / ${ANNUAL_CHRONICLES.length} 則）。</div>
        </div>
        <div class="v30-chronicle-list">
          ${unlocked.slice().reverse().map(c => `
            <article class="v30-chron-item ${c.cat}">
              <div class="v30-chron-year">${escHtml(c.tag)} · 紅利 +$${c.bonus}M</div>
              <div class="v30-chron-title">${escHtml(c.title)}</div>
              <div class="v30-chron-text">${escHtml(c.text)}</div>
            </article>
          `).join('')}
          ${upcoming.slice(0, 3).map(c => `
            <article class="v30-chron-item" style="opacity:0.48;border-left-color:#64748b;">
              <div class="v30-chron-year">🔒 ${c.year} 年待解鎖時代事件</div>
              <div class="v30-chron-title">推進遊戲年份至 ${c.year} 年自動觸發號外與紅利…</div>
            </article>
          `).join('')}
        </div>`;
    } else if (stateV30.activeTab === 'chimes') {
      body.innerHTML = `
        <div style="background:rgba(30,41,59,0.72);border:1px solid rgba(56,189,248,0.28);border-radius:12px;padding:12px 16px;">
          <div style="font-size:16px;font-weight:800;color:#7dd3fc;">🎵 環球鐵道車站發車旋律與多語廣播機（純 WebAudio 合成）</div>
          <div style="font-size:12px;color:#cbd5e1;margin-top:3px;">零外部音檔、零 RAM 佔用。點擊任意車站即可即時試聽發車提示音並於畫面上方播報多語月台廣播。</div>
        </div>
        <div class="v30-chime-grid">
          ${CHIMES.map(c => `
            <div class="v30-chime-card">
              <div style="font-size:15px;font-weight:800;color:#f8fafc;">${c.flag} ${escHtml(c.name)}</div>
              <div style="font-size:11.5px;color:#94a3b8;">${escHtml(c.sub)}</div>
              <div style="font-size:11.5px;color:#bae6fd;line-height:1.45;margin:4px 0;">「${escHtml(c.pa)}」</div>
              <button type="button" class="v30-act-btn" data-v30-play="${c.id}" style="margin-top:auto;background:#0284c7;">🔊 試聽旋律與廣播</button>
            </div>
          `).join('')}
        </div>`;
      body.querySelectorAll('[data-v30-play]').forEach(btn => {
        btn.addEventListener('click', () => playStationChime(btn.getAttribute('data-v30-play')));
      });
    } else if (stateV30.activeTab === 'snaps') {
      body.innerHTML = `
        <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;background:rgba(30,41,59,0.72);border:1px solid rgba(251,191,36,0.3);border-radius:12px;padding:12px 16px;">
          <div>
            <div style="font-size:16px;font-weight:800;color:#fde68a;">📸 鐵道迷車窗地標抓拍誌</div>
            <div style="font-size:12px;color:#cbd5e1;margin-top:2px;">於「🪟 車廂實景」按下「📸 抓拍窗外地標」或在此直接體驗抓拍，記錄光圈快門參數與旅途隨筆。</div>
          </div>
          <button type="button" class="v30-act-btn" id="v30-snap-now" style="background:linear-gradient(135deg,#d97706,#b45309);border-color:#fbbf24;">📸 立即抓拍一幅窗景</button>
        </div>
        ${stateV30.snaps.length === 0 ? `<div style="text-align:center;padding:28px;color:#94a3b8;font-size:13px;">尚無抓拍紀錄，點擊右上角「📸 立即抓拍一幅窗景」試試看！</div>` : ''}
        <div class="v30-chronicle-list">
          ${stateV30.snaps.map(sn => `
            <article class="v30-chron-item trivia">
              <div class="v30-chron-year">📷 ${sn.year}年${sn.month}月 · ${escHtml(sn.gear)}</div>
              <div class="v30-chron-title">📍 ${escHtml(sn.loc)}</div>
              <div class="v30-chron-text">「${escHtml(sn.quote)}」</div>
            </article>
          `).join('')}
        </div>`;
      body.querySelector('#v30-snap-now').addEventListener('click', () => {
        triggerCabinLandmarkSnap();
        renderPassportBody();
      });
    }
  }

  function openPassportModal(tab = 'tickets') {
    const m = buildPassportModal();
    stateV30.activeTab = tab;
    updatePassportTabs();
    renderPassportBody();
    m.classList.add('open');
  }

  /* ------------------------------------------------------------------------
     6. MOUNT LIGHTWEIGHT ENTRY PILL INTO #v25-dock-right (ZERO CLUTTER)
     ------------------------------------------------------------------------ */
  function mountPassportPill() {
    const rightSlot = document.getElementById('v25-dock-right');
    if (!rightSlot || document.getElementById('v30-quick-passport')) return;
    const btn = document.createElement('button');
    btn.id = 'v30-quick-passport';
    btn.type = 'button';
    btn.className = 'v25-dock-pill';
    btn.style.background = 'linear-gradient(135deg, rgba(217,119,6,0.28), rgba(15,23,42,0.9))';
    btn.style.borderColor = 'rgba(251,191,36,0.5)';
    btn.style.color = '#fde68a';
    btn.textContent = '🛂 鐵道護照';
    btn.title = '打開首航紀念車票打印機、多語車站發車旋律、車窗抓拍誌與年度編年史';
    btn.addEventListener('click', () => openPassportModal('tickets'));
    rightSlot.prepend(btn);
  }

  /* ------------------------------------------------------------------------
     7. LIGHTWEIGHT 4-SECOND STATE OBSERVER (DETECTS NEW YEARS & NEW LINES)
     ------------------------------------------------------------------------ */
  function tickV30Observer() {
    mountPassportPill();
    injectCabinCinemaControls();
    const st = getGameSnapshot();

    // Detect new year -> trigger annual pure-text chronicle gimmick
    checkAnnualChronicle(st);

    // Detect newly opened line -> auto-mint commemorative foil boarding pass!
    const lineCount = Array.isArray(st.lines) ? st.lines.length : 0;
    if (stateV30.lastKnownLineCount >= 0 && lineCount > stateV30.lastKnownLineCount) {
      mintCommemorativeTicket({ line: st.lines[lineCount - 1] });
    }
    stateV30.lastKnownLineCount = lineCount;
  }

  window.V30_IMMERSION = {
    openPassport: openPassportModal,
    playChime: playStationChime,
    mintTicket: mintCommemorativeTicket,
    snapLandmark: triggerCabinLandmarkSnap,
    getStats: () => ({
      tickets: stateV30.tickets.length,
      snaps: stateV30.snaps.length,
      chroniclesTotal: ANNUAL_CHRONICLES.length,
      chimesTotal: CHIMES.length
    })
  };

  setTimeout(tickV30Observer, 1400);
  setInterval(tickV30Observer, 4000);
})();
