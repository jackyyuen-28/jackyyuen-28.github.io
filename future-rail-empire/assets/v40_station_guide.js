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
