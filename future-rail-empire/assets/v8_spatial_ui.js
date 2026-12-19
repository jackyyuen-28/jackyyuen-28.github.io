/**
 * 歐亞鐵道調度局 V11 · Geo-Exact Painted Texture Atlas (100% Pixel-Accurate!)
 * -------------------------------------------------------------------------
 * 徹底解決 AI 生成地圖與 D3 Mercator 經緯度無法完全貼齊的問題：
 * 將真實手繪材質（羊皮紙、夜光地形、水彩晴空、全息網格）直接裁切填充到
 * D3 TopoJSON 的精確海岸線與陸地多邊形內，並加上多層海岸線淺灘光暈、
 * 地形陰影與海洋深度漸層。
 * - 所有 7 張地圖（華南/日本/歐洲/絲路/美洲/印非澳/🌍全球）100% 精準對齊城市座標！
 * - 零手動校正、零重繪卡頓！
 */
(function () {
  const THEMES = [
    {
      id: 'glass', icon: '🌌', label: '地形',
      oceanInner: '#0c2340', oceanOuter: '#060f1d',
      shelfGlow: 'rgba(56, 189, 248, 0.24)',
      landBase: '#1b2c3e', landTex: 'assets/maps/theme_glass.webp', texAlpha: 0.42, texScale: 1.0,
      coastStroke: 'rgba(125, 211, 252, 0.62)', coastWidth: 1.15,
      gridColor: 'rgba(56, 189, 248, 0.08)',
      title: '極簡夜光地形圖（100% 精準海岸線）'
    },
    {
      id: 'brass', icon: '🧭', label: '古圖',
      oceanInner: '#365e5d', oceanOuter: '#1c3334',
      shelfGlow: 'rgba(229, 185, 92, 0.22)',
      landBase: '#d9c394', landTex: 'assets/maps/theme_brass.webp', texAlpha: 0.45, texScale: 1.0,
      coastStroke: 'rgba(92, 62, 22, 0.85)', coastWidth: 1.35,
      gridColor: 'rgba(229, 185, 92, 0.16)',
      title: '復古羊皮紙銅版畫世界地圖（100% 精準海岸線）'
    },
    {
      id: 'daylight', icon: '☀️', label: '日光',
      oceanInner: '#48b2cc', oceanOuter: '#217596',
      shelfGlow: 'rgba(186, 246, 255, 0.50)',
      landBase: '#c6dda8', landTex: 'assets/maps/theme_daylight.webp', texAlpha: 0.52, texScale: 1.0,
      coastStroke: 'rgba(42, 102, 74, 0.68)', coastWidth: 1.10,
      gridColor: 'rgba(255, 255, 255, 0.20)',
      title: '日系晴空水彩地形圖（100% 精準海岸線）'
    },
    {
      id: 'bridge', icon: '🚀', label: '全息',
      oceanInner: '#071833', oceanOuter: '#020712',
      shelfGlow: 'rgba(34, 211, 238, 0.34)',
      landBase: '#0b1e38', landTex: 'assets/maps/theme_bridge.webp', texAlpha: 0.55, texScale: 1.0,
      coastStroke: 'rgba(34, 211, 238, 0.88)', coastWidth: 1.25,
      gridColor: 'rgba(34, 211, 238, 0.12)',
      title: '近未來全息等高線戰術地圖（100% 精準海岸線）'
    }
  ];

  // Preload seamless textures
  const TEX_IMGS = {};
  const TEX_PATTERNS = {};
  THEMES.forEach(t => {
    const im = new Image();
    im.decoding = 'async';
    im.src = t.landTex;
    TEX_IMGS[t.id] = im;
  });

  function getActiveTheme() {
    const tid = document.documentElement.getAttribute('data-v8-theme') || 'glass';
    return THEMES.find(t => t.id === tid) || THEMES[0];
  }

  /**
   * Drop-in replacement for ocean background + TopoJSON coastline rendering!
   * Clips the REAL painted art texture directly into exact D3 TopoJSON land geometry.
   * Zero distortion, zero manual calibration, 100% exact city alignment!
   */
  window.drawV11GeoExactAtlas = function (ctx, baseProj, worldGeo, W, H, camScale) {
    const th = getActiveTheme();

    // 1. Rich ocean depth gradient (screen space)
    const grad = ctx.createRadialGradient(W * 0.45, H * 0.48, Math.min(W, H) * 0.08, W * 0.5, H * 0.5, Math.max(W, H) * 0.78);
    grad.addColorStop(0, th.oceanInner);
    grad.addColorStop(1, th.oceanOuter);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Return helper to draw clipped world geometry inside map transform
    return {
      theme: th,
      drawLand: function () {
        if (!worldGeo || typeof d3 === 'undefined') return false;
        const pathGen = d3.geoPath(baseProj, ctx);
        ctx.save();
        ctx.beginPath();
        pathGen(worldGeo);

        // Coastal shallow-water halo glow (under land edge)
        ctx.strokeStyle = th.shelfGlow;
        ctx.lineWidth = 7.5 / camScale;
        ctx.lineJoin = 'round';
        ctx.stroke();

        // Solid base land color
        ctx.fillStyle = th.landBase;
        ctx.fill();

        // Clip REAL painted artistic texture inside exact geographic land polygons!
        const texImg = TEX_IMGS[th.id];
        if (texImg && texImg.complete && texImg.naturalWidth > 0) {
          ctx.save();
          ctx.clip();
          if (!TEX_PATTERNS[th.id]) {
            TEX_PATTERNS[th.id] = ctx.createPattern(texImg, 'repeat');
          }
          if (TEX_PATTERNS[th.id]) {
            ctx.globalAlpha = th.texAlpha;
            const mat = new DOMMatrix().scale(0.55 / Math.max(0.4, camScale * 0.6));
            TEX_PATTERNS[th.id].setTransform(mat);
            ctx.fillStyle = TEX_PATTERNS[th.id];
            // Fill generous projected bounds
            ctx.fillRect(-5000, -5000, 10000, 10000);
          }
          ctx.restore();
        }

        // Crisp geographic coastline border
        ctx.strokeStyle = th.coastStroke;
        ctx.lineWidth = th.coastWidth / camScale;
        ctx.stroke();
        ctx.restore();
        return true;
      }
    };
  };

  // Backwards-compatibility shim so older index.html hooks never throw errors
  window.drawV8ProjectedMap = function () { return false; };
  window.getV8MapThemeStyle = function () {
    const th = getActiveTheme();
    return { ocean: th.oceanOuter, coastStroke: th.coastStroke, alpha: 1, useRegional: false };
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
      themeCycle.innerHTML = '<span>🎨</span><span id="v8-dock-theme-lbl">主題</span>';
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
