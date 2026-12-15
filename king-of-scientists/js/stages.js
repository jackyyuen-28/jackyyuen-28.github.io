(function (global) {
  "use strict";

  class BioStages {
    constructor() {
      this.cache = Object.create(null);
      this.motes = Array.from({ length: 26 }, (_, i) => ({
        x: (i * 97) % 1280,
        y: (i * 53) % 520,
        r: 1.5 + (i % 4),
        speed: 12 + (i % 5) * 6,
        phase: i * 0.7
      }));
    }

    getImage(stage) {
      if (!stage) return null;
      const key = stage.id;
      if (!this.cache[key]) {
        const img = new Image();
        const entry = { img, loaded: false, failed: false };
        img.onload = () => {
          entry.loaded = true;
        };
        img.onerror = () => {
          entry.failed = true;
        };
        img.src = `./${stage.bg || `assets/stages/${key}.jpg`}`;
        this.cache[key] = entry;
      }
      return this.cache[key];
    }

    draw(ctx, stage, w, h, groundY, timeSec, camX = 0) {
      const entry = this.getImage(stage);
      const pal = (stage && stage.palette) || {
        skyTop: "#071324",
        skyBot: "#123447",
        floor: "#0a1728",
        accent: "#00f5a0"
      };

      if (entry && entry.loaded) {
        ctx.drawImage(entry.img, 0, 0, w, h);
        // Subtle vignette so fighters always pop cleanly over painted stages
        const vig = ctx.createLinearGradient(0, groundY - 90, 0, h);
        vig.addColorStop(0, "rgba(4, 10, 18, 0)");
        vig.addColorStop(1, "rgba(4, 10, 18, 0.55)");
        ctx.fillStyle = vig;
        ctx.fillRect(0, groundY - 90, w, h - (groundY - 90));
      } else {
        // Atmospheric multi-layered Bio-Lab fallback
        const sky = ctx.createLinearGradient(0, 0, 0, groundY);
        sky.addColorStop(0, pal.skyTop);
        sky.addColorStop(1, pal.skyBot);
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, w, groundY);

        // Soft glowing scientific centerpiece silhouette
        ctx.save();
        ctx.globalAlpha = 0.18;
        ctx.strokeStyle = pal.accent;
        ctx.lineWidth = 3;
        const cx = w / 2 - camX * 0.18;
        const cy = groundY * 0.48;
        ctx.beginPath();
        ctx.arc(cx, cy, 155, 0, Math.PI * 2);
        ctx.stroke();

        // Double helix wave across backdrop
        ctx.beginPath();
        for (let px = 80; px <= w - 80; px += 18) {
          const py = cy + Math.sin(px * 0.02 + timeSec * 1.1) * 44;
          if (px === 80) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();

        ctx.beginPath();
        for (let px = 80; px <= w - 80; px += 18) {
          const py = cy - Math.sin(px * 0.02 + timeSec * 1.1) * 44;
          if (px === 80) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
        ctx.restore();

        // Lab console / equipment silhouettes along horizon
        ctx.fillStyle = "rgba(4, 9, 16, 0.65)";
        const pillars = [120, 340, 940, 1140];
        for (const px of pillars) {
          const sx = px - camX * 0.25;
          ctx.fillRect(sx - 38, groundY - 210, 76, 210);
          ctx.fillStyle = pal.accent;
          ctx.globalAlpha = 0.22;
          ctx.fillRect(sx - 24, groundY - 190, 48, 8);
          ctx.globalAlpha = 1;
          ctx.fillStyle = "rgba(4, 9, 16, 0.65)";
        }

        // Perspective Blueprint Lab Floor
        const floorGrad = ctx.createLinearGradient(0, groundY, 0, h);
        floorGrad.addColorStop(0, pal.floor);
        floorGrad.addColorStop(1, "#03070d");
        ctx.fillStyle = floorGrad;
        ctx.fillRect(0, groundY, w, h - groundY);

        ctx.strokeStyle = pal.accent;
        ctx.globalAlpha = 0.24;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, groundY);
        ctx.lineTo(w, groundY);
        ctx.stroke();

        ctx.lineWidth = 1;
        for (let i = -8; i <= 8; i++) {
          const topX = w / 2 + i * 90 - camX * 0.3;
          const botX = w / 2 + i * 190 - camX * 0.5;
          ctx.beginPath();
          ctx.moveTo(topX, groundY);
          ctx.lineTo(botX, h);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }

      // Floating GFP / Bioluminescent Motes
      ctx.save();
      for (const m of this.motes) {
        const mx = (m.x + timeSec * m.speed * 0.4 + Math.sin(timeSec + m.phase) * 18) % w;
        const my = (m.y + Math.cos(timeSec * 0.9 + m.phase) * 16 + groundY) % groundY;
        ctx.fillStyle = pal.accent;
        ctx.globalAlpha = 0.22 + 0.18 * Math.sin(timeSec * 2 + m.phase);
        ctx.beginPath();
        ctx.arc(mx, my, m.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  global.BioStages = new BioStages();
})(typeof window !== "undefined" ? window : globalThis);
