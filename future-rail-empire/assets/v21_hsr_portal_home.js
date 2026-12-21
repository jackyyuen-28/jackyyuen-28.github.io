/* ==========================================================================
   V21 Official High-Speed Rail Platform Landing Page
   Inspired by Eurostar / SBB CFF FFS / JR East Shinkansen / THSRC
   assets/v21_hsr_portal_home.js
   ========================================================================== */
(function () {
  'use strict';

  const CORRIDOR_CARDS = [
    {
      id: 'gba',
      continent: 'east_asia',
      tag: 'EAST ASIA · GBA',
      title: '東亞・大灣區走廊',
      route: '香港西九龍 · 深圳 · 廣州 · 上海 · 北京',
      img: 'assets/v21/card_east_asia.webp',
      focus: { lat: 22.58, lng: 113.85, zoom: 18 }
    },
    {
      id: 'japan',
      continent: 'east_asia',
      tag: 'SHINKANSEN · JR',
      title: '日本列島新幹線',
      route: '東京 · 京都 · 新大阪 · 仙台 · 札幌',
      img: 'assets/v21/card_japan_shinkansen.webp',
      focus: { lat: 35.80, lng: 136.80, zoom: 10 }
    },
    {
      id: 'europe',
      continent: 'europe',
      tag: 'TRANS-EUROPE',
      title: '歐洲阿爾卑斯跨境網',
      route: '倫敦 · 巴黎 · 蘇黎世 · 米蘭 · 維也納',
      img: 'assets/v21/card_europe_hsr.webp',
      focus: { lat: 47.80, lng: 6.50, zoom: 8 }
    }
  ];

  function hasAnySave() {
    try {
      return Boolean(
        localStorage.getItem('eurasian_rail_v6_save') ||
        localStorage.getItem('eurasian_rail_v15_slot_auto') ||
        localStorage.getItem('eurasian_rail_v15_slot_1') ||
        localStorage.getItem('eurasian_rail_v15_slot_2') ||
        localStorage.getItem('eurasian_rail_v15_slot_3')
      );
    } catch (_) {
      return false;
    }
  }

  function closeSplash() {
    const sp = document.getElementById('v7-cover-splash');
    if (!sp) return;
    sp.style.pointerEvents = 'none';
    sp.style.opacity = '0';
    setTimeout(() => {
      sp.classList.remove('v21-portal-active');
      sp.classList.add('hidden', 'v21-portal-closed');
      sp.style.display = 'none';
    }, 220);
  }

  function reopenSplash() {
    const sp = document.getElementById('v7-cover-splash');
    if (!sp) return;
    sp.classList.remove('hidden', 'v21-portal-closed');
    sp.classList.add('v21-portal-active');
    sp.style.display = 'block';
    sp.style.pointerEvents = 'auto';
    requestAnimationFrame(() => { sp.style.opacity = '1'; });
    const resBtn = document.getElementById('v21-resume-btn');
    if (resBtn) resBtn.classList.toggle('hidden', !hasAnySave());
  }

  function launchContinent(continentId, isSandbox, customFocus) {
    closeSplash();
    if (window.__RAIL_API && typeof window.__RAIL_API.startWorldContinent === 'function') {
      window.__RAIL_API.startWorldContinent(continentId || 'east_asia', Boolean(isSandbox));
      if (customFocus && typeof window.__RAIL_API.focusLatLng === 'function') {
        setTimeout(() => {
          window.__RAIL_API.focusLatLng(customFocus.lat, customFocus.lng, customFocus.zoom);
        }, 280);
      }
    } else {
      const btn = document.getElementById(isSandbox ? 'btn-splash-sandbox' : 'btn-splash-world');
      if (btn) btn.click();
    }
  }

  function mountV21OfficialLanding() {
    const splash = document.getElementById('v7-cover-splash');
    if (!splash || document.getElementById('v21-landing-shell')) return;

    // Mark legacy inner box hidden without removing hidden DOM buttons
    Array.from(splash.children).forEach(ch => ch.classList.add('v21-legacy-hidden'));
    splash.classList.add('v21-portal-active');

    const continents = (window.WORLD_CONTINENTS && window.WORLD_CONTINENTS.length)
      ? window.WORLD_CONTINENTS
      : [
          { id: 'east_asia', short: '東亞', name: '東亞高鐵與新幹線網' },
          { id: 'europe', short: '歐洲', name: '歐洲跨境高速鐵路網' },
          { id: 'silk_mideast', short: '絲路', name: '絲綢之路與中東走廊' },
          { id: 'south_se_asia', short: '南洋', name: '南亞與東南亞半島網' },
          { id: 'americas_oceania', short: '泛美', name: '泛美大陸與大洋洲網' },
          { id: 'africa', short: '非洲', name: '非洲大陸高速走廊' }
        ];

    let selectedSandbox = false;

    const shell = document.createElement('div');
    shell.id = 'v21-landing-shell';
    shell.className = 'v21-landing-shell';
    shell.innerHTML = `
      <div class="v21-topbar">
        <div class="v21-brand">
          <div class="v21-brand-mark" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <path d="M4 15h11a5 5 0 0 0 5-5V9a2 2 0 0 0-2-2H7l-3 4v4z"></path>
              <path d="M3 19h18"></path>
              <path d="M9 11h7"></path>
            </svg>
          </div>
          <div class="v21-brand-text">
            <span class="v21-brand-name">歐亞高鐵調度平台</span>
            <span class="v21-brand-en">EURASIA HIGH-SPEED RAIL</span>
          </div>
        </div>
        <div class="v21-topbar-right">
          <span class="v21-status-pill">
            <span class="v21-status-dot"></span>
            <span>全線正常運行</span>
          </span>
        </div>
      </div>

      <section class="v21-hero">
        <img class="v21-hero-bg" src="assets/v21/hero_hsr_terminal.webp" alt="歐亞高鐵旗艦總站">
        <div class="v21-hero-scrim"></div>
        <div class="v21-hero-content">
          <span class="v21-hero-eyebrow">EURASIA HIGH-SPEED RAIL · OFFICIAL DISPATCH</span>
          <h1 class="v21-hero-title">連接歐亞，即時啟程</h1>
          <p class="v21-hero-sub">規劃跨洲高鐵與超導磁浮幹線、打造地標總站，親手掌舵全球高速鐵路網。</p>
        </div>
      </section>

      <div class="v21-main-wrap">
        <div class="v21-launch-card">
          <div class="v21-launch-grid">
            <div class="v21-field">
              <label class="v21-field-label" for="v21-continent-select">選擇起始區域</label>
              <select id="v21-continent-select" class="v21-select">
                ${continents.map(c => `<option value="${c.id}">${c.short} · ${c.name}</option>`).join('')}
              </select>
            </div>

            <div class="v21-field">
              <span class="v21-field-label">營運模式</span>
              <div class="v21-seg" role="group" aria-label="營運模式">
                <button type="button" class="v21-seg-btn active" data-mode="career">生涯營運</button>
                <button type="button" class="v21-seg-btn" data-mode="sandbox">自由沙盒</button>
              </div>
            </div>

            <button type="button" id="v21-resume-btn" class="v21-resume-btn ${hasAnySave() ? '' : 'hidden'}">
              繼續上次進度
            </button>

            <button type="button" id="v21-start-btn" class="v21-cta-btn">
              進入調度中心 →
            </button>
          </div>
        </div>

        <div class="v21-section-head">
          <h2 class="v21-section-title">精選啟程幹線</h2>
          <span class="v21-section-hint">點擊路線卡片直接出發</span>
        </div>

        <div class="v21-corridor-grid">
          ${CORRIDOR_CARDS.map(card => `
            <button type="button" class="v21-corridor-card" data-corridor="${card.id}">
              <div class="v21-corridor-img-wrap">
                <img class="v21-corridor-img" src="${card.img}" alt="${card.title}" loading="eager">
                <span class="v21-corridor-tag">${card.tag}</span>
              </div>
              <div class="v21-corridor-body">
                <div class="v21-corridor-title">
                  <span>${card.title}</span>
                  <span class="v21-corridor-arrow">→</span>
                </div>
                <div class="v21-corridor-route">${card.route}</div>
              </div>
            </button>
          `).join('')}
        </div>
      </div>
    `;

    splash.appendChild(shell);

    // Mode toggle
    shell.querySelectorAll('.v21-seg-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        selectedSandbox = btn.getAttribute('data-mode') === 'sandbox';
        shell.querySelectorAll('.v21-seg-btn').forEach(b => b.classList.toggle('active', b === btn));
      });
    });

    // Primary Start CTA
    shell.querySelector('#v21-start-btn').addEventListener('click', () => {
      const sel = shell.querySelector('#v21-continent-select');
      const cid = sel ? sel.value : 'east_asia';
      launchContinent(cid, selectedSandbox, null);
    });

    // Resume Save CTA
    shell.querySelector('#v21-resume-btn').addEventListener('click', () => {
      closeSplash();
      if (window.openV15SaveModal) window.openV15SaveModal();
      else if (window.openV17SaveModal) window.openV17SaveModal();
      else {
        const lb = document.getElementById('btn-load-game');
        if (lb) lb.click();
      }
    });

    // Quick-Launch Corridor Cards
    shell.querySelectorAll('.v21-corridor-card').forEach(cardEl => {
      cardEl.addEventListener('click', () => {
        const cid = cardEl.getAttribute('data-corridor');
        const cfg = CORRIDOR_CARDS.find(c => c.id === cid);
        if (!cfg) return;
        launchContinent(cfg.continent, selectedSandbox, cfg.focus);
      });
    });

    window.openV21HomePortal = reopenSplash;
  }

  // Add "返回官網首頁" entry to the V20 ⚙️ 系統 dropdown when opened
  function hookSystemMenuHomeLink() {
    document.addEventListener('click', (e) => {
      const sysBtn = e.target && e.target.closest && e.target.closest('.v20-sys-btn');
      if (!sysBtn) return;
      setTimeout(() => {
        const menu = document.querySelector('.v20-sys-menu');
        if (!menu || menu.querySelector('[data-v21-home]')) return;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'v20-sys-item';
        btn.setAttribute('data-v21-home', '1');
        btn.innerHTML = '<span>⌂ 返回高鐵官網首頁</span>';
        btn.addEventListener('click', () => {
          menu.classList.remove('open');
          reopenSplash();
        });
        menu.appendChild(btn);
      }, 30);
    });
  }

  function bootV21() {
    mountV21OfficialLanding();
    hookSystemMenuHomeLink();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => setTimeout(bootV21, 120));
  } else {
    setTimeout(bootV21, 120);
  }
})();
