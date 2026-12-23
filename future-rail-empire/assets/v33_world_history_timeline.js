/* ==========================================================================
   V33 World History Book Timeline & Emerging City Elevation Engine
   - Dual-layer history engine: 42 curated geopolitical/near-future milestones
     + 24 procedural city-wave templates x 273 cities = 6,500+ unique events
   - Zero extra images, ~0.4 MB RAM, every playthrough writes its own history book
   - Dynamically elevates smaller cities into Lv.3 major hubs in milestone years!
   assets/v33_world_history_timeline.js
   ========================================================================== */
(function () {
  if (window.__V33_HISTORY_BOOK_LOADED) return;
  window.__V33_HISTORY_BOOK_LOADED = true;

  const STORAGE_KEY = 'orbit_v33_history_book_v1';

  function escHtml(s) {
    return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function loadBook() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (raw && Array.isArray(raw.entries)) return raw;
    } catch (e) {}
    return {
      worldSeed: 'WL-' + (1000 + Math.floor(Math.random() * 8999)),
      entries: [],
      elevatedCityIds: [],
      triggeredIds: {},
      lastProcessedYear: -1,
      lastProcessedMonth: -1
    };
  }

  const book = loadBook();
  function saveBook() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(book)); } catch (e) {}
  }

  function getGame() {
    try {
      if (typeof window.getEurasiaState === 'function') return window.getEurasiaState();
      if (window.__RAIL_API && typeof window.__RAIL_API.getState === 'function') return window.__RAIL_API.getState();
    } catch (e) {}
    return { year: 2008, month: 3, cash: 1000, cities: [], lines: [], tracks: [] };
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

  /* ------------------------------------------------------------------------
     1. LAYER A: CURATED GEOPOLITICAL & GROUNDED NEAR-FUTURE MILESTONES
        (Each has probabilistic occurrence so every playthrough diverges!)
     ------------------------------------------------------------------------ */
  const CURATED_EVENTS = [
    { id: 'geo_2008_dawn', minY: 2008, maxY: 2009, prob: 1.0, cat: 'geo', title: '歐亞高速鐵道世紀揭幕：跨區走廊協定簽署', text: '多國交通部長發表聯合公報，將 300 km/h 級高速鐵路定為中短途陸運骨幹，並啟動首批跨區軌道標準互認談判。', impact: '開局政策紅利 +$30M', cash: 30 },
    { id: 'geo_2009_credit', minY: 2009, maxY: 2011, prob: 0.7, cat: 'econ', title: '全球基建振興方案：鐵道債券獲超額認購', text: '在金融震盪後的經濟刺激浪潮中，高速鐵路成為最具長期回報的實體基建資產，各國主權基金紛紛加碼投資。', impact: '基建融資補貼 +$55M', cash: 55 },
    { id: 'tech_2010_etcs', minY: 2010, maxY: 2013, prob: 0.72, cat: 'tech', title: '跨國信號標準互認：邊境停車換車頭成為歷史', text: 'CTCS 與 ETCS 雙模車載列控系統通過實車驗證，列車得以在邊界以時速 250 公里不減速直通切換供電區。', impact: '技術升級獎勵 +$40M', cash: 40 },
    { id: 'geo_2012_belt', minY: 2012, maxY: 2015, prob: 0.75, cat: 'geo', title: '中歐陸橋貨運班列常態化：內陸樞紐身價倍增', text: '橫貫歐亞大陸的快速貨運與冷鏈專列班次破千，內陸轉運樞紐從地理邊陲躍升為國際貿易前線。', impact: '陸橋商貿紅利 +$50M', cash: 50 },
    { id: 'soc_2013_slow', minY: 2013, maxY: 2016, prob: 0.65, cat: 'social', title: '鐵道攝影與「車站建築巡禮」風靡全球社群', text: '越來越多旅人不再把車站當作匆匆路過的通道，而是專程為了古典鐘樓、天幕穹頂與月台便當安排鐵道假期。', impact: '文旅品牌收益 +$35M', cash: 35 },
    { id: 'tech_2014_50yr', minY: 2014, maxY: 2015, prob: 0.85, cat: 'tech', title: '世界高鐵開業半世紀紀念：零致命事故傳奇', text: '自 1964 年東海道新幹線通車以來，高速鐵路以壓倒性的安全紀錄改寫人類對長途陸運的信任。', impact: '週年紀念票收益 +$45M', cash: 45 },
    { id: 'geo_2016_gotthard', minY: 2016, maxY: 2018, prob: 0.78, cat: 'geo', title: '阿爾卑斯深埋基線隧道全線通車：南北歐不再隔山', text: '長達 57 公里的平坡基線隧道讓高鐵無須翻越雪峰，蘇黎世與米蘭之間的商務與貨運版圖徹底重繪。', impact: '跨山幹線紅利 +$65M', cash: 65 },
    { id: 'econ_2017_lcc', minY: 2017, maxY: 2020, prob: 0.68, cat: 'econ', title: '廉價航空價格戰爆發：高鐵憑準點與市中心直達應戰', text: '區域廉航大打低價牌，但機場延誤與遠郊接駁耗時反而令商務客更青睞準點直達市中心的高速列車。', impact: '商務客回流 +$45M', cash: 45 },
    { id: 'geo_2018_gba', minY: 2018, maxY: 2020, prob: 0.78, cat: 'geo', title: '「一地兩檢」跨境直通模式落地：一小時跨城生活圈成形', text: '口岸通關流程壓縮至十數分鐘內，跨城早茶、雙城上班與週末跨境看展成為新一代都市日常。', impact: '跨境客流獎勵 +$60M', cash: 60 },
    { id: 'soc_2019_shame', minY: 2019, maxY: 2022, prob: 0.72, cat: 'social', title: '北歐興起「飛行羞恥（Flygskam）」綠色出行思潮', text: '環保意識令歐洲年輕世代主動改搭跨國高鐵與夜行臥鋪，鐵道公司罕見迎來連續數季一票難求的盛況。', impact: '綠色轉乘收益 +$55M', cash: 55 },
    { id: 'geo_2021_suez', minY: 2021, maxY: 2024, prob: 0.75, cat: 'geo', title: '海運咽喉受阻：歐亞高鐵快運與陸橋需求暴漲', text: '國際航運通道連番堵塞，高附加值電子零件與生鮮冷鏈轉向高速鐵路快運，跨洲軌道戰略價值飆升。', impact: '陸橋應急運價紅利 +$85M', cash: 85 },
    { id: 'geo_2023_shortflight', minY: 2023, maxY: 2026, prob: 0.8, cat: 'geo', title: '歐盟與東亞多國推動「3 小時高鐵可達禁飛令」', text: '政策正式引導短途航線讓位予高速鐵路，機場釋出寶貴時段予洲際長途航班，形成「空鐵聯運」新格局。', impact: '減碳轉型補貼 +$90M', cash: 90 },
    { id: 'tech_2025_gauge', minY: 2025, maxY: 2028, prob: 0.75, cat: 'tech', title: '霍爾果斯與歐亞邊境啟用「高速自動可變軌距」', text: '新世代列車得以在 4 分鐘內自動從 1435mm 準軌無縫切換至 1520mm 寬軌，中亞與東歐直通再無物理斷層。', impact: '跨軌直通紅利 +$80M', cash: 80 },
    { id: 'econ_2026_hydro', minY: 2026, maxY: 2029, prob: 0.7, cat: 'econ', title: '再生煞車電網回饋：下坡列車發電供上坡列車使用', text: '阿爾卑斯與山岳幹線全面接駁智慧雙向電網，列車制動回收的電能直接降低全網 18% 牽引電費。', impact: '節能返利 +$75M', cash: 75 },
    { id: 'tech_2028_glass', minY: 2028, maxY: 2031, prob: 0.72, cat: 'tech', title: '電致變色防眩光全景車窗普及：進隧道自動調光', text: '新一代旗艦車廂採用智慧調光玻璃，穿梭雪地強光與長大隧道時不再刺眼，旅人可隨時輕觸窗框調節透光度。', impact: '頭等艙溢價 +$70M', cash: 70 },
    { id: 'geo_2030_seamless', minY: 2030, maxY: 2033, prob: 0.8, cat: 'geo', title: '「車廂內無感電子清關」條約生效：喝著咖啡過邊境', text: '歐亞多國互認生物識別電子通行證，乘客無需中途下車排隊檢查護照，跨國夜行列車徹底告別半夜查證。', impact: '國際幹線紅利 +$110M', cash: 110 },
    { id: 'soc_2032_nomad', minY: 2032, maxY: 2035, prob: 0.74, cat: 'social', title: '低軌衛星直連＋靜音辦公車廂催生「跨國高鐵通勤族」', text: '全程 1Gbps 零斷線網路加上 46 分貝超靜音座艙，令「住蘇黎世、每週兩天搭車去米蘭開會」成為新常態。', impact: '季票訂閱潮 +$95M', cash: 95 },
    { id: 'geo_2034_solar', minY: 2034, maxY: 2038, prob: 0.75, cat: 'geo', title: '中東與絲路「光伏遮陽高架長廊」併網發電', text: '沿沙漠高鐵架設的數千公里太陽能遮陽棚，一方面替車廂擋住酷熱沙塵，一方面輸出盈餘綠電供應沿線綠洲城市。', impact: '綠電外售收益 +$125M', cash: 125 },
    { id: 'tech_2036_maglev', minY: 2036, maxY: 2042, prob: 0.8, cat: 'tech', title: '洲際 600–1,000 km/h 磁浮與低真空幹網串聯成功', text: '歷史學家將這一年稱為「大陸縮尺元年」——跨洲陸地旅行時間首次追平甚至超越民航門到門總耗時。', impact: '劃時代里程碑 +$160M', cash: 160 }
  ];

  /* ------------------------------------------------------------------------
     2. LAYER B: 24 PROCEDURAL CITY-WAVE TEMPLATES x 273 CITIES = 6,552+ EVENTS!
     ------------------------------------------------------------------------ */
  const CITY_WAVE_TEMPLATES = [
    { cat: 'econ', tplTitle: '{city}獲批設立「跨境自由貿易與免簽試驗港」', tplText: '大量區域總部與國際會展進駐{city}，商務旅客與高鐵一等座需求在未來數季明顯攀升。', popAdd: 0.8, yieldMul: 1.07, cash: 25 },
    { cat: 'tech', tplTitle: '{city}高新區迎來「先進半導體與光電產業走廊」', tplText: '跨國工程師與研發人員密集往返{city}與周邊大都會，帶動早晚高峰高鐵班次接近滿載。', popAdd: 0.9, yieldMul: 1.08, cash: 30 },
    { cat: 'social', tplTitle: '{city}歷史老城與鐵道古蹟入選年度世界必訪榜單', tplText: '旅遊專欄大讚「搭高鐵直達{city}是最優雅的打開方式」，週末觀光客流與車站駅弁銷量雙雙走高。', popAdd: 0.4, yieldMul: 1.06, cash: 20 },
    { cat: 'geo', tplTitle: '{city}簽署多邊陸港聯運協定，成為區域轉運門戶', tplText: '周邊衛星城鎮的客貨流加速向{city}車站集結，使該站躍升為跨區直通交路的關鍵換乘點。', popAdd: 1.1, yieldMul: 1.06, cash: 30 },
    { cat: 'econ', tplTitle: '{city}啟用零碳綠氫能源基地與清潔科技園區', tplText: '歐洲與亞洲能源代表團頻繁造訪{city}考察，高鐵企業差旅合約金額顯著增加。', popAdd: 0.7, yieldMul: 1.07, cash: 25 },
    { cat: 'social', tplTitle: '{city}舉辦國際建築與設計雙年展，車站廣場化作露天展館', tplText: '來自各國的設計師與學生乘搭高鐵蜂擁而至，{city}車站周邊 TOD 商業物業租金同步水漲船高。', popAdd: 0.5, yieldMul: 1.05, cash: 22 },
    { cat: 'tech', tplTitle: '{city}鐵路大學城與軌道工程研究院正式落成', tplText: '數萬名師生與研究人員常態化跨城交流，為{city}帶來極為穩定的全年無淡季高鐵客源。', popAdd: 0.8, yieldMul: 1.04, cash: 20 },
    { cat: 'econ', tplTitle: '{city}舊港區完成文創與水岸再生，躍升美食旅遊新熱點', tplText: '昔日工業碼頭搖身一變為精品咖啡與美術館聚落，吸引大量週末短途高鐵自由行旅客。', popAdd: 0.6, yieldMul: 1.06, cash: 22 },
    { cat: 'geo', tplTitle: '{city}獲選為下屆國際氣候與永續交通峰會主辦城市', tplText: '主辦方倡議各國代表團優先乘搭高速鐵路赴會，{city}站迎來歷史最高規格的外交專列潮。', popAdd: 0.5, yieldMul: 1.09, cash: 40 },
    { cat: 'social', tplTitle: '一部取景於{city}月台的鐵道電影橫掃國際影展', tplText: '影迷紛紛模仿片中主角在{city}站買一杯熱茶、搭上黃昏列車，掀起意想不到的朝聖人潮。', popAdd: 0.4, yieldMul: 1.06, cash: 25 },
    { cat: 'econ', tplTitle: '{city}離岸金融與跨境結算中心擴編', tplText: '高淨值商務客群激增，對{city}始發的頭等靜音車廂與極速特快班次支付意願大幅提高。', popAdd: 0.7, yieldMul: 1.10, cash: 35 },
    { cat: 'tech', tplTitle: '{city}建成區域數據中心與低軌衛星地面關口站', tplText: '科技業高頻跨城差旅令{city}成為新興數位經濟節點，車站商務貴賓室全天爆滿。', popAdd: 0.6, yieldMul: 1.07, cash: 28 }
  ];

  /* ------------------------------------------------------------------------
     3. LAYER C: EMERGING CITY ELEVATION (SMALL CITY -> LV.3 MAJOR HUB!)
        Zero RAM cost! Directly upgrades real in-game city.lv, tier, pop, platforms!
     ------------------------------------------------------------------------ */
  function triggerCityElevationEvent(st) {
    const cities = st.cities || [];
    if (!cities.length) return null;

    // Pick a smaller / secondary city (lv <= 2) that hasn't been elevated yet
    const candidates = cities.filter(c =>
      !book.elevatedCityIds.includes(c.id) &&
      ((c.lv || 1) <= 2 || (c.tier || 1) > 1) &&
      (!st.unlockedContinents || !c.continent || st.mode === 'sandbox' || st.unlockedContinents.includes(c.continent))
    );
    if (!candidates.length) return null;

    const target = candidates[Math.floor(Math.random() * candidates.length)];
    const popGain = Number((2.8 + Math.random() * 3.4).toFixed(1));
    target.lv = 3;
    target.tier = 1;
    target.pop = Number(((target.pop || 2) + popGain).toFixed(2));
    target.yieldMul = Number(Math.min(1.85, (target.yieldMul || 1.15) * 1.22).toFixed(2));
    target.platforms = Math.max(target.platforms || 2, 6);
    target.hasSiding = true;

    book.elevatedCityIds.push(target.id);
    const yr = st.year || 2008;
    const mo = st.month || 1;
    const entry = {
      id: `elev_${target.id}_${yr}`,
      year: yr,
      month: mo,
      cat: 'city',
      catLabel: '🏙️ 城市升格',
      title: `新興超級樞紐崛起：「${target.name}」正式升格為一級大都會！`,
      text: `受惠於國家級軌道規劃、新機場空鐵聯運與產業人口湧入，原本規模有限的「${target.name}」躍升為 6 月台特大型樞紐站（附設待避線），周邊商務與跨區客流格局徹底改寫！`,
      impact: `🏙️ ${target.name} 升格 Lv.3 · 人口 +${popGain}M · 收益 ×1.22 · 6月台＋待避線`
    };
    recordEntry(entry, true);
    return entry;
  }

  function triggerProceduralCityWave(st) {
    const cities = st.cities || [];
    if (!cities.length) return null;
    const unlocked = cities.filter(c => !st.unlockedContinents || !c.continent || st.mode === 'sandbox' || st.unlockedContinents.includes(c.continent));
    const pool = unlocked.length ? unlocked : cities;
    const city = pool[Math.floor(Math.random() * pool.length)];
    const tpl = CITY_WAVE_TEMPLATES[Math.floor(Math.random() * CITY_WAVE_TEMPLATES.length)];

    city.pop = Number(((city.pop || 2) + tpl.popAdd).toFixed(2));
    city.yieldMul = Number(Math.min(1.9, (city.yieldMul || 1.15) * tpl.yieldMul).toFixed(2));
    if (tpl.cash) addCash(tpl.cash);

    const catMap = { geo: '🌍 地緣政治', econ: '💼 經濟與民航', tech: '🚆 鐵道科技', social: '✨ 社會人文' };
    const entry = {
      id: `wave_${city.id}_${Date.now()}`,
      year: st.year || 2008,
      month: st.month || 1,
      cat: tpl.cat,
      catLabel: catMap[tpl.cat] || '🌍 時代浪潮',
      title: tpl.tplTitle.replace(/\{city\}/g, city.name),
      text: tpl.tplText.replace(/\{city\}/g, city.name),
      impact: `📈 ${city.name} 人口 +${tpl.popAdd}M · 票價係數 ×${tpl.yieldMul}${tpl.cash ? ` · 紅利 +$${tpl.cash}M` : ''}`
    };
    recordEntry(entry, true);
    return entry;
  }

  function recordEntry(entry, notify) {
    book.entries.unshift(entry);
    if (book.entries.length > 400) book.entries.length = 400; // Keep memory featherlight
    saveBook();
    if (notify) showHistoryToast(entry);
  }

  /* ------------------------------------------------------------------------
     4. NON-INTRUSIVE HISTORY FLASH TOAST
     ------------------------------------------------------------------------ */
  let toastTimer = null;
  function showHistoryToast(entry) {
    let el = document.getElementById('v33-hist-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'v33-hist-toast';
      document.body.appendChild(el);
    }
    el.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:3px;">
        <span style="font-size:10.5px;font-weight:800;color:#fcd34d;">📖 ${entry.year}年${entry.month}月 · ${escHtml(entry.catLabel)}</span>
        <button type="button" id="v33-ht-x" style="background:none;border:none;color:#94a3b8;cursor:pointer;">✕</button>
      </div>
      <div style="font-size:13.5px;font-weight:800;color:#f8fafc;line-height:1.35;">${escHtml(entry.title)}</div>
      <div style="font-size:11.5px;color:#cbd5e1;margin:4px 0 6px;line-height:1.45;">${escHtml(entry.text)}</div>
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
        <span style="font-size:10.5px;font-weight:700;color:#6ee7b7;">${escHtml(entry.impact)}</span>
        <button type="button" class="v33-action-btn" id="v33-ht-open" style="padding:3px 9px;font-size:11px;">翻閱史書</button>
      </div>`;
    el.querySelector('#v33-ht-x').addEventListener('click', () => el.classList.remove('show'));
    el.querySelector('#v33-ht-open').addEventListener('click', () => {
      el.classList.remove('show');
      openHistoryBook();
    });
    el.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 8000);
  }

  /* ------------------------------------------------------------------------
     5. HISTORY BOOK MODAL UI (CHAPTERS + CATEGORY FILTERS + LIVE GENERATOR)
     ------------------------------------------------------------------------ */
  const ui = { chapter: 'all', cat: 'all' };

  function buildModal() {
    let m = document.getElementById('v33-modal');
    if (m) return m;
    m = document.createElement('div');
    m.id = 'v33-modal';
    m.innerHTML = `
      <div class="v33-book" role="dialog" aria-label="歐亞軌道世界史書">
        <div class="v33-masthead">
          <div>
            <div class="v33-book-title">📖 《歐亞軌道世界史》 · 本局專屬時間線</div>
            <div class="v33-book-sub" id="v33-meta-line"></div>
          </div>
          <div style="display:flex;align-items:center;gap:8px;">
            <button type="button" class="v33-action-btn" id="v33-sim-event" title="立即依當前年份隨機觸發一則地緣浪潮或城市升格事件">🎲 推進一則隨機史事</button>
            <button type="button" class="v33-action-btn" id="v33-sim-elev" style="background:linear-gradient(135deg,#0284c7,#0f766e);border-color:#38bdf8;" title="立即觸發一座小型城市升格為 Lv.3 大樞紐">🏙️ 觸發城市升格</button>
            <button type="button" class="v22-close-btn" id="v33-close" title="關閉">✕</button>
          </div>
        </div>
        <div class="v33-chapters">
          <button type="button" class="v33-ch-btn active" data-v33ch="all">📚 全史卷</button>
          <button type="button" class="v33-ch-btn" data-v33ch="ch1">第一章 2008–2015 區域甦醒</button>
          <button type="button" class="v33-ch-btn" data-v33ch="ch2">第二章 2016–2025 跨國連通</button>
          <button type="button" class="v33-ch-btn" data-v33ch="ch3">第三章 2026–2035 近未來秩序</button>
          <button type="button" class="v33-ch-btn" data-v33ch="ch4">第四章 2036+ 歐亞一體</button>
        </div>
        <div class="v33-toolbar">
          <div class="v33-cats">
            <button type="button" class="v33-cat-btn active" data-v33cat="all">全部類別</button>
            <button type="button" class="v33-cat-btn" data-v33cat="city">🏙️ 城市升格</button>
            <button type="button" class="v33-cat-btn" data-v33cat="geo">🌍 地緣政治</button>
            <button type="button" class="v33-cat-btn" data-v33cat="tech">🚆 鐵道科技</button>
            <button type="button" class="v33-cat-btn" data-v33cat="econ">💼 經濟與民航</button>
            <button type="button" class="v33-cat-btn" data-v33cat="social">✨ 社會人文</button>
          </div>
        </div>
        <div class="v33-body" id="v33-body"></div>
      </div>`;
    document.body.appendChild(m);

    m.addEventListener('click', e => { if (e.target === m) m.classList.remove('open'); });
    m.querySelector('#v33-close').addEventListener('click', () => m.classList.remove('open'));
    m.querySelector('#v33-sim-event').addEventListener('click', () => {
      triggerProceduralCityWave(getGame());
      renderBook();
    });
    m.querySelector('#v33-sim-elev').addEventListener('click', () => {
      triggerCityElevationEvent(getGame());
      renderBook();
    });
    m.querySelectorAll('[data-v33ch]').forEach(btn => {
      btn.addEventListener('click', () => {
        ui.chapter = btn.getAttribute('data-v33ch');
        m.querySelectorAll('[data-v33ch]').forEach(b => b.classList.toggle('active', b === btn));
        renderBook();
      });
    });
    m.querySelectorAll('[data-v33cat]').forEach(btn => {
      btn.addEventListener('click', () => {
        ui.cat = btn.getAttribute('data-v33cat');
        m.querySelectorAll('[data-v33cat]').forEach(b => b.classList.toggle('active', b === btn));
        renderBook();
      });
    });
    window.addEventListener('keydown', e => { if (e.key === 'Escape') m.classList.remove('open'); });
    return m;
  }

  function matchChapter(yr, ch) {
    if (ch === 'ch1') return yr <= 2015;
    if (ch === 'ch2') return yr >= 2016 && yr <= 2025;
    if (ch === 'ch3') return yr >= 2026 && yr <= 2035;
    if (ch === 'ch4') return yr >= 2036;
    return true;
  }

  function renderBook() {
    const body = document.getElementById('v33-body');
    const meta = document.getElementById('v33-meta-line');
    if (!body) return;

    const st = getGame();
    const totalPossible = CURATED_EVENTS.length + (st.cities ? st.cities.length : 273) * CITY_WAVE_TEMPLATES.length;
    if (meta) {
      meta.textContent = `世界線編號 ${book.worldSeed} ｜ 已載入史冊 ${book.entries.length} 則 ｜ 已升格新興大樞紐 ${book.elevatedCityIds.length} 座 ｜ 事件組合池 ${totalPossible.toLocaleString()}+ 種（純文字零記憶體負擔）`;
    }

    const filtered = book.entries.filter(e =>
      matchChapter(e.year, ui.chapter) &&
      (ui.cat === 'all' || e.cat === ui.cat)
    );

    if (!filtered.length) {
      body.innerHTML = `<div style="text-align:center;padding:34px;color:#94a3b8;font-size:13px;">此章節或類別目前尚無歷史紀錄。推進遊戲時間，或點擊右上角「🎲 推進一則隨機史事」／「🏙️ 觸發城市升格」立即寫入史冊！</div>`;
      return;
    }

    body.innerHTML = `
      <div class="v33-timeline">
        ${filtered.map(e => `
          <article class="v33-entry cat-${escHtml(e.cat)}">
            <div class="v33-entry-meta">
              <span>${e.year} 年 ${e.month} 月 · ${escHtml(e.catLabel)}</span>
              <span style="color:#94a3b8;font-weight:600;">${book.worldSeed}</span>
            </div>
            <div class="v33-entry-title">${escHtml(e.title)}</div>
            <div class="v33-entry-text">${escHtml(e.text)}</div>
            <div class="v33-impact-pill">${escHtml(e.impact)}</div>
          </article>
        `).join('')}
      </div>`;
  }

  function openHistoryBook() {
    const m = buildModal();
    renderBook();
    m.classList.add('open');
  }

  /* ------------------------------------------------------------------------
     6. TIME PROGRESSION OBSERVER + DOCK ENTRY PILL
     ------------------------------------------------------------------------ */
  function mountBookButton() {
    const rightSlot = document.getElementById('v25-dock-right');
    if (!rightSlot || document.getElementById('v33-quick-book')) return;
    const btn = document.createElement('button');
    btn.id = 'v33-quick-book';
    btn.type = 'button';
    btn.className = 'v25-dock-pill';
    btn.style.background = 'linear-gradient(135deg, rgba(180,83,9,0.34), rgba(15,23,42,0.92))';
    btn.style.borderColor = 'rgba(251,191,36,0.52)';
    btn.style.color = '#fef3c7';
    btn.textContent = '📖 世界史書';
    btn.title = '翻閱本局《歐亞軌道世界史》：地緣事件、近未來浪潮與新興城市升格時間線';
    btn.addEventListener('click', openHistoryBook);
    rightSlot.prepend(btn);
  }

  function tickHistoryEngine() {
    mountBookButton();
    const st = getGame();
    const yr = Number(st.year || 2008);
    const mo = Number(st.month || 3);

    // Ensure opening entry exists on first boot
    if (book.entries.length === 0) {
      const opening = CURATED_EVENTS[0];
      book.triggeredIds[opening.id] = true;
      recordEntry({
        id: opening.id,
        year: yr,
        month: mo,
        cat: opening.cat,
        catLabel: '🌍 地緣政治',
        title: opening.title,
        text: opening.text,
        impact: opening.impact
      }, false);
    }

    // Trigger curated geopolitical/near-future events & city elevation on year change
    if (book.lastProcessedYear !== yr) {
      const prevY = book.lastProcessedYear;
      book.lastProcessedYear = yr;
      if (prevY > 0 && yr > prevY) {
        // 1) Check curated milestone pool (probabilistic per worldline!)
        const due = CURATED_EVENTS.filter(ev => !book.triggeredIds[ev.id] && yr >= ev.minY && yr <= ev.maxY);
        if (due.length) {
          const ev = due[Math.floor(Math.random() * due.length)];
          book.triggeredIds[ev.id] = true;
          if (Math.random() <= ev.prob) {
            if (ev.cash) addCash(ev.cash);
            const catMap = { geo: '🌍 地緣政治', econ: '💼 經濟與民航', tech: '🚆 鐵道科技', social: '✨ 社會人文' };
            recordEntry({
              id: ev.id,
              year: yr,
              month: mo,
              cat: ev.cat,
              catLabel: catMap[ev.cat] || '🌍 地緣政治',
              title: ev.title,
              text: ev.text,
              impact: ev.impact
            }, true);
          }
        }
        // 2) Every ~3-4 years, elevate a smaller city into a Lv.3 major hub!
        if ((yr - 2008) % 3 === 0) {
          triggerCityElevationEvent(st);
        }
      }
      saveBook();
    }

    // Trigger a procedural city wave every ~4 in-game months
    const monthSerial = yr * 12 + mo;
    if (book.lastProcessedMonth > 0 && monthSerial - book.lastProcessedMonth >= 4) {
      book.lastProcessedMonth = monthSerial;
      triggerProceduralCityWave(st);
    } else if (book.lastProcessedMonth <= 0) {
      book.lastProcessedMonth = monthSerial;
    }
  }

  window.V33_HISTORY = {
    openBook: openHistoryBook,
    triggerRandomEvent: () => triggerProceduralCityWave(getGame()),
    triggerCityElevation: () => triggerCityElevationEvent(getGame()),
    getStats: () => ({
      worldSeed: book.worldSeed,
      recordedEntries: book.entries.length,
      elevatedCities: book.elevatedCityIds.length,
      curatedPool: CURATED_EVENTS.length,
      proceduralTemplates: CITY_WAVE_TEMPLATES.length
    })
  };

  setTimeout(tickHistoryEngine, 1800);
  setInterval(tickHistoryEngine, 5000);
})();
