/* ==========================================================================
   V16 Official Railway Company Online Booking & Live Tracking Portal
   assets/v16_rail_portal.js
   ========================================================================== */
(function () {
  'use strict';

  const BRAND_KEY = 'v16_rail_operator_brand';
  const LOGOS = [
    { id: 'imperial', name: '復古金翼徽章', url: 'assets/operator/logo_imperial_wing.webp' },
    { id: 'maglev',   name: '未來磁浮徽章', url: 'assets/operator/logo_maglev_aero.webp' },
    { id: 'silk',     name: '絲路羅盤徽章', url: 'assets/operator/logo_silk_compass.webp' }
  ];

  const CABINS = [
    {
      id: 'standard',
      name: '標準座艙 Standard Class',
      mult: 1.0,
      img: 'assets/operator/cabin_standard.webp',
      tag: '高性價比 · 全景大窗',
      desc: '寬敞人體工學 2+2 座椅、免費高速 6G Wi-Fi、每座配備獨立電源與多語種行車資訊屏。'
    },
    {
      id: 'business',
      name: '商務頭等艙 First / Business',
      mult: 1.85,
      img: 'assets/operator/cabin_business.webp',
      tag: '獨立包廂 · 迎賓香檳',
      desc: '全平躺真皮獨立艙位、胡桃木工作桌、候車室貴賓廳通行證與免費精選現磨咖啡及輕食。'
    },
    {
      id: 'sleeper',
      name: '豪華臥鋪套房 Luxury Sleeper',
      mult: 2.6,
      img: 'assets/operator/cabin_sleeper.webp',
      tag: '跨洲夜行 · 獨立衛浴',
      desc: '柚木手工裝潢私人套房、五星級床品與黃銅閱讀燈，伴隨夜色穿越亞歐大陸與雪山峽谷。'
    },
    {
      id: 'dining',
      name: '全景觀景餐車 Panorama Dining',
      mult: 1.35,
      img: 'assets/operator/cabin_dining.webp',
      tag: '270° 穹頂 · 沿線駅弁',
      desc: '弧形全玻璃穹頂景觀車廂，由主廚現製沿線特色火車便當（駅弁）與精選佐餐佳釀。'
    }
  ];

  let activeTab = 'booking';
  let activeLineFilter = '';
  let lastETicket = null;
  let portalRefreshTimer = null;

  function loadBrand() {
    try {
      const saved = JSON.parse(localStorage.getItem(BRAND_KEY) || 'null');
      if (saved && saved.name) return saved;
    } catch (_) {}
    return {
      name: '歐亞聯運高速鐵道株式會社',
      enName: 'EurAsia Rail Express',
      slogan: '以 600 km/h 連結六大洲 · Connecting Continents at the Speed of Tomorrow',
      logoIdx: 0
    };
  }

  function saveBrand(b) {
    try { localStorage.setItem(BRAND_KEY, JSON.stringify(b)); } catch (_) {}
  }

  function getApi() {
    return window.__RAIL_API || null;
  }

  function getGameState() {
    const api = getApi();
    return api && api.getState ? api.getState() : null;
  }

  function getCityById(st, id) {
    if (!st || !st.cities) return { id, name: id, country: '' };
    return st.cities.find(c => c.id === id) || { id, name: id, country: '' };
  }

  function findTrackBetween(st, a, b) {
    if (!st || !st.tracks) return null;
    return st.tracks.find(t => (t.a === a && t.b === b) || (t.a === b && t.b === a)) || null;
  }

  function getStockById(stockId) {
    const api = getApi();
    const list = (api && api.getRollingStock) ? api.getRollingStock() : [];
    return list.find(s => s.id === stockId) || { name: stockId || '高速列車', maxSpeed: 300, maglev: false };
  }

  // Estimate realistic ride duration in minutes between stop indices on a line
  function calcSegmentStats(st, line, idxA, idxB) {
    const stock = getStockById(line.stockId);
    const step = idxB >= idxA ? 1 : -1;
    let totalKm = 0;
    let totalMin = 0;
    const stopCount = Math.abs(idxB - idxA);
    for (let i = idxA; i !== idxB; i += step) {
      const u = line.stops[i];
      const v = line.stops[i + step];
      const tr = findTrackBetween(st, u, v);
      const km = tr ? (tr.distKm || 260) : 260;
      const spd = Math.min(stock.maxSpeed || 300, tr ? (tr.maxSpeed || 280) : 280) * 0.82;
      totalKm += km;
      totalMin += (km / Math.max(80, spd)) * 60 + 4; // +4m dwell/accel per stop
    }
    const baseFare = Math.round((totalKm * 0.22 + 18) * (line.fareMul || 1.0) * (stock.maglev ? 1.35 : 1.0));
    return {
      km: Math.round(totalKm),
      minutes: Math.max(12, Math.round(totalMin)),
      stops: stopCount,
      baseFare: Math.max(12, baseFare),
      stock
    };
  }

  function formatDuration(mins) {
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return h > 0 ? `${h}小時 ${m}分` : `${m}分鐘`;
  }

  function getTrainPax(t) {
    if (!t) return 0;
    if (typeof t.totalPax === 'number' && Number.isFinite(t.totalPax)) return Math.round(t.totalPax);
    if (typeof t.pax === 'number' && Number.isFinite(t.pax)) return Math.round(t.pax);
    if (t.pax && typeof t.pax === 'object') {
      return Math.round(Object.values(t.pax).reduce((sum, v) => sum + (Number(v) || 0), 0));
    }
    return 0;
  }

  function formatClock(totalMin) {
    const m = ((Math.round(totalMin) % 1440) + 1440) % 1440;
    const hh = String(Math.floor(m / 60)).padStart(2, '0');
    const mm = String(m % 60).padStart(2, '0');
    return `${hh}:${mm}`;
  }

  function getConnectedCityIds(st) {
    const set = new Set();
    if (!st) return [];
    (st.lines || []).forEach(l => (l.stops || []).forEach(id => set.add(id)));
    if (set.size === 0) {
      (st.tracks || []).forEach(t => { set.add(t.a); set.add(t.b); });
    }
    return Array.from(set);
  }

  // Search direct + 1-transfer itineraries across player's active lines
  function searchItineraries(st, fromId, toId) {
    if (!st || !st.lines || !fromId || !toId || fromId === toId) return [];
    const results = [];
    const nowMin = ((st.simHour || 9) * 60) + (st.simMin || 0);

    // 1. Direct lines
    st.lines.forEach((line, lIdx) => {
      const iA = line.stops.indexOf(fromId);
      const iB = line.stops.indexOf(toId);
      if (iA !== -1 && iB !== -1 && iA !== iB) {
        const stats = calcSegmentStats(st, line, iA, iB);
        const lineTrains = (st.trains || []).filter(t => t.lineId === line.id);
        const totalCap = lineTrains.reduce((a, t) => a + (t.cap || 400), 0) || 400;
        const totalPax = lineTrains.reduce((a, t) => a + getTrainPax(t), 0);
        const loadPct = Math.min(99, Math.round((totalPax / Math.max(1, totalCap)) * 100));
        const depMin = nowMin + 12 + ((lIdx * 17) % 45);
        results.push({
          type: 'direct',
          line,
          fromId,
          toId,
          depTime: formatClock(depMin),
          arrTime: formatClock(depMin + stats.minutes),
          minutes: stats.minutes,
          km: stats.km,
          stops: stats.stops,
          baseFare: stats.baseFare,
          loadPct,
          seatsLeft: Math.max(4, Math.round((1 - loadPct / 100) * 180)),
          trainId: lineTrains[0] ? lineTrains[0].id : null,
          stock: stats.stock
        });
      }
    });

    // 2. 1-transfer itineraries
    if (results.length < 4) {
      for (const l1 of st.lines) {
        const iA = l1.stops.indexOf(fromId);
        if (iA === -1) continue;
        for (const l2 of st.lines) {
          if (l1.id === l2.id) continue;
          const iB = l2.stops.indexOf(toId);
          if (iB === -1) continue;
          const hub = l1.stops.find(s => s !== fromId && s !== toId && l2.stops.includes(s));
          if (!hub) continue;
          const s1 = calcSegmentStats(st, l1, iA, l1.stops.indexOf(hub));
          const s2 = calcSegmentStats(st, l2, l2.stops.indexOf(hub), iB);
          const totalMin = s1.minutes + s2.minutes + 15;
          const depMin = nowMin + 18;
          results.push({
            type: 'transfer',
            line: l1,
            line2: l2,
            hubId: hub,
            fromId,
            toId,
            depTime: formatClock(depMin),
            arrTime: formatClock(depMin + totalMin),
            minutes: totalMin,
            km: s1.km + s2.km,
            stops: s1.stops + s2.stops,
            baseFare: Math.round((s1.baseFare + s2.baseFare) * 0.92),
            loadPct: 62,
            seatsLeft: 48,
            trainId: ((st.trains || []).find(t => t.lineId === l1.id) || {}).id || null,
            stock: s1.stock
          });
          if (results.length >= 6) break;
        }
        if (results.length >= 6) break;
      }
    }

    return results.sort((a, b) => a.minutes - b.minutes);
  }

  function generatePseudoQrSvg(seedStr) {
    let h = 2166136261;
    for (let i = 0; i < seedStr.length; i++) {
      h ^= seedStr.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    const cells = 11;
    const size = 99;
    const step = size / cells;
    let rects = '';
    for (let y = 0; y < cells; y++) {
      for (let x = 0; x < cells; x++) {
        const corner = (x < 3 && y < 3) || (x >= cells - 3 && y < 3) || (x < 3 && y >= cells - 3);
        const bit = corner || (((h >>> ((x * 7 + y * 13) % 24)) ^ (x * 31 + y * 17)) & 1);
        if (bit) {
          rects += `<rect x="${(x * step).toFixed(1)}" y="${(y * step).toFixed(1)}" width="${step.toFixed(1)}" height="${step.toFixed(1)}" fill="#0f172a"/>`;
        }
      }
    }
    return `<svg viewBox="0 0 ${size} ${size}" width="92" height="92" style="background:#fff;padding:4px;border:1px solid #cbd5e1;border-radius:6px;">${rects}</svg>`;
  }

  function escHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  // --------------------------------------------------------------------------
  // Render Tabs inside Portal Modal
  // --------------------------------------------------------------------------
  function renderBookingTab(st) {
    const cityIds = getConnectedCityIds(st);
    const lines = (st && st.lines) || [];
    if (cityIds.length < 2 || lines.length === 0) {
      return `
        <div class="v16-card" style="text-align:center;padding:34px 20px;">
          <div style="font-size:34px;margin-bottom:8px;">🚄</div>
          <div style="font-size:16px;font-weight:800;color:#0f172a;">尚未開辦客運班次</div>
          <div style="font-size:13px;color:#64748b;margin-top:6px;">請先在右側「路線調度」開通至少一條列車交路，官網訂票系統與即時時刻表將立即自動上線。</div>
        </div>`;
    }

    const prevFrom = document.getElementById('v16-book-from')?.value || lines[0].stops[0];
    const prevTo = document.getElementById('v16-book-to')?.value || lines[0].stops[lines[0].stops.length - 1];
    const prevClass = document.getElementById('v16-book-class')?.value || 'standard';
    const prevPax = parseInt(document.getElementById('v16-book-pax')?.value || '1', 10) || 1;

    const opts = cityIds.map(id => {
      const c = getCityById(st, id);
      return `<option value="${escHtml(id)}">${escHtml(c.name)}</option>`;
    }).join('');

    const cabinObj = CABINS.find(c => c.id === prevClass) || CABINS[0];
    const trips = searchItineraries(st, prevFrom, prevTo);

    const tripsHtml = trips.length ? trips.map((t, idx) => {
      const fare = Math.round(t.baseFare * cabinObj.mult * prevPax);
      const loadBadge = t.loadPct >= 88
        ? `<span class="v16-pill rose">熱銷 · 僅餘 ${t.seatsLeft} 席</span>`
        : t.loadPct >= 60
          ? `<span class="v16-pill amber">尚餘 ${t.seatsLeft} 席 (${t.loadPct}%)</span>`
          : `<span class="v16-pill green">空席充裕 (${t.loadPct}%)</span>`;
      const routeTitle = t.type === 'direct'
        ? `<strong>${escHtml(t.line.name)}</strong> · ${escHtml(t.stock.name)}`
        : `<strong>${escHtml(t.line.name)}</strong> ➔ <span style="color:#b45309">於 ${escHtml(getCityById(st, t.hubId).name)} 轉乘</span> ➔ <strong>${escHtml(t.line2.name)}</strong>`;
      return `
        <div class="v16-trip-card">
          <div>
            <div style="font-size:12px;color:#334155;margin-bottom:6px;">
              <span style="display:inline-block;width:9px;height:9px;border-radius:50%;background:${t.line.color || '#2563eb'};margin-right:5px;"></span>
              ${routeTitle}
            </div>
            <div class="v16-trip-times">
              <div>
                <div class="v16-time-big">${t.depTime}</div>
                <div style="font-size:11px;color:#64748b;">${escHtml(getCityById(st, t.fromId).name)}</div>
              </div>
              <div class="v16-duration-bar">
                ${formatDuration(t.minutes)} · ${t.km.toLocaleString()} km · 途經 ${t.stops} 區間
              </div>
              <div style="text-align:right;">
                <div class="v16-time-big">${t.arrTime}</div>
                <div style="font-size:11px;color:#64748b;">${escHtml(getCityById(st, t.toId).name)}</div>
              </div>
            </div>
            <div class="v16-amenity-row">
              ${t.stock.maglev ? '<span class="v16-pill purple">⚡ 600km/h 超導磁浮</span>' : '<span class="v16-pill">🚄 高速電氣化</span>'}
              ${t.line.dining ? '<span class="v16-pill amber">🍽️ 景觀餐車 & 駅弁</span>' : ''}
              ${t.line.green ? '<span class="v16-pill green">🛋️ 綠色頭等艙</span>' : ''}
              <span class="v16-pill">📶 6G Wi-Fi</span>
              ${loadBadge}
            </div>
          </div>
          <div style="text-align:right;">
            <div style="font-size:11px;color:#64748b;">${escHtml(cabinObj.name)} × ${prevPax}人</div>
            <div style="font-size:22px;font-weight:900;color:#0f294d;font-variant-numeric:tabular-nums;">HK$ ${fare.toLocaleString()}</div>
            <div style="font-size:10.5px;color:#059669;">含電子車票與免費改簽</div>
          </div>
          <div>
            <button class="v16-primary-btn v16-book-now-btn" data-trip-idx="${idx}">立即出票</button>
          </div>
        </div>`;
    }).join('') : `
      <div class="v16-card" style="margin-top:12px;text-align:center;color:#64748b;">
        找不到「${escHtml(getCityById(st, prevFrom).name)} → ${escHtml(getCityById(st, prevTo).name)}」的直達或一次轉乘班次。請調整起訖站，或在地圖鋪設新交路！
      </div>`;

    const eticketHtml = lastETicket ? `
      <div class="v16-eticket">
        <div class="v16-eticket-main">
          <div class="v16-eticket-head">
            <div>
              <span class="v16-pill green">✓ 電子車票已確認 ISSUED</span>
              <span style="font-size:12px;font-weight:800;color:#0f294d;margin-left:8px;">訂位代號 PNR: ${escHtml(lastETicket.pnr)}</span>
            </div>
            <div style="font-size:12px;font-weight:700;color:#64748b;">${escHtml(lastETicket.lineName)}</div>
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:12px;">
            <div>
              <div style="font-size:11px;color:#64748b;">出發 DEPART</div>
              <div style="font-size:20px;font-weight:900;color:#0f172a;">${escHtml(lastETicket.fromName)} <span style="color:#2563eb;">${lastETicket.depTime}</span></div>
            </div>
            <div style="font-size:12px;font-weight:700;color:#475569;">➔ ${formatDuration(lastETicket.minutes)} ➔</div>
            <div style="text-align:right;">
              <div style="font-size:11px;color:#64748b;">抵達 ARRIVE</div>
              <div style="font-size:20px;font-weight:900;color:#0f172a;">${escHtml(lastETicket.toName)} <span style="color:#2563eb;">${lastETicket.arrTime}</span></div>
            </div>
          </div>
          <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;background:#f8fafc;padding:10px;border-radius:8px;font-size:12px;">
            <div><span style="color:#64748b;display:block;font-size:10px;">艙等 CLASS</span><strong>${escHtml(lastETicket.cabinName)}</strong></div>
            <div><span style="color:#64748b;display:block;font-size:10px;">車廂 / 座位</span><strong>Car ${lastETicket.car} · ${lastETicket.seat}</strong></div>
            <div><span style="color:#64748b;display:block;font-size:10px;">檢票月台</span><strong>${lastETicket.platform} 號月台</strong></div>
            <div><span style="color:#64748b;display:block;font-size:10px;">總票價</span><strong style="color:#059669;">HK$ ${lastETicket.fare.toLocaleString()}</strong></div>
          </div>
        </div>
        <div class="v16-eticket-stub">
          ${generatePseudoQrSvg(lastETicket.pnr + lastETicket.fromName)}
          <div style="font-size:10.5px;color:#475569;font-weight:700;">掃描進站 · GATE READY</div>
          ${lastETicket.trainId ? `<button class="v16-primary-btn" id="v16-track-booked-train" style="padding:5px 10px;font-size:11px;">🚄 進入此班車駕駛室</button>` : ''}
        </div>
      </div>` : '';

    // Cache current search results on window for booking button handler
    window.__V16_LAST_SEARCH_TRIPS = trips;

    return `
      <div class="v16-card">
        <div class="v16-section-title">
          <span>🎫 實時網上訂票與行程查詢</span>
          <span style="font-size:11.5px;font-weight:600;color:#64748b;">票價與餘票即時連動遊戲內營運數據</span>
        </div>
        <div class="v16-booking-form">
          <div class="v16-field">
            <label>出發車站 Origin</label>
            <select id="v16-book-from">${opts}</select>
          </div>
          <button class="v16-swap-btn" id="v16-book-swap" title="互換起訖站">⇄</button>
          <div class="v16-field">
            <label>目的地 Destination</label>
            <select id="v16-book-to">${opts}</select>
          </div>
          <div class="v16-field">
            <label>艙等 Cabin</label>
            <select id="v16-book-class">
              ${CABINS.map(c => `<option value="${c.id}" ${c.id === prevClass ? 'selected' : ''}>${c.name.split(' ')[0]}</option>`).join('')}
            </select>
          </div>
          <div class="v16-field">
            <label>人數 Pax</label>
            <select id="v16-book-pax">
              ${[1, 2, 3, 4].map(n => `<option value="${n}" ${n === prevPax ? 'selected' : ''}>${n} 位成人</option>`).join('')}
            </select>
          </div>
          <button class="v16-primary-btn" id="v16-book-search-btn">🔍 查詢班次</button>
        </div>
      </div>
      ${eticketHtml}
      <div style="margin-top:14px;">
        <div class="v16-section-title">
          <span>可預訂班次（共 ${trips.length} 班）</span>
          <span style="font-size:11.5px;color:#475569;font-weight:600;">當前檢視艙等：${escHtml(cabinObj.name)}</span>
        </div>
        ${tripsHtml}
      </div>
      <div style="margin-top:18px;">
        <div class="v16-section-title"><span>✨ 艙等實景預覽（點擊切換訂票艙等）</span></div>
        <div class="v16-photo-grid-2">
          ${CABINS.map(c => `
            <div class="v16-photo-card v16-pick-cabin-card" data-cabin="${c.id}" style="cursor:pointer;${c.id === prevClass ? 'border:2px solid #2563eb;box-shadow:0 0 0 3px rgba(37,99,235,0.14);' : ''}">
              <img src="${c.img}" alt="${escHtml(c.name)}">
              <div class="v16-photo-card-body">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                  <strong style="font-size:13.5px;color:#0f172a;">${escHtml(c.name)}</strong>
                  <span class="v16-pill">${escHtml(c.tag)}</span>
                </div>
                <p style="font-size:11.5px;color:#475569;margin-top:5px;line-height:1.5;">${escHtml(c.desc)}</p>
              </div>
            </div>`).join('')}
        </div>
      </div>`;
  }

  function renderFidsTab(st) {
    const cityIds = getConnectedCityIds(st);
    const lines = (st && st.lines) || [];
    if (cityIds.length === 0 || lines.length === 0) {
      return `<div class="v16-card" style="text-align:center;padding:30px;">尚未有營運班次可顯示發車看板。</div>`;
    }
    const selStation = document.getElementById('v16-fids-station')?.value || cityIds[0];
    const stCity = getCityById(st, selStation);
    const nowMin = ((st.simHour || 9) * 60) + (st.simMin || 0);

    const rows = [];
    lines.forEach((l, idx) => {
      const pos = l.stops.indexOf(selStation);
      if (pos === -1) return;
      const trains = (st.trains || []).filter(t => t.lineId === l.id);
      const stock = getStockById(l.stockId);
      const isTermStart = pos === 0;
      const isTermEnd = pos === l.stops.length - 1;
      const dests = [];
      if (!isTermEnd) dests.push({ dest: l.stops[l.stops.length - 1], dir: 1 });
      if (!isTermStart) dests.push({ dest: l.stops[0], dir: -1 });
      dests.forEach((d, dIdx) => {
        const dep = nowMin + 4 + ((idx * 11 + dIdx * 7) % 55);
        const tr = trains[dIdx % Math.max(1, trains.length)];
        const load = tr ? Math.round((getTrainPax(tr) / Math.max(1, tr.cap || 400)) * 100) : 45;
        const loadIcon = load >= 88 ? '<span style="color:#fb7185;">× 滿座</span>' : load >= 55 ? '<span style="color:#fbbf24;">△ 尚餘</span>' : '<span style="color:#4ade80;">○ 空席</span>';
        const delayed = tr && (tr.delaySec || 0) > 12;
        const status = delayed
          ? `<span style="color:#fb7185;font-weight:800;">延誤 +${Math.round(tr.delaySec / 3)}m</span>`
          : (dep - nowMin <= 8
              ? `<span style="color:#fbbf24;font-weight:800;">● 檢票進站</span>`
              : `<span style="color:#4ade80;font-weight:800;">準點 ON TIME</span>`);
        rows.push({
          depMin: dep,
          timeStr: formatClock(dep),
          code: `${stock.maglev ? 'M' : 'G'}${100 + idx * 12 + dIdx}`,
          lineName: l.name,
          color: l.color || '#38bdf8',
          destName: getCityById(st, d.dest).name,
          platform: `${(idx % 8) + 1}A`,
          stockName: stock.name,
          loadIcon,
          status
        });
      });
    });
    rows.sort((a, b) => a.depMin - b.depMin);

    return `
      <div class="v16-card" style="margin-bottom:14px;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">
        <div style="font-size:14px;font-weight:800;color:#0f172a;">📺 選擇車站查看即時 LED 發車資訊看板（FIDS）</div>
        <select id="v16-fids-station" style="padding:7px 12px;border-radius:8px;border:1px solid #cbd5e1;font-weight:700;font-size:13px;">
          ${cityIds.map(id => `<option value="${escHtml(id)}" ${id === selStation ? 'selected' : ''}>${escHtml(getCityById(st, id).name)}</option>`).join('')}
        </select>
      </div>
      <div class="v16-fids-board">
        <div class="v16-fids-head">
          <span>DEPARTURES · ${escHtml(stCity.name)} 綜合交通樞紐</span>
          <span>LOCAL ${formatClock(nowMin)}</span>
        </div>
        <table class="v16-fids-table">
          <thead>
            <tr>
              <th>時刻 TIME</th>
              <th>車次 TRAIN</th>
              <th>路線 SERVICE</th>
              <th>開往 DESTINATION</th>
              <th>月台 PLAT</th>
              <th>車型 STOCK</th>
              <th>座位 LOAD</th>
              <th>狀態 STATUS</th>
            </tr>
          </thead>
          <tbody>
            ${rows.length ? rows.map(r => `
              <tr>
                <td style="color:#fbbf24;font-weight:800;">${r.timeStr}</td>
                <td style="color:#38bdf8;font-weight:800;">${r.code}</td>
                <td><span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:${r.color};margin-right:6px;"></span>${escHtml(r.lineName)}</td>
                <td style="font-weight:800;">${escHtml(r.destName)}</td>
                <td><span style="background:#1e293b;padding:2px 7px;border-radius:4px;color:#e2e8f0;">${r.platform}</span></td>
                <td style="color:#94a3b8;">${escHtml(r.stockName)}</td>
                <td>${r.loadIcon}</td>
                <td>${r.status}</td>
              </tr>`).join('') : `<tr><td colspan="8" style="text-align:center;color:#94a3b8;padding:24px;">此車站目前暫無直達開辦路線</td></tr>`}
          </tbody>
        </table>
      </div>`;
  }

  function renderRadarTab(st, focusLineId) {
    const lines = (st && st.lines) || [];
    if (lines.length === 0) {
      return `<div class="v16-card" style="text-align:center;padding:30px;">尚未開辦任何營運路線。</div>`;
    }

    const sortedLines = focusLineId
      ? [...lines].sort((a, b) => (a.id === focusLineId ? -1 : b.id === focusLineId ? 1 : 0))
      : lines;

    return `
      <div class="v16-section-title">
        <span>📡 實時列車運行雷達（共 ${lines.length} 條營運交路 · ${(st.trains || []).length} 組線上列車）</span>
        <span style="font-size:11.5px;color:#64748b;font-weight:600;">支援無限車站橫向捲動檢視</span>
      </div>
      ${sortedLines.map(l => {
        const trains = (st.trains || []).filter(t => t.lineId === l.id);
        const stock = getStockById(l.stockId);
        const otp = Math.round(((l.onTime || 0) / Math.max(1, l.arrivals || 1)) * 100);
        const fullStats = calcSegmentStats(st, l, 0, l.stops.length - 1);
        const isCircle = l.stops.length >= 3 && l.stops[0] === l.stops[l.stops.length - 1];
        const totalPax = trains.reduce((a, t) => a + getTrainPax(t), 0);
        const totalCap = trains.reduce((a, t) => a + (t.cap || 400), 0) || 400;
        const loadPct = Math.min(100, Math.round((totalPax / totalCap) * 100));

        // Build horizontal schematic diagram
        let trackHtml = '';
        l.stops.forEach((cid, idx) => {
          const c = getCityById(st, cid);
          trackHtml += `
            <div class="v16-stop-node">
              <div class="v16-stop-dot" style="border-color:${l.color || '#2563eb'};"></div>
              <div class="v16-stop-label">${escHtml(c.name)}</div>
            </div>`;
          if (idx < l.stops.length - 1) {
            const segTrains = trains.filter(tr =>
              (tr.fromIdx === idx && tr.toIdx === idx + 1) ||
              (tr.fromIdx === idx + 1 && tr.toIdx === idx)
            );
            const pips = segTrains.map(tr => {
              const pct = tr.fromIdx === idx ? tr.progress * 100 : (1 - tr.progress) * 100;
              const arrow = tr.fromIdx === idx ? '▸' : '◂';
              return `<span class="v16-train-pip" style="left:${Math.max(12, Math.min(88, pct)).toFixed(0)}%;background:${l.color || '#0f294d'};" title="時速 ${Math.round(tr.speedKmh || 0)} km/h · 載客 ${getTrainPax(tr)}/${tr.cap || 0}">${arrow} ${Math.round(tr.speedKmh || 0)}</span>`;
            }).join('');
            trackHtml += `<div class="v16-stop-seg" style="background:${l.color || '#3b82f6'}55;">${pips}</div>`;
          }
        });

        return `
          <div class="v16-radar-card" style="${l.id === focusLineId ? 'border:2px solid #2563eb;box-shadow:0 0 0 3px rgba(37,99,235,0.12);' : ''}">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                <span style="width:12px;height:12px;border-radius:50%;background:${l.color || '#2563eb'};display:inline-block;"></span>
                <strong style="font-size:14.5px;color:#0f172a;">${escHtml(l.name)}</strong>
                <span class="v16-pill">${l.stops.length} 站${isCircle ? ' · 🔄 環狀線' : ''}</span>
                <span class="v16-pill ${stock.maglev ? 'purple' : ''}">${escHtml(stock.name)}</span>
                <span class="v16-pill ${otp >= 85 ? 'green' : 'rose'}">準點 ${otp}%</span>
                <span class="v16-pill amber">全程 ${formatDuration(fullStats.minutes)} · ${fullStats.km.toLocaleString()} km</span>
              </div>
              <div style="display:flex;gap:6px;flex-wrap:wrap;">
                <button class="v16-primary-btn v16-radar-focus-btn" data-lid="${escHtml(l.id)}" style="padding:5px 10px;font-size:11.5px;">📍 地圖聚焦</button>
                <button class="v16-primary-btn v16-radar-filter-btn" data-lid="${escHtml(l.id)}" style="padding:5px 10px;font-size:11.5px;background:#0f766e;">🔍 僅顯示此線</button>
                ${trains[0] ? `<button class="v16-primary-btn v16-radar-cab-btn" data-tid="${escHtml(trains[0].id)}" style="padding:5px 10px;font-size:11.5px;background:#4338ca;">🚄 駕駛室</button>` : ''}
              </div>
            </div>
            <div style="display:flex;gap:16px;font-size:11.5px;color:#475569;margin-top:8px;flex-wrap:wrap;">
              <span>線上列車：<strong>${trains.length} 組</strong></span>
              <span>即時載客：<strong>${totalPax.toLocaleString()} / ${totalCap.toLocaleString()} (${loadPct}%)</strong></span>
              <span>票價倍率：<strong>${(l.fareMul || 1).toFixed(1)}x</strong></span>
              <span>月度客運量：<strong>${Math.round(l.paxMonth || 0).toLocaleString()} 人次</strong></span>
            </div>
            <div class="v16-route-track-wrap">
              <div class="v16-route-track">${trackHtml}</div>
            </div>
          </div>`;
      }).join('')}`;
  }

  function renderCabinsTab(st) {
    const lines = (st && st.lines) || [];
    const diningLines = lines.filter(l => l.dining);
    const greenLines = lines.filter(l => l.green);
    return `
      <div class="v16-section-title">
        <span>🍽️ 客艙等級與全景餐飲服務</span>
        <span style="font-size:11.5px;color:#64748b;font-weight:600;">目前有 ${diningLines.length} 條路線附掛景觀餐車 · ${greenLines.length} 條提供綠色頭等艙</span>
      </div>
      <div class="v16-photo-grid-2">
        ${CABINS.map(c => `
          <div class="v16-photo-card">
            <img src="${c.img}" alt="${escHtml(c.name)}">
            <div class="v16-photo-card-body">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                <strong style="font-size:14.5px;color:#0f172a;">${escHtml(c.name)}</strong>
                <span class="v16-pill">${escHtml(c.tag)}</span>
              </div>
              <p style="font-size:12.5px;color:#475569;margin-top:6px;line-height:1.55;">${escHtml(c.desc)}</p>
              <div style="margin-top:8px;font-size:11.5px;color:#0f294d;font-weight:700;">票價係數：${c.mult.toFixed(2)}x 標準基準</div>
            </div>
          </div>`).join('')}
      </div>`;
  }

  function renderAboutTab(st, brand) {
    const tracks = (st && st.tracks) || [];
    const lines = (st && st.lines) || [];
    const trains = (st && st.trains) || [];
    const totalKm = Math.round(tracks.reduce((a, t) => a + (t.distKm || 0), 0));
    const connectedCnt = getConnectedCityIds(st).length;
    const avgOtp = lines.length
      ? Math.round(lines.reduce((a, l) => a + ((l.onTime || 0) / Math.max(1, l.arrivals || 1)) * 100, 0) / lines.length)
      : 99;
    const maglevCnt = tracks.filter(t => t.specId === 'maglev').length;
    const diningCnt = lines.filter(l => l.dining).length;

    const reviews = [];
    if (maglevCnt > 0) {
      reviews.push({ user: 'Kenji T. · 東京商務客', stars: '★★★★★', text: '超導磁浮 600 km/h 體驗太震撼了！比搭飛機少去安檢與接駁時間，準點率高得驚人。' });
    }
    if (diningCnt > 0) {
      reviews.push({ user: 'Claire M. · 巴黎旅遊作家', stars: '★★★★★', text: '270 度全景觀景餐車的火車便當非常精緻，一邊看河谷高架橋一邊用餐，根本是移動星級餐廳。' });
    }
    if (lines.some(l => (l.fareMul || 1) >= 1.4)) {
      reviews.push({ user: 'David W. · 跨城通勤族', stars: '★★★☆☆', text: '車廂很乾淨舒適，但部分熱門路線票價倍率偏高，希望公司推出常客月票優惠！' });
    }
    if (avgOtp < 85 && lines.length > 0) {
      reviews.push({ user: 'Amina K. · 科技顧問', stars: '★★☆☆☆', text: '最近高峰時段在樞紐站待避延誤比較嚴重，建議升級四線緩急分離或加開加班車。' });
    }
    reviews.push({ user: '陳先生 · 香港鐵道迷', stars: '★★★★★', text: `${brand.name} 的官網訂票與實時雷達超好用，可以一路看著自己坐的列車穿越歐亞大陸！` });
    reviews.push({ user: 'Sofia R. · 自由攝影師', stars: '★★★★☆', text: '豪華臥鋪套房的柚木裝潢和床品很有格調，一覺醒來就跨過了另一個洲的邊境。' });

    const customExecs = window.getV17Executives ? window.getV17Executives() : null;
    const staff = customExecs ? customExecs.map(e => ({
      name: e.name,
      role: `${e.title} · ${e.nation}`,
      img: e.img,
      quote: `「${e.motto}」`
    })) : [
      {
        name: '林映彤 · 首席行車調度長',
        role: 'Chief Rail Dispatcher (OCC)',
        img: 'assets/operator/staff_dispatcher.webp',
        quote: avgOtp >= 90
          ? `「目前全網平均準點率維持在 ${avgOtp}%，各樞紐閉塞區間流暢，建議持續擴展跨洲直通交路。」`
          : `「目前準點率降至 ${avgOtp}%，部分區間出現會車擁擠，建議升級複線／四線或增加月台股道。」`
      },
      {
        name: 'Dr. Lukas Weber · 總磁浮工程師',
        role: 'Chief Maglev & Track Engineer',
        img: 'assets/operator/staff_engineer.webp',
        quote: maglevCnt > 0
          ? `「我們已建成 ${maglevCnt} 段 600 km/h 超導磁浮導軌！全網總里程已突破 ${totalKm.toLocaleString()} 公里。」`
          : `「目前全網軌道總長 ${totalKm.toLocaleString()} 公里，升級時代後即可解鎖 600 km/h 超導磁浮導軌技術！」`
      },
      {
        name: 'Priya Sharma · 客運體驗總監',
        role: 'Director of Passenger Experience',
        img: 'assets/operator/staff_hospitality.webp',
        quote: diningCnt > 0
          ? `「已有 ${diningCnt} 條路線配備全景餐車，旅客對沿線駅弁與商務艙評價極高，回頭率穩步攀升！」`
          : `「建議在長途跨城交路上加掛景觀餐車與綠色車廂，能顯著提升客單價與旅客滿意度。」`
      }
    ];

    return `
      <div class="v16-photo-grid-2" style="margin-bottom:16px;">
        <div class="v16-photo-card">
          <img src="assets/operator/hq_occ_center.webp" alt="OCC 行車控制中心">
          <div class="v16-photo-card-body">
            <strong style="font-size:14px;">🏛️ 全球行車控制中心（OCC）</strong>
            <p style="font-size:12px;color:#475569;margin-top:4px;">24 小時全天候監控六大洲閉塞信號、電力牽引負荷與即時列車雷達調度。</p>
          </div>
        </div>
        <div class="v16-photo-card">
          <img src="assets/operator/hq_maglev_depot.webp" alt="高鐵與磁浮車輛基地">
          <div class="v16-photo-card-body">
            <strong style="font-size:14px;">🏭 高速與磁浮綜合車輛段</strong>
            <p style="font-size:12px;color:#475569;margin-top:4px;">負責全線 ${trains.length} 組現役高速與磁浮列車的精密檢修、重聯編組與夜間保養。</p>
          </div>
        </div>
      </div>

      <div class="v16-card" style="margin-bottom:16px;display:grid;grid-template-columns:repeat(4,1fr);gap:10px;text-align:center;">
        <div><div style="font-size:11px;color:#64748b;">營業里程</div><div style="font-size:20px;font-weight:900;color:#0f294d;">${totalKm.toLocaleString()} km</div></div>
        <div><div style="font-size:11px;color:#64748b;">連通城市</div><div style="font-size:20px;font-weight:900;color:#0f294d;">${connectedCnt} 座</div></div>
        <div><div style="font-size:11px;color:#64748b;">營運路線 / 車組</div><div style="font-size:20px;font-weight:900;color:#0f294d;">${lines.length} 條 / ${trains.length} 組</div></div>
        <div><div style="font-size:11px;color:#64748b;">全網準點率</div><div style="font-size:20px;font-weight:900;color:#059669;">${avgOtp}%</div></div>
      </div>

      <div class="v16-section-title"><span>👔 核心營運管理團隊（即時營運簡報）</span></div>
      <div class="v16-photo-grid-3" style="margin-bottom:18px;">
        ${staff.map(s => `
          <div class="v16-staff-card">
            <img src="${s.img}" alt="${escHtml(s.name)}">
            <div>
              <div style="font-size:13.5px;font-weight:800;color:#0f172a;">${escHtml(s.name)}</div>
              <div style="font-size:11px;color:#2563eb;font-weight:700;">${escHtml(s.role)}</div>
            </div>
            <p style="font-size:12px;color:#475569;line-height:1.5;">${escHtml(s.quote)}</p>
          </div>`).join('')}
      </div>

      <div class="v16-section-title"><span>💬 旅客真實評價與社群動態</span></div>
      <div class="v16-photo-grid-2">
        ${reviews.map(r => `
          <div class="v16-review-card">
            <div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:4px;">
              <strong>${escHtml(r.user)}</strong>
              <span style="color:#f59e0b;letter-spacing:1px;">${r.stars}</span>
            </div>
            <div style="font-size:12px;color:#334155;line-height:1.5;">${escHtml(r.text)}</div>
          </div>`).join('')}
      </div>`;
  }

  // --------------------------------------------------------------------------
  // Build & Refresh Portal Modal
  // --------------------------------------------------------------------------
  function ensurePortalModal() {
    let modal = document.getElementById('v16-portal-modal');
    if (modal) return modal;

    modal = document.createElement('div');
    modal.id = 'v16-portal-modal';
    modal.innerHTML = `
      <div class="v16-browser-window" role="dialog" aria-label="官方鐵道訂票與追蹤網站">
        <div class="v16-browser-chrome">
          <div class="v16-traffic-lights">
            <span style="background:#ef4444;"></span>
            <span style="background:#f59e0b;"></span>
            <span style="background:#22c55e;"></span>
          </div>
          <div class="v16-url-bar">
            <span class="v16-url-lock">🔒 https://</span>
            <span id="v16-url-text">www.eurasiarail.com/zh-HK/booking</span>
          </div>
          <span class="v16-chrome-clock" id="v16-chrome-clock">2026-01 · 09:00</span>
          <button class="v16-close-btn" id="v16-portal-close">✕ 關閉視窗</button>
        </div>
        <div class="v16-corp-header">
          <div class="v16-corp-top">
            <div class="v16-brand-block">
              <button class="v16-logo-btn" id="v16-logo-cycle" title="點擊切換公司徽章">
                <img id="v16-logo-img" src="${LOGOS[0].url}" alt="Company Logo">
              </button>
              <div class="v16-brand-texts">
                <div class="v16-brand-name-row">
                  <span class="v16-brand-name" id="v16-brand-name"></span>
                  <button class="v16-edit-brand-btn" id="v16-edit-brand-btn">✏️ 更名</button>
                </div>
                <div class="v16-brand-slogan" id="v16-brand-slogan"></div>
              </div>
            </div>
            <div class="v16-corp-metrics" id="v16-corp-metrics"></div>
          </div>
          <div class="v16-nav-tabs" id="v16-nav-tabs">
            <button class="v16-nav-tab active" data-tab="booking">🎫 網上訂票</button>
            <button class="v16-nav-tab" data-tab="fids">📺 車站發車看板</button>
            <button class="v16-nav-tab" data-tab="radar">📡 實時列車雷達</button>
            <button class="v16-nav-tab" data-tab="cabins">🍽️ 車廂與餐飲</button>
            <button class="v16-nav-tab" data-tab="about">🏛️ 企業資訊與評價</button>
          </div>
        </div>
        <div class="v16-ticker-bar">
          <span class="v16-ticker-badge" id="v16-ticker-badge">LIVE 運行正常</span>
          <div class="v16-ticker-text" id="v16-ticker-text">全線各級高速列車及超導磁浮列車依表準點運行中。</div>
        </div>
        <div class="v16-portal-body" id="v16-portal-body"></div>
      </div>`;
    document.body.appendChild(modal);

    modal.addEventListener('click', (e) => {
      if (e.target === modal) closePortal();
    });
    modal.querySelector('#v16-portal-close').addEventListener('click', closePortal);

    modal.querySelector('#v16-logo-cycle').addEventListener('click', () => {
      const b = loadBrand();
      b.logoIdx = ((b.logoIdx || 0) + 1) % LOGOS.length;
      saveBrand(b);
      renderPortal(activeTab);
    });

    modal.querySelector('#v16-edit-brand-btn').addEventListener('click', () => {
      const b = loadBrand();
      const nextName = window.prompt('輸入您的鐵道公司名稱（顯示於官網及電子車票）：', b.name);
      if (nextName && nextName.trim()) {
        b.name = nextName.trim();
        const nextSlogan = window.prompt('輸入公司標語（可留空維持原樣）：', b.slogan);
        if (nextSlogan && nextSlogan.trim()) b.slogan = nextSlogan.trim();
        saveBrand(b);
        renderPortal(activeTab);
      }
    });

    modal.querySelectorAll('.v16-nav-tab').forEach(btn => {
      btn.addEventListener('click', () => {
        activeTab = btn.getAttribute('data-tab');
        renderPortal(activeTab);
      });
    });

    return modal;
  }

  function renderPortal(tab, focusLineId) {
    const modal = ensurePortalModal();
    const st = getGameState();
    const brand = loadBrand();
    const logo = LOGOS[(brand.logoIdx || 0) % LOGOS.length];

    if (tab) activeTab = tab;

    // Header updates
    modal.querySelector('#v16-logo-img').src = logo.url;
    const hdrLogo = document.getElementById('v16-hdr-logo-img');
    if (hdrLogo) hdrLogo.src = logo.url;
    modal.querySelector('#v16-brand-name').textContent = brand.name;
    modal.querySelector('#v16-brand-slogan').textContent = brand.slogan;
    const urlPathMap = {
      booking: 'booking',
      fids: 'stations/departures',
      radar: 'live-tracker',
      cabins: 'onboard/cabins-dining',
      about: 'corporate/about-us'
    };
    modal.querySelector('#v16-url-text').textContent = `www.eurasiarail.com/zh-HK/${urlPathMap[activeTab] || 'booking'}`;

    if (st) {
      const yr = st.year || 2026;
      const mo = String(st.month || 1).padStart(2, '0');
      const hh = String(Math.floor(st.simHour || 9)).padStart(2, '0');
      const mm = String(Math.floor(st.simMin || 0)).padStart(2, '0');
      modal.querySelector('#v16-chrome-clock').textContent = `${yr}-${mo} · ${hh}:${mm}`;

      const stockPrice = (42 + Math.max(0, (st.cash || 0) / 140) + (st.lines || []).length * 3.8).toFixed(2);
      const delta = ((st.lines || []).length > 0 ? (1.2 + ((st.trains || []).length % 5) * 0.45) : -0.3).toFixed(2);
      const isUp = parseFloat(delta) >= 0;
      modal.querySelector('#v16-corp-metrics').innerHTML = `
        <div class="v16-stock-pill">
          <span>EARL 0088.HK</span>
          <strong>$${stockPrice}</strong>
          <span class="${isUp ? 'v16-stock-up' : 'v16-stock-down'}">${isUp ? '▲ +' : '▼ '}${delta}%</span>
        </div>`;

      const badge = modal.querySelector('#v16-ticker-badge');
      const tText = modal.querySelector('#v16-ticker-text');
      if (st.incident) {
        badge.textContent = 'ALERT 運行異常';
        badge.classList.add('alert');
        tText.textContent = `⚠️ 突發路況通報：部分區間實施臨時限速或改道調度，OCC 團隊正全力搶修中。`;
      } else {
        badge.textContent = 'LIVE 運行正常';
        badge.classList.remove('alert');
        tText.textContent = `全線 ${(st.lines || []).length} 條營運路線、${(st.trains || []).length} 組線上列車正常運行中 · 點擊左上徽章可切換「${logo.name}」。`;
      }
    }

    modal.querySelectorAll('.v16-nav-tab').forEach(b => {
      b.classList.toggle('active', b.getAttribute('data-tab') === activeTab);
    });

    const body = modal.querySelector('#v16-portal-body');
    const prevFrom = document.getElementById('v16-book-from')?.value;
    const prevTo = document.getElementById('v16-book-to')?.value;

    if (activeTab === 'booking') body.innerHTML = renderBookingTab(st);
    else if (activeTab === 'fids') body.innerHTML = renderFidsTab(st);
    else if (activeTab === 'radar') body.innerHTML = renderRadarTab(st, focusLineId);
    else if (activeTab === 'cabins') body.innerHTML = renderCabinsTab(st);
    else body.innerHTML = renderAboutTab(st, brand);

    // Re-apply booking select values & bind interactive handlers
    if (activeTab === 'booking') {
      const selF = document.getElementById('v16-book-from');
      const selT = document.getElementById('v16-book-to');
      if (selF && prevFrom) selF.value = prevFrom;
      if (selT && prevTo) selT.value = prevTo;
      if (selF && selT && selF.value === selT.value && selT.options.length > 1) {
        selT.selectedIndex = (selF.selectedIndex + 1) % selT.options.length;
      }

      document.getElementById('v16-book-swap')?.addEventListener('click', () => {
        if (!selF || !selT) return;
        const tmp = selF.value; selF.value = selT.value; selT.value = tmp;
        renderPortal('booking');
      });
      document.getElementById('v16-book-search-btn')?.addEventListener('click', () => renderPortal('booking'));
      selF?.addEventListener('change', () => renderPortal('booking'));
      selT?.addEventListener('change', () => renderPortal('booking'));
      document.getElementById('v16-book-class')?.addEventListener('change', () => renderPortal('booking'));
      document.getElementById('v16-book-pax')?.addEventListener('change', () => renderPortal('booking'));

      body.querySelectorAll('.v16-pick-cabin-card').forEach(card => {
        card.addEventListener('click', () => {
          const cid = card.getAttribute('data-cabin');
          const sel = document.getElementById('v16-book-class');
          if (sel) { sel.value = cid; renderPortal('booking'); }
        });
      });

      body.querySelectorAll('.v16-book-now-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const idx = parseInt(btn.getAttribute('data-trip-idx'), 10);
          const trip = (window.__V16_LAST_SEARCH_TRIPS || [])[idx];
          if (!trip) return;
          const clsId = document.getElementById('v16-book-class')?.value || 'standard';
          const pax = parseInt(document.getElementById('v16-book-pax')?.value || '1', 10) || 1;
          const cabinObj = CABINS.find(c => c.id === clsId) || CABINS[0];
          const pnr = 'EA' + Math.random().toString(36).slice(2, 8).toUpperCase();
          const row = 2 + Math.floor(Math.random() * 14);
          const col = ['A 靠窗', 'C 走道', 'D 走道', 'F 靠窗'][Math.floor(Math.random() * 4)];
          lastETicket = {
            pnr,
            lineName: trip.type === 'direct' ? trip.line.name : `${trip.line.name} + ${trip.line2.name}`,
            fromName: getCityById(st, trip.fromId).name,
            toName: getCityById(st, trip.toId).name,
            depTime: trip.depTime,
            arrTime: trip.arrTime,
            minutes: trip.minutes,
            cabinId: clsId,
            km: trip.km,
            cabinName: cabinObj.name.split(' ')[0],
            car: String(1 + Math.floor(Math.random() * 8)).padStart(2, '0'),
            seat: `${row}${col}`,
            platform: String(1 + Math.floor(Math.random() * 10)),
            fare: Math.round(trip.baseFare * cabinObj.mult * pax),
            trainId: trip.trainId
          };
          window.__V16_CURRENT_ETICKET = lastETicket;
          renderPortal('booking');
        });
      });

      document.getElementById('v16-track-booked-train')?.addEventListener('click', () => {
        const api = getApi();
        if (lastETicket && lastETicket.trainId && api && api.focusTrain) {
          closePortal();
          api.focusTrain(lastETicket.trainId);
        }
      });
    }

    if (activeTab === 'fids') {
      document.getElementById('v16-fids-station')?.addEventListener('change', () => renderPortal('fids'));
    }

    if (activeTab === 'radar') {
      const api = getApi();
      body.querySelectorAll('.v16-radar-focus-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const lid = btn.getAttribute('data-lid');
          closePortal();
          if (api && api.focusLine) api.focusLine(lid);
        });
      });
      body.querySelectorAll('.v16-radar-filter-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const lid = btn.getAttribute('data-lid');
          setMapLineFilter(lid);
          closePortal();
          if (api && api.focusLine) api.focusLine(lid);
        });
      });
      body.querySelectorAll('.v16-radar-cab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const tid = btn.getAttribute('data-tid');
          closePortal();
          if (api && api.focusTrain) api.focusTrain(tid);
        });
      });
    }
  }

  function openPortal(tab, focusLineId) {
    ensurePortalModal().classList.add('open');
    renderPortal(tab || activeTab || 'booking', focusLineId);
    if (portalRefreshTimer) clearInterval(portalRefreshTimer);
    portalRefreshTimer = setInterval(() => {
      const m = document.getElementById('v16-portal-modal');
      if (!m || !m.classList.contains('open')) return;
      if (activeTab === 'radar') renderPortal('radar', focusLineId);
    }, 2200);
  }

  function closePortal() {
    const m = document.getElementById('v16-portal-modal');
    if (m) m.classList.remove('open');
    if (portalRefreshTimer) { clearInterval(portalRefreshTimer); portalRefreshTimer = null; }
  }

  window.openV16RailPortal = openPortal;

  // --------------------------------------------------------------------------
  // Floating Map Line Filter Dropdown & Header/Dock Entry Buttons
  // --------------------------------------------------------------------------
  function setMapLineFilter(lineId) {
    activeLineFilter = lineId || '';
    window.__V16_FILTER_LINE_ID = activeLineFilter || null;
    const sel = document.getElementById('v16-line-filter-select');
    if (sel && sel.value !== activeLineFilter) sel.value = activeLineFilter;
    const clr = document.getElementById('v16-line-filter-clear');
    if (clr) clr.style.display = activeLineFilter ? 'inline-block' : 'none';
  }

  function syncLineFilterOptions() {
    const sel = document.getElementById('v16-line-filter-select');
    const st = getGameState();
    if (!sel || !st) return;
    const lines = st.lines || [];
    const sig = lines.map(l => `${l.id}:${l.name}:${l.stops.length}`).join('|');
    if (sel.dataset.sig === sig) return;
    sel.dataset.sig = sig;
    const cur = activeLineFilter;
    sel.innerHTML = `<option value="">🚆 全部路線 (${lines.length})</option>` +
      lines.map(l => `<option value="${escHtml(l.id)}">${escHtml(l.name)} (${l.stops.length}站)</option>`).join('');
    if (lines.some(l => l.id === cur)) {
      sel.value = cur;
    } else if (cur) {
      setMapLineFilter('');
    }
  }

  function injectV16Controls() {
    const bInit = loadBrand();
    const lInit = LOGOS[(bInit.logoIdx || 0) % LOGOS.length];
    const hdrLogoInit = document.getElementById('v16-hdr-logo-img');
    if (hdrLogoInit && hdrLogoInit.getAttribute('src') !== lInit.url) hdrLogoInit.src = lInit.url;
    // 1. Header "🌐 鐵道官網" button next to 💾 存檔
    if (!document.getElementById('v16-hdr-portal-btn')) {
      const saveBtn = document.getElementById('v15-header-save-btn');
      const header = saveBtn ? saveBtn.parentElement : document.querySelector('header');
      if (header) {
        const btn = document.createElement('button');
        btn.id = 'v16-hdr-portal-btn';
        btn.className = 'v16-portal-hdr-btn';
        btn.innerHTML = '🌐 鐵道官網';
        btn.title = '開啟官方鐵道訂票、車站發車看板與實時列車雷達';
        btn.addEventListener('click', () => openPortal('booking'));
        if (saveBtn) header.insertBefore(btn, saveBtn);
        else header.appendChild(btn);
      }
    }

    // 2. Bottom Dock "🗑️ 拆軌" quick button & "⋯ 更多 ▾" portal menu item
    const dock = document.getElementById('v8-bottom-dock');
    if (dock && !document.getElementById('v16-dock-demolish-btn')) {
      const demBtn = document.createElement('button');
      demBtn.id = 'v16-dock-demolish-btn';
      demBtn.className = 'v8-dock-btn v16-dock-demolish-btn';
      demBtn.innerHTML = '🗑️ 拆軌';
      demBtn.title = '直接點擊地圖上任何己方軌道進行拆除（回收 50% 造價並自動改道）';
      demBtn.addEventListener('click', () => {
        const api = getApi();
        if (api && api.openDemolishMode) {
          api.openDemolishMode();
        } else {
          document.getElementById('submode-demolish')?.click();
        }
      });
      const firstDockBtn = dock.querySelector('.v8-dock-btn');
      if (firstDockBtn && firstDockBtn.nextSibling) dock.insertBefore(demBtn, firstDockBtn.nextSibling);
      else dock.appendChild(demBtn);
    }

    const moreMenu = document.getElementById('v14-dock-more-menu') || document.querySelector('.v14-more-menu');
    if (moreMenu && !document.getElementById('v16-more-portal-item')) {
      const item = document.createElement('button');
      item.id = 'v16-more-portal-item';
      item.type = 'button';
      item.className = 'v14-more-item';
      item.innerHTML = '🌐 官方鐵道訂票與列車雷達';
      item.addEventListener('click', () => {
        moreMenu.classList.remove('open');
        openPortal('booking');
      });
      moreMenu.insertBefore(item, moreMenu.firstChild);
    }

    // 3. Floating Map Line Filter Pill (with minimize toggle)
    const mapContainer = document.getElementById('map-container');
    if (mapContainer && !document.getElementById('v16-map-line-filter')) {
      const pill = document.createElement('div');
      pill.id = 'v16-map-line-filter';
      pill.innerHTML = `
        <button id="v16-flt-toggle" type="button" title="收合／展開線路篩選" style="background:none;border:none;color:inherit;cursor:pointer;font-weight:800;padding:0 2px;">🔍</button>
        <select id="v16-line-filter-select" title="篩選單一營運路線">
          <option value="">🚆 全部路線</option>
        </select>
        <button id="v16-line-filter-clear" class="v16-flt-clear" type="button" style="display:none;background:#e11d48;color:#fff;border:none;border-radius:999px;padding:1px 6px;font-size:10px;cursor:pointer;">✕</button>`;
      mapContainer.appendChild(pill);

      pill.querySelector('#v16-flt-toggle').addEventListener('click', () => {
        pill.classList.toggle('v16-collapsed');
      });
      pill.querySelector('#v16-line-filter-select').addEventListener('change', (e) => {
        setMapLineFilter(e.target.value);
        const api = getApi();
        if (e.target.value && api && api.focusLine) api.focusLine(e.target.value);
      });
      pill.querySelector('#v16-line-filter-clear').addEventListener('click', () => setMapLineFilter(''));
    }

    // Keep demolish button highlight synced with state
    const st = getGameState();
    const dBtn = document.getElementById('v16-dock-demolish-btn');
    if (dBtn && st) {
      dBtn.classList.toggle('v16-active-demolish', st.activeTab === 'build' && st.buildSubmode === 'demolish');
    }
    syncLineFilterOptions();
  }

  function boot() {
    injectV16Controls();
    setInterval(injectV16Controls, 1200);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => setTimeout(boot, 350));
  } else {
    setTimeout(boot, 350);
  }
})();
