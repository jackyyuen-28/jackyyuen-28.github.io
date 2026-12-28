/* ==========================================================================
   V48 Station Chronicles — Automatic Discovery Popup & Archive Browser
   Triggers once whenever player rail reaches an iconic chronicled city
   (e.g. Lhasa, Machu Picchu, Petra, Timbuktu, Reykjavik, Kathmandu, etc.).
   ========================================================================== */
(function () {
  'use strict';

  const SEEN_KEY = 'fre_v48_seen_chronicles';
  const wikiCache = new Map();
  let seen = new Set();
  let bootInitialized = false;
  let knownConnected = new Set();
  let queue = [];
  let isOpen = false;

  try {
    const raw = JSON.parse(localStorage.getItem(SEEN_KEY) || '[]');
    if (Array.isArray(raw)) seen = new Set(raw);
  } catch (_) {}

  function saveSeen() {
    try { localStorage.setItem(SEEN_KEY, JSON.stringify(Array.from(seen))); } catch (_) {}
  }

  function isEn() {
    return (document.documentElement.lang || '').toLowerCase().startsWith('en');
  }

  function getDB() {
    return window.V48_CHRONICLES_DB || {};
  }

  function ensureBackdrop() {
    let el = document.getElementById('v48-chronicle-backdrop');
    if (el) return el;
    el = document.createElement('div');
    el.id = 'v48-chronicle-backdrop';
    el.addEventListener('click', (e) => {
      if (e.target === el) closeModal();
    });
    document.body.appendChild(el);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && isOpen) closeModal();
    });
    return el;
  }

  function fetchWikiPhoto(slug, imgEl, creditEl) {
    if (!slug || !imgEl) return;
    if (wikiCache.has(slug)) {
      const url = wikiCache.get(slug);
      if (url) {
        imgEl.src = url;
        imgEl.onload = () => imgEl.classList.add('loaded');
        if (creditEl) creditEl.textContent = isEn() ? 'Photo: Wikimedia Commons (CC / Public Domain)' : '影像來源：Wikimedia Commons（免版權／創用CC）';
      }
      return;
    }
    fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(slug)}`)
      .then(r => r.ok ? r.json() : null)
      .then(data => {
        const src = data && ((data.originalimage && data.originalimage.source) || (data.thumbnail && data.thumbnail.source));
        wikiCache.set(slug, src || '');
        if (src && document.body.contains(imgEl)) {
          imgEl.src = src;
          imgEl.onload = () => imgEl.classList.add('loaded');
          if (creditEl) creditEl.textContent = isEn() ? 'Photo: Wikimedia Commons (CC / Public Domain)' : '影像來源：Wikimedia Commons（免版權／創用CC）';
        }
      })
      .catch(() => { wikiCache.set(slug, ''); });
  }

  function closeModal() {
    const el = document.getElementById('v48-chronicle-backdrop');
    if (el) el.classList.remove('open');
    isOpen = false;
    if (queue.length > 0) {
      const next = queue.shift();
      setTimeout(() => openChronicle(next, false), 220);
    }
  }

  function openChronicle(cityId, fromArchive = false) {
    const db = getDB();
    const entry = db[cityId];
    if (!entry) return;
    let boomInfo = null;
    if (!fromArchive) {
      const wasNew = !seen.has(cityId);
      seen.add(cityId);
      saveSeen();
      if (wasNew && window.V49_GAMEPLAY && window.V49_GAMEPLAY.onChronicleDiscovered) {
        boomInfo = window.V49_GAMEPLAY.onChronicleDiscovered(cityId);
      }
    }

    const en = isEn();
    const el = ensureBackdrop();
    const boomHtml = boomInfo ? `
      <div class="v49-boom-banner">
        <span>${en
          ? `🎉 First-Arrival Bonus: +$${boomInfo.grantM}M Grant + ${boomInfo.days}-Day Tourism Boom (1.35× Fare Yield!)`
          : `🎉 首通奇觀獎勵：+$${boomInfo.grantM}M 觀光補助 ＋ ${boomInfo.days} 天觀光熱潮（票收 1.35×！）`}</span>
      </div>
    ` : '';
    el.innerHTML = `
      <div class="v48-card" style="--v48-accent: ${entry.accent || '#0284c7'};">
        <div class="v48-hero">
          <img id="v48-hero-img" alt="${en ? entry.titleEn : entry.titleZh}" />
          <button type="button" class="v48-close" id="v48-close-btn" title="${en ? 'Close' : '關閉'}">✕</button>
          <div class="v48-hero-scrim">
            <div class="v48-kicker-row">
              <span class="v48-badge">${en ? entry.statusEn : entry.statusZh}</span>
              <span class="v48-year">${entry.year}</span>
            </div>
            <h2 class="v48-title">${en ? entry.titleEn : entry.titleZh}</h2>
          </div>
        </div>
        <div class="v48-body">
          <p class="v48-lead">${en ? entry.leadEn : entry.leadZh}</p>
          <p class="v48-prose">${en ? entry.storyEn : entry.storyZh}</p>
          <div class="v48-future">
            <div class="v48-future-label">${en ? '✦ FUTURE STATION & RAIL DREAM' : '✦ 未來發展與未竟車站之夢'}</div>
            <p>${en ? entry.futureEn : entry.futureZh}</p>
          </div>
          ${boomHtml}
        </div>
        <div class="v48-foot">
          <span class="v48-credit" id="v48-credit">${en ? 'Archival Monograph · Future Rail Empire' : '鐵道紀行特輯 · 未來鐵路帝國'}</span>
          <div class="v48-actions">
            <button type="button" class="v48-btn" id="v48-idx-btn">${en ? 'All Stories' : '📖 所有車站誌'}</button>
            <button type="button" class="v48-btn v48-btn-primary" id="v48-ok-btn">${en ? 'Continue Building' : '繼續鋪路'}</button>
          </div>
        </div>
      </div>
    `;
    el.querySelector('#v48-close-btn').addEventListener('click', closeModal);
    el.querySelector('#v48-ok-btn').addEventListener('click', closeModal);
    el.querySelector('#v48-idx-btn').addEventListener('click', () => openChronicleIndex());
    el.classList.add('open');
    isOpen = true;

    fetchWikiPhoto(entry.wiki, el.querySelector('#v48-hero-img'), el.querySelector('#v48-credit'));
  }

  function openChronicleIndex() {
    const db = getDB();
    const en = isEn();
    const keys = Object.keys(db);
    const el = ensureBackdrop();
    el.innerHTML = `
      <div class="v48-card" style="--v48-accent: #b45309;">
        <div class="v48-hero" style="height:112px;">
          <button type="button" class="v48-close" id="v48-close-btn" title="${en ? 'Close' : '關閉'}">✕</button>
          <div class="v48-hero-scrim">
            <div class="v48-kicker-row">
              <span class="v48-badge">${en ? 'WORLD RAIL CHRONICLES' : '世界鐵道通車紀行'}</span>
              <span class="v48-year">${seen.size} / ${keys.length}</span>
            </div>
            <h2 class="v48-title">${en ? 'Stories & Unbuilt Railway Dreams' : '已通車的傳奇，與尚未實現的車站夢'}</h2>
          </div>
        </div>
        <div class="v48-body">
          <div class="v48-grid">
            ${keys.map(id => {
              const item = db[id];
              const shortTitle = (en ? item.titleEn : item.titleZh).split(/[:：]/)[0];
              const tag = seen.has(id) ? (en ? '✓ Visited' : '✓ 已通車解鎖') : item.year;
              return `
                <button type="button" class="v48-idx-item ${seen.has(id) ? 'seen' : ''}" data-city-id="${id}" style="--item-accent:${item.accent || '#059669'};">
                  <div class="v48-idx-name">${shortTitle}</div>
                  <div class="v48-idx-meta">${tag} · ${en ? item.statusEn.split('·')[0].trim() : item.statusZh.split('·')[0].trim()}</div>
                </button>
              `;
            }).join('')}
          </div>
        </div>
        <div class="v48-foot">
          <span class="v48-credit">${en ? 'Connect tracks to any iconic city to trigger its story automatically.' : '將軌道連至任一傳奇城市，即可自動彈出專屬通車故事！'}</span>
          <div class="v48-actions">
            <button type="button" class="v48-btn v48-btn-primary" id="v48-ok-btn">${en ? 'Close' : '關閉'}</button>
          </div>
        </div>
      </div>
    `;
    el.querySelector('#v48-close-btn').addEventListener('click', closeModal);
    el.querySelector('#v48-ok-btn').addEventListener('click', closeModal);
    el.querySelectorAll('.v48-idx-item').forEach(btn => {
      btn.addEventListener('click', () => openChronicle(btn.getAttribute('data-city-id'), true));
    });
    el.classList.add('open');
    isOpen = true;
  }

  function injectMapButton() {
    if (document.getElementById('v48-chronicle-open-btn')) return;
    const btn = document.createElement('button');
    btn.id = 'v48-chronicle-open-btn';
    btn.type = 'button';
    btn.textContent = isEn() ? '📖 Stories' : '📖 車站誌';
    btn.title = isEn() ? 'Browse World Rail Chronicles & Dreams (34 Stories)' : '瀏覽 34 篇世界鐵道通車紀行與未來夢想';
    btn.addEventListener('click', openChronicleIndex);
    document.body.appendChild(btn);
  }

  function checkNewConnections() {
    const api = window.__RAIL_API;
    const state = api && api.getState ? api.getState() : null;
    if (!state || !Array.isArray(state.tracks)) return;
    const db = getDB();

    const currentConnected = new Set();
    for (const tr of state.tracks) {
      if (db[tr.a]) currentConnected.add(tr.a);
      if (db[tr.b]) currentConnected.add(tr.b);
    }

    if (!bootInitialized) {
      knownConnected = currentConnected;
      bootInitialized = true;
      return;
    }

    const newlyReached = [];
    for (const id of currentConnected) {
      if (!knownConnected.has(id) && !seen.has(id)) {
        newlyReached.push(id);
      }
    }
    knownConnected = currentConnected;

    if (newlyReached.length) {
      newlyReached.forEach(id => {
        if (!queue.includes(id)) queue.push(id);
      });
      if (!isOpen) {
        const first = queue.shift();
        openChronicle(first, false);
      }
    }
  }

  function tick() {
    injectMapButton();
    const btn = document.getElementById('v48-chronicle-open-btn');
    if (btn) btn.textContent = isEn() ? '📖 Stories' : '📖 車站誌';
    checkNewConnections();
  }

  window.openV48Chronicle = openChronicle;
  window.openV48ChronicleIndex = openChronicleIndex;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      tick();
      setInterval(tick, 1400);
    });
  } else {
    tick();
    setInterval(tick, 1400);
  }
})();
