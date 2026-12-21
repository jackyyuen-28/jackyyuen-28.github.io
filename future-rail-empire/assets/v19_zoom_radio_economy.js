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
