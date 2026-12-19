/**
 * 歐亞鐵道調度局 V9 · True Canvas Geo-Projected Painted Map Renderer
 * -------------------------------------------------------------------------
 * 直接將 10 張手繪地形與主題底圖依照即時經緯度（D3 Mercator baseProj）
 * 繪製在 <canvas> 內部，支援完整縮放、拖曳與 4 大風格切換！
 */
(function () {
  const THEMES = [
    { id: 'glass', icon: '🌌', label: '地形', ocean: '#07111e', coastStroke: 'rgba(125,211,252,0.52)', landTint: 'rgba(10,18,32,0.16)', alpha: 0.94, useRegional: true, title: '真實手繪地形圖（跟隨經緯度縮放拖曳）' },
    { id: 'brass', icon: '🧭', label: '古圖', ocean: '#223836', coastStroke: 'rgba(229,185,92,0.72)', landTint: 'rgba(120,78,24,0.14)', alpha: 0.96, useRegional: false, title: '復古羊皮紙銅版畫世界地圖' },
    { id: 'daylight', icon: '☀️', label: '日光', ocean: '#3b9eb8', coastStroke: 'rgba(255,255,255,0.68)', landTint: 'rgba(255,251,235,0.08)', alpha: 0.98, useRegional: true, title: '日系晴空水彩地形圖' },
    { id: 'bridge', icon: '🚀', label: '全息', ocean: '#030916', coastStroke: 'rgba(34,211,238,0.78)', landTint: 'rgba(6,182,212,0.10)', alpha: 0.94, useRegional: false, title: '近未來全息等高線戰術地圖' }
  ];

  // Exact Mercator geographic bounds [minLng, maxLng, minLat, maxLat] for each painted texture
  const MAP_SPECS = {
    cn:            { url: 'assets/maps/map_cn.webp',           bounds: [101.8, 121.8, 19.6, 30.8] },
    jp:            { url: 'assets/maps/map_jp.webp',           bounds: [126.5, 148.0, 29.8, 46.2] },
    eu:            { url: 'assets/maps/map_eu.webp',           bounds: [-12.0, 21.5, 35.0, 58.8] },
    silk:          { url: 'assets/maps/map_silk.webp',         bounds: [22.0, 74.5, 17.5, 45.5] },
    americas:      { url: 'assets/maps/map_americas.webp',     bounds: [-130.0, -28.0, -56.0, 52.0] },
    indo_afro:     { url: 'assets/maps/map_indo_afro.webp',    bounds: [8.0, 162.0, -45.0, 39.0] },
    theme_glass:   { url: 'assets/maps/theme_glass.webp',      bounds: [-14.0, 152.0, -10.0, 66.0] },
    theme_brass:   { url: 'assets/maps/theme_brass.webp',      bounds: [-180.0, 180.0, -60.0, 78.0] },
    theme_daylight:{ url: 'assets/maps/theme_daylight.webp',   bounds: [-14.0, 152.0, -10.0, 66.0] },
    theme_bridge:  { url: 'assets/maps/theme_bridge.webp',     bounds: [-14.0, 152.0, -10.0, 66.0] }
  };

  // Preload all 10 high-resolution painted maps
  const MAP_IMAGES = {};
  Object.keys(MAP_SPECS).forEach(k => {
    const im = new Image();
    im.src = MAP_SPECS[k].url;
    MAP_IMAGES[k] = im;
  });

  function getActiveTheme() {
    const tid = document.documentElement.getAttribute('data-v8-theme') || 'glass';
    return THEMES.find(t => t.id === tid) || THEMES[0];
  }

  /**
   * Public Canvas Hook — called inside drawMap() immediately after mapCtx.scale(...)
   * Renders the real painted geographic map aligned to D3 Mercator projection coordinates!
   */
  window.drawV8ProjectedMap = function (ctx, baseProj, mapId, camScale) {
    if (!ctx || typeof baseProj !== 'function') return false;
    const th = getActiveTheme();

    // Pick regional painted map when theme uses regional relief, or world/contour texture otherwise
    const specKey = (th.useRegional && MAP_SPECS[mapId])
      ? mapId
      : (MAP_SPECS['theme_' + th.id] ? 'theme_' + th.id : (MAP_SPECS[mapId] ? mapId : 'theme_glass'));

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
    ctx.globalAlpha = th.alpha;
    ctx.drawImage(img, x, y, w, h);

    // For bridge / brass themes, subtly layer the regional texture on top if zoomed in
    if (!th.useRegional && MAP_SPECS[mapId] && MAP_IMAGES[mapId] && MAP_IMAGES[mapId].complete && MAP_IMAGES[mapId].naturalWidth > 0) {
      const rSpec = MAP_SPECS[mapId];
      const rpTL = baseProj([rSpec.bounds[0], rSpec.bounds[3]]);
      const rpBR = baseProj([rSpec.bounds[1], rSpec.bounds[2]]);
      if (rpTL && rpBR && rpBR[0] > rpTL[0] && rpBR[1] > rpTL[1]) {
        ctx.globalCompositeOperation = th.id === 'bridge' ? 'screen' : 'multiply';
        ctx.globalAlpha = th.id === 'bridge' ? 0.28 : 0.42;
        ctx.drawImage(MAP_IMAGES[mapId], rpTL[0], rpTL[1], rpBR[0] - rpTL[0], rpBR[1] - rpTL[1]);
      }
    }

    // Gentle theme tint wash for consistent rail & city label readability
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    ctx.fillStyle = th.landTint;
    ctx.fillRect(x, y, w, h);
    ctx.restore();
    return true;
  };

  window.getV8MapThemeStyle = function () {
    return getActiveTheme();
  };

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

  document.addEventListener('DOMContentLoaded', function () {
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
        b.title = t.title;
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

      const themeCycle = document.createElement('button');
      themeCycle.type = 'button'; themeCycle.className = 'v8-dock-btn';
      themeCycle.title = '切換 4 張座標投影手繪地圖風格';
      themeCycle.innerHTML = '<span>🎨</span><span id="v8-dock-theme-lbl">地圖風格</span>';
      themeCycle.addEventListener('click', () => {
        const cur = document.documentElement.getAttribute('data-v8-theme') || 'glass';
        const next = THEMES[(THEMES.findIndex(t => t.id === cur) + 1) % THEMES.length];
        applyTheme(next.id);
        const lbl = document.getElementById('v8-dock-theme-lbl'); if (lbl) lbl.textContent = next.label;
      });
      dock.appendChild(themeCycle);

      const colBtn = document.createElement('button');
      colBtn.type = 'button'; colBtn.id = 'v8-btn-collapse'; colBtn.className = 'v8-dock-btn';
      colBtn.innerHTML = '<span>👁️</span><span>收起面板</span>';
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
        ? '<span>📋</span><span>展開調度</span>' : '<span>👁️</span><span>收起面板</span>';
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
        <div class="v8-pip-body" id="v8-pip-body" title="點擊展開完整駕駛室">
          <canvas id="v8-pip-canvas" width="320" height="180"></canvas>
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
      const pc = document.getElementById('v8-pip-canvas'), px = pc.getContext('2d');
      setInterval(() => {
        if (pip.classList.contains('v8-pip-mini') || window.innerWidth < 1024) return;
        const src = document.getElementById('cab-window-canvas');
        if (src && src.width > 0 && src.height > 0) { try { px.drawImage(src, 0, 0, pc.width, pc.height); } catch (e) {} }
        const s = document.getElementById('cab-speed-val') || document.getElementById('cab-speed');
        if (s) document.getElementById('v8-pip-speed').textContent = s.textContent.trim();
        const se = document.getElementById('sel-cab-train');
        if (se && se.selectedOptions && se.selectedOptions[0]) document.getElementById('v8-pip-train').textContent = se.selectedOptions[0].textContent.slice(0, 14);
      }, 60);
    }

    setTimeout(() => window.dispatchEvent(new Event('resize')), 180);
  });
})();
