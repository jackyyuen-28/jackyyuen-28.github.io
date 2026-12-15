(function (global) {
  "use strict";

  const CANVAS_W = 1280;
  const CANVAS_H = 720;
  const GROUND_Y = 610;
  const MIN_X = 110;
  const MAX_X = 1170;
  const GRAVITY = 2100;

  const MODES = [
    { id: "1v1", label: "1v1 VERSUS", sub: "單挑對決 · 1P vs CPU", teamSize: 1, twoPlayer: false },
    { id: "3v3", label: "3v3 KOF TEAM", sub: "三人實驗室接力 · 觸發科學聯動加成", teamSize: 3, twoPlayer: false },
    { id: "arcade", label: "1P ARCADE", sub: "四大領域連戰 4 關通關賽", teamSize: 1, twoPlayer: false },
    { id: "endless", label: "ENDLESS LAB", sub: "無盡挑戰模式 · 每勝回血 35%", teamSize: 1, twoPlayer: false },
    { id: "2p", label: "2P LOCAL VS", sub: "雙人同機對戰 (鍵盤 1P vs 2P)", teamSize: 1, twoPlayer: true }
  ];

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  class BioFightingEngine {
    constructor() {
      this.canvas = document.getElementById("game");
      this.ctx = this.canvas.getContext("2d");
      this.reg = global.BioRegistry;

      this.screen = "TITLE"; // TITLE, CHAR_SELECT, STAGE_SELECT, VS_INTRO, FIGHT, ROUND_OVER, MATCH_OVER
      this.paused = false;
      this.timeSec = 0;
      this.lastFrame = performance.now();

      this.modeIndex = 0;
      this.mode = MODES[0];
      this.aiDifficulty = "NORMAL";

      // Selection state
      this.discFilter = "all";
      this.p1Team = [];
      this.p2Team = [];
      this.p1Idx = 0;
      this.p2Idx = 0;
      this.pickTurn = "p1"; // "p1" or "p2"
      this.selectedStageId = this.reg.stages[0] ? this.reg.stages[0].id : null;
      this.arcadeQueue = [];
      this.arcadeLevel = 0;
      this.endlessStreak = 0;

      // Combat state
      this.roundNum = 1;
      this.p1Wins = 0;
      this.p2Wins = 0;
      this.roundTimer = 99;
      this.hitstop = 0;
      this.shakeTimer = 0;
      this.shakeMag = 0;
      this.introTimer = 0;
      this.roundEndTimer = 0;
      this.matchWinner = null;
      this.projectiles = [];
      this.mechToast = null; // { title, desc, color, timer }
      this.superBanner = null; // { text, sub, color, timer }

      // Input state
      this.keys = Object.create(null);
      this.justPressed = Object.create(null);
      this.lastTap = Object.create(null);
      this.dashPulse = Object.create(null);
      this.mouse = { x: 0, y: 0 };
      this.hotspots = [];

      this.bindEvents();
      this.initTouchPad();
      this.updateModeBadge();
      global.BioEduHub.init((open) => {
        this.paused = open;
      });

      // Preload VFX assets if any
      for (const f of this.reg.fighters) {
        global.BioVfx.preload(f.moves.special.vfx);
        global.BioSprites.getPortrait(f);
      }

      requestAnimationFrame((ts) => this.loop(ts));
    }

    bindEvents() {
      window.addEventListener("keydown", (e) => {
        global.BioAudio.unlock();
        if (global.BioEduHub.isOpen()) {
          if (e.code === "Escape") global.BioEduHub.closeAll();
          return;
        }
        if (["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.code)) {
          e.preventDefault();
        }
        if (!this.keys[e.code]) {
          this.justPressed[e.code] = true;
          const now = performance.now();
          if (this.lastTap[e.code] && now - this.lastTap[e.code] < 240) {
            this.dashPulse[e.code] = 0.22;
          }
          this.lastTap[e.code] = now;
        }
        this.keys[e.code] = true;

        if (e.code === "Escape" || e.code === "KeyP") {
          if (this.screen === "FIGHT") {
            this.paused = !this.paused;
            global.BioAudio.play("ui");
          } else if (this.screen === "STAGE_SELECT") {
            this.screen = "CHAR_SELECT";
            global.BioAudio.play("ui");
          } else if (this.screen === "CHAR_SELECT") {
            this.screen = "TITLE";
            global.BioAudio.play("ui");
          }
        }
      });

      window.addEventListener("keyup", (e) => {
        this.keys[e.code] = false;
      });

      const toCanvasCoords = (clientX, clientY) => {
        const rect = this.canvas.getBoundingClientRect();
        return {
          x: ((clientX - rect.left) / rect.width) * CANVAS_W,
          y: ((clientY - rect.top) / rect.height) * CANVAS_H
        };
      };

      this.canvas.addEventListener("mousemove", (e) => {
        this.mouse = toCanvasCoords(e.clientX, e.clientY);
      });

      this.canvas.addEventListener("mousedown", (e) => {
        global.BioAudio.unlock();
        const pt = toCanvasCoords(e.clientX, e.clientY);
        this.mouse = pt;
        this.handleClick(pt.x, pt.y);
      });

      // Top toolbar wiring
      document.getElementById("btn-home").addEventListener("click", () => {
        global.BioAudio.play("ui");
        this.paused = false;
        this.screen = "TITLE";
        this.updateModeBadge();
      });

      document.getElementById("select-ai").addEventListener("change", (e) => {
        this.aiDifficulty = e.target.value;
        global.BioAudio.play("ui");
      });

      const btnBgm = document.getElementById("btn-bgm");
      btnBgm.addEventListener("click", () => {
        const next = !global.BioAudio.bgmEnabled;
        global.BioAudio.setBgm(next);
        btnBgm.classList.toggle("active", next);
        btnBgm.textContent = `🎵 BGM: ${next ? "ON" : "OFF"}`;
      });

      const btnSfx = document.getElementById("btn-sfx");
      btnSfx.addEventListener("click", () => {
        const next = !global.BioAudio.sfxEnabled;
        global.BioAudio.setSfx(next);
        btnSfx.classList.toggle("active", next);
        btnSfx.textContent = `🔊 SFX: ${next ? "ON" : "OFF"}`;
        if (next) global.BioAudio.play("ui");
      });

      document.getElementById("btn-controls").addEventListener("click", () => {
        global.BioAudio.play("ui");
        global.BioEduHub.openControls();
      });

      document.getElementById("btn-movelist").addEventListener("click", () => {
        global.BioAudio.play("ui");
        const f1 = this.p1 ? this.p1.fighter : this.p1Team[0] || this.reg.fighters[0];
        const f2 = this.p2 ? this.p2.fighter : this.p2Team[0] || this.reg.fighters[1];
        global.BioEduHub.openMoveList(f1, f2);
      });

      document.getElementById("btn-codex").addEventListener("click", () => {
        global.BioAudio.play("ui");
        const activeId = this.p1 ? this.p1.fighter.id : (this.p1Team[0] && this.p1Team[0].id);
        global.BioEduHub.openCodex(activeId, "dossier");
      });

      const touchPad = document.getElementById("touch-pad");
      const btnPad = document.getElementById("btn-touchpad");
      btnPad.addEventListener("click", () => {
        const hidden = touchPad.classList.toggle("hidden");
        btnPad.classList.toggle("active", !hidden);
        btnPad.textContent = `🎮 Pad: ${hidden ? "OFF" : "ON"}`;
      });

      document.getElementById("btn-fullscreen").addEventListener("click", () => {
        const shell = document.getElementById("app-shell");
        if (!document.fullscreenElement) {
          shell.requestFullscreen?.().catch(() => {});
        } else {
          document.exitFullscreen?.().catch(() => {});
        }
      });
    }

    initTouchPad() {
      document.querySelectorAll(".pad-btn[data-key]").forEach((btn) => {
        const code = btn.dataset.key;
        const press = (e) => {
          e.preventDefault();
          global.BioAudio.unlock();
          if (!this.keys[code]) this.justPressed[code] = true;
          this.keys[code] = true;
          btn.classList.add("pressed");
        };
        const release = (e) => {
          e.preventDefault();
          this.keys[code] = false;
          btn.classList.remove("pressed");
        };
        btn.addEventListener("pointerdown", press);
        btn.addEventListener("pointerup", release);
        btn.addEventListener("pointerleave", release);
        btn.addEventListener("pointercancel", release);
      });
    }

    updateModeBadge() {
      const badge = document.getElementById("mode-badge");
      if (badge) {
        badge.textContent = this.mode ? this.mode.label : "BIO-GENESIS";
      }
    }

    addHotspot(x, y, w, h, action) {
      this.hotspots.push({ x, y, w, h, action });
    }

    handleClick(mx, my) {
      for (let i = this.hotspots.length - 1; i >= 0; i--) {
        const h = this.hotspots[i];
        if (mx >= h.x && mx <= h.x + h.w && my >= h.y && my <= h.y + h.h) {
          h.action();
          return;
        }
      }
      if (this.screen === "VS_INTRO") {
        this.startRound(1);
      }
    }

    isHover(x, y, w, h) {
      return this.mouse.x >= x && this.mouse.x <= x + w && this.mouse.y >= y && this.mouse.y <= y + h;
    }

    selectMode(index) {
      this.modeIndex = index;
      this.mode = MODES[index];
      this.p1Team = [];
      this.p2Team = [];
      this.pickTurn = "p1";
      this.discFilter = "all";
      this.arcadeLevel = 0;
      this.endlessStreak = 0;
      this.updateModeBadge();
      global.BioAudio.play("confirm");
      this.screen = "CHAR_SELECT";
    }

    pickFighter(fighter) {
      global.BioAudio.play("confirm");
      const size = this.mode.teamSize;
      if (this.pickTurn === "p1") {
        if (this.p1Team.length < size) {
          if (size > 1 && this.p1Team.some((f) => f.id === fighter.id)) return;
          this.p1Team.push(fighter);
        }
        if (this.p1Team.length >= size) {
          if (this.mode.id === "1v1" || this.mode.id === "3v3" || this.mode.id === "2p") {
            this.pickTurn = "p2";
          } else {
            this.autoBuildOpponents();
            this.proceedToStageOrMatch();
          }
        }
      } else {
        if (this.p2Team.length < size) {
          if (size > 1 && this.p2Team.some((f) => f.id === fighter.id)) return;
          this.p2Team.push(fighter);
        }
        if (this.p2Team.length >= size) {
          this.proceedToStageOrMatch();
        }
      }
    }

    autoBuildOpponents() {
      const pool = this.reg.fighters.filter((f) => !this.p1Team.some((p) => p.id === f.id));
      const shuffled = [...pool].sort(() => Math.random() - 0.5);
      if (this.mode.id === "arcade") {
        this.arcadeQueue = shuffled.slice(0, 4);
        this.arcadeLevel = 0;
        this.p2Team = [this.arcadeQueue[0]];
      } else if (this.mode.id === "endless") {
        this.p2Team = [shuffled[0] || this.reg.fighters[1]];
      } else {
        this.p2Team = shuffled.slice(0, this.mode.teamSize);
      }
    }

    proceedToStageOrMatch() {
      if (this.mode.id === "arcade" || this.mode.id === "endless") {
        const opp = this.p2Team[0];
        this.selectedStageId = opp ? opp.stageId : this.reg.stages[0].id;
        this.beginMatch();
      } else {
        const opp = this.p2Team[0];
        this.selectedStageId = opp ? opp.stageId : this.reg.stages[0].id;
        this.screen = "STAGE_SELECT";
      }
    }

    beginMatch() {
      this.p1Idx = 0;
      this.p2Idx = 0;
      this.p1Wins = 0;
      this.p2Wins = 0;
      this.roundNum = 1;
      this.p1Synergies = this.reg.detectTeamSynergies(this.p1Team.map((f) => f.id));
      this.p2Synergies = this.reg.detectTeamSynergies(this.p2Team.map((f) => f.id));
      this.screen = "VS_INTRO";
      this.introTimer = 2.4;
      global.BioAudio.play("confirm");
    }

    createFighterState(id, fighter, x, facing, isCpu, synergies = []) {
      let maxHp = fighter.stats.hp;
      let atkMult = 1;
      let meterMult = 1;
      let defMult = 1;

      for (const syn of synergies) {
        if (syn.id === "syn_modern_engineering") meterMult += 0.25;
        if (syn.id === "syn_central_dogma") defMult -= 0.12;
        if (syn.id === "syn_genetics_pioneers") atkMult += 0.1;
      }

      return {
        id,
        fighter,
        x,
        y: GROUND_Y,
        vx: 0,
        vy: 0,
        facing,
        isCpu,
        hp: maxHp,
        maxHp,
        meter: 25,
        atkMult,
        defMult,
        meterMult,
        action: "idle", // idle, walk, jump, crouch, light, heavy, special, super, hit
        actionTimer: 0,
        moveSpec: null,
        moveHitDone: false,
        hitstun: 0,
        hitFlash: 0,
        crouching: false,
        blocking: false,
        comboCount: 0,
        comboTimer: 0,
        aiCooldown: 0.25
      };
    }

    startRound(roundNum) {
      this.roundNum = roundNum;
      this.roundTimer = 99;
      this.projectiles = [];
      global.BioVfx.clear();
      this.mechToast = null;
      this.superBanner = null;
      this.hitstop = 0;

      const f1 = this.p1Team[this.p1Idx] || this.reg.fighters[0];
      const f2 = this.p2Team[this.p2Idx] || this.reg.fighters[1];
      const keepHpP1 = this.mode.id === "3v3" && this.p1 && this.p1.hp > 0 && roundNum > 1 ? this.p1.hp : null;
      const keepHpP2 = this.mode.id === "3v3" && this.p2 && this.p2.hp > 0 && roundNum > 1 ? this.p2.hp : null;

      this.p1 = this.createFighterState("p1", f1, 340, 1, false, this.p1Synergies || []);
      this.p2 = this.createFighterState("p2", f2, 940, -1, !this.mode.twoPlayer, this.p2Synergies || []);

      if (keepHpP1 !== null) this.p1.hp = keepHpP1;
      if (keepHpP2 !== null) this.p2.hp = keepHpP2;

      this.screen = "FIGHT";
    }

    loop(now) {
      const dt = Math.min(0.05, (now - this.lastFrame) / 1000);
      this.lastFrame = now;
      if (!this.paused) {
        this.timeSec += dt;
        this.update(dt);
      }
      this.render();
      this.justPressed = Object.create(null);
      requestAnimationFrame((ts) => this.loop(ts));
    }

    update(dt) {
      for (const k of Object.keys(this.dashPulse)) {
        this.dashPulse[k] -= dt;
        if (this.dashPulse[k] <= 0) delete this.dashPulse[k];
      }

      if (this.screen === "TITLE") {
        if (this.justPressed.ArrowDown || this.justPressed.KeyS) {
          this.modeIndex = (this.modeIndex + 1) % MODES.length;
          global.BioAudio.play("ui");
        }
        if (this.justPressed.ArrowUp || this.justPressed.KeyW) {
          this.modeIndex = (this.modeIndex - 1 + MODES.length) % MODES.length;
          global.BioAudio.play("ui");
        }
        if (this.justPressed.Enter || this.justPressed.Space) {
          this.selectMode(this.modeIndex);
        }
        return;
      }

      if (this.screen === "VS_INTRO") {
        this.introTimer -= dt;
        if (this.introTimer <= 0 || this.justPressed.Space || this.justPressed.Enter) {
          this.startRound(1);
        }
        return;
      }

      if (this.screen === "FIGHT") {
        if (this.shakeTimer > 0) this.shakeTimer = Math.max(0, this.shakeTimer - dt);
        if (this.mechToast) {
          this.mechToast.timer -= dt;
          if (this.mechToast.timer <= 0) this.mechToast = null;
        }
        if (this.superBanner) {
          this.superBanner.timer -= dt;
          if (this.superBanner.timer <= 0) this.superBanner = null;
        }

        if (this.hitstop > 0) {
          this.hitstop -= dt;
          global.BioVfx.update(dt * 0.35);
          return;
        }

        this.roundTimer = Math.max(0, this.roundTimer - dt);
        this.updateFighterInput(this.p1, this.p2, false, dt);
        if (this.p2.isCpu) {
          this.updateCpuAi(this.p2, this.p1, dt);
        } else {
          this.updateFighterInput(this.p2, this.p1, true, dt);
        }

        this.updateFighterPhysics(this.p1, this.p2, dt);
        this.updateFighterPhysics(this.p2, this.p1, dt);
        this.resolveBodyPush();
        this.resolveCombatHits();
        this.updateProjectiles(dt);
        global.BioVfx.update(dt);

        if (this.p1.hp <= 0 || this.p2.hp <= 0 || this.roundTimer <= 0) {
          this.finishRound();
        }
        return;
      }

      if (this.screen === "ROUND_OVER") {
        global.BioVfx.update(dt);
        this.roundEndTimer -= dt;
        if (this.roundEndTimer <= 0) {
          if (this.mode.id === "3v3") {
            if (this.p1.hp <= 0) this.p1Idx++;
            if (this.p2.hp <= 0) this.p2Idx++;
            if (this.p1Idx >= this.p1Team.length || this.p2Idx >= this.p2Team.length) {
              this.matchWinner = this.p1Idx < this.p1Team.length ? "p1" : "p2";
              this.screen = "MATCH_OVER";
            } else {
              this.startRound(this.roundNum + 1);
            }
          } else if (this.p1Wins >= 2 || this.p2Wins >= 2) {
            this.matchWinner = this.p1Wins >= 2 ? "p1" : "p2";
            this.screen = "MATCH_OVER";
          } else {
            this.startRound(this.roundNum + 1);
          }
        }
      }
    }

    getControlsFor(isP2) {
      if (!isP2) {
        return {
          left: !!this.keys.KeyA,
          right: !!this.keys.KeyD,
          up: !!this.keys.KeyW,
          down: !!this.keys.KeyS,
          dashLeft: !!this.dashPulse.KeyA,
          dashRight: !!this.dashPulse.KeyD,
          light: !!this.justPressed.KeyJ,
          heavy: !!this.justPressed.KeyK,
          special: !!this.justPressed.KeyL,
          super: !!(this.justPressed.KeyU || this.justPressed.Space)
        };
      }
      return {
        left: !!this.keys.ArrowLeft,
        right: !!this.keys.ArrowRight,
        up: !!this.keys.ArrowUp,
        down: !!this.keys.ArrowDown,
        dashLeft: !!this.dashPulse.ArrowLeft,
        dashRight: !!this.dashPulse.ArrowRight,
        light: !!(this.justPressed.Numpad1 || this.justPressed.Comma),
        heavy: !!(this.justPressed.Numpad2 || this.justPressed.Period),
        special: !!(this.justPressed.Numpad3 || this.justPressed.Slash),
        super: !!(this.justPressed.Numpad0 || this.justPressed.Enter)
      };
    }

    updateFighterInput(me, foe, isP2, dt) {
      const c = this.getControlsFor(isP2);
      this.applyControlActions(me, foe, c);
    }

    updateCpuAi(me, foe, dt) {
      me.aiCooldown -= dt;
      const dist = Math.abs(me.x - foe.x);
      const foeAttacking = ["light", "heavy", "special", "super"].includes(foe.action);

      const c = {
        left: false,
        right: false,
        up: false,
        down: false,
        dashLeft: false,
        dashRight: false,
        light: false,
        heavy: false,
        special: false,
        super: false
      };

      const aggro = this.aiDifficulty === "EXPERT" ? 0.85 : this.aiDifficulty === "NORMAL" ? 0.56 : 0.3;
      const blockChance = this.aiDifficulty === "EXPERT" ? 0.65 : this.aiDifficulty === "NORMAL" ? 0.35 : 0.14;

      if (foeAttacking && dist < 190 && Math.random() < blockChance) {
        c.down = true;
      } else if (dist > 140) {
        if (foe.x < me.x) c.left = true;
        else c.right = true;
        if (dist > 250 && me.aiCooldown <= 0 && Math.random() < aggro * 0.4) {
          c.special = true;
          me.aiCooldown = this.aiDifficulty === "EXPERT" ? 0.5 : 0.9;
        }
      } else if (me.aiCooldown <= 0) {
        const r = Math.random();
        if (me.meter >= 100 && r < aggro * 0.6) {
          c.super = true;
        } else if (r < aggro * 0.45) {
          c.light = true;
        } else if (r < aggro * 0.78) {
          c.heavy = true;
        } else if (r < aggro) {
          c.special = true;
        }
        me.aiCooldown = this.aiDifficulty === "EXPERT" ? 0.28 : this.aiDifficulty === "NORMAL" ? 0.48 : 0.78;
      }

      this.applyControlActions(me, foe, c);
    }

    applyControlActions(me, foe, c) {
      if (me.hitstun > 0) return;

      const busy = ["light", "heavy", "special", "super"].includes(me.action);
      if (busy) return;

      // Auto face opponent when neutral
      me.facing = foe.x >= me.x ? 1 : -1;

      if (c.super && me.meter >= 100) {
        this.triggerMove(me, "super");
        return;
      }
      if (c.special) {
        this.triggerMove(me, "special");
        return;
      }
      if (c.heavy) {
        this.triggerMove(me, "heavy");
        return;
      }
      if (c.light) {
        this.triggerMove(me, "light");
        return;
      }

      const backHeld = (me.facing === 1 && c.left) || (me.facing === -1 && c.right);
      const foeAtk = ["light", "heavy", "special", "super"].includes(foe.action);
      me.crouching = c.down && me.y >= GROUND_Y;
      me.blocking = me.y >= GROUND_Y && (c.down || (backHeld && foeAtk));

      if (me.crouching) {
        me.vx = 0;
        me.action = "crouch";
        return;
      }

      const spd = 290 * (me.fighter.stats.spd / 100);
      if (c.dashLeft) {
        me.vx = -spd * 2.05;
        me.action = "walk";
      } else if (c.dashRight) {
        me.vx = spd * 2.05;
        me.action = "walk";
      } else if (c.left) {
        me.vx = -spd;
        me.action = "walk";
      } else if (c.right) {
        me.vx = spd;
        me.action = "walk";
      } else {
        me.vx = 0;
        if (me.y >= GROUND_Y) me.action = "idle";
      }

      if (c.up && me.y >= GROUND_Y) {
        me.vy = -780;
        me.action = "jump";
      }
    }

    triggerMove(me, moveKey) {
      const spec = me.fighter.moves[moveKey];
      if (!spec) return;
      me.action = moveKey;
      me.moveSpec = spec;
      me.moveHitDone = false;
      me.blocking = false;
      me.crouching = false;

      const totalSec = (spec.startup + spec.active + spec.recovery) / 60;
      me.actionTimer = totalSec;

      if (moveKey === "super") {
        me.meter = 0;
        global.BioAudio.play("super");
        this.superBanner = {
          text: `${me.fighter.name} · ${spec.name}`,
          sub: spec.mechanism,
          color: me.fighter.colors.glow,
          timer: 1.5
        };
        this.hitstop = 0.14;
      } else if (moveKey === "special") {
        global.BioAudio.play("special");
      }

      if (spec.dashDistance) {
        me.vx = me.facing * (spec.dashDistance / Math.max(0.18, totalSec * 0.6));
      } else {
        me.vx *= 0.25;
      }

      if (spec.isProjectile) {
        const spawnX = clamp(me.x + me.facing * 72, MIN_X, MAX_X);
        this.projectiles.push({
          ownerId: me.id,
          x: spawnX,
          y: me.y - 165,
          vx: me.facing * 590,
          dir: me.facing,
          move: spec,
          fighter: me.fighter,
          life: 1.4
        });
      }
    }

    updateFighterPhysics(me, foe, dt) {
      if (me.hitFlash > 0) me.hitFlash = Math.max(0, me.hitFlash - dt);
      if (me.comboTimer > 0) {
        me.comboTimer -= dt;
        if (me.comboTimer <= 0) me.comboCount = 0;
      }

      if (me.hitstun > 0) {
        me.hitstun -= dt;
        me.action = "hit";
        if (me.hitstun <= 0) me.action = "idle";
      } else if (["light", "heavy", "special", "super"].includes(me.action)) {
        me.actionTimer -= dt;
        if (me.actionTimer <= 0) {
          me.action = me.y < GROUND_Y ? "jump" : "idle";
          me.moveSpec = null;
        }
      }

      me.x += me.vx * dt;
      if (me.y < GROUND_Y || me.vy < 0) {
        me.vy += GRAVITY * dt;
        me.y += me.vy * dt;
        if (me.y >= GROUND_Y) {
          me.y = GROUND_Y;
          me.vy = 0;
          if (me.action === "jump") me.action = "idle";
        }
      }
      if (me.hitstun > 0 || ["light", "heavy", "special", "super"].includes(me.action)) {
        me.vx *= Math.pow(0.06, dt);
      }
      me.x = clamp(me.x, MIN_X, MAX_X);
    }

    resolveBodyPush() {
      const minSep = 86;
      const dx = this.p2.x - this.p1.x;
      if (Math.abs(dx) < minSep && Math.abs(this.p1.y - this.p2.y) < 160) {
        const push = (minSep - Math.abs(dx)) * 0.5;
        const sign = dx >= 0 ? 1 : -1;
        this.p1.x = clamp(this.p1.x - sign * push, MIN_X, MAX_X);
        this.p2.x = clamp(this.p2.x + sign * push, MIN_X, MAX_X);
      }
    }

    isActiveWindow(me) {
      if (!me.moveSpec || me.moveHitDone || me.moveSpec.isProjectile) return false;
      const total = (me.moveSpec.startup + me.moveSpec.active + me.moveSpec.recovery) / 60;
      const elapsed = total - me.actionTimer;
      const startSec = me.moveSpec.startup / 60;
      const endSec = (me.moveSpec.startup + me.moveSpec.active) / 60;
      return elapsed >= startSec && elapsed <= endSec;
    }

    resolveCombatHits() {
      const p1Active = this.isActiveWindow(this.p1);
      const p2Active = this.isActiveWindow(this.p2);

      // Paradigm Clash if both strike simultaneously within clash distance!
      if (p1Active && p2Active && Math.abs(this.p1.x - this.p2.x) <= 170) {
        this.p1.moveHitDone = true;
        this.p2.moveHitDone = true;
        this.p1.vx = -this.p1.facing * 360;
        this.p2.vx = -this.p2.facing * 360;
        this.p1.meter = Math.min(100, this.p1.meter + 15);
        this.p2.meter = Math.min(100, this.p2.meter + 15);
        this.hitstop = 0.14;
        this.triggerShake(10, 0.2);
        global.BioAudio.play("clash");
        global.BioVfx.spawn("clash_ring", (this.p1.x + this.p2.x) / 2, GROUND_Y - 160, {
          duration: 0.42
        });
        this.mechToast = {
          title: "⚡ PARADIGM CLASH · 範式對撞!",
          desc: "雙方科學理論正面交鋒，各獲得 +15% EUREKA 能量",
          color: "#ffb703",
          timer: 1.8
        };
        return;
      }

      if (p1Active) this.tryMeleeHit(this.p1, this.p2);
      if (p2Active) this.tryMeleeHit(this.p2, this.p1);
    }

    tryMeleeHit(atk, def) {
      const spec = atk.moveSpec;
      const dx = (def.x - atk.x) * atk.facing;
      const dy = Math.abs(def.y - atk.y);
      if (dx >= -25 && dx <= spec.range && dy < 150) {
        atk.moveHitDone = true;
        this.applyDamage(atk, def, spec, atk.action === "super");
      }
    }

    updateProjectiles(dt) {
      for (let i = this.projectiles.length - 1; i >= 0; i--) {
        const p = this.projectiles[i];
        p.x += p.vx * dt;
        p.life -= dt;

        // Ambient trail VFX
        if (Math.random() < 0.35) {
          global.BioVfx.spawn(p.move.vfx, p.x, p.y, {
            dir: p.dir,
            color: p.fighter.colors.glow,
            scale: 0.55,
            duration: 0.18
          });
        }

        const atk = p.ownerId === "p1" ? this.p1 : this.p2;
        const def = p.ownerId === "p1" ? this.p2 : this.p1;

        if (Math.abs(p.x - def.x) < 55 && Math.abs(p.y - (def.y - 150)) < 115) {
          this.applyDamage(atk, def, p.move, false);
          this.projectiles.splice(i, 1);
          continue;
        }
        if (p.life <= 0 || p.x < -40 || p.x > CANVAS_W + 40) {
          this.projectiles.splice(i, 1);
        }
      }
    }

    applyDamage(atk, def, spec, isSuper) {
      const paradigmMult = this.reg.getParadigmBonus(atk.fighter.discipline, def.fighter.discipline);
      let synSuperMult = 1;
      const atkSyns = atk.id === "p1" ? this.p1Synergies : this.p2Synergies;
      if (isSuper && (atkSyns || []).some((s) => s.id === "syn_creation_lab")) {
        synSuperMult = 1.12;
      }

      const raw = spec.damage * (atk.fighter.stats.atk / 100) * atk.atkMult * paradigmMult * synSuperMult * def.defMult;
      const blocked = def.blocking && !isSuper;
      const dmg = Math.max(8, Math.round(blocked ? raw * 0.22 : raw));

      def.hp = Math.max(0, def.hp - dmg);
      def.hitFlash = 0.12;
      def.vx = atk.facing * (isSuper ? 380 : blocked ? 140 : 230);

      if (!blocked) {
        def.hitstun = isSuper ? 0.42 : 0.25;
        def.action = "hit";
        atk.comboCount++;
        atk.comboTimer = 1.6;
        global.BioAudio.play(isSuper ? "super" : spec.damage >= 100 ? "heavy" : "light");
        this.hitstop = isSuper ? 0.12 : 0.055;
        this.triggerShake(isSuper ? 14 : 6, isSuper ? 0.28 : 0.12);
      } else {
        global.BioAudio.play("block");
        this.hitstop = 0.03;
      }

      if (!isSuper && spec.meterGain) {
        atk.meter = Math.min(100, atk.meter + spec.meterGain * atk.meterMult);
      }
      def.meter = Math.min(100, def.meter + (blocked ? 5 : 9));

      const hitX = (atk.x + def.x) / 2;
      const hitY = def.y - 165;
      global.BioVfx.spawn(blocked ? "guardspark" : "hitspark", hitX, hitY, {
        dir: atk.facing,
        color: atk.fighter.colors.glow,
        isSuper
      });
      if (!blocked) {
        global.BioVfx.spawn(spec.vfx, def.x, hitY, {
          dir: atk.facing,
          color: atk.fighter.colors.glow,
          isSuper
        });
      }

      // Mechanism educational toast on Special / Super
      if (!blocked && (spec.damage >= 135 || isSuper)) {
        this.mechToast = {
          title: `${atk.fighter.name} · ${spec.name}`,
          desc: spec.mechanism,
          color: atk.fighter.colors.glow,
          timer: 2.3
        };
      }
    }

    triggerShake(mag, dur) {
      this.shakeMag = mag;
      this.shakeTimer = dur;
    }

    finishRound() {
      global.BioAudio.play("ko");
      if (this.p1.hp >= this.p2.hp) {
        this.p1Wins++;
        this.lastRoundWinner = "p1";
      } else {
        this.p2Wins++;
        this.lastRoundWinner = "p2";
      }
      this.screen = "ROUND_OVER";
      this.roundEndTimer = 2.0;
    }

    // ===================== RENDERING =====================

    render() {
      const ctx = this.ctx;
      this.hotspots = [];
      ctx.save();
      ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

      if (this.screen === "TITLE") {
        this.renderTitle(ctx);
      } else if (this.screen === "CHAR_SELECT") {
        this.renderCharSelect(ctx);
      } else if (this.screen === "STAGE_SELECT") {
        this.renderStageSelect(ctx);
      } else if (this.screen === "VS_INTRO") {
        this.renderVsIntro(ctx);
      } else if (this.screen === "FIGHT" || this.screen === "ROUND_OVER" || this.screen === "MATCH_OVER") {
        this.renderBattleScene(ctx);
        if (this.screen === "ROUND_OVER") this.renderRoundOverOverlay(ctx);
        if (this.screen === "MATCH_OVER") this.renderMatchOverOverlay(ctx);
        if (this.paused) this.renderPausedOverlay(ctx);
      }

      ctx.restore();
    }

    renderTitle(ctx) {
      const stage = this.reg.getStage(this.selectedStageId);
      global.BioStages.draw(ctx, stage, CANVAS_W, CANVAS_H, GROUND_Y, this.timeSec, 0);
      ctx.fillStyle = "rgba(4, 10, 20, 0.78)";
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      // Header
      ctx.textAlign = "center";
      ctx.fillStyle = "#00f5a0";
      ctx.font = "700 15px 'JetBrains Mono', monospace";
      ctx.fillText("RETRO BIO-BLUEPRINT × NEO-ARCADE FIGHTER", CANVAS_W / 2, 74);

      ctx.fillStyle = "#ffffff";
      ctx.font = "900 54px 'Orbitron', 'Noto Sans TC', sans-serif";
      ctx.fillText("THE KING OF SCIENTISTS", CANVAS_W / 2, 130);

      ctx.fillStyle = "#00d4ff";
      ctx.font = "800 28px 'Noto Sans TC', sans-serif";
      ctx.fillText("生命密碼爭霸戰 · 遺傳學 × 生物化學 × 生科技術 × 合成生物學", CANVAS_W / 2, 174);

      // Mode cards
      const cardW = 540;
      const cardH = 62;
      const startY = 224;
      MODES.forEach((m, idx) => {
        const x = CANVAS_W / 2 - cardW / 2;
        const y = startY + idx * 74;
        const hovered = this.isHover(x, y, cardW, cardH);
        const active = idx === this.modeIndex || hovered;

        ctx.fillStyle = active ? "rgba(0, 245, 160, 0.16)" : "rgba(10, 25, 41, 0.88)";
        ctx.strokeStyle = active ? "#00f5a0" : "rgba(0, 212, 255, 0.3)";
        ctx.lineWidth = active ? 2.5 : 1.5;
        ctx.beginPath();
        ctx.roundRect(x, y, cardW, cardH, 10);
        ctx.fill();
        ctx.stroke();

        ctx.textAlign = "left";
        ctx.fillStyle = active ? "#00f5a0" : "#eaf6ff";
        ctx.font = "800 20px 'Orbitron', 'Noto Sans TC', sans-serif";
        ctx.fillText(m.label, x + 22, y + 27);

        ctx.fillStyle = "#8fb3ce";
        ctx.font = "500 14px 'Noto Sans TC', sans-serif";
        ctx.fillText(m.sub, x + 22, y + 49);

        ctx.textAlign = "right";
        ctx.fillStyle = "#ffb703";
        ctx.font = "700 15px 'JetBrains Mono', monospace";
        ctx.fillText(active ? "ENTER ➔" : "", x + cardW - 20, y + 37);

        this.addHotspot(x, y, cardW, cardH, () => this.selectMode(idx));
      });

      // Bio-Codex CTA
      const bx = CANVAS_W / 2 - 190;
      const by = 608;
      const bHover = this.isHover(bx, by, 380, 48);
      ctx.fillStyle = bHover ? "rgba(0, 212, 255, 0.25)" : "rgba(15, 35, 56, 0.9)";
      ctx.strokeStyle = "#00d4ff";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(bx, by, 380, 48, 24);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = "center";
      ctx.fillStyle = "#ffffff";
      ctx.font = "700 17px 'Noto Sans TC', sans-serif";
      ctx.fillText("🧬 進入生命科學殿堂 (原理檔案 + 測驗 + 時間軸)", CANVAS_W / 2, by + 30);
      this.addHotspot(bx, by, 380, 48, () => {
        global.BioAudio.play("confirm");
        global.BioEduHub.openCodex(null, "dossier");
      });
    }

    renderCharSelect(ctx) {
      ctx.fillStyle = "#050c14";
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      // Title bar
      ctx.textAlign = "left";
      ctx.fillStyle = "#00f5a0";
      ctx.font = "800 26px 'Noto Sans TC', sans-serif";
      const targetWho = this.pickTurn === "p1" ? "選擇 1P 研究團隊" : "選擇 2P / CPU 對手";
      ctx.fillText(`${this.mode.label} · ${targetWho}`, 36, 48);

      // Discipline filter pills
      const filters = [
        { id: "all", label: "全部 (12)" },
        ...Object.values(this.reg.disciplines).map((d) => ({ id: d.id, label: `${d.icon} ${d.name}` }))
      ];
      let fx = 36;
      filters.forEach((flt) => {
        const fw = flt.id === "all" ? 105 : 196;
        const active = this.discFilter === flt.id;
        ctx.fillStyle = active ? "rgba(0, 212, 255, 0.24)" : "rgba(15, 35, 56, 0.85)";
        ctx.strokeStyle = active ? "#00d4ff" : "rgba(0, 212, 255, 0.25)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(fx, 66, fw, 32, 16);
        ctx.fill();
        ctx.stroke();

        ctx.textAlign = "center";
        ctx.fillStyle = active ? "#ffffff" : "#8fb3ce";
        ctx.font = "700 13px 'Noto Sans TC', sans-serif";
        ctx.fillText(flt.label, fx + fw / 2, 87);
        this.addHotspot(fx, 66, fw, 32, () => {
          global.BioAudio.play("ui");
          this.discFilter = flt.id;
        });
        fx += fw + 8;
      });

      // Fighter Grid (center-left)
      const list = this.reg.fighters.filter(
        (f) => this.discFilter === "all" || f.discipline === this.discFilter
      );
      const cols = 4;
      const cellW = 190;
      const cellH = 148;
      const gap = 12;
      const gridX = 36;
      const gridY = 116;
      let hoveredFighter = this.p1Team[this.p1Team.length - 1] || list[0];

      list.forEach((f, idx) => {
        const c = idx % cols;
        const r = Math.floor(idx / cols);
        const x = gridX + c * (cellW + gap);
        const y = gridY + r * (cellH + gap);
        const hover = this.isHover(x, y, cellW, cellH);
        if (hover) hoveredFighter = f;

        const inP1 = this.p1Team.some((p) => p.id === f.id);
        const inP2 = this.p2Team.some((p) => p.id === f.id);
        const disc = this.reg.getDiscipline(f.discipline);

        ctx.fillStyle = hover ? "rgba(0, 245, 160, 0.16)" : "rgba(10, 25, 41, 0.9)";
        ctx.strokeStyle = inP1 ? "#00f5a0" : inP2 ? "#ff3b9a" : hover ? "#00d4ff" : "rgba(0, 212, 255, 0.25)";
        ctx.lineWidth = inP1 || inP2 || hover ? 2.5 : 1.5;
        ctx.beginPath();
        ctx.roundRect(x, y, cellW, cellH, 9);
        ctx.fill();
        ctx.stroke();

        global.BioSprites.drawPortrait(ctx, f, x + 8, y + 8, 86, 86);

        ctx.textAlign = "left";
        ctx.fillStyle = disc.color;
        ctx.font = "700 11px 'Noto Sans TC', sans-serif";
        ctx.fillText(`${disc.icon} ${f.year}`, x + 102, y + 24);

        ctx.fillStyle = "#ffffff";
        ctx.font = "800 15px 'Noto Sans TC', sans-serif";
        ctx.fillText(f.name.slice(0, 7), x + 102, y + 48);

        ctx.fillStyle = "#8fb3ce";
        ctx.font = "500 11.5px 'Noto Sans TC', sans-serif";
        ctx.fillText(f.title.slice(0, 8), x + 102, y + 70);

        ctx.fillStyle = "#cfe7f7";
        ctx.font = "600 12px 'Noto Sans TC', sans-serif";
        ctx.fillText(f.discovery.slice(0, 14), x + 10, y + 118);

        if (inP1 || inP2) {
          ctx.fillStyle = inP1 ? "#00f5a0" : "#ff3b9a";
          ctx.font = "800 11px 'JetBrains Mono', monospace";
          ctx.fillText(inP1 ? "1P READY" : "2P READY", x + 10, y + 138);
        }

        this.addHotspot(x, y, cellW, cellH, () => this.pickFighter(f));
      });

      // Right Dossier & Team Preview Panel
      const px = 856;
      const py = 116;
      const pw = 388;
      const ph = 468;
      ctx.fillStyle = "rgba(10, 25, 41, 0.94)";
      ctx.strokeStyle = "rgba(0, 212, 255, 0.35)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(px, py, pw, ph, 12);
      ctx.fill();
      ctx.stroke();

      if (hoveredFighter) {
        const d = this.reg.getDiscipline(hoveredFighter.discipline);
        global.BioSprites.drawPortrait(ctx, hoveredFighter, px + 18, py + 18, 112, 112);

        ctx.textAlign = "left";
        ctx.fillStyle = "#ffffff";
        ctx.font = "800 22px 'Noto Sans TC', sans-serif";
        ctx.fillText(hoveredFighter.name, px + 144, py + 44);

        ctx.fillStyle = d.color;
        ctx.font = "700 13px 'Noto Sans TC', sans-serif";
        ctx.fillText(`${d.icon} ${d.name} · ${hoveredFighter.year}`, px + 144, py + 68);

        ctx.fillStyle = "#ffb703";
        ctx.font = "700 13.5px 'Noto Sans TC', sans-serif";
        ctx.fillText(hoveredFighter.discovery.slice(0, 18), px + 144, py + 94);

        ctx.fillStyle = "#cfe7f7";
        ctx.font = "500 12.5px 'Noto Sans TC', sans-serif";
        ctx.fillText(`奧義：${hoveredFighter.moves.super.name.slice(0, 17)}`, px + 144, py + 120);

        // Quick Bio-Codex button for this scientist
        const cxBtn = px + 18;
        const cyBtn = py + 144;
        ctx.fillStyle = "rgba(0, 245, 160, 0.14)";
        ctx.strokeStyle = "#00f5a0";
        ctx.beginPath();
        ctx.roundRect(cxBtn, cyBtn, pw - 36, 34, 8);
        ctx.fill();
        ctx.stroke();
        ctx.textAlign = "center";
        ctx.fillStyle = "#00f5a0";
        ctx.font = "700 13.5px 'Noto Sans TC', sans-serif";
        ctx.fillText(`🔬 查看「${hoveredFighter.name}」研究原理檔案`, px + pw / 2, cyBtn + 22);
        this.addHotspot(cxBtn, cyBtn, pw - 36, 34, () => {
          global.BioAudio.play("ui");
          global.BioEduHub.openCodex(hoveredFighter.id, "dossier");
        });
      }

      // Team Slots & Synergy Preview
      ctx.textAlign = "left";
      ctx.fillStyle = "#00f5a0";
      ctx.font = "800 14px 'Orbitron', 'Noto Sans TC', sans-serif";
      ctx.fillText(`1P TEAM (${this.p1Team.length}/${this.mode.teamSize})`, px + 18, py + 216);
      this.drawTeamSlots(ctx, this.p1Team, this.mode.teamSize, px + 18, py + 226, "#00f5a0");

      const p1Syns = this.reg.detectTeamSynergies(this.p1Team.map((f) => f.id));
      if (p1Syns.length > 0) {
        ctx.fillStyle = "#ffb703";
        ctx.font = "700 12.5px 'Noto Sans TC', sans-serif";
        ctx.fillText(`✨ 聯動啟動：${p1Syns[0].name} (${p1Syns[0].bonusLabel})`, px + 18, py + 298);
      }

      ctx.fillStyle = "#ff3b9a";
      ctx.font = "800 14px 'Orbitron', 'Noto Sans TC', sans-serif";
      ctx.fillText(`2P / CPU TEAM (${this.p2Team.length}/${this.mode.teamSize})`, px + 18, py + 336);
      this.drawTeamSlots(ctx, this.p2Team, this.mode.teamSize, px + 18, py + 346, "#ff3b9a");

      // Bottom action buttons: Random Fill & Reset
      const bx1 = px + 18;
      const by1 = py + 414;
      ctx.fillStyle = "rgba(0, 212, 255, 0.22)";
      ctx.strokeStyle = "#00d4ff";
      ctx.beginPath();
      ctx.roundRect(bx1, by1, 170, 38, 8);
      ctx.fill();
      ctx.stroke();
      ctx.textAlign = "center";
      ctx.fillStyle = "#ffffff";
      ctx.font = "700 14px 'Noto Sans TC', sans-serif";
      ctx.fillText("🎲 隨機補滿開戰", bx1 + 85, by1 + 24);
      this.addHotspot(bx1, by1, 170, 38, () => {
        const pool = [...this.reg.fighters].sort(() => Math.random() - 0.5);
        while (this.p1Team.length < this.mode.teamSize) {
          const cand = pool.pop();
          if (cand && !this.p1Team.some((p) => p.id === cand.id)) this.p1Team.push(cand);
        }
        if (this.mode.id === "arcade" || this.mode.id === "endless") {
          this.autoBuildOpponents();
        } else {
          while (this.p2Team.length < this.mode.teamSize) {
            const cand = pool.pop() || this.reg.fighters[0];
            if (!this.p2Team.some((p) => p.id === cand.id) || this.mode.teamSize === 1) this.p2Team.push(cand);
          }
        }
        this.proceedToStageOrMatch();
      });

      const bx2 = px + 200;
      ctx.fillStyle = "rgba(255, 59, 154, 0.16)";
      ctx.strokeStyle = "#ff3b9a";
      ctx.beginPath();
      ctx.roundRect(bx2, by1, 170, 38, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#ffc2e2";
      ctx.fillText("↺ 重選隊伍", bx2 + 85, by1 + 24);
      this.addHotspot(bx2, by1, 170, 38, () => {
        global.BioAudio.play("ui");
        this.p1Team = [];
        this.p2Team = [];
        this.pickTurn = "p1";
      });

      // Back to Title
      ctx.fillStyle = "rgba(15, 35, 56, 0.9)";
      ctx.strokeStyle = "rgba(0, 212, 255, 0.35)";
      ctx.beginPath();
      ctx.roundRect(36, 650, 150, 38, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#8fb3ce";
      ctx.font = "700 14px 'Noto Sans TC', sans-serif";
      ctx.fillText("◀ 返回模式選擇", 111, 674);
      this.addHotspot(36, 650, 150, 38, () => {
        global.BioAudio.play("ui");
        this.screen = "TITLE";
      });
    }

    drawTeamSlots(ctx, team, size, x, y, color) {
      for (let i = 0; i < size; i++) {
        const sx = x + i * 116;
        ctx.fillStyle = "rgba(5, 12, 20, 0.85)";
        ctx.strokeStyle = team[i] ? color : "rgba(255,255,255,0.18)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(sx, y, 108, 52, 8);
        ctx.fill();
        ctx.stroke();

        if (team[i]) {
          global.BioSprites.drawPortrait(ctx, team[i], sx + 4, y + 4, 44, 44);
          ctx.textAlign = "left";
          ctx.fillStyle = "#ffffff";
          ctx.font = "700 12px 'Noto Sans TC', sans-serif";
          ctx.fillText(team[i].name.slice(0, 5), sx + 53, y + 24);
          ctx.fillStyle = "#8fb3ce";
          ctx.font = "500 10.5px 'JetBrains Mono', monospace";
          ctx.fillText(String(team[i].year), sx + 53, y + 41);
        } else {
          ctx.textAlign = "center";
          ctx.fillStyle = "rgba(255,255,255,0.28)";
          ctx.font = "600 12px 'Noto Sans TC', sans-serif";
          ctx.fillText("待選擇", sx + 54, y + 31);
        }
      }
    }

    renderStageSelect(ctx) {
      ctx.fillStyle = "#050c14";
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      ctx.textAlign = "left";
      ctx.fillStyle = "#00d4ff";
      ctx.font = "800 26px 'Noto Sans TC', sans-serif";
      ctx.fillText("選擇對戰實驗舞台 · STAGE SELECT", 40, 52);

      const cols = 4;
      const cardW = 285;
      const cardH = 152;
      const gap = 16;
      const startX = 40;
      const startY = 82;

      this.reg.stages.forEach((st, idx) => {
        const c = idx % cols;
        const r = Math.floor(idx / cols);
        const x = startX + c * (cardW + gap);
        const y = startY + r * (cardH + gap);
        const hover = this.isHover(x, y, cardW, cardH);
        const sel = this.selectedStageId === st.id;

        ctx.fillStyle = st.palette.skyBot;
        ctx.strokeStyle = sel ? "#00f5a0" : hover ? "#00d4ff" : "rgba(0, 212, 255, 0.25)";
        ctx.lineWidth = sel || hover ? 2.5 : 1.5;
        ctx.beginPath();
        ctx.roundRect(x, y, cardW, cardH, 10);
        ctx.fill();

        const imgEntry = global.BioStages.getImage(st);
        if (imgEntry && imgEntry.loaded) {
          ctx.save();
          ctx.beginPath();
          ctx.roundRect(x, y, cardW, cardH, 10);
          ctx.clip();
          ctx.drawImage(imgEntry.img, x, y, cardW, cardH);
          ctx.fillStyle = "rgba(5, 12, 20, 0.52)";
          ctx.fillRect(x, y, cardW, cardH);
          ctx.restore();
        }
        ctx.stroke();

        ctx.textAlign = "left";
        ctx.fillStyle = st.palette.accent;
        ctx.font = "700 12px 'JetBrains Mono', monospace";
        ctx.fillText(`${st.year} · ${this.reg.getDiscipline(st.discipline).name}`, x + 14, y + 28);

        ctx.fillStyle = "#ffffff";
        ctx.font = "800 17px 'Noto Sans TC', sans-serif";
        ctx.fillText(st.name, x + 14, y + 58);

        ctx.fillStyle = "#cfe7f7";
        ctx.font = "500 12px 'Noto Sans TC', sans-serif";
        ctx.fillText(st.desc.slice(0, 22), x + 14, y + 88);
        ctx.fillText(st.desc.slice(22, 44), x + 14, y + 108);

        this.addHotspot(x, y, cardW, cardH, () => {
          this.selectedStageId = st.id;
          this.beginMatch();
        });
      });

      // Random Stage Button
      const rx = CANVAS_W - 260;
      const ry = 636;
      ctx.fillStyle = "rgba(0, 245, 160, 0.18)";
      ctx.strokeStyle = "#00f5a0";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(rx, ry, 220, 44, 10);
      ctx.fill();
      ctx.stroke();
      ctx.textAlign = "center";
      ctx.fillStyle = "#ffffff";
      ctx.font = "800 15px 'Noto Sans TC', sans-serif";
      ctx.fillText("🎲 隨機實驗室直接開戰", rx + 110, ry + 28);
      this.addHotspot(rx, ry, 220, 44, () => {
        const list = this.reg.stages;
        this.selectedStageId = list[Math.floor(Math.random() * list.length)].id;
        this.beginMatch();
      });
    }

    renderVsIntro(ctx) {
      const stage = this.reg.getStage(this.selectedStageId);
      global.BioStages.draw(ctx, stage, CANVAS_W, CANVAS_H, GROUND_Y, this.timeSec, 0);
      ctx.fillStyle = "rgba(5, 12, 20, 0.72)";
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      const f1 = this.p1Team[this.p1Idx] || this.reg.fighters[0];
      const f2 = this.p2Team[this.p2Idx] || this.reg.fighters[1];

      // Portraits
      global.BioSprites.drawPortrait(ctx, f1, 130, 140, 260, 260);
      global.BioSprites.drawPortrait(ctx, f2, CANVAS_W - 390, 140, 260, 260, { flip: true });

      ctx.strokeStyle = "#00f5a0";
      ctx.lineWidth = 4;
      ctx.strokeRect(130, 140, 260, 260);
      ctx.strokeStyle = "#ff3b9a";
      ctx.strokeRect(CANVAS_W - 390, 140, 260, 260);

      ctx.textAlign = "center";
      ctx.fillStyle = "#ffb703";
      ctx.font = "900 66px 'Orbitron', sans-serif";
      ctx.fillText("VS", CANVAS_W / 2, 285);

      ctx.fillStyle = "#ffffff";
      ctx.font = "800 28px 'Noto Sans TC', sans-serif";
      ctx.fillText(f1.name, 260, 445);
      ctx.fillText(f2.name, CANVAS_W - 260, 445);

      ctx.fillStyle = "#00f5a0";
      ctx.font = "600 15px 'Noto Sans TC', sans-serif";
      ctx.fillText(f1.discovery, 260, 476);
      ctx.fillStyle = "#ff3b9a";
      ctx.fillText(f2.discovery, CANVAS_W - 260, 476);

      // Rival intro quote
      ctx.fillStyle = "rgba(10, 25, 41, 0.9)";
      ctx.strokeStyle = "rgba(0, 212, 255, 0.4)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(130, 520, CANVAS_W - 260, 92, 12);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#eaf6ff";
      ctx.font = "700 18px 'Noto Sans TC', sans-serif";
      ctx.fillText(`「${f1.rivals.intro}」`, CANVAS_W / 2, 560);
      ctx.fillStyle = "#8fb3ce";
      ctx.font = "500 14px 'Noto Sans TC', sans-serif";
      ctx.fillText(`舞台：${stage.name} (${stage.year}) · 點擊或按 SPACE 立即開始`, CANVAS_W / 2, 594);
    }

    renderBattleScene(ctx) {
      const stage = this.reg.getStage(this.selectedStageId);
      const camX = ((this.p1.x + this.p2.x) / 2 - CANVAS_W / 2) * 0.35;

      ctx.save();
      if (this.shakeTimer > 0) {
        ctx.translate((Math.random() - 0.5) * this.shakeMag * 2, (Math.random() - 0.5) * this.shakeMag * 2);
      }

      global.BioStages.draw(ctx, stage, CANVAS_W, CANVAS_H, GROUND_Y, this.timeSec, camX);

      // Fighters
      global.BioSprites.drawFighter(ctx, this.p1, GROUND_Y, this.timeSec);
      global.BioSprites.drawFighter(ctx, this.p2, GROUND_Y, this.timeSec);

      // Projectiles
      for (const p of this.projectiles) {
        ctx.save();
        ctx.fillStyle = p.fighter.colors.glow;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.restore();
      }

      // Separate Transparent VFX Layer
      global.BioVfx.draw(ctx);

      ctx.restore();

      // Clamped HUD inside [20, 1260]
      this.renderBattleHud(ctx);
    }

    renderBattleHud(ctx) {
      // Top-left P1 Bar
      this.drawFighterHudSide(ctx, this.p1, true, this.p1Wins, this.p1Team, this.p1Idx);
      // Top-right P2 Bar
      this.drawFighterHudSide(ctx, this.p2, false, this.p2Wins, this.p2Team, this.p2Idx);

      // Center Timer
      ctx.fillStyle = "rgba(5, 12, 20, 0.9)";
      ctx.strokeStyle = "#00d4ff";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(CANVAS_W / 2 - 44, 16, 88, 62, 10);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = "center";
      ctx.fillStyle = this.roundTimer <= 15 ? "#ff3b9a" : "#ffffff";
      ctx.font = "900 32px 'Orbitron', monospace";
      ctx.fillText(String(Math.ceil(this.roundTimer)).padStart(2, "0"), CANVAS_W / 2, 56);

      ctx.fillStyle = "#8fb3ce";
      ctx.font = "700 10.5px 'JetBrains Mono', monospace";
      ctx.fillText(`ROUND ${this.roundNum}`, CANVAS_W / 2, 72);

      // Combo counters (strictly clamped within [30, 1250])
      if (this.p1.comboCount >= 2) {
        ctx.textAlign = "left";
        ctx.fillStyle = "#00f5a0";
        ctx.font = "900 28px 'Orbitron', sans-serif";
        ctx.fillText(`${this.p1.comboCount} HIT COMBO!`, 34, 170);
      }
      if (this.p2.comboCount >= 2) {
        ctx.textAlign = "right";
        ctx.fillStyle = "#ff3b9a";
        ctx.font = "900 28px 'Orbitron', sans-serif";
        ctx.fillText(`${this.p2.comboCount} HIT COMBO!`, CANVAS_W - 34, 170);
      }

      // Super Banner (clamped strictly inside [40, 1240])
      if (this.superBanner) {
        const bw = 680;
        const bx = clamp(CANVAS_W / 2 - bw / 2, 24, CANVAS_W - bw - 24);
        ctx.fillStyle = "rgba(5, 12, 20, 0.92)";
        ctx.strokeStyle = this.superBanner.color;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(bx, 114, bw, 66, 10);
        ctx.fill();
        ctx.stroke();

        ctx.textAlign = "center";
        ctx.fillStyle = this.superBanner.color;
        ctx.font = "900 21px 'Noto Sans TC', sans-serif";
        ctx.fillText(`⚡ EUREKA 奧義：${this.superBanner.text}`, CANVAS_W / 2, 143);
        ctx.fillStyle = "#eaf6ff";
        ctx.font = "600 13.5px 'Noto Sans TC', sans-serif";
        ctx.fillText(this.superBanner.sub.slice(0, 44), CANVAS_W / 2, 168);
      }

      // Live Scientific Mechanism Toast (bottom-top HUD clamped safely)
      if (this.mechToast) {
        const tw = 640;
        const tx = clamp(CANVAS_W / 2 - tw / 2, 24, CANVAS_W - tw - 24);
        ctx.fillStyle = "rgba(6, 16, 28, 0.88)";
        ctx.strokeStyle = this.mechToast.color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(tx, 648, tw, 54, 10);
        ctx.fill();
        ctx.stroke();

        ctx.textAlign = "center";
        ctx.fillStyle = this.mechToast.color;
        ctx.font = "800 14px 'Noto Sans TC', sans-serif";
        ctx.fillText(this.mechToast.title, CANVAS_W / 2, 670);
        ctx.fillStyle = "#cfe7f7";
        ctx.font = "500 13px 'Noto Sans TC', sans-serif";
        ctx.fillText(this.mechToast.desc.slice(0, 46), CANVAS_W / 2, 691);
      }
    }

    drawFighterHudSide(ctx, st, isLeft, wins, team, activeIdx) {
      const f = st.fighter;
      const disc = this.reg.getDiscipline(f.discipline);
      const barW = 480;
      const barH = 26;
      const portSize = 68;
      const portX = isLeft ? 24 : CANVAS_W - 24 - portSize;
      const barX = isLeft ? 102 : CANVAS_W - 102 - barW;

      // Portrait frame
      global.BioSprites.drawPortrait(ctx, f, portX, 18, portSize, portSize, { flip: !isLeft });
      ctx.strokeStyle = disc.color;
      ctx.lineWidth = 2.5;
      ctx.strokeRect(portX, 18, portSize, portSize);

      // HP Bar background
      ctx.fillStyle = "rgba(5, 12, 20, 0.88)";
      ctx.strokeStyle = "rgba(0, 212, 255, 0.4)";
      ctx.lineWidth = 2;
      ctx.fillRect(barX, 24, barW, barH);
      ctx.strokeRect(barX, 24, barW, barH);

      const hpRatio = clamp(st.hp / st.maxHp, 0, 1);
      const fillW = barW * hpRatio;
      const hpColor = hpRatio > 0.45 ? "#00f5a0" : hpRatio > 0.22 ? "#ffb703" : "#ff3b9a";
      ctx.fillStyle = hpColor;
      if (isLeft) {
        ctx.fillRect(barX + 2, 26, Math.max(0, fillW - 4), barH - 4);
      } else {
        ctx.fillRect(barX + barW - fillW + 2, 26, Math.max(0, fillW - 4), barH - 4);
      }

      // Name & discovery
      ctx.textAlign = isLeft ? "left" : "right";
      const nameX = isLeft ? barX : barX + barW;
      ctx.fillStyle = "#ffffff";
      ctx.font = "800 16px 'Noto Sans TC', sans-serif";
      ctx.fillText(`${f.name} · ${f.discovery.slice(0, 14)}`, nameX, 70);

      // EUREKA Meter (clamped inside HUD)
      const mW = 320;
      const mH = 12;
      const mX = isLeft ? barX : barX + barW - mW;
      ctx.fillStyle = "rgba(5, 12, 20, 0.88)";
      ctx.fillRect(mX, 78, mW, mH);
      const mRatio = clamp(st.meter / 100, 0, 1);
      ctx.fillStyle = mRatio >= 1 ? "#ffb703" : "#00d4ff";
      if (isLeft) ctx.fillRect(mX, 78, mW * mRatio, mH);
      else ctx.fillRect(mX + mW * (1 - mRatio), 78, mW * mRatio, mH);
      ctx.strokeStyle = mRatio >= 1 ? "#ffb703" : "rgba(0, 212, 255, 0.45)";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(mX, 78, mW, mH);

      ctx.fillStyle = mRatio >= 1 ? "#ffb703" : "#8fb3ce";
      ctx.font = "700 11px 'JetBrains Mono', monospace";
      const mLabelX = isLeft ? mX + mW + 8 : mX - 8;
      ctx.textAlign = isLeft ? "left" : "right";
      ctx.fillText(mRatio >= 1 ? "EUREKA MAX!" : `EUREKA ${Math.floor(st.meter)}%`, mLabelX, 88);

      // Win pips / 3v3 remaining roster dots
      if (this.mode.id === "3v3") {
        for (let i = 0; i < team.length; i++) {
          const rx = isLeft ? 24 + i * 24 : CANVAS_W - 24 - (i + 1) * 24 + 6;
          ctx.fillStyle = i < activeIdx ? "#334155" : i === activeIdx ? "#00f5a0" : "#00d4ff";
          ctx.beginPath();
          ctx.arc(rx + 8, 100, 6, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        for (let i = 0; i < 2; i++) {
          const wx = isLeft ? barX + barW - 14 - i * 20 : barX + 14 + i * 20;
          ctx.fillStyle = i < wins ? "#ffb703" : "rgba(255,255,255,0.18)";
          ctx.beginPath();
          ctx.arc(wx, 64, 6, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    renderRoundOverOverlay(ctx) {
      ctx.fillStyle = "rgba(5, 12, 20, 0.52)";
      ctx.fillRect(0, 250, CANVAS_W, 170);
      ctx.textAlign = "center";
      ctx.fillStyle = "#ffb703";
      ctx.font = "900 54px 'Orbitron', sans-serif";
      ctx.fillText("K.O. / VERIFIED!", CANVAS_W / 2, 330);

      const winner = this.lastRoundWinner === "p1" ? this.p1.fighter : this.p2.fighter;
      ctx.fillStyle = "#ffffff";
      ctx.font = "700 22px 'Noto Sans TC', sans-serif";
      ctx.fillText(`${winner.name} 勝出本回合！`, CANVAS_W / 2, 378);
    }

    renderMatchOverOverlay(ctx) {
      ctx.fillStyle = "rgba(4, 10, 18, 0.84)";
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      const winFighter = this.matchWinner === "p1" ? this.p1.fighter : this.p2.fighter;
      const winLabel = this.matchWinner === "p1" ? "PLAYER 1 VICTORY" : (this.p2.isCpu ? "CPU VICTORY" : "PLAYER 2 VICTORY");

      ctx.textAlign = "center";
      ctx.fillStyle = this.matchWinner === "p1" ? "#00f5a0" : "#ff3b9a";
      ctx.font = "900 44px 'Orbitron', sans-serif";
      ctx.fillText(winLabel, CANVAS_W / 2, 118);

      global.BioSprites.drawPortrait(ctx, winFighter, CANVAS_W / 2 - 90, 144, 180, 180);
      ctx.strokeStyle = "#00f5a0";
      ctx.lineWidth = 3;
      ctx.strokeRect(CANVAS_W / 2 - 90, 144, 180, 180);

      ctx.fillStyle = "#ffffff";
      ctx.font = "800 24px 'Noto Sans TC', sans-serif";
      ctx.fillText(`${winFighter.name} · ${winFighter.discovery}`, CANVAS_W / 2, 360);

      ctx.fillStyle = "#ffb703";
      ctx.font = "600 17px 'Noto Sans TC', sans-serif";
      ctx.fillText(`「${winFighter.rivals.win}」`, CANVAS_W / 2, 396);

      // Science insight card
      ctx.fillStyle = "rgba(15, 35, 56, 0.9)";
      ctx.strokeStyle = "rgba(0, 212, 255, 0.35)";
      ctx.beginPath();
      ctx.roundRect(180, 422, CANVAS_W - 360, 108, 12);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#00d4ff";
      ctx.font = "700 14px 'Noto Sans TC', sans-serif";
      ctx.fillText("🔬 賽後科學小筆記", CANVAS_W / 2, 448);
      ctx.fillStyle = "#dcecf8";
      ctx.font = "500 14px 'Noto Sans TC', sans-serif";
      const sum = winFighter.edu.summary;
      ctx.fillText(sum.slice(0, 46), CANVAS_W / 2, 478);
      ctx.fillText(sum.slice(46, 92) + (sum.length > 92 ? "..." : ""), CANVAS_W / 2, 504);

      // Action buttons
      const buttons = [];
      if (this.matchWinner === "p1" && this.mode.id === "arcade" && this.arcadeLevel + 1 < this.arcadeQueue.length) {
        buttons.push({
          label: `➔ 下一關 (${this.arcadeLevel + 2}/${this.arcadeQueue.length})`,
          col: "#00f5a0",
          fn: () => {
            this.arcadeLevel++;
            this.p2Team = [this.arcadeQueue[this.arcadeLevel]];
            this.selectedStageId = this.p2Team[0].stageId;
            this.beginMatch();
          }
        });
      } else if (this.matchWinner === "p1" && this.mode.id === "endless") {
        buttons.push({
          label: `➔ 繼續無盡挑戰 (連勝 ${this.endlessStreak + 1})`,
          col: "#00f5a0",
          fn: () => {
            this.endlessStreak++;
            const pool = this.reg.fighters.filter((f) => f.id !== this.p1Team[0].id);
            this.p2Team = [pool[Math.floor(Math.random() * pool.length)]];
            this.selectedStageId = this.p2Team[0].stageId;
            this.beginMatch();
          }
        });
      }

      buttons.push({
        label: "🔄 再戰一場",
        col: "#00d4ff",
        fn: () => this.beginMatch()
      });
      buttons.push({
        label: "🧬 查閱此科學家檔案",
        col: "#ffb703",
        fn: () => global.BioEduHub.openCodex(winFighter.id, "dossier")
      });
      buttons.push({
        label: "🏠 返回主畫面",
        col: "#8fb3ce",
        fn: () => {
          this.screen = "TITLE";
        }
      });

      const bw = 210;
      const gap = 16;
      const totalW = buttons.length * bw + (buttons.length - 1) * gap;
      let bx = CANVAS_W / 2 - totalW / 2;
      buttons.forEach((b) => {
        ctx.fillStyle = "rgba(10, 25, 41, 0.95)";
        ctx.strokeStyle = b.col;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(bx, 566, bw, 48, 10);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#ffffff";
        ctx.font = "700 14.5px 'Noto Sans TC', sans-serif";
        ctx.fillText(b.label, bx + bw / 2, 595);
        this.addHotspot(bx, 566, bw, 48, () => {
          global.BioAudio.play("confirm");
          b.fn();
        });
        bx += bw + gap;
      });
    }

    renderPausedOverlay(ctx) {
      ctx.fillStyle = "rgba(5, 12, 20, 0.72)";
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
      ctx.textAlign = "center";
      ctx.fillStyle = "#00f5a0";
      ctx.font = "900 42px 'Orbitron', sans-serif";
      ctx.fillText("PAUSED", CANVAS_W / 2, 340);
      ctx.fillStyle = "#cfe7f7";
      ctx.font = "600 18px 'Noto Sans TC', sans-serif";
      ctx.fillText("按 Esc / P 恢復對戰，或關閉彈出視窗繼續", CANVAS_W / 2, 386);
    }
  }

  window.addEventListener("DOMContentLoaded", () => {
    global.BioEngine = new BioFightingEngine();
  });
})(typeof window !== "undefined" ? window : globalThis);
