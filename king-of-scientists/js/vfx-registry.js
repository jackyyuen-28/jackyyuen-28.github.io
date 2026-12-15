(function (global) {
  "use strict";

  const CANVAS_W = 1280;
  const CANVAS_H = 720;

  class BioVfxRegistry {
    constructor() {
      this.effects = [];
      this.spectacles = [];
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
        color: opts.color || "#0d9488",
        secondary: opts.secondary || "#0284c7",
        scale: opts.scale || 1,
        isSuper: !!opts.isSuper,
        t: 0,
        duration: opts.duration || (opts.isSuper ? 0.65 : 0.36),
        seed: Math.random() * 100
      });
    }

    spawnSuperSpectacle(type, x, y, dir = 1, color = "#0d9488", fighter = null) {
      this.spectacles.push({
        type,
        x,
        y,
        dir,
        color,
        fighter,
        t: 0,
        duration: 1.05
      });
    }

    clear() {
      this.effects.length = 0;
      this.spectacles.length = 0;
    }

    update(dt) {
      for (let i = this.effects.length - 1; i >= 0; i--) {
        this.effects[i].t += dt;
        if (this.effects[i].t >= this.effects[i].duration) {
          this.effects.splice(i, 1);
        }
      }
      for (let i = this.spectacles.length - 1; i >= 0; i--) {
        this.spectacles[i].t += dt;
        if (this.spectacles[i].t >= this.spectacles[i].duration) {
          this.spectacles.splice(i, 1);
        }
      }
    }

    drawBackdropSpectacles(ctx) {
      for (const sp of this.spectacles) {
        const p = Math.min(1, sp.t / sp.duration);
        const fade = p < 0.15 ? p / 0.15 : Math.max(0, 1 - (p - 0.15) / 0.85);
        ctx.save();
        // Dramatic darkened contrast flash behind super spectacle
        ctx.fillStyle = `rgba(15, 23, 42, ${0.48 * fade})`;
        ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
        this.drawFullScreenSpectacle(ctx, sp, p, fade);
        ctx.restore();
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

        const cached = this.spriteCache[fx.type];
        if (cached && cached.loaded) {
          const sz = fx.isSuper ? 270 : 170;
          const zoom = 0.8 + p * 0.45;
          ctx.drawImage(cached.img, (-sz * zoom) / 2, (-sz * zoom) / 2, sz * zoom, sz * zoom);
        }

        this.drawProcedural(ctx, fx, p);
        ctx.restore();
      }
    }

    drawFullScreenSpectacle(ctx, sp, p, fade) {
      ctx.globalAlpha = fade;
      switch (sp.type) {
        case "gfp_rainbow": {
          // Prismatic multi-wavelength laser curtain + giant beta-barrel lattice
          const hues = ["#38bdf8", "#06b6d4", "#10b981", "#facc15", "#f43f5e"];
          hues.forEach((c, i) => {
            ctx.strokeStyle = c;
            ctx.lineWidth = 10 - i;
            ctx.beginPath();
            ctx.moveTo(0, 140 + i * 105);
            ctx.bezierCurveTo(420, 80 + p * 160, 860, 620 - p * 180, CANVAS_W, 140 + i * 105);
            ctx.stroke();
          });
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 4;
          this.drawPolygon(ctx, sp.x, sp.y - 40, 120 + p * 220, 6, p * 2.2);
          this.drawPolygon(ctx, sp.x, sp.y - 40, 70 + p * 150, 6, -p * 2.2);
          break;
        }
        case "crispr_slash": {
          // Dramatic full-screen diagonal Cas9 scissor cleavage + PAM brackets
          ctx.strokeStyle = "#ec4899";
          ctx.lineWidth = 14 * (1 - p * 0.5);
          ctx.beginPath();
          ctx.moveTo(-40, 640 - p * 120);
          ctx.lineTo(CANVAS_W + 40, 110 + p * 80);
          ctx.moveTo(-40, 130 + p * 90);
          ctx.lineTo(CANVAS_W + 40, 610 - p * 100);
          ctx.stroke();

          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.moveTo(0, 360);
          ctx.lineTo(CANVAS_W, 360);
          ctx.stroke();

          ctx.font = "900 30px 'JetBrains Mono', monospace";
          ctx.fillStyle = "#5eead4";
          ctx.textAlign = "center";
          ctx.fillText("[ 5'-NGG-3' PAM LOCK · DSB CLEAVAGE ]", CANVAS_W / 2, 230);
          break;
        }
        case "pcr_thermal": {
          // Full-screen thermal cycler concentric heatwaves + 2^n counter
          const cols = ["#f97316", "#f59e0b", "#0ea5e9"];
          cols.forEach((c, i) => {
            ctx.strokeStyle = c;
            ctx.lineWidth = 10 - i * 2;
            ctx.beginPath();
            ctx.arc(sp.x, sp.y, 90 + p * (480 + i * 140), 0, Math.PI * 2);
            ctx.stroke();
          });
          const exp = Math.min(30, Math.max(1, Math.floor(p * 30)));
          ctx.font = "900 44px 'Orbitron', monospace";
          ctx.fillStyle = "#fbbf24";
          ctx.textAlign = "center";
          ctx.fillText(`95°C → 55°C → 72°C · 2^${exp} COPIES`, CANVAS_W / 2, 220);
          break;
        }
        case "dna_xray": {
          // Photo 51 gigantic X-diffraction eclipse
          ctx.strokeStyle = "#38bdf8";
          ctx.lineWidth = 11;
          ctx.beginPath();
          ctx.moveTo(140, 70);
          ctx.lineTo(CANVAS_W - 140, CANVAS_H - 70);
          ctx.moveTo(140, CANVAS_H - 70);
          ctx.lineTo(CANVAS_W - 140, 70);
          ctx.stroke();
          ctx.strokeStyle = "#e0f2fe";
          ctx.lineWidth = 4;
          for (let r = 120; r <= 420; r += 90) {
            ctx.beginPath();
            ctx.arc(CANVAS_W / 2, CANVAS_H / 2, r * (0.5 + p * 0.7), 0, Math.PI * 2);
            ctx.stroke();
          }
          break;
        }
        case "sanger_gel": {
          // 4-channel A/T/C/G full-height sequencing gel columns
          const bases = [
            { ch: "A", col: "#10b981" },
            { ch: "T", col: "#ef4444" },
            { ch: "C", col: "#0ea5e9" },
            { ch: "G", col: "#f59e0b" }
          ];
          bases.forEach((b, idx) => {
            const lx = 260 + idx * 240;
            ctx.fillStyle = b.col;
            for (let row = 0; row < 6; row++) {
              const ly = ((row * 120 + p * 540 + idx * 45) % 620) + 50;
              ctx.fillRect(lx - 45, ly, 90, 14);
            }
            ctx.font = "900 28px 'JetBrains Mono', monospace";
            ctx.textAlign = "center";
            ctx.fillText(b.ch, lx, 140);
          });
          break;
        }
        case "mrna_lnp": {
          // Swarm of LNP spheres + pulsing mRNA ribbon across screen
          for (let i = 0; i < 14; i++) {
            const lx = ((i * 110 + p * 520) % (CANVAS_W + 80)) - 40;
            const ly = 180 + Math.sin(i * 1.4 + p * 6) * 160 + 180;
            ctx.strokeStyle = "#c084fc";
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.arc(lx, ly, 32, 0, Math.PI * 2);
            ctx.stroke();
          }
          ctx.strokeStyle = "#2dd4bf";
          ctx.lineWidth = 6;
          ctx.beginPath();
          for (let x = 0; x <= CANVAS_W; x += 24) {
            const y = 360 + Math.sin(x * 0.02 + p * 12) * 85;
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
          break;
        }
        case "ipsc_reprogram": {
          const cols = ["#38bdf8", "#10b981", "#f59e0b", "#ec4899"];
          const names = ["OCT4", "SOX2", "KLF4", "c-MYC"];
          for (let i = 0; i < 4; i++) {
            const ang = p * 4.5 + (i * Math.PI) / 2;
            const rx = CANVAS_W / 2 + Math.cos(ang) * (240 * (1 - p * 0.3));
            const ry = 360 + Math.sin(ang) * (180 * (1 - p * 0.3));
            ctx.strokeStyle = cols[i];
            ctx.lineWidth = 6;
            ctx.beginPath();
            ctx.arc(rx, ry, 54, 0, Math.PI * 2);
            ctx.stroke();
            ctx.fillStyle = "#ffffff";
            ctx.font = "800 18px 'JetBrains Mono', monospace";
            ctx.textAlign = "center";
            ctx.fillText(names[i], rx, ry + 6);
          }
          break;
        }
        case "transposon_jump": {
          // Chromatic chromosome segment jumps across screen
          const cols = ["#f59e0b", "#0ea5e9", "#10b981", "#ec4899"];
          for (let i = 0; i < 16; i++) {
            ctx.fillStyle = cols[i % cols.length];
            const bx = ((i * 193 + Math.floor(p * 8) * 140) % (CANVAS_W - 120)) + 20;
            const by = ((i * 137 + Math.floor(p * 6) * 90) % 480) + 110;
            ctx.fillRect(bx, by, 92, 20);
          }
          break;
        }
        case "recombinant_splice": {
          // Giant interlocking dual-species plasmid rings
          ctx.strokeStyle = "#84cc16";
          ctx.lineWidth = 10;
          ctx.beginPath();
          ctx.arc(CANVAS_W / 2 - 120 * (1 - p), 360, 175, p * 3, p * 3 + Math.PI * 1.5);
          ctx.stroke();
          ctx.strokeStyle = "#0ea5e9";
          ctx.beginPath();
          ctx.arc(CANVAS_W / 2 + 120 * (1 - p), 360, 175, -p * 3, -p * 3 + Math.PI * 1.5);
          ctx.stroke();
          break;
        }
        case "directed_evo": {
          // Golden evolutionary fitness peaks climbing left to right
          ctx.strokeStyle = "#fbbf24";
          ctx.lineWidth = 7;
          ctx.beginPath();
          ctx.moveTo(0, 560);
          for (let x = 0; x <= CANVAS_W; x += 40) {
            const peak = 520 - (x / CANVAS_W) * 300 - Math.abs(Math.sin(x * 0.015 + p * 5)) * 120;
            ctx.lineTo(x, peak);
          }
          ctx.stroke();
          break;
        }
        case "syn_genome": {
          // Digital ATCG rain + Synthia circular genome hologram
          ctx.fillStyle = "#2dd4bf";
          ctx.font = "700 20px 'JetBrains Mono', monospace";
          const code = "ATGGCTAAGTCGATGCTAGCTAGGATC";
          for (let c = 0; c < 12; c++) {
            const cx = 80 + c * 104;
            const cy = 120 + ((p * 420 + c * 65) % 440);
            ctx.fillText(code.slice(c % 8, (c % 8) + 6), cx, cy);
          }
          ctx.strokeStyle = "#38bdf8";
          ctx.lineWidth = 6;
          this.drawPolygon(ctx, CANVAS_W / 2, 360, 90 + p * 180, 10, p * 2.5);
          break;
        }
        case "pea_punnett": {
          // 4x4 Punnett inheritance lattice across center arena
          const x0 = CANVAS_W / 2 - 240;
          const y0 = 140;
          const sz = 120;
          ctx.strokeStyle = "#10b981";
          ctx.lineWidth = 4;
          for (let i = 0; i <= 4; i++) {
            ctx.beginPath();
            ctx.moveTo(x0 + i * sz, y0);
            ctx.lineTo(x0 + i * sz, y0 + 4 * sz);
            ctx.moveTo(x0, y0 + i * sz);
            ctx.lineTo(x0 + 4 * sz, y0 + i * sz);
            ctx.stroke();
          }
          ctx.fillStyle = "#ccfbf1";
          ctx.font = "900 36px 'Orbitron', monospace";
          ctx.textAlign = "center";
          ctx.fillText("9 : 3 : 3 : 1", CANVAS_W / 2, 120);
          break;
        }
      }
    }

    drawProcedural(ctx, fx, p) {
      const r = (fx.isSuper ? 125 : 64) * (0.45 + p * 0.85);
      switch (fx.type) {
        case "hitspark":
          this.drawBurst(ctx, r * 0.72, "#ffffff", fx.color, 8, p);
          break;
        case "guardspark":
          ctx.strokeStyle = "#0284c7";
          ctx.lineWidth = 5 * (1 - p * 0.6);
          ctx.beginPath();
          ctx.arc(0, 0, r * 0.75, -Math.PI * 0.45, Math.PI * 0.45);
          ctx.stroke();
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(10 * p, 0, r * 0.52, -Math.PI * 0.35, Math.PI * 0.35);
          ctx.stroke();
          break;
        case "clash_ring":
          ctx.strokeStyle = "#d97706";
          ctx.lineWidth = 7 * (1 - p);
          ctx.beginPath();
          ctx.arc(0, 0, r * 1.45, 0, Math.PI * 2);
          ctx.stroke();
          this.drawBurst(ctx, r * 1.1, "#ffffff", "#0d9488", 12, p);
          break;
        case "gfp_rainbow": {
          const hues = ["#10b981", "#0ea5e9", "#facc15", "#ec4899"];
          hues.forEach((c, idx) => {
            ctx.strokeStyle = c;
            ctx.lineWidth = 4.5 - idx * 0.6;
            ctx.beginPath();
            ctx.arc(0, 0, r * (0.42 + idx * 0.22), p * 2 + idx, p * 2 + idx + Math.PI * 1.35);
            ctx.stroke();
          });
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 2.5;
          this.drawPolygon(ctx, 0, 0, r * 0.36, 6, p * 1.5);
          break;
        }
        case "crispr_slash":
          ctx.strokeStyle = "#ec4899";
          ctx.lineWidth = fx.isSuper ? 8 : 5;
          for (let i = -1; i <= 1; i++) {
            const off = i * 24;
            ctx.beginPath();
            ctx.moveTo(-r * 1.15, -r * 0.55 + off);
            ctx.lineTo(r * 1.15, r * 0.45 + off);
            ctx.stroke();
          }
          ctx.strokeStyle = "#10b981";
          ctx.lineWidth = 3.5;
          ctx.beginPath();
          ctx.moveTo(0, -r * 0.85);
          ctx.lineTo(0, r * 0.85);
          ctx.stroke();
          break;
        case "pcr_thermal":
          for (let i = 0; i < 3; i++) {
            ctx.strokeStyle = i === 0 ? "#f97316" : i === 1 ? "#f59e0b" : "#0ea5e9";
            ctx.lineWidth = 4.5 - i;
            ctx.beginPath();
            ctx.arc(i * 14 * p, 0, r * (0.45 + i * 0.28), 0, Math.PI * 2);
            ctx.stroke();
          }
          this.drawBurst(ctx, r * 0.75, "#fef3c7", "#f97316", 10, p);
          break;
        case "dna_xray":
          ctx.strokeStyle = "#0284c7";
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.moveTo(-r, -r * 0.85);
          ctx.lineTo(r, r * 0.85);
          ctx.moveTo(-r, r * 0.85);
          ctx.lineTo(r, -r * 0.85);
          ctx.stroke();
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(0, 0, r * 0.88, 0, Math.PI * 2);
          ctx.stroke();
          break;
        case "sanger_gel": {
          const lanes = ["#10b981", "#0ea5e9", "#f59e0b", "#ec4899"];
          lanes.forEach((c, i) => {
            ctx.fillStyle = c;
            const lx = -36 + i * 24;
            const h = 30 + ((i * 17 + Math.floor(p * 40)) % 48);
            ctx.fillRect(lx, -h / 2, 12, h);
          });
          break;
        }
        case "transposon_jump":
          ctx.strokeStyle = "#f59e0b";
          ctx.lineWidth = 4;
          ctx.setLineDash([8, 6]);
          ctx.beginPath();
          ctx.arc(0, 0, r * 0.85, -Math.PI, 0);
          ctx.stroke();
          ctx.setLineDash([]);
          this.drawBurst(ctx, r * 0.65, "#ffffff", "#f59e0b", 8, p);
          break;
        case "mrna_lnp":
          ctx.strokeStyle = "#8b5cf6";
          ctx.lineWidth = 3.5;
          ctx.beginPath();
          ctx.arc(0, 0, r * 0.78, 0, Math.PI * 2);
          ctx.stroke();
          ctx.strokeStyle = "#10b981";
          ctx.lineWidth = 3.5;
          ctx.beginPath();
          for (let x = -r * 0.6; x <= r * 0.6; x += 6) {
            const y = Math.sin(x * 0.12 + p * 8) * 14;
            if (x === -r * 0.6) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
          break;
        case "ipsc_reprogram": {
          const cols = ["#0ea5e9", "#10b981", "#f59e0b", "#ec4899"];
          for (let i = 0; i < 4; i++) {
            const ang = p * 5 + (i * Math.PI) / 2;
            ctx.fillStyle = cols[i];
            ctx.beginPath();
            ctx.arc(Math.cos(ang) * r * 0.6, Math.sin(ang) * r * 0.6, 8, 0, Math.PI * 2);
            ctx.fill();
          }
          break;
        }
        case "recombinant_splice":
          ctx.strokeStyle = "#65a30d";
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.arc(0, 0, r * 0.72, 0, Math.PI * 1.45);
          ctx.stroke();
          ctx.strokeStyle = "#0ea5e9";
          ctx.beginPath();
          ctx.arc(0, 0, r * 0.72, Math.PI * 1.45, Math.PI * 2);
          ctx.stroke();
          break;
        case "directed_evo":
          ctx.strokeStyle = "#f59e0b";
          ctx.lineWidth = 3.5;
          ctx.beginPath();
          ctx.moveTo(-r * 0.9, r * 0.35);
          ctx.lineTo(-r * 0.35, -r * 0.25);
          ctx.lineTo(0, r * 0.1);
          ctx.lineTo(r * 0.45, -r * 0.75);
          ctx.lineTo(r * 0.9, -r * 0.2);
          ctx.stroke();
          this.drawBurst(ctx, r * 0.55, "#ffffff", "#f59e0b", 7, p);
          break;
        case "syn_genome":
          ctx.strokeStyle = "#14b8a6";
          ctx.lineWidth = 3.5;
          this.drawPolygon(ctx, 0, 0, r * 0.75, 8, p * 2);
          ctx.strokeStyle = "#0ea5e9";
          this.drawPolygon(ctx, 0, 0, r * 0.45, 8, -p * 2);
          break;
        case "pea_punnett": {
          const s = r * 0.75;
          ctx.strokeStyle = "#10b981";
          ctx.lineWidth = 3.5;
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
      ctx.lineWidth = 4.5 * (1 - p * 0.5);
      for (let i = 0; i < rays; i++) {
        const a = (i / rays) * Math.PI * 2 + p * 0.5;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * radius * 0.25, Math.sin(a) * radius * 0.25);
        ctx.lineTo(Math.cos(a) * radius, Math.sin(a) * radius);
        ctx.stroke();
      }
      ctx.fillStyle = innerCol;
      ctx.beginPath();
      ctx.arc(0, 0, radius * 0.25 * (1 - p * 0.4), 0, Math.PI * 2);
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
