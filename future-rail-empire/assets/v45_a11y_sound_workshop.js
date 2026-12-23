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
