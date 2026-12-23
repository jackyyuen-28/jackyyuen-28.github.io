/* Aetheria Rails - Zelda 2D ARPG Dungeon & Tactical Philosophy Chess Shrine */
window.ARPGMode = {
  region: null,
  keys: {},
  player: { x: 240, y: 360, facing: 1, anim: 0, atkTimer: 0, dashTimer: 0, hurtTimer: 0 },
  magicCircle: null,
  bombs: [],
  props: [],
  enemies: [],
  lastActionKey: "",
  repeatCount: 0,

  enter(regionId) {
    this.region = window.Engine.getRegion(regionId);
    this.keys = {};
    this.player = { x: 260, y: 360, facing: 1, anim: 0, atkTimer: 0, dashTimer: 0, hurtTimer: 0 };
    this.magicCircle = null;
    this.bombs = [];
    this.props = [
      { type: "boulder", x: 460, y: 300, r: 28 },
      { type: "prism", x: 640, y: 200, r: 28 },
      { type: "cracked_wall", x: 640, y: 500, r: 30, broken: false },
      { type: "chest", x: 1080, y: 360, r: 28, opened: false }
    ];
    this.enemies = [
      {
        id: "boss",
        sprite: this.region.boss,
        x: 900,
        y: 360,
        hp: 180,
        maxHp: 180,
        size: 112,
        speed: 55,
        hurtTimer: 0,
        isBoss: true
      },
      {
        id: "mob1",
        sprite: this.region.mob,
        x: 780,
        y: 220,
        hp: 80,
        maxHp: 80,
        size: 76,
        speed: 75,
        hurtTimer: 0,
        isBoss: false
      }
    ];
  },

  onKeyDown(e) {
    const k = e.key.toLowerCase();
    this.keys[k] = true;
    if (k === "1") { window.GAME_STATE.activeHeroIndex = 0; window.Engine.updateHUD(); }
    if (k === "2") { window.GAME_STATE.activeHeroIndex = 1; window.Engine.updateHUD(); }
    if (k === "3") { window.GAME_STATE.activeHeroIndex = 2; window.Engine.updateHUD(); }
    if (k === "4") { window.GAME_STATE.activeHeroIndex = 3; window.Engine.updateHUD(); }
    if (k === "j") this.triggerAttack();
    if (k === "k") this.triggerMagicCircle();
    if (k === "l") this.triggerBombOrInteract();
    if (k === "shift") this.player.dashTimer = 0.25;
  },

  onKeyUp(e) {
    this.keys[e.key.toLowerCase()] = false;
  },

  triggerAttack() {
    this.player.atkTimer = 0.28;
    const hero = window.Engine.getActiveHero();
    if (this.lastActionKey === "j") this.repeatCount++;
    else { this.lastActionKey = "j"; this.repeatCount = 1; }

    this.enemies.forEach((en) => {
      if (en.hp <= 0) return;
      const d = Math.hypot(en.x - this.player.x, en.y - this.player.y);
      if (d < (hero.weaponType === "beam" ? 260 : 120)) {
        // Popper's Falsifiability: black slime resists 3x identical button spam
        let dmg = hero.atk;
        if (en.sprite === "mob_black_slime" && this.repeatCount >= 3) {
          dmg = Math.round(dmg * 0.35);
        }
        en.hp = Math.max(0, en.hp - dmg);
        en.hurtTimer = 0.18;
      }
    });
    this.checkVictory();
  },

  triggerMagicCircle() {
    const hero = window.Engine.getActiveHero();
    const st = window.GAME_STATE.party[hero.id];
    if (!st || st.mp < 20) return;
    st.mp -= 20;

    if (this.lastActionKey === "k") this.repeatCount++;
    else { this.lastActionKey = "k"; this.repeatCount = 1; }

    const knots = window.GAME_STATE.equippedKnots || [];
    const radius = knots.includes("doubt") ? 185 : 145;
    this.magicCircle = { x: this.player.x, y: this.player.y, r: radius, timer: 1.0, angle: 0 };

    const dmg = (knots.includes("symmetry") ? 46 : 30) + (knots.includes("occam") ? 12 : 0);
    if (knots.includes("stoic")) {
      st.hp = Math.min(st.maxHp, st.hp + 15);
    }
    this.enemies.forEach((en) => {
      if (en.hp <= 0) return;
      if (Math.hypot(en.x - this.player.x, en.y - this.player.y) < radius + en.size * 0.3) {
        en.hp = Math.max(0, en.hp - dmg);
        en.hurtTimer = 0.25;
      }
    });
    window.Engine.updateHUD();
    this.checkVictory();
  },

  triggerBombOrInteract() {
    // Check treasure chest nearby
    for (const p of this.props) {
      if (p.type === "chest" && !p.opened && Math.hypot(p.x - this.player.x, p.y - this.player.y) < 85) {
        p.opened = true;
        window.Engine.grantRelic(this.region.relic);
        window.Engine.showToast(window.Engine.t("victory") + window.Engine.bi(window.GAME_DATA.RELICS[this.region.relic].name));
        return;
      }
    }
    // Place bomb
    this.bombs.push({ x: this.player.x + this.player.facing * 36, y: this.player.y, timer: 0.9 });
  },

  checkVictory() {
    const alive = this.enemies.filter((e) => e.hp > 0);
    if (alive.length === 0) {
      window.Engine.grantRelic(this.region.relic);
      if (!window.GAME_STATE.completedQuests.includes(this.region.id)) {
        window.GAME_STATE.completedQuests.push(this.region.id);
      }
      if (this.region.id === "r5") {
        window.TrainInterior.triggerEnding();
      } else {
        window.Engine.showToast(window.Engine.t("victory") + window.Engine.bi(window.GAME_DATA.RELICS[this.region.relic].name));
        setTimeout(() => window.Engine.setScene("overworld"), 1400);
      }
    }
  },

  updateAndDraw(ctx, dt, W, H) {
    const hero = window.Engine.getActiveHero();
    const speed = (this.player.dashTimer > 0 ? 380 : hero.speed);
    if (this.player.dashTimer > 0) this.player.dashTimer = Math.max(0, this.player.dashTimer - dt);
    if (this.player.atkTimer > 0) this.player.atkTimer = Math.max(0, this.player.atkTimer - dt);
    if (this.player.hurtTimer > 0) this.player.hurtTimer = Math.max(0, this.player.hurtTimer - dt);

    let mx = 0, my = 0;
    if (this.keys["w"] || this.keys["arrowup"]) my -= 1;
    if (this.keys["s"] || this.keys["arrowdown"]) my += 1;
    if (this.keys["a"] || this.keys["arrowleft"]) { mx -= 1; this.player.facing = -1; }
    if (this.keys["d"] || this.keys["arrowright"]) { mx += 1; this.player.facing = 1; }
    if (mx !== 0 || my !== 0) {
      const len = Math.hypot(mx, my);
      this.player.x = Math.max(60, Math.min(W - 60, this.player.x + (mx / len) * speed * dt));
      this.player.y = Math.max(80, Math.min(H - 60, this.player.y + (my / len) * speed * dt));
      this.player.anim += dt * 6;
    }

    // Regenerate MP slowly
    const st = window.GAME_STATE.party[hero.id];
    if (st && st.mp < st.maxMp) st.mp = Math.min(st.maxMp, st.mp + dt * 5);

    // Update bombs
    this.bombs = this.bombs.filter((b) => {
      b.timer -= dt;
      if (b.timer <= 0) {
        this.props.forEach((p) => {
          if (p.type === "cracked_wall" && Math.hypot(p.x - b.x, p.y - b.y) < 110) p.broken = true;
        });
        this.enemies.forEach((en) => {
          if (en.hp > 0 && Math.hypot(en.x - b.x, en.y - b.y) < 130) {
            en.hp = Math.max(0, en.hp - 36);
            en.hurtTimer = 0.25;
          }
        });
        this.checkVictory();
        return false;
      }
      return true;
    });

    // Update enemies
    this.enemies.forEach((en) => {
      if (en.hp <= 0) return;
      if (en.hurtTimer > 0) en.hurtTimer = Math.max(0, en.hurtTimer - dt);
      const dx = this.player.x - en.x;
      const dy = this.player.y - en.y;
      const d = Math.hypot(dx, dy);
      if (d > 48) {
        en.x += (dx / d) * en.speed * dt;
        en.y += (dy / d) * en.speed * dt;
      } else if (this.player.hurtTimer <= 0) {
        this.player.hurtTimer = 0.7;
        st.hp = Math.max(10, st.hp - (en.isBoss ? 10 : 6));
        window.Engine.updateHUD();
      }
    });

    // Draw tiled floor
    const tileImg = window.ASSETS.tiles[this.region.tile];
    const ts = 96;
    for (let x = 0; x < W; x += ts) {
      for (let y = 0; y < H; y += ts) {
        if (tileImg && tileImg.complete && tileImg.naturalWidth > 0) ctx.drawImage(tileImg, x, y, ts, ts);
        else { ctx.fillStyle = "#2E3A30"; ctx.fillRect(x, y, ts, ts); }
      }
    }

    // Center regional magic circle decoration
    const cImg = window.ASSETS.circles[this.region.circle];
    if (cImg && cImg.complete && cImg.naturalWidth > 0) {
      ctx.save();
      ctx.globalAlpha = 0.45;
      ctx.drawImage(cImg, W / 2 - 140, H / 2 - 140, 280, 280);
      ctx.restore();
    }

    // Active spell magic circle
    if (this.magicCircle) {
      this.magicCircle.timer -= dt;
      this.magicCircle.angle += dt * 3;
      if (this.magicCircle.timer <= 0) this.magicCircle = null;
      else if (cImg && cImg.complete && cImg.naturalWidth > 0) {
        ctx.save();
        ctx.translate(this.magicCircle.x, this.magicCircle.y);
        ctx.rotate(this.magicCircle.angle);
        ctx.globalAlpha = Math.min(1, this.magicCircle.timer);
        const r = this.magicCircle.r;
        ctx.drawImage(cImg, -r, -r, r * 2, r * 2);
        ctx.restore();
      }
    }

    // Draw props
    this.props.forEach((p) => {
      if (p.broken) return;
      const img = window.ASSETS.props[p.type];
      if (img && img.complete && img.naturalWidth > 0) {
        ctx.save();
        if (p.opened) ctx.globalAlpha = 0.5;
        ctx.drawImage(img, p.x - 36, p.y - 36, 72, 72);
        ctx.restore();
      }
    });

    // Draw bombs
    this.bombs.forEach((b) => {
      ctx.fillStyle = b.timer < 0.3 ? "#D9534F" : "#222";
      ctx.beginPath();
      ctx.arc(b.x, b.y, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#C8A252";
      ctx.lineWidth = 2;
      ctx.stroke();
    });

    // Draw enemies
    this.enemies.forEach((en) => {
      if (en.hp <= 0) return;
      const img = window.ASSETS.sprites[en.sprite];
      ctx.save();
      if (en.hurtTimer > 0) ctx.globalAlpha = 0.65;
      window.Engine.drawSpriteCell(ctx, img, 0, 0, en.x, en.y, en.size, en.size, this.player.x < en.x);
      ctx.restore();
      // HP bar
      const bw = en.isBoss ? 110 : 64;
      ctx.fillStyle = "#182238";
      ctx.fillRect(en.x - bw / 2, en.y - en.size / 2 - 14, bw, 8);
      ctx.fillStyle = "#C94A38";
      ctx.fillRect(en.x - bw / 2 + 1, en.y - en.size / 2 - 13, (bw - 2) * (en.hp / en.maxHp), 6);
    });

    // Draw active hero
    const pImg = window.ASSETS.sprites[hero.id];
    const col = this.player.atkTimer > 0 ? 0 : (mx !== 0 || my !== 0 ? (Math.floor(this.player.anim) % 2) : 0);
    const row = this.player.atkTimer > 0 ? 1 : 0;
    window.Engine.drawSpriteCell(ctx, pImg, col, row, this.player.x, this.player.y, 82, 82, this.player.facing < 0);

    // Attack beam arc visual
    if (this.player.atkTimer > 0 && hero.weaponType === "beam") {
      ctx.save();
      ctx.strokeStyle = "#F7D98A";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(this.player.x, this.player.y);
      ctx.lineTo(this.player.x + this.player.facing * 240, this.player.y);
      ctx.stroke();
      ctx.restore();
    }
  }
};

/* Tactical Philosophy Chess Shrine */
window.ChessMode = {
  region: null,
  size: 6,
  board: [],
  selected: null,

  enter(regionId) {
    this.region = window.Engine.getRegion(regionId);
    this.size = this.region.chessSize || 6;
    this.selected = null;
    this.board = Array.from({ length: this.size }, () => Array(this.size).fill(null));
    const goldOrder = ["gold_rook", "gold_knight", "gold_queen", "gold_king", "gold_knight", "gold_rook", "gold_rook", "gold_knight"];
    const stasisOrder = ["stasis_rook", "stasis_knight", "stasis_queen", "stasis_king", "stasis_knight", "stasis_rook", "stasis_rook", "stasis_knight"];
    for (let c = 0; c < this.size; c++) {
      this.board[0][c] = { side: "stasis", key: stasisOrder[c % stasisOrder.length] };
      this.board[this.size - 1][c] = { side: "gold", key: goldOrder[c % goldOrder.length] };
    }
  },

  onClick(nx, ny, W, H) {
    const boardPx = Math.min(W, H) * 0.78;
    const ox = (W - boardPx) / 2;
    const oy = (H - boardPx) / 2;
    const cell = boardPx / this.size;
    const c = Math.floor((nx * W - ox) / cell);
    const r = Math.floor((ny * H - oy) / cell);
    if (r < 0 || r >= this.size || c < 0 || c >= this.size) return;

    const clicked = this.board[r][c];
    if (!this.selected) {
      if (clicked && clicked.side === "gold") this.selected = { r, c };
      return;
    }

    const from = this.selected;
    if (clicked && clicked.side === "gold") {
      this.selected = { r, c };
      return;
    }

    // Move piece
    const captured = this.board[r][c];
    this.board[r][c] = this.board[from.r][from.c];
    this.board[from.r][from.c] = null;
    this.selected = null;

    if (captured && captured.key === "stasis_king") {
      window.Engine.grantRelic(this.region.relic);
      if (this.region.id === "r5") window.TrainInterior.triggerEnding();
      else {
        window.Engine.showToast(window.Engine.t("victory") + window.Engine.bi(window.GAME_DATA.RELICS[this.region.relic].name));
        setTimeout(() => window.Engine.setScene("overworld"), 1400);
      }
      return;
    }

    // Simple AI step for Stasis side
    for (let rr = 0; rr < this.size - 1; rr++) {
      for (let cc = 0; cc < this.size; cc++) {
        const p = this.board[rr][cc];
        if (p && p.side === "stasis" && !this.board[rr + 1][cc]) {
          this.board[rr + 1][cc] = p;
          this.board[rr][cc] = null;
          return;
        }
      }
    }
  },

  draw(ctx, W, H) {
    // Background
    const bg = window.ASSETS.backgrounds[this.region.bg];
    if (bg && bg.complete && bg.naturalWidth > 0) ctx.drawImage(bg, 0, 0, W, H);
    ctx.fillStyle = "rgba(18, 24, 40, 0.72)";
    ctx.fillRect(0, 0, W, H);

    const boardPx = Math.min(W, H) * 0.78;
    const ox = (W - boardPx) / 2;
    const oy = (H - boardPx) / 2;
    const cell = boardPx / this.size;

    ctx.strokeStyle = "#C8A252";
    ctx.lineWidth = 4;
    ctx.strokeRect(ox - 4, oy - 4, boardPx + 8, boardPx + 8);

    for (let r = 0; r < this.size; r++) {
      for (let c = 0; c < this.size; c++) {
        const light = (r + c) % 2 === 0;
        ctx.fillStyle = light ? "#E8D9B8" : "#2D3A54";
        ctx.fillRect(ox + c * cell, oy + r * cell, cell, cell);
        if (this.selected && this.selected.r === r && this.selected.c === c) {
          ctx.strokeStyle = "#F7D98A";
          ctx.lineWidth = 4;
          ctx.strokeRect(ox + c * cell + 2, oy + r * cell + 2, cell - 4, cell - 4);
        }
        const piece = this.board[r][c];
        if (piece) {
          const img = window.ASSETS.chess[piece.key];
          if (img && img.complete && img.naturalWidth > 0) {
            ctx.drawImage(img, ox + c * cell + cell * 0.1, oy + r * cell + cell * 0.1, cell * 0.8, cell * 0.8);
          }
        }
      }
    }
  }
};
