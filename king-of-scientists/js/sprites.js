(function (global) {
  "use strict";

  const SPRITE_CELL_MAP = {
    idle: 0,
    walk: 0,
    jump: 0,
    crouch: 0,
    hit: 0,
    roll: 0,
    light: 1,
    throw: 1,
    heavy: 2,
    special: 2,
    special2: 2,
    striker: 3,
    super: 3
  };

  class BioSprites {
    constructor() {
      this.portraits = Object.create(null);
      this.sheets = Object.create(null);
    }

    getPortrait(fighter) {
      if (!fighter) return null;
      const key = fighter.id;
      if (!this.portraits[key]) {
        const img = new Image();
        const entry = { img, loaded: false, failed: false, retried: false };
        const baseSrc = `./${fighter.portrait || `assets/portraits/${key}.jpg`}`;
        img.onload = () => {
          entry.loaded = true;
          entry.failed = false;
        };
        img.onerror = () => {
          if (!entry.retried) {
            entry.retried = true;
            setTimeout(() => {
              img.src = `${baseSrc}?retry=${Date.now()}`;
            }, 800);
          } else {
            entry.failed = true;
          }
        };
        img.src = baseSrc;
        this.portraits[key] = entry;
      }
      return this.portraits[key];
    }

    getSpriteSheet(fighter) {
      if (!fighter) return null;
      const key = fighter.id;
      if (!this.sheets[key]) {
        const img = new Image();
        const entry = { img, loaded: false, failed: false, retried: false };
        const baseSrc = `./${fighter.sprite || `assets/sprites/${key}.png`}`;
        img.onload = () => {
          entry.loaded = true;
          entry.failed = false;
        };
        img.onerror = () => {
          if (!entry.retried) {
            entry.retried = true;
            setTimeout(() => {
              img.src = `${baseSrc}?retry=${Date.now()}`;
            }, 800);
          } else {
            entry.failed = true;
          }
        };
        img.src = baseSrc;
        this.sheets[key] = entry;
      }
      return this.sheets[key];
    }

    drawPortrait(ctx, fighter, x, y, w, h, opts = {}) {
      const entry = this.getPortrait(fighter);
      const disc = global.BioRegistry.getDiscipline(fighter.discipline);
      ctx.save();
      ctx.beginPath();
      ctx.rect(x, y, w, h);
      ctx.clip();

      if (entry && entry.loaded) {
        if (opts.flip) {
          ctx.translate(x + w, y);
          ctx.scale(-1, 1);
          ctx.drawImage(entry.img, 0, 0, w, h);
        } else {
          ctx.drawImage(entry.img, x, y, w, h);
        }
      } else {
        ctx.fillStyle = "#f1f5f9";
        ctx.fillRect(x, y, w, h);
        ctx.fillStyle = disc.color;
        ctx.font = "24px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(disc.icon, x + w / 2, y + h / 2);
      }

      ctx.restore();
    }

    drawFighter(ctx, state, groundY, timeSec) {
      const f = state.fighter;
      const entry = this.getSpriteSheet(f);
      const x = state.x;
      const y = state.y;
      const facing = state.facing;

      // Ground shadow centered strictly under feet
      const airborneRatio = Math.max(0.35, 1 - Math.max(0, groundY - y) / 260);
      ctx.save();
      ctx.fillStyle = "rgba(15, 23, 42, 0.34)";
      ctx.beginPath();
      ctx.ellipse(x, groundY + 4, 58 * airborneRatio, 13 * airborneRatio, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Active Buff / Gimmick Auras (separate crisp vector layer)
      this.drawGimmickIndicators(ctx, state, timeSec);

      const breathe = state.action === "idle" ? Math.sin(timeSec * 5 + (state.id === "p1" ? 0 : 2)) * 0.016 : 0;
      const crouchScaleY = state.crouching ? 0.78 : 1;
      const scaleX = (1 - breathe * 0.6) * (state.crouching ? 1.08 : 1);
      const scaleY = (1 + breathe) * crouchScaleY;
      const tilt = state.action === "walk"
        ? Math.sin(timeSec * 14) * 0.045
        : state.action === "hit"
        ? -0.14
        : state.action === "heavy" || state.action === "super"
        ? 0.08
        : state.action === "roll"
        ? 0.24
        : 0;

      const drawHeight = 295;

      ctx.save();
      if (state.invulnTimer > 0) {
        ctx.globalAlpha = 0.55;
      }
      ctx.translate(x, y);
      ctx.scale(facing * scaleX, scaleY);
      ctx.rotate(tilt);

      if (state.hitFlash > 0) {
        ctx.filter = "brightness(1.85) contrast(1.2)";
      } else if (state.ddntpSlow > 0) {
        ctx.filter = "hue-rotate(165deg) saturate(1.2)";
      }

      if (entry && entry.loaded) {
        const cellIdx = SPRITE_CELL_MAP[state.action] ?? 0;
        const cw = entry.img.width / 2;
        const ch = entry.img.height / 2;
        const sx = (cellIdx % 2) * cw;
        const sy = Math.floor(cellIdx / 2) * ch;
        const drawW = (cw / ch) * drawHeight;
        ctx.drawImage(entry.img, sx, sy, cw, ch, -drawW / 2, -drawHeight, drawW, drawHeight);
      } else {
        ctx.fillStyle = f.colors.primary;
        ctx.fillRect(-35, -drawHeight, 70, drawHeight);
      }

      // Guard shield arc
      if (state.blocking) {
        ctx.strokeStyle = "#0284c7";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(32, -165, 68, -Math.PI * 0.42, Math.PI * 0.42);
        ctx.stroke();
      }

      ctx.restore();
    }

    drawGimmickIndicators(ctx, state, timeSec) {
      const x = state.x;
      const y = state.y;

      // Karikó LNP Stealth Shield bubble
      if (state.lnpShield > 0) {
        ctx.save();
        ctx.strokeStyle = "#8b5cf6";
        ctx.fillStyle = "rgba(139, 92, 246, 0.14)";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(x, y - 148, 108, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      // Tsien GFP Fluorescent Tag debuff halo on tagged target
      if (state.gfpTagged > 0) {
        ctx.save();
        ctx.strokeStyle = "#10b981";
        ctx.lineWidth = 3;
        ctx.setLineDash([7, 5]);
        ctx.beginPath();
        ctx.arc(x, y - 150, 82 + Math.sin(timeSec * 8) * 5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        this.drawStatusPill(ctx, x, y - 314, "GFP +22%", "#059669");
        ctx.restore();
      }

      // Arnold Directed Evolution boost aura
      if (state.evoBuff > 0) {
        ctx.save();
        ctx.strokeStyle = "#d97706";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.ellipse(x, y - 8, 66, 16, 0, 0, Math.PI * 2);
        ctx.stroke();
        this.drawStatusPill(ctx, x, y - 314, "EVO +18%", "#d97706");
        ctx.restore();
      }

      // Mullis PCR cycle indicator
      if (state.pcrStacks > 0) {
        ctx.save();
        this.drawStatusPill(ctx, x, y - 314, `PCR ×${state.pcrStacks + 1}`, "#ea580c");
        ctx.restore();
      }

      // Batch 2 unique status indicators
      if (state.operonState === 1) this.drawStatusPill(ctx, x, y - 336, "OPERON ON", "#0d9488");
      if (state.operonState === -1) this.drawStatusPill(ctx, x, y - 336, "OPERON OFF", "#0284c7");
      if (state.reflectTimer > 0) {
        ctx.save();
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(x, y - 148, 102, 0, Math.PI * 2);
        ctx.stroke();
        this.drawStatusPill(ctx, x, y - 336, "REFLECT", "#0284c7");
        ctx.restore();
      }
      if (state.penicillinDot > 0) this.drawStatusPill(ctx, x, y - 336, "LYSIS DoT", "#65a30d");
      if (state.clockTicks > 0) this.drawStatusPill(ctx, x, y - 336, `CLOCK ×${state.clockTicks}`, "#0d9488");
      if (state.stormWeak > 0) this.drawStatusPill(ctx, x, y - 336, "STORM +18%", "#0284c7");
      if (state.oathAegis > 0) this.drawStatusPill(ctx, x, y - 336, "AEGIS", "#0284c7");
      if (state.decoctBuff > 0) this.drawStatusPill(ctx, x, y - 336, "DECOCT +16%", "#0d9488");
      if (state.foldShield > 0) this.drawStatusPill(ctx, x, y - 336, "FOLD SHIELD", "#0284c7");

      // Sanger Chain-Termination lock indicator
      if (state.ddntpSlow > 0) {
        ctx.save();
        this.drawStatusPill(ctx, x, y - 314, "ddNTP LOCK", "#0284c7");
        ctx.restore();
      }
    }

    drawStatusPill(ctx, cx, cy, label, color) {
      ctx.font = "800 11px 'JetBrains Mono', monospace";
      const tw = ctx.measureText(label).width + 14;
      ctx.fillStyle = "rgba(255, 255, 255, 0.92)";
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(cx - tw / 2, cy - 11, tw, 20, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = color;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(label, cx, cy - 1);
    }
  }

  global.BioSprites = new BioSprites();
})(typeof window !== "undefined" ? window : globalThis);
