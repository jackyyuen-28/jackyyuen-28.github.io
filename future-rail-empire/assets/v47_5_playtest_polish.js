/* ==========================================================================
   V47.5 Playtest-Driven Polish & Anti-Fatigue Automation
   1. Auto Night Maintenance Scheduler (eliminates repetitive nightly clicks)
   2. Active-line live efficiency (revenue per trainset) badge for quick decisions
   ========================================================================== */
(function () {
  'use strict';

  const AUTO_KEY = 'fre_v475_auto_night';
  let autoNight = false;
  try { autoNight = localStorage.getItem(AUTO_KEY) === '1'; } catch (_) {}

  function isEn() {
    return (document.documentElement.lang || '').toLowerCase().startsWith('en');
  }

  function injectAutoNightToggle() {
    const maintBtn = document.getElementById('btn-night-maint');
    if (!maintBtn || document.getElementById('v475-auto-night-wrap')) return;
    const grid = maintBtn.parentElement;
    if (!grid || !grid.parentElement) return;

    const row = document.createElement('label');
    row.id = 'v475-auto-night-wrap';
    row.className = 'v475-auto-night-row';
    row.innerHTML = `
      <span style="display:flex;align-items:center;gap:6px;font-weight:700;">
        <input type="checkbox" id="v475-auto-night-chk" ${autoNight ? 'checked' : ''} />
        <span id="v475-auto-night-lbl"></span>
      </span>
      <span id="v475-auto-night-status" style="font-size:10px;opacity:0.8;"></span>
    `;
    grid.parentElement.appendChild(row);

    const chk = row.querySelector('#v475-auto-night-chk');
    chk.addEventListener('change', () => {
      autoNight = !!chk.checked;
      try { localStorage.setItem(AUTO_KEY, autoNight ? '1' : '0'); } catch (_) {}
      updateAutoNightLabel();
    });
    updateAutoNightLabel();
  }

  function updateAutoNightLabel() {
    const lbl = document.getElementById('v475-auto-night-lbl');
    const st = document.getElementById('v475-auto-night-status');
    if (lbl) lbl.textContent = isEn() ? '🤖 Auto Night Window (55% / 12%)' : '🤖 自動天窗排程（≥55%養護／≤12%營運）';
    if (st) st.textContent = autoNight ? (isEn() ? 'ON' : '已啟用') : (isEn() ? 'OFF' : '手動');
  }

  function runAutoNightTick() {
    updateAutoNightLabel();
    if (!autoNight) return;
    const api = window.__RAIL_API;
    const state = api && api.getState ? api.getState() : null;
    if (!state || !Array.isArray(state.tracks)) return;
    const playerTracks = state.tracks.filter(t => t.owner === 'player');
    if (!playerTracks.length) return;
    const avgWear = playerTracks.reduce((sum, t) => sum + (t.wear || 0), 0) / playerTracks.length;
    if (avgWear >= 55 && state.nightPolicy !== 'maint') {
      const btn = document.getElementById('btn-night-maint');
      if (btn) btn.click();
    } else if (avgWear <= 12 && state.nightPolicy !== 'run') {
      const btn = document.getElementById('btn-night-run');
      if (btn) btn.click();
    }
  }

  function updateLineEfficiencyBadges() {
    const api = window.__RAIL_API;
    const state = api && api.getState ? api.getState() : null;
    if (!state || !Array.isArray(state.lines)) return;
    const list = document.getElementById('active-lines-list');
    if (!list) return;

    const cards = Array.from(list.children);
    state.lines.forEach((line, idx) => {
      const card = cards[idx];
      if (!card) return;
      const trains = state.trains.filter(t => t.lineId === line.id).length;
      const perTrain = Math.round((line.revMonth || 0) / Math.max(1, trains));
      let pill = card.querySelector('.v475-roi-pill');
      if (!pill) {
        const metaRow = card.querySelector('.flex.items-center.justify-between.text-\\[10px\\].font-mono-num');
        if (!metaRow) return;
        pill = document.createElement('span');
        pill.className = 'v475-roi-pill';
        metaRow.appendChild(pill);
      }
      const cls = perTrain >= 120 ? 'v475-roi-high' : perTrain >= 45 ? 'v475-roi-mid' : 'v475-roi-low';
      pill.className = 'v475-roi-pill ' + cls;
      pill.textContent = isEn() ? `$${perTrain}M/tr` : `$${perTrain}M/列`;
      pill.title = isEn() ? 'Monthly revenue per active trainset' : '本月單列平均營收效率';
    });
  }

  function tick() {
    injectAutoNightToggle();
    runAutoNightTick();
    updateLineEfficiencyBadges();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      tick();
      setInterval(tick, 1800);
    });
  } else {
    tick();
    setInterval(tick, 1800);
  }
})();
