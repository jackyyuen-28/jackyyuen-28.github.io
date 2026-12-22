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
