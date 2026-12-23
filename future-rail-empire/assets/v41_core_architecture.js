/* ==========================================================================
   V41.0 Architecture Lean-Out, Unified Tick Bus, Save Manager,
   Command Palette (Ctrl+K / /) & V16-V33 Legacy English i18n Bridge
   assets/v41_core_architecture.js
   ========================================================================== */
(function () {
  if (window.__V41_CORE_LOADED) return;
  window.__V41_CORE_LOADED = true;

  /* ------------------------------------------------------------------------
     1. LANGUAGE HELPER
     ------------------------------------------------------------------------ */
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

  /* ------------------------------------------------------------------------
     2. UNIFIED TICK BUS & EVENT HUB (#002 & #004)
        Single shared 1s / 5s scheduler with automatic background-tab throttle.
     ------------------------------------------------------------------------ */
  const tick1sSubs = new Set();
  const tick5sSubs = new Set();
  let tickCount = 0;

  const railBus = {
    version: '41.0',
    onTick1s(fn) {
      if (typeof fn === 'function') tick1sSubs.add(fn);
      return () => tick1sSubs.delete(fn);
    },
    onTick5s(fn) {
      if (typeof fn === 'function') tick5sSubs.add(fn);
      return () => tick5sSubs.delete(fn);
    },
    emit(name, detail) {
      try {
        window.dispatchEvent(new CustomEvent(name, { detail: detail || {} }));
      } catch (e) {}
    },
    on(name, handler) {
      window.addEventListener(name, handler);
      return () => window.removeEventListener(name, handler);
    },
    stats() {
      return {
        tick1sSubscribers: tick1sSubs.size,
        tick5sSubscribers: tick5sSubs.size,
        ticksElapsed: tickCount,
        pausedByVisibility: !!document.hidden
      };
    }
  };

  setInterval(() => {
    if (document.hidden) return; // Automatic background throttle
    tickCount++;
    tick1sSubs.forEach((fn) => { try { fn(tickCount); } catch (e) {} });
    if (tickCount % 5 === 0) {
      tick5sSubs.forEach((fn) => { try { fn(tickCount); } catch (e) {} });
    }
  }, 1000);

  window.__RAIL_BUS = railBus;

  /* ------------------------------------------------------------------------
     3. ON-DEMAND LAZY ASSET LOADER (#001 & #009)
        Loads v40_station_guide_db.js (174.6 KB) ONLY when requested.
     ------------------------------------------------------------------------ */
  const pendingLoads = {};

  function loadScriptOnce(id, src) {
    if (pendingLoads[id]) return pendingLoads[id];
    const existing = document.getElementById(id);
    if (existing && existing.dataset.v41Loaded === '1') {
      return Promise.resolve(true);
    }
    pendingLoads[id] = new Promise((resolve, reject) => {
      const sc = existing || document.createElement('script');
      sc.id = id;
      sc.async = true;
      sc.onload = () => {
        sc.dataset.v41Loaded = '1';
        resolve(true);
      };
      sc.onerror = (err) => {
        delete pendingLoads[id];
        reject(err);
      };
      if (!existing) {
        sc.src = src;
        document.body.appendChild(sc);
      }
    });
    return pendingLoads[id];
  }

  function loadCssOnce(id, href) {
    if (document.getElementById(id)) return;
    const lk = document.createElement('link');
    lk.id = id;
    lk.rel = 'stylesheet';
    lk.href = href;
    document.head.appendChild(lk);
  }

  const railLoader = {
    version: '41.0',
    safeMode: /(?:[?&])safe=1(?:&|$)/.test(window.location.search || ''),
    loadScriptOnce,
    loadCssOnce,
    loadV40DB() {
      if (window.V40_STATION_DB && Object.keys(window.V40_STATION_DB).length > 0) {
        return Promise.resolve(window.V40_STATION_DB);
      }
      return loadScriptOnce('v40-guide-db-js', 'assets/v40_station_guide_db.js?v=410')
        .then(() => window.V40_STATION_DB || {});
    },
    deferQueue(items, delayMs) {
      if (this.safeMode) return;
      const run = () => {
        items.forEach((it, idx) => {
          setTimeout(() => {
            try {
              if (it.css) loadCssOnce(it.cssId, it.css);
              if (it.js) loadScriptOnce(it.jsId, it.js).catch(() => {});
            } catch (e) {}
          }, idx * 140);
        });
      };
      if (typeof window.requestIdleCallback === 'function') {
        setTimeout(() => window.requestIdleCallback(run, { timeout: 2500 }), delayMs || 900);
      } else {
        setTimeout(run, (delayMs || 900) + 400);
      }
    }
  };

  window.__RAIL_LOADER = railLoader;

  /* ------------------------------------------------------------------------
     4. UNIFIED SAVE MANAGER (#003 & #068)
        Consolidates all 11+ fragmented localStorage keys into single JSON
        export/import + 3 named slots + auto-backup.
     ------------------------------------------------------------------------ */
  const V41_SLOTS_KEY = 'rail_empire_v41_slots';
  const SAVE_KEY_PREFIXES = [
    'eurasian_rail_',
    'orbit_v',
    'v12_',
    'v18_',
    'v30_',
    'v31_',
    'v33_',
    'v34_',
    'v37_',
    'v38_',
    'v39_',
    'rail_lang'
  ];

  function isGameSaveKey(k) {
    if (!k || k === V41_SLOTS_KEY || k === 'orbit_v40_wiki_cache_v1') return false;
    return SAVE_KEY_PREFIXES.some((p) => k === p || k.startsWith(p));
  }

  function collectSnapshot() {
    const data = {};
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (isGameSaveKey(k)) {
          data[k] = localStorage.getItem(k);
        }
      }
    } catch (e) {}
    return {
      schema: 'eurasia_rail_unified_save_v1',
      version: '41.0',
      exportedAt: new Date().toISOString(),
      keyCount: Object.keys(data).length,
      data
    };
  }

  function applySnapshot(snapshot) {
    if (!snapshot || snapshot.schema !== 'eurasia_rail_unified_save_v1' || typeof snapshot.data !== 'object') {
      throw new Error(isEnglishUI() ? 'Invalid save file format.' : '存檔格式無效或已損毀。');
    }
    // Backup current state before overwriting
    try {
      const slots = getSlots();
      slots.autoBackup = {
        savedAt: new Date().toISOString(),
        label: isEnglishUI() ? 'Pre-Import Auto Backup' : '匯入前自動備份',
        snapshot: collectSnapshot()
      };
      localStorage.setItem(V41_SLOTS_KEY, JSON.stringify(slots));
    } catch (e) {}

    // Clear old game keys and restore snapshot keys
    const existingKeys = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (isGameSaveKey(k)) existingKeys.push(k);
    }
    existingKeys.forEach((k) => {
      if (!(k in snapshot.data)) localStorage.removeItem(k);
    });
    Object.keys(snapshot.data).forEach((k) => {
      if (isGameSaveKey(k) && snapshot.data[k] != null) {
        localStorage.setItem(k, String(snapshot.data[k]));
      }
    });
    railBus.emit('rail:save-imported', { keyCount: Object.keys(snapshot.data).length });
    return Object.keys(snapshot.data).length;
  }

  function getSlots() {
    try {
      return JSON.parse(localStorage.getItem(V41_SLOTS_KEY) || '{}') || {};
    } catch (e) {
      return {};
    }
  }

  function saveToSlot(slotId, label) {
    const slots = getSlots();
    const snap = collectSnapshot();
    slots[slotId] = {
      savedAt: new Date().toISOString(),
      label: label || slotId,
      snapshot: snap
    };
    localStorage.setItem(V41_SLOTS_KEY, JSON.stringify(slots));
    return slots[slotId];
  }

  function loadFromSlot(slotId) {
    const slots = getSlots();
    if (!slots[slotId] || !slots[slotId].snapshot) return false;
    applySnapshot(slots[slotId].snapshot);
    return true;
  }

  function deleteSlot(slotId) {
    const slots = getSlots();
    delete slots[slotId];
    localStorage.setItem(V41_SLOTS_KEY, JSON.stringify(slots));
  }

  function downloadJsonSave() {
    const snap = collectSnapshot();
    const blob = new Blob([JSON.stringify(snap, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const dt = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    a.href = url;
    a.download = `eurasia_rail_save_${dt}.json`;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      URL.revokeObjectURL(url);
      a.remove();
    }, 300);
    return snap;
  }

  /* Save Manager Modal UI */
  function ensureSaveModal() {
    let ov = document.getElementById('v41-save-overlay');
    if (ov) return ov;
    ov = document.createElement('div');
    ov.id = 'v41-save-overlay';
    ov.className = 'v41-overlay';
    ov.setAttribute('role', 'dialog');
    ov.setAttribute('aria-modal', 'true');
    ov.innerHTML = `<div id="v41-save-dialog"></div>`;
    ov.addEventListener('click', (e) => {
      if (e.target === ov) closeSaveManager();
    });
    document.body.appendChild(ov);
    return ov;
  }

  function formatTime(iso) {
    if (!iso) return '—';
    try {
      const d = new Date(iso);
      return d.toLocaleString(isEnglishUI() ? 'en-US' : 'zh-HK', {
        month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit'
      });
    } catch (e) { return iso.slice(0, 16); }
  }

  function openSaveManager() {
    const en = isEnglishUI();
    const ov = ensureSaveModal();
    const dlg = ov.querySelector('#v41-save-dialog');
    const snap = collectSnapshot();
    const slots = getSlots();
    const payloadKB = (JSON.stringify(snap).length / 1024).toFixed(1);
    const slotDefs = [
      { id: 'slot1', name: en ? 'Slot 1 · Main Empire' : '存檔槽 1 · 主線帝國' },
      { id: 'slot2', name: en ? 'Slot 2 · Scenario Run' : '存檔槽 2 · 劇本挑戰' },
      { id: 'slot3', name: en ? 'Slot 3 · Sandbox Lab' : '存檔槽 3 · 路線圖沙盒' },
      { id: 'autoBackup', name: en ? 'Auto-Backup (Pre-Import)' : '匯入前自動備份' }
    ];

    const slotRows = slotDefs.map((sd) => {
      const rec = slots[sd.id];
      const meta = rec
        ? `${en ? 'Saved' : '儲存於'} ${formatTime(rec.savedAt)} · ${rec.snapshot.keyCount} ${en ? 'modules' : '項模組資料'}`
        : (en ? 'Empty slot' : '空白存檔槽');
      return `
        <div class="v41-slot-row">
          <div class="v41-slot-info">
            <strong>${sd.name}</strong>
            <span>${meta}</span>
          </div>
          <div class="v41-slot-actions">
            ${sd.id !== 'autoBackup' ? `<button class="v41-btn primary" data-act="save" data-slot="${sd.id}">${en ? 'Save' : '寫入'}</button>` : ''}
            <button class="v41-btn" data-act="load" data-slot="${sd.id}" ${rec ? '' : 'disabled'}>${en ? 'Restore' : '讀取'}</button>
            ${rec ? `<button class="v41-btn danger" data-act="del" data-slot="${sd.id}">${en ? 'Clear' : '清除'}</button>` : ''}
          </div>
        </div>`;
    }).join('');

    dlg.innerHTML = `
      <div class="v41-save-head">
        <h3>💾 ${en ? 'Unified Save & Backup Manager (V41)' : '統一存檔與跨裝置備份中心（V41）'}</h3>
        <button class="v41-close-btn" id="v41-save-close">${en ? 'Close (Esc)' : '關閉 (Esc)'}</button>
      </div>
      <div class="v41-save-body">
        <div class="v41-stat-bar">
          <div class="v41-stat-box"><strong>${snap.keyCount}</strong><span>${en ? 'Unified Storage Keys' : '已整合模組存檔鍵'}</span></div>
          <div class="v41-stat-box"><strong>${payloadKB} KB</strong><span>${en ? 'Current Snapshot Size' : '目前總存檔大小'}</span></div>
          <div class="v41-stat-box"><strong>${railLoader.safeMode ? 'SAFE' : 'LAZY'}</strong><span>${en ? 'Engine Boot Profile' : 'V41 懶載入引擎狀態'}</span></div>
        </div>
        <div class="v41-btn-row">
          <button class="v41-btn primary" id="v41-export-json">⬇️ ${en ? 'Export .json Save File' : '匯出 .json 存檔'}</button>
          <button class="v41-btn ok" id="v41-import-json">⬆️ ${en ? 'Import .json Save File' : '匯入 .json 還原'}</button>
          <button class="v41-btn" id="v41-copy-json">📋 ${en ? 'Copy Save Code' : '複製存檔文字碼'}</button>
          <input type="file" id="v41-file-input" accept=".json,application/json" style="display:none">
        </div>
        <div class="v41-status-msg" id="v41-save-msg"></div>
        <div class="v41-slots-list">${slotRows}</div>
      </div>
    `;

    const msgEl = dlg.querySelector('#v41-save-msg');
    const showMsg = (txt, isErr) => {
      msgEl.textContent = txt;
      msgEl.className = 'v41-status-msg show' + (isErr ? ' err' : '');
    };

    dlg.querySelector('#v41-save-close').addEventListener('click', closeSaveManager);
    dlg.querySelector('#v41-export-json').addEventListener('click', () => {
      const s = downloadJsonSave();
      showMsg(en ? `Exported ${s.keyCount} module keys to JSON.` : `已匯出全部 ${s.keyCount} 項模組資料至 .json 檔案。`);
    });
    dlg.querySelector('#v41-copy-json').addEventListener('click', () => {
      const txt = JSON.stringify(collectSnapshot());
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).then(() => {
          showMsg(en ? 'Save JSON copied to clipboard.' : '已複製完整存檔 JSON 至剪貼簿。');
        }).catch(() => showMsg(en ? 'Copy failed; use Export .json.' : '剪貼簿權限受限，請使用匯出 .json。', true));
      } else {
        showMsg(en ? 'Use Export .json on this browser.' : '請直接按「匯出 .json 存檔」。');
      }
    });

    const fileInput = dlg.querySelector('#v41-file-input');
    dlg.querySelector('#v41-import-json').addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', (ev) => {
      const file = ev.target.files && ev.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result || ''));
          const count = applySnapshot(parsed);
          showMsg(en ? `Restored ${count} keys! Reloading in 1.2s…` : `已成功還原 ${count} 項存檔資料！1.2 秒後重新載入…`);
          setTimeout(() => window.location.reload(), 1200);
        } catch (err) {
          showMsg(err.message || (en ? 'Import failed.' : '匯入失敗，請確認檔案格式。'), true);
        }
      };
      reader.readAsText(file);
    });

    dlg.querySelectorAll('[data-act]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const act = btn.dataset.act;
        const sid = btn.dataset.slot;
        if (act === 'save') {
          saveToSlot(sid, sid);
          openSaveManager();
          const m = document.getElementById('v41-save-msg');
          if (m) {
            m.textContent = en ? 'Saved current progress to slot.' : '已將目前進度寫入存檔槽。';
            m.className = 'v41-status-msg show';
          }
        } else if (act === 'load') {
          if (loadFromSlot(sid)) {
            showMsg(en ? 'Slot restored! Reloading in 1s…' : '存檔槽已還原！1 秒後重新載入…');
            setTimeout(() => window.location.reload(), 1000);
          }
        } else if (act === 'del') {
          deleteSlot(sid);
          openSaveManager();
        }
      });
    });

    ov.classList.add('open');
  }

  function closeSaveManager() {
    const ov = document.getElementById('v41-save-overlay');
    if (ov) ov.classList.remove('open');
  }

  window.V41_SAVE_MANAGER = {
    version: '41.0',
    open: openSaveManager,
    close: closeSaveManager,
    collectSnapshot,
    applySnapshot,
    downloadJsonSave,
    saveToSlot,
    loadFromSlot
  };

  /* ------------------------------------------------------------------------
     5. UNIFIED MODAL STACK & ESC KEY + IMMERSIVE MODE (#012 & #085)
     ------------------------------------------------------------------------ */
  function closeTopmostModal() {
    // Priority order from highest overlay down
    const cmd = document.getElementById('v41-cmd-overlay');
    if (cmd && cmd.classList.contains('open')) { closeCommandPalette(); return true; }

    const save = document.getElementById('v41-save-overlay');
    if (save && save.classList.contains('open')) { closeSaveManager(); return true; }

    const v40 = document.getElementById('v40-guide-backdrop');
    if (v40 && v40.classList.contains('open')) {
      if (window.V40_STATION_GUIDE && window.V40_STATION_GUIDE.close) window.V40_STATION_GUIDE.close();
      else v40.classList.remove('open');
      return true;
    }

    const v39 = document.getElementById('v39-brochure-overlay');
    if (v39 && v39.classList.contains('open')) {
      if (window.V39_ROUTE_BROCHURE && window.V39_ROUTE_BROCHURE.close) window.V39_ROUTE_BROCHURE.close();
      else v39.classList.remove('open');
      return true;
    }

    const v38 = document.getElementById('v38-modal-overlay');
    if (v38 && (v38.classList.contains('open') || v38.style.display === 'flex')) {
      v38.classList.remove('open');
      v38.style.display = 'none';
      return true;
    }

    const v37 = document.getElementById('v37-ops-overlay');
    if (v37 && (v37.classList.contains('open') || v37.style.display === 'flex')) {
      v37.classList.remove('open');
      v37.style.display = 'none';
      return true;
    }

    const drawer = document.getElementById('v34-nameplate-drawer');
    if (drawer && drawer.classList.contains('open')) {
      drawer.classList.remove('open');
      return true;
    }

    const studio = document.getElementById('v34-studio-overlay');
    if (studio && studio.classList.contains('open')) {
      studio.classList.remove('open');
      return true;
    }

    return false;
  }

  function toggleImmersiveHUD(force) {
    const next = typeof force === 'boolean' ? force : !document.body.classList.contains('v41-immersive-hud');
    document.body.classList.toggle('v41-immersive-hud', next);
    let pill = document.getElementById('v41-immersive-pill');
    if (!pill) {
      pill = document.createElement('button');
      pill.id = 'v41-immersive-pill';
      pill.type = 'button';
      pill.addEventListener('click', () => toggleImmersiveHUD(false));
      document.body.appendChild(pill);
    }
    pill.textContent = isEnglishUI() ? '👁️ Exit Immersive View (H)' : '👁️ 退出沉浸觀景模式 (H)';
  }

  /* ------------------------------------------------------------------------
     6. GLOBAL COMMAND PALETTE (Ctrl+K or /) (#017)
        Instant station lookup (296 cities) + quick actions.
     ------------------------------------------------------------------------ */
  let cmdActiveIdx = 0;
  let cmdCurrentItems = [];

  function ensureCmdModal() {
    let ov = document.getElementById('v41-cmd-overlay');
    if (ov) return ov;
    ov = document.createElement('div');
    ov.id = 'v41-cmd-overlay';
    ov.className = 'v41-overlay';
    ov.setAttribute('role', 'dialog');
    ov.setAttribute('aria-modal', 'true');
    ov.innerHTML = `
      <div id="v41-cmd-dialog">
        <div class="v41-cmd-head">
          <span class="v41-cmd-icon">⌘</span>
          <input id="v41-cmd-input" type="text" autocomplete="off" spellcheck="false" />
          <span class="v41-kbd">ESC</span>
        </div>
        <div id="v41-cmd-list"></div>
        <div class="v41-cmd-foot">
          <span id="v41-cmd-hint"></span>
          <span><span class="v41-kbd">↑↓</span> <span class="v41-kbd">↵</span></span>
        </div>
      </div>
    `;
    ov.addEventListener('click', (e) => {
      if (e.target === ov) closeCommandPalette();
    });
    document.body.appendChild(ov);

    const inp = ov.querySelector('#v41-cmd-input');
    inp.addEventListener('input', () => renderCmdResults(inp.value));
    inp.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        cmdActiveIdx = Math.min(cmdActiveIdx + 1, Math.max(0, cmdCurrentItems.length - 1));
        highlightCmdItem();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        cmdActiveIdx = Math.max(0, cmdActiveIdx - 1);
        highlightCmdItem();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (cmdCurrentItems[cmdActiveIdx]) {
          const fn = cmdCurrentItems[cmdActiveIdx].run;
          closeCommandPalette();
          if (fn) fn();
        }
      }
    });
    return ov;
  }

  function getQuickActions(en) {
    return [
      {
        id: 'v46_reroute',
        label: en ? '🔀 Live Line Rerouting & Smart Route Planner (V46)' : '🔀 營運路線「免廢線改道」與「智能安排路線」（V46）',
        sub: 'V46',
        keywords: 'reroute detour smart planner auto route optimize 改道 繞道 智能 排線 路線 規劃',
        run: () => { if (window.V46_REROUTE_PLANNER) window.V46_REROUTE_PLANNER.open('reroute'); }
      },
      {
        id: 'v44_rivals',
        label: en ? '⚔️ AI Rival Showdown, Crisis Cards & Daily Seed (V44)' : '⚔️ AI 對決、危機決策卡與每日種子挑戰（V44）',
        sub: 'V44',
        keywords: 'ai rival codeshare crisis daily seed ironman sandbox 對手 危機 每日 種子 鐵人 沙盒',
        run: () => { if (window.V44_RIVALS_DAILY) window.V44_RIVALS_DAILY.open('rivals'); }
      },
      {
        id: 'v45_studio',
        label: en ? '🎛️ Accessibility, Rail Soundscape & Scenario Workshop (V45)' : '🎛️ 無障礙主題、鐵道音景與自訂劇本工坊（V45）',
        sub: 'V45',
        keywords: 'a11y colorblind night dark sound chime workshop custom scenario tour 無障礙 色盲 夜間 音景 劇本 新手',
        run: () => { if (window.V45_STUDIO) window.V45_STUDIO.open('a11y'); }
      },
      {
        id: 'v43_econ',
        label: en ? '📈 O-D Gravity Matrix, Tracks & Rail Bonds (V43)' : '📈 真實 O-D 客流、複線升級與鐵道債券（V43）',
        sub: 'V43',
        keywords: 'od gravity demand track quad etcs bond credit pnl 客流 複線 四線 債券 損益 票價',
        run: () => { if (window.V43_SIM_ECON) window.V43_SIM_ECON.open('od'); }
      },
      {
        id: 'save',
        label: en ? '💾 Unified Save & Backup Manager' : '💾 統一存檔與跨裝置備份中心',
        sub: 'V41',
        keywords: 'save backup json export import 存檔 備份 匯出 匯入',
        run: () => openSaveManager()
      },
      {
        id: 'transit',
        label: en ? '🗺️ Open Transit Map Studio (5 Styles)' : '🗺️ 開啟五大風格路線圖工坊',
        sub: 'V34',
        keywords: 'map transit studio mtr jr paris london nyc 路線圖 工坊',
        run: () => {
          const b = document.getElementById('v34-studio-btn') || document.querySelector('[data-v34-open]');
          if (b) b.click();
        }
      },
      {
        id: 'ops',
        label: en ? '📊 Core Operations & AI Rivals Center' : '📊 樞紐營運與 AI 競爭對手中心',
        sub: 'V37',
        keywords: 'ops rival ai hub platform season 營運 樞紐 對手 季節',
        run: () => {
          const b = document.getElementById('v37-ops-btn');
          if (b) b.click();
        }
      },
      {
        id: 'scn',
        label: en ? '🏆 Scenarios & Corridor Passport' : '🏆 經典劇本與傳奇走廊護照',
        sub: 'V38',
        keywords: 'scenario passport stamp rank 劇本 護照 印章 軍銜',
        run: () => {
          const b = document.getElementById('v38-scn-btn');
          if (b) b.click();
        }
      },
      {
        id: 'guide',
        label: en ? '📖 Browse 296-Station Cultural Guide' : '📖 瀏覽 296 座車站獨一無二專文',
        sub: 'V40',
        keywords: 'station guide encyclopedia wiki 296 車站 專文 百科 美食',
        run: () => {
          if (window.V40_STATION_GUIDE && window.V40_STATION_GUIDE.open) {
            window.V40_STATION_GUIDE.open('香港西九龍');
          }
        }
      },
      {
        id: 'immersive',
        label: en ? '👁️ Toggle Immersive Scenic HUD (H)' : '👁️ 切換沉浸觀景模式（隱藏 HUD）',
        sub: 'H',
        keywords: 'hud hide immersive scenic 沉浸 隱藏 觀景',
        run: () => toggleImmersiveHUD()
      }
    ];
  }

  function highlightCmdItem() {
    const list = document.getElementById('v41-cmd-list');
    if (!list) return;
    list.querySelectorAll('.v41-cmd-item').forEach((el, idx) => {
      el.classList.toggle('active', idx === cmdActiveIdx);
      if (idx === cmdActiveIdx) el.scrollIntoView({ block: 'nearest' });
    });
  }

  function renderCmdResults(query) {
    const en = isEnglishUI();
    const list = document.getElementById('v41-cmd-list');
    if (!list) return;
    const q = (query || '').trim().toLowerCase();
    const actions = getQuickActions(en).filter((a) => !q || a.label.toLowerCase().includes(q) || a.keywords.includes(q));

    const db = window.V40_STATION_DB || {};
    const dbKeys = Object.keys(db);
    let stationHits = [];
    if (q && dbKeys.length > 0) {
      stationHits = dbKeys.filter((k) => {
        const r = db[k];
        return k.toLowerCase().includes(q) || (r[0] && r[0].toLowerCase().includes(q)) || (r[8] && r[8].toLowerCase().includes(q));
      }).slice(0, 12).map((k) => ({
        label: `🚉 ${k}${db[k][8] ? ' · ' + db[k][8] : ''}`,
        sub: db[k][0] || '',
        run: () => {
          if (window.V40_STATION_GUIDE && window.V40_STATION_GUIDE.open) {
            window.V40_STATION_GUIDE.open(k);
          }
        }
      }));
    }

    cmdCurrentItems = [...actions, ...stationHits];
    cmdActiveIdx = 0;

    let html = '';
    if (actions.length) {
      html += `<div class="v41-cmd-group">${en ? 'Quick Commands' : '快捷系統指令'}</div>`;
      html += actions.map((a, idx) =>
        `<button class="v41-cmd-item ${idx === 0 ? 'active' : ''}" data-idx="${idx}"><span>${a.label}</span><span class="v41-cmd-item-sub">${a.sub}</span></button>`
      ).join('');
    }
    if (stationHits.length) {
      const base = actions.length;
      html += `<div class="v41-cmd-group">${en ? '296-Station Cultural Guides' : '296 座車站專文直達'}</div>`;
      html += stationHits.map((s, i) =>
        `<button class="v41-cmd-item ${base + i === 0 ? 'active' : ''}" data-idx="${base + i}"><span>${s.label}</span><span class="v41-cmd-item-sub">${s.sub}</span></button>`
      ).join('');
    }
    if (!cmdCurrentItems.length) {
      html = `<div class="v41-cmd-group">${en ? 'No matching command or station.' : '找不到相符的指令或車站。'}</div>`;
    }

    list.innerHTML = html;
    list.querySelectorAll('.v41-cmd-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = cmdCurrentItems[Number(btn.dataset.idx)];
        closeCommandPalette();
        if (item && item.run) item.run();
      });
    });
  }

  function openCommandPalette() {
    const en = isEnglishUI();
    const ov = ensureCmdModal();
    const inp = ov.querySelector('#v41-cmd-input');
    const hint = ov.querySelector('#v41-cmd-hint');
    inp.placeholder = en ? 'Search 296 stations (ZH/EN) or jump to any module…' : '搜尋 296 座車站（中／英）或輸入指令直達系統…';
    hint.textContent = en ? 'Tip: Press / or Ctrl+K anywhere · Esc closes topmost modal' : '提示：隨時按 / 或 Ctrl+K 開啟 · Esc 關閉最頂層視窗';
    inp.value = '';
    ov.classList.add('open');
    renderCmdResults('');
    setTimeout(() => inp.focus(), 20);
    // Lazily warm up V40 station DB in background once user opens Command Palette
    if (!window.V40_STATION_DB) {
      railLoader.loadV40DB().then(() => {
        if (ov.classList.contains('open') && inp.value.trim()) {
          renderCmdResults(inp.value);
        }
      }).catch(() => {});
    }
  }

  function closeCommandPalette() {
    const ov = document.getElementById('v41-cmd-overlay');
    if (ov) ov.classList.remove('open');
  }

  window.V41_COMMAND_PALETTE = {
    open: openCommandPalette,
    close: closeCommandPalette
  };

  /* Global Keyboard Shortcuts (#012, #017, #085) */
  document.addEventListener('keydown', (e) => {
    const tag = (e.target && e.target.tagName || '').toUpperCase();
    const inEditable = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (e.target && e.target.isContentEditable);

    if (e.key === 'Escape') {
      if (closeTopmostModal()) {
        e.preventDefault();
        e.stopPropagation();
      }
      return;
    }

    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      openCommandPalette();
      return;
    }

    if (inEditable) return;

    if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      openCommandPalette();
    } else if (e.key.toLowerCase() === 'h' && !e.ctrlKey && !e.metaKey && !e.altKey) {
      toggleImmersiveHUD();
    }
  });

  /* ------------------------------------------------------------------------
     7. V16–V33 LEGACY ENGLISH I18N BRIDGE (#081)
        Translates residual Chinese UI labels inside legacy V16-V33 panels
        when English UI is active, without touching native 5-style transit maps.
     ------------------------------------------------------------------------ */
  const LEGACY_ZH_EN = {
    '鐵道帝國總部': 'Rail Empire HQ',
    '高鐵入口主頁': 'HSR Portal Home',
    '鐵道百科全書': 'Rail Encyclopedia',
    '綜合百科全書': 'Unified Encyclopedia',
    '車站建築工坊': 'Station Architect',
    '車站建築師': 'Station Architect',
    '超級高鐵與客艙藝術': 'Hyperloop & Cabin Art',
    '高鐵月刊與美食誌': 'Rail Magazine & Dining',
    '鐵道美食與社交': 'Rail Food & Social',
    '航空空戰與研發': 'Air Battle & R&D',
    '世界鐵道史書': 'World Rail History',
    '鐵道歷史時間軸': 'Rail History Timeline',
    '沉浸互動彩蛋': 'Immersion & Perks',
    '高鐵電台與經濟': 'Rail Radio & Economy',
    '列車圖鑑': 'Rolling Stock Atlas',
    '城市圖鑑': 'City Directory',
    '科技研發': 'Tech R&D',
    '車廂設計': 'Cabin Design',
    '餐車美食': 'Dining Car Menu',
    '乘客動態': 'Passenger Feed',
    '路線管理': 'Line Management',
    '營運總覽': 'Operations Overview',
    '財務報表': 'Financial Report',
    '開始新遊戲': 'New Game',
    '繼續遊戲': 'Continue Game',
    '讀取存檔': 'Load Save',
    '儲存進度': 'Save Progress',
    '關閉視窗': 'Close',
    '返回地圖': 'Back to Map',
    '關閉': 'Close'
  };

  const LEGACY_SELECTORS = [
    '[id^="v16-"]', '[id^="v17-"]', '[id^="v18-"]', '[id^="v19-"]',
    '[id^="v20-"]', '[id^="v21-"]', '[id^="v22-"]', '[id^="v23-"]',
    '[id^="v24-"]', '[id^="v26-"]', '[id^="v28-"]', '[id^="v30-"]',
    '[id^="v31-"]', '[id^="v33-"]'
  ].join(',');

  function applyLegacyEnglishBridge() {
    if (!isEnglishUI()) return;
    try {
      const nodes = document.querySelectorAll(LEGACY_SELECTORS);
      nodes.forEach((root) => {
        // Never touch V34 transit map or V25 perf toggle
        if (root.closest('#v34-studio-overlay, #v34-nameplate-drawer, #v25-perf-toggle')) return;
        const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
        let tNode;
        while ((tNode = walker.nextNode())) {
          const raw = (tNode.nodeValue || '').trim();
          if (!raw || raw.length > 36) continue;
          if (LEGACY_ZH_EN[raw]) {
            tNode.nodeValue = tNode.nodeValue.replace(raw, LEGACY_ZH_EN[raw]);
          }
        }
      });
    } catch (e) {}
  }

  /* ------------------------------------------------------------------------
     8. WIRE UNIFIED SAVE & COMMAND PALETTE INTO V34 MORE MENU
     ------------------------------------------------------------------------ */
  function wireIntoMoreMenu() {
    const menu = document.getElementById('v34-more-menu');
    if (!menu) return;
    const en = isEnglishUI();

    if (!document.getElementById('v41-menu-save-btn')) {
      const saveBtn = document.createElement('button');
      saveBtn.id = 'v41-menu-save-btn';
      saveBtn.type = 'button';
      saveBtn.className = 'v34-more-item';
      saveBtn.style.cssText = 'display:flex;align-items:center;gap:8px;width:100%;text-align:left;';
      saveBtn.textContent = en ? '💾 Unified Save & Backup (V41)' : '💾 統一存檔與跨裝置備份（V41）';
      saveBtn.addEventListener('click', () => {
        menu.classList.remove('open');
        openSaveManager();
      });
      menu.prepend(saveBtn);
    } else {
      document.getElementById('v41-menu-save-btn').textContent = en ? '💾 Unified Save & Backup (V41)' : '💾 統一存檔與跨裝置備份（V41）';
    }

    if (!document.getElementById('v41-menu-cmd-btn')) {
      const cmdBtn = document.createElement('button');
      cmdBtn.id = 'v41-menu-cmd-btn';
      cmdBtn.type = 'button';
      cmdBtn.className = 'v34-more-item';
      cmdBtn.style.cssText = 'display:flex;align-items:center;gap:8px;width:100%;text-align:left;';
      cmdBtn.textContent = en ? '⌘ Quick Command & Search (/)' : '⌘ 全域快捷指令與搜尋 (/)';
      cmdBtn.addEventListener('click', () => {
        menu.classList.remove('open');
        openCommandPalette();
      });
      menu.prepend(cmdBtn);
    } else {
      document.getElementById('v41-menu-cmd-btn').textContent = en ? '⌘ Quick Command & Search (/)' : '⌘ 全域快捷指令與搜尋 (/)';
    }
  }

  // Subscribe cleanly to our own Unified Tick Bus (no extra standalone intervals!)
  railBus.onTick1s((t) => {
    if (t <= 10 || t % 5 === 0) {
      wireIntoMoreMenu();
    }
  });
  railBus.onTick5s(() => {
    applyLegacyEnglishBridge();
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      setTimeout(wireIntoMoreMenu, 500);
      setTimeout(applyLegacyEnglishBridge, 1200);
    });
  } else {
    setTimeout(wireIntoMoreMenu, 500);
    setTimeout(applyLegacyEnglishBridge, 1200);
  }
})();
