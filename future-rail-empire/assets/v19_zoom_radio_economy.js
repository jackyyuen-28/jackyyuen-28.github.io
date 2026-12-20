/* ==========================================================================
   V19 Global Railway Classical & World Folk BGM Radio
   + Regional Ultra-Zoom Quick-Focus Selector + V18 Station Rent Settlement
   assets/v19_zoom_radio_economy.js
   ========================================================================== */
(function () {
  'use strict';

  const RADIO_PREF_KEY = 'v19_radio_prefs';

  // Verified Wikimedia Commons Public Domain / CC recordings via Special:FilePath
  const PLAYLIST = [
    {
      id: 'chopin_nocturne',
      title: '蕭邦《夜曲 Op.9 No.2》',
      composer: 'Frédéric Chopin · 歐洲古典鋼琴',
      region: 'europe',
      format: 'mp3',
      url: 'https://commons.wikimedia.org/wiki/Special:FilePath/Nocturne_in_E_flat_major,_Op._9_no._2.mp3'
    },
    {
      id: 'tchaikovsky_flowers',
      title: '柴可夫斯基《花之圓舞曲》',
      composer: 'P.I. Tchaikovsky · 歐洲古典交響',
      region: 'europe',
      format: 'mp3',
      url: 'https://commons.wikimedia.org/wiki/Special:FilePath/P.I._Tchaikovsky%27s_Waltz_of_the_Flowers_Performed_by_The_U.S._Army_Band,_c._2019.mp3'
    },
    {
      id: 'strauss_danube',
      title: '史特勞斯《藍色多瑙河圓舞曲》',
      composer: 'Johann Strauss II · 維也納圓舞曲',
      region: 'europe',
      format: 'mp3',
      url: 'https://commons.wikimedia.org/wiki/Special:FilePath/%22An_der_sch%C3%B6nen,_blauen_Donau%22_performed_by_the_US_Marine_Band.mp3'
    },
    {
      id: 'vivaldi_spring',
      title: '韋瓦第《四季・春》第一樂章',
      composer: 'Antonio Vivaldi · 義大利巴洛克',
      region: 'europe',
      format: 'ogg',
      url: 'https://commons.wikimedia.org/wiki/Special:FilePath/The_Modena_Chamber_Orchestra_-_Vivaldi%27s_Spring,_RV_269_-_I._Allegro.ogg'
    },
    {
      id: 'debussy_clair',
      title: '德布西《月光》（Clair de Lune）',
      composer: 'Claude Debussy · 法國印象派鋼琴',
      region: 'europe',
      format: 'ogg',
      url: 'https://commons.wikimedia.org/wiki/Special:FilePath/Clair_de_lune_(Claude_Debussy)_Suite_bergamasque.ogg'
    },
    {
      id: 'dvorak_newworld',
      title: '德伏札克《新世界交響曲・念故鄉》',
      composer: 'Antonín Dvořák · 捷克／美洲交響',
      region: 'americas_oceania',
      format: 'ogg',
      url: 'https://commons.wikimedia.org/wiki/Special:FilePath/Antonin_Dvorak_-_symphony_no._9_in_e_minor_%27from_the_new_world%27,_op._95_-_ii._largo.ogg'
    },
    {
      id: 'east_asia_guzheng',
      title: '東亞古箏韻律改編《綠袖子》',
      composer: 'Chinese Guzheng Style · 東亞絲竹',
      region: 'east_asia',
      format: 'ogg',
      url: 'https://commons.wikimedia.org/wiki/Special:FilePath/Green_Sleeves_(The_piano_skills_abstracted_from_Chinese_Guzheng).ogg'
    },
    {
      id: 'silk_exotic',
      title: '絲路商旅民族節奏組曲',
      composer: 'Silk Road & Desert Folk (CC-BY)',
      region: 'silk_mideast',
      format: 'mp3',
      url: 'https://commons.wikimedia.org/wiki/Special:FilePath/Exotic_Battle_(ISRC_USUAN1100451).mp3'
    },
    {
      id: 'south_asia_gazal',
      title: '南亞古典加扎勒歷史名錄 (1910)',
      composer: 'Traditional South Asian · 南亞古典',
      region: 'south_se_asia',
      format: 'ogg',
      url: 'https://commons.wikimedia.org/wiki/Special:FilePath/Gazal_(1910).ogg'
    },
    {
      id: 'joplin_entertainer',
      title: '《演藝人員》（The Entertainer）',
      composer: 'Scott Joplin · 北美經典拉格泰姆',
      region: 'americas_oceania',
      format: 'ogg',
      url: 'https://commons.wikimedia.org/wiki/Special:FilePath/The_Entertainer_-_Scott_Joplin.ogg'
    },
    {
      id: 'joplin_maple',
      title: '《楓葉拉格泰姆》（Maple Leaf Rag）',
      composer: 'Scott Joplin · 美洲鐵道黃金時代',
      region: 'americas_oceania',
      format: 'ogg',
      url: 'https://commons.wikimedia.org/wiki/Special:FilePath/Scott_Joplin_-_Maple_Leaf_Rag_(1899).ogg'
    },
    {
      id: 'sugar_plum',
      title: '柴可夫斯基《糖梅仙子之舞》',
      composer: 'P.I. Tchaikovsky · 浪漫派管弦',
      region: 'africa',
      format: 'mp3',
      url: 'https://commons.wikimedia.org/wiki/Special:FilePath/Dance_of_the_Sugar_Plum_Fairy_(ISRC_USUAN1100625).mp3'
    }
  ];

  // Detect browser OGG support (Safari doesn't play OGG natively -> filter to MP3 seamlessly!)
  const probe = typeof Audio !== 'undefined' ? new Audio() : null;
  const supportsOgg = probe ? Boolean(probe.canPlayType('audio/ogg; codecs="vorbis"')) : true;
  const PLAYABLE = supportsOgg ? PLAYLIST : PLAYLIST.filter(t => t.format === 'mp3');

  let audioEl = null;
  let curIdx = 0;
  let isPlaying = false;
  let errorStreak = 0;
  let prefs = { volume: 0.35, minimized: true, autoRegion: false };

  try {
    const saved = JSON.parse(localStorage.getItem(RADIO_PREF_KEY) || 'null');
    if (saved && typeof saved === 'object') prefs = { ...prefs, ...saved };
  } catch (_) {}

  function savePrefs() {
    try { localStorage.setItem(RADIO_PREF_KEY, JSON.stringify(prefs)); } catch (_) {}
  }

  function ensureAudio() {
    if (audioEl) return audioEl;
    audioEl = new Audio();
    audioEl.crossOrigin = 'anonymous';
    audioEl.volume = prefs.volume;
    audioEl.addEventListener('ended', () => {
      errorStreak = 0;
      playIndex((curIdx + 1) % PLAYABLE.length);
    });
    audioEl.addEventListener('error', () => {
      errorStreak++;
      if (errorStreak < PLAYABLE.length) {
        playIndex((curIdx + 1) % PLAYABLE.length);
      } else {
        isPlaying = false;
        updateRadioUI('⚠️ 線上音源暫時無法連線');
      }
    });
    return audioEl;
  }

  function playIndex(idx) {
    if (!PLAYABLE.length) return;
    curIdx = ((idx % PLAYABLE.length) + PLAYABLE.length) % PLAYABLE.length;
    const track = PLAYABLE[curIdx];
    const a = ensureAudio();
    a.src = track.url;
    a.volume = prefs.volume;
    const p = a.play();
    isPlaying = true;
    updateRadioUI();
    if (p && typeof p.catch === 'function') {
      p.catch(() => {
        isPlaying = false;
        updateRadioUI('點擊 ▶ 啟動古典與民族配樂');
      });
    }
  }

  function togglePlay() {
    const a = ensureAudio();
    if (isPlaying) {
      a.pause();
      isPlaying = false;
      updateRadioUI();
    } else {
      errorStreak = 0;
      if (!a.src) playIndex(curIdx);
      else {
        a.play().then(() => { isPlaying = true; updateRadioUI(); }).catch(() => playIndex(curIdx));
      }
    }
  }

  function updateRadioUI(customStatus) {
    const w = document.getElementById('v19-radio-widget');
    if (!w) return;
    const track = PLAYABLE[curIdx] || PLAYABLE[0];
    w.classList.toggle('minimized', Boolean(prefs.minimized));
    const dot = w.querySelector('.v19-radio-dot');
    if (dot) dot.classList.toggle('playing', isPlaying);
    const now = w.querySelector('#v19-radio-now');
    if (now) now.textContent = customStatus || (track ? track.title : '無曲目');
    const sub = w.querySelector('#v19-radio-sub');
    if (sub) sub.textContent = track ? `${track.composer} · Wikimedia 公版無版權` : '';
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
          <div class="v19-radio-now" id="v19-radio-now">點擊 ▶ 聆聽古典樂與世界民族音樂</div>
          <div class="v19-radio-sub" id="v19-radio-sub">Wikimedia Commons 公版／CC 無版權音源</div>
        </div>
        <select class="v19-radio-select" id="v19-radio-select" aria-label="選擇背景音樂曲目">
          ${PLAYABLE.map(t => `<option value="${t.id}">${t.title}（${t.composer.split('·')[1]?.trim() || t.composer}）</option>`).join('')}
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
      const idx = PLAYABLE.findIndex(t => t.id === e.target.value);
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
        // Graceful fallback if index.html hasn't been patched yet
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
