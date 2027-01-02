(function () {
  "use strict";

  var NAMESPACE = "jackyyuen-28-github-io";
  var ABACUS_BASE = "https://abacus.jasoncameron.dev";

  function getPageKey() {
    var path = (window.location.pathname || "/")
      .replace(/\/index\.html$/i, "")
      .replace(/\.html$/i, "")
      .replace(/^\/+|\/+$/g, "");
    if (!path) return "home";
    return path.toLowerCase().replace(/[^a-z0-9_-]+/g, "-").slice(0, 64) || "home";
  }

  function isLocalPreview() {
    var host = window.location.hostname || "";
    return (
      window.location.protocol === "file:" ||
      host === "localhost" ||
      host === "127.0.0.1" ||
      host === ""
    );
  }

  function formatNumber(n) {
    try {
      return Number(n).toLocaleString("en-US");
    } catch (_) {
      return String(n);
    }
  }

  function isDarkBackground() {
    try {
      var bg = window.getComputedStyle(document.body).backgroundColor;
      var m = bg && bg.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
      if (!m) return false;
      if (m[4] !== undefined && parseFloat(m[4]) === 0) {
        bg = window.getComputedStyle(document.documentElement).backgroundColor;
        m = bg && bg.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
        if (!m) return false;
      }
      var r = parseInt(m[1], 10);
      var g = parseInt(m[2], 10);
      var b = parseInt(m[3], 10);
      var lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
      return lum < 0.45;
    } catch (_) {
      return false;
    }
  }

  function renderCount(value) {
    var num = parseInt(value, 10);
    if (!isFinite(num) || num < 0) return;

    var label = "Views \u00b7 " + formatNumber(num);
    var slot = document.getElementById("jy-view-counter");

    if (slot) {
      slot.textContent = label;
      slot.hidden = false;
      slot.style.opacity = "0";
      slot.style.transition = "opacity 0.35s ease";
      requestAnimationFrame(function () {
        slot.style.opacity = "1";
      });
      return;
    }

    var dark = isDarkBackground();
    var styleId = "jy-view-counter-style";
    if (!document.getElementById(styleId)) {
      var st = document.createElement("style");
      st.id = styleId;
      st.textContent =
        "#jy-view-counter-badge{position:fixed;right:14px;bottom:10px;z-index:2147483000;" +
        "pointer-events:none;user-select:none;font-family:'JetBrains Mono',ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;" +
        "font-size:10.5px;letter-spacing:0.08em;line-height:1;padding:5px 9px;border-radius:999px;" +
        "opacity:0;transition:opacity 0.35s ease;backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);}" +
        "@media print{#jy-view-counter-badge,#jy-view-counter{display:none!important;}}";
      document.head.appendChild(st);
    }

    var badge = document.getElementById("jy-view-counter-badge");
    if (!badge) {
      badge = document.createElement("div");
      badge.id = "jy-view-counter-badge";
      badge.setAttribute("aria-label", label);
      document.body.appendChild(badge);
    }

    badge.textContent = label;
    if (dark) {
      badge.style.color = "rgba(244, 242, 238, 0.72)";
      badge.style.background = "rgba(18, 18, 16, 0.52)";
      badge.style.border = "1px solid rgba(244, 242, 238, 0.14)";
    } else {
      badge.style.color = "rgba(18, 18, 16, 0.58)";
      badge.style.background = "rgba(250, 249, 246, 0.78)";
      badge.style.border = "1px solid rgba(18, 18, 16, 0.12)";
    }

    requestAnimationFrame(function () {
      badge.style.opacity = "1";
    });
  }

  function fetchAbacus(key, readOnly) {
    var action = readOnly ? "get" : "hit";
    var url = ABACUS_BASE + "/" + action + "/" + encodeURIComponent(NAMESPACE) + "/" + encodeURIComponent(key);

    var controller = typeof AbortController !== "undefined" ? new AbortController() : null;
    var timer = controller ? setTimeout(function () { controller.abort(); }, 5000) : null;

    return fetch(url, {
      method: "GET",
      mode: "cors",
      cache: "no-store",
      signal: controller ? controller.signal : undefined
    })
      .then(function (res) {
        if (timer) clearTimeout(timer);
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json();
      })
      .then(function (data) {
        if (data && typeof data.value === "number") return data.value;
        throw new Error("Invalid payload");
      });
  }

  function fetchBusuanziFallback() {
    return new Promise(function (resolve, reject) {
      var cbName = "__jyBsz_" + Math.floor(Math.random() * 1e9);
      var script = document.createElement("script");
      var settled = false;

      var cleanup = function () {
        try { delete window[cbName]; } catch (_) { window[cbName] = undefined; }
        if (script.parentNode) script.parentNode.removeChild(script);
      };

      var timer = setTimeout(function () {
        if (settled) return;
        settled = true;
        cleanup();
        reject(new Error("Busuanzi timeout"));
      }, 5000);

      window[cbName] = function (data) {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        cleanup();
        if (data && typeof data.page_pv === "number") {
          resolve(data.page_pv);
        } else {
          reject(new Error("Invalid busuanzi data"));
        }
      };

      script.onerror = function () {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        cleanup();
        reject(new Error("Busuanzi load error"));
      };

      script.async = true;
      script.src = "https://busuanzi.ibruce.info/busuanzi?jsonpCallback=" + cbName;
      document.head.appendChild(script);
    });
  }

  function init() {
    var key = getPageKey();
    var readOnly = isLocalPreview();

    fetchAbacus(key, readOnly)
      .catch(function () {
        if (readOnly) return null;
        return fetchBusuanziFallback();
      })
      .then(function (count) {
        if (typeof count === "number") renderCount(count);
      })
      .catch(function () {
        /* Fail silently to keep pages clean */
      });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
