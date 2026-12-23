/* ==========================================================================
   V43.0 Gravity Model O-D Demand Matrix (#021/#022),
   Single/Double/Quad Track & ETCS L3 Moving Block Upgrades (#023/#026),
   Infrastructure Bonds & Credit Rating (#031),
   and Per-Line P&L + Dynamic Pricing Elasticity (#033/#035)
   assets/v43_od_tracks_bonds.js
   ========================================================================== */
(function () {
  if (window.__V43_LOADED) return;
  window.__V43_LOADED = true;

  // Uses 'orbit_v' prefix so V41 Unified Save Manager captures it automatically!
  const STORAGE_KEY = 'orbit_v43_sim_econ_v1';

  const TRACK_TIERS = {
    single: { cap: 4, maintMult: 0.65, cost: 0, zh: '單線 (4班/時)', en: 'Single (4 tph)' },
    double: { cap: 12, maintMult: 1.0, cost: 180, zh: '標準複線 (12班/時)', en: 'Double (12 tph)' },
    quad: { cap: 28, maintMult: 1.55, cost: 620, zh: '四線快慢分離 (28班/時)', en: 'Quad Express (28 tph)' }
  };

  const SIGNAL_TIERS = {
    fixed: { capMult: 1.0, minHeadway: 6.0, cost: 0, zh: '固定閉塞 (6分)', en: 'Fixed Block (6m)' },
    etcs3: { capMult: 1.4, minHeadway: 2.5, cost: 340, zh: 'ETCS L3 移動閉塞 (2.5分)', en: 'ETCS L3 Moving (2.5m)' }
  };

  const PRICING_MODES = {
    budget: { fareMult: 0.85, demandMult: 1.22, zh: '0.85× 親民搶市', en: '0.85× Budget Share' },
    standard: { fareMult: 1.0, demandMult: 1.0, zh: '1.00× 標準票價', en: '1.00× Standard' },
    premium: { fareMult: 1.25, demandMult: 0.86, zh: '1.25× 商務溢價', en: '1.25× Business Yield' },
    dynamic: { fareMult: 1.12, demandMult: 1.08, zh: 'AI 浮動收益管理', en: 'AI Dynamic Yield' }
  };

  // Tier-1 Eurasia Mega-Hubs for gravity weight boost
  const MEGA_HUBS = new Set([
    '香港西九龍', '香港', '東京', '北京', '上海', '廣州南', '深圳北', '台北', '首爾',
    '新加坡', '曼谷', '吉隆坡', '德里', '孟買', '杜拜', '伊斯坦堡', '莫斯科',
    '倫敦', '巴黎', '法蘭克福', '米蘭', '馬德里', '阿姆斯特丹', '維也納', '蘇黎世', '羅馬'
  ]);

  let store = loadStore();
  let activeTab = 'od';

  function loadStore() {
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') || {};
      return {
        lineCfg: parsed.lineCfg || {},
        bonds: Array.isArray(parsed.bonds) ? parsed.bonds : [],
        totalInterestPaid: Number(parsed.totalInterestPaid || 0)
      };
    } catch (e) {
      return { lineCfg: {}, bonds: [], totalInterestPaid: 0 };
    }
  }

  function saveStore() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    } catch (e) {}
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

  function getLiveState() {
    try {
      if (window.__RAIL_API && typeof window.__RAIL_API.getState === 'function') {
        return window.__RAIL_API.getState() || {};
      }
    } catch (e) {}
    return {};
  }

  function adjustCash(deltaM) {
    try {
      if (window.__RAIL_API && typeof window.__RAIL_API.addCash === 'function') {
        window.__RAIL_API.addCash(deltaM);
        return true;
      }
    } catch (e) {}
    return false;
  }

  function getLineConfig(lineId) {
    if (!store.lineCfg[lineId]) {
      store.lineCfg[lineId] = { track: 'double', signal: 'fixed', pricing: 'standard' };
    }
    return store.lineCfg[lineId];
  }

  function haversineKm(lat1, lon1, lat2, lon2) {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) ** 2 +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon / 2) ** 2;
    return Math.max(45, R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
  }

  /* ------------------------------------------------------------------------
     1. NORMALIZE LIVE LINES & CITIES (WITH CLEAN DEMO FALLBACK)
     ------------------------------------------------------------------------ */
  function getNormalizedNetwork() {
    const st = getLiveState();
    const rawCities = Array.isArray(st.cities) ? st.cities : (Array.isArray(st.stations) ? st.stations : []);
    const rawLines = Array.isArray(st.lines) ? st.lines : (Array.isArray(st.routes) ? st.routes : []);

    const cityById = new Map();
    rawCities.forEach((c) => {
      if (!c) return;
      const id = String(c.id != null ? c.id : c.name);
      cityById.set(id, {
        id,
        name: c.name || c.zh || c.en || id,
        lat: Number(c.lat != null ? c.lat : 35),
        lon: Number(c.lon != null ? c.lon : (c.lng != null ? c.lng : 100)),
        pop: Number(c.pop || c.population || (MEGA_HUBS.has(c.name) ? 14 : 5))
      });
    });

    const lines = rawLines.map((ln, idx) => {
      const id = String(ln.id || `L${idx + 1}`);
      const stopIds = (ln.stops || ln.stations || ln.cities || []).map((s) =>
        typeof s === 'object' ? String(s.id != null ? s.id : s.name) : String(s)
      );
      const stops = stopIds.map((sid) => cityById.get(sid) || { id: sid, name: sid, lat: 35 + idx, lon: 100 + idx * 4, pop: MEGA_HUBS.has(sid) ? 14 : 5 });
      let distKm = 0;
      for (let i = 0; i < stops.length - 1; i++) {
        distKm += haversineKm(stops[i].lat, stops[i].lon, stops[i + 1].lat, stops[i + 1].lon);
      }
      return {
        id,
        name: ln.name || `Line ${idx + 1}`,
        color: ln.color || '#0284c7',
        stops,
        distKm: Math.round(distKm || 420),
        isLive: true
      };
    }).filter((l) => l.stops.length >= 2);

    // If player hasn't built lines yet, provide a transparent sample preview so the matrix is immediately inspectable
    if (!lines.length) {
      const demoStops = {
        hk: { id: 'hk', name: '香港西九龍', lat: 22.3, lon: 114.16, pop: 15 },
        gz: { id: 'gz', name: '廣州南', lat: 22.99, lon: 113.27, pop: 16 },
        sh: { id: 'sh', name: '上海', lat: 31.23, lon: 121.47, pop: 22 },
        bj: { id: 'bj', name: '北京', lat: 39.9, lon: 116.4, pop: 21 },
        tk: { id: 'tk', name: '東京', lat: 35.68, lon: 139.76, pop: 24 },
        pa: { id: 'pa', name: '巴黎', lat: 48.85, lon: 2.35, pop: 16 },
        ld: { id: 'ld', name: '倫敦', lat: 51.5, lon: -0.12, pop: 16 },
        ff: { id: 'ff', name: '法蘭克福', lat: 50.11, lon: 8.68, pop: 12 }
      };
      return {
        isDemo: true,
        cash: Number(st.cash != null ? st.cash : (st.money != null ? st.money : 1200)),
        lines: [
          { id: 'demo_cn', name: '京廣港高鐵示範線', color: '#dc2626', stops: [demoStops.hk, demoStops.gz, demoStops.sh, demoStops.bj], distKm: 2380, isLive: false },
          { id: 'demo_eu', name: '泛歐黃金快線示範', color: '#0284c7', stops: [demoStops.ld, demoStops.pa, demoStops.ff], distKm: 930, isLive: false }
        ]
      };
    }

    return {
      isDemo: false,
      cash: Number(st.cash != null ? st.cash : (st.money != null ? st.money : 1200)),
      lines
    };
  }

  /* ------------------------------------------------------------------------
     2. GRAVITY MODEL O-D DEMAND & 1-TRANSFER COMPUTATION (#021/#022)
     ------------------------------------------------------------------------ */
  function computeODMatrix(net) {
    const cityMap = new Map();
    const adjDirect = new Set();
    const cityLines = new Map();

    net.lines.forEach((ln) => {
      for (let i = 0; i < ln.stops.length; i++) {
        const a = ln.stops[i];
        cityMap.set(a.id, a);
        if (!cityLines.has(a.id)) cityLines.set(a.id, new Set());
        cityLines.get(a.id).add(ln.id);
        for (let j = i + 1; j < ln.stops.length; j++) {
          const b = ln.stops[j];
          const k = a.id < b.id ? `${a.id}|${b.id}` : `${b.id}|${a.id}`;
          adjDirect.add(k);
        }
      }
    });

    const cities = Array.from(cityMap.values());
    const pairs = [];
    for (let i = 0; i < cities.length; i++) {
      for (let j = i + 1; j < cities.length; j++) {
        const a = cities[i], b = cities[j];
        const dist = haversineKm(a.lat, a.lon, b.lat, b.lon);
        const k = a.id < b.id ? `${a.id}|${b.id}` : `${b.id}|${a.id}`;
        const isDirect = adjDirect.has(k);

        // Check 1-transfer connectivity
        let viaHub = null;
        if (!isDirect) {
          const linesA = cityLines.get(a.id) || new Set();
          const linesB = cityLines.get(b.id) || new Set();
          for (const c of cities) {
            if (c.id === a.id || c.id === b.id) continue;
            const lc = cityLines.get(c.id) || new Set();
            const shareA = Array.from(linesA).some((x) => lc.has(x));
            const shareB = Array.from(linesB).some((x) => lc.has(x));
            if (shareA && shareB) {
              viaHub = c.name;
              break;
            }
          }
        }

        const wA = (MEGA_HUBS.has(a.name) ? 1.55 : 1.0) * Math.max(3, a.pop);
        const wB = (MEGA_HUBS.has(b.name) ? 1.55 : 1.0) * Math.max(3, b.pop);
        // Gravity model: D_ij ~ (P_i * P_j) / d_ij^0.85
        const rawDemand = Math.round((wA * wB * 1850) / Math.pow(dist, 0.85));
        const modeFactor = isDirect ? 1.0 : (viaHub ? 0.68 : 0.0);
        const capturedPax = Math.round(rawDemand * modeFactor);

        pairs.push({
          from: a.name,
          to: b.name,
          distKm: Math.round(dist),
          potentialPax: rawDemand,
          capturedPax,
          status: isDirect ? 'direct' : (viaHub ? 'transfer' : 'untapped'),
          viaHub
        });
      }
    }

    pairs.sort((x, y) => y.potentialPax - x.potentialPax);
    return pairs;
  }

  /* ------------------------------------------------------------------------
     3. PER-LINE P&L, CAPACITY & CREDIT RATING (#023/#026/#031/#033/#035)
     ------------------------------------------------------------------------ */
  function computeLineFinancials(net) {
    const totalDebt = store.bonds.reduce((s, b) => s + b.principal, 0);
    const annualInterest = store.bonds.reduce((s, b) => s + b.principal * b.rate, 0);
    const perLineInterest = net.lines.length ? (annualInterest / 12) / net.lines.length : 0;

    const rows = net.lines.map((ln) => {
      const cfg = getLineConfig(ln.id);
      const track = TRACK_TIERS[cfg.track] || TRACK_TIERS.double;
      const sig = SIGNAL_TIERS[cfg.signal] || SIGNAL_TIERS.fixed;
      const price = PRICING_MODES[cfg.pricing] || PRICING_MODES.standard;

      const maxTph = Math.round(track.cap * sig.capMult);
      const hubBoost = ln.stops.reduce((acc, s) => acc + (MEGA_HUBS.has(s.name) ? 1.35 : 0.85), 0);
      const baseDemandTph = Math.max(2, Math.round((hubBoost * 2.2) * price.demandMult));
      const loadFactor = Math.min(98, Math.round((baseDemandTph / Math.max(1, maxTph)) * 100));
      const effectiveTph = Math.min(maxTph, baseDemandTph);

      // Monthly figures in $M
      const grossRev = Number((effectiveTph * (ln.distKm / 320) * 1.45 * price.fareMult).toFixed(1));
      const opex = Number(((ln.distKm / 260) * 4.2 * track.maintMult + (cfg.signal === 'etcs3' ? 1.4 : 0.4)).toFixed(1));
      const netProfit = Number((grossRev - opex - perLineInterest).toFixed(1));

      return {
        line: ln,
        cfg,
        track,
        sig,
        price,
        maxTph,
        loadFactor,
        grossRev,
        opex,
        interestAlloc: Number(perLineInterest.toFixed(1)),
        netProfit
      };
    });

    const totalMonthlyProfit = rows.reduce((s, r) => s + r.netProfit, 0);
    const networkValue = Math.max(600, net.lines.length * 480 + Math.max(0, totalMonthlyProfit * 18));
    const leverage = totalDebt / networkValue;

    let rating = 'AAA';
    let coupon = 0.032;
    if (leverage > 0.9 || totalMonthlyProfit < 0) { rating = 'BB'; coupon = 0.078; }
    else if (leverage > 0.65) { rating = 'BBB'; coupon = 0.058; }
    else if (leverage > 0.4) { rating = 'A'; coupon = 0.046; }
    else if (leverage > 0.2) { rating = 'AA'; coupon = 0.038; }

    return {
      rows,
      totalMonthlyProfit: Number(totalMonthlyProfit.toFixed(1)),
      totalDebt,
      monthlyInterest: Number((annualInterest / 12).toFixed(1)),
      rating,
      coupon
    };
  }

  /* ------------------------------------------------------------------------
     4. MODAL UI RENDERING
     ------------------------------------------------------------------------ */
  function ensureOverlay() {
    let ov = document.getElementById('v43-overlay');
    if (ov) return ov;
    ov = document.createElement('div');
    ov.id = 'v43-overlay';
    ov.setAttribute('role', 'dialog');
    ov.setAttribute('aria-modal', 'true');
    ov.innerHTML = `<div id="v43-modal"></div>`;
    ov.addEventListener('click', (e) => { if (e.target === ov) closeV43(); });
    document.body.appendChild(ov);
    return ov;
  }

  function showMsg(txt, isErr) {
    const el = document.getElementById('v43-msg');
    if (!el) return;
    el.textContent = txt;
    el.className = 'v43-msg show' + (isErr ? ' err' : '');
  }

  function openV43(tab) {
    if (tab) activeTab = tab;
    const ov = ensureOverlay();
    ov.classList.add('open');
    renderV43();
  }

  function closeV43() {
    const ov = document.getElementById('v43-overlay');
    if (ov) ov.classList.remove('open');
  }

  function renderV43() {
    const modal = document.getElementById('v43-modal');
    if (!modal) return;
    const en = isEnglishUI();
    const net = getNormalizedNetwork();
    const odPairs = computeODMatrix(net);
    const fin = computeLineFinancials(net);

    const totalCapturedOD = odPairs.reduce((s, p) => s + p.capturedPax, 0);
    const transferCount = odPairs.filter((p) => p.status === 'transfer').length;
    const deficitCount = fin.rows.filter((r) => r.netProfit < 0).length;

    let bodyHtml = '';

    if (activeTab === 'od') {
      const topRows = odPairs.slice(0, 12).map((p) => {
        const badge = p.status === 'direct'
          ? `<span class="v43-pill direct">${en ? 'Direct HSR' : '高鐵直達'}</span>`
          : (p.status === 'transfer'
            ? `<span class="v43-pill transfer">${en ? `1-Transfer via ${p.viaHub}` : `經 ${p.viaHub} 轉乘`}</span>`
            : `<span class="v43-pill untapped">${en ? 'Untapped Corridor' : '高潛力空白走廊'}</span>`);
        return `
          <tr>
            <td><strong>${p.from} ↔ ${p.to}</strong></td>
            <td>${p.distKm.toLocaleString()} km</td>
            <td>${badge}</td>
            <td>${p.potentialPax.toLocaleString()} / ${en ? 'day' : '日'}</td>
            <td><strong>${p.capturedPax.toLocaleString()}</strong></td>
          </tr>`;
      }).join('');

      bodyHtml = `
        <div class="v43-kpi-row">
          <div class="v43-kpi"><strong>${totalCapturedOD.toLocaleString()}</strong><span>${en ? 'Daily Captured O-D Pax' : '日均重力客流總量'}</span></div>
          <div class="v43-kpi ok"><strong>${transferCount}</strong><span>${en ? 'Active Hub-Transfer O-D Pairs' : '已打通跨線轉乘走廊'}</span></div>
          <div class="v43-kpi"><strong>${odPairs.filter(p => p.status === 'untapped').length}</strong><span>${en ? 'Untapped High-Yield Pairs' : '待開發潛力起訖對'}</span></div>
          <div class="v43-kpi ${net.isDemo ? 'warn' : 'ok'}"><strong>${net.isDemo ? (en ? 'DEMO' : '示範預覽') : (en ? 'LIVE' : '實時路網')}</strong><span>${en ? 'Simulation Data Source' : '客流計算基準'}</span></div>
        </div>
        <table class="v43-table">
          <thead>
            <tr>
              <th>${en ? 'Origin ↔ Destination' : '起訖點走廊（O-D）'}</th>
              <th>${en ? 'Distance' : '大圓距離'}</th>
              <th>${en ? 'Connectivity' : '連通與轉乘狀態'}</th>
              <th>${en ? 'Gravity Potential' : '重力模型潛力'}</th>
              <th>${en ? 'Captured Pax' : '實際捕獲客流'}</th>
            </tr>
          </thead>
          <tbody>${topRows}</tbody>
        </table>`;
    } else if (activeTab === 'tracks') {
      const trRows = fin.rows.map((r) => {
        const nextTrack = r.cfg.track === 'single' ? 'double' : (r.cfg.track === 'double' ? 'quad' : null);
        const nextTrackInfo = nextTrack ? TRACK_TIERS[nextTrack] : null;
        const canSig = r.cfg.signal !== 'etcs3';
        return `
          <tr>
            <td><span class="v43-dot" style="background:${r.line.color}"></span><strong>${r.line.name}</strong></td>
            <td>${en ? r.track.en : r.track.zh}</td>
            <td>${en ? r.sig.en : r.sig.zh}</td>
            <td><strong>${r.maxTph} ${en ? 'tph' : '班/時'}</strong> (${r.loadFactor}%)</td>
            <td>
              ${nextTrackInfo
                ? `<button class="v43-btn primary" data-upg-track="${r.line.id}" data-target="${nextTrack}">${en ? `Upgrade → ${nextTrackInfo.en} ($${nextTrackInfo.cost}M)` : `升級 ${nextTrackInfo.zh} ($${nextTrackInfo.cost}M)`}</button>`
                : `<span class="v43-pill direct">${en ? 'Max Quad-Track' : '已達四線滿級'}</span>`}
              ${canSig
                ? ` <button class="v43-btn ok" data-upg-sig="${r.line.id}">${en ? `ETCS L3 ($${SIGNAL_TIERS.etcs3.cost}M)` : `升級移動閉塞 ($${SIGNAL_TIERS.etcs3.cost}M)`}</button>`
                : ` <span class="v43-pill transfer">ETCS L3</span>`}
            </td>
          </tr>`;
      }).join('');

      bodyHtml = `
        <div class="v43-kpi-row">
          <div class="v43-kpi"><strong>${fin.rows.length}</strong><span>${en ? 'Managed Lines' : '納管營運線路'}</span></div>
          <div class="v43-kpi ok"><strong>${fin.rows.filter(r => r.cfg.track === 'quad').length}</strong><span>${en ? 'Quad-Track Express Lines' : '四線快慢分離幹線'}</span></div>
          <div class="v43-kpi"><strong>${fin.rows.filter(r => r.cfg.signal === 'etcs3').length}</strong><span>${en ? 'ETCS L3 Moving Block Lines' : '移動閉塞高密度線'}</span></div>
          <div class="v43-kpi"><strong>$${Math.round(net.cash).toLocaleString()}M</strong><span>${en ? 'Available Treasury' : '可用現金餘額'}</span></div>
        </div>
        <div id="v43-msg" class="v43-msg"></div>
        <table class="v43-table">
          <thead>
            <tr>
              <th>${en ? 'Line' : '線路名稱'}</th>
              <th>${en ? 'Track Tier' : '軌道等級'}</th>
              <th>${en ? 'Signaling' : '閉塞信號制式'}</th>
              <th>${en ? 'Max Capacity / Load' : '運能上限／負荷'}</th>
              <th>${en ? 'Engineering Upgrades' : '工程擴建與升級'}</th>
            </tr>
          </thead>
          <tbody>${trRows}</tbody>
        </table>`;
    } else if (activeTab === 'pnl') {
      const pnlRows = fin.rows.map((r) => {
        const badge = r.netProfit < 0
          ? `<span class="v43-pill deficit">${en ? 'Deficit Alert' : '🔴 赤字預警'}</span>`
          : `<span class="v43-pill profit">${en ? 'Profitable' : '🟢 穩健盈餘'}</span>`;
        const opts = Object.keys(PRICING_MODES).map((k) =>
          `<option value="${k}" ${r.cfg.pricing === k ? 'selected' : ''}>${en ? PRICING_MODES[k].en : PRICING_MODES[k].zh}</option>`
        ).join('');
        return `
          <tr>
            <td><span class="v43-dot" style="background:${r.line.color}"></span><strong>${r.line.name}</strong></td>
            <td>$${r.grossRev}M</td>
            <td>-$${r.opex}M</td>
            <td><strong>${r.netProfit >= 0 ? '+' : ''}$${r.netProfit}M</strong> ${badge}</td>
            <td><select class="v43-select" data-price-line="${r.line.id}">${opts}</select></td>
          </tr>`;
      }).join('');

      bodyHtml = `
        <div class="v43-kpi-row">
          <div class="v43-kpi ${fin.totalMonthlyProfit >= 0 ? 'ok' : 'warn'}"><strong>${fin.totalMonthlyProfit >= 0 ? '+' : ''}$${fin.totalMonthlyProfit}M</strong><span>${en ? 'Net Monthly Profit' : '全網月度淨利潤'}</span></div>
          <div class="v43-kpi ${deficitCount ? 'warn' : 'ok'}"><strong>${deficitCount}</strong><span>${en ? 'Lines in Deficit' : '赤字預警線路數'}</span></div>
          <div class="v43-kpi"><strong>-$${fin.monthlyInterest}M</strong><span>${en ? 'Monthly Bond Interest' : '月度債券利息支出'}</span></div>
          <div class="v43-kpi"><strong>${fin.rating}</strong><span>${en ? 'Sovereign Credit Rating' : '企業信用評級'}</span></div>
        </div>
        <div id="v43-msg" class="v43-msg"></div>
        <table class="v43-table">
          <thead>
            <tr>
              <th>${en ? 'Line' : '線路名稱'}</th>
              <th>${en ? 'Monthly Rev' : '月營收'}</th>
              <th>${en ? 'Energy & Maint' : '電費與維保'}</th>
              <th>${en ? 'Net P&L' : '月淨利潤'}</th>
              <th>${en ? 'Pricing Strategy' : '動態票價彈性策略'}</th>
            </tr>
          </thead>
          <tbody>${pnlRows}</tbody>
        </table>`;
    } else if (activeTab === 'bonds') {
      const ratePct = (fin.coupon * 100).toFixed(1);
      const activeBondsHtml = store.bonds.length
        ? store.bonds.map((b, idx) => `
            <tr>
              <td><strong>${b.label}</strong></td>
              <td>$${b.principal}M</td>
              <td>${(b.rate * 100).toFixed(1)}% / ${en ? 'yr' : '年'}</td>
              <td>$${((b.principal * b.rate) / 12).toFixed(1)}M / ${en ? 'mo' : '月'}</td>
              <td><button class="v43-btn ok" data-repay-bond="${idx}">${en ? `Repay $${b.principal}M` : `提前清償 $${b.principal}M`}</button></td>
            </tr>`).join('')
        : `<tr><td colspan="5" style="color:#64748b">${en ? 'No active rail bonds issued. Debt-free balance sheet.' : '目前無未償鐵道債券，財務槓桿為零。'}</td></tr>`;

      bodyHtml = `
        <div class="v43-kpi-row">
          <div class="v43-kpi ok"><strong>${fin.rating}</strong><span>${en ? 'Credit Rating' : '目前信用評級'}</span></div>
          <div class="v43-kpi"><strong>${ratePct}%</strong><span>${en ? 'Live Coupon Rate' : '當前發債年利率'}</span></div>
          <div class="v43-kpi ${fin.totalDebt > 0 ? 'warn' : 'ok'}"><strong>$${fin.totalDebt}M</strong><span>${en ? 'Total Bond Principal' : '未償債券總本金'}</span></div>
          <div class="v43-kpi"><strong>$${Math.round(net.cash).toLocaleString()}M</strong><span>${en ? 'Treasury Cash' : '可用現金餘額'}</span></div>
        </div>
        <div id="v43-msg" class="v43-msg"></div>
        <div class="v43-bond-grid">
          <div class="v43-bond-card">
            <h4>🏦 ${en ? '5-Year Corridor Expansion Bond ($500M)' : '5 年期幹線擴建債券（$500M）'}</h4>
            <p>${en ? `Instant $500M cash injection at ${ratePct}% annual coupon. Ideal for Quad-Track or ETCS L3 upgrades.` : `立即注資 $500M 現金至國庫，年息 ${ratePct}%，適合用來升級四線快慢分離或移動閉塞。`}</p>
            <div><button class="v43-btn primary" data-issue-bond="500">${en ? 'Issue $500M Bond' : '發行 $500M 債券'}</button></div>
          </div>
          <div class="v43-bond-card">
            <h4>🌐 ${en ? '10-Year Trans-Eurasian Mega Bond ($1,500M)' : '10 年期歐亞貫通超級債券（$1,500M）'}</h4>
            <p>${en ? `Instant $1,500M cash injection at ${(fin.coupon * 100 + 0.6).toFixed(1)}% annual coupon for intercontinental trunks.` : `立即注資 $1,500M 現金，年息 ${(fin.coupon * 100 + 0.6).toFixed(1)}%，專為跨洲大動脈融資。`}</p>
            <div><button class="v43-btn primary" data-issue-bond="1500">${en ? 'Issue $1,500M Bond' : '發行 $1,500M 債券'}</button></div>
          </div>
        </div>
        <table class="v43-table">
          <thead>
            <tr>
              <th>${en ? 'Bond Tranche' : '債券批次'}</th>
              <th>${en ? 'Principal' : '本金'}</th>
              <th>${en ? 'Coupon' : '年利率'}</th>
              <th>${en ? 'Monthly Interest' : '月付利息'}</th>
              <th>${en ? 'Action' : '操作'}</th>
            </tr>
          </thead>
          <tbody>${activeBondsHtml}</tbody>
        </table>`;
    }

    modal.innerHTML = `
      <div class="v43-head">
        <div>
          <h3>📈 ${en ? 'O-D Gravity Demand, Track Engineering & Rail Bonds (V43)' : '真實 O-D 客流矩陣、軌道工程與鐵道債券中心（V43）'}</h3>
          <div class="v43-head-sub">${en ? 'Gravity passenger routing · Single/Double/Quad Track · ETCS L3 · Per-line P&L & Bond Finance' : '重力模型起訖點客流・單／複／四線升級・ETCS L3 移動閉塞・單線損益表與發債融資'}</div>
        </div>
        <button type="button" class="v43-close" id="v43-close-btn">${en ? 'Close (Esc)' : '關閉 (Esc)'}</button>
      </div>
      <div class="v43-tabs">
        <button type="button" class="v43-tab ${activeTab === 'od' ? 'active' : ''}" data-tab="od">🌐 ${en ? 'O-D Gravity Matrix' : 'O-D 重力客流矩陣'}</button>
        <button type="button" class="v43-tab ${activeTab === 'tracks' ? 'active' : ''}" data-tab="tracks">🛤️ ${en ? 'Tracks & ETCS Signals' : '複線／四線與信號升級'}</button>
        <button type="button" class="v43-tab ${activeTab === 'pnl' ? 'active' : ''}" data-tab="pnl">💹 ${en ? 'Line P&L & Pricing' : '單線損益與票價彈性'}</button>
        <button type="button" class="v43-tab ${activeTab === 'bonds' ? 'active' : ''}" data-tab="bonds">🏦 ${en ? 'Rail Bonds & Credit' : '鐵道債券與信用評級'}</button>
      </div>
      <div class="v43-body">${bodyHtml}</div>
    `;

    modal.querySelector('#v43-close-btn').addEventListener('click', closeV43);
    modal.querySelectorAll('.v43-tab').forEach((b) => {
      b.addEventListener('click', () => { activeTab = b.dataset.tab; renderV43(); });
    });

    // Track upgrade buttons
    modal.querySelectorAll('[data-upg-track]').forEach((b) => {
      b.addEventListener('click', () => {
        const lid = b.dataset.upgTrack;
        const target = b.dataset.target;
        const info = TRACK_TIERS[target];
        if (!info) return;
        adjustCash(-info.cost);
        getLineConfig(lid).track = target;
        saveStore();
        renderV43();
        showMsg(en ? `Upgraded line to ${info.en} (-$${info.cost}M).` : `已升級軌道至「${info.zh}」（扣除 $${info.cost}M）。`);
      });
    });

    // Signal upgrade buttons
    modal.querySelectorAll('[data-upg-sig]').forEach((b) => {
      b.addEventListener('click', () => {
        const lid = b.dataset.upgSig;
        const cost = SIGNAL_TIERS.etcs3.cost;
        adjustCash(-cost);
        getLineConfig(lid).signal = 'etcs3';
        saveStore();
        renderV43();
        showMsg(en ? `Installed ETCS Level 3 Moving Block (-$${cost}M). Capacity +40%!` : `已升級 ETCS L3 移動閉塞（扣除 $${cost}M），運能上限提升 40%！`);
      });
    });

    // Pricing strategy selects
    modal.querySelectorAll('[data-price-line]').forEach((sel) => {
      sel.addEventListener('change', () => {
        getLineConfig(sel.dataset.priceLine).pricing = sel.value;
        saveStore();
        renderV43();
        showMsg(en ? 'Updated line fare elasticity strategy.' : '已更新路線動態票價彈性策略。');
      });
    });

    // Issue Bond buttons
    modal.querySelectorAll('[data-issue-bond]').forEach((b) => {
      b.addEventListener('click', () => {
        const principal = Number(b.dataset.issueBond);
        const rate = principal >= 1500 ? fin.coupon + 0.006 : fin.coupon;
        store.bonds.push({
          id: 'B' + Date.now(),
          label: principal >= 1500 ? (en ? '10Y Mega Bond' : '10 年期超級債券') : (en ? '5Y Corridor Bond' : '5 年期幹線債券'),
          principal,
          rate,
          issuedAt: new Date().toISOString()
        });
        adjustCash(principal);
        saveStore();
        renderV43();
        showMsg(en ? `Issued $${principal}M rail bond! Funds added to treasury.` : `已成功發行 $${principal}M 鐵道債券，資金已即時入帳！`);
      });
    });

    // Repay Bond buttons
    modal.querySelectorAll('[data-repay-bond]').forEach((b) => {
      b.addEventListener('click', () => {
        const idx = Number(b.dataset.repayBond);
        const bond = store.bonds[idx];
        if (!bond) return;
        adjustCash(-bond.principal);
        store.bonds.splice(idx, 1);
        saveStore();
        renderV43();
        showMsg(en ? `Repaid $${bond.principal}M bond principal.` : `已提前清償 $${bond.principal}M 債券本金！`);
      });
    });
  }

  /* ------------------------------------------------------------------------
     5. WIRE INTO V34 MORE MENU & ESC KEY
     ------------------------------------------------------------------------ */
  function wireIntoMoreMenu() {
    const menu = document.getElementById('v34-more-menu');
    if (!menu) return;
    const en = isEnglishUI();
    let btn = document.getElementById('v43-menu-econ-btn');
    if (!btn) {
      btn = document.createElement('button');
      btn.id = 'v43-menu-econ-btn';
      btn.type = 'button';
      btn.className = 'v34-more-item';
      btn.style.cssText = 'display:flex;align-items:center;gap:8px;width:100%;text-align:left;';
      btn.addEventListener('click', () => {
        menu.classList.remove('open');
        openV43('od');
      });
      menu.prepend(btn);
    }
    btn.textContent = en ? '📈 O-D Demand, Tracks & Bonds (V43)' : '📈 客流・複線・債券中心（V43）';
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const ov = document.getElementById('v43-overlay');
      if (ov && ov.classList.contains('open')) {
        closeV43();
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
  setTimeout(wireIntoMoreMenu, 600);

  window.V43_SIM_ECON = {
    version: '43.0',
    open: openV43,
    close: closeV43,
    computeODMatrix: () => computeODMatrix(getNormalizedNetwork()),
    computeLineFinancials: () => computeLineFinancials(getNormalizedNetwork())
  };
})();
