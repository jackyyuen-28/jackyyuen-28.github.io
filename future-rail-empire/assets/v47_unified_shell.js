/* ==========================================================================
   V47.0 Grand Unified Shell: 5-Center Hub & Lossless Migrated Culture Museum
   (Consolidates V22 Cabin Art, V24 Rail Food Magazine, V33 World Rail History
    and all V34–V46 systems into one clean, lazy-loaded flagship architecture)
   assets/v47_unified_shell.js
   ========================================================================== */
(function () {
  if (window.__V47_SHELL_LOADED) return;
  window.__V47_SHELL_LOADED = true;

  let activeTab = 'hub';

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

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  /* Lazy-load V47 Culture Archive DB (42 KB, 0 KB at boot!) */
  function ensureCultureDB() {
    if (window.V47_CULTURE_DB) return Promise.resolve(window.V47_CULTURE_DB);
    if (window.__RAIL_LOADER && typeof window.__RAIL_LOADER.loadScriptOnce === 'function') {
      return window.__RAIL_LOADER.loadScriptOnce('v47-culture-db-js', 'assets/v47_culture_archive_db.js?v=470')
        .then(() => window.V47_CULTURE_DB || {});
    }
    return new Promise((resolve) => {
      const sc = document.createElement('script');
      sc.id = 'v47-culture-db-js';
      sc.src = 'assets/v47_culture_archive_db.js?v=470';
      sc.onload = () => resolve(window.V47_CULTURE_DB || {});
      sc.onerror = () => resolve({});
      document.head.appendChild(sc);
    });
  }

  function openTransitStudio() {
    closeHub();
    const b = document.getElementById('v34-open-studio-btn')
      || document.getElementById('v34-studio-btn')
      || document.querySelector('[data-v34-open]');
    if (b) b.click();
  }

  function ensureOverlay() {
    let ov = document.getElementById('v47-overlay');
    if (ov) return ov;
    ov = document.createElement('div');
    ov.id = 'v47-overlay';
    ov.setAttribute('role', 'dialog');
    ov.setAttribute('aria-modal', 'true');
    ov.innerHTML = `<div id="v47-modal"></div>`;
    ov.addEventListener('click', (e) => { if (e.target === ov) closeHub(); });
    document.body.appendChild(ov);
    return ov;
  }

  function openHub(tab) {
    if (tab) activeTab = tab;
    const ov = ensureOverlay();
    ov.classList.add('open');
    if (['food', 'art', 'history'].includes(activeTab) && !window.V47_CULTURE_DB) {
      renderHub(true);
      ensureCultureDB().then(() => {
        if (ov.classList.contains('open')) renderHub(false);
      });
    } else {
      renderHub(false);
    }
  }

  function closeHub() {
    const ov = document.getElementById('v47-overlay');
    if (ov) ov.classList.remove('open');
  }

  function renderHub(loading) {
    const modal = document.getElementById('v47-modal');
    if (!modal) return;
    const en = isEnglishUI();
    const db = window.V47_CULTURE_DB || {};
    let bodyHtml = '';

    if (loading) {
      bodyHtml = `<p style="font-size:14px;color:#475569;">${en ? 'Loading V47 Culture Archive…' : '正在按需載入 V47 文化典藏館資料…'}</p>`;
    } else if (activeTab === 'hub') {
      bodyHtml = `
        <div class="v47-hub-grid">
          <div class="v47-hub-card">
            <h4>🗺️ ${en ? '1. Routes, Schematic Studio & Smart Planner' : '1. 路線圖坊、改道與智能排線中心'}</h4>
            <p>${en ? '5-style live schematic map, PNG/SVG poster export, live line rerouting without demolition, and 4 smart auto-routing layouts.' : '五大風格即時列車路線圖、2× PNG/SVG 海報匯出、免廢線改道與四大成本效益智能排線方案。'}</p>
            <div class="v47-btn-row">
              <button type="button" class="v47-btn primary" data-act="transit">🗺️ ${en ? 'Transit Studio' : '五大風格路線圖'}</button>
              <button type="button" class="v47-btn ok" data-act="reroute">🔀 ${en ? 'Live Reroute' : '營運路線改道'}</button>
              <button type="button" class="v47-btn" data-act="smart">🧠 ${en ? 'Smart Planner' : '智能安排路線'}</button>
            </div>
          </div>

          <div class="v47-hub-card">
            <h4>📊 ${en ? '2. Operations, Gravity O-D & Rail Bonds' : '2. 核心營運、O-D 客流與鐵道金融中心'}</h4>
            <p>${en ? 'Hub platform capacity, seasonal waves, Gravity O-D passenger matrix, Quad-Track & ETCS L3 upgrades, P&L ledger and AAA Rail Bonds.' : '樞紐月台管理、季節客流、重力 O-D 矩陣、四線與移動閉塞升級、單線損益表及發債融資。'}</p>
            <div class="v47-btn-row">
              <button type="button" class="v47-btn primary" data-act="v43">📈 ${en ? 'O-D, Tracks & Bonds' : '客流・複線・債券'}</button>
              <button type="button" class="v47-btn" data-act="v37">🏢 ${en ? 'Hubs & Seasons' : '樞紐月台與季節'}</button>
            </div>
          </div>

          <div class="v47-hub-card">
            <h4>⚔️ ${en ? '3. Rivals, Scenarios & Daily Seeded Runs' : '3. 競爭對決、經典劇本與每日挑戰中心'}</h4>
            <p>${en ? 'AI rival showdown & codeshare alliances, interactive crisis decision cards, 5 classic scenarios, 8 corridor stamps, and global daily seed.' : '三大 AI 對手代碼共享／搶客戰、突發危機決策卡、五大劇本、傳奇走廊護照與每日種子挑戰。'}</p>
            <div class="v47-btn-row">
              <button type="button" class="v47-btn primary" data-act="v44">⚔️ ${en ? 'Rivals & Daily Seed' : 'AI 對決與每日種子'}</button>
              <button type="button" class="v47-btn" data-act="v38">🏆 ${en ? 'Scenarios & Passport' : '經典劇本與護照'}</button>
            </div>
          </div>

          <div class="v47-hub-card">
            <h4>📖 ${en ? '4. Unified Culture Archive & 296 Station Guides' : '4. 296 站大百科與文化典藏館'}</h4>
            <p>${en ? 'All 296 curated station guides with live Wikipedia photos, plus 100% preserved Rail Food Magazine, Cabin & Maglev Art Gallery, and World Rail History.' : '完整收錄 296 座獨一無二車站專文、原 V24 鐵道美食誌、原 V22 客艙與磁浮藝術畫廊及原 V33 世界鐵道史書。'}</p>
            <div class="v47-btn-row">
              <button type="button" class="v47-btn primary" data-act="guide">🚉 ${en ? '296 Station Guides' : '296 座車站專文'}</button>
              <button type="button" class="v47-btn" data-tab-jump="food">🍜 ${en ? 'Rail Food' : '鐵道美食誌'}</button>
              <button type="button" class="v47-btn" data-tab-jump="art">🎨 ${en ? 'Cabin Art' : '客艙藝術'}</button>
              <button type="button" class="v47-btn" data-tab-jump="history">📜 ${en ? 'Rail History' : '鐵道史書'}</button>
            </div>
          </div>

          <div class="v47-hub-card" style="grid-column:1 / -1;">
            <h4>⚙️ ${en ? '5. Unified Save Backup, Themes, Soundscape & Command Palette' : '5. 統一存檔、無障礙主題、程序化音景與自訂劇本工坊'}</h4>
            <div class="v47-btn-row">
              <button type="button" class="v47-btn primary" data-act="save">💾 ${en ? 'Unified Save & JSON Backup' : '統一存檔與跨裝置備份'}</button>
              <button type="button" class="v47-btn ok" data-act="v45">🎛️ ${en ? 'A11y, Night Mode & Chimes' : '無障礙・夜間模式・發車音景'}</button>
              <button type="button" class="v47-btn" data-act="workshop">🛠️ ${en ? 'Custom Scenario Workshop' : '自訂劇本工坊'}</button>
              <button type="button" class="v47-btn" data-act="cmd">⌘ ${en ? 'Quick Search (/)' : '全域快捷指令 (/)'}</button>
            </div>
          </div>
        </div>
      `;
    } else if (activeTab === 'food') {
      const rawFoods = [...(db.featuredFoods || []), ...(db.foodCatalog || [])];
      const seenFood = new Set();
      const foods = rawFoods.filter((f) => {
        const k = f.id || f.title || f.name;
        if (!k || seenFood.has(k)) return false;
        seenFood.add(k);
        return true;
      });
      const stamps = db.stationStamps || [];
      bodyHtml = `
        <div style="font-size:13px;color:#475569;">${en ? `Preserved ${foods.length} regional railway dishes & ${stamps.length} collectible station stamps with full artwork.` : `完整典藏 ${foods.length} 款歐亞鐵道便當／餐車美饌插畫及 ${stamps.length} 枚車站紀念章（零首屏拖慢，按需載入）。`}</div>
        <div class="v47-media-grid">
          ${foods.map((f) => `
            <div class="v47-media-card">
              ${f.img ? `<img class="v47-media-img" src="${esc(f.img)}" alt="${esc(f.title || f.name)}" loading="lazy" onerror="this.style.display='none'">` : ''}
              <div class="v47-media-info">
                <span class="v47-media-meta">${esc(f.station || f.region || 'Eurasia Dining Car')}</span>
                <strong>${esc(f.title || f.name)}</strong>
                ${f.sub ? `<div style="font-size:11.5px;color:#0284c7;font-weight:600;margin-top:2px;">${esc(f.sub)}</div>` : ''}
                <p class="v47-media-desc">${esc(f.desc || f.note || '')}</p>
                ${f.tip ? `<div style="font-size:11px;color:#64748b;margin-top:4px;">${esc(f.tip)}</div>` : ''}
              </div>
            </div>`).join('')}
        </div>
        ${stamps.length ? `
          <div style="margin-top:16px;padding-top:12px;border-top:1px solid #e2e8f0;">
            <div style="font-size:13px;font-weight:700;color:#0f172a;margin-bottom:8px;">🛂 ${en ? 'Collectible Station Stamps' : '經典車站紀念印章館'}</div>
            <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:8px;">
              ${stamps.map((s) => `
                <div style="border:1.5px dashed ${esc(s.color || '#64748b')};border-radius:10px;padding:8px 10px;background:#fff;">
                  <div style="font-size:12px;font-weight:800;color:${esc(s.color || '#0f172a')};">${esc(s.icon || '🚉')} ${esc(s.city || '')} · ${esc(s.code || '')}</div>
                  <div style="font-size:11.5px;font-weight:600;color:#334155;margin-top:2px;">${esc(s.station || '')}</div>
                  <div style="font-size:11px;color:#64748b;margin-top:2px;">${esc(s.note || '')}</div>
                </div>`).join('')}
            </div>
          </div>` : ''}`;
    } else if (activeTab === 'art') {
      const toArr = (v) => Array.isArray(v) ? v : (v && typeof v === 'object' ? Object.values(v) : []);
      const arts = [
        ...toArr(db.cabinThemes).filter((c) => c && c.id !== 'auto').map((c) => ({ title: c.label || c.name || c.title, cat: en ? 'Luxury Cabin' : '客艙設計', img: c.img, desc: c.desc || c.vibe || '' })),
        ...toArr(db.maglevFleet).map((m) => ({ title: m.name, cat: m.tag || (en ? 'Maglev / Hyperloop' : '磁浮與超迴路'), img: m.img, desc: `${m.maxSpeed ? m.maxSpeed + ' km/h · ' : ''}${m.desc || ''}` })),
        ...toArr(db.sceneryLibrary).filter((s) => s && s.id !== 'auto').map((s) => ({ title: s.label || s.name || s.title, cat: en ? 'Rail Scenery' : '沿線絕景', img: s.img, desc: s.caption || s.desc || '' })),
        ...toArr(db.galleryItems).map((g) => ({ title: g.title || g.name, cat: g.tag || g.sub || g.cat || (en ? 'Gallery' : '典藏畫廊'), img: g.img, desc: g.desc || '' }))
      ];
      // Deduplicate by title+img
      const seen = new Set();
      const uniqueArts = arts.filter((a) => {
        const k = (a.title || '') + '|' + (a.img || '');
        if (!a.title || seen.has(k)) return false;
        seen.add(k);
        return true;
      });
      bodyHtml = `
        <div style="font-size:13px;color:#475569;">${en ? `Preserved ${uniqueArts.length} luxury cabin interiors, maglev concepts & Eurasian scenic artworks.` : `完整保留 ${uniqueArts.length} 幅豪華客艙藝術、磁浮列車概念圖與歐亞鐵道絕景。`}</div>
        <div class="v47-media-grid">
          ${uniqueArts.map((a) => `
            <div class="v47-media-card">
              ${a.img ? `<img class="v47-media-img" src="${esc(a.img)}" alt="${esc(a.title)}" loading="lazy" onerror="this.style.display='none'">` : ''}
              <div class="v47-media-info">
                <span class="v47-media-meta">${esc(a.cat)}</span>
                <strong>${esc(a.title)}</strong>
                <p class="v47-media-desc">${esc(a.desc)}</p>
              </div>
            </div>`).join('')}
        </div>`;
    } else if (activeTab === 'history') {
      const events = db.historyEvents || [];
      const catNames = { geo: en ? 'Geopolitics' : '地緣走廊', tech: en ? 'Tech Breakthrough' : '技術突破', econ: en ? 'Economy' : '經濟浪潮', culture: en ? 'Culture' : '文化盛事', crisis: en ? 'Crisis' : '危機考驗' };
      bodyHtml = `
        <div style="font-size:13px;color:#475569;">${en ? `Complete ${events.length}-chapter World Railway History Chronicle.` : `完整典藏 ${events.length} 篇世界鐵道與高速鐵路演進史書編年。`}</div>
        <div class="v47-timeline">
          ${events.map((ev) => {
            const yr = ev.minY ? (ev.maxY && ev.maxY !== ev.minY ? `${ev.minY}–${ev.maxY}` : `${ev.minY}`) : (ev.year || ev.era || '');
            const catLabel = catNames[ev.cat] || ev.cat || '';
            return `
            <div class="v47-tl-item">
              <div class="v47-tl-year">${esc(yr)}${catLabel ? ' · ' + esc(catLabel) : ''}</div>
              <div class="v47-tl-title">${esc(ev.title || ev.name || '')}</div>
              <p class="v47-tl-desc">${esc(ev.text || ev.desc || ev.summary || '')}</p>
              ${ev.impact ? `<div style="font-size:11.5px;color:#0284c7;font-weight:600;margin-top:4px;">⚡ ${esc(ev.impact)}</div>` : ''}
            </div>`;
          }).join('')}
        </div>`;
    }

    modal.innerHTML = `
      <div class="v47-head">
        <div>
          <h3>🚄 ${en ? 'Eurasia Rail Dispatch V47 · Grand Unified Command Center' : '《歐亞高鐵調度平台》V47 大統一指揮中心'}</h3>
          <div class="v47-head-sub">${en ? 'All systems consolidated into 5 clean centers · Zero legacy bloat · Full Culture Archive preserved' : '全版本系統收斂為五大中心・移除舊版冗餘拖慢・完整保留美食／客艙藝術／鐵道史書'}</div>
        </div>
        <button type="button" class="v47-close" id="v47-close-btn">${en ? 'Close (Esc)' : '關閉 (Esc)'}</button>
      </div>
      <div class="v47-tabs">
        <button type="button" class="v47-tab ${activeTab === 'hub' ? 'active' : ''}" data-tab="hub">🏛️ ${en ? '5-Center Hub' : '五大系統總覽'}</button>
        <button type="button" class="v47-tab ${activeTab === 'food' ? 'active' : ''}" data-tab="food">🍜 ${en ? 'Rail Food Magazine' : '鐵道美食誌'}</button>
        <button type="button" class="v47-tab ${activeTab === 'art' ? 'active' : ''}" data-tab="art">🎨 ${en ? 'Cabin & Maglev Art' : '客艙與磁浮藝術'}</button>
        <button type="button" class="v47-tab ${activeTab === 'history' ? 'active' : ''}" data-tab="history">📜 ${en ? 'World Rail History' : '世界鐵道史書'}</button>
      </div>
      <div class="v47-body">${bodyHtml}</div>
    `;

    modal.querySelector('#v47-close-btn').addEventListener('click', closeHub);
    modal.querySelectorAll('.v47-tab').forEach((b) => {
      b.addEventListener('click', () => openHub(b.dataset.tab));
    });
    modal.querySelectorAll('[data-tab-jump]').forEach((b) => {
      b.addEventListener('click', () => openHub(b.dataset.tabJump));
    });
    modal.querySelectorAll('[data-act]').forEach((b) => {
      b.addEventListener('click', () => {
        const act = b.dataset.act;
        if (act === 'transit') openTransitStudio();
        else if (act === 'reroute') { closeHub(); if (window.V46_REROUTE_PLANNER) window.V46_REROUTE_PLANNER.open('reroute'); }
        else if (act === 'smart') { closeHub(); if (window.V46_REROUTE_PLANNER) window.V46_REROUTE_PLANNER.open('smart'); }
        else if (act === 'v43') { closeHub(); if (window.V43_SIM_ECON) window.V43_SIM_ECON.open('od'); }
        else if (act === 'v37') { closeHub(); const x = document.getElementById('v37-ops-btn'); if (x) x.click(); }
        else if (act === 'v44') { closeHub(); if (window.V44_RIVALS_DAILY) window.V44_RIVALS_DAILY.open('rivals'); }
        else if (act === 'v38') { closeHub(); const x = document.getElementById('v38-scn-btn'); if (x) x.click(); }
        else if (act === 'guide') { closeHub(); if (window.V40_STATION_GUIDE) window.V40_STATION_GUIDE.open('香港西九龍'); }
        else if (act === 'save') { closeHub(); if (window.V41_SAVE_MANAGER) window.V41_SAVE_MANAGER.open(); }
        else if (act === 'v45') { closeHub(); if (window.V45_STUDIO) window.V45_STUDIO.open('a11y'); }
        else if (act === 'workshop') { closeHub(); if (window.V45_STUDIO) window.V45_STUDIO.open('workshop'); }
        else if (act === 'cmd') { closeHub(); if (window.V41_COMMAND_PALETTE) window.V41_COMMAND_PALETTE.open(); }
      });
    });
  }

  /* ------------------------------------------------------------------------
     SLEEK 5-CENTER BOTTOM DOCK (REPLACES SCATTERED ENTRY POINTS)
     ------------------------------------------------------------------------ */
  function ensureDock() {
    let dock = document.getElementById('v47-dock');
    const en = isEnglishUI();
    if (!dock) {
      dock = document.createElement('nav');
      dock.id = 'v47-dock';
      dock.setAttribute('aria-label', 'V47 Unified Command Dock');
      document.body.appendChild(dock);
    }
    dock.innerHTML = `
      <button type="button" class="v47-dock-btn accent" data-d="hub">🏛️ ${en ? 'V47 Hub' : 'V47 總控台'}</button>
      <button type="button" class="v47-dock-btn" data-d="transit">🗺️ ${en ? 'Transit Map' : '路線圖坊'}</button>
      <button type="button" class="v47-dock-btn" data-d="reroute">🔀 ${en ? 'Reroute / Smart' : '改道／智能排線'}</button>
      <button type="button" class="v47-dock-btn" data-d="econ">📊 ${en ? 'O-D & Bonds' : '客流與經濟'}</button>
      <button type="button" class="v47-dock-btn" data-d="culture">📖 ${en ? 'Culture & 296' : '百科與文化館'}</button>
      <button type="button" class="v47-dock-btn" data-d="save">⚙️ ${en ? 'Save & A11y' : '存檔與設定'}</button>
    `;
    dock.querySelectorAll('[data-d]').forEach((b) => {
      b.addEventListener('click', () => {
        const d = b.dataset.d;
        if (d === 'hub') openHub('hub');
        else if (d === 'transit') openTransitStudio();
        else if (d === 'reroute') { if (window.V46_REROUTE_PLANNER) window.V46_REROUTE_PLANNER.open('reroute'); }
        else if (d === 'econ') { if (window.V43_SIM_ECON) window.V43_SIM_ECON.open('od'); }
        else if (d === 'culture') openHub('food');
        else if (d === 'save') { if (window.V41_SAVE_MANAGER) window.V41_SAVE_MANAGER.open(); }
      });
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const ov = document.getElementById('v47-overlay');
      if (ov && ov.classList.contains('open')) {
        closeHub();
        e.preventDefault();
        e.stopPropagation();
      }
    }
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => setTimeout(ensureDock, 300));
  } else {
    setTimeout(ensureDock, 300);
  }

  window.V47_UNIFIED_SHELL = {
    version: '47.0',
    open: openHub,
    close: closeHub,
    ensureCultureDB
  };
})();
