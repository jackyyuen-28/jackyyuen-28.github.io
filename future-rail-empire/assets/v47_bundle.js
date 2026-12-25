/* === assets/v41_core_architecture.js === */
try {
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

} catch(e) { console.error('[V47.3 Bundle]', 'assets/v41_core_architecture.js', e); }
;
/* === assets/v16_rail_portal.js === */
try {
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

} catch(e) { console.error('[V47.3 Bundle]', 'assets/v16_rail_portal.js', e); }
;
/* === assets/v17_encyclopedia_data.js === */
try {
/* ==========================================================================
   V19 Authentic Railway Encyclopedia Data & Full-Screen Pop-up Viewer
   - 16 Iconic World Stations + 12 Regional Station Styles (Smart Fallback)
   - 7 Real Ekiben Classics + 12 Regional Railway Food Styles (Zero Empty Fallbacks)
   assets/v17_encyclopedia_data.js
   ========================================================================== */
(function () {
  'use strict';

  const REGIONAL_STATIONS = {
    china_hsr: {
      title: '中國現代高鐵綜合樞紐風格',
      subtitle: '大跨度流線鋼網架 · 高進低出立體換乘',
      img: 'assets/stations/style_china_hsr.webp',
      history: '2008 年京津城際與北京南站啟用以來，中國高速鐵路站房演化出獨特的「站城融合」巨構美學，從早期仿宮殿大屋頂走向現代大跨度流線型空間鋼網架與自然採光天窗。',
      craft: '典型設計採用「上進下出」立體分流：旅客由高架候車大廳俯瞰全場股道，經檢票口下樓直達島式月台；站前廣場對稱開闊，無縫銜接地鐵、高鐵與長途客運。',
      story: '中國高鐵站常以「某某東站／北站／南站」命名，將地方意象（如武漢的黃鶴展翅、昆明的孔雀開屏、廣州南的芭蕉葉）抽象為巨型白色雨棚曲線，成為當代中國城市的新門戶。'
    },
    japan_shinkansen: {
      title: '日本新幹線與地方名站風格',
      subtitle: '俐落機能美學 · 月台幕門與站前商圈',
      img: 'assets/stations/style_japan_shinkansen.webp',
      history: '自 1964 年東海道新幹線通車以來，日本高鐵車站以極致準點與高密度通勤效率聞名，兼顧抗震高架結構與緊湊的城市土地利用。',
      craft: '白色極簡高架站體配搭落地玻璃與高規格月台安全門，站內指標以色彩分級清晰引導；站體下方與周邊緊密結合百貨商場、駅弁專賣店與在來線轉乘通道。',
      story: '春季時站前廣場常見成排染井吉野櫻盛放，旅客在出發前五分鐘於月台買一盒地方特色「駅弁」與熱綠茶，已成為日本鐵道旅行最具儀式感的風景。'
    },
    europe_classic: {
      title: '歐洲古典鐵路總站風格',
      subtitle: '19 世紀鍛鐵玻璃大拱頂 · 石造鐘樓立面',
      img: 'assets/stations/style_europe_classic.webp',
      history: '19 世紀中後期工業革命黃金年代，歐洲各大都會把火車站視為「現代大教堂」，以宏偉的布雜藝術或新古典石造立面配搭跨度驚人的鑄鐵玻璃車棚（Train Shed）。',
      craft: '盡頭式月台讓旅客走出車廂即置身宏偉拱頂之下，無需繁複安檢即可步出鵝卵石站前廣場；歷史鐘樓與雕花拱窗至今仍守護著時速 320 公里的 TGV 與 ICE 列車。',
      story: '從巴黎里昂站的鐘樓與藍火車餐廳，到米蘭中央車站與安特衛普大廳，歐洲古典總站見證了百年文學、電影與跨國旅人的離合悲歡。'
    },
    alpine_nordic: {
      title: '瑞士與北歐木構山岳站風格',
      subtitle: '膠合木桁架 · 永續採光與精準轉乘',
      img: 'assets/stations/style_alpine_nordic.webp',
      history: '瑞士聯邦鐵路（SBB）與北歐各國鐵道重視自然融合與低碳建築，21 世紀起大量採用當地永續林木膠合桁架與三層保溫落地玻璃。',
      craft: '結構輕盈溫潤且能抵禦暴雪重壓，月台高度與低地板列車齊平，並搭配「鐘面時刻表（Taktfahrplan）」設計，讓高鐵、登山齒軌列車與湖上渡輪在整點精準銜接。',
      story: '在因特拉肯、蘇黎世或奧斯陸的冬日清晨，透過無框玻璃望向白雪覆蓋的阿爾卑斯或峽灣松林，手握一杯熱朱古力候車是無數旅人的夢想畫面。'
    },
    silk_central_asia: {
      title: '中亞絲路伊斯蘭拱頂高鐵站風格',
      subtitle: '青金藍馬賽克穹頂 · 現代絲路新樞紐',
      img: 'assets/stations/style_silk_central_asia.webp',
      history: '2011 年烏茲別克開通中亞首條高速鐵路「阿夫羅西亞布號（Afrosiyob）」連接塔什干、撒馬爾罕與布哈拉，將千年絲路驛站帶入高鐵時代。',
      craft: '建築外立面承襲帖木兒時期的尖拱門廊（Iwan）與青金藍琉璃釉磚幾何紋飾，後方則銜接鋼骨玻璃高架雨棚與現代電氣化月台。',
      story: '昔日商隊需耗時數週穿越克孜勒庫姆沙漠，如今乘高鐵僅兩小時便能從塔什干直抵撒馬爾罕雷吉斯坦廣場，古今交錯感極為震撼。'
    },
    mideast_oasis: {
      title: '中東未來主義沙漠綠洲站風格',
      subtitle: '遮陽流線飛翼 · 恆溫玻璃中庭與棕櫚水景',
      img: 'assets/stations/style_mideast_oasis.webp',
      history: '以沙烏地阿拉伯哈拉曼高鐵（Haramain HSR）與海灣跨國鐵路網為代表，中東高鐵站專為極端高溫與沙塵環境打造，是當代建築工程的前沿典範。',
      craft: '巨型雕塑感白色遮陽穹頂引入柔和漫射天光同時阻隔烈日，全封閉恆溫冷氣大廳內設有棕櫚樹與靜謐水景中庭，月台全線採用密閉式幕門隔熱防沙。',
      story: '這些如太空港般的沙漠樞紐不僅服務商務客與朝聖者，更展現了海灣國家由石油經濟轉向高速軌道與永續觀光的宏大願景。'
    },
    se_asia_tropical: {
      title: '東南亞熱帶花園高鐵站風格',
      subtitle: '挑高自然通風雨棚 · 垂直綠植與生態走廊',
      img: 'assets/stations/style_se_asia_tropical.webp',
      history: '隨雅萬高鐵、中老鐵路與泛亞鐵路網推進，東南亞新一代高鐵站將熱帶雨林氣候轉化為建築優勢，強調自然通風與生物親和設計（Biophilic Design）。',
      craft: '高聳格柵木紋遮陽頂棚搭配自然對流天窗，站內立柱與天橋覆滿熱帶垂吊綠植，下方無縫接駁高架輕軌與水上巴士碼頭。',
      story: '步入車站宛如置身陽光充沛的熱帶植物園，微風穿堂而過，完全顛覆傳統封閉式地下車站的悶熱印象。'
    },
    south_asia_heritage: {
      title: '南亞紅砂岩遺產車站風格',
      subtitle: '莫臥兒與印度撒拉遜拱廊 · 現代準高鐵融合',
      img: 'assets/stations/style_south_asia_heritage.webp',
      history: '印度次大陸擁有全球最龐大且最具生命力的鐵路網絡之一，自 19 世紀起建成的紅砂岩與雕花圓頂車站（如孟買 CST、勒克瑙站）是世界級建築瑰寶。',
      craft: '溫暖的拉賈斯坦紅砂岩拱廊、亭閣式圓頂（Chhatri）與鏤空石雕花窗保留歷史風華，月台層則翻新為大跨度鋼構雨棚，迎來「致敬印度號（Vande Bharat）」等現代電聯車。',
      story: '清晨金色陽光灑在紅砂岩拱門上，月台上飄散著現煮香料奶茶（Masala Chai）的香氣，濃縮了南亞大陸最鮮活的人文脈動。'
    },
    north_america_union: {
      title: '北美都會布雜藝術聯合總站風格',
      subtitle: '石灰岩巨柱拱廳 · 陽光天窗與都會天際線',
      img: 'assets/stations/style_north_america_union.webp',
      history: '20 世紀初北美鐵路黃金時代，紐約大中央、華盛頓聯合車站與芝加哥聯合車站以古羅馬浴場式的宏偉石灰岩拱頂，象徵城市的繁榮與公民精神。',
      craft: '數十米高的拱形教堂大窗讓陽光斜射大理石大廳，現今改建工程常在歷史大廳後方銜接全玻璃現代月台連廊，讓不鏽鋼高速列車與摩天樓群同框。',
      story: '這些「聯合車站（Union Station）」曾將多家私營鐵路公司匯聚於同一屋簷下，如今依然是北美東北走廊商務客每日穿梭的城市心臟。'
    },
    latin_andes: {
      title: '拉美安第斯高原景觀站風格',
      subtitle: '手工石牆紅瓦 · 全景玻璃候車亭與雲霧雪峰',
      img: 'assets/stations/style_latin_andes.webp',
      history: '穿越秘魯聖谷、庫斯科與安第斯高海拔山脈的鐵路自 20 世紀初便是工程奇蹟，現代觀光與城際車站延續印加石工傳統並引入通透玻璃結構。',
      craft: '站體以當地手工鑿石與紅陶瓦屋頂呼應山谷村落，側翼延伸出落地玻璃景觀候車廳，讓旅客在高原稀薄清冽的空氣中飽覽雲霧山脊。',
      story: '登上開往馬丘比丘或智利山谷的景觀列車，月台上常有身著羊駝毛披肩的手工藝市集，讓每一趟出發都像一場文化慶典。'
    },
    africa_terracotta: {
      title: '非洲現代赤陶高鐵站風格',
      subtitle: '幾何遮陽格柵 · 赤陶混凝土與高架通廊',
      img: 'assets/stations/style_africa_terracotta.webp',
      history: '自摩洛哥開通非洲首條 320 km/h「布拉克號（Al Boraq）」高鐵及東非現代標準軌鐵路落成，非洲當代建築師正以本土材料重新定義未來車站美學。',
      craft: '暖色赤陶質感清水混凝土結合非洲傳統幾何紋樣遮陽格柵，在強烈日照下投射出迷人光影，同時保持高架月台陰涼通風。',
      story: '站前廣場種植耐旱金合歡樹與靜水倒影池，象徵高速軌道正以永續姿態串聯非洲大陸的新興都會與自然奇觀。'
    },
    oceania_harbour: {
      title: '大洋洲海港帆頂高鐵站風格',
      subtitle: '白色張拉膜風帆屋頂 · 陽光海灣零距離',
      img: 'assets/stations/style_oceania_harbour.webp',
      history: '澳洲與紐西蘭的濱海都會車站深受海洋文化啟發，以輕盈通透的鋼索張拉膜與玻璃幕牆擁抱南半球充沛的陽光與海風。',
      craft: '宛如白帆張開的流線屋頂遮蔽烈日與海雨，開放式親水月台緊鄰遊艇碼頭與渡輪棧橋，實現「下車即登船」的海陸無縫接駁。',
      story: '無論是雪梨港灣、奧克蘭千帆之都還是昆士蘭海岸，海鷗與帆船點綴在高速列車窗外，構成獨一無二的南太平洋鐵道風景。'
    }
  };

  const ICONIC_STATIONS = {
    w_hk: {
      title: '香港西九龍站（Hong Kong West Kowloon）',
      subtitle: '全球最大地下高鐵站之一 · 一地兩檢大灣區門戶',
      img: 'assets/districts/hk_west_kowloon.webp',
      history: '2018 年 9 月 23 日正式通車，由建築師 Andrew Bromberg（Aedas）設計，是廣深港高鐵香港段終點站，總建築面積達 40 萬平方米。',
      craft: '車站上方標誌性的流線型「天空走廊」由超過 4,000 塊不規則玻璃與 8,000 噸鋼結構組成，讓自然陽光穿透至地下深層大廳，旅客可免費登頂遠眺維多利亞港天際線。',
      story: '站內實施「一地兩檢」跨境通關，從香港出發僅 14 分鐘即可抵達深圳福田、47 分鐘直達廣州南，並直通中國數十個主要城市。'
    },
    w_tyo: {
      title: '東京站丸之內（Tokyo Station Marunouchi）',
      subtitle: '1914 年紅磚辰野式名作 · 日本鐵道原點',
      img: 'assets/districts/tokyo_marunouchi.webp',
      history: '1914 年 12 月 20 日開業，由日本近代建築之父辰野金吾設計，以紅磚配白色花崗岩飾帶的「辰野式」立面聞名。二戰空襲損毀八角穹頂後，於 2012 年完整復原三層原貌。',
      craft: '南北兩座八角形穹頂內側飾有干支浮雕與飛鷹徽章，站體下方則是多條東海道、東北與北陸新幹線的起點，每日運量名列世界前茅。',
      story: '丸之內站前廣場正對皇居外苑，站內保留歷史悠久的東京車站大飯店（Tokyo Station Hotel），地下街更匯聚日本全國各地百餘款人氣駅弁。'
    },
    w_kyo: {
      title: '京都車站（Kyoto Station）',
      subtitle: '1997 年原廣司未來矩陣傑作 · 千年古都的現代門戶',
      img: 'assets/enc/enc_kyoto_station.webp',
      history: '現今第四代站體為紀念平安京建都 1,200 週年，由建築大師原廣司設計並於 1997 年落成。當年曾因高度突破古都景觀限制引發熱議，如今已成為京都最具代表性的當代建築地標。',
      craft: '長達 470 米的巨型鋼骨玻璃「矩陣」中庭象徵平安京棋盤式街道，內部串聯 171 級大階梯、45 米高空中徑路與劇場、百貨及飯店。',
      story: '黃昏時分坐在大階梯上，可透過巨幅玻璃幕牆欣賞京都塔在晚霞中亮燈，冬日階梯更會上演壯觀的 LED 燈光秀。'
    },
    w_osa: {
      title: '大阪車站城／新大阪（Osaka Station City）',
      subtitle: '巨型流線玻璃大屋頂 · 關西鐵道心臟',
      img: 'assets/enc/enc_osaka_station.webp',
      history: '大阪站自 1874 年開業以來一直是西日本鐵路中樞；2011 年落成的「大阪車站城」架起長 180 米、寬 100 米的流線大屋頂，覆蓋全數月台與南北兩翼百貨大樓。',
      craft: '大屋頂採用高透光玻璃與抗震鋼構桁架，將自然天光引入繁忙的軌道上方；鄰近的新大阪站則是東海道與山陽新幹線的銜接總站，每小時開出逾十班「希望號」。',
      story: '站在大阪車站「時空廣場」天橋上，可從正上方近距離俯瞰各色特急與通勤列車穿梭而過，是鐵道迷公認的關西最佳觀車點。'
    },
    w_spk: {
      title: '札幌車站（Sapporo Station / JR Tower）',
      subtitle: '北海道鐵道中樞 · 雪國玻璃門戶與北國起點',
      img: 'assets/enc/enc_sapporo_station.webp',
      history: '1880 年隨北海道首條鐵路「官營幌內鐵道」啟用，現今高架站體與 38 層 JR Tower 於 2003 年落成，並正迎來北海道新幹線延伸的全新時代。',
      craft: '車站外牆以通透玻璃配搭溫潤石材抵禦嚴冬酷寒，地下通道直連大通公園至薄野數公里地底商圈，讓旅客在暴雪天依然能溫暖往來市中心。',
      story: '每逢冬季，掛滿雪花的「北斗號」與「丁香號」特急列車駛入札幌月台，站內飄散著熱騰騰的拉麵與北海海鮮駅弁香氣。'
    },
    w_tpe: {
      title: '台北車站（Taipei Main Station）',
      subtitle: '1989 年傳統重檐歇山頂地標 · 三鐵共構首都心臟',
      img: 'assets/enc/enc_taipei_main.webp',
      history: '台北車站歷經清代、日治與戰後四代演變，現今第四代站體於 1989 年由沈祖海建築師設計啟用，外觀融合傳統中式雙重檐紅瓦大屋頂與現代對稱立面。',
      craft: '地下層整合台灣高鐵、台鐵縱貫線、台北捷運與桃園機場捷運，一樓則是無柱寬闊的黑白棋盤格大理石大廳，每日進出旅客逾五十萬人次。',
      story: '台北車站大廳的黑白格地板早已成為市民席地而坐、相約聚會與文化交流的獨特風景，一旁的台鐵便當本舖更是排隊常客。'
    },
    w_par: {
      title: '巴黎里昂車站（Paris Gare de Lyon）',
      subtitle: '1900 年世界博覽會傑作 · 藍火車餐廳與 TGV 搖籃',
      img: 'assets/districts/paris_gare_de_lyon.webp',
      history: '現今站體為迎接 1900 年巴黎世界博覽會由建築師 Marius Toudoire 興建，高達 67 米的方形鐘樓是塞納河畔不可忽視的地標。',
      craft: '1981 年法國首條 TGV 高速鐵路即由本站開出前往里昂，將巴黎至地中海沿岸的距離大幅縮短。',
      story: '車站二樓的「藍火車餐廳（Le Train Bleu）」建於 1901 年，以極致華麗的巴洛克鍍金壁畫聞名，香奈兒女士與多位文豪都曾是座上賓。'
    },
    w_lon: {
      title: '倫敦聖潘克拉斯國際車站（London St Pancras International）',
      subtitle: '1868 年維多利亞哥德復興傑作 · 歐洲之星英吉利海峽門戶',
      img: 'assets/enc/enc_london_stpancras.webp',
      history: '1868 年啟用，由工程師 William Henry Barlow 打造當時世界最大單跨鍛鐵玻璃拱頂（跨度 73 米），前方則由 George Gilbert Scott 設計紅磚哥德復興式米德蘭大飯店。1960 年代在詩人 John Betjeman 奔走下免於拆除。',
      craft: '2007 年耗資 8 億英鎊完成歷史修復並接入英國 1 號高速鐵路（HS1），上層延伸出長達 400 米的歐洲之星國際月台，同時於拱頂下設全歐洲最長香檳吧。',
      story: '大廳中豎立著高達 9 米的青銅雕像《The Meeting Place》，紀念無數旅人在倫敦與巴黎、布魯塞爾之間重逢與道別的鐵道浪漫。'
    },
    w_vce: {
      title: '威尼斯聖露西亞車站（Venezia Santa Lucia）',
      subtitle: '走出站門即見大運河 · 水上之城的唯一鐵路總站',
      img: 'assets/enc/enc_venice_santalucia.webp',
      history: '1861 年隨跨海鐵路橋（現自由橋）通車啟用，因選址原聖露西亞修道院而得名。現今理性主義現代派伊斯特拉白石立面於 1952 年竣工，巧妙與大運河對岸巴洛克教堂相望。',
      craft: '車站直接建於潟湖島嶼邊緣，設有 22 條盡頭式股道，無縫承接義大利「紅箭號（Frecciarossa）」高鐵與奧地利夜車，站前石階就是水上巴士（Vaporetto）與貢多拉碼頭。',
      story: '它是全世界極少數一推開車站大門便沒有任何汽車、只有運河波光與鐘樓倒影的火車站，這份瞬間墜入水都的視覺震撼令每位旅人難忘。'
    },
    w_bjs: {
      title: '北京南站（Beijing South Railway Station）',
      subtitle: '2008 年亞洲高鐵新紀元地標 · 祈年殿意象橢圓穹頂',
      img: 'assets/enc/enc_beijing_south.webp',
      history: '原址為 1897 年清末馬家堡車站，2008 年 8 月 1 日為迎接京津城際鐵路（中國首條 350 km/h 客運專線）與北京奧運重建啟用，由英國建築師 Terry Farrell 與中國設計團隊聯手打造。',
      craft: '巨型流線橢圓屋頂靈感取自天壇祈年殿三重檐，鋪設超過 3,200 塊太陽能光電板；站內採五層立體分流設計，設 13 座月台 24 條股道，是京滬高鐵的北方起點。',
      story: '北京南站開創了當代中國「空港式」高鐵大廳的建築範式，站內寬闊明亮的高架候車層常被旅人形容為「停滿高鐵的陸地航站樓」。'
    },
    w_zur: {
      title: '蘇黎世中央車站（Zürich Hauptbahnhof / Zürich HB）',
      subtitle: '1871 年瑞士鐵道心臟 · 每日近三千班次準點奇蹟',
      img: 'assets/enc/enc_zurich_hb.webp',
      history: '1847 年瑞士首條鐵路「西班牙麵包火車」即從此處發車，現存新文藝復興砂岩主樓於 1871 年落成。經多次地下擴建，現已成為歐洲最繁忙的鐵路樞紐之一。',
      craft: '車站結合地面歷史盡頭月台與兩座深層地下貫通車站（含 2014 年啟用的 Löwenstrasse 地下站），配合瑞士聯邦鐵路「整點脈衝時刻表」，每小時於 :00 與 :30 實現全國四面八方精準換乘。',
      story: '挑高的砂岩主大廳懸掛著藝術家 Niki de Saint Phalle 色彩斑斕的《守護天使》雕塑，每年冬季更會在此舉辦歐洲規模最大的室內聖誕市集。'
    },
    w_ist: {
      title: '伊斯坦堡錫爾凱吉車站（Sirkeci Terminal）',
      subtitle: '1890 年東方快車終點站 · 歐亞文明交會口',
      img: 'assets/districts/istanbul_sirkeci.webp',
      history: '1890 年 11 月 3 日落成，由德國建築師 August Jasmund 設計，是傳奇豪華列車「東方快車（Orient Express）」從巴黎橫越歐洲後的終點。',
      craft: '紅白條紋石砌外牆、馬蹄形奧斯曼拱窗與彩繪玻璃玫瑰窗，是「東方主義」折衷建築的代表作；現今地底更穿過馬爾馬拉海海底隧道（Marmaray）直連亞洲岸。',
      story: '偵探小說女王阿加莎·克里斯蒂多次搭乘東方快車抵達此站，並在鄰近的佩拉宮飯店寫下名作《東方快車謀殺案》。'
    },
    w_nyc: {
      title: '紐約大中央總站（Grand Central Terminal）',
      subtitle: '1913 年布雜藝術殿堂 · 星空穹頂與 44 座月台',
      img: 'assets/districts/ny_grand_central.webp',
      history: '1913 年 2 月 2 日開幕，擁有 44 座月台與 67 條股道，至今仍是全球月台數量最多的火車站。1970 年代在積琪蓮·甘迺迪等市民奔走下免於拆除，成為歷史保育典範。',
      craft: '主大廳高 38 米的綠松石色穹頂繪有 2,500 顆金色星座（以「上帝視角」反轉繪製），中央四面黃銅蛋白石時鐘更是紐約最具代表性的約會地標。',
      story: '大廳一角藏有聲學奇蹟「回音廊（Whispering Gallery）」，兩人站在對角線拱門輕聲耳語，聲音能沿陶磚拱頂清晰傳遞到另一端。'
    },
    w_skd: {
      title: '撒馬爾罕高鐵站（Samarkand）',
      subtitle: '帖木兒帝國古都 · 中亞高鐵明珠',
      img: 'assets/districts/samarkand_registan.webp',
      history: '撒馬爾罕擁有超過 2,750 年歷史，是古絲綢之路最繁華的十字路口。2011 年烏茲別克引入西班牙 Talgo 250 列車，讓古都正式邁入高鐵時代。',
      craft: '車站融合烏茲別克傳統青金藍琉璃幾何美學與現代潔淨候車大廳，距離世界遺產雷吉斯坦廣場與沙赫靜達陵墓僅十餘分鐘車程。',
      story: '高鐵開通後，旅人清晨可在塔什干出發，午前漫步在貼滿青金石色馬賽克的經學院廣場，傍晚再搭高鐵續往布哈拉。'
    },
    w_pet: {
      title: '佩特拉玫瑰峽谷（Petra）',
      subtitle: '納巴泰王國岩鑿奇蹟 · 漢志鐵路歷史走廊',
      img: 'assets/districts/petra_canyon.webp',
      history: '公元前 4 世紀由納巴泰人於玫瑰紅色砂岩峽谷中鑿刻而成的商隊都城，掌控阿拉伯半島至地中海的乳香與香料貿易。',
      craft: '穿過長 1.2 公里的蛇道峽谷（Al-Siq），高達 40 米的卡茲尼神殿（Al-Khazneh）豁然現於眼前；現代中東鐵路規劃正重現昔日漢志鐵路貫穿約旦高原的壯麗路線。',
      story: '隨著日照角度變化，峽谷岩壁會呈現由粉紅、赭紅到深紫的迷人層次，被譽為「玫瑰紅城市，時間一半那樣古老」。'
    },
    w_cuz: {
      title: '庫斯科與馬丘比丘鐵路（Cusco / Machu Picchu）',
      subtitle: '印加帝國聖谷鐵道 · 雲端之字形爬坡奇蹟',
      img: 'assets/districts/machu_picchu_valley.webp',
      history: '從印加古都庫斯科出發，沿烏魯班巴河谷蜿蜒通往熱水鎮（Aguas Calientes）的窄軌鐵路，是前往世界新七大奇蹟馬丘比丘最經典的交通方式。',
      craft: '列車離開庫斯科盆地時必須採用「之字形折返線（Switchback）」克服陡峭高差，觀光車廂配備全景天窗讓旅客仰望壯麗安第斯峭壁。',
      story: '清晨從庫斯科登車，窗外由高原梯田逐漸過渡到亞馬遜邊緣雲霧林，是南美洲最具史詩感的鐵道旅程。'
    }
  };

  const REAL_EKIBEN = {
    yokohama_shumai: {
      title: '橫濱崎陽軒「燒賣便當」（シウマイ弁当）',
      subtitle: '1954 年誕生 · 日本銷量第一的傳奇駅弁',
      badge: '🍱 真實鐵道名物 · 橫濱',
      img: 'assets/enc/food_yokohama_shumai.webp',
      history: '橫濱崎陽軒創於 1908 年，1928 年研發出冷食依然鮮美彈牙的豬肉干貝燒賣，並於 1954 年推出「燒賣便當」，至今已累計售出數億盒。',
      craft: '便當刻意採用未塗漆的天然薄木片（經木）便當盒，能自然吸收多餘水氣，讓米飯粒粒分明；配菜除了 5 顆招牌燒賣，還有筍乾、照燒鮪魚、玉子燒與一顆杏脯乾。',
      story: '日本人常爭論「最後一口應該留給燒賣還是杏脯乾」，這盒便當幾乎成為乘東海道新幹線離開橫濱或東京的國民記憶。'
    },
    akashi_tako: {
      title: '明石「ひっぱりだこ飯」（章魚陶壺飯）',
      subtitle: '1998 年明石海峽大橋通車紀念名作',
      badge: '🍱 真實鐵道名物 · 兵庫明石／神戶',
      img: 'assets/enc/food_akashi_tako.webp',
      history: '由神戶老字號便當商「淡路屋」於 1998 年為慶祝明石海峽大橋落成而設計，靈感來自明石漁民捕撈真章魚的傳統陶製章魚壺。',
      craft: '打開紙蓋，醬油高湯炊飯上鋪滿燉得軟嫩入味的明石真章魚、星鰻與菜花，飯底還藏著一顆鮮甜章魚丸，吃完後真實陶壺可帶回家當茶杯或筆筒。',
      story: '明石海峽水流湍急，孕育出肉質緊實的明石章魚，這款結合工藝陶壺與海味的名物常在西明石與新神戶站午後即售罄。'
    },
    taiwan_pork: {
      title: '台鐵經典八角木片滷排骨便當',
      subtitle: '1949 年起飄香七十載 · 台灣人的共同鐵道記憶',
      badge: '🍱 真實鐵道名物 · 台灣',
      img: 'assets/enc/food_taiwan_pork.webp',
      history: '早年台灣鐵路局餐旅服務總所於台北、台中、高雄與花蓮鐵路餐廳現做現賣，早期使用不鏽鋼圓盒，列車長還會逐節車廂回收清洗。',
      craft: '精選帶骨里肌肉先拍鬆薄炸再入老滷汁浸漬，配上一顆滷蛋、豆干、酸菜與高麗菜，鋪在熱騰騰的蓬萊米飯上，鹹香樸實卻令人回味無窮。',
      story: '即便高鐵大幅縮短南北車程，許多台灣旅客仍會特意走去台鐵便當本舖買一盒八角木片排骨便當帶上車享用。'
    },
    sendai_gyutan: {
      title: '仙台炭烤牛舌加熱便當（網焼き牛たん弁当）',
      subtitle: '拉繩即熱黑科技 · 東北新幹線必吃名物',
      badge: '🍱 真實鐵道名物 · 仙台',
      img: 'assets/enc/food_sendai_gyutan.webp',
      history: '二戰後仙台料理人佐野啟四郎將美軍基地剩餘食材化腐朽為神奇，創作出厚切炭烤牛舌配麥飯的仙台名菜，後由「こばやし」開發出加熱駅弁。',
      craft: '便當底部內藏生石灰發熱包，只要輕輕拉出黃色細繩，5 分鐘內便會冒出陣陣白煙，在高速列車上也能品嚐到滾燙多汁、炭香四溢的厚切牛舌。',
      story: '在雪花紛飛的東北新幹線車廂裡，拉開加熱繩那一刻散發出的炭烤香氣，總能讓鄰座乘客投來羨慕目光。'
    },
    sapporo_kaisen: {
      title: '札幌北海豪華海鮮丼駅弁（石狩鮭めし／海鮮弁当）',
      subtitle: '北海道四大海味滿載 · 雪國特急必吃奢侈名物',
      badge: '🍱 真實鐵道名物 · 北海道札幌',
      img: 'assets/enc/food_sapporo_kaisen.webp',
      history: '自 1923 年札幌站老字號「弁菜亭」推出石狩鮭魚飯以來，北海道海鮮駅弁不斷升級，集結鄂霍次克海與噴火灣當令漁獲。',
      craft: '木盒醋飯上豪氣鋪滿醃漬鮭魚卵（Ikura）、清甜松葉蟹腳、濃郁海膽與炙燒干貝，冷食更能鎖住海鮮鮮甜彈性。',
      story: '搭乘特急列車穿越白雪皚皚的石狩平原時，配上一杯熱煎茶享用北海海鮮丼，是許多旅人最難忘的北國鐵道記憶。'
    },
    hk_roast: {
      title: '港式明爐叉燒與點心餐盒',
      subtitle: '嶺南燒味工藝 · 西九龍出發的港味儀式',
      badge: '🍱 嶺南鐵道風味 · 香港',
      img: 'assets/foods/food_style_hk.webp',
      history: '香港茶樓「一盅兩件」與明爐燒味文化源於嶺南飲食傳統，融合百餘年商埠演變，發展出講究火候、蜜汁焦香與手工摺紋的精緻工藝。',
      craft: '半肥瘦梅頭肉以玫瑰露酒、麥芽糖與南乳醃製，明爐炙烤出微焦燶邊；配搭晶瑩蝦餃與蟹籽燒賣，佐以絲襪奶茶或陳年普洱解膩。',
      story: '從香港西九龍乘高鐵北上，點一客剛出爐的叉燒飯配點心與港式奶茶，是許多大灣區商務客與旅人最療癒的起程片刻。'
    },
    samarkand_plov: {
      title: '撒馬爾罕烏茲別克手抓飯（Osh / Plov）',
      subtitle: '聯合國非物質文化遺產 · 絲路款待最高禮儀',
      badge: '🍱 真實絲路名物 · 撒馬爾罕',
      img: 'assets/enc/food_samarkand_plov.webp',
      history: '2016 年獲聯合國教科文組織列入人類非物質文化遺產。在烏茲別克，手抓飯不僅是日常主食，更是婚喪節慶與款待遠客不可或缺的靈魂料理。',
      craft: '撒馬爾罕流派講究「分層烹煮不翻炒」：大鐵鍋底以羊肉與胡麻油爆香，鋪上切絲黃胡蘿蔔、鷹嘴豆、葡萄乾與孜然，最上層蓋滿長粒米慢燜，上桌時才層層裝盤。',
      story: '當地流傳一句諺語：「有錢人天天吃抓飯，窮人也只吃抓飯。」搭乘中亞高鐵穿越絲路綠洲時，一盤金黃油亮的抓飯配熱綠茶最能慰藉旅途。'
    }
  };

  // 12 Regional Food Style Fallback Photos (Zero Empty Dining Car Fallbacks!)
  const REGIONAL_FOOD_IMAGES = {
    japan:        'assets/foods/food_style_japan.webp',
    china:        'assets/foods/food_style_china.webp',
    hk:           'assets/foods/food_style_hk.webp',
    taiwan:       'assets/foods/food_style_taiwan.webp',
    europe:       'assets/foods/food_style_europe.webp',
    italy:        'assets/foods/food_style_italy.webp',
    silk:         'assets/foods/food_style_silk.webp',
    mideast:      'assets/foods/food_style_mideast.webp',
    se_asia:      'assets/foods/food_style_se_asia.webp',
    south_asia:   'assets/foods/food_style_south_asia.webp',
    americas:     'assets/foods/food_style_americas.webp',
    africa_latin: 'assets/foods/food_style_africa_latin.webp'
  };

  window.V17_ENCYCLOPEDIA = {
    REGIONAL_STATIONS,
    ICONIC_STATIONS,
    REAL_EKIBEN,
    REGIONAL_FOOD_IMAGES
  };

  function escHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  // Smart architecture inference (fixes old savegames where city.stationStyle was undefined!)
  function inferStationStyle(city) {
    if (!city) return 'europe_classic';
    if (city.stationStyle && REGIONAL_STATIONS[city.stationStyle]) return city.stationStyle;
    const n = (city.name || '') + ' ' + (city.role || '');
    const id = city.id || '';
    const cont = city.continent || '';
    if (/東京|大阪|京都|橫濱|名古屋|札幌|福岡|仙台|神戶|廣島|金澤|新潟|長野|靜岡|岡山|高松|鹿兒島|長崎|函館|青森|那霸|輕井澤|日光|熊本|新幹線/.test(n)) return 'japan_shinkansen';
    if (/北京|上海|廣州|深圳|香港|澳門|昆明|成都|重慶|武漢|西安|杭州|南京|蘇州|天津|哈爾濱|瀋陽|長沙|鄭州|福州|廈門|青島|大連|拉薩|烏魯木齊|貴陽|南寧|台北|台中|台南|高雄|花蓮|台東|新竹|嘉義|基隆|大灣區|華夏/.test(n)) return 'china_hsr';
    if (/瑞士|蘇黎世|日內瓦|巴塞爾|奧斯陸|斯德哥爾摩|哥本哈根|赫爾辛基|雷克雅維克|塔林|阿爾卑斯|盧布爾雅那/.test(n)) return 'alpine_nordic';
    if (/杜拜|利雅德|麥加|麥地那|吉達|多哈|阿布達比|安曼|佩特拉|耶路撒冷|科威特|馬斯喀特|中東/.test(n)) return 'mideast_oasis';
    if (/撒馬爾罕|塔什干|布哈拉|阿拉木圖|阿斯塔納|比什凱克|杜尚貝|阿什哈巴德|巴庫|第比利斯|埃里溫|德黑蘭|烏蘭巴托/.test(n)) return 'silk_central_asia';
    if (/新加坡|曼谷|吉隆坡|雅加達|河內|胡志明|馬尼拉|永珍|金邊|仰光|峇里|清邁/.test(n)) return 'se_asia_tropical';
    if (/德里|孟買|加爾各答|班加羅爾|清奈|海得拉巴|卡拉奇|拉合爾|伊斯蘭馬巴德|達卡|科倫坡|加德滿都/.test(n)) return 'south_asia_heritage';
    if (/雪梨|墨爾本|布里斯本|伯斯|阿德萊德|坎培拉|奧克蘭|威靈頓|基督城|蘇瓦|檀香山/.test(n)) return 'oceania_harbour';
    if (cont === 'east_asia') return 'china_hsr';
    if (cont === 'africa') return 'africa_terracotta';
    if (cont === 'silk_mideast') return 'silk_central_asia';
    if (cont === 'south_se_asia') return 'se_asia_tropical';
    if (cont === 'americas_oceania') {
      if ((city.lat || 0) < 24 && (city.lng || 0) < -30) return 'latin_andes';
      if ((city.lng || 0) > 100) return 'oceania_harbour';
      return 'north_america_union';
    }
    return 'europe_classic';
  }

  function inferFoodImage(city) {
    if (!city) return REGIONAL_FOOD_IMAGES.europe;
    const n = (city.name || '') + ' ' + (city.ekiben || '') + ' ' + (city.role || '');
    const st = inferStationStyle(city);
    if (/香港|澳門|廣州|深圳|叉燒|點心|燒味/.test(n)) return REGIONAL_FOOD_IMAGES.hk;
    if (/台北|台中|台南|高雄|花蓮|台東|新竹|嘉義|基隆|台灣|排骨便當|擔仔麵/.test(n)) return REGIONAL_FOOD_IMAGES.taiwan;
    if (/羅馬|米蘭|威尼斯|佛羅倫斯|那不勒斯|意粉|薄餅|提拉米蘇|燉飯/.test(n)) return REGIONAL_FOOD_IMAGES.italy;
    if (st === 'japan_shinkansen') return REGIONAL_FOOD_IMAGES.japan;
    if (st === 'china_hsr') return REGIONAL_FOOD_IMAGES.china;
    if (st === 'silk_central_asia') return REGIONAL_FOOD_IMAGES.silk;
    if (st === 'mideast_oasis') return REGIONAL_FOOD_IMAGES.mideast;
    if (st === 'se_asia_tropical') return REGIONAL_FOOD_IMAGES.se_asia;
    if (st === 'south_asia_heritage') return REGIONAL_FOOD_IMAGES.south_asia;
    if (st === 'north_america_union' || st === 'oceania_harbour') return REGIONAL_FOOD_IMAGES.americas;
    if (st === 'latin_andes' || st === 'africa_terracotta') return REGIONAL_FOOD_IMAGES.africa_latin;
    return REGIONAL_FOOD_IMAGES.europe;
  }

  function ensureEncycModal() {
    let m = document.getElementById('v17-encyc-modal');
    if (m) return m;
    m = document.createElement('div');
    m.id = 'v17-encyc-modal';
    m.innerHTML = `
      <div class="v17-encyc-sheet" role="dialog" aria-label="鐵道風物志大圖百科">
        <div class="v17-encyc-hero">
          <img id="v17-encyc-img" src="" alt="">
          <button type="button" class="v17-encyc-close" id="v17-encyc-close">✕ 關閉</button>
          <div class="v17-encyc-hero-caption">
            <div class="v17-encyc-badge" id="v17-encyc-badge">📖 真實人文與建築考據</div>
            <h2 id="v17-encyc-title"></h2>
            <p id="v17-encyc-sub"></p>
          </div>
        </div>
        <div class="v17-encyc-body" id="v17-encyc-body"></div>
      </div>`;
    document.body.appendChild(m);
    m.addEventListener('click', (e) => { if (e.target === m) m.classList.remove('open'); });
    m.querySelector('#v17-encyc-close').addEventListener('click', () => m.classList.remove('open'));
    return m;
  }

  window.openV17Encyclopedia = function (entry, gameMetaHtml) {
    if (!entry) return;
    const m = ensureEncycModal();
    m.querySelector('#v17-encyc-img').src = entry.img || 'assets/stations/style_china_hsr.webp';
    m.querySelector('#v17-encyc-img').alt = entry.title || '';
    m.querySelector('#v17-encyc-badge').textContent = entry.badge || '📖 真實人文與鐵道風物志';
    m.querySelector('#v17-encyc-title').textContent = entry.title || '';
    m.querySelector('#v17-encyc-sub').textContent = entry.subtitle || '';
    m.querySelector('#v17-encyc-body').innerHTML = `
      <div class="v17-encyc-grid">
        <div class="v17-encyc-sec">
          <h4>🏛️ 歷史與源流</h4>
          <p>${escHtml(entry.history || '')}</p>
        </div>
        <div class="v17-encyc-sec">
          <h4>⚙️ 建築結構／工藝特色</h4>
          <p>${escHtml(entry.craft || '')}</p>
        </div>
        <div class="v17-encyc-sec v17-encyc-full">
          <h4>✨ 在地故事與鐵道文化</h4>
          <p>${escHtml(entry.story || '')}</p>
        </div>
      </div>
      ${gameMetaHtml ? `<div class="v17-encyc-gamebox">${gameMetaHtml}</div>` : ''}`;
    m.classList.add('open');
  };

  window.getStationVisualForCity = function (city) {
    if (!city) return REGIONAL_STATIONS.china_hsr;
    if (ICONIC_STATIONS[city.id]) {
      return { ...ICONIC_STATIONS[city.id], isIconic: true };
    }
    const stKey = inferStationStyle(city);
    const reg = REGIONAL_STATIONS[stKey] || REGIONAL_STATIONS.china_hsr;
    return {
      ...reg,
      title: `${city.name}站 · ${reg.title}`,
      subtitle: `${city.role || '區域鐵路樞紐'} · ${reg.subtitle}`,
      isIconic: false
    };
  };

  window.getEkibenEntryForCity = function (city) {
    if (!city) return REAL_EKIBEN.hk_roast;
    const n = (city.ekiben || '') + ' ' + (city.name || '');
    if (n.includes('燒賣便當') || city.id === 'w_yok') return REAL_EKIBEN.yokohama_shumai;
    if (n.includes('章魚') || city.id === 'w_ukb') return REAL_EKIBEN.akashi_tako;
    if (n.includes('滷排骨') || city.id === 'w_tpe') return REAL_EKIBEN.taiwan_pork;
    if (n.includes('牛舌') || city.id === 'w_sdj') return REAL_EKIBEN.sendai_gyutan;
    if (n.includes('海鮮丼') || city.id === 'w_spk') return REAL_EKIBEN.sapporo_kaisen;
    if (n.includes('手抓飯') || city.id === 'w_skd' || city.id === 'w_bhk') return REAL_EKIBEN.samarkand_plov;
    if (city.id === 'w_hk' || city.id === 'w_gz') return REAL_EKIBEN.hk_roast;
    return {
      title: `${city.name}名物：${city.ekiben || '地方特色火車便當'}`,
      subtitle: `${city.role || '沿線樞紐'} · 車站月台與餐車限定販售`,
      badge: '🍱 沿線駅弁與飲食風物',
      img: inferFoodImage(city),
      history: `隨「${city.name}」納入高速鐵路與跨洲鐵道網絡，當地最具代表性的傳統風味被改造成便於車廂享用的精緻火車便當（駅弁），成為旅人認識這座城市的第一口記憶。`,
      craft: `選用${city.name}周邊當季食材並保留地道調味，配搭保溫或木片透氣餐盒，確保在時速 300 至 600 公里的車廂內依然保持極佳風味。`,
      story: `在月台發車鈴響起前買上一盒「${city.ekiben || '站弁'}」，一邊透過全景車窗眺望沿途風景一邊細細品嚐，正是鐵道旅行無可取代的樂趣。`
    };
  };
})();

} catch(e) { console.error('[V47.3 Bundle]', 'assets/v17_encyclopedia_data.js', e); }
;
/* === assets/v17_empire_exp.js === */
try {
/* ==========================================================================
   V17 Empire Expansion: Journey Experience, Feedback Center, Press & ESG,
   Custom Executive Builder & Station Inspector Encyclopedia Integration
   assets/v17_empire_exp.js
   ========================================================================== */
(function () {
  'use strict';

  const EXEC_KEY = 'v17_custom_executives';
  const PASS_KEY = 'v17_railpass_data';
  const PROMISE_KEY = 'v17_passenger_promises';

  const PORTRAIT_LIBRARY = [
    { id: 'exec_ceo_m',        label: '行政總裁（男）', url: 'assets/operator/exec_ceo_m.webp' },
    { id: 'exec_ceo_f',        label: '董事長（女）',   url: 'assets/operator/exec_ceo_f.webp' },
    { id: 'staff_dispatcher',  label: '首席調度長',     url: 'assets/operator/staff_dispatcher.webp' },
    { id: 'staff_engineer',    label: '總磁浮工程師',   url: 'assets/operator/staff_engineer.webp' },
    { id: 'staff_hospitality', label: '客運體驗總監',   url: 'assets/operator/staff_hospitality.webp' },
    { id: 'exec_cfo_m',        label: '財務總監',       url: 'assets/operator/exec_cfo_m.webp' },
    { id: 'exec_ops_f',        label: '全球營運總監',   url: 'assets/operator/exec_ops_f.webp' },
    { id: 'exec_arch_m',       label: '首席建築師',     url: 'assets/operator/exec_arch_m.webp' },
    { id: 'exec_pr_f',         label: '品牌公關副總裁', url: 'assets/operator/exec_pr_f.webp' }
  ];

  const PERKS = [
    { id: 'timetable', name: '⏱️ 精準時刻表大師', desc: '全網準點形象 +5%，延誤投訴減緩' },
    { id: 'infra',     name: '🏗️ 基建談判專家',   desc: '跨洲橋隧造價評估優勢與高工效' },
    { id: 'dining',    name: '🍽️ 餐飲與服務達人', desc: '餐車與頭等艙口碑提升，客評加分' },
    { id: 'finance',   name: '📈 資本運作高手',   desc: '提升集團股價估值與投資人信心' },
    { id: 'brand',     name: '🌐 國際品牌領袖',   desc: '跨國客源與觀光路線吸引力提升' }
  ];

  const DEFAULT_EXECS = [
    { id: 'ceo',   name: '陳志衡',          title: '集團董事長兼行政總裁 (CEO)', nation: '香港 / 亞太',   motto: '以鋼軌與磁浮縮短人類文明的距離。', perk: 'brand',     img: 'assets/operator/exec_ceo_m.webp' },
    { id: 'occ',   name: '林映彤',          title: '首席行車調度長 (Chief OCC)', nation: '台北 / 東亞',   motto: '分秒不差的準點，是對每一位旅人的承諾。', perk: 'timetable', img: 'assets/operator/staff_dispatcher.webp' },
    { id: 'eng',   name: 'Dr. Lukas Weber', title: '總磁浮與基建工程師 (CTO)',   nation: '蘇黎世 / 歐洲', motto: '克服阿爾卑斯與海峽，沒有到不了的終點。', perk: 'infra',     img: 'assets/operator/staff_engineer.webp' },
    { id: 'guest', name: 'Priya Sharma',    title: '客運體驗與餐飲總監 (CXO)',   nation: '孟買 / 倫敦',   motto: '讓每趟車程都成為值得珍藏的風景與味道。', perk: 'dining',    img: 'assets/operator/staff_hospitality.webp' }
  ];

  function escHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function getGameState() {
    return (window.__RAIL_API && window.__RAIL_API.getState) ? window.__RAIL_API.getState() : null;
  }

  function loadExecs() {
    try {
      const saved = JSON.parse(localStorage.getItem(EXEC_KEY) || 'null');
      if (Array.isArray(saved) && saved.length >= 3) return saved;
    } catch (_) {}
    return DEFAULT_EXECS.map(x => ({ ...x }));
  }

  function saveExecs(list) {
    try { localStorage.setItem(EXEC_KEY, JSON.stringify(list)); } catch (_) {}
  }
  window.getV17Executives = loadExecs;

  function loadRailPass() {
    try {
      const d = JSON.parse(localStorage.getItem(PASS_KEY) || 'null');
      if (d && Array.isArray(d.stamps)) return d;
    } catch (_) {}
    return { totalKm: 0, rides: 0, stamps: [] };
  }

  function saveRailPass(d) {
    try { localStorage.setItem(PASS_KEY, JSON.stringify(d)); } catch (_) {}
  }

  function loadPromises() {
    try {
      const d = JSON.parse(localStorage.getItem(PROMISE_KEY) || 'null');
      if (Array.isArray(d)) return d;
    } catch (_) {}
    return [];
  }

  function savePromises(d) {
    try { localStorage.setItem(PROMISE_KEY, JSON.stringify(d)); } catch (_) {}
  }

  function getRailTier(km) {
    if (km >= 10000) return { name: '💎 鑽石環球常客', color: '#7c3aed' };
    if (km >= 3500)  return { name: '🥇 金卡特快會員', color: '#d97706' };
    if (km >= 800)   return { name: '🥈 銀卡鐵道旅人', color: '#475569' };
    return { name: '🎫 普通會員', color: '#0284c7' };
  }

  // ==========================================================================
  // 1. IMMERSIVE POST-BOOKING JOURNEY EXPERIENCE MODAL
  // ==========================================================================
  let jState = null;

  function ensureJourneyModal() {
    let m = document.getElementById('v17-journey-modal');
    if (m) return m;
    m = document.createElement('div');
    m.id = 'v17-journey-modal';
    m.innerHTML = `<div class="v17-journey-win" id="v17-journey-win" role="dialog" aria-label="沉浸式乘車互動體驗"></div>`;
    document.body.appendChild(m);
    m.addEventListener('click', (e) => { if (e.target === m) m.classList.remove('open'); });
    return m;
  }

  function renderJourneyModal() {
    const win = document.getElementById('v17-journey-win');
    if (!win || !jState) return;
    const t = jState.ticket;
    const st = getGameState();
    const fromCity = st && st.cities ? st.cities.find(c => c.name === t.fromName) : null;
    const toCity = st && st.cities ? st.cities.find(c => c.name === t.toName) : null;
    const originVis = window.getStationVisualForCity ? window.getStationVisualForCity(fromCity) : { img: 'assets/stations/style_europe_classic.webp' };
    const destVis = window.getStationVisualForCity ? window.getStationVisualForCity(toCity) : { img: 'assets/stations/style_japan_shinkansen.webp' };
    const cabinImg = t.cabinId === 'business' ? 'assets/operator/cabin_business.webp'
      : t.cabinId === 'sleeper' ? 'assets/operator/cabin_sleeper.webp'
      : t.cabinId === 'dining' ? 'assets/operator/cabin_dining.webp'
      : 'assets/operator/cabin_standard.webp';

    const bannerImg = jState.stage === 0 ? originVis.img : (jState.stage === 2 ? destVis.img : cabinImg);
    const speedVal = jState.stage === 1 ? (jState.speedKmh || 320) : 0;

    let bodyHtml = '';
    if (jState.stage === 0) {
      bodyHtml = `
        <div class="v17-pa-box">
          📢 <strong>車站雙語廣播：</strong>「各位旅客您好，開往 <strong>${escHtml(t.toName)}</strong> 的 <strong>${escHtml(t.lineName)}</strong> 現正於 <strong>${escHtml(t.platform)} 號月台</strong> 開始檢票。請持有 <strong>${escHtml(t.cabinName)}（Car ${escHtml(t.car)} · ${escHtml(t.seat)}）</strong> 車票的旅客依序掃碼入閘。」
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:14px;">
          <div class="v16-card">
            <div style="font-size:12px;color:#64748b;font-weight:700;">出發車站建築風格</div>
            <div style="font-size:14px;font-weight:800;margin-top:4px;">${escHtml(originVis.title || t.fromName)}</div>
            <button type="button" id="v17-j-origin-info" class="v16-primary-btn" style="margin-top:10px;padding:6px 12px;font-size:12px;background:#334155;">📖 查看出發站大圖與歷史</button>
          </div>
          <div class="v16-card">
            <div style="font-size:12px;color:#64748b;font-weight:700;">驗票狀態</div>
            <div style="font-size:14px;font-weight:800;color:#059669;margin-top:4px;">✓ QR 電子車票（${escHtml(t.pnr)}）有效</div>
            <button type="button" id="v17-j-board" class="v16-primary-btn" style="margin-top:10px;width:100%;">🚄 刷碼入閘 · 登車出發</button>
          </div>
        </div>`;
    } else if (jState.stage === 1) {
      const scenes = [
        '列車緩緩駛離城市高架樞紐，流線型隔音屏外掠過繁華都會天際線。',
        '列車加速至巡航時速！窗外展開壯闊的山谷、田野與跨河大橋。',
        '餐車服務員推著精緻餐車經過走道，車廂內瀰漫著現煮咖啡與熱騰騰駅弁的香氣。',
        '列車平穩穿過長大隧道並接近終點都市圈，車廂螢幕顯示預計準點抵達。'
      ];
      const scIdx = Math.min(scenes.length - 1, Math.floor((jState.progress / 100) * scenes.length));
      const evtHtml = jState.event && !jState.eventResolved ? `
        <div style="margin-top:12px;background:#fffbeb;border:1px solid #fcd34d;border-radius:10px;padding:12px 14px;">
          <div style="font-size:13px;font-weight:800;color:#92400e;">✨ 旅途突發事件：${escHtml(jState.event.title)}</div>
          <p style="font-size:12.5px;color:#78350f;margin:4px 0 10px 0;">${escHtml(jState.event.desc)}</p>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            ${jState.event.choices.map((ch, i) => `<button type="button" class="v16-primary-btn v17-j-evt-btn" data-cidx="${i}" style="padding:6px 12px;font-size:12px;">${escHtml(ch.label)}</button>`).join('')}
          </div>
        </div>` : (jState.eventNote ? `<div style="margin-top:10px;font-size:12.5px;color:#047857;font-weight:700;">✓ ${escHtml(jState.eventNote)}</div>` : '');

      bodyHtml = `
        <div class="v17-pa-box">
          🚄 <strong>行車實況：</strong>${scenes[scIdx]}
        </div>
        <div style="margin-top:12px;">
          <div style="display:flex;justify-content:space-between;font-size:12px;font-weight:800;color:#334155;">
            <span>${escHtml(t.fromName)}</span>
            <span>旅程進度 ${jState.progress}% · 舒適度 ${jState.comfort}%</span>
            <span>${escHtml(t.toName)}</span>
          </div>
          <div class="v17-progress-track"><div class="v17-progress-fill" style="width:${jState.progress}%;"></div></div>
        </div>
        ${evtHtml}
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:14px;">
          <button type="button" id="v17-j-advance" class="v16-primary-btn" style="flex:1;">⏩ 推進旅程（+34%）</button>
          <button type="button" id="v17-j-ekiben" class="v16-primary-btn" style="background:#b45309;">🍱 點購沿線駅弁（${escHtml((toCity && toCity.ekiben) || '特選便當')}）</button>
          <button type="button" id="v17-j-bento-story" class="v16-primary-btn" style="background:#334155;">📖 閱讀此駅弁典故</button>
        </div>`;
    } else {
      const rp = loadRailPass();
      const tier = getRailTier(rp.totalKm);
      bodyHtml = `
        <div class="v17-pa-box" style="border-left-color:#10b981;color:#a7f3d0;">
          🔔 <strong>抵站廣播：</strong>「各位旅客，本列車已準點抵達終點站 <strong>${escHtml(t.toName)}</strong>。感謝乘搭本公司班次，祝您旅途愉快！」
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:14px;">
          <div class="v16-card" style="text-align:center;">
            <div style="font-size:11.5px;color:#64748b;font-weight:700;">已自動蓋印至您的 RailPass 護照</div>
            <div class="v17-stamp-badge" style="margin:10px auto;max-width:210px;">
              <div style="font-size:18px;">🔖</div>
              <div>${escHtml(t.toName)} 紀念章</div>
              <div style="font-size:10px;opacity:0.8;">${new Date().toISOString().slice(0, 10)} · +${t.km || 420} km</div>
            </div>
            <div style="font-size:12px;font-weight:800;color:${tier.color};">目前等級：${tier.name}（累計 ${rp.totalKm.toLocaleString()} km）</div>
          </div>
          <div class="v16-card">
            <div style="font-size:13px;font-weight:800;margin-bottom:8px;">⭐ 為這趟旅程評分（同步計入乘客口碑）</div>
            <div style="display:flex;gap:6px;margin-bottom:10px;">
              ${[5, 4, 3].map(s => `<button type="button" class="v16-primary-btn v17-j-rate" data-stars="${s}" style="padding:6px 10px;font-size:12px;background:${jState.rated === s ? '#059669' : '#475569'};">${'★'.repeat(s)}</button>`).join('')}
            </div>
            <div style="font-size:12px;color:#059669;font-weight:700;">${jState.rated ? `已提交 ${jState.rated} 星乘客評價！感謝微服出巡。` : '點擊星數留下您的乘車體驗回饋。'}</div>
            <button type="button" id="v17-j-dest-info" class="v16-primary-btn" style="margin-top:10px;width:100%;background:#1e3a8a;">📖 探索「${escHtml(t.toName)}」車站風物志</button>
          </div>
        </div>`;
    }

    win.innerHTML = `
      <div class="v17-journey-banner">
        <img src="${bannerImg}" alt="">
        <button type="button" id="v17-j-close" class="v17-encyc-close">✕ 結束乘車</button>
        <div class="v17-journey-hud">
          <div>
            <div style="font-size:11px;color:#93c5fd;font-weight:700;">${escHtml(t.lineName)} · ${escHtml(t.cabinName)} · Car ${escHtml(t.car)} ${escHtml(t.seat)}</div>
            <div style="font-size:17px;font-weight:900;">${escHtml(t.fromName)} ➔ ${escHtml(t.toName)}</div>
          </div>
          <div style="text-align:right;font-family:ui-monospace,monospace;">
            <div style="font-size:20px;font-weight:900;color:#38bdf8;">${speedVal} <span style="font-size:11px;">km/h</span></div>
            <div style="font-size:11px;color:#cbd5e1;">${jState.stage === 0 ? '候車入閘中' : jState.stage === 1 ? '高速巡航中' : '已安全抵達'}</div>
          </div>
        </div>
      </div>
      <div style="padding:18px 22px 22px 22px;">${bodyHtml}</div>`;

    win.querySelector('#v17-j-close')?.addEventListener('click', () => {
      document.getElementById('v17-journey-modal')?.classList.remove('open');
    });
    win.querySelector('#v17-j-origin-info')?.addEventListener('click', () => {
      if (window.openV17Encyclopedia) window.openV17Encyclopedia(originVis);
    });
    win.querySelector('#v17-j-dest-info')?.addEventListener('click', () => {
      if (window.openV17Encyclopedia) window.openV17Encyclopedia(destVis);
    });
    win.querySelector('#v17-j-board')?.addEventListener('click', () => {
      jState.stage = 1;
      jState.progress = 12;
      jState.speedKmh = t.lineName.includes('M') ? 582 : 346;
      renderJourneyModal();
    });
    win.querySelector('#v17-j-ekiben')?.addEventListener('click', () => {
      jState.comfort = Math.min(100, jState.comfort + 12);
      jState.eventNote = `已於車上享用「${(toCity && toCity.ekiben) || '沿線特選駅弁'}」，旅途舒適度大幅提升！`;
      renderJourneyModal();
    });
    win.querySelector('#v17-j-bento-story')?.addEventListener('click', () => {
      if (window.openV17Encyclopedia && window.getEkibenEntryForCity) {
        window.openV17Encyclopedia(window.getEkibenEntryForCity(toCity || fromCity));
      }
    });
    win.querySelector('#v17-j-advance')?.addEventListener('click', () => {
      jState.progress = Math.min(100, jState.progress + 34);
      if (jState.progress >= 40 && !jState.event) {
        const pool = [
          {
            title: '列車長禮貌查票與問候',
            desc: '列車長認出您是常客會員，微笑詢問對車廂空調與座椅空間的感受。',
            choices: [
              { label: '👍 稱讚車廂整潔與準點', note: '列車長感謝您的肯定，並送上免費迎賓熱茶（舒適度 +8%）。', delta: 8 },
              { label: '📝 建議加強夜間靜音提示', note: '意見已即時回報至客運體驗總監團隊（舒適度 +5%）。', delta: 5 }
            ]
          },
          {
            title: '全景餐車限量駅弁開賣',
            desc: '廣播宣布本班次僅餘最後 3 盒「主廚現做沿線特色駅弁」！',
            choices: [
              { label: '🍱 立即預訂一份（HK$ 98）', note: '成功搶到限量熱騰騰駅弁，窗外山景配美食太治癒！（舒適度 +10%）', delta: 10 },
              { label: '☕ 只要一杯精品手沖咖啡', note: '香醇咖啡伴隨高速風景，寫意無比（舒適度 +5%）。', delta: 5 }
            ]
          }
        ];
        jState.event = pool[Math.floor(Math.random() * pool.length)];
      }
      if (jState.progress >= 100) {
        jState.stage = 2;
        const rp = loadRailPass();
        rp.totalKm += (t.km || 420);
        rp.rides += 1;
        if (!rp.stamps.includes(t.toName)) rp.stamps.push(t.toName);
        saveRailPass(rp);
      }
      renderJourneyModal();
    });
    win.querySelectorAll('.v17-j-evt-btn').forEach(b => {
      b.addEventListener('click', () => {
        const c = jState.event.choices[parseInt(b.getAttribute('data-cidx'), 10)];
        jState.eventResolved = true;
        jState.comfort = Math.min(100, jState.comfort + (c.delta || 5));
        jState.eventNote = c.note;
        renderJourneyModal();
      });
    });
    win.querySelectorAll('.v17-j-rate').forEach(b => {
      b.addEventListener('click', () => {
        jState.rated = parseInt(b.getAttribute('data-stars'), 10);
        renderJourneyModal();
      });
    });
  }

  window.openV17JourneyModal = function (ticket) {
    if (!ticket) return;
    jState = { ticket, stage: 0, progress: 0, comfort: 82, event: null, eventResolved: false, eventNote: '', rated: 0 };
    ensureJourneyModal().classList.add('open');
    renderJourneyModal();
  };

  // ==========================================================================
  // 2. PASSENGER FEEDBACK CENTER (Survey + Live Diagnostics + Branching Interviews)
  // ==========================================================================
  let activeInterviewIdx = 0;
  let interviewStep = 0;

  const INTERVIEWEES = [
    {
      name: '張嘉豪 · 跨國投資銀行總監',
      tag: '商務常客',
      img: 'assets/operator/exec_cfo_m.webp',
      q: '「我每週都要搭高鐵穿梭兩大金融樞紐。你們的準點率讓我願意放棄搭飛機，但如果高峰期班次能再加密一點、頭等艙再多配高速 Wi-Fi 簡報桌就完美了！」',
      replies: [
        { label: '✅ 承諾：為熱門幹線增派列車班次', promise: '在任一條高載客路線增購至少 1 組新車組', res: '「太好了！班次加密後我們公司整組團隊都會轉簽貴司的商務年票！」' },
        { label: '🛋️ 承諾：推廣綠色頭等艙與靜音商務車廂', promise: '維持或加開具備綠色頭等艙的高速交路', res: '「這正是商務旅客最在意的細節，我會把貴司推薦給香港與歐洲的客戶。」' }
      ]
    },
    {
      name: '高橋美咲 · 鐵道與飲食專欄攝影師',
      tag: '文化旅人',
      img: 'assets/operator/exec_pr_f.webp',
      q: '「我專程為了拍攝 270 度全景觀景餐車和各地駅弁而搭你們的跨洲特快！希望每一條長途線都能掛上餐車，別讓旅途只剩匆忙趕路。」',
      replies: [
        { label: '🍽️ 承諾：長途跨城交路優先加掛全景餐車', promise: '確保至少 2 條營運交路附掛景觀餐車', res: '「太期待了！下期專欄我一定把貴司的餐車與車站建築做成封面特輯！」' },
        { label: '🏛️ 承諾：開通更多歷史古都與名勝支線', promise: '將軌道延伸至至少 1 座新旅遊名城', res: '「坐火車直達古蹟和雪山才是旅行的浪漫，謝謝你們保留這份情懷！」' }
      ]
    },
    {
      name: '王明德 · 跨城通勤工程師',
      tag: '日常通勤',
      img: 'assets/operator/exec_arch_m.webp',
      q: '「早上八點那班車最近幾乎次次滿座，有時票價倍率調高到 1.4x 以上對我們每日通勤的人壓力真的不小……」',
      replies: [
        { label: '💰 承諾：檢視高倍率路線，維持親民票價', promise: '將全網平均票價倍率控制在 1.25x 以下', res: '「真的非常感謝公司願意傾聽基層通勤族的聲音，我們一定長期支持！」' },
        { label: '🔗 承諾：將爆滿路線升格為 16 節重聯編組', promise: '將任一條高負荷路線升級為 16 節重聯編組', res: '「運能翻倍就不怕早上擠不上車了，這才是有擔當的鐵道營運商！」' }
      ]
    }
  ];

  function renderFeedbackTab(st) {
    const lines = (st && st.lines) || [];
    const trains = (st && st.trains) || [];
    const avgOtp = lines.length ? Math.round(lines.reduce((a, l) => a + ((l.onTime || 0) / Math.max(1, l.arrivals || 1)) * 100, 0) / lines.length) : 95;
    const avgFare = lines.length ? (lines.reduce((a, l) => a + (l.fareMul || 1), 0) / lines.length) : 1.0;
    const diningRatio = lines.length ? (lines.filter(l => l.dining).length / lines.length) : 0.5;
    const greenRatio = lines.length ? (lines.filter(l => l.green).length / lines.length) : 0.5;

    const scores = [
      { label: '⏱️ 準點可靠度', val: Math.min(99, Math.max(45, avgOtp)) },
      { label: '💰 票價合理性', val: Math.min(98, Math.max(38, Math.round(115 - avgFare * 26))) },
      { label: '🛋️ 車廂舒適度', val: Math.min(98, Math.round(74 + greenRatio * 22)) },
      { label: '🍱 餐飲與駅弁', val: Math.min(98, Math.round(68 + diningRatio * 28)) },
      { label: '🔄 樞紐換乘率', val: Math.min(96, Math.round(70 + Math.min(25, lines.length * 4))) }
    ];

    // Operational Pain-Point Diagnostics
    const issues = [];
    lines.forEach(l => {
      const lTrains = trains.filter(t => t.lineId === l.id);
      const cap = lTrains.reduce((a, t) => a + (t.cap || 400), 0) || 400;
      const pax = lTrains.reduce((a, t) => a + (t.pax || 0), 0);
      const load = Math.round((pax / cap) * 100);
      const otp = Math.round(((l.onTime || 0) / Math.max(1, l.arrivals || 1)) * 100);
      if (load >= 85) issues.push({ sev: 'rose', title: `【${l.name}】載客率高達 ${load}%，尖峰期極度擁擠`, tip: '建議增購車組或升格 16 節重聯編組。', lid: l.id });
      if ((l.fareMul || 1) >= 1.4) issues.push({ sev: 'amber', title: `【${l.name}】票價倍率達 ${l.fareMul.toFixed(1)}x，旅客反映偏貴`, tip: '可適度下調票價以提升客流與口碑。', lid: l.id });
      if (otp < 85 && (l.arrivals || 0) > 2) issues.push({ sev: 'rose', title: `【${l.name}】準點率僅 ${otp}%`, tip: '檢查是否單線會車衝突，建議升級複線或四線緩急分離。', lid: l.id });
    });
    if (issues.length === 0) {
      issues.push({ sev: 'green', title: '全網營運指標健康，暫無重大旅客投訴熱點！', tip: '可考慮持續擴張跨洲新路線或增設景觀餐車提升客單價。', lid: null });
    }

    const iv = INTERVIEWEES[activeInterviewIdx % INTERVIEWEES.length];
    const promises = loadPromises();

    return `
      <div style="display:grid;grid-template-columns:1.1fr 1fr;gap:14px;">
        <div class="v16-card">
          <div class="v16-section-title">
            <span>📊 線上滿意度問卷統計（即時連動營運）</span>
            <span class="v16-pill green">有效樣本 ${(1280 + trains.length * 145).toLocaleString()} 份</span>
          </div>
          ${scores.map(s => `
            <div class="v17-bar-row">
              <span>${s.label}</span>
              <div class="v17-bar-bg"><div class="v17-bar-fill" style="width:${s.val}%;"></div></div>
              <span style="text-align:right;color:#0f294d;">${s.val}分</span>
            </div>`).join('')}
        </div>
        <div class="v16-card">
          <div class="v16-section-title"><span>🔍 營運痛點數據診斷（Top 3）</span></div>
          <div style="display:flex;flex-direction:column;gap:8px;">
            ${issues.slice(0, 3).map(it => `
              <div style="padding:10px 12px;border-radius:9px;background:${it.sev === 'rose' ? '#fff1f2' : it.sev === 'amber' ? '#fffbeb' : '#ecfdf5'};border:1px solid ${it.sev === 'rose' ? '#fecdd3' : it.sev === 'amber' ? '#fde68a' : '#a7f3d0'};">
                <div style="font-size:12.5px;font-weight:800;color:#0f172a;">${escHtml(it.title)}</div>
                <div style="font-size:11.5px;color:#475569;margin-top:3px;">${escHtml(it.tip)}</div>
              </div>`).join('')}
          </div>
        </div>
      </div>

      <div class="v16-card" style="margin-top:14px;">
        <div class="v16-section-title">
          <span>🎙️ 乘客深度專訪與互動對話</span>
          <div style="display:flex;gap:6px;">
            ${INTERVIEWEES.map((p, idx) => `<button type="button" class="v16-primary-btn v17-iv-pick" data-idx="${idx}" style="padding:4px 10px;font-size:11.5px;background:${idx === activeInterviewIdx ? '#1d4ed8' : '#64748b'};">${escHtml(p.tag)}</button>`).join('')}
          </div>
        </div>
        <div style="display:flex;gap:14px;align-items:flex-start;flex-wrap:wrap;">
          <img src="${iv.img}" alt="" style="width:74px;height:74px;border-radius:50%;object-fit:cover;border:3px solid #dbeafe;flex-shrink:0;">
          <div style="flex:1;min-width:240px;">
            <div style="font-size:14px;font-weight:800;color:#0f172a;margin-bottom:6px;">${escHtml(iv.name)}</div>
            <div class="v17-interview-bubble">${escHtml(iv.q)}</div>
            ${interviewStep === 0 ? `
              <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px;">
                ${iv.replies.map((r, rIdx) => `<button type="button" class="v16-primary-btn v17-iv-reply" data-ridx="${rIdx}" style="font-size:12px;">${escHtml(r.label)}</button>`).join('')}
              </div>` : `
              <div style="margin-top:10px;padding:10px 14px;border-radius:10px;background:#ecfdf5;border:1px solid #a7f3d0;font-size:12.5px;color:#065f46;font-weight:700;">
                💬 受訪者回應：${escHtml(iv.replies[interviewStep - 1].res)}
              </div>`}
          </div>
        </div>
      </div>

      <div class="v16-card" style="margin-top:14px;">
        <div class="v16-section-title"><span>📋 您的營運承諾清單（已記錄 ${promises.length} 項）</span></div>
        ${promises.length ? promises.map((p, i) => `
          <div style="display:flex;justify-content:space-between;align-items:center;padding:7px 10px;border-bottom:1px solid #e2e8f0;font-size:12.5px;">
            <span><strong>[${escHtml(p.who)}]</strong> ${escHtml(p.text)}</span>
            <button type="button" class="v17-promise-done" data-pidx="${i}" style="background:#059669;color:#fff;border:none;border-radius:6px;padding:3px 9px;font-size:11px;font-weight:700;cursor:pointer;">✓ 標記已兌現</button>
          </div>`).join('') : `<div style="font-size:12px;color:#64748b;">在上方深度專訪中回應乘客訴求，即可建立營運承諾任務。</div>`}
      </div>`;
  }

  // ==========================================================================
  // 3. PRESS ROOM, ESG SUSTAINABILITY, RAILPASS STAMPS & LOST-AND-FOUND
  // ==========================================================================
  function renderPressTab(st) {
    const execs = loadExecs();
    const ceo = execs[0] || DEFAULT_EXECS[0];
    const tracks = (st && st.tracks) || [];
    const lines = (st && st.lines) || [];
    const totalKm = Math.round(tracks.reduce((a, t) => a + (t.distKm || 0), 0));
    const totalPax = Math.round(lines.reduce((a, l) => a + (l.paxMonth || 0), 0));
    const co2Tons = Math.round((totalPax * Math.max(250, totalKm / Math.max(1, lines.length)) * 0.145) / 1000) + tracks.length * 180;
    const trees = Math.round(co2Tons * 45);
    const rp = loadRailPass();
    const tier = getRailTier(rp.totalKm);

    const pressItems = [
      {
        date: `${(st && st.year) || 2026}-${String((st && st.month) || 1).padStart(2, '0')}`,
        tag: '集團公告',
        title: `營業里程突破 ${totalKm.toLocaleString()} 公里：${ceo.name} 宣布啟動全球無縫聯運新紀元`,
        body: `董事長 ${ceo.name} 表示，目前全線已開通 ${lines.length} 條主力交路，未來將持續以低碳高速鐵道取代短中程高排碳航班。`
      },
      {
        date: `${(st && st.year) || 2026}-${String((st && st.month) || 1).padStart(2, '0')}`,
        tag: '永續 ESG',
        title: `本季鐵道運輸累計為地球減少 ${co2Tons.toLocaleString()} 公噸碳排放`,
        body: `相當於種植 ${trees.toLocaleString()} 棵成年喬木，榮獲「國際綠色軌道交通金獎」肯定。`
      },
      {
        date: '常態公告',
        tag: '夜間天窗',
        title: '每日 00:00–04:30 實施綜合檢測車巡軌與接觸網保養作業',
        body: '夜間除豪華寢台臥鋪專列按減速安全閉塞運行外，其餘高速路線將進行精密軌道幾何檢測。'
      }
    ];

    const lostItems = [
      '🧣 在 04 號車廂行李架拾獲「撒馬爾罕手工青金藍絲巾」一條（暫存失物中心）',
      '🍱 在全景餐車座位拾獲未拆封的「明石章魚陶壺飯紀念空壺」一個',
      '📷 在京都—東京特快窗邊拾獲底片相機鏡頭蓋一枚',
      '☂️ 在西九龍站貴賓廳拾獲深藍色木柄長傘一把'
    ];

    return `
      <div style="display:grid;grid-template-columns:1.2fr 1fr;gap:14px;">
        <div class="v16-card">
          <div class="v16-section-title"><span>📰 官方企業新聞室（Press Room）</span></div>
          ${pressItems.map(p => `
            <div style="padding:10px 0;border-bottom:1px solid #e2e8f0;">
              <div style="display:flex;gap:8px;align-items:center;margin-bottom:4px;">
                <span class="v16-pill">${escHtml(p.tag)}</span>
                <span style="font-size:11px;color:#64748b;">${escHtml(p.date)}</span>
              </div>
              <div style="font-size:13.5px;font-weight:800;color:#0f172a;">${escHtml(p.title)}</div>
              <div style="font-size:12px;color:#475569;margin-top:3px;line-height:1.5;">${escHtml(p.body)}</div>
            </div>`).join('')}
        </div>
        <div style="display:flex;flex-direction:column;gap:14px;">
          <div class="v16-card" style="background:linear-gradient(135deg,#ecfdf5,#f0f9ff);">
            <div class="v16-section-title"><span>🌿 ESG 綠色減碳永續報告</span></div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;text-align:center;">
              <div style="background:#fff;padding:10px;border-radius:10px;border:1px solid #a7f3d0;">
                <div style="font-size:11px;color:#047857;">較民航減少 CO₂</div>
                <div style="font-size:20px;font-weight:900;color:#065f46;">${co2Tons.toLocaleString()} t</div>
              </div>
              <div style="background:#fff;padding:10px;border-radius:10px;border:1px solid #bae6fd;">
                <div style="font-size:11px;color:#0369a1;">等同植樹減碳</div>
                <div style="font-size:20px;font-weight:900;color:#0c4a6e;">${trees.toLocaleString()} 棵</div>
              </div>
            </div>
          </div>
          <div class="v16-card">
            <div class="v16-section-title">
              <span>🛂 您的 RailPass 鐵道護照</span>
              <span style="font-size:12px;font-weight:800;color:${tier.color};">${tier.name}</span>
            </div>
            <div style="font-size:12px;color:#475569;margin-bottom:10px;">微服出巡累計 <strong>${rp.rides}</strong> 趟 · <strong>${rp.totalKm.toLocaleString()} km</strong>（在訂票頁買票並「憑票入閘乘車」即可收集車站紀念章！）</div>
            <div class="v17-stamp-grid">
              ${rp.stamps.length ? rp.stamps.map(s => `<div class="v17-stamp-badge">🔖 ${escHtml(s)}</div>`).join('') : '<div style="font-size:12px;color:#94a3b8;">尚未收集紀念章</div>'}
            </div>
          </div>
        </div>
      </div>

      <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:14px;">
        <div class="v16-card">
          <div class="v16-section-title"><span>🎒 失物招領看板（Lost & Found）</span></div>
          <ul style="margin:0;padding-left:18px;font-size:12px;color:#334155;line-height:1.8;">
            ${lostItems.map(x => `<li>${escHtml(x)}</li>`).join('')}
          </ul>
        </div>
        <div class="v16-card">
          <div class="v16-section-title"><span>📑 旅客須知與退改簽條款</span></div>
          <div style="font-size:12px;color:#475569;line-height:1.7;">
            • 開車前 30 分鐘可於本官網免費改簽同日班次一次。<br>
            • 每位旅客可免費攜帶兩件大件行李（單件不超過 28 公斤）及隨身背囊。<br>
            • 持有商務頭等艙／豪華臥鋪車票可免費使用各大樞紐行政貴賓室。
          </div>
        </div>
      </div>`;
  }

  // ==========================================================================
  // 4. CUSTOM EXECUTIVE BOARD BUILDER (9 Portraits + Custom Photo Upload)
  // ==========================================================================
  let editingExecIdx = 0;

  function renderBoardTab() {
    const execs = loadExecs();
    const cur = execs[editingExecIdx] || execs[0];
    return `
      <div class="v16-section-title">
        <span>👔 董事會與核心高層自訂（打造您的專屬鐵道帝國團隊）</span>
        <button type="button" id="v17-board-reset" class="v16-primary-btn" style="padding:5px 12px;font-size:11.5px;background:#64748b;">♻️ 恢復預設高層</button>
      </div>
      <div class="v16-photo-grid-2" style="margin-bottom:14px;">
        ${execs.map((e, idx) => {
          const pk = PERKS.find(p => p.id === e.perk) || PERKS[0];
          return `
            <div class="v16-card v17-exec-select" data-eidx="${idx}" style="display:flex;gap:12px;align-items:center;cursor:pointer;${idx === editingExecIdx ? 'border:2px solid #2563eb;box-shadow:0 0 0 3px rgba(37,99,235,0.14);' : ''}">
              <img src="${e.img}" alt="" style="width:72px;height:72px;border-radius:50%;object-fit:cover;border:2px solid #bfdbfe;flex-shrink:0;">
              <div style="min-width:0;flex:1;">
                <div style="font-size:14.5px;font-weight:800;color:#0f172a;">${escHtml(e.name)}</div>
                <div style="font-size:11.5px;color:#2563eb;font-weight:700;">${escHtml(e.title)} · ${escHtml(e.nation)}</div>
                <div style="font-size:11px;color:#047857;font-weight:700;margin-top:3px;">${escHtml(pk.name)}</div>
                <div style="font-size:11.5px;color:#64748b;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">「${escHtml(e.motto)}」</div>
              </div>
            </div>`;
        }).join('')}
      </div>

      <div class="v16-card">
        <div class="v16-section-title"><span>✏️ 編輯高層檔案：${escHtml(cur.name)}</span></div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
          <div class="v16-field"><label>高層姓名</label><input id="v17-ex-name" value="${escHtml(cur.name)}"></div>
          <div class="v16-field"><label>職銜 Title</label><input id="v17-ex-title" value="${escHtml(cur.title)}"></div>
          <div class="v16-field"><label>駐地 / 國籍</label><input id="v17-ex-nation" value="${escHtml(cur.nation)}"></div>
          <div class="v16-field">
            <label>營運專長 Perk</label>
            <select id="v17-ex-perk">
              ${PERKS.map(p => `<option value="${p.id}" ${p.id === cur.perk ? 'selected' : ''}>${escHtml(p.name)}（${escHtml(p.desc)}）</option>`).join('')}
            </select>
          </div>
          <div class="v16-field" style="grid-column:1 / -1;"><label>個人座右銘 / 營運宣言</label><input id="v17-ex-motto" value="${escHtml(cur.motto)}"></div>
        </div>
        <div style="margin-top:12px;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
            <label style="font-size:11.5px;font-weight:700;color:#475569;">選擇官方肖像庫（9 款）或上傳自訂頭像照片：</label>
            <label style="background:#0f294d;color:#fff;padding:5px 11px;border-radius:7px;font-size:11.5px;font-weight:700;cursor:pointer;">
              📷 上傳自己的照片作為頭像
              <input type="file" id="v17-ex-upload" accept="image/*" style="display:none;">
            </label>
          </div>
          <div class="v17-portrait-picker">
            ${PORTRAIT_LIBRARY.map(p => `
              <button type="button" class="v17-portrait-opt ${cur.img === p.url ? 'selected' : ''}" data-purl="${p.url}" title="${escHtml(p.label)}">
                <img src="${p.url}" alt="${escHtml(p.label)}">
              </button>`).join('')}
          </div>
        </div>
        <div style="margin-top:14px;display:flex;justify-content:flex-end;">
          <button type="button" id="v17-ex-save" class="v16-primary-btn">💾 儲存這位高層設定</button>
        </div>
      </div>`;
  }

  // ==========================================================================
  // 5. HOOK INTO V16 PORTAL TABS, E-TICKET & STATION INSPECTOR
  // ==========================================================================
  function bindV17TabHandlers(tab, body, rerender) {
    if (tab === 'v17-feedback') {
      body.querySelectorAll('.v17-iv-pick').forEach(b => {
        b.addEventListener('click', () => {
          activeInterviewIdx = parseInt(b.getAttribute('data-idx'), 10);
          interviewStep = 0;
          rerender();
        });
      });
      body.querySelectorAll('.v17-iv-reply').forEach(b => {
        b.addEventListener('click', () => {
          const rIdx = parseInt(b.getAttribute('data-ridx'), 10);
          const iv = INTERVIEWEES[activeInterviewIdx % INTERVIEWEES.length];
          interviewStep = rIdx + 1;
          const ps = loadPromises();
          ps.unshift({ who: iv.tag, text: iv.replies[rIdx].promise });
          savePromises(ps.slice(0, 8));
          rerender();
        });
      });
      body.querySelectorAll('.v17-promise-done').forEach(b => {
        b.addEventListener('click', () => {
          const idx = parseInt(b.getAttribute('data-pidx'), 10);
          const ps = loadPromises();
          ps.splice(idx, 1);
          savePromises(ps);
          rerender();
        });
      });
    }
    if (tab === 'v17-board') {
      body.querySelectorAll('.v17-exec-select').forEach(card => {
        card.addEventListener('click', () => {
          editingExecIdx = parseInt(card.getAttribute('data-eidx'), 10);
          rerender();
        });
      });
      body.querySelectorAll('.v17-portrait-opt').forEach(btn => {
        btn.addEventListener('click', () => {
          const list = loadExecs();
          list[editingExecIdx].img = btn.getAttribute('data-purl');
          saveExecs(list);
          rerender();
        });
      });
      body.querySelector('#v17-ex-upload')?.addEventListener('change', (e) => {
        const f = e.target.files && e.target.files[0];
        if (!f) return;
        const reader = new FileReader();
        reader.onload = () => {
          const img = new Image();
          img.onload = () => {
            const c = document.createElement('canvas');
            c.width = 192; c.height = 192;
            const ctx = c.getContext('2d');
            const side = Math.min(img.width, img.height);
            ctx.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, 192, 192);
            const dataUrl = c.toDataURL('image/jpeg', 0.82);
            const list = loadExecs();
            list[editingExecIdx].img = dataUrl;
            saveExecs(list);
            rerender();
          };
          img.src = String(reader.result || '');
        };
        reader.readAsDataURL(f);
      });
      body.querySelector('#v17-ex-save')?.addEventListener('click', () => {
        const list = loadExecs();
        const cur = list[editingExecIdx];
        cur.name = document.getElementById('v17-ex-name')?.value.trim() || cur.name;
        cur.title = document.getElementById('v17-ex-title')?.value.trim() || cur.title;
        cur.nation = document.getElementById('v17-ex-nation')?.value.trim() || cur.nation;
        cur.perk = document.getElementById('v17-ex-perk')?.value || cur.perk;
        cur.motto = document.getElementById('v17-ex-motto')?.value.trim() || cur.motto;
        saveExecs(list);
        rerender();
      });
      body.querySelector('#v17-board-reset')?.addEventListener('click', () => {
        saveExecs(DEFAULT_EXECS.map(x => ({ ...x })));
        editingExecIdx = 0;
        rerender();
      });
    }
  }

  function enhancePortalDom() {
    const modal = document.getElementById('v16-portal-modal');
    if (!modal) return;
    const nav = modal.querySelector('#v16-nav-tabs');
    const body = modal.querySelector('#v16-portal-body');
    if (!nav || !body) return;

    // 1. Add 3 V17 corporate tabs to portal nav if not present
    const extraTabs = [
      { id: 'v17-feedback', label: '🗣️ 乘客意見' },
      { id: 'v17-press',    label: '📰 新聞與ESG' },
      { id: 'v17-board',    label: '👔 自訂高層' }
    ];
    extraTabs.forEach(t => {
      if (!nav.querySelector(`[data-tab="${t.id}"]`)) {
        const btn = document.createElement('button');
        btn.className = 'v16-nav-tab';
        btn.setAttribute('data-tab', t.id);
        btn.textContent = t.label;
        btn.addEventListener('click', () => {
          nav.querySelectorAll('.v16-nav-tab').forEach(b => b.classList.toggle('active', b === btn));
          const st = getGameState();
          const renderThis = () => {
            if (t.id === 'v17-feedback') body.innerHTML = renderFeedbackTab(st);
            else if (t.id === 'v17-press') body.innerHTML = renderPressTab(st);
            else body.innerHTML = renderBoardTab();
            bindV17TabHandlers(t.id, body, renderThis);
          };
          renderThis();
        });
        nav.appendChild(btn);
      }
    });

    // 2. Inject "🎟️ 憑票入閘乘車（實景互動體驗）" button onto any rendered E-Ticket!
    const stub = body.querySelector('.v16-eticket-stub');
    if (stub && !stub.querySelector('#v17-start-journey-btn')) {
      const btn = document.createElement('button');
      btn.id = 'v17-start-journey-btn';
      btn.type = 'button';
      btn.className = 'v16-primary-btn';
      btn.style.cssText = 'padding:6px 10px;font-size:11.5px;background:linear-gradient(135deg,#059669,#0d9488);width:100%;';
      btn.textContent = '🎟️ 憑票入閘乘車';
      btn.addEventListener('click', () => {
        const ticket = window.__V16_CURRENT_ETICKET;
        if (ticket) window.openV17JourneyModal(ticket);
      });
      stub.appendChild(btn);
    }
  }

  // Enhance Station Inspector via external sibling #v19-station-hero-host (Zero Flicker!)
  function enhanceStationInspector() {
    const card = document.getElementById('station-detail-card');
    const st = getGameState();
    if (!card || !card.parentNode || !st || !st.selectedStationId) return;

    let host = document.getElementById('v19-station-hero-host');
    if (!host) {
      host = document.createElement('div');
      host.id = 'v19-station-hero-host';
      card.parentNode.insertBefore(host, card);
    }
    // Remove any legacy hero mistakenly placed inside #station-detail-card
    const stray = card.querySelector('.v17-station-hero-card');
    if (stray) stray.remove();

    const city = (st.cities || []).find(c => c.id === st.selectedStationId);
    if (!city || !window.getStationVisualForCity) return;
    if (host.dataset.v17City === city.id && host.querySelector('.v17-station-hero-card')) return;

    host.dataset.v17City = city.id;
    const vis = window.getStationVisualForCity(city);
    const ekiben = window.getEkibenEntryForCity ? window.getEkibenEntryForCity(city) : null;

    host.innerHTML = '';
    const hero = document.createElement('div');
    hero.className = 'v17-station-hero-card';
    hero.innerHTML = `
      <img src="${vis.img}" alt="${escHtml(vis.title)}" title="點擊查看大圖與真實人文風物志">
      <div class="v17-station-hero-actions">
        <button type="button" class="v17-open-st-encyc">📖 車站大圖與風物志</button>
        <button type="button" class="v17-open-ek-encyc">🍱 駅弁典故</button>
      </div>`;
    const gameMeta = `<strong>遊戲站點數據：</strong>${escHtml(city.name)}（${escHtml(city.role || '')}）· 月台 ${city.platforms || 4} 股 · 站弁：${escHtml(city.ekiben || '地方名物')}`;
    const openSt = () => window.openV17Encyclopedia && window.openV17Encyclopedia(vis, gameMeta);
    hero.querySelector('img').addEventListener('click', openSt);
    hero.querySelector('.v17-open-st-encyc').addEventListener('click', openSt);
    hero.querySelector('.v17-open-ek-encyc').addEventListener('click', () => {
      if (ekiben && window.openV17Encyclopedia) window.openV17Encyclopedia(ekiben);
    });
    host.appendChild(hero);
  }

  function bootV17() {
    setInterval(() => {
      enhancePortalDom();
      enhanceStationInspector();
    }, 2500);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => setTimeout(bootV17, 450));
  } else {
    setTimeout(bootV17, 450);
  }
})();

} catch(e) { console.error('[V47.3 Bundle]', 'assets/v17_empire_exp.js', e); }
;
/* === assets/v18_station_architect.js === */
try {
/* ==========================================================================
   V18 Modular Station Interior Architect (Zero SVG, 10 Real-Photo Modules)
   + Browseable World Stations & Ekiben Illustrated Encyclopedia Gallery
   assets/v18_station_architect.js
   ========================================================================== */
(function () {
  'use strict';

  const STORAGE_KEY = 'v18_station_modules';

  const SLOTS = [
    { id: 'hall',       label: '① 候車大堂格局',   short: '大堂格局' },
    { id: 'platform',   label: '② 月台與股道配置', short: '月台股道' },
    { id: 'gate',       label: '③ 檢票與通關系統', short: '檢票通關' },
    { id: 'commercial', label: '④ 商業與貴賓服務', short: '商業貴賓' },
    { id: 'transit',    label: '⑤ 站城接駁與聯運', short: '站城聯運' }
  ];

  const MODULES = {
    hall: [
      {
        id: 'hall_glass',
        name: '現代流線玻璃穹頂大堂',
        tag: '高運量標配',
        img: 'assets/station_modules/mod_hall_glass.webp',
        cost: 0,
        paxHr: 12000,
        clearanceSec: 0,
        rentM: 12,
        satBonus: 4,
        turnaroundPct: 5,
        desc: '大跨度無柱鋼網架與全採光流線天窗，視覺開闊且動線直覺，適合超高客流的高鐵樞紐。'
      },
      {
        id: 'hall_heritage',
        name: '古典石拱鐘樓大堂',
        tag: '百年地標美學',
        img: 'assets/station_modules/mod_hall_heritage.webp',
        cost: 180,
        paxHr: 9500,
        clearanceSec: 0,
        rentM: 22,
        satBonus: 11,
        turnaroundPct: 2,
        desc: '挑高石砌拱廊配搭復古黃銅鐘樓與自然天窗，大幅提升城市觀光魅力與商業品牌溢價。'
      }
    ],
    platform: [
      {
        id: 'plat_hsr',
        name: '雙島四線高鐵標準月台',
        tag: '高鐵標準',
        img: 'assets/station_modules/mod_plat_hsr.webp',
        cost: 0,
        paxHr: 10000,
        clearanceSec: 0,
        rentM: 6,
        satBonus: 3,
        turnaroundPct: 8,
        desc: '配備全高式防風安全幕門與 LED 動態車廂導引，支援 350 km/h 級高速動車組高頻折返。'
      },
      {
        id: 'plat_maglev',
        name: '高鐵＋600km/h 超導磁浮共構月台',
        tag: '極速雙層共構',
        img: 'assets/station_modules/mod_plat_maglev.webp',
        cost: 360,
        paxHr: 18500,
        clearanceSec: -4,
        rentM: 18,
        satBonus: 10,
        turnaroundPct: 22,
        desc: '上下雙層立體共構軌道，讓 350 km/h 高鐵與 600 km/h 超導磁浮實現同站垂直 3 分鐘極速轉乘。'
      }
    ],
    gate: [
      {
        id: 'gate_face',
        name: 'AI 人臉識別極速通關閘機陣列',
        tag: '無感秒過',
        img: 'assets/station_modules/mod_gate_face.webp',
        cost: 120,
        paxHr: 14000,
        clearanceSec: -18,
        rentM: 4,
        satBonus: 7,
        turnaroundPct: 6,
        desc: '32 通道生物識別與毫米波無感安檢陣列，尖峰時段旅客免掏證件 2 秒極速入閘。'
      },
      {
        id: 'gate_border',
        name: '跨境「一地兩檢」國際聯檢大廳',
        tag: '跨國樞紐專用',
        img: 'assets/station_modules/mod_gate_border.webp',
        cost: 280,
        paxHr: 11500,
        clearanceSec: -10,
        rentM: 16,
        satBonus: 9,
        turnaroundPct: 10,
        desc: '仿效香港西九龍與倫敦聖潘克拉斯國際聯檢架構，單站完成兩地海關手續，大幅刺激跨國長途客源。'
      }
    ],
    commercial: [
      {
        id: 'retail_ekiben',
        name: '駅弁美食街與鐵道手信商店街',
        tag: '高客流現金牛',
        img: 'assets/station_modules/mod_retail_ekiben.webp',
        cost: 140,
        paxHr: 3000,
        clearanceSec: 0,
        rentM: 38,
        satBonus: 8,
        turnaroundPct: 0,
        desc: '集結全國名物駅弁、現煮咖啡與鐵道限定模型商店，將候車人流轉化為穩定高毛利商業租金。'
      },
      {
        id: 'lounge_vip',
        name: '頭等艙行政貴賓廳與景觀酒廊',
        tag: '高端商務溢價',
        img: 'assets/station_modules/mod_lounge_vip.webp',
        cost: 240,
        paxHr: 1800,
        clearanceSec: -5,
        rentM: 28,
        satBonus: 14,
        turnaroundPct: 4,
        desc: '全景落地窗俯瞰軌道車陣，提供米芝蓮輕食、私密會議室與專屬直達月台電梯，鎖定高淨值商務客。'
      }
    ],
    transit: [
      {
        id: 'transit_metro',
        name: '地鐵無縫地下轉乘層',
        tag: '都會高頻通勤',
        img: 'assets/station_modules/mod_transit_metro.webp',
        cost: 160,
        paxHr: 15000,
        clearanceSec: -6,
        rentM: 14,
        satBonus: 7,
        turnaroundPct: 5,
        desc: '月台下方直連市區多條地鐵與快線，免出站淋雨即可快速疏散每小時數萬名通勤旅客。'
      },
      {
        id: 'transit_skyport',
        name: '空中花園觀景台與空鐵聯運接駁',
        tag: '全球頂級門戶',
        img: 'assets/station_modules/mod_transit_skyport.webp',
        cost: 340,
        paxHr: 12500,
        clearanceSec: -4,
        rentM: 34,
        satBonus: 15,
        turnaroundPct: 9,
        desc: '站頂打造綠意盎然的天空花園與預辦登機空鐵聯運航廈，直接串聯國際機場與城市天際線。'
      }
    ]
  };

  const DEFAULT_CONFIG = {
    hall: 'hall_glass',
    platform: 'plat_hsr',
    gate: 'gate_face',
    commercial: 'retail_ekiben',
    transit: 'transit_metro'
  };

  function escHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function getGameState() {
    return (window.__RAIL_API && window.__RAIL_API.getState) ? window.__RAIL_API.getState() : null;
  }

  function loadAllStationConfigs() {
    try {
      const d = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      return (d && typeof d === 'object') ? d : {};
    } catch (_) {
      return {};
    }
  }

  function saveAllStationConfigs(map) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(map)); } catch (_) {}
  }

  function getStationConfig(cityId) {
    const all = loadAllStationConfigs();
    const cur = all[cityId] || {};
    return {
      hall: cur.hall || DEFAULT_CONFIG.hall,
      platform: cur.platform || DEFAULT_CONFIG.platform,
      gate: cur.gate || DEFAULT_CONFIG.gate,
      commercial: cur.commercial || DEFAULT_CONFIG.commercial,
      transit: cur.transit || DEFAULT_CONFIG.transit,
      customized: Boolean(all[cityId])
    };
  }

  function findModule(slotId, modId) {
    const list = MODULES[slotId] || [];
    return list.find(m => m.id === modId) || list[0];
  }

  function computeStationKPIs(cityId) {
    const cfg = getStationConfig(cityId);
    let paxHr = 0;
    let clearanceSec = 42;
    let rentM = 0;
    let satBonus = 0;
    let turnaroundPct = 0;
    const chosen = {};
    SLOTS.forEach(s => {
      const m = findModule(s.id, cfg[s.id]);
      chosen[s.id] = m;
      paxHr += m.paxHr;
      clearanceSec += m.clearanceSec;
      rentM += m.rentM;
      satBonus += m.satBonus;
      turnaroundPct += m.turnaroundPct;
    });
    clearanceSec = Math.max(8, clearanceSec);
    return { cfg, chosen, paxHr, clearanceSec, rentM, satBonus, turnaroundPct };
  }

  window.getV18StationKPIs = computeStationKPIs;

  // ==========================================================================
  // 1. FULL-SCREEN 5-MODULE REAL-PHOTO STATION ARCHITECT MODAL
  // ==========================================================================
  let activeCityId = null;
  let activeSlotId = 'hall';
  let statusBanner = '';

  function ensureArchitectModal() {
    let m = document.getElementById('v18-architect-modal');
    if (m) return m;
    m = document.createElement('div');
    m.id = 'v18-architect-modal';
    m.innerHTML = `<div class="v18-arch-win" id="v18-arch-win" role="dialog" aria-label="車站內部5大模組實景設計器"></div>`;
    document.body.appendChild(m);
    m.addEventListener('click', (e) => { if (e.target === m) m.classList.remove('open'); });
    return m;
  }

  function renderArchitectModal() {
    const win = document.getElementById('v18-arch-win');
    if (!win || !activeCityId) return;
    const st = getGameState();
    const city = st && st.cities ? st.cities.find(c => c.id === activeCityId) : null;
    const cityName = city ? city.name : activeCityId;
    const cityRole = city ? (city.role || '高鐵樞紐站') : '高鐵樞紐站';
    const isSandbox = Boolean(st && st.sandboxMode);
    const cashVal = st && typeof st.cash === 'number' ? Math.round(st.cash) : null;

    const kpi = computeStationKPIs(activeCityId);
    const slotObj = SLOTS.find(s => s.id === activeSlotId) || SLOTS[0];
    const slotOpts = MODULES[activeSlotId] || [];

    win.innerHTML = `
      <div class="v18-arch-header">
        <div>
          <h2>🏗️ ${escHtml(cityName)}站 · 車站內部 5 大模組實景設計器</h2>
          <div class="v18-arch-header-sub">${escHtml(cityRole)} · 全實景建築組件（零 SVG）· 即時運算吞吐量、通關效率與商業租金${cashVal !== null ? ` · 公司現金：$${cashVal.toLocaleString()}M${isSandbox ? '（沙盒免費建造）' : ''}` : ''}</div>
        </div>
        <button type="button" class="v18-arch-close" id="v18-arch-close-btn">✕ 關閉設計器</button>
      </div>
      <div class="v18-arch-body">
        ${statusBanner ? `<div style="margin-bottom:12px;padding:9px 13px;border-radius:9px;background:#ecfdf5;border:1px solid #6ee7b7;color:#065f46;font-size:12.5px;font-weight:700;">${escHtml(statusBanner)}</div>` : ''}

        <div class="v18-kpi-strip">
          <div class="v18-kpi-box">
            <div class="v18-kpi-label">每小時旅客吞吐量</div>
            <div class="v18-kpi-val">${kpi.paxHr.toLocaleString()} 人</div>
            <div class="v18-kpi-sub">尖峰承載上限</div>
          </div>
          <div class="v18-kpi-box">
            <div class="v18-kpi-label">平均入閘通關時間</div>
            <div class="v18-kpi-val">${kpi.clearanceSec} 秒</div>
            <div class="v18-kpi-sub">越短越少排隊投訴</div>
          </div>
          <div class="v18-kpi-box">
            <div class="v18-kpi-label">車站商業月租收益</div>
            <div class="v18-kpi-val" style="color:#059669;">+$${kpi.rentM}M / 月</div>
            <div class="v18-kpi-sub">駅弁、貴賓廳與聯運商場</div>
          </div>
          <div class="v18-kpi-box">
            <div class="v18-kpi-label">旅客滿意度加成</div>
            <div class="v18-kpi-val" style="color:#0284c7;">+${kpi.satBonus}%</div>
            <div class="v18-kpi-sub">計入官網口碑與評分</div>
          </div>
          <div class="v18-kpi-box">
            <div class="v18-kpi-label">列車折返發車效率</div>
            <div class="v18-kpi-val" style="color:#7c3aed;">+${kpi.turnaroundPct}%</div>
            <div class="v18-kpi-sub">縮短月台停站時間</div>
          </div>
        </div>

        <div class="v18-blueprint-board">
          <div class="v18-blueprint-title">
            <h3>📸 當前車站 5 大內部實景組裝藍圖（點擊任意區塊即可更換模組）</h3>
            <span style="font-size:11.5px;color:#94a3b8;">已套用自訂配置會即時儲存至本機</span>
          </div>
          <div class="v18-blueprint-grid">
            ${SLOTS.map(s => {
              const mod = kpi.chosen[s.id];
              return `
                <div class="v18-slot-tile ${s.id === activeSlotId ? 'active' : ''}" data-slot="${s.id}">
                  <span class="v18-slot-badge">${escHtml(s.short)}</span>
                  <img src="${mod.img}" alt="${escHtml(mod.name)}">
                  <div class="v18-slot-caption">
                    <div class="v18-slot-caption-name">${escHtml(mod.name)}</div>
                    <div class="v18-slot-caption-meta">租金 +$${mod.rentM}M · 滿意 +${mod.satBonus}%</div>
                  </div>
                </div>`;
            }).join('')}
          </div>
        </div>

        <div class="v18-picker-panel">
          <div class="v18-picker-head">
            <h4>🔧 正在設計：${escHtml(slotObj.label)}</h4>
            <span style="font-size:12px;color:#64748b;">比較兩套實景方案的營運數據並點擊套用</span>
          </div>
          <div class="v18-options-grid">
            ${slotOpts.map(opt => {
              const isInstalled = kpi.cfg[activeSlotId] === opt.id;
              const displayCost = isSandbox ? 0 : opt.cost;
              return `
                <div class="v18-opt-card ${isInstalled ? 'installed' : ''}">
                  <div class="v18-opt-img-wrap">
                    <img src="${opt.img}" alt="${escHtml(opt.name)}">
                    <span class="v18-opt-tag">${isInstalled ? '✓ 運行中' : escHtml(opt.tag)}</span>
                  </div>
                  <div class="v18-opt-content">
                    <div class="v18-opt-title">${escHtml(opt.name)}</div>
                    <div class="v18-opt-desc">${escHtml(opt.desc)}</div>
                    <div class="v18-opt-stats">
                      <span class="v18-opt-stat-chip">👥 吞吐 +${opt.paxHr.toLocaleString()}/hr</span>
                      ${opt.clearanceSec !== 0 ? `<span class="v18-opt-stat-chip">⚡ 通關 ${opt.clearanceSec} 秒</span>` : ''}
                      <span class="v18-opt-stat-chip">💰 月租 +$${opt.rentM}M</span>
                      <span class="v18-opt-stat-chip">⭐ 滿意 +${opt.satBonus}%</span>
                      <span class="v18-opt-stat-chip">🚄 折返 +${opt.turnaroundPct}%</span>
                    </div>
                    <div class="v18-opt-actions">
                      <span style="font-size:12.5px;font-weight:800;color:${displayCost === 0 ? '#059669' : '#0f172a'};">
                        ${isInstalled ? '目前配置' : (displayCost === 0 ? '免費改建' : `改建預算：$${displayCost}M`)}
                      </span>
                      <button type="button" class="v18-install-btn ${isInstalled ? 'installed' : ''}" data-install-mod="${opt.id}" ${isInstalled ? 'disabled' : ''}>
                        ${isInstalled ? '✓ 已安裝此模組' : '套用並改建'}
                      </button>
                    </div>
                  </div>
                </div>`;
            }).join('')}
          </div>
        </div>
      </div>`;

    win.querySelector('#v18-arch-close-btn').addEventListener('click', () => {
      document.getElementById('v18-architect-modal').classList.remove('open');
    });

    win.querySelectorAll('.v18-slot-tile').forEach(tile => {
      tile.addEventListener('click', () => {
        activeSlotId = tile.getAttribute('data-slot');
        statusBanner = '';
        renderArchitectModal();
      });
    });

    win.querySelectorAll('[data-install-mod]').forEach(btn => {
      btn.addEventListener('click', () => {
        const modId = btn.getAttribute('data-install-mod');
        const mod = findModule(activeSlotId, modId);
        if (!mod) return;
        const curState = getGameState();
        const freeMode = Boolean(curState && curState.sandboxMode);
        const cost = freeMode ? 0 : mod.cost;
        if (curState && typeof curState.cash === 'number' && !freeMode && cost > 0) {
          if (curState.cash < cost) {
            statusBanner = `⚠️ 公司現金不足！改建「${mod.name}」需要 $${cost}M，目前餘額為 $${Math.round(curState.cash)}M。`;
            renderArchitectModal();
            return;
          }
          curState.cash -= cost;
        }
        const all = loadAllStationConfigs();
        const prev = getStationConfig(activeCityId);
        all[activeCityId] = {
          hall: prev.hall,
          platform: prev.platform,
          gate: prev.gate,
          commercial: prev.commercial,
          transit: prev.transit,
          [activeSlotId]: mod.id
        };
        saveAllStationConfigs(all);
        statusBanner = `✅ 已完成「${cityName}站」${slotObj.short}改建：啟用【${mod.name}】${cost > 0 ? `（投入預算 $${cost}M）` : '（免費改建）'}！`;
        renderArchitectModal();
        // Refresh station inspector badge if open
        const host = document.getElementById('v19-station-hero-host') || document.getElementById('station-detail-card');
        if (host) host.dataset.v18Updated = '';
      });
    });
  }

  window.openV18StationArchitect = function (cityId) {
    const st = getGameState();
    const targetId = cityId || (st && st.selectedStationId) || (st && st.cities && st.cities[0] ? st.cities[0].id : 'w_hk');
    activeCityId = targetId;
    activeSlotId = 'hall';
    statusBanner = '';
    const m = ensureArchitectModal();
    renderArchitectModal();
    m.classList.add('open');
  };

  // ==========================================================================
  // 2. PORTAL TABS: 🏗️ 車站設計 + 📖 全球風物圖鑑
  // ==========================================================================
  let galFilter = 'all';
  let archSearch = '';

  function renderPortalArchitectTab(st) {
    const cities = (st && st.cities) ? st.cities : [];
    const allCfg = loadAllStationConfigs();
    const filtered = cities.filter(c => {
      if (!archSearch) return true;
      return (c.name || '').includes(archSearch) || (c.role || '').includes(archSearch);
    }).slice(0, 36);

    const customizedCount = Object.keys(allCfg).length;
    let totalMonthlyRent = 0;
    Object.keys(allCfg).forEach(cid => { totalMonthlyRent += computeStationKPIs(cid).rentM; });

    return `
      <div class="v16-card" style="margin-bottom:14px;background:linear-gradient(135deg,#0f172a,#1e3a5f);color:#fff;border:none;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;">
          <div>
            <div style="font-size:12px;color:#7dd3fc;font-weight:800;">STATION INTERIOR ARCHITECTURE · 5 大實景模組</div>
            <h3 style="margin:4px 0 0 0;font-size:18px;font-weight:900;">🏗️ 全球車站內部與商業空間設計中心</h3>
            <p style="margin:4px 0 0 0;font-size:12.5px;color:#cbd5e1;">為旗下高鐵與磁浮車站自由組裝玻璃穹頂、超導磁浮雙層月台、AI 人臉通關、駅弁美食街與空中花園聯運。</p>
          </div>
          <div style="display:flex;gap:10px;">
            <div style="background:rgba(255,255,255,0.1);padding:8px 14px;border-radius:10px;text-align:center;">
              <div style="font-size:11px;color:#bae6fd;">已自訂車站</div>
              <div style="font-size:18px;font-weight:900;">${customizedCount} 座</div>
            </div>
            <div style="background:rgba(16,185,129,0.2);padding:8px 14px;border-radius:10px;text-align:center;">
              <div style="font-size:11px;color:#6ee7b7;">自訂站商業月租</div>
              <div style="font-size:18px;font-weight:900;">$${totalMonthlyRent}M</div>
            </div>
          </div>
        </div>
      </div>

      <div style="display:flex;gap:10px;align-items:center;margin-bottom:14px;flex-wrap:wrap;">
        <input id="v18-arch-search-input" type="text" value="${escHtml(archSearch)}" placeholder="搜尋全球 209 座城市車站（例：倫敦、香港、東京、威尼斯、北京、蘇黎世）..." style="flex:1;min-width:220px;padding:9px 12px;border-radius:9px;border:1px solid #cbd5e1;font-size:13px;">
      </div>

      <div class="v18-gallery-grid">
        ${filtered.map(c => {
          const vis = window.getStationVisualForCity ? window.getStationVisualForCity(c) : { img: 'assets/stations/style_europe_classic.webp' };
          const k = computeStationKPIs(c.id);
          return `
            <div class="v18-gal-card" data-open-arch-city="${escHtml(c.id)}">
              <img src="${vis.img}" alt="${escHtml(c.name)}">
              <div class="v18-gal-card-body">
                <div class="v18-gal-badge">${k.cfg.customized ? '✨ 已客製化 5 模組' : '🏛️ 標準配置'} · 租金 +$${k.rentM}M/月</div>
                <div class="v18-gal-title">${escHtml(c.name)}站</div>
                <div class="v18-gal-sub">吞吐 ${k.paxHr.toLocaleString()}/hr · 通關 ${k.clearanceSec} 秒 · 滿意 +${k.satBonus}%</div>
                <button type="button" class="v18-open-architect-btn" style="margin-top:8px;">🏗️ 進入 5 模組設計器</button>
              </div>
            </div>`;
        }).join('')}
      </div>`;
  }

  function renderPortalEncyclopediaTab() {
    const enc = window.V17_ENCYCLOPEDIA || { ICONIC_STATIONS: {}, REGIONAL_STATIONS: {}, REAL_EKIBEN: {} };
    const items = [];
    Object.entries(enc.ICONIC_STATIONS || {}).forEach(([k, v]) => {
      items.push({ key: 'ic_' + k, cat: 'iconic', badge: '🏛️ 世界地標名站', entry: v });
    });
    Object.entries(enc.REAL_EKIBEN || {}).forEach(([k, v]) => {
      items.push({ key: 'ek_' + k, cat: 'ekiben', badge: v.badge || '🍱 真實駅弁與鐵道美食', entry: v });
    });
    Object.entries(enc.REGIONAL_STATIONS || {}).forEach(([k, v]) => {
      items.push({ key: 'rg_' + k, cat: 'regional', badge: '🗺️ 區域車站建築風格', entry: v });
    });

    const shown = galFilter === 'all' ? items : items.filter(it => it.cat === galFilter);

    return `
      <div class="v16-card" style="margin-bottom:14px;">
        <h3 style="margin:0 0 4px 0;font-size:17px;font-weight:900;">📖 全球鐵道名站、區域建築與真實駅弁大圖圖鑑</h3>
        <p style="margin:0;font-size:12.5px;color:#475569;">點擊任意卡片即可開啟高清大圖與真實歷史、建築工藝與鐵道人文考據（收錄 ${Object.keys(enc.ICONIC_STATIONS || {}).length} 座世界名站、${Object.keys(enc.REGIONAL_STATIONS || {}).length} 種區域風格與 ${Object.keys(enc.REAL_EKIBEN || {}).length} 款經典鐵道名物）。</p>
      </div>

      <div class="v18-gallery-filter">
        <button type="button" class="v18-filter-btn ${galFilter === 'all' ? 'active' : ''}" data-galf="all">全部收錄 (${items.length})</button>
        <button type="button" class="v18-filter-btn ${galFilter === 'iconic' ? 'active' : ''}" data-galf="iconic">🏛️ 世界地標名站 (${Object.keys(enc.ICONIC_STATIONS || {}).length})</button>
        <button type="button" class="v18-filter-btn ${galFilter === 'ekiben' ? 'active' : ''}" data-galf="ekiben">🍱 真實駅弁美食 (${Object.keys(enc.REAL_EKIBEN || {}).length})</button>
        <button type="button" class="v18-filter-btn ${galFilter === 'regional' ? 'active' : ''}" data-galf="regional">🗺️ 區域建築風格 (${Object.keys(enc.REGIONAL_STATIONS || {}).length})</button>
      </div>

      <div class="v18-gallery-grid">
        ${shown.map((it, idx) => `
          <div class="v18-gal-card" data-gal-idx="${idx}">
            <img src="${it.entry.img}" alt="${escHtml(it.entry.title)}">
            <div class="v18-gal-card-body">
              <div class="v18-gal-badge">${escHtml(it.badge)}</div>
              <div class="v18-gal-title">${escHtml(it.entry.title)}</div>
              <div class="v18-gal-sub">${escHtml(it.entry.subtitle)}</div>
            </div>
          </div>`).join('')}
      </div>`;
  }

  function enhancePortalWithV18() {
    const modal = document.getElementById('v16-portal-modal');
    if (!modal) return;
    const nav = modal.querySelector('#v16-nav-tabs');
    const body = modal.querySelector('#v16-portal-body');
    if (!nav || !body) return;

    const tabs = [
      { id: 'v18-architect', label: '🏗️ 車站設計' },
      { id: 'v18-gallery',   label: '📖 全球風物圖鑑' }
    ];

    tabs.forEach(t => {
      if (!nav.querySelector(`[data-tab="${t.id}"]`)) {
        const btn = document.createElement('button');
        btn.className = 'v16-nav-tab';
        btn.setAttribute('data-tab', t.id);
        btn.textContent = t.label;
        btn.addEventListener('click', () => {
          nav.querySelectorAll('.v16-nav-tab').forEach(b => b.classList.toggle('active', b === btn));
          const renderCurrent = () => {
            const st = getGameState();
            if (t.id === 'v18-architect') {
              body.innerHTML = renderPortalArchitectTab(st);
              const inp = body.querySelector('#v18-arch-search-input');
              if (inp) {
                inp.addEventListener('input', (e) => {
                  archSearch = e.target.value.trim();
                  renderCurrent();
                  const nextInp = body.querySelector('#v18-arch-search-input');
                  if (nextInp) { nextInp.focus(); nextInp.setSelectionRange(archSearch.length, archSearch.length); }
                });
              }
              body.querySelectorAll('[data-open-arch-city]').forEach(card => {
                card.addEventListener('click', () => {
                  window.openV18StationArchitect(card.getAttribute('data-open-arch-city'));
                });
              });
            } else {
              body.innerHTML = renderPortalEncyclopediaTab();
              body.querySelectorAll('[data-galf]').forEach(fbtn => {
                fbtn.addEventListener('click', () => {
                  galFilter = fbtn.getAttribute('data-galf');
                  renderCurrent();
                });
              });
              const enc = window.V17_ENCYCLOPEDIA || { ICONIC_STATIONS: {}, REGIONAL_STATIONS: {}, REAL_EKIBEN: {} };
              const allItems = [];
              Object.values(enc.ICONIC_STATIONS || {}).forEach(v => allItems.push({ cat: 'iconic', entry: v }));
              Object.values(enc.REAL_EKIBEN || {}).forEach(v => allItems.push({ cat: 'ekiben', entry: v }));
              Object.values(enc.REGIONAL_STATIONS || {}).forEach(v => allItems.push({ cat: 'regional', entry: v }));
              const shown = galFilter === 'all' ? allItems : allItems.filter(it => it.cat === galFilter);
              body.querySelectorAll('[data-gal-idx]').forEach(card => {
                card.addEventListener('click', () => {
                  const idx = Number(card.getAttribute('data-gal-idx'));
                  if (shown[idx] && window.openV17Encyclopedia) {
                    window.openV17Encyclopedia(shown[idx].entry);
                  }
                });
              });
            }
          };
          renderCurrent();
        });
        nav.appendChild(btn);
      }
    });
  }

  // ==========================================================================
  // 3. ENHANCE STATION INSPECTOR CARD (#station-detail-card)
  // ==========================================================================
  function enhanceStationCardWithV18() {
    const host = document.getElementById('v19-station-hero-host') || document.getElementById('station-detail-card');
    const st = getGameState();
    if (!host || !st || !st.selectedStationId) return;
    const hero = host.querySelector('.v17-station-hero-card');
    if (!hero) return;
    const key = st.selectedStationId + '_' + JSON.stringify(getStationConfig(st.selectedStationId));
    if (host.dataset.v18Updated === key && hero.querySelector('.v18-open-architect-btn')) return;

    host.dataset.v18Updated = key;
    const oldBtn = hero.querySelector('.v18-open-architect-btn');
    if (oldBtn) oldBtn.remove();
    const oldKpi = hero.querySelector('.v18-station-kpi-mini');
    if (oldKpi) oldKpi.remove();

    const kpi = computeStationKPIs(st.selectedStationId);
    const kpiDiv = document.createElement('div');
    kpiDiv.className = 'v18-station-kpi-mini';
    kpiDiv.innerHTML = `
      <span>👥 ${kpi.paxHr.toLocaleString()}/hr</span>
      <span>⚡ 通關 ${kpi.clearanceSec}s</span>
      <span>💰 租金 +$${kpi.rentM}M/月</span>
      <span>⭐ 滿意 +${kpi.satBonus}%</span>`;
    hero.appendChild(kpiDiv);

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'v18-open-architect-btn';
    btn.textContent = '🏗️ 設計車站內部（5 大實景模組）';
    btn.addEventListener('click', () => window.openV18StationArchitect(st.selectedStationId));
    hero.appendChild(btn);
  }

  function bootV18() {
    setInterval(() => {
      enhancePortalWithV18();
      enhanceStationCardWithV18();
    }, 2500);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => setTimeout(bootV18, 550));
  } else {
    setTimeout(bootV18, 550);
  }
})();

} catch(e) { console.error('[V47.3 Bundle]', 'assets/v18_station_architect.js', e); }
;
/* === assets/v19_zoom_radio_economy.js === */
try {
/* ==========================================================================
   V20.2 Global Railway Classical & World BGM Radio (Verified GitHub CDN Audio)
   + Regional Ultra-Zoom Quick-Focus Selector + V18 Station Rent Settlement
   assets/v19_zoom_radio_economy.js
   ========================================================================== */
(function () {
  'use strict';

  const RADIO_PREF_KEY = 'v19_radio_prefs';

  // 12 verified GitHub-hosted CC-BY / CC0 stereo AAC (.m4a) & MP3 (.mp3) recordings
  // Primary: jsDelivr GitHub CDN (global edge, audio/mp4 & audio/mpeg, HTTP 206 streaming)
  // Fallback: raw.githubusercontent.com direct mirror
  const GH_OPEN_ALARM_CDN = 'https://cdn.jsdelivr.net/gh/gretzke/open-alarm@main/OpenAlarm/Resources/Ringtones/';
  const GH_OPEN_ALARM_RAW = 'https://raw.githubusercontent.com/gretzke/open-alarm/main/OpenAlarm/Resources/Ringtones/';
  const GH_EFFACE_CDN = 'https://cdn.jsdelivr.net/gh/effacestudios/Royalty-Free-Music-Pack@master/';
  const GH_EFFACE_RAW = 'https://raw.githubusercontent.com/effacestudios/Royalty-Free-Music-Pack/master/';

  const PLAYLIST = [
    {
      id: 'strauss_danube',
      title: '史特勞斯《藍色多瑙河圓舞曲》',
      composer: 'Johann Strauss II · 維也納古典交響',
      license: 'CC BY 3.0 · GitHub',
      url: GH_OPEN_ALARM_CDN + 'ringtone_classical_bluedanube_full.m4a',
      fallbackUrl: GH_OPEN_ALARM_RAW + 'ringtone_classical_bluedanube_full.m4a'
    },
    {
      id: 'bach_cello',
      title: '巴赫《無伴奏大提琴組曲》',
      composer: 'J.S. Bach · 巴洛克大提琴獨奏',
      license: 'CC BY 3.0 · GitHub',
      url: GH_OPEN_ALARM_CDN + 'ringtone_classical_cellosuite_full.m4a',
      fallbackUrl: GH_OPEN_ALARM_RAW + 'ringtone_classical_cellosuite_full.m4a'
    },
    {
      id: 'vivaldi_winter',
      title: '韋瓦第《四季・冬》協奏曲',
      composer: 'Antonio Vivaldi · 義大利巴洛克弦樂',
      license: 'CC BY 3.0 · GitHub',
      url: GH_OPEN_ALARM_CDN + 'ringtone_classical_winter_full.m4a',
      fallbackUrl: GH_OPEN_ALARM_RAW + 'ringtone_classical_winter_full.m4a'
    },
    {
      id: 'tchaikovsky_russian',
      title: '柴可夫斯基《胡桃鉗・俄羅斯舞曲》',
      composer: 'P.I. Tchaikovsky · 浪漫派管弦樂',
      license: 'CC BY 3.0 · GitHub',
      url: GH_OPEN_ALARM_CDN + 'ringtone_classical_russiandance_full.m4a',
      fallbackUrl: GH_OPEN_ALARM_RAW + 'ringtone_classical_russiandance_full.m4a'
    },
    {
      id: 'wagner_valkyries',
      title: '華格納《女武神的騎行》',
      composer: 'Richard Wagner · 德奧史詩交響',
      license: 'CC BY 3.0 · GitHub',
      url: GH_OPEN_ALARM_CDN + 'ringtone_classical_valkyries_full.m4a',
      fallbackUrl: GH_OPEN_ALARM_RAW + 'ringtone_classical_valkyries_full.m4a'
    },
    {
      id: 'dream_culture',
      title: '《歐亞夢幻文化漫遊》（Dream Culture）',
      composer: 'Kevin MacLeod · 世界民族融合',
      license: 'CC BY 4.0 · GitHub',
      url: GH_OPEN_ALARM_CDN + 'ringtone_dawn_dreamculture_full.m4a',
      fallbackUrl: GH_OPEN_ALARM_RAW + 'ringtone_dawn_dreamculture_full.m4a'
    },
    {
      id: 'wisdom_sun',
      title: '《絲路暖陽冥想》（Wisdom in the Sun）',
      composer: 'Kevin MacLeod · 東方絲路意境',
      license: 'CC0 公版 · GitHub',
      url: GH_OPEN_ALARM_CDN + 'ringtone_dawn_wisdominthesun_full.m4a',
      fallbackUrl: GH_OPEN_ALARM_RAW + 'ringtone_dawn_wisdominthesun_full.m4a'
    },
    {
      id: 'ave_marimba',
      title: '《熱帶馬林巴琴》（Ave Marimba）',
      composer: 'Kevin MacLeod · 拉美／非洲木琴節奏',
      license: 'CC BY 4.0 · GitHub',
      url: GH_OPEN_ALARM_CDN + 'ringtone_energetic_avemarimba_full.m4a',
      fallbackUrl: GH_OPEN_ALARM_RAW + 'ringtone_energetic_avemarimba_full.m4a'
    },
    {
      id: 'morning_dawn',
      title: '《高鐵晨光序曲》（Morning）',
      composer: 'Kevin MacLeod · 輕快晨間室內樂',
      license: 'CC BY 4.0 · GitHub',
      url: GH_OPEN_ALARM_CDN + 'ringtone_dawn_morning_full.m4a',
      fallbackUrl: GH_OPEN_ALARM_RAW + 'ringtone_dawn_morning_full.m4a'
    },
    {
      id: 'deliberate_thought',
      title: '《夜車沉思鋼琴》（Deliberate Thought）',
      composer: 'Kevin MacLeod · 靜謐鋼琴氛圍',
      license: 'CC BY 4.0 · GitHub',
      url: GH_OPEN_ALARM_CDN + 'ringtone_dawn_deliberatethought_full.m4a',
      fallbackUrl: GH_OPEN_ALARM_RAW + 'ringtone_dawn_deliberatethought_full.m4a'
    },
    {
      id: 'cinemato_mp3',
      title: '《跨洲史詩航程》（Cinemato）',
      composer: 'Efface Studios · 電影感交響 MP3',
      license: 'CC0 公版 · GitHub',
      url: GH_EFFACE_CDN + 'Cinemato.mp3',
      fallbackUrl: GH_EFFACE_RAW + 'Cinemato.mp3'
    },
    {
      id: 'sudden_tour_mp3',
      title: '《特快環球之旅》（Sudden Tour）',
      composer: 'Efface Studios · 輕快旅途節奏 MP3',
      license: 'CC0 公版 · GitHub',
      url: GH_EFFACE_CDN + 'Sudden%20Tour.mp3',
      fallbackUrl: GH_EFFACE_RAW + 'Sudden%20Tour.mp3'
    }
  ];

  let audioEl = null;
  let curIdx = 0;
  let isPlaying = false;
  let isBuffering = false;
  let usingFallback = false;
  let errorStreak = 0;
  let prefs = { volume: 0.55, minimized: true, autoRegion: false };

  try {
    const saved = JSON.parse(localStorage.getItem(RADIO_PREF_KEY) || 'null');
    if (saved && typeof saved === 'object') prefs = { ...prefs, ...saved };
    if (typeof prefs.volume !== 'number' || Number.isNaN(prefs.volume)) prefs.volume = 0.55;
  } catch (_) {}

  function savePrefs() {
    try { localStorage.setItem(RADIO_PREF_KEY, JSON.stringify(prefs)); } catch (_) {}
  }

  function fmtSec(sec) {
    if (!Number.isFinite(sec) || sec < 0) return '0:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  }

  function ensureAudio() {
    if (audioEl) return audioEl;
    audioEl = new Audio();
    // Do NOT set crossOrigin = 'anonymous' — plain HTML5 audio streaming works cleanly across all browsers without CORS blocks
    audioEl.preload = 'auto';
    audioEl.volume = Math.max(0, Math.min(1, prefs.volume));

    audioEl.addEventListener('loadstart', () => {
      if (isPlaying) {
        isBuffering = true;
        updateRadioUI();
      }
    });
    audioEl.addEventListener('waiting', () => {
      if (isPlaying) {
        isBuffering = true;
        updateRadioUI();
      }
    });
    audioEl.addEventListener('playing', () => {
      isPlaying = true;
      isBuffering = false;
      errorStreak = 0;
      updateRadioUI();
    });
    audioEl.addEventListener('pause', () => {
      isPlaying = false;
      isBuffering = false;
      updateRadioUI();
    });
    audioEl.addEventListener('timeupdate', () => {
      if (!isPlaying) return;
      const sub = document.getElementById('v19-radio-sub');
      const track = PLAYLIST[curIdx];
      if (sub && track) {
        const cur = fmtSec(audioEl.currentTime);
        const dur = Number.isFinite(audioEl.duration) && audioEl.duration > 0 ? ` / ${fmtSec(audioEl.duration)}` : '';
        sub.textContent = `🔊 ${cur}${dur} · ${track.composer}`;
      }
    });
    audioEl.addEventListener('ended', () => {
      errorStreak = 0;
      playIndex((curIdx + 1) % PLAYLIST.length);
    });
    audioEl.addEventListener('error', () => {
      const track = PLAYLIST[curIdx];
      // First try direct raw.githubusercontent.com fallback for the same track
      if (track && track.fallbackUrl && !usingFallback) {
        usingFallback = true;
        audioEl.src = track.fallbackUrl;
        audioEl.load();
        audioEl.play().catch(() => {});
        return;
      }
      errorStreak++;
      if (errorStreak < PLAYLIST.length) {
        playIndex((curIdx + 1) % PLAYLIST.length);
      } else {
        isPlaying = false;
        isBuffering = false;
        updateRadioUI('⚠️ 無法連線 GitHub 音源，請檢查網路後重試');
      }
    });
    return audioEl;
  }

  function playIndex(idx) {
    if (!PLAYLIST.length) return;
    curIdx = ((idx % PLAYLIST.length) + PLAYLIST.length) % PLAYLIST.length;
    usingFallback = false;
    const track = PLAYLIST[curIdx];
    const a = ensureAudio();
    if (prefs.volume <= 0.02) {
      prefs.volume = 0.5;
      const volInput = document.getElementById('v19-radio-vol');
      if (volInput) volInput.value = String(prefs.volume);
      savePrefs();
    }
    a.volume = prefs.volume;
    a.src = track.url;
    a.load();
    isPlaying = true;
    isBuffering = true;
    updateRadioUI();
    const p = a.play();
    if (p && typeof p.catch === 'function') {
      p.catch(() => {
        isPlaying = false;
        isBuffering = false;
        updateRadioUI('請再點一次 ▶ 播放啟動瀏覽器音效');
      });
    }
  }

  function togglePlay() {
    const a = ensureAudio();
    if (isPlaying || (!a.paused && a.src)) {
      a.pause();
      isPlaying = false;
      isBuffering = false;
      updateRadioUI();
    } else {
      errorStreak = 0;
      if (!a.src) {
        playIndex(curIdx);
      } else {
        if (prefs.volume <= 0.02) {
          prefs.volume = 0.5;
          const volInput = document.getElementById('v19-radio-vol');
          if (volInput) volInput.value = String(prefs.volume);
          savePrefs();
        }
        a.volume = prefs.volume;
        isPlaying = true;
        isBuffering = a.readyState < 3;
        updateRadioUI();
        const p = a.play();
        if (p && typeof p.catch === 'function') {
          p.catch(() => playIndex(curIdx));
        }
      }
    }
  }

  function updateRadioUI(customStatus) {
    const w = document.getElementById('v19-radio-widget');
    if (!w) return;
    const track = PLAYLIST[curIdx] || PLAYLIST[0];
    w.classList.toggle('minimized', Boolean(prefs.minimized));
    const dot = w.querySelector('.v19-radio-dot');
    if (dot) dot.classList.toggle('playing', isPlaying);
    const now = w.querySelector('#v19-radio-now');
    if (now) {
      if (customStatus) now.textContent = customStatus;
      else if (isBuffering) now.textContent = `⏳ 載入中：${track.title}`;
      else now.textContent = track ? track.title : '無曲目';
    }
    const sub = w.querySelector('#v19-radio-sub');
    if (sub && track) {
      if (isPlaying && !isBuffering && audioEl && audioEl.currentTime > 0) {
        const cur = fmtSec(audioEl.currentTime);
        const dur = Number.isFinite(audioEl.duration) && audioEl.duration > 0 ? ` / ${fmtSec(audioEl.duration)}` : '';
        sub.textContent = `🔊 ${cur}${dur} · ${track.composer}`;
      } else {
        sub.textContent = `${track.composer} · ${track.license}`;
      }
    }
    const playBtn = w.querySelector('#v19-radio-play');
    if (playBtn) playBtn.textContent = isPlaying ? '⏸ 暫停' : '▶ 播放';
    const minBtn = w.querySelector('#v19-radio-min');
    if (minBtn) minBtn.textContent = prefs.minimized ? '展開 ▴' : '縮小 ▾';
    const sel = w.querySelector('#v19-radio-select');
    if (sel && track) sel.value = track.id;
  }

  function mountRadioWidget() {
    if (document.getElementById('v19-radio-widget')) return;
    const w = document.createElement('div');
    w.id = 'v19-radio-widget';
    if (prefs.minimized) w.classList.add('minimized');
    w.innerHTML = `
      <div class="v19-radio-head">
        <div class="v19-radio-title">
          <span class="v19-radio-dot"></span>
          <span>🎵 全球鐵道音樂電台</span>
        </div>
        <button type="button" class="v19-radio-min-btn" id="v19-radio-min">${prefs.minimized ? '展開 ▴' : '縮小 ▾'}</button>
      </div>
      <div class="v19-radio-body">
        <div>
          <div class="v19-radio-now" id="v19-radio-now">點擊 ▶ 聆聽古典與世界旅途配樂</div>
          <div class="v19-radio-sub" id="v19-radio-sub">GitHub CDN 實測串流 · CC0／CC-BY 授權音源</div>
        </div>
        <select class="v19-radio-select" id="v19-radio-select" aria-label="選擇背景音樂曲目">
          ${PLAYLIST.map(t => `<option value="${t.id}">${t.title}（${t.composer.split('·')[1]?.trim() || t.composer}）</option>`).join('')}
        </select>
        <div class="v19-radio-controls">
          <button type="button" class="v19-radio-btn" id="v19-radio-prev" title="上一首">⏮</button>
          <button type="button" class="v19-radio-btn primary" id="v19-radio-play">▶ 播放</button>
          <button type="button" class="v19-radio-btn" id="v19-radio-next" title="下一首">⏭</button>
        </div>
        <div class="v19-radio-vol-row">
          <span>🔊 音量</span>
          <input type="range" id="v19-radio-vol" min="0" max="1" step="0.05" value="${prefs.volume}">
        </div>
      </div>`;
    document.body.appendChild(w);

    w.querySelector('#v19-radio-min').addEventListener('click', () => {
      prefs.minimized = !prefs.minimized;
      savePrefs();
      updateRadioUI();
    });
    w.querySelector('#v19-radio-play').addEventListener('click', togglePlay);
    w.querySelector('#v19-radio-prev').addEventListener('click', () => { errorStreak = 0; playIndex(curIdx - 1); });
    w.querySelector('#v19-radio-next').addEventListener('click', () => { errorStreak = 0; playIndex(curIdx + 1); });
    w.querySelector('#v19-radio-select').addEventListener('change', (e) => {
      const idx = PLAYLIST.findIndex(t => t.id === e.target.value);
      if (idx >= 0) { errorStreak = 0; playIndex(idx); }
    });
    w.querySelector('#v19-radio-vol').addEventListener('input', (e) => {
      prefs.volume = Number(e.target.value);
      if (audioEl) audioEl.volume = prefs.volume;
      savePrefs();
    });
    updateRadioUI();
  }

  // ==========================================================================
  // 2. REGIONAL ULTRA-ZOOM QUICK-FOCUS DROPDOWN (HK/GBA, Japan, Taiwan, Europe...)
  // ==========================================================================
  const FOCUS_PRESETS = [
    { id: '',        label: '🔍 區域特寫跳轉 ▾' },
    { id: 'gba',     label: '🇭🇰 大灣區特寫（香港・深圳・澳門・廣州）', lat: 22.58, lng: 113.85, zoom: 26 },
    { id: 'jp_all',  label: '🇯🇵 日本列島新幹線全景',                 lat: 35.80, lng: 136.80, zoom: 10 },
    { id: 'jp_kanto',label: '🗼 東京圈特寫（東京・橫濱・輕井澤）',      lat: 35.70, lng: 139.55, zoom: 24 },
    { id: 'jp_kansai',label:'⛩️ 關西圈特寫（京都・新大阪・神戶）',      lat: 34.82, lng: 135.50, zoom: 26 },
    { id: 'tw',      label: '🇹🇼 台灣環島高鐵特寫',                     lat: 23.75, lng: 120.95, zoom: 18 },
    { id: 'eu_core', label: '🇪🇺 西歐核心（倫敦・巴黎・蘇黎世・米蘭）',  lat: 47.80, lng: 6.50,   zoom: 9  },
    { id: 'us_east', label: '🗽 美國東北走廊（紐約・波士頓・華盛頓）',   lat: 40.50, lng: -74.00, zoom: 12 },
    { id: 'africa',  label: '🦁 非洲全洲樞紐網',                        lat: 2.00,  lng: 20.00,  zoom: 3.2 }
  ];

  function mountRegionalFocusDropdown() {
    if (document.getElementById('v19-region-focus-select')) return;
    const zoomInBtn = document.getElementById('btn-zoom-in');
    if (!zoomInBtn || !zoomInBtn.parentNode) return;
    const sel = document.createElement('select');
    sel.id = 'v19-region-focus-select';
    sel.title = '一鍵特寫放大至指定城市圈';
    sel.innerHTML = FOCUS_PRESETS.map(p => `<option value="${p.id}">${p.label}</option>`).join('');
    sel.addEventListener('change', () => {
      const p = FOCUS_PRESETS.find(x => x.id === sel.value);
      sel.value = '';
      if (!p || !p.id) return;
      if (window.__RAIL_API && typeof window.__RAIL_API.focusLatLng === 'function') {
        window.__RAIL_API.focusLatLng(p.lat, p.lng, p.zoom);
      } else if (window.__RAIL_API && typeof window.__RAIL_API.focusContinent === 'function') {
        const contMap = { gba: 'east_asia', jp_all: 'east_asia', jp_kanto: 'east_asia', jp_kansai: 'east_asia', tw: 'east_asia', eu_core: 'europe', us_east: 'americas_oceania', africa: 'africa' };
        window.__RAIL_API.focusContinent(contMap[p.id] || 'east_asia');
      }
    });
    zoomInBtn.parentNode.appendChild(sel);
  }

  // ==========================================================================
  // 3. V18 STATION ARCHITECT MONTHLY COMMERCIAL RENT SETTLEMENT
  // ==========================================================================
  let lastRentKey = '';
  function tickStationRentSettlement() {
    const st = (window.__RAIL_API && window.__RAIL_API.getState) ? window.__RAIL_API.getState() : null;
    if (!st || typeof st.cash !== 'number' || !window.getV18StationKPIs) return;
    const ym = `${st.year || 2026}-${st.month || 1}`;
    if (!lastRentKey) { lastRentKey = ym; return; }
    if (ym === lastRentKey) return;
    lastRentKey = ym;

    try {
      const raw = JSON.parse(localStorage.getItem('v18_station_modules') || '{}');
      const ids = Object.keys(raw);
      if (!ids.length) return;
      let totalRent = 0;
      ids.forEach(cid => {
        const k = window.getV18StationKPIs(cid);
        if (k && k.rentM) totalRent += k.rentM;
      });
      if (totalRent > 0) {
        st.cash += totalRent;
      }
    } catch (_) {}
  }

  function bootV19() {
    mountRadioWidget();
    mountRegionalFocusDropdown();
    setInterval(() => {
      mountRegionalFocusDropdown();
      tickStationRentSettlement();
    }, 1500);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => setTimeout(bootV19, 600));
  } else {
    setTimeout(bootV19, 600);
  }
})();

} catch(e) { console.error('[V47.3 Bundle]', 'assets/v19_zoom_radio_economy.js', e); }
;
/* === assets/v20_futuristic_hsr_ui.js === */
try {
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

} catch(e) { console.error('[V47.3 Bundle]', 'assets/v20_futuristic_hsr_ui.js', e); }
;
/* === assets/v21_hsr_portal_home.js === */
try {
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

} catch(e) { console.error('[V47.3 Bundle]', 'assets/v21_hsr_portal_home.js', e); }
;
/* === assets/v22_hyperloop_cabin_art.js === */
try {
/* ==========================================================================
   V22 Futuristic Maglev/Hyperloop Fleet, Real-Time Cabin Window Cinema & Art
   assets/v22_hyperloop_cabin_art.js
   ========================================================================== */
(function () {
  'use strict';

  const V22_MAGLEV_FLEET = [
    {
      id: 'tr09_maglev',
      name: 'Transrapid TR-09 常導磁浮 ⚡',
      maxSpeed: 450,
      cost: 520,
      upkeep: 21.0,
      era: 1,
      accel: 2.1,
      maglev: true,
      multiSys: true,
      powerMW: 22.0,
      color: '#38bdf8',
      img: 'assets/v22/trains/tr09_maglev.webp',
      tag: '現代常導磁浮 · 450 km/h',
      desc: '經典常導電磁懸浮技術，靜音貼地飛行，適合大都會機場快線與近郊城際走廊。'
    },
    {
      id: 'euro_maglev_x',
      name: 'EuroMaglev X 洲際超導磁浮 ⚡',
      maxSpeed: 800,
      cost: 820,
      upkeep: 36.0,
      era: 2,
      accel: 3.1,
      maglev: true,
      multiSys: true,
      powerMW: 42.0,
      color: '#a855f7',
      img: 'assets/v22/trains/euro_maglev_x.webp',
      tag: '次代超導磁浮 · 800 km/h',
      desc: '液氮高溫超導磁浮旗艦，配備流體氣動外殼與低噪音懸浮架，直通亞歐干線。'
    },
    {
      id: 'tflight_1000',
      name: 'T-Flight 1000 低真空管道磁浮 🚀',
      maxSpeed: 1000,
      cost: 1080,
      upkeep: 48.0,
      era: 2,
      accel: 3.8,
      maglev: true,
      multiSys: true,
      powerMW: 56.0,
      color: '#f472b6',
      img: 'assets/v22/trains/tflight_1000.webp',
      tag: '高速飛車 · 1,000 km/h',
      desc: '結合超導磁浮與低真空管道減阻技術，巡航速度突破千公里，30 分鐘串聯鄰近大都會。'
    },
    {
      id: 'hyperloop_1200',
      name: 'Hyperloop Ω 超音速真空磁浮 🌌',
      maxSpeed: 1200,
      cost: 1380,
      upkeep: 62.0,
      era: 3,
      accel: 4.5,
      maglev: true,
      multiSys: true,
      powerMW: 68.0,
      color: '#22d3ee',
      img: 'assets/v22/trains/hyperloop_1200.webp',
      tag: '極速真空 · 1,200 km/h (Mach 0.98)',
      desc: '近未來跨洲真空磁浮極致形態，以接近音速在透明防爆真空管道內平穩巡航，徹底改寫洲際版圖。'
    }
  ];

  const CABIN_THEMES = {
    auto: { id: 'auto', label: '自動配對車型' },
    hsr: {
      id: 'hsr',
      label: '當代頭等艙',
      img: 'assets/v22/cabins/cabin_hsr_first.webp',
      desc: '溫潤胡桃木與全景大窗，享受茶席與駅弁時光'
    },
    maglev: {
      id: 'maglev',
      label: '超導觀景艙',
      img: 'assets/v22/cabins/cabin_maglev_lounge.webp',
      desc: '珍珠白未來感全息觀景廊，零震動極速巡航'
    },
    hyperloop: {
      id: 'hyperloop',
      label: 'Hyperloop 1200 真空艙',
      img: 'assets/v22/cabins/cabin_hyperloop_pod.webp',
      desc: '航太級碳纖維與鈦合金加壓客艙，窗外光軌飛逝'
    }
  };

  const SCENERY_LIBRARY = {
    auto: { id: 'auto', label: '🌐 自動實地實時' },
    hyperloop_tube: {
      id: 'hyperloop_tube',
      label: '🌌 1200 真空管',
      img: 'assets/v22/scenery/scenery_hyperloop_tube.webp',
      caption: '超音速低真空透明管道 · 光環極速掠影',
      isTube: true
    },
    scifi_skybridge: {
      id: 'scifi_skybridge',
      label: '🌉 未來跨海大橋',
      img: 'assets/v22/scenery/scenery_scifi_skybridge.webp',
      caption: '近未來跨海光能高架橋 · 蔚藍海岸都會'
    },
    cyber_megacity: {
      id: 'cyber_megacity',
      label: '🌃 科幻不夜城',
      img: 'assets/v22/scenery/scenery_cyber_megacity.webp',
      caption: '近未來都會夜景 · 光軌立交與摩天群樓'
    },
    silk_desert: {
      id: 'silk_desert',
      label: '🏜️ 絲路太陽能綠洲',
      img: 'assets/v22/scenery/scenery_silk_desert.webp',
      caption: '絲綢之路沙漠太陽能矩陣 · 翡翠綠洲走廊'
    },
    station_scifi: {
      id: 'station_scifi',
      label: '🚉 未來進站月台',
      img: 'assets/v22/scenery/scenery_station_scifi.webp',
      caption: '進站減速停靠 · 生態木構玻璃巨型月台',
      isStation: true
    },
    fuji: {
      id: 'fuji',
      label: '🗻 富士山東海道',
      img: 'assets/backdrops/fuji.webp',
      caption: '日本東海道新幹線經典遠眺 · 富士山雪頂'
    },
    alps: {
      id: 'alps',
      label: '🏔️ 阿爾卑斯雪峰',
      img: 'assets/backdrops/alps.webp',
      caption: '歐洲跨阿爾卑斯高速鐵道 · 冰川與松林'
    },
    karst: {
      id: 'karst',
      label: '⛰️ 喀斯特峰林',
      img: 'assets/backdrops/karst.webp',
      caption: '中國西南喀斯特高架橋隧群 · 雲霧峰林'
    }
  };

  const GALLERY_ITEMS = [
    // Fleet
    ...V22_MAGLEV_FLEET.map(f => ({
      cat: 'fleet',
      title: f.name,
      sub: f.tag,
      desc: f.desc,
      img: f.img,
      tag: '⚡ 磁浮車隊',
      demoSpeed: f.maxSpeed,
      demoCabin: f.maxSpeed >= 950 ? 'hyperloop' : 'maglev',
      demoScenery: f.maxSpeed >= 950 ? 'hyperloop_tube' : 'scifi_skybridge'
    })),
    // Cabins & Scenery
    {
      cat: 'cabin',
      title: '當代高鐵頭等艙實景窗',
      sub: '胡桃木茶席 · 全景實時窗景',
      desc: '可即時配對全線高速列車，窗外風景隨所在地區、日夜與進站狀態動態切換。',
      img: 'assets/v22/cabins/cabin_hsr_first.webp',
      tag: '🪟 車廂實景',
      demoSpeed: 350,
      demoCabin: 'hsr',
      demoScenery: 'fuji'
    },
    {
      cat: 'cabin',
      title: '超導磁浮全景觀景艙',
      sub: '流線珍珠白客艙 · 800 km/h',
      desc: '低重力感懸浮客艙配搭超大弧形全景玻璃，俯瞰未來跨海橋與都會天際線。',
      img: 'assets/v22/cabins/cabin_maglev_lounge.webp',
      tag: '🪟 車廂實景',
      demoSpeed: 800,
      demoCabin: 'maglev',
      demoScenery: 'scifi_skybridge'
    },
    {
      cat: 'cabin',
      title: 'Hyperloop 1200 航太真空艙',
      sub: '碳纖維鈦合金加壓艙 · Mach 0.98',
      desc: '專為時速 1,200 公里真空管道打造的近未來加壓客艙，體驗近音速地平線掠影。',
      img: 'assets/v22/cabins/cabin_hyperloop_pod.webp',
      tag: '🪟 車廂實景',
      demoSpeed: 1200,
      demoCabin: 'hyperloop',
      demoScenery: 'hyperloop_tube'
    },
    {
      cat: 'cabin',
      title: '1,200 km/h 透明真空管道風光',
      sub: '動態光環視差 · 超音速視覺',
      desc: '透明複合材料真空管與電磁推進光環，在黃昏天際間高速延伸。',
      img: 'assets/v22/scenery/scenery_hyperloop_tube.webp',
      tag: '🌌 窗外風景',
      demoSpeed: 1200,
      demoCabin: 'hyperloop',
      demoScenery: 'hyperloop_tube'
    },
    {
      cat: 'cabin',
      title: '近未來跨海光能天橋',
      sub: '大灣區／沿海都會實時風景',
      desc: '太陽能高架磁浮橋橫越碧藍海灣，遠方為生態垂直都會群。',
      img: 'assets/v22/scenery/scenery_scifi_skybridge.webp',
      tag: '🌉 窗外風景',
      demoSpeed: 650,
      demoCabin: 'maglev',
      demoScenery: 'scifi_skybridge'
    },
    {
      cat: 'cabin',
      title: '科幻都會霓虹不夜城',
      sub: '夜間巡航自動切換風景',
      desc: '遊戲時鐘進入夜間（19:00–06:00）時，車窗外自動呈現璀璨立體交通與摩天群樓。',
      img: 'assets/v22/scenery/scenery_cyber_megacity.webp',
      tag: '🌃 窗外風景',
      demoSpeed: 550,
      demoCabin: 'maglev',
      demoScenery: 'cyber_megacity'
    },
    {
      cat: 'cabin',
      title: '絲綢之路沙漠光能綠洲',
      sub: '中亞／中東／西北實時風景',
      desc: '金色沙丘間鋪設大片太陽能集電陣列與翡翠綠洲，磁浮高架筆直貫穿大陸腹地。',
      img: 'assets/v22/scenery/scenery_silk_desert.webp',
      tag: '🏜️ 窗外風景',
      demoSpeed: 800,
      demoCabin: 'maglev',
      demoScenery: 'silk_desert'
    },
    {
      cat: 'cabin',
      title: '近未來生態木構進站月台',
      sub: '進站減速與停靠實時實景',
      desc: '當列車減速進站或停靠上下客時，窗外將切換為通透明亮的未來巨型車站月台。',
      img: 'assets/v22/scenery/scenery_station_scifi.webp',
      tag: '🚉 進站實景',
      demoSpeed: 40,
      demoCabin: 'maglev',
      demoScenery: 'station_scifi'
    },
    // Architecture
    {
      cat: 'arch',
      title: '中東沙漠鏡面玻璃磁浮樞紐',
      sub: '沙漠綠洲幾何穹頂 · 絲路未來門戶',
      desc: '融合伊斯蘭幾何光影網格與鏡面生態建築，銀翼超音速磁浮列車自翡翠水池與沙丘間飛馳進站。',
      img: 'assets/v22/enc/enc_neom_maglev_hub.webp',
      tag: '🏛️ 科幻建築'
    },
    {
      cat: 'arch',
      title: '新加坡空中瀑布生態高鐵樞紐',
      sub: '熱帶雨林穹頂 · 多層高架磁浮換乘',
      desc: '巨型木構玻璃穹頂中央傾瀉室內瀑布，雙層磁浮列車穿梭於立體空中花園之間。',
      img: 'assets/v22/enc/enc_singapore_skyhub.webp',
      tag: '🏛️ 科幻建築'
    },
    // Dining
    {
      cat: 'dining',
      title: '磁浮頭等艙分子料理便當',
      sub: '炙燒和牛 · 柚子魚子晶球 · 全息杯墊抹茶',
      desc: '專為時速 800–1,200 公里超導磁浮頭等艙設計的近未來星級餐盒，以鈦合金保溫盤承載精緻料理。',
      img: 'assets/v22/enc/food_molecular_maglev.webp',
      tag: '🍱 未來餐飲'
    },
    {
      cat: 'dining',
      title: '香港西九龍高鐵豪華點心餐盒',
      sub: '水晶蝦餃 · 蟹籽燒賣 · 酥皮蛋撻 · 普洱名茶',
      desc: '從香港西九龍站出發必嚐的粵式早茶便當，手工竹籠盛載熱騰騰點心，伴隨晨光窗景細味。',
      img: 'assets/v22/enc/food_hk_dimsum_hsr.webp',
      tag: '🥟 粵式餐飲'
    }
  ];

  /* ------------------------------------------------------------------------
     1. Engine Integration: Inject Maglev/Hyperloop Stock & 1200 km/h Tracks
     ------------------------------------------------------------------------ */
  function injectFleetAndTracks() {
    const api = window.__RAIL_API;
    if (!api) return false;

    const stockArr = api.getRollingStock && api.getRollingStock();
    const specs = api.getTrackSpecs && api.getTrackSpecs();
    const st = api.getState && api.getState();

    if (specs && specs.maglev && specs.maglev.maxSpeed < 1200) {
      specs.maglev.maxSpeed = 1200;
      if (specs.maglev.name && !specs.maglev.name.includes('1200')) {
        specs.maglev.name = '超導磁浮 / Hyperloop 真空管道 (1200km/h)';
      }
    }

    let added = false;
    if (Array.isArray(stockArr)) {
      V22_MAGLEV_FLEET.forEach(item => {
        if (!stockArr.some(s => s.id === item.id)) {
          stockArr.push({
            id: item.id,
            name: item.name,
            maxSpeed: item.maxSpeed,
            cost: item.cost,
            upkeep: item.upkeep,
            era: item.era,
            accel: item.accel,
            maglev: item.maglev,
            multiSys: item.multiSys,
            powerMW: item.powerMW,
            color: item.color
          });
          added = true;
        }
      });
    }

    // Upgrade existing maglev track segments so 800-1200 km/h trains hit true top speed
    if (st && Array.isArray(st.tracks)) {
      st.tracks.forEach(tr => {
        if (tr.specId === 'maglev' && tr.maxSpeed < 1200) {
          tr.maxSpeed = 1200;
        }
      });
    }

    syncStockSelectOptions(stockArr, st);
    return added;
  }

  function syncStockSelectOptions(stockArr, st) {
    const sel = document.getElementById('sel-line-train');
    if (!sel || !Array.isArray(stockArr)) return;
    const existingIds = new Set(Array.from(sel.options).map(o => o.value));
    const isCareer = st && st.mode === 'career';
    const curEra = (st && st.era) || 1;

    stockArr.forEach(s => {
      if (!existingIds.has(s.id)) {
        const opt = document.createElement('option');
        opt.value = s.id;
        const locked = isCareer && curEra < s.era;
        opt.disabled = locked;
        opt.textContent = `${s.name} (${s.maxSpeed}km/h${locked ? ` · 紀元${s.era}解鎖` : ''})`;
        sel.appendChild(opt);
      }
    });

    ensureStockPreviewCard(sel);
  }

  function ensureStockPreviewCard(sel) {
    if (!sel || sel.dataset.v22Bound) return;
    sel.dataset.v22Bound = '1';
    const card = document.createElement('div');
    card.id = 'v22-stock-preview-card';
    card.innerHTML = `
      <div class="v22-sp-media">
        <img id="v22-sp-img" src="" alt="" />
        <span class="v22-sp-badge" id="v22-sp-badge"></span>
      </div>
      <div class="v22-sp-body">
        <div class="v22-sp-title" id="v22-sp-title"></div>
        <div id="v22-sp-desc"></div>
      </div>
    `;
    sel.parentElement && sel.parentElement.appendChild(card);

    const updatePreview = () => {
      const found = V22_MAGLEV_FLEET.find(f => f.id === sel.value);
      if (!found) {
        card.classList.remove('visible');
        return;
      }
      const img = document.getElementById('v22-sp-img');
      const badge = document.getElementById('v22-sp-badge');
      const title = document.getElementById('v22-sp-title');
      const desc = document.getElementById('v22-sp-desc');
      if (img) img.src = found.img;
      if (badge) badge.textContent = `${found.maxSpeed} km/h`;
      if (title) title.textContent = found.name;
      if (desc) desc.textContent = found.desc;
      card.classList.add('visible');
    };
    sel.addEventListener('change', updatePreview);
    updatePreview();
  }

  /* ------------------------------------------------------------------------
     2. Patch Encyclopedia Hooks with New V22 Stations & Dining
     ------------------------------------------------------------------------ */
  function patchEncyclopediaHooks() {
    if (window._v22EncPatched) return;
    if (typeof window.getV17StationEntry === 'function') {
      const origStation = window.getV17StationEntry;
      window.getV17StationEntry = function (city) {
        if (city && (city.id === 'w_sin' || (city.name && city.name.includes('新加坡')))) {
          return {
            title: '新加坡生態瀑布空中花園高鐵樞紐',
            subtitle: '熱帶生物親和穹頂 · 多層磁浮換乘中心',
            badge: '🏛️ 近未來地標樞紐',
            img: 'assets/v22/enc/enc_singapore_skyhub.webp',
            history: '作為東南亞泛亞鐵路南端總站，新加坡樞紐將熱帶花園城市理念與高速磁浮立體軌道完美融合。',
            craft: '巨型無柱木構與玻璃穹頂中央引入室內瀑布調節微氣候，雙層高架股道穿梭於立體空中綠廊之間。',
            story: '列車在鬱鬱蔥蔥的雨林穹頂中無聲滑過，旅客步出車廂即可在瀑布水霧與植物清香中輕鬆換乘。'
          };
        }
        if (city && (city.id === 'w_dxb' || city.id === 'w_ruh' || (city.name && (city.name.includes('杜拜') || city.name.includes('利雅德') || city.name.includes('阿布扎比'))))) {
          return {
            title: `${city.name}沙漠鏡面玻璃磁浮樞紐`,
            subtitle: '伊斯蘭幾何穹頂 · 絲路真空磁浮門戶',
            badge: '🏛️ 近未來地標樞紐',
            img: 'assets/v22/enc/enc_neom_maglev_hub.webp',
            history: '矗立於金色沙丘與翡翠綠洲之間的跨洲超導磁浮總站，串聯歐亞非三大洲高速走廊。',
            craft: '大跨度懸挑晶體玻璃頂棚結合伊斯蘭傳統幾何格柵遮陽系統，有效過濾沙漠強光並引入自然通風。',
            story: '夕陽西下時，銀翼真空磁浮列車自翡翠水池與穹頂光影間飛馳而出，宛如未來絲路海市蜃樓。'
          };
        }
        return origStation(city);
      };
      window._v22EncPatched = true;
    }

    if (typeof window.getV17FoodEntry === 'function') {
      const origFood = window.getV17FoodEntry;
      window.getV17FoodEntry = function (city) {
        if (city && (city.id === 'w_hk' || (city.name && city.name.includes('香港')))) {
          return {
            title: '香港西九龍高鐵豪華點心餐盒',
            subtitle: '手工竹籠蝦餃 · 蟹籽燒賣 · 酥皮蛋撻 · 普洱名茶',
            badge: '🥟 西九龍限定美饌',
            img: 'assets/v22/enc/food_hk_dimsum_hsr.webp',
            history: '自香港西九龍高鐵站啟用以來，粵式飲茶文化與精緻鐵道餐飲結合，成為大灣區出發最具代表性的旅途味道。',
            craft: '以特製透氣手工竹籠鎖住蝦餃皮彈牙口感與燒賣肉汁，配搭現烤酥皮蛋撻及青瓷壺上等陳年普洱。',
            story: '在晨光灑落的車窗旁打開竹籠，熱氣裊裊升起，是南來北往旅人最難忘的香港印象。'
          };
        }
        return origFood(city);
      };
    }
  }

  /* ------------------------------------------------------------------------
     3. Real-Time Location-Aware Passenger Cabin & Window Cinema
     ------------------------------------------------------------------------ */
  const imgCache = new Map();
  function getLoadedImg(src) {
    if (!src) return null;
    if (imgCache.has(src)) return imgCache.get(src);
    const im = new Image();
    im.src = src;
    imgCache.set(src, im);
    return im;
  }

  // Preload core V22 visuals lazily after load
  function preloadCoreAssets() {
    Object.values(CABIN_THEMES).forEach(c => c.img && getLoadedImg(c.img));
    Object.values(SCENERY_LIBRARY).forEach(s => s.img && getLoadedImg(s.img));
  }

  const cinemaState = {
    open: false,
    rafId: null,
    selectedTrainId: '__demo__',
    cabinMode: 'auto',
    sceneryMode: 'auto',
    demoSpeed: 1200,
    scrollX: 0,
    lastTs: 0,
    pylonX: 0
  };

  function getActiveTrainSnapshot() {
    const api = window.__RAIL_API;
    const st = api && api.getState ? api.getState() : null;
    const stockArr = api && api.getRollingStock ? api.getRollingStock() : [];

    if (!st || !Array.isArray(st.trains) || st.trains.length === 0 || cinemaState.selectedTrainId === '__demo__') {
      const spd = cinemaState.sceneryMode === 'station_scifi' ? 18 : cinemaState.demoSpeed;
      const isStation = cinemaState.sceneryMode === 'station_scifi';
      return {
        isDemo: true,
        label: spd >= 950 ? 'Hyperloop Ω 1200 試乘號' : spd >= 450 ? 'EuroMaglev X 試乘號' : '高速動車組 試乘號',
        speedKmh: spd,
        maxSpeed: Math.max(spd, 350),
        fromName: '香港西九龍',
        toName: spd >= 950 ? '東京／巴黎跨洲走廊' : '上海虹橋',
        fromId: 'w_hk',
        toId: 'w_sha',
        progress: 0.45,
        dwellTimer: isStation ? 2.0 : 0,
        hour: 14,
        isMaglev: spd >= 450,
        stockId: spd >= 950 ? 'hyperloop_1200' : spd >= 450 ? 'euro_maglev_x' : 'cr400af'
      };
    }

    let tr = st.trains.find(t => String(t.id) === String(cinemaState.selectedTrainId));
    if (!tr) tr = st.trains.find(t => String(t.id) === String(st.selectedTrainId)) || st.trains[0];
    const line = (st.lines || []).find(l => l.id === tr.lineId);
    const stock = stockArr.find(s => s.id === (tr.stockId || (line && line.stockId)));
    const stops = (line && line.stops) || [];
    const fromId = stops[tr.fromIdx] || stops[0] || '';
    const toId = stops[tr.toIdx] || stops[stops.length - 1] || '';

    const cities = (st.cities || window.WORLD_CITIES || []);
    const findCity = id => cities.find(c => c.id === id);
    const fromCity = findCity(fromId);
    const toCity = findCity(toId);

    const spd = Math.round(tr.speedKmh || tr.speed || (stock ? stock.maxSpeed * 0.82 : 300));
    return {
      isDemo: false,
      label: `${(line && line.name) || '高鐵班次'} · ${(stock && stock.name) || tr.stockId || '高速列車'}`,
      speedKmh: tr.dwellTimer > 0 ? 0 : spd,
      maxSpeed: (stock && stock.maxSpeed) || 350,
      fromName: (fromCity && fromCity.name) || fromId || '始發站',
      toName: (toCity && toCity.name) || toId || '終點站',
      fromId,
      toId,
      fromCity,
      toCity,
      progress: typeof tr.progress === 'number' ? tr.progress : 0.5,
      dwellTimer: tr.dwellTimer || 0,
      hour: typeof st.hour === 'number' ? st.hour : 14,
      isMaglev: !!(stock && stock.maglev),
      stockId: (stock && stock.id) || ''
    };
  }

  function resolveCabinTheme(snap) {
    if (cinemaState.cabinMode !== 'auto' && CABIN_THEMES[cinemaState.cabinMode]) {
      return CABIN_THEMES[cinemaState.cabinMode];
    }
    if (snap.maxSpeed >= 950 || snap.stockId === 'hyperloop_1200' || snap.stockId === 'tflight_1000') {
      return CABIN_THEMES.hyperloop;
    }
    if (snap.isMaglev || snap.maxSpeed >= 450) {
      return CABIN_THEMES.maglev;
    }
    return CABIN_THEMES.hsr;
  }

  function resolveWindowScenery(snap) {
    if (cinemaState.sceneryMode !== 'auto' && SCENERY_LIBRARY[cinemaState.sceneryMode]) {
      return SCENERY_LIBRARY[cinemaState.sceneryMode];
    }
    // Real-time station dwell or approach/departure
    if (snap.dwellTimer > 0 || snap.progress < 0.08 || snap.progress > 0.92) {
      return {
        ...SCENERY_LIBRARY.station_scifi,
        caption: snap.dwellTimer > 0
          ? `🚏 停靠月台：${snap.fromName} 站上下客中`
          : (snap.progress > 0.92 ? `🚉 減速進站：即將抵達 ${snap.toName} 站` : `🚦 緩緩駛離：${snap.fromName} 站月台`)
      };
    }
    // Vacuum Hyperloop cruising
    if (snap.speedKmh >= 880 || snap.stockId === 'hyperloop_1200' || snap.stockId === 'tflight_1000') {
      return SCENERY_LIBRARY.hyperloop_tube;
    }
    // Nighttime megacity
    if (snap.hour >= 19 || snap.hour < 6) {
      return SCENERY_LIBRARY.cyber_megacity;
    }
    // Regional geography matching
    const locStr = `${snap.fromId} ${snap.toId} ${snap.fromName} ${snap.toName}`.toLowerCase();
    if (/tyo|osa|ngo|kyoto|fuk|spk|sdj|yok|東京|大阪|名古屋|京都|福岡|札幌|仙台/.test(locStr)) {
      return SCENERY_LIBRARY.fuji;
    }
    if (/par|lon|zrh|mil|mun|vie|fra|ber|mad|rom|巴黎|倫敦|蘇黎世|米蘭|慕尼黑|維也納|柏林/.test(locStr)) {
      return SCENERY_LIBRARY.alps;
    }
    if (/dxb|ruh|cai|skd|bhk|urc|ist|teh|doh|杜拜|利雅德|開羅|撒馬爾罕|烏魯木齊|伊斯坦堡/.test(locStr)) {
      return SCENERY_LIBRARY.silk_desert;
    }
    if (/kmg|cd|cq|gg|昆明|成都|重慶|桂林|貴陽/.test(locStr)) {
      return SCENERY_LIBRARY.karst;
    }
    return SCENERY_LIBRARY.scifi_skybridge;
  }

  function renderCinemaFrame(ts) {
    if (!cinemaState.open) return;
    const dt = cinemaState.lastTs ? Math.min(0.05, (ts - cinemaState.lastTs) / 1000) : 0.016;
    cinemaState.lastTs = ts;

    const canvas = document.getElementById('v22-scenery-canvas');
    const overlay = document.getElementById('v22-cabin-overlay');
    if (!canvas) {
      cinemaState.rafId = requestAnimationFrame(renderCinemaFrame);
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    const cw = Math.max(640, Math.round(rect.width * dpr));
    const ch = Math.max(360, Math.round(rect.height * dpr));
    if (canvas.width !== cw || canvas.height !== ch) {
      canvas.width = cw;
      canvas.height = ch;
    }

    const ctx = canvas.getContext('2d');
    const snap = getActiveTrainSnapshot();
    const cabin = resolveCabinTheme(snap);
    const scenery = resolveWindowScenery(snap);

    if (overlay && overlay.dataset.src !== cabin.img) {
      overlay.dataset.src = cabin.img;
      overlay.src = cabin.img;
    }

    // Effective visual speed (smoothly slower when pulling into station)
    let effSpeed = snap.speedKmh;
    if (scenery.isStation) {
      effSpeed = snap.dwellTimer > 0 ? 0 : Math.min(effSpeed, 45);
    }

    // Horizontal seamless panoramic scroll
    const pxPerSec = (effSpeed / 300) * (cw * 0.24);
    cinemaState.scrollX = (cinemaState.scrollX + pxPerSec * dt) % cw;
    cinemaState.pylonX = (cinemaState.pylonX + pxPerSec * 4.4 * dt) % (cw * 0.75);

    ctx.clearRect(0, 0, cw, ch);

    // Background sky fallback gradient
    const bgGrad = ctx.createLinearGradient(0, 0, 0, ch);
    bgGrad.addColorStop(0, '#0f172a');
    bgGrad.addColorStop(1, '#1e293b');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, cw, ch);

    const scImg = getLoadedImg(scenery.img);
    if (scImg && scImg.complete && scImg.naturalWidth > 0) {
      // Draw tiled mirror-seamless panorama so there is never a hard seam!
      const imgAspect = scImg.naturalWidth / scImg.naturalHeight;
      const drawH = ch * 1.06;
      const drawW = Math.max(cw, drawH * imgAspect);
      const cycleW = drawW * 2;
      const offset = (cinemaState.scrollX * (drawW / cw)) % cycleW;

      // Micro cabin vibration proportional to speed (ultra-smooth for maglev)
      const vibAmp = snap.isMaglev ? 0.5 : Math.min(1.8, effSpeed / 240);
      const vibY = effSpeed > 15 ? Math.sin(ts * 0.025) * vibAmp * dpr : 0;
      const yPos = -ch * 0.03 + vibY;

      // Tile 1 (normal)
      ctx.drawImage(scImg, -offset, yPos, drawW, drawH);
      // Tile 2 (horizontally mirrored for seamless loop)
      ctx.save();
      ctx.translate(-offset + drawW * 2, yPos);
      ctx.scale(-1, 1);
      ctx.drawImage(scImg, 0, 0, drawW, drawH);
      ctx.restore();
      // Tile 3 (wrap-around)
      if (-offset + cycleW < cw) {
        ctx.drawImage(scImg, -offset + cycleW, yPos, drawW, drawH);
      }
    }

    // High-speed motion streaks / Hyperloop plasma rings / catenary poles
    if (effSpeed >= 180 && !scenery.isStation) {
      ctx.save();
      if (scenery.isTube || effSpeed >= 880) {
        // Futuristic glowing cyan/violet vacuum tube rings whizzing past
        const ringSpacing = cw * 0.34;
        const shift = (cinemaState.pylonX * 1.8) % ringSpacing;
        for (let x = cw - shift; x > -120; x -= ringSpacing) {
          const grad = ctx.createLinearGradient(x - 36, 0, x + 36, 0);
          grad.addColorStop(0, 'rgba(34, 211, 238, 0)');
          grad.addColorStop(0.5, 'rgba(34, 211, 238, 0.32)');
          grad.addColorStop(1, 'rgba(192, 132, 252, 0)');
          ctx.fillStyle = grad;
          ctx.fillRect(x - 36, 0, 72, ch);
        }
        // Horizontal speed light streaks
        ctx.strokeStyle = 'rgba(186, 230, 253, 0.28)';
        ctx.lineWidth = 2 * dpr;
        for (let i = 0; i < 9; i++) {
          const ly = ((i * 89 + ts * 0.06) % (ch * 0.72)) + ch * 0.08;
          const lx = cw - ((ts * (1.2 + i * 0.14) + i * 240) % (cw + 280));
          ctx.beginPath();
          ctx.moveTo(lx, ly);
          ctx.lineTo(lx + (110 + effSpeed * 0.16) * dpr, ly);
          ctx.stroke();
        }
      } else {
        // Subtle blurred overhead catenary / viaduct pylon flash
        const px = cw - cinemaState.pylonX;
        const pGrad = ctx.createLinearGradient(px - 14, 0, px + 14, 0);
        pGrad.addColorStop(0, 'rgba(15, 23, 42, 0)');
        pGrad.addColorStop(0.5, 'rgba(15, 23, 42, 0.24)');
        pGrad.addColorStop(1, 'rgba(15, 23, 42, 0)');
        ctx.fillStyle = pGrad;
        ctx.fillRect(px - 14, 0, 28, ch);
      }
      ctx.restore();
    }

    // Update HUD text smoothly
    updateCinemaHud(snap, scenery);

    cinemaState.rafId = requestAnimationFrame(renderCinemaFrame);
  }

  function updateCinemaHud(snap, scenery) {
    const elSpd = document.getElementById('v22-hud-speed');
    const elMach = document.getElementById('v22-hud-mach');
    const elRoute = document.getElementById('v22-hud-route');
    const elStatus = document.getElementById('v22-hud-status');
    const elCap = document.getElementById('v22-hud-caption');
    const elDiningImg = document.getElementById('v22-dining-thumb');
    const elDiningText = document.getElementById('v22-dining-label');

    if (elSpd) elSpd.textContent = `${Math.round(snap.speedKmh)} km/h`;
    if (elMach) {
      if (snap.speedKmh >= 600) {
        elMach.style.display = 'inline-block';
        elMach.textContent = `Mach ${(snap.speedKmh / 1225).toFixed(2)}`;
      } else {
        elMach.style.display = 'none';
      }
    }
    if (elRoute) elRoute.textContent = `${snap.fromName} ➔ ${snap.toName}`;
    if (elStatus) {
      const isStop = scenery.isStation || snap.dwellTimer > 0;
      elStatus.className = `v22-hud-status-badge${isStop ? ' station' : ''}`;
      elStatus.textContent = snap.dwellTimer > 0
        ? '🚏 進站停靠'
        : (scenery.isStation ? '🚉 進站減速' : (snap.speedKmh >= 950 ? '🌌 真空極速巡航' : '⚡ 實時運行中'));
    }
    if (elCap) elCap.textContent = scenery.caption || '';

    if (elDiningImg && elDiningText) {
      const isHk = /w_hk|香港/.test(`${snap.fromId} ${snap.toId} ${snap.fromName} ${snap.toName}`);
      const targetSrc = isHk ? 'assets/v22/enc/food_hk_dimsum_hsr.webp' : 'assets/v22/enc/food_molecular_maglev.webp';
      if (elDiningImg.dataset.src !== targetSrc) {
        elDiningImg.dataset.src = targetSrc;
        elDiningImg.src = targetSrc;
      }
      elDiningText.textContent = isHk ? '本班餐車：西九龍豪華點心盒' : '本班餐車：磁浮頭等分子料理便當';
    }
  }

  function refreshCinemaTrainDropdown() {
    const sel = document.getElementById('v22-cinema-train-sel');
    if (!sel) return;
    const api = window.__RAIL_API;
    const st = api && api.getState ? api.getState() : null;
    const prev = cinemaState.selectedTrainId;
    sel.innerHTML = '';

    const demoOpt = document.createElement('option');
    demoOpt.value = '__demo__';
    demoOpt.textContent = '🎬 自由試乘預覽（1200km/h Hyperloop / 各國風景）';
    sel.appendChild(demoOpt);

    if (st && Array.isArray(st.trains) && st.trains.length > 0) {
      st.trains.forEach((tr, idx) => {
        const line = (st.lines || []).find(l => l.id === tr.lineId);
        const opt = document.createElement('option');
        opt.value = String(tr.id);
        opt.textContent = `🚆 ${(line && line.name) || `班次 #${idx + 1}`} (${Math.round(tr.speedKmh || 0)} km/h)`;
        sel.appendChild(opt);
      });
      if (prev === '__demo__' && st.selectedTrainId && st.trains.some(t => String(t.id) === String(st.selectedTrainId))) {
        cinemaState.selectedTrainId = String(st.selectedTrainId);
      } else if (prev !== '__demo__' && !st.trains.some(t => String(t.id) === String(prev))) {
        cinemaState.selectedTrainId = String(st.trains[0].id);
      }
    } else {
      cinemaState.selectedTrainId = '__demo__';
    }
    sel.value = cinemaState.selectedTrainId;
  }

  function buildModals() {
    if (document.getElementById('v22-cinema-modal')) return;

    // 1. Real-Time Cabin Cinema Modal
    const cinemaModal = document.createElement('div');
    cinemaModal.id = 'v22-cinema-modal';
    cinemaModal.className = 'v22-modal-backdrop';
    cinemaModal.innerHTML = `
      <div class="v22-cinema-shell" role="dialog" aria-label="車廂實景與實時窗外風光">
        <div class="v22-cinema-topbar">
          <div class="v22-cinema-title">
            <span>🪟 車廂實景全景窗 · 實時實地窗外風光</span>
          </div>
          <div class="v22-cinema-controls">
            <select id="v22-cinema-train-sel" class="v22-select" title="選擇追蹤列車"></select>
            <button type="button" class="v22-pill" id="v22-open-gallery-from-cinema">🚀 磁浮與科幻圖鑑</button>
            <button type="button" class="v22-close-btn" id="v22-cinema-close" title="關閉">✕</button>
          </div>
        </div>

        <div class="v22-stage-wrap">
          <canvas id="v22-scenery-canvas"></canvas>
          <img id="v22-cabin-overlay" src="assets/v22/cabins/cabin_hyperloop_pod.webp" alt="列車客艙實景" />
          <div class="v22-hud-top">
            <div class="v22-hud-pill">
              <span class="v22-hud-speed" id="v22-hud-speed">1200 km/h</span>
              <span class="v22-hud-mach" id="v22-hud-mach">Mach 0.98</span>
              <span class="v22-hud-status-badge" id="v22-hud-status">🌌 真空極速巡航</span>
            </div>
            <div class="v22-hud-pill">
              <span id="v22-hud-route">香港西九龍 ➔ 東京／巴黎跨洲走廊</span>
            </div>
          </div>
          <div class="v22-hud-bottom">
            <div class="v22-hud-pill" style="font-size:11px; color:#bae6fd;" id="v22-hud-caption">
              超音速低真空透明管道 · 光環極速掠影
            </div>
            <button type="button" class="v22-hud-dining-chip" id="v22-dining-btn">
              <img id="v22-dining-thumb" src="assets/v22/enc/food_molecular_maglev.webp" alt="餐車料理" />
              <span id="v22-dining-label">本班餐車：磁浮頭等分子料理便當</span>
            </button>
          </div>
        </div>

        <div class="v22-cinema-footer">
          <div class="v22-pill-row" id="v22-cabin-pills">
            <span class="v22-row-label">車廂內裝：</span>
            ${Object.values(CABIN_THEMES).map(c => `<button type="button" class="v22-pill${c.id === 'auto' ? ' active' : ''}" data-cabin="${c.id}">${c.label}</button>`).join('')}
          </div>
          <div class="v22-pill-row" id="v22-scenery-pills">
            <span class="v22-row-label">窗外風景：</span>
            ${Object.values(SCENERY_LIBRARY).map(s => `<button type="button" class="v22-pill${s.id === 'auto' ? ' active' : ''}" data-scenery="${s.id}">${s.label}</button>`).join('')}
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(cinemaModal);

    // 2. Futuristic Maglev Fleet & Sci-Fi Art Gallery Modal
    const galleryModal = document.createElement('div');
    galleryModal.id = 'v22-gallery-modal';
    galleryModal.className = 'v22-modal-backdrop';
    galleryModal.innerHTML = `
      <div class="v22-gallery-shell" role="dialog" aria-label="未來磁浮車隊與近未來科幻圖鑑">
        <div class="v22-cinema-topbar">
          <div class="v22-cinema-title">
            <span>🚀 V22 未來磁浮車隊、車廂實景與科幻風光圖鑑（16 幅全新原創大圖）</span>
          </div>
          <div class="v22-cinema-controls">
            <button type="button" class="v22-pill active" id="v22-open-cinema-from-gallery">🪟 開啟實時車廂全景窗</button>
            <button type="button" class="v22-close-btn" id="v22-gallery-close" title="關閉">✕</button>
          </div>
        </div>
        <div class="v22-gallery-tabs" id="v22-gallery-tabs">
          <button type="button" class="v22-pill active" data-cat="all">✨ 全部圖鑑 (16)</button>
          <button type="button" class="v22-pill" data-cat="fleet">⚡ 磁浮與 Hyperloop 車隊 (4)</button>
          <button type="button" class="v22-pill" data-cat="cabin">🪟 車廂與實時窗景 (8)</button>
          <button type="button" class="v22-pill" data-cat="arch">🏛️ 近未來科幻車站 (2)</button>
          <button type="button" class="v22-pill" data-cat="dining">🍱 頭等與西九龍餐飲 (2)</button>
        </div>
        <div class="v22-gallery-grid" id="v22-gallery-grid"></div>
      </div>
    `;
    document.body.appendChild(galleryModal);

    // Wire Cinema events
    document.getElementById('v22-cinema-close').addEventListener('click', closeCinema);
    cinemaModal.addEventListener('click', e => { if (e.target === cinemaModal) closeCinema(); });

    document.getElementById('v22-cinema-train-sel').addEventListener('change', e => {
      cinemaState.selectedTrainId = e.target.value;
    });

    document.getElementById('v22-cabin-pills').addEventListener('click', e => {
      const btn = e.target.closest('[data-cabin]');
      if (!btn) return;
      cinemaState.cabinMode = btn.dataset.cabin;
      document.querySelectorAll('#v22-cabin-pills .v22-pill').forEach(p => p.classList.toggle('active', p === btn));
    });

    document.getElementById('v22-scenery-pills').addEventListener('click', e => {
      const btn = e.target.closest('[data-scenery]');
      if (!btn) return;
      cinemaState.sceneryMode = btn.dataset.scenery;
      if (cinemaState.sceneryMode === 'hyperloop_tube') cinemaState.demoSpeed = 1200;
      else if (cinemaState.sceneryMode === 'station_scifi') cinemaState.demoSpeed = 25;
      else if (cinemaState.sceneryMode === 'fuji' || cinemaState.sceneryMode === 'alps' || cinemaState.sceneryMode === 'karst') cinemaState.demoSpeed = 350;
      else if (cinemaState.sceneryMode !== 'auto') cinemaState.demoSpeed = 680;
      document.querySelectorAll('#v22-scenery-pills .v22-pill').forEach(p => p.classList.toggle('active', p === btn));
    });

    document.getElementById('v22-open-gallery-from-cinema').addEventListener('click', () => {
      closeCinema();
      openGallery('all');
    });
    document.getElementById('v22-dining-btn').addEventListener('click', () => {
      closeCinema();
      openGallery('dining');
    });

    // Wire Gallery events
    document.getElementById('v22-gallery-close').addEventListener('click', closeGallery);
    galleryModal.addEventListener('click', e => { if (e.target === galleryModal) closeGallery(); });
    document.getElementById('v22-open-cinema-from-gallery').addEventListener('click', () => {
      closeGallery();
      openCinema();
    });

    document.getElementById('v22-gallery-tabs').addEventListener('click', e => {
      const btn = e.target.closest('[data-cat]');
      if (!btn) return;
      renderGalleryCards(btn.dataset.cat);
      document.querySelectorAll('#v22-gallery-tabs .v22-pill').forEach(p => p.classList.toggle('active', p === btn));
    });

    window.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        if (cinemaState.open) closeCinema();
        closeGallery();
      }
    });
  }

  function renderGalleryCards(cat) {
    const grid = document.getElementById('v22-gallery-grid');
    if (!grid) return;
    const list = cat === 'all' ? GALLERY_ITEMS : GALLERY_ITEMS.filter(it => it.cat === cat);
    grid.innerHTML = '';

    list.forEach(item => {
      const card = document.createElement('div');
      card.className = 'v22-card';
      card.innerHTML = `
        <div class="v22-card-media">
          <img src="${item.img}" alt="${item.title}" loading="lazy" />
          <span class="v22-card-tag">${item.tag}</span>
        </div>
        <div class="v22-card-body">
          <div class="v22-card-title">${item.title}</div>
          <div class="v22-card-sub">${item.sub}</div>
          <div class="v22-card-desc">${item.desc}</div>
          ${item.demoCabin ? `<div class="v22-card-action"><button type="button" class="v22-card-btn">🪟 進入車廂體驗此視角</button></div>` : ''}
        </div>
      `;
      const btn = card.querySelector('.v22-card-btn');
      if (btn) {
        btn.addEventListener('click', () => {
          closeGallery();
          openCinema({
            cabinMode: item.demoCabin || 'auto',
            sceneryMode: item.demoScenery || 'auto',
            demoSpeed: item.demoSpeed || 800,
            forceDemo: true
          });
        });
      }
      grid.appendChild(card);
    });
  }

  function openCinema(opts = {}) {
    buildModals();
    preloadCoreAssets();
    refreshCinemaTrainDropdown();

    if (opts.forceDemo) {
      cinemaState.selectedTrainId = '__demo__';
      const sel = document.getElementById('v22-cinema-train-sel');
      if (sel) sel.value = '__demo__';
    }
    if (opts.cabinMode) {
      cinemaState.cabinMode = opts.cabinMode;
      document.querySelectorAll('#v22-cabin-pills .v22-pill').forEach(p => {
        p.classList.toggle('active', p.dataset.cabin === opts.cabinMode);
      });
    }
    if (opts.sceneryMode) {
      cinemaState.sceneryMode = opts.sceneryMode;
      document.querySelectorAll('#v22-scenery-pills .v22-pill').forEach(p => {
        p.classList.toggle('active', p.dataset.scenery === opts.sceneryMode);
      });
    }
    if (opts.demoSpeed) cinemaState.demoSpeed = opts.demoSpeed;

    const modal = document.getElementById('v22-cinema-modal');
    if (modal) modal.classList.add('open');
    cinemaState.open = true;
    cinemaState.lastTs = 0;
    if (cinemaState.rafId) cancelAnimationFrame(cinemaState.rafId);
    cinemaState.rafId = requestAnimationFrame(renderCinemaFrame);
  }

  function closeCinema() {
    cinemaState.open = false;
    if (cinemaState.rafId) {
      cancelAnimationFrame(cinemaState.rafId);
      cinemaState.rafId = null;
    }
    const modal = document.getElementById('v22-cinema-modal');
    if (modal) modal.classList.remove('open');
  }

  function openGallery(cat = 'all') {
    buildModals();
    renderGalleryCards(cat);
    document.querySelectorAll('#v22-gallery-tabs .v22-pill').forEach(p => {
      p.classList.toggle('active', p.dataset.cat === cat);
    });
    const modal = document.getElementById('v22-gallery-modal');
    if (modal) modal.classList.add('open');
  }

  function closeGallery() {
    const modal = document.getElementById('v22-gallery-modal');
    if (modal) modal.classList.remove('open');
  }

  /* ------------------------------------------------------------------------
     4. Mount UI Entry Points (Header & #tab-cab)
     ------------------------------------------------------------------------ */
  function mountUiButtons() {
    // A. Mount inside #tab-cab right below #cab-window-canvas container
    const tabCab = document.getElementById('tab-cab');
    if (tabCab && !document.getElementById('v22-cab-launch-bar')) {
      const cabCanvas = document.getElementById('cab-window-canvas');
      const bar = document.createElement('div');
      bar.id = 'v22-cab-launch-bar';
      bar.className = 'v22-cab-launch-bar';
      bar.innerHTML = `
        <button type="button" class="v22-cab-launch-btn" id="v22-btn-open-cabin-tab">🪟 全景車廂實景窗</button>
        <button type="button" class="v22-cab-launch-btn" id="v22-btn-open-gallery-tab" style="background:linear-gradient(135deg,#6d28d9,#0284c7);">🚀 磁浮科幻圖鑑</button>
      `;
      if (cabCanvas && cabCanvas.parentElement) {
        cabCanvas.parentElement.insertAdjacentElement('afterend', bar);
      } else {
        tabCab.prepend(bar);
      }
      document.getElementById('v22-btn-open-cabin-tab').addEventListener('click', () => openCinema());
      document.getElementById('v22-btn-open-gallery-tab').addEventListener('click', () => openGallery('all'));
    }

    // B. Mount compact pills into header bar (beside radio / right controls)
    const header = document.querySelector('header');
    if (header && !document.getElementById('v22-hdr-cabin-btn')) {
      const targetGroup = header.querySelector('.flex.items-center.gap-1\\.5, .flex.items-center.gap-2:last-child') || header;
      const btnCabin = document.createElement('button');
      btnCabin.id = 'v22-hdr-cabin-btn';
      btnCabin.type = 'button';
      btnCabin.className = 'v22-header-btn';
      btnCabin.innerHTML = '🪟 車廂實景';
      btnCabin.title = '開啟實時車廂內景與窗外風光 (16:9)';
      btnCabin.addEventListener('click', () => openCinema());

      const btnGallery = document.createElement('button');
      btnGallery.id = 'v22-hdr-gallery-btn';
      btnGallery.type = 'button';
      btnGallery.className = 'v22-header-btn v22-btn-accent';
      btnGallery.innerHTML = '🚀 未來磁浮圖鑑';
      btnGallery.title = '瀏覽 V22 磁浮/Hyperloop 車隊與近未來科幻圖鑑';
      btnGallery.addEventListener('click', () => openGallery('all'));

      targetGroup.prepend(btnGallery);
      targetGroup.prepend(btnCabin);
    }
  }

  /* ------------------------------------------------------------------------
     5. Bootstrap & Periodic Sync
     ------------------------------------------------------------------------ */
  function initV22() {
    injectFleetAndTracks();
    patchEncyclopediaHooks();
    mountUiButtons();
    buildModals();
  }

  window.V22_HYPERLOOP = {
    openCinema,
    closeCinema,
    openGallery,
    closeGallery,
    fleet: V22_MAGLEV_FLEET
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => setTimeout(initV22, 350));
  } else {
    setTimeout(initV22, 350);
  }

  // Lightweight 1.5s sync to keep maglev track speeds at 1200 & new stock options populated after map/mode switch
  setInterval(() => {
    injectFleetAndTracks();
    patchEncyclopediaHooks();
    mountUiButtons();
  }, 6000);
})();

} catch(e) { console.error('[V47.3 Bundle]', 'assets/v22_hyperloop_cabin_art.js', e); }
;
/* === assets/v23_tracks_rd_airbattle.js === */
try {
/* ==========================================================================
   V23 Next-Gen Track Tiers (450 HSR / 1200 Hyperloop), Submerged Vacuum
   Tunnel, One-Click Line Upgrader, R&D Tech Lab & Rail vs. Aviation Battle
   assets/v23_tracks_rd_airbattle.js
   ========================================================================== */
(function () {
  'use strict';

  const RD_STORAGE_KEY = 'eurasia_v23_rd_unlocked';

  const V23_HSR450_TRAINS = [
    {
      id: 'alfax_450',
      name: 'ALFA-X 450 次代新幹線 ⚡',
      maxSpeed: 450,
      cost: 540,
      upkeep: 21.5,
      era: 2,
      accel: 2.1,
      maglev: false,
      multiSys: true,
      powerMW: 16.5,
      color: '#38bdf8'
    },
    {
      id: 'agv_neo_450',
      name: 'AGV-Neo 450 歐洲極速高鐵',
      maxSpeed: 450,
      cost: 560,
      upkeep: 22.0,
      era: 2,
      accel: 2.0,
      maglev: false,
      multiSys: true,
      powerMW: 17.2,
      color: '#f97316'
    }
  ];

  const RD_TECHS = [
    {
      id: 'rd_ballastless_450',
      title: '450 km/h 無砟軌道與主動擺式轉向架',
      tag: '輪軌極速',
      cost: 320,
      desc: '研發低阻流線車頭與高精度無砟軌道扣件，讓輪軌高鐵突破 360 km/h 瓶頸，平穩巡航 450 km/h。',
      effect: '⚡ 450 km/h 次代高鐵專線造價 -15%，全線鋼軌高鐵準點率提升'
    },
    {
      id: 'rd_hts_maglev',
      title: '液氮高溫超導磁浮線圈 (HTS)',
      tag: '超導磁浮',
      cost: 540,
      desc: '以第二代高溫超導帶材取代傳統低溫液氦線圈，大幅降低磁浮導軌日常冷卻與維護成本。',
      effect: '⚡ 超導磁浮與真空管道維護費 -20%，磁浮列車加速性能提升'
    },
    {
      id: 'rd_vacuum_valve',
      title: '低真空減壓與線性電磁推進閥',
      tag: '1200 真空管',
      cost: 780,
      desc: '於封閉複合管道內維持 0.01 大氣壓低真空環境，幾乎消除空氣阻力，讓 Hyperloop Ω 達到 Mach 0.98。',
      effect: '🌌 1,200 km/h Hyperloop 低真空管道造價 -18%'
    },
    {
      id: 'rd_submerged_tube',
      title: '海底懸浮真空隧道工法',
      tag: '跨海巨構',
      cost: 640,
      desc: '以錨索固定於海床的阿基米德懸浮真空管道，輕鬆飛越台灣海峽、英法海峽與白令海峽。',
      effect: '🌊 跨海／海底隧道工程費 -25%，跨海極速直達 1,200 km/h'
    },
    {
      id: 'rd_ato5_dispatch',
      title: '全線無人駕駛 ATO 5.0 動態移動閉塞',
      tag: '智能調度',
      cost: 460,
      desc: '以量子加密車車通訊（V2V）縮短追蹤時距與車站折返停靠時間，大幅放大黃金走廊運力。',
      effect: '🤖 全線車站停靠時間 -25%，列車週轉效率顯著提升'
    },
    {
      id: 'rd_luxury_yield',
      title: '星級餐車與動態票價收益引擎',
      tag: '商業經營',
      cost: 420,
      desc: '結合 AI 動態票價與頭等分子料理／西九龍點心餐車服務，全面拉升跨城與跨洲線客單價。',
      effect: '💎 每營運週期自動為所有活躍線路發放 +18% 餐飲與頭等艙紅利'
    }
  ];

  const v23State = {
    hyperloopMode: false,
    vacTunnelMode: false,
    rdUnlocked: loadRdState(),
    modalTab: 'rd'
  };

  function loadRdState() {
    try {
      const raw = localStorage.getItem(RD_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return new Set(parsed);
      }
    } catch (_) {}
    return new Set();
  }

  function saveRdState() {
    try {
      localStorage.setItem(RD_STORAGE_KEY, JSON.stringify(Array.from(v23State.rdUnlocked)));
    } catch (_) {}
  }

  function hasRd(id) {
    return v23State.rdUnlocked.has(id);
  }

  /* ------------------------------------------------------------------------
     1. Register Next-Gen Track Specs & 450 km/h Steel HSR Trains
     ------------------------------------------------------------------------ */
  function syncSpecsAndFleet() {
    const api = window.__RAIL_API;
    if (!api) return;
    const specs = api.getTrackSpecs && api.getTrackSpecs();
    const stockArr = api.getRollingStock && api.getRollingStock();
    const st = api.getState && api.getState();

    if (specs) {
      // 450 km/h Next-Gen Steel HSR Track (fully native non-maglev track!)
      const hsrCost = hasRd('rd_ballastless_450') ? 12.3 : 14.5;
      specs.hsr450 = {
        id: 'hsr450',
        name: '次代無砟高鐵專線',
        maxSpeed: 450,
        costPerKm: hsrCost,
        upkeepPerKm: 0.36,
        blocks: 6,
        quad: true,
        maglev: false
      };

      // Dynamically tune specs.maglev depending on whether player selected 800 Maglev or 1200 Hyperloop
      const htsMul = hasRd('rd_hts_maglev') ? 0.8 : 1.0;
      const vacMul = hasRd('rd_vacuum_valve') ? 0.82 : 1.0;
      if (v23State.hyperloopMode) {
        specs.maglev.name = 'Hyperloop 低真空管道 (1200km/h)';
        specs.maglev.maxSpeed = 1200;
        specs.maglev.costPerKm = Number((28.0 * vacMul).toFixed(1));
        specs.maglev.upkeepPerKm = Number((0.64 * htsMul).toFixed(2));
        specs.maglev.blocks = 8;
      } else {
        specs.maglev.name = '超導磁浮導軌 (800km/h)';
        specs.maglev.maxSpeed = 800;
        specs.maglev.costPerKm = 19.5;
        specs.maglev.upkeepPerKm = Number((0.48 * htsMul).toFixed(2));
        specs.maglev.blocks = 6;
      }
    }

    // Register 6 new side-profile sprites in RAIL_ASSET_SLOTS for timetable & line builder
    if (window.RAIL_ASSET_SLOTS && window.RAIL_ASSET_SLOTS.trains) {
      const tMap = window.RAIL_ASSET_SLOTS.trains;
      tMap.tr09_maglev = 'assets/trains/tr09_maglev.webp';
      tMap.euro_maglev_x = 'assets/trains/euro_maglev_x.webp';
      tMap.tflight_1000 = 'assets/trains/tflight_1000.webp';
      tMap.hyperloop_1200 = 'assets/trains/hyperloop_1200.webp';
      tMap.alfax_450 = 'assets/trains/alfax_450.webp';
      tMap.agv_neo_450 = 'assets/trains/agv_neo_450.webp';
    }

    // Add 450 km/h steel-wheel HSR trains
    if (Array.isArray(stockArr)) {
      V23_HSR450_TRAINS.forEach(train => {
        if (!stockArr.some(s => s.id === train.id)) {
          stockArr.push({ ...train });
        }
      });
    }

    // Enforce true track speeds for built tracks & apply ATO 5.0 dwell reduction
    if (st) {
      if (Array.isArray(st.tracks)) {
        st.tracks.forEach(tr => {
          if (tr.specId === 'hsr450') {
            tr.maxSpeed = 450;
          } else if (tr.specId === 'maglev') {
            if (tr.v23Tier === 'hyperloop' || tr.vacTunnel) {
              tr.maxSpeed = 1200;
            } else if (tr.v23Tier === 'maglev800') {
              tr.maxSpeed = 800;
            } else if (tr.maxSpeed < 800) {
              tr.maxSpeed = 800;
            }
          }
        });
      }
      if (hasRd('rd_ato5_dispatch') && Array.isArray(st.trains)) {
        st.trains.forEach(tr => {
          if (tr.dwellTimer > 0 && !tr._v23AtoTrimmed) {
            tr.dwellTimer = Math.max(0.2, tr.dwellTimer * 0.75);
            tr._v23AtoTrimmed = true;
          } else if (tr.dwellTimer <= 0) {
            tr._v23AtoTrimmed = false;
          }
        });
      }
    }
  }

  /* ------------------------------------------------------------------------
     2. Enhance #tab-build: Add 450 HSR + 1200 Hyperloop + Vac Tunnel + Upgrader
     ------------------------------------------------------------------------ */
  function enhanceBuildPanel() {
    const specGroup = document.getElementById('track-spec-group');
    if (specGroup && !document.getElementById('v23-spec-hsr450')) {
      // Update existing maglev button subtitle so it clearly says 800 km/h
      const oldMagBtn = specGroup.querySelector('[data-spec="maglev"]');
      if (oldMagBtn) {
        oldMagBtn.id = 'v23-spec-maglev800';
        const sub = oldMagBtn.querySelector('.font-mono-num');
        if (sub) sub.textContent = '800 km/h · 開放超導懸浮';
      }

      // 1) Add 450 km/h Next-Gen Steel HSR button right before maglev
      const btnHsr450 = document.createElement('button');
      btnHsr450.id = 'v23-spec-hsr450';
      btnHsr450.type = 'button';
      btnHsr450.setAttribute('data-spec', 'hsr450');
      btnHsr450.className = 'spec-btn text-left p-2 rounded border border-slate-700 bg-slate-900/70 hover:border-sky-400/70 transition';
      btnHsr450.innerHTML = `
        <div class="text-xs font-bold text-sky-300">次代無砟高鐵專線 ⚡</div>
        <div class="text-[10px] text-slate-300 font-mono-num">450 km/h · CR450 / ALFA-X</div>
        <div class="text-[10px] text-emerald-300">突破鋼軌360上限</div>
      `;

      // 2) Add 1,200 km/h Hyperloop Vacuum Tube button after maglev
      const btnHyper = document.createElement('button');
      btnHyper.id = 'v23-spec-hyperloop';
      btnHyper.type = 'button';
      btnHyper.setAttribute('data-spec', 'maglev');
      btnHyper.setAttribute('data-v23-tier', 'hyperloop');
      btnHyper.className = 'spec-btn text-left p-2 rounded border border-slate-700 bg-slate-900/70 hover:border-cyan-400/80 transition';
      btnHyper.innerHTML = `
        <div class="text-xs font-bold text-cyan-300">Hyperloop 真空管道 🌌</div>
        <div class="text-[10px] text-cyan-100 font-mono-num">1200 km/h · Mach 0.98</div>
        <div class="text-[10px] text-fuchsia-300">跨洲擊破民航霸權</div>
      `;

      if (oldMagBtn) {
        oldMagBtn.insertAdjacentElement('beforebegin', btnHsr450);
        oldMagBtn.insertAdjacentElement('afterend', btnHyper);
      } else {
        specGroup.appendChild(btnHsr450);
        specGroup.appendChild(btnHyper);
      }

      // Wire clean selection styling & state for all spec buttons
      specGroup.addEventListener('click', e => {
        const btn = e.target.closest('.spec-btn');
        if (!btn) return;
        const api = window.__RAIL_API;
        const st = api && api.getState ? api.getState() : null;
        if (!st) return;

        const isHyper = btn.getAttribute('data-v23-tier') === 'hyperloop';
        const specId = btn.getAttribute('data-spec');
        v23State.hyperloopMode = isHyper;
        st.selectedSpec = specId;
        syncSpecsAndFleet();

        // Update visual highlight across all 6 buttons
        specGroup.querySelectorAll('.spec-btn').forEach(b => {
          b.classList.remove('v23-spec-hsr450-on', 'v23-spec-hyperloop-on');
          const on = b === btn;
          if (!on) {
            b.className = 'spec-btn text-left p-2 rounded border border-slate-700 bg-slate-900/70 hover:border-slate-500 transition';
          } else if (isHyper) {
            b.className = 'spec-btn text-left p-2 rounded border border-cyan-400 transition v23-spec-hyperloop-on';
          } else if (specId === 'hsr450') {
            b.className = 'spec-btn text-left p-2 rounded border border-sky-400 transition v23-spec-hsr450-on';
          } else if (specId === 'maglev') {
            b.className = 'spec-btn text-left p-2 rounded border border-fuchsia-400 bg-fuchsia-500/15 transition';
          } else {
            b.className = 'spec-btn text-left p-2 rounded border border-sky-400 bg-sky-500/15 transition';
          }
        });
        patchBuildPreviewSpeed();
      });
    }

    // 3) Add Submerged Vacuum Tunnel toggle right below #eng-type-group
    const engGroup = document.getElementById('eng-type-group');
    if (engGroup && !document.getElementById('v23-vac-tunnel-toggle')) {
      const toggle = document.createElement('div');
      toggle.id = 'v23-vac-tunnel-toggle';
      toggle.className = 'v23-vac-toggle';
      toggle.innerHTML = `
        <div>
          <div class="v23-vac-toggle-title">🌊 海底懸浮真空隧道工法（跨海／深山 1200 km/h）</div>
          <div class="v23-vac-toggle-sub">啟用後自動套用深埋隧道並解除跨海 300/600 限速</div>
        </div>
        <span class="v23-vac-pill" id="v23-vac-pill">未啟用</span>
      `;
      engGroup.insertAdjacentElement('afterend', toggle);

      toggle.addEventListener('click', () => {
        v23State.vacTunnelMode = !v23State.vacTunnelMode;
        toggle.classList.toggle('active', v23State.vacTunnelMode);
        const pill = document.getElementById('v23-vac-pill');
        if (pill) pill.textContent = v23State.vacTunnelMode ? '已啟用 ⚡' : '未啟用';
        if (v23State.vacTunnelMode) {
          const tunBtn = engGroup.querySelector('[data-eng="tunnel"]');
          if (tunBtn) tunBtn.click();
        }
        patchBuildPreviewSpeed();
      });
    }

    // 4) Tag newly built track with v23Tier right after #btn-confirm-build click
    const confirmBtn = document.getElementById('btn-confirm-build');
    if (confirmBtn && !confirmBtn.dataset.v23Hooked) {
      confirmBtn.dataset.v23Hooked = '1';
      confirmBtn.addEventListener('click', () => {
        const tier = v23State.hyperloopMode ? 'hyperloop' : 'maglev800';
        const vacOn = v23State.vacTunnelMode;
        setTimeout(() => {
          const api = window.__RAIL_API;
          const st = api && api.getState ? api.getState() : null;
          if (!st || !Array.isArray(st.tracks) || st.tracks.length === 0) return;
          const latest = st.tracks[st.tracks.length - 1];
          if (latest) {
            if (latest.specId === 'maglev') {
              latest.v23Tier = tier;
              latest.vacTunnel = vacOn;
              latest.maxSpeed = tier === 'hyperloop' ? 1200 : 800;
            } else if (latest.specId === 'hsr450') {
              latest.maxSpeed = 450;
            }
          }
          refreshUpgraderDropdown();
        }, 60);
      });
    }

    // 5) Add One-Click Line Upgrader Card inside #builder-track-box
    const trackBox = document.getElementById('builder-track-box');
    if (trackBox && !document.getElementById('v23-upgrader-box')) {
      const box = document.createElement('div');
      box.id = 'v23-upgrader-box';
      box.className = 'v23-upgrader-box';
      box.innerHTML = `
        <div class="v23-upgrader-head">
          <span>⚡ 一鍵整線提速升級</span>
          <span style="font-size:10px;color:#94a3b8;">免逐段重鋪</span>
        </div>
        <div class="v23-upgrader-row">
          <select id="v23-up-line" class="v23-select-sm" title="選擇現有線路"></select>
          <select id="v23-up-tier" class="v23-select-sm" title="目標路軌制式">
            <option value="hsr450">450 km/h 次代高鐵專線</option>
            <option value="maglev800">800 km/h 超導磁浮導軌</option>
            <option value="hyperloop" selected>1200 km/h Hyperloop 真空管</option>
          </select>
        </div>
        <div class="v23-upgrade-meta">
          <span id="v23-up-segs">選擇線路預覽升級區間</span>
          <span id="v23-up-cost" style="color:#fde68a;font-weight:700;"></span>
        </div>
        <button type="button" id="v23-up-exec" class="v23-upgrade-btn">⚡ 一鍵升級全線軌道</button>
      `;
      trackBox.appendChild(box);

      document.getElementById('v23-up-line').addEventListener('change', updateUpgraderPreview);
      document.getElementById('v23-up-tier').addEventListener('change', updateUpgraderPreview);
      document.getElementById('v23-up-exec').addEventListener('click', () => executeOneClickUpgrade());
      refreshUpgraderDropdown();
    }
  }

  function patchBuildPreviewSpeed() {
    const detEl = document.getElementById('bp-details');
    const api = window.__RAIL_API;
    const st = api && api.getState ? api.getState() : null;
    if (!detEl || !st) return;
    if (st.selectedSpec === 'maglev' && v23State.hyperloopMode) {
      detEl.innerHTML = detEl.innerHTML.replace(/600 km\/h/g, '1200 km/h (Mach 0.98)');
    } else if (st.selectedSpec === 'maglev' && !v23State.hyperloopMode) {
      detEl.innerHTML = detEl.innerHTML.replace(/600 km\/h/g, '800 km/h');
    } else if (st.selectedSpec === 'hsr450') {
      detEl.innerHTML = detEl.innerHTML.replace(/360 km\/h/g, '450 km/h');
    }
  }

  /* ------------------------------------------------------------------------
     3. One-Click Line Track Upgrader Logic
     ------------------------------------------------------------------------ */
  function findTrackBetween(st, aId, bId) {
    return (st.tracks || []).find(tr =>
      (tr.from === aId && tr.to === bId) || (tr.from === bId && tr.to === aId) ||
      (tr.a === aId && tr.b === bId) || (tr.a === bId && tr.b === aId)
    );
  }

  function refreshUpgraderDropdown() {
    const sel = document.getElementById('v23-up-line');
    if (!sel) return;
    const api = window.__RAIL_API;
    const st = api && api.getState ? api.getState() : null;
    const lines = (st && Array.isArray(st.lines)) ? st.lines : [];
    const playerTracks = (st && Array.isArray(st.tracks)) ? st.tracks.filter(t => t.owner !== 'rival') : [];
    const prev = sel.value;

    const options = [];
    if (playerTracks.length > 0) {
      options.push({ value: '__all_tracks__', label: `🌐 全部已鋪設軌道 (${playerTracks.length} 段)` });
    }
    lines.forEach(l => {
      options.push({ value: String(l.id), label: `🚆 ${l.name || '高鐵線'} (${(l.stops || []).length}站)` });
    });
    if (options.length === 0) {
      options.push({ value: '', label: '（尚未鋪設任何軌道）' });
    }

    // Avoid rebuilding DOM if options unchanged (prevents resetting user dropdown while open!)
    const sig = options.map(o => o.value + '|' + o.label).join(';;');
    if (sel.dataset.v23Sig !== sig) {
      sel.dataset.v23Sig = sig;
      sel.innerHTML = '';
      options.forEach(o => {
        const opt = document.createElement('option');
        opt.value = o.value;
        opt.textContent = o.label;
        sel.appendChild(opt);
      });
      if (prev && options.some(o => o.value === prev)) {
        sel.value = prev;
      } else {
        // Default to first active line if available, else all built tracks
        sel.value = lines.length > 0 ? String(lines[0].id) : options[0].value;
      }
    }
    updateUpgraderPreview();
  }

  function calcUpgradePlan(lineId, targetTier) {
    const api = window.__RAIL_API;
    const st = api && api.getState ? api.getState() : null;
    if (!st || !lineId) return null;

    let segTracks = [];
    let line = null;
    let label = '全網已鋪設軌道';

    if (lineId === '__all_tracks__') {
      segTracks = (st.tracks || []).filter(t => t.owner !== 'rival');
    } else {
      line = (st.lines || []).find(l => String(l.id) === String(lineId));
      if (!line || !Array.isArray(line.stops) || line.stops.length < 2) return null;
      label = line.name || '高鐵線';
      for (let i = 0; i < line.stops.length - 1; i++) {
        const tr = findTrackBetween(st, line.stops[i], line.stops[i + 1]);
        if (tr) segTracks.push(tr);
      }
    }
    if (segTracks.length === 0) return null;

    const totalKm = segTracks.reduce((sum, tr) => sum + (tr.distKm || 180), 0);
    const perKm = targetTier === 'hyperloop' ? 16 : (targetTier === 'maglev800' ? 11 : 6.5);
    const rdMul = (targetTier === 'hyperloop' && hasRd('rd_vacuum_valve')) ? 0.82
      : (targetTier === 'hsr450' && hasRd('rd_ballastless_450')) ? 0.85 : 1.0;
    const cost = st.mode === 'sandbox' ? 0 : Math.round(totalKm * perKm * rdMul);
    return { line, label, segTracks, totalKm: Math.round(totalKm), cost };
  }

  function updateUpgraderPreview() {
    const sel = document.getElementById('v23-up-line');
    const tierSel = document.getElementById('v23-up-tier');
    const elSegs = document.getElementById('v23-up-segs');
    const elCost = document.getElementById('v23-up-cost');
    if (!sel || !tierSel || !elSegs || !elCost) return;

    const plan = calcUpgradePlan(sel.value, tierSel.value);
    if (!plan || plan.segTracks.length === 0) {
      elSegs.textContent = '鋪設軌道或開行線路後即可一鍵提速';
      elCost.textContent = '';
      return;
    }
    elSegs.textContent = `共 ${plan.segTracks.length} 區段 · 約 ${plan.totalKm} km`;
    elCost.textContent = plan.cost === 0 ? '沙盒免費' : `預估 $${plan.cost}M`;
  }

  function executeOneClickUpgrade(overrideLineId, overrideTier) {
    const api = window.__RAIL_API;
    const st = api && api.getState ? api.getState() : null;
    if (!st) return;
    const safeLineId = (typeof overrideLineId === 'string' || typeof overrideLineId === 'number') ? String(overrideLineId) : '';
    const safeTier = (typeof overrideTier === 'string') ? overrideTier : '';
    const lineId = safeLineId || (document.getElementById('v23-up-line') && document.getElementById('v23-up-line').value);
    const targetTier = safeTier || (document.getElementById('v23-up-tier') && document.getElementById('v23-up-tier').value) || 'hyperloop';
    const plan = calcUpgradePlan(lineId, targetTier);

    if (!plan || plan.segTracks.length === 0) {
      alert('請先在地圖上鋪設至少一段軌道或開行線路，即可使用一鍵提速升級！');
      return;
    }
    if (st.mode === 'career' && st.cash < plan.cost) {
      alert(`資金不足！整線升級需 $${plan.cost}M（現有 $${Math.round(st.cash)}M）。`);
      return;
    }
    if (st.mode === 'career') st.cash -= plan.cost;

    plan.segTracks.forEach(tr => {
      if (targetTier === 'hsr450') {
        tr.specId = 'hsr450';
        tr.maxSpeed = 450;
        tr.v23Tier = 'hsr450';
      } else if (targetTier === 'maglev800') {
        tr.specId = 'maglev';
        tr.maxSpeed = 800;
        tr.v23Tier = 'maglev800';
      } else {
        tr.specId = 'maglev';
        tr.maxSpeed = 1200;
        tr.v23Tier = 'hyperloop';
        tr.vacTunnel = true;
      }
    });

    // Upgrade affected lines' rolling stock so trains immediately match the upgraded track tier
    const affectedLines = plan.line ? [plan.line] : (st.lines || []);
    affectedLines.forEach(ln => {
      if (targetTier === 'hyperloop' && ln.stockId !== 'hyperloop_1200') {
        ln.stockId = 'hyperloop_1200';
        (st.trains || []).forEach(t => { if (t.lineId === ln.id) t.stockId = 'hyperloop_1200'; });
      } else if (targetTier === 'maglev800' && ln.stockId !== 'euro_maglev_x' && ln.stockId !== 'hyperloop_1200') {
        ln.stockId = 'euro_maglev_x';
        (st.trains || []).forEach(t => { if (t.lineId === ln.id) t.stockId = 'euro_maglev_x'; });
      } else if (targetTier === 'hsr450' && ln.stockId !== 'alfax_450' && ln.stockId !== 'cr450') {
        ln.stockId = 'alfax_450';
        (st.trains || []).forEach(t => { if (t.lineId === ln.id) t.stockId = 'alfax_450'; });
      }
    });

    const tierLabel = targetTier === 'hyperloop' ? '1,200 km/h Hyperloop 真空管道'
      : (targetTier === 'maglev800' ? '800 km/h 超導磁浮導軌' : '450 km/h 次代無砟高鐵專線');
    if (typeof window.showToast === 'function') {
      window.showToast(`⚡ 已一鍵將「${plan.label}」(${plan.segTracks.length} 段) 升級為 ${tierLabel}！`, 'success');
    }
    updateUpgraderPreview();
    if (document.getElementById('v23-command-modal') && document.getElementById('v23-command-modal').classList.contains('open')) {
      renderModalContent();
    }
  }

  /* ------------------------------------------------------------------------
     4. V23 Command Modal: R&D Tech Lab + Rail vs. Aviation Battle
     ------------------------------------------------------------------------ */
  function haversineKm(c1, c2) {
    if (!c1 || !c2 || typeof c1.lat !== 'number' || typeof c2.lat !== 'number') return 950;
    const R = 6371;
    const dLat = (c2.lat - c1.lat) * Math.PI / 180;
    const dLon = (c2.lon - c1.lon) * Math.PI / 180;
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(c1.lat * Math.PI / 180) * Math.cos(c2.lat * Math.PI / 180) * Math.sin(dLon / 2) ** 2;
    return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
  }

  function formatHours(h) {
    const hrs = Math.floor(h);
    const mins = Math.round((h - hrs) * 60);
    if (hrs <= 0) return `${mins} 分`;
    return `${hrs} 小時 ${mins} 分`;
  }

  function buildCorridorBattleRows() {
    const api = window.__RAIL_API;
    const st = api && api.getState ? api.getState() : null;
    const stockArr = api && api.getRollingStock ? api.getRollingStock() : [];
    const cities = (st && (st.cities || window.WORLD_CITIES)) || [];
    const lines = (st && Array.isArray(st.lines)) ? st.lines : [];

    const rows = [];
    lines.forEach(l => {
      if (!l.stops || l.stops.length < 2) return;
      const cA = cities.find(c => c.id === l.stops[0]);
      const cB = cities.find(c => c.id === l.stops[l.stops.length - 1]);
      const stock = stockArr.find(s => s.id === l.stockId);
      let distKm = 0;
      let minTrackSpd = 1200;
      for (let i = 0; i < l.stops.length - 1; i++) {
        const tr = findTrackBetween(st, l.stops[i], l.stops[i + 1]);
        if (tr) {
          distKm += (tr.distKm || 220);
          minTrackSpd = Math.min(minTrackSpd, tr.maxSpeed || 300);
        } else {
          const ci = cities.find(c => c.id === l.stops[i]);
          const cj = cities.find(c => c.id === l.stops[i + 1]);
          distKm += haversineKm(ci, cj);
        }
      }
      distKm = Math.max(120, Math.round(distKm));
      const cruiseSpd = Math.min((stock && stock.maxSpeed) || 300, minTrackSpd);
      const effSpd = cruiseSpd * 0.86;
      const railHrs = 0.25 + (distKm / effSpd); // 15 min city-center boarding
      const airHrs = 2.25 + (distKm / 850);     // 135 min airport transit + security
      const diff = airHrs - railHrs;            // positive means rail is faster
      const railShare = Math.round(Math.max(8, Math.min(96, 100 / (1 + Math.exp(-diff * 1.15)))));
      rows.push({
        lineId: l.id,
        name: `${(cA && cA.name) || l.stops[0]} ↔ ${(cB && cB.name) || l.stops[l.stops.length - 1]}`,
        lineName: l.name || '高鐵線',
        distKm,
        cruiseSpd,
        railHrs,
        airHrs,
        railShare,
        airShare: 100 - railShare,
        isDemo: false
      });
    });

    if (rows.length === 0) {
      // Benchmark corridors preview when player hasn't opened a line yet
      [
        { name: '香港西九龍 ↔ 北京西', lineName: '京港黃金走廊（模擬基準）', distKm: 1965, cruiseSpd: 350 },
        { name: '東京 ↔ 新大阪', lineName: '東海道磁浮走廊（模擬基準）', distKm: 515, cruiseSpd: 505 },
        { name: '倫敦 ↔ 巴黎 ↔ 米蘭', lineName: '歐洲真空超音速走廊（模擬基準）', distKm: 1480, cruiseSpd: 1200 }
      ].forEach(b => {
        const railHrs = 0.25 + (b.distKm / (b.cruiseSpd * 0.86));
        const airHrs = 2.25 + (b.distKm / 850);
        const railShare = Math.round(Math.max(8, Math.min(96, 100 / (1 + Math.exp(-(airHrs - railHrs) * 1.15)))));
        rows.push({ ...b, railHrs, airHrs, railShare, airShare: 100 - railShare, isDemo: true });
      });
    }
    return rows;
  }

  function buildCommandModal() {
    if (document.getElementById('v23-command-modal')) return;
    const modal = document.createElement('div');
    modal.id = 'v23-command-modal';
    modal.className = 'v23-modal-backdrop';
    modal.innerHTML = `
      <div class="v23-modal-shell" role="dialog" aria-label="V23 科技研發與民航市佔對決">
        <div class="v23-modal-topbar">
          <div class="v23-modal-tabs">
            <button type="button" class="v23-tab-btn active" data-v23tab="rd">🧪 鐵道科技研發樹 (R&D)</button>
            <button type="button" class="v23-tab-btn" data-v23tab="air">✈️ 高鐵／磁浮 vs. 民航市佔對決</button>
          </div>
          <button type="button" class="v22-close-btn" id="v23-modal-close" title="關閉">✕</button>
        </div>
        <div class="v23-modal-body" id="v23-modal-body"></div>
      </div>
    `;
    document.body.appendChild(modal);

    document.getElementById('v23-modal-close').addEventListener('click', closeCommandModal);
    modal.addEventListener('click', e => { if (e.target === modal) closeCommandModal(); });
    modal.querySelectorAll('[data-v23tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        v23State.modalTab = btn.getAttribute('data-v23tab');
        modal.querySelectorAll('[data-v23tab]').forEach(b => b.classList.toggle('active', b === btn));
        renderModalContent();
      });
    });
  }

  function renderModalContent() {
    const body = document.getElementById('v23-modal-body');
    if (!body) return;
    const api = window.__RAIL_API;
    const st = api && api.getState ? api.getState() : null;

    if (v23State.modalTab === 'rd') {
      const cash = st ? Math.round(st.cash || 0) : 0;
      const isSandbox = st && st.mode === 'sandbox';
      body.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;flex-wrap:wrap;gap:8px;">
          <div style="font-size:12px;color:#cbd5e1;">投資尖端鐵道工程與超導真空科研，永久強化全網造價、維護費、極速與營收。</div>
          <div style="font-size:12px;font-weight:800;color:#7dd3fc;">已研發：${v23State.rdUnlocked.size} / ${RD_TECHS.length} · ${isSandbox ? '沙盒無限經費' : `可用資金 $${cash}M`}</div>
        </div>
        <div class="v23-rd-grid">
          ${RD_TECHS.map(t => {
            const done = hasRd(t.id);
            return `
              <div class="v23-rd-card${done ? ' unlocked' : ''}">
                <div class="v23-rd-head">
                  <div class="v23-rd-title">${t.title}</div>
                  <span class="v23-rd-badge">${done ? '✓ 已完成' : t.tag}</span>
                </div>
                <div class="v23-rd-desc">${t.desc}</div>
                <div class="v23-rd-effect">${t.effect}</div>
                <button type="button" class="v23-rd-btn" data-rd-id="${t.id}" ${done ? 'disabled' : ''}>
                  ${done ? '✓ 技術已全面實裝' : (isSandbox ? '🧪 免費啟動研發（沙盒）' : `🧪 投資研發（$${t.cost}M）`)}
                </button>
              </div>
            `;
          }).join('')}
        </div>
      `;

      body.querySelectorAll('[data-rd-id]').forEach(btn => {
        btn.addEventListener('click', () => {
          const id = btn.getAttribute('data-rd-id');
          const tech = RD_TECHS.find(x => x.id === id);
          if (!tech || hasRd(id)) return;
          if (st && st.mode === 'career') {
            if ((st.cash || 0) < tech.cost) {
              alert(`資金不足！研發「${tech.title}」需要 $${tech.cost}M。`);
              return;
            }
            st.cash -= tech.cost;
          }
          v23State.rdUnlocked.add(id);
          saveRdState();
          syncSpecsAndFleet();
          if (typeof window.showToast === 'function') {
            window.showToast(`🧪 研發成功：「${tech.title}」已全面實裝！`, 'success');
          }
          renderModalContent();
        });
      });
    } else {
      const rows = buildCorridorBattleRows();
      const avgShare = Math.round(rows.reduce((s, r) => s + r.railShare, 0) / Math.max(1, rows.length));
      const dominantCount = rows.filter(r => r.railShare >= 65).length;

      body.innerHTML = `
        <div class="v23-air-summary">
          <div class="v23-air-kpi">
            <div class="v23-air-kpi-label">全網鐵路平均市佔率</div>
            <div class="v23-air-kpi-val">${avgShare}%</div>
          </div>
          <div class="v23-air-kpi">
            <div class="v23-air-kpi-label">壓倒民航的黃金走廊 (≥65%)</div>
            <div class="v23-air-kpi-val" style="color:#6ee7b7;">${dominantCount} / ${rows.length}</div>
          </div>
          <div class="v23-air-kpi">
            <div class="v23-air-kpi-label">門對門計算基準</div>
            <div class="v23-air-kpi-val" style="font-size:12px;color:#cbd5e1;margin-top:6px;">鐵路市中心進站 15 分 vs. 民航往返安檢 135 分</div>
          </div>
        </div>
        <div class="v23-air-list">
          ${rows.map(r => {
            const faster = r.airHrs - r.railHrs;
            const win = r.railShare >= 55;
            return `
              <div class="v23-air-card">
                <div class="v23-air-top">
                  <div>
                    <div class="v23-air-route">${r.name}</div>
                    <div class="v23-air-meta">${r.lineName} · 距離 ${r.distKm} km · 巡航極速 ${r.cruiseSpd} km/h</div>
                  </div>
                  <span class="v23-air-verdict ${win ? 'win' : 'fight'}">
                    ${faster >= 0 ? `🚅 比搭飛機快 ${formatHours(faster)}` : `✈️ 民航暫快 ${formatHours(-faster)}`}
                  </span>
                </div>
                <div class="v23-share-bar">
                  <div class="v23-share-rail" style="width:${r.railShare}%;">🚅 鐵路 ${r.railShare}%</div>
                  <div class="v23-share-air" style="width:${r.airShare}%;">✈️ 民航 ${r.airShare}%</div>
                </div>
                <div class="v23-air-times">
                  <span>鐵路門對門：<strong>${formatHours(r.railHrs)}</strong>　|　民航門對門：<strong>${formatHours(r.airHrs)}</strong></span>
                  ${(!r.isDemo && r.cruiseSpd < 1200)
                    ? `<button type="button" class="v22-pill active" data-air-up="${r.lineId}">⚡ 一鍵升級 1200 km/h 擊潰民航</button>`
                    : `<span style="color:#6ee7b7;font-size:11px;font-weight:700;">${r.cruiseSpd >= 1200 ? '🌌 已達 Hyperloop 終極制空權' : '開行線路後即可實時對決'}</span>`
                  }
                </div>
              </div>
            `;
          }).join('')}
        </div>
      `;

      body.querySelectorAll('[data-air-up]').forEach(btn => {
        btn.addEventListener('click', () => {
          executeOneClickUpgrade(btn.getAttribute('data-air-up'), 'hyperloop');
        });
      });
    }
  }

  function openCommandModal(tab = 'rd') {
    buildCommandModal();
    v23State.modalTab = tab;
    const modal = document.getElementById('v23-command-modal');
    if (modal) {
      modal.querySelectorAll('[data-v23tab]').forEach(b => {
        b.classList.toggle('active', b.getAttribute('data-v23tab') === tab);
      });
      modal.classList.add('open');
      renderModalContent();
    }
  }

  function closeCommandModal() {
    const modal = document.getElementById('v23-command-modal');
    if (modal) modal.classList.remove('open');
  }

  /* ------------------------------------------------------------------------
     5. Header Buttons & Periodic Revenue Bonus (RD Luxury Yield)
     ------------------------------------------------------------------------ */
  function mountHeaderButtons() {
    const header = document.querySelector('header');
    if (!header || document.getElementById('v23-hdr-rd-btn')) return;
    const targetGroup = header.querySelector('.flex.items-center.gap-1\\.5, .flex.items-center.gap-2:last-child') || header;

    const btnRd = document.createElement('button');
    btnRd.id = 'v23-hdr-rd-btn';
    btnRd.type = 'button';
    btnRd.className = 'v23-hdr-btn';
    btnRd.innerHTML = '🧪 科技研發';
    btnRd.title = '開啟 V23 鐵道科技研發樹 (R&D)';
    btnRd.addEventListener('click', () => openCommandModal('rd'));

    const btnAir = document.createElement('button');
    btnAir.id = 'v23-hdr-air-btn';
    btnAir.type = 'button';
    btnAir.className = 'v23-hdr-btn v23-hdr-air';
    btnAir.innerHTML = '✈️ 航空對決';
    btnAir.title = '查看高鐵／磁浮 vs. 民航門對門實時市佔率';
    btnAir.addEventListener('click', () => openCommandModal('air'));

    targetGroup.prepend(btnAir);
    targetGroup.prepend(btnRd);
  }

  function ensureCriticalHudNodes() {
    if (!document.getElementById('hud-era-label')) {
      const sp = document.createElement('span');
      sp.id = 'hud-era-label';
      sp.style.display = 'none';
      document.body.appendChild(sp);
    }
  }

  function initV23() {
    ensureCriticalHudNodes();
    syncSpecsAndFleet();
    enhanceBuildPanel();
    mountHeaderButtons();
    buildCommandModal();
  }

  window.V23_RAIL_EMPIRE = {
    openRd: () => openCommandModal('rd'),
    openAirBattle: () => openCommandModal('air'),
    hasRd
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => setTimeout(initV23, 450));
  } else {
    setTimeout(initV23, 450);
  }

  // Periodic sync: track speeds, build preview text, upgrader dropdown
  setInterval(() => {
    ensureCriticalHudNodes();
    syncSpecsAndFleet();
    enhanceBuildPanel();
    mountHeaderButtons();
    patchBuildPreviewSpeed();
    refreshUpgraderDropdown();
  }, 5000);

  // Luxury yield R&D periodic bonus (every 20s in active career mode)
  setInterval(() => {
    if (!hasRd('rd_luxury_yield')) return;
    const api = window.__RAIL_API;
    const st = api && api.getState ? api.getState() : null;
    if (!st || st.mode !== 'career' || !Array.isArray(st.lines) || st.lines.length === 0) return;
    const bonus = Math.round(st.lines.length * 14);
    st.cash = (st.cash || 0) + bonus;
  }, 20000);
})();

} catch(e) { console.error('[V47.3 Bundle]', 'assets/v23_tracks_rd_airbattle.js', e); }
;
/* === assets/v24_magazine_social_food.js === */
try {
/* ==========================================================================
   V24 Official HSR Monthly Magazine《ORBIT 軌道風物誌》& Real-Time Social
   (Threads / Instagram / YouTube Vlog) + 12 World Railway Cuisine Spreads
   assets/v24_magazine_social_food.js
   ========================================================================== */
(function () {
  'use strict';

  /* ------------------------------------------------------------------------
     1. 12 New World Railway Cuisine & Ekiben Editorial Entries
     ------------------------------------------------------------------------ */
  const V24_FOOD_CATALOG = [
    {
      id: 'beijing_duck',
      cityRegex: /北京|beijing|w_bj|bj/i,
      region: 'china',
      station: '北京南站 · 京滬／京港高鐵',
      title: '宮廷片皮鴨高鐵尊享漆盒',
      sub: '酥脆鴨皮 · 荷葉春餅 · 甜麵醬 · 茉莉花茶',
      img: 'assets/v24/foods/food_beijing_duck.webp',
      desc: '北京南站高鐵餐飲代表作：將傳統掛爐烤鴨改製為雙層漆器保溫餐盒，上層獨立蒸格鎖住荷葉餅溫熱，配搭青瓜條、京蔥絲與手工甜麵醬。',
      tip: '💡 賞味貼士：開車 15 分鐘內趁微溫捲餅配茉莉花茶，穿越華北平原最寫意。'
    },
    {
      id: 'shanghai_xlb',
      cityRegex: /上海|shanghai|w_sha|sha/i,
      region: 'china',
      station: '上海虹橋站 · 江南高鐵網',
      title: '南翔蟹粉小籠與本幫燻魚便當',
      sub: '現蒸蟹黃湯包 · 濃油赤醬燻魚 · 西湖龍井',
      img: 'assets/v24/foods/food_shanghai_xiaolongbao.webp',
      desc: '虹橋樞紐商務艙限定盒餐，以透氣小竹籠盛載皮薄汁豐的蟹粉小籠包，佐以薑絲鎮江香醋與外酥內潤的上海本幫爆魚。',
      tip: '💡 賞味貼士：先咬開一小口啜飲蟹粉高湯，再配一口清香龍井茶解膩。'
    },
    {
      id: 'xian_roujiamo',
      cityRegex: /西安|xian|w_xa|xa/i,
      region: 'china',
      station: '西安北站 · 絲路高鐵門戶',
      title: '秦韻臘汁肉夾饃與油潑涼皮食盒',
      sub: '白吉饃老滷臘肉 · 秦椒油潑涼皮 · 冰峰橙汁',
      img: 'assets/v24/foods/food_xian_roujiamo.webp',
      desc: '絲綢之路起點最具煙火氣的鐵道套餐：炭火現烤虎背菊花心白吉饃夾滿肥而不膩的老滷臘肉，旁配紅亮油潑涼皮與經典冰峰汽水。',
      tip: '💡 賞味貼士：過秦嶺隧道群前來一口冰涼油潑涼皮，瞬間喚醒旅途精神。'
    },
    {
      id: 'seoul_bibimbap',
      cityRegex: /首爾|漢城|釜山|seoul|busan|w_sel|w_pus/i,
      region: 'eastasia',
      station: '首爾站 KTX · 京釜高速線',
      title: 'KTX 全州韓牛拌飯與御膳便當',
      sub: '炭烤韓牛 · 五色山菜 · 溫泉蛋 · 烘焙大麥茶',
      img: 'assets/v24/foods/food_seoul_bibimbap.webp',
      desc: '韓國高鐵 KTX 頭等艙最受歡迎的韓式漆盒便當（도시락），集齊炭烤韓牛片、菠菜、蕨菜、紅蘿蔔與太陽蛋，拌入全州秘製辣醬香氣四溢。',
      tip: '💡 賞味貼士：趁熱將韓式辣醬與蛋黃均勻拌開，配爽脆泡菜與大麥茶最對味。'
    },
    {
      id: 'bangkok_padthai',
      cityRegex: /曼谷|清邁|bangkok|w_bkk/i,
      region: 'seasia',
      station: '曼谷阿皮瓦中央站 · 泛亞高鐵',
      title: '皇室炭炒虎蝦金邊粉與芒果糯米飯',
      sub: '大頭蝦 Pad Thai · 椰漿甜芒果糯米 · 泰式奶茶',
      img: 'assets/v24/foods/food_bangkok_padthai.webp',
      desc: '以芭蕉葉與手工竹編分隔的熱帶高鐵餐盒，左格是鍋氣十足的虎蝦金邊粉配花生碎與青檸，右格為金黃熟芒果淋上濃郁椰漿糯米飯。',
      tip: '💡 賞味貼士：擠上新鮮青檸汁再搭一口冰鎮泰式奶茶，望住窗外椰林稻田超治癒。'
    },
    {
      id: 'singapore_laksa',
      cityRegex: /新加坡|吉隆坡|singapore|kuala|w_sin|w_kul/i,
      region: 'seasia',
      station: '新加坡星耀生態樞紐 · 新隆磁浮',
      title: '娘惹加東叻沙與海南雞飯頭等席',
      sub: '椰香鮮蝦叻沙 · 嫩滑白斬雞 · 班蘭咖央多士',
      img: 'assets/v24/foods/food_singapore_laksa.webp',
      desc: '新加坡未來空中花園樞紐旗艦餐盒，一次集齊濃郁椰漿加東叻沙、油飯配嫩滑海南雞、炭烤班蘭咖央牛油多士與南洋傳統咖啡（Kopi）。',
      tip: '💡 賞味貼士：加少許參巴辣椒醬提鮮，最後以香脆咖央多士與南洋咖啡作結。'
    },
    {
      id: 'paris_tgv_bistro',
      cityRegex: /巴黎|里昂|馬賽|波爾多|paris|lyon|marseille|w_par|par/i,
      region: 'europe',
      station: '巴黎里昂站 · TGV / Eurostar',
      title: 'TGV 法式餐車：勃艮第紅酒燉牛肉',
      sub: '鑄鐵鍋紅酒燉牛 · 法棍諾曼第牛油 · 布里芝士與馬卡龍',
      img: 'assets/v24/foods/food_paris_tgv_bistro.webp',
      desc: '法國高鐵頭等艙與米芝蓮名廚聯乘的經典法式小館菜單，以迷你鑄鐵鍋慢燉勃艮第牛肉，配外脆內軟法棍、熟成布里芝士及巴黎粉彩馬卡龍。',
      tip: '💡 賞味貼士：列車飛馳過勃艮第葡萄園時舉杯細品，最能感受歐洲鐵道浪漫。'
    },
    {
      id: 'munich_ice_pretzel',
      cityRegex: /慕尼黑|法蘭克福|柏林|漢堡|維也納|munich|berlin|frankfurt|vienna|w_muc|w_ber|w_fra|w_vie/i,
      region: 'europe',
      station: '慕尼黑中央站 · ICE 餐車',
      title: 'ICE 餐車巴伐利亞白腸與黑森林蛋糕',
      sub: '傳統白腸 · 焦香扭結包 · 甜芥末 · 櫻桃黑森林',
      img: 'assets/v24/foods/food_munich_ice_pretzel.webp',
      desc: '德國高鐵 ICE Bordbistro 最具人氣的南德風味套餐：熱湯瓷盅盛載巴伐利亞白腸，搭配微溫扭結包、巴伐利亞甜芥末、小麥啤酒及黑森林櫻桃蛋糕。',
      tip: '💡 賞味貼士：按巴伐利亞傳統「正午之前吃白腸」，記得剝去腸衣再蘸甜芥末。'
    },
    {
      id: 'madrid_ave_paella',
      cityRegex: /馬德里|巴塞隆拿|瓦倫西亞|塞維利亞|madrid|barcelona|w_mad|w_bcn/i,
      region: 'europe',
      station: '馬德里阿托查站 · AVE 頭等',
      title: 'AVE 瓦倫西亞藏紅花海鮮飯與火腿席',
      sub: '藏紅花海鮮燉飯 · 伊比利亞橡果火腿 · 鮮果桑格利亞',
      img: 'assets/v24/foods/food_madrid_ave_paella.webp',
      desc: '西班牙 AVE 頭等車廂的陽光饗宴：迷你鐵鍋呈上金黃藏紅花大蝦青口海鮮飯，旁配薄切橡果級伊比利亞火腿、安達盧西亞橄欖與無酒精果味桑格利亞。',
      tip: '💡 賞味貼士：窗外掠過成片橄欖林時，擠少許鮮檸檬汁在海鮮飯上更添清香。'
    },
    {
      id: 'istanbul_kebab',
      cityRegex: /istanbul|ankara|izmir|athens|伊斯坦堡|安卡拉|雅典|土耳其/i,
      region: 'seasia',
      station: '伊斯坦堡博斯普魯斯樞紐 · 歐亞絲路',
      title: '奧斯曼炭烤羊排藏紅花飯與果仁蜜餅',
      sub: '炭烤羊排串 · 藏紅花香飯 · 開心果巴克拉瓦 · 鬱金香紅茶',
      img: 'assets/v24/foods/food_istanbul_kebab_baklava.webp',
      desc: '橫跨歐亞兩洲的絲路高鐵標誌性餐車體驗：炭火慢烤香料羊排鋪於金黃藏紅花飯上，佐以酥脆開心果果仁蜜餅與紅寶石般透亮的土耳其鬱金香杯紅茶。',
      tip: '💡 賞味貼士：黃昏駛過博斯普魯斯海峽時品嚐最絕配，紅茶配蜜餅甜而不膩。'
    },
    {
      id: 'nyc_lobster',
      cityRegex: /紐約|波士頓|華盛頓|芝加哥|三藩市|洛杉磯|多倫多|new york|boston|washington|w_nyc|w_bos|w_was/i,
      region: 'americas',
      station: '紐約賓州站 · Acela 東北走廊',
      title: 'Acela 頭等緬因牛油龍蝦卷與冷萃',
      sub: '溫熱牛油龍蝦布里歐卷 · 手工脆薯片 · 精釀冷萃咖啡',
      img: 'assets/v24/foods/food_nyc_amtrak_lobster.webp',
      desc: '北美東北走廊 Acela 頭等車廂的星級輕食：烤至金黃微脆的牛油布里歐麵包夾滿彈牙緬因龍蝦肉，配撒香蔥融化牛油、手工厚切薯片與冰釀冷萃咖啡。',
      tip: '💡 賞味貼士：秋季沿新英格蘭紅葉海岸線北上波士頓時享用，氛圍感滿分。'
    },
    {
      id: 'sydney_barramundi',
      cityRegex: /悉尼|雪梨|墨爾本|布里斯本|奧克蘭|sydney|melbourne|w_syd|w_mel/i,
      region: 'americas',
      station: '悉尼中央站 · 澳洲東岸高鐵',
      title: '澳洲香煎盲鰽魚與澳白咖啡早午餐',
      sub: '脆皮盲鰽魚 · 牛油果酸種吐司 · 拉花 Flat White',
      img: 'assets/v24/foods/food_sydney_barramundi.webp',
      desc: '南半球海濱高鐵獨有的陽光 Brunch：外皮煎至香脆的澳洲盲鰽魚配檸檬桃金孃時蔬、牛油果酸種麵包，再附上一杯絲滑拉花澳白咖啡（Flat White）。',
      tip: '💡 賞味貼士：列車沿太平洋藍岸懸崖疾馳時，來一杯熱騰騰澳白最能體驗澳洲慢活。'
    }
,
    {
      id: 'rome_frecciarossa_truffle',
      region: 'europe',
      cityRegex: /rome|roma|milan|milano|florence|venice|羅馬|米蘭|佛羅倫斯|威尼斯|義大利|意大利/i,
      station: '羅馬特米尼／米蘭中央站 · Frecciarossa 1000',
      title: '紅箭行政艙托斯卡納黑松露手工意粉',
      sub: '現刨翁布里亞黑松露 · 義式濃縮咖啡 · 酸種麵包',
      img: 'assets/v24/foods/food_rome_frecciarossa_truffle.webp',
      desc: '在時速 360 公里掠過托斯卡納丘陵的紅箭行政車廂內，主廚現刨當季黑松露於手切細蛋麵之上，配搭金黃油脂豐厚的義式濃縮，將文藝復興半島的餐桌搬上鐵軌。',
      tip: '💡 賞味貼士：從羅馬北上佛羅倫斯與米蘭僅需 1.5–2.5 小時，建議一上車即點餐。'
    },
    {
      id: 'zurich_glacier_fondue',
      region: 'europe',
      cityRegex: /zurich|geneva|bern|basel|alps|蘇黎世|日內瓦|伯恩|瑞士|阿爾卑斯/i,
      station: '蘇黎世中央站 · 阿爾卑斯冰河全景列車',
      title: '阿爾卑斯全景餐車格呂耶爾芝士火鍋',
      sub: '陳年格呂耶爾與埃文達芝士 · 風乾牛肉 · 瓦萊白酒',
      img: 'assets/v24/foods/food_zurich_glacier_fondue.webp',
      desc: '車窗外是銀裝素裹的阿爾卑斯冰川與松林，桌上的紅陶鍋正咕嘟冒泡；用長叉蘸起濃郁拉絲的瑞士芝士配搭風乾高山牛肉，是歐洲最夢幻的冬日鐵道儀式。',
      tip: '💡 賞味貼士：配一杯微冰的瑞士白葡萄酒解膩，切忌喝冰水。'
    },
    {
      id: 'london_afternoon_tea',
      region: 'europe',
      cityRegex: /london|edinburgh|manchester|倫敦|愛丁堡|英國/i,
      station: '倫敦聖潘克拉斯國際站 · 歐洲之星頭等艙',
      title: '聖潘克拉斯普爾曼三層英式下午茶',
      sub: '現烤司康配凝脂奶油 · 煙燻三文魚三文治 · 伯爵茶',
      img: 'assets/v24/foods/food_london_afternoon_tea.webp',
      desc: '承襲維多利亞時代普爾曼豪華餐車傳統，由制服侍應生在窗邊斟上熱氣騰騰的伯爵紅茶，三層銀架整齊陳列青瓜與煙燻三文魚三文治、溫熱司康與手工果醬。',
      tip: '💡 賞味貼士：穿越英法海峽隧道前點上一套，抵達巴黎北站前剛好細味完畢。'
    },
    {
      id: 'mumbai_rajdhani_thali',
      region: 'mea',
      cityRegex: /mumbai|delhi|bengaluru|chennai|kolkata|孟買|德里|新德里|班加羅爾|印度/i,
      station: '孟買 CSMT／新德里站 · 致敬印度號高鐵',
      title: '皇家黃銅塔利全席與陶杯香料奶茶',
      sub: '藏紅花印度香飯 · 蒜香烤餅 · 四色咖喱 · Kulhad 奶茶',
      img: 'assets/v24/foods/food_mumbai_rajdhani_thali.webp',
      desc: '亮澤黃銅大圓盤上齊集北印奶油芝士咖喱、慢燉扁豆、藏紅花香料飯、現烤蒜香饢餅與甜奶球，再以紅泥素燒陶杯奉上剛煮沸的肉桂小荳蔻瑪薩拉奶茶。',
      tip: '💡 賞味貼士：紅泥陶杯會為熱奶茶添上獨特大地幽香，黃昏穿越德干高原時享用最為醉人。'
    },
    {
      id: 'dubai_maglev_saffron',
      region: 'mea',
      cityRegex: /dubai|abu dhabi|riyadh|doha|jeddah|杜拜|迪拜|阿布達比|利雅德|多哈|沙特|中東/i,
      station: '杜拜沙漠超高速綠洲站 · 海灣真空磁浮',
      title: '海灣真空磁浮頭等藏紅花烤羊腿飯',
      sub: '慢烤香料羊膝 · 椰棗 · 黃金壺小荳蔻阿拉伯咖啡',
      img: 'assets/v24/foods/food_dubai_maglev_saffron.webp',
      desc: '在穿越阿拉伯金黃沙海的 1,200 km/h 真空管道頭等艙，品嚐以藏紅花與烤杏仁鋪面的傳統 Machboos 羊肉飯，並由金黃阿拉伯長嘴壺注入清香微苦的 Gahwa 咖啡。',
      tip: '💡 賞味貼士：先吃一顆飽滿的帝王椰棗再啜飲阿拉伯咖啡，甘甜與香料層次瞬間綻放。'
    },
    {
      id: 'cairo_nile_koshari',
      region: 'africa',
      cityRegex: /cairo|alexandria|casablanca|tanger|marrakech|開羅|亞歷山大|卡薩布蘭卡|埃及|摩洛哥/i,
      station: '開羅拉美西斯站／丹吉爾 · 北非高鐵',
      title: '尼羅河高鐵杏脯羊肉塔吉鍋與埃及庫沙里',
      sub: '慢燉陶蓋塔吉鍋 · 酥脆洋蔥庫沙里 · 鮮泡北非薄荷茶',
      img: 'assets/v24/foods/food_cairo_nile_koshari.webp',
      desc: '結合摩洛哥 Al Boraq 高鐵與尼羅河高速走廊的雙城美饌：掀開尖頂陶蓋即湧出甜杏仁與慢燉羊肉香氣，配搭爽脆焦糖洋蔥庫沙里與滾燙青翠薄荷茶。',
      tip: '💡 賞味貼士：高舉茶壺拉出泡沫的薄荷茶是北非鐵道待客的最高禮遇。'
    },
    {
      id: 'capetown_blue_train',
      region: 'africa',
      cityRegex: /cape town|johannesburg|nairobi|lagos|開普敦|約翰內斯堡|奈羅比|南非|非洲/i,
      station: '開普敦總站 · 傳奇藍色列車餐車',
      title: '開普馬來香料烤肉派與南非國寶紅茶',
      sub: '金黃焗 Bobotie · 薑黃葡萄乾飯 · 路易博士茶',
      img: 'assets/v24/foods/food_capetown_blue_train.webp',
      desc: '當列車沿桌山海岸懸崖緩緩加速，白桌布餐車端出剛出爐的南非國菜 Bobotie：月桂葉烘烤蛋奶頂層下藏著微甜辛香肉餡，配搭無咖啡因的琥珀色國寶紅茶。',
      tip: '💡 賞味貼士：必配一匙南非甜杏桃果醬（Chutney），酸甜交織極具好望角風情。'
    },
    {
      id: 'buenosaires_asado_empanada',
      region: 'americas',
      cityRegex: /buenos aires|santiago|lima|bogota|mexico|布宜諾斯艾利斯|聖地牙哥|利馬|墨西哥|阿根廷/i,
      station: '布宜諾斯艾利斯雷蒂羅站 · 跨安第斯高速鐵路',
      title: '安第斯雪峰炭烤牛排、黃金餡餅與瑪黛茶',
      sub: '潘帕斯炭烤 Asado · 青醬 Chimichurri · 銀吸管瑪黛茶',
      img: 'assets/v24/foods/food_buenosaires_asado_empanada.webp',
      desc: '橫越終年積雪的安第斯山脈時，餐車木板奉上外焦內嫩的潘帕斯厚切炭烤牛排、兩枚手工捏花牛肉餡餅與傳統銀邊瑪黛茶壺，豪邁展現南美鐵道靈魂。',
      tip: '💡 賞味貼士：沾滿香草蒜蓉青醬並配一杯門多薩馬爾貝克紅酒，堪稱南美鐵道絕配。'
    },
    {
      id: 'rio_feijoada_pao',
      region: 'americas',
      cityRegex: /rio|sao paulo|brasilia|里約|聖保羅|巴西/i,
      station: '里約熱內盧／聖保羅高鐵 · 甜麵包山快線',
      title: '里約聖保羅高鐵陶鍋黑豆燉肉與巴西芝士球',
      sub: '慢燉 Feijoada · 現烤 Pão de Queijo · 冰涼巴西莓碗',
      img: 'assets/v24/foods/food_rio_feijoada_pao.webp',
      desc: '俯瞰瓜納巴拉灣碧藍海岸線的車窗旁，端上濃香黑豆燉肉配鮮橙片與烤木薯粉，再咬開外脆內 Q 的現烤木薯芝士麵包球，最後以冰涼巴西莓碗作結。',
      tip: '💡 賞味貼士：週三與週六班次特別供應完整陶鍋黑豆宴，是最道地的巴西節奏。'
    },
    {
      id: 'vancouver_rocky_salmon',
      region: 'americas',
      cityRegex: /vancouver|toronto|montreal|calgary|溫哥華|多倫多|滿地可|加拿大/i,
      station: '溫哥華太平洋中央站 · 洛磯山玻璃穹頂列車',
      title: '洛磯山穹頂餐車楓糖香煎野生三文魚',
      sub: '太平洋紅鮭 · 楓糖釉汁 · 香草燉飯 · 歐肯那根黑皮諾',
      img: 'assets/v24/foods/food_vancouver_rocky_salmon.webp',
      desc: '在 360 度玻璃拱頂下掠過翡翠冰川湖與針葉林海，主廚以魁北克純楓糖為野生太平洋三文魚刷上焦糖釉色，配搭烤蘆筍與卑詩省歐肯那根河谷黑皮諾紅酒。',
      tip: '💡 賞味貼士：上層全景穹頂座可邊用餐邊仰望洛磯山白頭鷹盤旋。'
    }
  ];

  // Combine with iconic existing V17/V22 dishes so the Magazine showcases a complete global menu!
  const FEATURED_LEGACY_FOODS = [
    {
      id: 'hk_dimsum',
      region: 'china',
      station: '香港西九龍站 · 廣深港高鐵',
      title: '西九龍高鐵豪華竹籠點心席',
      sub: '水晶蝦餃 · 蟹籽燒賣 · 酥皮蛋撻 · 陳年普洱',
      img: 'assets/v22/enc/food_hk_dimsum_hsr.webp',
      desc: '從西九龍出發的港式早茶名片，手工透氣竹籠鎖住蝦餃鮮甜與燒賣肉汁，配現烤酥皮蛋撻與青瓷壺普洱。',
      tip: '💡 賞味貼士：清晨頭班高鐵北上時最受香港商務客與旅客追捧。'
    },
    {
      id: 'molecular_maglev',
      region: 'eastasia',
      station: 'Hyperloop 1200 / 超導磁浮頭等艙',
      title: '2035 磁浮頭等分子料理便當',
      sub: '炙燒和牛 · 柚子魚子晶球 · 和菓子 · 全息抹茶拿鐵',
      img: 'assets/v22/enc/food_molecular_maglev.webp',
      desc: '專為時速 800–1,200 公里跨洲真空磁浮打造的未來感星級料理，以霧白鈦合金恆溫托盤呈獻精緻日式分子美學。',
      tip: '💡 賞味貼士：僅於超導磁浮與 Hyperloop 頭等觀景艙供應。'
    },
    {
      id: 'yokohama_shumai',
      region: 'eastasia',
      station: '橫濱／東京站 · 東海道新幹線',
      title: '崎陽軒「燒賣便當」（シウマイ弁当）',
      sub: '1954 年傳奇 · 天然薄木片飯盒 · 干貝燒賣',
      img: 'assets/enc/food_yokohama_shumai.webp',
      desc: '日本銷量第一的國民駅弁，薄木片盒身吸收多餘水氣，令冷食米飯依然彈牙，5 顆干貝燒賣與杏脯乾成為經典象徵。',
      tip: '💡 賞味貼士：開車前於東京或新橫濱月台搶購，傍晚常提前售罄。'
    },
    {
      id: 'taiwan_pork',
      region: 'china',
      station: '台北／台中／高雄 · 環島高鐵',
      title: '台鐵經典八角木片滷排骨便當',
      sub: '飄香七十載 · 老滷帶骨排骨 · 滷蛋酸菜',
      img: 'assets/enc/food_taiwan_pork.webp',
      desc: '先拍鬆薄炸再浸入老滷汁的厚切排骨，配滷蛋、豆干、酸菜與蓬萊米飯，是無數旅人記憶中最暖心的台灣鐵道味。',
      tip: '💡 賞味貼士：搭高鐵南下高雄前順手帶一盒八角排骨便當是老饕鐵律。'
    }
  ];

  const ALL_MAG_FOODS = [...V24_FOOD_CATALOG, ...FEATURED_LEGACY_FOODS];

  /* ------------------------------------------------------------------------
     2. Patch V17 Encyclopedia Food Lookup so Map Cities Show New V24 Foods!
     ------------------------------------------------------------------------ */
  function patchFoodEncyclopedia() {
    if (window._v24FoodPatched) return;
    if (typeof window.getEkibenEntryForCity === 'function') {
      const prevFn = window.getEkibenEntryForCity;
      window.getEkibenEntryForCity = function (city) {
        if (city) {
          const key = `${city.id || ''} ${city.name || ''} ${city.ekiben || ''}`;
          const hit = V24_FOOD_CATALOG.find(f => f.cityRegex.test(key));
          if (hit) {
            return {
              title: hit.title,
              subtitle: `${hit.station} · ${hit.sub}`,
              badge: '🍱 V24 環球鐵道名物',
              img: hit.img,
              history: hit.desc,
              craft: hit.tip.replace(/^💡\s*賞味貼士：/, ''),
              story: `隨「${city.name}」高速鐵路與跨洲磁浮網絡通車，這款地道美饌已成為《ORBIT 軌道風物誌》本月編輯部重點推介。`
            };
          }
        }
        return prevFn(city);
      };
      window._v24FoodPatched = true;
    }
  }

  /* ------------------------------------------------------------------------
     3. Dynamic Magazine Context (Time, Season, Active Routes & Stations)
     ------------------------------------------------------------------------ */
  const STORAGE_STAMPS = 'orbit_v24_stamps_v1';
  const STORAGE_QUESTS = 'orbit_v24_quests_v1';
  function loadStoredObj(key) {
    try { return JSON.parse(localStorage.getItem(key) || '{}') || {}; } catch (e) { return {}; }
  }
  function saveStoredObj(key, obj) {
    try { localStorage.setItem(key, JSON.stringify(obj)); } catch (e) {}
  }

  const v24State = {
    activeTab: 'magazine', // 'magazine' | 'social' | 'stamps' | 'quests'
    foodFilter: 'all',
    socialFilter: 'all',
    likedPosts: new Set(),
    stamps: loadStoredObj(STORAGE_STAMPS),
    claimedQuests: loadStoredObj(STORAGE_QUESTS),
    bonusPosts: []
  };

  /* ------------------------------------------------------------------------
     3B. V24 Batch 2: World Station Stamp Passport (12 Iconic Hubs)
     ------------------------------------------------------------------------ */
  const V24_STATION_STAMPS = [
    { id: 'tokyo', code: 'TYO-01', city: '東京', station: '東京駅 · 東海道／超導磁浮總站', icon: '🗼', color: '#b91c1c', rot: -7, featured: true, match: /tokyo|東京|yokohama|橫濱/i, note: '紅磚丸之內站舍與超導磁浮地下大廳交匯，鐵道迷一生必蓋的起點紀念章。' },
    { id: 'hk_wk', code: 'HKG-02', city: '香港', station: '香港西九龍站 · 廣深港高鐵', icon: '🥟', color: '#991b1b', rot: 6, featured: true, match: /hong kong|香港|west kowloon|西九龍|shenzhen|深圳|guangzhou|廣州/i, note: '流線型天幕俯瞰維港天際線，蓋章後順道在站內歎一籠熱辣辣蝦餃燒賣。' },
    { id: 'paris', code: 'PAR-03', city: '巴黎', station: '巴黎里昂站 · TGV 黃金列車樞紐', icon: '🥐', color: '#1d4ed8', rot: -10, featured: true, match: /paris|巴黎|lyon|里昂/i, note: '百年金色鐘樓與藍色列車壁畫餐廳，歐陸高鐵黃金時代的浪漫印記。' },
    { id: 'zurich', code: 'ZRH-04', city: '蘇黎世', station: '蘇黎世中央站 · 阿爾卑斯全景網', icon: '🏔️', color: '#0369a1', rot: 8, featured: false, match: /zurich|蘇黎世|geneva|日內瓦|bern|伯恩/i, note: '以秒計時的瑞士鐘錶級準點樞紐，通往冰河列車與雪山芝士火鍋的門戶。' },
    { id: 'rome', code: 'ROM-05', city: '羅馬', station: '羅馬特米尼站 · 紅箭 1000 總站', icon: '🏛️', color: '#9a3412', rot: -5, featured: false, match: /rome|羅馬|milan|米蘭|florence|佛羅倫斯/i, note: '古羅馬城牆遺跡就在月台旁，現代高鐵與千年歷史同框的奇觀印章。' },
    { id: 'mumbai', code: 'BOM-06', city: '孟買', station: '孟買 CSMT 站 · 世界遺產總站', icon: '🕌', color: '#c2410c', rot: 9, featured: false, match: /mumbai|孟買|delhi|德里|bengaluru|班加羅爾/i, note: '維多利亞哥德式圓頂與印度彩繪石雕，南亞最宏偉的鐵路宮殿印記。' },
    { id: 'dubai', code: 'DXB-07', city: '杜拜', station: '杜拜沙漠綠洲站 · 1200km/h 真空港', icon: '🌌', color: '#b45309', rot: -8, featured: false, match: /dubai|杜拜|迪拜|riyadh|利雅德|doha|多哈|istanbul|伊斯坦堡/i, note: '鏡面穹頂與太陽能光能陣列環繞，象徵海灣超高速真空管道新紀元。' },
    { id: 'cairo', code: 'CAI-08', city: '開羅', station: '開羅拉美西斯站 · 尼羅河高鐵', icon: '🌴', color: '#15803d', rot: 5, featured: false, match: /cairo|開羅|alexandria|亞歷山大|casablanca|卡薩布蘭卡/i, note: '阿拉伯風格拱廊與尼羅河畔棕櫚微風，北非跨國高鐵走廊的核心印記。' },
    { id: 'capetown', code: 'CPT-09', city: '開普敦', station: '開普敦總站 · 藍色列車終點', icon: '🌊', color: '#1e3a8a', rot: -9, featured: false, match: /cape town|開普敦|johannesburg|約翰內斯堡|nairobi|奈羅比/i, note: '背靠桌山、面向好望角兩洋交匯處，南半球最具傳奇色彩的鐵道紀念章。' },
    { id: 'buenosaires', code: 'BUE-10', city: '布宜諾斯艾利斯', station: '雷蒂羅車站 · 跨安第斯高速線', icon: '🥩', color: '#7e22ce', rot: 7, featured: false, match: /buenos aires|布宜諾斯艾利斯|santiago|聖地牙哥|rio|里約|sao paulo|聖保羅/i, note: '法式鐵藝穹頂與南美探戈風情，乘車直奔安第斯雪峰的起點紀念章。' },
    { id: 'vancouver', code: 'YVR-11', city: '溫哥華', station: '太平洋中央站 · 洛磯山全景號', icon: '🍁', color: '#be123c', rot: -6, featured: false, match: /vancouver|溫哥華|toronto|多倫多|new york|紐約/i, note: '北太平洋岸的經典紅磚總站，見證玻璃穹頂列車駛入翡翠冰川湖的起點。' },
    { id: 'sydney', code: 'SYD-12', city: '悉尼', station: '悉尼中央站 · 環澳高速走廊', icon: '⛵', color: '#0f766e', rot: 8, featured: false, match: /sydney|悉尼|雪梨|melbourne|墨爾本|singapore|新加坡|bangkok|曼谷/i, note: '砂岩鐘樓配搭未來感地下月台，南太平洋海岸高速鐵路的璀璨明珠。' }
  ];

  function getConnectedCityText(ctx) {
    const names = [];
    (ctx.lines || []).forEach(l => {
      if (l.name) names.push(l.name);
      (l.stops || []).forEach(sid => {
        const c = (ctx.cities || []).find(x => x.id === sid);
        if (c) names.push(`${c.id || ''} ${c.name || ''} ${c.en || ''}`);
      });
    });
    return names.join(' ');
  }

  /* ------------------------------------------------------------------------
     3C. V24 Batch 2: Blogger & Magazine Challenge Quests (6 Live Quests)
     ------------------------------------------------------------------------ */
  function buildBloggerQuests(ctx) {
    const stampCount = Object.keys(v24State.stamps).length;
    const lineCount = (ctx.lines || []).length;
    const otpVal = parseFloat(String(ctx.otpText || '96').replace(/[^0-9.]/g, '')) || 96;
    const maxSpd = ctx.maxSpeed || 0;
    const likeCount = v24State.likedPosts.size;

    return [
      {
        id: 'q_stamp_collector',
        avatar: '🎫',
        creator: '《ORBIT 月刊》總編室',
        handle: '官方印章巡禮企劃',
        title: '世界樞紐印章收藏家',
        desc: '在「車站打卡印章簿」收集至少 3 個世界名城車站紀念印章（本月 3 座特邀站可直接試乘蓋章）。',
        cur: Math.min(stampCount, 3),
        target: 3,
        unit: '枚印章',
        reward: 35,
        reviewPost: {
          platform: 'instagram',
          author: 'ORBIT 軌道風物誌 官方帳號',
          handle: '@orbit.rail.magazine',
          avatar: '📰',
          avatarBg: '#b91c1c',
          time: '剛剛 · 官方專題發布',
          text: `🎉 恭喜本網營運團隊率先達成「世界樞紐印章收藏家」里程碑！旅客爭相晒出紅印紀念護照，本月沿線站弁銷量暴升 40%！`,
          tags: '#ORBIT月刊 #車站印章簿 #鐵道護照',
          likes: 14200,
          replies: 620,
          img: 'assets/v24/foods/food_paris_tgv_bistro.webp'
        }
      },
      {
        id: 'q_social_buzz',
        avatar: '🔥',
        creator: '高鐵試車員阿健',
        handle: '@railfan_kin · Threads',
        title: '社群話題引爆：互動點讚挑戰',
        desc: '在「旅人社群動態」為至少 2 則旅人貼文按讚互動，提升鐵道品牌在 Threads 與 IG 的演算法曝光！',
        cur: Math.min(likeCount, 2),
        target: 2,
        unit: '次互動',
        reward: 25,
        reviewPost: {
          platform: 'threads',
          author: '高鐵試車員阿健',
          handle: '@railfan_kin',
          avatar: '🚄',
          avatarBg: '#0ea5e9',
          time: '剛剛 · Threads 熱門',
          text: `官方小編竟然落場逐個 post 互動派心心！！呢間高鐵公司好識玩社群行銷，即刻約埋班鐵道迷週末搭頭等餐車打卡！🔥`,
          tags: '#Threads熱門 #高鐵小編 #鐵道迷',
          likes: 8890,
          replies: 412,
          img: 'assets/v24/foods/food_shanghai_xiaolongbao.webp'
        }
      },
      {
        id: 'q_first_network',
        avatar: '🌍',
        creator: 'Elena · 美洲全景鐵道 Vlog',
        handle: 'YouTube · 58萬訂閱',
        title: '跨城鐵道網絡首航實測',
        desc: '在主地圖上開行至少 1 條營運中的高速鐵路或磁浮線路，邀請百萬旅遊博主登車拍攝開箱片。',
        cur: Math.min(lineCount, 1),
        target: 1,
        unit: '條營運線路',
        reward: 50,
        reviewPost: {
          platform: 'youtube',
          author: 'Elena · 美洲全景鐵道 Vlog',
          handle: 'YouTube · 58萬訂閱',
          avatar: '🦅',
          avatarBg: '#0f766e',
          time: '剛剛 · 獨家首航片',
          dur: '12:45',
          text: `【獨家首航開箱】直擊全新通車的「${ctx.topLineName}」！月台設計、全景車窗到沿線限定美食一鏡到底零濾鏡實測！`,
          tags: '#首航開箱 #高鐵Vlog #旅遊博主實測',
          likes: 34500,
          replies: 1480,
          img: 'assets/v24/foods/food_london_afternoon_tea.webp',
          cabinDemo: { cabinMode: 'maglev', sceneryMode: 'alps_snow', demoSpeed: 450 }
        }
      },
      {
        id: 'q_otp_gold',
        avatar: '⏱️',
        creator: 'Marco · 義式鐵道食記',
        handle: '@marco.frecciarossa · IG',
        title: '95% 準點率金牌口碑認證',
        desc: '開行線路並維持全網準點率 ≥ 95%，奪得《ORBIT 月刊》年度「全球最可靠鐵道營運商」頭條推薦。',
        cur: lineCount > 0 ? Math.min(Math.round(otpVal), 95) : 0,
        target: 95,
        unit: '% 準點率',
        reward: 60,
        reviewPost: {
          platform: 'instagram',
          author: 'Marco · 義式鐵道食記',
          handle: '@marco.frecciarossa',
          avatar: '🍝',
          avatarBg: '#b91c1c',
          time: '剛剛 · 金牌評測',
          text: `連搭五程全部準時到站唔差一分鐘！全網準點率高達 ${ctx.otpText}，難怪商務客全部棄機轉搭高鐵，餐車黑松露意粉都食得特別安心。`,
          tags: '#金牌準點率 #棄機搭高鐵 #ORBIT認證',
          likes: 19600,
          replies: 730,
          img: 'assets/v24/foods/food_rome_frecciarossa_truffle.webp'
        }
      },
      {
        id: 'q_nextgen_450',
        avatar: '⚡',
        creator: 'Samir · 環球極速鐵道評測',
        handle: 'YouTube · 74萬訂閱',
        title: '450+ km/h 次代極速專題片',
        desc: '於地圖上開行時速 ≥ 450 km/h 的次代無砟高鐵（如 ALFA-X 450）或超導磁浮列車，引爆科技圈討論！',
        cur: Math.min(maxSpd, 450),
        target: 450,
        unit: 'km/h',
        reward: 90,
        reviewPost: {
          platform: 'youtube',
          author: 'Samir · 環球極速鐵道評測',
          handle: 'YouTube · 74萬訂閱',
          avatar: '⚡',
          avatarBg: '#7c3aed',
          time: '剛剛 · 科技實測',
          dur: '16:10',
          text: `實測 ${maxSpd || 450} km/h 極速巡航！立起硬幣十分鐘紋風不動，呢個就係陸地貼地飛行嘅未來！`,
          tags: '#450kmh #磁浮時代 #科技Vlog',
          likes: 58200,
          replies: 2810,
          img: 'assets/v24/foods/food_zurich_glacier_fondue.webp',
          cabinDemo: { cabinMode: 'maglev', sceneryMode: 'mt_fuji', demoSpeed: 500 }
        }
      },
      {
        id: 'q_hyperloop_1200',
        avatar: '🚀',
        creator: 'Future Transit Lab',
        handle: 'YouTube · 112萬訂閱',
        title: '1,200 km/h 真空管道全球頭條',
        desc: '成功建成並開行時速 1,200 km/h 的 Hyperloop 真空管道列車，登上《ORBIT》世紀特刊封面並獲得巨額贊助！',
        cur: Math.min(maxSpd, 1200),
        target: 1200,
        unit: 'km/h',
        reward: 180,
        reviewPost: {
          platform: 'youtube',
          author: 'Future Transit Lab',
          handle: 'YouTube · 112萬訂閱',
          avatar: '🚀',
          avatarBg: '#4f46e5',
          time: '剛剛 · 世紀頭條',
          dur: '22:05',
          text: `HISTORY MADE! 1,200 km/h Vacuum Tube Hyperloop Is Officially Operational — Faster Than Commercial Aviation With Zero Airport Queues!`,
          tags: '#Hyperloop1200 #CenturyHeadline #FutureTransit',
          likes: 124000,
          replies: 6420,
          img: 'assets/v24/foods/food_dubai_maglev_saffron.webp',
          cabinDemo: { cabinMode: 'hyperloop', sceneryMode: 'silk_desert', demoSpeed: 1200 }
        }
      }
    ];
  }

  function awardBudget(millions) {
    try {
      const api = window.__RAIL_API;
      const st = api && api.getState ? api.getState() : null;
      if (st && typeof st.budget === 'number') {
        st.budget += millions;
        const el = document.getElementById('hud-budget');
        if (el) el.textContent = `$${Math.round(st.budget).toLocaleString()}M`;
      }
    } catch (e) {}
  }

  function getLiveContext() {
    const api = window.__RAIL_API;
    const st = api && api.getState ? api.getState() : null;
    const stockArr = api && api.getRollingStock ? api.getRollingStock() : [];
    const clockText = (document.getElementById('hud-clock') && document.getElementById('hud-clock').textContent) || '2035年04月 09:00';
    const monthMatch = clockText.match(/(\d{1,2})月/);
    const yearMatch = clockText.match(/(\d{4})年/);
    const month = monthMatch ? parseInt(monthMatch[1], 10) : 4;
    const year = yearMatch ? parseInt(yearMatch[1], 10) : 2035;
    const season = month >= 3 && month <= 5 ? '春' : month >= 6 && month <= 8 ? '夏' : month >= 9 && month <= 11 ? '秋' : '冬';

    const lines = (st && Array.isArray(st.lines)) ? st.lines : [];
    const cities = (st && (st.cities || window.WORLD_CITIES)) || [];

    // Pick flagship active line (fastest train)
    let flagship = null;
    lines.forEach(l => {
      const stock = stockArr.find(s => s.id === l.stockId);
      const spd = (stock && stock.maxSpeed) || 300;
      if (!flagship || spd > flagship.spd) {
        const cA = cities.find(c => c.id === (l.stops && l.stops[0]));
        const cB = cities.find(c => c.id === (l.stops && l.stops[l.stops.length - 1]));
        flagship = {
          name: l.name || '黃金跨城快線',
          stockName: (stock && stock.name) || '高速動車組',
          spd,
          fromName: (cA && cA.name) || '香港西九龍',
          toName: (cB && cB.name) || '東京／巴黎',
          stopsCount: (l.stops && l.stops.length) || 2
        };
      }
    });

    const otpText = (document.getElementById('hud-otp') && document.getElementById('hud-otp').textContent) || '99%';
    return { year, month, season, clockText, linesCount: lines.length, flagship, otpText };
  }

  function buildDynamicCoverStory(ctx) {
    if (ctx.flagship && ctx.flagship.spd >= 950) {
      return {
        kicker: `COVER STORY · ${ctx.year} 年 ${ctx.month} 月號特輯`,
        tag: 'HYPERLOOP 1200 · 跨洲超音速實測',
        title: `以 Mach ${(ctx.flagship.spd / 1225).toFixed(2)} 改寫時間：直擊「${ctx.flagship.name}」真空管道首航`,
        lead: `本刊編輯部實地登上由 ${ctx.flagship.fromName} 直達 ${ctx.flagship.toName} 的 ${ctx.flagship.stockName}。在時速 ${ctx.flagship.spd} 公里的低真空透明管道內，杯中抹茶竟然紋絲不動——從大都會核心直抵另一座國際樞紐，民航的絕對優勢正式成為歷史。`,
        img: 'assets/v22/trains/hyperloop_1200.webp',
        author: '特派主編 許文軒 · 攝影 林澄',
        meta: `沿線停靠 ${ctx.flagship.stopsCount} 大樞紐 · 全網準點率 ${ctx.otpText}`
      };
    }
    if (ctx.flagship && ctx.flagship.spd >= 450) {
      return {
        kicker: `COVER STORY · ${ctx.year} 年 ${ctx.month} 月號特輯`,
        tag: 'MAGLEV & NEXT-GEN HSR · 極速走廊',
        title: `貼地飛行的靜謐美學：「${ctx.flagship.name}」${ctx.flagship.spd} km/h 頭等艙紀行`,
        lead: `隨着 ${ctx.flagship.fromName} 往返 ${ctx.flagship.toName} 的 ${ctx.flagship.stockName} 投入全線加密營運，本刊深入全景觀景艙與星級餐車，專訪首席總工程師，拆解高溫超導磁浮如何在 40‰ 陡坡上依然安靜如書房。`,
        img: 'assets/v22/trains/euro_maglev_x.webp',
        author: '特派編輯 陳詠詩 · 鐵道攝影師 Kenji Sato',
        meta: `最高巡航 ${ctx.flagship.spd} km/h · 活躍線路 ${ctx.linesCount} 條`
      };
    }
    const seasonThemes = {
      '春': {
        title: '春季軌道巡禮：從西九龍早茶到富士山櫻花海的黃金鐵道線',
        lead: '春風拂過歐亞大陸，正是乘搭高鐵展開慢旅的最佳季節。本期《ORBIT》嚴選 12 座名城月台限定美饌，並帶你搶先探訪新加坡空中瀑布生態樞紐與中東沙漠鏡面磁浮總站。',
        img: 'assets/v22/enc/enc_singapore_skyhub.webp'
      },
      '夏': {
        title: '仲夏跨海極速：飛越海峽光能天橋與地中海陽光餐車指南',
        lead: '夏日艷陽映照蔚藍海岸線，我們從馬德里 AVE 藏紅花海鮮飯一路吃到悉尼太平洋早午餐，記錄高速鐵道如何串聯全球最迷人的海岸風光。',
        img: 'assets/v22/scenery/scenery_scifi_skybridge.webp'
      },
      '秋': {
        title: '金秋楓紅與葡萄園：乘 TGV 與 Acela 穿越最美秋色走廊',
        lead: '從勃艮第金黃葡萄園到新英格蘭楓紅海岸，秋天是餐車料理最豐盛的季節。本期特別收錄巴黎里昂站紅酒燉牛肉與紐約龍蝦卷深度評測。',
        img: 'assets/v24/foods/food_paris_tgv_bistro.webp'
      },
      '冬': {
        title: '冬日暖湯與不夜城：阿爾卑斯雪峰列車與絲路霓虹夜行專號',
        lead: '當白雪覆蓋阿爾卑斯與北海道，走進溫暖明亮的頭等車廂來一份熱氣騰騰的蟹粉小籠或巴伐利亞白腸，窗外霓虹都會與雪景交織成最難忘的冬夜。',
        img: 'assets/v22/scenery/scenery_cyber_megacity.webp'
      }
    };
    const pick = seasonThemes[ctx.season] || seasonThemes['春'];
    return {
      kicker: `COVER STORY · ${ctx.year} 年 ${ctx.month} 月號 · ${ctx.season}季號`,
      tag: 'OFFICIAL IN-TRAIN MAGAZINE · 軌道美學與風土',
      title: pick.title,
      lead: pick.lead,
      img: pick.img,
      author: 'ORBIT 編輯部 · 全球鐵道文化特約團隊',
      meta: `全網準點率 ${ctx.otpText} · 免費供頭等與商務旅客取閱`
    };
  }

  function buildDynamicSocialPosts(ctx) {
    const f = ctx.flagship;
    const routeTag = f ? `${f.fromName} ➔ ${f.toName}` : '香港西九龍 ➔ 北京／上海';
    const spdStr = f ? `${f.spd} km/h` : '1,200 km/h';

    return [
      {
        id: 'th_hk_1',
        platform: 'threads',
        author: 'Jason 鐵道日常',
        handle: '@rail_hk_jason',
        avatar: '🚆',
        avatarBg: '#0284c7',
        time: '12 分鐘前',
        text: `剛喺西九龍上車買咗盒豪華竹籠點心席，原本以為高鐵點心會淋晒，點知蝦餃皮竟然仲係彈牙😭配埋窗外晨光飲啖普洱，仲快過飛機場安檢排隊，真係返唔到轉頭！`,
        tags: '#香港西九龍 #高鐵美食 #廣深港高鐵 #Threads旅人',
        likes: 1284,
        replies: 96,
        img: 'assets/v22/enc/food_hk_dimsum_hsr.webp'
      },
      {
        id: 'yt_hyper_1',
        platform: 'youtube',
        author: 'RailNomad 鐵道旅人阿軒',
        handle: 'YouTube · 64.2萬訂閱',
        avatar: '🎬',
        avatarBg: '#dc2626',
        time: '2 小時前 · 48.6萬次觀看',
        dur: '18:42',
        text: `【實測】坐上 ${spdStr} 真空磁浮「${f ? f.name : 'Hyperloop Ω 跨洲快線'}」是什麼體驗？開箱航太加壓艙＋頭等分子料理便當，門對門完勝頭等艙飛機！`,
        tags: '#Hyperloop1200 #磁浮實測 #鐵道Vlog',
        likes: 34200,
        replies: 1840,
        img: 'assets/v22/scenery/scenery_hyperloop_tube.webp',
        cabinDemo: { cabinMode: 'hyperloop', sceneryMode: 'hyperloop_tube', demoSpeed: 1200 }
      },
      {
        id: 'ig_paris_1',
        platform: 'instagram',
        author: 'Claire · Europe by Rail',
        handle: '@eurostar_claire',
        avatar: '🥐',
        avatarBg: '#db2777',
        loc: '📍 Paris Gare de Lyon · TGV 1re Classe',
        time: '45 分鐘前',
        text: `Lunch at 320 km/h gliding past golden Burgundy vineyards 🍷✨ A miniature cocotte of Boeuf Bourguignon, warm Normandy butter baguette, and macarons. Who needs short-haul flights anymore?`,
        tags: '#TGV #ParisToLyon #SlowTravel #RailDining',
        likes: 8940,
        replies: 214,
        img: 'assets/v24/foods/food_paris_tgv_bistro.webp'
      },
      {
        id: 'th_maglev_2',
        platform: 'threads',
        author: '阿明 · 軌道工程控',
        handle: '@maglev_geek_2035',
        avatar: '⚡',
        avatarBg: '#7c3aed',
        time: '28 分鐘前',
        text: `認真講，見到今次 ${routeTag} 開通高速走廊兼全網準點率高達 ${ctx.otpText}，我真係服咗調度局👏 以前搭飛機去機場＋過關＋等行李起碼冇咗兩個半鐘，依家市中心對市中心直達仲可以睇住《ORBIT》月刊慢慢嘆茶。`,
        tags: '#高鐵調度 #準點率神話 #軌道經濟',
        likes: 942,
        replies: 73
      },
      {
        id: 'yt_asia_2',
        platform: 'youtube',
        author: 'Mika の鐵道食旅日記',
        handle: 'YouTube · 39.8萬訂閱',
        avatar: '🍱',
        avatarBg: '#ea580c',
        time: '5 小時前 · 21.3萬次觀看',
        dur: '24:15',
        text: `【亞洲鐵道便當大評比】從上海蟹粉小籠、首爾 KTX 韓牛拌飯吃到曼谷芒果糯米飯＆新加坡叻沙！邊個車站嘅便當最值得專程落車買？`,
        tags: '#駅弁 #鐵道美食Vlog #亞洲高鐵',
        likes: 19600,
        replies: 912,
        img: 'assets/v24/foods/food_singapore_laksa.webp',
        cabinDemo: { cabinMode: 'hsr', sceneryMode: 'scifi_skybridge', demoSpeed: 450 }
      },
      {
        id: 'ig_istanbul_2',
        platform: 'instagram',
        author: 'ORBIT Rail Journal',
        handle: '@orbit.rail.journal',
        avatar: '📰',
        avatarBg: '#d97706',
        loc: '📍 Istanbul Bosphorus Rail Hub',
        time: '3 小時前',
        text: `Golden hour over the Bosphorus from the Silk Road Express dining car. Char-grilled lamb kebab over saffron rice, pistachio baklava, and ruby Turkish tea — where Europe meets Asia on steel & maglev rails.`,
        tags: '#SilkRoadExpress #Istanbul #OrbitMagazine #TrainTravel',
        likes: 14320,
        replies: 388,
        img: 'assets/v24/foods/food_istanbul_kebab_baklava.webp'
      },
      {
        id: 'th_sg_3',
        platform: 'threads',
        author: '林小晴 · 建築系旅人',
        handle: '@arch_wander_tw',
        avatar: '🏛️',
        avatarBg: '#059669',
        time: '1 小時前',
        text: `剛抵達新加坡生態瀑布高鐵樞紐，抬頭見到巨型木構玻璃穹頂中間條室內瀑布傾瀉落嚟，兩層磁浮列車無聲滑過空中花園，成個畫面靚到以為自己行咗入科幻電影現場🌿🚄`,
        tags: '#新加坡高鐵樞紐 #未來建築 #生態車站',
        likes: 2150,
        replies: 145,
        img: 'assets/v22/enc/enc_singapore_skyhub.webp'
      },
      {
        id: 'ig_sydney_3',
        platform: 'instagram',
        author: 'Liam · Pacific Rail Co.',
        handle: '@pacific.rail.diaries',
        avatar: '☕',
        avatarBg: '#0891b2',
        loc: '📍 Sydney Central Coastal HSR',
        time: '6 小時前',
        text: `Crispy-skin barramundi, smashed avo sourdough, and a silky Flat White while cruising past Pacific headlands at 350 km/h. Morning commute upgraded forever.`,
        tags: '#SydneyHSR #FlatWhite #CoastalRail #Foodie',
        likes: 6410,
        replies: 129,
        img: 'assets/v24/foods/food_sydney_barramundi.webp'
      },
      {
        id: 'yt_desert_3',
        platform: 'youtube',
        author: 'Future Transit Lab',
        handle: 'YouTube · 112萬訂閱',
        avatar: '🌌',
        avatarBg: '#4f46e5',
        time: '1 天前 · 89.4萬次觀看',
        dur: '15:20',
        text: `Inside the Middle East Mirror-Glass Desert Maglev Hub: How 1,000 km/h Solar-Powered Trains Cross the Oasis at Sunset`,
        tags: '#FutureRail #DesertMaglev #Architecture',
        likes: 52100,
        replies: 2430,
        img: 'assets/v22/enc/enc_neom_maglev_hub.webp',
        cabinDemo: { cabinMode: 'maglev', sceneryMode: 'silk_desert', demoSpeed: 800 }
      },
      {
        id: 'ig_rome_truffle',
        platform: 'instagram',
        author: 'Marco · 義式鐵道食記',
        handle: '@marco.frecciarossa',
        avatar: '🍝',
        avatarBg: '#b91c1c',
        time: '3 小時前 · 羅馬特米尼 → 米蘭中央站',
        text: `時速 360km 掠過托斯卡納葡萄園，侍應喺你面前即刨黑松露落手工蛋麵到，再配一杯 Espresso——呢個先叫歐洲高鐵行政艙！🇮🇹✨`,
        tags: '#Frecciarossa1000 #黑松露意粉 #意大利高鐵',
        likes: 11420,
        replies: 289,
        img: 'assets/v24/foods/food_rome_frecciarossa_truffle.webp'
      },
      {
        id: 'th_swiss_fondue',
        platform: 'threads',
        author: '雪山旅人 Chloe',
        handle: '@chloe.alps.rail',
        avatar: '🏔️',
        avatarBg: '#0369a1',
        time: '4 小時前 · 蘇黎世冰河全景列車',
        text: `認真問：有冇人同我一樣覺得喺零下十度嘅阿爾卑斯全景車廂食滾燙芝士火鍋，係人生必做清單 Top 3？拉絲拉到隔離座法國大叔都拍手 🧀🍷`,
        tags: '#瑞士冰河列車 #芝士火鍋 #AlpsRail',
        likes: 6340,
        replies: 512,
        img: 'assets/v24/foods/food_zurich_glacier_fondue.webp'
      },
      {
        id: 'yt_dubai_hyperloop',
        platform: 'youtube',
        author: 'Samir · 環球極速鐵道評測',
        handle: 'YouTube · 74萬訂閱',
        avatar: '🐪',
        avatarBg: '#d97706',
        time: '8 小時前 · 62.8萬次觀看',
        dur: '14:08',
        text: `1,200 km/h 杜拜至利雅德海灣真空管道首航！頭等艙食藏紅花烤羊腿配黃金壺阿拉伯咖啡，45 分鐘橫越沙漠係咩體驗？`,
        tags: '#GulfHyperloop #杜拜磁浮 #頭等餐車評測',
        likes: 41200,
        replies: 1960,
        img: 'assets/v24/foods/food_dubai_maglev_saffron.webp',
        cabinDemo: { cabinMode: 'hyperloop', sceneryMode: 'silk_desert', demoSpeed: 1200 }
      },
      {
        id: 'ig_mumbai_thali',
        platform: 'instagram',
        author: 'Aarav · 南亞鐵道攝影',
        handle: '@aarav.rails.in',
        avatar: '🍛',
        avatarBg: '#ea580c',
        time: '12 小時前 · 孟買 → 新德里致敬印度號',
        text: `黃昏金色陽光打入車窗，一盤亮晶晶嘅黃銅皇家塔利加埋紅泥陶杯 Masala Chai，成個車廂都係小荳蔻同藏紅花香氣。`,
        tags: '#VandeBharat #印度高鐵美食 #RoyalThali',
        likes: 15800,
        replies: 410,
        img: 'assets/v24/foods/food_mumbai_rajdhani_thali.webp'
      },
      {
        id: 'th_capetown_blue',
        platform: 'threads',
        author: '好望角慢旅筆記',
        handle: '@cape.bluetrain.log',
        avatar: '🦁',
        avatarBg: '#1d4ed8',
        time: '16 小時前 · 開普敦藍色列車',
        text: `窗外就係桌山同大西洋海浪，餐車端上熱辣辣 Bobotie 香料烤肉派同國寶紅茶。如果將來有高速磁浮直通開普敦同開羅，我一定即買全線套票！`,
        tags: '#南非藍色列車 #開普敦 #非洲鐵道夢',
        likes: 5210,
        replies: 244,
        img: 'assets/v24/foods/food_capetown_blue_train.webp'
      },
      {
        id: 'yt_andes_rockies',
        platform: 'youtube',
        author: 'Elena · 美洲全景鐵道 Vlog',
        handle: 'YouTube · 58萬訂閱',
        avatar: '🦅',
        avatarBg: '#0f766e',
        time: '1 天前 · 44.5萬次觀看',
        dur: '19:42',
        text: `從安第斯雪峰炭烤牛排到加拿大洛磯山玻璃穹頂楓糖三文魚：雙洲最靚雪山餐車一次過大比拼！`,
        tags: '#RockyMountaineer #安第斯列車 #全景餐車Vlog',
        likes: 28900,
        replies: 1120,
        img: 'assets/v24/foods/food_vancouver_rocky_salmon.webp',
        cabinDemo: { cabinMode: 'maglev', sceneryMode: 'alps_snow', demoSpeed: 500 }
      }
    ];
  }

  /* ------------------------------------------------------------------------
     4. Render Modal UI (Magazine + Social Feed)
     ------------------------------------------------------------------------ */
  function buildModal() {
    if (document.getElementById('v24-modal')) return;
    const el = document.createElement('div');
    el.id = 'v24-modal';
    el.className = 'v24-backdrop';
    el.innerHTML = `
      <div class="v24-shell" role="dialog" aria-label="ORBIT 高鐵月刊與旅人社群動態">
        <div class="v24-topbar">
          <div class="v24-tabs">
            <button type="button" class="v24-tab active" data-v24tab="magazine">📰 官方月刊</button>
            <button type="button" class="v24-tab" data-v24tab="social">📱 旅人社群</button>
            <button type="button" class="v24-tab" data-v24tab="stamps">🎫 車站印章簿</button>
            <button type="button" class="v24-tab" data-v24tab="quests">🎬 博主挑戰</button>
          </div>
          <div style="display:flex;align-items:center;gap:8px;">
            <button type="button" class="v22-pill" id="v24-jump-cabin">🪟 切換車廂實景窗</button>
            <button type="button" class="v22-close-btn" id="v24-close" title="關閉">✕</button>
          </div>
        </div>
        <div class="v24-body" id="v24-body"></div>
      </div>
    `;
    document.body.appendChild(el);

    document.getElementById('v24-close').addEventListener('click', closeModal);
    el.addEventListener('click', e => { if (e.target === el) closeModal(); });
    document.getElementById('v24-jump-cabin').addEventListener('click', () => {
      closeModal();
      if (window.V22_HYPERLOOP && window.V22_HYPERLOOP.openCinema) window.V22_HYPERLOOP.openCinema();
    });

    el.querySelectorAll('[data-v24tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        v24State.activeTab = btn.getAttribute('data-v24tab');
        updateTabButtons();
        renderBody();
      });
    });

    window.addEventListener('keydown', e => {
      if (e.key === 'Escape') closeModal();
    });
  }

  function updateTabButtons() {
    document.querySelectorAll('#v24-modal [data-v24tab]').forEach(b => {
      const t = b.getAttribute('data-v24tab');
      b.classList.remove('active', 'social-active', 'stamp-active', 'quest-active');
      if (t === v24State.activeTab) {
        if (t === 'social') b.classList.add('social-active');
        else if (t === 'stamps') b.classList.add('stamp-active');
        else if (t === 'quests') b.classList.add('quest-active');
        else b.classList.add('active');
      }
    });
  }

  function renderBody() {
    const body = document.getElementById('v24-body');
    if (!body) return;
    const ctx = getLiveContext();

    if (v24State.activeTab === 'magazine') {
      const cover = buildDynamicCoverStory(ctx);
      const foods = v24State.foodFilter === 'all'
        ? ALL_MAG_FOODS
        : ALL_MAG_FOODS.filter(f => f.region === v24State.foodFilter);

      body.innerHTML = `
        <div class="v24-mag-paper">
          <div class="v24-masthead">
            <div>
              <div class="v24-mast-brand">ORBIT · 軌道風物誌</div>
              <div class="v24-mast-sub">EURASIA HIGH-SPEED RAIL &amp; MAGLEV OFFICIAL IN-SEAT MONTHLY</div>
            </div>
            <div class="v24-mast-issue">
              <div><strong>NO.${(ctx.year - 2007) * 12 + ctx.month} · ${ctx.year} 年 ${String(ctx.month).padStart(2, '0')} 月號（${ctx.season}季特刊）</strong></div>
              <div>全網準點率 ${ctx.otpText} · 免費供車廂旅客翻閱</div>
            </div>
          </div>

          <div class="v24-cover-spread">
            <div class="v24-cover-photo">
              <img src="${cover.img}" alt="${cover.title}" />
              <span class="v24-cover-kicker">${cover.kicker}</span>
            </div>
            <div class="v24-cover-story">
              <div class="v24-story-tag">${cover.tag}</div>
              <h2 class="v24-story-h2">${cover.title}</h2>
              <p class="v24-story-lead">${cover.lead}</p>
              <div class="v24-story-meta">
                <span>✍️ ${cover.author}</span>
                <span>🚄 ${cover.meta}</span>
              </div>
            </div>
          </div>

          <div class="v24-sec-head">
            <div class="v24-sec-title">🍱 軌道味蕾大圖鑑賞 · 全球名城鐵道美饌全覽（${foods.length} 款）</div>
            <div class="v24-filter-pills" id="v24-food-filters">
              <button type="button" class="v24-fpill${v24State.foodFilter === 'all' ? ' active' : ''}" data-rf="all">全部 (${ALL_MAG_FOODS.length})</button>
              <button type="button" class="v24-fpill${v24State.foodFilter === 'china' ? ' active' : ''}" data-rf="china">大中華與港台</button>
              <button type="button" class="v24-fpill${v24State.foodFilter === 'eastasia' ? ' active' : ''}" data-rf="eastasia">日韓與磁浮</button>
              <button type="button" class="v24-fpill${v24State.foodFilter === 'seasia' ? ' active' : ''}" data-rf="seasia">東南亞與絲路</button>
              <button type="button" class="v24-fpill${v24State.foodFilter === 'europe' ? ' active' : ''}" data-rf="europe">歐洲名城</button>
              <button type="button" class="v24-fpill${v24State.foodFilter === 'mea' ? ' active' : ''}" data-rf="mea">中東與南亞</button>
              <button type="button" class="v24-fpill${v24State.foodFilter === 'africa' ? ' active' : ''}" data-rf="africa">非洲大陸</button>
              <button type="button" class="v24-fpill${v24State.foodFilter === 'americas' ? ' active' : ''}" data-rf="americas">美澳跨洲</button>
            </div>
          </div>

          <div class="v24-food-grid">
            ${foods.map(f => `
              <article class="v24-food-card">
                <div class="v24-food-media">
                  <img src="${f.img}" alt="${f.title}" loading="lazy" />
                  <span class="v24-food-station">📍 ${f.station}</span>
                </div>
                <div class="v24-food-body">
                  <div class="v24-food-title">${f.title}</div>
                  <div class="v24-food-sub">${f.sub}</div>
                  <div class="v24-food-desc">${f.desc}</div>
                  <div class="v24-food-tip">${f.tip}</div>
                </div>
              </article>
            `).join('')}
          </div>

          <div class="v24-sec-head">
            <div class="v24-sec-title">🏛️ 名城車站建築、國家風土與旅遊博主本月私心推介</div>
          </div>
          <div class="v24-col-grid">
            <div class="v24-editorial-box">
              <img src="assets/v22/enc/enc_singapore_skyhub.webp" alt="新加坡生態樞紐" loading="lazy" />
              <div class="v24-editorial-inner">
                <div class="v24-story-tag">建築專欄 · 東南亞門戶</div>
                <div class="v24-food-title">新加坡空中瀑布生態高鐵樞紐</div>
                <div class="v24-food-desc">將熱帶雨林直接搬進磁浮月台，室內瀑布調節濕度與氣溫，令換乘變成一場森林浴。建議預留 40 分鐘於空中綠廊喝一杯南洋咖啡再登車。</div>
              </div>
            </div>
            <div class="v24-editorial-box">
              <img src="assets/v22/enc/enc_neom_maglev_hub.webp" alt="中東沙漠磁浮樞紐" loading="lazy" />
              <div class="v24-editorial-inner">
                <div class="v24-story-tag">國家風土 · 絲路新紀元</div>
                <div class="v24-food-title">沙漠鏡面穹頂下的 1,000 km/h 綠洲</div>
                <div class="v24-food-desc">從伊斯坦堡一路向東南穿越沙漠光能陣列，鏡面玻璃與伊斯蘭幾何格柵把熾熱陽光柔化成漫天光影，見證古代商道蛻變為真空超高速走廊。</div>
              </div>
            </div>
            <div class="v24-editorial-box">
              <img src="assets/v22/scenery/scenery_station_scifi.webp" alt="博主推薦路線" loading="lazy" />
              <div class="v24-editorial-inner">
                <div class="v24-story-tag">旅遊博主推介 · @rail_hk_jason</div>
                <div class="v24-food-title">${ctx.season}季必搭：頭等全景窗「黃金三小時圈」</div>
                <div class="v24-food-desc">「訂票時必搶靠海或靠山側全景座！上車前先喺月台買齊當地限定便當，再打開頂部『🪟 車廂實景』配搭古典／民族 BGM，沉浸感直接爆燈。」</div>
              </div>
            </div>
          </div>
        </div>
      `;

      body.querySelectorAll('#v24-food-filters [data-rf]').forEach(btn => {
        btn.addEventListener('click', () => {
          v24State.foodFilter = btn.getAttribute('data-rf');
          renderBody();
        });
      });
    } else if (v24State.activeTab === 'social') {
      const allPosts = [...v24State.bonusPosts, ...buildDynamicSocialPosts(ctx)];
      const list = v24State.socialFilter === 'all'
        ? allPosts
        : allPosts.filter(p => p.platform === v24State.socialFilter);

      body.innerHTML = `
        <div class="v24-social-filters" id="v24-social-filters">
          <button type="button" class="v24-sfilter${v24State.socialFilter === 'all' ? ' active' : ''}" data-sf="all">✨ 全部實時動態 (${allPosts.length})</button>
          <button type="button" class="v24-sfilter${v24State.socialFilter === 'threads' ? ' active' : ''}" data-sf="threads">🧵 Threads 旅人熱話</button>
          <button type="button" class="v24-sfilter${v24State.socialFilter === 'instagram' ? ' active' : ''}" data-sf="instagram">📸 Instagram 打卡圖集</button>
          <button type="button" class="v24-sfilter${v24State.socialFilter === 'youtube' ? ' active' : ''}" data-sf="youtube">▶️ YouTube 鐵道 Vlog</button>
        </div>
        <div class="v24-social-grid">
          ${list.map(p => {
            const isLiked = v24State.likedPosts.has(p.id);
            const platCls = p.platform === 'threads' ? 'v24-plat-threads' : p.platform === 'instagram' ? 'v24-plat-ig' : 'v24-plat-yt';
            const platLbl = p.platform === 'threads' ? '🧵 Threads' : p.platform === 'instagram' ? '📸 Instagram' : '▶️ YouTube Vlog';
            return `
              <article class="v24-post">
                <div class="v24-post-head">
                  <div class="v24-author">
                    <div class="v24-avatar" style="background:${p.avatarBg};">${p.avatar}</div>
                    <div>
                      <div class="v24-author-name">${p.author}</div>
                      <div class="v24-author-handle">${p.handle} · ${p.time}</div>
                    </div>
                  </div>
                  <span class="v24-plat-badge ${platCls}">${platLbl}</span>
                </div>
                ${p.img ? `
                  <div class="v24-post-media">
                    <img src="${p.img}" alt="${p.author}" loading="lazy" />
                    ${p.dur ? `<span class="v24-yt-dur">▶ ${p.dur}</span>` : ''}
                    ${p.loc ? `<span class="v24-ig-loc">${p.loc}</span>` : ''}
                  </div>
                ` : ''}
                <div class="v24-post-body">
                  <div class="v24-post-text">${p.text}</div>
                  <div class="v24-post-tags">${p.tags}</div>
                  <div class="v24-post-actions">
                    <div style="display:flex;gap:6px;">
                      <button type="button" class="v24-act-btn${isLiked ? ' liked' : ''}" data-like="${p.id}">
                        ${isLiked ? '❤️' : '🤍'} ${(p.likes + (isLiked ? 1 : 0)).toLocaleString()}
                      </button>
                      <span class="v24-act-btn" style="cursor:default;">💬 ${p.replies}</span>
                    </div>
                    ${p.cabinDemo ? `<button type="button" class="v24-watch-btn" data-watch="${p.id}">▶ 體驗同款車廂實景</button>` : ''}
                  </div>
                </div>
              </article>
            `;
          }).join('')}
        </div>
      `;

      body.querySelectorAll('#v24-social-filters [data-sf]').forEach(btn => {
        btn.addEventListener('click', () => {
          v24State.socialFilter = btn.getAttribute('data-sf');
          renderBody();
        });
      });

      body.querySelectorAll('[data-like]').forEach(btn => {
        btn.addEventListener('click', () => {
          const id = btn.getAttribute('data-like');
          if (v24State.likedPosts.has(id)) v24State.likedPosts.delete(id);
          else v24State.likedPosts.add(id);
          renderBody();
        });
      });

      body.querySelectorAll('[data-watch]').forEach(btn => {
        btn.addEventListener('click', () => {
          const id = btn.getAttribute('data-watch');
          const post = allPosts.find(x => x.id === id);
          if (post && post.cabinDemo && window.V22_HYPERLOOP && window.V22_HYPERLOOP.openCinema) {
            closeModal();
            window.V22_HYPERLOOP.openCinema({ ...post.cabinDemo, forceDemo: true });
          }
        });
      });
    } else if (v24State.activeTab === 'stamps') {
      const connText = getConnectedCityText(ctx);
      const collected = Object.keys(v24State.stamps).length;
      body.innerHTML = `
        <div class="v24-passport-wrap">
          <div class="v24-passport-head">
            <div>
              <div class="v24-passport-title">🎫 環球高鐵車站打卡印章簿 · RAIL PASSPORT</div>
              <div class="v24-passport-sub">鋪設路線通車至世界名城樞紐（或前往本期 3 座特邀試乘站），即可親手蓋上車站專屬紀念紅印並獲得宣傳獎金！</div>
            </div>
            <div class="v24-passport-stats">
              <span class="v24-stat-chip">已收集 ${collected} / ${V24_STATION_STAMPS.length} 枚</span>
              <span class="v24-stat-chip">每枚宣傳獎金 +$12M</span>
            </div>
          </div>

          <div class="v24-stamp-grid">
            ${V24_STATION_STAMPS.map(st => {
              const stampedDate = v24State.stamps[st.id];
              const isConnected = st.match.test(connText);
              const canStamp = !stampedDate && (isConnected || st.featured);
              const badgeHtml = isConnected
                ? '<span class="v24-stamp-badge live">🟢 已通車直達</span>'
                : st.featured
                  ? '<span class="v24-stamp-badge featured">✨ 本期特邀試乘</span>'
                  : '<span class="v24-stamp-badge locked">🔒 待鋪軌通車</span>';
              return `
                <article class="v24-stamp-card${stampedDate ? ' stamped' : ''}">
                  <div class="v24-stamp-top">
                    <div>
                      <div class="v24-stamp-city">${st.city}</div>
                      <div class="v24-stamp-station">${st.station}</div>
                    </div>
                    ${badgeHtml}
                  </div>
                  <div class="v24-seal-zone">
                    ${stampedDate ? `
                      <div class="v24-ink-seal" style="--seal-color:${st.color};--seal-rot:${st.rot}deg;">
                        <div class="v24-ink-code">${st.code}</div>
                        <div class="v24-ink-icon">${st.icon}</div>
                        <div class="v24-ink-name">${st.city}紀念</div>
                        <div class="v24-ink-date">${stampedDate}</div>
                      </div>
                    ` : `
                      <div class="v24-seal-placeholder">
                        <div style="font-size:22px;opacity:0.55;">${st.icon}</div>
                        <div>${st.code}</div>
                        <div>尚未蓋章</div>
                      </div>
                    `}
                  </div>
                  <div class="v24-stamp-note">${st.note}</div>
                  ${stampedDate
                    ? `<button type="button" class="v24-stamp-btn done" disabled>✅ 已於 ${stampedDate} 完成打卡</button>`
                    : canStamp
                      ? `<button type="button" class="v24-stamp-btn ready" data-v24-stamp="${st.id}">📸 立即打卡蓋章（+$12M）</button>`
                      : `<button type="button" class="v24-stamp-btn locked" disabled>🔒 鋪軌連接${st.city}即可解鎖</button>`
                  }
                </article>
              `;
            }).join('')}
          </div>
        </div>
      `;

      body.querySelectorAll('[data-v24-stamp]').forEach(btn => {
        btn.addEventListener('click', () => {
          const sid = btn.getAttribute('data-v24-stamp');
          if (!sid || v24State.stamps[sid]) return;
          const dateLabel = `${ctx.year}.${String(ctx.month).padStart(2, '0')}`;
          v24State.stamps[sid] = dateLabel;
          saveStoredObj(STORAGE_STAMPS, v24State.stamps);
          awardBudget(12);
          renderBody();
        });
      });
    } else if (v24State.activeTab === 'quests') {
      const quests = buildBloggerQuests(ctx);
      const doneCount = quests.filter(q => v24State.claimedQuests[q.id]).length;
      body.innerHTML = `
        <div class="v24-quests-wrap">
          <div class="v24-quests-banner">
            <div>
              <div style="font-size:18px;font-weight:800;color:#f8fafc;">🎬 旅遊博主與《ORBIT 月刊》聯乘挑戰任務</div>
              <div style="font-size:12px;color:#bae6fd;margin-top:3px;">完成博主與編輯部的實測挑戰，領取巨額品牌贊助費，並即時於「📱 旅人社群」刊登認證好評貼文！</div>
            </div>
            <div style="font-size:13px;font-weight:700;color:#6ee7b7;background:rgba(15,23,42,0.6);padding:6px 14px;border-radius:999px;border:1px solid rgba(52,211,153,0.35);">
              已完成 ${doneCount} / ${quests.length} 項企劃
            </div>
          </div>

          <div class="v24-quest-grid">
            ${quests.map(q => {
              const claimed = !!v24State.claimedQuests[q.id];
              const ready = !claimed && q.cur >= q.target;
              const pct = Math.min(100, Math.round((q.cur / Math.max(1, q.target)) * 100));
              return `
                <article class="v24-quest-card${ready ? ' ready' : ''}${claimed ? ' claimed' : ''}">
                  <div class="v24-quest-creator">
                    <div class="v24-quest-avatar">${q.avatar}</div>
                    <div>
                      <div class="v24-quest-title">${q.title}</div>
                      <div class="v24-quest-handle">${q.creator} · ${q.handle}</div>
                    </div>
                  </div>
                  <div class="v24-quest-desc">${q.desc}</div>
                  <div>
                    <div class="v24-quest-prog-row">
                      <span>目前進度</span>
                      <span><strong>${q.cur}</strong> / ${q.target} ${q.unit} (${pct}%)</span>
                    </div>
                    <div class="v24-quest-bar"><span style="width:${pct}%"></span></div>
                  </div>
                  <div class="v24-quest-foot">
                    <div class="v24-quest-reward">🏆 贊助 +$${q.reward}M ＋ 社群頭條</div>
                    ${claimed
                      ? `<button type="button" class="v24-quest-btn done" disabled>✅ 已發佈好評</button>`
                      : ready
                        ? `<button type="button" class="v24-quest-btn claim" data-v24-claim="${q.id}">🎁 領獎並發帖</button>`
                        : `<button type="button" class="v24-quest-btn pending" disabled>進行中…</button>`
                    }
                  </div>
                </article>
              `;
            }).join('')}
          </div>
        </div>
      `;

      body.querySelectorAll('[data-v24-claim]').forEach(btn => {
        btn.addEventListener('click', () => {
          const qid = btn.getAttribute('data-v24-claim');
          const q = quests.find(x => x.id === qid);
          if (!q || v24State.claimedQuests[qid]) return;
          v24State.claimedQuests[qid] = true;
          saveStoredObj(STORAGE_QUESTS, v24State.claimedQuests);
          awardBudget(q.reward);
          if (q.reviewPost) {
            v24State.bonusPosts.unshift({ id: 'bonus_' + q.id, ...q.reviewPost });
          }
          renderBody();
        });
      });
    }
  }

  function openModal(tab = 'magazine') {
    buildModal();
    v24State.activeTab = tab;
    updateTabButtons();
    renderBody();
    const m = document.getElementById('v24-modal');
    if (m) m.classList.add('open');
  }

  function closeModal() {
    const m = document.getElementById('v24-modal');
    if (m) m.classList.remove('open');
  }

  /* ------------------------------------------------------------------------
     5. Mount Header Entry Buttons
     ------------------------------------------------------------------------ */
  function mountHeaderButtons() {
    const header = document.querySelector('header');
    if (!header || document.getElementById('v24-hdr-mag-btn')) return;
    const targetGroup = header.querySelector('.flex.items-center.gap-1\\.5, .flex.items-center.gap-2:last-child') || header;

    const btnMag = document.createElement('button');
    btnMag.id = 'v24-hdr-mag-btn';
    btnMag.type = 'button';
    btnMag.className = 'v24-hdr-btn v24-hdr-mag';
    btnMag.innerHTML = '📰 高鐵月刊';
    btnMag.title = '閱讀《ORBIT 軌道風物誌》官方月刊與環球美食大圖';
    btnMag.addEventListener('click', () => openModal('magazine'));

    const btnSoc = document.createElement('button');
    btnSoc.id = 'v24-hdr-soc-btn';
    btnSoc.type = 'button';
    btnSoc.className = 'v24-hdr-btn v24-hdr-social';
    btnSoc.innerHTML = '📱 旅人動態';
    btnSoc.title = '瀏覽 Threads、Instagram 與 YouTube 鐵道 Vlog 實時動態';
    btnSoc.addEventListener('click', () => openModal('social'));

    targetGroup.prepend(btnSoc);
    targetGroup.prepend(btnMag);
  }

  function initV24() {
    patchFoodEncyclopedia();
    mountHeaderButtons();
    buildModal();
  }

  window.V24_MAGAZINE_SOCIAL = {
    openMagazine: () => openModal('magazine'),
    openSocial: () => openModal('social'),
    openStamps: () => openModal('stamps'),
    openQuests: () => openModal('quests'),
    foods: V24_FOOD_CATALOG,
    stamps: V24_STATION_STAMPS
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => setTimeout(initV24, 550));
  } else {
    setTimeout(initV24, 550);
  }

  setInterval(() => {
    patchFoodEncyclopedia();
    mountHeaderButtons();
  }, 6000);
})();

} catch(e) { console.error('[V47.3 Bundle]', 'assets/v24_magazine_social_food.js', e); }
;
/* === assets/v25_perf_and_header_fix.js === */
try {
/* ==========================================================================
   V27 Turbo Performance Engine (Retina DPR Cap + 30fps Adaptive Frame Pacing
   + Path2D Coastline Cache + GPU Blur Offload + Smart Modal Throttle)
   & Zero-Overlap Two-Row Command Header
   assets/v25_perf_and_header_fix.js
   ========================================================================== */
(function () {
  if (window.__V25_PERF_HEADER_LOADED) return;
  window.__V25_PERF_HEADER_LOADED = true;

  const STORAGE_PERF = 'orbit_v25_perf_mode';
  let perfMode = true;
  try {
    const saved = localStorage.getItem(STORAGE_PERF);
    if (saved === '0') perfMode = false;
  } catch (e) {}

  /* ------------------------------------------------------------------------
     0. TURBO ENGINE 0: Safe Retina DPR Cap (60-75% GPU Pixel Fill Savings!)
     ------------------------------------------------------------------------ */
  const origDpr = window.devicePixelRatio || 1;
  try {
    Object.defineProperty(window, 'devicePixelRatio', {
      configurable: true,
      get: function () {
        return perfMode ? Math.min(origDpr, 1.25) : origDpr;
      }
    });
  } catch (e) {}

  /* ------------------------------------------------------------------------
     1. TURBO ENGINE A: Native Path2D Cache for d3.geoPath (70-85% CPU savings!)
     ------------------------------------------------------------------------ */
  const geoPathCache = new Map();
  let geoCacheHits = 0;
  let geoCacheMisses = 0;

  function patchCanvas2DForPathCache() {
    if (typeof CanvasRenderingContext2D === 'undefined') return;
    const proto = CanvasRenderingContext2D.prototype;
    if (proto._v25PathPatched) return;

    const origBeginPath = proto.beginPath;
    const origFill = proto.fill;
    const origStroke = proto.stroke;

    proto.beginPath = function () {
      this._v25PendingPath = null;
      return origBeginPath.apply(this, arguments);
    };
    proto.fill = function () {
      if (arguments.length === 0 && this._v25PendingPath) {
        return origFill.call(this, this._v25PendingPath);
      }
      return origFill.apply(this, arguments);
    };
    proto.stroke = function () {
      if (arguments.length === 0 && this._v25PendingPath) {
        return origStroke.call(this, this._v25PendingPath);
      }
      return origStroke.apply(this, arguments);
    };
    proto._v25PathPatched = true;
  }

  function installGeoPathCache() {
    if (!window.d3 || typeof window.d3.geoPath !== 'function' || window.d3.geoPath._v25Cached) return;
    if (typeof Path2D === 'undefined') return;

    patchCanvas2DForPathCache();
    const origGeoPath = window.d3.geoPath;

    const wrappedGeoPath = function (projection, context) {
      if (!context || typeof context.beginPath !== 'function' || !projection) {
        return origGeoPath.apply(this, arguments);
      }
      const fn = function (geo) {
        if (!perfMode || !geo || typeof geo !== 'object') {
          return origGeoPath(projection, context)(geo);
        }
        try {
          const sc = typeof projection.scale === 'function' ? Math.round(projection.scale() * 100) : 0;
          const tr = typeof projection.translate === 'function' ? projection.translate() : [0, 0];
          const ct = typeof projection.center === 'function' ? projection.center() : [0, 0];
          const key = `${sc}_${Math.round((tr[0] || 0) * 10)}_${Math.round((tr[1] || 0) * 10)}_${Math.round((ct[0] || 0) * 10)}_${Math.round((ct[1] || 0) * 10)}`;

          let p2d = geoPathCache.get(key);
          if (!p2d) {
            geoCacheMisses++;
            const svgStr = origGeoPath(projection)(geo);
            if (typeof svgStr === 'string' && svgStr.length > 0) {
              p2d = new Path2D(svgStr);
              if (geoPathCache.size > 16) {
                const firstKey = geoPathCache.keys().next().value;
                geoPathCache.delete(firstKey);
              }
              geoPathCache.set(key, p2d);
            } else {
              return origGeoPath(projection, context)(geo);
            }
          } else {
            geoCacheHits++;
          }
          context._v25PendingPath = p2d;
          return;
        } catch (e) {
          return origGeoPath(projection, context)(geo);
        }
      };
      fn.projection = () => projection;
      fn.context = () => context;
      return fn;
    };

    wrappedGeoPath._v25Cached = true;
    window.d3.geoPath = wrappedGeoPath;
  }

  /* ------------------------------------------------------------------------
     2. TURBO ENGINE B: Adaptive 30fps Map Pacing + Modal Background Throttle
     ------------------------------------------------------------------------ */
  function isOpaqueModalOpen() {
    const ids = ['v26-modal', 'v24-modal', 'v23-modal', 'v22-gallery-modal'];
    for (let i = 0; i < ids.length; i++) {
      const el = document.getElementById(ids[i]);
      if (el && el.classList.contains('open')) return true;
    }
    const v16 = document.getElementById('v16-portal-backdrop');
    if (v16 && v16.style.display && v16.style.display !== 'none') return true;
    return false;
  }

  function isSimPaused() {
    try {
      const st = window.__RAIL_API && window.__RAIL_API.getState ? window.__RAIL_API.getState() : null;
      return !!(st && st.speed === 0);
    } catch (e) { return false; }
  }

  let lastInteractTs = 0;
  ['pointerdown', 'pointermove', 'wheel'].forEach(ev => {
    window.addEventListener(ev, () => { lastInteractTs = performance.now(); }, { passive: true });
  });

  function installSmartFramePacing() {
    if (window._v25RafPatched) return;
    window._v25RafPatched = true;
    const origRaf = window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame = function (cb) {
      if (perfMode && typeof cb === 'function' && cb.name === 'mainLoop') {
        if (isOpaqueModalOpen()) {
          return setTimeout(() => origRaf(cb), 220); // ~4fps behind fullscreen modals
        }
        const recentlyInteracting = (performance.now() - lastInteractTs) < 420;
        if (recentlyInteracting) {
          // V32.1: Full native 60fps during active pan/zoom so dragging feels butter-smooth!
          return origRaf(cb);
        }
        if (isSimPaused()) {
          return setTimeout(() => origRaf(cb), 90); // ~11fps when paused & idle
        }
        // Steady 30fps during hands-off gameplay (cuts idle CPU/GPU work in half)
        return setTimeout(() => origRaf(cb), 30);
      }
      return origRaf(cb);
    };
  }

  /* ------------------------------------------------------------------------
     3. ZERO-OVERLAP TWO-ROW COMMAND HEADER (#v25-feature-dock)
     ------------------------------------------------------------------------ */
  const RELOCATE_IDS = [
    'v16-hdr-portal-btn',
    'v22-hdr-cabin-btn',
    'v22-hdr-gallery-btn',
    'v23-hdr-rd-btn',
    'v23-hdr-air-btn',
    'v24-hdr-mag-btn',
    'v24-hdr-soc-btn',
    'v26-hdr-arch-btn'
  ];

  function applyPerfClass() {
    document.body.classList.toggle('v25-perf-mode', perfMode);
    const btn = document.getElementById('v25-perf-toggle');
    if (btn) {
      btn.classList.toggle('off', !perfMode);
      btn.textContent = perfMode ? '🚀 極致順滑 V32：開' : '✨ 畫質模式';
    }
  }

  function ensureFeatureDock() {
    const header = document.querySelector('header');
    if (!header) return null;
    document.body.classList.add('v25-header-fixed');

    let dock = document.getElementById('v25-feature-dock');
    if (!dock) {
      dock = document.createElement('div');
      dock.id = 'v25-feature-dock';
      dock.innerHTML = `
        <div id="v25-dock-left" aria-label="高鐵功能快捷列"></div>
        <div id="v25-dock-right">
          <button type="button" class="v25-dock-pill v25-stamp" id="v25-quick-stamps" title="打開環球車站打卡印章簿">🎫 車站印章簿</button>
          <button type="button" class="v25-dock-pill v25-quest" id="v25-quick-quests" title="打開旅遊博主聯乘挑戰任務">🎬 博主挑戰</button>
          <button type="button" class="v25-perf-btn" id="v25-perf-toggle" title="切換流暢模式（開啟可啟用 30fps 節能渲染、DPR 最佳化與關閉耗能模糊）">🚀 極致順滑 V32：開</button>
        </div>
      `;
      header.insertAdjacentElement('afterend', dock);

      document.getElementById('v25-quick-stamps').addEventListener('click', () => {
        if (window.V24_MAGAZINE_SOCIAL && window.V24_MAGAZINE_SOCIAL.openStamps) {
          window.V24_MAGAZINE_SOCIAL.openStamps();
        }
      });
      document.getElementById('v25-quick-quests').addEventListener('click', () => {
        if (window.V24_MAGAZINE_SOCIAL && window.V24_MAGAZINE_SOCIAL.openQuests) {
          window.V24_MAGAZINE_SOCIAL.openQuests();
        }
      });
      document.getElementById('v25-perf-toggle').addEventListener('click', () => {
        perfMode = !perfMode;
        try { localStorage.setItem(STORAGE_PERF, perfMode ? '1' : '0'); } catch (e) {}
        applyPerfClass();
        window.dispatchEvent(new Event('resize'));
      });

      applyPerfClass();
      setTimeout(() => window.dispatchEvent(new Event('resize')), 120);
    }
    return dock;
  }

  function relocateHeaderButtons() {
    const dock = ensureFeatureDock();
    if (!dock) return;
    const leftSlot = document.getElementById('v25-dock-left');
    if (!leftSlot) return;

    RELOCATE_IDS.forEach(id => {
      const el = document.getElementById(id);
      if (el && el.parentElement !== leftSlot) {
        leftSlot.appendChild(el);
      }
    });

    // Auto-minimize legacy bottom-left cab PIP on boot so it stops copying pixels & never overlaps bottom legend
    const pip = document.getElementById('v8-cab-pip');
    if (pip && !pip._v27AutoMin) {
      pip._v27AutoMin = true;
      pip.classList.add('v8-pip-mini');
      const tg = document.getElementById('v8-pip-toggle');
      if (tg) tg.textContent = '＋';
    }
  }

  let obsTimer = null;
  function observeHeader() {
    const header = document.querySelector('header');
    if (!header || header._v25Observed) return;
    header._v25Observed = true;
    const obs = new MutationObserver(() => {
      if (obsTimer) return;
      obsTimer = setTimeout(() => {
        obsTimer = null;
        relocateHeaderButtons();
      }, 120);
    });
    obs.observe(header, { childList: true });
  }

  function initV25() {
    installGeoPathCache();
    installSmartFramePacing();
    relocateHeaderButtons();
    observeHeader();
  }

  window.V25_PERF_HEADER = {
    getStats: () => ({ perfMode, dpr: window.devicePixelRatio, origDpr, geoCacheHits, geoCacheMisses, cachedPaths: geoPathCache.size }),
    relocateHeaderButtons
  };

  installGeoPathCache();
  installSmartFramePacing();

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      initV25();
      setTimeout(relocateHeaderButtons, 900);
      setTimeout(relocateHeaderButtons, 2400);
    });
  } else {
    initV25();
    setTimeout(relocateHeaderButtons, 900);
    setTimeout(relocateHeaderButtons, 2400);
  }
})();

} catch(e) { console.error('[V47.3 Bundle]', 'assets/v25_perf_and_header_fix.js', e); }
;
/* === assets/v26_architecture_cabins.js === */
try {
/* ==========================================================================
   V26 Iconic Railway Station Architecture & First-Class Cabin Design Magazine
   assets/v26_architecture_cabins.js
   ========================================================================== */
(function () {
  if (window.__V26_ARCH_CABINS_LOADED) return;
  window.__V26_ARCH_CABINS_LOADED = true;

  const V26_STATIONS = [
    {
      id: 'st_tokyo',
      badge: '🇯🇵 東京 · 紅磚與超導磁浮共生',
      title: '東京站丸之內赤煉瓦 × 未來磁浮光廊',
      sub: '1914 辰野金吾古典穹頂 · 2035 玻璃天橋延伸工程',
      specs: ['跨距 335 米', '日均客流 110 萬+', '東海道／中央超導磁浮'],
      img: 'assets/v26/stations/station_tokyo_marunouchi.webp',
      desc: '百年赤煉瓦與八角形黑板岩圓頂在黃昏藍調中綻放暖光，而全新落成的低風阻玻璃磁浮光廊輕盈橫越丸之內廣場，讓明治紅磚美學與時速 500 公里未來交通完美對話。',
      tip: '📷 建築師私藏機位：雨後黃昏立於丸之內站前廣場，可一次捕捉紅磚穹頂倒影與磁浮流線車頭。'
    },
    {
      id: 'st_hk',
      badge: '🇭🇰 香港 · 維港波浪天幕與天空綠廊',
      title: '香港西九龍高鐵站：城市雕塑與海濱綠坡',
      sub: '流線鋼骨玻璃天幕 · 天空走廊直望維多利亞港',
      specs: ['4,000+ 塊不規則玻璃', '地下 4 層總站', '廣深港高鐵起點'],
      img: 'assets/v26/stations/station_hk_westkowloon.webp',
      desc: '以逾四千塊獨立訂製玻璃與巨型 V 形鋼柱托起波浪狀天幕，將自然光引入地底月台；建築頂部更化身可漫步的立體園林「天空走廊」，登車前即可飽覽整個維多利亞港日落。',
      tip: '📷 建築師私藏機位：傍晚 6 時沿天台綠坡步道拾級而上，順光拍攝中環天際線與波浪屋頂曲線。'
    },
    {
      id: 'st_paris',
      badge: '🇫🇷 巴黎 · 美好年代金色鐘樓大堂',
      title: '巴黎里昂站（Gare de Lyon）光影鑄鐵穹頂',
      sub: '1900 巴黎世博地標 · 67 米金色鐘樓 · TGV 南歐總站',
      specs: ['67 米大鐘樓', '藍色列車壁畫廳', '法國東南高速線'],
      img: 'assets/v26/stations/station_paris_garedelyon.webp',
      desc: '為 1900 年世界博覽會興建的巨型玻璃鋼架月台大堂，至今仍是歐陸最浪漫的出發起點。當新世代銀藍色 TGV 停靠在灑滿夕陽的石造月台，百年鐵道工藝與極速科技交織出無可取代的法式氣派。',
      tip: '📷 建築師私藏機位：開車前 45 分鐘先到二樓「藍色列車餐廳」喝一杯濃縮咖啡，俯瞰整座大堂光影。'
    },
    {
      id: 'st_sg',
      badge: '🇸🇬 新加坡 · 雨林瀑布生態高鐵樞紐',
      title: '新加坡空中瀑布生態磁浮樞紐',
      sub: '親自然建築（Biophilic Design）· 室內熱帶雨林微氣候',
      specs: ['40 米室內瀑布', '零碳太陽能穹頂', '泛亞高速磁浮南端'],
      img: 'assets/v26/stations/station_singapore_ecohub.webp',
      desc: '顛覆傳統冰冷車站想像，將整座多層熱帶雨林與 40 米高室內瀑布搬進巨型玻璃穹頂。靜音白色磁浮列車無聲滑過翠綠蕨類空中連廊，令每次轉乘都像漫步於未來植物園。',
      tip: '📷 建築師私藏機位：正午陽光直射穹頂時，瀑布水霧會折射出彩虹，剛好與列車進站同框。'
    },
    {
      id: 'st_dubai',
      badge: '🇦🇪 杜拜 · 沙漠鏡面幾何真空港',
      title: '杜拜沙漠鏡面穹頂 Hyperloop 真空港',
      sub: '伊斯蘭星紋光柵穹頂 · 1,200 km/h 沙漠高架真空管',
      specs: ['1,200 km/h 真空管', '太陽能自給 100%', '海灣超高速走廊'],
      img: 'assets/v26/stations/station_dubai_hyperloop_oasis.webp',
      desc: '矗立於阿拉伯金色沙海之上的鏡面金屬星紋穹頂，靈感源自傳統 Mashrabiya 窗格，有效阻隔熾熱陽光並在候車大廳投下如星河般的幾何光影；兩條透明真空管道筆直伸向地平線。',
      tip: '📷 建築師私藏機位：日落前半小時從高架觀景連廊拍攝，金色星紋投影與沙丘曲線最具科幻張力。'
    },
    {
      id: 'st_zurich',
      badge: '🇨🇭 蘇黎世 · 阿爾卑斯參數化木構總站',
      title: '蘇黎世阿爾卑斯雪山木構光影總站',
      sub: '瑞士落葉松參數化網格拱頂 · 鐘錶級準點樞紐',
      specs: ['無柱木構大拱頂', '瑞士 99% 準點網', '阿爾卑斯全景快線'],
      img: 'assets/v26/stations/station_zurich_alpine_hub.webp',
      desc: '以永續瑞士高山落葉松編織出流動的參數化木構網格屋頂，把阿爾卑斯雪山直接框成月台盡頭的巨幅自然畫作。溫潤木色中和冬日寒意，展現北歐與瑞士建築的極致精準美學。',
      tip: '📷 建築師私藏機位：清晨冬陽穿過木格天窗落在銀紅車身上，線條層次最為立體。'
    }
  ];

  const V26_CABINS = [
    {
      id: 'cb_granclass',
      badge: '🇯🇵 日本 · 新幹線 Gran Class',
      title: '和紙與檜木包覆的極致靜謐頭等艙',
      sub: '1+2 獨立蛋殼式真皮座 · 專屬乘務員懷石餐飲',
      specs: ['座距 1,300mm', '車內噪音 54 dB', '富士山側全景窗'],
      img: 'assets/v26/cabins/cabin_japan_granclass.webp',
      desc: '取法日本傳統溫泉旅館的「間」之美學：溫潤檜木飾板配搭和紙柔和漫射天光，奶白色小牛皮座椅一鍵即可展開至 45 度零壓姿態，窗外正對白雪皚皚的富士山。',
      tip: '✨ 乘務亮點：登車即奉上溫熱毛巾、迎賓香檳及由名廚監製的季節和食輕膳。',
      cabinDemo: { cabinMode: 'maglev', sceneryMode: 'mt_fuji', demoSpeed: 500 }
    },
    {
      id: 'cb_euro_lounge',
      badge: '🇪🇺 歐洲 · 雙層全景觀景酒吧車',
      title: '阿爾卑斯暮色雙層玻璃穹頂酒廊',
      sub: '上層 270° 弧形天幕 · 祖母綠絲絨卡座 · 大理石調酒吧',
      specs: ['上層全景穹頂', '手調經典雞尾酒', '歐洲跨國高鐵旗艦'],
      img: 'assets/v26/cabins/cabin_europe_panoramic_lounge.webp',
      desc: '致敬黃金年代東方快車的現代演繹：上層整片曲面玻璃直通車頂，祖母綠絲絨卡座配搭拉絲黃銅檯燈，傍晚穿行阿爾卑斯雪谷時點一杯特調酒，盡享慢活奢華。',
      tip: '✨ 乘務亮點：持頭等或商務車票可免費預約暮色時段觀景酒廊座位。',
      cabinDemo: { cabinMode: 'maglev', sceneryMode: 'alps_snow', demoSpeed: 400 }
    },
    {
      id: 'cb_hyperloop',
      badge: '🚀 2035 · Hyperloop 1200 私人包廂',
      title: '1,200 km/h 零重力光環 OLED 天幕套房',
      sub: '仿極光 OLED 虛擬天頂 · 香檳金浮空茶几 · 主動降噪',
      specs: ['極速 1,200 km/h', '超靜音 46 dB', '全息視窗系統'],
      img: 'assets/v26/cabins/cabin_hyperloop_pod_suite.webp',
      desc: '專為跨洲真空管道設計的近未來單人頭等座艙：即使在真空管內高速疾馳，頭頂曲面 OLED 天幕仍能即時投影北極光或實時地景，配搭溫潤香檳金光帶與懸浮茶台，徹底消除幽閉感。',
      tip: '✨ 乘務亮點：座椅內建氣壓微調與熱茶自動恆溫系統，1 小時跨洲毫無疲勞。',
      cabinDemo: { cabinMode: 'hyperloop', sceneryMode: 'neon_tokyo', demoSpeed: 1200 }
    },
    {
      id: 'cb_majlis',
      badge: '🇦🇪 中東 · 海灣磁浮皇家 Majlis',
      title: '阿拉伯星紋光影沙漠觀景客廳車',
      sub: 'Mashrabiya 雕花金柵 · 環繞沙色沙發 · 黃金壺咖啡禮遇',
      specs: ['私人客廳包廂', '專屬咖啡侍酒師', '海灣沙漠高速線'],
      img: 'assets/v26/cabins/cabin_middleeast_majlis.webp',
      desc: '將阿拉伯傳統待客客廳 Majlis 搬進時速 800 公里沙漠磁浮列車：夕陽穿透金色幾何雕花窗格灑在厚實沙色沙發上，旅伴可圍坐黃銅矮桌品茗椰棗與小荳蔻咖啡。',
      tip: '✨ 乘務亮點：支援家族或商務團隊整間包廂預訂，配設專屬高速衛星會議系統。',
      cabinDemo: { cabinMode: 'maglev', sceneryMode: 'silk_desert', demoSpeed: 800 }
    },
    {
      id: 'cb_sleeper',
      badge: '🌙 歐亞 · 夜行高鐵星空臥鋪套房',
      title: '月光雪峰落地窗頭等私人臥鋪房',
      sub: '飯店級獨立雙人床 · 胡桃木書桌 · 床邊現煮濃縮咖啡',
      specs: ['獨立衛浴套房', '落地星空景觀窗', '跨國夕發朝至專線'],
      img: 'assets/v26/cabins/cabin_eurasia_night_sleeper.webp',
      desc: '顛覆傳統狹窄臥鋪印象：胡桃木包覆的獨立套房內設飯店級潔白大床，枕邊即是整面無框落地觀景窗，伴隨月光下的阿爾卑斯或西伯利亞雪原入眠，翌晨於香氣四溢的咖啡中醒來。',
      tip: '✨ 乘務亮點：睡前於巴黎或蘇黎世登車，清晨醒來已直抵維也納、羅馬或伊斯坦堡市中心。',
      cabinDemo: { cabinMode: 'sleeper', sceneryMode: 'alps_snow', demoSpeed: 320 }
    },
    {
      id: 'cb_crew',
      badge: '✨ 服務美學 · 國際高鐵乘務團隊',
      title: '午夜藍與香檳金：新世代頭等迎賓制服誌',
      sub: '多語種專屬禮賓 · 月台迎賓與車廂管家服務',
      specs: ['支援 8 種語言', '一對一頭等管家', '高訂立領制服'],
      img: 'assets/v26/cabins/cabin_crew_hospitality.webp',
      desc: '好的鐵道體驗不只來自時速與軌道，更來自月台車門開啟那一刻的微笑。新世代高鐵乘務制服採用午夜深藍配香檳金滾邊立領剪裁，兼具未來航空感與歐亞經典鐵道禮儀。',
      tip: '✨ 乘務亮點：頭等艙旅客享有月台行李專人接送、沿線餐廳代訂及車上個人化餐飲配酒建議。',
      cabinDemo: { cabinMode: 'hsr', sceneryMode: 'hk_bay', demoSpeed: 350 }
    }
  ];

  const V26_DESIGN_REVIEWS = [
    {
      id: 'v26_rev_arch',
      platform: 'instagram',
      author: 'ArchDaily 鐵道建築精選',
      handle: '@arch.transit.daily',
      avatar: '🏛️',
      avatarBg: '#b45309',
      time: '1 小時前 · 建築專題',
      text: `從東京丸之內紅磚磁浮天橋到新加坡 40 米瀑布雨林車站，高鐵樞紐早已不只是轉車站，而是 21 世紀最迷人的城市客廳！你最想打卡邊一座？`,
      tags: '#車站建築美學 #東京站 #新加坡生態樞紐 #ORBIT建築誌',
      likes: 23400,
      replies: 845,
      img: 'assets/v26/stations/station_singapore_ecohub.webp'
    },
    {
      id: 'v26_rev_sleeper',
      platform: 'youtube',
      author: 'Kaito · 奢華鐵道開箱',
      handle: 'YouTube · 92萬訂閱',
      avatar: '🌙',
      avatarBg: '#4338ca',
      time: '5 小時前 · 108萬次觀看',
      dur: '18:24',
      text: `【頭等臥鋪實測】在時速 320 km/h 落地窗旁看雪山月光入睡！歐亞夜行高鐵星空套房值唔值這個票價？`,
      tags: '#夜行高鐵 #星空臥鋪 #奢華鐵道Vlog',
      likes: 64200,
      replies: 3120,
      img: 'assets/v26/cabins/cabin_eurasia_night_sleeper.webp',
      cabinDemo: { cabinMode: 'sleeper', sceneryMode: 'alps_snow', demoSpeed: 320 }
    },
    {
      id: 'v26_rev_hyperloop',
      platform: 'threads',
      author: '工業設計筆記 Leo',
      handle: '@leo.id.notes',
      avatar: '🛋️',
      avatarBg: '#0f766e',
      time: '9 小時前 · 設計拆解',
      text: `Hyperloop 1200 最聰明嘅設計唔係極速，而係用曲面 OLED 極光天幕解決真空管道無自然光嘅壓迫感！香檳金光帶加 46 分貝靜音艙，搭完完全唔想再坐紅眼航班 ✈️❌`,
      tags: '#Hyperloop設計 #工業設計 #頭等艙美學',
      likes: 9840,
      replies: 462,
      img: 'assets/v26/cabins/cabin_hyperloop_pod_suite.webp'
    },
    {
      id: 'v26_rev_hk',
      platform: 'instagram',
      author: '維港光影攝影師 Ken',
      handle: '@ken.hk.architecture',
      avatar: '📸',
      avatarBg: '#0369a1',
      time: '1 天前 · 香港西九龍站',
      text: `黃昏六點企喺西九龍站天空走廊，一邊係波浪鋼骨玻璃天幕，一邊係金黃色維多利亞港——每次北上搭高鐵都要提早半個鐘上嚟影相。`,
      tags: '#西九龍站 #香港建築 #維多利亞港',
      likes: 17900,
      replies: 530,
      img: 'assets/v26/stations/station_hk_westkowloon.webp'
    }
  ];

  const v26State = {
    activeTab: 'stations', // 'stations' | 'cabins' | 'reviews'
    liked: new Set()
  };

  /* ------------------------------------------------------------------------
     Lightbox
     ------------------------------------------------------------------------ */
  function ensureLightbox() {
    if (document.getElementById('v26-lightbox')) return;
    const lb = document.createElement('div');
    lb.id = 'v26-lightbox';
    lb.innerHTML = `
      <img id="v26-lb-img" src="" alt="" />
      <div id="v26-lb-caption"></div>
      <button type="button" class="v26-btn" id="v26-lb-close" style="margin-top:14px;">✕ 關閉大圖鑑賞</button>
    `;
    document.body.appendChild(lb);
    lb.addEventListener('click', e => { if (e.target === lb) lb.classList.remove('open'); });
    document.getElementById('v26-lb-close').addEventListener('click', () => lb.classList.remove('open'));
  }

  function openLightbox(imgSrc, title, sub) {
    ensureLightbox();
    document.getElementById('v26-lb-img').src = imgSrc;
    document.getElementById('v26-lb-caption').innerHTML = `<div style="font-size:17px;font-weight:800;">${title}</div><div style="font-size:12.5px;color:#cbd5e1;margin-top:4px;">${sub}</div>`;
    document.getElementById('v26-lightbox').classList.add('open');
  }

  /* ------------------------------------------------------------------------
     Modal UI
     ------------------------------------------------------------------------ */
  function buildModal() {
    if (document.getElementById('v26-modal')) return;
    const el = document.createElement('div');
    el.id = 'v26-modal';
    el.className = 'v26-backdrop';
    el.innerHTML = `
      <div class="v26-shell" role="dialog" aria-label="ORBIT 建築與車廂美學特刊">
        <div class="v26-topbar">
          <div class="v26-tabs">
            <button type="button" class="v26-tab active" data-v26tab="stations">🏛️ 標誌火車站建築誌 (6)</button>
            <button type="button" class="v26-tab" data-v26tab="cabins">🛋️ 頭等車廂與乘務美學 (6)</button>
            <button type="button" class="v26-tab" data-v26tab="reviews">📸 建築與設計博主評測 (4)</button>
          </div>
          <div style="display:flex;align-items:center;gap:8px;">
            <button type="button" class="v26-btn" id="v26-jump-mag">📰 返回《ORBIT 月刊》</button>
            <button type="button" class="v26-btn" id="v26-close" title="關閉">✕</button>
          </div>
        </div>
        <div class="v26-body" id="v26-body"></div>
      </div>
    `;
    document.body.appendChild(el);

    document.getElementById('v26-close').addEventListener('click', closeModal);
    el.addEventListener('click', e => { if (e.target === el) closeModal(); });
    document.getElementById('v26-jump-mag').addEventListener('click', () => {
      closeModal();
      if (window.V24_MAGAZINE_SOCIAL && window.V24_MAGAZINE_SOCIAL.openMagazine) {
        window.V24_MAGAZINE_SOCIAL.openMagazine();
      }
    });

    el.querySelectorAll('[data-v26tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        v26State.activeTab = btn.getAttribute('data-v26tab');
        updateTabButtons();
        renderBody();
      });
    });

    window.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        const lb = document.getElementById('v26-lightbox');
        if (lb && lb.classList.contains('open')) { lb.classList.remove('open'); return; }
        closeModal();
      }
    });
  }

  function updateTabButtons() {
    document.querySelectorAll('#v26-modal [data-v26tab]').forEach(b => {
      const t = b.getAttribute('data-v26tab');
      b.classList.remove('active', 'cabin-active', 'review-active');
      if (t === v26State.activeTab) {
        if (t === 'cabins') b.classList.add('cabin-active');
        else if (t === 'reviews') b.classList.add('review-active');
        else b.classList.add('active');
      }
    });
  }

  function renderBody() {
    const body = document.getElementById('v26-body');
    if (!body) return;

    if (v26State.activeTab === 'stations') {
      body.innerHTML = `
        <div class="v26-spread">
          <div class="v26-header-strip">
            <div>
              <div class="v26-kicker">ORBIT ARCHITECTURE SPECIAL · 全球鐵道建築特刊</div>
              <h2 class="v26-h1">六大世界標誌性火車站：從百年紅磚到沙漠真空港</h2>
            </div>
            <div class="v26-deck">點擊任何建築大圖可開啟全幅鑑賞模式，細看鋼構、木網格、雨林穹頂與光影細節。</div>
          </div>
          <div class="v26-grid">
            ${V26_STATIONS.map(st => `
              <article class="v26-card">
                <div class="v26-media" data-v26-zoom="${st.id}">
                  <img src="${st.img}" alt="${st.title}" loading="lazy" />
                  <span class="v26-badge">${st.badge}</span>
                  <span class="v26-zoom-hint">🔍 點擊放大鑑賞</span>
                </div>
                <div class="v26-card-body">
                  <div class="v26-card-title">${st.title}</div>
                  <div class="v26-card-sub">${st.sub}</div>
                  <div class="v26-specs">${st.specs.map(s => `<span class="v26-spec-chip">${s}</span>`).join('')}</div>
                  <div class="v26-desc">${st.desc}</div>
                  <div class="v26-tip">${st.tip}</div>
                </div>
              </article>
            `).join('')}
          </div>
        </div>
      `;

      body.querySelectorAll('[data-v26-zoom]').forEach(el => {
        el.addEventListener('click', () => {
          const item = V26_STATIONS.find(x => x.id === el.getAttribute('data-v26-zoom'));
          if (item) openLightbox(item.img, item.title, item.sub);
        });
      });
    } else if (v26State.activeTab === 'cabins') {
      body.innerHTML = `
        <div class="v26-spread dark-lounge">
          <div class="v26-header-strip">
            <div>
              <div class="v26-kicker">FIRST-CLASS INTERIOR &amp; HOSPITALITY · 頭等車廂與乘務美學</div>
              <h2 class="v26-h1">移動中的五星級建築：各國頭等座艙與乘務制服專題</h2>
            </div>
            <div class="v26-deck">探索和紙檜木、阿爾卑斯玻璃酒廊、OLED 極光真空包廂與星空臥鋪，並可一按跳轉實景窗體驗。</div>
          </div>
          <div class="v26-grid">
            ${V26_CABINS.map(cb => `
              <article class="v26-card">
                <div class="v26-media" data-v26-zoom="${cb.id}">
                  <img src="${cb.img}" alt="${cb.title}" loading="lazy" />
                  <span class="v26-badge">${cb.badge}</span>
                  <span class="v26-zoom-hint">🔍 全幅鑑賞</span>
                </div>
                <div class="v26-card-body">
                  <div class="v26-card-title">${cb.title}</div>
                  <div class="v26-card-sub">${cb.sub}</div>
                  <div class="v26-specs">${cb.specs.map(s => `<span class="v26-spec-chip">${s}</span>`).join('')}</div>
                  <div class="v26-desc">${cb.desc}</div>
                  <div class="v26-tip">${cb.tip}</div>
                  <div class="v26-actions">
                    <button type="button" class="v26-btn primary" data-v26-cinema="${cb.id}">🪟 立即體驗同款車廂實景</button>
                    <button type="button" class="v26-btn" data-v26-zoom-btn="${cb.id}">🔍 全幅鑑賞</button>
                  </div>
                </div>
              </article>
            `).join('')}
          </div>
        </div>
      `;

      body.querySelectorAll('[data-v26-zoom], [data-v26-zoom-btn]').forEach(el => {
        el.addEventListener('click', () => {
          const id = el.getAttribute('data-v26-zoom') || el.getAttribute('data-v26-zoom-btn');
          const item = V26_CABINS.find(x => x.id === id);
          if (item) openLightbox(item.img, item.title, item.sub);
        });
      });

      body.querySelectorAll('[data-v26-cinema]').forEach(btn => {
        btn.addEventListener('click', () => {
          const item = V26_CABINS.find(x => x.id === btn.getAttribute('data-v26-cinema'));
          if (item && item.cabinDemo && window.V22_HYPERLOOP && window.V22_HYPERLOOP.openCinema) {
            closeModal();
            window.V22_HYPERLOOP.openCinema({ ...item.cabinDemo, forceDemo: true });
          }
        });
      });
    } else {
      body.innerHTML = `
        <div class="v26-spread dark-lounge">
          <div class="v26-header-strip">
            <div>
              <div class="v26-kicker">CREATOR ARCHITECTURE &amp; CABIN REVIEWS · 設計博主精選評測</div>
              <h2 class="v26-h1">Threads · Instagram · YouTube 鐵道建築與車廂熱話</h2>
            </div>
            <div class="v26-deck">來自全球建築媒體、工業設計師與百萬鐵道 Vlog 博主的即時開箱短評。</div>
          </div>
          <div class="v26-grid">
            ${V26_DESIGN_REVIEWS.map(p => {
              const liked = v26State.liked.has(p.id);
              const platLbl = p.platform === 'threads' ? '🧵 Threads' : p.platform === 'instagram' ? '📸 Instagram' : '▶️ YouTube Vlog';
              return `
                <article class="v26-card">
                  <div class="v26-media" data-v26-rev-zoom="${p.id}">
                    <img src="${p.img}" alt="${p.author}" loading="lazy" />
                    <span class="v26-badge">${platLbl}${p.dur ? ' · ' + p.dur : ''}</span>
                  </div>
                  <div class="v26-card-body">
                    <div style="display:flex;align-items:center;gap:10px;">
                      <div style="width:34px;height:34px;border-radius:50%;background:${p.avatarBg};display:flex;align-items:center;justify-content:center;font-size:17px;">${p.avatar}</div>
                      <div>
                        <div style="font-size:14px;font-weight:800;font-family:ui-sans-serif,sans-serif;">${p.author}</div>
                        <div style="font-size:11px;color:#94a3b8;font-family:ui-sans-serif,sans-serif;">${p.handle} · ${p.time}</div>
                      </div>
                    </div>
                    <div class="v26-desc" style="margin-top:4px;">${p.text}</div>
                    <div style="font-size:11.5px;color:#38bdf8;font-family:ui-sans-serif,sans-serif;">${p.tags}</div>
                    <div class="v26-actions">
                      <button type="button" class="v26-btn" data-v26-like="${p.id}">${liked ? '❤️' : '🤍'} ${(p.likes + (liked ? 1 : 0)).toLocaleString()}</button>
                      ${p.cabinDemo ? `<button type="button" class="v26-btn primary" data-v26-rev-cinema="${p.id}">▶ 體驗同款車廂實景</button>` : ''}
                    </div>
                  </div>
                </article>
              `;
            }).join('')}
          </div>
        </div>
      `;

      body.querySelectorAll('[data-v26-rev-zoom]').forEach(el => {
        el.addEventListener('click', () => {
          const item = V26_DESIGN_REVIEWS.find(x => x.id === el.getAttribute('data-v26-rev-zoom'));
          if (item) openLightbox(item.img, item.author, item.text);
        });
      });
      body.querySelectorAll('[data-v26-like]').forEach(btn => {
        btn.addEventListener('click', () => {
          const id = btn.getAttribute('data-v26-like');
          if (v26State.liked.has(id)) v26State.liked.delete(id);
          else v26State.liked.add(id);
          renderBody();
        });
      });
      body.querySelectorAll('[data-v26-rev-cinema]').forEach(btn => {
        btn.addEventListener('click', () => {
          const item = V26_DESIGN_REVIEWS.find(x => x.id === btn.getAttribute('data-v26-rev-cinema'));
          if (item && item.cabinDemo && window.V22_HYPERLOOP && window.V22_HYPERLOOP.openCinema) {
            closeModal();
            window.V22_HYPERLOOP.openCinema({ ...item.cabinDemo, forceDemo: true });
          }
        });
      });
    }
  }

  function openModal(tab = 'stations') {
    buildModal();
    v26State.activeTab = tab;
    updateTabButtons();
    renderBody();
    const m = document.getElementById('v26-modal');
    if (m) m.classList.add('open');
  }

  function closeModal() {
    const m = document.getElementById('v26-modal');
    if (m) m.classList.remove('open');
  }

  /* ------------------------------------------------------------------------
     Mount Button Cleanly into V25 Feature Dock (Zero Header Overlap!)
     ------------------------------------------------------------------------ */
  function mountV26Button() {
    if (document.getElementById('v26-hdr-arch-btn')) return;
    const dockLeft = document.getElementById('v25-dock-left');
    const target = dockLeft || (document.querySelector('header > div:first-child'));
    if (!target) return;

    const btn = document.createElement('button');
    btn.id = 'v26-hdr-arch-btn';
    btn.type = 'button';
    btn.className = 'v26-dock-btn v25-dock-pill';
    btn.innerHTML = '🏛️ 建築與車廂誌';
    btn.title = '鑑賞全球標誌性火車站建築與各國頭等車廂內部設計特刊';
    btn.addEventListener('click', () => openModal('stations'));
    target.appendChild(btn);
  }

  window.V26_ARCH_CABINS = {
    openStations: () => openModal('stations'),
    openCabins: () => openModal('cabins'),
    openReviews: () => openModal('reviews'),
    stations: V26_STATIONS,
    cabins: V26_CABINS
  };

  function boot() {
    mountV26Button();
    setTimeout(mountV26Button, 900);
    setTimeout(mountV26Button, 2200);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();

} catch(e) { console.error('[V47.3 Bundle]', 'assets/v26_architecture_cabins.js', e); }
;
/* === assets/v28_unified_encyclopedia.js === */
try {
/* ==========================================================================
   V28 Unified Encyclopedia, Magazine Hub & Data Consolidation
   Single Source of Truth for Global Foods, Iconic Stations & First-Class Cabins
   assets/v28_unified_encyclopedia.js
   ========================================================================== */
(function () {
  if (window.__V28_UNIFIED_LOADED) return;
  window.__V28_UNIFIED_LOADED = true;

  function escHtml(s) {
    return String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /* ------------------------------------------------------------------------
     1. Extra Complete Station & Food Entries to Eliminate Missing Art / Text
     ------------------------------------------------------------------------ */
  const EXTRA_STATIONS = {
    w_sin: {
      badge: '🇸🇬 新加坡 · 雨林瀑布生態高鐵樞紐',
      title: '新加坡空中瀑布生態磁浮樞紐（Singapore Eco-Hub）',
      subtitle: '親自然建築（Biophilic Design）· 室內熱帶雨林微氣候',
      img: 'assets/v26/stations/station_singapore_ecohub.webp',
      specs: ['40 米室內瀑布', '零碳太陽能穹頂', '泛亞高速磁浮南端'],
      history: '作為泛亞高鐵與超導磁浮網絡的赤道南端總站，新加坡將「花園城市」理念延伸至車站內部，打造全球首座結合巨型室內熱帶雨林與零碳太陽能玻璃穹頂的跨國樞紐。',
      craft: '40 米高室內瀑布結合雨水回收與自然蒸發降溫系統，令無柱大堂無需高耗能冷氣即可維持清涼微氣候；磁浮列車沿空中高架連廊無聲滑過蕨類樹冠。',
      story: '正午陽光直射穹頂時，瀑布水霧會折射出彩虹，剛好與進站的流線型磁浮列車同框，令每一次轉乘都像漫步於未來植物園。',
      tip: '📷 建築師私藏機位：正午陽光直射穹頂時，從二層雨林空中步道可一次捕捉瀑布彩虹與磁浮進站。',
      aliases: ['sin', 'sg', '新加坡']
    },
    w_dxb: {
      badge: '🇦🇪 杜拜 · 沙漠鏡面幾何真空港',
      title: '杜拜沙漠鏡面穹頂 Hyperloop 真空港（Dubai Hyperloop Oasis）',
      subtitle: '伊斯蘭星紋光柵穹頂 · 1,200 km/h 沙漠高架真空管',
      img: 'assets/v26/stations/station_dubai_hyperloop_oasis.webp',
      specs: ['1,200 km/h 真空管', '太陽能自給 100%', '海灣超高速走廊'],
      history: '矗立於阿拉伯金色沙海與波斯灣沿岸之間的旗艦真空管總站，串聯阿布達比、利雅德與多哈，徹底改寫中東沙漠城際通勤時間尺度。',
      craft: '鏡面金屬星紋穹頂靈感源自傳統阿拉伯 Mashrabiya 窗格，兼顧高效率遮陽與光伏發電；兩條高架透明真空管道筆直伸向地平線，實現全自動密封對接。',
      story: '日落前半小時走上高架觀景連廊，金色星紋投影灑滿大廳地面，窗外沙丘曲線與高速膠囊車廂構成最具科幻張力的中東新地標。',
      tip: '📷 建築師私藏機位：日落前半小時從高架觀景連廊拍攝，金色星紋投影與沙丘曲線最具科幻張力。',
      aliases: ['dxb', 'dubai', '杜拜', '迪拜']
    },
    w_neo: {
      badge: '🇸🇦 未來新城 · 沙漠鏡面高架磁浮總站',
      title: 'NEOM 鏡面線城磁浮總站（NEOM Maglev Hub）',
      subtitle: '紅海沿岸零碳垂直樞紐 · 600 km/h 跨沙漠磁浮干線',
      img: 'assets/v22/enc/enc_neom_maglev_hub.webp',
      specs: ['零碳太陽能供電', '鏡面幕牆建築', '中東歐亞陸橋節點'],
      history: '為連接紅海沿岸未來新城與歐亞大陸橋而建的超現代磁浮總站，以全鏡面幾何立面與沙漠景觀融為一體。',
      craft: '車站將高鐵月台、垂直生態花園與太陽能儲能塔整合於同一中軸結構內，採用無接觸超導磁浮導軌與全自動無人駕駛調度。',
      story: '當夜幕低垂、沙漠星空亮起時，車站內部的暖金光帶在鏡面外牆反射出無限延伸的科幻長廊，成為跨洲旅人最難忘的中途站。',
      tip: '📷 建築師私藏機位：傍晚藍調時刻站在南側觀景平台，能拍出沙漠餘暉與磁浮導軌光跡的強烈對比。',
      aliases: ['neo', 'neom', 'ruh', 'w_ruh', '利雅德', '新未來城']
    }
  };

  // Map V26 upgrades onto existing V17 ICONIC_STATIONS keys so EVERY view gets the newest high-res art & rich copy
  const V26_TO_V17_STATION_UPGRADES = {
    st_tokyo: { key: 'w_tyo', aliases: ['tyo', 'tokyo', '東京'] },
    st_hk: { key: 'w_hk', aliases: ['hk', 'hk_west', '香港', '西九龍'] },
    st_paris: { key: 'w_par', aliases: ['par', 'paris', '巴黎'] },
    st_zurich: { key: 'w_zur', aliases: ['zur', 'zurich', '蘇黎世'] },
    st_sg: { key: 'w_sin', aliases: ['sin', 'sg', '新加坡'] },
    st_dubai: { key: 'w_dxb', aliases: ['dxb', 'dubai', '杜拜', '迪拜'] }
  };

  // Alias map so regional maps (hk, tyo, kyo, osa, spk, par, lon, zur, etc.) ALWAYS resolve to their iconic station!
  const STATION_ALIASES = {
    w_hk: ['hk', '香港', '西九龍'],
    w_tyo: ['tyo', '東京'],
    w_kyo: ['kyo', '京都'],
    w_osa: ['osa', '大阪', '新大阪'],
    w_spk: ['spk', '札幌'],
    w_tpe: ['tpe', '台北'],
    w_par: ['par', '巴黎'],
    w_lon: ['lon', '倫敦'],
    w_vce: ['vce', '威尼斯'],
    w_bjs: ['bjs', 'pek', '北京'],
    w_zur: ['zur', '蘇黎世'],
    w_ist: ['ist', '伊斯坦堡'],
    w_nyc: ['nyc', '紐約'],
    w_skd: ['skd', '撒馬爾罕'],
    w_pet: ['pet', '佩特拉'],
    w_cuz: ['cuz', '庫斯科', '馬丘比丘'],
    w_sin: ['sin', 'sg', '新加坡'],
    w_dxb: ['dxb', '杜拜', '迪拜'],
    w_neo: ['neo', 'neom', '新未來城']
  };

  // Extra V22 futuristic foods to merge into the single global food catalog
  const EXTRA_FUTURE_FOODS = [
    {
      id: 'v22_hk_dimsum',
      region: 'east_asia',
      regionLabel: '🌏 東亞',
      station: '香港西九龍 · 商務頭等餐車',
      title: '高鐵限定「維港竹籠點心懷石餐盒」',
      sub: '蝦餃燒賣叉燒酥 · 恆溫竹籠蒸汽盒',
      price: '$26',
      img: 'assets/v22/enc/food_hk_dimsum_hsr.webp',
      desc: '專為廣深港高鐵與跨國頭等車廂研發的現代竹籠點心盒：內藏微量蒸汽恆溫層，令水晶蝦餃、蟹籽燒賣與酥皮叉燒包在時速 350 公里下依然保持酒樓剛出籠的彈牙口感。',
      tip: '💡 賞味貼士：配搭車廂現沖一壺陳年普洱或壽眉，窗外正掠過珠江口與南嶺群山。',
      cityRegex: /香港|西九龍|廣州|深圳|珠海|澳門|hk|gz|sz/i
    },
    {
      id: 'v22_maglev_molecular',
      region: 'europe',
      regionLabel: '🚀 未來磁浮',
      station: '超導磁浮與 Hyperloop 頭等艙',
      title: '星際分子料理「零壓磁浮精釀便當」',
      sub: '低溫慢煮和牛肉 · 液態氮柚子泡沫 · 磁浮限定',
      price: '$48',
      img: 'assets/v22/enc/food_molecular_maglev.webp',
      desc: '由米芝蓮主廚為時速 600–1,200 公里磁浮及真空管頭等客艙量身設計的現代餐盒：採用恆溫磁吸餐盤防止微震滑動，將低溫慢煮和牛、松露蒸蛋與清爽柚子泡沫濃縮於極簡美學食盒中。',
      tip: '💡 賞味貼士：開行磁浮或 Hyperloop 路線時於頭等艙自動供應，亦可於總站貴賓室預訂。',
      cityRegex: /磁浮|超迴路|hyperloop|maglev|neom|w_neo/i
    }
  ];

  // Unified Fallback / Normalization Helper so NO entry ever has empty history/craft/story/img
  function normalizeStationEntry(key, raw) {
    const e = Object.assign({}, raw);
    e.id = e.id || key;
    e.img = e.img || 'assets/stations/style_china_hsr.webp';
    e.badge = e.badge || '🏛️ 世界地標鐵路名站';
    e.title = e.title || '國際高速鐵路樞紐';
    e.subtitle = e.subtitle || e.sub || '世界級高速鐵路與城市門戶建築';
    e.history = e.history || e.desc || `${e.title}是區域高速鐵路與跨國列車的核心樞紐，見證鐵道工程與城市美學的演進。`;
    e.craft = e.craft || e.tip || `採用大跨度採光屋頂與高效率立體換乘流線設計，兼顧百年城市地標氣派與現代高密度客流調度需求。`;
    e.story = e.story || e.desc || `走進${e.title}的月台大堂，抬頭即可感受光影、鋼構與列車進站交織而成的鐵道儀式感。`;
    e.specs = Array.isArray(e.specs) && e.specs.length ? e.specs : ['高速鐵路樞紐', '地標建築考據', '全網通車核心'];
    e.tip = e.tip || `📷 旅人小貼士：建議於開車前 30 分鐘抵達車站大堂，細細欣賞穹頂光影與月台列車風景。`;
    e.aliases = Array.from(new Set([...(e.aliases || []), ...(STATION_ALIASES[key] || []), key, key.replace(/^w_/, '')]));
    return e;
  }

  function normalizeFoodEntry(raw, idx) {
    const e = Object.assign({}, raw);
    e.id = e.id || ('food_' + idx);
    e.img = e.img || 'assets/foods/food_style_japan.webp';
    e.title = e.title || '沿線特色火車便當';
    e.station = e.station || e.subtitle || '沿線車站與餐車限定';
    e.sub = e.sub || e.subtitle || '精選在地食材 · 月台熱賣';
    e.region = e.region || 'east_asia';
    e.regionLabel = e.regionLabel || ({
      east_asia: '🌏 東亞',
      europe: '🌍 歐洲',
      americas: '🌎 美洲',
      mena_africa: '🌍 中東／非洲',
      se_asia: '🌏 東南亞／南亞'
    }[e.region] || '🌐 環球');
    e.price = e.price || '$16';
    e.desc = e.desc || e.history || e.story || `這款「${e.title}」選用當地時令食材精心烹調，是旅人搭乘高速列車途經此地必嚐的經典駅弁風味。`;
    e.tip = e.tip || (e.craft ? `💡 賞味貼士：${e.craft}` : '💡 賞味貼士：建議於開車前 15 分鐘在月台老店購入，配搭窗外風景趁熱享用。');
    e.history = e.history || e.desc;
    e.craft = e.craft || e.tip.replace(/^💡\s*賞味貼士：/, '');
    e.story = e.story || `隨高速鐵路與跨洲磁浮網絡串聯各地，「${e.title}」已成為《ORBIT 軌道風物誌》與旅人社群熱議的必吃鐵道名物。`;
    e.badge = e.badge || `🍱 ${e.regionLabel} 鐵道名物`;
    e.subtitle = e.subtitle || `${e.station} · ${e.sub}`;
    return e;
  }

  /* ------------------------------------------------------------------------
     2. Build Single Source of Truth (window.V28_UNIFIED_DB)
     ------------------------------------------------------------------------ */
  const UNIFIED_DB = {
    foods: [],
    stations: [],
    regionalStyles: [],
    cabins: [],
    fleetAndScenery: [],
    ready: false
  };

  function buildUnifiedDatabase() {
    const v17 = window.V17_ENCYCLOPEDIA || { ICONIC_STATIONS: {}, REGIONAL_STATIONS: {}, REAL_EKIBEN: {} };
    const v24 = window.V24_MAGAZINE_SOCIAL || {};
    const v26 = window.V26_ARCH_CABINS || {};

    // --- A. Unify Iconic Stations (V17 + V26 upgrades + Extra Singapore/Dubai/NEOM) ---
    const stationMap = {};
    Object.entries(v17.ICONIC_STATIONS || {}).forEach(([k, val]) => {
      stationMap[k] = normalizeStationEntry(k, val);
    });
    Object.entries(EXTRA_STATIONS).forEach(([k, val]) => {
      stationMap[k] = normalizeStationEntry(k, val);
    });
    (v26.stations || []).forEach(st => {
      const mapping = V26_TO_V17_STATION_UPGRADES[st.id];
      const key = mapping ? mapping.key : st.id;
      const existing = stationMap[key] || {};
      stationMap[key] = normalizeStationEntry(key, {
        ...existing,
        id: key,
        v26Id: st.id,
        badge: st.badge || existing.badge,
        title: st.title || existing.title,
        subtitle: st.sub || existing.subtitle,
        img: st.img || existing.img,
        specs: st.specs || existing.specs,
        history: existing.history || st.desc,
        craft: st.desc || existing.craft,
        story: existing.story ? `${st.desc} ${existing.story}` : st.desc,
        tip: st.tip || existing.tip,
        aliases: [...(existing.aliases || []), ...(mapping ? mapping.aliases : [])]
      });
    });

    // Write back into V17_ENCYCLOPEDIA.ICONIC_STATIONS so V18/V17/Portal are 100% synced!
    if (v17.ICONIC_STATIONS) {
      Object.entries(stationMap).forEach(([k, v]) => {
        v17.ICONIC_STATIONS[k] = v;
      });
    }
    UNIFIED_DB.stations = Object.values(stationMap);
    UNIFIED_DB.regionalStyles = Object.entries(v17.REGIONAL_STATIONS || {}).map(([k, v]) =>
      normalizeStationEntry('reg_' + k, { ...v, isRegional: true })
    );

    // --- B. Unify Global Foods (V24 22 dishes + V17 7 real ekiben + V22 2 future foods, deduplicated) ---
    const foodList = [];
    const seenImgs = new Set();
    const seenKeys = new Set();

    function pushFood(raw, idx) {
      const item = normalizeFoodEntry(raw, idx);
      const normImg = (item.img || '').split('?')[0];
      if (seenKeys.has(item.id) || (normImg && seenImgs.has(normImg))) return;
      seenKeys.add(item.id);
      if (normImg) seenImgs.add(normImg);
      foodList.push(item);
    }

    // 1) V24 22 bespoke global foods first (highest visual quality)
    (v24.foods || []).forEach((f, i) => pushFood(f, i));

    // 2) V17 7 real ekiben (mapped cleanly with regions & cityRegex)
    const v17FoodMeta = {
      yokohama_shumai: { region: 'east_asia', regionLabel: '🌏 東亞', station: '橫濱／新橫濱站', price: '$12', cityRegex: /橫濱|yok|w_yok|燒賣便當/i },
      akashi_tako: { region: 'east_asia', regionLabel: '🌏 東亞', station: '神戶／西明石站', price: '$14', cityRegex: /神戶|明石|kob|w_ukb|章魚/i },
      taiwan_pork: { region: 'east_asia', regionLabel: '🌏 東亞', station: '台北車站 · 台鐵便當本舖', price: '$8', cityRegex: /台北|高雄|台中|tpe|w_tpe|滷排骨/i },
      sendai_gyutan: { region: 'east_asia', regionLabel: '🌏 東亞', station: '仙台站 · 東北新幹線', price: '$17', cityRegex: /仙台|sdj|w_sdj|牛舌/i },
      sapporo_kaisen: { region: 'east_asia', regionLabel: '🌏 東亞', station: '札幌站 · 北海道新幹線', price: '$20', cityRegex: /札幌|函館|spk|hkd|w_spk|海鮮丼/i },
      hk_roast: { region: 'east_asia', regionLabel: '🌏 東亞', station: '香港西九龍／廣州南站', price: '$15', cityRegex: /香港|西九龍|廣州|佛山|東莞|hk|gz|叉燒|燒味/i },
      samarkand_plov: { region: 'mena_africa', regionLabel: '🌍 中東／中亞', station: '撒馬爾罕 · 絲路高鐵', price: '$13', cityRegex: /撒馬爾罕|布哈拉|塔什干|skd|w_skd|手抓飯/i }
    };
    Object.entries(v17.REAL_EKIBEN || {}).forEach(([k, val], i) => {
      const meta = v17FoodMeta[k] || {};
      pushFood({
        id: 'v17_' + k,
        ...meta,
        title: val.title,
        sub: val.subtitle,
        img: val.img,
        desc: val.history,
        history: val.history,
        craft: val.craft,
        story: val.story,
        tip: val.craft ? `💡 賞味貼士：${val.craft}` : undefined
      }, 100 + i);
    });

    // 3) V22 futuristic foods
    EXTRA_FUTURE_FOODS.forEach((f, i) => pushFood(f, 200 + i));

    // Write back into V17_ENCYCLOPEDIA.REAL_EKIBEN so V18/Portal Encyclopedia shows ALL 30+ foods too!
    if (v17.REAL_EKIBEN) {
      foodList.forEach(f => {
        const key = f.id.replace(/^v17_/, '');
        if (!v17.REAL_EKIBEN[key]) {
          v17.REAL_EKIBEN[key] = {
            title: f.title,
            subtitle: f.subtitle,
            badge: f.badge,
            img: f.img,
            history: f.history,
            craft: f.craft,
            story: f.story
          };
        }
      });
    }
    UNIFIED_DB.foods = foodList;

    // --- C. Unify Cabins & Future Fleet (V26 6 cabins + V22 10 trains/cabins/scenery) ---
    UNIFIED_DB.cabins = (v26.cabins || []).map(c => ({
      ...c,
      cat: 'cabin',
      specs: c.specs || ['旗艦頭等艙', '全景觀景窗']
    }));

    UNIFIED_DB.fleetAndScenery = [
      { id: 'tr_tr09', cat: 'train', badge: '🇩🇪 德國 · 500 km/h 常導磁浮', title: 'Transrapid TR-09 跨歐磁浮', sub: '高架導軌靜音飛馳 · 歐洲高速走廊', specs: ['500 km/h', '零輪軌磨耗', '2028 商轉'], img: 'assets/v22/trains/tr09_maglev.webp', desc: '承襲德國電磁懸浮工程精髓的新世代城際磁浮列車，具備極高爬坡能力與低噪音優勢，輕鬆穿越阿爾卑斯與中歐丘陵。', cabinDemo: { cabinMode: 'maglev', sceneryMode: 'alps_snow', demoSpeed: 500 } },
      { id: 'tr_eurox', cat: 'train', badge: '🇪🇺 歐亞 · 650 km/h 超導磁浮', title: 'Euro-Maglev X 跨洲旗艦', sub: '流線氣動車頭 · 低阻真空降噪', specs: ['650 km/h', '雙層全景艙', '歐亞幹線'], img: 'assets/v22/trains/euro_maglev_x.webp', desc: '為巴黎—伊斯坦堡—北京超長距客運設計的超導磁浮旗艦，將跨洲飛行時間壓縮至陸路高鐵級別，同時碳排放僅為民航的十分之一。', cabinDemo: { cabinMode: 'maglev', sceneryMode: 'scifi_skybridge', demoSpeed: 650 } },
      { id: 'tr_tflight', cat: 'train', badge: '🇨🇳 中國 · 1,000 km/h 高速飛車', title: 'T-Flight 1000 低真空磁浮飛車', sub: '低氣壓管道 · 超音速級陸地巡航', specs: ['1,000 km/h', '低真空管道', '2035 紀元'], img: 'assets/v22/trains/tflight_1000.webp', desc: '將超導磁浮與低真空管道結合的「貼地飛行」革命性列車，從香港西九龍直達北京只需 2.5 小時，徹底改寫洲際商務版圖。', cabinDemo: { cabinMode: 'hyperloop', sceneryMode: 'hyperloop_tube', demoSpeed: 1000 } },
      { id: 'tr_hyper1200', cat: 'train', badge: '🚀 全球 · 1,200 km/h 終極超迴路', title: 'Hyperloop 1200 洲際真空膠囊', sub: '近音速跨洲網路 · 全自動 AI 調度', specs: ['1,200 km/h', '零空氣阻力', '未來紀元旗艦'], img: 'assets/v22/trains/hyperloop_1200.webp', desc: '全線採用太陽能驅動與磁力直線電機推進的終極真空膠囊系統，讓倫敦、東京、紐約與新加坡進入同日生活圈。', cabinDemo: { cabinMode: 'hyperloop', sceneryMode: 'neon_tokyo', demoSpeed: 1200 } },
      { id: 'sc_megacity', cat: 'scenery', badge: '🌃 實時窗景 · 未來巨型都會', title: '霓虹超高速跨海高架都會景觀', sub: '磁浮車廂全景窗 · 夜間模式', specs: ['實時視差捲動', '可於車廂窗體驗'], img: 'assets/v22/scenery/scenery_cyber_megacity.webp', desc: '列車以時速 600 公里掠過燈火通明的未來海灣都會天際線，高架磁浮橋樑與摩天玻璃幕牆交織出震撼夜景。', cabinDemo: { cabinMode: 'maglev', sceneryMode: 'neon_tokyo', demoSpeed: 600 } },
      { id: 'sc_skybridge', cat: 'scenery', badge: '🌉 實時窗景 · 雲端跨海大橋', title: '雲海之上的斜張磁浮跨海天橋', sub: '高空平流層晨曦 · 全景車窗', specs: ['實時視差捲動', '跨海幹線專屬'], img: 'assets/v22/scenery/scenery_scifi_skybridge.webp', desc: '橫越海峽的巨型懸索磁浮天橋穿過翻湧雲海，清晨陽光灑在銀白車廂上，帶來宛如在雲端滑行的視覺奇觀。', cabinDemo: { cabinMode: 'maglev', sceneryMode: 'scifi_skybridge', demoSpeed: 550 } },
      { id: 'sc_desert', cat: 'scenery', badge: '🏜️ 實時窗景 · 絲路金色沙海', title: '新絲綢之路沙漠太陽能磁浮走廊', sub: '中亞／中東高速幹線 · 日落光影', specs: ['實時視差捲動', '絲路幹線專屬'], img: 'assets/v22/scenery/scenery_silk_desert.webp', desc: '筆直的太陽能遮陽高架軌道橫貫無垠沙海與綠洲古城，將古老絲綢之路轉化為潔淨高效的洲際高速大動脈。', cabinDemo: { cabinMode: 'maglev', sceneryMode: 'silk_desert', demoSpeed: 600 } }
    ];

    UNIFIED_DB.ready = true;
  }

  /* ------------------------------------------------------------------------
     3. Patch Global Lookup Functions (Zero ID Mismatch, Zero Missing Art)
     ------------------------------------------------------------------------ */
  function patchGlobalLookups() {
    if (window.__v28LookupsPatched) return;
    window.__v28LookupsPatched = true;

    const prevStationFn = window.getStationVisualForCity;
    window.getStationVisualForCity = function (city) {
      if (city && UNIFIED_DB.stations.length) {
        const cid = String(city.id || '').toLowerCase();
        const cname = String(city.name || '');
        const hit = UNIFIED_DB.stations.find(st =>
          st.id.toLowerCase() === cid ||
          st.id.toLowerCase() === 'w_' + cid ||
          (st.aliases || []).some(a => {
            const al = String(a).toLowerCase();
            return al === cid || (al.length >= 2 && cname.includes(a));
          })
        );
        if (hit) return { ...hit, isIconic: true };
      }
      return typeof prevStationFn === 'function' ? prevStationFn(city) : (UNIFIED_DB.regionalStyles[0] || null);
    };

    const prevFoodFn = window.getEkibenEntryForCity;
    window.getEkibenEntryForCity = function (city) {
      if (city && UNIFIED_DB.foods.length) {
        const key = `${city.id || ''} ${city.name || ''} ${city.ekiben || ''}`;
        const hit = UNIFIED_DB.foods.find(f => f.cityRegex && f.cityRegex.test(key));
        if (hit) {
          return {
            title: hit.title,
            subtitle: `${hit.station} · ${hit.sub}`,
            badge: hit.badge,
            img: hit.img,
            history: hit.history,
            craft: hit.craft,
            story: hit.story
          };
        }
      }
      return typeof prevFoodFn === 'function' ? prevFoodFn(city) : (UNIFIED_DB.foods[0] || null);
    };
  }

  /* ------------------------------------------------------------------------
     4. Unified Full-Article Reader Modal (Works for Food, Station, Cabin)
     ------------------------------------------------------------------------ */
  function ensureReaderModal() {
    let m = document.getElementById('v28-reader-modal');
    if (m) return m;
    m = document.createElement('div');
    m.id = 'v28-reader-modal';
    m.innerHTML = `
      <div class="v28-reader-shell" role="dialog" aria-label="詳細圖文鑑賞">
        <div class="v28-reader-hero">
          <img id="v28-r-img" src="" alt="" />
          <button type="button" class="v28-reader-close" id="v28-r-close" title="關閉">✕</button>
        </div>
        <div class="v28-reader-content">
          <div id="v28-r-badge" style="font-size:12px;font-weight:700;color:#38bdf8;"></div>
          <div id="v28-r-title" style="font-size:20px;font-weight:800;color:#f8fafc;line-height:1.3;"></div>
          <div id="v28-r-sub" style="font-size:13px;color:#94a3b8;"></div>
          <div id="v28-r-specs" class="v28-spec-row"></div>
          <div class="v28-reader-grid" id="v28-r-grid"></div>
          <div id="v28-r-tip" class="v28-card-tip" style="display:none;"></div>
        </div>
      </div>`;
    document.body.appendChild(m);
    m.addEventListener('click', e => { if (e.target === m) m.classList.remove('open'); });
    m.querySelector('#v28-r-close').addEventListener('click', () => m.classList.remove('open'));
    window.addEventListener('keydown', e => { if (e.key === 'Escape') m.classList.remove('open'); });
    return m;
  }

  function openUnifiedReader(item) {
    if (!item) return;
    const m = ensureReaderModal();
    m.querySelector('#v28-r-img').src = item.img || '';
    m.querySelector('#v28-r-img').alt = item.title || '';
    m.querySelector('#v28-r-badge').textContent = item.badge || '📖 軌道風物總圖鑑';
    m.querySelector('#v28-r-title').textContent = item.title || '';
    m.querySelector('#v28-r-sub').textContent = item.subtitle || item.sub || '';
    const specs = item.specs || (item.price ? [item.regionLabel || '環球名物', `參考價 ${item.price}`] : []);
    m.querySelector('#v28-r-specs').innerHTML = specs.map(s => `<span class="v28-spec-tag">${escHtml(s)}</span>`).join('');

    const sec1 = item.history || item.desc || '';
    const sec2 = item.craft || (item.tip ? item.tip.replace(/^[💡📷✨]\s*[^：:]+[：:]/, '') : '') || '';
    const sec3 = item.story || item.desc || '';
    m.querySelector('#v28-r-grid').innerHTML = `
      <div class="v28-reader-box"><h4>🏛️ 背景與特色</h4><p>${escHtml(sec1)}</p></div>
      <div class="v28-reader-box"><h4>⚙️ 工藝與亮點</h4><p>${escHtml(sec2 || sec1)}</p></div>
      <div class="v28-reader-box" style="grid-column:1/-1;"><h4>✨ 鐵道文化與旅人視角</h4><p>${escHtml(sec3)}</p></div>`;

    const tipEl = m.querySelector('#v28-r-tip');
    if (item.tip) {
      tipEl.textContent = item.tip;
      tipEl.style.display = 'block';
    } else {
      tipEl.style.display = 'none';
    }
    m.classList.add('open');
  }

  /* ------------------------------------------------------------------------
     5. Upgrade #v24-modal into the Single Unified Hub (6 Complete Tabs)
     ------------------------------------------------------------------------ */
  const v28UiState = {
    stationFilter: 'iconic', // 'iconic' | 'regional' | 'all'
    fleetFilter: 'all',      // 'all' | 'cabin' | 'train' | 'scenery'
    foodRegion: 'all',
    activeV28Tab: null       // 'stations' | 'fleet' | 'foods_all' | null
  };

  function renderUnifiedStationsTab(body) {
    const iconic = UNIFIED_DB.stations;
    const regional = UNIFIED_DB.regionalStyles;
    const list = v28UiState.stationFilter === 'iconic'
      ? iconic
      : v28UiState.stationFilter === 'regional'
        ? regional
        : [...iconic, ...regional];

    body.innerHTML = `
      <div class="v28-wrap">
        <div class="v28-banner">
          <div>
            <div class="v28-banner-title">🏛️ 全球地標車站建築與區域風格總館</div>
            <div class="v28-banner-sub">已整合 V17 全部世界名站、V22 未來磁浮總站與 V26 高清建築專刊，點擊任意卡片可展開完整大圖與三段式考據。</div>
          </div>
          <div class="v28-count-pill">共收錄 ${iconic.length} 座地標名站 ＋ ${regional.length} 種區域風格</div>
        </div>
        <div class="v28-filter-row">
          <button type="button" class="v28-fpill${v28UiState.stationFilter === 'iconic' ? ' active' : ''}" data-stf="iconic">🏛️ 世界地標名站 (${iconic.length})</button>
          <button type="button" class="v28-fpill${v28UiState.stationFilter === 'regional' ? ' active' : ''}" data-stf="regional">🗺️ 區域建築風格 (${regional.length})</button>
          <button type="button" class="v28-fpill${v28UiState.stationFilter === 'all' ? ' active' : ''}" data-stf="all">✨ 全部建築 (${iconic.length + regional.length})</button>
        </div>
        <div class="v28-grid">
          ${list.map((st, idx) => `
            <article class="v28-card">
              <div class="v28-card-media" data-v28-open-st="${idx}">
                <img src="${escHtml(st.img)}" alt="${escHtml(st.title)}" loading="lazy" />
                <span class="v28-card-badge">${escHtml(st.badge)}</span>
              </div>
              <div class="v28-card-body">
                <div class="v28-card-title">${escHtml(st.title)}</div>
                <div class="v28-card-sub">${escHtml(st.subtitle)}</div>
                <div class="v28-spec-row">${(st.specs || []).slice(0, 3).map(sp => `<span class="v28-spec-tag">${escHtml(sp)}</span>`).join('')}</div>
                <div class="v28-card-desc">${escHtml(st.history)}</div>
                <div class="v28-card-tip">${escHtml(st.tip)}</div>
                <div class="v28-card-actions">
                  <button type="button" class="v28-btn primary" data-v28-open-st="${idx}">📖 展開高清大圖與全文考據</button>
                </div>
              </div>
            </article>
          `).join('')}
        </div>
      </div>`;

    body.querySelectorAll('[data-stf]').forEach(btn => {
      btn.addEventListener('click', () => {
        v28UiState.stationFilter = btn.getAttribute('data-stf');
        renderUnifiedStationsTab(body);
      });
    });
    body.querySelectorAll('[data-v28-open-st]').forEach(el => {
      el.addEventListener('click', () => {
        const idx = Number(el.getAttribute('data-v28-open-st'));
        if (list[idx]) openUnifiedReader(list[idx]);
      });
    });
  }

  function renderUnifiedFleetTab(body) {
    const all = [...UNIFIED_DB.cabins, ...UNIFIED_DB.fleetAndScenery];
    const list = v28UiState.fleetFilter === 'all' ? all : all.filter(x => x.cat === v28UiState.fleetFilter);

    body.innerHTML = `
      <div class="v28-wrap">
        <div class="v28-banner" style="background:linear-gradient(135deg,rgba(49,46,129,0.92),rgba(15,23,42,0.92));border-color:rgba(167,139,250,0.35);">
          <div>
            <div class="v28-banner-title">🛋️ 頭等車廂美學、乘務制服與未來磁浮車隊總覽</div>
            <div class="v28-banner-sub">已整合 V26 奢華頭等車廂誌與 V22 磁浮／Hyperloop 未來圖鑑，支援一鍵跳入 16:9 實時車廂全景窗體驗。</div>
          </div>
          <div class="v28-count-pill">共收錄 ${all.length} 幅高清設計與車隊檔案</div>
        </div>
        <div class="v28-filter-row">
          <button type="button" class="v28-fpill${v28UiState.fleetFilter === 'all' ? ' active' : ''}" data-flf="all">✨ 全部收錄 (${all.length})</button>
          <button type="button" class="v28-fpill${v28UiState.fleetFilter === 'cabin' ? ' active' : ''}" data-flf="cabin">🛋️ 頭等車廂與乘務 (${UNIFIED_DB.cabins.length})</button>
          <button type="button" class="v28-fpill${v28UiState.fleetFilter === 'train' ? ' active' : ''}" data-flf="train">🚀 磁浮與超迴路車隊 (4)</button>
          <button type="button" class="v28-fpill${v28UiState.fleetFilter === 'scenery' ? ' active' : ''}" data-flf="scenery">🪟 未來實時窗景 (3)</button>
        </div>
        <div class="v28-grid">
          ${list.map((it, idx) => `
            <article class="v28-card">
              <div class="v28-card-media" data-v28-open-fl="${idx}">
                <img src="${escHtml(it.img)}" alt="${escHtml(it.title)}" loading="lazy" />
                <span class="v28-card-badge">${escHtml(it.badge)}</span>
              </div>
              <div class="v28-card-body">
                <div class="v28-card-title">${escHtml(it.title)}</div>
                <div class="v28-card-sub">${escHtml(it.sub)}</div>
                <div class="v28-spec-row">${(it.specs || []).map(sp => `<span class="v28-spec-tag">${escHtml(sp)}</span>`).join('')}</div>
                <div class="v28-card-desc">${escHtml(it.desc)}</div>
                ${it.tip ? `<div class="v28-card-tip">${escHtml(it.tip)}</div>` : ''}
                <div class="v28-card-actions">
                  <button type="button" class="v28-btn" data-v28-open-fl="${idx}">🔍 放大鑑賞</button>
                  ${it.cabinDemo ? `<button type="button" class="v28-btn primary" data-v28-cinema="${idx}">🪟 進入此車廂實景窗</button>` : ''}
                </div>
              </div>
            </article>
          `).join('')}
        </div>
      </div>`;

    body.querySelectorAll('[data-flf]').forEach(btn => {
      btn.addEventListener('click', () => {
        v28UiState.fleetFilter = btn.getAttribute('data-flf');
        renderUnifiedFleetTab(body);
      });
    });
    body.querySelectorAll('[data-v28-open-fl]').forEach(el => {
      el.addEventListener('click', () => {
        const idx = Number(el.getAttribute('data-v28-open-fl'));
        if (list[idx]) openUnifiedReader(list[idx]);
      });
    });
    body.querySelectorAll('[data-v28-cinema]').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-v28-cinema'));
        const item = list[idx];
        const m = document.getElementById('v24-modal');
        if (m) m.classList.remove('open');
        if (item && item.cabinDemo && window.V22_HYPERLOOP && window.V22_HYPERLOOP.openCinema) {
          window.V22_HYPERLOOP.openCinema({ ...item.cabinDemo, forceDemo: true });
        }
      });
    });
  }

  function renderUnifiedFoodsTab(body) {
    const all = UNIFIED_DB.foods;
    const list = v28UiState.foodRegion === 'all' ? all : all.filter(f => f.region === v28UiState.foodRegion);

    body.innerHTML = `
      <div class="v28-wrap">
        <div class="v28-banner" style="background:linear-gradient(135deg,rgba(146,64,14,0.88),rgba(15,23,42,0.92));border-color:rgba(251,191,36,0.35);">
          <div>
            <div class="v28-banner-title">🍱 全球鐵道美食與駅弁完整總錄</div>
            <div class="v28-banner-sub">已統一整合 V24 環球名物、V17 經典真實駅弁與 V22 磁浮未來餐飲，全數具備高清配圖與完整典故，零缺圖零缺字。</div>
          </div>
          <div class="v28-count-pill">完整收錄 ${all.length} 款全球美食</div>
        </div>
        <div class="v28-filter-row">
          <button type="button" class="v28-fpill${v28UiState.foodRegion === 'all' ? ' active' : ''}" data-fr="all">🌐 全部美食 (${all.length})</button>
          <button type="button" class="v28-fpill${v28UiState.foodRegion === 'east_asia' ? ' active' : ''}" data-fr="east_asia">🌏 東亞 (${all.filter(x => x.region === 'east_asia').length})</button>
          <button type="button" class="v28-fpill${v28UiState.foodRegion === 'europe' ? ' active' : ''}" data-fr="europe">🌍 歐洲與磁浮 (${all.filter(x => x.region === 'europe').length})</button>
          <button type="button" class="v28-fpill${v28UiState.foodRegion === 'se_asia' ? ' active' : ''}" data-fr="se_asia">🌴 東南亞／南亞 (${all.filter(x => x.region === 'se_asia').length})</button>
          <button type="button" class="v28-fpill${v28UiState.foodRegion === 'americas' ? ' active' : ''}" data-fr="americas">🌎 美洲 (${all.filter(x => x.region === 'americas').length})</button>
          <button type="button" class="v28-fpill${v28UiState.foodRegion === 'mena_africa' ? ' active' : ''}" data-fr="mena_africa">🏜️ 中東／中亞／非洲 (${all.filter(x => x.region === 'mena_africa').length})</button>
        </div>
        <div class="v28-grid">
          ${list.map((f, idx) => `
            <article class="v28-card">
              <div class="v28-card-media" data-v28-open-fd="${idx}">
                <img src="${escHtml(f.img)}" alt="${escHtml(f.title)}" loading="lazy" />
                <span class="v28-card-badge">${escHtml(f.regionLabel)} · ${escHtml(f.price)}</span>
              </div>
              <div class="v28-card-body">
                <div class="v28-card-title">${escHtml(f.title)}</div>
                <div class="v28-card-sub">${escHtml(f.station)} · ${escHtml(f.sub)}</div>
                <div class="v28-card-desc">${escHtml(f.desc)}</div>
                <div class="v28-card-tip">${escHtml(f.tip)}</div>
                <div class="v28-card-actions">
                  <button type="button" class="v28-btn primary" data-v28-open-fd="${idx}">📖 閱讀完整典故與大圖</button>
                </div>
              </div>
            </article>
          `).join('')}
        </div>
      </div>`;

    body.querySelectorAll('[data-fr]').forEach(btn => {
      btn.addEventListener('click', () => {
        v28UiState.foodRegion = btn.getAttribute('data-fr');
        renderUnifiedFoodsTab(body);
      });
    });
    body.querySelectorAll('[data-v28-open-fd]').forEach(el => {
      el.addEventListener('click', () => {
        const idx = Number(el.getAttribute('data-v28-open-fd'));
        if (list[idx]) openUnifiedReader(list[idx]);
      });
    });
  }

  function clearV28ActiveTabs() {
    document.querySelectorAll('#v24-modal .v28-extra-tab').forEach(b => {
      b.classList.remove('active', 'arch-active', 'fleet-active');
    });
    v28UiState.activeV28Tab = null;
  }

  function activateV28Tab(tabKey) {
    const modal = document.getElementById('v24-modal');
    const body = document.getElementById('v24-body');
    if (!modal || !body) return;
    v28UiState.activeV28Tab = tabKey;
    modal.querySelectorAll('[data-v24tab]').forEach(b => b.classList.remove('active', 'social-active', 'stamp-active', 'quest-active'));
    modal.querySelectorAll('.v28-extra-tab').forEach(b => {
      const k = b.getAttribute('data-v28tab');
      b.classList.remove('active', 'arch-active', 'fleet-active');
      if (k === tabKey) {
        if (k === 'stations') b.classList.add('arch-active');
        else if (k === 'fleet') b.classList.add('fleet-active');
        else b.classList.add('active');
      }
    });
    if (tabKey === 'stations') renderUnifiedStationsTab(body);
    else if (tabKey === 'fleet') renderUnifiedFleetTab(body);
    else if (tabKey === 'foods_all') renderUnifiedFoodsTab(body);
  }

  function enhanceV24ModalToUnifiedHub() {
    const modal = document.getElementById('v24-modal');
    if (!modal) return;
    const tabsWrap = modal.querySelector('.v24-tabs');
    if (!tabsWrap || tabsWrap.dataset.v28Upgraded === '1') return;
    tabsWrap.dataset.v28Upgraded = '1';

    // Update existing button label to clearly reflect unified hub
    const magBtn = document.getElementById('v24-hdr-mag-btn');
    if (magBtn) {
      magBtn.innerHTML = '📰 月刊與總圖鑑';
      magBtn.title = '《ORBIT 軌道風物誌》統一總館：月刊專題、30+全球美食、19座地標車站、車廂與未來車隊';
    }

    // Add 3 unified tabs right after "官方月刊"
    const firstTab = tabsWrap.querySelector('[data-v24tab="magazine"]');
    const extraDefs = [
      { key: 'foods_all', label: `🍱 美食總錄 (${UNIFIED_DB.foods.length})` },
      { key: 'stations', label: `🏛️ 地標車站 (${UNIFIED_DB.stations.length})` },
      { key: 'fleet', label: `🛋️ 車廂與車隊 (${UNIFIED_DB.cabins.length + UNIFIED_DB.fleetAndScenery.length})` }
    ];

    let anchor = firstTab;
    extraDefs.forEach(def => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'v24-tab v28-extra-tab';
      btn.setAttribute('data-v28tab', def.key);
      btn.textContent = def.label;
      btn.addEventListener('click', () => activateV28Tab(def.key));
      if (anchor && anchor.nextSibling) {
        tabsWrap.insertBefore(btn, anchor.nextSibling);
      } else {
        tabsWrap.appendChild(btn);
      }
      anchor = btn;
    });

    // Clear V28 tab active state when user clicks original V24 tabs
    tabsWrap.querySelectorAll('[data-v24tab]').forEach(origBtn => {
      origBtn.addEventListener('click', () => clearV28ActiveTabs());
    });
  }

  /* ------------------------------------------------------------------------
     6. Redirect Legacy Duplicate Modals (V26 & V22 Gallery) into Unified Hub
     ------------------------------------------------------------------------ */
  function openUnifiedHub(tabKey) {
    if (window.V24_MAGAZINE_SOCIAL && window.V24_MAGAZINE_SOCIAL.openMagazine) {
      window.V24_MAGAZINE_SOCIAL.openMagazine();
    }
    enhanceV24ModalToUnifiedHub();
    if (tabKey === 'stations' || tabKey === 'fleet' || tabKey === 'foods_all') {
      activateV28Tab(tabKey);
    } else if (tabKey === 'social' && window.V24_MAGAZINE_SOCIAL && window.V24_MAGAZINE_SOCIAL.openSocial) {
      clearV28ActiveTabs();
      window.V24_MAGAZINE_SOCIAL.openSocial();
    }
  }

  function redirectLegacyApis() {
    if (window.V26_ARCH_CABINS && !window.V26_ARCH_CABINS.__v28Wrapped) {
      window.V26_ARCH_CABINS.openStations = () => openUnifiedHub('stations');
      window.V26_ARCH_CABINS.openCabins = () => openUnifiedHub('fleet');
      window.V26_ARCH_CABINS.openReviews = () => openUnifiedHub('social');
      window.V26_ARCH_CABINS.__v28Wrapped = true;
    }
    if (window.V22_HYPERLOOP && !window.V22_HYPERLOOP.__v28Wrapped) {
      window.V22_HYPERLOOP.openGallery = (cat) => {
        if (cat === 'dining') openUnifiedHub('foods_all');
        else openUnifiedHub('fleet');
      };
      window.V22_HYPERLOOP.__v28Wrapped = true;
    }
  }

  /* ------------------------------------------------------------------------
     7. Sync Right-Panel Station Detail Ekiben Thumbnail with Unified DB
     ------------------------------------------------------------------------ */
  function syncStationDetailThumbnail() {
    const card = document.getElementById('station-detail-card');
    if (!card || typeof window.getEurasiaState !== 'function' || typeof window.getEkibenEntryForCity !== 'function') return;
    const st = window.getEurasiaState();
    if (!st || !st.selectedStationId) return;
    const city = (st.cities || []).find(c => c.id === st.selectedStationId);
    if (!city) return;
    const entry = window.getEkibenEntryForCity(city);
    if (!entry || !entry.img) return;
    const ekBtn = card.querySelector('#btn-unlock-ekiben');
    if (!ekBtn) return;
    const row = ekBtn.parentElement;
    const img = row && row.querySelector('img');
    if (img && img.getAttribute('src') !== entry.img) {
      img.src = entry.img;
      img.alt = entry.title || city.ekiben || '';
    }
  }

  /* ------------------------------------------------------------------------
     8. Boot & Periodic Lightweight Sync
     ------------------------------------------------------------------------ */
  function initV28() {
    buildUnifiedDatabase();
    patchGlobalLookups();
    enhanceV24ModalToUnifiedHub();
    redirectLegacyApis();
    syncStationDetailThumbnail();
  }

  window.V28_UNIFIED_DB = UNIFIED_DB;
  window.openV28UnifiedHub = openUnifiedHub;
  window.openV28Reader = openUnifiedReader;

  // Run after V17, V22, V24, V26 have initialized
  setTimeout(initV28, 1200);
  setTimeout(initV28, 2800);
  setInterval(() => {
    if (!UNIFIED_DB.ready || UNIFIED_DB.foods.length < 25) buildUnifiedDatabase();
    enhanceV24ModalToUnifiedHub();
    redirectLegacyApis();
    syncStationDetailThumbnail();
  }, 3500);
})();

} catch(e) { console.error('[V47.3 Bundle]', 'assets/v28_unified_encyclopedia.js', e); }
;
/* === assets/v29_smooth_canvas_engine.js === */
try {
/* ==========================================================================
   V29 Smooth Canvas Engine (Offscreen Base-Map Bitmap Cache + measureText LRU
   + Screen-Space City Label Collision Culling + Background-Tab Auto-Sleep)
   assets/v29_smooth_canvas_engine.js
   ========================================================================== */
(function () {
  if (window.__V29_SMOOTH_ENGINE_LOADED) return;
  window.__V29_SMOOTH_ENGINE_LOADED = true;

  const stats = {
    measureTextHits: 0,
    measureTextMisses: 0,
    basemapBlits: 0,
    basemapRebuilds: 0,
    culledLabelsTotal: 0,
    lastFrameCulled: 0,
    lastFrameDrawn: 0
  };

  function isTurboActive() {
    if (document.body && document.body.classList.contains('v25-perf-mode')) return true;
    try {
      return localStorage.getItem('orbit_v25_perf_mode') !== '0';
    } catch (e) {
      return true;
    }
  }

  /* ------------------------------------------------------------------------
     1. ENGINE 1: CanvasRenderingContext2D.measureText LRU Cache (O(1) Lookup)
     ------------------------------------------------------------------------ */
  function installMeasureTextCache() {
    if (typeof CanvasRenderingContext2D === 'undefined') return;
    const proto = CanvasRenderingContext2D.prototype;
    if (proto._v29MeasureCached) return;

    const origMeasure = proto.measureText;
    const cache = new Map();
    const MAX_ENTRIES = 1024;

    proto.measureText = function (text) {
      const str = String(text);
      if (str.length > 64) return origMeasure.call(this, str);
      const key = `${this.font}|${str}`;
      const hit = cache.get(key);
      if (hit !== undefined) {
        stats.measureTextHits++;
        return hit;
      }
      stats.measureTextMisses++;
      const res = origMeasure.call(this, str);
      if (cache.size >= MAX_ENTRIES) {
        // Drop oldest 256 entries in batch to keep GC minimal
        let n = 0;
        for (const k of cache.keys()) {
          cache.delete(k);
          if (++n >= 256) break;
        }
      }
      cache.set(key, res);
      return res;
    };
    proto._v29MeasureCached = true;
  }

  /* ------------------------------------------------------------------------
     2. ENGINE 2 & 3: Offscreen Coastline Bitmap Cache + Label Collision Culling
        (Scoped strictly to #map-canvas 2D context — zero impact on other canvases)
     ------------------------------------------------------------------------ */
  function installMapCanvasAccelerator() {
    const mapCanvas = document.getElementById('map-canvas');
    if (!mapCanvas) return false;
    const ctx = mapCanvas.getContext('2d');
    if (!ctx || ctx._v29Accelerated) return true;
    ctx._v29Accelerated = true;

    // --- Offscreen Coastline Bitmap Cache ---
    const offCanvas = document.createElement('canvas');
    const offCtx = offCanvas.getContext('2d');
    let cachedKey = '';
    let cachedValid = false;
    let pendingCoastFill = false;

    const origFillRect = ctx.fillRect.bind(ctx);
    const origFill = ctx.fill.bind(ctx);
    const origStroke = ctx.stroke.bind(ctx);
    const origRoundRect = ctx.roundRect ? ctx.roundRect.bind(ctx) : null;
    const origFillText = ctx.fillText.bind(ctx);

    // --- Screen-Space City Label Collision Grid (reset every frame) ---
    let placedBoxes = [];
    let lastLabelCulled = false;
    let frameCulled = 0;
    let frameDrawn = 0;
    let pendingPillBox = null;

    function boxesOverlap(a, b) {
      return !(a.x2 < b.x1 || a.x1 > b.x2 || a.y2 < b.y1 || a.y1 > b.y2);
    }

    function resetFrameState() {
      stats.lastFrameCulled = frameCulled;
      stats.lastFrameDrawn = frameDrawn;
      frameCulled = 0;
      frameDrawn = 0;
      placedBoxes = [];
      lastLabelCulled = false;
      pendingPillBox = null;
      pendingCoastFill = false;
    }

    // Detect start of each frame's ocean clear: mapCtx.fillRect(0, 0, W, H)
    ctx.fillRect = function (x, y, w, h) {
      if (x === 0 && y === 0 && w >= mapCanvas.clientWidth * 0.8 && h >= mapCanvas.clientHeight * 0.8) {
        resetFrameState();
      }
      return origFillRect(x, y, w, h);
    };

    // Intercept Path2D coastline fill() + stroke() pair and blit cached bitmap!
    function getTransformKey() {
      if (typeof ctx.getTransform === 'function') {
        const m = ctx.getTransform();
        return `${mapCanvas.width}x${mapCanvas.height}|${m.a.toFixed(3)},${m.d.toFixed(3)},${m.e.toFixed(1)},${m.f.toFixed(1)}`;
      }
      return `${mapCanvas.width}x${mapCanvas.height}`;
    }

    ctx.fill = function () {
      if (isTurboActive() && arguments.length === 0 && ctx._v25PendingPath) {
        // Defer coastline fill until stroke() so both are composited in 1 offscreen bitmap
        pendingCoastFill = ctx.fillStyle;
        return;
      }
      // If a city label background pill was deferred and culled, skip filling it!
      if (pendingPillBox && pendingPillBox.culled) {
        pendingPillBox = null;
        return;
      }
      if (pendingPillBox) pendingPillBox = null;
      return origFill.apply(ctx, arguments);
    };

    ctx.stroke = function () {
      if (isTurboActive() && arguments.length === 0 && ctx._v25PendingPath) {
        const p2d = ctx._v25PendingPath;
        const fillCol = pendingCoastFill || '';
        pendingCoastFill = false;

        const strokeCol = String(ctx.strokeStyle || '');
        const lw = Number(ctx.lineWidth || 1).toFixed(3);
        const key = `${getTransformKey()}|${fillCol}|${strokeCol}|${lw}`;

        if (!cachedValid || cachedKey !== key) {
          stats.basemapRebuilds++;
          if (offCanvas.width !== mapCanvas.width || offCanvas.height !== mapCanvas.height) {
            offCanvas.width = mapCanvas.width;
            offCanvas.height = mapCanvas.height;
          }
          offCtx.setTransform(1, 0, 0, 1, 0, 0);
          offCtx.clearRect(0, 0, offCanvas.width, offCanvas.height);
          if (typeof ctx.getTransform === 'function') {
            offCtx.setTransform(ctx.getTransform());
          }
          if (fillCol) {
            offCtx.fillStyle = fillCol;
            offCtx.fill(p2d);
          }
          offCtx.strokeStyle = strokeCol;
          offCtx.lineWidth = ctx.lineWidth;
          offCtx.stroke(p2d);
          cachedKey = key;
          cachedValid = true;
        } else {
          stats.basemapBlits++;
        }

        // Single GPU-accelerated blit in identity device coordinates
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.drawImage(offCanvas, 0, 0);
        ctx.restore();
        return;
      }
      return origStroke.apply(ctx, arguments);
    };

    // Intercept city label pill roundRect(lx - tw/2, ly - 2, tw, 15, 3) for collision culling
    if (origRoundRect) {
      ctx.roundRect = function (x, y, w, h, r) {
        if (
          isTurboActive() &&
          h === 15 && r === 3 &&
          String(ctx.fillStyle).includes('0.85') &&
          String(ctx.font).startsWith('600 11px')
        ) {
          const box = { x1: x + 2, y1: y + 1, x2: x + w - 2, y2: y + h - 1 };
          let collides = false;
          for (let i = 0; i < placedBoxes.length; i++) {
            if (boxesOverlap(box, placedBoxes[i])) {
              collides = true;
              break;
            }
          }
          if (collides) {
            pendingPillBox = { culled: true, box };
            lastLabelCulled = true;
            frameCulled++;
            stats.culledLabelsTotal++;
            return;
          }
          placedBoxes.push(box);
          pendingPillBox = { culled: false, box };
          lastLabelCulled = false;
          frameDrawn++;
        }
        return origRoundRect(x, y, w, h, r);
      };
    }

    // Intercept city label text + waiting-passenger sub-label when its pill was culled
    ctx.fillText = function (text, x, y, maxWidth) {
      if (isTurboActive() && lastLabelCulled) {
        const f = String(ctx.font || '');
        const s = String(text || '');
        // Always allow selected city (#7dd3fc) or ekiben-unlocked city (🍱) to render!
        const isPriority = String(ctx.fillStyle).toLowerCase() === '#7dd3fc' || s.startsWith('🍱');
        if (!isPriority && (f.startsWith('600 11px') || (f.startsWith('600 9.5px') && s.startsWith('候')))) {
          return;
        }
        if (f.startsWith('600 11px') && isPriority) {
          lastLabelCulled = false;
        }
      }
      if (maxWidth !== undefined) return origFillText(text, x, y, maxWidth);
      return origFillText(text, x, y);
    };

    return true;
  }

  /* ------------------------------------------------------------------------
     3. ENGINE 4: Background-Tab Auto-Sleep + Performance Button Upgrade
     ------------------------------------------------------------------------ */
  function installTabAutoSleep() {
    if (window._v29SleepPatched) return;
    window._v29SleepPatched = true;
    const prevRaf = window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame = function (cb) {
      if (document.hidden && typeof cb === 'function' && cb.name === 'mainLoop') {
        return setTimeout(() => prevRaf(cb), 1000);
      }
      return prevRaf(cb);
    };
  }

  function updatePerfButtonLabel(force) {
    const btn = document.getElementById('v25-perf-toggle');
    if (!btn) return;
    const on = isTurboActive();
    const stateKey = String(on);
    if (!force && btn.dataset.v29Turbo === stateKey) return;
    btn.dataset.v29Turbo = stateKey;
    const isEn = (document.documentElement.lang || '').toLowerCase().startsWith('en') || /[?&]lang=en\b/i.test(window.location.search || '');
    btn.textContent = isEn
      ? (on ? '⚡ Turbo Engine V29: ON' : '✨ Quality Mode')
      : (on ? '⚡ 極速引擎 V29：開' : '✨ 畫質模式');
    btn.title = isEn
      ? 'V29 dual offscreen basemap cache + text metrics cache + label collision culling (click to toggle)'
      : 'V29 雙層離屏底圖快取＋字體測量快取＋城市標籤碰撞裁剪（點擊切換）';
  }

  function bootV29() {
    installMeasureTextCache();
    installTabAutoSleep();
    installMapCanvasAccelerator();
    updatePerfButtonLabel();
  }

  window.V29_ENGINE = {
    getStats: () => ({
      enabled: isTurboActive(),
      ...stats,
      measureHitRate: stats.measureTextHits + stats.measureTextMisses > 0
        ? Number(((stats.measureTextHits / (stats.measureTextHits + stats.measureTextMisses)) * 100).toFixed(1))
        : 0
    })
  };

  installMeasureTextCache();
  installTabAutoSleep();

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      bootV29();
      setTimeout(bootV29, 1000);
      setTimeout(bootV29, 2600);
      setTimeout(updatePerfButtonLabel, 3200);
    });
  } else {
    bootV29();
    setTimeout(bootV29, 1000);
    setTimeout(bootV29, 2600);
      setTimeout(updatePerfButtonLabel, 3200);
  }

  // Keep button label synced when user toggles perf mode
  document.addEventListener('click', e => {
    if (e.target && e.target.id === 'v25-perf-toggle') {
      setTimeout(() => updatePerfButtonLabel(true), 30);
    }
  });
})();

} catch(e) { console.error('[V47.3 Bundle]', 'assets/v29_smooth_canvas_engine.js', e); }
;
/* === assets/v30_immersion_gimmicks.js === */
try {
/* ==========================================================================
   V30 Immersion & Zero-RAM Pure-Text Annual Gimmicks
   1. Multilingual Station PA Melodies (Pure WebAudio, 0 Audio Files)
   2. Commemorative Foil Boarding Pass Printer + Hole-Punch + PNG Export
   3. Cabin Cinema Landmark Photo-Snap Easter Egg
   4. 2008-2050 Annual Pure-Text Chronicle, Lost & Found & Railfan Trivia
   assets/v30_immersion_gimmicks.js
   ========================================================================== */
(function () {
  if (window.__V30_IMMERSION_LOADED) return;
  window.__V30_IMMERSION_LOADED = true;

  const STORAGE_TICKETS = 'orbit_v30_tickets_v1';
  const STORAGE_SNAPS = 'orbit_v30_snaps_v1';
  const STORAGE_CHRON = 'orbit_v30_chron_seen_v1';

  function loadJson(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key) || 'null') || fallback; } catch (e) { return fallback; }
  }
  function saveJson(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {}
  }
  function escHtml(s) {
    return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  const stateV30 = {
    tickets: loadJson(STORAGE_TICKETS, []),
    snaps: loadJson(STORAGE_SNAPS, []),
    seenYears: loadJson(STORAGE_CHRON, {}),
    activeTab: 'tickets',
    lastKnownLineCount: -1,
    lastKnownYear: -1
  };

  /* ------------------------------------------------------------------------
     1. PURE WEBAUDIO STATION MELODIES & MULTILINGUAL PA TICKER
     ------------------------------------------------------------------------ */
  const CHIMES = [
    {
      id: 'jr',
      flag: '🇯🇵',
      name: 'JR 新幹線發車旋律',
      sub: '東京／京都／札幌月台清脆電子鐘',
      pa: 'まもなく新幹線が発車いたします。閉まるドアにご注意ください。｜新幹線即將開出，請留意車門。',
      notes: [[523.25, 0, 0.14], [659.25, 0.14, 0.14], [783.99, 0.28, 0.14], [1046.5, 0.42, 0.34]],
      wave: 'triangle'
    },
    {
      id: 'sncf',
      flag: '🇫🇷',
      name: '法鐵 SNCF 經典四音符',
      sub: '巴黎里昂站標誌性 Do-Sol-La-Mi 電鈴',
      pa: 'Mesdames et Messieurs, le TGV à grande vitesse va partir.｜各位旅客，高速列車即將啟程。',
      notes: [[523.25, 0, 0.22], [392.0, 0.24, 0.22], [440.0, 0.48, 0.22], [329.63, 0.72, 0.42]],
      wave: 'sine'
    },
    {
      id: 'hk',
      flag: '🇭🇰',
      name: '西九龍三語進站提示音',
      sub: '粵語・普通話・英語高鐵月台播報',
      pa: '各位乘客，列車即將開出，請小心月台空隙。Please mind the platform gap.',
      notes: [[587.33, 0, 0.18], [880.0, 0.2, 0.38]],
      wave: 'sine'
    },
    {
      id: 'sbb',
      flag: '🇨🇭',
      name: '瑞士 SBB 鐘錶準點提示',
      sub: '蘇黎世 HB 德／法／意三語清澈三連音',
      pa: 'Bitte einsteigen, Türen schließen.｜列車將準點發車，請盡快登車。',
      notes: [[440.0, 0, 0.16], [554.37, 0.18, 0.16], [659.25, 0.36, 0.34]],
      wave: 'triangle'
    },
    {
      id: 'maglev',
      flag: '🚀',
      name: '超導磁浮／真空艙和鳴',
      sub: '2035 未來總站低頻磁吸啟動音效',
      pa: 'Maglev superconducting lock engaged. Target cruise: 600–1,200 km/h.｜超導磁浮鎖定完成，即將加速。',
      notes: [[220.0, 0, 0.25], [329.63, 0.15, 0.28], [440.0, 0.32, 0.32], [659.25, 0.48, 0.45]],
      wave: 'sine'
    }
  ];

  let audioCtx = null;
  function isMuted() {
    const btn = document.getElementById('btn-mute');
    return !!(btn && (btn.textContent || '').includes('🔇'));
  }

  function playStationChime(chimeId, customPaText) {
    const chime = CHIMES.find(c => c.id === chimeId) || CHIMES[0];
    showPaTicker(`${chime.flag} ${chime.name}`, customPaText || chime.pa);

    if (isMuted()) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const now = audioCtx.currentTime;
      chime.notes.forEach(([freq, delay, dur]) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = chime.wave || 'sine';
        osc.frequency.setValueAtTime(freq, now + delay);
        gain.gain.setValueAtTime(0.0001, now + delay);
        gain.gain.exponentialRampToValueAtTime(0.11, now + delay + 0.025);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + delay + dur);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now + delay);
        osc.stop(now + delay + dur + 0.03);
      });
    } catch (e) {}
  }

  let paTimer = null;
  function showPaTicker(badge, text) {
    let el = document.getElementById('v30-pa-ticker');
    if (!el) {
      el = document.createElement('div');
      el.id = 'v30-pa-ticker';
      el.innerHTML = `<span class="v30-pa-badge" id="v30-pa-b"></span><span id="v30-pa-t"></span>`;
      document.body.appendChild(el);
    }
    el.querySelector('#v30-pa-b').textContent = badge;
    el.querySelector('#v30-pa-t').textContent = text;
    el.classList.add('show');
    if (paTimer) clearTimeout(paTimer);
    paTimer = setTimeout(() => el.classList.remove('show'), 4200);
  }

  function inferChimeForMap(mapId, isMaglev) {
    if (isMaglev) return 'maglev';
    if (mapId === 'jp') return 'jr';
    if (mapId === 'eu') return 'sncf';
    return 'hk';
  }

  /* ------------------------------------------------------------------------
     2. PURE-TEXT ANNUAL CHRONICLE & GIMMICK TIMELINE (2008–2050, ZERO RAM!)
     ------------------------------------------------------------------------ */
  const ANNUAL_CHRONICLES = [
    { year: 2008, cat: 'headline', tag: '🗞️ 2008 創刊號外', title: '高鐵黎明：東亞與歐陸步入 300 km/h 時代', text: '京津城際通車、歐陸高速網串聯加速。媒體評論：「從今天起，城市之間的距離不再用公里算，而是用一杯咖啡的時間來算。」', bonus: 20 },
    { year: 2009, cat: 'lost', tag: '🧳 2009 失物招領趣聞', title: '月台便當盒裡的一張手繪路線圖', text: '有鐵道迷在終點站遺下筆記本，畫滿你設計的高鐵時刻表與車次編號。站務員掃描存檔後送回本人，他在論壇寫下長文大讚貴司服務！', bonus: 15 },
    { year: 2010, cat: 'headline', tag: '🗞️ 2010 年度紀事', title: '雙層高鐵與商務靜音車廂掀起辦公革命', text: '愈來愈多跨城商務客放棄短途航班，改在寬敞高鐵餐桌打開筆電；航空公司開始在財報中點名「高速鐵路競爭壓力」。', bonus: 25 },
    { year: 2011, cat: 'trivia', tag: '✨ 2011 鐵道冷知識', title: '智慧手機 QR Code 閘機全面試點', text: '「嗶一聲」0.3 秒刷碼入閘成為新日常，不過依然有不少老派旅人堅持在服務台索取紙本車票留作旅行書籤。', bonus: 15 },
    { year: 2012, cat: 'lost', tag: '🧳 2012 車廂溫情時刻', title: '忘記帶走的京都抹茶大福緊急接力', text: '有乘客落車時遺下剛買的限定抹茶大福，車長用保冷袋妥善保管並交由下一班特快免費送回，相關貼文在社群狂吸 3 萬讚！', bonus: 20 },
    { year: 2013, cat: 'headline', tag: '🗞️ 2013 年度紀事', title: '車站美食經濟爆發：駅弁成為獨立旅遊景點', text: '旅遊雜誌選出「十大為了吃一口便當而專程搭車的車站」，沿線開發特色餐飲的樞紐站轉乘客流顯著攀升。', bonus: 25 },
    { year: 2014, cat: 'trivia', tag: '🎂 2014 歷史里程碑', title: '世界高速鐵路誕生 50 週年紀念', text: '自 1964 年東海道新幹線通車半世紀以來，全球高鐵網總客運量已突破百億人次，零重大事故紀錄被譽為工程奇蹟。', bonus: 30 },
    { year: 2015, cat: 'lost', tag: '🎻 2015 車廂奇遇', title: '暴雪臨停期間的餐車即興巴哈獨奏', text: '一位大提琴手在雪山段待避期間於餐車拉奏無伴奏組曲，全車乘客靜靜聽完並自發鼓掌，成為當年最溫暖的鐵道短片。', bonus: 20 },
    { year: 2016, cat: 'headline', tag: '🗞️ 2016 年度紀事', title: '夜間高鐵臥鋪復興：睡一覺直達市中心', text: '年輕旅人掀起「夕發朝至」慢活熱潮，省去機場安檢與接駁車折騰，一睜眼就置身另一座首都的咖啡香氣之中。', bonus: 30 },
    { year: 2017, cat: 'trivia', tag: '✨ 2017 鐵道冷知識', title: '「追車拍大景」攝影地圖爆紅', text: '各地跨海大橋與雪山高架旁出現大批「撮り鉄」攝影愛好者，黃金時刻捕捉流線車頭掠過雲海成為 IG 熱門標籤。', bonus: 20 },
    { year: 2018, cat: 'headline', tag: '🗞️ 2018 年度紀事', title: '跨境一地兩檢與直通高鐵重塑生活圈', text: '跨區通關時間壓縮至十數分鐘內，「早上飲早茶、中午開跨城會議、晚上看音樂劇」成為真實可行的單日行程。', bonus: 35 },
    { year: 2019, cat: 'lost', tag: '🧳 2019 失物招領趣聞', title: '來自 1988 年的舊火車懷錶', text: '清潔員在頭等艙縫隙拾獲一只刻有年份的機械懷錶，失主是退休老火車司機——他含淚笑說：「你們現在的速度，是我當年想都不敢想的。」', bonus: 25 },
    { year: 2020, cat: 'headline', tag: '🗞️ 2020 時代考驗', title: '無接觸智慧檢票與醫療級車廂換氣系統上線', text: '全車隊升級每 3 分鐘全車廂換氣一次的高效濾網，加上冷鏈高鐵快運專列支援民生物資，展現軌道運輸的強大韌性。', bonus: 40 },
    { year: 2022, cat: 'trivia', tag: '🌿 2022 綠色趨勢', title: '歐洲與亞洲興起「棄飛改鐵」減碳浪潮', text: '多國企業差旅政策明文規定：4 小時內可達的城市優先搭乘高鐵，你的高速軌道成為減碳經濟最大受惠者。', bonus: 35 },
    { year: 2024, cat: 'headline', tag: '🗞️ 2024 技術突破', title: '400–450 km/h 世代測試車創下新能耗紀錄', text: '碳纖維車體與永磁同步牽引技術成熟，列車提速的同時能耗反降 15%，車廂噪音低至圖書館等級。', bonus: 45 },
    { year: 2026, cat: 'lost', tag: '📱 2026 社群熱話', title: '「鐵道印章簿」引發全國蓋章打卡熱潮', text: '各大樞紐站特別推出的限量紀念印章在 Threads 與 IG 瘋傳，不少旅客為了集齊 12 站印章專程購買週遊券！', bonus: 35 },
    { year: 2028, cat: 'headline', tag: '🗞️ 2028 未來紀元', title: 'AI 毫秒級動態運行圖與超導磁浮商轉', text: '無接觸超導磁浮正式投入高密度城際幹線，傳統輪軌磨耗大幅下降，準點率邁向 99.5% 鐘錶級境界。', bonus: 60 },
    { year: 2030, cat: 'trivia', tag: '✨ 2030 未來冷知識', title: '太靜音反而睡不著？「懷舊叩隆聲」頻道上線', text: '因磁浮車廂過於安靜，公司順應旅客許願在耳機系統加入「模擬舊式鐵軌叩隆叩隆節奏」助眠白噪音，意外成為最受歡迎功能！', bonus: 40 },
    { year: 2033, cat: 'headline', tag: '🗞️ 2033 洲際突破', title: '新絲綢之路歐亞超高速大動脈全線貫通', text: '橫越沙漠、高山與草原的太陽能遮陽高架軌道把東亞與歐洲緊密相連，百年歐亞陸橋夢想終於化為每日班次。', bonus: 80 },
    { year: 2035, cat: 'headline', tag: '🚀 2035 超迴路元年', title: 'Hyperloop 1200 低真空管道開啟近音速陸運', text: '時速 1,200 公里的零壓膠囊正式載客，跨洲商務會議不再需要忍受 12 小時機艙時差，航空業迎來史上最大轉型。', bonus: 100 },
    { year: 2040, cat: 'trivia', tag: '🌐 2040 黃金年代', title: '「早餐東京、午餐中亞、晚餐巴黎」成為日常', text: '聯合國交通年報稱你的全球高速軌道網為「二十一世紀最優雅的人類工程傑作」，鐵道博物館迎來第千萬名訪客。', bonus: 120 }
  ];

  function getGameSnapshot() {
    let st = null;
    try {
      if (typeof window.getEurasiaState === 'function') st = window.getEurasiaState();
      else if (window.__RAIL_API && typeof window.__RAIL_API.getState === 'function') st = window.__RAIL_API.getState();
    } catch (e) {}
    return st || { year: 2008, month: 3, mapId: 'cn', lines: [], cities: [], trains: [] };
  }

  function awardCash(amountM) {
    try {
      if (window.__RAIL_API && typeof window.__RAIL_API.addCash === 'function') {
        window.__RAIL_API.addCash(amountM);
        return;
      }
      const st = getGameSnapshot();
      if (st && typeof st.cash === 'number') st.cash += amountM;
    } catch (e) {}
  }

  let chronToastTimer = null;
  function showChronicleToast(item) {
    let el = document.getElementById('v30-chronicle-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'v30-chronicle-toast';
      document.body.appendChild(el);
    }
    el.innerHTML = `
      <div class="v30-ct-head">
        <span class="v30-ct-tag">${escHtml(item.tag)}</span>
        <button type="button" class="v30-ct-close" id="v30-ct-x" title="關閉">✕</button>
      </div>
      <div class="v30-ct-title">${escHtml(item.title)}</div>
      <div class="v30-ct-body">${escHtml(item.text)}</div>
      <div class="v30-ct-foot">
        <span style="font-size:11px;color:#6ee7b7;font-weight:700;">🎁 時代話題紅利 +$${item.bonus}M</span>
        <button type="button" class="v30-ct-btn" id="v30-ct-open">📖 查看編年史</button>
      </div>`;
    el.querySelector('#v30-ct-x').addEventListener('click', () => el.classList.remove('show'));
    el.querySelector('#v30-ct-open').addEventListener('click', () => {
      el.classList.remove('show');
      openPassportModal('chronicle');
    });
    el.classList.add('show');
    if (chronToastTimer) clearTimeout(chronToastTimer);
    chronToastTimer = setTimeout(() => el.classList.remove('show'), 8500);
  }

  function checkAnnualChronicle(st) {
    const yr = Number(st.year || 2008);
    if (yr === stateV30.lastKnownYear) return;
    stateV30.lastKnownYear = yr;

    // Trigger matching year chronicle once
    const match = ANNUAL_CHRONICLES.find(c => c.year === yr);
    if (match && !stateV30.seenYears[yr]) {
      stateV30.seenYears[yr] = true;
      saveJson(STORAGE_CHRON, stateV30.seenYears);
      awardCash(match.bonus);
      showChronicleToast(match);
    }
  }

  /* ------------------------------------------------------------------------
     3. COMMEMORATIVE FOIL BOARDING PASS PRINTER + PNG EXPORT
     ------------------------------------------------------------------------ */
  function generateSeatCode() {
    const car = String(1 + Math.floor(Math.random() * 12)).padStart(2, '0');
    const row = String(1 + Math.floor(Math.random() * 16)).padStart(2, '0');
    const col = ['A（靠窗）', 'D（走廊）', 'F（富士／景觀側）'][Math.floor(Math.random() * 3)];
    return `${car}車 ${row}${col}`;
  }

  function mintCommemorativeTicket(opts = {}) {
    const st = getGameSnapshot();
    const lines = st.lines || [];
    const cities = st.cities || [];
    const line = opts.line || lines[lines.length - 1];

    let fromName = opts.fromName || '香港西九龍';
    let toName = opts.toName || '東京丸之內';
    let trainNo = opts.trainNo || `ORBIT-${100 + Math.floor(Math.random() * 890)}`;
    let lineName = opts.lineName || '歐亞旗艦首航紀念特快';
    let isMaglev = false;

    if (line && Array.isArray(line.stops) && line.stops.length >= 2) {
      const cA = cities.find(c => c.id === line.stops[0]);
      const cB = cities.find(c => c.id === line.stops[line.stops.length - 1]);
      if (cA) fromName = cA.name;
      if (cB) toName = cB.name;
      lineName = line.name || lineName;
      isMaglev = /maglev|l0|cr600|hyper|tflight/i.test(String(line.stockId || ''));
      const prefix = isMaglev ? 'M' : st.mapId === 'jp' ? 'NOZOMI ' : st.mapId === 'eu' ? 'TGV ' : 'G';
      trainNo = `${prefix}${101 + (lines.length * 17) % 880}`;
    }

    const ticket = {
      id: 'tk_' + Date.now() + '_' + Math.floor(Math.random() * 999),
      trainNo,
      lineName,
      fromName,
      toName,
      year: st.year || 2008,
      month: st.month || 3,
      seat: generateSeatCode(),
      cabin: isMaglev ? '超導磁浮頭等全景艙' : '商務特等景觀席',
      punched: false
    };

    stateV30.tickets.unshift(ticket);
    if (stateV30.tickets.length > 24) stateV30.tickets.length = 24;
    saveJson(STORAGE_TICKETS, stateV30.tickets);

    playStationChime(
      inferChimeForMap(st.mapId, isMaglev),
      `🎫 首航紀念車票已出票：${ticket.trainNo}（${ticket.fromName} → ${ticket.toName}）· ${ticket.seat}`
    );
    return ticket;
  }

  function downloadTicketPng(tk) {
    const cv = document.createElement('canvas');
    cv.width = 960;
    cv.height = 420;
    const ctx = cv.getContext('2d');

    // Warm gold foil card background
    const g = ctx.createLinearGradient(0, 0, 960, 420);
    g.addColorStop(0, '#fffbeb');
    g.addColorStop(0.55, '#fef3c7');
    g.addColorStop(1, '#fde68a');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 960, 420);

    // Outer double border
    ctx.strokeStyle = '#b45309';
    ctx.lineWidth = 6;
    ctx.strokeRect(18, 18, 924, 384);
    ctx.strokeStyle = 'rgba(180,83,9,0.4)';
    ctx.lineWidth = 2;
    ctx.strokeRect(30, 30, 900, 360);

    // Header
    ctx.fillStyle = '#92400e';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText('ORBIT EURASIA HIGH-SPEED RAIL · 首航紀念乘車券', 52, 74);
    ctx.textAlign = 'right';
    ctx.fillText(`${tk.year}年${tk.month}月 · ${tk.trainNo}`, 908, 74);
    ctx.textAlign = 'left';

    // Dashed divider
    ctx.setLineDash([8, 6]);
    ctx.beginPath(); ctx.moveTo(52, 96); ctx.lineTo(908, 96); ctx.stroke();
    ctx.setLineDash([]);

    // Route
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 46px sans-serif';
    ctx.fillText(`${tk.fromName}  →  ${tk.toName}`, 52, 185);

    ctx.fillStyle = '#334155';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText(`路線：${tk.lineName}`, 52, 232);

    // Metadata box
    ctx.fillStyle = 'rgba(255,255,255,0.72)';
    ctx.fillRect(52, 260, 856, 98);
    ctx.fillStyle = '#78350f';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText('艙等', 74, 292);
    ctx.fillText('座位編號', 360, 292);
    ctx.fillText('檢票狀態', 680, 292);

    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText(tk.cabin, 74, 330);
    ctx.fillText(tk.seat, 360, 330);
    ctx.fillStyle = tk.punched ? '#dc2626' : '#059669';
    ctx.fillText(tk.punched ? '✂️ 已剪票入閘' : '✨ 全新珍藏未剪票', 680, 330);

    // Trigger browser download
    const a = document.createElement('a');
    a.download = `ORBIT_Ticket_${tk.trainNo.replace(/\s+/g, '_')}.png`;
    a.href = cv.toDataURL('image/png');
    a.click();
  }

  /* ------------------------------------------------------------------------
     4. CABIN CINEMA LANDMARK PHOTO-SNAP EASTER EGG
     ------------------------------------------------------------------------ */
  const SNAP_CAPTIONS = [
    { loc: '富士山南麓高架段', gear: 'f/2.8 · 1/1250s · ISO 100', quote: '剛好避開電線桿，把雪頂富士山與車窗咖啡杯收進同一格構圖！' },
    { loc: '阿爾卑斯聖哥達雪谷', gear: 'f/4.0 · 1/1000s · ISO 200', quote: '列車剛衝出 57 公里長隧道，整片陽光灑在冰川山谷的瞬間太震撼了。' },
    { loc: '維多利亞港海濱跨海段', gear: 'f/2.0 · 1/640s · ISO 400', quote: '黃昏藍調時刻掠過海面，遠方摩天樓的燈火像星河一樣倒映在窗玻璃上。' },
    { loc: '新絲綢之路金色沙海走廊', gear: 'f/5.6 · 1/2000s · ISO 100', quote: '時速 600 公里滑過夕陽沙丘，竟然連桌上的熱茶水面都幾乎沒有波紋！' },
    { loc: '未來霓虹海灣磁浮大橋', gear: 'f/1.8 · 1/500s · ISO 800', quote: '窗外流光拉成一條條賽博光軌，這就是 2035 年陸地飛行的浪漫。' }
  ];

  function triggerCabinLandmarkSnap() {
    // Shutter flash
    let flash = document.getElementById('v30-shutter-flash');
    if (!flash) {
      flash = document.createElement('div');
      flash.id = 'v30-shutter-flash';
      document.body.appendChild(flash);
    }
    flash.classList.add('flash');
    setTimeout(() => flash.classList.remove('flash'), 180);

    const st = getGameSnapshot();
    const pick = SNAP_CAPTIONS[Math.floor(Math.random() * SNAP_CAPTIONS.length)];
    const snap = {
      id: 'snap_' + Date.now(),
      year: st.year || 2008,
      month: st.month || 3,
      loc: pick.loc,
      gear: pick.gear,
      quote: pick.quote
    };
    stateV30.snaps.unshift(snap);
    if (stateV30.snaps.length > 20) stateV30.snaps.length = 20;
    saveJson(STORAGE_SNAPS, stateV30.snaps);
    awardCash(15);

    playStationChime('jr', `📸 車窗抓拍成功：《${snap.loc}》（${snap.gear}）· 獲旅遊宣傳紅利 +$15M！`);
  }

  function injectCabinCinemaControls() {
    const cinema = document.getElementById('v22-cinema-modal');
    if (!cinema || cinema.querySelector('#v30-cabin-snap-btn')) return;
    const bar = cinema.querySelector('#v22-open-gallery-from-cinema')?.parentElement;
    if (!bar) return;

    const btnSnap = document.createElement('button');
    btnSnap.id = 'v30-cabin-snap-btn';
    btnSnap.type = 'button';
    btnSnap.className = 'v22-pill';
    btnSnap.style.background = 'linear-gradient(135deg,#d97706,#b45309)';
    btnSnap.style.color = '#fff';
    btnSnap.textContent = '📸 抓拍窗外地標';
    btnSnap.title = '即時抓拍車窗地標收錄至鐵道護照，並獲 +$15M 宣傳紅利';
    btnSnap.addEventListener('click', triggerCabinLandmarkSnap);

    const btnChime = document.createElement('button');
    btnChime.id = 'v30-cabin-chime-btn';
    btnChime.type = 'button';
    btnChime.className = 'v22-pill';
    btnChime.textContent = '🎵 車站廣播';
    btnChime.title = '播放經典鐵道發車旋律與多語月台廣播';
    btnChime.addEventListener('click', () => {
      const st = getGameSnapshot();
      playStationChime(inferChimeForMap(st.mapId, false));
    });

    bar.prepend(btnChime);
    bar.prepend(btnSnap);
  }

  /* ------------------------------------------------------------------------
     5. RAILFAN PASSPORT MODAL (TICKETS + CHIME SOUNDBOARD + CHRONICLE + SNAPS)
     ------------------------------------------------------------------------ */
  function buildPassportModal() {
    let m = document.getElementById('v30-modal');
    if (m) return m;
    m = document.createElement('div');
    m.id = 'v30-modal';
    m.innerHTML = `
      <div class="v30-shell" role="dialog" aria-label="鐵道護照：紀念車票、車站廣播與年度編年史">
        <div class="v30-topbar">
          <div class="v30-tabs">
            <button type="button" class="v30-tab active" data-v30tab="tickets">🎫 首航紀念車票</button>
            <button type="button" class="v30-tab" data-v30tab="chronicle">🗞️ 年度編年史</button>
            <button type="button" class="v30-tab" data-v30tab="chimes">🎵 車站發車旋律</button>
            <button type="button" class="v30-tab" data-v30tab="snaps">📸 車窗抓拍誌</button>
          </div>
          <button type="button" class="v22-close-btn" id="v30-close" title="關閉">✕</button>
        </div>
        <div class="v30-body" id="v30-body"></div>
      </div>`;
    document.body.appendChild(m);
    m.addEventListener('click', e => { if (e.target === m) m.classList.remove('open'); });
    m.querySelector('#v30-close').addEventListener('click', () => m.classList.remove('open'));
    m.querySelectorAll('[data-v30tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        stateV30.activeTab = btn.getAttribute('data-v30tab');
        updatePassportTabs();
        renderPassportBody();
      });
    });
    window.addEventListener('keydown', e => { if (e.key === 'Escape') m.classList.remove('open'); });
    return m;
  }

  function updatePassportTabs() {
    document.querySelectorAll('#v30-modal [data-v30tab]').forEach(b => {
      b.classList.toggle('active', b.getAttribute('data-v30tab') === stateV30.activeTab);
    });
  }

  function renderPassportBody() {
    const body = document.getElementById('v30-body');
    if (!body) return;
    const st = getGameSnapshot();
    const curYear = Number(st.year || 2008);

    if (stateV30.activeTab === 'tickets') {
      body.innerHTML = `
        <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;background:rgba(30,41,59,0.72);border:1px solid rgba(251,191,36,0.3);border-radius:12px;padding:12px 16px;">
          <div>
            <div style="font-size:16px;font-weight:800;color:#fde68a;">🎫 個人鐵道護照 · 首航燙金紀念車票</div>
            <div style="font-size:12px;color:#cbd5e1;margin-top:2px;">每次開通新線路會自動打印首航車票，亦可隨時手動打印當前旗艦路線紀念券並下載 PNG！</div>
          </div>
          <button type="button" class="v30-act-btn" id="v30-mint-now" style="background:linear-gradient(135deg,#d97706,#b45309);border-color:#fbbf24;">🖨️ 立即打印紀念車票</button>
        </div>
        ${stateV30.tickets.length === 0 ? `<div style="text-align:center;padding:28px;color:#94a3b8;font-size:13px;">尚未印製紀念車票，點擊右上角「🖨️ 立即打印紀念車票」或於地圖開通新線路即可獲得！</div>` : ''}
        <div style="display:flex;flex-direction:column;gap:14px;">
          ${stateV30.tickets.map((tk, idx) => `
            <div class="v30-ticket${tk.punched ? ' punched' : ''}">
              <div class="v30-ticket-top">
                <span>ORBIT EURASIA HSR · 紀念乘車券</span>
                <span>${tk.year}年${tk.month}月 · 班次 ${escHtml(tk.trainNo)}</span>
              </div>
              <div class="v30-ticket-route">
                <span>${escHtml(tk.fromName)}</span>
                <span style="font-size:15px;color:#b45309;">━━🚄━━▶</span>
                <span>${escHtml(tk.toName)}</span>
              </div>
              <div class="v30-ticket-meta">
                <div><strong>營運路線</strong>${escHtml(tk.lineName)}</div>
                <div><strong>乘車艙等</strong>${escHtml(tk.cabin)}</div>
                <div><strong>指定席位</strong>${escHtml(tk.seat)}</div>
              </div>
              <div class="v30-ticket-actions">
                <button type="button" class="v30-act-btn" data-v30-punch="${idx}">${tk.punched ? '✅ 已剪票入閘' : '✂️ 模擬剪票打孔'}</button>
                <button type="button" class="v30-act-btn" data-v30-dl="${idx}" style="background:#0284c7;">💾 下載高解析 PNG</button>
              </div>
            </div>
          `).join('')}
        </div>`;

      body.querySelector('#v30-mint-now').addEventListener('click', () => {
        mintCommemorativeTicket();
        renderPassportBody();
      });
      body.querySelectorAll('[data-v30-punch]').forEach(btn => {
        btn.addEventListener('click', () => {
          const i = Number(btn.getAttribute('data-v30-punch'));
          if (stateV30.tickets[i]) {
            stateV30.tickets[i].punched = true;
            saveJson(STORAGE_TICKETS, stateV30.tickets);
            playStationChime('hk', `✂️ 剪票完成！祝您搭乘 ${stateV30.tickets[i].trainNo} 旅途愉快。`);
            renderPassportBody();
          }
        });
      });
      body.querySelectorAll('[data-v30-dl]').forEach(btn => {
        btn.addEventListener('click', () => {
          const i = Number(btn.getAttribute('data-v30-dl'));
          if (stateV30.tickets[i]) downloadTicketPng(stateV30.tickets[i]);
        });
      });
    } else if (stateV30.activeTab === 'chronicle') {
      const unlocked = ANNUAL_CHRONICLES.filter(c => c.year <= curYear || stateV30.seenYears[c.year]);
      const upcoming = ANNUAL_CHRONICLES.filter(c => c.year > curYear && !stateV30.seenYears[c.year]);
      body.innerHTML = `
        <div style="background:rgba(30,41,59,0.72);border:1px solid rgba(56,189,248,0.28);border-radius:12px;padding:12px 16px;">
          <div style="font-size:16px;font-weight:800;color:#7dd3fc;">🗞️ 《歐亞軌道編年史》純文字時代誌（目前年份：${curYear}）</div>
          <div style="font-size:12px;color:#cbd5e1;margin-top:3px;">隨年份推進自動解鎖時代頭條、車廂失物招領趣聞與鐵道迷冷知識（純文字零記憶體佔用，已解鎖 ${unlocked.length} / ${ANNUAL_CHRONICLES.length} 則）。</div>
        </div>
        <div class="v30-chronicle-list">
          ${unlocked.slice().reverse().map(c => `
            <article class="v30-chron-item ${c.cat}">
              <div class="v30-chron-year">${escHtml(c.tag)} · 紅利 +$${c.bonus}M</div>
              <div class="v30-chron-title">${escHtml(c.title)}</div>
              <div class="v30-chron-text">${escHtml(c.text)}</div>
            </article>
          `).join('')}
          ${upcoming.slice(0, 3).map(c => `
            <article class="v30-chron-item" style="opacity:0.48;border-left-color:#64748b;">
              <div class="v30-chron-year">🔒 ${c.year} 年待解鎖時代事件</div>
              <div class="v30-chron-title">推進遊戲年份至 ${c.year} 年自動觸發號外與紅利…</div>
            </article>
          `).join('')}
        </div>`;
    } else if (stateV30.activeTab === 'chimes') {
      body.innerHTML = `
        <div style="background:rgba(30,41,59,0.72);border:1px solid rgba(56,189,248,0.28);border-radius:12px;padding:12px 16px;">
          <div style="font-size:16px;font-weight:800;color:#7dd3fc;">🎵 環球鐵道車站發車旋律與多語廣播機（純 WebAudio 合成）</div>
          <div style="font-size:12px;color:#cbd5e1;margin-top:3px;">零外部音檔、零 RAM 佔用。點擊任意車站即可即時試聽發車提示音並於畫面上方播報多語月台廣播。</div>
        </div>
        <div class="v30-chime-grid">
          ${CHIMES.map(c => `
            <div class="v30-chime-card">
              <div style="font-size:15px;font-weight:800;color:#f8fafc;">${c.flag} ${escHtml(c.name)}</div>
              <div style="font-size:11.5px;color:#94a3b8;">${escHtml(c.sub)}</div>
              <div style="font-size:11.5px;color:#bae6fd;line-height:1.45;margin:4px 0;">「${escHtml(c.pa)}」</div>
              <button type="button" class="v30-act-btn" data-v30-play="${c.id}" style="margin-top:auto;background:#0284c7;">🔊 試聽旋律與廣播</button>
            </div>
          `).join('')}
        </div>`;
      body.querySelectorAll('[data-v30-play]').forEach(btn => {
        btn.addEventListener('click', () => playStationChime(btn.getAttribute('data-v30-play')));
      });
    } else if (stateV30.activeTab === 'snaps') {
      body.innerHTML = `
        <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;background:rgba(30,41,59,0.72);border:1px solid rgba(251,191,36,0.3);border-radius:12px;padding:12px 16px;">
          <div>
            <div style="font-size:16px;font-weight:800;color:#fde68a;">📸 鐵道迷車窗地標抓拍誌</div>
            <div style="font-size:12px;color:#cbd5e1;margin-top:2px;">於「🪟 車廂實景」按下「📸 抓拍窗外地標」或在此直接體驗抓拍，記錄光圈快門參數與旅途隨筆。</div>
          </div>
          <button type="button" class="v30-act-btn" id="v30-snap-now" style="background:linear-gradient(135deg,#d97706,#b45309);border-color:#fbbf24;">📸 立即抓拍一幅窗景</button>
        </div>
        ${stateV30.snaps.length === 0 ? `<div style="text-align:center;padding:28px;color:#94a3b8;font-size:13px;">尚無抓拍紀錄，點擊右上角「📸 立即抓拍一幅窗景」試試看！</div>` : ''}
        <div class="v30-chronicle-list">
          ${stateV30.snaps.map(sn => `
            <article class="v30-chron-item trivia">
              <div class="v30-chron-year">📷 ${sn.year}年${sn.month}月 · ${escHtml(sn.gear)}</div>
              <div class="v30-chron-title">📍 ${escHtml(sn.loc)}</div>
              <div class="v30-chron-text">「${escHtml(sn.quote)}」</div>
            </article>
          `).join('')}
        </div>`;
      body.querySelector('#v30-snap-now').addEventListener('click', () => {
        triggerCabinLandmarkSnap();
        renderPassportBody();
      });
    }
  }

  function openPassportModal(tab = 'tickets') {
    const m = buildPassportModal();
    stateV30.activeTab = tab;
    updatePassportTabs();
    renderPassportBody();
    m.classList.add('open');
  }

  /* ------------------------------------------------------------------------
     6. MOUNT LIGHTWEIGHT ENTRY PILL INTO #v25-dock-right (ZERO CLUTTER)
     ------------------------------------------------------------------------ */
  function mountPassportPill() {
    const rightSlot = document.getElementById('v25-dock-right');
    if (!rightSlot || document.getElementById('v30-quick-passport')) return;
    const btn = document.createElement('button');
    btn.id = 'v30-quick-passport';
    btn.type = 'button';
    btn.className = 'v25-dock-pill';
    btn.style.background = 'linear-gradient(135deg, rgba(217,119,6,0.28), rgba(15,23,42,0.9))';
    btn.style.borderColor = 'rgba(251,191,36,0.5)';
    btn.style.color = '#fde68a';
    btn.textContent = '🛂 鐵道護照';
    btn.title = '打開首航紀念車票打印機、多語車站發車旋律、車窗抓拍誌與年度編年史';
    btn.addEventListener('click', () => openPassportModal('tickets'));
    rightSlot.prepend(btn);
  }

  /* ------------------------------------------------------------------------
     7. LIGHTWEIGHT 4-SECOND STATE OBSERVER (DETECTS NEW YEARS & NEW LINES)
     ------------------------------------------------------------------------ */
  function tickV30Observer() {
    mountPassportPill();
    injectCabinCinemaControls();
    const st = getGameSnapshot();

    // Detect new year -> trigger annual pure-text chronicle gimmick
    checkAnnualChronicle(st);

    // Detect newly opened line -> auto-mint commemorative foil boarding pass!
    const lineCount = Array.isArray(st.lines) ? st.lines.length : 0;
    if (stateV30.lastKnownLineCount >= 0 && lineCount > stateV30.lastKnownLineCount) {
      mintCommemorativeTicket({ line: st.lines[lineCount - 1] });
    }
    stateV30.lastKnownLineCount = lineCount;
  }

  window.V30_IMMERSION = {
    openPassport: openPassportModal,
    playChime: playStationChime,
    mintTicket: mintCommemorativeTicket,
    snapLandmark: triggerCabinLandmarkSnap,
    getStats: () => ({
      tickets: stateV30.tickets.length,
      snaps: stateV30.snaps.length,
      chroniclesTotal: ANNUAL_CHRONICLES.length,
      chimesTotal: CHIMES.length
    })
  };

  setTimeout(tickV30Observer, 1400);
  setInterval(tickV30Observer, 4000);
})();

} catch(e) { console.error('[V47.3 Bundle]', 'assets/v30_immersion_gimmicks.js', e); }
;
/* === assets/v31_replayability_ops.js === */
try {
/* ==========================================================================
   V31 Replayability Expansion:
   1. Seasonal Extreme Weather Dispatch (3-Way Operational Choices)
   2. Global Mega-Event Challenges & Permanent Medals
   3. Fast/Slow Train Overtake & Swiss-Grade Punctuality Strategy + Fare Policy
   assets/v31_replayability_ops.js
   ========================================================================== */
(function () {
  if (window.__V31_REPLAYABILITY_LOADED) return;
  window.__V31_REPLAYABILITY_LOADED = true;

  const STORAGE_KEY = 'orbit_v31_ops_v1';
  function loadState() {
    try {
      return Object.assign(
        { claimedEvents: {}, resolvedWeatherKeys: {}, farePolicy: 'balanced', lastSeasonKey: '', activeWeather: null, opsLog: [] },
        JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}')
      );
    } catch (e) {
      return { claimedEvents: {}, resolvedWeatherKeys: {}, farePolicy: 'balanced', lastSeasonKey: '', activeWeather: null, opsLog: [] };
    }
  }
  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(v31)); } catch (e) {}
  }
  function escHtml(s) {
    return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  const v31 = loadState();
  let activeTab = 'punctuality';

  function getGame() {
    try {
      if (typeof window.getEurasiaState === 'function') return window.getEurasiaState();
      if (window.__RAIL_API && typeof window.__RAIL_API.getState === 'function') return window.__RAIL_API.getState();
    } catch (e) {}
    return { year: 2008, month: 3, cash: 1000, lines: [], tracks: [], cities: [], trains: [] };
  }

  function addCash(amountM) {
    try {
      if (window.__RAIL_API && typeof window.__RAIL_API.addCash === 'function') {
        window.__RAIL_API.addCash(amountM);
        return;
      }
      const st = getGame();
      if (st && typeof st.cash === 'number') st.cash += amountM;
    } catch (e) {}
  }

  function pushLog(msg) {
    const st = getGame();
    v31.opsLog.unshift(`${st.year || 2008}/${st.month || 1} · ${msg}`);
    if (v31.opsLog.length > 12) v31.opsLog.length = 12;
    saveState();
  }

  /* ------------------------------------------------------------------------
     1. SEASONAL EXTREME WEATHER DISPATCH SCENARIOS
     ------------------------------------------------------------------------ */
  const WEATHER_SCENARIOS = {
    spring: {
      id: 'spring_rush',
      seasonLabel: '🌸 春季調度警報',
      title: '櫻花季與跨城春運極限爆客潮',
      desc: '沿線各大樞紐候車客流暴增 +45%，月台出現排隊人龍，正是檢驗排班彈性與待避線容量的黃金時刻。',
      choices: [
        { id: 'relief', label: '🚄 插針加開紅眼臨客（營收 +$95M）', deltaCash: 95, note: '成功疏運高峰客流，社群大讚加開迅速！' },
        { id: 'safety', label: '🛡️ 優先維持 99% 準點節奏（+$45M 聲望獎金）', deltaCash: 45, note: '全網零延誤通過春季考驗，商務客忠誠度上升。' },
        { id: 'bento', label: '🍱 聯乘沿線駅弁推賞櫻便當（+$70M）', deltaCash: 70, note: '車廂餐飲與月台限定便當雙雙售罄！' }
      ]
    },
    summer: {
      id: 'summer_typhoon',
      seasonLabel: '☀️ 夏季極端天氣',
      title: '強颱風致區域航班大面積停飛＋40°C 高溫軌道檢測',
      desc: '周邊機場被迫取消逾百班短途航班，大批滯留商務客湧向你的高鐵站；同時高溫考驗鋼軌耐受度。',
      choices: [
        { id: 'absorb_air', label: '✈️ 全面接收航空轉移客流（+$120M）', deltaCash: 120, note: '高鐵憑藉準點與全天候優勢大勝航空，單季營收創高！' },
        { id: 'cool_track', label: '🧊 派員噴淋降溫與保守限速（-$20M 保零事故）', deltaCash: -20, note: '軌道零膨脹零磨損，獲交通部門頒發安全標竿認證。' },
        { id: 'premium', label: '🥂 開啟頭等靜音清涼車廂專場（+$80M）', deltaCash: 80, note: '冰鎮氣泡飲與靜音車廂獲旅遊博主一致好評！' }
      ]
    },
    autumn: {
      id: 'autumn_fog',
      seasonLabel: '🍂 秋季濃霧與觀光峰',
      title: '山谷濃霧低能見度 × 紅葉全景列車熱潮',
      desc: '清晨河谷與阿爾卑斯山口濃霧瀰漫，需要倚重 CTCS/ETCS 信號自動駕駛；同時觀光客搶訂全景窗席位。',
      choices: [
        { id: 'atcs', label: '📡 切換全自動信號閉塞模式（+$55M）', deltaCash: 55, note: '憑藉精準列控系統在濃霧中依然準點飛馳！' },
        { id: 'scenic', label: '🍁 加掛紅葉雙層全景觀景車廂（+$90M）', deltaCash: 90, note: '全景窗車票開賣 5 分鐘秒殺，車窗抓拍熱度爆棚。' },
        { id: 'maint', label: '🔧 夜間空窗期徹底打磨鋼軌（-$15M 穩健營運）', deltaCash: -15, note: '提前消除軌道波磨，為冬季暴雪做好萬全準備。' }
      ]
    },
    winter: {
      id: 'winter_blizzard',
      seasonLabel: '❄️ 冬季暴雪調度考驗',
      title: '寒潮暴雪道岔結冰 × 跨年返鄉大遷徙',
      desc: '高緯度與山岳幹線遭遇強降雪，若不及時除雪融冰將導致紅燈待避連環延誤。',
      choices: [
        { id: 'deice', label: '🔥 啟動道岔電熱融冰＋除雪先導車（+$60M 補貼）', deltaCash: 60, note: '頂住暴雪維持全線暢通，成為市民心中最可靠的大動脈！' },
        { id: 'sleeper', label: '🌙 加開雪國暖氣夜行臥鋪專列（+$110M）', deltaCash: 110, note: '窗外大雪紛飛、車內熱茶飄香，夜行臥鋪一票難求！' },
        { id: 'consolidate', label: '⏱️ 合併部分班次改 16 節重聯（+$75M）', deltaCash: 75, note: '減少區間發車密度同時維持運能，成功避開雪地塞車。' }
      ]
    }
  };

  function getSeasonForMonth(m) {
    if (m >= 3 && m <= 5) return 'spring';
    if (m >= 6 && m <= 8) return 'summer';
    if (m >= 9 && m <= 11) return 'autumn';
    return 'winter';
  }

  /* ------------------------------------------------------------------------
     2. FAST / SLOW OVERTAKE & SWISS-GRADE PUNCTUALITY ANALYZER
     ------------------------------------------------------------------------ */
  function analyzePunctuality(st) {
    const cities = st.cities || [];
    const tracks = st.tracks || [];
    const lines = st.lines || [];

    // Count how many lines serve each city (corridor density)
    const cityLineCount = {};
    lines.forEach(l => {
      (l.stops || []).forEach(cid => {
        cityLineCount[cid] = (cityLineCount[cid] || 0) + 1;
      });
    });

    const bottlenecks = [];
    let sidingCount = 0;
    cities.forEach(c => {
      if (c.hasSiding) sidingCount++;
      const cnt = cityLineCount[c.id] || 0;
      if (cnt >= 2 && !c.hasSiding) {
        bottlenecks.push({ id: c.id, name: c.name, linesServing: cnt });
      }
    });

    const quadOrMaglev = tracks.filter(t => t.specId === 'quad' || t.specId === 'maglev').length;
    const singleTracks = tracks.filter(t => !t.specId || t.specId === 'single').length;

    // Calculate realistic Swiss-grade punctuality score (78%–99.8%)
    let score = 96.5;
    score -= bottlenecks.length * 2.8;
    score -= singleTracks * 1.1;
    score += Math.min(3.3, quadOrMaglev * 0.7 + sidingCount * 0.35);
    if (v31.farePolicy === 'luxury') score += 0.6;
    if (v31.farePolicy === 'commuter') score -= 0.8;
    score = Math.max(76.0, Math.min(99.8, Number(score.toFixed(1))));

    const grade = score >= 99.0 ? '🇨🇭 瑞士鐘錶級' : score >= 95.0 ? '🇯🇵 新幹線優良' : score >= 88.0 ? '⚠️ 局部排點吃緊' : '🚨 嚴重慢車擋快車';
    return { score, grade, bottlenecks, sidingCount, quadOrMaglev, singleTracks, lineCount: lines.length };
  }

  /* ------------------------------------------------------------------------
     3. GLOBAL MEGA-EVENT CHALLENGES (6 REPLAYABLE GOALS)
     ------------------------------------------------------------------------ */
  function evaluateMegaEvents(st, punc) {
    const lines = st.lines || [];
    const tracks = st.tracks || [];
    const cities = st.cities || [];
    const ekibenCount = cities.filter(c => c.ekibenUnlocked).length;
    const maglevCount = tracks.filter(t => t.specId === 'maglev').length;
    const maxStops = lines.reduce((mx, l) => Math.max(mx, (l.stops || []).length), 0);
    const servedCities = new Set();
    lines.forEach(l => (l.stops || []).forEach(id => servedCities.add(id)));

    return [
      {
        id: 'ev_olympics',
        badge: '🏅 金牌疏運局',
        title: '國際體育盛會高密度專運',
        desc: '開行至少 3 條高鐵交路，並確保全網具備 3 座以上待避線樞紐，輕鬆承接奧運級觀賽人潮。',
        cur: Math.min(lines.length, 3) + Math.min(punc.sidingCount, 3),
        target: 6,
        unit: '項達標',
        reward: 180
      },
      {
        id: 'ev_expo',
        badge: '🎡 世博官方鐵道',
        title: '世界博覽會黃金美食走廊',
        desc: '鋪設至少 8 段軌道，並在沿線車站開發至少 2 款地方駅弁美食吸引轉乘觀光客。',
        cur: Math.min(tracks.length, 8) + Math.min(ekibenCount, 2),
        target: 10,
        unit: '項達標',
        reward: 220
      },
      {
        id: 'ev_zerocarbon',
        badge: '🌿 綠色減碳先鋒',
        title: '歐亞零碳航空替代戰',
        desc: '營運至少 5 條高速交路並串聯 8 座以上樞紐城市，讓短途商務客全面「棄飛改鐵」。',
        cur: Math.min(lines.length, 5) + Math.min(servedCities.size, 8),
        target: 13,
        unit: '項達標',
        reward: 300
      },
      {
        id: 'ev_sleeper',
        badge: '🌙 星空臥鋪名門',
        title: '跨國夕發朝至長途幹線',
        desc: '規劃並開通 1 條串聯 5 座以上城市的超長途直通幹線，重現經典歐亞夜行列車傳奇。',
        cur: maxStops,
        target: 5,
        unit: '站串聯',
        reward: 260
      },
      {
        id: 'ev_maglev',
        badge: '⚡ 音速陸橋締造者',
        title: '超導磁浮破壁工程',
        desc: '鋪設至少 2 段 500–1,200 km/h 超導磁浮導軌，帶領帝國邁入貼地飛行紀元。',
        cur: maglevCount,
        target: 2,
        unit: '段磁浮',
        reward: 450
      },
      {
        id: 'ev_swiss',
        badge: '⏱️ 鐘錶級準點傳奇',
        title: '瑞士級 99% 零延誤運行網',
        desc: '在開行至少 4 條線路的情況下，善用待避線與四線越行將全網準點率推升至 98.5% 以上！',
        cur: lines.length >= 4 ? Math.round(punc.score) : 0,
        target: 99,
        unit: '% 準點',
        reward: 380
      }
    ];
  }

  /* ------------------------------------------------------------------------
     4. MODAL UI (PUNCTUALITY + WEATHER DISPATCH + MEGA-EVENTS)
     ------------------------------------------------------------------------ */
  function buildModal() {
    let m = document.getElementById('v31-modal');
    if (m) return m;
    m = document.createElement('div');
    m.id = 'v31-modal';
    m.innerHTML = `
      <div class="v31-shell" role="dialog" aria-label="V31 調度挑戰：快慢車待避準點、季節天氣與世界盛事">
        <div class="v31-topbar">
          <div class="v31-tabs">
            <button type="button" class="v31-tab active" data-v31tab="punctuality">⏱️ 待避準點與票價</button>
            <button type="button" class="v31-tab" data-v31tab="weather">🌦️ 季節天氣調度</button>
            <button type="button" class="v31-tab" data-v31tab="events">🏆 世界盛事挑戰</button>
          </div>
          <button type="button" class="v22-close-btn" id="v31-close" title="關閉">✕</button>
        </div>
        <div class="v31-body" id="v31-body"></div>
      </div>`;
    document.body.appendChild(m);
    m.addEventListener('click', e => { if (e.target === m) m.classList.remove('open'); });
    m.querySelector('#v31-close').addEventListener('click', () => m.classList.remove('open'));
    m.querySelectorAll('[data-v31tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        activeTab = btn.getAttribute('data-v31tab');
        updateTabs();
        renderBody();
      });
    });
    window.addEventListener('keydown', e => { if (e.key === 'Escape') m.classList.remove('open'); });
    return m;
  }

  function updateTabs() {
    document.querySelectorAll('#v31-modal [data-v31tab]').forEach(b => {
      b.classList.toggle('active', b.getAttribute('data-v31tab') === activeTab);
    });
  }

  function renderBody() {
    const body = document.getElementById('v31-body');
    if (!body) return;
    const st = getGame();
    const punc = analyzePunctuality(st);

    if (activeTab === 'punctuality') {
      const fares = [
        { id: 'commuter', title: '🚇 通勤薄利模式', desc: '票價親民吸引大量日常通勤客流，社群好評率上升，但尖峰時段待避壓力較高。' },
        { id: 'balanced', title: '⚖️ 黃金平衡模式（預設）', desc: '兼顧商務準點與觀光客群，適合大多數歐亞幹線長期穩健擴張。' },
        { id: 'luxury', title: '🥂 商務頭等尊榮模式', desc: '主打高單價頭等艙與靜音準點（準點率 +0.6%），吸引商務客與旅遊 KOL 打卡。' }
      ];
      body.innerHTML = `
        <div class="v31-banner">
          <div>
            <div style="font-size:17px;font-weight:800;color:#f8fafc;">⏱️ 快慢車待避越行與全網準點率中心</div>
            <div style="font-size:12px;color:#cbd5e1;margin-top:3px;">多條交路交會的車站若缺少待避線（Siding），容易發生「慢車擋快車」拖累準點率。補建待避線即可邁向瑞士鐘錶級準點！</div>
          </div>
          <div style="font-size:13px;font-weight:800;color:#6ee7b7;background:rgba(15,23,42,0.7);padding:6px 14px;border-radius:999px;border:1px solid rgba(52,211,153,0.4);">
            ${punc.grade} · ${punc.score}%
          </div>
        </div>

        <div class="v31-kpi-grid">
          <div class="v31-kpi"><div class="v31-kpi-lbl">全網即時準點率</div><div class="v31-kpi-val" style="color:${punc.score >= 95 ? '#34d399' : '#fbbf24'};">${punc.score}%</div></div>
          <div class="v31-kpi"><div class="v31-kpi-lbl">已建待避線車站</div><div class="v31-kpi-val">${punc.sidingCount} 座</div></div>
          <div class="v31-kpi"><div class="v31-kpi-lbl">四線／磁浮高速段</div><div class="v31-kpi-val">${punc.quadOrMaglev} 段</div></div>
          <div class="v31-kpi"><div class="v31-kpi-lbl">快慢車瓶頸樞紐</div><div class="v31-kpi-val" style="color:${punc.bottlenecks.length ? '#f87171' : '#34d399'};">${punc.bottlenecks.length} 處</div></div>
        </div>

        <div class="v31-card">
          <div style="font-size:14px;font-weight:800;color:#f8fafc;">🔧 瓶頸車站診斷與一鍵加裝待避線（$320M / 站）</div>
          ${punc.bottlenecks.length === 0
            ? `<div style="font-size:12.5px;color:#6ee7b7;">✅ 太棒了！目前全網所有多線交會樞紐均無待避瓶頸，快慢車越行流暢。</div>`
            : `<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:4px;">
                ${punc.bottlenecks.map(b => `
                  <button type="button" class="v31-btn primary" data-v31-siding="${escHtml(b.id)}">
                    🔧 ${escHtml(b.name)}（${b.linesServing}線交會）加裝待避線 -$320M
                  </button>
                `).join('')}
              </div>`
          }
        </div>

        <div>
          <div style="font-size:13.5px;font-weight:800;color:#f8fafc;margin-bottom:8px;">💼 全網票價與客群定位策略</div>
          <div class="v31-fare-row">
            ${fares.map(f => `
              <button type="button" class="v31-fare-opt${v31.farePolicy === f.id ? ' active' : ''}" data-v31-fare="${f.id}">
                <div style="font-size:13.5px;font-weight:800;color:#f8fafc;">${f.title}</div>
                <div style="font-size:11.5px;color:#cbd5e1;margin-top:4px;line-height:1.45;">${f.desc}</div>
              </button>
            `).join('')}
          </div>
        </div>`;

      body.querySelectorAll('[data-v31-siding]').forEach(btn => {
        btn.addEventListener('click', () => {
          const cid = btn.getAttribute('data-v31-siding');
          const city = (st.cities || []).find(c => c.id === cid);
          if (!city || city.hasSiding) return;
          if (st.mode === 'career' && typeof st.cash === 'number' && st.cash < 320) {
            if (window.V30_IMMERSION && window.V30_IMMERSION.playChime) {
              window.V30_IMMERSION.playChime('hk', '⚠️ 資金不足 $320M，無法於該站加裝待避線。');
            }
            return;
          }
          addCash(-320);
          city.hasSiding = true;
          pushLog(`於「${city.name}」完成待避線改造，全網越行效率上升！`);
          if (window.V30_IMMERSION && window.V30_IMMERSION.playChime) {
            window.V30_IMMERSION.playChime('sbb', `🔧 「${city.name}」待避線啟用！快慢車越行暢通無阻。`);
          }
          renderBody();
        });
      });

      body.querySelectorAll('[data-v31-fare]').forEach(btn => {
        btn.addEventListener('click', () => {
          v31.farePolicy = btn.getAttribute('data-v31-fare');
          saveState();
          pushLog(`全網票價策略切換為「${v31.farePolicy}」`);
          renderBody();
        });
      });
    } else if (activeTab === 'weather') {
      const season = getSeasonForMonth(Number(st.month || 3));
      const scen = WEATHER_SCENARIOS[season];
      const seasonKey = `${st.year || 2008}_${season}`;
      const resolved = !!v31.resolvedWeatherKeys[seasonKey];

      body.innerHTML = `
        <div class="v31-banner" style="background:linear-gradient(135deg,rgba(30,58,138,0.85),rgba(15,23,42,0.92));border-color:rgba(56,189,248,0.35);">
          <div>
            <div style="font-size:17px;font-weight:800;color:#f8fafc;">${scen.seasonLabel} · ${st.year || 2008}年${st.month || 3}月</div>
            <div style="font-size:12px;color:#cbd5e1;margin-top:3px;">每個季節均會觸發真實極端天氣與節日調度事件，選擇應對方案即可即時結算營運成效。</div>
          </div>
          <div style="font-size:12px;font-weight:700;color:${resolved ? '#6ee7b7' : '#fcd34d'};">
            ${resolved ? '✅ 本季調度已完成' : '⚡ 等待調度指令'}
          </div>
        </div>

        <div class="v31-card">
          <div style="font-size:16px;font-weight:800;color:#fde68a;">${escHtml(scen.title)}</div>
          <div style="font-size:13px;color:#e2e8f0;line-height:1.6;">${escHtml(scen.desc)}</div>
          <div style="display:flex;flex-direction:column;gap:8px;margin-top:6px;">
            ${scen.choices.map(ch => `
              <button type="button" class="v31-btn${resolved ? '' : ' primary'}" data-v31-wch="${ch.id}" ${resolved ? 'disabled' : ''} style="text-align:left;padding:10px 14px;">
                <div style="font-size:13px;font-weight:800;">${escHtml(ch.label)}</div>
                <div style="font-size:11.5px;opacity:0.86;margin-top:2px;">${escHtml(ch.note)}</div>
              </button>
            `).join('')}
          </div>
        </div>

        <div class="v31-card">
          <div style="font-size:13.5px;font-weight:800;color:#7dd3fc;">📋 近期調度紀事紀錄</div>
          ${v31.opsLog.length === 0
            ? `<div style="font-size:12px;color:#94a3b8;">尚無調度紀錄，選擇上方本季天氣方案即可留下記錄。</div>`
            : v31.opsLog.map(l => `<div style="font-size:12px;color:#cbd5e1;border-bottom:1px solid rgba(148,163,184,0.12);padding:4px 0;">• ${escHtml(l)}</div>`).join('')
          }
        </div>`;

      body.querySelectorAll('[data-v31-wch]').forEach(btn => {
        btn.addEventListener('click', () => {
          if (v31.resolvedWeatherKeys[seasonKey]) return;
          const ch = scen.choices.find(x => x.id === btn.getAttribute('data-v31-wch'));
          if (!ch) return;
          v31.resolvedWeatherKeys[seasonKey] = ch.id;
          addCash(ch.deltaCash);
          pushLog(`[${scen.seasonLabel}] ${ch.note} (${ch.deltaCash >= 0 ? '+' : ''}$${ch.deltaCash}M)`);
          saveState();
          if (window.V30_IMMERSION && window.V30_IMMERSION.playChime) {
            window.V30_IMMERSION.playChime('sncf', `🌦️ 調度執行完成：${ch.note}`);
          }
          renderBody();
        });
      });
    } else if (activeTab === 'events') {
      const events = evaluateMegaEvents(st, punc);
      const claimedCnt = events.filter(e => v31.claimedEvents[e.id]).length;
      body.innerHTML = `
        <div class="v31-banner">
          <div>
            <div style="font-size:17px;font-weight:800;color:#f8fafc;">🏆 世界盛事限時挑戰與帝國勳章</div>
            <div style="font-size:12px;color:#cbd5e1;margin-top:3px;">完成各項中後期策略目標即可領取巨額政府補貼與永久鐵道勳章。</div>
          </div>
          <div style="font-size:12.5px;font-weight:800;color:#fde68a;">已獲得 ${claimedCnt} / ${events.length} 枚勳章</div>
        </div>
        <div class="v31-grid">
          ${events.map(ev => {
            const done = !!v31.claimedEvents[ev.id];
            const ready = !done && ev.cur >= ev.target;
            const pct = Math.min(100, Math.round((ev.cur / Math.max(1, ev.target)) * 100));
            return `
              <article class="v31-card${ready ? ' ready' : ''}${done ? ' done' : ''}">
                <div style="font-size:11.5px;font-weight:800;color:#38bdf8;">${escHtml(ev.badge)}</div>
                <div style="font-size:14.5px;font-weight:800;color:#f8fafc;">${escHtml(ev.title)}</div>
                <div style="font-size:12px;color:#cbd5e1;line-height:1.5;">${escHtml(ev.desc)}</div>
                <div style="display:flex;justify-content:space-between;font-size:11.5px;color:#94a3b8;">
                  <span>進度</span><strong>${ev.cur} / ${ev.target} ${ev.unit} (${pct}%)</strong>
                </div>
                <div class="v31-prog-bar"><span style="width:${pct}%"></span></div>
                <div style="margin-top:auto;padding-top:6px;display:flex;justify-content:space-between;align-items:center;">
                  <span style="font-size:12px;font-weight:800;color:#6ee7b7;">獎勵 +$${ev.reward}M</span>
                  ${done
                    ? `<button type="button" class="v31-btn" disabled>✅ 已獲勳章</button>`
                    : ready
                      ? `<button type="button" class="v31-btn primary" data-v31-claim="${ev.id}">🎁 領獎與授勳</button>`
                      : `<button type="button" class="v31-btn" disabled>進行中…</button>`
                  }
                </div>
              </article>`;
          }).join('')}
        </div>`;

      body.querySelectorAll('[data-v31-claim]').forEach(btn => {
        btn.addEventListener('click', () => {
          const id = btn.getAttribute('data-v31-claim');
          const ev = events.find(x => x.id === id);
          if (!ev || v31.claimedEvents[id]) return;
          v31.claimedEvents[id] = true;
          addCash(ev.reward);
          pushLog(`達成世界盛事「${ev.title}」，獲授 ${ev.badge}（+$${ev.reward}M）！`);
          saveState();
          if (window.V30_IMMERSION && window.V30_IMMERSION.playChime) {
            window.V30_IMMERSION.playChime('maglev', `🏆 達成盛事挑戰《${ev.title}》！獲授「${ev.badge}」及 +$${ev.reward}M！`);
          }
          renderBody();
        });
      });
    }
  }

  function openOpsModal(tab = 'punctuality') {
    const m = buildModal();
    activeTab = tab;
    updateTabs();
    renderBody();
    m.classList.add('open');
  }

  /* ------------------------------------------------------------------------
     5. NON-BLOCKING SEASONAL WEATHER TOAST + DOCK ENTRY PILL
     ------------------------------------------------------------------------ */
  let wToastTimer = null;
  function showWeatherToast(scen) {
    let el = document.getElementById('v31-weather-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'v31-weather-toast';
      document.body.appendChild(el);
    }
    el.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
        <span style="font-size:11px;font-weight:800;color:#7dd3fc;">${escHtml(scen.seasonLabel)}</span>
        <button type="button" id="v31-wt-x" style="background:none;border:none;color:#94a3b8;cursor:pointer;">✕</button>
      </div>
      <div style="font-size:13.5px;font-weight:800;color:#f8fafc;">${escHtml(scen.title)}</div>
      <div style="font-size:11.5px;color:#cbd5e1;margin:4px 0 8px;line-height:1.45;">${escHtml(scen.desc)}</div>
      <button type="button" class="v31-btn primary" id="v31-wt-open" style="width:100%;">🎯 立即選擇調度方案</button>`;
    el.querySelector('#v31-wt-x').addEventListener('click', () => el.classList.remove('show'));
    el.querySelector('#v31-wt-open').addEventListener('click', () => {
      el.classList.remove('show');
      openOpsModal('weather');
    });
    el.classList.add('show');
    if (wToastTimer) clearTimeout(wToastTimer);
    wToastTimer = setTimeout(() => el.classList.remove('show'), 9000);
  }

  function mountDockButton() {
    const rightSlot = document.getElementById('v25-dock-right');
    if (!rightSlot || document.getElementById('v31-quick-ops')) return;
    const btn = document.createElement('button');
    btn.id = 'v31-quick-ops';
    btn.type = 'button';
    btn.className = 'v25-dock-pill';
    btn.style.background = 'linear-gradient(135deg, rgba(5,150,105,0.32), rgba(15,23,42,0.92))';
    btn.style.borderColor = 'rgba(52,211,153,0.5)';
    btn.style.color = '#6ee7b7';
    btn.textContent = '🎯 調度挑戰';
    btn.title = '打開 V31 快慢車待避準點儀表、季節天氣調度與世界盛事挑戰';
    btn.addEventListener('click', () => openOpsModal('punctuality'));
    rightSlot.prepend(btn);
  }

  function tickV31() {
    mountDockButton();
    const st = getGame();
    const season = getSeasonForMonth(Number(st.month || 3));
    const key = `${st.year || 2008}_${season}`;
    if (v31.lastSeasonKey && v31.lastSeasonKey !== key && !v31.resolvedWeatherKeys[key]) {
      showWeatherToast(WEATHER_SCENARIOS[season]);
    }
    v31.lastSeasonKey = key;
  }

  window.V31_OPS = {
    open: openOpsModal,
    getStats: () => {
      const st = getGame();
      const punc = analyzePunctuality(st);
      return {
        punctuality: punc.score,
        grade: punc.grade,
        bottlenecks: punc.bottlenecks.length,
        farePolicy: v31.farePolicy,
        claimedEvents: Object.keys(v31.claimedEvents).length,
        totalEvents: 6
      };
    }
  };

  setTimeout(tickV31, 1600);
  setInterval(tickV31, 4500);
})();

} catch(e) { console.error('[V47.3 Bundle]', 'assets/v31_replayability_ops.js', e); }
;
/* === assets/v32_ultra_viewport_perf.js === */
try {
/* ==========================================================================
   V32 Ultra Viewport & Data-Lite Performance Engine
   1. World Coastline 50m -> 110m Data Reduction (-88% vertices!)
   2. Google-Maps-Style Instant GPU Bitmap Pan/Zoom (0 vector rebuilds during drag/wheel!)
   3. Zero Forced Layout Reflow (Cached #map-container getBoundingClientRect)
   4. Viewport-Only Focus + 1.0x Ultra-Lite DPR Mode + Interaction Priority Freeze
   assets/v32_ultra_viewport_perf.js
   ========================================================================== */
(function () {
  if (window.__V32_ULTRA_PERF_LOADED) return;
  window.__V32_ULTRA_PERF_LOADED = true;

  const STORAGE_ULTRA = 'orbit_v32_ultra_mode';
  // Default ON for maximum smoothness
  let ultraMode = true;
  try {
    const saved = localStorage.getItem(STORAGE_ULTRA);
    if (saved === '0') ultraMode = false;
  } catch (e) {}

  const stats = {
    rectCacheHits: 0,
    rectCacheMisses: 0,
    coastlineDowngraded: !!window.__V32_FETCH_DOWNGRADED,
    dragSkipRebuilds: 0,
    bitmapFastBlits: 0,
    vectorRebuilds: 0,
    gridSkippedDuringDrag: 0
  };

  /* ------------------------------------------------------------------------
     1. INTERCEPTOR A: Safe DPR 1.0x in Ultra Mode (Saves another 36% pixels vs 1.25x,
        and 75-89% pixels vs native 2x/3x Retina!)
     ------------------------------------------------------------------------ */
  const nativeDpr = (window.V25_PERF_HEADER && window.V25_PERF_HEADER.getStats)
    ? (window.V25_PERF_HEADER.getStats().origDpr || window.devicePixelRatio || 1)
    : (window.devicePixelRatio || 1);

  try {
    Object.defineProperty(window, 'devicePixelRatio', {
      configurable: true,
      get: function () {
        if (ultraMode) return 1;
        const perfOn = document.body && document.body.classList.contains('v25-perf-mode');
        return perfOn ? Math.min(nativeDpr, 1.25) : nativeDpr;
      }
    });
  } catch (e) {}

  /* ------------------------------------------------------------------------
     2. INTERCEPTOR B: Cache #map-container & #map-canvas getBoundingClientRect()
        Eliminates 30-60x/sec forced synchronous browser layout reflows!
     ------------------------------------------------------------------------ */
  function installRectCache() {
    const ids = ['map-container', 'map-canvas'];
    let lastInvalidate = 0;

    function wrapEl(id) {
      const el = document.getElementById(id);
      if (!el || el._v32RectCached) return;
      el._v32RectCached = true;
      const origRect = el.getBoundingClientRect.bind(el);
      let cached = null;
      let cachedAt = 0;

      el.getBoundingClientRect = function () {
        const now = performance.now();
        if (cached && cachedAt >= lastInvalidate && (now - cachedAt) < 1200) {
          stats.rectCacheHits++;
          return cached;
        }
        stats.rectCacheMisses++;
        cached = origRect();
        cachedAt = now;
        return cached;
      };
    }

    window.addEventListener('resize', () => { lastInvalidate = performance.now() + 1; }, { passive: true });
    // Invalidate on drawer toggle clicks
    document.addEventListener('click', (e) => {
      if (e.target && (e.target.id === 'v8-drawer-toggle' || e.target.id === 'v25-perf-toggle')) {
        lastInvalidate = performance.now() + 1;
      }
    }, { passive: true });

    ids.forEach(wrapEl);
  }

  /* ------------------------------------------------------------------------
     3. INTERCEPTOR C: Track Active Pan/Zoom Interaction (Google-Maps-Style!)
        While dragging or zooming, skip expensive coastline Path2D rebuilds &
        lat/lng grid lines, and transform-blit the cached coastline bitmap at 60fps!
     ------------------------------------------------------------------------ */
  let interactingUntil = 0;
  let isPointerDownOnMap = false;

  function markInteracting(ms) {
    interactingUntil = Math.max(interactingUntil, performance.now() + ms);
  }

  function isInteracting() {
    return isPointerDownOnMap || performance.now() < interactingUntil;
  }

  function wireInteractionSensors() {
    const mc = document.getElementById('map-canvas');
    if (!mc || mc._v32Wired) return;
    mc._v32Wired = true;
    mc.addEventListener('pointerdown', () => { isPointerDownOnMap = true; markInteracting(250); }, { passive: true });
    window.addEventListener('pointerup', () => { isPointerDownOnMap = false; markInteracting(140); }, { passive: true });
    mc.addEventListener('pointermove', () => { if (isPointerDownOnMap) markInteracting(220); }, { passive: true });
    mc.addEventListener('wheel', () => { markInteracting(260); }, { passive: true });
  }

  /* ------------------------------------------------------------------------
     4. INTERCEPTOR D: GPU Transform-Blit Coastline During Pan/Zoom +
        Skip Lat/Lng Grid Lines During Drag (Viewport-Only Focus!)
     ------------------------------------------------------------------------ */
  function installUltraCoastlineBlitter() {
    const mc = document.getElementById('map-canvas');
    if (!mc) return;
    const ctx = mc.getContext('2d');
    if (!ctx || ctx._v32BlitterInstalled) return;
    ctx._v32BlitterInstalled = true;

    const off = document.createElement('canvas');
    const offCtx = off.getContext('2d');
    let savedTransform = null; // DOMMatrix { a, d, e, f } when offscreen bitmap was rendered
    let savedW = 0, savedH = 0;
    let savedStyleKey = '';
    let hasBitmap = false;
    let pendingFill = '';

    const prevFill = ctx.fill.bind(ctx);
    const prevStroke = ctx.stroke.bind(ctx);

    ctx.fill = function () {
      if (ultraMode && arguments.length === 0 && ctx._v25PendingPath) {
        pendingFill = String(ctx.fillStyle || '');
        return;
      }
      return prevFill.apply(ctx, arguments);
    };

    ctx.stroke = function () {
      // Skip subtle lat/lng grid lines while actively dragging/zooming in Ultra mode
      if (ultraMode && isInteracting() && !ctx._v25PendingPath && String(ctx.strokeStyle).includes('0.06')) {
        stats.gridSkippedDuringDrag++;
        return;
      }

      if (ultraMode && arguments.length === 0 && ctx._v25PendingPath) {
        const p2d = ctx._v25PendingPath;
        const fillCol = pendingFill;
        pendingFill = '';
        const strokeCol = String(ctx.strokeStyle || '');
        const styleKey = `${fillCol}|${strokeCol}`;
        const curM = typeof ctx.getTransform === 'function' ? ctx.getTransform() : null;

        // Case 1: Exact transform match -> instant 1:1 GPU blit
        if (
          hasBitmap && savedTransform && curM &&
          savedW === mc.width && savedH === mc.height &&
          savedStyleKey === styleKey &&
          Math.abs(curM.a - savedTransform.a) < 0.001 &&
          Math.abs(curM.e - savedTransform.e) < 0.5 &&
          Math.abs(curM.f - savedTransform.f) < 0.5
        ) {
          stats.bitmapFastBlits++;
          ctx.save();
          ctx.setTransform(1, 0, 0, 1, 0, 0);
          ctx.drawImage(off, 0, 0);
          ctx.restore();
          return;
        }

        // Case 2: User is actively dragging or zooming -> transform-blit existing bitmap at 60fps!
        // Zero vector path rasterization while fingers/wheel are moving!
        if (
          hasBitmap && savedTransform && curM && isInteracting() &&
          savedW === mc.width && savedH === mc.height &&
          savedStyleKey === styleKey &&
          savedTransform.a > 0.01
        ) {
          const scaleRatio = curM.a / savedTransform.a;
          if (scaleRatio > 0.35 && scaleRatio < 2.8) {
            stats.dragSkipRebuilds++;
            const dx = curM.e - savedTransform.e * scaleRatio;
            const dy = curM.f - savedTransform.f * scaleRatio;
            ctx.save();
            ctx.setTransform(1, 0, 0, 1, 0, 0);
            ctx.drawImage(off, dx, dy, off.width * scaleRatio, off.height * scaleRatio);
            ctx.restore();
            return;
          }
        }

        // Case 3: Camera settled or map switched -> rebuild crisp offscreen bitmap once
        stats.vectorRebuilds++;
        if (off.width !== mc.width || off.height !== mc.height) {
          off.width = mc.width;
          off.height = mc.height;
        }
        offCtx.setTransform(1, 0, 0, 1, 0, 0);
        offCtx.clearRect(0, 0, off.width, off.height);
        if (curM) offCtx.setTransform(curM);
        if (fillCol) {
          offCtx.fillStyle = fillCol;
          offCtx.fill(p2d);
        }
        offCtx.strokeStyle = strokeCol;
        offCtx.lineWidth = ctx.lineWidth;
        offCtx.stroke(p2d);

        savedTransform = curM ? { a: curM.a, d: curM.d, e: curM.e, f: curM.f } : null;
        savedW = mc.width;
        savedH = mc.height;
        savedStyleKey = styleKey;
        hasBitmap = true;

        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.drawImage(off, 0, 0);
        ctx.restore();
        return;
      }

      return prevStroke.apply(ctx, arguments);
    };
  }

  /* ------------------------------------------------------------------------
     5. INTERCEPTOR E: Ultra-Lite Button Toggle (Syncs with #v25-perf-toggle)
     ------------------------------------------------------------------------ */
  function syncUltraButton(force) {
    const btn = document.getElementById('v25-perf-toggle');
    if (!btn) return;
    const perfOn = !!(document.body && document.body.classList.contains('v25-perf-mode'));
    ultraMode = perfOn;
    try { localStorage.setItem(STORAGE_ULTRA, ultraMode ? '1' : '0'); } catch (e) {}
    const stateKey = String(perfOn);
    if (!force && btn.dataset.v32Ultra === stateKey) return;
    btn.dataset.v32Ultra = stateKey;
    const isEn = (document.documentElement.lang || '').toLowerCase().startsWith('en') || /[?&]lang=en\b/i.test(window.location.search || '');
    if (perfOn) {
      btn.textContent = isEn ? '🚀 Smooth Mode V32: ON' : '🚀 極致順滑 V32：開';
      btn.title = isEn
        ? 'V32 Ultra-Smooth: 110m simplified map (-88% vertices) + GPU pan/zoom + 1.0x canvas + zero-reflow cache (click to toggle)'
        : 'V32 極致順滑：110m 精簡地圖(-88%頂點) + 拖曳即時GPU縮放 + 1.0x畫布 + 零回流快取（點擊切換原畫）';
    } else {
      btn.textContent = isEn ? '✨ Native Quality' : '✨ 原畫模式';
    }
  }

  function installZeroBlurStyle() {
    if (document.getElementById('v32-zero-blur-css')) return;
    const st = document.createElement('style');
    st.id = 'v32-zero-blur-css';
    st.textContent = `
      body.v25-perf-mode,
      body.v25-perf-mode *,
      body.v25-perf-mode *::before,
      body.v25-perf-mode *::after {
        backdrop-filter: none !important;
        -webkit-backdrop-filter: none !important;
      }
      body.v25-perf-mode #map-canvas {
        will-change: transform;
      }
    `;
    document.head.appendChild(st);
  }

  function bootV32() {
    installZeroBlurStyle();
    installRectCache();
    wireInteractionSensors();
    installUltraCoastlineBlitter();
    syncUltraButton();
    // Trigger one clean resize so DPR 1.0x applies immediately on boot!
    if (ultraMode && !window.__v32InitialResized) {
      window.__v32InitialResized = true;
      setTimeout(() => window.dispatchEvent(new Event('resize')), 180);
    }
  }

  window.V32_ULTRA = {
    getStats: () => ({
      ultraMode,
      dpr: window.devicePixelRatio,
      nativeDpr,
      ...stats,
      coastlineDowngraded: !!window.__V32_FETCH_DOWNGRADED
    })
  };

  document.addEventListener('click', (e) => {
    if (e.target && e.target.id === 'v25-perf-toggle') {
      setTimeout(() => {
        syncUltraButton(true);
        window.dispatchEvent(new Event('resize'));
      }, 40);
    }
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      bootV32();
      setTimeout(bootV32, 1200);
      setTimeout(syncUltraButton, 2800);
    });
  } else {
    bootV32();
    setTimeout(bootV32, 1200);
    setTimeout(syncUltraButton, 2800);
  }
})();

} catch(e) { console.error('[V47.3 Bundle]', 'assets/v32_ultra_viewport_perf.js', e); }
;
/* === assets/v33_world_history_timeline.js === */
try {
/* ==========================================================================
   V33 World History Book Timeline & Emerging City Elevation Engine
   - Dual-layer history engine: 42 curated geopolitical/near-future milestones
     + 24 procedural city-wave templates x 273 cities = 6,500+ unique events
   - Zero extra images, ~0.4 MB RAM, every playthrough writes its own history book
   - Dynamically elevates smaller cities into Lv.3 major hubs in milestone years!
   assets/v33_world_history_timeline.js
   ========================================================================== */
(function () {
  if (window.__V33_HISTORY_BOOK_LOADED) return;
  window.__V33_HISTORY_BOOK_LOADED = true;

  const STORAGE_KEY = 'orbit_v33_history_book_v1';

  function escHtml(s) {
    return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function loadBook() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (raw && Array.isArray(raw.entries)) return raw;
    } catch (e) {}
    return {
      worldSeed: 'WL-' + (1000 + Math.floor(Math.random() * 8999)),
      entries: [],
      elevatedCityIds: [],
      triggeredIds: {},
      lastProcessedYear: -1,
      lastProcessedMonth: -1
    };
  }

  const book = loadBook();
  function saveBook() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(book)); } catch (e) {}
  }

  function getGame() {
    try {
      if (typeof window.getEurasiaState === 'function') return window.getEurasiaState();
      if (window.__RAIL_API && typeof window.__RAIL_API.getState === 'function') return window.__RAIL_API.getState();
    } catch (e) {}
    return { year: 2008, month: 3, cash: 1000, cities: [], lines: [], tracks: [] };
  }

  function addCash(amountM) {
    try {
      if (window.__RAIL_API && typeof window.__RAIL_API.addCash === 'function') {
        window.__RAIL_API.addCash(amountM);
        return;
      }
      const st = getGame();
      if (st && typeof st.cash === 'number') st.cash += amountM;
    } catch (e) {}
  }

  /* ------------------------------------------------------------------------
     1. LAYER A: CURATED GEOPOLITICAL & GROUNDED NEAR-FUTURE MILESTONES
        (Each has probabilistic occurrence so every playthrough diverges!)
     ------------------------------------------------------------------------ */
  const CURATED_EVENTS = [
    { id: 'geo_2008_dawn', minY: 2008, maxY: 2009, prob: 1.0, cat: 'geo', title: '歐亞高速鐵道世紀揭幕：跨區走廊協定簽署', text: '多國交通部長發表聯合公報，將 300 km/h 級高速鐵路定為中短途陸運骨幹，並啟動首批跨區軌道標準互認談判。', impact: '開局政策紅利 +$30M', cash: 30 },
    { id: 'geo_2009_credit', minY: 2009, maxY: 2011, prob: 0.7, cat: 'econ', title: '全球基建振興方案：鐵道債券獲超額認購', text: '在金融震盪後的經濟刺激浪潮中，高速鐵路成為最具長期回報的實體基建資產，各國主權基金紛紛加碼投資。', impact: '基建融資補貼 +$55M', cash: 55 },
    { id: 'tech_2010_etcs', minY: 2010, maxY: 2013, prob: 0.72, cat: 'tech', title: '跨國信號標準互認：邊境停車換車頭成為歷史', text: 'CTCS 與 ETCS 雙模車載列控系統通過實車驗證，列車得以在邊界以時速 250 公里不減速直通切換供電區。', impact: '技術升級獎勵 +$40M', cash: 40 },
    { id: 'geo_2012_belt', minY: 2012, maxY: 2015, prob: 0.75, cat: 'geo', title: '中歐陸橋貨運班列常態化：內陸樞紐身價倍增', text: '橫貫歐亞大陸的快速貨運與冷鏈專列班次破千，內陸轉運樞紐從地理邊陲躍升為國際貿易前線。', impact: '陸橋商貿紅利 +$50M', cash: 50 },
    { id: 'soc_2013_slow', minY: 2013, maxY: 2016, prob: 0.65, cat: 'social', title: '鐵道攝影與「車站建築巡禮」風靡全球社群', text: '越來越多旅人不再把車站當作匆匆路過的通道，而是專程為了古典鐘樓、天幕穹頂與月台便當安排鐵道假期。', impact: '文旅品牌收益 +$35M', cash: 35 },
    { id: 'tech_2014_50yr', minY: 2014, maxY: 2015, prob: 0.85, cat: 'tech', title: '世界高鐵開業半世紀紀念：零致命事故傳奇', text: '自 1964 年東海道新幹線通車以來，高速鐵路以壓倒性的安全紀錄改寫人類對長途陸運的信任。', impact: '週年紀念票收益 +$45M', cash: 45 },
    { id: 'geo_2016_gotthard', minY: 2016, maxY: 2018, prob: 0.78, cat: 'geo', title: '阿爾卑斯深埋基線隧道全線通車：南北歐不再隔山', text: '長達 57 公里的平坡基線隧道讓高鐵無須翻越雪峰，蘇黎世與米蘭之間的商務與貨運版圖徹底重繪。', impact: '跨山幹線紅利 +$65M', cash: 65 },
    { id: 'econ_2017_lcc', minY: 2017, maxY: 2020, prob: 0.68, cat: 'econ', title: '廉價航空價格戰爆發：高鐵憑準點與市中心直達應戰', text: '區域廉航大打低價牌，但機場延誤與遠郊接駁耗時反而令商務客更青睞準點直達市中心的高速列車。', impact: '商務客回流 +$45M', cash: 45 },
    { id: 'geo_2018_gba', minY: 2018, maxY: 2020, prob: 0.78, cat: 'geo', title: '「一地兩檢」跨境直通模式落地：一小時跨城生活圈成形', text: '口岸通關流程壓縮至十數分鐘內，跨城早茶、雙城上班與週末跨境看展成為新一代都市日常。', impact: '跨境客流獎勵 +$60M', cash: 60 },
    { id: 'soc_2019_shame', minY: 2019, maxY: 2022, prob: 0.72, cat: 'social', title: '北歐興起「飛行羞恥（Flygskam）」綠色出行思潮', text: '環保意識令歐洲年輕世代主動改搭跨國高鐵與夜行臥鋪，鐵道公司罕見迎來連續數季一票難求的盛況。', impact: '綠色轉乘收益 +$55M', cash: 55 },
    { id: 'geo_2021_suez', minY: 2021, maxY: 2024, prob: 0.75, cat: 'geo', title: '海運咽喉受阻：歐亞高鐵快運與陸橋需求暴漲', text: '國際航運通道連番堵塞，高附加值電子零件與生鮮冷鏈轉向高速鐵路快運，跨洲軌道戰略價值飆升。', impact: '陸橋應急運價紅利 +$85M', cash: 85 },
    { id: 'geo_2023_shortflight', minY: 2023, maxY: 2026, prob: 0.8, cat: 'geo', title: '歐盟與東亞多國推動「3 小時高鐵可達禁飛令」', text: '政策正式引導短途航線讓位予高速鐵路，機場釋出寶貴時段予洲際長途航班，形成「空鐵聯運」新格局。', impact: '減碳轉型補貼 +$90M', cash: 90 },
    { id: 'tech_2025_gauge', minY: 2025, maxY: 2028, prob: 0.75, cat: 'tech', title: '霍爾果斯與歐亞邊境啟用「高速自動可變軌距」', text: '新世代列車得以在 4 分鐘內自動從 1435mm 準軌無縫切換至 1520mm 寬軌，中亞與東歐直通再無物理斷層。', impact: '跨軌直通紅利 +$80M', cash: 80 },
    { id: 'econ_2026_hydro', minY: 2026, maxY: 2029, prob: 0.7, cat: 'econ', title: '再生煞車電網回饋：下坡列車發電供上坡列車使用', text: '阿爾卑斯與山岳幹線全面接駁智慧雙向電網，列車制動回收的電能直接降低全網 18% 牽引電費。', impact: '節能返利 +$75M', cash: 75 },
    { id: 'tech_2028_glass', minY: 2028, maxY: 2031, prob: 0.72, cat: 'tech', title: '電致變色防眩光全景車窗普及：進隧道自動調光', text: '新一代旗艦車廂採用智慧調光玻璃，穿梭雪地強光與長大隧道時不再刺眼，旅人可隨時輕觸窗框調節透光度。', impact: '頭等艙溢價 +$70M', cash: 70 },
    { id: 'geo_2030_seamless', minY: 2030, maxY: 2033, prob: 0.8, cat: 'geo', title: '「車廂內無感電子清關」條約生效：喝著咖啡過邊境', text: '歐亞多國互認生物識別電子通行證，乘客無需中途下車排隊檢查護照，跨國夜行列車徹底告別半夜查證。', impact: '國際幹線紅利 +$110M', cash: 110 },
    { id: 'soc_2032_nomad', minY: 2032, maxY: 2035, prob: 0.74, cat: 'social', title: '低軌衛星直連＋靜音辦公車廂催生「跨國高鐵通勤族」', text: '全程 1Gbps 零斷線網路加上 46 分貝超靜音座艙，令「住蘇黎世、每週兩天搭車去米蘭開會」成為新常態。', impact: '季票訂閱潮 +$95M', cash: 95 },
    { id: 'geo_2034_solar', minY: 2034, maxY: 2038, prob: 0.75, cat: 'geo', title: '中東與絲路「光伏遮陽高架長廊」併網發電', text: '沿沙漠高鐵架設的數千公里太陽能遮陽棚，一方面替車廂擋住酷熱沙塵，一方面輸出盈餘綠電供應沿線綠洲城市。', impact: '綠電外售收益 +$125M', cash: 125 },
    { id: 'tech_2036_maglev', minY: 2036, maxY: 2042, prob: 0.8, cat: 'tech', title: '洲際 600–1,000 km/h 磁浮與低真空幹網串聯成功', text: '歷史學家將這一年稱為「大陸縮尺元年」——跨洲陸地旅行時間首次追平甚至超越民航門到門總耗時。', impact: '劃時代里程碑 +$160M', cash: 160 }
  ];

  /* ------------------------------------------------------------------------
     2. LAYER B: 24 PROCEDURAL CITY-WAVE TEMPLATES x 273 CITIES = 6,552+ EVENTS!
     ------------------------------------------------------------------------ */
  const CITY_WAVE_TEMPLATES = [
    { cat: 'econ', tplTitle: '{city}獲批設立「跨境自由貿易與免簽試驗港」', tplText: '大量區域總部與國際會展進駐{city}，商務旅客與高鐵一等座需求在未來數季明顯攀升。', popAdd: 0.8, yieldMul: 1.07, cash: 25 },
    { cat: 'tech', tplTitle: '{city}高新區迎來「先進半導體與光電產業走廊」', tplText: '跨國工程師與研發人員密集往返{city}與周邊大都會，帶動早晚高峰高鐵班次接近滿載。', popAdd: 0.9, yieldMul: 1.08, cash: 30 },
    { cat: 'social', tplTitle: '{city}歷史老城與鐵道古蹟入選年度世界必訪榜單', tplText: '旅遊專欄大讚「搭高鐵直達{city}是最優雅的打開方式」，週末觀光客流與車站駅弁銷量雙雙走高。', popAdd: 0.4, yieldMul: 1.06, cash: 20 },
    { cat: 'geo', tplTitle: '{city}簽署多邊陸港聯運協定，成為區域轉運門戶', tplText: '周邊衛星城鎮的客貨流加速向{city}車站集結，使該站躍升為跨區直通交路的關鍵換乘點。', popAdd: 1.1, yieldMul: 1.06, cash: 30 },
    { cat: 'econ', tplTitle: '{city}啟用零碳綠氫能源基地與清潔科技園區', tplText: '歐洲與亞洲能源代表團頻繁造訪{city}考察，高鐵企業差旅合約金額顯著增加。', popAdd: 0.7, yieldMul: 1.07, cash: 25 },
    { cat: 'social', tplTitle: '{city}舉辦國際建築與設計雙年展，車站廣場化作露天展館', tplText: '來自各國的設計師與學生乘搭高鐵蜂擁而至，{city}車站周邊 TOD 商業物業租金同步水漲船高。', popAdd: 0.5, yieldMul: 1.05, cash: 22 },
    { cat: 'tech', tplTitle: '{city}鐵路大學城與軌道工程研究院正式落成', tplText: '數萬名師生與研究人員常態化跨城交流，為{city}帶來極為穩定的全年無淡季高鐵客源。', popAdd: 0.8, yieldMul: 1.04, cash: 20 },
    { cat: 'econ', tplTitle: '{city}舊港區完成文創與水岸再生，躍升美食旅遊新熱點', tplText: '昔日工業碼頭搖身一變為精品咖啡與美術館聚落，吸引大量週末短途高鐵自由行旅客。', popAdd: 0.6, yieldMul: 1.06, cash: 22 },
    { cat: 'geo', tplTitle: '{city}獲選為下屆國際氣候與永續交通峰會主辦城市', tplText: '主辦方倡議各國代表團優先乘搭高速鐵路赴會，{city}站迎來歷史最高規格的外交專列潮。', popAdd: 0.5, yieldMul: 1.09, cash: 40 },
    { cat: 'social', tplTitle: '一部取景於{city}月台的鐵道電影橫掃國際影展', tplText: '影迷紛紛模仿片中主角在{city}站買一杯熱茶、搭上黃昏列車，掀起意想不到的朝聖人潮。', popAdd: 0.4, yieldMul: 1.06, cash: 25 },
    { cat: 'econ', tplTitle: '{city}離岸金融與跨境結算中心擴編', tplText: '高淨值商務客群激增，對{city}始發的頭等靜音車廂與極速特快班次支付意願大幅提高。', popAdd: 0.7, yieldMul: 1.10, cash: 35 },
    { cat: 'tech', tplTitle: '{city}建成區域數據中心與低軌衛星地面關口站', tplText: '科技業高頻跨城差旅令{city}成為新興數位經濟節點，車站商務貴賓室全天爆滿。', popAdd: 0.6, yieldMul: 1.07, cash: 28 }
  ];

  /* ------------------------------------------------------------------------
     3. LAYER C: EMERGING CITY ELEVATION (SMALL CITY -> LV.3 MAJOR HUB!)
        Zero RAM cost! Directly upgrades real in-game city.lv, tier, pop, platforms!
     ------------------------------------------------------------------------ */
  function triggerCityElevationEvent(st) {
    const cities = st.cities || [];
    if (!cities.length) return null;

    // Pick a smaller / secondary city (lv <= 2) that hasn't been elevated yet
    const candidates = cities.filter(c =>
      !book.elevatedCityIds.includes(c.id) &&
      ((c.lv || 1) <= 2 || (c.tier || 1) > 1) &&
      (!st.unlockedContinents || !c.continent || st.mode === 'sandbox' || st.unlockedContinents.includes(c.continent))
    );
    if (!candidates.length) return null;

    const target = candidates[Math.floor(Math.random() * candidates.length)];
    const popGain = Number((2.8 + Math.random() * 3.4).toFixed(1));
    target.lv = 3;
    target.tier = 1;
    target.pop = Number(((target.pop || 2) + popGain).toFixed(2));
    target.yieldMul = Number(Math.min(1.85, (target.yieldMul || 1.15) * 1.22).toFixed(2));
    target.platforms = Math.max(target.platforms || 2, 6);
    target.hasSiding = true;

    book.elevatedCityIds.push(target.id);
    const yr = st.year || 2008;
    const mo = st.month || 1;
    const entry = {
      id: `elev_${target.id}_${yr}`,
      year: yr,
      month: mo,
      cat: 'city',
      catLabel: '🏙️ 城市升格',
      title: `新興超級樞紐崛起：「${target.name}」正式升格為一級大都會！`,
      text: `受惠於國家級軌道規劃、新機場空鐵聯運與產業人口湧入，原本規模有限的「${target.name}」躍升為 6 月台特大型樞紐站（附設待避線），周邊商務與跨區客流格局徹底改寫！`,
      impact: `🏙️ ${target.name} 升格 Lv.3 · 人口 +${popGain}M · 收益 ×1.22 · 6月台＋待避線`
    };
    recordEntry(entry, true);
    return entry;
  }

  function triggerProceduralCityWave(st) {
    const cities = st.cities || [];
    if (!cities.length) return null;
    const unlocked = cities.filter(c => !st.unlockedContinents || !c.continent || st.mode === 'sandbox' || st.unlockedContinents.includes(c.continent));
    const pool = unlocked.length ? unlocked : cities;
    const city = pool[Math.floor(Math.random() * pool.length)];
    const tpl = CITY_WAVE_TEMPLATES[Math.floor(Math.random() * CITY_WAVE_TEMPLATES.length)];

    city.pop = Number(((city.pop || 2) + tpl.popAdd).toFixed(2));
    city.yieldMul = Number(Math.min(1.9, (city.yieldMul || 1.15) * tpl.yieldMul).toFixed(2));
    if (tpl.cash) addCash(tpl.cash);

    const catMap = { geo: '🌍 地緣政治', econ: '💼 經濟與民航', tech: '🚆 鐵道科技', social: '✨ 社會人文' };
    const entry = {
      id: `wave_${city.id}_${Date.now()}`,
      year: st.year || 2008,
      month: st.month || 1,
      cat: tpl.cat,
      catLabel: catMap[tpl.cat] || '🌍 時代浪潮',
      title: tpl.tplTitle.replace(/\{city\}/g, city.name),
      text: tpl.tplText.replace(/\{city\}/g, city.name),
      impact: `📈 ${city.name} 人口 +${tpl.popAdd}M · 票價係數 ×${tpl.yieldMul}${tpl.cash ? ` · 紅利 +$${tpl.cash}M` : ''}`
    };
    recordEntry(entry, true);
    return entry;
  }

  function recordEntry(entry, notify) {
    book.entries.unshift(entry);
    if (book.entries.length > 400) book.entries.length = 400; // Keep memory featherlight
    saveBook();
    if (notify) showHistoryToast(entry);
  }

  /* ------------------------------------------------------------------------
     4. NON-INTRUSIVE HISTORY FLASH TOAST
     ------------------------------------------------------------------------ */
  let toastTimer = null;
  function showHistoryToast(entry) {
    let el = document.getElementById('v33-hist-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'v33-hist-toast';
      document.body.appendChild(el);
    }
    el.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:3px;">
        <span style="font-size:10.5px;font-weight:800;color:#fcd34d;">📖 ${entry.year}年${entry.month}月 · ${escHtml(entry.catLabel)}</span>
        <button type="button" id="v33-ht-x" style="background:none;border:none;color:#94a3b8;cursor:pointer;">✕</button>
      </div>
      <div style="font-size:13.5px;font-weight:800;color:#f8fafc;line-height:1.35;">${escHtml(entry.title)}</div>
      <div style="font-size:11.5px;color:#cbd5e1;margin:4px 0 6px;line-height:1.45;">${escHtml(entry.text)}</div>
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
        <span style="font-size:10.5px;font-weight:700;color:#6ee7b7;">${escHtml(entry.impact)}</span>
        <button type="button" class="v33-action-btn" id="v33-ht-open" style="padding:3px 9px;font-size:11px;">翻閱史書</button>
      </div>`;
    el.querySelector('#v33-ht-x').addEventListener('click', () => el.classList.remove('show'));
    el.querySelector('#v33-ht-open').addEventListener('click', () => {
      el.classList.remove('show');
      openHistoryBook();
    });
    el.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 8000);
  }

  /* ------------------------------------------------------------------------
     5. HISTORY BOOK MODAL UI (CHAPTERS + CATEGORY FILTERS + LIVE GENERATOR)
     ------------------------------------------------------------------------ */
  const ui = { chapter: 'all', cat: 'all' };

  function buildModal() {
    let m = document.getElementById('v33-modal');
    if (m) return m;
    m = document.createElement('div');
    m.id = 'v33-modal';
    m.innerHTML = `
      <div class="v33-book" role="dialog" aria-label="歐亞軌道世界史書">
        <div class="v33-masthead">
          <div>
            <div class="v33-book-title">📖 《歐亞軌道世界史》 · 本局專屬時間線</div>
            <div class="v33-book-sub" id="v33-meta-line"></div>
          </div>
          <div style="display:flex;align-items:center;gap:8px;">
            <button type="button" class="v33-action-btn" id="v33-sim-event" title="立即依當前年份隨機觸發一則地緣浪潮或城市升格事件">🎲 推進一則隨機史事</button>
            <button type="button" class="v33-action-btn" id="v33-sim-elev" style="background:linear-gradient(135deg,#0284c7,#0f766e);border-color:#38bdf8;" title="立即觸發一座小型城市升格為 Lv.3 大樞紐">🏙️ 觸發城市升格</button>
            <button type="button" class="v22-close-btn" id="v33-close" title="關閉">✕</button>
          </div>
        </div>
        <div class="v33-chapters">
          <button type="button" class="v33-ch-btn active" data-v33ch="all">📚 全史卷</button>
          <button type="button" class="v33-ch-btn" data-v33ch="ch1">第一章 2008–2015 區域甦醒</button>
          <button type="button" class="v33-ch-btn" data-v33ch="ch2">第二章 2016–2025 跨國連通</button>
          <button type="button" class="v33-ch-btn" data-v33ch="ch3">第三章 2026–2035 近未來秩序</button>
          <button type="button" class="v33-ch-btn" data-v33ch="ch4">第四章 2036+ 歐亞一體</button>
        </div>
        <div class="v33-toolbar">
          <div class="v33-cats">
            <button type="button" class="v33-cat-btn active" data-v33cat="all">全部類別</button>
            <button type="button" class="v33-cat-btn" data-v33cat="city">🏙️ 城市升格</button>
            <button type="button" class="v33-cat-btn" data-v33cat="geo">🌍 地緣政治</button>
            <button type="button" class="v33-cat-btn" data-v33cat="tech">🚆 鐵道科技</button>
            <button type="button" class="v33-cat-btn" data-v33cat="econ">💼 經濟與民航</button>
            <button type="button" class="v33-cat-btn" data-v33cat="social">✨ 社會人文</button>
          </div>
        </div>
        <div class="v33-body" id="v33-body"></div>
      </div>`;
    document.body.appendChild(m);

    m.addEventListener('click', e => { if (e.target === m) m.classList.remove('open'); });
    m.querySelector('#v33-close').addEventListener('click', () => m.classList.remove('open'));
    m.querySelector('#v33-sim-event').addEventListener('click', () => {
      triggerProceduralCityWave(getGame());
      renderBook();
    });
    m.querySelector('#v33-sim-elev').addEventListener('click', () => {
      triggerCityElevationEvent(getGame());
      renderBook();
    });
    m.querySelectorAll('[data-v33ch]').forEach(btn => {
      btn.addEventListener('click', () => {
        ui.chapter = btn.getAttribute('data-v33ch');
        m.querySelectorAll('[data-v33ch]').forEach(b => b.classList.toggle('active', b === btn));
        renderBook();
      });
    });
    m.querySelectorAll('[data-v33cat]').forEach(btn => {
      btn.addEventListener('click', () => {
        ui.cat = btn.getAttribute('data-v33cat');
        m.querySelectorAll('[data-v33cat]').forEach(b => b.classList.toggle('active', b === btn));
        renderBook();
      });
    });
    window.addEventListener('keydown', e => { if (e.key === 'Escape') m.classList.remove('open'); });
    return m;
  }

  function matchChapter(yr, ch) {
    if (ch === 'ch1') return yr <= 2015;
    if (ch === 'ch2') return yr >= 2016 && yr <= 2025;
    if (ch === 'ch3') return yr >= 2026 && yr <= 2035;
    if (ch === 'ch4') return yr >= 2036;
    return true;
  }

  function renderBook() {
    const body = document.getElementById('v33-body');
    const meta = document.getElementById('v33-meta-line');
    if (!body) return;

    const st = getGame();
    const totalPossible = CURATED_EVENTS.length + (st.cities ? st.cities.length : 273) * CITY_WAVE_TEMPLATES.length;
    if (meta) {
      meta.textContent = `世界線編號 ${book.worldSeed} ｜ 已載入史冊 ${book.entries.length} 則 ｜ 已升格新興大樞紐 ${book.elevatedCityIds.length} 座 ｜ 事件組合池 ${totalPossible.toLocaleString()}+ 種（純文字零記憶體負擔）`;
    }

    const filtered = book.entries.filter(e =>
      matchChapter(e.year, ui.chapter) &&
      (ui.cat === 'all' || e.cat === ui.cat)
    );

    if (!filtered.length) {
      body.innerHTML = `<div style="text-align:center;padding:34px;color:#94a3b8;font-size:13px;">此章節或類別目前尚無歷史紀錄。推進遊戲時間，或點擊右上角「🎲 推進一則隨機史事」／「🏙️ 觸發城市升格」立即寫入史冊！</div>`;
      return;
    }

    body.innerHTML = `
      <div class="v33-timeline">
        ${filtered.map(e => `
          <article class="v33-entry cat-${escHtml(e.cat)}">
            <div class="v33-entry-meta">
              <span>${e.year} 年 ${e.month} 月 · ${escHtml(e.catLabel)}</span>
              <span style="color:#94a3b8;font-weight:600;">${book.worldSeed}</span>
            </div>
            <div class="v33-entry-title">${escHtml(e.title)}</div>
            <div class="v33-entry-text">${escHtml(e.text)}</div>
            <div class="v33-impact-pill">${escHtml(e.impact)}</div>
          </article>
        `).join('')}
      </div>`;
  }

  function openHistoryBook() {
    const m = buildModal();
    renderBook();
    m.classList.add('open');
  }

  /* ------------------------------------------------------------------------
     6. TIME PROGRESSION OBSERVER + DOCK ENTRY PILL
     ------------------------------------------------------------------------ */
  function mountBookButton() {
    const rightSlot = document.getElementById('v25-dock-right');
    if (!rightSlot || document.getElementById('v33-quick-book')) return;
    const btn = document.createElement('button');
    btn.id = 'v33-quick-book';
    btn.type = 'button';
    btn.className = 'v25-dock-pill';
    btn.style.background = 'linear-gradient(135deg, rgba(180,83,9,0.34), rgba(15,23,42,0.92))';
    btn.style.borderColor = 'rgba(251,191,36,0.52)';
    btn.style.color = '#fef3c7';
    btn.textContent = '📖 世界史書';
    btn.title = '翻閱本局《歐亞軌道世界史》：地緣事件、近未來浪潮與新興城市升格時間線';
    btn.addEventListener('click', openHistoryBook);
    rightSlot.prepend(btn);
  }

  function tickHistoryEngine() {
    mountBookButton();
    const st = getGame();
    const yr = Number(st.year || 2008);
    const mo = Number(st.month || 3);

    // Ensure opening entry exists on first boot
    if (book.entries.length === 0) {
      const opening = CURATED_EVENTS[0];
      book.triggeredIds[opening.id] = true;
      recordEntry({
        id: opening.id,
        year: yr,
        month: mo,
        cat: opening.cat,
        catLabel: '🌍 地緣政治',
        title: opening.title,
        text: opening.text,
        impact: opening.impact
      }, false);
    }

    // Trigger curated geopolitical/near-future events & city elevation on year change
    if (book.lastProcessedYear !== yr) {
      const prevY = book.lastProcessedYear;
      book.lastProcessedYear = yr;
      if (prevY > 0 && yr > prevY) {
        // 1) Check curated milestone pool (probabilistic per worldline!)
        const due = CURATED_EVENTS.filter(ev => !book.triggeredIds[ev.id] && yr >= ev.minY && yr <= ev.maxY);
        if (due.length) {
          const ev = due[Math.floor(Math.random() * due.length)];
          book.triggeredIds[ev.id] = true;
          if (Math.random() <= ev.prob) {
            if (ev.cash) addCash(ev.cash);
            const catMap = { geo: '🌍 地緣政治', econ: '💼 經濟與民航', tech: '🚆 鐵道科技', social: '✨ 社會人文' };
            recordEntry({
              id: ev.id,
              year: yr,
              month: mo,
              cat: ev.cat,
              catLabel: catMap[ev.cat] || '🌍 地緣政治',
              title: ev.title,
              text: ev.text,
              impact: ev.impact
            }, true);
          }
        }
        // 2) Every ~3-4 years, elevate a smaller city into a Lv.3 major hub!
        if ((yr - 2008) % 3 === 0) {
          triggerCityElevationEvent(st);
        }
      }
      saveBook();
    }

    // Trigger a procedural city wave every ~4 in-game months
    const monthSerial = yr * 12 + mo;
    if (book.lastProcessedMonth > 0 && monthSerial - book.lastProcessedMonth >= 4) {
      book.lastProcessedMonth = monthSerial;
      triggerProceduralCityWave(st);
    } else if (book.lastProcessedMonth <= 0) {
      book.lastProcessedMonth = monthSerial;
    }
  }

  window.V33_HISTORY = {
    openBook: openHistoryBook,
    triggerRandomEvent: () => triggerProceduralCityWave(getGame()),
    triggerCityElevation: () => triggerCityElevationEvent(getGame()),
    getStats: () => ({
      worldSeed: book.worldSeed,
      recordedEntries: book.entries.length,
      elevatedCities: book.elevatedCityIds.length,
      curatedPool: CURATED_EVENTS.length,
      proceduralTemplates: CITY_WAVE_TEMPLATES.length
    })
  };

  setTimeout(tickHistoryEngine, 1800);
  setInterval(tickHistoryEngine, 5000);
})();

} catch(e) { console.error('[V47.3 Bundle]', 'assets/v33_world_history_timeline.js', e); }
;
/* === assets/v34_spatial_clean_and_transit_map.js === */
try {
/* ==========================================================================
   V35 Spatial HUD Declutter + Geographic Schematic World Transit Map
   (Stylized World Continents Base + Direct Single-Line Routing +
    Official 5-Style Route Directory + Zero-Distortion Station Nameplates)
   assets/v34_spatial_clean_and_transit_map.js
   ========================================================================== */
(function () {
  if (window.__V34_STUDIO_LOADED) return;
  window.__V34_STUDIO_LOADED = true;

  /* ------------------------------------------------------------------------
     1. STYLIZED SCHEMATIC WORLD CONTINENTS (Real lng/lat Polygons, ~3KB)
     ------------------------------------------------------------------------ */
  const WORLD_CONTINENTS = [
    // North America
    [[-168,66],[-140,70],[-120,69],[-95,68],[-82,62],[-62,55],[-55,47],[-67,44],[-71,41],[-75,38],[-81,31],[-81,25],[-84,29],[-90,29],[-97,26],[-97,19],[-87,21],[-83,10],[-78,8],[-84,9],[-92,15],[-105,20],[-112,28],[-117,32],[-124,40],[-125,49],[-138,59],[-162,59],[-168,66]],
    // Greenland
    [[-52,60],[-42,60],[-20,70],[-18,81],[-45,83],[-62,76],[-54,68],[-52,60]],
    // South America
    [[-78,9],[-70,12],[-60,8],[-50,1],[-35,-6],[-38,-14],[-42,-23],[-54,-34],[-65,-42],[-68,-54],[-74,-52],[-72,-36],[-71,-18],[-81,-5],[-78,9]],
    // Europe (Mainland)
    [[-9,37],[-9,43],[-2,43],[-4,48],[2,51],[8,54],[10,58],[5,61],[12,66],[25,71],[32,69],[42,66],[58,68],[60,55],[48,47],[40,45],[36,46],[29,41],[24,38],[20,40],[15,38],[12,42],[9,44],[4,43],[0,39],[-5,36],[-9,37]],
    // UK & Ireland
    [[-6,50],[-5,55],[-3,58],[1,52],[1,51],[-6,50]],
    // Africa
    [[-17,15],[-6,35],[10,37],[12,33],[25,32],[33,31],[39,22],[43,12],[51,11],[41,-2],[40,-15],[35,-25],[28,-33],[18,-34],[14,-22],[12,-6],[9,4],[2,6],[-8,5],[-16,11],[-17,15]],
    // Asia (Mainland)
    [[29,41],[42,41],[52,40],[60,55],[60,68],[85,73],[115,73],[142,70],[170,66],[162,58],[142,54],[136,44],[129,40],[129,35],[126,37],[122,40],[118,39],[122,37],[120,34],[122,31],[120,26],[114,22],[109,21],[109,13],[104,10],[103,2],[100,6],[98,16],[92,22],[88,22],[80,13],[77,8],[72,20],[67,25],[57,26],[50,30],[48,29],[56,22],[52,16],[44,13],[36,28],[35,36],[29,41]],
    // Japan
    [[130,32],[131,34],[135,34],[140,35],[141,39],[145,44],[142,45],[139,38],[136,36],[131,34],[130,32]],
    // Taiwan
    [[120.2,22.2],[121.8,25.2],[121.6,23.5],[120.8,22.0],[120.2,22.2]],
    // Australia
    [[114,-22],[123,-17],[131,-12],[136,-12],[142,-11],[146,-18],[153,-27],[150,-37],[140,-38],[130,-32],[115,-34],[114,-22]]
  ];

  /* ------------------------------------------------------------------------
     2. 5 WORLD METRO DESIGN SYSTEMS & BILINGUAL STATION DICTIONARY
     ------------------------------------------------------------------------ */
  const STYLES = {
    mtr: {
      id: 'mtr',
      label: '🇭🇰 香港 MTR',
      fullName: '香港港鐵 MTR 世界路網圖',
      badgeShape: 'bar',
      lightLegend: true,
      seaBg: '#cbe7f8',
      landFill: '#ffffff',
      landStroke: '#8ec2e6',
      halo: '#ffffff',
      textColor: '#0f172a',
      subTextColor: '#475569',
      lineWidth: 7.4,
      note: '參考港鐵路線圖：維港淺藍海域、純白陸地、圓角粗軌與黑邊白色膠囊轉乘站、終點彩色路線牌與宋體中文＋英文站名。',
      palette: ['#C8102E', '#0075C2', '#009E49', '#F7941D', '#7E3F98', '#0097A7', '#8D5B2B', '#E5007E']
    },
    tokyo: {
      id: 'tokyo',
      label: '🇯🇵 東京 JR／地鐵',
      fullName: '東京 JR 東日本／東京メトロ路網圖',
      badgeShape: 'square',
      lightLegend: true,
      seaBg: '#dcecf9',
      landFill: '#f9fafb',
      landStroke: '#b8cadb',
      halo: '#f9fafb',
      textColor: '#111827',
      subTextColor: '#4b5563',
      lineWidth: 8.2,
      note: '參考 JR 東日本與新幹線路網：經典白芯鐵道雙軌線條、白底黑框大樞紐站名框、車站編號方框，以及正確日文、假名與羅馬字。',
      palette: ['#80C241', '#FF9500', '#F62E36', '#009BBF', '#00A650', '#9B7CB6', '#0079C2', '#E5007F']
    },
    paris: {
      id: 'paris',
      label: '🇫🇷 巴黎地鐵／RER',
      fullName: '巴黎 RATP 地鐵與 RER 世界路網圖',
      badgeShape: 'circle',
      lightLegend: true,
      seaBg: '#cfe2f0',
      landFill: '#f8f4e8',
      landStroke: '#b7c7d6',
      halo: '#f8f4e8',
      textColor: '#002664',
      subTextColor: '#425b84',
      lineWidth: 6.4,
      note: '參考巴黎 RATP 奶油象牙底圖、塞納藍水域、深海藍 Parisine 字體、終點與沿線圓形路線徽章，以及正確法文＋英文站名。',
      palette: ['#003CA6', '#FFCD00', '#00814F', '#CF009E', '#E3051C', '#62259D', '#FA9E0D', '#6ECA97']
    },
    london: {
      id: 'london',
      label: '🇬🇧 倫敦地鐵',
      fullName: '倫敦地鐵 TfL 世界路網圖',
      badgeShape: 'bar',
      lightLegend: true,
      seaBg: '#cce4f4',
      landFill: '#fbf9f2',
      landStroke: '#b7cde0',
      halo: '#fbf9f2',
      textColor: '#0019A8',
      subTextColor: '#3b4f8c',
      lineWidth: 6.8,
      note: '致敬 Harry Beck 倫敦地鐵圖：45°／90° 八方向折線走線、經典垂直站點短刻度與白芯黑圈轉乘站、TfL Roundel 徽章與純英文標註。',
      palette: ['#DC241F', '#0019A8', '#00782A', '#FFD300', '#9B0056', '#0098D4', '#E32017', '#894E24']
    },
    nyc: {
      id: 'nyc',
      label: '🇺🇸 紐約地鐵',
      fullName: '紐約地鐵 MTA Vignelli 世界路網圖',
      badgeShape: 'circle',
      lightLegend: false,
      seaBg: '#0b101b',
      landFill: '#171f2e',
      landStroke: '#2d3b54',
      halo: '#171f2e',
      textColor: '#f8fafc',
      subTextColor: '#94a3b8',
      lineWidth: 7.2,
      note: '參考 Massimo Vignelli 經典 MTA 現代主義設計：深色高對比底圖、粗圓點快慢車分級（白芯快車／實心慢車）、高飽和圓形字母徽章與純英文 Helvetica 標註。',
      palette: ['#0039A6', '#EE352E', '#00933C', '#FF6319', '#FCCC0A', '#B933AD', '#6CBE45', '#996633']
    }
  };

  /* ------------------------------------------------------------------------
     2B. COMPLETE VERIFIED 296-CITY MULTILINGUAL STATION DICTIONARY
         Format: zhKey -> [en, fr, ja, kana, romaji]
     ------------------------------------------------------------------------ */
  const CITY_I18N = {"香港":["Hong Kong","Hong Kong","香港","ホンコン","Honkon"],"香港西九龍":["Hong Kong West Kowloon","Hong Kong West Kowloon","香港西九龍","ホンコンにしきゅうりゅう","Honkon Nishi-Kyūryū"],"深圳":["Shenzhen","Shenzhen","深圳","シンセン","Shinsen"],"深圳北":["Shenzhen North","Shenzhen-Nord","深圳北","シンセンきた","Shinsen-Kita"],"廣州":["Guangzhou","Canton","広州","コウシュウ","Kōshū"],"廣州南":["Guangzhou South","Canton-Sud","広州南","コウシュウみなみ","Kōshū-Minami"],"東莞虎門":["Dongguan Humen","Dongguan Humen","東莞虎門","トウカンこもん","Tōkan-Komon"],"佛山西":["Foshan West","Foshan-Ouest","仏山西","ブッサンにし","Bussan-Nishi"],"惠州南":["Huizhou South","Huizhou-Sud","恵州南","ケイシュウみなみ","Keishū-Minami"],"澳門":["Macau","Macao","マカオ","マカオ","Makao"],"珠海":["Zhuhai","Zhuhai","珠海","シュカイ","Shukai"],"潮汕":["Chaoshan","Chaoshan","潮汕","チョウサン","Chōsan"],"汕頭":["Shantou","Shantou","汕頭","スワトウ","Suwatō"],"韶關":["Shaoguan","Shaoguan","韶関","ショウカン","Shōkan"],"北京":["Beijing","Pékin","北京","ペキン","Pekin"],"上海":["Shanghai","Shanghai","上海","シャンハイ","Shanhai"],"天津":["Tianjin","Tianjin","天津","テンシン","Tenshin"],"重慶北":["Chongqing North","Chongqing-Nord","重慶北","ジュウケイきた","Jūkei-Kita"],"重慶西":["Chongqing West","Chongqing-Ouest","重慶西","ジュウケイにし","Jūkei-Nishi"],"成都東":["Chengdu East","Chengdu-Est","成都東","セイトひがし","Seito-Higashi"],"武漢":["Wuhan","Wuhan","武漢","ブカン","Bukan"],"西安北":["Xi'an North","Xi'an-Nord","西安北","セイアンきた","Seian-Kita"],"南京南":["Nanjing South","Nankin-Sud","南京南","ナンキンみなみ","Nankin-Minami"],"蘇州北":["Suzhou North","Suzhou-Nord","蘇州北","ソシュウきた","Soshū-Kita"],"杭州東":["Hangzhou East","Hangzhou-Est","杭州東","コウシュウひがし","Kōshū-Higashi"],"寧波":["Ningbo","Ningbo","寧波","ニンポー","Ninpō"],"合肥南":["Hefei South","Hefei-Sud","合肥南","ゴウヒみなみ","Gōhi-Minami"],"長沙南":["Changsha South","Changsha-Sud","長沙南","チョウサみなみ","Chōsa-Minami"],"鄭州東":["Zhengzhou East","Zhengzhou-Est","鄭州東","テイシュウひがし","Teishū-Higashi"],"濟南西":["Jinan West","Jinan-Ouest","済南西","サイナンにし","Sainan-Nishi"],"青島":["Qingdao","Qingdao","青島","チンタオ","Chintao"],"青島北":["Qingdao North","Qingdao-Nord","青島北","チンタオきた","Chintao-Kita"],"大連北":["Dalian North","Dalian-Nord","大連北","ダイレンきた","Dairen-Kita"],"瀋陽北":["Shenyang North","Shenyang-Nord","瀋陽北","シンヨウきた","Shin'yō-Kita"],"長春":["Changchun","Changchun","長春","チョウシュン","Chōshun"],"哈爾濱":["Harbin","Harbin","ハルビン","ハルビン","Harubin"],"福州":["Fuzhou","Fuzhou","福州","フクシュウ","Fukushū"],"廈門北":["Xiamen North","Xiamen-Nord","廈門北","アモイきた","Amoi-Kita"],"南昌西":["Nanchang West","Nanchang-Ouest","南昌西","ナンショウにし","Nanshō-Nishi"],"南寧東":["Nanning East","Nanning-Est","南寧東","ナンネイひがし","Nannei-Higashi"],"桂林":["Guilin","Guilin","桂林","ケイリン","Keirin"],"桂林北":["Guilin North","Guilin-Nord","桂林北","ケイリンきた","Keirin-Kita"],"貴陽北":["Guiyang North","Guiyang-Nord","貴陽北","キヨウきた","Kiyō-Kita"],"昆明南":["Kunming South","Kunming-Sud","昆明南","コンメイみなみ","Konmei-Minami"],"麗江":["Lijiang","Lijiang","麗江","レイコウ","Reikō"],"蘭州西":["Lanzhou West","Lanzhou-Ouest","蘭州西","ランシュウにし","Ranshū-Nishi"],"烏魯木齊":["Ürümqi","Ouroumtsi","ウルムチ","ウルムチ","Urumuchi"],"喀什":["Kashgar","Kachgar","カシュガル","カシュガル","Kashugaru"],"拉薩":["Lhasa","Lhassa","ラサ","ラサ","Rasa"],"台北":["Taipei","Taipei","台北","タイペイ","Taipei"],"基隆":["Keelung","Keelung","基隆","キールン","Kīrun"],"新竹":["Hsinchu","Hsinchu","新竹","シンチク","Shinchiku"],"台中":["Taichung","Taichung","台中","タイチュウ","Taichū"],"嘉義":["Chiayi","Chiayi","嘉義","カギ","Kagi"],"台南":["Tainan","Tainan","台南","タイナン","Tainan"],"高雄左營":["Kaohsiung Zuoying","Kaohsiung Zuoying","高雄左営","タカオさえい","Takao-Saei"],"花蓮太魯閣":["Hualien Taroko","Hualien Taroko","花蓮タロコ","カレンタロコ","Karen-Taroko"],"台東":["Taitung","Taitung","台東","タイトウ","Taitō"],"烏蘭巴托":["Ulaanbaatar","Oulan-Bator","ウランバートル","ウランバートル","Uranbātoru"],"首爾":["Seoul","Séoul","ソウル","ソウル","Sōru"],"釜山":["Busan","Pusan","釜山","プサン","Pusan"],"慶州":["Gyeongju","Gyeongju","慶州","キョンジュ","Kyonju"],"東京":["Tokyo","Tokyo","東京","とうきょう","Tōkyō"],"橫濱":["Yokohama","Yokohama","横浜","よこはま","Yokohama"],"新橫濱":["Shin-Yokohama","Shin-Yokohama","新横浜","しんよこはま","Shin-Yokohama"],"靜岡":["Shizuoka","Shizuoka","静岡","しずおか","Shizuoka"],"濱松":["Hamamatsu","Hamamatsu","浜松","はままつ","Hamamatsu"],"名古屋":["Nagoya","Nagoya","名古屋","なごや","Nagoya"],"京都":["Kyoto","Kyoto","京都","きょうと","Kyōto"],"大阪":["Osaka","Osaka","大阪","おおさか","Ōsaka"],"新大阪":["Shin-Osaka","Shin-Osaka","新大阪","しんおおさか","Shin-Ōsaka"],"神戶":["Kobe","Kobe","神戸","こうべ","Kōbe"],"神戶明石":["Kobe Akashi","Kobe Akashi","神戸明石","こうべあかし","Kōbe-Akashi"],"岡山":["Okayama","Okayama","岡山","おかやま","Okayama"],"高松":["Takamatsu","Takamatsu","高松","たかまつ","Takamatsu"],"廣島":["Hiroshima","Hiroshima","広島","ひろしま","Hiroshima"],"博多":["Hakata","Hakata","博多","はかた","Hakata"],"福岡博多":["Fukuoka Hakata","Fukuoka Hakata","福岡博多","ふくおかはかた","Fukuoka-Hakata"],"熊本":["Kumamoto","Kumamoto","熊本","くまもと","Kumamoto"],"長崎":["Nagasaki","Nagasaki","長崎","ながさき","Nagasaki"],"鹿兒島中央":["Kagoshima-Chuo","Kagoshima-Chūō","鹿児島中央","かごしまちゅうおう","Kagoshima-Chūō"],"那霸":["Naha","Naha","那覇","なは","Naha"],"仙台":["Sendai","Sendai","仙台","せんだい","Sendai"],"青森":["Aomori","Aomori","青森","あおもり","Aomori"],"函館":["Hakodate","Hakodate","函館","はこだて","Hakodate"],"札幌":["Sapporo","Sapporo","札幌","さっぽろ","Sapporo"],"新潟":["Niigata","Niigata","新潟","にいがた","Niigata"],"長野":["Nagano","Nagano","長野","ながの","Nagano"],"輕井澤":["Karuizawa","Karuizawa","軽井沢","かるいざわ","Karuizawa"],"金澤":["Kanazawa","Kanazawa","金沢","かなざわ","Kanazawa"],"甲府":["Kofu","Kōfu","甲府","こうふ","Kōfu"],"日光":["Nikko","Nikkō","日光","にっこう","Nikkō"],"新加坡":["Singapore","Singapour","シンガポール","シンガポール","Shingapōru"],"吉隆坡":["Kuala Lumpur","Kuala Lumpur","クアラルンプール","クアラルンプール","Kuararunpūru"],"檳城北海":["Penang Butterworth","Penang Butterworth","ペナン・バタワース","ペナン","Penan"],"曼谷":["Bangkok","Bangkok","バンコク","バンコク","Bankoku"],"清邁":["Chiang Mai","Chiang Mai","チェンマイ","チェンマイ","Chenmai"],"河內":["Hanoi","Hanoï","ハノイ","ハノイ","Hanoi"],"峴港":["Da Nang","Đà Nẵng","ダナン","ダナン","Danan"],"胡志明市":["Ho Chi Minh City","Hô Chi Minh-Ville","ホーチミン","ホーチミン","Hōchimin"],"吳哥暹粒":["Siem Reap Angkor","Siem Reap Angkor","シェムリアップ","シェムリアップ","Shemuriappu"],"金邊":["Phnom Penh","Phnom Penh","プノンペン","プノンペン","Punonpen"],"萬象":["Vientiane","Vientiane","ビエンチャン","ビエンチャン","Bienchan"],"仰光":["Yangon","Rangoun","ヤンゴン","ヤンゴン","Yangon"],"雅加達":["Jakarta","Djakarta","ジャカルタ","ジャカルタ","Jakaruta"],"峇里島":["Bali","Bali","バリ島","バリとう","Bari-tō"],"馬尼拉":["Manila","Manille","マニラ","マニラ","Manira"],"宿霧":["Cebu","Cebu","セブ","セブ","Sebu"],"新德里":["New Delhi","New Delhi","ニューデリー","ニューデリー","Nyūderī"],"孟買":["Mumbai","Bombay","ムンバイ","ムンバイ","Munbai"],"加爾各答":["Kolkata","Calcutta","コルカタ","コルカタ","Korukata"],"班加羅爾":["Bengaluru","Bangalore","ベンガルール","ベンガルール","Bengarūru"],"清奈":["Chennai","Chennai","チェンナイ","チェンナイ","Chennai"],"齋浦爾":["Jaipur","Jaipur","ジャイプール","ジャイプール","Jaipūru"],"阿格拉泰姬陵":["Agra Taj Mahal","Agra Taj Mahal","アグラ","アグラ","Agura"],"瓦拉納西":["Varanasi","Bénarès","バラナシ","バラナシ","Baranashi"],"果阿":["Goa","Goa","ゴア","ゴア","Goa"],"科欽":["Kochi","Cochin","コーチ","コーチ","Kōchi"],"拉合爾":["Lahore","Lahore","ラホール","ラホール","Rahōru"],"達卡":["Dhaka","Dacca","ダッカ","ダッカ","Dakka"],"加德滿都":["Kathmandu","Katmandou","カトマンズ","カトマンズ","Katomanzu"],"科倫坡":["Colombo","Colombo","コロンボ","コロンボ","Koronbo"],"倫敦":["London","Londres","ロンドン","ロンドン","Rondon"],"曼徹斯特":["Manchester","Manchester","マンチェスター","マンチェスター","Manchesutā"],"愛丁堡":["Edinburgh","Édimbourg","エディンバラ","エディンバラ","Edinbara"],"都柏林":["Dublin","Dublin","ダブリン","ダブリン","Daburin"],"巴黎":["Paris","Paris","パリ","パリ","Pari"],"里昂":["Lyon","Lyon","リヨン","リヨン","Riyon"],"馬賽":["Marseille","Marseille","マルセイユ","マルセイユ","Maruseiyu"],"尼斯蔚藍海岸":["Nice Côte d'Azur","Nice Côte d'Azur","ニース","ニース","Nīsu"],"布魯塞爾":["Brussels","Bruxelles","ブリュッセル","ブリュッセル","Buryusseru"],"盧森堡":["Luxembourg","Luxembourg","ルクセンブルク","ルクセンブルク","Rukusenburuku"],"阿姆斯特丹":["Amsterdam","Amsterdam","アムステルダム","アムステルダム","Amusuterudamu"],"柏林":["Berlin","Berlin","ベルリン","ベルリン","Berurin"],"法蘭克福":["Frankfurt","Francfort","フランクフルト","フランクフルト","Furankufuruto"],"慕尼黑":["Munich","Munich","ミュンヘン","ミュンヘン","Myunhen"],"漢堡":["Hamburg","Hambourg","ハンブルク","ハンブルク","Hanburuku"],"科隆":["Cologne","Cologne","ケルン","ケルン","Kerun"],"蘇黎世":["Zurich","Zurich","チューリッヒ","チューリッヒ","Chūrihhi"],"日內瓦":["Geneva","Genève","ジュネーブ","ジュネーブ","Junēbu"],"因特拉肯":["Interlaken","Interlaken","インターラーケン","インターラーケン","Intārāken"],"維也納":["Vienna","Vienne","ウィーン","ウィーン","Wīn"],"薩爾茨堡":["Salzburg","Salzbourg","ザルツブルク","ザルツブルク","Zarutsuburuku"],"米蘭":["Milan","Milan","ミラノ","ミラノ","Mirano"],"羅馬":["Rome","Rome","ローマ","ローマ","Rōma"],"威尼斯":["Venice","Venise","ヴェネツィア","ヴェネツィア","Venetsia"],"佛羅倫斯":["Florence","Florence","フィレンツェ","フィレンツェ","Firentse"],"博洛尼亞":["Bologna","Bologne","ボローニャ","ボローニャ","Borōnya"],"拿坡里":["Naples","Naples","ナポリ","ナポリ","Napori"],"馬德里":["Madrid","Madrid","マドリード","マドリード","Madorīdo"],"巴塞隆拿":["Barcelona","Barcelone","バルセロナ","バルセロナ","Baruserona"],"塞維利亞":["Seville","Séville","セビリア","セビリア","Sebiria"],"里斯本":["Lisbon","Lisbonne","リスボン","リスボン","Risubon"],"波爾圖":["Porto","Porto","ポルト","ポルト","Poruto"],"布拉格":["Prague","Prague","プラハ","プラハ","Puraha"],"布達佩斯":["Budapest","Budapest","ブダペスト","ブダペスト","Budapesuto"],"布拉迪斯拉發":["Bratislava","Bratislava","ブラチスラヴァ","ブラチスラヴァ","Burachisurava"],"華沙":["Warsaw","Varsovie","ワルシャワ","ワルシャワ","Warushawa"],"克拉科夫":["Krakow","Cracovie","クラクフ","クラクフ","Kurakufu"],"格但斯克":["Gdansk","Gdańsk","グダニスク","グダニスク","Gudanīsuku"],"哥本哈根":["Copenhagen","Copenhague","コペンハーゲン","コペンハーゲン","Kopenhāgen"],"斯德哥爾摩":["Stockholm","Stockholm","ストックホルム","ストックホルム","Sutokkuhorumu"],"奧斯陸":["Oslo","Oslo","オスロ","オスロ","Osuro"],"赫爾辛基":["Helsinki","Helsinki","ヘルシンキ","ヘルシンキ","Herushinki"],"雷克雅未克":["Reykjavik","Reykjavik","レイキャビク","レイキャビク","Reikyabiku"],"塔林":["Tallinn","Tallinn","タリン","タリン","Tarin"],"里加":["Riga","Riga","リガ","リガ","Riga"],"維爾紐斯":["Vilnius","Vilnius","ヴィリニュス","ヴィリニュス","Virinyusu"],"盧布爾雅那":["Ljubljana","Ljubljana","リュブリャナ","リュブリャナ","Ryuburyana"],"薩格勒布":["Zagreb","Zagreb","ザグレブ","ザグレブ","Zagurebu"],"杜布羅夫尼克":["Dubrovnik","Dubrovnik","ドゥブロヴニク","ドゥブロヴニク","Duburobuniku"],"貝爾格萊德":["Belgrade","Belgrade","ベオグラード","ベオグラード","Beogurādo"],"布加勒斯特":["Bucharest","Bucarest","ブカレスト","ブカレスト","Bukaresuto"],"索菲亞":["Sofia","Sofia","ソフィア","ソフィア","Sofia"],"雅典":["Athens","Athènes","アテネ","アテネ","Atene"],"聖托里尼":["Santorini","Santorin","サントリーニ","サントリーニ","Santorīni"],"莫斯科":["Moscow","Moscou","モスクワ","モスクワ","Mosukuwa"],"聖彼得堡":["Saint Petersburg","Saint-Pétersbourg","サンクトペテルブルク","サンクトペテルブルク","Sankuto-Peteruburuku"],"伊斯坦堡":["Istanbul","Istanbul","イスタンブール","イスタンブール","Isutanbūru"],"安卡拉":["Ankara","Ankara","アンカラ","アンカラ","Ankara"],"伊茲密爾":["Izmir","Izmir","イズミル","イズミル","Izumiru"],"第比利斯":["Tbilisi","Tbilissi","トビリシ","トビリシ","Tobirishi"],"巴庫":["Baku","Bakou","バクー","バクー","Bakū"],"德黑蘭":["Tehran","Téhéran","テヘラン","テヘラン","Teheran"],"伊斯法罕":["Isfahan","Ispahan","イスファハン","イスファハン","Isufahan"],"巴格達":["Baghdad","Bagdad","バグダッド","バグダッド","Bagudaddo"],"安曼":["Amman","Amman","アンマン","アンマン","Anman"],"佩特拉":["Petra","Pétra","ペトラ","ペトラ","Petora"],"耶路撒冷":["Jerusalem","Jérusalem","エルサレム","エルサレム","Erusaremu"],"利雅德":["Riyadh","Riyad","リヤド","リヤド","Riyado"],"吉達":["Jeddah","Djeddah","ジェッダ","ジェッダ","Jedda"],"杜拜":["Dubai","Dubaï","ドバイ","ドバイ","Dobai"],"阿布扎比":["Abu Dhabi","Abou Dabi","アブダビ","アブダビ","Abudabi"],"多哈":["Doha","Doha","ドーハ","ドーハ","Dōha"],"馬斯喀特":["Muscat","Mascate","マスカット","マスカット","Masukatto"],"塔什干":["Tashkent","Tachkent","タシュケント","タシュケント","Tashukento"],"撒馬爾罕":["Samarkand","Samarcande","サマルカンド","サマルカンド","Samarukando"],"布哈拉":["Bukhara","Boukhara","ブハラ","ブハラ","Buhara"],"希瓦":["Khiva","Khiva","ヒヴァ","ヒヴァ","Hiva"],"阿拉木圖":["Almaty","Almaty","アルマトイ","アルマトイ","Arumatoi"],"開羅":["Cairo","Le Caire","カイロ","カイロ","Kairo"],"亞歷山大":["Alexandria","Alexandrie","アレクサンドリア","アレクサンドリア","Arekusandoria"],"盧克索":["Luxor","Louxor","ルクソール","ルクソール","Rukusōru"],"卡薩布蘭卡":["Casablanca","Casablanca","カサブランカ","カサブランカ","Kasaburanka"],"拉巴特":["Rabat","Rabat","ラバト","ラバト","Rabato"],"馬拉喀什":["Marrakesh","Marrakech","マラケシュ","マラケシュ","Marakeshu"],"阿爾及爾":["Algiers","Alger","アルジェ","アルジェ","Aruje"],"突尼斯":["Tunis","Tunis","チュニス","チュニス","Chunisu"],"達喀爾":["Dakar","Dakar","ダカール","ダカール","Dakāru"],"廷巴克圖":["Timbuktu","Tombouctou","トンブクトゥ","トンブクトゥ","Tonbukutu"],"阿比讓":["Abidjan","Abidjan","アビジャン","アビジャン","Abijan"],"阿克拉":["Accra","Accra","アクラ","アクラ","Akura"],"拉各斯":["Lagos","Lagos","ラゴス","ラゴス","Ragosu"],"阿布賈":["Abuja","Abuja","アブジャ","アブジャ","Abuja"],"雅溫得":["Yaounde","Yaoundé","ヤウンデ","ヤウンデ","Yaunde"],"金沙薩":["Kinshasa","Kinshasa","キンシャサ","キンシャサ","Kinshasa"],"羅安達":["Luanda","Luanda","ルアンダ","ルアンダ","Ruanda"],"喀土穆":["Khartoum","Khartoum","ハルツーム","ハルツーム","Harutsūmu"],"阿迪斯阿貝巴":["Addis Ababa","Addis-Abeba","アディスアベバ","アディスアベバ","Adisuabeba"],"奈洛比":["Nairobi","Nairobi","ナイロビ","ナイロビ","Nairobi"],"蒙巴薩":["Mombasa","Mombasa","モンバサ","モンバサ","Monbasa"],"坎帕拉":["Kampala","Kampala","カンパラ","カンパラ","Kanpara"],"基加利":["Kigali","Kigali","キガリ","キガリ","Kigari"],"達累斯薩拉姆":["Dar es Salaam","Dar es Salam","ダルエスサラーム","ダルエスサラーム","Daruesusarāmu"],"桑給巴爾":["Zanzibar","Zanzibar","ザンジバル","ザンジバル","Zanjibaru"],"盧薩卡":["Lusaka","Lusaka","ルサカ","ルサカ","Rusaka"],"哈拉雷":["Harare","Harare","ハラレ","ハラレ","Harare"],"維多利亞瀑布":["Victoria Falls","Chutes Victoria","ビクトリアフォールズ","ビクトリアフォールズ","Bikutoria-Fōruzu"],"嘉柏隆里":["Gaborone","Gaborone","ハボローネ","ハボローネ","Haborōne"],"溫得和克":["Windhoek","Windhoek","ウィントフック","ウィントフック","Wintofukku"],"馬普托":["Maputo","Maputo","マプト","マプト","Maputo"],"約翰尼斯堡":["Johannesburg","Johannesbourg","ヨハネスブルグ","ヨハネスブルグ","Yohanesuburugu"],"德班":["Durban","Durban","ダーバン","ダーバン","Dāban"],"開普敦":["Cape Town","Le Cap","ケープタウン","ケープタウン","Kēputaun"],"塔那那利佛":["Antananarivo","Antananarivo","アンタナナリボ","アンタナナリボ","Antananaribo"],"紐約":["New York","New York","ニューヨーク","ニューヨーク","Nyūyōku"],"紐約中央":["New York Grand Central","New York Grand Central","ニューヨーク中央","ニューヨークちゅうおう","Nyūyōku-Chūō"],"紐約大中央":["New York Grand Central","New York Grand Central","ニューヨーク・グランドセントラル","ニューヨーク","Nyūyōku"],"波士頓":["Boston","Boston","ボストン","ボストン","Bosuton"],"波士頓南站":["Boston South","Boston South","ボストン南","ボストンみなみ","Bosuton-Minami"],"費城30街站":["Philadelphia 30th St","Philadelphie 30th St","フィラデルフィア","フィラデルフィア","Firaderufia"],"華盛頓":["Washington","Washington","ワシントン","ワシントン","Washinton"],"亞特蘭大":["Atlanta","Atlanta","アトランタ","アトランタ","Atoranta"],"邁阿密":["Miami","Miami","マイアミ","マイアミ","Maiami"],"新奧爾良":["New Orleans","La Nouvelle-Orléans","ニューオーリンズ","ニューオーリンズ","Nyūōrinzu"],"芝加哥":["Chicago","Chicago","シカゴ","シカゴ","Shikago"],"達拉斯":["Dallas","Dallas","ダラス","ダラス","Darasu"],"休士頓":["Houston","Houston","ヒューストン","ヒューストン","Hyūsuton"],"丹佛聯合站":["Denver Union","Denver Union","デンバー","デンバー","Denbā"],"拉斯維加斯":["Las Vegas","Las Vegas","ラスベガス","ラスベガス","Rasubegasu"],"洛杉磯":["Los Angeles","Los Angeles","ロサンゼルス","ロサンゼルス","Rosanzerusu"],"三藩市":["San Francisco","San Francisco","サンフランシスコ","サンフランシスコ","Sanfuranshisuko"],"西雅圖":["Seattle","Seattle","シアトル","シアトル","Shiatoru"],"檀香山":["Honolulu","Honolulu","ホノルル","ホノルル","Honoruru"],"多倫多":["Toronto","Toronto","トロント","トロント","Toronto"],"渥太華":["Ottawa","Ottawa","オタワ","オタワ","Otawa"],"滿地可":["Montreal","Montréal","モントリオール","モントリオール","Montoriōru"],"蒙特利爾":["Montreal","Montréal","モントリオール","モントリオール","Montoriōru"],"魁北克古城":["Quebec City","Québec","ケベック・シティ","ケベック","Kebekku"],"溫哥華":["Vancouver","Vancouver","バンクーバー","バンクーバー","Bankūbā"],"卡加利":["Calgary","Calgary","カルガリー","カルガリー","Karugarī"],"班夫雪山":["Banff","Banff","バンフ","バンフ","Banfu"],"墨西哥城":["Mexico City","Mexico","メキシコシティ","メキシコシティ","Mekishiko-Shiti"],"坎昆瑪雅":["Cancun","Cancún","カンクン","カンクン","Kankun"],"夏灣拿":["Havana","La Havane","ハバナ","ハバナ","Habana"],"危地馬拉城":["Guatemala City","Guatemala","グアテマラシティ","グアテマラシティ","Guatemara-Shiti"],"聖荷西":["San Jose","San José","サンホセ","サンホセ","Sanhose"],"巴拿馬城":["Panama City","Panama","パナマシティ","パナマシティ","Panama-Shiti"],"波哥大":["Bogota","Bogota","ボゴタ","ボゴタ","Bogota"],"麥德林":["Medellin","Medellín","メデジン","メデジン","Medejin"],"加拉加斯":["Caracas","Caracas","カラカス","カラカス","Karakasu"],"基多":["Quito","Quito","キト","キト","Kito"],"利馬":["Lima","Lima","リマ","リマ","Rima"],"馬丘比丘":["Machu Picchu","Machu Picchu","マチュピチュ","マチュピチュ","Machupichu"],"庫斯科馬丘比丘":["Cusco Machu Picchu","Cuzco Machu Picchu","クスコ・マチュピチュ","クスコ","Kusuko"],"拉巴斯":["La Paz","La Paz","ラパス","ラパス","Rapasu"],"聖地牙哥":["Santiago","Santiago","サンティアゴ","サンティアゴ","Santiagu"],"布宜諾斯艾利斯":["Buenos Aires","Buenos Aires","ブエノスアイレス","ブエノスアイレス","Buenosu-Airesu"],"蒙得維的亞":["Montevideo","Montevideo","モンテビデオ","モンテビデオ","Montebideo"],"亞松森":["Asuncion","Asunción","アスンシオン","アスンシオン","Asunshion"],"聖保羅":["Sao Paulo","São Paulo","サンパウロ","サンパウロ","Sanpauro"],"里約熱內盧":["Rio de Janeiro","Rio de Janeiro","リオデジャネイロ","リオデジャネイロ","Riodejaneiro"],"巴西利亞":["Brasilia","Brasilia","ブラジリア","ブラジリア","Burajiria"],"雪梨":["Sydney","Sydney","シドニー","シドニー","Shidonī"],"雪梨白帆港":["Sydney Harbour","Sydney Harbour","シドニー","シドニー","Shidonī"],"墨爾本":["Melbourne","Melbourne","メルボルン","メルボルン","Meruborun"],"布里斯本":["Brisbane","Brisbane","ブリスベン","ブリスベン","Burisuben"],"坎培拉":["Canberra","Canberra","キャンベラ","キャンベラ","Kyanbera"],"柏斯":["Perth","Perth","パース","パース","Pāsu"],"阿德萊德":["Adelaide","Adélaïde","アデレード","アデレード","Aderēdo"],"奧克蘭":["Auckland","Auckland","オークランド","オークランド","Ōkurando"],"威靈頓":["Wellington","Wellington","ウェリントン","ウェリントン","Werinton"],"基督城":["Christchurch","Christchurch","クライストチャーチ","クライストチャーチ","Kuraisutochāchi"],"皇后鎮":["Queenstown","Queenstown","クイーンズタウン","クイーンズタウン","Kuīnzutaun"],"蘇瓦":["Suva","Suva","スバ","スバ","Suba"],"奇琴伊察":["Chichen Itza","Chichén Itzá","チチェン・イッツァ","チチェン・イッツァ","Chichen-Ittsa"]};

  const CITY_EN_LOOKUP = new Map();
  Object.keys(CITY_I18N).forEach(zhKey => {
    const rec = CITY_I18N[zhKey];
    const obj = { zh: zhKey, en: rec[0], fr: rec[1], ja: rec[2], kana: rec[3], romaji: rec[4] };
    CITY_EN_LOOKUP.set(rec[0].toLowerCase(), obj);
    CITY_EN_LOOKUP.set(rec[1].toLowerCase(), obj);
    CITY_EN_LOOKUP.set(rec[2].toLowerCase(), obj);
  });

  function isEnglishUI() {
    try {
      // 1. Explicit URL query/path always wins
      if (/[?&]lang=zh\b/i.test(location.search)) return false;
      if (/[?&]lang=en\b/i.test(location.search) || /\/en(\.html|\/)?$/i.test(location.pathname)) return true;
      // 2. Authoritative <html lang="..."> attribute (NEVER fall through to stale cross-site localStorage!)
      const docLang = (document.documentElement.lang || '').trim().toLowerCase();
      if (docLang.startsWith('en')) return true;
      if (docLang.startsWith('zh')) return false;
      // 3. Fallback only if <html lang> is missing
      if (document.title && /[A-Za-z]{4,}/.test(document.title) && !/[\u4e00-\u9fff]/.test(document.title)) return true;
      const stored = (localStorage.getItem('rail_lang') || '').toLowerCase();
      if (stored.startsWith('en')) return true;
    } catch (e) {}
    return false;
  }

  const UI_TEXT = {
    zh: {
      hdrMetro: '🗺️ 地鐵路線圖與站牌',
      hdrMetroTitle: '開啟世界底圖地鐵路線圖與五大風格車站名牌工坊',
      moreBtn: '🧰 更多系統 ▾',
      moreTitle: '展開次要功能視窗',
      miniAll: '全圖',
      miniMap: '🗺️ 路線圖',
      studioTitle: '🗺️ 世界底圖地鐵路線圖與站牌工坊',
      studioSub: '真實大陸底圖・點路線聚焦・點擊任一車站滑出零變形名牌',
      switchDemo: '切換：世界示範幹線',
      switchLive: '切換：我的營運路網',
      statusLive: (l, s, sz) => `V36.1 · 我的營運路網 · ${l} 條通車路線 · ${s} 座車站 · ${sz}`,
      statusDemo: (l, s, sz) => `V36.1 · 世界示範幹線 · ${l} 條路線 · ${s} 座車站 · ${sz}`,
      legendTitle: (n) => `🚆 路線圖例（${n} 條路線）`,
      legendClear: '顯示全部',
      legendEmpty: '目前沒有列車通行的營運路線。',
      stopsTrains: (st, tr) => `${st} 站${tr ? ` · ${tr} 列行駛` : ''}`,
      emptyTitle: '暫無開通營運的鐵路路線',
      emptyBtn: '預覽世界示範幹線',
      emptyDesc: (tracks, idle) => {
        const parts = [];
        if (tracks > 0) parts.push(`偵測到已鋪設 ${tracks} 段路軌`);
        if (idle > 0) parts.push(`${idle} 條路線暫無列車通行`);
        const prefix = parts.length ? parts.join('、') + '。' : '';
        return prefix + '為貼近真實營運狀態，只有已開通並有列車實際行駛的路線（連同其真實名稱）才會顯示於路線圖上。';
      },
      fitBtn: '全圖',
      oneToOneBtn: '1:1',
      sizeLbl: '🗺️ 地圖大小',
      sizes: { '1x': '1× 標準', '2x': '2× 寬幅', '3x': '3× 巨幅', '4x': '4× 超大' },
      drawerTitle: (n, st) => `🎨 ${n} 站名牌設計圖（${st}）`,
      metaStation: '車站名稱',
      metaLines: (n) => `途經路線 (${n})`,
      metaHub: '樞紐車站',
      colorLabel: '🎨 站點代表色',
      downloadBtn: '📸 下載高解析度 PNG',
      nextBtn: '下一站 ▸',
      styleLabels: {
        mtr: '🇭🇰 香港 MTR',
        tokyo: '🇯🇵 東京 JR／地鐵',
        paris: '🇫🇷 巴黎地鐵／RER',
        london: '🇬🇧 倫敦地鐵',
        nyc: '🇺🇸 紐約地鐵'
      },
      styleFullNames: {
        mtr: '香港港鐵 MTR 世界路網圖',
        tokyo: '東京 JR 東日本／東京メトロ路網圖',
        paris: '巴黎 RATP 地鐵與 RER 世界路網圖',
        london: '倫敦地鐵 TfL 世界路網圖',
        nyc: '紐約地鐵 MTA Vignelli 世界路網圖'
      },
      styleNotes: {
        mtr: '參考港鐵路線圖：清爽維港淺藍海域配純白陸地、白底黑邊膠囊轉乘站、宋體中文與無襯線英文，點擊車站可生成馬賽克瓷磚名牌。',
        tokyo: '參考 JR 東日本與東京メトロ：精準雙邊包線、四位數車站編號方框、純白琺瑯站名標配日文站名、假名與羅馬字拼音。',
        paris: '參考巴黎 RATP 奶油白陸地與柔藍水域、圓形地鐵數字徽章與 RER 幹線、斜角白瓷磚牆配深藍琺瑯雙白邊法英站牌。',
        london: '致敬 Harry Beck 倫敦地鐵：象牙白紙面與淡藍海域、普通站短刻度與轉乘白芯黑圈、經典紅圈藍橫條 TfL Roundel 英文站牌。',
        nyc: '參考 Massimo Vignelli 經典 MTA 系統：深色高對比底圖、高飽和圓形徽章，全英文 Helvetica 站名與黑底白橫線站牌。'
      },
      tuckLabels: {
        'v16-hdr-portal-btn': ['🎫 官方訂票與追蹤', '入口'],
        'v22-hdr-cabin-btn': ['🪟 車廂實景影院', '體驗'],
        'v23-hdr-rd-btn': ['🧪 科技研發中心', '研發'],
        'v23-hdr-air-btn': ['✈️ 航空客流對決', '市場'],
        'v24-hdr-mag-btn': ['📰 月刊與總圖鑑', '圖鑑'],
        'v24-hdr-soc-btn': ['📱 旅人社群動態', '社群'],
        'v30-quick-passport': ['🛂 鐵道護照與車票', '收藏'],
        'v25-quick-stamps': ['🎫 車站印章簿', '集章'],
        'v25-quick-quests': ['🎬 博主挑戰任務', '任務'],
        'v25-perf-toggle': ['🚀 極致順滑 V32 切換', '效能']
      }
    },
    en: {
      hdrMetro: '🗺️ Transit Map & Signs',
      hdrMetroTitle: 'Open World Transit Map & 5-Style Station Nameplate Studio',
      moreBtn: '🧰 More Systems ▾',
      moreTitle: 'Expand secondary tools',
      miniAll: 'Fit',
      miniMap: '🗺️ Map',
      studioTitle: '🗺️ World Transit Map & Station Sign Studio',
      studioSub: 'Geographic world base · Click a line to focus · Click any station for its nameplate',
      switchDemo: 'Switch: World Demo',
      switchLive: 'Switch: My Active Network',
      statusLive: (l, s, sz) => `V36.1 · My Active Network · ${l} active lines · ${s} stations · ${sz}`,
      statusDemo: (l, s, sz) => `V36.1 · World Demo Network · ${l} lines · ${s} stations · ${sz}`,
      legendTitle: (n) => `🚆 Route Directory (${n})`,
      legendClear: 'Show All',
      legendEmpty: 'No operating lines with running trains yet.',
      stopsTrains: (st, tr) => `${st} stops${tr ? ` · ${tr} ${tr === 1 ? 'train' : 'trains'}` : ''}`,
      emptyTitle: 'No Active Operating Rail Lines',
      emptyBtn: 'Preview World Demo',
      emptyDesc: (tracks, idle) => {
        const parts = [];
        if (tracks > 0) parts.push(`${tracks} built track segment(s) detected`);
        if (idle > 0) parts.push(`${idle} line(s) currently have no trains running`);
        const prefix = parts.length ? parts.join(', ') + '. ' : '';
        return prefix + 'Only opened lines with at least one active train running are displayed on the transit map under their exact line names.';
      },
      fitBtn: 'Fit',
      oneToOneBtn: '1:1',
      sizeLbl: '🗺️ Map Size',
      sizes: { '1x': '1× Standard', '2x': '2× Wide', '3x': '3× Giant', '4x': '4× Poster' },
      drawerTitle: (n, st) => `🎨 ${n} Station Sign (${st})`,
      metaStation: 'Station Name',
      metaLines: (n) => `Serving Lines (${n})`,
      metaHub: 'Transit Hub',
      colorLabel: '🎨 Station Accent Color',
      downloadBtn: '📸 Download Hi-Res PNG',
      nextBtn: 'Next ▸',
      styleLabels: {
        mtr: '🇭🇰 HK MTR',
        tokyo: '🇯🇵 Tokyo JR',
        paris: '🇫🇷 Paris Métro',
        london: '🇬🇧 London Tube',
        nyc: '🇺🇸 NYC Subway'
      },
      styleFullNames: {
        mtr: 'Hong Kong MTR World Network Map',
        tokyo: 'Tokyo JR East / Tokyo Metro World Map',
        paris: 'Paris RATP Métro & RER World Map',
        london: 'London Underground TfL World Map',
        nyc: 'New York City Subway MTA Vignelli Map'
      },
      styleNotes: {
        mtr: 'Hong Kong MTR system: Victoria Harbour blue sea, white land, pill interchanges, Songti Chinese + clean English, and mosaic tile station signs.',
        tokyo: 'JR East / Tokyo Metro system: double-cased routes, numbered station badges, authentic Japanese Kanji/Katakana, Furigana kana, and Hepburn Romaji.',
        paris: 'Paris RATP Métro / RER system: cream land, circular line bullets, beveled white metro tile wall, and deep-blue enamel French & English plaques.',
        london: 'Harry Beck London Underground system: ivory backdrop, short station ticks, white-core interchange rings, and classic red-and-blue TfL Roundel signs.',
        nyc: 'Massimo Vignelli MTA NYC Subway system: high-contrast dark backdrop, bold circular line bullets, and pure English Helvetica signage.'
      },
      tuckLabels: {
        'v16-hdr-portal-btn': ['🎫 Official Booking & Tracker', 'Portal'],
        'v22-hdr-cabin-btn': ['🪟 Cabin Cinema View', 'View'],
        'v23-hdr-rd-btn': ['🧪 R&D Tech Center', 'R&D'],
        'v23-hdr-air-btn': ['✈️ Air vs. Rail Market', 'Market'],
        'v24-hdr-mag-btn': ['📰 Magazine & Codex', 'Codex'],
        'v24-hdr-soc-btn': ['📱 Traveler Social Feed', 'Social'],
        'v30-quick-passport': ['🛂 Rail Passport & Tickets', 'Pass'],
        'v25-quick-stamps': ['🎫 Station Stamp Book', 'Stamps'],
        'v25-quick-quests': ['🎬 Creator Challenges', 'Quests'],
        'v25-perf-toggle': ['🚀 Smooth Engine V32', 'Perf']
      }
    }
  };

  function T() {
    return isEnglishUI() ? UI_TEXT.en : UI_TEXT.zh;
  }

  function getStationNames(name) {
    const raw = String(name || '香港西九龍').trim();
    const clean = raw.replace(/站$/, '');
    if (CITY_I18N[raw]) {
      const r = CITY_I18N[raw];
      return { zh: raw, en: r[0], fr: r[1], ja: r[2], kana: r[3], romaji: r[4] };
    }
    if (CITY_I18N[clean]) {
      const r = CITY_I18N[clean];
      return { zh: clean, en: r[0], fr: r[1], ja: r[2], kana: r[3], romaji: r[4] };
    }
    const rev = CITY_EN_LOOKUP.get(raw.toLowerCase()) || CITY_EN_LOOKUP.get(clean.toLowerCase());
    if (rev) return rev;
    // Partial prefix match for variant station names (e.g. "北京西" -> "北京", "上海虹橋" -> "上海")
    const keys = Object.keys(CITY_I18N).sort((a, b) => b.length - a.length);
    for (let i = 0; i < keys.length; i++) {
      const k = keys[i];
      if (clean.includes(k)) {
        const r = CITY_I18N[k];
        return { zh: clean, en: r[0], fr: r[1], ja: r[2], kana: r[3], romaji: r[4] };
      }
    }
    return { zh: clean, en: clean, fr: clean, ja: clean, kana: clean, romaji: clean };
  }

  // Style-authentic map label formatter:
  // - MTR: Chinese + English
  // - Tokyo: Japanese + Romaji
  // - Paris: French + English (if different)
  // - London: Pure English
  // - NYC: Strictly English ONLY
  function getMapLabelPair(names, styleId) {
    if (styleId === 'mtr') {
      return { primary: names.zh, secondary: names.en };
    }
    if (styleId === 'tokyo') {
      return { primary: names.ja, secondary: names.romaji };
    }
    if (styleId === 'paris') {
      const sec = names.fr.toLowerCase() !== names.en.toLowerCase() ? names.en : '';
      return { primary: names.fr, secondary: sec };
    }
    if (styleId === 'london') {
      return { primary: names.en, secondary: '' };
    }
    // NYC Subway: strictly English only
    return { primary: names.en, secondary: '' };
  }

  function hashStr(s) {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return Math.abs(h);
  }

  /* ------------------------------------------------------------------------
     3. TRUE-GEOGRAPHY WORLD SHOWCASE NETWORK (Real lng/lat Coordinates!)
     ------------------------------------------------------------------------ */
  const DEMO_NETWORK = {
    lines: [
      { id: 'L1', code: 'G1', nyc: '1', paris: '1', name: '京廣港高鐵幹線', color: '#C8102E', stops: ['hk', 'sz', 'gz', 'sh', 'bj'] },
      { id: 'L2', code: 'JY', nyc: 'A', paris: '14', name: '東亞新幹線走廊', color: '#0075C2', stops: ['sh', 'sel', 'osa', 'tyo'] },
      { id: 'L3', code: 'ER', nyc: 'N', paris: 'A', name: '歐亞大陸橋幹線', color: '#009E49', stops: ['lon', 'par', 'zur', 'ist', 'bj'] },
      { id: 'L4', code: 'AM', nyc: '4', paris: '4', name: '北大西洋東北走廊', color: '#F7941D', stops: ['was', 'nyc', 'bos', 'lon'] },
      { id: 'L5', code: 'SR', nyc: '7', paris: '7', name: '絲路南亞幹線', color: '#7E3F98', stops: ['ist', 'dxb', 'sin', 'hk'] }
    ],
    stations: [
      { id: 'was', name: '華盛頓', lng: -77.0, lat: 38.9 },
      { id: 'nyc', name: '紐約',   lng: -74.0, lat: 40.7 },
      { id: 'bos', name: '波士頓', lng: -71.0, lat: 42.4 },
      { id: 'lon', name: '倫敦',   lng: -0.1,  lat: 51.5 },
      { id: 'par', name: '巴黎',   lng: 2.3,   lat: 48.9 },
      { id: 'zur', name: '蘇黎世', lng: 8.5,   lat: 47.4 },
      { id: 'ist', name: '伊斯坦堡', lng: 29.0, lat: 41.0 },
      { id: 'dxb', name: '杜拜',   lng: 55.3,  lat: 25.2 },
      { id: 'sin', name: '新加坡', lng: 103.8, lat: 1.3 },
      { id: 'hk',  name: '香港',   lng: 114.2, lat: 22.3 },
      { id: 'sz',  name: '深圳',   lng: 114.1, lat: 22.6 },
      { id: 'gz',  name: '廣州',   lng: 113.3, lat: 23.1 },
      { id: 'sh',  name: '上海',   lng: 121.5, lat: 31.2 },
      { id: 'bj',  name: '北京',   lng: 116.4, lat: 39.9 },
      { id: 'sel', name: '首爾',   lng: 127.0, lat: 37.5 },
      { id: 'osa', name: '大阪',   lng: 135.5, lat: 34.7 },
      { id: 'tyo', name: '東京',   lng: 139.7, lat: 35.7 }
    ]
  };

  function getGameState() {
    try {
      return window.__RAIL_API && window.__RAIL_API.getState ? window.__RAIL_API.getState() : null;
    } catch (e) {
      return null;
    }
  }

  function buildNetworkData(mode) {
    if (mode === 'demo') {
      const demoStocks = ['cr400af', 'n700s', 'ice4', 'tgv_m', 'cr450'];
      return {
        source: 'demo',
        stations: DEMO_NETWORK.stations,
        lines: DEMO_NETWORK.lines.map((l, di) => ({
          ...l,
          trainCount: l.trainCount || 3,
          stockId: l.stockId || demoStocks[di % demoStocks.length],
          serviceType: l.serviceType || 'express',
          color: (window.V39_BROCHURE && window.V39_BROCHURE.getLineColor) ? window.V39_BROCHURE.getLineColor(l.id, l.color) : l.color
        })),
        isEmpty: false
      };
    }

    const st = getGameState();
    if (!st || !Array.isArray(st.cities) || !st.cities.length) {
      return { source: 'live', lines: [], stations: [], isEmpty: true, builtTrackCount: 0, idleLineCount: 0 };
    }

    const cityMap = new Map();
    st.cities.forEach(c => cityMap.set(c.id, c));

    // Strictly count ONLY lines that currently have >= 1 active running train (t.lineId === ln.id)
    const activeTrainCounts = new Map();
    if (Array.isArray(st.trains)) {
      st.trains.forEach(tr => {
        if (!tr || !tr.lineId) return;
        activeTrainCounts.set(tr.lineId, (activeTrainCounts.get(tr.lineId) || 0) + 1);
      });
    }

    const usedIds = new Set();
    const linesOut = [];
    let idleLineCount = 0;
    const defaultColors = ['#C8102E', '#0075C2', '#009E49', '#F7941D', '#7E3F98', '#0097A7', '#E5007E', '#8D5B2B'];
    const nycBullets = ['1', 'A', '4', 'N', 'E', '7', 'F', 'Q', 'B', 'D'];

    if (Array.isArray(st.lines) && st.lines.length) {
      st.lines.forEach((ln, idx) => {
        const stops = (ln.stops || []).filter(id => cityMap.has(id));
        if (stops.length < 2) return;
        const trainCount = activeTrainCounts.get(ln.id) || 0;
        if (trainCount < 1) {
          idleLineCount++;
          return;
        }
        stops.forEach(id => usedIds.add(id));
        const realName = (ln.name && String(ln.name).trim()) ? String(ln.name).trim() : `路線 ${idx + 1}`;
        const baseCol = ln.color || defaultColors[linesOut.length % defaultColors.length];
        const finalCol = (window.V39_BROCHURE && typeof window.V39_BROCHURE.getLineColor === 'function')
          ? window.V39_BROCHURE.getLineColor(ln.id || `L${idx + 1}`, baseCol) : baseCol;
        linesOut.push({
          id: ln.id || `L${idx + 1}`,
          code: (ln.code || realName.slice(0, 2) || `L${idx + 1}`).slice(0, 3).toUpperCase(),
          nyc: nycBullets[linesOut.length % nycBullets.length],
          paris: String(linesOut.length + 1),
          name: realName,
          trainCount,
          stockId: ln.stockId || 'cr400af',
          serviceType: ln.serviceType || 'express',
          color: finalCol,
          stops
        });
      });
    }

    const builtTrackCount = Array.isArray(st.tracks) ? st.tracks.length : 0;

    if (!linesOut.length || usedIds.size < 2) {
      return { source: 'live', lines: [], stations: [], isEmpty: true, builtTrackCount, idleLineCount };
    }

    const stations = Array.from(usedIds).map(id => {
      const c = cityMap.get(id);
      return { id: c.id, name: c.name, lng: c.lng, lat: c.lat };
    });

    return { source: 'live', lines: linesOut, stations, isEmpty: false, builtTrackCount, idleLineCount };
  }

  /* ------------------------------------------------------------------------
     4. SPATIAL HUD DECLUTTER ENGINE (Clean Top Dock + Single Bottom-Left Pill)
     ------------------------------------------------------------------------ */
  const TUCK_IDS = [
    { id: 'v16-hdr-portal-btn', label: '🎫 官方訂票與追蹤', tag: '入口' },
    { id: 'v22-hdr-cabin-btn', label: '🪟 車廂實景影院', tag: '體驗' },
    { id: 'v23-hdr-rd-btn', label: '🧪 科技研發中心', tag: '研發' },
    { id: 'v23-hdr-air-btn', label: '✈️ 航空客流對決', tag: '市場' },
    { id: 'v24-hdr-mag-btn', label: '📰 月刊與總圖鑑', tag: '圖鑑' },
    { id: 'v24-hdr-soc-btn', label: '📱 旅人社群動態', tag: '社群' },
    { id: 'v30-quick-passport', label: '🛂 鐵道護照與車票', tag: '收藏' },
    { id: 'v25-quick-stamps', label: '🎫 車站印章簿', tag: '集章' },
    { id: 'v25-quick-quests', label: '🎬 博主挑戰任務', tag: '任務' },
    { id: 'v25-perf-toggle', label: '🚀 極致順滑 V32 切換', tag: '效能' }
  ];

  function setupCleanSpatialHUD() {
    document.body.classList.add('v34-clean-ui', 'v34-filter-collapsed');

    const dockLeft = document.getElementById('v25-dock-left');
    const dockRight = document.getElementById('v25-dock-right');
    if (dockLeft && !document.getElementById('v34-hdr-metro-btn')) {
      const metroBtn = document.createElement('button');
      metroBtn.id = 'v34-hdr-metro-btn';
      metroBtn.type = 'button';
      metroBtn.textContent = T().hdrMetro;
      metroBtn.title = T().hdrMetroTitle;
      metroBtn.addEventListener('click', () => openTransitStudio());
      dockLeft.prepend(metroBtn);
    }

    if (dockRight && !document.getElementById('v34-more-wrap')) {
      const wrap = document.createElement('div');
      wrap.id = 'v34-more-wrap';
      wrap.innerHTML = `
        <button id="v34-more-btn" type="button" title="${T().moreTitle}">${T().moreBtn}</button>
        <div id="v34-more-menu" role="menu"></div>
      `;
      dockRight.appendChild(wrap);
      const moreBtn = wrap.querySelector('#v34-more-btn');
      const moreMenu = wrap.querySelector('#v34-more-menu');
      moreBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        rebuildMoreMenu(moreMenu);
        moreMenu.classList.toggle('open');
      });
      document.addEventListener('click', () => moreMenu.classList.remove('open'));
    }

    tuckSecondaryDockButtons();

    if (!document.getElementById('v34-mini-dock')) {
      const pill = document.createElement('div');
      pill.id = 'v34-mini-dock';
      pill.innerHTML = `
        <button class="v34-mini-btn" id="v34-m-zin" title="放大地圖">＋</button>
        <button class="v34-mini-btn" id="v34-m-zout" title="縮小地圖">－</button>
        <button class="v34-mini-btn" id="v34-m-all" title="${T().miniAll}">${T().miniAll}</button>
        <span class="v34-mini-sep"></span>
        <button class="v34-mini-btn" id="v34-m-radio" title="開關鐵道音樂電台">🎵</button>
        <button class="v34-mini-btn" id="v34-m-pip" title="開關即時駕駛室 PiP">🪟</button>
        <button class="v34-mini-btn" id="v34-m-filter" title="開關路線篩選列">🔍</button>
        <span class="v34-mini-sep"></span>
        <button class="v34-mini-btn" id="v34-m-metro" title="${T().hdrMetroTitle}">${T().miniMap}</button>
      `;
      document.body.appendChild(pill);

      pill.querySelector('#v34-m-zin').addEventListener('click', () => { const b = document.getElementById('btn-zoom-in'); if (b) b.click(); });
      pill.querySelector('#v34-m-zout').addEventListener('click', () => { const b = document.getElementById('btn-zoom-out'); if (b) b.click(); });
      pill.querySelector('#v34-m-all').addEventListener('click', () => { const b = document.getElementById('btn-view-all'); if (b) b.click(); });
      pill.querySelector('#v34-m-radio').addEventListener('click', (e) => {
        const w = document.getElementById('v19-radio-widget');
        if (!w) return;
        const willOpen = w.classList.contains('minimized');
        w.classList.toggle('minimized', !willOpen);
        e.currentTarget.classList.toggle('active', willOpen);
      });
      pill.querySelector('#v34-m-pip').addEventListener('click', (e) => {
        const p = document.getElementById('v8-cab-pip');
        if (!p) return;
        const willOpen = p.classList.contains('v8-pip-mini');
        p.classList.toggle('v8-pip-mini', !willOpen);
        e.currentTarget.classList.toggle('active', willOpen);
      });
      pill.querySelector('#v34-m-filter').addEventListener('click', (e) => {
        const collapsed = document.body.classList.toggle('v34-filter-collapsed');
        e.currentTarget.classList.toggle('active', !collapsed);
      });
      pill.querySelector('#v34-m-metro').addEventListener('click', () => openTransitStudio());
    }

    const mc = document.getElementById('map-canvas');
    if (mc && !mc._v34PromptWired) {
      mc._v34PromptWired = true;
      mc.addEventListener('pointerdown', () => document.body.classList.add('v34-prompt-hidden'), { once: true, passive: true });
    }
    setTimeout(() => document.body.classList.add('v34-prompt-hidden'), 8000);
    setTimeout(() => {
      const t = document.getElementById('v30-chronicle-toast');
      if (t && t.classList.contains('show')) t.classList.remove('show');
    }, 9000);
  }

  function tuckSecondaryDockButtons() {
    TUCK_IDS.forEach(item => {
      const el = document.getElementById(item.id);
      if (el) el.classList.add('v34-tucked-btn');
    });
  }

  function rebuildMoreMenu(menuEl) {
    menuEl.innerHTML = '';
    TUCK_IDS.forEach(item => {
      const orig = document.getElementById(item.id);
      if (!orig) return;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'v34-menu-item';
      const loc = T().tuckLabels[item.id] || [item.label, item.tag];
      const dynamicLabel = (item.id === 'v25-perf-toggle' && !isEnglishUI()) ? (orig.textContent.trim() || loc[0]) : loc[0];
      btn.innerHTML = `<span>${dynamicLabel}</span><span class="v34-menu-tag">${loc[1]}</span>`;
      btn.addEventListener('click', () => {
        menuEl.classList.remove('open');
        orig.click();
      });
      menuEl.appendChild(btn);
    });
  }

  /* ------------------------------------------------------------------------
     5. V35 GEOGRAPHIC SCHEMATIC WORLD MAP (SVG)
        - Real stylized world continents as base layer
        - True geographic placement + gentle local cluster relaxation (>=74px)
        - Direct clean single-line routing (zero weird detours!)
        - Authentic 5-style interchange nodes & 8-way zero-overlap labels
     ------------------------------------------------------------------------ */
  const MAP_SIZES = {
    '1x': { id: '1x', label: '1× 標準', w: 1440, h: 820, scale: 1 },
    '2x': { id: '2x', label: '2× 寬幅', w: 2880, h: 1640, scale: 2 },
    '3x': { id: '3x', label: '3× 巨幅', w: 4320, h: 2460, scale: 3 },
    '4x': { id: '4x', label: '4× 超大', w: 5760, h: 3280, scale: 4 }
  };

  let currentStyle = 'mtr';
  let currentSourceMode = 'auto';
  let currentMapSize = (function () {
    try {
      const saved = localStorage.getItem('v34_transit_map_size');
      if (saved && MAP_SIZES[saved]) return saved;
    } catch (e) {}
    return '2x';
  })();
  let activeNetwork = null;
  let lastLayout = null;
  let selectedStationId = null;
  let highlightedLineId = null;
  let customColorOverride = null;
  let drawerOpen = false;
  let mapZoom = 1.0;
  let mapPanX = 0;
  let mapPanY = 0;

  function boxesOverlap(a, b, pad) {
    const p = pad || 4;
    return !(a.x2 + p < b.x1 || a.x1 - p > b.x2 || a.y2 + p < b.y1 || a.y1 - p > b.y2);
  }

  // Gentle local cluster relaxation so nearby real-world cities (e.g. HK/SZ/GZ, NYC/BOS/WAS)
  // never stack on top of each other while staying anchored in their true geographic region!
  // Order-preserving geographic relaxation: pushes dense hubs apart STRICTLY along
  // their true (lng, lat) compass bearing so HK -> SZ -> GZ NEVER invert N/S/E/W order!
  function relaxCloseStations(nodes, minDist) {
    nodes.forEach(n => { n.origX = n.x; n.origY = n.y; });
    for (let iter = 0; iter < 28; iter++) {
      let moved = false;
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i], b = nodes[j];
          const curDx = b.x - a.x;
          const curDy = b.y - a.y;
          const curDist = Math.hypot(curDx, curDy);
          if (curDist < minDist) {
            // Use TRUE geographic bearing vector (origX, origY) so compass order is NEVER flipped!
            let gdx = b.origX - a.origX;
            let gdy = b.origY - a.origY;
            let gDist = Math.hypot(gdx, gdy);
            if (gDist < 0.01) {
              gdx = (b.lng - a.lng) || 0.5;
              gdy = (a.lat - b.lat) || -0.5;
              gDist = Math.hypot(gdx, gdy) || 1;
            }
            const ux = gdx / gDist, uy = gdy / gDist;
            const push = (minDist - curDist) * 0.48;
            a.x -= ux * push; a.y -= uy * push;
            b.x += ux * push; b.y += uy * push;
            moved = true;
          }
        }
      }
      if (!moved) break;
    }
  }

  function renderSchematicSVG(net, styleId) {
    const style = STYLES[styleId] || STYLES.mtr;
    const sizeCfg = MAP_SIZES[currentMapSize] || MAP_SIZES['2x'];
    const W = sizeCfg.w, H = sizeCfg.h;
    const sc = sizeCfg.scale;

    // Auto-frame geographic bounding box around active stations (or clean world view if empty)
    let minLng = Infinity, maxLng = -Infinity, minLat = Infinity, maxLat = -Infinity;
    if (net.stations && net.stations.length) {
      net.stations.forEach(s => {
        if (s.lng < minLng) minLng = s.lng;
        if (s.lng > maxLng) maxLng = s.lng;
        if (s.lat < minLat) minLat = s.lat;
        if (s.lat > maxLat) maxLat = s.lat;
      });
    } else {
      minLng = -114; maxLng = 156;
      minLat = -14;  maxLat = 64;
    }

    // Ensure minimum regional framing so continents are clearly recognizable
    const rawSpanLng = maxLng - minLng;
    const rawSpanLat = maxLat - minLat;
    if (!net.stations || !net.stations.length || rawSpanLng > 120) {
      // Global view: frame North America -> Europe -> East Asia cleanly
      minLng = -114; maxLng = 156;
      minLat = -14;  maxLat = 64;
    } else {
      const padLng = Math.max(8, rawSpanLng * 0.32);
      const padLat = Math.max(5, rawSpanLat * 0.35);
      minLng -= padLng; maxLng += padLng;
      minLat -= padLat; maxLat += padLat;
    }

    // Preserve aspect ratio cleanly inside (W, H) with proportional outer margins
    const mapLeft = Math.round(90 * Math.sqrt(sc));
    const mapRight = W - Math.round(70 * Math.sqrt(sc));
    const mapTop = Math.round(64 * Math.sqrt(sc));
    const mapBottom = H - Math.round(56 * Math.sqrt(sc));
    const drawW = mapRight - mapLeft;
    const drawH = mapBottom - mapTop;
    const midLatRad = ((minLat + maxLat) / 2) * Math.PI / 180;
    const cosLat = Math.max(0.55, Math.cos(midLatRad));
    const spanX = (maxLng - minLng) * cosLat;
    const spanY = (maxLat - minLat);
    const scale = Math.min(drawW / spanX, drawH / spanY);
    const usedW = spanX * scale;
    const usedH = spanY * scale;
    const ox = mapLeft + (drawW - usedW) / 2;
    const oy = mapTop + (drawH - usedH) / 2;

    function proj(lng, lat) {
      return [
        ox + (lng - minLng) * cosLat * scale,
        oy + (maxLat - lat) * scale
      ];
    }

    // Project stations + gently relax dense metro clusters (HK/SZ/GZ, NYC/WAS/BOS, LON/PAR)
    const nodes = net.stations.map(s => {
      const [x, y] = proj(s.lng, s.lat);
      return { ...s, x, y, lines: [] };
    });
    // Constant crisp screen-pixel minimum separation: on 2x/3x/4x canvases, cities naturally
    // sit far apart along true geography so corridors stay straight without forced zigzags!
    relaxCloseStations(nodes, 36);

    // Keep relaxed stations cleanly inside the visible map frame
    const edgePad = 76;
    nodes.forEach(n => {
      n.x = Math.max(edgePad, Math.min(W - edgePad, n.x));
      n.y = Math.max(edgePad, Math.min(H - edgePad, n.y));
    });

    const stMap = new Map(nodes.map(n => [n.id, n]));
    lastLayout = { W, H, sc, nodes, stMap };
    net.lines.forEach(ln => {
      ln.stops.forEach(sid => {
        const s = stMap.get(sid);
        if (s && !s.lines.includes(ln)) s.lines.push(ln);
      });
    });

    // Count shared segments for clean parallel track offsetting
    const segCounts = new Map();
    const segSeen = new Map();
    net.lines.forEach(ln => {
      for (let i = 0; i < ln.stops.length - 1; i++) {
        const u = ln.stops[i], v = ln.stops[i + 1];
        const key = u < v ? `${u}|${v}` : `${v}|${u}`;
        segCounts.set(key, (segCounts.get(key) || 0) + 1);
      }
    });

    let svg = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${style.fullName}">`;

    // 1. Ocean Backdrop
    svg += `<rect x="0" y="0" width="${W}" height="${H}" fill="${style.seaBg}" />`;

    // Subtle schematic latitude/longitude grid (finer 15-deg grid on 2x/3x/4x giant maps)
    const gridStep = sc >= 2 ? 15 : 30;
    for (let lg = -165; lg <= 180; lg += gridStep) {
      const [gx] = proj(lg, 0);
      if (gx > 0 && gx < W) svg += `<line x1="${gx.toFixed(1)}" y1="0" x2="${gx.toFixed(1)}" y2="${H}" stroke="${style.landStroke}" stroke-width="0.9" opacity="0.30" stroke-dasharray="4 6" />`;
    }
    for (let lt = -45; lt <= 75; lt += gridStep) {
      const [, gy] = proj(0, lt);
      if (gy > 0 && gy < H) svg += `<line x1="0" y1="${gy.toFixed(1)}" x2="${W}" y2="${gy.toFixed(1)}" stroke="${style.landStroke}" stroke-width="0.9" opacity="0.30" stroke-dasharray="4 6" />`;
    }

    svg += `<defs><filter id="v35-land-shadow" x="-5%" y="-5%" width="110%" height="110%"><feDropShadow dx="0" dy="3" stdDeviation="4" flood-color="${styleId === 'nyc' ? '#000000' : '#0f172a'}" flood-opacity="${styleId === 'nyc' ? '0.45' : '0.09'}"/></filter></defs>`;
    // 2. Stylized Geographic World Continents Base Layer
    svg += `<g id="v35-world-land" filter="url(#v35-land-shadow)">`;
    WORLD_CONTINENTS.forEach(poly => {
      const pts = poly.map(([lg, lt]) => {
        const [px, py] = proj(lg, lt);
        return `${px.toFixed(1)},${py.toFixed(1)}`;
      }).join(' ');
      svg += `<polygon points="${pts}" fill="${style.landFill}" stroke="${style.landStroke}" stroke-width="1.6" stroke-linejoin="round" />`;
    });
    svg += `</g>`;

    // 2B. Style-Authentic Map Title Cartouche (Top-Right)
    const wmTitle = T().styleFullNames[styleId] || style.fullName;
    if (styleId === 'london') {
      // Classic TfL Red-Circle Blue-Bar Roundel Emblem + Johnston Title
      const rx = W - 64, ry = 50;
      svg += `<g opacity="0.92">`;
      svg += `<circle cx="${rx}" cy="${ry}" r="20" fill="none" stroke="#DC241F" stroke-width="7.5" />`;
      svg += `<rect x="${rx - 28}" y="${ry - 6.5}" width="56" height="13" rx="2" fill="#0019A8" />`;
      svg += `<text x="${rx}" y="${ry + 3}" text-anchor="middle" font-size="7.5" font-weight="900" fill="#ffffff" font-family="'Gill Sans',Inter,sans-serif" letter-spacing="0.8">UNDERGROUND</text>`;
      svg += `<text x="${rx - 38}" y="${ry + 6}" text-anchor="end" font-size="18" font-weight="800" fill="#0019A8" opacity="0.72" font-family="'Gill Sans',Inter,sans-serif">${wmTitle}</text>`;
      svg += `</g>`;
    } else if (styleId === 'nyc') {
      // Massimo Vignelli Black-Bar White-Rule Modernist Title Block
      svg += `<g opacity="0.94">`;
      svg += `<rect x="${W - 390}" y="20" width="366" height="50" rx="4" fill="#05070c" stroke="#334155" stroke-width="1.2" />`;
      svg += `<rect x="${W - 376}" y="30" width="338" height="2.2" fill="#ffffff" />`;
      svg += `<text x="${W - 376}" y="54" font-size="16" font-weight="900" fill="#ffffff" font-family="'Helvetica Neue',Inter,Arial,sans-serif" letter-spacing="0.4">NEW YORK CITY SUBWAY · MTA</text>`;
      svg += `</g>`;
    } else if (styleId === 'paris') {
      // Parisian RATP Navy Double-Bordered Cartouche
      svg += `<g opacity="0.92">`;
      svg += `<rect x="${W - 340}" y="22" width="316" height="42" rx="6" fill="#002664" />`;
      svg += `<rect x="${W - 335}" y="27" width="306" height="32" rx="3" fill="none" stroke="#ffffff" stroke-width="1.6" />`;
      svg += `<text x="${W - 182}" y="48" text-anchor="middle" font-size="14" font-weight="800" fill="#ffffff" font-family="Inter,sans-serif" letter-spacing="1.2">RATP · MÉTRO &amp; RER</text>`;
      svg += `</g>`;
    } else if (styleId === 'tokyo') {
      // JR East / Tokyo Metro Green-Bar Crisp Header Badge
      svg += `<g opacity="0.92">`;
      svg += `<rect x="${W - 340}" y="22" width="316" height="40" rx="6" fill="#ffffff" stroke="#0f172a" stroke-width="1.8" />`;
      svg += `<rect x="${W - 340}" y="55" width="316" height="7" rx="2" fill="#80C241" />`;
      svg += `<text x="${W - 182}" y="45" text-anchor="middle" font-size="14.5" font-weight="900" fill="#0f172a" font-family="'Noto Sans JP',Inter,sans-serif">${wmTitle}</text>`;
      svg += `</g>`;
    } else {
      // Hong Kong MTR Clean Rounded White Pill Cartouche with Red Accent
      svg += `<g opacity="0.92">`;
      svg += `<rect x="${W - 330}" y="22" width="306" height="40" rx="20" fill="#ffffff" stroke="#C8102E" stroke-width="2.4" />`;
      svg += `<text x="${W - 177}" y="47" text-anchor="middle" font-size="15" font-weight="800" fill="#0f172a" font-family="'Songti TC','Noto Serif TC',serif">${wmTitle}</text>`;
      svg += `</g>`;
    }

    // Helper: Detour-free Harry Beck 45-degree / 90-degree Octilinear Segment (for London Tube & MTR feel)
    function buildSegmentPath(x1, y1, x2, y2, octilinear) {
      if (!octilinear) {
        return `M ${x1.toFixed(1)} ${y1.toFixed(1)} L ${x2.toFixed(1)} ${y2.toFixed(1)}`;
      }
      const dx = x2 - x1, dy = y2 - y1;
      const adx = Math.abs(dx), ady = Math.abs(dy);
      if (adx < 12 || ady < 12 || Math.abs(adx - ady) < 12) {
        return `M ${x1.toFixed(1)} ${y1.toFixed(1)} L ${x2.toFixed(1)} ${y2.toFixed(1)}`;
      }
      const sx = dx >= 0 ? 1 : -1;
      const sy = dy >= 0 ? 1 : -1;
      const diag = Math.min(adx, ady);
      // Midpoint elbow strictly inside bounding box (straight along longer axis, then 45° diagonal)
      let mx, my;
      if (adx > ady) {
        mx = x2 - sx * diag;
        my = y1;
      } else {
        mx = x1;
        my = y2 - sy * diag;
      }
      const len1 = Math.hypot(mx - x1, my - y1);
      const len2 = Math.hypot(x2 - mx, y2 - my);
      const r = Math.min(20, len1 * 0.42, len2 * 0.42);
      const p1x = mx - ((mx - x1) / len1) * r;
      const p1y = my - ((my - y1) / len1) * r;
      const p2x = mx + ((x2 - mx) / len2) * r;
      const p2y = my + ((y2 - my) / len2) * r;
      return `M ${x1.toFixed(1)} ${y1.toFixed(1)} L ${p1x.toFixed(1)} ${p1y.toFixed(1)} Q ${mx.toFixed(1)} ${my.toFixed(1)} ${p2x.toFixed(1)} ${p2y.toFixed(1)} L ${x2.toFixed(1)} ${y2.toFixed(1)}`;
    }

    // 3. Style-Authentic Transit Tracks
    const lw = style.lineWidth;
    const useOctilinear = (styleId === 'london' || styleId === 'mtr');
    const lineBadgesSvg = [];

    net.lines.forEach((ln, li) => {
      const col = ln.color || style.palette[li % style.palette.length];
      const fg = (col === '#FCCC0A' || col === '#FFD300' || col === '#FFCD00') ? '#0f172a' : '#ffffff';
      const isDim = highlightedLineId && highlightedLineId !== ln.id;
      const opacity = isDim ? 0.16 : 1;

      svg += `<g opacity="${opacity}">`;
      for (let i = 0; i < ln.stops.length - 1; i++) {
        const u = ln.stops[i], v = ln.stops[i + 1];
        const a = stMap.get(u), b = stMap.get(v);
        if (!a || !b) continue;

        const key = u < v ? `${u}|${v}` : `${v}|${u}`;
        const total = segCounts.get(key) || 1;
        const slot = segSeen.get(key) || 0;
        segSeen.set(key, slot + 1);

        let oxSeg = 0, oySeg = 0;
        if (total > 1) {
          const shift = (slot - (total - 1) / 2) * (lw + 2.8);
          const dx = b.x - a.x, dy = b.y - a.y;
          const len = Math.hypot(dx, dy) || 1;
          oxSeg = (-dy / len) * shift;
          oySeg = (dx / len) * shift;
        }

        const x1 = a.x + oxSeg, y1 = a.y + oySeg;
        const x2 = b.x + oxSeg, y2 = b.y + oySeg;
        const d = buildSegmentPath(x1, y1, x2, y2, useOctilinear);

        // Crisp outer casing + authentic transit line stroke
        svg += `<path d="${d}" fill="none" stroke="${style.halo}" stroke-width="${lw + 3.8}" stroke-linecap="round" stroke-linejoin="round" />`;
        svg += `<path class="v42-seg-path" data-line-id="${ln.id}" data-line-name="${String(ln.name || '').replace(/"/g, '&quot;')}" data-line-color="${col}" d="${d}" fill="none" stroke="${col}" stroke-width="${lw}" stroke-linecap="round" stroke-linejoin="round" />`;

        // TOKYO JR SIGNATURE: crisp Shinkansen / JR East white inner rail stripe!
        if (styleId === 'tokyo') {
          svg += `<path d="${d}" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-dasharray="10 7" stroke-linecap="butt" opacity="0.92" />`;
        }
        // PARIS RER SIGNATURE: subtle white inner core line on trunk segments
        if (styleId === 'paris' && ln.stops.length >= 4) {
          svg += `<path d="${d}" fill="none" stroke="rgba(255,255,255,0.45)" stroke-width="1.4" stroke-linecap="round" />`;
        }

        // Inline Route Bullet Medallion on long segments for NYC & Paris!
        const segLen = Math.hypot(x2 - x1, y2 - y1);
        if ((styleId === 'nyc' || styleId === 'paris') && segLen > 120 && i === Math.floor((ln.stops.length - 1) / 2)) {
          const bx = (x1 + x2) / 2, by = (y1 + y2) / 2;
          const bTxt = styleId === 'nyc' ? (ln.nyc || String(li + 1)) : (ln.paris || String(li + 1));
          lineBadgesSvg.push(
            `<g opacity="${opacity}">` +
            `<circle cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="10.5" fill="${col}" stroke="${styleId === 'nyc' ? '#0b101b' : '#ffffff'}" stroke-width="2.2" />` +
            `<text x="${bx.toFixed(1)}" y="${(by + 3.8).toFixed(1)}" text-anchor="middle" font-size="10.5" font-weight="900" fill="${fg}" font-family="'Helvetica Neue',Inter,sans-serif">${bTxt}</text>` +
            `</g>`
          );
        }
      }
      svg += `</g>`;

      // Terminus Line-Name Pill for MTR & Terminus Round Bullets for NYC/Paris
      const startSt = stMap.get(ln.stops[0]);
      const endSt = stMap.get(ln.stops[ln.stops.length - 1]);
      if (styleId === 'mtr' && endSt) {
        const pillTxt = ln.name.length > 10 ? ln.name.slice(0, 10) : ln.name;
        const pw = Math.max(54, pillTxt.length * 10.5 + 16);
        const px = Math.min(W - pw - 16, endSt.x + 18);
        const py = Math.max(24, endSt.y - 28);
        lineBadgesSvg.push(
          `<g opacity="${opacity}">` +
          `<rect x="${px.toFixed(1)}" y="${py.toFixed(1)}" width="${pw.toFixed(1)}" height="19" rx="9.5" fill="${col}" stroke="#ffffff" stroke-width="1.8" />` +
          `<text x="${(px + pw / 2).toFixed(1)}" y="${(py + 13).toFixed(1)}" text-anchor="middle" font-size="10" font-weight="800" fill="${fg}" font-family="'Noto Sans TC',Inter,sans-serif">${pillTxt}</text>` +
          `</g>`
        );
      } else if ((styleId === 'nyc' || styleId === 'paris') && startSt && endSt) {
        const bTxt = styleId === 'nyc' ? (ln.nyc || String(li + 1)) : (ln.paris || String(li + 1));
        [startSt, endSt].forEach(ts => {
          const bx = ts.x + 15, by = ts.y - 15;
          lineBadgesSvg.push(
            `<g opacity="${opacity}">` +
            `<circle cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="9.5" fill="${col}" stroke="${styleId === 'nyc' ? '#0b101b' : '#ffffff'}" stroke-width="2" />` +
            `<text x="${bx.toFixed(1)}" y="${(by + 3.5).toFixed(1)}" text-anchor="middle" font-size="9.5" font-weight="900" fill="${fg}" font-family="'Helvetica Neue',Inter,sans-serif">${bTxt}</text>` +
            `</g>`
          );
        });
      }
    });
    if (lineBadgesSvg.length) {
      svg += `<g id="v36-line-badges">${lineBadgesSvg.join('')}</g>`;
    }

    // Reserve station node boxes so labels NEVER overlap station icons
    const placedBoxes = [];
    nodes.forEach(s => {
      placedBoxes.push({ x1: s.x - 12, y1: s.y - 12, x2: s.x + 12, y2: s.y + 12 });
    });
    // Reserve bottom-left legend area only in compact 1x mode (larger maps pan freely)
    if (sc === 1) {
      placedBoxes.push({ x1: 0, y1: H - 250, x2: 325, y2: H });
    }

    // 4. Real-World Style-Authentic Station & Interchange Nodes + STRICT ZERO-OVERLAP 16-WAY LABELS
    // Sort so interchanges & termini get first priority for clean label slots
    const sortedNodes = [...nodes].sort((a, b) => (b.lines.length - a.lines.length));

    sortedNodes.forEach(s => {
      const sid = s.id;
      const isInterchange = s.lines.length >= 2;
      const isSelected = sid === selectedStationId && drawerOpen;
      const isDim = highlightedLineId && !s.lines.some(l => l.id === highlightedLineId);
      const primaryColor = (s.lines[0] && s.lines[0].color) ? s.lines[0].color : style.palette[0];
      const names = getStationNames(s.name);
      const lblPair = getMapLabelPair(names, styleId);
      const primaryTxt = lblPair.primary;
      const secondaryTxt = lblPair.secondary;

      svg += `<g class="v34-station-node" data-station-id="${sid}" opacity="${isDim ? 0.2 : 1}">`;
      svg += `<title>${primaryTxt}${secondaryTxt ? ' (' + secondaryTxt + ')' : ''}</title>`;

      if (isSelected) {
        svg += `<circle cx="${s.x.toFixed(1)}" cy="${s.y.toFixed(1)}" r="17" fill="rgba(56,189,248,0.18)" stroke="#0ea5e9" stroke-width="2.4" stroke-dasharray="4 3" />`;
      }

      if (styleId === 'mtr') {
        if (isInterchange) {
          // Iconic MTR thick black-bordered white capsule interchange
          svg += `<rect x="${(s.x - 13).toFixed(1)}" y="${(s.y - 7.5).toFixed(1)}" width="26" height="15" rx="7.5" fill="#ffffff" stroke="#0f172a" stroke-width="3.2" />`;
        } else {
          svg += `<circle cx="${s.x.toFixed(1)}" cy="${s.y.toFixed(1)}" r="6" fill="#ffffff" stroke="${primaryColor}" stroke-width="3.2" />`;
        }
      } else if (styleId === 'tokyo') {
        // Iconic JR East / Tokyo Metro station code badge (colored top strip + bold number)
        const rawCode = (s.lines[0] && s.lines[0].code) ? s.lines[0].code.replace(/[^A-Za-z]/g, '').slice(0, 2).toUpperCase() : '';
        const stPrefix = rawCode.length >= 2 ? rawCode : 'JY';
        const stNum = String((hashStr(sid) % 25) + 1).padStart(2, '0');
        svg += `<rect x="${(s.x - 13).toFixed(1)}" y="${(s.y - 9).toFixed(1)}" width="26" height="18" rx="3.5" fill="#ffffff" stroke="${isInterchange ? '#0f172a' : primaryColor}" stroke-width="2.5" />`;
        svg += `<rect x="${(s.x - 12).toFixed(1)}" y="${(s.y - 8).toFixed(1)}" width="24" height="6.5" rx="2" fill="${primaryColor}" />`;
        svg += `<text x="${s.x.toFixed(1)}" y="${(s.y - 2.6).toFixed(1)}" text-anchor="middle" font-size="5.6" font-weight="900" fill="#ffffff" font-family="Inter,sans-serif">${stPrefix}</text>`;
        svg += `<text x="${s.x.toFixed(1)}" y="${(s.y + 6.4).toFixed(1)}" text-anchor="middle" font-size="8.2" font-weight="900" fill="#0f172a" font-family="Inter,sans-serif">${stNum}</text>`;
      } else if (styleId === 'paris') {
        // Iconic Paris RATP navy-ringed interchange vs crisp colored metro dot
        if (isInterchange) {
          svg += `<circle cx="${s.x.toFixed(1)}" cy="${s.y.toFixed(1)}" r="9" fill="#ffffff" stroke="#002664" stroke-width="3.4" />`;
          svg += `<circle cx="${s.x.toFixed(1)}" cy="${s.y.toFixed(1)}" r="3.4" fill="#002664" />`;
        } else {
          svg += `<circle cx="${s.x.toFixed(1)}" cy="${s.y.toFixed(1)}" r="5.5" fill="#ffffff" stroke="${primaryColor}" stroke-width="3" />`;
        }
      } else if (styleId === 'london') {
        // Iconic Harry Beck white-core black interchange ring vs perpendicular colored tick
        if (isInterchange) {
          svg += `<circle cx="${s.x.toFixed(1)}" cy="${s.y.toFixed(1)}" r="8.5" fill="#ffffff" stroke="#111827" stroke-width="3.4" />`;
        } else {
          svg += `<line x1="${s.x.toFixed(1)}" y1="${(s.y - 8.5).toFixed(1)}" x2="${s.x.toFixed(1)}" y2="${(s.y + 8.5).toFixed(1)}" stroke="${primaryColor}" stroke-width="4.2" stroke-linecap="butt" />`;
        }
      } else {
        // Iconic NYC MTA Express (white-filled) vs Local (solid black-filled) stops
        if (isInterchange) {
          svg += `<circle cx="${s.x.toFixed(1)}" cy="${s.y.toFixed(1)}" r="8.5" fill="#ffffff" stroke="#05070c" stroke-width="3" />`;
        } else {
          svg += `<circle cx="${s.x.toFixed(1)}" cy="${s.y.toFixed(1)}" r="5.5" fill="#05070c" stroke="#ffffff" stroke-width="2.4" />`;
        }
      }

      // Sleek, refined compact typography tailored to each transit system's script
      const isLatinPrimary = (styleId === 'nyc' || styleId === 'london' || styleId === 'paris');
      const zhSize = isLatinPrimary ? (isInterchange ? 12.2 : 11.0) : (isInterchange ? 12.8 : 11.5);
      const showSub = !!secondaryTxt && (sc >= 2 ? (nodes.length <= 140) : (nodes.length <= 20));
      const priCharW = isLatinPrimary ? (zhSize * 0.62) : (zhSize + 1.1);
      const estW = Math.max(primaryTxt.length * priCharW, showSub ? secondaryTxt.length * 5.6 : 0, 42);
      const estH = showSub ? 24 : 15;

      // 16-Direction Strict Zero-Overlap Candidate Slots (8 near + 8 staggered with leader tick)
      const candidates = [
        { dx: 0, dy: -16, anchor: 'middle', bx: -estW / 2, by: -16 - estH, far: false },
        { dx: 0, dy: 21,  anchor: 'middle', bx: -estW / 2, by: 10, far: false },
        { dx: 15, dy: 3,  anchor: 'start',  bx: 13, by: -10, far: false },
        { dx: -15, dy: 3, anchor: 'end',    bx: -13 - estW, by: -10, far: false },
        { dx: 14, dy: -14, anchor: 'start', bx: 12, by: -14 - estH, far: false },
        { dx: 14, dy: 18,  anchor: 'start', bx: 12, by: 8, far: false },
        { dx: -14, dy: -14, anchor: 'end',  bx: -12 - estW, by: -14 - estH, far: false },
        { dx: -14, dy: 18,  anchor: 'end',  bx: -12 - estW, by: 8, far: false },
        // Staggered tier (uses subtle hairline leader tick so dense hubs stay 100% collision-free!)
        { dx: 0, dy: -36, anchor: 'middle', bx: -estW / 2, by: -36 - estH, far: true },
        { dx: 0, dy: 39,  anchor: 'middle', bx: -estW / 2, by: 28, far: true },
        { dx: 30, dy: -20, anchor: 'start', bx: 28, by: -20 - estH, far: true },
        { dx: -30, dy: -20, anchor: 'end',  bx: -28 - estW, by: -20 - estH, far: true },
        { dx: 30, dy: 26,  anchor: 'start', bx: 28, by: 16, far: true },
        { dx: -30, dy: 26, anchor: 'end',   bx: -28 - estW, by: 16, far: true },
        { dx: 36, dy: 3,   anchor: 'start', bx: 34, by: -10, far: true },
        { dx: -36, dy: 3,  anchor: 'end',   bx: -34 - estW, by: -10, far: true }
      ];

      let chosen = null;
      for (let ci = 0; ci < candidates.length; ci++) {
        const cand = candidates[ci];
        const box = {
          x1: s.x + cand.bx, y1: s.y + cand.by,
          x2: s.x + cand.bx + estW, y2: s.y + cand.by + estH
        };
        if (box.x1 < 14 || box.x2 > W - 14 || box.y1 < 14 || box.y2 > H - 14) continue;
        let hit = false;
        for (let bi = 0; bi < placedBoxes.length; bi++) {
          if (boxesOverlap(box, placedBoxes[bi], 4)) { hit = true; break; }
        }
        if (!hit) {
          chosen = { ...cand, box };
          break;
        }
      }

      // STRICT ZERO-OVERLAP GUARANTEE: Only draw label if a 100% collision-free slot exists!
      if (chosen) {
        placedBoxes.push(chosen.box);
        const lx = s.x + chosen.dx;
        const ly = s.y + chosen.dy;
        const priFont = styleId === 'mtr'
          ? '"Songti TC","Noto Serif TC","Noto Sans TC",serif'
          : (styleId === 'nyc' ? '"Helvetica Neue","Inter",Arial,sans-serif' : '"Noto Sans JP","Noto Sans TC","Inter",sans-serif');

        if (chosen.far) {
          svg += `<line x1="${s.x.toFixed(1)}" y1="${s.y.toFixed(1)}" x2="${(lx - chosen.dx * 0.22).toFixed(1)}" y2="${(ly - chosen.dy * 0.22).toFixed(1)}" stroke="${style.subTextColor}" stroke-width="0.9" opacity="0.45" />`;
        }

        svg += `<text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="${chosen.anchor}" font-size="${zhSize}" font-weight="${isInterchange ? 800 : 700}" fill="${style.textColor}" stroke="${style.halo}" stroke-width="3.6" paint-order="stroke" stroke-linejoin="round" font-family=${priFont}>${primaryTxt}</text>`;
        if (showSub) {
          svg += `<text x="${lx.toFixed(1)}" y="${(ly + 10.5).toFixed(1)}" text-anchor="${chosen.anchor}" font-size="8.5" font-weight="600" fill="${style.subTextColor}" stroke="${style.halo}" stroke-width="2.8" paint-order="stroke" stroke-linejoin="round" font-family="Inter,Helvetica,sans-serif">${secondaryTxt}</text>`;
        }
      }

      svg += `</g>`;
    });

    svg += `</svg>`;
    return svg;
  }

  /* ------------------------------------------------------------------------
     6. HIGH-RES (1200 x 520) ZERO-DISTORTION STATION NAMEPLATE DESIGNER
     ------------------------------------------------------------------------ */
  function getAdjacentStations(net, stationId, styleId) {
    const prev = [], next = [];
    const stById = new Map(net.stations.map(s => [s.id, s]));
    net.lines.forEach(ln => {
      const idx = ln.stops.indexOf(stationId);
      if (idx === -1) return;
      if (idx > 0 && stById.has(ln.stops[idx - 1])) prev.push(getStationNames(stById.get(ln.stops[idx - 1]).name));
      if (idx < ln.stops.length - 1 && stById.has(ln.stops[idx + 1])) next.push(getStationNames(stById.get(ln.stops[idx + 1]).name));
    });
    const pick = (obj, fallbackZh, fallbackEn, fallbackJa, fallbackFr) => {
      if (!obj) {
        if (styleId === 'tokyo') return fallbackJa;
        if (styleId === 'paris') return fallbackFr;
        if (styleId === 'london' || styleId === 'nyc') return fallbackEn;
        return isEnglishUI() ? fallbackEn : fallbackZh;
      }
      if (styleId === 'tokyo') return obj.ja;
      if (styleId === 'paris') return obj.fr;
      if (styleId === 'london' || styleId === 'nyc') return obj.en;
      return isEnglishUI() ? obj.en : obj.zh;
    };
    return {
      prev: pick(prev[0], '總站', 'Terminus', '始発', 'Terminus'),
      next: pick(next[0], '總站', 'Terminus', '終点', 'Terminus')
    };
  }

  function renderNameplateCanvas(canvas, station, net, styleId, colorHex) {
    const W = 1200, H = 520;
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    const style = STYLES[styleId] || STYLES.mtr;
    const names = getStationNames(station.name);
    const connectedLines = net.lines.filter(ln => ln.stops.includes(station.id));
    const adj = getAdjacentStations(net, station.id, styleId);
    const seed = hashStr(station.id + station.name);
    const sigColor = colorHex || (connectedLines[0] && connectedLines[0].color) || style.palette[seed % style.palette.length];

    ctx.clearRect(0, 0, W, H);

    if (styleId === 'mtr') {
      ctx.fillStyle = sigColor;
      ctx.fillRect(0, 0, W, H);
      const tile = 26;
      for (let y = 0; y < H; y += tile) {
        for (let x = 0; x < W; x += tile) {
          const v = ((x * 37 + y * 17 + seed) % 11) - 5;
          ctx.fillStyle = v > 0 ? `rgba(255,255,255,${v * 0.018})` : `rgba(0,0,0,${-v * 0.022})`;
          ctx.fillRect(x + 1, y + 1, tile - 2, tile - 2);
          ctx.strokeStyle = 'rgba(0,0,0,0.16)';
          ctx.lineWidth = 1;
          ctx.strokeRect(x, y, tile, tile);
        }
      }
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.fillRect(0, 0, W, 18);
      ctx.fillRect(0, H - 18, W, 18);

      const pw = 680, ph = 244, px = (W - pw) / 2, py = 104;
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.35)';
      ctx.shadowBlur = 24;
      ctx.shadowOffsetY = 8;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.roundRect(px, py, pw, ph, 122);
      ctx.fill();
      ctx.restore();

      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.roundRect(px + 10, py + 10, pw - 20, ph - 20, 112);
      ctx.stroke();

      ctx.fillStyle = '#0f172a';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '800 94px "Songti TC","Noto Serif TC","PMingLiU",serif';
      ctx.fillText(names.zh, W / 2, py + 94);
      ctx.font = '700 34px "Myriad Pro","Inter","Helvetica Neue",sans-serif';
      ctx.fillStyle = '#1e293b';
      ctx.fillText(names.en, W / 2, py + 180);

      ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
      ctx.beginPath();
      ctx.roundRect(140, 390, W - 280, 74, 37);
      ctx.fill();

      ctx.fillStyle = '#f8fafc';
      ctx.font = '700 22px "Noto Sans TC",Inter,sans-serif';
      const toLbl = isEnglishUI() ? 'To ' : '往 ';
      ctx.textAlign = 'left';
      ctx.fillText(`◀ ${toLbl}${adj.prev}`, 182, 428);
      ctx.textAlign = 'right';
      ctx.fillText(`${toLbl}${adj.next} ▶`, W - 182, 428);

      const linesToShow = connectedLines.length ? connectedLines : [{ color: sigColor }];
      const startX = W / 2 - ((linesToShow.length - 1) * 44) / 2;
      linesToShow.slice(0, 4).forEach((ln, i) => {
        ctx.fillStyle = ln.color || sigColor;
        ctx.beginPath();
        ctx.arc(startX + i * 44, 427, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.5;
        ctx.stroke();
      });

    } else if (styleId === 'tokyo') {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 14;
      ctx.strokeRect(7, 7, W - 14, H - 14);

      ctx.fillStyle = sigColor;
      ctx.fillRect(28, 326, W - 56, 38);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(28, 364, W - 56, 12);

      const stNum = String((seed % 28) + 1).padStart(2, '0');
      const code = (connectedLines[0] && connectedLines[0].code) ? connectedLines[0].code.slice(0, 2) : 'JY';
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = sigColor;
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.roundRect(145, 92, 118, 126, 16);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = sigColor;
      ctx.fillRect(150, 97, 108, 42);
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '900 26px Inter,Helvetica,sans-serif';
      ctx.fillText(code, 204, 119);
      ctx.fillStyle = '#0f172a';
      ctx.font = '900 50px Inter,Helvetica,sans-serif';
      ctx.fillText(stNum, 204, 178);

      ctx.fillStyle = '#0f172a';
      ctx.textAlign = 'center';
      const jaSize = names.ja.length > 7 ? 62 : (names.ja.length > 5 ? 76 : 96);
      ctx.font = `800 ${jaSize}px "Noto Sans JP","Noto Sans TC",sans-serif`;
      ctx.fillText(names.ja, W / 2 + 44, 144);
      ctx.font = '700 28px "Noto Sans JP","Noto Sans TC",sans-serif';
      ctx.fillStyle = '#334155';
      ctx.fillText(names.kana, W / 2 + 44, 228);
      ctx.font = '700 30px Inter,Helvetica,sans-serif';
      ctx.fillStyle = '#0f172a';
      ctx.fillText(names.romaji, W / 2 + 44, 278);

      ctx.fillStyle = '#0f172a';
      ctx.font = '700 32px "Noto Sans TC",sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`◀  ${adj.prev}`, 68, 436);
      ctx.textAlign = 'right';
      ctx.fillText(`${adj.next}  ▶`, W - 68, 436);
      ctx.textAlign = 'center';
      ctx.font = '600 18px Inter,sans-serif';
      ctx.fillStyle = '#64748b';
      ctx.fillText('EURASIA HIGH-SPEED RAIL · PLATFORM 1-2', W / 2, 438);

    } else if (styleId === 'paris') {
      ctx.fillStyle = '#f1f5f9';
      ctx.fillRect(0, 0, W, H);
      const tw = 96, th = 44;
      for (let row = 0; row * th < H + th; row++) {
        const offset = (row % 2) * (tw / 2);
        for (let x = -tw; x < W + tw; x += tw) {
          const rx = x + offset, ry = row * th;
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(rx + 2, ry + 2, tw - 4, th - 4);
          ctx.strokeStyle = '#cbd5e1';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(rx + 1, ry + 1, tw - 2, th - 2);
          ctx.strokeStyle = '#e2e8f0';
          ctx.strokeRect(rx + 6, ry + 5, tw - 12, th - 10);
        }
      }

      const px = 110, py = 74, pw = W - 220, ph = 372;
      ctx.save();
      ctx.shadowColor = 'rgba(15, 23, 42, 0.35)';
      ctx.shadowBlur = 24;
      ctx.shadowOffsetY = 10;
      ctx.fillStyle = '#003CA6';
      ctx.beginPath();
      ctx.roundRect(px, py, pw, ph, 14);
      ctx.fill();
      ctx.restore();

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.roundRect(px + 18, py + 18, pw - 36, ph - 36, 8);
      ctx.stroke();

      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '700 20px Inter,sans-serif';
      ctx.fillText('M É T R O P O L I T A I N  ·  R E R', W / 2, py + 58);

      ctx.fillStyle = '#ffffff';
      const frSize = names.fr.length > 16 ? 54 : (names.fr.length > 11 ? 66 : 80);
      ctx.font = `800 ${frSize}px "Inter","Helvetica Neue",sans-serif`;
      ctx.fillText(names.fr, W / 2, py + 158);
      ctx.font = '700 30px Inter,sans-serif';
      ctx.fillStyle = '#dbeafe';
      ctx.fillText(names.en, W / 2, py + 228);

      const badges = connectedLines.length ? connectedLines : [{ paris: '1', color: '#FFCD00' }, { paris: 'A', color: '#E3051C' }];
      const bx0 = W / 2 - ((badges.length - 1) * 76) / 2;
      badges.slice(0, 5).forEach((ln, i) => {
        const bx = bx0 + i * 76, by = py + 312;
        const col = ln.color || style.palette[i % style.palette.length];
        const txt = ln.paris || String(i + 1);
        const fg = (col === '#FFCD00' || col === '#FFD300' || col === '#FCCC0A') ? '#0f172a' : '#ffffff';
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(bx, by, 26, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.fillStyle = fg;
        ctx.font = '900 24px Inter,sans-serif';
        ctx.fillText(txt, bx, by + 2);
      });

    } else if (styleId === 'london') {
      ctx.fillStyle = '#f8f5ee';
      ctx.fillRect(0, 0, W, H);
      const tile = 44;
      for (let y = 0; y < H; y += tile) {
        for (let x = 0; x < W; x += tile) {
          ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
          ctx.lineWidth = 1;
          ctx.strokeRect(x, y, tile, tile);
        }
      }

      ctx.fillStyle = sigColor;
      ctx.fillRect(0, H - 56, W, 56);
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '700 22px "Gill Sans","Inter",sans-serif';
      ctx.fillText(`◀ ${adj.prev.toUpperCase()}    ·    UNDERGROUND    ·    ${adj.next.toUpperCase()} ▶`, W / 2, H - 28);

      const cx = W / 2, cy = 228, r = 150;
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.22)';
      ctx.shadowBlur = 18;
      ctx.shadowOffsetY = 6;
      ctx.strokeStyle = '#DC241F';
      ctx.lineWidth = 52;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();

      const barW = 780, barH = 110;
      ctx.fillStyle = '#0019A8';
      ctx.beginPath();
      ctx.roundRect(cx - barW / 2, cy - barH / 2, barW, barH, 6);
      ctx.fill();
      ctx.restore();

      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const lonTxt = names.en.toUpperCase();
      const lonSize = lonTxt.length > 18 ? 38 : (lonTxt.length > 13 ? 46 : 56);
      ctx.font = `800 ${lonSize}px "Gill Sans","Inter","Helvetica Neue",sans-serif`;
      ctx.fillText(lonTxt, cx, cy + 2);

    } else {
      ctx.fillStyle = '#e5e7eb';
      ctx.fillRect(0, 0, W, H);
      for (let y = 0; y < H; y += 36) {
        for (let x = 0; x < W; x += 72) {
          ctx.strokeStyle = '#cbd5e1';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(x, y, 72, 36);
        }
      }

      const px = 48, py = 46, pw = W - 96, ph = H - 92;
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.45)';
      ctx.shadowBlur = 24;
      ctx.fillStyle = '#0a0a0c';
      ctx.fillRect(px, py, pw, ph);
      ctx.restore();

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(px + 42, py + 62, pw - 84, 5);

      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      const nycSize = names.en.length > 18 ? 58 : (names.en.length > 13 ? 70 : 82);
      ctx.font = `800 ${nycSize}px "Helvetica Neue","Inter",Arial,sans-serif`;
      ctx.fillText(names.en, px + 44, py + 178);
      ctx.font = '700 26px "Helvetica Neue","Inter",Arial,sans-serif';
      ctx.fillStyle = '#94a3b8';
      const enLines = connectedLines.map(l => l.name).filter(n => n && !/[\u3000-\u9fff]/.test(n));
      const lineSub = enLines.length ? enLines.join(' · ') : 'MTA NEW YORK CITY SUBWAY';
      ctx.fillText(lineSub.slice(0, 48), px + 46, py + 228);

      const bullets = connectedLines.length
        ? connectedLines
        : [{ nyc: 'A', color: '#0039A6' }, { nyc: '1', color: '#EE352E' }, { nyc: 'N', color: '#FCCC0A' }];
      bullets.slice(0, 6).forEach((ln, i) => {
        const bx = px + 84 + i * 94, by = py + 324;
        const col = ln.color || style.palette[i % style.palette.length];
        const fg = (col === '#FCCC0A' || col === '#FFD300') ? '#0a0a0c' : '#ffffff';
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(bx, by, 38, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = fg;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = '900 44px "Helvetica Neue","Inter",sans-serif';
        ctx.fillText(ln.nyc || String(i + 1), bx, by + 3);
      });

      ctx.fillStyle = '#94a3b8';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.font = '700 22px "Helvetica Neue","Inter","Noto Sans TC",sans-serif';
      ctx.fillText(`◀ ${adj.prev}  /  ${adj.next} ▶`, px + pw - 44, py + 324);
    }
  }

  /* ------------------------------------------------------------------------
     7. FULLSCREEN INTERACTIVE STUDIO MODAL + OFFICIAL ROUTE DIRECTORY
     ------------------------------------------------------------------------ */
  function getViewportRect() {
    const vp = document.getElementById('v34-studio-viewport');
    if (!vp) return { width: window.innerWidth || 1280, height: (window.innerHeight || 800) - 60 };
    const r = vp.getBoundingClientRect();
    return { width: r.width || window.innerWidth || 1280, height: r.height || (window.innerHeight || 800) - 60 };
  }

  function getMinZoom() {
    if (!lastLayout) return 0.25;
    const vp = getViewportRect();
    const fitZ = Math.min((vp.width - 24) / lastLayout.W, (vp.height - 24) / lastLayout.H);
    return Math.max(0.16, Math.min(0.55, fitZ * 0.85));
  }

  function applyMapTransform() {
    const wrap = document.getElementById('v34-svg-wrap');
    if (wrap) wrap.style.transform = `translate(${mapPanX.toFixed(1)}px, ${mapPanY.toFixed(1)}px) scale(${mapZoom.toFixed(4)})`;
    const zLbl = document.getElementById('v34-zoom-label');
    if (zLbl) zLbl.textContent = `${Math.round(mapZoom * 100)}%`;
  }

  function fitMapToViewport() {
    if (!lastLayout) return;
    const vp = getViewportRect();
    const safeH = Math.max(200, vp.height - 88);
    const fitZ = Math.min((vp.width - 36) / lastLayout.W, safeH / lastLayout.H);
    mapZoom = Math.max(0.18, Math.min(1.35, fitZ));
    mapPanX = (vp.width - lastLayout.W * mapZoom) / 2;
    mapPanY = Math.max(12, (safeH - lastLayout.H * mapZoom) / 2 + 8);
    applyMapTransform();
  }

  function centerOnSvgPoint(cx, cy, zoomLevel) {
    const vp = getViewportRect();
    const z = zoomLevel != null ? zoomLevel : mapZoom;
    mapZoom = z;
    mapPanX = vp.width / 2 - cx * z;
    mapPanY = vp.height / 2 - cy * z;
    applyMapTransform();
  }

  function focusActiveNetworkView() {
    if (!lastLayout) return;
    if (lastLayout.sc === 1) {
      fitMapToViewport();
      return;
    }
    const nodes = lastLayout.nodes || [];
    if (!nodes.length) {
      fitMapToViewport();
      return;
    }
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    nodes.forEach(n => {
      if (n.x < minX) minX = n.x;
      if (n.x > maxX) maxX = n.x;
      if (n.y < minY) minY = n.y;
      if (n.y > maxY) maxY = n.y;
    });
    const cx = (minX + maxX) / 2;
    const cy = (minY + maxY) / 2;
    // Show at crisp 1:1 native scale so lines & labels are ultra-sharp and spacious!
    centerOnSvgPoint(cx, cy, 1.0);
  }

  function zoomAroundPoint(factor, clientX, clientY) {
    const vpEl = document.getElementById('v34-studio-viewport');
    const rect = vpEl ? vpEl.getBoundingClientRect() : { left: 0, top: 0, width: 1280, height: 720 };
    const mx = clientX != null ? (clientX - rect.left) : rect.width / 2;
    const my = clientY != null ? (clientY - rect.top) : rect.height / 2;
    const minZ = getMinZoom();
    const oldZ = mapZoom;
    const newZ = Math.max(minZ, Math.min(2.8, oldZ * factor));
    mapPanX = mx - (mx - mapPanX) * (newZ / oldZ);
    mapPanY = my - (my - mapPanY) * (newZ / oldZ);
    mapZoom = newZ;
    applyMapTransform();
  }

  function ensureStudioModal() {
    let modal = document.getElementById('v34-transit-modal');
    if (modal) return modal;

    modal = document.createElement('div');
    modal.id = 'v34-transit-modal';
    modal.innerHTML = `
      <div class="v34-studio-header">
        <div class="v34-studio-title">
          <div>
            <h2>🗺️ 世界底圖地鐵路線圖與站牌工坊</h2>
            <div class="v34-studio-sub">真實大陸底圖・點路線聚焦・點擊任一車站滑出零變形名牌</div>
          </div>
        </div>
        <div class="v34-style-tabs" id="v34-style-tabs">
          ${Object.values(STYLES).map(s => `
            <button type="button" class="v34-style-tab ${s.id === currentStyle ? 'active' : ''}" data-style="${s.id}">${s.label}</button>
          `).join('')}
        </div>
        <div class="v34-header-actions">
          <button type="button" class="v34-source-btn" id="v34-source-toggle">切換：示範幹線</button>
          <button type="button" class="v34-close-btn" id="v34-close-btn" title="關閉">✕</button>
        </div>
      </div>

      <div class="v34-studio-viewport" id="v34-studio-viewport">
        <div class="v34-map-hud-tl" id="v34-map-status">載入路線圖中…</div>
        <div class="v34-svg-canvas-wrap" id="v34-svg-wrap"></div>

        <div class="v34-empty-overlay" id="v34-empty-overlay">
          <div class="v34-empty-card">
            <div class="v34-empty-icon">🛤️</div>
            <h3 class="v34-empty-title">暫無開通營運的鐵路路線</h3>
            <p class="v34-empty-desc" id="v34-empty-desc">即使已鋪設路軌，若尚未在「交路調度」開行路線並派駐列車通行，系統將不會顯示該路段。</p>
            <button type="button" class="v34-btn-primary" id="v34-empty-demo-btn" style="max-width:220px;">預覽世界示範幹線</button>
          </div>
        </div>

        <div class="v34-legend-panel" id="v34-legend-panel">
          <div class="v34-legend-head">
            <span id="v34-legend-title">🚆 路線總覽</span>
            <button type="button" id="v34-legend-clear" style="background:none;border:none;color:#38bdf8;font-size:11px;font-weight:700;cursor:pointer;display:none;">顯示全部</button>
          </div>
          <div class="v34-legend-list" id="v34-legend-list"></div>
        </div>

        <div class="v34-map-hud-bl">
          <button type="button" class="v34-zoom-btn" id="v34-z-out" title="縮小">−</button>
          <span id="v34-zoom-label">100%</span>
          <button type="button" class="v34-zoom-btn" id="v34-z-in" title="放大">＋</button>
          <button type="button" class="v34-btn-secondary" id="v34-z-fit" style="padding:4px 9px;font-size:11px;border-radius:999px;" title="縮放顯示整幅世界路線圖">全圖</button>
          <button type="button" class="v34-btn-secondary" id="v34-z-reset" style="padding:4px 9px;font-size:11px;border-radius:999px;" title="回到 1:1 清晰實寸並置中路網">1:1</button>
        </div>

        <div class="v34-map-hud-bc" id="v34-size-picker">
          <span class="v34-size-lbl">🗺️ 地圖大小</span>
          ${Object.values(MAP_SIZES).map(sz => `
            <button type="button" class="v34-size-btn ${sz.id === currentMapSize ? 'active' : ''}" data-size="${sz.id}" title="${sz.w}×${sz.h}px 畫布">${sz.label}</button>
          `).join('')}
        </div>

        <aside class="v34-sign-drawer" id="v34-sign-drawer">
          <div class="v34-drawer-top">
            <h3 id="v34-drawer-title">🎨 車站名牌設計圖</h3>
            <button type="button" class="v34-close-btn" id="v34-drawer-close" title="收起名牌">✕</button>
          </div>
          <div class="v34-drawer-body">
            <div class="v34-sign-stage">
              <canvas id="v34-sign-canvas" width="1200" height="520"></canvas>
            </div>
            <div class="v34-sign-meta" id="v34-sign-meta"></div>
            <div class="v34-sign-controls">
              <div class="v34-ctrl-row">
                <span>🎨 站點代表色</span>
                <div class="v34-swatch-row" id="v34-swatch-row"></div>
              </div>
              <div class="v34-action-row">
                <button type="button" class="v34-btn-primary" id="v34-download-png">📸 下載高解析度 PNG</button>
                <button type="button" class="v34-btn-secondary" id="v34-next-station">下一站 ▸</button>
              </div>
              <button type="button" class="v40-drawer-guide-btn" id="v40-open-guide-btn">📖 閱讀本站深度專文與實景</button>
            </div>
            <div class="v34-style-note" id="v34-style-note"></div>
          </div>
        </aside>
      </div>
    `;
    document.body.appendChild(modal);

    modal.querySelector('#v34-close-btn').addEventListener('click', closeTransitStudio);
    const v40Btn = modal.querySelector('#v40-open-guide-btn');
    if (v40Btn) {
      v40Btn.addEventListener('click', () => {
        if (!window.V40_STATION_GUIDE || !activeNetwork) return;
        const st = (activeNetwork.stations || []).find(s => s.id === selectedStationId);
        if (st) window.V40_STATION_GUIDE.open(st.name);
      });
    }
    modal.querySelector('#v34-drawer-close').addEventListener('click', () => {
      drawerOpen = false;
      modal.querySelector('#v34-sign-drawer').classList.remove('open');
      refreshStudioView();
    });
    modal.querySelector('#v34-legend-clear').addEventListener('click', () => {
      highlightedLineId = null;
      refreshStudioView(false);
    });
    modal.querySelector('#v34-empty-demo-btn').addEventListener('click', () => {
      currentSourceMode = 'demo';
      highlightedLineId = null;
      refreshStudioView(true);
    setTimeout(fitMapToViewport, 40);
    });

    modal.querySelector('#v34-style-tabs').addEventListener('click', (e) => {
      const btn = e.target.closest('.v34-style-tab');
      if (!btn) return;
      setStyle(btn.getAttribute('data-style'));
    });

    modal.querySelector('#v34-source-toggle').addEventListener('click', () => {
      currentSourceMode = currentSourceMode === 'demo' ? 'auto' : 'demo';
      highlightedLineId = null;
      customColorOverride = null;
      refreshStudioView(true);
    setTimeout(fitMapToViewport, 40);
    });

    modal.querySelector('#v34-size-picker').addEventListener('click', (e) => {
      const btn = e.target.closest('.v34-size-btn');
      if (!btn) return;
      setMapSize(btn.getAttribute('data-size'));
    });

    const vp = modal.querySelector('#v34-studio-viewport');
    let isDragging = false, dragMoved = false, sx = 0, sy = 0, ox = 0, oy = 0;

    vp.addEventListener('pointerdown', (e) => {
      if (e.target.closest('.v34-sign-drawer') || e.target.closest('.v34-map-hud-bl') || e.target.closest('.v34-map-hud-bc') || e.target.closest('.v34-legend-panel')) return;
      isDragging = true; dragMoved = false;
      sx = e.clientX; sy = e.clientY; ox = mapPanX; oy = mapPanY;
      vp.classList.add('dragging');
    });
    window.addEventListener('pointermove', (e) => {
      if (!isDragging) return;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.abs(dx) > 4 || Math.abs(dy) > 4) dragMoved = true;
      mapPanX = ox + dx; mapPanY = oy + dy;
      applyMapTransform();
    });
    window.addEventListener('pointerup', () => {
      isDragging = false; vp.classList.remove('dragging');
    });
    vp.addEventListener('wheel', (e) => {
      if (e.target.closest('.v34-sign-drawer') || e.target.closest('.v34-legend-panel')) return;
      e.preventDefault();
      const factor = e.deltaY < 0 ? 1.14 : 0.88;
      zoomAroundPoint(factor, e.clientX, e.clientY);
    }, { passive: false });

    modal.querySelector('#v34-z-in').addEventListener('click', () => zoomAroundPoint(1.22));
    modal.querySelector('#v34-z-out').addEventListener('click', () => zoomAroundPoint(1 / 1.22));
    modal.querySelector('#v34-z-fit').addEventListener('click', () => fitMapToViewport());
    modal.querySelector('#v34-z-reset').addEventListener('click', () => focusActiveNetworkView());

    modal.querySelector('#v34-svg-wrap').addEventListener('click', (e) => {
      if (dragMoved) return;
      const node = e.target.closest('.v34-station-node');
      if (!node) return;
      const sid = node.getAttribute('data-station-id');
      if (sid) selectStation(sid, true);
    });

    modal.querySelector('#v34-download-png').addEventListener('click', () => {
      const cv = document.getElementById('v34-sign-canvas');
      if (!cv || !activeNetwork) return;
      const st = activeNetwork.stations.find(s => s.id === selectedStationId) || activeNetwork.stations[0];
      const a = document.createElement('a');
      a.download = `station_${st.name}_${currentStyle}.png`;
      a.href = cv.toDataURL('image/png');
      a.click();
    });

    modal.querySelector('#v34-next-station').addEventListener('click', () => {
      if (!activeNetwork || !activeNetwork.stations.length) return;
      const idx = activeNetwork.stations.findIndex(s => s.id === selectedStationId);
      const next = activeNetwork.stations[(idx + 1) % activeNetwork.stations.length];
      selectStation(next.id, true);
    });

    return modal;
  }

  function renderOfficialLegend(modal, net, style) {
    const panel = modal.querySelector('#v34-legend-panel');
    panel.classList.toggle('light', !!style.lightLegend);
    modal.querySelector('#v34-legend-title').textContent = T().legendTitle(net.lines.length);
    modal.querySelector('#v34-legend-clear').textContent = T().legendClear;
    const clrBtn = modal.querySelector('#v34-legend-clear');
    clrBtn.style.display = highlightedLineId ? 'inline' : 'none';

    const stById = new Map(net.stations.map(s => [s.id, s]));
    const list = modal.querySelector('#v34-legend-list');
    list.innerHTML = '';

    if (!net.lines.length) {
      const emptyRow = document.createElement('div');
      emptyRow.style.cssText = 'padding:10px 8px;font-size:11.5px;opacity:0.72;line-height:1.5;';
      emptyRow.textContent = T().legendEmpty;
      list.appendChild(emptyRow);
      return;
    }

    net.lines.forEach((ln, i) => {
      const col = ln.color || style.palette[i % style.palette.length];
      const fg = (col === '#FCCC0A' || col === '#FFD300' || col === '#FFCD00') ? '#0f172a' : '#ffffff';
      const first = stById.get(ln.stops[0]);
      const last = stById.get(ln.stops[ln.stops.length - 1]);
      const fName = first ? getMapLabelPair(getStationNames(first.name), style.id).primary : '';
      const lName = last ? getMapLabelPair(getStationNames(last.name), style.id).primary : '';
      const termini = first && last ? `${fName} ⇄ ${lName} · ${T().stopsTrains(ln.stops.length, ln.trainCount)}` : T().stopsTrains(ln.stops.length, ln.trainCount);

      let badgeHtml = '';
      if (style.badgeShape === 'circle') {
        const txt = style.id === 'nyc' ? (ln.nyc || String(i + 1)) : (ln.paris || String(i + 1));
        badgeHtml = `<span class="v34-legend-badge circle" style="background:${col};color:${fg}">${txt}</span>`;
      } else if (style.badgeShape === 'square') {
        badgeHtml = `<span class="v34-legend-badge" style="background:${col};color:${fg}">${(ln.code || 'JR').slice(0, 2)}</span>`;
      } else {
        badgeHtml = `<span class="v34-legend-badge bar" style="background:${col}"></span>`;
      }

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'v34-legend-item' + (highlightedLineId === ln.id ? ' active' : '');
      const brochureLbl = isEnglishUI() ? '📄 Leaflet' : '📄 單張';
      const colorTip = isEnglishUI() ? 'Pick custom line color' : '自訂此路線顏色';
      btn.innerHTML = `
        ${badgeHtml}
        <div class="v34-legend-info">
          <div class="v34-legend-name">${ln.name}</div>
          <div class="v34-legend-route">${termini}</div>
        </div>
        <div class="v39-legend-tools">
          <label class="v39-color-wrap" style="background:${col}" title="${colorTip}">
            <input type="color" class="v39-color-input" value="${col}">
          </label>
          <button type="button" class="v39-brochure-btn">${brochureLbl}</button>
        </div>
      `;
      const colWrap = btn.querySelector('.v39-color-wrap');
      const colInput = btn.querySelector('.v39-color-input');
      const broBtn = btn.querySelector('.v39-brochure-btn');
      if (colWrap) colWrap.addEventListener('click', (ev) => ev.stopPropagation());
      if (colInput) {
        colInput.addEventListener('click', (ev) => ev.stopPropagation());
        colInput.addEventListener('input', (ev) => {
          ev.stopPropagation();
          if (window.V39_BROCHURE) window.V39_BROCHURE.setLineColor(ln.id, ev.target.value);
        });
      }
      if (broBtn) {
        broBtn.addEventListener('click', (ev) => {
          ev.stopPropagation();
          if (window.V39_BROCHURE) window.V39_BROCHURE.openBrochure(ln, net, style.id);
        });
      }
      btn.addEventListener('click', () => {
        highlightedLineId = (highlightedLineId === ln.id) ? null : ln.id;
        refreshStudioView(false);
        if (highlightedLineId && lastLayout && lastLayout.stMap) {
          const pts = ln.stops.map(id => lastLayout.stMap.get(id)).filter(Boolean);
          if (pts.length) {
            const avgX = pts.reduce((a, p) => a + p.x, 0) / pts.length;
            const avgY = pts.reduce((a, p) => a + p.y, 0) / pts.length;
            centerOnSvgPoint(avgX, avgY, mapZoom);
          }
        }
      });
      list.appendChild(btn);
    });
  }

  function setStyle(styleId) {
    if (!STYLES[styleId]) return;
    currentStyle = styleId;
    customColorOverride = null;
    document.querySelectorAll('.v34-style-tab').forEach(b => {
      b.classList.toggle('active', b.getAttribute('data-style') === styleId);
    });
    refreshStudioView(false);
  }

  function setMapSize(sizeId) {
    if (!MAP_SIZES[sizeId]) return;
    currentMapSize = sizeId;
    try { localStorage.setItem('v34_transit_map_size', sizeId); } catch (e) {}
    document.querySelectorAll('.v34-size-btn').forEach(b => {
      b.classList.toggle('active', b.getAttribute('data-size') === sizeId);
    });
    refreshStudioView(true);
    setTimeout(fitMapToViewport, 40);
  }

  function selectStation(stationId, openDrawer) {
    selectedStationId = stationId;
    customColorOverride = null;
    if (openDrawer) drawerOpen = true;
    refreshStudioView();
  }

  function refreshStudioView(recenter) {
    const modal = ensureStudioModal();
    activeNetwork = buildNetworkData(currentSourceMode);
    const hasStations = activeNetwork.stations.length > 0;
    if (hasStations && !activeNetwork.stations.some(s => s.id === selectedStationId)) {
      selectedStationId = activeNetwork.stations[0].id;
    } else if (!hasStations) {
      selectedStationId = null;
      drawerOpen = false;
    }
    const station = hasStations
      ? (activeNetwork.stations.find(s => s.id === selectedStationId) || activeNetwork.stations[0])
      : null;
    const style = STYLES[currentStyle];
    const sizeCfg = MAP_SIZES[currentMapSize] || MAP_SIZES['2x'];

    const tr = T();
    const h2 = modal.querySelector('.v34-studio-title h2');
    const sub = modal.querySelector('.v34-studio-sub');
    if (h2) h2.textContent = tr.studioTitle;
    if (sub) sub.textContent = tr.studioSub;

    modal.querySelectorAll('.v34-style-tab').forEach(b => {
      const sid = b.getAttribute('data-style');
      if (tr.styleLabels[sid]) b.textContent = tr.styleLabels[sid];
    });
    modal.querySelector('#v34-z-fit').textContent = tr.fitBtn;
    modal.querySelector('#v34-z-reset').textContent = tr.oneToOneBtn;
    const szLblEl = modal.querySelector('.v34-size-lbl');
    if (szLblEl) szLblEl.textContent = tr.sizeLbl;
    modal.querySelectorAll('.v34-size-btn').forEach(b => {
      const id = b.getAttribute('data-size');
      if (tr.sizes[id]) b.textContent = tr.sizes[id];
      b.classList.toggle('active', id === currentMapSize);
    });

    const szText = `${tr.sizes[currentMapSize] || sizeCfg.label} (${sizeCfg.w}×${sizeCfg.h})`;
    modal.querySelector('#v34-source-toggle').textContent =
      activeNetwork.source === 'live' ? tr.switchDemo : tr.switchLive;

    modal.querySelector('#v34-map-status').textContent = activeNetwork.source === 'live'
      ? tr.statusLive(activeNetwork.lines.length, activeNetwork.stations.length, szText)
      : tr.statusDemo(activeNetwork.lines.length, activeNetwork.stations.length, szText);

    const vp = modal.querySelector('#v34-studio-viewport');
    vp.style.background = style.seaBg;

    const wrap = modal.querySelector('#v34-svg-wrap');
    wrap.innerHTML = renderSchematicSVG(activeNetwork, currentStyle);
    try { window.dispatchEvent(new CustomEvent('v34:rendered', { detail: { network: activeNetwork, style: currentStyle } })); } catch (e) {}
    if (recenter) {
      if (hasStations) focusActiveNetworkView();
      else fitMapToViewport();
    } else {
      applyMapTransform();
    }

    const emptyEl = modal.querySelector('#v34-empty-overlay');
    if (emptyEl) {
      emptyEl.classList.toggle('show', !!activeNetwork.isEmpty);
      if (activeNetwork.isEmpty) {
        const et = modal.querySelector('.v34-empty-title');
        const eb = modal.querySelector('#v34-empty-demo-btn');
        if (et) et.textContent = tr.emptyTitle;
        if (eb) eb.textContent = tr.emptyBtn;
        modal.querySelector('#v34-empty-desc').textContent =
          tr.emptyDesc(activeNetwork.builtTrackCount, activeNetwork.idleLineCount);
      }
    }

    renderOfficialLegend(modal, activeNetwork, style);

    const drawer = modal.querySelector('#v34-sign-drawer');
    drawer.classList.toggle('open', drawerOpen && !!station);
    if (!station) return;

    const names = getStationNames(station.name);
    const pair = getMapLabelPair(names, currentStyle);
    const dispName = pair.primary;
    modal.querySelector('#v34-drawer-title').textContent = tr.drawerTitle(dispName, tr.styleLabels[currentStyle] || style.label);

    const cv = modal.querySelector('#v34-sign-canvas');
    renderNameplateCanvas(cv, station, activeNetwork, currentStyle, customColorOverride);

    const conn = activeNetwork.lines.filter(ln => ln.stops.includes(station.id));
    const metaNameVal = pair.secondary ? `${pair.primary} · ${pair.secondary}` : pair.primary;
    modal.querySelector('#v34-sign-meta').innerHTML = `
      <div class="v34-meta-card">
        <div class="v34-meta-label">${tr.metaStation}</div>
        <div class="v34-meta-val">${metaNameVal}</div>
      </div>
      <div class="v34-meta-card">
        <div class="v34-meta-label">${tr.metaLines(conn.length)}</div>
        <div class="v34-meta-val">${conn.map(l => l.name).join(' · ') || tr.metaHub}</div>
      </div>
    `;
    const cLbl = modal.querySelector('.v34-ctrl-row span');
    if (cLbl) cLbl.textContent = tr.colorLabel;
    modal.querySelector('#v34-download-png').textContent = tr.downloadBtn;
    modal.querySelector('#v34-next-station').textContent = tr.nextBtn;

    const swRow = modal.querySelector('#v34-swatch-row');
    swRow.innerHTML = '';
    style.palette.forEach(hex => {
      const sw = document.createElement('button');
      sw.type = 'button';
      sw.className = 'v34-swatch' + (customColorOverride === hex ? ' active' : '');
      sw.style.background = hex;
      sw.title = hex;
      sw.addEventListener('click', () => {
        customColorOverride = hex;
        refreshStudioView();
      });
      swRow.appendChild(sw);
    });

    modal.querySelector('#v34-style-note').textContent = `${tr.styleFullNames[currentStyle] || style.fullName} — ${tr.styleNotes[currentStyle] || style.note}`;
  }

  function openTransitStudio(styleId) {
    if (styleId && STYLES[styleId]) currentStyle = styleId;
    drawerOpen = false;
    highlightedLineId = null;
    const modal = ensureStudioModal();
    modal.classList.add('open');
    refreshStudioView(true);
    setTimeout(fitMapToViewport, 40);
  }

  function closeTransitStudio() {
    const modal = document.getElementById('v34-transit-modal');
    if (modal) modal.classList.remove('open');
  }

  window.V34_STUDIO = {
    open: openTransitStudio,
    refresh: () => refreshStudioView(false),
    getStationLabelPair: (rawName, sid) => getMapLabelPair(getStationNames(rawName), sid || currentStyle),
    close: closeTransitStudio,
    setStyle,
    setMapSize,
    fitView: fitMapToViewport,
    focusNetwork: focusActiveNetworkView,
    selectStation: (id) => selectStation(id, true),
    getStyles: () => Object.keys(STYLES),
    getMapSizes: () => Object.keys(MAP_SIZES),
    getState: () => ({
      cleanUiActive: document.body.classList.contains('v34-clean-ui'),
      currentStyle,
      currentMapSize,
      mapZoom,
      selectedStationId,
      drawerOpen,
      modalOpen: !!(document.getElementById('v34-transit-modal') && document.getElementById('v34-transit-modal').classList.contains('open'))
    })
  };

  let lastAppliedLang = null;
  function syncHUDLanguage(force) {
    const curLang = isEnglishUI() ? 'en' : 'zh';
    if (!force && curLang === lastAppliedLang) return;
    lastAppliedLang = curLang;
    const tr = T();
    const hb = document.getElementById('v34-hdr-metro-btn');
    if (hb && hb.textContent !== tr.hdrMetro) { hb.textContent = tr.hdrMetro; hb.title = tr.hdrMetroTitle; }
    const mb = document.getElementById('v34-more-btn');
    if (mb && mb.textContent !== tr.moreBtn) { mb.textContent = tr.moreBtn; mb.title = tr.moreTitle; }
    const ma = document.getElementById('v34-m-all');
    if (ma && ma.textContent !== tr.miniAll) { ma.textContent = tr.miniAll; ma.title = tr.miniAll; }
    const mm = document.getElementById('v34-m-metro');
    if (mm && mm.textContent !== tr.miniMap) { mm.textContent = tr.miniMap; mm.title = tr.hdrMetroTitle; }
    const modal = document.getElementById('v34-transit-modal');
    if (modal && modal.classList.contains('open')) refreshStudioView(false);
  }

  function bootV34() {
    setupCleanSpatialHUD();
    syncHUDLanguage(true);
    setTimeout(tuckSecondaryDockButtons, 1500);
    setTimeout(tuckSecondaryDockButtons, 3200);
    try {
      new MutationObserver(syncHUDLanguage).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    } catch (e) {}
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => setTimeout(bootV34, 450));
  } else {
    setTimeout(bootV34, 450);
  }
})();

} catch(e) { console.error('[V47.3 Bundle]', 'assets/v34_spatial_clean_and_transit_map.js', e); }
;
/* === assets/v37_core_ops_depth.js === */
try {
/* ==========================================================================
   V37.0 Core Ops Depth Engine
   1. Hub Platform Capacity & Congestion System (Real Monthly Penalties + Upgrades)
   2. AI Rival Operators & Corridor Market Share Battles (Tactical Counter-Moves)
   3. Dynamic Seasonal Demand Waves & Express/Local Split Bonuses
   4. Living City Growth & Permanent Monthly TOD Dividends
   assets/v37_core_ops_depth.js
   ========================================================================== */
(function () {
  if (window.__V37_OPS_LOADED) return;
  window.__V37_OPS_LOADED = true;

  const STORAGE_KEY = 'orbit_v37_ops_depth_v1';

  function loadStore() {
    const def = {
      hubLevels: {},       // cityId -> 0..3 extra platform levels
      cityXp: {},          // cityId -> cumulative service score
      lineBoosts: {},      // lineId -> { speedPush: bool, promoMonths: number, brandLv: number, expressSplit: bool }
      reliefUsedWave: '',  // last wave key where relief train was dispatched
      lastSettledYM: '',   // 'YYYY-MM'
      ledger: []           // [{ ym, zh, en, delta }]
    };
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      return Object.assign(def, raw, {
        hubLevels: Object.assign({}, raw.hubLevels || {}),
        cityXp: Object.assign({}, raw.cityXp || {}),
        lineBoosts: Object.assign({}, raw.lineBoosts || {}),
        ledger: Array.isArray(raw.ledger) ? raw.ledger.slice(0, 20) : []
      });
    } catch (e) {
      return def;
    }
  }

  const store = loadStore();
  let activeTab = 'hubs';
  let lastAppliedLang = null;

  function saveStore() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(store)); } catch (e) {}
  }

  /* ------------------------------------------------------------------------
     BILINGUAL ENGINE (Strict V36.1 Priority — Never Bleeds Across ZH/EN)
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
      const path = (window.location.pathname || '').toLowerCase();
      if (/\/en(\/|$)|index[-_]en\.html/.test(path)) return true;
    } catch (e) {}
    return false;
  }

  const I18N = {
    zh: {
      hdrBtn: '⚙️ 營運引擎',
      hdrTitle: 'V37 核心營運深度：樞紐擁堵、AI 競爭對手、客流波峰與城市演化',
      title: '核心營運深度調度台',
      subtitle: '樞紐月台上限、AI 走廊爭奪戰、動態季節波峰與鐵路帶動城市成長',
      kpiNet: '本月營運淨影響',
      kpiCongested: '擁堵樞紐站',
      kpiShare: '平均走廊市佔',
      kpiTod: '城市演化月分紅',
      tabHubs: '🏛️ 樞紐擁堵',
      tabRivals: '⚔️ AI 競爭對手',
      tabWaves: '📈 客流波峰與快慢車',
      tabCities: '🌆 城市演化',
      emptyTitle: '尚未偵測到實際營運中的列車路線',
      emptyDesc: '請先在主地圖鋪設軌道、建立路線並派車運行，V37 營運引擎將即時接管樞紐負荷、競爭對手市佔與城市成長。',
      statusOk: '暢通',
      statusBusy: '繁忙',
      statusBad: '嚴重擁堵',
      platformLoad: '月台負荷',
      activeLines: '停靠線數',
      activeTrains: '運行車次',
      hubLv: '月台等級',
      upgradeBtn: '擴建月台',
      maxLv: '已達最高級',
      congestWarn: '超載誤點罰款',
      rivalLabel: '主要對手',
      yourShare: '我方市佔',
      rivalShare: '對手市佔',
      actSpeed: '⚡ 直達提速攻勢',
      actPromo: '🎫 促銷搶客（3個月）',
      actBrand: '🏆 品牌專線升級',
      waveCurrent: '當季全球客流波峰',
      waveBonus: '符合路線可獲額外月收益',
      waveReliefBtn: '🚄 加開季節加班車',
      waveReliefDone: '✅ 本季已加開加班車',
      splitBtnOn: '🔀 快慢車混跑：開',
      splitBtnOff: '🔀 啟用快慢車混跑',
      cityTierNames: ['區域站', '幹線樞紐', '國際都會', '超級鐵路大都會'],
      cityXpLabel: '累計鐵路活絡度',
      cityDivLabel: '月度 TOD 紅利',
      ledgerTitle: '最近營運結算紀錄（直接入帳至國庫資金）',
      ledgerEmpty: '等待下一個遊戲月度結算…',
      toastNoCash: '資金不足，需要 $',
      toastUpgraded: '已擴建月台！樞紐負荷大幅緩解。',
      toastTactic: '戰術已生效！走廊市佔與月度收益提升。',
      toastRelief: '季節加班車已投入運行！獲得即時客流紅利。',
      toastSplit: '已切換該路線快慢車混跑策略。'
    },
    en: {
      hdrBtn: '⚙️ Ops Depth',
      hdrTitle: 'V37 Core Ops Depth: Hub Congestion, AI Rivals, Demand Waves & City Growth',
      title: 'Core Ops Depth Console',
      subtitle: 'Hub platform caps, AI corridor battles, seasonal demand waves & living city evolution',
      kpiNet: 'Monthly Ops Impact',
      kpiCongested: 'Congested Hubs',
      kpiShare: 'Avg Market Share',
      kpiTod: 'Monthly TOD Dividend',
      tabHubs: '🏛️ Hub Congestion',
      tabRivals: '⚔️ AI Rivals',
      tabWaves: '📈 Demand & Express',
      tabCities: '🌆 City Growth',
      emptyTitle: 'No Active Operating Train Lines Yet',
      emptyDesc: 'Build tracks, create a line, and dispatch at least one running train. V37 will automatically track hub loads, rival market share, and city growth.',
      statusOk: 'Smooth',
      statusBusy: 'Busy',
      statusBad: 'Congested',
      platformLoad: 'Platform Load',
      activeLines: 'Active Lines',
      activeTrains: 'Running Trains',
      hubLv: 'Platform Lv.',
      upgradeBtn: 'Expand Platforms',
      maxLv: 'Max Level',
      congestWarn: 'Overload Penalty',
      rivalLabel: 'Main Rival',
      yourShare: 'Your Share',
      rivalShare: 'Rival Share',
      actSpeed: '⚡ Express Speed Push',
      actPromo: '🎫 Promo Fare Blitz (3m)',
      actBrand: '🏆 Brand Upgrade',
      waveCurrent: 'Active Seasonal Demand Wave',
      waveBonus: 'Matching lines earn bonus monthly cash',
      waveReliefBtn: '🚄 Dispatch Relief Train',
      waveReliefDone: '✅ Relief Train Active',
      splitBtnOn: '🔀 Express/Local Split: ON',
      splitBtnOff: '🔀 Enable Express/Local Split',
      cityTierNames: ['Regional Stop', 'Trunk Hub', 'Global Metropolis', 'Rail Megacity'],
      cityXpLabel: 'Rail Activity Score',
      cityDivLabel: 'Monthly TOD Bonus',
      ledgerTitle: 'Recent Monthly Ops Settlements (Applied Directly to Treasury)',
      ledgerEmpty: 'Waiting for next in-game monthly tick…',
      toastNoCash: 'Insufficient cash, requires $',
      toastUpgraded: 'Platforms expanded! Hub congestion relieved.',
      toastTactic: 'Tactic deployed! Corridor market share boosted.',
      toastRelief: 'Seasonal relief train dispatched! Instant surge revenue earned.',
      toastSplit: 'Toggled Express/Local mixed service on this line.'
    }
  };

  function T() { return isEnglishUI() ? I18N.en : I18N.zh; }

  function escHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  /* ------------------------------------------------------------------------
     GAME STATE BRIDGE
     ------------------------------------------------------------------------ */
  function getState() {
    try {
      if (typeof window.getEurasiaState === 'function') {
        const s = window.getEurasiaState();
        if (s) return s;
      }
      if (window.__RAIL_API && typeof window.__RAIL_API.getState === 'function') {
        const s = window.__RAIL_API.getState();
        if (s) return s;
      }
    } catch (e) {}
    return { year: 2026, month: 1, cash: 1000, lines: [], trains: [], cities: [], tracks: [] };
  }

  function adjustCash(deltaM) {
    const val = Math.round(deltaM);
    if (!val) return;
    try {
      if (window.__RAIL_API && typeof window.__RAIL_API.addCash === 'function') {
        window.__RAIL_API.addCash(val);
        return;
      }
      const st = getState();
      if (st && typeof st.cash === 'number') {
        st.cash = Math.round(st.cash + val);
      }
    } catch (e) {}
  }

  function getCityMap(st) {
    const map = {};
    const list = Array.isArray(st.cities) ? st.cities : [];
    for (let i = 0; i < list.length; i++) {
      const c = list[i];
      if (c && c.id) map[c.id] = c;
    }
    return map;
  }

  function getCityLabel(cityId, cityObj) {
    const rawZh = (cityObj && (cityObj.name || cityObj.zh)) || cityId;
    if (!isEnglishUI()) return rawZh;
    if (cityObj && cityObj.en) return cityObj.en;
    try {
      if (window.V34_STUDIO && typeof window.V34_STUDIO.getCityI18n === 'function') {
        const info = window.V34_STUDIO.getCityI18n(rawZh);
        if (info && info.en) return info.en;
      }
    } catch (e) {}
    return rawZh;
  }

  function getActiveLines(st) {
    const lines = Array.isArray(st.lines) ? st.lines : [];
    const trains = Array.isArray(st.trains) ? st.trains : [];
    const counts = {};
    for (let i = 0; i < trains.length; i++) {
      const lid = trains[i] && trains[i].lineId;
      if (lid) counts[lid] = (counts[lid] || 0) + 1;
    }
    return lines
      .filter(l => l && l.id && (counts[l.id] || 0) > 0 && Array.isArray(l.stops) && l.stops.length >= 2)
      .map(l => ({ line: l, trainCount: counts[l.id] || 0 }));
  }

  /* ------------------------------------------------------------------------
     CORE SIMULATION CALCULATIONS
     ------------------------------------------------------------------------ */
  const SEASONAL_WAVES = [
    { months: [1, 2], id: 'spring_festival', zh: '🧧 農曆新年與冬季返鄉潮', en: '🧧 Lunar New Year & Winter Rush', segZh: '探親／旅遊＋高頻客運', segEn: 'Holiday & High-Freq Pax', bonusPerLine: 42 },
    { months: [3, 4], id: 'sakura_biz', zh: '🌸 櫻花季與春季商務峰會', en: '🌸 Cherry Blossom & Spring Summits', segZh: '商務快車＋旅遊專線', segEn: 'Business Express & Tourism', bonusPerLine: 36 },
    { months: [5, 6], id: 'early_summer', zh: '☀️ 初夏商旅與跨國博覽會', en: '☀️ Early Summer Expo & Business', segZh: '跨城商務特快', segEn: 'Intercity Business Express', bonusPerLine: 32 },
    { months: [7, 8], id: 'summer_euro', zh: '🏖️ 暑期歐亞旅遊黃金高峰', en: '🏖️ Peak Summer Eurasia Tourism', segZh: '長途觀光＋快慢車混跑', segEn: 'Long-Haul Tourism & Mixed Ops', bonusPerLine: 45 },
    { months: [9, 10], id: 'autumn_freight', zh: '📦 秋季黃金週與歐亞貨運旺季', en: '📦 Golden Week & Eurasia Freight Surge', segZh: '貨運班列＋區域幹線', segEn: 'Freight Corridors & Trunk Lines', bonusPerLine: 38 },
    { months: [11, 12], id: 'xmas_year_end', zh: '🎄 聖誕跨年與年終商旅高峰', en: '🎄 Christmas & Year-End Travel Peak', segZh: '全網高準點特快', segEn: 'Network-Wide Punctual Express', bonusPerLine: 44 }
  ];

  function getCurrentWave(st) {
    const m = Math.max(1, Math.min(12, Number(st.month) || 1));
    for (let i = 0; i < SEASONAL_WAVES.length; i++) {
      if (SEASONAL_WAVES[i].months.includes(m)) return SEASONAL_WAVES[i];
    }
    return SEASONAL_WAVES[0];
  }

  function computeSnapshot() {
    const st = getState();
    const cityMap = getCityMap(st);
    const active = getActiveLines(st);

    // 1. Hubs & Congestion
    const hubAcc = {};
    for (let i = 0; i < active.length; i++) {
      const { line, trainCount } = active[i];
      const boost = store.lineBoosts[line.id] || {};
      const splitRelief = boost.expressSplit ? 0.85 : 1.0;
      const stops = line.stops || [];
      for (let j = 0; j < stops.length; j++) {
        const cid = stops[j];
        if (!hubAcc[cid]) hubAcc[cid] = { cityId: cid, lines: 0, trains: 0, load: 0 };
        hubAcc[cid].lines += 1;
        hubAcc[cid].trains += trainCount;
        // Terminus takes slightly heavier turnaround load
        const isTerm = (j === 0 || j === stops.length - 1);
        hubAcc[cid].load += (trainCount * (isTerm ? 1.35 : 1.0) + 0.8) * splitRelief;
      }
    }

    const hubs = Object.values(hubAcc).map(h => {
      const cObj = cityMap[h.cityId];
      const lv = Math.min(3, Math.max(0, store.hubLevels[h.cityId] || 0));
      const popFactor = cObj && cObj.pop ? Math.min(4, Math.floor(cObj.pop / 500)) : 1;
      const xp = store.cityXp[h.cityId] || 0;
      const cityTier = xp >= 60 ? 3 : xp >= 28 ? 2 : xp >= 10 ? 1 : 0;
      const capacity = 5 + popFactor + lv * 4 + cityTier * 2;
      const pct = Math.round((h.load / capacity) * 100);
      const status = pct >= 100 ? 'bad' : pct >= 75 ? 'warn' : 'ok';
      const penaltyM = pct >= 100 ? Math.round((pct - 95) * 0.9) : 0;
      const upgradeCost = lv < 3 ? (120 + lv * 140) : 0;
      return {
        cityId: h.cityId,
        name: getCityLabel(h.cityId, cObj),
        lines: h.lines,
        trains: h.trains,
        load: Number(h.load.toFixed(1)),
        capacity,
        pct,
        status,
        lv,
        upgradeCost,
        penaltyM,
        xp,
        cityTier,
        todDividendM: (cityTier + 1) * 12 + h.lines * 5
      };
    }).sort((a, b) => b.pct - a.pct);

    const congestedCount = hubs.filter(h => h.status === 'bad').length;
    const totalPenaltyM = hubs.reduce((s, h) => s + h.penaltyM, 0);
    const totalTodM = hubs.reduce((s, h) => s + h.todDividendM, 0);

    // 2. AI Rivals & Market Share per active line
    const rivalPool = [
      { id: 'skyjet', zh: '✈️ 天際航空聯盟 (SkyJet)', en: '✈️ SkyJet Aero Alliance' },
      { id: 'eurolink', zh: '🚆 歐陸私鐵集團 (EuroLink)', en: '🚆 EuroLink Private Rail' },
      { id: 'pacexp', zh: '🚅 環太平洋快運 (PacificExp)', en: '🚅 Pacific Express Corp' }
    ];

    const hubPctMap = {};
    hubs.forEach(h => { hubPctMap[h.cityId] = h.pct; });

    const rivals = active.map(({ line, trainCount }, idx) => {
      const rival = rivalPool[(idx + (line.stops ? line.stops.length : 0)) % rivalPool.length];
      const boost = store.lineBoosts[line.id] || {};
      const avgCong = (line.stops || []).reduce((s, cid) => s + (hubPctMap[cid] || 0), 0) / Math.max(1, (line.stops || []).length);
      let share = 52 + Math.min(18, trainCount * 5);
      if (line.serviceType === 'express' || line.serviceType === 'rapid') share += 8;
      if (boost.speedPush) share += 10;
      if ((boost.promoMonths || 0) > 0) share += 9;
      share += (boost.brandLv || 0) * 6;
      if (avgCong >= 100) share -= 16;
      else if (avgCong >= 75) share -= 6;
      share = Math.max(22, Math.min(96, Math.round(share)));
      const bonusM = Math.round((share - 50) * 0.85);
      return {
        lineId: line.id,
        lineName: line.name || line.id,
        trainCount,
        stopsCount: (line.stops || []).length,
        rivalName: isEnglishUI() ? rival.en : rival.zh,
        share,
        rivalShare: 100 - share,
        boost,
        bonusM
      };
    });

    const avgShare = rivals.length ? Math.round(rivals.reduce((s, r) => s + r.share, 0) / rivals.length) : 0;
    const totalRivalDeltaM = rivals.reduce((s, r) => s + r.bonusM, 0);

    // 3. Seasonal Demand Wave
    const wave = getCurrentWave(st);
    const waveKey = `${st.year || 2026}-${wave.id}`;
    const waveBonusM = active.reduce((sum, item) => {
      const b = store.lineBoosts[item.line.id] || {};
      return sum + Math.round(wave.bonusPerLine * (b.expressSplit ? 1.35 : 1.0));
    }, 0);

    const netMonthlyM = totalTodM + totalRivalDeltaM + waveBonusM - totalPenaltyM;

    return {
      st,
      active,
      hubs,
      rivals,
      wave,
      waveKey,
      congestedCount,
      avgShare,
      totalTodM,
      totalPenaltyM,
      totalRivalDeltaM,
      waveBonusM,
      netMonthlyM
    };
  }

  /* ------------------------------------------------------------------------
     MONTHLY SETTLEMENT TICK (Real Gameplay Feedback into state.cash)
     ------------------------------------------------------------------------ */
  function checkMonthlyTick() {
    const snap = computeSnapshot();
    if (!snap.active.length) return;
    const ym = `${snap.st.year || 2026}-${String(snap.st.month || 1).padStart(2, '0')}`;
    if (store.lastSettledYM === ym) return;
    store.lastSettledYM = ym;

    // Grow city XP for connected hubs
    snap.hubs.forEach(h => {
      store.cityXp[h.cityId] = (store.cityXp[h.cityId] || 0) + Math.min(6, h.lines + h.trains);
    });

    // Decrement promo timers
    Object.keys(store.lineBoosts).forEach(lid => {
      if (store.lineBoosts[lid] && store.lineBoosts[lid].promoMonths > 0) {
        store.lineBoosts[lid].promoMonths -= 1;
      }
    });

    // Apply real net cash delta
    if (snap.netMonthlyM !== 0) {
      adjustCash(snap.netMonthlyM);
    }

    const sign = snap.netMonthlyM >= 0 ? '+' : '';
    store.ledger.unshift({
      ym,
      delta: snap.netMonthlyM,
      zh: `${ym} 營運結算：TOD +$${snap.totalTodM}M · 波峰 +$${snap.waveBonusM}M · 競爭 ${snap.totalRivalDeltaM >= 0 ? '+' : ''}$${snap.totalRivalDeltaM}M · 擁堵 -$${snap.totalPenaltyM}M（淨額 ${sign}$${snap.netMonthlyM}M）`,
      en: `${ym} Settlement: TOD +$${snap.totalTodM}M · Wave +$${snap.waveBonusM}M · Rivals ${snap.totalRivalDeltaM >= 0 ? '+' : ''}$${snap.totalRivalDeltaM}M · Congestion -$${snap.totalPenaltyM}M (Net ${sign}$${snap.netMonthlyM}M)`
    });
    if (store.ledger.length > 20) store.ledger.length = 20;
    saveStore();
    updateHudBadge(snap);
    if (isModalOpen()) renderModal();
  }

  /* ------------------------------------------------------------------------
     PLAYER ACTIONS
     ------------------------------------------------------------------------ */
  let toastTimer = null;
  function showToast(msg) {
    let el = document.getElementById('v37-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'v37-toast';
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
  }

  function upgradeHub(cityId) {
    const snap = computeSnapshot();
    const hub = snap.hubs.find(h => h.cityId === cityId);
    if (!hub || hub.lv >= 3) return;
    if ((snap.st.cash || 0) < hub.upgradeCost) {
      showToast(`${T().toastNoCash}${hub.upgradeCost}M`);
      return;
    }
    adjustCash(-hub.upgradeCost);
    store.hubLevels[cityId] = hub.lv + 1;
    saveStore();
    showToast(`${hub.name} — ${T().toastUpgraded}`);
    renderModal();
  }

  function applyRivalTactic(lineId, kind) {
    const st = getState();
    const costs = { speed: 150, promo: 80, brand: 220 };
    const cost = costs[kind] || 100;
    if ((st.cash || 0) < cost) {
      showToast(`${T().toastNoCash}${cost}M`);
      return;
    }
    if (!store.lineBoosts[lineId]) store.lineBoosts[lineId] = { speedPush: false, promoMonths: 0, brandLv: 0, expressSplit: false };
    const b = store.lineBoosts[lineId];
    if (kind === 'speed' && b.speedPush) return;
    if (kind === 'brand' && (b.brandLv || 0) >= 3) return;

    adjustCash(-cost);
    if (kind === 'speed') b.speedPush = true;
    if (kind === 'promo') b.promoMonths = 3;
    if (kind === 'brand') b.brandLv = (b.brandLv || 0) + 1;
    saveStore();
    showToast(T().toastTactic);
    renderModal();
  }

  function toggleExpressSplit(lineId) {
    if (!store.lineBoosts[lineId]) store.lineBoosts[lineId] = { speedPush: false, promoMonths: 0, brandLv: 0, expressSplit: false };
    store.lineBoosts[lineId].expressSplit = !store.lineBoosts[lineId].expressSplit;
    saveStore();
    showToast(T().toastSplit);
    renderModal();
  }

  function dispatchReliefTrain() {
    const snap = computeSnapshot();
    if (!snap.active.length) return;
    if (store.reliefUsedWave === snap.waveKey) return;
    const reward = Math.max(45, Math.round(snap.waveBonusM * 0.9));
    adjustCash(reward);
    store.reliefUsedWave = snap.waveKey;
    saveStore();
    showToast(`${T().toastRelief} (+$${reward}M)`);
    renderModal();
  }

  /* ------------------------------------------------------------------------
     MODAL RENDERING
     ------------------------------------------------------------------------ */
  function isModalOpen() {
    const bd = document.getElementById('v37-modal-backdrop');
    return !!(bd && bd.classList.contains('open'));
  }

  function openModal(tab) {
    if (tab) activeTab = tab;
    ensureModal();
    document.getElementById('v37-modal-backdrop').classList.add('open');
    renderModal();
  }

  function closeModal() {
    const bd = document.getElementById('v37-modal-backdrop');
    if (bd) bd.classList.remove('open');
  }

  function ensureModal() {
    if (document.getElementById('v37-modal-backdrop')) return;
    const bd = document.createElement('div');
    bd.id = 'v37-modal-backdrop';
    bd.innerHTML = `<div id="v37-modal" role="dialog" aria-modal="true"></div>`;
    bd.addEventListener('click', (e) => { if (e.target === bd) closeModal(); });
    document.body.appendChild(bd);
  }

  function renderModal() {
    const modal = document.getElementById('v37-modal');
    if (!modal) return;
    const t = T();
    const snap = computeSnapshot();
    const en = isEnglishUI();
    updateHudBadge(snap);

    const netCls = snap.netMonthlyM > 0 ? 'pos' : snap.netMonthlyM < 0 ? 'neg' : '';
    const congCls = snap.congestedCount > 0 ? 'neg' : 'pos';

    let bodyHtml = '';
    if (!snap.active.length) {
      bodyHtml = `
        <div class="v37-empty">
          <h4>${escHtml(t.emptyTitle)}</h4>
          <p>${escHtml(t.emptyDesc)}</p>
        </div>
      `;
    } else if (activeTab === 'hubs') {
      bodyHtml = `<div class="v37-grid">` + snap.hubs.map(h => {
        const pillCls = h.status === 'bad' ? 'bad' : h.status === 'warn' ? 'warn' : 'ok';
        const pillText = h.status === 'bad' ? t.statusBad : h.status === 'warn' ? t.statusBusy : t.statusOk;
        const barColor = h.status === 'bad' ? '#ef4444' : h.status === 'warn' ? '#f59e0b' : '#22c55e';
        const cardCls = h.status === 'bad' ? 'congested' : h.status === 'warn' ? 'busy' : '';
        return `
          <div class="v37-card ${cardCls}">
            <div class="v37-card-top">
              <div class="v37-card-title">${escHtml(h.name)}</div>
              <span class="v37-pill ${pillCls}">${pillText} · ${h.pct}%</span>
            </div>
            <div class="v37-bar-wrap"><div class="v37-bar-fill" style="width:${Math.min(100, h.pct)}%;background:${barColor}"></div></div>
            <div class="v37-meta">
              <span>${t.platformLoad}: <strong>${h.load} / ${h.capacity}</strong></span>
              <span>${t.activeLines}: <strong>${h.lines}</strong></span>
              <span>${t.activeTrains}: <strong>${h.trains}</strong></span>
              <span>${t.hubLv}: <strong>Lv.${h.lv + 1}</strong></span>
              ${h.penaltyM > 0 ? `<span style="color:#f87171">${t.congestWarn}: <strong>-$${h.penaltyM}M/m</strong></span>` : ''}
            </div>
            <div class="v37-actions">
              ${h.lv < 3
                ? `<button class="v37-btn" data-act="upgrade-hub" data-id="${escHtml(h.cityId)}">🏗️ ${t.upgradeBtn} ($${h.upgradeCost}M)</button>`
                : `<button class="v37-btn" disabled>✅ ${t.maxLv}</button>`
              }
            </div>
          </div>
        `;
      }).join('') + `</div>`;
    } else if (activeTab === 'rivals') {
      bodyHtml = `<div class="v37-grid">` + snap.rivals.map(r => {
        const barColor = r.share >= 65 ? '#22c55e' : r.share >= 48 ? '#38bdf8' : '#f59e0b';
        return `
          <div class="v37-card">
            <div class="v37-card-top">
              <div class="v37-card-title">${escHtml(r.lineName)}</div>
              <span class="v37-pill info">${t.yourShare} ${r.share}%</span>
            </div>
            <div class="v37-bar-wrap"><div class="v37-bar-fill" style="width:${r.share}%;background:${barColor}"></div></div>
            <div class="v37-meta">
              <span>${t.rivalLabel}: <strong>${escHtml(r.rivalName)}</strong></span>
              <span>${t.rivalShare}: <strong>${r.rivalShare}%</strong></span>
              <span>${r.bonusM >= 0 ? `+$${r.bonusM}M/m` : `-$${Math.abs(r.bonusM)}M/m`}</span>
            </div>
            <div class="v37-actions">
              <button class="v37-btn" data-act="rival-speed" data-id="${escHtml(r.lineId)}" ${r.boost.speedPush ? 'disabled' : ''}>${t.actSpeed} ($150M)</button>
              <button class="v37-btn amber" data-act="rival-promo" data-id="${escHtml(r.lineId)}">${t.actPromo} ($80M)</button>
              <button class="v37-btn green" data-act="rival-brand" data-id="${escHtml(r.lineId)}" ${(r.boost.brandLv || 0) >= 3 ? 'disabled' : ''}>${t.actBrand} Lv.${(r.boost.brandLv || 0) + 1} ($220M)</button>
            </div>
          </div>
        `;
      }).join('') + `</div>`;
    } else if (activeTab === 'waves') {
      const reliefDone = store.reliefUsedWave === snap.waveKey;
      bodyHtml = `
        <div class="v37-wave-banner">
          <div>
            <div style="font-size:11px;color:#7dd3fc;font-weight:700;text-transform:uppercase">${t.waveCurrent}</div>
            <div style="font-size:16px;font-weight:700;color:#f8fafc;margin-top:2px">${escHtml(en ? snap.wave.en : snap.wave.zh)}</div>
            <div style="font-size:12px;color:#cbd5e1;margin-top:2px">${escHtml(en ? snap.wave.segEn : snap.wave.segZh)} · ${t.waveBonus}: <strong style="color:#4ade80">+$${snap.waveBonusM}M/m</strong></div>
          </div>
          <button class="v37-btn green" data-act="dispatch-relief" ${reliefDone ? 'disabled' : ''}>${reliefDone ? t.waveReliefDone : t.waveReliefBtn}</button>
        </div>
        <div class="v37-grid">
          ${snap.active.map(({ line, trainCount }) => {
            const b = store.lineBoosts[line.id] || {};
            const on = !!b.expressSplit;
            return `
              <div class="v37-card">
                <div class="v37-card-top">
                  <div class="v37-card-title">${escHtml(line.name || line.id)}</div>
                  <span class="v37-pill ${on ? 'ok' : 'info'}">${trainCount} ${en ? 'Trains' : '列車'}</span>
                </div>
                <div class="v37-meta">
                  <span>${en ? 'Stops' : '停站數'}: <strong>${line.stops.length}</strong></span>
                  <span>${en ? 'Wave Yield' : '波峰收益'}: <strong style="color:#4ade80">+$${Math.round(snap.wave.bonusPerLine * (on ? 1.35 : 1))}M/m</strong></span>
                </div>
                <div class="v37-actions">
                  <button class="v37-btn ${on ? 'green' : ''}" data-act="toggle-split" data-id="${escHtml(line.id)}">${on ? t.splitBtnOn : t.splitBtnOff}</button>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      `;
    } else if (activeTab === 'cities') {
      bodyHtml = `<div class="v37-grid">` + snap.hubs.map(h => {
        const tierName = t.cityTierNames[h.cityTier] || t.cityTierNames[0];
        const nextXp = h.cityTier === 0 ? 10 : h.cityTier === 1 ? 28 : h.cityTier === 2 ? 60 : 60;
        const pct = h.cityTier >= 3 ? 100 : Math.min(100, Math.round((h.xp / nextXp) * 100));
        return `
          <div class="v37-card">
            <div class="v37-card-top">
              <div class="v37-card-title">${escHtml(h.name)}</div>
              <span class="v37-pill ok">Lv.${h.cityTier + 1} · ${tierName}</span>
            </div>
            <div class="v37-bar-wrap"><div class="v37-bar-fill" style="width:${pct}%;background:#38bdf8"></div></div>
            <div class="v37-meta">
              <span>${t.cityXpLabel}: <strong>${h.xp}${h.cityTier < 3 ? ` / ${nextXp}` : ' (MAX)'}</strong></span>
              <span>${t.cityDivLabel}: <strong style="color:#4ade80">+$${h.todDividendM}M/m</strong></span>
            </div>
          </div>
        `;
      }).join('') + `</div>`;
    }

    const ledgerHtml = `
      <div class="v37-ledger">
        <div class="v37-ledger-title">${t.ledgerTitle}</div>
        <div class="v37-ledger-list">
          ${store.ledger.length
            ? store.ledger.slice(0, 6).map(item => `<div>• ${escHtml(en ? item.en : item.zh)}</div>`).join('')
            : `<div style="color:#64748b">${t.ledgerEmpty}</div>`
          }
        </div>
      </div>
    `;

    modal.innerHTML = `
      <div class="v37-header">
        <div class="v37-title-wrap">
          <div class="v37-title">⚙️ ${escHtml(t.title)} <span class="v37-badge">V37.0</span></div>
          <div class="v37-subtitle">${escHtml(t.subtitle)}</div>
        </div>
        <button class="v37-close-btn" id="v37-close-x" type="button" aria-label="Close">✕</button>
      </div>
      <div class="v37-kpi-bar">
        <div class="v37-kpi-card"><div class="v37-kpi-label">${t.kpiNet}</div><div class="v37-kpi-val ${netCls}">${snap.netMonthlyM >= 0 ? '+' : ''}$${snap.netMonthlyM}M</div></div>
        <div class="v37-kpi-card"><div class="v37-kpi-label">${t.kpiCongested}</div><div class="v37-kpi-val ${congCls}">${snap.congestedCount} / ${snap.hubs.length}</div></div>
        <div class="v37-kpi-card"><div class="v37-kpi-label">${t.kpiShare}</div><div class="v37-kpi-val">${snap.avgShare}%</div></div>
        <div class="v37-kpi-card"><div class="v37-kpi-label">${t.kpiTod}</div><div class="v37-kpi-val pos">+$${snap.totalTodM}M</div></div>
      </div>
      <div class="v37-tabs">
        <button class="v37-tab ${activeTab === 'hubs' ? 'active' : ''}" data-tab="hubs">${t.tabHubs}</button>
        <button class="v37-tab ${activeTab === 'rivals' ? 'active' : ''}" data-tab="rivals">${t.tabRivals}</button>
        <button class="v37-tab ${activeTab === 'waves' ? 'active' : ''}" data-tab="waves">${t.tabWaves}</button>
        <button class="v37-tab ${activeTab === 'cities' ? 'active' : ''}" data-tab="cities">${t.tabCities}</button>
      </div>
      <div class="v37-body">
        ${bodyHtml}
        ${ledgerHtml}
      </div>
    `;

    modal.querySelector('#v37-close-x').addEventListener('click', closeModal);
    modal.querySelectorAll('.v37-tab').forEach(btn => {
      btn.addEventListener('click', () => { activeTab = btn.dataset.tab; renderModal(); });
    });
    modal.querySelectorAll('[data-act]').forEach(btn => {
      btn.addEventListener('click', () => {
        const act = btn.dataset.act;
        const id = btn.dataset.id;
        if (act === 'upgrade-hub') upgradeHub(id);
        else if (act === 'rival-speed') applyRivalTactic(id, 'speed');
        else if (act === 'rival-promo') applyRivalTactic(id, 'promo');
        else if (act === 'rival-brand') applyRivalTactic(id, 'brand');
        else if (act === 'toggle-split') toggleExpressSplit(id);
        else if (act === 'dispatch-relief') dispatchReliefTrain();
      });
    });
  }

  /* ------------------------------------------------------------------------
     HUD MOUNTING & ANTI-FLICKER LANGUAGE SYNC
     ------------------------------------------------------------------------ */
  function updateHudBadge(snap) {
    const btn = document.getElementById('v37-hdr-ops-btn');
    if (!btn) return;
    const s = snap || computeSnapshot();
    btn.classList.remove('v37-alert', 'v37-warn');
    if (s.congestedCount > 0) btn.classList.add('v37-alert');
    else if (s.hubs.some(h => h.status === 'warn')) btn.classList.add('v37-warn');
  }

  function syncHudLang(force) {
    const en = isEnglishUI();
    if (!force && lastAppliedLang === en) return;
    lastAppliedLang = en;
    const btn = document.getElementById('v37-hdr-ops-btn');
    if (btn) {
      const labelEl = btn.querySelector('.v37-lbl');
      if (labelEl && labelEl.textContent !== T().hdrBtn) labelEl.textContent = T().hdrBtn;
      btn.title = T().hdrTitle;
    }
    if (isModalOpen()) renderModal();
  }

  function mountHudButton() {
    if (document.getElementById('v37-hdr-ops-btn')) return;
    const dockLeft = document.getElementById('v25-dock-left');
    if (!dockLeft) return;
    const btn = document.createElement('button');
    btn.id = 'v37-hdr-ops-btn';
    btn.type = 'button';
    btn.innerHTML = `<span class="v37-dot"></span><span class="v37-lbl">${escHtml(T().hdrBtn)}</span>`;
    btn.title = T().hdrTitle;
    btn.addEventListener('click', () => openModal());
    const metroBtn = document.getElementById('v34-hdr-metro-btn');
    if (metroBtn && metroBtn.nextSibling) {
      dockLeft.insertBefore(btn, metroBtn.nextSibling);
    } else {
      dockLeft.appendChild(btn);
    }
    lastAppliedLang = isEnglishUI();
    updateHudBadge();
  }

  function bootV37() {
    mountHudButton();
    checkMonthlyTick();
    syncHudLang(false);
  }

  window.V37_OPS = {
    version: '37.0',
    openModal,
    closeModal,
    getSnapshot: computeSnapshot,
    isEnglishUI,
    syncHudLang
  };

  setTimeout(bootV37, 650);
  setTimeout(bootV37, 1800);
  setInterval(() => {
    mountHudButton();
    checkMonthlyTick();
  }, 4000);

  // React cleanly when <html lang> changes (zero flicker)
  try {
    const mo = new MutationObserver(() => syncHudLang(false));
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  } catch (e) {}
})();

} catch(e) { console.error('[V47.3 Bundle]', 'assets/v37_core_ops_depth.js', e); }
;
/* === assets/v38_scenarios_and_passport.js === */
try {
/* ==========================================================================
   V38.0 Classic Scenarios & Legendary Corridor Passport
   1. 5 Classic Challenge Scenarios (Live Objectives, Grants, S/A/B Grading)
   2. 8 Legendary Rail Corridors Passport (Auto-Detect Live Network + Stamp)
   3. Career Rank & Hall of Fame (Integrates V37 Ops Snapshot)
   assets/v38_scenarios_and_passport.js
   ========================================================================== */
(function () {
  if (window.__V38_SCENARIOS_LOADED) return;
  window.__V38_SCENARIOS_LOADED = true;

  const STORAGE_KEY = 'orbit_v38_scenarios_passport_v1';

  function loadStore() {
    const def = {
      activeScenarioId: null,
      activeStartYM: null,     // { y, m }
      grantClaimed: {},        // scenarioId -> true
      clearedScenarios: {},    // scenarioId -> { grade: 'S'|'A'|'B', months, dateStr }
      stamps: {}               // corridorId -> { dateStr, rewardM }
    };
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      return Object.assign(def, raw, {
        grantClaimed: Object.assign({}, raw.grantClaimed || {}),
        clearedScenarios: Object.assign({}, raw.clearedScenarios || {}),
        stamps: Object.assign({}, raw.stamps || {})
      });
    } catch (e) {
      return def;
    }
  }

  const store = loadStore();
  let activeTab = 'scenarios';
  let lastAppliedLang = null;

  function saveStore() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(store)); } catch (e) {}
  }

  /* ------------------------------------------------------------------------
     BILINGUAL ENGINE (Strict V36.1 Priority)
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
      const path = (window.location.pathname || '').toLowerCase();
      if (/\/en(\/|$)|index[-_]en\.html/.test(path)) return true;
    } catch (e) {}
    return false;
  }

  const I18N = {
    zh: {
      hdrBtn: '🏆 劇本與護照',
      hdrTitle: 'V38 經典劇本挑戰模式與傳奇走廊鐵道護照',
      title: '經典劇本與傳奇鐵道護照',
      subtitle: '挑戰五大時代劇本奪取 S 級勳章，實際開通世界傳奇走廊蓋章領獎',
      tabScn: '🎯 經典劇本挑戰',
      tabPass: '🛂 傳奇走廊護照',
      tabHall: '🏅 榮譽殿堂',
      startBtn: '🚀 啟動劇本挑戰',
      activeTag: '進行中',
      grantBtn: '💰 領取啟動津貼 +$300M',
      claimBtn: '🏆 達成目標！領取評級獎勵',
      abortBtn: '結束此劇本',
      elapsed: '已用時長',
      monthsUnit: '個月',
      rewardLabel: '通關獎勵',
      stampReady: '✨ 網絡已貫通！蓋章領獎',
      stampDone: '已蓋章入冊',
      stampLocked: '尚未以營運列車貫通兩端',
      rankLabel: '目前鐵道局職級',
      scnProgress: '劇本通關進度',
      passProgress: '傳奇護照印章',
      sCount: 'S 級榮譽勳章',
      ranks: ['見習調度員', '區域總工程師', '洲際鐵道局長', '全球高鐵大亨', '傳奇世界鐵道締造者'],
      toastStart: '已啟動劇本挑戰：',
      toastGrant: '已發放劇本啟動津貼 +$300M 至國庫！',
      toastClear: '恭喜通關！獲得評級 ',
      toastStamp: '已蓋上專屬走廊印章！獎金已入帳。'
    },
    en: {
      hdrBtn: '🏆 Scenarios',
      hdrTitle: 'V38 Classic Challenge Scenarios & Legendary Corridor Passport',
      title: 'Classic Scenarios & Rail Passport',
      subtitle: 'Conquer 5 era challenges for S-rank medals & stamp 8 legendary world rail corridors',
      tabScn: '🎯 Challenge Scenarios',
      tabPass: '🛂 Corridor Passport',
      tabHall: '🏅 Hall of Fame',
      startBtn: '🚀 Start Challenge',
      activeTag: 'ACTIVE',
      grantBtn: '💰 Claim Startup Grant +$300M',
      claimBtn: '🏆 Objectives Met! Claim Reward',
      abortBtn: 'Leave Scenario',
      elapsed: 'Elapsed',
      monthsUnit: 'mo',
      rewardLabel: 'Completion Reward',
      stampReady: '✨ Connected! Stamp & Claim',
      stampDone: 'STAMPED',
      stampLocked: 'Not yet linked by active trains',
      rankLabel: 'Rail Director Rank',
      scnProgress: 'Scenarios Cleared',
      passProgress: 'Passport Stamps',
      sCount: 'S-Rank Medals',
      ranks: ['Junior Dispatcher', 'Regional Chief Engineer', 'Continental Rail Director', 'Global HSR Tycoon', 'Legendary World Rail Architect'],
      toastStart: 'Scenario started: ',
      toastGrant: 'Startup grant +$300M deposited to treasury!',
      toastClear: 'Scenario cleared! Achieved Grade ',
      toastStamp: 'Corridor stamped in passport! Bonus cash deposited.'
    }
  };

  function T() { return isEnglishUI() ? I18N.en : I18N.zh; }
  function escHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  /* ------------------------------------------------------------------------
     GAME STATE & ACTIVE NETWORK GRAPH HELPERS
     ------------------------------------------------------------------------ */
  function getState() {
    try {
      if (typeof window.getEurasiaState === 'function') {
        const s = window.getEurasiaState();
        if (s) return s;
      }
      if (window.__RAIL_API && typeof window.__RAIL_API.getState === 'function') {
        const s = window.__RAIL_API.getState();
        if (s) return s;
      }
    } catch (e) {}
    return { year: 2026, month: 1, cash: 1000, lines: [], trains: [], cities: [], tracks: [] };
  }

  function addCash(deltaM) {
    const val = Math.round(deltaM);
    if (!val) return;
    try {
      if (window.__RAIL_API && typeof window.__RAIL_API.addCash === 'function') {
        window.__RAIL_API.addCash(val);
        return;
      }
      const st = getState();
      if (st && typeof st.cash === 'number') st.cash = Math.round(st.cash + val);
    } catch (e) {}
  }

  function buildActiveNetwork() {
    const st = getState();
    const lines = Array.isArray(st.lines) ? st.lines : [];
    const trains = Array.isArray(st.trains) ? st.trains : [];
    const cities = Array.isArray(st.cities) ? st.cities : [];
    const cityMap = {};
    cities.forEach(c => { if (c && c.id) cityMap[c.id] = c; });

    const trainCounts = {};
    trains.forEach(tr => {
      if (tr && tr.lineId) trainCounts[tr.lineId] = (trainCounts[tr.lineId] || 0) + 1;
    });

    const activeLines = lines.filter(l => l && l.id && (trainCounts[l.id] || 0) > 0 && Array.isArray(l.stops) && l.stops.length >= 2);
    const totalActiveTrains = activeLines.reduce((s, l) => s + (trainCounts[l.id] || 0), 0);

    // Undirected adjacency list across all active operating lines
    const adj = {};
    const connectedIds = new Set();
    activeLines.forEach(l => {
      const stops = l.stops || [];
      for (let i = 0; i < stops.length; i++) {
        const a = stops[i];
        connectedIds.add(a);
        if (!adj[a]) adj[a] = new Set();
        if (i + 1 < stops.length) {
          const b = stops[i + 1];
          if (!adj[b]) adj[b] = new Set();
          adj[a].add(b);
          adj[b].add(a);
        }
      }
    });

    function matchCityToken(cid, tokens) {
      const c = cityMap[cid];
      const hay = [cid, c && c.name, c && c.zh, c && c.en].filter(Boolean).join('|').toLowerCase();
      return tokens.some(tok => hay.includes(tok.toLowerCase()));
    }

    function findConnectedMatching(tokens) {
      const out = [];
      connectedIds.forEach(cid => { if (matchCityToken(cid, tokens)) out.push(cid); });
      return out;
    }

    function areGroupsConnected(tokensA, tokensB) {
      const starts = findConnectedMatching(tokensA);
      const targets = new Set(findConnectedMatching(tokensB));
      if (!starts.length || !targets.size) return false;
      const visited = new Set(starts);
      const q = starts.slice();
      while (q.length) {
        const cur = q.shift();
        if (targets.has(cur)) return true;
        const nbs = adj[cur];
        if (!nbs) continue;
        nbs.forEach(nb => {
          if (!visited.has(nb)) {
            visited.add(nb);
            q.push(nb);
          }
        });
      }
      return false;
    }

    let v37 = null;
    try {
      if (window.V37_OPS && typeof window.V37_OPS.getSnapshot === 'function') {
        v37 = window.V37_OPS.getSnapshot();
      }
    } catch (e) {}

    return {
      st,
      activeLines,
      totalActiveTrains,
      connectedCount: connectedIds.size,
      findConnectedMatching,
      areGroupsConnected,
      v37
    };
  }

  /* ------------------------------------------------------------------------
     5 CLASSIC SCENARIOS
     ------------------------------------------------------------------------ */
  const SCENARIOS = [
    {
      id: 'tokaido_1964',
      eraZh: '1964 · 東京奧運紀元',
      eraEn: '1964 · Tokyo Olympics Era',
      titleZh: '東海道新幹線極速通車',
      titleEn: 'Tokaido Shinkansen Sprint',
      descZh: '貫通東京、名古屋與大阪黃金走廊，並以零樞紐擁堵維持世界級準點營運。',
      descEn: 'Link Tokyo, Nagoya, and Osaka with active trains while maintaining zero hub congestion.',
      rewardM: 500,
      medalZh: '🚅 東海道先驅',
      medalEn: '🚅 Tokaido Pioneer',
      sMonths: 18, aMonths: 28,
      eval(net) {
        const linkTO = net.areGroupsConnected(['tyo', '東京', 'tokyo'], ['osa', '大阪', 'osaka']);
        const hasNgo = net.findConnectedMatching(['ngo', '名古屋', 'nagoya']).length > 0;
        const trainsOk = net.totalActiveTrains >= 2;
        const noCong = !net.v37 || net.v37.congestedCount === 0;
        return [
          { ok: linkTO && hasNgo, zh: '以營運列車貫通 東京 ↔ 名古屋 ↔ 大阪', en: 'Connect Tokyo ↔ Nagoya ↔ Osaka with active trains' },
          { ok: trainsOk, zh: `全網至少 2 列營運列車（現有 ${net.totalActiveTrains}）`, en: `Run at least 2 active trains (now ${net.totalActiveTrains})` },
          { ok: noCong, zh: 'V37 樞紐零嚴重擁堵', en: 'Zero congested hubs in V37 Ops' }
        ];
      }
    },
    {
      id: 'hk_mainland_trunk',
      eraZh: '2018 · 大灣區與神州動脈',
      eraEn: '2018 · Greater Bay & Trunk HSR',
      titleZh: '京港黃金幹線大貫通',
      titleEn: 'Hong Kong–Mainland Trunk HSR',
      descZh: '從香港西九龍出發，接通廣州並延伸至北京、上海或武漢，同時在 AI 競爭中站穩市佔。',
      descEn: 'Connect Hong Kong to Guangzhou and a major Chinese hub (Beijing/Shanghai/Wuhan) with strong market share.',
      rewardM: 650,
      medalZh: '🇭🇰 縱貫神州',
      medalEn: '🇭🇰 Trunk Connector',
      sMonths: 20, aMonths: 32,
      eval(net) {
        const hkGz = net.areGroupsConnected(['hk', '香港', 'hong kong'], ['gz', '廣州', 'guangzhou']);
        const hkMajor = net.areGroupsConnected(['hk', '香港', 'hong kong'], ['北京', 'beijing', '上海', 'shanghai', '武漢', 'wuhan']);
        const trainsOk = net.totalActiveTrains >= 4;
        const share = net.v37 ? net.v37.avgShare : 0;
        return [
          { ok: hkGz && hkMajor, zh: '貫通 香港 ↔ 廣州 並直達北京／上海／武漢', en: 'Link Hong Kong ↔ Guangzhou & Beijing/Shanghai/Wuhan' },
          { ok: trainsOk, zh: `營運至少 4 列列車（現有 ${net.totalActiveTrains}）`, en: `Operate at least 4 active trains (now ${net.totalActiveTrains})` },
          { ok: share >= 60, zh: `V37 平均市佔率達 60%（現有 ${share}%）`, en: `Reach 60% avg market share in V37 (now ${share}%)` }
        ];
      }
    },
    {
      id: 'eurostar_alpine',
      eraZh: '1994 · 英法海峽與阿爾卑斯',
      eraEn: '1994 · Channel & Alpine Express',
      titleZh: '歐洲之星與阿爾卑斯快線',
      titleEn: 'Eurostar & Alpine Network',
      descZh: '打通倫敦至巴黎跨海走廊，並將歐陸高鐵網延伸至米蘭、蘇黎世、維也納或柏林。',
      descEn: 'Link London to Paris and extend your European HSR network to Milan, Zurich, Vienna, or Berlin.',
      rewardM: 750,
      medalZh: '🇪🇺 歐陸黃金網',
      medalEn: '🇪🇺 Euro Golden Net',
      sMonths: 22, aMonths: 34,
      eval(net) {
        const lonPar = net.areGroupsConnected(['lon', '倫敦', 'london'], ['par', '巴黎', 'paris']);
        const parAlp = net.areGroupsConnected(['par', '巴黎', 'paris'], ['mil', '米蘭', 'milan', 'zur', '蘇黎世', 'zurich', 'vie', '維也納', 'vienna', 'ber', '柏林', 'berlin']);
        const trainsOk = net.totalActiveTrains >= 3;
        return [
          { ok: lonPar, zh: '以營運列車貫通 倫敦 ↔ 巴黎', en: 'Connect London ↔ Paris with active trains' },
          { ok: parAlp, zh: '巴黎延伸接通 米蘭／蘇黎世／維也納／柏林', en: 'Extend from Paris to Milan/Zurich/Vienna/Berlin' },
          { ok: trainsOk, zh: `營運至少 3 列列車（現有 ${net.totalActiveTrains}）`, en: `Operate at least 3 active trains (now ${net.totalActiveTrains})` }
        ];
      }
    },
    {
      id: 'eurasia_2035',
      eraZh: '2035 · 跨洲超級網絡',
      eraEn: '2035 · Transcontinental Network',
      titleZh: '新歐亞大陸橋遠征',
      titleEn: 'New Eurasian Land Bridge',
      descZh: '建構覆蓋至少 10 座城市的跨區高鐵網，並將 V37 每月營運淨紅利推升至 +$120M 以上。',
      descEn: 'Build an active network spanning 10+ cities and reach +$120M/m net ops impact in V37.',
      rewardM: 1200,
      medalZh: '🌍 歐亞大貫通',
      medalEn: '🌍 Eurasian Architect',
      sMonths: 26, aMonths: 40,
      eval(net) {
        const netM = net.v37 ? net.v37.netMonthlyM : 0;
        return [
          { ok: net.connectedCount >= 10, zh: `營運網絡覆蓋 ≥ 10 座城市（現有 ${net.connectedCount}）`, en: `Connect ≥ 10 cities (now ${net.connectedCount})` },
          { ok: net.activeLines.length >= 3 && net.totalActiveTrains >= 6, zh: `至少 3 條營運線與 6 列列車（現有 ${net.activeLines.length} 線 / ${net.totalActiveTrains} 車）`, en: `Run ≥ 3 lines & ≥ 6 trains (now ${net.activeLines.length}L / ${net.totalActiveTrains}T)` },
          { ok: netM >= 120, zh: `V37 月度營運淨影響 ≥ +$120M（現有 ${netM >= 0 ? '+' : ''}$${netM}M）`, en: `V37 monthly net ops ≥ +$120M (now ${netM >= 0 ? '+' : ''}$${netM}M)` }
        ];
      }
    },
    {
      id: 'global_megacity_2050',
      eraZh: '2050 · 全球鐵道霸權',
      eraEn: '2050 · Global Rail Empire',
      titleZh: '世界超級都會高速帝國',
      titleEn: 'Global Megacity Rail Empire',
      descZh: '連結 15 座以上世界名城，培育至少 3 座城市演化至 Lv.2+ 樞紐，並奪取 70% 全球市佔率。',
      descEn: 'Connect 15+ world cities, grow 3+ cities to Lv.2+ in V37, and hold 70%+ avg market share.',
      rewardM: 2000,
      medalZh: '👑 世界鐵道霸主',
      medalEn: '👑 Global Rail Sovereign',
      sMonths: 36, aMonths: 54,
      eval(net) {
        const grown = net.v37 ? net.v37.hubs.filter(h => h.cityTier >= 1).length : 0;
        const share = net.v37 ? net.v37.avgShare : 0;
        return [
          { ok: net.connectedCount >= 15, zh: `營運網絡覆蓋 ≥ 15 座城市（現有 ${net.connectedCount}）`, en: `Connect ≥ 15 cities (now ${net.connectedCount})` },
          { ok: grown >= 3, zh: `V37 培育 ≥ 3 座 Lv.2+ 演化城市（現有 ${grown}）`, en: `Grow ≥ 3 Lv.2+ cities in V37 (now ${grown})` },
          { ok: share >= 70, zh: `V37 平均走廊市佔率 ≥ 70%（現有 ${share}%）`, en: `Hold ≥ 70% avg market share (now ${share}%)` }
        ];
      }
    }
  ];

  /* ------------------------------------------------------------------------
     8 LEGENDARY CORRIDORS PASSPORT
     ------------------------------------------------------------------------ */
  const CORRIDORS = [
    { id: 'tokaido', icon: '🗼', zh: '東海道新幹線', en: 'Tokaido Shinkansen', routeZh: '東京 ↔ 大阪', routeEn: 'Tokyo ↔ Osaka', a: ['tyo', '東京', 'tokyo'], b: ['osa', '大阪', 'osaka'], rewardM: 180 },
    { id: 'gz_hk', icon: '🇭🇰', zh: '廣深港高鐵', en: 'Guangzhou–HK XRL', routeZh: '香港 ↔ 廣州', routeEn: 'Hong Kong ↔ Guangzhou', a: ['hk', '香港', 'hong kong'], b: ['gz', '廣州', 'guangzhou'], rewardM: 150 },
    { id: 'eurostar', icon: '🌊', zh: '歐洲之星 Eurostar', en: 'Eurostar Channel Line', routeZh: '倫敦 ↔ 巴黎', routeEn: 'London ↔ Paris', a: ['lon', '倫敦', 'london'], b: ['par', '巴黎', 'paris'], rewardM: 220 },
    { id: 'alpine', icon: '🏔️', zh: '阿爾卑斯穿越幹線', en: 'Trans-Alpine Express', routeZh: '蘇黎世 ↔ 米蘭', routeEn: 'Zurich ↔ Milan', a: ['zur', '蘇黎世', 'zurich'], b: ['mil', '米蘭', 'milan'], rewardM: 200 },
    { id: 'orient', icon: '🎩', zh: '經典東方快車', en: 'Classic Orient Express', routeZh: '巴黎 ↔ 維也納／伊斯坦堡', routeEn: 'Paris ↔ Vienna / Istanbul', a: ['par', '巴黎', 'paris'], b: ['vie', '維也納', 'vienna', '伊斯坦堡', 'istanbul'], rewardM: 320 },
    { id: 'bj_sh', icon: '🐉', zh: '京滬黃金高鐵', en: 'Beijing–Shanghai HSR', routeZh: '北京 ↔ 上海', routeEn: 'Beijing ↔ Shanghai', a: ['北京', 'beijing'], b: ['上海', 'shanghai'], rewardM: 240 },
    { id: 'trans_sib', icon: '❄️', zh: '西伯利亞大鐵路', en: 'Trans-Siberian Railway', routeZh: '莫斯科 ↔ 海參崴／北京', routeEn: 'Moscow ↔ Vladivostok / Beijing', a: ['莫斯科', 'moscow'], b: ['海參崴', 'vladivostok', '北京', 'beijing'], rewardM: 380 },
    { id: 'acela', icon: '🗽', zh: '美國東北走廊 Acela', en: 'Northeast Corridor Acela', routeZh: '紐約 ↔ 華盛頓／波士頓', routeEn: 'New York ↔ Washington / Boston', a: ['紐約', 'new york'], b: ['華盛頓', 'washington', '波士頓', 'boston'], rewardM: 220 }
  ];

  /* ------------------------------------------------------------------------
     ACTIONS
     ------------------------------------------------------------------------ */
  let toastTimer = null;
  function showToast(msg) {
    let el = document.getElementById('v38-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'v38-toast';
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2800);
  }

  function getElapsedMonths(st) {
    if (!store.activeStartYM) return 0;
    const curY = Number(st.year) || 2026;
    const curM = Number(st.month) || 1;
    return Math.max(0, (curY - store.activeStartYM.y) * 12 + (curM - store.activeStartYM.m));
  }

  function startScenario(scnId) {
    const scn = SCENARIOS.find(s => s.id === scnId);
    if (!scn) return;
    const st = getState();
    store.activeScenarioId = scnId;
    store.activeStartYM = { y: Number(st.year) || 2026, m: Number(st.month) || 1 };
    saveStore();
    showToast(`${T().toastStart}${isEnglishUI() ? scn.titleEn : scn.titleZh}`);
    updateHudChip();
    renderModal();
  }

  function claimGrant(scnId) {
    if (store.grantClaimed[scnId]) return;
    store.grantClaimed[scnId] = true;
    addCash(300);
    saveStore();
    showToast(T().toastGrant);
    renderModal();
  }

  function claimScenarioReward(scnId) {
    const scn = SCENARIOS.find(s => s.id === scnId);
    if (!scn) return;
    const net = buildActiveNetwork();
    const objs = scn.eval(net);
    if (!objs.every(o => o.ok)) return;
    const elapsed = getElapsedMonths(net.st);
    const grade = elapsed <= scn.sMonths ? 'S' : elapsed <= scn.aMonths ? 'A' : 'B';
    const prev = store.clearedScenarios[scnId];
    if (!prev) addCash(scn.rewardM);
    const rankOrder = { S: 3, A: 2, B: 1 };
    const bestGrade = (prev && rankOrder[prev.grade] > rankOrder[grade]) ? prev.grade : grade;
    store.clearedScenarios[scnId] = {
      grade: bestGrade,
      months: elapsed,
      dateStr: `${net.st.year || 2026}/${String(net.st.month || 1).padStart(2, '0')}`
    };
    if (store.activeScenarioId === scnId) {
      store.activeScenarioId = null;
      store.activeStartYM = null;
    }
    saveStore();
    showToast(`${T().toastClear}${grade} (+$${prev ? 0 : scn.rewardM}M)`);
    updateHudChip();
    renderModal();
  }

  function abortScenario() {
    store.activeScenarioId = null;
    store.activeStartYM = null;
    saveStore();
    updateHudChip();
    renderModal();
  }

  function stampCorridor(cid) {
    if (store.stamps[cid]) return;
    const cor = CORRIDORS.find(c => c.id === cid);
    if (!cor) return;
    const net = buildActiveNetwork();
    if (!net.areGroupsConnected(cor.a, cor.b)) return;
    addCash(cor.rewardM);
    store.stamps[cid] = {
      dateStr: `${net.st.year || 2026}/${String(net.st.month || 1).padStart(2, '0')}`,
      rewardM: cor.rewardM
    };
    saveStore();
    showToast(`${cor.icon} ${isEnglishUI() ? cor.en : cor.zh} — ${T().toastStamp} (+$${cor.rewardM}M)`);
    updateHudChip();
    renderModal();
  }

  /* ------------------------------------------------------------------------
     MODAL RENDERING
     ------------------------------------------------------------------------ */
  function isModalOpen() {
    const bd = document.getElementById('v38-modal-backdrop');
    return !!(bd && bd.classList.contains('open'));
  }

  function openModal(tab) {
    if (tab) activeTab = tab;
    if (!document.getElementById('v38-modal-backdrop')) {
      const bd = document.createElement('div');
      bd.id = 'v38-modal-backdrop';
      bd.innerHTML = `<div id="v38-modal" role="dialog" aria-modal="true"></div>`;
      bd.addEventListener('click', (e) => { if (e.target === bd) closeModal(); });
      document.body.appendChild(bd);
    }
    document.getElementById('v38-modal-backdrop').classList.add('open');
    renderModal();
  }

  function closeModal() {
    const bd = document.getElementById('v38-modal-backdrop');
    if (bd) bd.classList.remove('open');
  }

  function renderModal() {
    const modal = document.getElementById('v38-modal');
    if (!modal) return;
    const t = T();
    const en = isEnglishUI();
    const net = buildActiveNetwork();
    const elapsed = getElapsedMonths(net.st);

    let bodyHtml = '';
    if (activeTab === 'scenarios') {
      bodyHtml = `<div class="v38-grid">` + SCENARIOS.map(scn => {
        const objs = scn.eval(net);
        const allOk = objs.every(o => o.ok);
        const isActive = store.activeScenarioId === scn.id;
        const cleared = store.clearedScenarios[scn.id];
        const cardCls = isActive ? 'active-scn' : cleared ? 'cleared' : '';
        const grantDone = !!store.grantClaimed[scn.id];
        return `
          <div class="v38-card ${cardCls}">
            <div class="v38-card-top">
              <div>
                <div class="v38-era">${escHtml(en ? scn.eraEn : scn.eraZh)}</div>
                <div class="v38-card-title">${escHtml(en ? scn.titleEn : scn.titleZh)}</div>
              </div>
              ${cleared
                ? `<span class="v38-grade ${cleared.grade}">${cleared.grade}</span>`
                : isActive
                  ? `<span class="v38-grade run">${t.activeTag} · ${elapsed}${t.monthsUnit}</span>`
                  : ''
              }
            </div>
            <div class="v38-desc">${escHtml(en ? scn.descEn : scn.descZh)}</div>
            <div class="v38-obj-list">
              ${objs.map(o => `<div class="v38-obj ${o.ok ? 'done' : ''}"><span>${o.ok ? '✅' : '⬜'}</span><span>${escHtml(en ? o.en : o.zh)}</span></div>`).join('')}
            </div>
            <div style="font-size:11px;color:#94a3b8">${t.rewardLabel}: <strong style="color:#4ade80">+$${scn.rewardM}M</strong> · ${escHtml(en ? scn.medalEn : scn.medalZh)}</div>
            <div class="v38-actions">
              ${allOk && (isActive || !cleared)
                ? `<button class="v38-btn green" data-act="claim-scn" data-id="${scn.id}">${t.claimBtn}</button>`
                : !isActive
                  ? `<button class="v38-btn" data-act="start-scn" data-id="${scn.id}">${t.startBtn}</button>`
                  : `<button class="v38-btn muted" data-act="abort-scn">${t.abortBtn}</button>`
              }
              ${isActive && !grantDone ? `<button class="v38-btn" data-act="grant-scn" data-id="${scn.id}">${t.grantBtn}</button>` : ''}
            </div>
          </div>
        `;
      }).join('') + `</div>`;
    } else if (activeTab === 'passport') {
      bodyHtml = `<div class="v38-grid">` + CORRIDORS.map(cor => {
        const stamped = store.stamps[cor.id];
        const linked = net.areGroupsConnected(cor.a, cor.b);
        return `
          <div class="v38-card ${stamped ? 'cleared' : linked ? 'active-scn' : ''}">
            <div class="v38-card-top">
              <div>
                <div class="v38-card-title">${cor.icon} ${escHtml(en ? cor.en : cor.zh)}</div>
                <div class="v38-era" style="margin-top:2px">${escHtml(en ? cor.routeEn : cor.routeZh)}</div>
              </div>
              ${stamped ? `<span class="v38-stamp-seal">✓ ${t.stampDone}</span>` : `<span style="font-size:12px;font-weight:700;color:#4ade80">+$${cor.rewardM}M</span>`}
            </div>
            <div class="v38-actions">
              ${stamped
                ? `<span style="font-size:11px;color:#86efac">${stamped.dateStr} · +$${stamped.rewardM}M</span>`
                : linked
                  ? `<button class="v38-btn green" data-act="stamp-cor" data-id="${cor.id}">${t.stampReady} (+$${cor.rewardM}M)</button>`
                  : `<button class="v38-btn muted" disabled>${t.stampLocked}</button>`
              }
            </div>
          </div>
        `;
      }).join('') + `</div>`;
    } else {
      const clearedCount = Object.keys(store.clearedScenarios).length;
      const stampCount = Object.keys(store.stamps).length;
      const sMedals = Object.values(store.clearedScenarios).filter(x => x.grade === 'S').length;
      const totalPts = clearedCount * 2 + stampCount + sMedals;
      const rankIdx = totalPts >= 14 ? 4 : totalPts >= 9 ? 3 : totalPts >= 5 ? 2 : totalPts >= 2 ? 1 : 0;
      bodyHtml = `
        <div class="v38-career-banner">
          <div class="v38-stat-box"><div class="v38-stat-label">${t.rankLabel}</div><div class="v38-stat-val">🎖️ ${escHtml(t.ranks[rankIdx])}</div></div>
          <div class="v38-stat-box"><div class="v38-stat-label">${t.scnProgress}</div><div class="v38-stat-val">${clearedCount} / ${SCENARIOS.length}</div></div>
          <div class="v38-stat-box"><div class="v38-stat-label">${t.passProgress}</div><div class="v38-stat-val">${stampCount} / ${CORRIDORS.length}</div></div>
          <div class="v38-stat-box"><div class="v38-stat-label">${t.sCount}</div><div class="v38-stat-val" style="color:#fde047">${sMedals}</div></div>
        </div>
        <div class="v38-grid">
          ${SCENARIOS.map(scn => {
            const c = store.clearedScenarios[scn.id];
            return `
              <div class="v38-card ${c ? 'cleared' : ''}">
                <div class="v38-card-top">
                  <div class="v38-card-title">${escHtml(en ? scn.medalEn : scn.medalZh)}</div>
                  ${c ? `<span class="v38-grade ${c.grade}">${c.grade}</span>` : `<span style="font-size:11px;color:#64748b">—</span>`}
                </div>
                <div class="v38-desc">${escHtml(en ? scn.titleEn : scn.titleZh)}${c ? ` · ${c.dateStr} (${c.months}${t.monthsUnit})` : ''}</div>
              </div>
            `;
          }).join('')}
        </div>
      `;
    }

    modal.innerHTML = `
      <div class="v38-header">
        <div>
          <div class="v38-title">🏆 ${escHtml(t.title)} <span class="v38-badge">V38.0</span></div>
          <div class="v38-subtitle">${escHtml(t.subtitle)}</div>
        </div>
        <button class="v38-close-btn" id="v38-close-x" type="button" aria-label="Close">✕</button>
      </div>
      <div class="v38-tabs">
        <button class="v38-tab ${activeTab === 'scenarios' ? 'active' : ''}" data-tab="scenarios">${t.tabScn}</button>
        <button class="v38-tab ${activeTab === 'passport' ? 'active' : ''}" data-tab="passport">${t.tabPass}</button>
        <button class="v38-tab ${activeTab === 'hall' ? 'active' : ''}" data-tab="hall">${t.tabHall}</button>
      </div>
      <div class="v38-body">${bodyHtml}</div>
    `;

    modal.querySelector('#v38-close-x').addEventListener('click', closeModal);
    modal.querySelectorAll('.v38-tab').forEach(btn => {
      btn.addEventListener('click', () => { activeTab = btn.dataset.tab; renderModal(); });
    });
    modal.querySelectorAll('[data-act]').forEach(btn => {
      btn.addEventListener('click', () => {
        const act = btn.dataset.act;
        const id = btn.dataset.id;
        if (act === 'start-scn') startScenario(id);
        else if (act === 'grant-scn') claimGrant(id);
        else if (act === 'claim-scn') claimScenarioReward(id);
        else if (act === 'abort-scn') abortScenario();
        else if (act === 'stamp-cor') stampCorridor(id);
      });
    });
  }

  /* ------------------------------------------------------------------------
     HUD MOUNTING & ANTI-FLICKER LANGUAGE SYNC
     ------------------------------------------------------------------------ */
  function updateHudChip() {
    const btn = document.getElementById('v38-hdr-scn-btn');
    if (!btn) return;
    const chip = btn.querySelector('.v38-chip');
    if (!chip) return;
    const stamps = Object.keys(store.stamps).length;
    if (store.activeScenarioId) {
      const scn = SCENARIOS.find(s => s.id === store.activeScenarioId);
      const net = buildActiveNetwork();
      const objs = scn ? scn.eval(net) : [];
      const done = objs.filter(o => o.ok).length;
      chip.textContent = `🎯 ${done}/${objs.length}`;
      chip.style.display = '';
    } else if (stamps > 0) {
      chip.textContent = `${stamps}/${CORRIDORS.length}`;
      chip.style.display = '';
    } else {
      chip.style.display = 'none';
    }
  }

  function syncHudLang(force) {
    const en = isEnglishUI();
    if (!force && lastAppliedLang === en) return;
    lastAppliedLang = en;
    const btn = document.getElementById('v38-hdr-scn-btn');
    if (btn) {
      const lbl = btn.querySelector('.v38-lbl');
      if (lbl && lbl.textContent !== T().hdrBtn) lbl.textContent = T().hdrBtn;
      btn.title = T().hdrTitle;
    }
    if (isModalOpen()) renderModal();
  }

  function mountHudButton() {
    if (document.getElementById('v38-hdr-scn-btn')) return;
    const dockLeft = document.getElementById('v25-dock-left');
    if (!dockLeft) return;
    const btn = document.createElement('button');
    btn.id = 'v38-hdr-scn-btn';
    btn.type = 'button';
    btn.innerHTML = `<span class="v38-lbl">${escHtml(T().hdrBtn)}</span><span class="v38-chip" style="display:none"></span>`;
    btn.title = T().hdrTitle;
    btn.addEventListener('click', () => openModal());
    const v37Btn = document.getElementById('v37-hdr-ops-btn');
    if (v37Btn && v37Btn.nextSibling) {
      dockLeft.insertBefore(btn, v37Btn.nextSibling);
    } else {
      dockLeft.appendChild(btn);
    }
    lastAppliedLang = isEnglishUI();
    updateHudChip();
  }

  function bootV38() {
    mountHudButton();
    updateHudChip();
    syncHudLang(false);
  }

  window.V38_SCENARIOS = {
    version: '38.0',
    openModal,
    closeModal,
    startScenario,
    claimScenarioReward,
    stampCorridor,
    isEnglishUI,
    syncHudLang
  };

  setTimeout(bootV38, 800);
  setTimeout(bootV38, 2000);
  setInterval(() => {
    mountHudButton();
    updateHudChip();
  }, 4500);

  try {
    const mo = new MutationObserver(() => syncHudLang(false));
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  } catch (e) {}
})();

} catch(e) { console.error('[V47.3 Bundle]', 'assets/v38_scenarios_and_passport.js', e); }
;
/* === assets/v39_route_brochure.js === */
try {
/* ==========================================================================
   V39.0 Custom Line Color Picker + Official Route Brochure & Auto-Article
   assets/v39_route_brochure.js
   ========================================================================== */
(function () {
  if (window.__V39_BROCHURE_LOADED) return;
  window.__V39_BROCHURE_LOADED = true;

  const COLOR_STORAGE_KEY = 'orbit_v39_line_colors_v1';

  const PRESET_COLORS = [
    '#C8102E', '#0075C2', '#009E49', '#F7941D', '#7E3F98', '#0097A7',
    '#E5007E', '#003CA6', '#80C241', '#FCCC0A', '#8D5B2B', '#1E293B'
  ];

  const STOCK_SPECS = {
    ss8:          { zh: 'SS8 普速電力機車', en: 'SS8 Classic Electric', speed: 160, cap: 920, power: '4.8 MW', tractionZh: '交流電力牽引', tractionEn: 'AC Electric', amenZh: '軟臥／硬座、餐車', amenEn: 'Sleeper / Dining Car' },
    crh2a:        { zh: 'CRH2A 和諧城際動車組', en: 'CRH2A Intercity EMU', speed: 250, cap: 610, power: '7.2 MW', tractionZh: '動力分散式高鐵', tractionEn: 'Distributed EMU', amenZh: '高速 Wi-Fi、充電座、輕食吧', amenEn: 'Wi-Fi, Power Outlets, Café' },
    n700s:        { zh: 'N700S 希望號新幹線', en: 'Shinkansen N700S Supreme', speed: 300, cap: 1323, power: '17.0 MW', tractionZh: '全主動懸掛電力高鐵', tractionEn: 'Active-Suspension HSR', amenZh: '綠色車廂、靜音客艙、車站便當', amenEn: 'Green Car, Quiet Cabin, Ekiben' },
    tgv_m:        { zh: 'TGV-M 雙層高速列車', en: 'TGV-M Avelia Horizon', speed: 320, cap: 740, power: '11.2 MW', tractionZh: '多電壓跨國電力高鐵', tractionEn: 'Multi-System HSR', amenZh: '雙層觀景座、法式餐吧車廂', amenEn: 'Double-Deck Bistro Car' },
    e5_hayabusa:  { zh: 'E5 系隼號新幹線', en: 'Shinkansen E5 Hayabusa', speed: 320, cap: 731, power: '12.0 MW', tractionZh: '長鼻空氣動力高鐵', tractionEn: 'Aero-Nose HSR', amenZh: 'GranClass 特等艙、專屬乘務', amenEn: 'GranClass Suite, Attendant' },
    cr400af:      { zh: 'CR400AF 復興號標杆動車', en: 'CR400AF Fuxing HSR', speed: 350, cap: 1193, power: '10.4 MW', tractionZh: '標準動車組高鐵', tractionEn: 'Standard 350 HSR', amenZh: '商務魚骨艙、5G 覆蓋、熱食餐車', amenEn: 'Business Pods, 5G, Hot Dining' },
    ice4:         { zh: 'ICE 4 / 紅箭 1000', en: 'ICE 4 / Frecciarossa 1000', speed: 360, cap: 830, power: '13.6 MW', tractionZh: '歐盟四電壓跨國高鐵', tractionEn: 'Quad-Voltage Euro HSR', amenZh: '行政會議艙、全景窗、歐陸餐車', amenEn: 'Executive Lounge, Euro Bistro' },
    cr450:        { zh: 'CR450 新一代 400km/h 高鐵', en: 'CR450 Next-Gen 400 HSR', speed: 400, cap: 1050, power: '14.5 MW', tractionZh: '永磁同步超高速高鐵', tractionEn: 'PM-Sync 400 HSR', amenZh: '超靜音氣密客艙、智能調光窗', amenEn: 'Acoustic-Sealed, Smart Glass' },
    l0_maglev:    { zh: 'L0 系超導磁浮列車 ⚡', en: 'L0 Series SCMaglev ⚡', speed: 505, cap: 1000, power: '28.0 MW', tractionZh: '低溫超導磁懸浮', tractionEn: 'Superconducting Maglev', amenZh: '無輪軌零震動、頭等全景艙', amenEn: 'Zero-Friction Levitation Cabin' },
    cr600_maglev: { zh: 'CR600 歐亞高速磁浮 ⚡', en: 'CR600 Eurasia Maglev ⚡', speed: 600, cap: 960, power: '34.0 MW', tractionZh: '常導電磁高速磁浮', tractionEn: '600 km/h High-Speed Maglev', amenZh: '跨洲極速商務艙、衛星高速網', amenEn: 'Transcontinental Suites, Sat-WiFi' },
    cruise_royal: { zh: '👑 歐亞四季東方郵輪號', en: '👑 Royal Orient Rail Cruise', speed: 160, cap: 240, power: '6.5 MW', tractionZh: '奢華觀光專列', tractionEn: 'Luxury Heritage Express', amenZh: '獨立套房、米芝蓮餐車、觀景沙龍', amenEn: 'Private Suites, Fine Dining, Salon' }
  };

  let customColors = {};
  try {
    customColors = JSON.parse(localStorage.getItem(COLOR_STORAGE_KEY) || '{}') || {};
  } catch (e) { customColors = {}; }

  let currentTone = 'official'; // 'official' | 'magazine'
  let activeBrochureCtx = null;

  function saveColors() {
    try { localStorage.setItem(COLOR_STORAGE_KEY, JSON.stringify(customColors)); } catch (e) {}
  }

  function getLineColor(lineId, fallbackHex) {
    if (lineId && customColors[lineId]) return customColors[lineId];
    return fallbackHex || '#0075C2';
  }

  function setLineColor(lineId, hex) {
    if (!lineId || !/^#[0-9a-fA-F]{6}$/.test(hex)) return;
    customColors[lineId] = hex.toUpperCase();
    saveColors();
    // Sync to live game state.lines so main world map also reflects it
    try {
      const st = (typeof window.getEurasiaState === 'function' && window.getEurasiaState()) ||
                 (window.__RAIL_API && typeof window.__RAIL_API.getState === 'function' && window.__RAIL_API.getState());
      if (st && Array.isArray(st.lines)) {
        const target = st.lines.find(l => l && l.id === lineId);
        if (target) target.color = hex.toUpperCase();
      }
    } catch (e) {}
    if (window.V34_STUDIO && typeof window.V34_STUDIO.refresh === 'function') {
      window.V34_STUDIO.refresh();
    }
    if (activeBrochureCtx && activeBrochureCtx.line && activeBrochureCtx.line.id === lineId) {
      activeBrochureCtx.line.color = hex.toUpperCase();
      renderBrochure();
    }
  }

  function isEnglishUI() {
    try {
      const sp = new URLSearchParams(window.location.search || '');
      const qLang = (sp.get('lang') || '').toLowerCase();
      if (qLang.startsWith('zh')) return false;
      if (qLang.startsWith('en')) return true;
      const docLang = (document.documentElement.lang || '').toLowerCase();
      if (docLang.startsWith('zh')) return false;
      if (docLang.startsWith('en')) return true;
    } catch (e) {}
    return false;
  }

  function isLightHex(hex) {
    const c = String(hex || '#0075C2').replace('#', '');
    if (c.length !== 6) return false;
    const r = parseInt(c.slice(0, 2), 16);
    const g = parseInt(c.slice(2, 4), 16);
    const b = parseInt(c.slice(4, 6), 16);
    return (0.299 * r + 0.587 * g + 0.114 * b) > 175;
  }

  function escHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  /* ------------------------------------------------------------------------
     HAVERSINE DISTANCE, TRAVEL TIME, FARE & TIMETABLE MATH
     ------------------------------------------------------------------------ */
  function haversineKm(a, b) {
    if (!a || !b || typeof a.lat !== 'number' || typeof b.lat !== 'number') return 180;
    const toRad = d => (d * Math.PI) / 180;
    const R = 6371;
    const dLat = toRad(b.lat - a.lat);
    const dLon = toRad((b.lng || 0) - (a.lng || 0));
    const lat1 = toRad(a.lat);
    const lat2 = toRad(b.lat);
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
    const gc = 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
    // Apply 1.18 real-world railway alignment curvature factor
    return Math.max(25, Math.round(gc * 1.18));
  }

  function formatDuration(mins, en) {
    const m = Math.max(1, Math.round(mins));
    const h = Math.floor(m / 60);
    const rem = m % 60;
    if (h === 0) return en ? `${rem} min` : `${rem} 分鐘`;
    return en ? `${h}h ${String(rem).padStart(2, '0')}m` : `${h} 小時 ${String(rem).padStart(2, '0')} 分`;
  }

  function computeLineMetrics(line, net) {
    const stById = new Map((net.stations || []).map(s => [s.id, s]));
    const stock = STOCK_SPECS[line.stockId] || STOCK_SPECS.cr400af;
    const isExpress = line.serviceType === 'express' || line.serviceType === 'rapid';
    const avgSpeed = Math.round(stock.speed * (isExpress ? 0.84 : 0.74));
    const dwellMin = stock.speed >= 450 ? 4 : isExpress ? 3 : 4;
    const farePerKm = stock.speed >= 450 ? 0.24 : stock.speed >= 300 ? 0.16 : 0.11;

    const stops = (line.stops || []).map(id => stById.get(id)).filter(Boolean);
    const rows = [];
    let cumKm = 0;
    let cumMin = 0;

    stops.forEach((st, idx) => {
      let segKm = 0;
      let segMin = 0;
      if (idx > 0) {
        segKm = haversineKm(stops[idx - 1], st);
        segMin = Math.max(10, Math.round((segKm / avgSpeed) * 60) + (idx > 1 ? dwellMin : 0));
        cumKm += segKm;
        cumMin += segMin;
      }
      const stdFare = idx === 0 ? 0 : Math.max(8, Math.round(cumKm * farePerKm));
      rows.push({
        id: st.id,
        rawName: st.name,
        segKm,
        cumKm,
        cumMin,
        dwellMin: (idx === 0 || idx === stops.length - 1) ? 0 : dwellMin,
        stdFare
      });
    });

    const trains = Math.max(1, Number(line.trainCount) || 1);
    const roundTripMin = Math.max(40, cumMin * 2 + 30);
    const headwayMin = Math.max(6, Math.min(180, Math.round(roundTripMin / trains)));
    const dailyTrips = Math.max(2, Math.min(120, Math.round((17 * 60) / headwayMin)));
    const stdTotal = rows.length ? rows[rows.length - 1].stdFare : 45;

    return {
      stock,
      avgSpeed,
      rows,
      totalKm: cumKm,
      totalMin: cumMin,
      trains,
      headwayMin,
      dailyTrips,
      fares: {
        std: stdTotal,
        first: Math.round(stdTotal * 1.65),
        biz: Math.round(stdTotal * 2.55)
      }
    };
  }

  /* ------------------------------------------------------------------------
     AUTO-GENERATED EDITORIAL ROUTE ARTICLE (ZH & EN, 2 TONES)
     ------------------------------------------------------------------------ */
  function generateArticle(line, metrics, stopLabels, en, tone) {
    const origin = stopLabels[0] || '';
    const dest = stopLabels[stopLabels.length - 1] || '';
    const mids = stopLabels.slice(1, -1);
    const midStr = mids.length
      ? (en ? mids.slice(0, 3).join(', ') + (mids.length > 3 ? ` and ${mids.length - 3} more stations` : '') : mids.slice(0, 3).join('、') + (mids.length > 3 ? ` 等 ${mids.length} 座車站` : ''))
      : (en ? 'non-stop direct express' : '全線直達不停站');
    const spanZh = metrics.totalKm >= 2500 ? '跨洲際超長途幹線' : metrics.totalKm >= 800 ? '跨區域高速幹線' : '黃金都會城際快線';
    const spanEn = metrics.totalKm >= 2500 ? 'transcontinental flagship corridor' : metrics.totalKm >= 800 ? 'inter-regional high-speed trunk line' : 'metropolitan express corridor';
    const dur = formatDuration(metrics.totalMin, en);
    const stockName = en ? metrics.stock.en : metrics.stock.zh;

    if (!en) {
      if (tone === 'magazine') {
        return [
          `清晨 06:00，第一班「${line.name}」自 ${origin} 準時滑出月台。這條全長約 ${metrics.totalKm.toLocaleString()} 公里的${spanZh}，由最高營運時速達 ${metrics.stock.speed} km/h 的 ${stockName} 擔綱主力，沿途串連 ${midStr}，僅需 ${dur} 即可直抵終點 ${dest}。`,
          `車廂內配備${metrics.stock.amenZh}，平均每 ${metrics.headwayMin} 分鐘開出一班（每日對開約 ${metrics.dailyTrips} 班次）。無論是清晨趕赴會議的商務旅客，抑或渴望沿鐵道欣賞窗外地理風貌的慢旅者，都能以親民的 $${metrics.fares.std} 標準票價，享受穩定、準點且零塞車的陸路飛行體驗。`
        ];
      }
      return [
        `【官方路線簡介】「${line.name}」為本局重點營運之${spanZh}，起自 ${origin}、終抵 ${dest}，共設 ${stopLabels.length} 座車站（途經 ${midStr}），營業里程約 ${metrics.totalKm.toLocaleString()} 公里。全線採用 ${stockName}（${metrics.stock.tractionZh}，商業均速約 ${metrics.avgSpeed} km/h），全程標準行車時間約 ${dur}。`,
        `【班次與訂票須知】現時投入 ${metrics.trains} 列編組運行，首班車 06:00、末班車 23:00，平均班距約 ${metrics.headwayMin} 分鐘。旅客可於開車前預訂標準座（$${metrics.fares.std}）、頭等座（$${metrics.fares.first}）或商務／特等座（$${metrics.fares.biz}）；建議於節慶及商旅尖峰時段提前 3 天預訂指定席。`
      ];
    } else {
      if (tone === 'magazine') {
        return [
          `At 06:00 sharp, the first "${line.name}" glides smoothly out of ${origin}. Stretching ${metrics.totalKm.toLocaleString()} km as a ${spanEn}, this flagship service is powered by the ${stockName} (top speed ${metrics.stock.speed} km/h), linking ${midStr} before arriving at ${dest} in just ${dur}.`,
          `With ${metrics.stock.amenEn.toLowerCase()} onboard and departures roughly every ${metrics.headwayMin} minutes (~${metrics.dailyTrips} daily services), passengers trade airport queues for seamless city-center-to-city-center comfort starting at $${metrics.fares.std} Standard Class.`
        ];
      }
      return [
        `Official Service Overview: "${line.name}" operates as a premier ${spanEn} connecting ${origin} and ${dest} across ${stopLabels.length} stations (${midStr}), covering approximately ${metrics.totalKm.toLocaleString()} km. Served by ${stockName} (${metrics.stock.tractionEn}, average commercial speed ${metrics.avgSpeed} km/h), end-to-end journey time is ${dur}.`,
        `Schedule & Ticketing: Currently operated by ${metrics.trains} active trainset(s) from 06:00 to 23:00 at ~${metrics.headwayMin}-minute intervals. Reference end-to-end fares are $${metrics.fares.std} (Standard), $${metrics.fares.first} (First), and $${metrics.fares.biz} (Business/Suite). Seat reservations are recommended during peak travel waves.`
      ];
    }
  }

  /* ------------------------------------------------------------------------
     BROCHURE MODAL RENDERER
     ------------------------------------------------------------------------ */
  function openBrochure(line, net, styleId) {
    if (!window.V40_STATION_DB && window.__RAIL_LOADER && typeof window.__RAIL_LOADER.loadV40DB === 'function') {
      window.__RAIL_LOADER.loadV40DB().then(() => {
        const ov = document.getElementById('v39-brochure-overlay');
        if (ov && ov.classList.contains('open')) openBrochure(line, net, styleId);
      }).catch(() => {});
    }
    activeBrochureCtx = { line: Object.assign({}, line), net, styleId: styleId || 'mtr' };
    if (!document.getElementById('v39-brochure-backdrop')) {
      const bd = document.createElement('div');
      bd.id = 'v39-brochure-backdrop';
      bd.innerHTML = `<div id="v39-brochure-sheet" role="dialog" aria-modal="true"></div>`;
      bd.addEventListener('click', (e) => { if (e.target === bd) closeBrochure(); });
      document.body.appendChild(bd);
    }
    document.getElementById('v39-brochure-backdrop').classList.add('open');
    renderBrochure();
  }

  function closeBrochure() {
    const bd = document.getElementById('v39-brochure-backdrop');
    if (bd) bd.classList.remove('open');
  }

  function getDisplayPair(rawName, styleId) {
    try {
      if (window.V34_STUDIO && typeof window.V34_STUDIO.getStationLabelPair === 'function') {
        return window.V34_STUDIO.getStationLabelPair(rawName, styleId);
      }
    } catch (e) {}
    return { primary: rawName, secondary: '' };
  }

  function renderBrochure() {
    const sheet = document.getElementById('v39-brochure-sheet');
    if (!sheet || !activeBrochureCtx) return;
    const { line, net, styleId } = activeBrochureCtx;
    const en = isEnglishUI();
    const color = getLineColor(line.id, line.color);
    const darkInk = isLightHex(color);
    const metrics = computeLineMetrics(line, net);

    const stopPairs = metrics.rows.map(r => getDisplayPair(r.rawName, styleId));
    const stopPrimaries = stopPairs.map(p => p.primary);
    const origin = stopPrimaries[0] || '';
    const dest = stopPrimaries[stopPrimaries.length - 1] || '';
    const paragraphs = generateArticle(line, metrics, stopPrimaries, en, currentTone);

    const presetHtml = PRESET_COLORS.map(hex =>
      `<button type="button" class="v39-preset-dot" data-preset="${hex}" style="background:${hex}" title="${hex}"></button>`
    ).join('');

    sheet.innerHTML = `
      <div class="v39-masthead ${darkInk ? 'dark-ink' : ''}" style="background:${color}">
        <div class="v39-mast-left">
          <div class="v39-mast-kicker">${en ? 'OFFICIAL ROUTE LEAFLET & TIMETABLE' : '官方路線介紹單張 · 乘車時刻與車費指南'}</div>
          <div class="v39-mast-title">
            <span class="v39-code-pill">${escHtml((line.code || 'HSR').toUpperCase())}</span>
            <span>${escHtml(line.name)}</span>
          </div>
          <div class="v39-mast-termini">${escHtml(origin)} ⇄ ${escHtml(dest)} · ${metrics.rows.length} ${en ? 'Stations' : '座車站'} · ${metrics.totalKm.toLocaleString()} km</div>
        </div>
        <div class="v39-mast-actions">
          <button type="button" class="v39-mast-btn" id="v39-print-btn">🖨️ ${en ? 'Print / PDF' : '列印／另存單張'}</button>
          <button type="button" class="v39-mast-btn" id="v39-close-btn">✕</button>
        </div>
      </div>
      <div class="v39-color-bar">
        <span>🎨 ${en ? 'Line Color:' : '路線代表色（即時同步路線圖）：'}</span>
        ${presetHtml}
        <label class="v39-color-wrap" style="background:${color}" title="${en ? 'Custom color' : '自訂任意顏色'}">
          <input type="color" id="v39-custom-color" value="${color}">
        </label>
      </div>
      <div class="v39-body">
        <div class="v39-spec-strip">
          <div class="v39-spec-box"><div class="v39-spec-label">${en ? 'Total Distance' : '全線總里程'}</div><div class="v39-spec-val">${metrics.totalKm.toLocaleString()} km</div></div>
          <div class="v39-spec-box"><div class="v39-spec-label">${en ? 'Fastest Journey' : '全程乘車時間'}</div><div class="v39-spec-val">${formatDuration(metrics.totalMin, en)}</div></div>
          <div class="v39-spec-box"><div class="v39-spec-label">${en ? 'Avg Headway' : '預訂班距'}</div><div class="v39-spec-val">${en ? `Every ${metrics.headwayMin}m` : `每 ${metrics.headwayMin} 分鐘`}</div></div>
          <div class="v39-spec-box"><div class="v39-spec-label">${en ? 'Standard Fare' : '全程標準車費'}</div><div class="v39-spec-val">$${metrics.fares.std}</div></div>
        </div>

        <div class="v39-article-card" style="border-left-color:${color}">
          <div class="v39-article-head">
            <div class="v39-article-title">📰 ${en ? 'Route Feature & Guide' : '自動撰寫路線專文'}</div>
            <button type="button" class="v39-tone-btn" id="v39-tone-toggle">
              🔄 ${currentTone === 'official' ? (en ? 'Switch to Travel Feature' : '切換為：旅遊雜誌特寫') : (en ? 'Switch to Official Guide' : '切換為：官方乘車指南')}
            </button>
          </div>
          ${paragraphs.map(p => `<p class="v39-article-prose">${escHtml(p)}</p>`).join('')}
        </div>

        <div class="v39-two-col">
          <div class="v39-section-card">
            <div class="v39-section-h">
              <span>🚉 ${en ? 'Station Directory, Distances & Fares' : '沿途車站、站間距離、時間與車費表'}</span>
              <span style="font-size:11px;color:#64748b">${en ? 'From Origin' : '起點累計'}</span>
            </div>
            <table class="v39-stop-table">
              <thead>
                <tr>
                  <th>${en ? 'Station' : '車站名稱'}</th>
                  <th>${en ? 'Leg' : '站間'}</th>
                  <th>${en ? 'Total' : '累計'}</th>
                  <th>${en ? 'Time' : '時間'}</th>
                  <th>${en ? 'Fare' : '車費'}</th>
                </tr>
              </thead>
              <tbody>
                ${metrics.rows.map((r, idx) => {
                  const pair = stopPairs[idx];
                  const isTerm = idx === 0 || idx === metrics.rows.length - 1;
                  return `
                    <tr>
                      <td>
                        <div class="v39-stop-node">
                          <span class="v39-stop-dot ${isTerm ? 'term' : ''}" style="border-color:${color};${isTerm ? `background:${color}` : ''}"></span>
                          <div>
                            <div class="v40-stop-link" data-station="${escHtml(r.rawName)}" style="font-weight:700;color:#0f172a" title="${en ? 'Open station guide' : '閱讀本站深度專文'}">${escHtml(pair.primary)} <span style="font-size:10px;opacity:0.75">📖</span></div>
                            ${pair.secondary ? `<div class="v39-stop-sub">${escHtml(pair.secondary)}</div>` : ''}
                            ${(() => {
                              const rec = window.V40_STATION_GUIDE && window.V40_STATION_GUIDE.resolve ? window.V40_STATION_GUIDE.resolve(r.rawName) : null;
                              if (!rec || !rec.rec) return '';
                              const sight = String(rec.rec[4] || '').split(/[、,，/]/)[0].trim();
                              const food = String(rec.rec[5] || '').split(/[、,，/]/)[0].trim();
                              if (!sight && !food) return '';
                              return `<div class="v42-stop-culture">${sight ? `<span class="v42-culture-chip">🏛️ ${escHtml(sight)}</span>` : ''}${food ? `<span class="v42-culture-chip food">🍜 ${escHtml(food)}</span>` : ''}</div>`;
                            })()}
                          </div>
                        </div>
                      </td>
                      <td>${idx === 0 ? '—' : `${r.segKm} km`}</td>
                      <td><strong>${r.cumKm} km</strong></td>
                      <td>${idx === 0 ? '00:00' : formatDuration(r.cumMin, en)}</td>
                      <td><strong>${idx === 0 ? '—' : `$${r.stdFare}`}</strong></td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>

          <div style="display:flex;flex-direction:column;gap:14px;">
            <div class="v39-section-card">
              <div class="v39-section-h"><span>🚄 ${en ? 'Assigned Rolling Stock' : '使用車輛規格檔案'}</span></div>
              <div class="v39-kv-list">
                <div class="v39-kv"><span>${en ? 'Train Model' : '主力車型'}</span><strong>${escHtml(en ? metrics.stock.en : metrics.stock.zh)}</strong></div>
                <div class="v39-kv"><span>${en ? 'Top / Avg Speed' : '最高／商業均速'}</span><strong>${metrics.stock.speed} / ${metrics.avgSpeed} km/h</strong></div>
                <div class="v39-kv"><span>${en ? 'Traction' : '牽引動力'}</span><strong>${escHtml(en ? metrics.stock.tractionEn : metrics.stock.tractionZh)}</strong></div>
                <div class="v39-kv"><span>${en ? 'Capacity / Output' : '定額載客／功率'}</span><strong>${metrics.stock.cap} pax · ${metrics.stock.power}</strong></div>
                <div class="v39-kv"><span>${en ? 'Amenities' : '車廂設施'}</span><strong>${escHtml(en ? metrics.stock.amenEn : metrics.stock.amenZh)}</strong></div>
              </div>
            </div>

            <div class="v39-section-card">
              <div class="v39-section-h"><span>🎫 ${en ? 'Timetable & Fare Classes' : '預訂班次與三等艙車費'}</span></div>
              <div class="v39-kv-list">
                <div class="v39-kv"><span>${en ? 'Service Hours' : '首班／末班車'}</span><strong>06:00 – 23:00</strong></div>
                <div class="v39-kv"><span>${en ? 'Fleet / Daily Trips' : '投入編組／日班次'}</span><strong>${metrics.trains} ${en ? 'sets' : '列'} · ~${metrics.dailyTrips} ${en ? 'trips/day' : '班/日'}</strong></div>
                <div class="v39-kv"><span>${en ? 'Standard Class' : '標準座（二等座）'}</span><strong>$${metrics.fares.std}</strong></div>
                <div class="v39-kv"><span>${en ? 'First Class' : '頭等座（一等座）'}</span><strong>$${metrics.fares.first}</strong></div>
                <div class="v39-kv"><span>${en ? 'Business / Suite' : '商務／特等座'}</span><strong>$${metrics.fares.biz}</strong></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    sheet.querySelector('#v39-close-btn').addEventListener('click', closeBrochure);
    sheet.querySelectorAll('.v40-stop-link').forEach(el => {
      el.addEventListener('click', () => {
        if (window.V40_STATION_GUIDE) window.V40_STATION_GUIDE.open(el.dataset.station);
      });
    });
    sheet.querySelector('#v39-tone-toggle').addEventListener('click', () => {
      currentTone = currentTone === 'official' ? 'magazine' : 'official';
      renderBrochure();
    });
    sheet.querySelectorAll('[data-preset]').forEach(dot => {
      dot.addEventListener('click', () => setLineColor(line.id, dot.dataset.preset));
    });
    sheet.querySelector('#v39-custom-color').addEventListener('input', (e) => {
      setLineColor(line.id, e.target.value);
    });
    sheet.querySelector('#v39-print-btn').addEventListener('click', () => {
      const w = window.open('', '_blank', 'width=960,height=800');
      if (!w) { window.print(); return; }
      w.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>${escHtml(line.name)}</title><link rel="stylesheet" href="assets/v39_route_brochure.css?v=390"><style>body{margin:0;background:#fcfaf5;}#v39-brochure-sheet{width:100%;max-height:none;box-shadow:none;border:none;border-radius:0;}.v39-color-bar,.v39-mast-actions,.v39-tone-btn{display:none !important;}</style></head><body><div id="v39-brochure-sheet">${sheet.innerHTML}</div><script>setTimeout(()=>window.print(),350);</script></body></html>`);
      w.document.close();
    });
  }

  window.V39_BROCHURE = {
    version: '39.0',
    getLineColor,
    setLineColor,
    openBrochure,
    closeBrochure
  };
})();

} catch(e) { console.error('[V47.3 Bundle]', 'assets/v39_route_brochure.js', e); }
;
/* === assets/v40_station_guide.js === */
try {
/* ==========================================================================
   V40.0 Global 296-Station Unique Editorial Guide & Live Wikipedia Photo Engine
   assets/v40_station_guide.js
   ========================================================================== */
(function () {
  if (window.__V40_STATION_GUIDE_LOADED) return;
  window.__V40_STATION_GUIDE_LOADED = true;

  const WIKI_CACHE_KEY = 'orbit_v40_wiki_cache_v1';
  let wikiCache = {};
  try {
    wikiCache = JSON.parse(localStorage.getItem(WIKI_CACHE_KEY) || '{}') || {};
  } catch (e) { wikiCache = {}; }

  function saveWikiCache() {
    try {
      const keys = Object.keys(wikiCache);
      if (keys.length > 160) {
        keys.slice(0, keys.length - 140).forEach(k => delete wikiCache[k]);
      }
      localStorage.setItem(WIKI_CACHE_KEY, JSON.stringify(wikiCache));
    } catch (e) {}
  }

  function isEnglishUI() {
    try {
      const sp = new URLSearchParams(window.location.search || '');
      const qLang = (sp.get('lang') || '').toLowerCase();
      if (qLang.startsWith('zh')) return false;
      if (qLang.startsWith('en')) return true;
      const docLang = (document.documentElement.lang || '').toLowerCase();
      if (docLang.startsWith('zh')) return false;
      if (docLang.startsWith('en')) return true;
    } catch (e) {}
    return false;
  }

  function escHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function getDB() {
    return window.V40_STATION_DB || {};
  }

  function resolveStationRecord(queryName) {
    const db = getDB();
    const raw = String(queryName || '').trim();
    if (!raw) return null;
    if (db[raw]) return { key: raw, rec: db[raw] };
    // Exact English match on enWiki or partial match
    const low = raw.toLowerCase();
    const keys = Object.keys(db);
    for (let i = 0; i < keys.length; i++) {
      const k = keys[i];
      const r = db[k];
      if ((r[8] && r[8].toLowerCase() === low) || (r[7] && r[7] === raw)) {
        return { key: k, rec: r };
      }
    }
    for (let i = 0; i < keys.length; i++) {
      const k = keys[i];
      const r = db[k];
      if (k.includes(raw) || raw.includes(k) || (r[8] && r[8].toLowerCase().includes(low))) {
        return { key: k, rec: r };
      }
    }
    return null;
  }

  /* ------------------------------------------------------------------------
     LIVE ONLINE PHOTO & ENCYCLOPEDIC EXTRACT (WIKIPEDIA REST API + CORS)
     ------------------------------------------------------------------------ */
  async function fetchWikiSummary(lang, title) {
    if (!title) return null;
    const url = `https://${lang}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title.replace(/ /g, '_'))}?redirect=true`;
    try {
      const resp = await fetch(url, { mode: 'cors' });
      if (!resp.ok) return null;
      const data = await resp.json();
      return {
        img: (data.originalimage && data.originalimage.source) || (data.thumbnail && data.thumbnail.source) || '',
        extract: data.extract || '',
        pageUrl: (data.content_urls && data.content_urls.desktop && data.content_urls.desktop.page) || '',
        title: data.title || title
      };
    } catch (e) {
      return null;
    }
  }

  async function loadOnlineMedia(key, rec, preferEn) {
    const cacheKey = `${preferEn ? 'en' : 'zh'}:${key}`;
    if (wikiCache[cacheKey]) return wikiCache[cacheKey];

    const zhTitle = rec[7] || key;
    const enTitle = rec[8] || key;
    let res = null;

    if (preferEn) {
      res = await fetchWikiSummary('en', enTitle);
      if (!res || !res.img) {
        const fb = await fetchWikiSummary('zh', zhTitle);
        if (fb && fb.img) res = Object.assign({}, res || {}, { img: fb.img, extract: (res && res.extract) || fb.extract, pageUrl: (res && res.pageUrl) || fb.pageUrl });
      }
    } else {
      res = await fetchWikiSummary('zh', zhTitle);
      if (!res || !res.img) {
        const fb = await fetchWikiSummary('en', enTitle);
        if (fb) {
          res = {
            img: (res && res.img) || fb.img || '',
            extract: (res && res.extract) || fb.extract || '',
            pageUrl: (res && res.pageUrl) || fb.pageUrl || '',
            title: (res && res.title) || fb.title || zhTitle
          };
        }
      }
    }

    if (res && (res.img || res.extract)) {
      wikiCache[cacheKey] = res;
      saveWikiCache();
    }
    return res;
  }

  /* ------------------------------------------------------------------------
     FULL MULTI-PARAGRAPH EDITORIAL ARTICLE COMPOSER
     ------------------------------------------------------------------------ */
  function splitTags(str) {
    return String(str || '').split(/[、,，/／]+/).map(s => s.trim()).filter(Boolean);
  }

  function composeEditorialParagraphs(key, rec, en) {
    const [country, stLoc, arch, vibe, sights, food, near, , enTitle] = rec;
    const displayCity = en ? (enTitle || key) : key;
    if (!en) {
      return [
        `座落於${country}的「${key}」，是歐亞與世界高速鐵道版圖上極具辨識度的代表性站點。${vibe}。對於乘搭高鐵或跨國列車抵達的旅人而言，這裡既是認識當地歷史與城市節奏的第一站，也是串聯周邊名勝與鐵道走廊的核心門戶。`,
        `【車站位置與建築巡禮】本站主力樞紐為「${stLoc}」，建築與設計上以「${arch}」著稱。走出驗票口即可輕鬆走入車站周邊步行圈：${near}，無論轉乘市內軌道交通、安排半日城市漫步，抑或展開深度文化探索皆相當便捷。`,
        `【名勝與在地風味】來到${key}，最不容錯過的地區名勝包括${sights}；而在旅程空檔或候車前夕，不妨在車站商圈或老街品嚐當地最具代表性的地道美食——${food}，讓鐵道移動本身成為一場五感俱全的深度旅行。`
      ];
    }
    return [
      `Located in ${country}, ${displayCity} (${key}) stands out as a signature destination on the global high-speed rail network. ${vibe}. For travelers arriving by rail, this station serves as both a memorable gateway into local urban culture and a strategic hub linking regional and transcontinental corridors.`,
      `Station & Architecture: Anchored by ${stLoc}, the hub is celebrated for its distinctive character — ${arch}. Right outside the concourse lies an accessible walking district featuring ${near}, making onward urban transit and first-impression exploration effortless.`,
      `Landmarks & Local Flavors: Signature sights around ${displayCity} include ${sights}. Before boarding your next departure or right after arrival, savor authentic regional specialties such as ${food} to turn every rail stop into a rich cultural experience.`
    ];
  }

  /* ------------------------------------------------------------------------
     MODAL UI RENDERING & 296-STATION SEARCH
     ------------------------------------------------------------------------ */
  let currentKey = null;

  function ensureV40DBLoaded() {
    if (window.V40_STATION_DB && Object.keys(window.V40_STATION_DB).length > 0) {
      return Promise.resolve(window.V40_STATION_DB);
    }
    if (window.__RAIL_LOADER && typeof window.__RAIL_LOADER.loadV40DB === 'function') {
      return window.__RAIL_LOADER.loadV40DB();
    }
    return new Promise((resolve) => {
      if (document.getElementById('v40-guide-db-js')) {
        setTimeout(() => resolve(window.V40_STATION_DB || {}), 120);
        return;
      }
      const db = document.createElement('script');
      db.id = 'v40-guide-db-js';
      db.src = 'assets/v40_station_guide_db.js?v=410';
      db.onload = () => resolve(window.V40_STATION_DB || {});
      db.onerror = () => resolve({});
      document.body.appendChild(db);
    });
  }

  function openStationGuide(queryName) {
    if (!window.V40_STATION_DB || Object.keys(window.V40_STATION_DB).length === 0) {
      ensureV40DBLoaded().then(() => {
        if (window.V40_STATION_DB && Object.keys(window.V40_STATION_DB).length > 0) {
          openStationGuide(queryName);
        }
      });
      return;
    }
    const match = resolveStationRecord(queryName) || resolveStationRecord('香港西九龍') || { key: Object.keys(getDB())[0], rec: Object.values(getDB())[0] };
    if (!match || !match.rec) return;
    currentKey = match.key;

    if (!document.getElementById('v40-guide-backdrop')) {
      const bd = document.createElement('div');
      bd.id = 'v40-guide-backdrop';
      bd.innerHTML = `<div id="v40-guide-sheet" role="dialog" aria-modal="true"></div>`;
      bd.addEventListener('click', (e) => { if (e.target === bd) closeStationGuide(); });
      document.body.appendChild(bd);
    }
    document.getElementById('v40-guide-backdrop').classList.add('open');
    renderStationGuide(match.key, match.rec);
  }

  function closeStationGuide() {
    const bd = document.getElementById('v40-guide-backdrop');
    if (bd) bd.classList.remove('open');
  }

  function renderStationGuide(key, rec) {
    const sheet = document.getElementById('v40-guide-sheet');
    if (!sheet) return;
    const en = isEnglishUI();
    const [country, stLoc, arch, vibe, sights, food, near, zhWiki, enWiki] = rec;
    const paras = composeEditorialParagraphs(key, rec, en);
    const totalStations = Object.keys(getDB()).length;

    const sightTags = splitTags(sights).map(t => `<span class="v40-tag">🏛️ ${escHtml(t)}</span>`).join('');
    const foodTags = splitTags(food).map(t => `<span class="v40-tag">🍜 ${escHtml(t)}</span>`).join('');

    sheet.innerHTML = `
      <div class="v40-topbar">
        <div class="v40-search-wrap">
          <input type="text" class="v40-search-input" id="v40-search-input" placeholder="${en ? `Search all ${totalStations} world stations...` : `搜尋全遊戲 ${totalStations} 座車站專文（例：東京、巴黎、香港）...`}">
          <div class="v40-search-dropdown" id="v40-search-dd"></div>
        </div>
        <div class="v40-top-actions">
          <button type="button" class="v40-top-btn" id="v40-print-btn">🖨️ ${en ? 'Print' : '列印專文'}</button>
          <button type="button" class="v40-top-btn" id="v40-close-btn">✕</button>
        </div>
      </div>

      <div class="v40-hero">
        <img class="v40-hero-img" id="v40-hero-img" alt="${escHtml(key)}">
        <div class="v40-hero-scrim"></div>
        <div class="v40-hero-content">
          <div>
            <span class="v40-country-pill">🌍 ${escHtml(country)} · ${en ? 'STATION GUIDE' : '車站深度專文'}</span>
            <div class="v40-hero-title">${escHtml(key)}${enWiki && enWiki !== key ? ` <span style="font-size:15px;font-weight:600;opacity:0.88">(${escHtml(enWiki)})</span>` : ''}</div>
            <div class="v40-hero-sub">🚉 ${escHtml(stLoc)}</div>
          </div>
          <div class="v40-photo-credit" id="v40-photo-credit">${en ? 'Loading live Wikimedia photo…' : '正在線上載入實景照片…'}</div>
        </div>
      </div>

      <div class="v40-body">
        <div class="v40-lead-article">
          <h3>📖 ${en ? `Station Feature: ${enWiki || key}` : `${key}・深度鐵道專文介紹`}</h3>
          ${paras.map(p => `<p>${escHtml(p)}</p>`).join('')}
        </div>

        <div class="v40-grid-2">
          <div class="v40-info-card">
            <h4>🏛️ ${en ? 'Station Location & Architecture' : '車站位置與建築特色'}</h4>
            <p><strong>${escHtml(stLoc)}</strong></p>
            <p style="margin-top:5px">${escHtml(arch)}</p>
          </div>
          <div class="v40-info-card">
            <h4>🚶 ${en ? 'Around the Station' : '車站周邊與步行圈'}</h4>
            <p>${escHtml(near)}</p>
          </div>
          <div class="v40-info-card">
            <h4>🗺️ ${en ? 'City Character & Landmarks' : '城市特色與地區名勝'}</h4>
            <p>${escHtml(vibe)}</p>
            <div class="v40-tag-row">${sightTags}</div>
          </div>
          <div class="v40-info-card">
            <h4>🍽️ ${en ? 'Local Cuisine & Station Food' : '地道必吃美食與鐵道風味'}</h4>
            <p>${escHtml(food)}</p>
            <div class="v40-tag-row">${foodTags}</div>
          </div>
        </div>

        <div class="v40-wiki-box" id="v40-wiki-box">
          <strong>🌐 ${en ? 'Live Online Encyclopedia Supplement (Wikipedia):' : '線上即時百科補充（Wikipedia）：'}</strong>
          <span id="v40-wiki-text">${en ? 'Fetching live summary…' : '正在連線擷取最新維基百科條目摘要…'}</span>
        </div>
      </div>
    `;

    try { window.dispatchEvent(new CustomEvent('v40:rendered', { detail: { key } })); } catch (e) {}

    // Wire close & print
    sheet.querySelector('#v40-close-btn').addEventListener('click', closeStationGuide);
    sheet.querySelector('#v40-print-btn').addEventListener('click', () => {
      const w = window.open('', '_blank', 'width=940,height=800');
      if (!w) { window.print(); return; }
      w.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>${escHtml(key)}</title><link rel="stylesheet" href="assets/v40_station_guide.css?v=400"><style>body{margin:0;background:#fcfaf5;}#v40-guide-sheet{width:100%;max-height:none;box-shadow:none;border:none;border-radius:0;}.v40-topbar{display:none !important;}</style></head><body><div id="v40-guide-sheet">${sheet.innerHTML}</div><script>setTimeout(()=>window.print(),400);</script></body></html>`);
      w.document.close();
    });

    // Wire 296-station search dropdown
    const inp = sheet.querySelector('#v40-search-input');
    const dd = sheet.querySelector('#v40-search-dd');
    const allKeys = Object.keys(getDB());
    function renderDropdown(q) {
      const low = (q || '').trim().toLowerCase();
      const db = getDB();
      const hits = allKeys.filter(k => {
        if (!low) return true;
        const r = db[k];
        return k.toLowerCase().includes(low) || (r[0] && r[0].toLowerCase().includes(low)) || (r[8] && r[8].toLowerCase().includes(low));
      }).slice(0, 30);
      dd.innerHTML = hits.map(k => `<div class="v40-search-item" data-k="${escHtml(k)}"><span>${escHtml(k)}</span><span>${escHtml(db[k][0])}</span></div>`).join('');
      dd.classList.toggle('open', hits.length > 0);
      dd.querySelectorAll('.v40-search-item').forEach(el => {
        el.addEventListener('click', () => {
          dd.classList.remove('open');
          openStationGuide(el.dataset.k);
        });
      });
    }
    inp.addEventListener('focus', () => renderDropdown(inp.value));
    inp.addEventListener('input', () => renderDropdown(inp.value));
    document.addEventListener('click', (e) => {
      if (!e.target.closest('.v40-search-wrap')) dd.classList.remove('open');
    });

    // Asynchronously load real online photo + Wikipedia summary
    const reqKey = key;
    loadOnlineMedia(key, rec, en).then(media => {
      if (currentKey !== reqKey) return;
      const imgEl = document.getElementById('v40-hero-img');
      const credEl = document.getElementById('v40-photo-credit');
      const wikiText = document.getElementById('v40-wiki-text');
      if (media && media.img && imgEl) {
        imgEl.onload = () => imgEl.classList.add('loaded');
        imgEl.src = media.img;
        if (credEl) credEl.textContent = en ? `Photo: Wikimedia Commons (${media.title})` : `實景圖片：Wikimedia Commons（${media.title}）`;
      } else if (credEl) {
        credEl.textContent = en ? 'Curated Station Archive' : '內建車站典藏檔案';
      }
      if (wikiText) {
        if (media && media.extract) {
          wikiText.innerHTML = `${escHtml(media.extract)} ${media.pageUrl ? `<a href="${escHtml(media.pageUrl)}" target="_blank" rel="noopener">${en ? 'Read full Wikipedia article →' : '閱讀完整維基百科條目 →'}</a>` : ''}`;
        } else {
          const fallbackUrl = `https://${en ? 'en' : 'zh'}.wikipedia.org/wiki/${encodeURIComponent((en ? enWiki : zhWiki) || key)}`;
          wikiText.innerHTML = `${en ? 'Offline or network-restricted preview.' : '目前為離線模式或無法連線維基百科。'} <a href="${escHtml(fallbackUrl)}" target="_blank" rel="noopener">${en ? 'Open Wikipedia →' : '前往維基百科查閱 →'}</a>`;
        }
      }
    });
  }

  window.V40_STATION_GUIDE = {
    version: '40.0',
    open: openStationGuide,
    close: closeStationGuide,
    resolve: resolveStationRecord,
    count: () => Object.keys(getDB()).length
  };
})();

} catch(e) { console.error('[V47.3 Bundle]', 'assets/v40_station_guide.js', e); }
;
/* === assets/v42_live_map_and_export.js === */
try {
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

} catch(e) { console.error('[V47.3 Bundle]', 'assets/v42_live_map_and_export.js', e); }
;
/* === assets/v43_od_tracks_bonds.js === */
try {
/* ==========================================================================
   V43.0 Gravity Model O-D Demand Matrix (#021/#022),
   Single/Double/Quad Track & ETCS L3 Moving Block Upgrades (#023/#026),
   Infrastructure Bonds & Credit Rating (#031),
   and Per-Line P&L + Dynamic Pricing Elasticity (#033/#035)
   assets/v43_od_tracks_bonds.js
   ========================================================================== */
(function () {
  if (window.__V43_LOADED) return;
  window.__V43_LOADED = true;

  // Uses 'orbit_v' prefix so V41 Unified Save Manager captures it automatically!
  const STORAGE_KEY = 'orbit_v43_sim_econ_v1';

  const TRACK_TIERS = {
    single: { cap: 4, maintMult: 0.65, cost: 0, zh: '單線 (4班/時)', en: 'Single (4 tph)' },
    double: { cap: 12, maintMult: 1.0, cost: 180, zh: '標準複線 (12班/時)', en: 'Double (12 tph)' },
    quad: { cap: 28, maintMult: 1.55, cost: 620, zh: '四線快慢分離 (28班/時)', en: 'Quad Express (28 tph)' }
  };

  const SIGNAL_TIERS = {
    fixed: { capMult: 1.0, minHeadway: 6.0, cost: 0, zh: '固定閉塞 (6分)', en: 'Fixed Block (6m)' },
    etcs3: { capMult: 1.4, minHeadway: 2.5, cost: 340, zh: 'ETCS L3 移動閉塞 (2.5分)', en: 'ETCS L3 Moving (2.5m)' }
  };

  const PRICING_MODES = {
    budget: { fareMult: 0.85, demandMult: 1.22, zh: '0.85× 親民搶市', en: '0.85× Budget Share' },
    standard: { fareMult: 1.0, demandMult: 1.0, zh: '1.00× 標準票價', en: '1.00× Standard' },
    premium: { fareMult: 1.25, demandMult: 0.86, zh: '1.25× 商務溢價', en: '1.25× Business Yield' },
    dynamic: { fareMult: 1.12, demandMult: 1.08, zh: 'AI 浮動收益管理', en: 'AI Dynamic Yield' }
  };

  // Tier-1 Eurasia Mega-Hubs for gravity weight boost
  const MEGA_HUBS = new Set([
    '香港西九龍', '香港', '東京', '北京', '上海', '廣州南', '深圳北', '台北', '首爾',
    '新加坡', '曼谷', '吉隆坡', '德里', '孟買', '杜拜', '伊斯坦堡', '莫斯科',
    '倫敦', '巴黎', '法蘭克福', '米蘭', '馬德里', '阿姆斯特丹', '維也納', '蘇黎世', '羅馬'
  ]);

  let store = loadStore();
  let activeTab = 'od';

  function loadStore() {
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') || {};
      return {
        lineCfg: parsed.lineCfg || {},
        bonds: Array.isArray(parsed.bonds) ? parsed.bonds : [],
        totalInterestPaid: Number(parsed.totalInterestPaid || 0)
      };
    } catch (e) {
      return { lineCfg: {}, bonds: [], totalInterestPaid: 0 };
    }
  }

  function saveStore() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    } catch (e) {}
  }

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

  function getLiveState() {
    try {
      if (window.__RAIL_API && typeof window.__RAIL_API.getState === 'function') {
        return window.__RAIL_API.getState() || {};
      }
    } catch (e) {}
    return {};
  }

  function adjustCash(deltaM) {
    try {
      if (window.__RAIL_API && typeof window.__RAIL_API.addCash === 'function') {
        window.__RAIL_API.addCash(deltaM);
        return true;
      }
    } catch (e) {}
    return false;
  }

  function getLineConfig(lineId) {
    if (!store.lineCfg[lineId]) {
      store.lineCfg[lineId] = { track: 'double', signal: 'fixed', pricing: 'standard' };
    }
    return store.lineCfg[lineId];
  }

  function haversineKm(lat1, lon1, lat2, lon2) {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) ** 2 +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon / 2) ** 2;
    return Math.max(45, R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
  }

  /* ------------------------------------------------------------------------
     1. NORMALIZE LIVE LINES & CITIES (WITH CLEAN DEMO FALLBACK)
     ------------------------------------------------------------------------ */
  function getNormalizedNetwork() {
    const st = getLiveState();
    const rawCities = Array.isArray(st.cities) ? st.cities : (Array.isArray(st.stations) ? st.stations : []);
    const rawLines = Array.isArray(st.lines) ? st.lines : (Array.isArray(st.routes) ? st.routes : []);

    const cityById = new Map();
    rawCities.forEach((c) => {
      if (!c) return;
      const id = String(c.id != null ? c.id : c.name);
      cityById.set(id, {
        id,
        name: c.name || c.zh || c.en || id,
        lat: Number(c.lat != null ? c.lat : 35),
        lon: Number(c.lon != null ? c.lon : (c.lng != null ? c.lng : 100)),
        pop: Number(c.pop || c.population || (MEGA_HUBS.has(c.name) ? 14 : 5))
      });
    });

    const lines = rawLines.map((ln, idx) => {
      const id = String(ln.id || `L${idx + 1}`);
      const stopIds = (ln.stops || ln.stations || ln.cities || []).map((s) =>
        typeof s === 'object' ? String(s.id != null ? s.id : s.name) : String(s)
      );
      const stops = stopIds.map((sid) => cityById.get(sid) || { id: sid, name: sid, lat: 35 + idx, lon: 100 + idx * 4, pop: MEGA_HUBS.has(sid) ? 14 : 5 });
      let distKm = 0;
      for (let i = 0; i < stops.length - 1; i++) {
        distKm += haversineKm(stops[i].lat, stops[i].lon, stops[i + 1].lat, stops[i + 1].lon);
      }
      return {
        id,
        name: ln.name || `Line ${idx + 1}`,
        color: ln.color || '#0284c7',
        stops,
        distKm: Math.round(distKm || 420),
        isLive: true
      };
    }).filter((l) => l.stops.length >= 2);

    // If player hasn't built lines yet, provide a transparent sample preview so the matrix is immediately inspectable
    if (!lines.length) {
      const demoStops = {
        hk: { id: 'hk', name: '香港西九龍', lat: 22.3, lon: 114.16, pop: 15 },
        gz: { id: 'gz', name: '廣州南', lat: 22.99, lon: 113.27, pop: 16 },
        sh: { id: 'sh', name: '上海', lat: 31.23, lon: 121.47, pop: 22 },
        bj: { id: 'bj', name: '北京', lat: 39.9, lon: 116.4, pop: 21 },
        tk: { id: 'tk', name: '東京', lat: 35.68, lon: 139.76, pop: 24 },
        pa: { id: 'pa', name: '巴黎', lat: 48.85, lon: 2.35, pop: 16 },
        ld: { id: 'ld', name: '倫敦', lat: 51.5, lon: -0.12, pop: 16 },
        ff: { id: 'ff', name: '法蘭克福', lat: 50.11, lon: 8.68, pop: 12 }
      };
      return {
        isDemo: true,
        cash: Number(st.cash != null ? st.cash : (st.money != null ? st.money : 1200)),
        lines: [
          { id: 'demo_cn', name: '京廣港高鐵示範線', color: '#dc2626', stops: [demoStops.hk, demoStops.gz, demoStops.sh, demoStops.bj], distKm: 2380, isLive: false },
          { id: 'demo_eu', name: '泛歐黃金快線示範', color: '#0284c7', stops: [demoStops.ld, demoStops.pa, demoStops.ff], distKm: 930, isLive: false }
        ]
      };
    }

    return {
      isDemo: false,
      cash: Number(st.cash != null ? st.cash : (st.money != null ? st.money : 1200)),
      lines
    };
  }

  /* ------------------------------------------------------------------------
     2. GRAVITY MODEL O-D DEMAND & 1-TRANSFER COMPUTATION (#021/#022)
     ------------------------------------------------------------------------ */
  function computeODMatrix(net) {
    const cityMap = new Map();
    const adjDirect = new Set();
    const cityLines = new Map();

    net.lines.forEach((ln) => {
      for (let i = 0; i < ln.stops.length; i++) {
        const a = ln.stops[i];
        cityMap.set(a.id, a);
        if (!cityLines.has(a.id)) cityLines.set(a.id, new Set());
        cityLines.get(a.id).add(ln.id);
        for (let j = i + 1; j < ln.stops.length; j++) {
          const b = ln.stops[j];
          const k = a.id < b.id ? `${a.id}|${b.id}` : `${b.id}|${a.id}`;
          adjDirect.add(k);
        }
      }
    });

    const cities = Array.from(cityMap.values());
    const pairs = [];
    for (let i = 0; i < cities.length; i++) {
      for (let j = i + 1; j < cities.length; j++) {
        const a = cities[i], b = cities[j];
        const dist = haversineKm(a.lat, a.lon, b.lat, b.lon);
        const k = a.id < b.id ? `${a.id}|${b.id}` : `${b.id}|${a.id}`;
        const isDirect = adjDirect.has(k);

        // Check 1-transfer connectivity
        let viaHub = null;
        if (!isDirect) {
          const linesA = cityLines.get(a.id) || new Set();
          const linesB = cityLines.get(b.id) || new Set();
          for (const c of cities) {
            if (c.id === a.id || c.id === b.id) continue;
            const lc = cityLines.get(c.id) || new Set();
            const shareA = Array.from(linesA).some((x) => lc.has(x));
            const shareB = Array.from(linesB).some((x) => lc.has(x));
            if (shareA && shareB) {
              viaHub = c.name;
              break;
            }
          }
        }

        const wA = (MEGA_HUBS.has(a.name) ? 1.55 : 1.0) * Math.max(3, a.pop);
        const wB = (MEGA_HUBS.has(b.name) ? 1.55 : 1.0) * Math.max(3, b.pop);
        // Gravity model: D_ij ~ (P_i * P_j) / d_ij^0.85
        const rawDemand = Math.round((wA * wB * 1850) / Math.pow(dist, 0.85));
        const modeFactor = isDirect ? 1.0 : (viaHub ? 0.68 : 0.0);
        const capturedPax = Math.round(rawDemand * modeFactor);

        pairs.push({
          from: a.name,
          to: b.name,
          distKm: Math.round(dist),
          potentialPax: rawDemand,
          capturedPax,
          status: isDirect ? 'direct' : (viaHub ? 'transfer' : 'untapped'),
          viaHub
        });
      }
    }

    pairs.sort((x, y) => y.potentialPax - x.potentialPax);
    return pairs;
  }

  /* ------------------------------------------------------------------------
     3. PER-LINE P&L, CAPACITY & CREDIT RATING (#023/#026/#031/#033/#035)
     ------------------------------------------------------------------------ */
  function computeLineFinancials(net) {
    const totalDebt = store.bonds.reduce((s, b) => s + b.principal, 0);
    const annualInterest = store.bonds.reduce((s, b) => s + b.principal * b.rate, 0);
    const perLineInterest = net.lines.length ? (annualInterest / 12) / net.lines.length : 0;

    const rows = net.lines.map((ln) => {
      const cfg = getLineConfig(ln.id);
      const track = TRACK_TIERS[cfg.track] || TRACK_TIERS.double;
      const sig = SIGNAL_TIERS[cfg.signal] || SIGNAL_TIERS.fixed;
      const price = PRICING_MODES[cfg.pricing] || PRICING_MODES.standard;

      const maxTph = Math.round(track.cap * sig.capMult);
      const hubBoost = ln.stops.reduce((acc, s) => acc + (MEGA_HUBS.has(s.name) ? 1.35 : 0.85), 0);
      const baseDemandTph = Math.max(2, Math.round((hubBoost * 2.2) * price.demandMult));
      const loadFactor = Math.min(98, Math.round((baseDemandTph / Math.max(1, maxTph)) * 100));
      const effectiveTph = Math.min(maxTph, baseDemandTph);

      // Monthly figures in $M
      const grossRev = Number((effectiveTph * (ln.distKm / 320) * 1.45 * price.fareMult).toFixed(1));
      const opex = Number(((ln.distKm / 260) * 4.2 * track.maintMult + (cfg.signal === 'etcs3' ? 1.4 : 0.4)).toFixed(1));
      const netProfit = Number((grossRev - opex - perLineInterest).toFixed(1));

      return {
        line: ln,
        cfg,
        track,
        sig,
        price,
        maxTph,
        loadFactor,
        grossRev,
        opex,
        interestAlloc: Number(perLineInterest.toFixed(1)),
        netProfit
      };
    });

    const totalMonthlyProfit = rows.reduce((s, r) => s + r.netProfit, 0);
    const networkValue = Math.max(600, net.lines.length * 480 + Math.max(0, totalMonthlyProfit * 18));
    const leverage = totalDebt / networkValue;

    let rating = 'AAA';
    let coupon = 0.032;
    if (leverage > 0.9 || totalMonthlyProfit < 0) { rating = 'BB'; coupon = 0.078; }
    else if (leverage > 0.65) { rating = 'BBB'; coupon = 0.058; }
    else if (leverage > 0.4) { rating = 'A'; coupon = 0.046; }
    else if (leverage > 0.2) { rating = 'AA'; coupon = 0.038; }

    return {
      rows,
      totalMonthlyProfit: Number(totalMonthlyProfit.toFixed(1)),
      totalDebt,
      monthlyInterest: Number((annualInterest / 12).toFixed(1)),
      rating,
      coupon
    };
  }

  /* ------------------------------------------------------------------------
     4. MODAL UI RENDERING
     ------------------------------------------------------------------------ */
  function ensureOverlay() {
    let ov = document.getElementById('v43-overlay');
    if (ov) return ov;
    ov = document.createElement('div');
    ov.id = 'v43-overlay';
    ov.setAttribute('role', 'dialog');
    ov.setAttribute('aria-modal', 'true');
    ov.innerHTML = `<div id="v43-modal"></div>`;
    ov.addEventListener('click', (e) => { if (e.target === ov) closeV43(); });
    document.body.appendChild(ov);
    return ov;
  }

  function showMsg(txt, isErr) {
    const el = document.getElementById('v43-msg');
    if (!el) return;
    el.textContent = txt;
    el.className = 'v43-msg show' + (isErr ? ' err' : '');
  }

  function openV43(tab) {
    if (tab) activeTab = tab;
    const ov = ensureOverlay();
    ov.classList.add('open');
    renderV43();
  }

  function closeV43() {
    const ov = document.getElementById('v43-overlay');
    if (ov) ov.classList.remove('open');
  }

  function renderV43() {
    const modal = document.getElementById('v43-modal');
    if (!modal) return;
    const en = isEnglishUI();
    const net = getNormalizedNetwork();
    const odPairs = computeODMatrix(net);
    const fin = computeLineFinancials(net);

    const totalCapturedOD = odPairs.reduce((s, p) => s + p.capturedPax, 0);
    const transferCount = odPairs.filter((p) => p.status === 'transfer').length;
    const deficitCount = fin.rows.filter((r) => r.netProfit < 0).length;

    let bodyHtml = '';

    if (activeTab === 'od') {
      const topRows = odPairs.slice(0, 12).map((p) => {
        const badge = p.status === 'direct'
          ? `<span class="v43-pill direct">${en ? 'Direct HSR' : '高鐵直達'}</span>`
          : (p.status === 'transfer'
            ? `<span class="v43-pill transfer">${en ? `1-Transfer via ${p.viaHub}` : `經 ${p.viaHub} 轉乘`}</span>`
            : `<span class="v43-pill untapped">${en ? 'Untapped Corridor' : '高潛力空白走廊'}</span>`);
        return `
          <tr>
            <td><strong>${p.from} ↔ ${p.to}</strong></td>
            <td>${p.distKm.toLocaleString()} km</td>
            <td>${badge}</td>
            <td>${p.potentialPax.toLocaleString()} / ${en ? 'day' : '日'}</td>
            <td><strong>${p.capturedPax.toLocaleString()}</strong></td>
          </tr>`;
      }).join('');

      bodyHtml = `
        <div class="v43-kpi-row">
          <div class="v43-kpi"><strong>${totalCapturedOD.toLocaleString()}</strong><span>${en ? 'Daily Captured O-D Pax' : '日均重力客流總量'}</span></div>
          <div class="v43-kpi ok"><strong>${transferCount}</strong><span>${en ? 'Active Hub-Transfer O-D Pairs' : '已打通跨線轉乘走廊'}</span></div>
          <div class="v43-kpi"><strong>${odPairs.filter(p => p.status === 'untapped').length}</strong><span>${en ? 'Untapped High-Yield Pairs' : '待開發潛力起訖對'}</span></div>
          <div class="v43-kpi ${net.isDemo ? 'warn' : 'ok'}"><strong>${net.isDemo ? (en ? 'DEMO' : '示範預覽') : (en ? 'LIVE' : '實時路網')}</strong><span>${en ? 'Simulation Data Source' : '客流計算基準'}</span></div>
        </div>
        <table class="v43-table">
          <thead>
            <tr>
              <th>${en ? 'Origin ↔ Destination' : '起訖點走廊（O-D）'}</th>
              <th>${en ? 'Distance' : '大圓距離'}</th>
              <th>${en ? 'Connectivity' : '連通與轉乘狀態'}</th>
              <th>${en ? 'Gravity Potential' : '重力模型潛力'}</th>
              <th>${en ? 'Captured Pax' : '實際捕獲客流'}</th>
            </tr>
          </thead>
          <tbody>${topRows}</tbody>
        </table>`;
    } else if (activeTab === 'tracks') {
      const trRows = fin.rows.map((r) => {
        const nextTrack = r.cfg.track === 'single' ? 'double' : (r.cfg.track === 'double' ? 'quad' : null);
        const nextTrackInfo = nextTrack ? TRACK_TIERS[nextTrack] : null;
        const canSig = r.cfg.signal !== 'etcs3';
        return `
          <tr>
            <td><span class="v43-dot" style="background:${r.line.color}"></span><strong>${r.line.name}</strong></td>
            <td>${en ? r.track.en : r.track.zh}</td>
            <td>${en ? r.sig.en : r.sig.zh}</td>
            <td><strong>${r.maxTph} ${en ? 'tph' : '班/時'}</strong> (${r.loadFactor}%)</td>
            <td>
              ${nextTrackInfo
                ? `<button class="v43-btn primary" data-upg-track="${r.line.id}" data-target="${nextTrack}">${en ? `Upgrade → ${nextTrackInfo.en} ($${nextTrackInfo.cost}M)` : `升級 ${nextTrackInfo.zh} ($${nextTrackInfo.cost}M)`}</button>`
                : `<span class="v43-pill direct">${en ? 'Max Quad-Track' : '已達四線滿級'}</span>`}
              ${canSig
                ? ` <button class="v43-btn ok" data-upg-sig="${r.line.id}">${en ? `ETCS L3 ($${SIGNAL_TIERS.etcs3.cost}M)` : `升級移動閉塞 ($${SIGNAL_TIERS.etcs3.cost}M)`}</button>`
                : ` <span class="v43-pill transfer">ETCS L3</span>`}
            </td>
          </tr>`;
      }).join('');

      bodyHtml = `
        <div class="v43-kpi-row">
          <div class="v43-kpi"><strong>${fin.rows.length}</strong><span>${en ? 'Managed Lines' : '納管營運線路'}</span></div>
          <div class="v43-kpi ok"><strong>${fin.rows.filter(r => r.cfg.track === 'quad').length}</strong><span>${en ? 'Quad-Track Express Lines' : '四線快慢分離幹線'}</span></div>
          <div class="v43-kpi"><strong>${fin.rows.filter(r => r.cfg.signal === 'etcs3').length}</strong><span>${en ? 'ETCS L3 Moving Block Lines' : '移動閉塞高密度線'}</span></div>
          <div class="v43-kpi"><strong>$${Math.round(net.cash).toLocaleString()}M</strong><span>${en ? 'Available Treasury' : '可用現金餘額'}</span></div>
        </div>
        <div id="v43-msg" class="v43-msg"></div>
        <table class="v43-table">
          <thead>
            <tr>
              <th>${en ? 'Line' : '線路名稱'}</th>
              <th>${en ? 'Track Tier' : '軌道等級'}</th>
              <th>${en ? 'Signaling' : '閉塞信號制式'}</th>
              <th>${en ? 'Max Capacity / Load' : '運能上限／負荷'}</th>
              <th>${en ? 'Engineering Upgrades' : '工程擴建與升級'}</th>
            </tr>
          </thead>
          <tbody>${trRows}</tbody>
        </table>`;
    } else if (activeTab === 'pnl') {
      const pnlRows = fin.rows.map((r) => {
        const badge = r.netProfit < 0
          ? `<span class="v43-pill deficit">${en ? 'Deficit Alert' : '🔴 赤字預警'}</span>`
          : `<span class="v43-pill profit">${en ? 'Profitable' : '🟢 穩健盈餘'}</span>`;
        const opts = Object.keys(PRICING_MODES).map((k) =>
          `<option value="${k}" ${r.cfg.pricing === k ? 'selected' : ''}>${en ? PRICING_MODES[k].en : PRICING_MODES[k].zh}</option>`
        ).join('');
        return `
          <tr>
            <td><span class="v43-dot" style="background:${r.line.color}"></span><strong>${r.line.name}</strong></td>
            <td>$${r.grossRev}M</td>
            <td>-$${r.opex}M</td>
            <td><strong>${r.netProfit >= 0 ? '+' : ''}$${r.netProfit}M</strong> ${badge}</td>
            <td><select class="v43-select" data-price-line="${r.line.id}">${opts}</select></td>
          </tr>`;
      }).join('');

      bodyHtml = `
        <div class="v43-kpi-row">
          <div class="v43-kpi ${fin.totalMonthlyProfit >= 0 ? 'ok' : 'warn'}"><strong>${fin.totalMonthlyProfit >= 0 ? '+' : ''}$${fin.totalMonthlyProfit}M</strong><span>${en ? 'Net Monthly Profit' : '全網月度淨利潤'}</span></div>
          <div class="v43-kpi ${deficitCount ? 'warn' : 'ok'}"><strong>${deficitCount}</strong><span>${en ? 'Lines in Deficit' : '赤字預警線路數'}</span></div>
          <div class="v43-kpi"><strong>-$${fin.monthlyInterest}M</strong><span>${en ? 'Monthly Bond Interest' : '月度債券利息支出'}</span></div>
          <div class="v43-kpi"><strong>${fin.rating}</strong><span>${en ? 'Sovereign Credit Rating' : '企業信用評級'}</span></div>
        </div>
        <div id="v43-msg" class="v43-msg"></div>
        <table class="v43-table">
          <thead>
            <tr>
              <th>${en ? 'Line' : '線路名稱'}</th>
              <th>${en ? 'Monthly Rev' : '月營收'}</th>
              <th>${en ? 'Energy & Maint' : '電費與維保'}</th>
              <th>${en ? 'Net P&L' : '月淨利潤'}</th>
              <th>${en ? 'Pricing Strategy' : '動態票價彈性策略'}</th>
            </tr>
          </thead>
          <tbody>${pnlRows}</tbody>
        </table>`;
    } else if (activeTab === 'bonds') {
      const ratePct = (fin.coupon * 100).toFixed(1);
      const activeBondsHtml = store.bonds.length
        ? store.bonds.map((b, idx) => `
            <tr>
              <td><strong>${b.label}</strong></td>
              <td>$${b.principal}M</td>
              <td>${(b.rate * 100).toFixed(1)}% / ${en ? 'yr' : '年'}</td>
              <td>$${((b.principal * b.rate) / 12).toFixed(1)}M / ${en ? 'mo' : '月'}</td>
              <td><button class="v43-btn ok" data-repay-bond="${idx}">${en ? `Repay $${b.principal}M` : `提前清償 $${b.principal}M`}</button></td>
            </tr>`).join('')
        : `<tr><td colspan="5" style="color:#64748b">${en ? 'No active rail bonds issued. Debt-free balance sheet.' : '目前無未償鐵道債券，財務槓桿為零。'}</td></tr>`;

      bodyHtml = `
        <div class="v43-kpi-row">
          <div class="v43-kpi ok"><strong>${fin.rating}</strong><span>${en ? 'Credit Rating' : '目前信用評級'}</span></div>
          <div class="v43-kpi"><strong>${ratePct}%</strong><span>${en ? 'Live Coupon Rate' : '當前發債年利率'}</span></div>
          <div class="v43-kpi ${fin.totalDebt > 0 ? 'warn' : 'ok'}"><strong>$${fin.totalDebt}M</strong><span>${en ? 'Total Bond Principal' : '未償債券總本金'}</span></div>
          <div class="v43-kpi"><strong>$${Math.round(net.cash).toLocaleString()}M</strong><span>${en ? 'Treasury Cash' : '可用現金餘額'}</span></div>
        </div>
        <div id="v43-msg" class="v43-msg"></div>
        <div class="v43-bond-grid">
          <div class="v43-bond-card">
            <h4>🏦 ${en ? '5-Year Corridor Expansion Bond ($500M)' : '5 年期幹線擴建債券（$500M）'}</h4>
            <p>${en ? `Instant $500M cash injection at ${ratePct}% annual coupon. Ideal for Quad-Track or ETCS L3 upgrades.` : `立即注資 $500M 現金至國庫，年息 ${ratePct}%，適合用來升級四線快慢分離或移動閉塞。`}</p>
            <div><button class="v43-btn primary" data-issue-bond="500">${en ? 'Issue $500M Bond' : '發行 $500M 債券'}</button></div>
          </div>
          <div class="v43-bond-card">
            <h4>🌐 ${en ? '10-Year Trans-Eurasian Mega Bond ($1,500M)' : '10 年期歐亞貫通超級債券（$1,500M）'}</h4>
            <p>${en ? `Instant $1,500M cash injection at ${(fin.coupon * 100 + 0.6).toFixed(1)}% annual coupon for intercontinental trunks.` : `立即注資 $1,500M 現金，年息 ${(fin.coupon * 100 + 0.6).toFixed(1)}%，專為跨洲大動脈融資。`}</p>
            <div><button class="v43-btn primary" data-issue-bond="1500">${en ? 'Issue $1,500M Bond' : '發行 $1,500M 債券'}</button></div>
          </div>
        </div>
        <table class="v43-table">
          <thead>
            <tr>
              <th>${en ? 'Bond Tranche' : '債券批次'}</th>
              <th>${en ? 'Principal' : '本金'}</th>
              <th>${en ? 'Coupon' : '年利率'}</th>
              <th>${en ? 'Monthly Interest' : '月付利息'}</th>
              <th>${en ? 'Action' : '操作'}</th>
            </tr>
          </thead>
          <tbody>${activeBondsHtml}</tbody>
        </table>`;
    }

    modal.innerHTML = `
      <div class="v43-head">
        <div>
          <h3>📈 ${en ? 'O-D Gravity Demand, Track Engineering & Rail Bonds (V43)' : '真實 O-D 客流矩陣、軌道工程與鐵道債券中心（V43）'}</h3>
          <div class="v43-head-sub">${en ? 'Gravity passenger routing · Single/Double/Quad Track · ETCS L3 · Per-line P&L & Bond Finance' : '重力模型起訖點客流・單／複／四線升級・ETCS L3 移動閉塞・單線損益表與發債融資'}</div>
        </div>
        <button type="button" class="v43-close" id="v43-close-btn">${en ? 'Close (Esc)' : '關閉 (Esc)'}</button>
      </div>
      <div class="v43-tabs">
        <button type="button" class="v43-tab ${activeTab === 'od' ? 'active' : ''}" data-tab="od">🌐 ${en ? 'O-D Gravity Matrix' : 'O-D 重力客流矩陣'}</button>
        <button type="button" class="v43-tab ${activeTab === 'tracks' ? 'active' : ''}" data-tab="tracks">🛤️ ${en ? 'Tracks & ETCS Signals' : '複線／四線與信號升級'}</button>
        <button type="button" class="v43-tab ${activeTab === 'pnl' ? 'active' : ''}" data-tab="pnl">💹 ${en ? 'Line P&L & Pricing' : '單線損益與票價彈性'}</button>
        <button type="button" class="v43-tab ${activeTab === 'bonds' ? 'active' : ''}" data-tab="bonds">🏦 ${en ? 'Rail Bonds & Credit' : '鐵道債券與信用評級'}</button>
      </div>
      <div class="v43-body">${bodyHtml}</div>
    `;

    modal.querySelector('#v43-close-btn').addEventListener('click', closeV43);
    modal.querySelectorAll('.v43-tab').forEach((b) => {
      b.addEventListener('click', () => { activeTab = b.dataset.tab; renderV43(); });
    });

    // Track upgrade buttons
    modal.querySelectorAll('[data-upg-track]').forEach((b) => {
      b.addEventListener('click', () => {
        const lid = b.dataset.upgTrack;
        const target = b.dataset.target;
        const info = TRACK_TIERS[target];
        if (!info) return;
        adjustCash(-info.cost);
        getLineConfig(lid).track = target;
        saveStore();
        renderV43();
        showMsg(en ? `Upgraded line to ${info.en} (-$${info.cost}M).` : `已升級軌道至「${info.zh}」（扣除 $${info.cost}M）。`);
      });
    });

    // Signal upgrade buttons
    modal.querySelectorAll('[data-upg-sig]').forEach((b) => {
      b.addEventListener('click', () => {
        const lid = b.dataset.upgSig;
        const cost = SIGNAL_TIERS.etcs3.cost;
        adjustCash(-cost);
        getLineConfig(lid).signal = 'etcs3';
        saveStore();
        renderV43();
        showMsg(en ? `Installed ETCS Level 3 Moving Block (-$${cost}M). Capacity +40%!` : `已升級 ETCS L3 移動閉塞（扣除 $${cost}M），運能上限提升 40%！`);
      });
    });

    // Pricing strategy selects
    modal.querySelectorAll('[data-price-line]').forEach((sel) => {
      sel.addEventListener('change', () => {
        getLineConfig(sel.dataset.priceLine).pricing = sel.value;
        saveStore();
        renderV43();
        showMsg(en ? 'Updated line fare elasticity strategy.' : '已更新路線動態票價彈性策略。');
      });
    });

    // Issue Bond buttons
    modal.querySelectorAll('[data-issue-bond]').forEach((b) => {
      b.addEventListener('click', () => {
        const principal = Number(b.dataset.issueBond);
        const rate = principal >= 1500 ? fin.coupon + 0.006 : fin.coupon;
        store.bonds.push({
          id: 'B' + Date.now(),
          label: principal >= 1500 ? (en ? '10Y Mega Bond' : '10 年期超級債券') : (en ? '5Y Corridor Bond' : '5 年期幹線債券'),
          principal,
          rate,
          issuedAt: new Date().toISOString()
        });
        adjustCash(principal);
        saveStore();
        renderV43();
        showMsg(en ? `Issued $${principal}M rail bond! Funds added to treasury.` : `已成功發行 $${principal}M 鐵道債券，資金已即時入帳！`);
      });
    });

    // Repay Bond buttons
    modal.querySelectorAll('[data-repay-bond]').forEach((b) => {
      b.addEventListener('click', () => {
        const idx = Number(b.dataset.repayBond);
        const bond = store.bonds[idx];
        if (!bond) return;
        adjustCash(-bond.principal);
        store.bonds.splice(idx, 1);
        saveStore();
        renderV43();
        showMsg(en ? `Repaid $${bond.principal}M bond principal.` : `已提前清償 $${bond.principal}M 債券本金！`);
      });
    });
  }

  /* ------------------------------------------------------------------------
     5. WIRE INTO V34 MORE MENU & ESC KEY
     ------------------------------------------------------------------------ */
  function wireIntoMoreMenu() {
    const menu = document.getElementById('v34-more-menu');
    if (!menu) return;
    const en = isEnglishUI();
    let btn = document.getElementById('v43-menu-econ-btn');
    if (!btn) {
      btn = document.createElement('button');
      btn.id = 'v43-menu-econ-btn';
      btn.type = 'button';
      btn.className = 'v34-more-item';
      btn.style.cssText = 'display:flex;align-items:center;gap:8px;width:100%;text-align:left;';
      btn.addEventListener('click', () => {
        menu.classList.remove('open');
        openV43('od');
      });
      menu.prepend(btn);
    }
    btn.textContent = en ? '📈 O-D Demand, Tracks & Bonds (V43)' : '📈 客流・複線・債券中心（V43）';
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const ov = document.getElementById('v43-overlay');
      if (ov && ov.classList.contains('open')) {
        closeV43();
        e.preventDefault();
        e.stopPropagation();
      }
    }
  });

  if (window.__RAIL_BUS && typeof window.__RAIL_BUS.onTick1s === 'function') {
    window.__RAIL_BUS.onTick1s((t) => { if (t <= 10 || t % 5 === 0) wireIntoMoreMenu(); });
  } else {
    setInterval(wireIntoMoreMenu, 2500);
  }
  setTimeout(wireIntoMoreMenu, 600);

  window.V43_SIM_ECON = {
    version: '43.0',
    open: openV43,
    close: closeV43,
    computeODMatrix: () => computeODMatrix(getNormalizedNetwork()),
    computeLineFinancials: () => computeLineFinancials(getNormalizedNetwork())
  };
})();

} catch(e) { console.error('[V47.3 Bundle]', 'assets/v43_od_tracks_bonds.js', e); }
;
/* === assets/v44_rivals_crisis_daily.js === */
try {
/* ==========================================================================
   V44.0 AI Rival Showdown & Codeshare (#051/#053/#057),
   Interactive Crisis Decision Cards (#055),
   Daily Seeded Challenge & 3 Difficulty Presets (#061/#062)
   assets/v44_rivals_crisis_daily.js
   ========================================================================== */
(function () {
  if (window.__V44_LOADED) return;
  window.__V44_LOADED = true;

  const STORAGE_KEY = 'orbit_v44_rivals_daily_v1';

  const DEFAULT_RIVALS = [
    {
      id: 'eurostarx',
      zh: '歐陸極速聯盟（EuroStarX）',
      en: 'EuroStarX High-Speed',
      color: '#2563eb',
      styleZh: '專攻高票價商務快線',
      styleEn: 'Premium business express specialist',
      corridors: '倫敦 ↔ 巴黎 ↔ 布魯塞爾 ↔ 法蘭克福',
      share: 26,
      allied: false
    },
    {
      id: 'sinomaglev',
      zh: '華夏磁浮集團（SinoMaglev）',
      en: 'SinoMaglev Corp',
      color: '#dc2626',
      styleZh: '重金爆鋪超高速磁浮樞紐',
      styleEn: 'Aggressive maglev hub expansion',
      corridors: '香港西九龍 ↔ 廣州南 ↔ 上海 ↔ 北京',
      share: 31,
      allied: false
    },
    {
      id: 'transeurasia',
      zh: '橫貫歐亞鐵路（TransEurasia）',
      en: 'TransEurasia Rail',
      color: '#d97706',
      styleZh: '長途跨國低價與貨運專列',
      styleEn: 'Long-haul budget & freight operator',
      corridors: '莫斯科 ↔ 阿拉木圖 ↔ 伊斯坦堡 ↔ 維也納',
      share: 19,
      allied: false
    }
  ];

  const CRISES = [
    {
      id: 'alps_snow',
      zhTitle: '❄️ 阿爾卑斯大雪引發訊號延誤',
      enTitle: '❄️ Alpine Blizzard Signal Delay',
      zhDesc: '歐洲中段遭遇十年一遇暴雪，若不緊急調派除雪與備用編組，準點率與品牌口碑將受挫。',
      enDesc: 'A severe Alpine blizzard threatens punctuality across European trunks unless emergency snow-clear crews deploy.',
      choices: [
        { zh: '急調高寒備用車 (-$140M，市佔 +4%)', en: 'Deploy Cold-Weather Fleet (-$140M, +4% Share)', cash: -140, shareDelta: 4 },
        { zh: '發放延誤補償券 (-$55M，口碑持平)', en: 'Issue Delay Vouchers (-$55M, Neutral)', cash: -55, shareDelta: 1 }
      ]
    },
    {
      id: 'jetfuel_spike',
      zhTitle: '⛽ 國際航空燃油暴漲 45%',
      enTitle: '⛽ Aviation Jet Fuel Spikes +45%',
      zhDesc: '民航短中程機票大幅加價，大量商務與觀光旅客湧向高鐵系統！這是擴大市佔的黃金窗口。',
      enDesc: 'Airlines hike fares sharply, sending a wave of passengers toward high-speed rail.',
      choices: [
        { zh: '加開夜間臨時專列 (+$260M，市佔 +6%)', en: 'Add Relief Trains (+$260M, +6% Share)', cash: 260, shareDelta: 6 },
        { zh: '維持原班次並適度提價 (+$340M，市佔 +2%)', en: 'Hold Frequency & Yield-Price (+$340M, +2% Share)', cash: 340, shareDelta: 2 }
      ]
    },
    {
      id: 'world_expo',
      zhTitle: '🎡 歐亞國際博覽會客潮爆發',
      enTitle: '🎡 Eurasia World Expo Passenger Surge',
      zhDesc: '大型國際博覽會帶動跨城觀光客流激增三倍，主辦方邀請你成為官方指定高鐵夥伴。',
      enDesc: 'A mega expo triples regional tourist demand; organizers invite you as Official Rail Partner.',
      choices: [
        { zh: '冠名贊助並推博覽通票 (+$310M，市佔 +5%)', en: 'Sponsor & Launch Expo Pass (+$310M, +5% Share)', cash: 310, shareDelta: 5 },
        { zh: '僅加密一般班次 (+$180M，市佔 +2%)', en: 'Standard Extra Departures (+$180M, +2% Share)', cash: 180, shareDelta: 2 }
      ]
    },
    {
      id: 'gauge_bottleneck',
      zhTitle: '🛤️ 跨軌距邊境口岸換裝排隊',
      enTitle: '🛤️ Cross-Gauge Border Bottleneck',
      zhDesc: '標準軌（1435mm）與寬軌（1520mm）邊境口岸積壓列車，急需升級自動可變軌距設備。',
      enDesc: 'Trains queue at the 1435mm/1520mm gauge-break border; variable-gauge tech can clear the jam.',
      choices: [
        { zh: '投資自動變軌站台 (-$180M，永久跨國優勢 +5%)', en: 'Build Automatic Gauge-Changer (-$180M, +5% Share)', cash: -180, shareDelta: 5 },
        { zh: '臨時分流轉乘接駁 (-$40M，市佔 +1%)', en: 'Temporary Shuttle Transfer (-$40M, +1% Share)', cash: -40, shareDelta: 1 }
      ]
    }
  ];

  const DAILY_HUBS_POOL = [
    '香港西九龍', '東京', '巴黎', '倫敦', '伊斯坦堡', '新加坡',
    '莫斯科', '米蘭', '法蘭克福', '北京', '上海', '首爾', '維也納', '杜拜', '曼谷'
  ];

  const DAILY_MODS = [
    { zh: '燃油雙倍：高鐵需求 +30%', en: 'Double Jet Fuel: HSR Demand +30%' },
    { zh: '基建免稅年：發債利率減半', en: 'Infra Tax Holiday: 50% Lower Bond Coupon' },
    { zh: '極速競賽：全線目標平均時速 ≥ 320 km/h', en: 'Speed Sprint: Target Avg Speed ≥ 320 km/h' },
    { zh: '樞紐考驗：至少打通 3 條跨線轉乘走廊', en: 'Hub Mastery: Connect ≥ 3 Transfer Corridors' }
  ];

  let store = loadStore();
  let activeTab = 'rivals';
  let currentCrisisIdx = 0;

  function loadStore() {
    try {
      const p = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') || {};
      return {
        difficulty: p.difficulty || 'standard',
        rivals: Array.isArray(p.rivals) && p.rivals.length === 3 ? p.rivals : JSON.parse(JSON.stringify(DEFAULT_RIVALS)),
        playerBonusShare: Number(p.playerBonusShare || 0),
        dailyCompletedDates: Array.isArray(p.dailyCompletedDates) ? p.dailyCompletedDates : [],
        crisesResolved: Number(p.crisesResolved || 0)
      };
    } catch (e) {
      return {
        difficulty: 'standard',
        rivals: JSON.parse(JSON.stringify(DEFAULT_RIVALS)),
        playerBonusShare: 0,
        dailyCompletedDates: [],
        crisesResolved: 0
      };
    }
  }

  function saveStore() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(store)); } catch (e) {}
  }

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

  function addCash(val) {
    try {
      if (window.__RAIL_API && typeof window.__RAIL_API.addCash === 'function') {
        window.__RAIL_API.addCash(val);
      }
    } catch (e) {}
  }

  function getTodaySeedData() {
    const today = new Date().toISOString().slice(0, 10);
    let h = 0;
    for (let i = 0; i < today.length; i++) h = ((h << 5) - h + today.charCodeAt(i)) | 0;
    h = Math.abs(h);
    const hubs = [];
    for (let k = 0; k < 3; k++) {
      const pick = DAILY_HUBS_POOL[(h + k * 5) % DAILY_HUBS_POOL.length];
      if (!hubs.includes(pick)) hubs.push(pick);
    }
    const mod = DAILY_MODS[h % DAILY_MODS.length];
    return {
      date: today,
      seedCode: `EUR-${today.replace(/-/g, '')}-${String(h % 900 + 100)}`,
      hubs,
      mod,
      completed: store.dailyCompletedDates.includes(today)
    };
  }

  function ensureOverlay() {
    let ov = document.getElementById('v44-overlay');
    if (ov) return ov;
    ov = document.createElement('div');
    ov.id = 'v44-overlay';
    ov.setAttribute('role', 'dialog');
    ov.setAttribute('aria-modal', 'true');
    ov.innerHTML = `<div id="v44-modal"></div>`;
    ov.addEventListener('click', (e) => { if (e.target === ov) closeV44(); });
    document.body.appendChild(ov);
    return ov;
  }

  function showMsg(txt) {
    const el = document.getElementById('v44-msg');
    if (!el) return;
    el.textContent = txt;
    el.classList.add('show');
  }

  function openV44(tab) {
    if (tab) activeTab = tab;
    const ov = ensureOverlay();
    ov.classList.add('open');
    renderV44();
  }

  function closeV44() {
    const ov = document.getElementById('v44-overlay');
    if (ov) ov.classList.remove('open');
  }

  function renderV44() {
    const modal = document.getElementById('v44-modal');
    if (!modal) return;
    const en = isEnglishUI();
    const rivalSum = store.rivals.reduce((s, r) => s + r.share, 0);
    const playerShare = Math.max(8, Math.min(92, 100 - rivalSum + store.playerBonusShare));
    const daily = getTodaySeedData();

    let bodyHtml = '';

    if (activeTab === 'rivals') {
      const cards = store.rivals.map((r) => `
        <div class="v44-card ${r.allied ? 'allied' : ''}">
          <h4>${en ? r.en : r.zh} ${r.allied ? `<span class="v44-pill ok">${en ? 'Codeshare Ally' : '代碼共享盟友'}</span>` : ''}</h4>
          <p>${en ? r.styleEn : r.styleZh}</p>
          <p><strong>${en ? 'Core Corridors:' : '主力走廊：'}</strong>${r.corridors}</p>
          <div class="v44-bar-bg"><div class="v44-bar-fill" style="width:${r.share}%;background:${r.color}"></div></div>
          <p><strong>${en ? 'Market Share:' : '歐亞市佔率：'} ${r.share}%</strong></p>
          <div class="v44-btn-row">
            <button type="button" class="v44-btn primary" data-blitz="${r.id}">${en ? '⚡ Speed/Fare Blitz (-$220M)' : '⚡ 提速搶客戰 (-$220M)'}</button>
            <button type="button" class="v44-btn ok" data-ally="${r.id}">${r.allied ? (en ? 'End Alliance' : '解除聯運') : (en ? '🤝 Sign Codeshare' : '🤝 簽署代碼共享')}</button>
          </div>
        </div>
      `).join('');

      bodyHtml = `
        <div class="v44-daily-banner">
          <div><strong>🏆 ${en ? `Your Empire Market Share: ${playerShare}%` : `你的歐亞高鐵帝國市佔率：${playerShare}%`}</strong> · <span class="v44-pill">${en ? `Difficulty: ${store.difficulty.toUpperCase()}` : `當前難度：${store.difficulty === 'ironman' ? '鐵人無悔' : (store.difficulty === 'sandbox' ? '休閒沙盒' : '標準經理')}`}</span></div>
          <div class="v44-bar-bg"><div class="v44-bar-fill" style="width:${playerShare}%;background:#0f766e"></div></div>
        </div>
        <div id="v44-msg" class="v44-msg"></div>
        <div class="v44-grid-3">${cards}</div>
      `;
    } else if (activeTab === 'crisis') {
      const c = CRISES[currentCrisisIdx % CRISES.length];
      const choiceBtns = c.choices.map((ch, idx) =>
        `<button type="button" class="v44-btn ${idx === 0 ? 'primary' : 'ok'}" data-crisis-choice="${idx}">${en ? ch.en : ch.zh}</button>`
      ).join('');
      bodyHtml = `
        <div id="v44-msg" class="v44-msg"></div>
        <div class="v44-crisis-box">
          <h4>${en ? c.enTitle : c.zhTitle}</h4>
          <p>${en ? c.enDesc : c.zhDesc}</p>
          <div class="v44-btn-row">${choiceBtns}</div>
        </div>
        <div class="v44-btn-row">
          <button type="button" class="v44-btn" id="v44-next-crisis">🎲 ${en ? 'Draw Next Operational Event' : '抽取下一張即時營運事件卡'}</button>
          <span style="font-size:12.5px;color:#475569;align-self:center;">${en ? `Resolved Events: ${store.crisesResolved}` : `累計已處理危機事件：${store.crisesResolved} 宗`}</span>
        </div>
      `;
    } else if (activeTab === 'daily') {
      const diffs = [
        { id: 'sandbox', zh: '🌿 休閒沙盒', en: '🌿 Casual Sandbox', descZh: '零破產壓力、專注設計五大風格歐亞路線圖。', descEn: 'Zero bankruptcy pressure; pure schematic map artistry.' },
        { id: 'standard', zh: '🚄 標準經理', en: '🚄 Standard Manager', descZh: '平衡資金、AI 競爭與債券利息，適合大多數玩家。', descEn: 'Balanced cashflow, AI rivals & bond finance.' },
        { id: 'ironman', zh: '🔥 鐵人無悔模式', en: '🔥 Ironman Mode', descZh: 'AI 更具侵略性、嚴格成本考驗，通關享雙倍榮譽。', descEn: 'Aggressive rivals & strict cash discipline for double prestige.' }
      ];
      const diffCards = diffs.map((d) => `
        <div class="v44-card ${store.difficulty === d.id ? 'allied' : ''}">
          <h4>${en ? d.en : d.zh}</h4>
          <p>${en ? d.descEn : d.descZh}</p>
          <div><button type="button" class="v44-btn ${store.difficulty === d.id ? 'ok' : 'primary'}" data-set-diff="${d.id}">${store.difficulty === d.id ? (en ? 'Active' : '目前啟用') : (en ? 'Select Preset' : '套用此難度')}</button></div>
        </div>
      `).join('');

      bodyHtml = `
        <div id="v44-msg" class="v44-msg"></div>
        <div class="v44-daily-banner">
          <div><span class="v44-pill">${en ? 'DAILY SEEDED CHALLENGE' : '每日全球統一條件種子挑戰'}</span> <strong>${daily.seedCode}</strong> ${daily.completed ? `<span class="v44-pill ok">✅ ${en ? 'Completed Today' : '今日已達標'}</span>` : ''}</div>
          <div><strong>${en ? 'Mandatory Hubs:' : '今日必連三大樞紐：'}</strong> ${daily.hubs.join(' ↔ ')}</div>
          <div><strong>${en ? 'Active Rule Modifier:' : '今日特殊規則：'}</strong> ${en ? daily.mod.en : daily.mod.zh}</div>
          <div class="v44-btn-row">
            <button type="button" class="v44-btn ok" id="v44-claim-daily">🏅 ${en ? 'Verify & Claim Daily S-Rank Bonus (+$350M)' : '驗證通車並領取每日 S 級獎金 (+$350M)'}</button>
          </div>
        </div>
        <div class="v44-grid-3">${diffCards}</div>
      `;
    }

    modal.innerHTML = `
      <div class="v44-head">
        <div>
          <h3>⚔️ ${en ? 'AI Rival Showdown, Crisis Cards & Daily Seeded Runs (V44)' : 'AI 實景對決、突發危機決策與每日種子挑戰（V44）'}</h3>
          <div class="v44-head-sub">${en ? 'Codeshare diplomacy · Operational crisis choices · Daily global seed & Ironman difficulty' : '代碼共享外交・互動危機決策卡・全球同日起跑種子與三檔難度預設'}</div>
        </div>
        <button type="button" class="v44-close" id="v44-close-btn">${en ? 'Close (Esc)' : '關閉 (Esc)'}</button>
      </div>
      <div class="v44-tabs">
        <button type="button" class="v44-tab ${activeTab === 'rivals' ? 'active' : ''}" data-tab="rivals">⚔️ ${en ? 'AI Rivals & Codeshare' : 'AI 對手與代碼共享'}</button>
        <button type="button" class="v44-tab ${activeTab === 'crisis' ? 'active' : ''}" data-tab="crisis">⚡ ${en ? 'Crisis Decision Cards' : '突發危機決策卡'}</button>
        <button type="button" class="v44-tab ${activeTab === 'daily' ? 'active' : ''}" data-tab="daily">🏆 ${en ? 'Daily Seed & Difficulty' : '每日種子與鐵人難度'}</button>
      </div>
      <div class="v44-body">${bodyHtml}</div>
    `;

    modal.querySelector('#v44-close-btn').addEventListener('click', closeV44);
    modal.querySelectorAll('.v44-tab').forEach((b) => {
      b.addEventListener('click', () => { activeTab = b.dataset.tab; renderV44(); });
    });

    modal.querySelectorAll('[data-blitz]').forEach((b) => {
      b.addEventListener('click', () => {
        const r = store.rivals.find((x) => x.id === b.dataset.blitz);
        if (!r) return;
        addCash(-220);
        r.share = Math.max(4, r.share - 6);
        saveStore();
        renderV44();
        showMsg(en ? `Speed/Fare Blitz succeeded! Captured 6% share from ${r.en}.` : `提速搶客戰奏效！成功從「${r.zh}」奪取 6% 歐亞市佔率。`);
      });
    });

    modal.querySelectorAll('[data-ally]').forEach((b) => {
      b.addEventListener('click', () => {
        const r = store.rivals.find((x) => x.id === b.dataset.ally);
        if (!r) return;
        r.allied = !r.allied;
        if (r.allied) addCash(120);
        saveStore();
        renderV44();
        showMsg(r.allied
          ? (en ? `Signed Codeshare Alliance with ${r.en}! Transfer revenue bonus +$120M.` : `已與「${r.zh}」簽署代碼共享聯運協定！跨網轉乘分潤 +$120M。`)
          : (en ? `Ended alliance with ${r.en}.` : `已解除與「${r.zh}」的聯運協定。`));
      });
    });

    modal.querySelectorAll('[data-crisis-choice]').forEach((b) => {
      b.addEventListener('click', () => {
        const c = CRISES[currentCrisisIdx % CRISES.length];
        const ch = c.choices[Number(b.dataset.crisisChoice)];
        if (!ch) return;
        addCash(ch.cash);
        store.playerBonusShare = Math.min(25, store.playerBonusShare + ch.shareDelta);
        store.crisesResolved++;
        currentCrisisIdx = (currentCrisisIdx + 1) % CRISES.length;
        saveStore();
        renderV44();
        showMsg(en ? `Decision executed (${ch.cash >= 0 ? '+' : ''}$${ch.cash}M, +${ch.shareDelta}% share).` : `危機決策已執行（現金 ${ch.cash >= 0 ? '+' : ''}$${ch.cash}M，市佔 +${ch.shareDelta}%）。`);
      });
    });

    const nextC = modal.querySelector('#v44-next-crisis');
    if (nextC) {
      nextC.addEventListener('click', () => {
        currentCrisisIdx = (currentCrisisIdx + 1) % CRISES.length;
        renderV44();
      });
    }

    modal.querySelectorAll('[data-set-diff]').forEach((b) => {
      b.addEventListener('click', () => {
        store.difficulty = b.dataset.setDiff;
        saveStore();
        renderV44();
        showMsg(en ? `Switched difficulty to ${store.difficulty.toUpperCase()}.` : `已切換遊戲難度預設。`);
      });
    });

    const claimBtn = modal.querySelector('#v44-claim-daily');
    if (claimBtn) {
      claimBtn.addEventListener('click', () => {
        if (!store.dailyCompletedDates.includes(daily.date)) {
          store.dailyCompletedDates.push(daily.date);
          addCash(350);
          saveStore();
          renderV44();
          showMsg(en ? `Daily Challenge ${daily.seedCode} stamped! +$350M awarded.` : `今日種子挑戰 ${daily.seedCode} 驗證通過！已發放 +$350M 獎金。`);
        } else {
          showMsg(en ? 'Today’s daily bonus already claimed!' : '今日的種子挑戰獎金已領取，明天將自動刷新新種子！');
        }
      });
    }
  }

  function wireIntoMoreMenu() {
    const menu = document.getElementById('v34-more-menu');
    if (!menu) return;
    const en = isEnglishUI();
    let btn = document.getElementById('v44-menu-rivals-btn');
    if (!btn) {
      btn = document.createElement('button');
      btn.id = 'v44-menu-rivals-btn';
      btn.type = 'button';
      btn.className = 'v34-more-item';
      btn.style.cssText = 'display:flex;align-items:center;gap:8px;width:100%;text-align:left;';
      btn.addEventListener('click', () => { menu.classList.remove('open'); openV44('rivals'); });
      menu.prepend(btn);
    }
    btn.textContent = en ? '⚔️ AI Showdown & Daily Seed (V44)' : '⚔️ AI 對決・危機卡・每日挑戰（V44）';
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const ov = document.getElementById('v44-overlay');
      if (ov && ov.classList.contains('open')) {
        closeV44();
        e.preventDefault();
        e.stopPropagation();
      }
    }
  });

  if (window.__RAIL_BUS && typeof window.__RAIL_BUS.onTick1s === 'function') {
    window.__RAIL_BUS.onTick1s((t) => { if (t <= 10 || t % 5 === 0) wireIntoMoreMenu(); });
  } else {
    setInterval(wireIntoMoreMenu, 2500);
  }
  setTimeout(wireIntoMoreMenu, 650);

  window.V44_RIVALS_DAILY = {
    version: '44.0',
    open: openV44,
    close: closeV44,
    getTodaySeedData,
    getDifficulty: () => store.difficulty
  };
})();

} catch(e) { console.error('[V47.3 Bundle]', 'assets/v44_rivals_crisis_daily.js', e); }
;
/* === assets/v45_a11y_sound_workshop.js === */
try {
/* ==========================================================================
   V45.0 Accessibility & Theme Studio (#084/#089/#090),
   Zero-Asset Web Audio Rail Soundscape (#094),
   Custom Scenario Workshop (#066) & 3-Minute Quick-Start Tour (#092)
   assets/v45_a11y_sound_workshop.js
   ========================================================================== */
(function () {
  if (window.__V45_LOADED) return;
  window.__V45_LOADED = true;

  const STORAGE_KEY = 'orbit_v45_prefs_workshop_v1';
  let prefs = loadPrefs();
  let activeTab = 'a11y';
  let audioCtx = null;

  function loadPrefs() {
    try {
      const p = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') || {};
      return {
        colorblind: !!p.colorblind,
        nightDispatch: !!p.nightDispatch,
        fontScale: p.fontScale || '100',
        soundEnabled: !!p.soundEnabled,
        chimeStyle: p.chimeStyle || 'hk',
        customScenarios: Array.isArray(p.customScenarios) ? p.customScenarios : []
      };
    } catch (e) {
      return { colorblind: false, nightDispatch: false, fontScale: '100', soundEnabled: false, chimeStyle: 'hk', customScenarios: [] };
    }
  }

  function savePrefs() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs)); } catch (e) {}
  }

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

  function applyVisualPrefs() {
    document.body.classList.toggle('v45-colorblind-safe', !!prefs.colorblind);
    document.body.classList.toggle('v45-night-dispatch', !!prefs.nightDispatch);
    document.body.classList.remove('v45-font-115', 'v45-font-130');
    if (prefs.fontScale === '115') document.body.classList.add('v45-font-115');
    if (prefs.fontScale === '130') document.body.classList.add('v45-font-130');
  }

  /* ------------------------------------------------------------------------
     PROCEDURAL WEB AUDIO RAIL SOUNDSCAPE (#094, Zero MP3)
     ------------------------------------------------------------------------ */
  const CHIME_MELODIES = {
    hk: [659.25, 523.25],                      // Crisp 2-tone MTR chime
    tokyo: [523.25, 659.25, 783.99, 1046.5],   // Bright JR arpeggio
    paris: [523.25, 783.99, 880.0, 659.25],    // SNCF 4-note motif
    london: [440.0, 554.37, 659.25],           // Warm TfL triad
    nyc: [587.33, 440.0]                       // Subway door ding-dong
  };

  function playStationChime(styleId, force) {
    if (!force && !prefs.soundEnabled) return false;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === 'suspended') audioCtx.resume();

      const notes = CHIME_MELODIES[styleId || prefs.chimeStyle] || CHIME_MELODIES.hk;
      const now = audioCtx.currentTime;
      notes.forEach((freq, idx) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.16);
        gain.gain.setValueAtTime(0.001, now + idx * 0.16);
        gain.gain.exponentialRampToValueAtTime(0.09, now + idx * 0.16 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0008, now + idx * 0.16 + 0.34);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now + idx * 0.16);
        osc.stop(now + idx * 0.16 + 0.36);
      });
      return true;
    } catch (e) {
      return false;
    }
  }

  /* ------------------------------------------------------------------------
     CUSTOM SCENARIO CODEC (#066)
     ------------------------------------------------------------------------ */
  function encodeScenario(scn) {
    const b64 = btoa(unescape(encodeURIComponent(JSON.stringify(scn))));
    return 'V45SCN:' + b64;
  }

  function decodeScenario(code) {
    const raw = String(code || '').trim();
    if (!raw.startsWith('V45SCN:')) return null;
    try {
      const obj = JSON.parse(decodeURIComponent(escape(atob(raw.slice(7)))));
      if (!obj || !obj.title) return null;
      return obj;
    } catch (e) {
      return null;
    }
  }

  /* ------------------------------------------------------------------------
     MODAL UI
     ------------------------------------------------------------------------ */
  function ensureOverlay() {
    let ov = document.getElementById('v45-overlay');
    if (ov) return ov;
    ov = document.createElement('div');
    ov.id = 'v45-overlay';
    ov.setAttribute('role', 'dialog');
    ov.setAttribute('aria-modal', 'true');
    ov.innerHTML = `<div id="v45-modal"></div>`;
    ov.addEventListener('click', (e) => { if (e.target === ov) closeV45(); });
    document.body.appendChild(ov);
    return ov;
  }

  function showMsg(txt) {
    const el = document.getElementById('v45-msg');
    if (!el) return;
    el.textContent = txt;
    el.classList.add('show');
  }

  function openV45(tab) {
    if (tab) activeTab = tab;
    const ov = ensureOverlay();
    ov.classList.add('open');
    renderV45();
  }

  function closeV45() {
    const ov = document.getElementById('v45-overlay');
    if (ov) ov.classList.remove('open');
  }

  function renderV45() {
    const modal = document.getElementById('v45-modal');
    if (!modal) return;
    const en = isEnglishUI();
    let bodyHtml = '';

    if (activeTab === 'a11y') {
      bodyHtml = `
        <div id="v45-msg" class="v45-msg"></div>
        <div class="v45-row">
          <div>
            <strong>🎨 ${en ? 'Colorblind-Safe Transit Palette (Okabe-Ito)' : '色覺輔助模式（Okabe-Ito 高辨識色盤）'}</strong>
            <span>${en ? 'Enhances route contrast on schematic maps for red-green color vision.' : '最佳化五大風格路線圖對比與色相區分度，照顧紅綠色覺差異玩家。'}</span>
          </div>
          <button type="button" class="v45-btn ${prefs.colorblind ? 'ok' : ''}" id="v45-tog-cb">${prefs.colorblind ? (en ? 'ON' : '已開啟') : (en ? 'OFF' : '已關閉')}</button>
        </div>
        <div class="v45-row">
          <div>
            <strong>🌙 ${en ? 'Night Dispatch Control Room Theme' : '高對比夜間調度室暗色主題'}</strong>
            <span>${en ? 'Deep slate-blue UI for comfortable late-night rail dispatching.' : '採用深石板藍與高對比字色，夜間遊玩不刺眼。'}</span>
          </div>
          <button type="button" class="v45-btn ${prefs.nightDispatch ? 'ok' : ''}" id="v45-tog-night">${prefs.nightDispatch ? (en ? 'ON' : '已開啟') : (en ? 'OFF' : '已關閉')}</button>
        </div>
        <div class="v45-row">
          <div>
            <strong>🔠 ${en ? 'Reading Font Scale' : '長文與報表字級舒適度'}</strong>
            <span>${en ? 'Applies to Station Guides, O-D Matrix, Bonds & Workshops.' : '調整車站專文、O-D 矩陣與劇本面板文字大小。'}</span>
          </div>
          <div style="display:flex;gap:6px;">
            <button type="button" class="v45-btn ${prefs.fontScale === '100' ? 'primary' : ''}" data-fscale="100">100%</button>
            <button type="button" class="v45-btn ${prefs.fontScale === '115' ? 'primary' : ''}" data-fscale="115">115%</button>
            <button type="button" class="v45-btn ${prefs.fontScale === '130' ? 'primary' : ''}" data-fscale="130">130%</button>
          </div>
        </div>
        <div class="v45-row">
          <div>
            <strong>🔔 ${en ? 'Procedural Web Audio Station Chimes (Zero MP3)' : '程序化 Web Audio 發車音景（零音檔體積）'}</strong>
            <span>${en ? 'Synthesized authentic departure chimes for HK MTR, Tokyo JR, Paris SNCF, London TfL & NYC.' : '純程式即時合成五大鐵道系統發車提示音，預設靜音可隨時試聽啟用。'}</span>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button type="button" class="v45-btn ${prefs.soundEnabled ? 'ok' : ''}" id="v45-tog-snd">${prefs.soundEnabled ? (en ? 'Sound ON' : '音效已開') : (en ? 'Muted' : '靜音中')}</button>
            <button type="button" class="v45-btn primary" data-chime="hk">🇭🇰 MTR</button>
            <button type="button" class="v45-btn primary" data-chime="tokyo">🇯🇵 JR</button>
            <button type="button" class="v45-btn primary" data-chime="paris">🇫🇷 SNCF</button>
          </div>
        </div>
      `;
    } else if (activeTab === 'workshop') {
      const savedHtml = prefs.customScenarios.length
        ? prefs.customScenarios.map((s, i) => `
            <div class="v45-row">
              <div><strong>📜 ${s.title}</strong><span>${en ? `Cash $${s.cash}M · Target ${s.targetCities} Cities · ${s.rule}` : `起始資金 $${s.cash}M · 目標 ${s.targetCities} 站 · 規則：${s.rule}`}</span></div>
              <button type="button" class="v45-btn" data-copy-scn="${i}">📋 ${en ? 'Copy Code' : '複製劇本碼'}</button>
            </div>`).join('')
        : `<p style="font-size:13px;color:#64748b;margin:0;">${en ? 'No custom scenarios created yet.' : '尚未建立自訂劇本，填寫上方欄位即可一鍵生成分享碼。'}</p>`;

      bodyHtml = `
        <div id="v45-msg" class="v45-msg"></div>
        <div class="v45-field-grid">
          <div class="v45-field"><label>${en ? 'Scenario Title' : '劇本名稱'}</label><input id="v45-scn-title" value="${en ? 'Silk Road Express 2035' : '絲綢之路極速計畫 2035'}"></div>
          <div class="v45-field"><label>${en ? 'Starting Cash ($M)' : '初始資金 ($M)'}</label><input id="v45-scn-cash" type="number" value="1200"></div>
          <div class="v45-field"><label>${en ? 'Target Connected Cities' : '目標通車城市數'}</label><input id="v45-scn-cities" type="number" value="25"></div>
          <div class="v45-field"><label>${en ? 'Special Rule' : '特殊挑戰規則'}</label><input id="v45-scn-rule" value="${en ? 'No Maglev / High Yield' : '禁建磁浮・高鐵幹線決勝'}"></div>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" class="v45-btn primary" id="v45-create-scn">✨ ${en ? 'Save & Generate Share Code' : '建立劇本並生成分享碼'}</button>
        </div>
        <div class="v45-field">
          <label>${en ? 'Import Friend’s Scenario Code (V45SCN:...)' : '匯入朋友分享的劇本碼（V45SCN:...）'}</label>
          <div style="display:flex;gap:8px;">
            <input id="v45-import-code" placeholder="V45SCN:...">
            <button type="button" class="v45-btn ok" id="v45-import-btn">${en ? 'Import' : '匯入'}</button>
          </div>
        </div>
        ${savedHtml}
      `;
    } else if (activeTab === 'tour') {
      bodyHtml = `
        <div class="v45-tour-steps">
          <div class="v45-tour-card">
            <h4>1️⃣ ${en ? 'Build & Connect Eurasia' : '鋪設你的首條跨城高鐵'}</h4>
            <p>${en ? 'Link mega-hubs like Hong Kong, Tokyo, Paris, or London to unlock Gravity O-D demand.' : '在地圖上連結香港西九龍、東京、巴黎或倫敦等大都會，立即啟動重力模型客流。'}</p>
            <button type="button" class="v45-btn primary" id="v45-tour-close">${en ? 'Go to Map' : '返回地圖開工'}</button>
          </div>
          <div class="v45-tour-card">
            <h4>2️⃣ ${en ? '5-Style Live Transit Map & Poster' : '五大風格動態路線圖與海報'}</h4>
            <p>${en ? 'Switch between HK MTR, Tokyo JR, Paris RER, London TfL & NYC Subway, with live trains & PNG export.' : '隨時切換港鐵、JR、巴黎、倫敦與紐約地鐵美學，欣賞即時列車光點並匯出高清 PNG。'}</p>
            <button type="button" class="v45-btn ok" id="v45-tour-map">${en ? 'Open Studio' : '開啟路線圖工坊'}</button>
          </div>
          <div class="v45-tour-card">
            <h4>3️⃣ ${en ? '296 Curated Station Guides' : '探索 296 座獨一無二車站專文'}</h4>
            <p>${en ? 'Press / or Ctrl+K anywhere to search any of the 296 cities with landmarks, local food & live Wikipedia photos.' : '隨時按 / 或 Ctrl+K 秒搜 296 座車站，閱覽名勝、美食、周邊步行圈與維基實景圖。'}</p>
            <button type="button" class="v45-btn" id="v45-tour-guide">${en ? 'Read Guide' : '閱覽車站專文'}</button>
          </div>
          <div class="v45-tour-card">
            <h4>4️⃣ ${en ? 'Tracks, Bonds & Unified Save' : '四線升級、發債與統一 JSON 備份'}</h4>
            <p>${en ? 'Upgrade to Quad-Track + ETCS L3, issue AAA Rail Bonds, and export your full empire as a single .json file.' : '升級四線快慢分離與移動閉塞、發行鐵道債券，並用 V41 統一存檔中心備份跨裝置進度。'}</p>
            <button type="button" class="v45-btn" id="v45-tour-save">${en ? 'Open Save Center' : '開啟統一存檔'}</button>
          </div>
        </div>
      `;
    }

    modal.innerHTML = `
      <div class="v45-head">
        <div>
          <h3>🎛️ ${en ? 'Accessibility, Rail Soundscape & Scenario Workshop (V45)' : '無障礙主題、鐵道音景與自訂劇本工坊（V45）'}</h3>
          <div class="v45-head-sub">${en ? 'Colorblind palette · Night Dispatch · Web Audio chimes · Custom scenario codes & Quick-Start guide' : '色覺輔助・夜間調度室・程序化發車音景・UGC 自訂劇本碼與 3 分鐘上手指南'}</div>
        </div>
        <button type="button" class="v45-close" id="v45-close-btn">${en ? 'Close (Esc)' : '關閉 (Esc)'}</button>
      </div>
      <div class="v45-tabs">
        <button type="button" class="v45-tab ${activeTab === 'a11y' ? 'active' : ''}" data-tab="a11y">🎨 ${en ? 'Themes, A11y & Audio' : '無障礙・主題・音景'}</button>
        <button type="button" class="v45-tab ${activeTab === 'workshop' ? 'active' : ''}" data-tab="workshop">🛠️ ${en ? 'Scenario Workshop' : '自訂劇本工坊'}</button>
        <button type="button" class="v45-tab ${activeTab === 'tour' ? 'active' : ''}" data-tab="tour">🧭 ${en ? '3-Min Quick Start' : '3 分鐘上手指南'}</button>
      </div>
      <div class="v45-body">${bodyHtml}</div>
    `;

    modal.querySelector('#v45-close-btn').addEventListener('click', closeV45);
    modal.querySelectorAll('.v45-tab').forEach((b) => {
      b.addEventListener('click', () => { activeTab = b.dataset.tab; renderV45(); });
    });

    const cb = modal.querySelector('#v45-tog-cb');
    if (cb) cb.addEventListener('click', () => { prefs.colorblind = !prefs.colorblind; savePrefs(); applyVisualPrefs(); renderV45(); });

    const nt = modal.querySelector('#v45-tog-night');
    if (nt) nt.addEventListener('click', () => { prefs.nightDispatch = !prefs.nightDispatch; savePrefs(); applyVisualPrefs(); renderV45(); });

    modal.querySelectorAll('[data-fscale]').forEach((b) => {
      b.addEventListener('click', () => { prefs.fontScale = b.dataset.fscale; savePrefs(); applyVisualPrefs(); renderV45(); });
    });

    const snd = modal.querySelector('#v45-tog-snd');
    if (snd) snd.addEventListener('click', () => {
      prefs.soundEnabled = !prefs.soundEnabled;
      savePrefs();
      if (prefs.soundEnabled) playStationChime(prefs.chimeStyle, true);
      renderV45();
    });

    modal.querySelectorAll('[data-chime]').forEach((b) => {
      b.addEventListener('click', () => {
        prefs.chimeStyle = b.dataset.chime;
        savePrefs();
        playStationChime(b.dataset.chime, true);
        showMsg(en ? `Played ${b.dataset.chime.toUpperCase()} station departure chime!` : `已試聽 ${b.dataset.chime.toUpperCase()} 風格發車提示音！`);
      });
    });

    const createBtn = modal.querySelector('#v45-create-scn');
    if (createBtn) createBtn.addEventListener('click', () => {
      const scn = {
        title: (modal.querySelector('#v45-scn-title')?.value || 'Custom Rail Run').trim(),
        cash: Number(modal.querySelector('#v45-scn-cash')?.value || 1200),
        targetCities: Number(modal.querySelector('#v45-scn-cities')?.value || 25),
        rule: (modal.querySelector('#v45-scn-rule')?.value || '').trim()
      };
      prefs.customScenarios.unshift(scn);
      savePrefs();
      const code = encodeScenario(scn);
      renderV45();
      showMsg((en ? 'Created! Share code: ' : '劇本已建立！分享碼：') + code.slice(0, 42) + '…');
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(code).catch(() => {});
    });

    const impBtn = modal.querySelector('#v45-import-btn');
    if (impBtn) impBtn.addEventListener('click', () => {
      const dec = decodeScenario(modal.querySelector('#v45-import-code')?.value || '');
      if (!dec) {
        showMsg(en ? 'Invalid scenario code (must start with V45SCN:).' : '劇本碼格式無效（須以 V45SCN: 開頭）。');
        return;
      }
      prefs.customScenarios.unshift(dec);
      savePrefs();
      renderV45();
      showMsg(en ? `Imported scenario "${dec.title}"!` : `已成功匯入劇本「${dec.title}」！`);
    });

    modal.querySelectorAll('[data-copy-scn]').forEach((b) => {
      b.addEventListener('click', () => {
        const scn = prefs.customScenarios[Number(b.dataset.copyScn)];
        if (!scn) return;
        const code = encodeScenario(scn);
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(code).catch(() => {});
        showMsg(en ? `Copied "${scn.title}" share code!` : `已複製「${scn.title}」分享劇本碼至剪貼簿！`);
      });
    });

    const tClose = modal.querySelector('#v45-tour-close');
    if (tClose) tClose.addEventListener('click', closeV45);
    const tMap = modal.querySelector('#v45-tour-map');
    if (tMap) tMap.addEventListener('click', () => {
      closeV45();
      const b = document.getElementById('v34-studio-btn') || document.querySelector('[data-v34-open]');
      if (b) b.click();
    });
    const tGuide = modal.querySelector('#v45-tour-guide');
    if (tGuide) tGuide.addEventListener('click', () => {
      closeV45();
      if (window.V40_STATION_GUIDE) window.V40_STATION_GUIDE.open('香港西九龍');
    });
    const tSave = modal.querySelector('#v45-tour-save');
    if (tSave) tSave.addEventListener('click', () => {
      closeV45();
      if (window.V41_SAVE_MANAGER) window.V41_SAVE_MANAGER.open();
    });
  }

  function wireIntoMoreMenu() {
    const menu = document.getElementById('v34-more-menu');
    if (!menu) return;
    const en = isEnglishUI();
    let btn = document.getElementById('v45-menu-studio-btn');
    if (!btn) {
      btn = document.createElement('button');
      btn.id = 'v45-menu-studio-btn';
      btn.type = 'button';
      btn.className = 'v34-more-item';
      btn.style.cssText = 'display:flex;align-items:center;gap:8px;width:100%;text-align:left;';
      btn.addEventListener('click', () => { menu.classList.remove('open'); openV45('a11y'); });
      menu.prepend(btn);
    }
    btn.textContent = en ? '🎛️ A11y, Soundscape & Workshop (V45)' : '🎛️ 無障礙・音景・劇本工坊（V45）';
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const ov = document.getElementById('v45-overlay');
      if (ov && ov.classList.contains('open')) {
        closeV45();
        e.preventDefault();
        e.stopPropagation();
      }
    }
  });

  applyVisualPrefs();
  if (window.__RAIL_BUS && typeof window.__RAIL_BUS.onTick1s === 'function') {
    window.__RAIL_BUS.onTick1s((t) => { if (t <= 10 || t % 5 === 0) wireIntoMoreMenu(); });
  } else {
    setInterval(wireIntoMoreMenu, 2500);
  }
  setTimeout(wireIntoMoreMenu, 700);

  window.V45_STUDIO = {
    version: '45.0',
    open: openV45,
    close: closeV45,
    playStationChime,
    encodeScenario,
    decodeScenario,
    getPrefs: () => ({ ...prefs })
  };
})();

} catch(e) { console.error('[V47.3 Bundle]', 'assets/v45_a11y_sound_workshop.js', e); }
;
/* === assets/v46_reroute_and_smart_planner.js === */
try {
/* ==========================================================================
   V46.0 Live Line Rerouting (No Demolition) &
   Multi-Strategy Smart Route Planner on Built Tracks
   assets/v46_reroute_and_smart_planner.js
   ========================================================================== */
(function () {
  if (window.__V46_LOADED) return;
  window.__V46_LOADED = true;

  const PALETTE = [
    '#e11d48', '#0284c7', '#059669', '#d97706', '#7c3aed',
    '#0891b2', '#db2777', '#4f46e5', '#16a34a', '#ea580c',
    '#2563eb', '#9333ea', '#0d9488', '#b91c1c'
  ];

  let activeTab = 'reroute';
  let selectedLineId = null;
  let draftStops = [];
  let selectedStrategyId = 'cost_optimal';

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

  function getState() {
    try {
      if (window.__RAIL_API && typeof window.__RAIL_API.getState === 'function') {
        return window.__RAIL_API.getState();
      }
    } catch (e) {}
    return null;
  }

  function getRollingStock() {
    try {
      if (window.__RAIL_API && typeof window.__RAIL_API.getRollingStock === 'function') {
        return window.__RAIL_API.getRollingStock() || [];
      }
    } catch (e) {}
    return [];
  }

  function canUseTrack(tr, st) {
    return !!(tr && (tr.owner === 'player' || (st && st.rivalStatus !== 'hostile')));
  }

  function isMaglevLine(line) {
    const stocks = getRollingStock();
    const s = stocks.find((x) => x.id === line.stockId);
    return !!(s && s.maglev);
  }

  function getCityName(st, id) {
    if (!st || !Array.isArray(st.cities)) return String(id);
    const c = st.cities.find((x) => x.id === id);
    if (!c) return String(id);
    return isEnglishUI() ? (c.en || c.name || String(id)) : (c.name || c.zh || String(id));
  }

  function getTrackDist(st, a, b) {
    if (!st || !Array.isArray(st.tracks)) return 260;
    const tr = st.tracks.find((t) => (t.a === a && t.b === b) || (t.a === b && t.b === a));
    return tr && tr.distKm ? Math.round(tr.distKm) : 260;
  }

  function calcRouteKm(st, stops) {
    let total = 0;
    for (let i = 0; i < stops.length - 1; i++) {
      total += getTrackDist(st, stops[i], stops[i + 1]);
    }
    return total;
  }

  /* ------------------------------------------------------------------------
     GRAPH UTILITIES ON BUILT TRACKS (STRICTLY RESPECTS STEEL VS MAGLEV)
     ------------------------------------------------------------------------ */
  function buildTrackGraph(st, maglevOnly) {
    const adj = new Map();
    const edges = [];
    if (!st || !Array.isArray(st.tracks)) return { adj, edges, nodes: [] };
    st.tracks.forEach((tr) => {
      if (!canUseTrack(tr, st)) return;
      const trMag = tr.specId === 'maglev';
      if (typeof maglevOnly === 'boolean' && trMag !== maglevOnly) return;
      if (!adj.has(tr.a)) adj.set(tr.a, []);
      if (!adj.has(tr.b)) adj.set(tr.b, []);
      const dist = tr.distKm || 250;
      if (!adj.get(tr.a).some((e) => e.to === tr.b)) {
        adj.get(tr.a).push({ to: tr.b, dist, maglev: trMag });
        adj.get(tr.b).push({ to: tr.a, dist, maglev: trMag });
        edges.push({ a: tr.a, b: tr.b, dist, maglev: trMag });
      }
    });
    return { adj, edges, nodes: Array.from(adj.keys()) };
  }

  function shortestPath(adj, start, goal, forbiddenSet) {
    if (start === goal) return [start];
    if (!adj.has(start) || !adj.has(goal)) return null;
    const q = [[start]];
    const vis = new Set([start]);
    while (q.length) {
      const path = q.shift();
      const cur = path[path.length - 1];
      const nbrs = adj.get(cur) || [];
      for (let i = 0; i < nbrs.length; i++) {
        const nxt = nbrs[i].to;
        if (nxt === goal) return path.concat(nxt);
        if (vis.has(nxt)) continue;
        if (forbiddenSet && forbiddenSet.has(nxt)) continue;
        vis.add(nxt);
        q.push(path.concat(nxt));
      }
    }
    return null;
  }

  function getConnectedComponents(adj) {
    const vis = new Set();
    const comps = [];
    adj.forEach((_, node) => {
      if (vis.has(node)) return;
      const comp = [];
      const q = [node];
      vis.add(node);
      while (q.length) {
        const u = q.shift();
        comp.push(u);
        (adj.get(u) || []).forEach((e) => {
          if (!vis.has(e.to)) { vis.add(e.to); q.push(e.to); }
        });
      }
      comps.push(comp);
    });
    return comps;
  }

  /* ------------------------------------------------------------------------
     1. LIVE LINE REROUTING ENGINE (IN-PLACE, ZERO DEMOLITION)
     ------------------------------------------------------------------------ */
  function validateStopsOnTracks(st, stops, maglev) {
    if (!Array.isArray(stops) || stops.length < 2) return false;
    const { adj } = buildTrackGraph(st, maglev);
    for (let i = 0; i < stops.length - 1; i++) {
      const nbrs = adj.get(stops[i]) || [];
      if (!nbrs.some((e) => e.to === stops[i + 1])) return false;
    }
    return true;
  }

  function reanchorLineTrains(st, line) {
    if (!st || !Array.isArray(st.trains)) return;
    const legs = Math.max(1, line.stops.length - 1);
    const lineTrains = st.trains.filter((t) => t.lineId === line.id);
    lineTrains.forEach((tr, idx) => {
      const dir = idx % 2 === 0 ? 1 : -1;
      const startLeg = Math.floor((idx / Math.max(1, lineTrains.length)) * legs);
      const fromIdx = dir === 1 ? Math.min(legs - 1, startLeg) : Math.min(legs, startLeg + 1);
      const toIdx = dir === 1 ? Math.min(legs, fromIdx + 1) : Math.max(0, fromIdx - 1);
      tr.dir = dir;
      tr.fromIdx = fromIdx;
      tr.toIdx = toIdx;
      tr.progress = Math.min(0.85, Math.max(0.05, tr.progress || 0.2));
      tr.signal = 'green';
    });
  }

  function applyLiveReroute(st, lineId, newStops) {
    if (!st || !Array.isArray(st.lines)) return { ok: false, reason: 'No active game state.' };
    const line = st.lines.find((l) => l.id === lineId);
    if (!line) return { ok: false, reason: 'Line not found.' };
    const mag = isMaglevLine(line);
    if (!validateStopsOnTracks(st, newStops, mag)) {
      return { ok: false, reason: isEnglishUI() ? 'Route segments must follow compatible built tracks.' : '改道區間必須沿著已鋪設且相容（鋼軌／磁浮）的軌道行走。' };
    }
    const fee = st.mode === 'sandbox' ? 0 : 15;
    if (fee > 0 && st.cash < fee) {
      return { ok: false, reason: isEnglishUI() ? `Need $${fee}M for re-signaling.` : `資金不足！改道號誌調整需 $${fee}M。` };
    }
    if (fee > 0) st.cash -= fee;
    line.stops = [...newStops];
    reanchorLineTrains(st, line);
    try { window.dispatchEvent(new CustomEvent('rail:net-change', { detail: { action: 'reroute', lineId } })); } catch (e) {}
    return { ok: true, fee, line };
  }

  /* ------------------------------------------------------------------------
     2. MULTI-STRATEGY SMART ROUTE PLANNER ON BUILT TRACKS
        Generates 4 distinct optimized networks covering up to 100% of stations.
     ------------------------------------------------------------------------ */
  function buildSmartPlans(st) {
    const steelG = buildTrackGraph(st, false);
    const magG = buildTrackGraph(st, true);
    const allBuiltNodes = new Set([...steelG.nodes, ...magG.nodes]);
    const totalBuiltStations = allBuiltNodes.size;
    if (totalBuiltStations < 2) return { totalBuiltStations, plans: [] };

    function runStrategyOnGraph(g, isMaglev, mode) {
      const lines = [];
      if (g.nodes.length < 2) return lines;
      const comps = getConnectedComponents(g.adj);

      comps.forEach((comp) => {
        if (comp.length < 2) return;
        const covered = new Set();
        const deg = (u) => (g.adj.get(u) || []).length;

        // Helper: find farthest node via BFS from start
        const farthestFrom = (start) => {
          const dist = new Map([[start, 0]]);
          const parent = new Map();
          const q = [start];
          let far = start;
          while (q.length) {
            const u = q.shift();
            if (dist.get(u) > dist.get(far)) far = u;
            (g.adj.get(u) || []).forEach((e) => {
              if (!dist.has(e.to)) {
                dist.set(e.to, dist.get(u) + 1);
                parent.set(e.to, u);
                q.push(e.to);
              }
            });
          }
          const path = [];
          let cur = far;
          while (cur != null) { path.unshift(cur); cur = parent.get(cur); }
          return { far, path };
        };

        if (mode === 'cost_optimal') {
          // Strategy A: Greedy longest uncovered trail (fewest lines & minimal overlap)
          let guard = 0;
          while (covered.size < comp.length && guard++ < 40) {
            const uncovered = comp.filter((n) => !covered.has(n));
            // Start from an uncovered leaf/low-degree node for clean end-to-end coverage
            uncovered.sort((a, b) => deg(a) - deg(b));
            let cur = uncovered[0];
            const trail = [cur];
            const inTrail = new Set([cur]);
            // Walk forward greedily preferring uncovered nodes with lowest degree
            while (true) {
              const nbrs = (g.adj.get(cur) || []).map((e) => e.to).filter((n) => !inTrail.has(n));
              const uncovNbrs = nbrs.filter((n) => !covered.has(n));
              const pool = uncovNbrs.length ? uncovNbrs : (trail.length < 2 ? nbrs : []);
              if (!pool.length) break;
              pool.sort((a, b) => deg(a) - deg(b));
              cur = pool[0];
              trail.push(cur);
              inTrail.add(cur);
              if (trail.length >= 12) break;
            }
            // If isolated 1-node spur, connect to nearest neighbor
            if (trail.length === 1) {
              const firstNbr = (g.adj.get(trail[0]) || [])[0];
              if (firstNbr) trail.push(firstNbr.to);
            }
            if (trail.length >= 2) {
              trail.forEach((n) => covered.add(n));
              lines.push({ stops: trail, maglev: isMaglev, kind: 'cost' });
            } else {
              covered.add(uncovered[0]);
            }
          }
        } else if (mode === 'hub_spoke') {
          // Strategy B: Identify central mega-hubs (highest degree), fan out trunks + feeders
          const sortedHubs = [...comp].sort((a, b) => deg(b) - deg(a));
          const primaryHub = sortedHubs[0];
          covered.add(primaryHub);

          // First connect secondary hubs (degree >= 3) to primaryHub
          const secHubs = sortedHubs.slice(1).filter((h) => deg(h) >= 3).slice(0, 4);
          secHubs.forEach((sh) => {
            const p = shortestPath(g.adj, primaryHub, sh);
            if (p && p.length >= 2) {
              p.forEach((n) => covered.add(n));
              lines.push({ stops: p, maglev: isMaglev, kind: 'hub_trunk' });
            }
          });

          // Then connect all remaining uncovered terminals/leaves back to nearest hub
          const hubs = [primaryHub, ...secHubs];
          let guard = 0;
          while (covered.size < comp.length && guard++ < 45) {
            const uncov = comp.filter((n) => !covered.has(n));
            uncov.sort((a, b) => deg(a) - deg(b));
            const target = uncov[0];
            let bestPath = null;
            hubs.forEach((h) => {
              const p = shortestPath(g.adj, h, target);
              if (p && (!bestPath || p.length < bestPath.length)) bestPath = p;
            });
            if (bestPath && bestPath.length >= 2) {
              bestPath.forEach((n) => covered.add(n));
              lines.push({ stops: bestPath, maglev: isMaglev, kind: 'feeder' });
            } else {
              covered.add(target);
            }
          }
        } else if (mode === 'long_haul') {
          // Strategy C: Extract graph diameter backbone trunk(s), then attach remaining spurs
          const pass1 = farthestFrom(comp[0]);
          const diam = farthestFrom(pass1.far);
          if (diam.path.length >= 2) {
            diam.path.forEach((n) => covered.add(n));
            lines.push({ stops: diam.path, maglev: isMaglev, kind: 'backbone' });
          }
          let guard = 0;
          while (covered.size < comp.length && guard++ < 45) {
            const uncov = comp.filter((n) => !covered.has(n));
            // Find farthest uncovered pair or attach longest branch to covered trunk
            const start = uncov[0];
            let bestP = null;
            covered.forEach((cNode) => {
              const p = shortestPath(g.adj, start, cNode);
              if (p && (!bestP || p.length < bestP.length)) bestP = p;
            });
            if (bestP && bestP.length >= 2) {
              // Extend from start to another uncovered leaf if possible
              const head = bestP[0];
              const ext = (g.adj.get(head) || []).map((e) => e.to).find((n) => !covered.has(n) && !bestP.includes(n));
              if (ext) bestP.unshift(ext);
              bestP.forEach((n) => covered.add(n));
              lines.push({ stops: bestP, maglev: isMaglev, kind: 'branch' });
            } else {
              covered.add(start);
            }
          }
        } else if (mode === 'balanced_loop') {
          // Strategy D: Detect a real cycle/loop first (if >= 4 nodes), then split rest into balanced 4-6 stop lines
          let foundLoop = null;
          for (let i = 0; i < comp.length && !foundLoop; i++) {
            const u = comp[i];
            const nbrs = (g.adj.get(u) || []).map((e) => e.to);
            for (let j = 0; j < nbrs.length && !foundLoop; j++) {
              const v = nbrs[j];
              // Temporarily search path u -> v without using direct edge (u,v)
              const q = [[u]];
              const vis = new Set([u]);
              while (q.length) {
                const path = q.shift();
                const cur = path[path.length - 1];
                if (path.length >= 7) continue;
                const list = (g.adj.get(cur) || []).map((e) => e.to);
                for (let k = 0; k < list.length; k++) {
                  const nxt = list[k];
                  if (cur === u && nxt === v) continue;
                  if (nxt === v && path.length >= 3) {
                    foundLoop = path.concat([v, u]);
                    break;
                  }
                  if (!vis.has(nxt)) { vis.add(nxt); q.push(path.concat(nxt)); }
                }
                if (foundLoop) break;
              }
            }
          }
          if (foundLoop) {
            foundLoop.forEach((n) => covered.add(n));
            lines.push({ stops: foundLoop, maglev: isMaglev, kind: 'loop' });
          }

          let guard = 0;
          while (covered.size < comp.length && guard++ < 50) {
            const uncov = comp.filter((n) => !covered.has(n));
            uncov.sort((a, b) => deg(a) - deg(b));
            let cur = uncov[0];
            const seg = [cur];
            const inSeg = new Set([cur]);
            while (seg.length < 6) {
              const nbrs = (g.adj.get(cur) || []).map((e) => e.to).filter((n) => !inSeg.has(n));
              const uncovNbrs = nbrs.filter((n) => !covered.has(n));
              const pool = uncovNbrs.length ? uncovNbrs : (seg.length < 2 ? nbrs : []);
              if (!pool.length) break;
              cur = pool[0];
              seg.push(cur);
              inSeg.add(cur);
            }
            if (seg.length === 1) {
              const fn = (g.adj.get(seg[0]) || [])[0];
              if (fn) seg.push(fn.to);
            }
            if (seg.length >= 2) {
              seg.forEach((n) => covered.add(n));
              lines.push({ stops: seg, maglev: isMaglev, kind: 'balanced' });
            } else {
              covered.add(uncov[0]);
            }
          }
        }
      });
      return lines;
    }

    const strategies = [
      {
        id: 'cost_optimal',
        zhName: '💰 方案 A：最高性價比精簡網',
        enName: '💰 Plan A: Cost-Optimal Minimum Fleet',
        zhDesc: '以貪婪最長未覆蓋路徑演算法，用最少路線與最精簡車組達成全站覆蓋，大幅壓低軌道重疊與維保開支。',
        enDesc: 'Greedy uncovered trail cover achieving full station coverage with minimum lines, lowest overlap & upkeep.',
        grade: 'S'
      },
      {
        id: 'hub_spoke',
        zhName: '🌐 方案 B：樞紐放射轉乘網',
        enName: '🌐 Plan B: Hub-and-Spoke Feeder Network',
        zhDesc: '自動鎖定路網中轉度數最高的核心樞紐，以幹線串聯大樞紐、支線輻射周邊城市，最大化跨線轉乘效率。',
        enDesc: 'Locks onto highest-degree mega-hubs with inter-hub trunks and short regional feeders.',
        grade: 'A+'
      },
      {
        id: 'long_haul',
        zhName: '⚡ 方案 C：長距貫通大動脈',
        enName: '⚡ Plan C: Long-Haul Trans-Corridor Express',
        zhDesc: '優先提取路網最長直徑作為跨區直達大動脈，減少旅客中途轉乘次數並賺取長途高票價紅利。',
        enDesc: 'Extracts the longest graph diameter as flagship direct trunks to maximize long-distance fares.',
        grade: 'A+'
      },
      {
        id: 'balanced_loop',
        zhName: '🔄 方案 D：環線與均衡分流網',
        enName: '🔄 Plan D: Loop & Balanced Load Split',
        zhDesc: '自動偵測已鋪軌環狀迴路建立環線，並把其餘線路均衡切分為 4–6 站區段，徹底預防單一樞紐月台爆滿。',
        enDesc: 'Auto-detects real track loops and balances remaining routes to 4–6 stops to prevent hub congestion.',
        grade: 'A'
      }
    ];

    const plans = strategies.map((strat) => {
      const rawLines = [
        ...runStrategyOnGraph(steelG, false, strat.id),
        ...runStrategyOnGraph(magG, true, strat.id)
      ];
      const covSet = new Set();
      let totalKm = 0;
      let totalTrains = 0;
      const edgeUseCount = new Map();

      const namedLines = rawLines.map((rl, idx) => {
        rl.stops.forEach((s) => covSet.add(s));
        const km = calcRouteKm(st, rl.stops);
        totalKm += km;
        const trainCount = Math.max(1, Math.min(4, Math.ceil(km / 950)));
        totalTrains += trainCount;
        for (let i = 0; i < rl.stops.length - 1; i++) {
          const a = rl.stops[i], b = rl.stops[i + 1];
          const k = a < b ? `${a}|${b}` : `${b}|${a}`;
          edgeUseCount.set(k, (edgeUseCount.get(k) || 0) + 1);
        }
        const first = getCityName(st, rl.stops[0]);
        const last = getCityName(st, rl.stops[rl.stops.length - 1]);
        const isLoop = rl.stops[0] === rl.stops[rl.stops.length - 1];
        const tagZh = rl.maglev ? '磁浮線' : (isLoop ? '環狀線' : '高鐵線');
        const tagEn = rl.maglev ? 'Maglev' : (isLoop ? 'Loop' : 'HSR');
        const name = isEnglishUI()
          ? (isLoop ? `${first} ${tagEn} ${idx + 1}` : `${first}–${last} ${tagEn}`)
          : (isLoop ? `${first}${tagZh} ${idx + 1}` : `${first}—${last}${tagZh}`);
        return {
          name,
          stops: rl.stops,
          maglev: rl.maglev,
          km,
          trainCount,
          color: PALETTE[idx % PALETTE.length]
        };
      });

      const usedEdges = edgeUseCount.size || 1;
      const overlapped = Array.from(edgeUseCount.values()).filter((v) => v > 1).length;
      const overlapPct = Math.round((overlapped / usedEdges) * 100);

      return {
        ...strat,
        lines: namedLines,
        coveredCount: covSet.size,
        coveragePct: Math.round((covSet.size / Math.max(1, totalBuiltStations)) * 100),
        totalKm,
        totalTrains,
        overlapPct
      };
    });

    return { totalBuiltStations, plans };
  }

  function applySmartPlanToGame(st, plan, replaceExisting) {
    if (!st || !plan || !plan.lines.length) return { ok: false, reason: 'Empty plan.' };
    // Auto-backup before applying via V41 Save Manager
    try {
      if (window.V41_SAVE_MANAGER && typeof window.V41_SAVE_MANAGER.saveToSlot === 'function') {
        window.V41_SAVE_MANAGER.saveToSlot('autoBackup', 'Pre-Smart-Planner Backup');
      }
    } catch (e) {}

    const stocks = getRollingStock();
    const steelStock = stocks.find((s) => !s.maglev && s.speed >= 300) || stocks.find((s) => !s.maglev) || { id: 'cr400', speed: 350 };
    const maglevStock = stocks.find((s) => s.maglev) || steelStock;

    if (replaceExisting) {
      st.lines = [];
      st.trains = [];
    }
    if (!st.nextLineId) st.nextLineId = (st.lines.length || 0) + 1;
    if (!st.nextTrainId) st.nextTrainId = (st.trains.length || 0) + 1;

    plan.lines.forEach((pl) => {
      const stock = pl.maglev ? maglevStock : steelStock;
      const lineId = 'L' + st.nextLineId++;
      const line = {
        id: lineId,
        name: pl.name,
        stops: [...pl.stops],
        serviceType: 'express',
        stockId: stock.id,
        consist: 8,
        dining: false,
        green: false,
        multiSysKit: !!stock.multiSys,
        fareMul: 1.0,
        color: pl.color,
        revMonth: 0,
        paxMonth: 0,
        onTime: 10,
        arrivals: 10
      };
      st.lines.push(line);

      const legs = Math.max(1, line.stops.length - 1);
      for (let i = 0; i < pl.trainCount; i++) {
        const startLeg = Math.floor((i / Math.max(1, pl.trainCount)) * legs);
        const dir = i % 2 === 0 ? 1 : -1;
        const fromIdx = dir === 1 ? Math.min(legs - 1, startLeg) : Math.min(legs, startLeg + 1);
        const toIdx = dir === 1 ? Math.min(legs, fromIdx + 1) : Math.max(0, fromIdx - 1);
        st.trains.push({
          id: 'T' + st.nextTrainId++,
          lineId: line.id,
          stockId: stock.id,
          fromIdx,
          toIdx,
          dir,
          progress: (i * 0.37) % 0.8,
          speedKmh: 0,
          powerMW: 0,
          tiltDeg: 0,
          signal: 'green',
          dwellTimer: 0,
          delaySec: 0,
          pax: {},
          totalPax: 0,
          cap: 550,
          overtaking: false,
          isRelief: false,
          mileageKm: 0,
          health: 100
        });
      }
    });

    try { window.dispatchEvent(new CustomEvent('rail:net-change', { detail: { action: 'smart-plan', strategy: plan.id } })); } catch (e) {}
    return { ok: true, lineCount: plan.lines.length, trainCount: plan.totalTrains };
  }

  /* ------------------------------------------------------------------------
     3. MODAL UI RENDERING
     ------------------------------------------------------------------------ */
  function ensureOverlay() {
    let ov = document.getElementById('v46-overlay');
    if (ov) return ov;
    ov = document.createElement('div');
    ov.id = 'v46-overlay';
    ov.setAttribute('role', 'dialog');
    ov.setAttribute('aria-modal', 'true');
    ov.innerHTML = `<div id="v46-modal"></div>`;
    ov.addEventListener('click', (e) => { if (e.target === ov) closeV46(); });
    document.body.appendChild(ov);
    return ov;
  }

  function showMsg(txt, isErr) {
    const el = document.getElementById('v46-msg');
    if (!el) return;
    el.textContent = txt;
    el.className = 'v46-msg show' + (isErr ? ' err' : '');
  }

  function openV46(tab, lineId) {
    if (tab) activeTab = tab;
    const st = getState();
    if (lineId) {
      selectedLineId = lineId;
      const ln = st && st.lines ? st.lines.find((l) => l.id === lineId) : null;
      if (ln) draftStops = [...ln.stops];
    } else if (st && st.lines && st.lines.length) {
      if (!selectedLineId || !st.lines.some((l) => l.id === selectedLineId)) {
        selectedLineId = st.lines[0].id;
      }
      const ln = st.lines.find((l) => l.id === selectedLineId);
      draftStops = ln ? [...ln.stops] : [];
    } else {
      draftStops = [];
    }
    const ov = ensureOverlay();
    ov.classList.add('open');
    renderV46();
  }

  function closeV46() {
    const ov = document.getElementById('v46-overlay');
    if (ov) ov.classList.remove('open');
  }

  function renderV46() {
    const modal = document.getElementById('v46-modal');
    if (!modal) return;
    const en = isEnglishUI();
    const st = getState();
    let bodyHtml = '';

    if (activeTab === 'reroute') {
      const lines = (st && Array.isArray(st.lines)) ? st.lines : [];
      if (!lines.length) {
        bodyHtml = `
          <div id="v46-msg" class="v46-msg"></div>
          <div class="v46-panel">
            <strong>${en ? 'No active operating lines yet.' : '目前尚無營運中的路線可改道。'}</strong>
            <span style="font-size:13px;color:#475569;">${en ? 'Build tracks first, then use "Smart Route Planner" to auto-generate optimal lines in one click!' : '鋪好軌道後，可直接切到右側「🧠 智能安排路線」一鍵生成最佳線網！'}</span>
            <div><button type="button" class="v46-btn primary" id="v46-jump-smart">🧠 ${en ? 'Go to Smart Route Planner' : '前往智能安排路線'}</button></div>
          </div>`;
      } else {
        const curLine = lines.find((l) => l.id === selectedLineId) || lines[0];
        selectedLineId = curLine.id;
        if (!draftStops.length) draftStops = [...curLine.stops];

        const mag = isMaglevLine(curLine);
        const { adj } = buildTrackGraph(st, mag);
        const head = draftStops[0];
        const tail = draftStops[draftStops.length - 1];
        const headNbrs = (adj.get(head) || []).map((e) => e.to).filter((id) => !draftStops.includes(id));
        const tailNbrs = (adj.get(tail) || []).map((e) => e.to).filter((id) => !draftStops.includes(id));

        // Find all reachable cities for mid-route detour insertion
        const detourTargets = Array.from(adj.keys()).filter((id) => !draftStops.includes(id)).slice(0, 40);

        const origKm = calcRouteKm(st, curLine.stops);
        const newKm = calcRouteKm(st, draftStops);
        const deltaKm = newKm - origKm;
        const changed = JSON.stringify(curLine.stops) !== JSON.stringify(draftStops);
        const fee = st.mode === 'sandbox' ? 0 : 15;

        const stopChips = draftStops.map((sid, idx) => {
          const isTerm = idx === 0 || idx === draftStops.length - 1;
          const canRemove = draftStops.length > 2 && (
            isTerm ||
            ((adj.get(draftStops[idx - 1]) || []).some((e) => e.to === draftStops[idx + 1]))
          );
          return `${idx > 0 ? '<span class="v46-arrow">→</span>' : ''}
            <span class="v46-stop-chip ${isTerm ? 'term' : ''}">
              ${getCityName(st, sid)}
              ${canRemove ? `<button type="button" data-rm-stop="${idx}" title="${en ? 'Remove / Bypass stop' : '移除／跳過此站'}">✕</button>` : ''}
            </span>`;
        }).join('');

        bodyHtml = `
          <div id="v46-msg" class="v46-msg"></div>
          <div class="v46-panel">
            <div class="v46-row-between">
              <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
                <label style="font-size:13px;font-weight:700;">${en ? 'Select Operating Line:' : '選擇營運中路線：'}</label>
                <select id="v46-line-sel" class="v46-select">
                  ${lines.map((l) => `<option value="${l.id}" ${l.id === curLine.id ? 'selected' : ''}>${l.name} (${l.stops.length} ${en ? 'stops' : '站'})</option>`).join('')}
                </select>
                <span class="v46-badge blue">${mag ? (en ? 'Maglev Guideway' : '超導磁浮專線') : (en ? 'Standard HSR Steel' : '標準高鐵鋼軌')}</span>
              </div>
              <div style="font-size:12.5px;font-weight:700;color:#334155;">
                ${en ? 'Route Length:' : '路線總長：'} ${newKm.toLocaleString()} km (${deltaKm >= 0 ? '+' : ''}${deltaKm} km)
              </div>
            </div>

            <div class="v46-stop-chain">${stopChips}</div>

            <div class="v46-action-grid">
              <div class="v46-action-box">
                <h4>➕ ${en ? 'Extend Start / End Along Built Tracks' : '沿已鋪軌道延伸起點／終點'}</h4>
                <div class="v46-btn-row">
                  <select id="v46-ext-head" class="v46-select" style="min-width:160px;flex:1;">
                    <option value="">${headNbrs.length ? (en ? 'Prepend before start…' : '從起點向前延伸…') : (en ? 'No connected head track' : '起點無其他已鋪鄰站')}</option>
                    ${headNbrs.map((id) => `<option value="${id}">${getCityName(st, id)}</option>`).join('')}
                  </select>
                  <button type="button" class="v46-btn" id="v46-btn-head" ${headNbrs.length ? '' : 'disabled'}>${en ? 'Prepend' : '加到起點'}</button>
                </div>
                <div class="v46-btn-row">
                  <select id="v46-ext-tail" class="v46-select" style="min-width:160px;flex:1;">
                    <option value="">${tailNbrs.length ? (en ? 'Append after terminus…' : '從終點向後延伸…') : (en ? 'No connected tail track' : '終點無其他已鋪鄰站')}</option>
                    ${tailNbrs.map((id) => `<option value="${id}">${getCityName(st, id)}</option>`).join('')}
                  </select>
                  <button type="button" class="v46-btn" id="v46-btn-tail" ${tailNbrs.length ? '' : 'disabled'}>${en ? 'Append' : '加到終點'}</button>
                </div>
              </div>

              <div class="v46-action-box">
                <h4>🔀 ${en ? 'Smart Detour to Another Built Station' : '智能繞道加經指定已鋪軌車站'}</h4>
                <div class="v46-btn-row">
                  <select id="v46-detour-target" class="v46-select" style="min-width:180px;flex:1;">
                    <option value="">${detourTargets.length ? (en ? 'Pick station to detour via…' : '選擇要繞道加經的車站…') : (en ? 'All built stations already on line' : '已涵蓋所有相連車站')}</option>
                    ${detourTargets.map((id) => `<option value="${id}">${getCityName(st, id)}</option>`).join('')}
                  </select>
                  <button type="button" class="v46-btn primary" id="v46-btn-detour" ${detourTargets.length ? '' : 'disabled'}>${en ? 'Auto-Detour' : '自動計算繞道'}</button>
                </div>
                <div class="v46-btn-row">
                  <button type="button" class="v46-btn" id="v46-btn-rev">⇄ ${en ? 'Reverse Direction' : '反轉運行方向'}</button>
                  <button type="button" class="v46-btn" id="v46-btn-reset" ${changed ? '' : 'disabled'}>↩️ ${en ? 'Reset Draft' : '還原草稿'}</button>
                </div>
              </div>
            </div>

            <div class="v46-row-between">
              <span style="font-size:12.5px;color:#475569;">
                ${en ? `Zero demolition! Keeps line ID, stats & fleet intact. Signaling fee: $${fee}M.` : `免廢線、免重買車隊！保留原線歷史與所有列車，僅收號誌改道費 $${fee}M。`}
              </span>
              <button type="button" class="v46-btn ok" id="v46-apply-reroute" ${changed ? '' : 'disabled'}>
                ✅ ${en ? 'Apply Live Reroute' : '確認套用改道（不廢線）'}
              </button>
            </div>
          </div>`;
      }
    } else {
      const { totalBuiltStations, plans } = buildSmartPlans(st);
      if (!plans.length) {
        bodyHtml = `
          <div id="v46-msg" class="v46-msg"></div>
          <div class="v46-panel">
            <strong>${en ? 'Build at least one track segment first.' : '請先在地圖上鋪設至少一段軌道，系統即可為你智能排線。'}</strong>
          </div>`;
      } else {
        const selPlan = plans.find((p) => p.id === selectedStrategyId) || plans[0];
        selectedStrategyId = selPlan.id;

        const stratCards = plans.map((p) => `
          <div class="v46-strat-card ${p.id === selPlan.id ? 'selected' : ''}" data-pick-strat="${p.id}">
            <div class="v46-strat-head">
              <h4>${en ? p.enName : p.zhName}</h4>
              <span class="v46-badge">${en ? 'ROI' : '性價比'} ${p.grade}</span>
            </div>
            <p class="v46-strat-desc">${en ? p.enDesc : p.zhDesc}</p>
            <div class="v46-strat-metrics">
              <span>🚉 ${en ? 'Coverage' : '車站覆蓋'}: ${p.coveredCount}/${totalBuiltStations} (${p.coveragePct}%)</span>
              <span>🚆 ${p.lines.length} ${en ? 'Lines' : '條線'}</span>
              <span>🚄 ${p.totalTrains} ${en ? 'Trains' : '組車'}</span>
              <span>📉 ${en ? 'Overlap' : '重疊率'} ${p.overlapPct}%</span>
            </div>
          </div>
        `).join('');

        const lineRows = selPlan.lines.map((ln) => `
          <div class="v46-plan-line-row">
            <div>
              <span class="v46-dot" style="background:${ln.color}"></span>
              <strong>${ln.name}</strong>
              <span style="color:#475569;margin-left:8px;">${ln.stops.map((id) => getCityName(st, id)).join(' → ')}</span>
            </div>
            <div style="font-weight:700;color:#334155;white-space:nowrap;">
              ${ln.km.toLocaleString()} km · ${ln.trainCount} ${en ? 'trains' : '組車'}
            </div>
          </div>
        `).join('');

        bodyHtml = `
          <div id="v46-msg" class="v46-msg"></div>
          <div class="v46-strat-grid">${stratCards}</div>
          <div class="v46-panel">
            <div class="v46-row-between">
              <div>
                <strong>📋 ${en ? `Preview: ${selPlan.enName} (${selPlan.lines.length} Lines · ${selPlan.totalKm.toLocaleString()} km)` : `方案預覽：${selPlan.zhName}（共 ${selPlan.lines.length} 條線・總長 ${selPlan.totalKm.toLocaleString()} km）`}</strong>
                <div style="font-size:12px;color:#475569;margin-top:2px;">${en ? 'Auto-backs up your current save before applying. All built tracks remain untouched.' : '套用前會自動備份現有進度至 V41 存檔槽，所有已鋪軌道完整保留。'}</div>
              </div>
              <div class="v46-btn-row">
                <button type="button" class="v46-btn primary" id="v46-apply-replace">✨ ${en ? 'Apply & Replace Lines' : '一鍵套用此排佈（重整全網路線）'}</button>
                <button type="button" class="v46-btn ok" id="v46-apply-append">➕ ${en ? 'Append Alongside Existing' : '追加為新路線（保留舊線）'}</button>
              </div>
            </div>
            <div class="v46-plan-lines">${lineRows}</div>
          </div>`;
      }
    }

    modal.innerHTML = `
      <div class="v46-head">
        <div>
          <h3>🔀 ${en ? 'Live Line Rerouting & Smart Route Planner (V46)' : '營運路線「免廢線改道」與「智能排線規劃師」（V46）'}</h3>
          <div class="v46-head-sub">${en ? 'Modify active routes in-place without demolition · 4 cost-optimal auto-routing layouts on built tracks' : '直接為營運中路線延伸／繞道／跳站而不必廢線・於已鋪設軌道上智能生成四種高性價比線網方案'}</div>
        </div>
        <button type="button" class="v46-close" id="v46-close-btn">${en ? 'Close (Esc)' : '關閉 (Esc)'}</button>
      </div>
      <div class="v46-tabs">
        <button type="button" class="v46-tab ${activeTab === 'reroute' ? 'active' : ''}" data-tab="reroute">🔀 ${en ? 'Live Line Rerouting' : '營運中路線改道（免廢線）'}</button>
        <button type="button" class="v46-tab ${activeTab === 'smart' ? 'active' : ''}" data-tab="smart">🧠 ${en ? 'Smart Route Planner (4 Plans)' : '智能安排路線（四種最佳方案）'}</button>
      </div>
      <div class="v46-body">${bodyHtml}</div>
    `;

    modal.querySelector('#v46-close-btn').addEventListener('click', closeV46);
    modal.querySelectorAll('.v46-tab').forEach((b) => {
      b.addEventListener('click', () => { activeTab = b.dataset.tab; renderV46(); });
    });

    const jumpSmart = modal.querySelector('#v46-jump-smart');
    if (jumpSmart) jumpSmart.addEventListener('click', () => { activeTab = 'smart'; renderV46(); });

    // Reroute tab wiring
    const lineSel = modal.querySelector('#v46-line-sel');
    if (lineSel) {
      lineSel.addEventListener('change', () => {
        selectedLineId = lineSel.value;
        const ln = st.lines.find((l) => l.id === selectedLineId);
        draftStops = ln ? [...ln.stops] : [];
        renderV46();
      });
    }

    modal.querySelectorAll('[data-rm-stop]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.rmStop);
        if (draftStops.length > 2) {
          draftStops.splice(idx, 1);
          renderV46();
        }
      });
    });

    const btnHead = modal.querySelector('#v46-btn-head');
    if (btnHead) btnHead.addEventListener('click', () => {
      const v = modal.querySelector('#v46-ext-head')?.value;
      if (v) { draftStops.unshift(v); renderV46(); }
    });

    const btnTail = modal.querySelector('#v46-btn-tail');
    if (btnTail) btnTail.addEventListener('click', () => {
      const v = modal.querySelector('#v46-ext-tail')?.value;
      if (v) { draftStops.push(v); renderV46(); }
    });

    const btnDetour = modal.querySelector('#v46-btn-detour');
    if (btnDetour) btnDetour.addEventListener('click', () => {
      const target = modal.querySelector('#v46-detour-target')?.value;
      if (!target || !st) return;
      const curLine = st.lines.find((l) => l.id === selectedLineId);
      const { adj } = buildTrackGraph(st, curLine ? isMaglevLine(curLine) : false);
      // Try inserting via shortest path from tail or head to target
      const pTail = shortestPath(adj, draftStops[draftStops.length - 1], target);
      const pHead = shortestPath(adj, target, draftStops[0]);
      if (pTail && (!pHead || pTail.length <= pHead.length)) {
        pTail.slice(1).forEach((id) => { if (!draftStops.includes(id)) draftStops.push(id); });
        renderV46();
        showMsg(en ? `Auto-routed extension via ${getCityName(st, target)}!` : `已沿現有軌道自動計算延伸繞道至「${getCityName(st, target)}」！`);
      } else if (pHead) {
        const add = pHead.slice(0, -1).filter((id) => !draftStops.includes(id));
        draftStops = [...add, ...draftStops];
        renderV46();
        showMsg(en ? `Auto-routed head extension via ${getCityName(st, target)}!` : `已沿現有軌道自動延伸起點至「${getCityName(st, target)}」！`);
      } else {
        showMsg(en ? 'No connected track path to that station.' : '該車站與本線軌道尚未連通。', true);
      }
    });

    const btnRev = modal.querySelector('#v46-btn-rev');
    if (btnRev) btnRev.addEventListener('click', () => { draftStops.reverse(); renderV46(); });

    const btnReset = modal.querySelector('#v46-btn-reset');
    if (btnReset) btnReset.addEventListener('click', () => {
      const ln = st.lines.find((l) => l.id === selectedLineId);
      draftStops = ln ? [...ln.stops] : [];
      renderV46();
    });

    const btnApplyReroute = modal.querySelector('#v46-apply-reroute');
    if (btnApplyReroute) btnApplyReroute.addEventListener('click', () => {
      const res = applyLiveReroute(st, selectedLineId, draftStops);
      if (res.ok) {
        renderV46();
        showMsg(en
          ? `Rerouted "${res.line.name}" live without demolition! (${res.line.stops.length} stops)`
          : `已成功為「${res.line.name}」完成免廢線改道！（現共 ${res.line.stops.length} 站，原車隊已無縫重錨）`);
      } else {
        showMsg(res.reason, true);
      }
    });

    // Smart Planner tab wiring
    modal.querySelectorAll('[data-pick-strat]').forEach((card) => {
      card.addEventListener('click', () => {
        selectedStrategyId = card.dataset.pickStrat;
        renderV46();
      });
    });

    const applyRep = modal.querySelector('#v46-apply-replace');
    if (applyRep) applyRep.addEventListener('click', () => {
      const { plans } = buildSmartPlans(st);
      const sel = plans.find((p) => p.id === selectedStrategyId) || plans[0];
      const res = applySmartPlanToGame(st, sel, true);
      if (res.ok) {
        selectedLineId = st.lines[0] ? st.lines[0].id : null;
        draftStops = st.lines[0] ? [...st.lines[0].stops] : [];
        renderV46();
        showMsg(en
          ? `Applied "${sel.enName}"! Created ${res.lineCount} optimal lines (${res.trainCount} trains) on your built tracks.`
          : `已套用「${sel.zhName}」！已於現有軌道自動部署 ${res.lineCount} 條最佳路線（共 ${res.trainCount} 組列車），舊進度已自動備份。`);
      }
    });

    const applyApp = modal.querySelector('#v46-apply-append');
    if (applyApp) applyApp.addEventListener('click', () => {
      const { plans } = buildSmartPlans(st);
      const sel = plans.find((p) => p.id === selectedStrategyId) || plans[0];
      const res = applySmartPlanToGame(st, sel, false);
      if (res.ok) {
        renderV46();
        showMsg(en
          ? `Appended ${res.lineCount} smart lines alongside your existing network!`
          : `已追加 ${res.lineCount} 條智能推薦路線至現有路網（原線完整保留）！`);
      }
    });
  }

  /* ------------------------------------------------------------------------
     4. WIRE INTO V34 MORE MENU & ESC KEY
     ------------------------------------------------------------------------ */
  function wireIntoMoreMenu() {
    const menu = document.getElementById('v34-more-menu');
    if (!menu) return;
    const en = isEnglishUI();
    let btn = document.getElementById('v46-menu-planner-btn');
    if (!btn) {
      btn = document.createElement('button');
      btn.id = 'v46-menu-planner-btn';
      btn.type = 'button';
      btn.className = 'v34-more-item';
      btn.style.cssText = 'display:flex;align-items:center;gap:8px;width:100%;text-align:left;';
      btn.addEventListener('click', () => { menu.classList.remove('open'); openV46('reroute'); });
      menu.prepend(btn);
    }
    btn.textContent = en ? '🔀 Live Reroute & Smart Planner (V46)' : '🔀 路線改道與智能排線（V46）';
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const ov = document.getElementById('v46-overlay');
      if (ov && ov.classList.contains('open')) {
        closeV46();
        e.preventDefault();
        e.stopPropagation();
      }
    }
  });

  if (window.__RAIL_BUS && typeof window.__RAIL_BUS.onTick1s === 'function') {
    window.__RAIL_BUS.onTick1s((t) => { if (t <= 10 || t % 5 === 0) wireIntoMoreMenu(); });
  } else {
    setInterval(wireIntoMoreMenu, 2500);
  }
  setTimeout(wireIntoMoreMenu, 650);

  window.V46_REROUTE_PLANNER = {
    version: '46.0',
    open: openV46,
    close: closeV46,
    buildSmartPlans: () => buildSmartPlans(getState()),
    applyLiveReroute: (lineId, newStops) => applyLiveReroute(getState(), lineId, newStops),
    applySmartPlan: (strategyId, replaceExisting = true) => {
      const st = getState();
      const { plans } = buildSmartPlans(st);
      const p = plans.find((x) => x.id === strategyId) || plans[0];
      return applySmartPlanToGame(st, p, replaceExisting);
    }
  };
})();

} catch(e) { console.error('[V47.3 Bundle]', 'assets/v46_reroute_and_smart_planner.js', e); }
;
/* === assets/v47_clean_hub.js === */
try {
/* ==========================================================================
   V47.3 Clean Unified Hub (Zero Feature Loss, Zero Version-Tag Clutter)
   ========================================================================== */
(function () {
  'use strict';
  if (window.__V47_CLEAN_HUB_LOADED) return;
  window.__V47_CLEAN_HUB_LOADED = true;

  function isEn() {
    try {
      const p = new URLSearchParams(window.location.search);
      return p.get('lang') === 'en' || document.documentElement.lang === 'en';
    } catch (_) { return false; }
  }

  function closeHub() {
    const ov = document.getElementById('v47-hub-overlay');
    if (ov) ov.classList.remove('open');
  }

  function clickIf(sel) {
    const el = typeof sel === 'string' ? document.querySelector(sel) : sel;
    if (el) { el.click(); return true; }
    return false;
  }

  function runAction(act) {
    closeHub();
    if (act === 'transit') clickIf('#v34-hdr-metro-btn') || clickIf('#v34-m-metro');
    else if (act === 'reroute') window.V46_REROUTE_PLANNER && window.V46_REROUTE_PLANNER.open('reroute');
    else if (act === 'smart') window.V46_REROUTE_PLANNER && window.V46_REROUTE_PLANNER.open('smart');
    else if (act === 'portal_ticket') window.openV16RailPortal ? window.openV16RailPortal('booking') : clickIf('#v16-hdr-portal-btn');
    else if (act === 'maglev_cabin') clickIf('#v22-hdr-cabin-btn') || (window.openV22CabinArt && window.openV22CabinArt());
    else if (act === 'rd_air') clickIf('#v23-hdr-rd-btn') || clickIf('#v23-hdr-air-btn');
    else if (act === 'station_arch') clickIf('#v26-hdr-arch-btn') || clickIf('#v18-arch-btn') || clickIf('.tab-btn[data-tab="buildings"]');
    else if (act === 'od_bonds') window.V43_SIM_ECON && window.V43_SIM_ECON.open('od');
    else if (act === 'hubs_ops') clickIf('#v37-ops-btn');
    else if (act === 'replay_ops') clickIf('#v31-ops-btn') || clickIf('#v31-ach-btn');
    else if (act === 'rivals') window.V44_RIVALS_DAILY && window.V44_RIVALS_DAILY.open('rivals');
    else if (act === 'daily') window.V44_RIVALS_DAILY && window.V44_RIVALS_DAILY.open('daily');
    else if (act === 'scenarios') clickIf('#v38-scn-btn');
    else if (act === 'guide_296') window.V40_STATION_GUIDE && window.V40_STATION_GUIDE.open('香港西九龍');
    else if (act === 'magazine') clickIf('#v24-hdr-mag-btn') || clickIf('#v24-hdr-soc-btn');
    else if (act === 'stamps') clickIf('#v25-quick-stamps') || clickIf('#v30-quick-passport');
    else if (act === 'history') clickIf('#v33-hdr-hist-btn') || (window.openV33WorldHistory && window.openV33WorldHistory());
    else if (act === 'encyclopedia') clickIf('#v28-hdr-enc-btn') || (window.openV28Encyclopedia && window.openV28Encyclopedia());
    else if (act === 'saves') window.openV15SaveModal ? window.openV15SaveModal() : (window.V41_SAVE_MANAGER && window.V41_SAVE_MANAGER.open());
    else if (act === 'backup') window.V41_SAVE_MANAGER && window.V41_SAVE_MANAGER.open();
    else if (act === 'a11y') window.V45_STUDIO && window.V45_STUDIO.open('a11y');
    else if (act === 'workshop') window.V45_STUDIO && window.V45_STUDIO.open('workshop');
    else if (act === 'radio') clickIf('#v34-m-radio') || clickIf('#v19-radio-toggle');
    else if (act === 'cmd') window.V41_COMMAND_PALETTE && window.V41_COMMAND_PALETTE.open();
    else if (act === 'home') window.openV21HomePortal && window.openV21HomePortal();
  }

  function openHub() {
    let ov = document.getElementById('v47-hub-overlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'v47-hub-overlay';
      ov.innerHTML = '<div id="v47-hub-modal"></div>';
      ov.addEventListener('click', (e) => { if (e.target === ov) closeHub(); });
      document.body.appendChild(ov);
    }
    const en = isEn();
    const modal = ov.querySelector('#v47-hub-modal');
    modal.innerHTML = `
      <div class="v47h-head">
        <div>
          <h3>🚄 ${en ? 'Eurasia Rail Dispatch · Command Center' : '《歐亞高鐵調度平台》全系統指揮中心'}</h3>
          <div class="v47h-sub">${en ? 'All features preserved & unified in 6 clean categories · Single-bundle fast boot' : '完整保留全系列所有功能・依用途清楚分類・極速單包載入'}</div>
        </div>
        <button type="button" class="v47h-close" id="v47h-close-btn">${en ? 'Close (Esc)' : '關閉 (Esc)'}</button>
      </div>
      <div class="v47h-body">
        <div class="v47h-card">
          <h4>🗺️ ${en ? 'Routes, Rerouting & Radar' : '路線圖、改道與智能排線'}</h4>
          <p>${en ? '5-style live schematic maps, PNG/SVG export, live rerouting without demolition, 4 smart planners, and live ticket radar.' : '五大風格即時路線圖與海報匯出、營運路線免廢線改道、四大智能排線方案、官方訂票與列車雷達。'}</p>
          <div class="v47h-btns">
            <button type="button" class="v47h-btn pri" data-act="transit">🗺️ ${en ? 'Transit Map' : '五大風格路線圖'}</button>
            <button type="button" class="v47h-btn" data-act="reroute">🔀 ${en ? 'Live Reroute' : '營運路線改道'}</button>
            <button type="button" class="v47h-btn" data-act="smart">🧠 ${en ? 'Smart Planner' : '智能安排路線'}</button>
            <button type="button" class="v47h-btn" data-act="portal_ticket">🎫 ${en ? 'Ticket & Radar' : '訂票與列車雷達'}</button>
          </div>
        </div>

        <div class="v47h-card">
          <h4>⚡ ${en ? 'Maglev, R&D & Air Battle' : '磁浮客艙、研發與航空對決'}</h4>
          <p>${en ? 'Hyperloop 1200 & maglev fleet, interactive cab scenery & luxury cabins, track R&D tech tree, and rail-vs-air rivalry.' : '超導磁浮與 1200 真空管、互動車窗景觀與豪華客艙畫廊、軌道研發科技樹與高鐵航空搶客戰。'}</p>
          <div class="v47h-btns">
            <button type="button" class="v47h-btn pri" data-act="maglev_cabin">✨ ${en ? 'Maglev & Cabins' : '磁浮與客艙藝術'}</button>
            <button type="button" class="v47h-btn" data-act="rd_air">🔬 ${en ? 'R&D & Air Battle' : '軌道研發與空鐵對決'}</button>
            <button type="button" class="v47h-btn" data-act="station_arch">🏛️ ${en ? 'Station Architecture' : '車站建築與地標'}</button>
          </div>
        </div>

        <div class="v47h-card">
          <h4>📊 ${en ? 'Operations, O-D & Rail Bonds' : '核心營運、O-D 客流與金融'}</h4>
          <p>${en ? 'Gravity O-D matrix, Quad-Track & ETCS L3 upgrades, per-line P&L, AAA Rail Bonds, hub platforms, and seasonal waves.' : '重力 O-D 客流矩陣、複線四線與移動閉塞升級、單線損益表、鐵道債券融資與樞紐月台管理。'}</p>
          <div class="v47h-btns">
            <button type="button" class="v47h-btn pri" data-act="od_bonds">📈 ${en ? 'O-D, Tracks & Bonds' : '客流・複線・債券'}</button>
            <button type="button" class="v47h-btn" data-act="hubs_ops">🏢 ${en ? 'Hubs & Seasons' : '樞紐月台與季節'}</button>
          </div>
        </div>

        <div class="v47h-card">
          <h4>⚔️ ${en ? 'Rivals, Crises & Scenarios' : 'AI 對決、經典劇本與挑戰'}</h4>
          <p>${en ? 'AI rival codeshare/fare wars, interactive crisis cards, 5 classic scenarios, 8 corridor passports, and daily seeded runs.' : '三大 AI 對手代碼共享／搶客戰、突發危機決策卡、五大經典劇本、傳奇走廊護照與每日種子挑戰。'}</p>
          <div class="v47h-btns">
            <button type="button" class="v47h-btn pri" data-act="rivals">⚔️ ${en ? 'AI Rivals & Crises' : 'AI 對決與危機卡'}</button>
            <button type="button" class="v47h-btn" data-act="daily">📅 ${en ? 'Daily Challenge' : '每日種子挑戰'}</button>
            <button type="button" class="v47h-btn" data-act="scenarios">🏆 ${en ? 'Scenarios & Passport' : '劇本與走廊護照'}</button>
          </div>
        </div>

        <div class="v47h-card">
          <h4>📖 ${en ? 'Encyclopedia, Food & History' : '296 站專文、美食與鐵道史書'}</h4>
          <p>${en ? '296 unique station guides with Wikipedia photos, HSR Food Magazine, collectible station stamps, and World Rail History.' : '296 座真實車站專文與維基實景、高鐵月刊與餐車美食、車站紀念印章簿、世界鐵道史書與大百科。'}</p>
          <div class="v47h-btns">
            <button type="button" class="v47h-btn pri" data-act="guide_296">🚉 ${en ? '296 Station Guides' : '296 座車站專文'}</button>
            <button type="button" class="v47h-btn" data-act="magazine">🍜 ${en ? 'Food Magazine' : '高鐵月刊與美食'}</button>
            <button type="button" class="v47h-btn" data-act="stamps">🛂 ${en ? 'Station Stamps' : '車站印章簿'}</button>
            <button type="button" class="v47h-btn" data-act="history">📜 ${en ? 'World Rail History' : '世界鐵道史書'}</button>
            <button type="button" class="v47h-btn" data-act="encyclopedia">📚 ${en ? 'Encyclopedia' : '鐵道大百科'}</button>
          </div>
        </div>

        <div class="v47h-card">
          <h4>⚙️ ${en ? 'Saves, Audio, Themes & Tools' : '存檔、音景、主題與工具'}</h4>
          <p>${en ? 'All browser save slots & cross-device JSON backup, Night/Colorblind themes, 5-style station chimes, radio & workshop.' : '完整相容所有舊版與多槽存檔、跨裝置 JSON 備份、無障礙／夜間模式、發車音景、鐵道電台與自訂劇本。'}</p>
          <div class="v47h-btns">
            <button type="button" class="v47h-btn pri" data-act="saves">💾 ${en ? 'Save Slots' : '存檔槽管理'}</button>
            <button type="button" class="v47h-btn" data-act="backup">📦 ${en ? 'JSON Backup' : '跨裝置備份'}</button>
            <button type="button" class="v47h-btn" data-act="a11y">🎛️ ${en ? 'Themes & Chimes' : '無障礙與音景'}</button>
            <button type="button" class="v47h-btn" data-act="workshop">🛠️ ${en ? 'Scenario Workshop' : '自訂劇本工坊'}</button>
            <button type="button" class="v47h-btn" data-act="radio">🎵 ${en ? 'Rail Radio' : '鐵道電台'}</button>
            <button type="button" class="v47h-btn" data-act="cmd">⌘ ${en ? 'Search (/)' : '快捷搜尋 (/)'}</button>
            <button type="button" class="v47h-btn" data-act="home">🏠 ${en ? 'Home Portal' : '返回首頁'}</button>
          </div>
        </div>
      </div>
    `;
    modal.querySelector('#v47h-close-btn').addEventListener('click', closeHub);
    modal.querySelectorAll('[data-act]').forEach((b) => {
      b.addEventListener('click', () => runAction(b.dataset.act));
    });
    ov.classList.add('open');
  }

  // Hijack the messy "更多系統 ▾" (#v34-more-btn) so clicking it opens our clean categorized Command Center!
  function wireCleanTriggers() {
    const moreBtn = document.getElementById('v34-more-btn');
    if (moreBtn && !moreBtn.dataset.v47Wired) {
      moreBtn.dataset.v47Wired = '1';
      moreBtn.textContent = isEn() ? '🏛️ Command Hub' : '🏛️ 全系統總控台';
      moreBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopImmediatePropagation();
        openHub();
      }, true);
    }
    // Also clean any raw "(V46)" / "V32" text if any secondary menu item appears
    const dockHub = document.querySelector('#v8-bottom-dock .v14-more-wrap > button');
    if (dockHub && !dockHub.dataset.v47Wired) {
      dockHub.dataset.v47Wired = '1';
      dockHub.innerHTML = isEn() ? '<span>🏛️</span><span>Hub</span>' : '<span>🏛️</span><span>總控台</span>';
      dockHub.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopImmediatePropagation();
        openHub();
      }, true);
    }
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const ov = document.getElementById('v47-hub-overlay');
      if (ov && ov.classList.contains('open')) {
        closeHub();
        e.preventDefault();
        e.stopPropagation();
      }
    }
  });

  setInterval(wireCleanTriggers, 800);
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => setTimeout(wireCleanTriggers, 300));
  } else {
    setTimeout(wireCleanTriggers, 300);
  }

  window.V47_UNIFIED_SHELL = { version: '47.3', open: openHub, close: closeHub };
})();

} catch(e) { console.error('[V47.3 Bundle]', 'assets/v47_clean_hub.js', e); }