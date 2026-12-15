(function (global) {
  "use strict";

  class BioStages {
    constructor() {
      this.cache = Object.create(null);
      this.motes = Array.from({ length: 22 }, (_, i) => ({
        x: (i * 97) % 1280,
        y: (i * 53) % 520,
        r: 1.5 + (i % 3),
        speed: 10 + (i % 5) * 5,
        phase: i * 0.7
      }));
    }

    getImage(stage) {
      if (!stage) return null;
      const key = stage.id;
      if (!this.cache[key]) {
        const img = new Image();
        const entry = { img, loaded: false, failed: false, retried: false };
        const baseSrc = `./${stage.bg || `assets/stages/${key}.jpg`}`;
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
        this.cache[key] = entry;
      }
      return this.cache[key];
    }

    draw(ctx, stage, w, h, groundY, timeSec, camX = 0) {
      const entry = this.getImage(stage);
      const pal = (stage && stage.palette) || {
        skyTop: "#f1f5f9",
        skyBot: "#dbeafe",
        floor: "#e2e8f0",
        accent: "#0d9488"
      };

      if (entry && entry.loaded) {
        ctx.drawImage(entry.img, 0, 0, w, h);
        // Subtle floor grounding gradient so fighters & shadows read crisply
        const vig = ctx.createLinearGradient(0, groundY - 70, 0, h);
        vig.addColorStop(0, "rgba(15, 23, 42, 0)");
        vig.addColorStop(1, "rgba(15, 23, 42, 0.28)");
        ctx.fillStyle = vig;
        ctx.fillRect(0, groundY - 70, w, h - (groundY - 70));
      } else {
        // Bright luminous white cleanroom synthetic-biology fallback
        const sky = ctx.createLinearGradient(0, 0, 0, groundY);
        sky.addColorStop(0, pal.skyTop);
        sky.addColorStop(1, pal.skyBot);
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, w, groundY);

        ctx.save();
        ctx.globalAlpha = 0.2;
        ctx.strokeStyle = pal.accent;
        ctx.lineWidth = 2;
        const cx = w / 2 - camX * 0.18;
        const cy = groundY * 0.48;
        ctx.beginPath();
        ctx.arc(cx, cy, 150, 0, Math.PI * 2);
        ctx.stroke();

        ctx.beginPath();
        for (let px = 80; px <= w - 80; px += 18) {
          const py = cy + Math.sin(px * 0.02 + timeSec * 1.1) * 42;
          if (px === 80) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
        ctx.restore();

        const floorGrad = ctx.createLinearGradient(0, groundY, 0, h);
        floorGrad.addColorStop(0, pal.floor);
        floorGrad.addColorStop(1, "#cbd5e1");
        ctx.fillStyle = floorGrad;
        ctx.fillRect(0, groundY, w, h - groundY);
      }

      // Subtle floating bio-particles
      ctx.save();
      for (const m of this.motes) {
        const mx = (m.x + timeSec * m.speed * 0.35 + Math.sin(timeSec + m.phase) * 16) % w;
        const my = (m.y + Math.cos(timeSec * 0.8 + m.phase) * 14 + groundY) % groundY;
        ctx.fillStyle = pal.accent;
        ctx.globalAlpha = 0.14 + 0.1 * Math.sin(timeSec * 2 + m.phase);
        ctx.beginPath();
        ctx.arc(mx, my, m.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  global.BioStages = new BioStages();
})(typeof window !== "undefined" ? window : globalThis);
