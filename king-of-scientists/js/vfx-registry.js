(function (global) {
  "use strict";

  const CANVAS_W = 1280;
  const CANVAS_H = 720;

  // Installed raster VFX sprites rendered with additive screen blending (pure #000000 = 100% transparent).
  const INSTALLED_VFX = {
    pea_punnett: "jpg",
    dna_xray: "jpg",
    transposon_jump: "jpg",
    gfp_rainbow: "jpg",
    sanger_gel: "jpg",
    mrna_lnp: "jpg",
    pcr_thermal: "jpg",
    ipsc_reprogram: "jpg",
    recombinant_splice: "jpg",
    crispr_slash: "jpg",
    directed_evo: "jpg",
    syn_genome: "jpg",
    hitspark: "jpg",
    guardspark: "jpg",
    clash_ring: "jpg",
    herbal_artemisinin: "jpg",
    ethics_ccr5: "jpg",
    photochem_storm: "jpg"
  };

  class BioVfxRegistry {
    constructor() {
      this.effects = [];
      this.spectacles = [];
      this.spriteCache = Object.create(null);
      for (const id of Object.keys(INSTALLED_VFX)) {
        this.preload(id);
      }
    }

    preload(id) {
      const ext = INSTALLED_VFX[id];
      if (!ext || this.spriteCache[id]) return;
      const img = new Image();
      const entry = { img, loaded: false, failed: false };
      img.onload = () => { entry.loaded = true; };
      img.onerror = () => { entry.failed = true; };
      img.src = `./assets/vfx/${id}.${ext}`;
      this.spriteCache[id] = entry;
    }

    spawn(type, x, y, opts = {}) {
      const count = opts.isSuper ? 14 : 7;
      const particles = Array.from({ length: count }, (_, i) => {
        const ang = (i / count) * Math.PI * 2 + Math.random() * 0.6;
        return { ang, spd: 80 + Math.random() * (opts.isSuper ? 260 : 140), sz: 2.5 + Math.random() * 4 };
      });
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
        duration: opts.duration || (opts.isSuper ? 0.68 : 0.38),
        seed: Math.random() * 100,
        particles
      });
    }

    spawnSuperSpectacle(type, x, y, dir = 1, color = "#0d9488", fighter = null) {
      this.spectacles.push({ type, x, y, dir, color, fighter, t: 0, duration: 1.08 });
    }

    clear() {
      this.effects.length = 0;
      this.spectacles.length = 0;
    }

    update(dt) {
      for (let i = this.effects.length - 1; i >= 0; i--) {
        this.effects[i].t += dt;
        if (this.effects[i].t >= this.effects[i].duration) this.effects.splice(i, 1);
      }
      for (let i = this.spectacles.length - 1; i >= 0; i--) {
        this.spectacles[i].t += dt;
        if (this.spectacles[i].t >= this.spectacles[i].duration) this.spectacles.splice(i, 1);
      }
    }

    drawSprite(ctx, type, x, y, size, rot = 0, alpha = 1, dir = 1) {
      const cached = this.spriteCache[type] || this.spriteCache.hitspark;
      if (!cached || !cached.loaded) return false;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
      ctx.translate(x, y);
      ctx.scale(dir, 1);
      ctx.rotate(rot);
      ctx.drawImage(cached.img, -size / 2, -size / 2, size, size);
      ctx.restore();
      return true;
    }

    drawBackdropSpectacles(ctx) {
      for (const sp of this.spectacles) {
        const p = Math.min(1, sp.t / sp.duration);
        const fade = p < 0.14 ? p / 0.14 : Math.max(0, 1 - (p - 0.14) / 0.86);
        ctx.save();
        ctx.fillStyle = `rgba(15, 23, 42, ${0.56 * fade})`;
        ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

        const cached = this.spriteCache[sp.type];
        if (cached && cached.loaded) {
          // Multi-layer additive raster spectacle (no vector shapes)
          const mainSz = 540 + p * 300;
          this.drawSprite(ctx, sp.type, sp.x, sp.y - 10, mainSz, p * 0.55 * sp.dir, fade * 0.96, sp.dir);
          this.drawSprite(ctx, sp.type, CANVAS_W / 2, CANVAS_H / 2 - 20, 760 + p * 240, -p * 0.35 * sp.dir, fade * 0.58, 1);
          const orbitR = 230 + p * 140;
          this.drawSprite(ctx, sp.type, sp.x + Math.cos(p * 5) * orbitR, sp.y - 30 + Math.sin(p * 5) * 90, 280 + p * 90, p * 1.6, fade * 0.72, sp.dir);
          this.drawSprite(ctx, sp.type, sp.x - Math.cos(p * 5) * orbitR, sp.y - 30 - Math.sin(p * 5) * 90, 280 + p * 90, -p * 1.6, fade * 0.72, -sp.dir);
        } else {
          this.drawFullScreenSpectacle(ctx, sp, p, fade);
        }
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
          // Layered additive screen blending removes #000000 cleanly and adds arcade punch
          ctx.globalCompositeOperation = "screen";
          const sz = fx.isSuper ? 340 : 210;
          const zoom = 0.72 + p * 0.58;
          ctx.save();
          ctx.rotate((p - 0.5) * 0.42);
          ctx.drawImage(cached.img, (-sz * zoom) / 2, (-sz * zoom) / 2, sz * zoom, sz * zoom);
          ctx.restore();

          // Bright inner echo layer for richer impact glow
          ctx.globalAlpha = Math.max(0, alpha * (fx.isSuper ? 0.75 : 0.48));
          const innerSz = sz * zoom * 0.68;
          ctx.rotate(-(p - 0.5) * 0.85);
          ctx.drawImage(cached.img, -innerSz / 2, -innerSz / 2, innerSz, innerSz);
          ctx.restore();
          continue;
        }

        // Upgraded luminous glow procedural VFX (fallback until PNGs are dropped in)
        ctx.shadowBlur = fx.isSuper ? 26 : 16;
        ctx.shadowColor = fx.color;
        this.drawProcedural(ctx, fx, p);

        // Radiant spark particle spray
        ctx.shadowBlur = 10;
        ctx.fillStyle = "#ffffff";
        for (const pt of fx.particles) {
          const dist = pt.spd * p;
          const px = Math.cos(pt.ang) * dist;
          const py = Math.sin(pt.ang) * dist;
          const r = pt.sz * (1 - p * 0.7);
          ctx.beginPath();
          ctx.arc(px, py, Math.max(0.5, r), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }

    drawFullScreenSpectacle(ctx, sp, p, fade) {
      ctx.globalAlpha = fade;
      ctx.shadowBlur = 24;
      ctx.shadowColor = sp.color;
      switch (sp.type) {
        case "gfp_rainbow": {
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
        case "crispr_slash":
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
        case "pcr_thermal": {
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
        case "dna_xray":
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
        case "sanger_gel": {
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
        case "mrna_lnp":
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
          const cols = ["#f59e0b", "#0ea5e9", "#10b981", "#ec4899"];
          for (let i = 0; i < 16; i++) {
            ctx.fillStyle = cols[i % cols.length];
            const bx = ((i * 193 + Math.floor(p * 8) * 140) % (CANVAS_W - 120)) + 20;
            const by = ((i * 137 + Math.floor(p * 6) * 90) % 480) + 110;
            ctx.fillRect(bx, by, 92, 20);
          }
          break;
        }
        case "recombinant_splice":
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
        case "directed_evo":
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
        case "syn_genome": {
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
      const r = (fx.isSuper ? 132 : 70) * (0.45 + p * 0.85);
      // Soft radial core glow for richer depth
      const g = ctx.createRadialGradient(0, 0, 2, 0, 0, r * 0.9);
      g.addColorStop(0, "rgba(255,255,255,0.85)");
      g.addColorStop(0.35, fx.color);
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.9, 0, Math.PI * 2);
      ctx.fill();

      switch (fx.type) {
        case "hitspark":
          this.drawBurst(ctx, r * 0.9, "#ffffff", fx.color, 10, p);
          break;
        case "guardspark":
          ctx.strokeStyle = "#38bdf8";
          ctx.lineWidth = 6 * (1 - p * 0.55);
          ctx.beginPath();
          ctx.arc(0, 0, r * 0.8, -Math.PI * 0.45, Math.PI * 0.45);
          ctx.stroke();
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 3;
          this.drawPolygon(ctx, 0, 0, r * 0.45, 6, p * 2);
          break;
        case "clash_ring":
          ctx.strokeStyle = "#fbbf24";
          ctx.lineWidth = 8 * (1 - p);
          ctx.beginPath();
          ctx.arc(0, 0, r * 1.45, 0, Math.PI * 2);
          ctx.stroke();
          this.drawBurst(ctx, r * 1.2, "#ffffff", "#0d9488", 14, p);
          break;
        case "gfp_rainbow": {
          const hues = ["#10b981", "#0ea5e9", "#facc15", "#ec4899"];
          hues.forEach((c, idx) => {
            ctx.strokeStyle = c;
            ctx.lineWidth = 6 - idx * 0.7;
            ctx.beginPath();
            ctx.arc(0, 0, r * (0.4 + idx * 0.22), p * 2.4 + idx, p * 2.4 + idx + Math.PI * 1.35);
            ctx.stroke();
          });
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 3;
          this.drawPolygon(ctx, 0, 0, r * 0.4, 6, p * 1.8);
          break;
        }
        case "crispr_slash":
          ctx.strokeStyle = "#ec4899";
          ctx.lineWidth = fx.isSuper ? 10 : 6.5;
          for (let i = -1; i <= 1; i++) {
            const off = i * 24;
            ctx.beginPath();
            ctx.moveTo(-r * 1.25, -r * 0.55 + off);
            ctx.lineTo(r * 1.25, r * 0.45 + off);
            ctx.stroke();
          }
          ctx.strokeStyle = "#2dd4bf";
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(0, -r * 0.9);
          ctx.lineTo(0, r * 0.9);
          ctx.stroke();
          break;
        case "pcr_thermal":
          for (let i = 0; i < 3; i++) {
            ctx.strokeStyle = i === 0 ? "#f97316" : i === 1 ? "#fbbf24" : "#38bdf8";
            ctx.lineWidth = 6 - i;
            ctx.beginPath();
            ctx.arc(i * 12 * p, 0, r * (0.42 + i * 0.28), 0, Math.PI * 2);
            ctx.stroke();
          }
          this.drawBurst(ctx, r * 0.8, "#fef3c7", "#f97316", 12, p);
          break;
        default:
          this.drawBurst(ctx, r * 0.95, "#ffffff", fx.color, 10, p);
          ctx.strokeStyle = fx.secondary;
          ctx.lineWidth = 4;
          this.drawPolygon(ctx, 0, 0, r * 0.6, 6, p * 2.2);
          break;
      }
    }

    drawBurst(ctx, radius, innerCol, outerCol, rays, p) {
      ctx.strokeStyle = outerCol;
      ctx.lineWidth = 5 * (1 - p * 0.5);
      for (let i = 0; i < rays; i++) {
        const a = (i / rays) * Math.PI * 2 + p * 0.5;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * radius * 0.22, Math.sin(a) * radius * 0.22);
        ctx.lineTo(Math.cos(a) * radius, Math.sin(a) * radius);
        ctx.stroke();
      }
      ctx.fillStyle = innerCol;
      ctx.beginPath();
      ctx.arc(0, 0, radius * 0.26 * (1 - p * 0.4), 0, Math.PI * 2);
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
