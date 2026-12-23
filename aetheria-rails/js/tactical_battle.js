/* Aetheria Rails — Turn-Based Tactical Grid RPG Engine */
window.TacticalBattle = {
  chapter: null,
  cols: 8,
  rows: 6,
  units: [],
  obstacles: [],
  circles: [],
  phase: "player", // player | enemy
  turn: 1,
  selected: null,
  pendingMoveFrom: null,
  mode: "idle", // idle | move | attack | skill | quipu
  reachable: [],
  targets: [],
  floats: [],
  bursts: [],
  frozenRow: -1,
  imgs: {},
  rafId: null,
  lastTime: 0,

  start(chapter) {
    this.chapter = chapter;
    this.cols = chapter.boardCols || 8;
    this.rows = chapter.boardRows || 6;
    this.phase = "player";
    this.turn = 1;
    this.selected = null;
    this.pendingMoveFrom = null;
    this.mode = "idle";
    this.reachable = [];
    this.targets = [];
    this.floats = [];
    this.bursts = [];
    this.frozenRow = -1;

    this.obstacles = (chapter.obstacles || []).map((o) => ({ ...o }));
    this.circles = (chapter.circles || []).map((c) => ({ ...c }));

    const partyIds = window.GameApp.state.party;
    const buff = window.GameApp.state.battleBuff || { atk: 0, hp: 0 };
    this.units = [];

    partyIds.forEach((id, i) => {
      const h = window.RPG_DATA.HEROES[id];
      if (!h) return;
      this.units.push({
        id: h.id,
        team: "player",
        sprite: h.id,
        name: h.name,
        x: 1,
        y: Math.min(this.rows - 1, 1 + i),
        hp: h.hp + buff.hp,
        maxHp: h.hp + buff.hp,
        atk: h.atk + buff.atk,
        mov: h.mov,
        rng: h.rng,
        skill: h.skill,
        acted: false,
        guard: false,
        hurtTimer: 0
      });
    });

    (chapter.enemies || []).forEach((e, i) => {
      this.units.push({
        id: `enemy_${i}`,
        team: "enemy",
        sprite: e.sprite,
        name: e.name,
        x: Math.min(this.cols - 1, e.x),
        y: Math.min(this.rows - 1, e.y),
        hp: e.hp,
        maxHp: e.hp,
        atk: e.atk,
        mov: e.mov || 2,
        rng: e.rng || 1,
        isBoss: !!e.isBoss,
        type: e.type || "normal",
        decoys: e.decoys || 0,
        lastHitKind: "",
        shielded: false,
        acted: false,
        hurtTimer: 0
      });
    });

    this.preloadSprites();
    this.showBanner(window.GameApp.lang === "zh" ? "我方回合 PLAYER PHASE" : "PLAYER PHASE");
    this.renderActionBar();
    this.startLoop();
  },

  stop() {
    if (this.rafId) cancelAnimationFrame(this.rafId);
    this.rafId = null;
  },

  preloadSprites() {
    const load = (k, src) => {
      if (this.imgs[k]) return;
      const im = new Image();
      im.src = src;
      this.imgs[k] = im;
    };
    load("tile", window.RPG_DATA.ASSETS.tiles[this.chapter.tile]);
    load("circle", window.RPG_DATA.ASSETS.circles[this.chapter.circle]);
    Object.entries(window.RPG_DATA.ASSETS.props).forEach(([k, s]) => load(`prop_${k}`, s));
    this.units.forEach((u) => load(`spr_${u.sprite}`, window.RPG_DATA.ASSETS.sprites[u.sprite]));
  },

  showBanner(text) {
    const b = document.getElementById("phase-banner");
    if (!b) return;
    b.textContent = text;
    b.classList.remove("hidden");
    clearTimeout(this._bt);
    this._bt = setTimeout(() => b.classList.add("hidden"), 1150);
  },

  unitAt(x, y) {
    return this.units.find((u) => u.hp > 0 && u.x === x && u.y === y);
  },

  obstacleAt(x, y) {
    return this.obstacles.find((o) => o.x === x && o.y === y);
  },

  circleAt(x, y) {
    return this.circles.find((c) => c.x === x && c.y === y);
  },

  dist(ax, ay, bx, by) {
    return Math.abs(ax - bx) + Math.abs(ay - by);
  },

  computeReachable(u) {
    const out = [];
    for (let x = 0; x < this.cols; x++) {
      for (let y = 0; y < this.rows; y++) {
        if (this.dist(u.x, u.y, x, y) <= u.mov) {
          if (x === u.x && y === u.y) continue;
          if (this.unitAt(x, y) || this.obstacleAt(x, y)) continue;
          if (this.frozenRow === y && u.team === "player") continue;
          out.push({ x, y });
        }
      }
    }
    return out;
  },

  computeTargets(u, rngBoost) {
    const r = u.rng + (rngBoost || 0);
    return this.units.filter((t) => t.hp > 0 && t.team !== u.team && this.dist(u.x, u.y, t.x, t.y) <= r);
  },

  getCanvasLayout(W, H) {
    const padX = 48;
    const padTop = 76;
    const padBottom = 112;
    const cw = Math.floor((W - padX * 2) / this.cols);
    const ch = Math.floor((H - padTop - padBottom) / this.rows);
    const cell = Math.max(48, Math.min(cw, ch));
    const bw = cell * this.cols;
    const bh = cell * this.rows;
    return { ox: Math.floor((W - bw) / 2), oy: Math.floor(padTop + (H - padTop - padBottom - bh) / 2), cell, bw, bh };
  },

  onCanvasClick(ev) {
    if (this.phase !== "player") return;
    const canvas = document.getElementById("battle-canvas");
    const rect = canvas.getBoundingClientRect();
    const px = ((ev.clientX - rect.left) / rect.width) * canvas.width;
    const py = ((ev.clientY - rect.top) / rect.height) * canvas.height;
    const { ox, oy, cell } = this.getCanvasLayout(canvas.width, canvas.height);
    const gx = Math.floor((px - ox) / cell);
    const gy = Math.floor((py - oy) / cell);
    if (gx < 0 || gx >= this.cols || gy < 0 || gy >= this.rows) return;

    const clickedUnit = this.unitAt(gx, gy);

    // Executing attack/skill/quipu on red target
    if ((this.mode === "attack" || this.mode === "skill" || this.mode === "quipu") && this.selected) {
      const target = this.targets.find((t) => t.x === gx && t.y === gy);
      if (target) {
        this.performAction(this.selected, target, this.mode);
        return;
      }
    }

    // Moving selected hero to blue tile
    if (this.mode === "move" && this.selected) {
      const ok = this.reachable.some((c) => c.x === gx && c.y === gy);
      if (ok) {
        this.pendingMoveFrom = { x: this.selected.x, y: this.selected.y };
        this.selected.x = gx;
        this.selected.y = gy;
        this.reachable = [];
        this.targets = this.computeTargets(this.selected, 0);
        this.mode = "acted_move";
        this.renderActionBar();
        return;
      }
    }

    // Select hero
    if (clickedUnit && clickedUnit.team === "player" && !clickedUnit.acted) {
      this.selected = clickedUnit;
      this.pendingMoveFrom = null;
      this.reachable = this.computeReachable(clickedUnit);
      this.targets = this.computeTargets(clickedUnit, 0);
      this.mode = "move";
      this.renderActionBar();
    }
  },

  chooseMode(mode) {
    if (!this.selected || this.phase !== "player") return;
    if (mode === "undo" && this.pendingMoveFrom) {
      this.selected.x = this.pendingMoveFrom.x;
      this.selected.y = this.pendingMoveFrom.y;
      this.pendingMoveFrom = null;
      this.reachable = this.computeReachable(this.selected);
      this.targets = this.computeTargets(this.selected, 0);
      this.mode = "move";
      this.renderActionBar();
      return;
    }
    if (mode === "wait") {
      this.finishUnit(this.selected);
      return;
    }
    const knot = window.GameApp.state.equippedQuipu;
    const rngBoost = (mode === "quipu" && knot === "quipu_doubt") ? 1 : (mode === "skill" && this.selected.id === "noa" ? 1 : 0);
    this.mode = mode;
    this.reachable = [];
    this.targets = this.computeTargets(this.selected, rngBoost);
    if (mode === "skill" && this.selected.id === "selena" && this.targets.length === 0) {
      // Self/ally heal if no enemy in range
      this.selected.hp = Math.min(this.selected.maxHp, this.selected.hp + 25);
      this.addFloat(this.selected.x, this.selected.y, "HEAL +25", "#6be088");
      this.finishUnit(this.selected);
      return;
    }
    this.renderActionBar();
  },

  performAction(attacker, target, kind) {
    let mult = kind === "skill" ? (attacker.skill ? attacker.skill.power : 1.3) : (kind === "quipu" ? 1.25 : 1.0);
    const knot = window.GameApp.state.equippedQuipu;
    const lang = window.GameApp.lang;

    // Ch.1 Popper's Falsifiability: black slime shields repeated identical action
    if (target.type === "slime") {
      if (target.lastHitKind === kind && kind !== "quipu") {
        target.shielded = true;
        mult *= 0.5;
        this.addFloat(target.x, target.y, lang === "zh" ? "抗性!" : "SHIELD!", "#9bc4ff");
      } else if (target.lastHitKind && target.lastHitKind !== kind) {
        target.shielded = false;
        mult *= 1.5;
        this.addFloat(target.x, target.y, lang === "zh" ? "破防 1.5x!" : "BREAK 1.5x!", "#ffd966");
      }
      target.lastHitKind = kind;
    }

    // Ch.2 Occam's Razor: decoys purged by Selena or quipu_occam
    if (target.decoys > 0 && (attacker.id === "selena" || (kind === "quipu" && knot === "quipu_occam"))) {
      target.decoys = 0;
      this.addFloat(target.x, target.y, lang === "zh" ? "淨化分身!" : "PURGED!", "#ffd966");
    }

    // Ch.3 Kant Symmetry circle
    if (this.chapter.num === 3 && (this.circleAt(attacker.x, attacker.y) || this.circleAt(target.x, target.y))) {
      mult *= 1.5;
    }

    // Ch.5 break frozen row with Noa skill or doubt knot
    if (this.chapter.num === 5 && ((kind === "skill" && attacker.id === "noa") || (kind === "quipu" && knot === "quipu_doubt"))) {
      this.frozenRow = -1;
      this.addFloat(target.x, target.y, lang === "zh" ? "破除靜滯!" : "UNFROZEN!", "#8ee3ff");
    }

    if (kind === "quipu" && knot === "quipu_stoic") {
      attacker.hp = Math.min(attacker.maxHp, attacker.hp + 20);
      this.addFloat(attacker.x, attacker.y, "HEAL +20", "#6be088");
    }

    const dmg = Math.max(8, Math.round(attacker.atk * mult));
    target.hp = Math.max(0, target.hp - dmg);
    target.hurtTimer = 0.25;
    this.bursts.push({ x: target.x, y: target.y, timer: 0.45 });
    this.addFloat(target.x, target.y, `-${dmg}`, "#ff7a6b");

    // Heinrich knockback
    if (kind === "skill" && attacker.id === "heinrich") {
      attacker.guard = true;
      const nx = target.x + Math.sign(target.x - attacker.x);
      if (nx >= 0 && nx < this.cols && !this.unitAt(nx, target.y) && !this.obstacleAt(nx, target.y)) {
        target.x = nx;
      }
    }

    this.finishUnit(attacker);
  },

  finishUnit(u) {
    u.acted = true;
    this.selected = null;
    this.pendingMoveFrom = null;
    this.reachable = [];
    this.targets = [];
    this.mode = "idle";
    this.renderActionBar();

    if (this.checkBattleEnd()) return;
    if (this.units.filter((x) => x.team === "player" && x.hp > 0 && !x.acted).length === 0) {
      this.endPlayerTurn();
    }
  },

  endPlayerTurn() {
    if (this.phase !== "player") return;
    this.phase = "enemy";
    this.selected = null;
    this.reachable = [];
    this.targets = [];
    this.mode = "idle";
    this.renderActionBar();
    this.showBanner(window.GameApp.lang === "zh" ? "敵方回合 ENEMY PHASE" : "ENEMY PHASE");

    const enemies = this.units.filter((u) => u.team === "enemy" && u.hp > 0);
    enemies.forEach((en, idx) => {
      setTimeout(() => {
        if (this.phase !== "enemy" || en.hp <= 0) return;
        this.runEnemyAI(en);
        if (this.checkBattleEnd()) return;
        if (idx === enemies.length - 1) {
          setTimeout(() => this.startPlayerTurn(), 450);
        }
      }, 500 + idx * 480);
    });
  },

  runEnemyAI(en) {
    const heroes = this.units.filter((u) => u.team === "player" && u.hp > 0);
    if (!heroes.length) return;
    heroes.sort((a, b) => this.dist(en.x, en.y, a.x, a.y) - this.dist(en.x, en.y, b.x, b.y));
    const target = heroes[0];

    // Move closer if out of range
    if (this.dist(en.x, en.y, target.x, target.y) > en.rng) {
      const steps = this.computeReachable(en);
      if (steps.length) {
        steps.sort((a, b) => this.dist(a.x, a.y, target.x, target.y) - this.dist(b.x, b.y, target.x, target.y));
        en.x = steps[0].x;
        en.y = steps[0].y;
      }
    }

    if (this.dist(en.x, en.y, target.x, target.y) <= en.rng) {
      let dmg = en.atk;
      if (target.guard) dmg = Math.round(dmg * 0.6);
      if (this.chapter.num === 3 && (this.circleAt(en.x, en.y) || this.circleAt(target.x, target.y))) {
        dmg = Math.round(dmg * 1.5);
      }
      target.hp = Math.max(0, target.hp - dmg);
      target.hurtTimer = 0.25;
      this.bursts.push({ x: target.x, y: target.y, timer: 0.4 });
      this.addFloat(target.x, target.y, `-${dmg}`, "#ff5e5e");
    }
  },

  startPlayerTurn() {
    this.turn += 1;
    // Ch.4 Arctic Gale every 2nd turn
    if (this.chapter.num === 4 && this.turn % 2 === 0) {
      this.showBanner(window.GameApp.lang === "zh" ? "極地暴風雪！未進結界單位向右吹退" : "ARCTIC GALE!");
      this.units.forEach((u) => {
        if (u.hp <= 0 || this.circleAt(u.x, u.y)) return;
        const nx = u.x + 1;
        if (nx < this.cols && !this.unitAt(nx, u.y)) {
          if (this.obstacleAt(nx, u.y)) {
            u.hp = Math.max(1, u.hp - 10);
            this.addFloat(u.x, u.y, "-10 GALE", "#9be7ff");
          } else {
            u.x = nx;
          }
        }
      });
    }
    // Ch.5 Stasis freezes a random row
    if (this.chapter.num === 5) {
      this.frozenRow = Math.floor(Math.random() * this.rows);
    }

    this.phase = "player";
    this.units.forEach((u) => { u.acted = false; u.guard = false; });
    this.showBanner(window.GameApp.lang === "zh" ? "我方回合 PLAYER PHASE" : "PLAYER PHASE");
    this.renderActionBar();
  },

  checkBattleEnd() {
    const heroesAlive = this.units.some((u) => u.team === "player" && u.hp > 0);
    const enemiesAlive = this.units.some((u) => u.team === "enemy" && u.hp > 0);
    if (!enemiesAlive) {
      this.stop();
      window.GameApp.onBattleVictory(this.chapter);
      return true;
    }
    if (!heroesAlive) {
      this.stop();
      window.GameApp.onBattleDefeat(this.chapter);
      return true;
    }
    return false;
  },

  addFloat(x, y, text, color) {
    this.floats.push({ x, y, text, color, timer: 0.95 });
  },

  renderActionBar() {
    const bar = document.getElementById("battle-hud-bar");
    if (!bar) return;
    const zh = window.GameApp.lang === "zh";
    if (!this.selected) {
      bar.innerHTML = `
        <div class="b-info">
          <strong>${window.GameApp.bi(this.chapter.title)} — ${zh ? `第 ${this.turn} 回合` : `Turn ${this.turn}`}</strong>
          <small>${window.GameApp.bi(this.chapter.mechanicHint)}</small>
        </div>
        <div class="b-btns">
          <button class="btn gold" onclick="TacticalBattle.endPlayerTurn()">${zh ? "結束回合" : "End Turn"}</button>
        </div>
      `;
      return;
    }
    const u = this.selected;
    const knotId = window.GameApp.state.equippedQuipu;
    const knotName = knotId && window.RPG_DATA.QUIPU[knotId] ? window.GameApp.bi(window.RPG_DATA.QUIPU[knotId].name) : (zh ? "未裝備" : "None");
    bar.innerHTML = `
      <div class="b-unit">
        <img src="${window.RPG_DATA.ASSETS.portraits[u.id]}" alt="${u.id}"/>
        <div>
          <strong>${window.GameApp.bi(u.name)} (HP ${u.hp}/${u.maxHp} | ATK ${u.atk})</strong>
          <small>${window.GameApp.bi(u.skill.name)}：${window.GameApp.bi(u.skill.desc)}</small>
        </div>
      </div>
      <div class="b-btns">
        <button class="btn small ${this.mode === "attack" ? "gold" : ""}" onclick="TacticalBattle.chooseMode('attack')">${zh ? "攻擊" : "Attack"}</button>
        <button class="btn small ${this.mode === "skill" ? "gold" : ""}" onclick="TacticalBattle.chooseMode('skill')">${zh ? "哲學技能" : "Skill"}</button>
        <button class="btn small ${this.mode === "quipu" ? "gold" : ""}" onclick="TacticalBattle.chooseMode('quipu')">${zh ? "奇普" : "Quipu"} (${knotName})</button>
        <button class="btn small" onclick="TacticalBattle.chooseMode('wait')">${zh ? "待機" : "Wait"}</button>
        ${this.pendingMoveFrom ? `<button class="btn small" onclick="TacticalBattle.chooseMode('undo')">${zh ? "取消移動" : "Undo"}</button>` : ""}
        <button class="btn small gold" onclick="TacticalBattle.endPlayerTurn()">${zh ? "結束回合" : "End Turn"}</button>
      </div>
    `;
  },

  startLoop() {
    this.stop();
    this.lastTime = performance.now();
    const tick = (now) => {
      const dt = Math.min(0.05, (now - this.lastTime) / 1000);
      this.lastTime = now;
      this.draw(dt);
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  },

  draw(dt) {
    const canvas = document.getElementById("battle-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const W = canvas.width;
    const H = canvas.height;
    ctx.clearRect(0, 0, W, H);

    // Subtle dark indigo frame
    ctx.fillStyle = "#121a2b";
    ctx.fillRect(0, 0, W, H);

    const { ox, oy, cell } = this.getCanvasLayout(W, H);
    const tileImg = this.imgs.tile;
    const circImg = this.imgs.circle;

    // Draw grid
    for (let x = 0; x < this.cols; x++) {
      for (let y = 0; y < this.rows; y++) {
        const px = ox + x * cell;
        const py = oy + y * cell;
        if (tileImg && tileImg.complete && tileImg.naturalWidth > 0) ctx.drawImage(tileImg, px, py, cell, cell);
        else { ctx.fillStyle = (x + y) % 2 === 0 ? "#3c4d3e" : "#344437"; ctx.fillRect(px, py, cell, cell); }

        if (this.frozenRow === y) {
          ctx.fillStyle = "rgba(130, 210, 255, 0.34)";
          ctx.fillRect(px, py, cell, cell);
        }

        if (this.circleAt(x, y) && circImg && circImg.complete && circImg.naturalWidth > 0) {
          ctx.save();
          ctx.globalAlpha = 0.85;
          ctx.drawImage(circImg, px + 2, py + 2, cell - 4, cell - 4);
          ctx.restore();
        }

        if (this.reachable.some((c) => c.x === x && c.y === y)) {
          ctx.fillStyle = "rgba(56, 130, 220, 0.44)";
          ctx.fillRect(px + 1, py + 1, cell - 2, cell - 2);
        }
        if (this.targets.some((t) => t.x === x && t.y === y)) {
          ctx.fillStyle = "rgba(215, 65, 65, 0.48)";
          ctx.fillRect(px + 1, py + 1, cell - 2, cell - 2);
        }

        ctx.strokeStyle = "rgba(24, 34, 56, 0.45)";
        ctx.lineWidth = 1;
        ctx.strokeRect(px, py, cell, cell);
      }
    }

    // Obstacles
    this.obstacles.forEach((o) => {
      const im = this.imgs[`prop_${o.type}`];
      if (im && im.complete && im.naturalWidth > 0) {
        ctx.drawImage(im, ox + o.x * cell + 4, oy + o.y * cell + 4, cell - 8, cell - 8);
      }
    });

    // Units
    const bob = Math.sin(performance.now() / 260) * 2.5;
    this.units.forEach((u) => {
      if (u.hp <= 0) return;
      if (u.hurtTimer > 0) u.hurtTimer = Math.max(0, u.hurtTimer - dt);
      const px = ox + u.x * cell + cell / 2;
      const py = oy + u.y * cell + cell / 2 + bob;
      const im = this.imgs[`spr_${u.sprite}`];

      ctx.save();
      if (u.acted) ctx.globalAlpha = 0.55;
      if (u.hurtTimer > 0) ctx.globalAlpha = 0.65;
      if (this.selected === u) {
        ctx.strokeStyle = "#f2d58a";
        ctx.lineWidth = 3;
        ctx.strokeRect(ox + u.x * cell + 2, oy + u.y * cell + 2, cell - 4, cell - 4);
      }
      if (im && im.complete && im.naturalWidth > 0) {
        const cw = im.naturalWidth / 2;
        const ch = im.naturalHeight / 2;
        ctx.drawImage(im, 0, 0, cw, ch, px - cell * 0.46, py - cell * 0.46, cell * 0.92, cell * 0.92);
      } else {
        ctx.fillStyle = u.team === "player" ? "#d7b25f" : "#c94a38";
        ctx.beginPath();
        ctx.arc(px, py, cell * 0.34, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // HP bar
      const bw = cell * 0.78;
      ctx.fillStyle = "#121a2b";
      ctx.fillRect(px - bw / 2, oy + (u.y + 1) * cell - 10, bw, 6);
      ctx.fillStyle = u.team === "player" ? "#55c774" : "#d9534f";
      ctx.fillRect(px - bw / 2 + 1, oy + (u.y + 1) * cell - 9, (bw - 2) * (u.hp / u.maxHp), 4);
    });

    // Magic circle burst fx
    this.bursts = this.bursts.filter((b) => {
      b.timer -= dt;
      if (b.timer <= 0) return false;
      if (circImg && circImg.complete && circImg.naturalWidth > 0) {
        const px = ox + b.x * cell + cell / 2;
        const py = oy + b.y * cell + cell / 2;
        const sz = cell * (1.5 - b.timer);
        ctx.save();
        ctx.globalAlpha = Math.max(0, b.timer * 2);
        ctx.drawImage(circImg, px - sz / 2, py - sz / 2, sz, sz);
        ctx.restore();
      }
      return true;
    });

    // Floating damage text
    ctx.font = "bold 18px Georgia, serif";
    ctx.textAlign = "center";
    this.floats = this.floats.filter((f) => {
      f.timer -= dt;
      if (f.timer <= 0) return false;
      const px = ox + f.x * cell + cell / 2;
      const py = oy + f.y * cell + cell * 0.25 - (0.95 - f.timer) * 32;
      ctx.fillStyle = f.color;
      ctx.strokeStyle = "#121a2b";
      ctx.lineWidth = 3;
      ctx.strokeText(f.text, px, py);
      ctx.fillText(f.text, px, py);
      return true;
    });
  }
};
