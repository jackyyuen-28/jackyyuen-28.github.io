// modern-piece-renderer.js — High-DPI Raster Token Renderer (Generated & Public-Domain Art) for 16 Modern Units
(function (global) {
  'use strict';

  const UNIT_LABELS = {
    c2: 'HQ',
    mbt: 'MBT',
    mech: 'MECH',
    atgm: 'ATGM',
    specops: 'SPEC',
    guerrilla: 'GUER',
    mlrs: 'MLRS',
    sam: 'SAM',
    ew: 'EW',
    helo: 'HELO',
    sead: 'SEAD',
    stealth: 'STLH',
    ucav: 'UCAV',
    aegis: 'AEGIS',
    missile_boat: 'FAC',
    vip: 'VIP'
  };

  const IMAGE_CACHE = {};
  let preloadStarted = false;

  function getUnitImagePath(type) {
    return `assets/units/${type}.jpg`;
  }

  function preloadImages() {
    if (preloadStarted || typeof Image === 'undefined') return;
    preloadStarted = true;
    for (const type of Object.keys(UNIT_LABELS)) {
      const img = new Image();
      img.decoding = 'async';
      const entry = { img, loaded: false, error: false };
      img.onload = () => { entry.loaded = true; };
      img.onerror = () => { entry.error = true; };
      img.src = getUnitImagePath(type);
      IMAGE_CACHE[type] = entry;
    }
  }

  if (typeof window !== 'undefined') preloadImages();

  function traceTokenPath(ctx, type, cx, cy, r) {
    ctx.beginPath();
    const isAir = type === 'helo' || type === 'sead' || type === 'stealth' || type === 'ucav';
    const isSea = type === 'aegis' || type === 'missile_boat';
    if (isAir) {
      for (let i = 0; i < 6; i++) {
        const ang = (Math.PI / 3) * i - Math.PI / 6;
        const px = cx + Math.cos(ang) * r * 1.05;
        const py = cy + Math.sin(ang) * r * 1.05;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
    } else if (isSea) {
      ctx.moveTo(cx, cy - r * 1.06);
      ctx.lineTo(cx + r * 1.06, cy);
      ctx.lineTo(cx, cy + r * 1.06);
      ctx.lineTo(cx - r * 1.06, cy);
      ctx.closePath();
    } else {
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
    }
  }

  function drawUnit(ctx, piece, x, y, size, filterMode, timeSec) {
    const cx = x + size * 0.5;
    const cy = y + size * 0.5;
    const r = size * 0.41;
    const isBlue = piece.side === 'blue';

    let baseFill = isBlue ? '#1d4ed8' : '#b91c1c';
    let rimColor = isBlue ? '#60a5fa' : '#f87171';
    let tintColor = isBlue ? 'rgba(29, 78, 216, 0.28)' : 'rgba(185, 28, 28, 0.34)';
    let iconColor = '#f8fafc';

    if (filterMode === 'norad') {
      baseFill = isBlue ? '#064e3b' : '#451a03';
      rimColor = isBlue ? '#34d399' : '#fbbf24';
      tintColor = isBlue ? 'rgba(16, 185, 129, 0.34)' : 'rgba(217, 119, 6, 0.34)';
      iconColor = isBlue ? '#a7f3d0' : '#fde68a';
    } else if (filterMode === 'flir') {
      baseFill = isBlue ? '#d4d4d8' : '#52525b';
      rimColor = isBlue ? '#ffffff' : '#d4d4d8';
      tintColor = isBlue ? 'rgba(255, 255, 255, 0.16)' : 'rgba(24, 24, 27, 0.30)';
      iconColor = '#09090b';
    }

    ctx.save();

    if (piece.stealthed) {
      ctx.globalAlpha = 0.68;
    } else if (piece.actedThisTurn) {
      ctx.globalAlpha = 0.76;
    }

    // Drop shadow
    traceTokenPath(ctx, piece.type, cx, cy + 2.5, r);
    ctx.fillStyle = 'rgba(0,0,0,0.58)';
    ctx.fill();

    // Base fill inside clipped token
    ctx.save();
    traceTokenPath(ctx, piece.type, cx, cy, r);
    ctx.clip();

    const grad = ctx.createRadialGradient(cx - r * 0.2, cy - r * 0.25, r * 0.08, cx, cy, r * 1.15);
    grad.addColorStop(0, rimColor);
    grad.addColorStop(0.28, baseFill);
    grad.addColorStop(1, '#070b12');
    ctx.fillStyle = grad;
    ctx.fillRect(cx - r * 1.2, cy - r * 1.2, r * 2.4, r * 2.4);

    // Draw generated / public-domain raster artwork cover-cropped inside token
    const cached = IMAGE_CACHE[piece.type];
    if (cached && cached.loaded && !cached.error) {
      const iw = cached.img.naturalWidth || 1;
      const ih = cached.img.naturalHeight || 1;
      const box = r * 2.08;
      const scale = Math.max(box / iw, box / ih);
      const dw = iw * scale;
      const dh = ih * scale;
      if (filterMode === 'norad') {
        ctx.filter = 'grayscale(1) contrast(1.25) brightness(0.95)';
      } else if (filterMode === 'flir') {
        ctx.filter = 'grayscale(1) contrast(1.4) brightness(1.08)';
      }
      ctx.drawImage(cached.img, cx - dw * 0.5, cy - dh * 0.5 - r * 0.05, dw, dh);
      ctx.filter = 'none';
      // Subtle faction color wash so Blue/Red read instantly
      ctx.fillStyle = tintColor;
      ctx.fillRect(cx - r * 1.2, cy - r * 1.2, r * 2.4, r * 2.4);
    } else {
      // Fallback silhouette only while loading
      ctx.fillStyle = iconColor;
      ctx.strokeStyle = iconColor;
      ctx.lineWidth = 1.6;
      drawSilhouette(ctx, piece.type, cx, cy - size * 0.04, r * 0.58, timeSec);
    }

    // Bottom dark label ribbon inside token for instant unit code legibility
    const barH = Math.max(12, Math.round(size * 0.21));
    ctx.fillStyle = piece.side === 'blue' ? 'rgba(9, 25, 58, 0.88)' : 'rgba(62, 11, 14, 0.88)';
    if (filterMode === 'norad') ctx.fillStyle = isBlue ? 'rgba(6, 52, 39, 0.90)' : 'rgba(56, 28, 7, 0.90)';
    if (filterMode === 'flir') ctx.fillStyle = isBlue ? 'rgba(24, 24, 27, 0.86)' : 'rgba(9, 9, 11, 0.92)';
    ctx.fillRect(cx - r * 1.2, cy + r * 0.34, r * 2.4, barH + r * 0.3);

    ctx.font = `800 ${Math.max(8, Math.round(size * 0.14))}px "JetBrains Mono", monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = filterMode === 'norad' ? (isBlue ? '#a7f3d0' : '#fde68a') : '#f8fafc';
    ctx.fillText(UNIT_LABELS[piece.type] || piece.type.toUpperCase(), cx, cy + r * 0.58);

    ctx.restore();

    // Outer metallic faction rim
    traceTokenPath(ctx, piece.type, cx, cy, r);
    ctx.lineWidth = piece.type === 'c2' ? 3.2 : 2.3;
    ctx.strokeStyle = piece.type === 'c2' ? '#fbbf24' : rimColor;
    if (piece.stealthed) ctx.setLineDash([4, 3]);
    ctx.stroke();
    ctx.setLineDash([]);

    // Thin inner glow ring
    traceTokenPath(ctx, piece.type, cx, cy, r - 1.8);
    ctx.lineWidth = 0.8;
    ctx.strokeStyle = 'rgba(255,255,255,0.28)';
    ctx.stroke();

    ctx.restore();

    // STATUS BADGES (drawn at full opacity)
    if (piece.armor) {
      const bx = x + size * 0.17;
      const by = y + size * 0.19;
      ctx.save();
      ctx.fillStyle = '#0ea5e9';
      ctx.strokeStyle = '#e0f2fe';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(bx, by - 7);
      ctx.lineTo(bx + 6, by - 4);
      ctx.lineTo(bx + 5, by + 3);
      ctx.lineTo(bx, by + 7);
      ctx.lineTo(bx - 5, by + 3);
      ctx.lineTo(bx - 6, by - 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    } else if (piece.maxArmor) {
      const bx = x + size * 0.17;
      const by = y + size * 0.19;
      ctx.save();
      ctx.fillStyle = '#78350f';
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.arc(bx, by, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    if (piece.cooldown > 0) {
      const bx = x + size * 0.83;
      const by = y + size * 0.19;
      ctx.save();
      ctx.fillStyle = '#b45309';
      ctx.strokeStyle = '#fef3c7';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.arc(bx, by, 6.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fff';
      ctx.font = '800 8px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('CD', bx, by + 0.5);
      ctx.restore();
    }

    if (piece.designated) {
      const pulse = 0.86 + 0.14 * Math.sin((timeSec || 0) * 8);
      ctx.save();
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 1.12 * pulse, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - r * 1.25, cy); ctx.lineTo(cx - r * 0.75, cy);
      ctx.moveTo(cx + r * 0.75, cy); ctx.lineTo(cx + r * 1.25, cy);
      ctx.moveTo(cx, cy - r * 1.25); ctx.lineTo(cx, cy - r * 0.75);
      ctx.moveTo(cx, cy + r * 0.75); ctx.lineTo(cx, cy + r * 1.25);
      ctx.stroke();
      ctx.restore();
    }

    if (piece.actedThisTurn) {
      ctx.save();
      ctx.fillStyle = '#334155';
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.arc(x + size * 0.83, y + size * 0.83, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawSilhouette(ctx, type, cx, cy, s, timeSec) {
    ctx.save();
    ctx.translate(cx, cy);
    switch (type) {
      case 'c2':
        ctx.beginPath();
        for (let i = 0; i < 10; i++) {
          const rad = i % 2 === 0 ? s * 0.95 : s * 0.42;
          const a = (Math.PI / 5) * i - Math.PI / 2;
          if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
          else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
        }
        ctx.closePath(); ctx.fill(); break;
      case 'mbt':
        ctx.fillRect(-s * 0.8, -s * 0.1, s * 1.6, s * 0.65);
        ctx.beginPath(); ctx.arc(0, -s * 0.15, s * 0.45, 0, Math.PI * 2); ctx.fill();
        ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(0, -s * 0.15); ctx.lineTo(s * 0.95, -s * 0.65); ctx.stroke(); break;
      default:
        ctx.beginPath(); ctx.arc(0, 0, s * 0.45, 0, Math.PI * 2); ctx.fill(); break;
    }
    ctx.restore();
  }

  global.ModernPieceRenderer = { drawUnit, UNIT_LABELS, getUnitImagePath, preloadImages };
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { drawUnit, UNIT_LABELS, getUnitImagePath };
  }
})(typeof window !== 'undefined' ? window : globalThis);
