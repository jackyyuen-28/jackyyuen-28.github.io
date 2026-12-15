(function (global) {
  "use strict";

  class BioVfxRegistry {
    constructor() {
      this.effects = [];
      this.spriteCache = Object.create(null);
    }

    preload(id) {
      if (!id || this.spriteCache[id]) return;
      const img = new Image();
      const entry = { img, loaded: false, failed: false };
      img.onload = () => {
        entry.loaded = true;
      };
      img.onerror = () => {
        entry.failed = true;
      };
      img.src = `./assets/vfx/${id}.png`;
      this.spriteCache[id] = entry;
    }

    spawn(type, x, y, opts = {}) {
      this.effects.push({
        type,
        x,
        y,
        dir: opts.dir || 1,
        color: opts.color || "#00f5a0",
        secondary: opts.secondary || "#00d4ff",
        scale: opts.scale || 1,
        isSuper: !!opts.isSuper,
        t: 0,
        duration: opts.duration || (opts.isSuper ? 0.58 : 0.34),
        seed: Math.random() * 100
      });
    }

    clear() {
      this.effects.length = 0;
    }

    update(dt) {
      for (let i = this.effects.length - 1; i >= 0; i--) {
        this.effects[i].t += dt;
        if (this.effects[i].t >= this.effects[i].duration) {
          this.effects.splice(i, 1);
        }
      }
    }

    draw(ctx) {
      for (const fx of this.effects) {
        const p = Math.min(1, fx.t / fx.duration);
        const alpha = Math.sin((1 - p * 0.65) * Math.PI * 0.5);
        ctx.save();
        ctx.translate(fx.x, fx.y);
        ctx.scale(fx.dir * fx.scale, fx.scale);
        ctx.globalAlpha = Math.max(0, alpha);

        // Optional external transparent VFX overlay if present
        const cached = this.spriteCache[fx.type];
        if (cached && cached.loaded) {
          const sz = fx.isSuper ? 260 : 165;
          const zoom = 0.8 + p * 0.45;
          ctx.drawImage(cached.img, (-sz * zoom) / 2, (-sz * zoom) / 2, sz * zoom, sz * zoom);
        }

        this.drawProcedural(ctx, fx, p);
        ctx.restore();
      }
    }

    drawProcedural(ctx, fx, p) {
      const r = (fx.isSuper ? 120 : 62) * (0.45 + p * 0.85);
      switch (fx.type) {
        case "hitspark":
          this.drawBurst(ctx, r * 0.7, "#ffffff", fx.color, 8, p);
          break;
        case "guardspark":
          ctx.strokeStyle = "#00d4ff";
          ctx.lineWidth = 4 * (1 - p * 0.6);
          ctx.beginPath();
          ctx.arc(0, 0, r * 0.72, -Math.PI * 0.45, Math.PI * 0.45);
          ctx.stroke();
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(10 * p, 0, r * 0.5, -Math.PI * 0.35, Math.PI * 0.35);
          ctx.stroke();
          break;
        case "clash_ring":
          ctx.strokeStyle = "#ffb703";
          ctx.lineWidth = 6 * (1 - p);
          ctx.beginPath();
          ctx.arc(0, 0, r * 1.4, 0, Math.PI * 2);
          ctx.stroke();
          this.drawBurst(ctx, r * 1.1, "#ffffff", "#00f5a0", 12, p);
          break;
        case "gfp_rainbow": {
          const hues = ["#00f5a0", "#00d4ff", "#ffe66d", "#ff3b9a"];
          hues.forEach((c, idx) => {
            ctx.strokeStyle = c;
            ctx.lineWidth = 4 - idx * 0.6;
            ctx.beginPath();
            ctx.arc(0, 0, r * (0.42 + idx * 0.22), p * 2 + idx, p * 2 + idx + Math.PI * 1.35);
            ctx.stroke();
          });
          // Glowing beta-barrel hexagon core
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 2.5;
          this.drawPolygon(ctx, 0, 0, r * 0.36, 6, p * 1.5);
          break;
        }
        case "crispr_slash": {
          ctx.strokeStyle = "#ff3b9a";
          ctx.lineWidth = fx.isSuper ? 7 : 4.5;
          for (let i = -1; i <= 1; i++) {
            const off = i * 24;
            ctx.beginPath();
            ctx.moveTo(-r * 1.1, -r * 0.55 + off);
            ctx.lineTo(r * 1.1, r * 0.45 + off);
            ctx.stroke();
          }
          // Double-strand break spark
          ctx.strokeStyle = "#00f5a0";
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(0, -r * 0.8);
          ctx.lineTo(0, r * 0.8);
          ctx.stroke();
          ctx.fillStyle = "#ffffff";
          ctx.fillText("5'-NGG-3'", 12, -r * 0.5);
          break;
        }
        case "pcr_thermal": {
          // Expanding exponential rings (2^n)
          for (let i = 0; i < 3; i++) {
            ctx.strokeStyle = i === 0 ? "#ff7b00" : i === 1 ? "#ffb703" : "#00d4ff";
            ctx.lineWidth = 4 - i;
            ctx.beginPath();
            ctx.arc(i * 14 * p, 0, r * (0.45 + i * 0.28), 0, Math.PI * 2);
            ctx.stroke();
          }
          this.drawBurst(ctx, r * 0.75, "#ffd166", "#ff5400", 10, p);
          break;
        }
        case "dna_xray": {
          // Classic Photo 51 X-pattern diffraction + layer lines
          ctx.strokeStyle = "#00d4ff";
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(-r, -r * 0.85);
          ctx.lineTo(r, r * 0.85);
          ctx.moveTo(-r, r * 0.85);
          ctx.lineTo(r, -r * 0.85);
          ctx.stroke();
          ctx.strokeStyle = "rgba(255,255,255,0.75)";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(0, 0, r * 0.88, 0, Math.PI * 2);
          ctx.stroke();
          break;
        }
        case "sanger_gel": {
          const lanes = ["#00f5a0", "#00d4ff", "#ffb703", "#ff3b9a"];
          lanes.forEach((c, i) => {
            ctx.fillStyle = c;
            const lx = -36 + i * 24;
            const h = 28 + ((i * 17 + Math.floor(p * 40)) % 48);
            ctx.fillRect(lx, -h / 2, 12, h);
          });
          break;
        }
        case "transposon_jump": {
          ctx.strokeStyle = "#ffd166";
          ctx.lineWidth = 3.5;
          ctx.setLineDash([8, 6]);
          ctx.beginPath();
          ctx.arc(0, 0, r * 0.85, -Math.PI, 0);
          ctx.stroke();
          ctx.setLineDash([]);
          this.drawBurst(ctx, r * 0.65, "#fff3b0", "#ffb703", 8, p);
          break;
        }
        case "mrna_lnp": {
          ctx.strokeStyle = "#c77dff";
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(0, 0, r * 0.78, 0, Math.PI * 2);
          ctx.stroke();
          // Wavy mRNA ribbon inside LNP
          ctx.strokeStyle = "#00f5a0";
          ctx.lineWidth = 3;
          ctx.beginPath();
          for (let x = -r * 0.6; x <= r * 0.6; x += 6) {
            const y = Math.sin(x * 0.12 + p * 8) * 14;
            if (x === -r * 0.6) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
          break;
        }
        case "ipsc_reprogram": {
          // 4 OSKM orbiting spheres
          const cols = ["#00d4ff", "#00f5a0", "#ffb703", "#ff3b9a"];
          for (let i = 0; i < 4; i++) {
            const ang = p * 5 + (i * Math.PI) / 2;
            ctx.fillStyle = cols[i];
            ctx.beginPath();
            ctx.arc(Math.cos(ang) * r * 0.6, Math.sin(ang) * r * 0.6, 8, 0, Math.PI * 2);
            ctx.fill();
          }
          break;
        }
        case "recombinant_splice": {
          // Plasmid ring with glowing insert arc
          ctx.strokeStyle = "#aacc00";
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.arc(0, 0, r * 0.72, 0, Math.PI * 1.45);
          ctx.stroke();
          ctx.strokeStyle = "#00d4ff";
          ctx.beginPath();
          ctx.arc(0, 0, r * 0.72, Math.PI * 1.45, Math.PI * 2);
          ctx.stroke();
          break;
        }
        case "directed_evo": {
          // Branching fitness peaks + burst
          ctx.strokeStyle = "#ffb703";
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(-r * 0.9, r * 0.35);
          ctx.lineTo(-r * 0.35, -r * 0.25);
          ctx.lineTo(0, r * 0.1);
          ctx.lineTo(r * 0.45, -r * 0.75);
          ctx.lineTo(r * 0.9, -r * 0.2);
          ctx.stroke();
          this.drawBurst(ctx, r * 0.55, "#ffffff", "#ffb703", 7, p);
          break;
        }
        case "syn_genome": {
          ctx.strokeStyle = "#00f5d4";
          ctx.lineWidth = 3.5;
          this.drawPolygon(ctx, 0, 0, r * 0.75, 8, p * 2);
          ctx.strokeStyle = "#00d4ff";
          this.drawPolygon(ctx, 0, 0, r * 0.45, 8, -p * 2);
          break;
        }
        case "pea_punnett": {
          // 2x2 Punnett grid flash
          const s = r * 0.75;
          ctx.strokeStyle = "#6be585";
          ctx.lineWidth = 3;
          ctx.strokeRect(-s, -s, s * 2, s * 2);
          ctx.beginPath();
          ctx.moveTo(0, -s);
          ctx.lineTo(0, s);
          ctx.moveTo(-s, 0);
          ctx.lineTo(s, 0);
          ctx.stroke();
          break;
        }
        default:
          this.drawBurst(ctx, r, "#ffffff", fx.color, 9, p);
          break;
      }
    }

    drawBurst(ctx, radius, innerCol, outerCol, rays, p) {
      ctx.strokeStyle = outerCol;
      ctx.lineWidth = 4 * (1 - p * 0.5);
      for (let i = 0; i < rays; i++) {
        const a = (i / rays) * Math.PI * 2 + p * 0.5;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * radius * 0.25, Math.sin(a) * radius * 0.25);
        ctx.lineTo(Math.cos(a) * radius, Math.sin(a) * radius);
        ctx.stroke();
      }
      ctx.fillStyle = innerCol;
      ctx.beginPath();
      ctx.arc(0, 0, radius * 0.24 * (1 - p * 0.4), 0, Math.PI * 2);
      ctx.fill();
    }

    drawPolygon(ctx, cx, cy, radius, sides, rot = 0) {
      ctx.beginPath();
      for (let i = 0; i < sides; i++) {
        const a = rot + (i / sides) * Math.PI * 2;
        const px = cx + Math.cos(a) * radius;
        const py = cy + Math.sin(a) * radius;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();
    }
  }

  global.BioVfx = new BioVfxRegistry();
})(typeof window !== "undefined" ? window : globalThis);
