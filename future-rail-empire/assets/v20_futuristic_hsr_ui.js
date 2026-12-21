/* ==========================================================================
   V20 Futuristic High-Speed Rail Official Command Platform UI Overhaul
   - Scrubs all legacy "V7 完整藝術版" branding -> "歐亞高鐵調度平台 · OCC 2035"
   - Consolidates cluttered header buttons into a sleek "⚙️ 系統 ▾" menu
   - Removes duplicate bottom dock, adds clean drawer collapse/expand handle
   - Preserves user's custom "← 作品總覽" & "中文 / EN" header links untouched
   assets/v20_futuristic_hsr_ui.js
   ========================================================================== */
(function () {
  'use strict';

  function scrubLegacyV7Branding() {
    // 1. Update page title
    document.title = '歐亞高鐵調度平台 · EURASIA HSR COMMAND';

    // 2. Update Splash Screen legacy V7 badge & copy
    const splash = document.getElementById('v7-cover-splash');
    if (splash) {
      splash.querySelectorAll('span, div, p').forEach(el => {
        if (el.children.length === 0 && el.textContent) {
          if (/V7(\.\d+)?|完整藝術版|126\s*素材/.test(el.textContent)) {
            el.textContent = 'EURASIA HSR COMMAND · 273 全球樞紐 · 600 km/h 超導磁浮官方調度平台';
            el.className = 'v20-splash-pill';
          }
        }
      });
      const h1 = splash.querySelector('h1');
      if (h1 && /歐亞鐵道調度局/.test(h1.textContent)) {
        h1.textContent = '歐亞高鐵調度平台';
      }
    }

    // 3. Update Header legacy "歐亞鐵道調度局 V7..." brand text without touching custom buttons
    const header = document.querySelector('header');
    if (header && !header.querySelector('.v20-brand-badge')) {
      const candidates = header.querySelectorAll('div, span, h1');
      for (const el of candidates) {
        if (el.closest('button') || el.closest('a') || el.closest('select')) continue;
        if (el.querySelector('#hud-era-label') || el.id === 'hud-era-label') continue;
        const txt = (el.textContent || '').trim();
        if (txt.includes('歐亞鐵道調度局') && txt.length < 48) {
          el.innerHTML = `
            <span class="v20-brand-badge">
              <span class="v20-brand-dot"></span>
              <span class="v20-brand-title">歐亞高鐵調度平台</span>
              <span class="v20-brand-sub">OCC LIVE</span>
            </span>`;
          break;
        }
      }
    }
  }

  function mountUnifiedSystemMenu() {
    const header = document.querySelector('header');
    if (!header || document.getElementById('v20-sys-wrap')) return;

    const wrap = document.createElement('div');
    wrap.id = 'v20-sys-wrap';
    wrap.className = 'v20-sys-wrap shrink-0';

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'v20-sys-btn';
    btn.innerHTML = '<span>⚙️ 系統</span><span style="font-size:9px;opacity:0.8;">▾</span>';

    const menu = document.createElement('div');
    menu.className = 'v20-sys-menu';

    const themes = [
      { id: 'daylight', label: '☀️ 日光' },
      { id: 'brass',    label: '🧭 古圖' },
      { id: 'glass',    label: '🌌 夜光' },
      { id: 'bridge',   label: '🚀 全息' }
    ];

    function refreshMenuContent() {
      const curTheme = document.documentElement.getAttribute('data-v8-theme') || 'daylight';
      const modeBtn = document.getElementById('btn-mode-toggle');
      const modeLabel = modeBtn ? modeBtn.textContent.trim() : '生涯';
      const muteBtn = document.getElementById('btn-mute');
      const isMuted = muteBtn && muteBtn.textContent.includes('🔇');
      const isCollapsed = document.body.classList.contains('v8-drawer-collapsed');

      menu.innerHTML = `
        <div class="v20-sys-section-label">🗺️ 地圖視覺風格</div>
        <div class="v20-sys-theme-row">
          ${themes.map(t => `<button type="button" class="v20-sys-theme-chip ${curTheme === t.id ? 'active' : ''}" data-v20-theme="${t.id}">${t.label}</button>`).join('')}
        </div>
        <div class="v20-sys-section-label">🚄 調度與沉浸介面</div>
        <button type="button" class="v20-sys-item" data-v20-act="mode">
          <span>🎮 遊戲模式切換</span>
          <span style="color:#38bdf8;">目前：${modeLabel}</span>
        </button>
        <button type="button" class="v20-sys-item" data-v20-act="drawer">
          <span>${isCollapsed ? '◧ 展開右側調度面板' : '◨ 收起右側面板（全螢幕地圖）'}</span>
        </button>
        <button type="button" class="v20-sys-item" data-v20-act="mute">
          <span>${isMuted ? '🔊 開啟列車音效' : '🔇 靜音列車音效'}</span>
        </button>
        <div class="v20-sys-section-label">📖 進階圖鑑與指南</div>
        <button type="button" class="v20-sys-item" data-v20-act="encyclopedia">
          <span>🏛️ 全球名站與駅弁圖鑑</span>
        </button>
        <button type="button" class="v20-sys-item" data-v20-act="districts">
          <span>🗺️ 8 大樞紐手繪街區圖</span>
        </button>
        <button type="button" class="v20-sys-item" data-v20-act="guide">
          <span>❓ 操作速查與拆軌指南</span>
        </button>`;

      menu.querySelectorAll('[data-v20-theme]').forEach(tb => {
        tb.addEventListener('click', () => {
          const tid = tb.getAttribute('data-v20-theme');
          const sel = document.getElementById('v14-theme-select');
          if (sel) {
            sel.value = tid;
            sel.dispatchEvent(new Event('change'));
          } else {
            document.documentElement.setAttribute('data-v8-theme', tid);
          }
          refreshMenuContent();
        });
      });

      menu.querySelectorAll('[data-v20-act]').forEach(ab => {
        ab.addEventListener('click', () => {
          const act = ab.getAttribute('data-v20-act');
          menu.classList.remove('open');
          if (act === 'mode') document.getElementById('btn-mode-toggle')?.click();
          else if (act === 'mute') document.getElementById('btn-mute')?.click();
          else if (act === 'drawer') document.body.classList.toggle('v8-drawer-collapsed');
          else if (act === 'encyclopedia') {
            if (window.openV16RailPortal) {
              window.openV16RailPortal('booking');
              setTimeout(() => {
                const galTab = document.querySelector('#v16-nav-tabs [data-tab="v18-gallery"]');
                if (galTab) galTab.click();
              }, 120);
            }
          } else if (act === 'districts') {
            const m = document.getElementById('v12-district-modal');
            if (m) m.classList.add('open');
          } else if (act === 'guide') {
            const m = document.getElementById('v12-guide-modal');
            if (m) m.classList.add('open');
          }
        });
      });
    }

    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      refreshMenuContent();
      menu.classList.toggle('open');
    });
    document.addEventListener('click', () => menu.classList.remove('open'));
    menu.addEventListener('click', (e) => e.stopPropagation());

    wrap.appendChild(btn);
    wrap.appendChild(menu);

    const rc = header.lastElementChild;
    if (rc) rc.appendChild(wrap);
    else header.appendChild(wrap);
  }

  function mountDrawerTogglePill() {
    if (document.getElementById('v20-drawer-toggle-pill')) return;
    const pill = document.createElement('button');
    pill.id = 'v20-drawer-toggle-pill';
    pill.type = 'button';
    pill.innerHTML = '◧ 展開調度面板';
    pill.addEventListener('click', () => {
      document.body.classList.remove('v8-drawer-collapsed');
    });
    document.body.appendChild(pill);

    // Also add a neat subtle collapse button inside the right drawer nav bar header
    const aside = document.querySelector('aside');
    const nav = aside ? aside.querySelector('nav') : null;
    if (aside && nav && !document.getElementById('v20-drawer-hide-btn')) {
      const bar = document.createElement('div');
      bar.style.cssText = 'display:flex;align-items:center;justify-content:space-between;padding:5px 10px;background:rgba(4,10,22,0.92);border-bottom:1px solid rgba(56,189,248,0.18);font-size:11px;color:#7dd3fc;font-weight:800;letter-spacing:0.5px;';
      bar.innerHTML = `
        <span>🚄 中央調度控制終端</span>
        <button type="button" id="v20-drawer-hide-btn" style="background:rgba(56,189,248,0.14);color:#bae6fd;border:1px solid rgba(56,189,248,0.3);border-radius:6px;padding:2px 8px;font-size:10.5px;font-weight:700;cursor:pointer;">收起面板 ⇥</button>`;
      aside.insertBefore(bar, nav);
      bar.querySelector('#v20-drawer-hide-btn').addEventListener('click', () => {
        document.body.classList.add('v8-drawer-collapsed');
      });
    }
  }

  function refinePortalBtnLabel() {
    const pbtn = document.getElementById('v16-hdr-portal-btn');
    if (pbtn && !pbtn.dataset.v20Styled) {
      pbtn.dataset.v20Styled = '1';
      const sp = pbtn.querySelector('span');
      if (sp) sp.textContent = '官方訂票與追蹤';
    }
  }

  function bootV20() {
    document.body.classList.add('v20-hsr-ui');
    scrubLegacyV7Branding();
    mountUnifiedSystemMenu();
    mountDrawerTogglePill();
    refinePortalBtnLabel();
    // Re-check once after late scripts finish injecting header elements
    setTimeout(() => {
      scrubLegacyV7Branding();
      mountUnifiedSystemMenu();
      refinePortalBtnLabel();
    }, 900);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => setTimeout(bootV20, 250));
  } else {
    setTimeout(bootV20, 250);
  }
})();
