/* ==========================================================================
   V50.0 Cross-Device (Desktop + Mobile) & Smoothness Engine
   1. Mobile bottom-sheet drawer controller & thumb FAB (<= 768px)
   2. GPU idle pause when splash or fullscreen modals cover #map-canvas
   3. Adaptive FPS monitor -> auto-caps DPR & shadows on slow GPUs
   4. Debounced mobile viewport resize guard
   ========================================================================== */
(function () {
  'use strict';

  const MOBILE_BP = 768;
  let mobileCollapsedInit = false;

  function isMobile() {
    return window.innerWidth <= MOBILE_BP;
  }

  function isEn() {
    return (document.documentElement.lang || '').toLowerCase().startsWith('en');
  }

  /* ---------- 1. Mobile Drawer FAB & Auto-Collapse ---------- */
  function syncMobileFab() {
    let fab = document.getElementById('v50-mobile-drawer-fab');
    if (!fab) {
      fab = document.createElement('button');
      fab.id = 'v50-mobile-drawer-fab';
      fab.type = 'button';
      fab.addEventListener('click', () => {
        document.body.classList.toggle('v8-drawer-collapsed');
        syncMobileFab();
      });
      document.body.appendChild(fab);
    }

    if (isMobile() && !mobileCollapsedInit) {
      mobileCollapsedInit = true;
      document.body.classList.add('v8-drawer-collapsed');
    }

    const collapsed = document.body.classList.contains('v8-drawer-collapsed');
    fab.classList.toggle('open', !collapsed);
    const en = isEn();
    fab.textContent = collapsed
      ? (en ? '📋 Dispatch' : '📋 調度面板')
      : (en ? '✕ Hide Panel' : '✕ 收起面板');
  }

  // Expose helper so tapping a city or build action can open mobile sheet cleanly if desired
  window.V50_OPEN_MOBILE_DRAWER = function () {
    if (isMobile()) {
      document.body.classList.remove('v8-drawer-collapsed');
      syncMobileFab();
    }
  };

  /* ---------- 2. GPU Idle Pause When Covered by Splash or Fullscreen Modal ---------- */
  function isVisibleOverlay(el) {
    if (!el) return false;
    if (el.classList.contains('hidden')) return false;
    const cs = window.getComputedStyle(el);
    return cs.display !== 'none' && cs.visibility !== 'hidden' && parseFloat(cs.opacity || '1') > 0.05;
  }

  function updateMapDrawPause() {
    if (document.hidden) {
      window.__V50_PAUSE_MAP_DRAW = true;
      return;
    }
    const splash = document.getElementById('v7-cover-splash');
    const portalOpen = document.body.classList.contains('v47-portal-open') || document.body.classList.contains('v21-portal-open');
    if (portalOpen || (splash && !splash.classList.contains('hidden') && !splash.classList.contains('v21-portal-closed') && !splash.classList.contains('v47-portal-closed') && isVisibleOverlay(splash))) {
      window.__V50_PAUSE_MAP_DRAW = true;
      return;
    }
    const modals = [
      document.getElementById('v34-transit-modal'),
      document.getElementById('v48-chronicle-backdrop'),
      document.getElementById('v49-corridors-backdrop'),
      document.getElementById('v16-portal-backdrop'),
      document.getElementById('v43-backdrop'),
      document.getElementById('v44-backdrop'),
      document.getElementById('v45-backdrop'),
      document.getElementById('v46-backdrop'),
      document.getElementById('assets-modal')
    ];
    for (const m of modals) {
      if (isVisibleOverlay(m)) {
        window.__V50_PAUSE_MAP_DRAW = true;
        return;
      }
    }
    window.__V50_PAUSE_MAP_DRAW = false;
  }

  /* ---------- 3. Adaptive FPS Auto-Tuner ---------- */
  let slowStreak = 0;
  let lastRaf = 0;
  let sampleFrames = 0;
  let sampleStart = 0;
  let lowPowerApplied = false;

  function fpsProbe(ts) {
    if (!window.__V50_PAUSE_MAP_DRAW && !document.hidden) {
      if (!sampleStart) sampleStart = ts;
      sampleFrames++;
      const elapsed = ts - sampleStart;
      if (elapsed >= 1500) {
        const fps = (sampleFrames * 1000) / elapsed;
        if (fps < 32) {
          slowStreak++;
          if (slowStreak >= 2 && !lowPowerApplied) {
            lowPowerApplied = true;
            window.__V50_DPR_CAP = 1.0;
            document.documentElement.classList.add('v50-low-power');
            window.dispatchEvent(new Event('resize'));
          }
        } else {
          slowStreak = 0;
        }
        sampleStart = ts;
        sampleFrames = 0;
      }
    } else {
      sampleStart = 0;
      sampleFrames = 0;
    }
    lastRaf = ts;
    if (!lowPowerApplied) requestAnimationFrame(fpsProbe);
  }

  /* ---------- 4. Init & Listeners ---------- */
  function init() {
    if (isMobile()) {
      window.__V50_DPR_CAP = 1.0;
    }
    syncMobileFab();
    updateMapDrawPause();

    setInterval(() => {
      updateMapDrawPause();
      syncMobileFab();
    }, 350);

    document.addEventListener('visibilitychange', updateMapDrawPause);

    let resizeTimer = null;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        if (isMobile()) window.__V50_DPR_CAP = 1.0;
        else if (!lowPowerApplied) window.__V50_DPR_CAP = 1.5;
        syncMobileFab();
      }, 120);
    }, { passive: true });

    requestAnimationFrame(fpsProbe);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
