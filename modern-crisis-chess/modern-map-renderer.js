// modern-map-renderer.js — Continuous Procedural Terrain Canvas Renderer + Satellite/NORAD/FLIR Filters
(function (global) {
  'use strict';

  const BIOME_PALETTES = {
    desert:   { land: [168, 138, 92],  hi: [194, 165, 114], sea: [18, 62, 92],  forest: [92, 110, 62],  mtn: [122, 94, 68] },
    jungle:   { land: [58, 96, 52],    hi: [76, 120, 64],   sea: [16, 68, 86],  forest: [28, 68, 36],   mtn: [72, 84, 64] },
    snow:     { land: [168, 184, 198], hi: [204, 218, 230], sea: [22, 46, 74],  forest: [68, 98, 90],   mtn: [110, 126, 144] },
    urban:    { land: [82, 92, 100],   hi: [106, 116, 126], sea: [20, 56, 82],  forest: [48, 82, 54],   mtn: [74, 78, 86] },
    maritime: { land: [96, 122, 84],   hi: [126, 148, 102], sea: [12, 48, 84],  forest: [42, 84, 48],   mtn: [92, 98, 92] },
    steppe:   { land: [114, 126, 78],  hi: [142, 152, 96],  sea: [20, 58, 88],  forest: [44, 78, 44],   mtn: [96, 94, 86] }
  };

  function hash2(x, y, seed) {
    let n = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453123;
    return n - Math.floor(n);
  }

  function smoothNoise(x, y, seed) {
    const ix = Math.floor(x), iy = Math.floor(y);
    const fx = x - ix, fy = y - iy;
    const ux = fx * fx * (3 - 2 * fx);
    const uy = fy * fy * (3 - 2 * fy);
    const a = hash2(ix, iy, seed);
    const b = hash2(ix + 1, iy, seed);
    const c = hash2(ix, iy + 1, seed);
    const d = hash2(ix + 1, iy + 1, seed);
    return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
  }

  function fbm(x, y, seed) {
    return smoothNoise(x, y, seed) * 0.55 +
           smoothNoise(x * 2.1, y * 2.1, seed + 17) * 0.30 +
           smoothNoise(x * 4.3, y * 4.3, seed + 31) * 0.15;
  }

  class ModernMapRenderer {
    constructor() {
      this.terrainCache = null;
      this.cacheKey = '';
    }

    buildTerrainCache(state, width, height, filterMode) {
      const key = `${state.levelId}_${state.tideState || 0}_${width}_${height}_${filterMode}`;
      if (this.terrainCache && this.cacheKey === key) return this.terrainCache;

      const off = document.createElement('canvas');
      off.width = width;
      off.height = height;
      const ctx = off.getContext('2d');
      const cell = width / 8;
      const pal = BIOME_PALETTES[state.biome] || BIOME_PALETTES.steppe;
      let seed = 13;
      for (let i = 0; i < state.levelId.length; i++) seed = (seed * 31 + state.levelId.charCodeAt(i)) % 997;

      // Pixel-level continuous procedural terrain with contour lines
      const img = ctx.createImageData(width, height);
      const data = img.data;
      const map = state.map;

      for (let py = 0; py < height; py++) {
        const gr = Math.min(7, Math.floor(py / cell));
        for (let px = 0; px < width; px++) {
          const gc = Math.min(7, Math.floor(px / cell));
          const ch = map[gr][gc];
          const nx = (px / width) * 6.5;
          const ny = (py / height) * 6.5;
          const n = fbm(nx, ny, seed);

          let rgb;
          if (ch === '~') {
            rgb = [pal.sea[0] + n * 18, pal.sea[1] + n * 28, pal.sea[2] + n * 34];
          } else if (ch === 'b') {
            rgb = [174 + n * 24, 156 + n * 20, 112 + n * 18];
          } else if (ch === 'f') {
            rgb = [pal.forest[0] + n * 22, pal.forest[1] + n * 32, pal.forest[2] + n * 16];
          } else if (ch === 'm') {
            rgb = [pal.mtn[0] + n * 48, pal.mtn[1] + n * 44, pal.mtn[2] + n * 40];
          } else if (ch === 'c' || ch === 'C' || ch === 'u') {
            const base = ch === 'u' ? 66 : ch === 'C' ? 112 : 92;
            rgb = [base + n * 22, base + n * 20, base + 6 + n * 22];
          } else if (ch === 'a') {
            rgb = [72 + n * 12, 78 + n * 14, 88 + n * 14];
          } else {
            rgb = [
              pal.land[0] + (pal.hi[0] - pal.land[0]) * n,
              pal.land[1] + (pal.hi[1] - pal.land[1]) * n,
              pal.land[2] + (pal.hi[2] - pal.land[2]) * n
            ];
          }

          // Topographic contour lines
          const contour = Math.abs(((n * 7) % 1) - 0.5);
          if (contour < 0.032 && ch !== '~') {
            rgb[0] *= 0.84; rgb[1] *= 0.84; rgb[2] *= 0.84;
          }

          // Filter transforms
          let R = rgb[0], G = rgb[1], B = rgb[2];
          if (filterMode === 'norad') {
            const lum = (R * 0.3 + G * 0.59 + B * 0.11);
            R = lum * 0.08;
            G = Math.min(255, lum * 0.92 + (ch === '~' ? 8 : 24));
            B = lum * 0.24;
          } else if (filterMode === 'flir') {
            const lum = (R * 0.3 + G * 0.59 + B * 0.11) * 0.72;
            R = lum; G = lum; B = lum;
          }

          const idx = (py * width + px) * 4;
          data[idx] = Math.max(0, Math.min(255, R));
          data[idx + 1] = Math.max(0, Math.min(255, G));
          data[idx + 2] = Math.max(0, Math.min(255, B));
          data[idx + 3] = 255;
        }
      }
      ctx.putImageData(img, 0, 0);

      // Subtle tactical grid & terrain feature icons
      ctx.strokeStyle = filterMode === 'norad' ? 'rgba(52,211,153,0.18)' : 'rgba(255,255,255,0.13)';
      ctx.lineWidth = 1;
      for (let i = 1; i < 8; i++) {
        ctx.beginPath(); ctx.moveTo(i * cell, 0); ctx.lineTo(i * cell, height); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, i * cell); ctx.lineTo(width, i * cell); ctx.stroke();
      }

      // Draw crisp terrain landmarks per tile
      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
          this.drawTerrainLandmark(ctx, map[r][c], c * cell, r * cell, cell, filterMode);
        }
      }

      this.terrainCache = off;
      this.cacheKey = key;
      return off;
    }

    drawTerrainLandmark(ctx, ch, x, y, cell, filterMode) {
      const cx = x + cell * 0.5;
      const cy = y + cell * 0.5;
      ctx.save();
      ctx.font = `700 ${Math.max(9, Math.round(cell * 0.15))}px "JetBrains Mono", monospace`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';

      const tag = (txt, bg, fg) => {
        ctx.fillStyle = filterMode === 'norad' ? 'rgba(6,78,59,0.85)' : bg;
        ctx.fillRect(x + 3, y + 3, cell * 0.44, cell * 0.22);
        ctx.fillStyle = filterMode === 'norad' ? '#6ee7b7' : fg;
        ctx.fillText(txt, x + 5, y + 4);
      };

      if (ch === 'f') {
        ctx.fillStyle = filterMode === 'norad' ? 'rgba(52,211,153,0.35)' : 'rgba(15,48,22,0.55)';
        for (let i = 0; i < 3; i++) {
          ctx.beginPath();
          ctx.arc(x + cell * (0.28 + i * 0.22), y + cell * (0.65 - (i % 2) * 0.2), cell * 0.14, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (ch === 'm') {
        ctx.strokeStyle = filterMode === 'norad' ? 'rgba(110,231,183,0.55)' : 'rgba(255,255,255,0.45)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(x + cell * 0.15, y + cell * 0.78);
        ctx.lineTo(cx, y + cell * 0.22);
        ctx.lineTo(x + cell * 0.85, y + cell * 0.78);
        ctx.stroke();
      } else if (ch === 'c') {
        ctx.fillStyle = 'rgba(203,213,225,0.28)';
        ctx.fillRect(x + cell * 0.18, y + cell * 0.25, cell * 0.26, cell * 0.5);
        ctx.fillRect(x + cell * 0.52, y + cell * 0.35, cell * 0.3, cell * 0.4);
      } else if (ch === 'u') {
        ctx.strokeStyle = 'rgba(251,191,36,0.55)';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(x + cell * 0.2, y + cell * 0.3, cell * 0.6, cell * 0.45);
        tag('RUIN', 'rgba(71,85,105,0.75)', '#e2e8f0');
      } else if (ch === 'C') {
        ctx.strokeStyle = 'rgba(248,113,113,0.7)';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(x + 2, y + 2, cell - 4, cell - 4);
        tag('CIV', 'rgba(153,27,27,0.85)', '#fecaca');
      } else if (ch === 'R') {
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(cx, cy, cell * 0.26, 0, Math.PI * 2); ctx.stroke();
        tag('RADAR', 'rgba(3,105,161,0.85)', '#e0f2fe');
      } else if (ch === 'T') {
        ctx.fillStyle = '#090d16';
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.arc(cx, cy, cell * 0.22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        tag('TUNL', 'rgba(146,64,14,0.88)', '#fde68a');
      } else if (ch === 'O') {
        tag('OIL', 'rgba(30,41,59,0.9)', '#fbbf24');
      } else if (ch === 'B') {
        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 2;
        ctx.strokeRect(x + cell * 0.2, y + cell * 0.25, cell * 0.6, cell * 0.5);
        tag('BNKR', 'rgba(51,65,85,0.85)', '#f8fafc');
      } else if (ch === 'F') {
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 3]);
        ctx.strokeRect(x + 4, y + 4, cell - 8, cell - 8);
        ctx.setLineDash([]);
        tag('OBJ', 'rgba(180,83,9,0.9)', '#fef3c7');
      } else if (ch === 'x') {
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(x + cell * 0.25, y + cell * 0.25); ctx.lineTo(x + cell * 0.75, y + cell * 0.75);
        ctx.moveTo(x + cell * 0.75, y + cell * 0.25); ctx.lineTo(x + cell * 0.25, y + cell * 0.75);
        ctx.stroke();
        tag('MINE', 'rgba(127,29,29,0.85)', '#fca5a5');
      } else if (ch === 'a') {
        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 4]);
        ctx.beginPath(); ctx.moveTo(x + cell * 0.15, cy); ctx.lineTo(x + cell * 0.85, cy); ctx.stroke();
        ctx.setLineDash([]);
        tag('AIRB', 'rgba(15,118,110,0.88)', '#ccfbf1');
      }
      ctx.restore();
    }

    renderBoard(ctx, state, options, timeSec, vfx) {
      const width = ctx.canvas.width;
      const height = ctx.canvas.height;
      const cell = width / 8;
      const filterMode = options.filterMode || 'satellite';

      // 1. Cached terrain base
      const bg = this.buildTerrainCache(state, width, height, filterMode);
      ctx.drawImage(bg, 0, 0);

      // 2. Tunnel subterranean dashed links
      const tunnels = [];
      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
          if (state.map[r][c] === 'T') tunnels.push({ r, c });
        }
      }
      if (tunnels.length >= 2) {
        ctx.save();
        ctx.strokeStyle = 'rgba(251, 191, 36, 0.45)';
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 6]);
        for (let i = 0; i < tunnels.length; i++) {
          for (let j = i + 1; j < tunnels.length; j++) {
            ctx.beginPath();
            ctx.moveTo((tunnels[i].c + 0.5) * cell, (tunnels[i].r + 0.5) * cell);
            ctx.lineTo((tunnels[j].c + 0.5) * cell, (tunnels[j].r + 0.5) * cell);
            ctx.stroke();
          }
        }
        ctx.restore();
      }

      // 3. Burning oil smoke tiles
      if (state.smokeTiles && state.smokeTiles.length) {
        for (const s of state.smokeTiles) {
          const sx = (s.c + 0.5) * cell;
          const sy = (s.r + 0.5) * cell;
          const pulse = Math.sin(timeSec * 2 + s.r + s.c) * 4;
          ctx.save();
          const grad = ctx.createRadialGradient(sx, sy, 4, sx, sy, cell * 0.65);
          grad.addColorStop(0, 'rgba(30,30,35,0.78)');
          grad.addColorStop(0.6, 'rgba(75,65,55,0.45)');
          grad.addColorStop(1, 'rgba(20,20,25,0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(sx + pulse * 0.5, sy - Math.abs(pulse) * 0.5, cell * 0.62, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      // 4. EW Jammer purple-blue ripple zones
      if (options.showEw) {
        for (const p of state.pieces) {
          if (p.type !== 'ew') continue;
          const minR = Math.max(0, p.r - 2), maxR = Math.min(7, p.r + 2);
          const minC = Math.max(0, p.c - 2), maxC = Math.min(7, p.c + 2);
          ctx.save();
          ctx.fillStyle = p.side === 'blue' ? 'rgba(139, 92, 246, 0.16)' : 'rgba(192, 132, 252, 0.18)';
          ctx.strokeStyle = 'rgba(167, 139, 250, 0.65)';
          ctx.lineWidth = 1.6;
          ctx.fillRect(minC * cell, minR * cell, (maxC - minC + 1) * cell, (maxR - minR + 1) * cell);
          ctx.strokeRect(minC * cell + 1, minR * cell + 1, (maxC - minC + 1) * cell - 2, (maxR - minR + 1) * cell - 2);
          // Animated ripple ring
          const rip = ((timeSec * 0.8) % 1) * cell * 2.2;
          ctx.globalAlpha = 0.5 * (1 - ((timeSec * 0.8) % 1));
          ctx.beginPath();
          ctx.arc((p.c + 0.5) * cell, (p.r + 0.5) * cell, rip, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
      }

      // 5. SAM / Aegis No-Fly Zone red radar domes (only when active & unjammed)
      if (options.showSam && options.getActiveSamZones) {
        const activeSams = options.getActiveSamZones(state);
        for (const sam of activeSams) {
          const minR = Math.max(0, sam.r - 2), maxR = Math.min(7, sam.r + 2);
          const minC = Math.max(0, sam.c - 2), maxC = Math.min(7, sam.c + 2);
          ctx.save();
          ctx.fillStyle = sam.side === 'red' ? 'rgba(239, 68, 68, 0.17)' : 'rgba(56, 189, 248, 0.13)';
          ctx.strokeStyle = sam.side === 'red' ? 'rgba(248, 113, 113, 0.7)' : 'rgba(56, 189, 248, 0.6)';
          ctx.lineWidth = 1.5;
          ctx.setLineDash([5, 4]);
          ctx.fillRect(minC * cell, minR * cell, (maxC - minC + 1) * cell, (maxR - minR + 1) * cell);
          ctx.strokeRect(minC * cell + 1, minR * cell + 1, (maxC - minC + 1) * cell - 2, (maxR - minR + 1) * cell - 2);
          ctx.setLineDash([]);

          // Rotating radar sweep line
          const sx = (sam.c + 0.5) * cell;
          const sy = (sam.r + 0.5) * cell;
          const ang = (timeSec * 1.9 + sam.r + sam.c) % (Math.PI * 2);
          ctx.strokeStyle = sam.side === 'red' ? 'rgba(252,165,165,0.6)' : 'rgba(125,211,252,0.55)';
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(sx + Math.cos(ang) * cell * 2.1, sy + Math.sin(ang) * cell * 2.1);
          ctx.stroke();
          ctx.restore();
        }
      }

      // 6. Enemy Intent Arrows
      if (options.showIntent && options.enemyIntents && options.enemyIntents.length) {
        ctx.save();
        ctx.strokeStyle = 'rgba(248, 113, 113, 0.72)';
        ctx.fillStyle = 'rgba(248, 113, 113, 0.82)';
        ctx.lineWidth = 2.5;
        for (const mv of options.enemyIntents) {
          const x1 = (mv.fromC + 0.5) * cell, y1 = (mv.fromR + 0.5) * cell;
          const x2 = (mv.toC + 0.5) * cell, y2 = (mv.toR + 0.5) * cell;
          ctx.setLineDash([6, 4]);
          ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
          ctx.setLineDash([]);
          const ang = Math.atan2(y2 - y1, x2 - x1);
          ctx.beginPath();
          ctx.moveTo(x2, y2);
          ctx.lineTo(x2 - 10 * Math.cos(ang - 0.45), y2 - 10 * Math.sin(ang - 0.45));
          ctx.lineTo(x2 - 10 * Math.cos(ang + 0.45), y2 - 10 * Math.sin(ang + 0.45));
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }

      // 7. Advisor Recommended Move Highlight
      if (options.advisorMove) {
        const am = options.advisorMove;
        ctx.save();
        ctx.strokeStyle = '#22d3ee';
        ctx.lineWidth = 3;
        ctx.strokeRect(am.fromC * cell + 3, am.fromR * cell + 3, cell - 6, cell - 6);
        ctx.strokeRect(am.toC * cell + 3, am.toR * cell + 3, cell - 6, cell - 6);
        ctx.restore();
      }

      // 8. Selected piece & legal moves / standoff crosshairs
      if (options.selectedPiece) {
        const sp = options.selectedPiece;
        ctx.save();
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 3;
        ctx.strokeRect(sp.c * cell + 2, sp.r * cell + 2, cell - 4, cell - 4);
        ctx.restore();
      }

      if (options.legalMoves && options.legalMoves.length) {
        const pulse = 0.78 + 0.22 * Math.sin(timeSec * 6.5);
        const byCell = new Map();
        for (const m of options.legalMoves) {
          const k = m.toR + ',' + m.toC;
          if (!byCell.has(k)) byCell.set(k, []);
          byCell.get(k).push(m);
        }
        for (const group of byCell.values()) {
          const ref = group[0];
          const tx = ref.toC * cell, ty = ref.toR * cell;
          const cx = tx + cell * 0.5, cy = ty + cell * 0.5;
          const hasStandoff = group.some(m => m.kind === 'standoff');
          const hasCapture = group.some(m => m.kind === 'move' && m.capture);
          const hasTunnel = group.some(m => m.kind === 'tunnel');
          ctx.save();
          if (hasTunnel) {
            // Cyan portal ring for tunnel teleports
            ctx.fillStyle = `rgba(34, 211, 238, ${0.18 + 0.1 * pulse})`;
            ctx.fillRect(tx + 2, ty + 2, cell - 4, cell - 4);
            ctx.strokeStyle = '#22d3ee';
            ctx.lineWidth = 2.4;
            ctx.beginPath(); ctx.arc(cx, cy, cell * (0.23 + 0.04 * pulse), 0, Math.PI * 2); ctx.stroke();
            ctx.strokeStyle = 'rgba(207, 250, 254, 0.8)';
            ctx.lineWidth = 1.2;
            ctx.setLineDash([4, 3]);
            ctx.beginPath(); ctx.arc(cx, cy, cell * 0.34, 0, Math.PI * 2); ctx.stroke();
            ctx.setLineDash([]);
          } else {
            if (hasCapture) {
              // Amber melee capture frame
              ctx.fillStyle = 'rgba(245, 158, 11, 0.22)';
              ctx.fillRect(tx + 2, ty + 2, cell - 4, cell - 4);
              ctx.strokeStyle = '#fbbf24';
              ctx.lineWidth = 2.4;
              ctx.strokeRect(tx + 3, ty + 3, cell - 6, cell - 6);
            }
            if (hasStandoff) {
              // Pulsing red lock-on reticle for standoff strike
              if (!hasCapture) {
                ctx.fillStyle = `rgba(220, 38, 38, ${0.18 + 0.14 * pulse})`;
                ctx.fillRect(tx + 2, ty + 2, cell - 4, cell - 4);
              }
              ctx.strokeStyle = `rgba(248, 113, 113, ${pulse})`;
              ctx.lineWidth = 2.2;
              const rad = cell * (0.28 + 0.04 * pulse);
              ctx.beginPath();
              ctx.arc(cx, cy, rad, 0, Math.PI * 2);
              ctx.stroke();
              ctx.beginPath();
              ctx.moveTo(cx - cell * 0.4, cy); ctx.lineTo(cx - cell * 0.16, cy);
              ctx.moveTo(cx + cell * 0.16, cy); ctx.lineTo(cx + cell * 0.4, cy);
              ctx.moveTo(cx, cy - cell * 0.4); ctx.lineTo(cx, cy - cell * 0.16);
              ctx.moveTo(cx, cy + cell * 0.16); ctx.lineTo(cx, cy + cell * 0.4);
              ctx.stroke();
              if (hasCapture) {
                // Dual-mode badge so player knows standoff/melee toggle applies
                ctx.fillStyle = options.actionPref === 'melee' ? 'rgba(217,119,6,0.92)' : 'rgba(185,28,28,0.92)';
                ctx.fillRect(tx + 3, ty + 3, cell * 0.34, 13);
                ctx.fillStyle = '#fff';
                ctx.font = 'bold 9px monospace';
                ctx.textAlign = 'left';
                ctx.textBaseline = 'top';
                ctx.fillText(options.actionPref === 'melee' ? 'MELEE' : 'LOCK', tx + 5, ty + 5);
              }
            }
            if (!hasCapture && !hasStandoff) {
              ctx.fillStyle = 'rgba(56, 189, 248, 0.22)';
              ctx.fillRect(tx + 2, ty + 2, cell - 4, cell - 4);
              ctx.fillStyle = '#38bdf8';
              ctx.beginPath(); ctx.arc(cx, cy, cell * 0.12, 0, Math.PI * 2); ctx.fill();
            }
          }
          ctx.restore();
        }
      }

      // 9. Draw all units
      if (global.ModernPieceRenderer) {
        for (const p of state.pieces) {
          global.ModernPieceRenderer.drawUnit(ctx, p, p.c * cell, p.r * cell, cell, filterMode, timeSec);
        }
      }

      // 10. VFX Layer
      if (vfx) vfx.render(ctx, cell);

      // 11. NORAD CRT scanline overlay
      if (filterMode === 'norad') {
        ctx.save();
        ctx.fillStyle = 'rgba(0, 255, 128, 0.045)';
        for (let y = 0; y < height; y += 4) ctx.fillRect(0, y, width, 1);
        ctx.restore();
      }
    }
  }

  global.ModernMapRenderer = ModernMapRenderer;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { ModernMapRenderer };
  }
})(typeof window !== 'undefined' ? window : globalThis);
