/**
 * 歐亞鐵道調度局 V9.5 · Canvas Map Alignment Calibrator & Perf-Tuned UI
 * - Click "🎯 Align" in the bottom dock (or press Alt+A) to nudge/scale each
 *   painted map live over TopoJSON coastlines & cities, then click Copy JS!
 * - Single-pass drawImage + localStorage persistence + throttled Cab PiP.
 */
(function () {
  const THEMES = [
    { id: 'glass', icon: '🌌', label: '地形', ocean: '#07111e', coastStroke: 'rgba(125,211,252,0.60)', landTint: 'rgba(10,18,32,0.14)', alpha: 0.94, useRegional: true },
    { id: 'brass', icon: '🧭', label: '古圖', ocean: '#223836', coastStroke: 'rgba(229,185,92,0.75)', landTint: 'rgba(120,78,24,0.12)', alpha: 0.96, useRegional: false },
    { id: 'daylight', icon: '☀️', label: '日光', ocean: '#3b9eb8', coastStroke: 'rgba(255,255,255,0.70)', landTint: 'rgba(255,251,235,0.06)', alpha: 0.98, useRegional: true },
    { id: 'bridge', icon: '🚀', label: '全息', ocean: '#030916', coastStroke: 'rgba(34,211,238,0.80)', landTint: 'rgba(6,182,212,0.08)', alpha: 0.94, useRegional: false }
  ];

  const DEFAULT_MAP_SPECS = {
    cn:            { url: 'assets/maps/map_cn.webp',         bounds: [101.8, 121.8, 19.6, 30.8] },
    jp:            { url: 'assets/maps/map_jp.webp',         bounds: [126.5, 148.0, 29.8, 46.2] },
    eu:            { url: 'assets/maps/map_eu.webp',         bounds: [-12.0, 21.5, 35.0, 58.8] },
    silk:          { url: 'assets/maps/map_silk.webp',       bounds: [22.0, 74.5, 17.5, 45.5] },
    americas:      { url: 'assets/maps/map_americas.webp',   bounds: [-130.0, -28.0, -56.0, 52.0] },
    indo_afro:     { url: 'assets/maps/map_indo_afro.webp',  bounds: [8.0, 162.0, -45.0, 39.0] },
    theme_glass:   { url: 'assets/maps/theme_glass.webp',    bounds: [-14.0, 152.0, -10.0, 66.0] },
    theme_brass:   { url: 'assets/maps/theme_brass.webp',    bounds: [-180.0, 180.0, -60.0, 78.0] },
    theme_daylight:{ url: 'assets/maps/theme_daylight.webp', bounds: [-14.0, 152.0, -10.0, 66.0] },
    theme_bridge:  { url: 'assets/maps/theme_bridge.webp',   bounds: [-14.0, 152.0, -10.0, 66.0] }
  };

  // Load any user-aligned bounds from localStorage
  const MAP_SPECS = JSON.parse(JSON.stringify(DEFAULT_MAP_SPECS));
  try {
    const savedBounds = JSON.parse(localStorage.getItem('v9_aligned_map_bounds') || '{}');
    Object.keys(savedBounds).forEach(k => {
      if (MAP_SPECS[k] && Array.isArray(savedBounds[k]) && savedBounds[k].length === 4) {
        MAP_SPECS[k].bounds = savedBounds[k].map(Number);
      }
    });
  } catch (e) {}

  let lastSpecKey = 'cn';
  let alignOpacityOverride = null; // e.g., 0.58 while calibrating so coastlines shine through

  const MAP_IMAGES = {};
  Object.keys(MAP_SPECS).forEach(k => {
    const im = new Image();
    im.decoding = 'async';
    im.src = MAP_SPECS[k].url;
    MAP_IMAGES[k] = im;
  });

  function saveBounds() {
    const out = {};
    Object.keys(MAP_SPECS).forEach(k => { out[k] = MAP_SPECS[k].bounds.map(v => +v.toFixed(2)); });
    try { localStorage.setItem('v9_aligned_map_bounds', JSON.stringify(out)); } catch (e) {}
  }

  function getActiveTheme() {
    const tid = document.documentElement.getAttribute('data-v8-theme') || 'glass';
    return THEMES.find(t => t.id === tid) || THEMES[0];
  }

  // Offscreen Coastline Cache helper (optional hook for index.html)
  const coastCache = { key: '', canvas: null };
  window.drawV8CachedCoastline = function (ctx, baseProj, worldGeo, mapId, W, H, strokeColor, lineWidth) {
    if (!worldGeo) return;
    const pathGen = d3.geoPath(baseProj, ctx);
    ctx.beginPath();
    pathGen(worldGeo);
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  };

  /**
   * FAST Single-Pass Geo-Projected Painted Map Renderer
   */
  window.drawV8ProjectedMap = function (ctx, baseProj, mapId, camScale) {
    if (!ctx || typeof baseProj !== 'function') return false;
    const th = getActiveTheme();

    const specKey = (th.useRegional && MAP_SPECS[mapId])
      ? mapId
      : (MAP_SPECS['theme_' + th.id] ? 'theme_' + th.id : (MAP_SPECS[mapId] ? mapId : 'theme_glass'));
    lastSpecKey = specKey;

    const spec = MAP_SPECS[specKey];
    const img = MAP_IMAGES[specKey];
    if (!spec || !img || !img.complete || img.naturalWidth === 0) return false;

    const [minLng, maxLng, minLat, maxLat] = spec.bounds;
    const pTL = baseProj([minLng, maxLat]);
    const pBR = baseProj([maxLng, minLat]);
    if (!pTL || !pBR) return false;

    const x = pTL[0], y = pTL[1];
    const w = pBR[0] - pTL[0];
    const h = pBR[1] - pTL[1];
    if (w <= 0 || h <= 0) return false;

    ctx.save();
    ctx.globalAlpha = (alignOpacityOverride !== null) ? alignOpacityOverride : th.alpha;
    ctx.drawImage(img, x, y, w, h);
    ctx.fillStyle = th.landTint;
    ctx.fillRect(x, y, w, h);
    ctx.restore();
    return true;
  };

  window.getV8MapThemeStyle = function () { return getActiveTheme(); };
  window.V9_MAP_SPECS = MAP_SPECS;

  function applyTheme(themeId) {
    const valid = THEMES.some(t => t.id === themeId) ? themeId : 'glass';
    document.documentElement.setAttribute('data-v8-theme', valid);
    try { localStorage.setItem('v8_rail_theme', valid); } catch (e) {}
    document.querySelectorAll('.v8-theme-btn').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-v8-theme') === valid);
    });
  }

  let saved = 'glass';
  try { saved = localStorage.getItem('v8_rail_theme') || 'glass'; } catch (e) {}
  applyTheme(saved);

  // Build Interactive Map Alignment Panel
  function buildAlignPanel() {
    if (document.getElementById('v9-align-panel')) return;
    const p = document.createElement('div');
    p.id = 'v9-align-panel';
    p.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #334155;padding-bottom:6px;margin-bottom:4px;">
        <strong style="color:#38bdf8;">🎯 Map Align: <span id="al-key">cn</span></strong>
        <button type="button" id="al-close" class="al-btn" style="padding:1px 6px;">✕</button>
      </div>
      <div class="al-row"><label>West (minLng)</label><input type="number" step="0.2" id="al-w"><button type="button" class="al-btn" data-nudge="0,-0.5">-</button><button type="button" class="al-btn" data-nudge="0,0.5">+</button></div>
      <div class="al-row"><label>East (maxLng)</label><input type="number" step="0.2" id="al-e"><button type="button" class="al-btn" data-nudge="1,-0.5">-</button><button type="button" class="al-btn" data-nudge="1,0.5">+</button></div>
      <div class="al-row"><label>South (minLat)</label><input type="number" step="0.2" id="al-s"><button type="button" class="al-btn" data-nudge="2,-0.5">-</button><button type="button" class="al-btn" data-nudge="2,0.5">+</button></div>
      <div class="al-row"><label>North (maxLat)</label><input type="number" step="0.2" id="al-n"><button type="button" class="al-btn" data-nudge="3,-0.5">-</button><button type="button" class="al-btn" data-nudge="3,0.5">+</button></div>
      <div class="al-row"><label>Opacity</label><input type="range" id="al-op" min="0.15" max="1" step="0.05" value="0.55"><span id="al-op-val" style="width:30px;text-align:right;font-family:monospace;">55%</span></div>
      <div class="al-row" style="justify-content:center;gap:4px;margin-top:8px;">
        <button type="button" class="al-btn" id="al-shift-l">←</button>
        <button type="button" class="al-btn" id="al-shift-u">↑</button>
        <button type="button" class="al-btn" id="al-shift-d">↓</button>
        <button type="button" class="al-btn" id="al-shift-r">→</button>
        <button type="button" class="al-btn" id="al-scale-in">縮窄</button>
        <button type="button" class="al-btn" id="al-scale-out">拉闊</button>
      </div>
      <div class="al-row" style="margin-top:8px;justify-content:space-between;">
        <button type="button" class="al-btn" id="al-reset">Reset</button>
        <button type="button" class="al-btn primary" id="al-copy">📋 Copy Bounds JS</button>
      </div>
      <div id="al-msg" style="margin-top:5px;font-size:10px;color:#4ade80;min-height:14px;"></div>
    `;
    document.body.appendChild(p);

    const syncUI = () => {
      const b = MAP_SPECS[lastSpecKey].bounds;
      document.getElementById('al-key').textContent = lastSpecKey;
      document.getElementById('al-w').value = b[0].toFixed(2);
      document.getElementById('al-e').value = b[1].toFixed(2);
      document.getElementById('al-s').value = b[2].toFixed(2);
      document.getElementById('al-n').value = b[3].toFixed(2);
    };

    const applyFromInputs = () => {
      MAP_SPECS[lastSpecKey].bounds = [
        parseFloat(document.getElementById('al-w').value) || 0,
        parseFloat(document.getElementById('al-e').value) || 0,
        parseFloat(document.getElementById('al-s').value) || 0,
        parseFloat(document.getElementById('al-n').value) || 0
      ];
      saveBounds();
    };

    ['al-w', 'al-e', 'al-s', 'al-n'].forEach(id => {
      document.getElementById(id).addEventListener('input', applyFromInputs);
    });

    p.querySelectorAll('[data-nudge]').forEach(btn => {
      btn.addEventListener('click', () => {
        const [idx, delta] = btn.getAttribute('data-nudge').split(',').map(Number);
        MAP_SPECS[lastSpecKey].bounds[idx] += delta;
        saveBounds(); syncUI();
      });
    });

    const shiftAll = (dx, dy) => {
      const b = MAP_SPECS[lastSpecKey].bounds;
      b[0] += dx; b[1] += dx; b[2] += dy; b[3] += dy;
      saveBounds(); syncUI();
    };
    const scaleAll = (pct) => {
      const b = MAP_SPECS[lastSpecKey].bounds;
      const cx = (b[0] + b[1]) / 2, cy = (b[2] + b[3]) / 2;
      const hw = (b[1] - b[0]) / 2 * pct, hh = (b[3] - b[2]) / 2 * pct;
      b[0] = cx - hw; b[1] = cx + hw; b[2] = cy - hh; b[3] = cy + hh;
      saveBounds(); syncUI();
    };
    document.getElementById('al-shift-l').addEventListener('click', () => shiftAll(-0.5, 0));
    document.getElementById('al-shift-r').addEventListener('click', () => shiftAll(0.5, 0));
    document.getElementById('al-shift-u').addEventListener('click', () => shiftAll(0, 0.5));
    document.getElementById('al-shift-d').addEventListener('click', () => shiftAll(0, -0.5));
    document.getElementById('al-scale-in').addEventListener('click', () => scaleAll(0.95));
    document.getElementById('al-scale-out').addEventListener('click', () => scaleAll(1.05));

    document.getElementById('al-op').addEventListener('input', e => {
      alignOpacityOverride = parseFloat(e.target.value);
      document.getElementById('al-op-val').textContent = Math.round(alignOpacityOverride * 100) + '%';
    });

    document.getElementById('al-reset').addEventListener('click', () => {
      MAP_SPECS[lastSpecKey].bounds = DEFAULT_MAP_SPECS[lastSpecKey].bounds.slice();
      saveBounds(); syncUI();
      document.getElementById('al-msg').textContent = 'Reset to default bounds.';
    });

    document.getElementById('al-copy').addEventListener('click', () => {
      const b = MAP_SPECS[lastSpecKey].bounds.map(v => +v.toFixed(2));
      const snippet = `${lastSpecKey}: { url: '${MAP_SPECS[lastSpecKey].url}', bounds: [${b.join(', ')}] },`;
      navigator.clipboard.writeText(snippet).then(() => {
        document.getElementById('al-msg').textContent = 'Copied! ' + snippet;
      }).catch(() => {
        prompt('Copy bounds:', snippet);
      });
    });

    document.getElementById('al-close').addEventListener('click', () => {
      p.classList.remove('open');
      alignOpacityOverride = null;
    });

    window.toggleV9AlignPanel = function () {
      const open = p.classList.toggle('open');
      alignOpacityOverride = open ? parseFloat(document.getElementById('al-op').value) : null;
      if (open) syncUI();
    };
    window.addEventListener('keydown', e => {
      if (e.altKey && (e.key === 'a' || e.key === 'A')) {
        e.preventDefault();
        window.toggleV9AlignPanel();
      }
    });
    // Refresh displayed key when user switches region map
    document.addEventListener('click', e => {
      if (p.classList.contains('open') && e.target.closest('button[id^="btn-map-"], .v8-theme-btn')) {
        setTimeout(syncUI, 80);
      }
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    buildAlignPanel();

    const header = document.querySelector('header');
    if (header && !document.getElementById('v8-theme-bar')) {
      const bar = document.createElement('div');
      bar.id = 'v8-theme-bar';
      bar.className = 'hidden xl:inline-flex shrink-0';
      THEMES.forEach(t => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'v8-theme-btn' + (t.id === saved ? ' active' : '');
        b.setAttribute('data-v8-theme', t.id);
        b.textContent = t.icon;
        b.addEventListener('click', () => applyTheme(t.id));
        bar.appendChild(b);
      });
      const rc = header.lastElementChild;
      if (rc) rc.insertAdjacentElement('afterbegin', bar);
      else header.appendChild(bar);
    }

    if (!document.getElementById('v8-bottom-dock')) {
      const dock = document.createElement('div');
      dock.id = 'v8-bottom-dock';
      [
        { tab: 'build', icon: '🛤️', label: '工程建路' },
        { tab: 'lines', icon: '🚄', label: '交路調度' },
        { tab: 'cab', icon: '🪟', label: '駕駛室' },
        { tab: 'buildings', icon: '🏗️', label: '世界地標' },
        { tab: 'ops', icon: '🧭', label: '策略圖鑑' }
      ].forEach((it, idx) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'v8-dock-btn' + (idx === 0 ? ' active' : '');
        b.setAttribute('data-dock-tab', it.tab);
        b.innerHTML = `<span>${it.icon}</span><span>${it.label}</span>`;
        b.addEventListener('click', () => {
          document.body.classList.remove('v8-drawer-collapsed'); updateCollapseBtn();
          const rt = document.querySelector(`.tab-btn[data-tab="${it.tab}"]`); if (rt) rt.click();
          syncDockActive(it.tab);
        });
        dock.appendChild(b);
      });

      const sep = document.createElement('div'); sep.className = 'v8-dock-sep'; dock.appendChild(sep);

      const alignBtn = document.createElement('button');
      alignBtn.type = 'button'; alignBtn.className = 'v8-dock-btn';
      alignBtn.title = '微調手繪地圖與城市座標對齊 (Alt+A)';
      alignBtn.innerHTML = '<span>🎯</span><span>對齊地圖</span>';
      alignBtn.addEventListener('click', () => { if (window.toggleV9AlignPanel) window.toggleV9AlignPanel(); });
      dock.appendChild(alignBtn);

      const themeCycle = document.createElement('button');
      themeCycle.type = 'button'; themeCycle.className = 'v8-dock-btn';
      themeCycle.innerHTML = '<span>🎨</span><span id="v8-dock-theme-lbl">風格</span>';
      themeCycle.addEventListener('click', () => {
        const cur = document.documentElement.getAttribute('data-v8-theme') || 'glass';
        const next = THEMES[(THEMES.findIndex(t => t.id === cur) + 1) % THEMES.length];
        applyTheme(next.id);
        const lbl = document.getElementById('v8-dock-theme-lbl'); if (lbl) lbl.textContent = next.label;
      });
      dock.appendChild(themeCycle);

      const colBtn = document.createElement('button');
      colBtn.type = 'button'; colBtn.id = 'v8-btn-collapse'; colBtn.className = 'v8-dock-btn';
      colBtn.innerHTML = '<span>👁️</span><span>收起</span>';
      colBtn.addEventListener('click', () => { document.body.classList.toggle('v8-drawer-collapsed'); updateCollapseBtn(); });
      dock.appendChild(colBtn);

      document.body.appendChild(dock);
      document.querySelectorAll('.tab-btn').forEach(tb => tb.addEventListener('click', () => syncDockActive(tb.getAttribute('data-tab'))));
    }

    function syncDockActive(t) {
      document.querySelectorAll('.v8-dock-btn[data-dock-tab]').forEach(b => b.classList.toggle('active', b.getAttribute('data-dock-tab') === t));
    }
    function updateCollapseBtn() {
      const btn = document.getElementById('v8-btn-collapse'); if (!btn) return;
      btn.innerHTML = document.body.classList.contains('v8-drawer-collapsed')
        ? '<span>📋</span><span>展開</span>' : '<span>👁️</span><span>收起</span>';
    }

    if (!document.getElementById('v8-cab-pip')) {
      const pip = document.createElement('div');
      pip.id = 'v8-cab-pip';
      pip.innerHTML = `
        <div class="v8-pip-head">
          <span class="truncate">🪟 即時駕駛室 PiP</span>
          <div style="display:flex;gap:4px;">
            <button type="button" id="v8-pip-expand" title="進入完整駕駛室" style="cursor:pointer;">⤢</button>
            <button type="button" id="v8-pip-toggle" title="收合/展開" style="cursor:pointer;">—</button>
          </div>
        </div>
        <div class="v8-pip-body" id="v8-pip-body">
          <canvas id="v8-pip-canvas" width="256" height="144"></canvas>
          <div class="v8-pip-hud">
            <span id="v8-pip-train">追蹤中</span>
            <span id="v8-pip-speed" style="color:#38bdf8;font-weight:700;">-- km/h</span>
          </div>
        </div>`;
      document.body.appendChild(pip);
      const openFullCab = () => {
        document.body.classList.remove('v8-drawer-collapsed'); updateCollapseBtn();
        const ct = document.querySelector('.tab-btn[data-tab="cab"]'); if (ct) ct.click();
      };
      document.getElementById('v8-pip-expand').addEventListener('click', openFullCab);
      document.getElementById('v8-pip-body').addEventListener('click', openFullCab);
      document.getElementById('v8-pip-toggle').addEventListener('click', () => {
        pip.classList.toggle('v8-pip-mini');
        document.getElementById('v8-pip-toggle').textContent = pip.classList.contains('v8-pip-mini') ? '+' : '—';
      });
      // Throttled to ~8 FPS (125ms) & skips when hidden/minimized to stop CPU lag
      const pc = document.getElementById('v8-pip-canvas'), px = pc.getContext('2d');
      setInterval(() => {
        if (document.hidden || pip.classList.contains('v8-pip-mini') || window.innerWidth < 1024) return;
        const src = document.getElementById('cab-window-canvas');
        if (src && src.width > 0 && src.height > 0) { try { px.drawImage(src, 0, 0, pc.width, pc.height); } catch (e) {} }
        const s = document.getElementById('cab-speed-val') || document.getElementById('cab-speed');
        if (s) document.getElementById('v8-pip-speed').textContent = s.textContent.trim();
        const se = document.getElementById('sel-cab-train');
        if (se && se.selectedOptions && se.selectedOptions[0]) document.getElementById('v8-pip-train').textContent = se.selectedOptions[0].textContent.slice(0, 14);
      }, 125);
    }

    setTimeout(() => window.dispatchEvent(new Event('resize')), 180);
  });
})();
