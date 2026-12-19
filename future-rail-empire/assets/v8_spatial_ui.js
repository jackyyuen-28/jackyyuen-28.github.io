/**
 * 歐亞鐵道調度局 V8 · Spatial 4-Theme UI Controller
 * -------------------------------------------------------------------------
 * 結合 4 大風格（極簡玻璃 / 復古黃銅 / 日系日光 / 全息艦橋）+
 * 全螢幕地圖 + 底部浮動 Dock + 左下角即時駕駛室畫中畫 (PiP) + 可收合右側卡片。
 * 零覆蓋 index.html 邏輯，完整保留既有客製化按鈕（如「← 作品總覽」、「中文 / EN」）。
 */
(function () {
  const THEMES = [
    { id: 'glass', icon: '🌌', label: '玻璃', title: '極簡浮動玻璃地圖（方向 A）' },
    { id: 'brass', icon: '🧭', label: '復古', title: '復古黃銅鐵道沙龍（方向 B）' },
    { id: 'daylight', icon: '☀️', label: '日系', title: '日系清爽日光手冊（方向 C）' },
    { id: 'bridge', icon: '🚀', label: '艦橋', title: '近未來全息磁浮艦橋（方向 D）' }
  ];

  function applyTheme(themeId) {
    const valid = THEMES.some(t => t.id === themeId) ? themeId : 'glass';
    document.documentElement.setAttribute('data-v8-theme', valid);
    try { localStorage.setItem('v8_rail_theme', valid); } catch (e) {}
    document.querySelectorAll('.v8-theme-btn').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-v8-theme') === valid);
    });
  }

  // Apply saved theme immediately before first paint
  let saved = 'glass';
  try { saved = localStorage.getItem('v8_rail_theme') || 'glass'; } catch (e) {}
  applyTheme(saved);

  document.addEventListener('DOMContentLoaded', function () {
    // 1. Inject 4-Theme Switcher into <header>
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
      const rightControls = header.lastElementChild;
      if (rightControls) {
        rightControls.insertAdjacentElement('afterbegin', bar);
      } else {
        header.appendChild(bar);
      }
    }

    // 2. Inject Floating Bottom-Center Spatial Dock (syncs with .tab-btn)
    if (!document.getElementById('v8-bottom-dock')) {
      const dock = document.createElement('div');
      dock.id = 'v8-bottom-dock';
      const items = [
        { tab: 'build', icon: '🛤️', label: '工程建路' },
        { tab: 'lines', icon: '🚄', label: '交路調度' },
        { tab: 'cab', icon: '🪟', label: '駕駛室' },
        { tab: 'buildings', icon: '🏗️', label: '世界地標' },
        { tab: 'ops', icon: '🧭', label: '策略圖鑑' }
      ];
      items.forEach((it, idx) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'v8-dock-btn' + (idx === 0 ? ' active' : '');
        b.setAttribute('data-dock-tab', it.tab);
        b.innerHTML = `<span>${it.icon}</span><span>${it.label}</span>`;
        b.addEventListener('click', () => {
          document.body.classList.remove('v8-drawer-collapsed');
          updateCollapseBtn();
          const realTab = document.querySelector(`.tab-btn[data-tab="${it.tab}"]`);
          if (realTab) realTab.click();
          syncDockActive(it.tab);
        });
        dock.appendChild(b);
      });

      const sep = document.createElement('div');
      sep.className = 'v8-dock-sep';
      dock.appendChild(sep);

      // Mobile/tablet quick theme cycle button inside dock too
      const themeCycle = document.createElement('button');
      themeCycle.type = 'button';
      themeCycle.className = 'v8-dock-btn';
      themeCycle.title = '切換 4 大視覺主題（玻璃 / 復古 / 日系 / 艦橋）';
      themeCycle.innerHTML = '<span>🎨</span><span id="v8-dock-theme-lbl">主題</span>';
      themeCycle.addEventListener('click', () => {
        const cur = document.documentElement.getAttribute('data-v8-theme') || 'glass';
        const idx = THEMES.findIndex(t => t.id === cur);
        const next = THEMES[(idx + 1) % THEMES.length];
        applyTheme(next.id);
        const lbl = document.getElementById('v8-dock-theme-lbl');
        if (lbl) lbl.textContent = next.label;
      });
      dock.appendChild(themeCycle);

      const collapseBtn = document.createElement('button');
      collapseBtn.type = 'button';
      collapseBtn.id = 'v8-btn-collapse';
      collapseBtn.className = 'v8-dock-btn';
      collapseBtn.innerHTML = '<span>👁️</span><span>收起面板</span>';
      collapseBtn.addEventListener('click', () => {
        document.body.classList.toggle('v8-drawer-collapsed');
        updateCollapseBtn();
      });
      dock.appendChild(collapseBtn);

      document.body.appendChild(dock);

      // Sync dock highlight when user clicks original top tabs inside drawer
      document.querySelectorAll('.tab-btn').forEach(tb => {
        tb.addEventListener('click', () => syncDockActive(tb.getAttribute('data-tab')));
      });
    }

    function syncDockActive(tabName) {
      document.querySelectorAll('.v8-dock-btn[data-dock-tab]').forEach(b => {
        b.classList.toggle('active', b.getAttribute('data-dock-tab') === tabName);
      });
    }

    function updateCollapseBtn() {
      const btn = document.getElementById('v8-btn-collapse');
      if (!btn) return;
      const collapsed = document.body.classList.contains('v8-drawer-collapsed');
      btn.innerHTML = collapsed ? '<span>📋</span><span>展開調度</span>' : '<span>👁️</span><span>收起面板</span>';
    }

    // 3. Inject Bottom-Left Live Driver Cab Picture-in-Picture (PiP) Widget
    if (!document.getElementById('v8-cab-pip')) {
      const pip = document.createElement('div');
      pip.id = 'v8-cab-pip';
      pip.innerHTML = `
        <div class="v8-pip-head">
          <span class="truncate">🪟 即時駕駛室 PiP</span>
          <div style="display:flex;gap:4px;">
            <button type="button" id="v8-pip-expand" title="進入完整駕駛室" style="cursor:pointer;opacity:0.85;">⤢</button>
            <button type="button" id="v8-pip-toggle" title="收合/展開畫中畫" style="cursor:pointer;opacity:0.85;">—</button>
          </div>
        </div>
        <div class="v8-pip-body" id="v8-pip-body" title="點擊展開完整駕駛室">
          <canvas id="v8-pip-canvas" width="320" height="180"></canvas>
          <div class="v8-pip-hud">
            <span id="v8-pip-train">追蹤中</span>
            <span id="v8-pip-speed" style="color:#38bdf8;font-weight:700;">-- km/h</span>
          </div>
        </div>
      `;
      document.body.appendChild(pip);

      const openFullCab = () => {
        document.body.classList.remove('v8-drawer-collapsed');
        updateCollapseBtn();
        const cabTab = document.querySelector('.tab-btn[data-tab="cab"]');
        if (cabTab) cabTab.click();
      };
      document.getElementById('v8-pip-expand').addEventListener('click', openFullCab);
      document.getElementById('v8-pip-body').addEventListener('click', openFullCab);
      document.getElementById('v8-pip-toggle').addEventListener('click', () => {
        pip.classList.toggle('v8-pip-mini');
        const t = document.getElementById('v8-pip-toggle');
        if (t) t.textContent = pip.classList.contains('v8-pip-mini') ? '+' : '—';
      });

      // Mirror #cab-window-canvas into #v8-pip-canvas at ~18fps (super lightweight)
      const pipCanvas = document.getElementById('v8-pip-canvas');
      const pipCtx = pipCanvas.getContext('2d');
      setInterval(() => {
        if (pip.classList.contains('v8-pip-mini') || window.innerWidth < 1024) return;
        const src = document.getElementById('cab-window-canvas');
        if (src && src.width > 0 && src.height > 0) {
          try {
            pipCtx.drawImage(src, 0, 0, pipCanvas.width, pipCanvas.height);
          } catch (e) {}
        }
        const spdEl = document.getElementById('cab-speed-val') || document.getElementById('cab-speed');
        const selEl = document.getElementById('sel-cab-train');
        if (spdEl) {
          const out = document.getElementById('v8-pip-speed');
          if (out) out.textContent = spdEl.textContent.trim();
        }
        if (selEl && selEl.selectedOptions && selEl.selectedOptions[0]) {
          const tOut = document.getElementById('v8-pip-train');
          if (tOut) tOut.textContent = selEl.selectedOptions[0].textContent.slice(0, 14);
        }
      }, 60);
    }

    // 4. Trigger full-bleed map resize once spatial layout settles
    setTimeout(() => window.dispatchEvent(new Event('resize')), 180);
    setTimeout(() => window.dispatchEvent(new Event('resize')), 650);
  });
})();
