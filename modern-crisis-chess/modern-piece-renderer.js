// modern-piece-renderer.js — Wargame Medal/Chip Quality Token Renderer for 16 Modern Units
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
        const px = cx + Math.cos(ang) * r * 1.06;
        const py = cy + Math.sin(ang) * r * 1.06;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
    } else if (isSea) {
      ctx.moveTo(cx, cy - r * 1.07);
      ctx.lineTo(cx + r * 1.07, cy);
      ctx.lineTo(cx, cy + r * 1.07);
      ctx.lineTo(cx - r * 1.07, cy);
      ctx.closePath();
    } else {
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
    }
  }

  function drawUnit(ctx, piece, x, y, size, filterMode, timeSec) {
    const cx = x + size * 0.5;
    const cy = y + size * 0.5;
    const r = size * 0.415;
    const isBlue = piece.side === 'blue';
    const isHQ = piece.type === 'c2';
    const isVIP = piece.type === 'vip';

    let rimOuter = isBlue ? '#0284c7' : '#b91c1c';
    let rimInner = isBlue ? '#7dd3fc' : '#fca5a5';
    let baseFill = isBlue ? '#1d4ed8' : '#991b1b';
    let tintColor = isBlue ? 'rgba(14, 116, 200, 0.24)' : 'rgba(185, 28, 28, 0.30)';
    let ribbonBg = isBlue ? 'rgba(6, 22, 54, 0.92)' : 'rgba(56, 10, 14, 0.92)';
    let labelFg = '#f8fafc';

    if (isHQ) {
      rimOuter = '#b45309';
      rimInner = '#fde047';
    } else if (isVIP) {
      rimOuter = '#d97706';
      rimInner = '#fcd34d';
    }

    if (filterMode === 'norad') {
      rimOuter = isBlue ? '#059669' : '#b45309';
      rimInner = isBlue ? '#6ee7b7' : '#fcd34d';
      baseFill = isBlue ? '#064e3b' : '#451a03';
      tintColor = isBlue ? 'rgba(16, 185, 129, 0.36)' : 'rgba(217, 119, 6, 0.34)';
      ribbonBg = isBlue ? 'rgba(4, 44, 34, 0.94)' : 'rgba(52, 24, 6, 0.94)';
      labelFg = isBlue ? '#a7f3d0' : '#fde68a';
    } else if (filterMode === 'flir') {
      rimOuter = isBlue ? '#e4e4e7' : '#52525b';
      rimInner = '#ffffff';
      baseFill = isBlue ? '#a1a1aa' : '#3f3f46';
      tintColor = isBlue ? 'rgba(255, 255, 255, 0.14)' : 'rgba(9, 9, 11, 0.32)';
      ribbonBg = isBlue ? 'rgba(24, 24, 27, 0.90)' : 'rgba(9, 9, 11, 0.94)';
      labelFg = '#fafafa';
    }

    ctx.save();

    if (piece.stealthed) ctx.globalAlpha = 0.72;
    else if (piece.actedThisTurn) ctx.globalAlpha = 0.78;

    // 1. Deep elevation shadow so chip floats cleanly above satellite battle map
    ctx.save();
    traceTokenPath(ctx, piece.type, cx, cy + 3.2, r * 1.02);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.78)';
    ctx.shadowBlur = 9;
    ctx.shadowOffsetY = 3;
    ctx.fill();
    ctx.restore();

    // 2. Clipped interior artwork + glass sheen + nameplate ribbon
    ctx.save();
    traceTokenPath(ctx, piece.type, cx, cy, r);
    ctx.clip();

    const grad = ctx.createRadialGradient(cx - r * 0.25, cy - r * 0.3, r * 0.08, cx, cy, r * 1.2);
    grad.addColorStop(0, rimInner);
    grad.addColorStop(0.28, baseFill);
    grad.addColorStop(1, '#070b12');
    ctx.fillStyle = grad;
    ctx.fillRect(cx - r * 1.2, cy - r * 1.2, r * 2.4, r * 2.4);

    const cached = IMAGE_CACHE[piece.type];
    if (cached && cached.loaded && !cached.error) {
      const iw = cached.img.naturalWidth || 1;
      const ih = cached.img.naturalHeight || 1;
      const box = r * 2.12;
      const scale = Math.max(box / iw, box / ih);
      const dw = iw * scale;
      const dh = ih * scale;
      if (filterMode === 'norad') ctx.filter = 'grayscale(1) contrast(1.28) brightness(0.95)';
      else if (filterMode === 'flir') ctx.filter = 'grayscale(1) contrast(1.42) brightness(1.06)';
      ctx.drawImage(cached.img, cx - dw * 0.5, cy - dh * 0.5 - r * 0.06, dw, dh);
      ctx.filter = 'none';
      ctx.fillStyle = tintColor;
      ctx.fillRect(cx - r * 1.2, cy - r * 1.2, r * 2.4, r * 2.4);
    } else {
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.arc(cx, cy - r * 0.08, r * 0.35, 0, Math.PI * 2);
      ctx.fill();
    }

    // Top-arc subtle specular glass sheen
    const sheen = ctx.createLinearGradient(cx, cy - r, cx, cy + r * 0.15);
    sheen.addColorStop(0, 'rgba(255, 255, 255, 0.28)');
    sheen.addColorStop(0.45, 'rgba(255, 255, 255, 0.04)');
    sheen.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = sheen;
    ctx.fillRect(cx - r * 1.2, cy - r * 1.2, r * 2.4, r * 1.35);

    // Bottom dark gradient nameplate ribbon
    const ribGrad = ctx.createLinearGradient(cx, cy + r * 0.26, cx, cy + r);
    ribGrad.addColorStop(0, 'rgba(4, 8, 16, 0.15)');
    ribGrad.addColorStop(0.32, ribbonBg);
    ribGrad.addColorStop(1, ribbonBg);
    ctx.fillStyle = ribGrad;
    ctx.fillRect(cx - r * 1.2, cy + r * 0.26, r * 2.4, r * 0.95);

    // Thin accent stripe atop ribbon
    ctx.fillStyle = rimInner;
    ctx.globalAlpha = 0.7;
    ctx.fillRect(cx - r * 0.72, cy + r * 0.38, r * 1.44, 1);
    ctx.globalAlpha = 1;

    ctx.font = `800 ${Math.max(8, Math.round(size * 0.14))}px "JetBrains Mono", monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(0,0,0,0.95)';
    ctx.shadowBlur = 3;
    ctx.fillStyle = labelFg;
    ctx.fillText(UNIT_LABELS[piece.type] || piece.type.toUpperCase(), cx, cy + r * 0.62);
    ctx.shadowBlur = 0;

    ctx.restore();

    // 3. Double-bevel metallic outer rim
    traceTokenPath(ctx, piece.type, cx, cy, r);
    ctx.lineWidth = isHQ ? 4.2 : 3.2;
    ctx.strokeStyle = rimOuter;
    ctx.stroke();

    traceTokenPath(ctx, piece.type, cx, cy, r - 1.1);
    ctx.lineWidth = isHQ ? 1.8 : 1.4;
    ctx.strokeStyle = rimInner;
    if (piece.stealthed) ctx.setLineDash([5, 3]);
    ctx.stroke();
    ctx.setLineDash([]);

    // Holographic pulse ring for stealthed aircraft
    if (piece.stealthed) {
      const sp = 0.6 + 0.4 * Math.sin((timeSec || 0) * 4.5);
      traceTokenPath(ctx, piece.type, cx, cy, r + 2.8);
      ctx.lineWidth = 1.2;
      ctx.strokeStyle = `rgba(56, 189, 248, ${sp * 0.7})`;
      ctx.setLineDash([3, 3]);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    ctx.restore();

    // 4. STATUS BADGES (always crisp full opacity)
    if (piece.armor) {
      const bx = x + size * 0.16;
      const by = y + size * 0.18;
      ctx.save();
      ctx.shadowColor = '#0ea5e9';
      ctx.shadowBlur = 6;
      ctx.fillStyle = '#0284c7';
      ctx.strokeStyle = '#e0f2fe';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(bx, by - 8);
      ctx.lineTo(bx + 6.5, by - 4.5);
      ctx.lineTo(bx + 5.5, by + 3.2);
      ctx.lineTo(bx, by + 7.8);
      ctx.lineTo(bx - 5.5, by + 3.2);
      ctx.lineTo(bx - 6.5, by - 4.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    } else if (piece.maxArmor) {
      const bx = x + size * 0.16;
      const by = y + size * 0.18;
      ctx.save();
      ctx.fillStyle = '#78350f';
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(bx, by, 5.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(bx - 2.5, by - 2.5); ctx.lineTo(bx + 2.5, by + 2.5);
      ctx.stroke();
      ctx.restore();
    }

    if (piece.cooldown > 0) {
      const bx = x + size * 0.84;
      const by = y + size * 0.18;
      ctx.save();
      ctx.fillStyle = '#b45309';
      ctx.strokeStyle = '#fef3c7';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(bx, by, 7.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fff';
      ctx.font = '800 8px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('CD', bx, by + 0.5);
      ctx.restore();
    }

    // Pulsing corner-bracket laser designation lock-on reticle
    if (piece.designated) {
      const pulse = 0.88 + 0.12 * Math.sin((timeSec || 0) * 8);
      const d = r * 1.15 * pulse;
      const br = 7;
      ctx.save();
      ctx.strokeStyle = '#ef4444';
      ctx.shadowColor = '#ef4444';
      ctx.shadowBlur = 8;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(cx - d, cy - d + br); ctx.lineTo(cx - d, cy - d); ctx.lineTo(cx - d + br, cy - d);
      ctx.moveTo(cx + d - br, cy - d); ctx.lineTo(cx + d, cy - d); ctx.lineTo(cx + d, cy - d + br);
      ctx.moveTo(cx - d, cy + d - br); ctx.lineTo(cx - d, cy + d); ctx.lineTo(cx - d + br, cy + d);
      ctx.moveTo(cx + d - br, cy + d); ctx.lineTo(cx + d, cy + d); ctx.lineTo(cx + d, cy + d - br);
      ctx.stroke();
      ctx.restore();
    }

    if (piece.actedThisTurn) {
      const bx = x + size * 0.84;
      const by = y + size * 0.84;
      ctx.save();
      ctx.fillStyle = '#1e293b';
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(bx, by, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(bx - 2.6, by + 0.2); ctx.lineTo(bx - 0.5, by + 2.4); ctx.lineTo(bx + 3, by - 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  global.ModernPieceRenderer = { drawUnit, UNIT_LABELS, getUnitImagePath, preloadImages };
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { drawUnit, UNIT_LABELS, getUnitImagePath };
  }
})(typeof window !== 'undefined' ? window : globalThis);
