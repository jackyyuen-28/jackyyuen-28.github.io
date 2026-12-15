(function (global) {
  "use strict";

  const SPRITE_CELL_MAP = {
    idle: 0,
    walk: 0,
    jump: 0,
    crouch: 0,
    hit: 0,
    light: 1,
    heavy: 2,
    special: 2,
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
        const entry = { img, loaded: false, failed: false };
        img.onload = () => {
          entry.loaded = true;
        };
        img.onerror = () => {
          entry.failed = true;
        };
        img.src = `./${fighter.portrait || `assets/portraits/${key}.jpg`}`;
        this.portraits[key] = entry;
      }
      return this.portraits[key];
    }

    getSpriteSheet(fighter) {
      if (!fighter) return null;
      const key = fighter.id;
      if (!this.sheets[key]) {
        const img = new Image();
        const entry = { img, loaded: false, failed: false };
        img.onload = () => {
          entry.loaded = true;
        };
        img.onerror = () => {
          entry.failed = true;
        };
        img.src = `./${fighter.sprite || `assets/sprites/${key}.png`}`;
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
        // High-contrast comic-ink blueprint fallback portrait
        const grad = ctx.createLinearGradient(x, y, x, y + h);
        grad.addColorStop(0, "#0b1e33");
        grad.addColorStop(1, "#06101c");
        ctx.fillStyle = grad;
        ctx.fillRect(x, y, w, h);

        // Subtle lab grid
        ctx.strokeStyle = "rgba(0, 212, 255, 0.14)";
        ctx.lineWidth = 1;
        for (let gx = x; gx < x + w; gx += 16) {
          ctx.beginPath();
          ctx.moveTo(gx, y);
          ctx.lineTo(gx, y + h);
          ctx.stroke();
        }

        // Stylized comic bust silhouette
        const cx = x + w / 2;
        const cy = y + h * 0.52;
        ctx.fillStyle = fighter.colors.primary;
        ctx.strokeStyle = "#03070e";
        ctx.lineWidth = 3;

        // Shoulders (lab coat)
        ctx.beginPath();
        ctx.moveTo(cx - w * 0.34, y + h);
        ctx.quadraticCurveTo(cx - w * 0.28, cy + h * 0.08, cx, cy + h * 0.08);
        ctx.quadraticCurveTo(cx + w * 0.28, cy + h * 0.08, cx + w * 0.34, y + h);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Head
        ctx.fillStyle = fighter.colors.secondary;
        ctx.beginPath();
        ctx.arc(cx, cy - h * 0.1, Math.min(w, h) * 0.17, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Discipline emblem badge
        ctx.fillStyle = "rgba(5, 12, 20, 0.85)";
        ctx.fillRect(x + 4, y + 4, 24, 22);
        ctx.font = "14px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = disc.color;
        ctx.fillText(disc.icon, x + 16, y + 15);
      }

      ctx.restore();
    }

    drawFighter(ctx, state, groundY, timeSec) {
      const f = state.fighter;
      const entry = this.getSpriteSheet(f);
      const x = state.x;
      const y = state.y; // groundY when grounded
      const facing = state.facing; // 1 = facing right, -1 = facing left

      // 1. Strictly centered floor shadow directly beneath feet on groundY
      const airborneRatio = Math.max(0.35, 1 - Math.max(0, groundY - y) / 260);
      ctx.save();
      ctx.fillStyle = "rgba(0, 0, 0, 0.52)";
      ctx.beginPath();
      ctx.ellipse(x, groundY + 4, 58 * airborneRatio, 13 * airborneRatio, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = f.colors.glow;
      ctx.globalAlpha = 0.28 * airborneRatio;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();

      // Procedural arcade squash/stretch & lunge
      const breathe = state.action === "idle" ? Math.sin(timeSec * 5 + (state.id === "p1" ? 0 : 2)) * 0.018 : 0;
      const crouchScaleY = state.crouching ? 0.78 : 1;
      const scaleX = (1 - breathe * 0.6) * (state.crouching ? 1.08 : 1);
      const scaleY = (1 + breathe) * crouchScaleY;
      const tilt = state.action === "walk"
        ? Math.sin(timeSec * 14) * 0.05
        : state.action === "hit"
        ? -0.14
        : state.action === "heavy" || state.action === "super"
        ? 0.08
        : 0;

      const drawHeight = 295;

      ctx.save();
      ctx.translate(x, y);
      ctx.scale(facing * scaleX, scaleY);
      ctx.rotate(tilt);

      if (state.hitFlash > 0) {
        ctx.filter = "brightness(1.85) contrast(1.2)";
      }

      if (entry && entry.loaded) {
        const cellIdx = SPRITE_CELL_MAP[state.action] ?? 0;
        const cw = entry.img.width / 2;
        const ch = entry.img.height / 2;
        const sx = (cellIdx % 2) * cw;
        const sy = Math.floor(cellIdx / 2) * ch;
        const drawW = (cw / ch) * drawHeight;
        // Anchor bottom edge cleanly at local (0, 0) = fighter feet
        ctx.drawImage(entry.img, sx, sy, cw, ch, -drawW / 2, -drawHeight, drawW, drawHeight);
      } else {
        this.drawComicFallbackFighter(ctx, state, drawHeight, timeSec);
      }

      ctx.restore();
    }

    drawComicFallbackFighter(ctx, state, h, timeSec) {
      const f = state.fighter;
      const disc = global.BioRegistry.getDiscipline(f.discipline);
      const act = state.action;
      const isAtk = act === "light" || act === "heavy" || act === "special" || act === "super";
      const punchReach = act === "light" ? 56 : act === "heavy" ? 72 : act === "special" ? 78 : act === "super" ? 86 : 26;
      const bob = act === "walk" ? Math.sin(timeSec * 15) * 6 : 0;

      // Crisp dark comic ink outline + high-contrast flat cel shading
      ctx.lineJoin = "round";
      ctx.lineCap = "round";

      // Back leg
      ctx.fillStyle = "#162536";
      ctx.strokeStyle = "#03070e";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(-34, -108 + bob * 0.4, 24, 108, 8);
      ctx.fill();
      ctx.stroke();

      // Front leg
      ctx.fillStyle = "#1e324a";
      ctx.beginPath();
      ctx.roundRect(8, -110 - bob * 0.4, 25, 110, 8);
      ctx.fill();
      ctx.stroke();

      // Lab coat torso
      ctx.fillStyle = "#e8f3fa";
      ctx.beginPath();
      ctx.moveTo(-40, -102);
      ctx.lineTo(-30, -214);
      ctx.lineTo(30, -214);
      ctx.lineTo(40, -102);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Discipline tie / accent stripe
      ctx.fillStyle = f.colors.primary;
      ctx.beginPath();
      ctx.moveTo(-12, -210);
      ctx.lineTo(12, -210);
      ctx.lineTo(6, -128);
      ctx.lineTo(-6, -128);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Head
      ctx.fillStyle = f.colors.secondary;
      ctx.beginPath();
      ctx.arc(0, -244, 29, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Glasses / visor accent (stylized scientist look)
      ctx.fillStyle = "#05101c";
      ctx.fillRect(2, -252, 22, 10);
      ctx.fillStyle = disc.color;
      ctx.fillRect(6, -249, 14, 4);

      // Forward arm + lab prop
      ctx.fillStyle = f.colors.primary;
      ctx.beginPath();
      ctx.roundRect(14, -198, punchReach, 20, 9);
      ctx.fill();
      ctx.stroke();

      if (isAtk || act === "idle") {
        // Signature icon prop held in hand
        ctx.fillStyle = "#06111e";
        ctx.beginPath();
        ctx.arc(14 + punchReach, -188, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = f.colors.glow;
        ctx.lineWidth = 2.5;
        ctx.stroke();

        ctx.font = "16px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = "#ffffff";
        ctx.fillText(disc.icon, 14 + punchReach, -187);
      }

      // Guard shield when blocking
      if (state.blocking) {
        ctx.strokeStyle = "#00d4ff";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(28, -165, 64, -Math.PI * 0.42, Math.PI * 0.42);
        ctx.stroke();
      }
    }
  }

  global.BioSprites = new BioSprites();
})(typeof window !== "undefined" ? window : globalThis);
