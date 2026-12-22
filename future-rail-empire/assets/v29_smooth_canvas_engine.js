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
