/* ==========================================================================
   V42.0 Live Schematic Trains (#041), High-Res PNG/SVG Export (#042),
   URL Snapshot Sharing (#091), V39 Cultural Tags (#072),
   and V40 Live 296-Station Discovery Progress (#071/#073)
   assets/v42_live_map_and_export.js
   ========================================================================== */
(function () {
  if (window.__V42_LOADED) return;
  window.__V42_LOADED = true;

  let trainsEnabled = true;
  let rafId = null;
  let trainActors = [];
  let lastNetwork = null;
  let lastStyleId = 'hk';
  let lastFrameTs = 0;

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

  function showToast(msg) {
    let el = document.getElementById('v42-studio-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'v42-studio-toast';
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.remove('show'), 2600);
  }

  function ensureTrainTip() {
    let tip = document.getElementById('v42-train-tip');
    if (!tip) {
      tip = document.createElement('div');
      tip.id = 'v42-train-tip';
      document.body.appendChild(tip);
    }
    return tip;
  }

  /* ------------------------------------------------------------------------
     1. LIVE TRAIN TELEMETRY ON V34 SCHEMATIC SVG (#041)
     ------------------------------------------------------------------------ */
  function stopTrainLoop() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    trainActors = [];
    const oldLayer = document.getElementById('v42-live-trains-layer');
    if (oldLayer) oldLayer.remove();
  }

  function buildTrainActors() {
    stopTrainLoop();
    if (!trainsEnabled) return;
    const svg = document.querySelector('#v34-svg-wrap svg');
    if (!svg) return;

    const segs = Array.from(svg.querySelectorAll('path.v42-seg-path'));
    if (!segs.length) return;

    // Group segments by lineId
    const byLine = new Map();
    segs.forEach((p) => {
      const lid = p.getAttribute('data-line-id') || 'L0';
      if (!byLine.has(lid)) {
        byLine.set(lid, {
          id: lid,
          name: p.getAttribute('data-line-name') || lid,
          color: p.getAttribute('data-line-color') || '#0284c7',
          paths: []
        });
      }
      const len = typeof p.getTotalLength === 'function' ? p.getTotalLength() : 0;
      if (len > 4) {
        byLine.get(lid).paths.push({ el: p, len });
      }
    });

    const NS = 'http://www.w3.org/2000/svg';
    const layer = document.createElementNS(NS, 'g');
    layer.id = 'v42-live-trains-layer';
    svg.appendChild(layer);

    const tip = ensureTrainTip();
    const models = ['CR400AF', 'E5 Hayabusa', 'TGV-M', 'ICE 4', 'Maglev-600'];
    let lineIdx = 0;

    byLine.forEach((line) => {
      if (!line.paths.length) return;
      const totalLen = line.paths.reduce((acc, s) => acc + s.len, 0);
      if (totalLen < 20) return;

      // Spawn 2 trains per line (outbound + inbound)
      const count = totalLen > 240 ? 2 : 1;
      for (let t = 0; t < count; t++) {
        const g = document.createElementNS(NS, 'g');
        g.style.cursor = 'pointer';

        const halo = document.createElementNS(NS, 'circle');
        halo.setAttribute('r', '7.2');
        halo.setAttribute('fill', line.color);
        halo.setAttribute('opacity', '0.32');

        const core = document.createElementNS(NS, 'circle');
        core.setAttribute('r', '4.2');
        core.setAttribute('fill', '#ffffff');
        core.setAttribute('stroke', line.color);
        core.setAttribute('stroke-width', '2.4');

        g.appendChild(halo);
        g.appendChild(core);
        layer.appendChild(g);

        const trainCode = `G${101 + lineIdx * 12 + t * 2}`;
        const model = models[(lineIdx + t) % models.length];
        const speedKmh = model.includes('Maglev') ? 580 : 320 + ((lineIdx * 15) % 40);

        g.addEventListener('mouseenter', (ev) => {
          const en = isEnglishUI();
          tip.innerHTML = `<strong>🚄 ${trainCode}</strong> · ${line.name}<br>${en ? 'Stock' : '車型'}: ${model} · ${speedKmh} km/h`;
          tip.style.left = (ev.clientX + 14) + 'px';
          tip.style.top = (ev.clientY - 12) + 'px';
          tip.classList.add('show');
        });
        g.addEventListener('mousemove', (ev) => {
          tip.style.left = (ev.clientX + 14) + 'px';
          tip.style.top = (ev.clientY - 12) + 'px';
        });
        g.addEventListener('mouseleave', () => tip.classList.remove('show'));

        trainActors.push({
          g,
          paths: line.paths,
          totalLen,
          dist: t === 0 ? (lineIdx * 37) % totalLen : totalLen * 0.55,
          dir: t === 0 ? 1 : -1,
          speedPx: 42 + ((lineIdx * 7) % 24)
        });
      }
      lineIdx++;
    });

    lastFrameTs = performance.now();
    function step(now) {
      const modal = document.getElementById('v34-transit-modal');
      const isVisible = modal && modal.classList.contains('open') && !document.hidden;
      if (!trainsEnabled || !document.getElementById('v42-live-trains-layer')) {
        rafId = null;
        return;
      }
      const dt = Math.min(0.08, Math.max(0.008, (now - lastFrameTs) / 1000));
      lastFrameTs = now;

      if (isVisible) {
        for (let i = 0; i < trainActors.length; i++) {
          const a = trainActors[i];
          a.dist += a.dir * a.speedPx * dt;
          if (a.dist >= a.totalLen) {
            a.dist = a.totalLen;
            a.dir = -1;
          } else if (a.dist <= 0) {
            a.dist = 0;
            a.dir = 1;
          }
          // Find segment containing a.dist
          let rem = a.dist;
          let pt = null;
          for (let j = 0; j < a.paths.length; j++) {
            const seg = a.paths[j];
            if (rem <= seg.len || j === a.paths.length - 1) {
              pt = seg.el.getPointAtLength(Math.max(0, Math.min(seg.len, rem)));
              break;
            }
            rem -= seg.len;
          }
          if (pt) {
            a.g.setAttribute('transform', `translate(${pt.x.toFixed(1)},${pt.y.toFixed(1)})`);
          }
        }
      }
      rafId = requestAnimationFrame(step);
    }
    rafId = requestAnimationFrame(step);
  }

  /* ------------------------------------------------------------------------
     2. HIGH-RES PNG & PURE VECTOR SVG EXPORT (#042)
     ------------------------------------------------------------------------ */
  function buildCleanExportSvg() {
    const srcSvg = document.querySelector('#v34-svg-wrap svg');
    if (!srcSvg) return null;
    const clone = srcSvg.cloneNode(true);
    // Remove transient animated train dots so print poster is razor clean
    const tr = clone.querySelector('#v42-live-trains-layer');
    if (tr) tr.remove();

    const vb = (clone.getAttribute('viewBox') || '0 0 1200 760').split(/\s+/).map(Number);
    const w = vb[2] || 1200;
    const h = vb[3] || 760;
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    clone.setAttribute('width', String(w));
    clone.setAttribute('height', String(h));

    // Add subtle official poster footer watermark
    const NS = 'http://www.w3.org/2000/svg';
    const wm = document.createElementNS(NS, 'text');
    wm.setAttribute('x', String(w - 22));
    wm.setAttribute('y', String(h - 14));
    wm.setAttribute('text-anchor', 'end');
    wm.setAttribute('font-family', '-apple-system, BlinkMacSystemFont, "PingFang HK", sans-serif');
    wm.setAttribute('font-size', '13');
    wm.setAttribute('font-weight', '600');
    wm.setAttribute('fill', '#64748b');
    const en = isEnglishUI();
    const nLines = lastNetwork && lastNetwork.lines ? lastNetwork.lines.length : 0;
    const nSt = lastNetwork && lastNetwork.stations ? lastNetwork.stations.length : 0;
    wm.textContent = en
      ? `Future Rail Empire · ${nLines} Lines · ${nSt} Stations · Style: ${lastStyleId.toUpperCase()}`
      : `歐亞高鐵調度平台 · ${nLines} 條線路 · ${nSt} 座車站 · 風格：${lastStyleId.toUpperCase()}`;
    clone.appendChild(wm);

    return { svg: clone, width: w, height: h };
  }

  function exportSVG() {
    const built = buildCleanExportSvg();
    if (!built) {
      showToast(isEnglishUI() ? 'No transit map ready to export.' : '尚未載入可匯出的路線圖。');
      return false;
    }
    const xml = '<?xml version="1.0" encoding="UTF-8"?>\n' + new XMLSerializer().serializeToString(built.svg);
    const blob = new Blob([xml], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `eurasia_transit_map_${lastStyleId}.svg`;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 300);
    showToast(isEnglishUI() ? 'Exported vector SVG poster!' : '已匯出純向量 SVG 路線圖！');
    return true;
  }

  function exportPNG() {
    const built = buildCleanExportSvg();
    if (!built) {
      showToast(isEnglishUI() ? 'No transit map ready to export.' : '尚未載入可匯出的路線圖。');
      return false;
    }
    const xml = new XMLSerializer().serializeToString(built.svg);
    const blob = new Blob([xml], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      const scale = 2; // 2x high-resolution poster
      const cv = document.createElement('canvas');
      cv.width = built.width * scale;
      cv.height = built.height * scale;
      const ctx = cv.getContext('2d');
      ctx.fillStyle = lastStyleId === 'nyc' ? '#0b0f19' : '#f8fafc';
      ctx.fillRect(0, 0, cv.width, cv.height);
      ctx.scale(scale, scale);
      ctx.drawImage(img, 0, 0);
      URL.revokeObjectURL(url);
      cv.toBlob((pngBlob) => {
        if (!pngBlob) return;
        const pUrl = URL.createObjectURL(pngBlob);
        const a = document.createElement('a');
        a.href = pUrl;
        a.download = `eurasia_transit_map_${lastStyleId}_2x.png`;
        document.body.appendChild(a);
        a.click();
        setTimeout(() => { URL.revokeObjectURL(pUrl); a.remove(); }, 300);
        showToast(isEnglishUI() ? 'Exported 2x High-Res PNG poster!' : '已匯出 2 倍高解析 PNG 路線圖海報！');
      }, 'image/png');
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      showToast(isEnglishUI() ? 'PNG render fallback: try SVG export.' : 'PNG 轉檔受限，請改用 SVG 向量匯出。');
    };
    img.src = url;
    return true;
  }

  /* ------------------------------------------------------------------------
     3. SERVERLESS URL HASH SNAPSHOT SHARING (#091)
     ------------------------------------------------------------------------ */
  function encodeShareHash() {
    if (!lastNetwork || !lastNetwork.lines) return null;
    const payload = {
      v: 42,
      s: lastStyleId,
      l: lastNetwork.lines.slice(0, 24).map((ln) => ({
        n: ln.name,
        c: ln.color,
        p: (ln.stops || []).slice(0, 30)
      }))
    };
    const json = JSON.stringify(payload);
    const b64 = btoa(unescape(encodeURIComponent(json)))
      .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    return '#v42map=' + b64;
  }

  function decodeShareHash(hashStr) {
    try {
      const m = String(hashStr || window.location.hash || '').match(/v42map=([A-Za-z0-9\-_]+)/);
      if (!m) return null;
      let b64 = m[1].replace(/-/g, '+').replace(/_/g, '/');
      while (b64.length % 4) b64 += '=';
      const json = decodeURIComponent(escape(atob(b64)));
      const data = JSON.parse(json);
      if (!data || !Array.isArray(data.l)) return null;
      return data;
    } catch (e) {
      return null;
    }
  }

  function copyShareUrl() {
    const hash = encodeShareHash();
    if (!hash) {
      showToast(isEnglishUI() ? 'Build at least one line to share.' : '請先建立或載入至少一條路線再分享。');
      return null;
    }
    const base = window.location.href.split('#')[0];
    const fullUrl = base + hash;
    try {
      window.history.replaceState(null, '', hash);
    } catch (e) {}
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(fullUrl).then(() => {
        showToast(isEnglishUI() ? 'Shareable map URL copied!' : '已複製路線圖分享網址至剪貼簿！');
      }).catch(() => {
        showToast(isEnglishUI() ? 'Map URL updated in address bar!' : '網址列已更新為可分享的路線圖快照！');
      });
    } else {
      showToast(isEnglishUI() ? 'Map URL updated in address bar!' : '網址列已更新為可分享的路線圖快照！');
    }
    return fullUrl;
  }

  function checkIncomingSharedMap() {
    const shared = decodeShareHash(window.location.hash);
    if (!shared || document.getElementById('v42-shared-banner')) return;
    const en = isEnglishUI();
    const banner = document.createElement('div');
    banner.id = 'v42-shared-banner';
    banner.innerHTML = `
      <span>🔗 ${en ? `Shared Rail Map Snapshot (${shared.l.length} lines · ${String(shared.s || 'hk').toUpperCase()})` : `收到朋友分享的路線圖快照（${shared.l.length} 條線・${String(shared.s || 'hk').toUpperCase()} 風格）`}</span>
      <button type="button" id="v42-open-shared">${en ? 'Open Studio' : '開啟路線圖工坊'}</button>
      <button type="button" class="sec" id="v42-dismiss-shared">✕</button>
    `;
    document.body.appendChild(banner);
    banner.querySelector('#v42-open-shared').addEventListener('click', () => {
      banner.remove();
      const btn = document.getElementById('v34-studio-btn') || document.querySelector('[data-v34-open]');
      if (btn) btn.click();
    });
    banner.querySelector('#v42-dismiss-shared').addEventListener('click', () => banner.remove());
  }

  /* ------------------------------------------------------------------------
     4. WIRE TOOLBAR CONTROLS INTO V34 STUDIO HEADER
     ------------------------------------------------------------------------ */
  function wireStudioToolbar() {
    const actions = document.querySelector('#v34-transit-modal .v34-header-actions');
    if (!actions) return;
    const en = isEnglishUI();

    if (!document.getElementById('v42-trains-toggle')) {
      const btnTrains = document.createElement('button');
      btnTrains.id = 'v42-trains-toggle';
      btnTrains.type = 'button';
      btnTrains.className = 'v42-hdr-btn' + (trainsEnabled ? ' active' : '');
      btnTrains.addEventListener('click', () => {
        trainsEnabled = !trainsEnabled;
        btnTrains.classList.toggle('active', trainsEnabled);
        if (trainsEnabled) buildTrainActors();
        else stopTrainLoop();
      });

      const btnPng = document.createElement('button');
      btnPng.id = 'v42-export-png';
      btnPng.type = 'button';
      btnPng.className = 'v42-hdr-btn';
      btnPng.addEventListener('click', exportPNG);

      const btnSvg = document.createElement('button');
      btnSvg.id = 'v42-export-svg';
      btnSvg.type = 'button';
      btnSvg.className = 'v42-hdr-btn';
      btnSvg.addEventListener('click', exportSVG);

      const btnShare = document.createElement('button');
      btnShare.id = 'v42-share-url';
      btnShare.type = 'button';
      btnShare.className = 'v42-hdr-btn';
      btnShare.addEventListener('click', copyShareUrl);

      const closeBtn = actions.querySelector('#v34-close-btn');
      [btnTrains, btnPng, btnSvg, btnShare].forEach((b) => {
        if (closeBtn) actions.insertBefore(b, closeBtn);
        else actions.appendChild(b);
      });
    }

    document.getElementById('v42-trains-toggle').textContent = en ? '🚄 Live Trains' : '🚄 即時列車';
    document.getElementById('v42-export-png').textContent = en ? '🖼️ PNG' : '🖼️ 匯出PNG';
    document.getElementById('v42-export-svg').textContent = en ? '📐 SVG' : '📐 匯出SVG';
    document.getElementById('v42-share-url').textContent = en ? '🔗 Share' : '🔗 分享網址';
  }

  /* ------------------------------------------------------------------------
     5. V40 STATION GUIDE LIVE NETWORK PROGRESS & SERVING LINES (#071/#073)
     ------------------------------------------------------------------------ */
  function getPlayerLiveStationsAndLines() {
    const servedSet = new Set();
    const stationToLines = new Map();
    try {
      const api = window.__RAIL_API;
      const st = api && typeof api.getState === 'function' ? api.getState() : null;
      const lines = (st && (st.lines || st.routes)) || [];
      const cities = (st && (st.cities || st.stations)) || [];
      const idToName = new Map();
      cities.forEach((c) => {
        if (c && c.id != null) idToName.set(String(c.id), c.name || c.zh || c.en || String(c.id));
      });
      lines.forEach((ln) => {
        const stops = ln.stops || ln.stations || ln.cities || [];
        const lName = ln.name || ln.id || 'HSR Line';
        const lCol = ln.color || '#0284c7';
        stops.forEach((sid) => {
          const sName = typeof sid === 'object' ? (sid.name || sid.zh || '') : (idToName.get(String(sid)) || String(sid));
          if (!sName) return;
          servedSet.add(sName);
          if (!stationToLines.has(sName)) stationToLines.set(sName, []);
          const arr = stationToLines.get(sName);
          if (!arr.some((x) => x.name === lName)) arr.push({ name: lName, color: lCol });
        });
      });
    } catch (e) {}
    return { servedSet, stationToLines };
  }

  function enrichV40StationGuide(stationKey) {
    const sheet = document.getElementById('v40-guide-sheet');
    if (!sheet) return;
    const body = sheet.querySelector('.v40-body') || sheet;
    const oldBar = sheet.querySelector('.v42-v40-progress-bar');
    if (oldBar) oldBar.remove();

    const en = isEnglishUI();
    const total = window.V40_STATION_DB ? Object.keys(window.V40_STATION_DB).length : 296;
    const { servedSet, stationToLines } = getPlayerLiveStationsAndLines();
    const matchedLines = stationToLines.get(stationKey) || [];
    const isServed = matchedLines.length > 0 || servedSet.has(stationKey);

    const bar = document.createElement('div');
    bar.className = 'v42-v40-progress-bar';
    const linesHtml = matchedLines.length
      ? `<div class="v42-serving-lines">${matchedLines.map((l) => `<span class="v42-line-pill" style="background:${l.color}">🚆 ${l.name}</span>`).join('')}</div>`
      : '';
    bar.innerHTML = `
      <span>🌍 <strong>${en ? 'Network Discovery Passport:' : '歐亞通車點亮進度：'}</strong> ${servedSet.size} / ${total} ${en ? 'Stations Connected' : '座車站已進駐'}</span>
      <span class="v42-v40-status-pill ${isServed ? 'served' : 'unserved'}">${isServed ? (en ? '✅ Served by Your Network' : '✅ 本站已通車進駐') : (en ? '🧭 Unconnected Frontier' : '🧭 尚未開通進駐')}</span>
      ${linesHtml}
    `;
    const firstChild = body.firstElementChild;
    if (firstChild) body.insertBefore(bar, firstChild);
    else body.appendChild(bar);
  }

  /* ------------------------------------------------------------------------
     6. EVENT LISTENERS & PUBLIC API
     ------------------------------------------------------------------------ */
  window.addEventListener('v34:rendered', (ev) => {
    lastNetwork = ev.detail && ev.detail.network ? ev.detail.network : lastNetwork;
    lastStyleId = ev.detail && ev.detail.style ? ev.detail.style : lastStyleId;
    wireStudioToolbar();
    if (trainsEnabled) buildTrainActors();
  });

  window.addEventListener('v40:rendered', (ev) => {
    const key = ev.detail && ev.detail.key ? ev.detail.key : '';
    if (key) enrichV40StationGuide(key);
  });

  // Also close v34-transit-modal cleanly on Esc if open
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const m = document.getElementById('v34-transit-modal');
      if (m && m.classList.contains('open')) {
        // Only close if no higher modal is open
        const higher = ['v41-cmd-overlay', 'v41-save-overlay', 'v40-guide-backdrop', 'v39-brochure-overlay']
          .some((id) => {
            const el = document.getElementById(id);
            return el && el.classList.contains('open');
          });
        if (!higher) {
          m.classList.remove('open');
          stopTrainLoop();
        }
      }
    }
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => setTimeout(checkIncomingSharedMap, 800));
  } else {
    setTimeout(checkIncomingSharedMap, 800);
  }

  window.V42_LIVE_MAP = {
    version: '42.0',
    exportPNG,
    exportSVG,
    copyShareUrl,
    encodeShareHash,
    decodeShareHash,
    toggleTrains(on) {
      trainsEnabled = typeof on === 'boolean' ? on : !trainsEnabled;
      const b = document.getElementById('v42-trains-toggle');
      if (b) b.classList.toggle('active', trainsEnabled);
      if (trainsEnabled) buildTrainActors();
      else stopTrainLoop();
      return trainsEnabled;
    },
    getActiveTrainCount: () => trainActors.length
  };
})();
