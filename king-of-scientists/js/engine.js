(function (global) {
  "use strict";

  const CANVAS_W = 1280;
  const CANVAS_H = 720;
  const GROUND_Y = 610;
  const MIN_X = 110;
  const MAX_X = 1170;
  const GRAVITY = 2100;

  const MODES = [
    { id: "1v1", label: "1V1 VERSUS", sub: "1P vs CPU", teamSize: 1, twoPlayer: false },
    { id: "3v3", label: "3V3 TEAM", sub: "Lab Relay · Synergy", teamSize: 3, twoPlayer: false },
    { id: "arcade", label: "ARCADE", sub: "5-Stage Story Route", teamSize: 1, twoPlayer: false },
    { id: "endless", label: "ENDLESS", sub: "Survival Lab", teamSize: 1, twoPlayer: false },
    { id: "2p", label: "2P VERSUS", sub: "Local Split Keyboard", teamSize: 1, twoPlayer: true },
    { id: "training", label: "TRAINING LAB", sub: "Infinite ATP · Test SP2s", teamSize: 1, twoPlayer: false }
  ];

  const STORY_ROUTES = {
    gene: { id: "gene", ids: ["mendel", "franklin", "sanger", "he_jiankui", "doudna"] },
    herbal: { id: "herbal", ids: ["zhang_zhongjing", "li_shizhen", "tu_youyou", "keasling", "venter"] },
    optics: { id: "optics", ids: ["calvin", "tsien", "moerner", "zhuang_xiaowei", "baker"] },
    random: { id: "random", ids: null }
  };
  const BADGE_KEY = "kos_badges_v1";

  // Exact King of Poets keyboard mapping & presets
  const KEYBIND_KEY = "kos_keybinds_v1";
  const DEFAULT_KEYBINDS = {
    p1: {
      left: "KeyA", right: "KeyD", jump: "KeyW", down: "KeyS",
      light: "KeyE", heavy: "KeyR", special: "KeyF", special2: "KeyC",
      throw: "KeyQ", roll: "KeyX", striker: "KeyZ", super: "KeyV"
    },
    p2: {
      left: "ArrowLeft", right: "ArrowRight", jump: "ArrowUp", down: "ArrowDown",
      light: "KeyJ", heavy: "KeyK", special: "KeyL", special2: "Semicolon",
      throw: "KeyU", roll: "KeyI", striker: "KeyO", super: "Enter"
    }
  };
  const SOLO_CLASSIC_PRESET = {
    p1: {
      left: "KeyA", right: "KeyD", jump: "KeyW", down: "KeyS",
      light: "KeyJ", heavy: "KeyK", special: "KeyL", special2: "Semicolon",
      throw: "KeyU", roll: "KeyI", striker: "KeyO", super: "Space"
    },
    p2: {
      left: "ArrowLeft", right: "ArrowRight", jump: "ArrowUp", down: "ArrowDown",
      light: "Numpad1", heavy: "Numpad2", special: "Numpad3", special2: "Numpad4",
      throw: "Numpad5", roll: "Numpad6", striker: "NumpadDecimal", super: "Numpad0"
    }
  };
  const NUMPAD_P2_PRESET = {
    p1: Object.assign({}, DEFAULT_KEYBINDS.p1),
    p2: Object.assign({}, SOLO_CLASSIC_PRESET.p2)
  };

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  function fitText(ctx, text, maxWidth) {
    const str = String(text || "");
    if (!str || ctx.measureText(str).width <= maxWidth) return str;
    let lo = 0;
    let hi = str.length;
    while (lo < hi) {
      const mid = Math.ceil((lo + hi) / 2);
      if (ctx.measureText(str.slice(0, mid) + "…").width <= maxWidth) {
        lo = mid;
      } else {
        hi = mid - 1;
      }
    }
    return str.slice(0, Math.max(1, lo)).trimEnd() + "…";
  }

  function wrapText(ctx, text, maxWidth, maxLines = 2) {
    const str = String(text || "").trim();
    if (!str) return [];
    const hasSpaces = /\s/.test(str);
    const tokens = hasSpaces ? str.split(/\s+/) : Array.from(str);
    const sep = hasSpaces ? " " : "";
    const lines = [];
    let cur = "";

    for (let i = 0; i < tokens.length; i++) {
      const tok = tokens[i];
      const cand = cur ? cur + sep + tok : tok;
      if (ctx.measureText(cand).width <= maxWidth) {
        cur = cand;
      } else {
        if (!cur) {
          lines.push(fitText(ctx, tok, maxWidth));
        } else {
          lines.push(cur);
          cur = tok;
        }
        if (lines.length === maxLines - 1) {
          const rest = cur ? [cur, ...tokens.slice(i + 1)].join(sep) : tokens.slice(i + 1).join(sep);
          if (rest) lines.push(fitText(ctx, rest, maxWidth));
          return lines;
        }
      }
    }
    if (cur) lines.push(fitText(ctx, cur, maxWidth));
    return lines.slice(0, maxLines);
  }

  function formatKeyLabel(code) {
    if (!code) return "?";
    if (code.startsWith("Key")) return code.slice(3);
    if (code.startsWith("Numpad")) return "Num" + code.slice(6);
    const map = {
      ArrowLeft: "←", ArrowRight: "→", ArrowUp: "↑", ArrowDown: "↓",
      Semicolon: ";", Space: "SPACE", Enter: "ENTER", NumpadDecimal: "Num."
    };
    return map[code] || code;
  }

  class BioFightingEngine {
    constructor() {
      this.canvas = document.getElementById("game");
      this.ctx = this.canvas.getContext("2d");
      this.reg = global.BioRegistry;
      this.i18n = global.BioI18n;
      this.keybinds = this.loadKeybinds();

      this.screen = "TITLE"; // TITLE, CHAR_SELECT, STAGE_SELECT, VS_INTRO, FIGHT, ROUND_OVER, MATCH_OVER
      this.paused = false;
      this.timeSec = 0;
      this.lastFrame = performance.now();

      this.modeIndex = 0;
      this.mode = MODES[0];
      this.aiDifficulty = "NORMAL";

      this.discFilter = "all";
      this.charPage = 0;
      this.stagePage = 0;
      this.p1Team = [];
      this.p2Team = [];
      this.p1Idx = 0;
      this.p2Idx = 0;
      this.pickTurn = "p1";
      this.selectedStageId = this.reg.stages[0] ? this.reg.stages[0].id : null;
      this.arcadeQueue = [];
      this.arcadeLevel = 0;
      this.arcadeRoute = "gene";
      this.endlessStreak = 0;
      this.nextEurekaBuff = false;
      this.quizBreak = null;
      this.trainingDummy = "STAND"; // STAND, GUARD, CPU
      this.trainingInfAtp = true;
      this.clearedBadges = this.loadBadges();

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
      this.superFreeze = null; // { fighter, move, timer }
      this.projectiles = [];
      this.zones = []; // Mendel Punnett zones
      this.drones = []; // Venter Synthia drones
      this.xrayBeams = []; // Franklin instant beams
      this.fermentOrbs = []; // Keasling delayed yeast ferment orbs
      this.popups = []; // Floating damage / heal / status popups
      this.mechToast = null;

      this.keys = Object.create(null);
      this.justPressed = Object.create(null);
      this.lastTap = Object.create(null);
      this.dashPulse = Object.create(null);
      this.mouse = { x: 0, y: 0 };
      this.hotspots = [];

      this.i18n.applyDom();
      this.bindEvents();
      this.initTouchPad();
      this.renderControlsModal();
      this.updateLegend();
      this.updateModeBadge();
      global.BioEduHub.init((open) => {
        this.paused = open;
      });

      this.i18n.onChange(() => {
        this.refreshAudioLabels();
        this.renderControlsModal();
        this.updateLegend();
        this.updateModeBadge();
      });

      for (const f of this.reg.fighters) {
        global.BioSprites.getPortrait(f);
      }

      requestAnimationFrame((ts) => this.loop(ts));
    }

    loadKeybinds() {
      try {
        const raw = localStorage.getItem(KEYBIND_KEY);
        if (raw) {
          const p = JSON.parse(raw);
          return {
            p1: Object.assign({}, DEFAULT_KEYBINDS.p1, p.p1 || {}),
            p2: Object.assign({}, DEFAULT_KEYBINDS.p2, p.p2 || {})
          };
        }
      } catch (_) {}
      return {
        p1: Object.assign({}, DEFAULT_KEYBINDS.p1),
        p2: Object.assign({}, DEFAULT_KEYBINDS.p2)
      };
    }

    saveKeybinds(preset) {
      this.keybinds = {
        p1: Object.assign({}, preset.p1),
        p2: Object.assign({}, preset.p2)
      };
      try {
        localStorage.setItem(KEYBIND_KEY, JSON.stringify(this.keybinds));
      } catch (_) {}
      this.renderControlsModal();
      this.updateLegend();
    }

    refreshAudioLabels() {
      const btnBgm = document.getElementById("btn-bgm");
      const btnSfx = document.getElementById("btn-sfx");
      const btnPad = document.getElementById("btn-touchpad");
      const touchPad = document.getElementById("touch-pad");
      if (btnBgm) btnBgm.textContent = global.BioAudio.bgmEnabled ? this.i18n.t("bgmOn") : this.i18n.t("bgmOff");
      if (btnSfx) btnSfx.textContent = global.BioAudio.sfxEnabled ? this.i18n.t("sfxOn") : this.i18n.t("sfxOff");
      if (btnPad && touchPad) {
        const hidden = touchPad.classList.contains("hidden");
        btnPad.textContent = hidden ? this.i18n.t("padOff") : this.i18n.t("padOn");
      }
    }

    updateLegend() {
      const el = document.getElementById("controls-legend");
      if (!el) return;
      const k1 = this.keybinds.p1;
      const k2 = this.keybinds.p2;
      const t = (k) => this.i18n.t(k);
      el.innerHTML = `
        <span><strong>1P:</strong> ${formatKeyLabel(k1.jump)}/${formatKeyLabel(k1.left)}/${formatKeyLabel(k1.down)}/${formatKeyLabel(k1.right)} ${t("legMove")} ·
          <strong>${formatKeyLabel(k1.light)}</strong> ${t("legLight")} · <strong>${formatKeyLabel(k1.heavy)}</strong> ${t("legHeavy")} ·
          <strong>${formatKeyLabel(k1.special)}</strong> ${t("legSp1")} · <strong>${formatKeyLabel(k1.special2)}</strong> ${t("legSp2")} ·
          <strong>${formatKeyLabel(k1.throw)}</strong> ${t("legThrow")} · <strong>${formatKeyLabel(k1.roll)}</strong> ${t("legRoll")} ·
          <strong>${formatKeyLabel(k1.striker)}</strong> ${t("legAssist")} · <strong>${formatKeyLabel(k1.super)}</strong> ${t("legSuper")}</span>
        <span><strong>2P:</strong> ${formatKeyLabel(k2.jump)}/${formatKeyLabel(k2.left)}/${formatKeyLabel(k2.down)}/${formatKeyLabel(k2.right)} ·
          <strong>${formatKeyLabel(k2.light)}</strong>/<strong>${formatKeyLabel(k2.heavy)}</strong>/<strong>${formatKeyLabel(k2.special)}</strong>/<strong>${formatKeyLabel(k2.special2)}</strong> ·
          <strong>${formatKeyLabel(k2.super)}</strong> ${t("legSuper")}</span>
      `;
    }

    renderControlsModal() {
      const grid = document.getElementById("controls-grid");
      if (!grid) return;
      const rows = [
        ["left", this.i18n.pick("向左移動", "Move Left")],
        ["right", this.i18n.pick("向右移動", "Move Right")],
        ["jump", this.i18n.pick("跳躍", "Jump")],
        ["down", this.i18n.pick("下蹲 / 防禦", "Crouch / Block")],
        ["light", this.i18n.pick("輕攻擊", "Light Attack")],
        ["heavy", this.i18n.pick("重攻擊", "Heavy Attack")],
        ["special", this.i18n.pick("生技特招 1", "Special 1")],
        ["special2", this.i18n.pick("專屬特技 (SP2)", "Special 2 (Gimmick)")],
        ["throw", this.i18n.pick("近身破防投擲", "Unblockable Throw")],
        ["roll", this.i18n.pick("無敵閃避翻滾", "Invincible Roll")],
        ["striker", this.i18n.pick("實驗室支援 (35% ATP)", "Lab Assist (35% ATP)")],
        ["super", this.i18n.pick("EUREKA 奧義 (100% ATP)", "MAX Super (100% ATP)")]
      ];

      const buildCard = (title, map) => `
        <div class="ctrl-card">
          <h3>${title}</h3>
          <ul>
            ${rows.map(([k, lbl]) => `<li><span>${lbl}</span><kbd>${formatKeyLabel(map[k])}</kbd></li>`).join("")}
          </ul>
        </div>
      `;

      grid.innerHTML =
        buildCard(this.i18n.t("player1Label"), this.keybinds.p1) +
        buildCard(this.i18n.t("player2Label"), this.keybinds.p2);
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

      this.canvas.addEventListener("pointermove", (e) => {
        if (e.pointerType === "mouse") {
          this.mouse = toCanvasCoords(e.clientX, e.clientY);
        }
      });

      this.canvas.addEventListener("pointerdown", (e) => {
        if (e.pointerType !== "mouse") e.preventDefault();
        global.BioAudio.unlock();
        const pt = toCanvasCoords(e.clientX, e.clientY);
        this.mouse = pt;
        this.handleClick(pt.x, pt.y);
      });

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

      document.getElementById("select-bgm").addEventListener("change", (e) => {
        global.BioAudio.unlock();
        global.BioAudio.setTrack(e.target.value);
        global.BioAudio.play("ui");
      });

      document.getElementById("btn-lang").addEventListener("click", () => {
        global.BioAudio.play("ui");
        this.i18n.toggle();
      });

      const btnBgm = document.getElementById("btn-bgm");
      btnBgm.addEventListener("click", () => {
        global.BioAudio.unlock();
        const next = !global.BioAudio.bgmEnabled;
        global.BioAudio.setBgm(next);
        btnBgm.classList.toggle("active", next);
        this.refreshAudioLabels();
      });

      const btnSfx = document.getElementById("btn-sfx");
      btnSfx.addEventListener("click", () => {
        const next = !global.BioAudio.sfxEnabled;
        global.BioAudio.setSfx(next);
        btnSfx.classList.toggle("active", next);
        this.refreshAudioLabels();
        if (next) global.BioAudio.play("ui");
      });

      document.getElementById("btn-controls").addEventListener("click", () => {
        global.BioAudio.play("ui");
        global.BioEduHub.openControls();
      });

      document.getElementById("preset-split")?.addEventListener("click", () => {
        global.BioAudio.play("confirm");
        this.saveKeybinds(DEFAULT_KEYBINDS);
      });
      document.getElementById("preset-solo")?.addEventListener("click", () => {
        global.BioAudio.play("confirm");
        this.saveKeybinds(SOLO_CLASSIC_PRESET);
      });
      document.getElementById("preset-numpad")?.addEventListener("click", () => {
        global.BioAudio.play("confirm");
        this.saveKeybinds(NUMPAD_P2_PRESET);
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

      const PAD_PREF_KEY = "kos_pad_pref_v1";
      const touchPad = document.getElementById("touch-pad");
      const btnPad = document.getElementById("btn-touchpad");
      const isTouchDevice = () =>
        (window.matchMedia && window.matchMedia("(pointer: coarse)").matches) ||
        "ontouchstart" in window ||
        navigator.maxTouchPoints > 0;

      let savedPad = null;
      try { savedPad = localStorage.getItem(PAD_PREF_KEY); } catch (_) {}
      const startVisible = savedPad === "on" ? true : savedPad === "off" ? false : isTouchDevice();
      touchPad.classList.toggle("hidden", !startVisible);
      btnPad.classList.toggle("active", startVisible);

      btnPad.addEventListener("click", () => {
        touchPad.classList.toggle("hidden");
        const visible = !touchPad.classList.contains("hidden");
        btnPad.classList.toggle("active", visible);
        try { localStorage.setItem(PAD_PREF_KEY, visible ? "on" : "off"); } catch (_) {}
        global.BioAudio.play("ui");
        this.refreshAudioLabels();
      });

      document.getElementById("btn-fullscreen").addEventListener("click", () => {
        const shell = document.getElementById("app-shell");
        if (!document.fullscreenElement) {
          shell.requestFullscreen?.().catch(() => {});
        } else {
          document.exitFullscreen?.().catch(() => {});
        }
      });

      this.refreshAudioLabels();
    }

    initTouchPad() {
      const setAct = (act, down, btn) => {
        const code = this.keybinds.p1[act];
        if (!code) return;
        if (down) {
          if (!this.keys[code]) {
            this.justPressed[code] = true;
            const now = performance.now();
            if ((act === "left" || act === "right") && this.lastTap[code] && now - this.lastTap[code] < 240) {
              this.dashPulse[code] = 0.24;
            }
            this.lastTap[code] = now;
          }
          this.keys[code] = true;
          if (btn) btn.classList.add("pressed");
        } else {
          this.keys[code] = false;
          if (btn) btn.classList.remove("pressed");
        }
      };

      // Action buttons (multi-touch + pointer capture)
      document.querySelectorAll(".pad-actions .pad-btn[data-act]").forEach((btn) => {
        const act = btn.dataset.act;
        const press = (e) => {
          e.preventDefault();
          global.BioAudio.unlock();
          btn.setPointerCapture?.(e.pointerId);
          setAct(act, true, btn);
        };
        const release = (e) => {
          e.preventDefault();
          setAct(act, false, btn);
        };
        btn.addEventListener("pointerdown", press);
        btn.addEventListener("pointerup", release);
        btn.addEventListener("pointercancel", release);
        btn.addEventListener("lostpointercapture", release);
      });

      // D-pad with smooth thumb-slide switching across directions
      const dpad = document.getElementById("pad-dpad");
      const dirBtns = Array.from(document.querySelectorAll("#pad-dpad .pad-btn[data-act]"));
      const activeDpadPointers = new Map();

      const updateDpadFromPoint = (pointerId, clientX, clientY) => {
        const hit = document.elementFromPoint(clientX, clientY);
        const targetBtn = hit && hit.closest ? hit.closest("#pad-dpad .pad-btn[data-act]") : null;
        const prevBtn = activeDpadPointers.get(pointerId);
        if (prevBtn === targetBtn) return;
        if (prevBtn) setAct(prevBtn.dataset.act, false, prevBtn);
        if (targetBtn) {
          activeDpadPointers.set(pointerId, targetBtn);
          setAct(targetBtn.dataset.act, true, targetBtn);
        } else {
          activeDpadPointers.delete(pointerId);
        }
      };

      if (dpad) {
        dpad.addEventListener("pointerdown", (e) => {
          e.preventDefault();
          global.BioAudio.unlock();
          dpad.setPointerCapture?.(e.pointerId);
          updateDpadFromPoint(e.pointerId, e.clientX, e.clientY);
        });
        dpad.addEventListener("pointermove", (e) => {
          if (!activeDpadPointers.has(e.pointerId) && e.buttons === 0) return;
          e.preventDefault();
          updateDpadFromPoint(e.pointerId, e.clientX, e.clientY);
        });
        const releaseDpad = (e) => {
          const prevBtn = activeDpadPointers.get(e.pointerId);
          if (prevBtn) {
            setAct(prevBtn.dataset.act, false, prevBtn);
            activeDpadPointers.delete(e.pointerId);
          }
        };
        dpad.addEventListener("pointerup", releaseDpad);
        dpad.addEventListener("pointercancel", releaseDpad);
        dpad.addEventListener("lostpointercapture", releaseDpad);
      }

      // Safety release all virtual keys if window loses focus
      window.addEventListener("blur", () => {
        dirBtns.forEach((b) => setAct(b.dataset.act, false, b));
        document.querySelectorAll(".pad-actions .pad-btn[data-act]").forEach((b) => setAct(b.dataset.act, false, b));
        activeDpadPointers.clear();
      });
    }

    updateModeBadge() {
      const badge = document.getElementById("mode-badge");
      if (badge) badge.textContent = this.mode ? this.i18n.t("mode_" + this.mode.id) : "BIO-LAB";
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

    loadBadges() {
      try {
        const raw = localStorage.getItem(BADGE_KEY);
        return raw ? JSON.parse(raw) : [];
      } catch (_) {
        return [];
      }
    }

    saveBadge(routeId) {
      if (!routeId || this.clearedBadges.includes(routeId)) return;
      this.clearedBadges.push(routeId);
      try {
        localStorage.setItem(BADGE_KEY, JSON.stringify(this.clearedBadges));
      } catch (_) {}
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
      this.nextEurekaBuff = false;
      this.quizBreak = null;
      this.updateModeBadge();
      global.BioAudio.play("choose");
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
          if (this.mode.id === "1v1" || this.mode.id === "3v3" || this.mode.id === "2p" || this.mode.id === "training") {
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
        const route = STORY_ROUTES[this.arcadeRoute];
        if (route && route.ids) {
          const picked = route.ids
            .map((id) => this.reg.fighters.find((f) => f.id === id))
            .filter(Boolean);
          this.arcadeQueue = picked.length >= 4 ? picked : shuffled.slice(0, 5);
        } else {
          this.arcadeQueue = shuffled.slice(0, 5);
        }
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
      global.BioAudio.play("ready");
    }

    createFighterState(id, fighter, x, facing, isCpu, synergies = []) {
      const maxHp = fighter.stats.hp;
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
        meter: 35,
        atkMult,
        defMult,
        meterMult,
        action: "idle",
        actionTimer: 0,
        moveSpec: null,
        moveHitDone: false,
        hitstun: 0,
        hitFlash: 0,
        invulnTimer: 0,
        crouching: false,
        blocking: false,
        comboCount: 0,
        comboTimer: 0,
        cancelWindow: 0,
        blockJustTimer: 0,
        aiCooldown: 0.25,
        // Unique scientist gimmick states & tactical cooldowns
        sp2Cooldown: 0,
        healsUsed: 0,
        gfpTagged: 0,
        lnpShield: 0,
        ddntpSlow: 0,
        evoBuff: 0,
        pcrStacks: 0,
        operonState: 0, // 0 neutral, 1 ON (ATK+SPD), -1 OFF (DEF+ATP)
        reflectTimer: 0,
        penicillinDot: 0,
        penicillinTick: 0,
        clockTicks: 0,
        clockTimer: 0,
        stormWeak: 0,
        oathAegis: 0,
        decoctBuff: 0,
        foldShield: 0
      };
    }

    startRound(roundNum) {
      this.roundNum = roundNum;
      this.roundTimer = 99;
      this.projectiles = [];
      this.zones = [];
      this.drones = [];
      this.xrayBeams = [];
      this.fermentOrbs = [];
      this.popups = [];
      this.superFreeze = null;
      global.BioVfx.clear();
      this.mechToast = null;
      this.hitstop = 0;

      const f1 = this.p1Team[this.p1Idx] || this.reg.fighters[0];
      const f2 = this.p2Team[this.p2Idx] || this.reg.fighters[1];
      const keepHpP1 = this.mode.id === "3v3" && this.p1 && this.p1.hp > 0 && roundNum > 1 ? this.p1.hp : null;
      const keepHpP2 = this.mode.id === "3v3" && this.p2 && this.p2.hp > 0 && roundNum > 1 ? this.p2.hp : null;

      this.p1 = this.createFighterState("p1", f1, 340, 1, false, this.p1Synergies || []);
      this.p2 = this.createFighterState("p2", f2, 940, -1, !this.mode.twoPlayer, this.p2Synergies || []);

      if (keepHpP1 !== null) this.p1.hp = keepHpP1;
      if (keepHpP2 !== null) this.p2.hp = keepHpP2;

      // Apply Eureka Quiz Buff on Round 1 if earned
      if (this.nextEurekaBuff && roundNum === 1) {
        this.p1.meter = Math.min(100, this.p1.meter + 35);
        this.p1.atkMult += 0.1;
        this.p1.eurekaActive = true;
      }

      // Apply Final Boss boost on Arcade final stage
      if (this.mode.id === "arcade" && this.arcadeQueue.length > 0 && this.arcadeLevel === this.arcadeQueue.length - 1) {
        this.p2.maxHp = Math.round(this.p2.maxHp * 1.18);
        this.p2.hp = this.p2.maxHp;
        this.p2.meter = Math.min(100, this.p2.meter + 20);
        this.p2.isBoss = true;
      }

      if (this.mode.id === "training") {
        this.p1.meter = 100;
        this.p2.meter = 100;
      }

      this.screen = "FIGHT";
      const rk = roundNum <= 3 ? `round_${roundNum}` : "fight";
      global.BioAudio.play(rk);
      setTimeout(() => {
        if (this.screen === "FIGHT") global.BioAudio.play("fight");
      }, 650);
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

        // Dramatic 0.55s Super Freeze Cut-In
        if (this.superFreeze) {
          this.superFreeze.timer -= dt;
          global.BioVfx.update(dt * 0.65);
          if (this.superFreeze.timer <= 0) {
            this.superFreeze = null;
          }
          return;
        }

        if (this.hitstop > 0) {
          this.hitstop -= dt;
          global.BioVfx.update(dt * 0.35);
          return;
        }

        if (this.mode.id !== "training") {
          this.roundTimer = Math.max(0, this.roundTimer - dt);
        }
        this.updateFighterInput(this.p1, this.p2, false);
        if (this.mode.id === "training") {
          if (this.trainingInfAtp) this.p1.meter = 100;
          if (this.p2.comboTimer <= 0 && this.p2.hitstun <= 0 && this.p2.hp < this.p2.maxHp) {
            this.p2.hp = Math.min(this.p2.maxHp, this.p2.hp + 480 * dt);
          }
          if (this.p1.hp < this.p1.maxHp && this.p1.hitstun <= 0) {
            this.p1.hp = Math.min(this.p1.maxHp, this.p1.hp + 260 * dt);
          }
          if (this.trainingDummy === "CPU") {
            this.updateCpuAi(this.p2, this.p1, dt);
          } else {
            this.p2.facing = this.p1.x >= this.p2.x ? 1 : -1;
            this.p2.blocking = this.trainingDummy === "GUARD";
            this.p2.vx = 0;
            if (this.p2.hitstun <= 0) this.p2.action = this.trainingDummy === "GUARD" ? "crouch" : "idle";
          }
        } else if (this.p2.isCpu) {
          this.updateCpuAi(this.p2, this.p1, dt);
        } else {
          this.updateFighterInput(this.p2, this.p1, true);
        }

        this.updateFighterPhysics(this.p1, dt);
        this.updateFighterPhysics(this.p2, dt);
        this.resolveBodyPush();
        this.resolveCombatHits();
        this.updateProjectiles(dt);
        this.updateZonesAndDrones(dt);
        global.BioVfx.update(dt);

        if (this.mode.id !== "training" && (this.p1.hp <= 0 || this.p2.hp <= 0 || this.roundTimer <= 0)) {
          this.finishRound();
        }
        return;
      }

      if (this.screen === "ROUND_OVER") {
        global.BioVfx.update(dt * 0.45);
        this.roundEndTimer -= dt;
        if (this.roundEndTimer <= 0) {
          if (this.mode.id === "3v3") {
            if (this.p1.hp <= 0) this.p1Idx++;
            if (this.p2.hp <= 0) this.p2Idx++;
            if (this.p1Idx >= this.p1Team.length || this.p2Idx >= this.p2Team.length) {
              this.matchWinner = this.p1Idx < this.p1Team.length ? "p1" : "p2";
              this.enterMatchOver();
            } else {
              this.startRound(this.roundNum + 1);
            }
          } else if (this.p1Wins >= 2 || this.p2Wins >= 2) {
            this.matchWinner = this.p1Wins >= 2 ? "p1" : "p2";
            this.enterMatchOver();
          } else {
            this.startRound(this.roundNum + 1);
          }
        }
      }
    }

    enterMatchOver() {
      this.screen = "MATCH_OVER";
      this.nextEurekaBuff = false;
      if (this.matchWinner === "p1") {
        if (this.mode.id === "arcade" && this.arcadeLevel + 1 >= this.arcadeQueue.length) {
          this.saveBadge(this.arcadeRoute);
        }
        if (this.p1 && this.p1.hp >= this.p1.maxHp * 0.98) {
          global.BioAudio.play("flawless");
        } else {
          global.BioAudio.play("you_win");
        }
      } else {
        global.BioAudio.play("you_lose");
      }
    }

    getControlsFor(isP2) {
      const m = isP2 ? this.keybinds.p2 : this.keybinds.p1;
      const altSuper = !isP2 && m.super !== "Space" ? !!this.justPressed.Space : false;
      return {
        left: !!this.keys[m.left],
        right: !!this.keys[m.right],
        up: !!this.keys[m.jump],
        down: !!this.keys[m.down],
        dashLeft: !!this.dashPulse[m.left],
        dashRight: !!this.dashPulse[m.right],
        light: !!this.justPressed[m.light],
        heavy: !!this.justPressed[m.heavy],
        special: !!this.justPressed[m.special],
        special2: !!this.justPressed[m.special2],
        throw: !!this.justPressed[m.throw],
        roll: !!this.justPressed[m.roll],
        striker: !!this.justPressed[m.striker],
        super: !!(this.justPressed[m.super] || altSuper)
      };
    }

    updateFighterInput(me, foe, isP2) {
      const c = this.getControlsFor(isP2);
      this.applyControlActions(me, foe, c);
    }

    updateCpuAi(me, foe, dt) {
      me.aiCooldown -= dt;
      const dist = Math.abs(me.x - foe.x);
      const foeAttacking = ["light", "heavy", "special", "special2", "super"].includes(foe.action);

      const c = {
        left: false, right: false, up: false, down: false,
        dashLeft: false, dashRight: false,
        light: false, heavy: false, special: false, special2: false,
        throw: false, roll: false, striker: false, super: false
      };

      const aggro = this.aiDifficulty === "EXPERT" ? 0.88 : this.aiDifficulty === "NORMAL" ? 0.58 : 0.32;
      const blockChance = this.aiDifficulty === "EXPERT" ? 0.65 : this.aiDifficulty === "NORMAL" ? 0.35 : 0.14;

      if (foeAttacking && dist < 190 && Math.random() < blockChance) {
        c.down = true;
      } else if (dist > 155) {
        if (foe.x < me.x) c.left = true;
        else c.right = true;
        if (me.aiCooldown <= 0 && Math.random() < aggro * 0.45) {
          if (me.sp2Cooldown <= 0 && Math.random() < 0.48) c.special2 = true;
          else c.special = true;
          me.aiCooldown = this.aiDifficulty === "EXPERT" ? 0.52 : 0.95;
        }
      } else if (me.aiCooldown <= 0) {
        const r = Math.random();
        if (me.meter >= 100 && r < aggro * 0.62) c.super = true;
        else if (dist < 105 && foe.blocking && r < 0.5) c.throw = true;
        else if (r < 0.34) c.light = true;
        else if (r < 0.62) c.heavy = true;
        else if (me.sp2Cooldown <= 0 && r < 0.82) c.special2 = true;
        else c.special = true;
        me.aiCooldown = this.aiDifficulty === "EXPERT" ? 0.28 : this.aiDifficulty === "NORMAL" ? 0.48 : 0.78;
      }

      this.applyControlActions(me, foe, c);
    }

    applyControlActions(me, foe, c) {
      if (me.hitstun > 0) return;

      const busy = ["light", "heavy", "special", "special2", "throw", "roll", "striker", "super"].includes(me.action);
      if (busy) {
        // KOF-style Cancel System: chain Light -> Heavy -> Special -> SP2 -> Super on hit
        if (me.cancelWindow > 0) {
          const cur = me.action;
          const canSuper = c.super && me.meter >= 100 && (cur === "light" || cur === "heavy" || cur === "special");
          const canSp2 = c.special2 && me.fighter.moves.special2 && me.sp2Cooldown <= 0 && (cur === "light" || cur === "heavy" || cur === "special");
          const canSp1 = c.special && (cur === "light" || cur === "heavy");
          const canHeavy = c.heavy && cur === "light";
          if (canSuper || canSp2 || canSp1 || canHeavy) {
            me.cancelWindow = 0;
            me.facing = foe.x >= me.x ? 1 : -1;
            this.spawnPopup(me.x, me.y - 255, "CANCEL!", "#0284c7");
            if (canSuper) { this.triggerMove(me, foe, "super"); return; }
            if (canSp2) { this.triggerSpecial2(me, foe); return; }
            if (canSp1) { this.triggerMove(me, foe, "special"); return; }
            if (canHeavy) { this.triggerMove(me, foe, "heavy"); return; }
          }
        }
        return;
      }

      me.facing = foe.x >= me.x ? 1 : -1;

      if (c.super && me.meter >= 100) {
        this.triggerMove(me, foe, "super");
        return;
      }
      if (c.striker && me.meter >= 35) {
        this.triggerStriker(me, foe);
        return;
      }
      if (c.roll) {
        this.triggerRoll(me, c);
        return;
      }
      if (c.throw) {
        this.triggerThrow(me, foe);
        return;
      }
      if (c.special2 && me.fighter.moves.special2 && me.sp2Cooldown <= 0) {
        this.triggerSpecial2(me, foe);
        return;
      }
      if (c.special) {
        this.triggerMove(me, foe, "special");
        return;
      }
      if (c.heavy) {
        this.triggerMove(me, foe, "heavy");
        return;
      }
      if (c.light) {
        this.triggerMove(me, foe, "light");
        return;
      }

      const wasBlocking = me.blocking;
      const backHeld = (me.facing === 1 && c.left) || (me.facing === -1 && c.right);
      const foeAtk = ["light", "heavy", "special", "special2", "super"].includes(foe.action);
      me.crouching = c.down && me.y >= GROUND_Y;
      me.blocking = me.y >= GROUND_Y && (c.down || (backHeld && foeAtk));
      if (me.blocking && !wasBlocking) {
        me.blockJustTimer = 0.18; // Just Guard / Peer Review Parry window
      }

      if (me.crouching) {
        me.vx = 0;
        me.action = "crouch";
        return;
      }

      const slowMult = me.ddntpSlow > 0 ? 0.65 : 1;
      const buffMult = (me.evoBuff > 0 ? 1.18 : 1) * (me.operonState === 1 ? 1.12 : 1);
      const spd = 295 * (me.fighter.stats.spd / 100) * slowMult * buffMult;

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
        me.vy = -790;
        me.action = "jump";
      }
    }

    triggerRoll(me, c) {
      me.action = "roll";
      me.actionTimer = 0.34;
      me.invulnTimer = 0.34;
      me.blocking = false;
      const dir = c.left ? -1 : c.right ? 1 : me.facing;
      me.vx = dir * 680;
      global.BioAudio.play("whiff");
    }

    triggerThrow(me, foe) {
      me.action = "throw";
      me.actionTimer = 0.36;
      me.blocking = false;
      global.BioAudio.play("whiff");
      if (Math.abs(me.x - foe.x) <= 115 && Math.abs(me.y - foe.y) < 100) {
        foe.blocking = false;
        foe.hitstun = 0.45;
        foe.action = "hit";
        foe.hp = Math.max(0, foe.hp - 95);
        foe.vx = me.facing * 520;
        foe.vy = -340;
        me.meter = Math.min(100, me.meter + 14);
        this.triggerShake(8, 0.18);
        global.BioAudio.play("heavy");
        global.BioVfx.spawn("hitspark", foe.x, foe.y - 150, { dir: me.facing, color: "#d97706" });
        this.mechToast = {
          customKey: "guardBreak",
          customSubKey: "guardBreakSub",
          color: "#d97706",
          timer: 2.0
        };
      }
    }

    triggerStriker(me, foe) {
      me.meter = Math.max(0, me.meter - 35);
      me.action = "striker";
      me.actionTimer = 0.38;
      global.BioAudio.play("special");

      // In 3v3 team mode, summon the next living teammate with their signature SP2 effect
      const team = me.id === "p1" ? this.p1Team : this.p2Team;
      const idx = me.id === "p1" ? this.p1Idx : this.p2Idx;
      let assist = me.fighter;
      if (team && team.length > 1) {
        assist = team[(idx + 1) % team.length] || me.fighter;
      }
      const sp2 = assist.moves.special2 || assist.moves.special;
      const g = sp2 ? sp2.gimmick : "";
      const vfxId = (sp2 && sp2.vfx) || assist.moves.special.vfx;
      const targetX = clamp(me.x + me.facing * 180, MIN_X, MAX_X);

      global.BioVfx.spawn(vfxId, targetX, GROUND_Y - 155, {
        dir: me.facing,
        color: assist.colors.glow,
        isSuper: true
      });
      this.spawnPopup(me.x, me.y - 265, `ASSIST: ${this.i18n.pick(assist.name, assist.enName)}`, assist.colors.primary);

      // Signature teammate archetype bonus
      if (["oskm_heal", "catgut_suture", "proofread_purge", "insulin_surge", "decoction_balance", "carbon_fix"].includes(g)) {
        me.hp = Math.min(me.maxHp, me.hp + 34);
        me.penicillinDot = 0;
        this.spawnPopup(me.x, me.y - 235, "+34 HP ASSIST", "#059669");
      } else if (["lnp_shield", "oath_aegis", "denovo_fold", "crystal_reflect", "directed_mutate", "operon_toggle", "punnett_zone"].includes(g)) {
        me.evoBuff = Math.max(me.evoBuff, 2.5);
        me.oathAegis = Math.max(me.oathAegis, 1.8);
      } else if (g === "storm_blink" && Math.abs(foe.x - me.x) <= 380) {
        foe.stormWeak = 3.0;
        foe.hitstun = Math.max(foe.hitstun, 0.28);
      } else if (g === "x_linked_pull" && Math.abs(foe.x - me.x) <= 460) {
        foe.x = clamp(me.x + me.facing * 120, MIN_X, MAX_X);
      }

      const projMove = {
        name: `ASSIST · ${sp2 ? sp2.name : assist.moves.special.name}`,
        enName: `ASSIST · ${sp2 ? sp2.enName : assist.moves.special.enName}`,
        mechanism: sp2 ? sp2.mechanism : assist.discovery,
        enMechanism: sp2 ? sp2.enMechanism : assist.enDiscovery,
        gimmick: ["gfp_tag", "ddntp_lock", "penicillin_dot", "storm_blink"].includes(g) ? g : undefined,
        vfx: vfxId,
        damage: 126,
        meterGain: 0
      };
      this.projectiles.push({
        ownerId: me.id,
        x: clamp(me.x + me.facing * 60, MIN_X, MAX_X),
        y: me.y - 160,
        vx: me.facing * 720,
        dir: me.facing,
        move: projMove,
        fighter: assist,
        life: 1.25
      });
      this.showMechanismToast(assist, projMove);
    }

    triggerSpecial2(me, foe) {
      const spec = me.fighter.moves.special2;
      if (!spec || me.sp2Cooldown > 0) return;
      me.action = "special2";
      me.moveSpec = spec;
      me.moveHitDone = false;
      me.blocking = false;
      me.crouching = false;
      me.actionTimer = (spec.startup + spec.active + spec.recovery) / 60;
      global.BioAudio.play("special");

      const g = spec.gimmick;
      // Set tactical cooldowns (prevents spam & stalling)
      me.sp2Cooldown = (g === "lnp_shield" || g === "synthia_drone" || g === "oskm_heal" || g === "crystal_reflect" || g === "oath_aegis" || g === "insulin_surge" || g === "denovo_fold") ? 5.8 : 4.2;

      if (g === "punnett_zone") {
        this.zones.push({
          ownerId: me.id,
          x: me.x,
          radius: 175,
          timer: 4.5,
          color: "#10b981"
        });
        global.BioVfx.spawn("pea_punnett", me.x, me.y - 140, { color: "#10b981", scale: 1.25 });
        // Immediate shockwave so zone deploy is never a free whiff
        if (Math.abs(foe.x - me.x) <= 175) {
          this.applyDamage(me, foe, Object.assign({}, spec, { damage: 102 }), false);
        }
        me.moveHitDone = true;
        this.spawnPopup(me.x, me.y - 265, "ZONE +24%", "#059669");
        this.showMechanismToast(me.fighter, spec);
      } else if (g === "xray_laser") {
        me.moveHitDone = true;
        this.xrayBeams.push({ x1: me.x, x2: me.facing > 0 ? CANVAS_W : 0, y: me.y - 165, timer: 0.28 });
        if ((foe.x - me.x) * me.facing >= -20 && Math.abs(foe.y - me.y) < 160) {
          this.applyDamage(me, foe, Object.assign({}, spec, { damage: 116 }), false);
        }
        this.showMechanismToast(me.fighter, spec);
      } else if (g === "transposon_blink") {
        global.BioVfx.spawn("transposon_jump", me.x, me.y - 150, { color: "#f59e0b" });
        me.invulnTimer = 0.30;
        me.x = clamp(foe.x - foe.facing * 92, MIN_X, MAX_X);
        me.facing = foe.x >= me.x ? 1 : -1;
        me.moveHitDone = true;
        global.BioVfx.spawn("transposon_jump", me.x, me.y - 150, { color: "#f59e0b" });
        if (Math.abs(foe.x - me.x) <= 185) {
          this.applyDamage(me, foe, Object.assign({}, spec, { damage: 134 }), false);
        }
        this.showMechanismToast(me.fighter, spec);
      } else if (g === "lnp_shield") {
        me.lnpShield = 3.5;
        this.spawnPopup(me.x, me.y - 265, "SHIELD -35%", "#7c3aed");
        this.showMechanismToast(me.fighter, spec);
      } else if (g === "pcr_cycle") {
        me.pcrStacks = Math.min(2, me.pcrStacks + 1);
        global.BioVfx.spawn("pcr_thermal", me.x, me.y - 150, { color: "#f97316" });
        this.spawnPopup(me.x, me.y - 265, `AMP ×${me.pcrStacks + 1}`, "#ea580c");
        this.showMechanismToast(me.fighter, spec);
      } else if (g === "oskm_heal") {
        if (me.healsUsed < 2) {
          const healAmt = me.healsUsed === 0 ? 92 : 60;
          me.healsUsed++;
          me.hp = Math.min(me.maxHp, me.hp + healAmt);
          this.spawnPopup(me.x, me.y - 265, `+${healAmt} HP`, "#0d9488");
        }
        global.BioVfx.spawn("ipsc_reprogram", me.x, me.y - 150, { color: "#38bdf8" });
        if (Math.abs(foe.x - me.x) <= 190) {
          this.applyDamage(me, foe, Object.assign({}, spec, { damage: 90 }), false);
        }
        me.moveHitDone = true;
        this.showMechanismToast(me.fighter, spec);
      } else if (g === "plasmid_boomerang") {
        me.moveHitDone = true;
        this.projectiles.push({
          ownerId: me.id,
          x: clamp(me.x + me.facing * 60, MIN_X, MAX_X),
          y: me.y - 165,
          vx: me.facing * 640,
          dir: me.facing,
          boomerang: true,
          returned: false,
          move: Object.assign({}, spec, { damage: 78 }),
          fighter: me.fighter,
          life: 1.45
        });
        this.showMechanismToast(me.fighter, spec);
      } else if (g === "pam_cleave") {
        global.BioVfx.spawn("crispr_slash", foe.x, foe.y - 160, { color: "#ec4899" });
        me.x = clamp(foe.x - me.facing * 96, MIN_X, MAX_X);
        me.moveHitDone = true;
        foe.blocking = false; // Guard break!
        this.applyDamage(me, foe, Object.assign({}, spec, { damage: 124 }), false);
        this.showMechanismToast(me.fighter, spec);
      } else if (g === "directed_mutate") {
        me.evoBuff = 6.0;
        me.moveHitDone = true;
        global.BioVfx.spawn("directed_evo", me.x, me.y - 150, { color: "#f59e0b" });
        this.projectiles.push({
          ownerId: me.id,
          x: clamp(me.x + me.facing * 60, MIN_X, MAX_X),
          y: me.y - 165,
          vx: me.facing * 660,
          dir: me.facing,
          move: Object.assign({}, spec, { damage: 66 }),
          fighter: me.fighter,
          life: 1.2
        });
        this.spawnPopup(me.x, me.y - 265, "EVO +14%", "#d97706");
        this.showMechanismToast(me.fighter, spec);
      } else if (g === "synthia_drone") {
        me.moveHitDone = true;
        this.drones.push({
          ownerId: me.id,
          x: me.x + me.facing * 45,
          y: me.y - 260,
          shotsLeft: 3,
          cooldown: 0.35,
          fighter: me.fighter,
          spec: Object.assign({}, spec, { damage: 56 })
        });
        this.spawnPopup(me.x, me.y - 265, "DRONE READY", "#0d9488");
        this.showMechanismToast(me.fighter, spec);
      } else if (g === "ddntp_lock") {
        me.moveHitDone = true;
        this.projectiles.push({
          ownerId: me.id,
          x: clamp(me.x + me.facing * 60, MIN_X, MAX_X),
          y: me.y - 165,
          vx: me.facing * 680,
          dir: me.facing,
          move: Object.assign({}, spec, { damage: 94 }),
          fighter: me.fighter,
          life: 1.3
        });
        this.showMechanismToast(me.fighter, spec);
      } else if (g === "gfp_tag") {
        me.moveHitDone = true;
        this.projectiles.push({
          ownerId: me.id,
          x: clamp(me.x + me.facing * 60, MIN_X, MAX_X),
          y: me.y - 165,
          vx: me.facing * 680,
          dir: me.facing,
          move: spec,
          fighter: me.fighter,
          life: 1.3
        });
        this.showMechanismToast(me.fighter, spec);
      } else if (g === "x_linked_pull") {
        me.moveHitDone = true;
        global.BioVfx.spawn("pea_punnett", foe.x, foe.y - 150, { color: "#0284c7" });
        if ((foe.x - me.x) * me.facing >= -30 && Math.abs(foe.x - me.x) <= 460) {
          foe.x = clamp(me.x + me.facing * 102, MIN_X, MAX_X);
          foe.blocking = false;
          me.meter = Math.min(100, me.meter + 16);
          this.applyDamage(me, foe, { ...spec, damage: Math.round(spec.damage * 1.32) }, false);
          foe.hitstun = 0.42;
        }
        this.spawnPopup(me.x, me.y - 265, "PULL!", "#0284c7");
        this.showMechanismToast(me.fighter, spec);
      } else if (g === "operon_toggle") {
        me.operonState = me.operonState === 1 ? -1 : 1;
        me.moveHitDone = true;
        global.BioVfx.spawn("syn_genome", me.x, me.y - 150, { color: me.operonState === 1 ? "#0d9488" : "#0284c7" });
        if (Math.abs(foe.x - me.x) <= 185) this.applyDamage(me, foe, spec, false);
        this.spawnPopup(me.x, me.y - 265, me.operonState === 1 ? "OPERON ON" : "OPERON OFF", me.operonState === 1 ? "#0d9488" : "#0284c7");
        this.showMechanismToast(me.fighter, spec);
      } else if (g === "archaea_pulse") {
        me.moveHitDone = true;
        global.BioVfx.spawn("pcr_thermal", foe.x, GROUND_Y - 50, { color: "#0d9488", scale: 1.3 });
        if (Math.abs(foe.x - me.x) <= 620) {
          this.applyDamage(me, foe, { ...spec, damage: Math.round(spec.damage * 1.38) }, false);
          if (!foe.blocking) foe.vy = -490;
        }
        this.spawnPopup(foe.x, foe.y - 245, "VENT!", "#0d9488");
        this.showMechanismToast(me.fighter, spec);
      } else if (g === "helix_coil") {
        me.moveHitDone = true;
        global.BioVfx.spawn("gfp_rainbow", foe.x, foe.y - 155, { color: "#0d9488" });
        if (Math.abs(foe.x - me.x) <= 380) {
          const drained = Math.min(18, foe.meter);
          foe.meter = Math.max(0, foe.meter - drained);
          me.meter = Math.min(100, me.meter + drained);
          this.applyDamage(me, foe, spec, false);
          this.spawnPopup(foe.x, foe.y - 260, `-${Math.round(drained)} ATP`, "#0d9488");
        }
        this.showMechanismToast(me.fighter, spec);
      } else if (g === "crystal_reflect") {
        me.reflectTimer = 1.15;
        me.moveHitDone = true;
        global.BioVfx.spawn("dna_xray", me.x, me.y - 150, { color: "#38bdf8" });
        if (Math.abs(foe.x - me.x) <= 175) this.applyDamage(me, foe, spec, false);
        this.spawnPopup(me.x, me.y - 265, "REFLECT", "#0284c7");
        this.showMechanismToast(me.fighter, spec);
      } else if (g === "proofread_purge") {
        me.gfpTagged = 0; me.ddntpSlow = 0; me.penicillinDot = 0;
        me.hp = Math.min(me.maxHp, me.hp + 42);
        me.moveHitDone = true;
        global.BioVfx.spawn("sanger_gel", me.x, me.y - 150, { color: "#0d9488" });
        if (Math.abs(foe.x - me.x) <= 220) this.applyDamage(me, foe, spec, false);
        this.spawnPopup(me.x, me.y - 265, "PURGE +42", "#0d9488");
        this.showMechanismToast(me.fighter, spec);
      } else if (g === "sterile_push") {
        me.gfpTagged = 0; me.ddntpSlow = 0; me.penicillinDot = 0;
        me.hp = Math.min(me.maxHp, me.hp + 38);
        me.moveHitDone = true;
        global.BioVfx.spawn("mrna_lnp", me.x + me.facing * 90, me.y - 150, { color: "#d97706", scale: 1.2 });
        if ((foe.x - me.x) * me.facing >= -20 && Math.abs(foe.x - me.x) <= 320) {
          this.applyDamage(me, foe, { ...spec, damage: Math.round(spec.damage * 1.35) }, false);
          foe.vx = me.facing * 560;
        }
        this.spawnPopup(me.x, me.y - 265, "STERILE +38", "#d97706");
        this.showMechanismToast(me.fighter, spec);
      } else if (g === "penicillin_dot") {
        me.moveHitDone = true;
        this.projectiles.push({
          ownerId: me.id,
          x: clamp(me.x + me.facing * 60, MIN_X, MAX_X),
          y: me.y - 165,
          vx: me.facing * 640,
          dir: me.facing,
          move: spec,
          fighter: me.fighter,
          life: 1.2
        });
        this.showMechanismToast(me.fighter, spec);
      } else if (g === "insulin_surge") {
        me.hp = Math.min(me.maxHp, me.hp + 32);
        me.meter = Math.min(100, me.meter + 16);
        me.moveHitDone = true;
        global.BioVfx.spawn("recombinant_splice", me.x, me.y - 150, { color: "#d97706" });
        if (Math.abs(foe.x - me.x) <= 175) this.applyDamage(me, foe, spec, false);
        this.spawnPopup(me.x, me.y - 265, "+32 HP / +16 ATP", "#d97706");
        this.showMechanismToast(me.fighter, spec);
      } else if (g === "tracr_dual") {
        me.moveHitDone = true;
        const boosted = { ...spec, damage: Math.round(spec.damage * 1.38) };
        for (const dy of [-200, -125]) {
          this.projectiles.push({
            ownerId: me.id,
            x: clamp(me.x + me.facing * 64, MIN_X, MAX_X),
            y: me.y + dy,
            vx: me.facing * 690,
            dir: me.facing,
            move: boosted,
            fighter: me.fighter,
            life: 1.25
          });
        }
        this.showMechanismToast(me.fighter, spec);
      } else if (g === "repressilator_tick") {
        me.clockTicks = 3;
        me.clockTimer = 0.25;
        me.moveHitDone = true;
        this.spawnPopup(me.x, me.y - 265, "CLOCK ×3", "#0d9488");
        this.showMechanismToast(me.fighter, spec);
      } else if (g === "mage_overload") {
        me.moveHitDone = true;
        for (let i = 0; i < 3; i++) {
          this.projectiles.push({
            ownerId: me.id,
            x: clamp(me.x + me.facing * (70 - i * 42), MIN_X, MAX_X),
            y: me.y - 135 - i * 28,
            vx: me.facing * (600 + i * 75),
            dir: me.facing,
            move: spec,
            fighter: me.fighter,
            life: 1.3
          });
        }
        this.showMechanismToast(me.fighter, spec);
      } else if (g === "ccr5_lockout") {
        me.moveHitDone = true;
        me.hp = Math.max(1, me.hp - 10);
        global.BioVfx.spawn("ethics_ccr5", foe.x, foe.y - 150, { color: "#e11d48" });
        if (Math.abs(foe.x - me.x) <= 360) {
          foe.sp2Cooldown = Math.max(foe.sp2Cooldown, 2.2) + 2.2;
          this.applyDamage(me, foe, spec, false);
        }
        this.spawnPopup(me.x, me.y - 265, "RECOIL -10", "#e11d48");
        this.showMechanismToast(me.fighter, spec);
      } else if (g === "catgut_suture") {
        me.penicillinDot = 0;
        me.hp = Math.min(me.maxHp, me.hp + 52);
        me.moveHitDone = true;
        global.BioVfx.spawn("ipsc_reprogram", me.x, me.y - 150, { color: "#0284c7" });
        if (Math.abs(foe.x - me.x) <= 190) {
          this.applyDamage(me, foe, spec, false);
          foe.vx = me.facing * 320;
        }
        this.spawnPopup(me.x, me.y - 265, "SUTURE +52", "#0284c7");
        this.showMechanismToast(me.fighter, spec);
      } else if (g === "decoction_balance") {
        me.moveHitDone = true;
        global.BioVfx.spawn("herbal_artemisinin", me.x, me.y - 150, { color: "#0d9488" });
        if (me.hp >= me.maxHp * 0.5) {
          me.decoctBuff = 5.0;
          this.spawnPopup(me.x, me.y - 265, "DECOCT +16%", "#0d9488");
        } else {
          me.hp = Math.min(me.maxHp, me.hp + 62);
          this.spawnPopup(me.x, me.y - 265, "BALANCE +62", "#059669");
        }
        if (Math.abs(foe.x - me.x) <= 185) this.applyDamage(me, foe, spec, false);
        this.showMechanismToast(me.fighter, spec);
      } else if (g === "storm_blink") {
        me.moveHitDone = true;
        global.BioVfx.spawn("photochem_storm", foe.x, foe.y - 155, { color: "#0284c7" });
        if (Math.abs(foe.x - me.x) <= 360) {
          this.applyDamage(me, foe, spec, false);
          foe.hitstun = Math.max(foe.hitstun, 0.38);
          this.spawnPopup(foe.x, foe.y - 260, "STORM +18%", "#0284c7");
        }
        this.showMechanismToast(me.fighter, spec);
      } else if (g === "photo_switch") {
        me.moveHitDone = true;
        global.BioVfx.spawn("photochem_storm", foe.x, foe.y - 155, { color: "#0d9488" });
        if (Math.abs(foe.x - me.x) <= 300) {
          const dAtp = Math.min(12, foe.meter);
          foe.meter -= dAtp;
          me.meter = Math.min(100, me.meter + dAtp);
          me.sp2Cooldown = Math.max(0.8, me.sp2Cooldown - 1.5);
          this.applyDamage(me, foe, spec, false);
          this.spawnPopup(me.x, me.y - 265, "SWITCH -1.5s", "#0d9488");
        }
        this.showMechanismToast(me.fighter, spec);
      } else if (g === "carbon_fix") {
        me.moveHitDone = true;
        me.meter = Math.min(100, me.meter + 22);
        me.hp = Math.min(me.maxHp, me.hp + 28);
        global.BioVfx.spawn("pea_punnett", me.x, me.y - 150, { color: "#65a30d" });
        if (Math.abs(foe.x - me.x) <= 180) this.applyDamage(me, foe, spec, false);
        this.spawnPopup(me.x, me.y - 265, "+22 ATP / +28 HP", "#65a30d");
        this.showMechanismToast(me.fighter, spec);
      } else if (g === "oath_aegis") {
        me.oathAegis = 2.0;
        me.moveHitDone = true;
        global.BioVfx.spawn("ipsc_reprogram", me.x, me.y - 150, { color: "#38bdf8" });
        if (Math.abs(foe.x - me.x) <= 200) {
          this.applyDamage(me, foe, spec, false);
          foe.vx = me.facing * 420;
        }
        this.spawnPopup(me.x, me.y - 265, "AEGIS", "#0284c7");
        this.showMechanismToast(me.fighter, spec);
      } else if (g === "materia_burst") {
        me.moveHitDone = true;
        const roll = Math.floor(Math.random() * 3);
        global.BioVfx.spawn("herbal_artemisinin", me.x, me.y - 150, { color: "#65a30d" });
        if (roll === 0) {
          me.hp = Math.min(me.maxHp, me.hp + 46);
          this.spawnPopup(me.x, me.y - 265, "HERB +46 HP", "#059669");
        } else if (roll === 1) {
          foe.penicillinDot = 3.5; foe.penicillinTick = 0;
          this.spawnPopup(foe.x, foe.y - 260, "TOXIN DoT", "#65a30d");
        } else {
          me.evoBuff = 4.0;
          this.spawnPopup(me.x, me.y - 265, "TONIC BUFF", "#d97706");
        }
        if (Math.abs(foe.x - me.x) <= 245) this.applyDamage(me, foe, spec, false);
        this.showMechanismToast(me.fighter, spec);
      } else if (g === "artemisinin_burst") {
        me.moveHitDone = true;
        this.projectiles.push({
          ownerId: me.id,
          x: clamp(me.x + me.facing * 60, MIN_X, MAX_X),
          y: me.y - 165,
          vx: me.facing * 690,
          dir: me.facing,
          move: spec,
          fighter: me.fighter,
          life: 1.25
        });
        this.showMechanismToast(me.fighter, spec);
      } else if (g === "logic_gate") {
        me.moveHitDone = true;
        this.projectiles.push({
          ownerId: me.id,
          x: clamp(me.x + me.facing * 60, MIN_X, MAX_X),
          y: me.y - 165,
          vx: me.facing * 690,
          dir: me.facing,
          move: spec,
          fighter: me.fighter,
          life: 1.25
        });
        this.spawnPopup(me.x, me.y - 265, "AND/OR GATE", "#7c3aed");
        this.showMechanismToast(me.fighter, spec);
      } else if (g === "yeast_ferment") {
        me.moveHitDone = true;
        this.fermentOrbs.push({
          ownerId: me.id,
          x: clamp(me.x + me.facing * 155, MIN_X, MAX_X),
          timer: 1.4,
          maxTimer: 1.4,
          spec
        });
        this.spawnPopup(me.x + me.facing * 155, GROUND_Y - 120, "BREWING...", "#d97706");
        this.showMechanismToast(me.fighter, spec);
      } else if (g === "denovo_fold") {
        me.foldShield = 0.9;
        me.moveHitDone = true;
        this.projectiles.push({
          ownerId: me.id,
          x: clamp(me.x + me.facing * 60, MIN_X, MAX_X),
          y: me.y - 165,
          vx: me.facing * 730,
          dir: me.facing,
          move: spec,
          fighter: me.fighter,
          life: 1.25
        });
        this.spawnPopup(me.x, me.y - 265, "FOLD SHIELD", "#0284c7");
        this.showMechanismToast(me.fighter, spec);
      }
    }

    triggerMove(me, foe, moveKey) {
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
        this.superFreeze = {
          fighter: me.fighter,
          move: spec,
          timer: 0.55
        };
        global.BioVfx.spawnSuperSpectacle(spec.vfx, foe.x, foe.y - 165, me.facing, me.fighter.colors.glow, me.fighter);
        this.showMechanismToast(me.fighter, spec);
        this.hitstop = 0.16;
      } else if (moveKey === "special") {
        global.BioAudio.play("special");
      } else {
        global.BioAudio.play("whiff");
      }

      if (spec.dashDistance) {
        me.vx = me.facing * (spec.dashDistance / Math.max(0.18, totalSec * 0.6));
      } else {
        me.vx *= 0.25;
      }

      if (spec.isProjectile) {
        const count = 1 + (me.pcrStacks || 0);
        me.pcrStacks = 0;
        for (let i = 0; i < count; i++) {
          this.projectiles.push({
            ownerId: me.id,
            x: clamp(me.x + me.facing * (72 - i * 48), MIN_X, MAX_X),
            y: me.y - 165 + (i - (count - 1) / 2) * 26,
            vx: me.facing * 600,
            dir: me.facing,
            move: spec,
            fighter: me.fighter,
            life: 1.4
          });
        }
      }
    }

    showMechanismToast(fighter, spec) {
      this.mechToast = {
        fighter,
        spec,
        color: fighter.colors.primary,
        timer: 2.4
      };
    }

    updateFighterPhysics(me, dt) {
      if (me.sp2Cooldown > 0) me.sp2Cooldown = Math.max(0, me.sp2Cooldown - dt);
      if (me.cancelWindow > 0) me.cancelWindow = Math.max(0, me.cancelWindow - dt);
      if (me.blockJustTimer > 0) me.blockJustTimer = Math.max(0, me.blockJustTimer - dt);
      if (me.hitFlash > 0) me.hitFlash = Math.max(0, me.hitFlash - dt);
      if (me.invulnTimer > 0) me.invulnTimer = Math.max(0, me.invulnTimer - dt);
      if (me.gfpTagged > 0) me.gfpTagged = Math.max(0, me.gfpTagged - dt);
      if (me.lnpShield > 0) me.lnpShield = Math.max(0, me.lnpShield - dt);
      if (me.ddntpSlow > 0) me.ddntpSlow = Math.max(0, me.ddntpSlow - dt);
      if (me.evoBuff > 0) me.evoBuff = Math.max(0, me.evoBuff - dt);
      if (me.reflectTimer > 0) me.reflectTimer = Math.max(0, me.reflectTimer - dt);
      if (me.stormWeak > 0) me.stormWeak = Math.max(0, me.stormWeak - dt);
      if (me.oathAegis > 0) me.oathAegis = Math.max(0, me.oathAegis - dt);
      if (me.decoctBuff > 0) me.decoctBuff = Math.max(0, me.decoctBuff - dt);
      if (me.foldShield > 0) me.foldShield = Math.max(0, me.foldShield - dt);
      if (me.penicillinDot > 0) {
        me.penicillinDot = Math.max(0, me.penicillinDot - dt);
        me.penicillinTick += dt;
        if (me.penicillinTick >= 1.0) {
          me.penicillinTick = 0;
          me.hp = Math.max(1, me.hp - 18);
          this.spawnPopup(me.x, me.y - 220, "LYSIS -18", "#65a30d");
        }
      }
      if (me.clockTicks > 0) {
        me.clockTimer -= dt;
        if (me.clockTimer <= 0) {
          me.clockTicks--;
          me.clockTimer = 0.9;
          const foe = me.id === "p1" ? this.p2 : this.p1;
          global.BioVfx.spawn("gfp_rainbow", me.x, me.y - 145, { color: "#10b981", scale: 1.15 });
          if (Math.abs(foe.x - me.x) <= 315) {
            this.applyDamage(me, foe, { ...me.fighter.moves.special2, damage: Math.round(me.fighter.moves.special2.damage * 1.45) }, false);
          }
        }
      }

      if (me.comboTimer > 0) {
        me.comboTimer -= dt;
        if (me.comboTimer <= 0) me.comboCount = 0;
      }

      if (me.hitstun > 0) {
        me.hitstun -= dt;
        me.action = "hit";
        if (me.hitstun <= 0) me.action = "idle";
      } else if (["light", "heavy", "special", "special2", "throw", "roll", "striker", "super"].includes(me.action)) {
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
      if (me.hitstun > 0 || ["light", "heavy", "special", "special2", "throw", "striker", "super"].includes(me.action)) {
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
        global.BioVfx.spawn("clash_ring", (this.p1.x + this.p2.x) / 2, GROUND_Y - 160, { duration: 0.44 });
        this.mechToast = {
          customKey: "paradigmClash",
          customSubKey: "paradigmClashSub",
          color: "#d97706",
          timer: 1.8
        };
        return;
      }

      if (p1Active) this.tryMeleeHit(this.p1, this.p2);
      if (p2Active) this.tryMeleeHit(this.p2, this.p1);
    }

    tryMeleeHit(atk, def) {
      if (def.invulnTimer > 0) return;
      const spec = atk.moveSpec;
      const dx = (def.x - atk.x) * atk.facing;
      const dy = Math.abs(def.y - atk.y);
      if (dx >= -25 && dx <= spec.range && dy < 155) {
        atk.moveHitDone = true;
        this.applyDamage(atk, def, spec, atk.action === "super");
      }
    }

    updateProjectiles(dt) {
      for (let i = this.projectiles.length - 1; i >= 0; i--) {
        const p = this.projectiles[i];
        if (p.boomerang && !p.returned && p.life < 0.78) {
          p.returned = true;
          p.vx = -p.vx;
          p.hitOnce = false;
        }
        p.x += p.vx * dt;
        p.life -= dt;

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

        if (def.reflectTimer > 0 && Math.abs(p.x - def.x) < 76 && Math.abs(p.y - (def.y - 150)) < 130) {
          def.reflectTimer = 0;
          p.ownerId = def.id;
          p.vx = -p.vx * 1.1;
          p.dir = -p.dir;
          p.life = 1.1;
          this.spawnPopup(def.x, def.y - 235, "REFLECT!", "#0284c7");
          global.BioAudio.play("clash");
          continue;
        }
        if (def.invulnTimer <= 0 && !p.hitOnce && Math.abs(p.x - def.x) < 58 && Math.abs(p.y - (def.y - 150)) < 115) {
          this.applyDamage(atk, def, p.move, false);
          if (p.boomerang && !p.returned) {
            p.hitOnce = true;
          } else {
            this.projectiles.splice(i, 1);
            continue;
          }
        }
        if (p.life <= 0 || p.x < -50 || p.x > CANVAS_W + 50) {
          this.projectiles.splice(i, 1);
        }
      }
    }

    updateZonesAndDrones(dt) {
      for (let i = this.zones.length - 1; i >= 0; i--) {
        this.zones[i].timer -= dt;
        if (this.zones[i].timer <= 0) this.zones.splice(i, 1);
      }
      for (let i = this.xrayBeams.length - 1; i >= 0; i--) {
        this.xrayBeams[i].timer -= dt;
        if (this.xrayBeams[i].timer <= 0) this.xrayBeams.splice(i, 1);
      }
      for (let i = this.fermentOrbs.length - 1; i >= 0; i--) {
        const orb = this.fermentOrbs[i];
        orb.timer -= dt;
        if (orb.timer <= 0) {
          const owner = orb.ownerId === "p1" ? this.p1 : this.p2;
          const foe = orb.ownerId === "p1" ? this.p2 : this.p1;
          global.BioVfx.spawn("directed_evo", orb.x, GROUND_Y - 120, { color: "#d97706", isSuper: true });
          if (Math.abs(foe.x - orb.x) <= 230) this.applyDamage(owner, foe, orb.spec, false);
          this.triggerShake(9, 0.2);
          this.fermentOrbs.splice(i, 1);
        }
      }
      for (let i = this.popups.length - 1; i >= 0; i--) {
        this.popups[i].y -= 48 * dt;
        this.popups[i].timer -= dt;
        if (this.popups[i].timer <= 0) this.popups.splice(i, 1);
      }
      for (let i = this.drones.length - 1; i >= 0; i--) {
        const d = this.drones[i];
        d.cooldown -= dt;
        if (d.cooldown <= 0 && d.shotsLeft > 0) {
          d.shotsLeft--;
          d.cooldown = 0.65;
          const owner = d.ownerId === "p1" ? this.p1 : this.p2;
          const foe = d.ownerId === "p1" ? this.p2 : this.p1;
          const dir = foe.x >= d.x ? 1 : -1;
          this.projectiles.push({
            ownerId: d.ownerId,
            x: d.x,
            y: d.y + 70,
            vx: dir * 680,
            dir,
            move: d.spec,
            fighter: owner.fighter,
            life: 1.2
          });
        }
        if (d.shotsLeft <= 0) this.drones.splice(i, 1);
      }
    }

    applyDamage(atk, def, spec, isSuper) {
      if (def.invulnTimer > 0) return;

      // Apply special2 gimmick debuffs on hit
      if (spec.gimmick === "gfp_tag") def.gfpTagged = 6.0;
      if (spec.gimmick === "ddntp_lock") def.ddntpSlow = 3.0;
      if (spec.gimmick === "penicillin_dot") { def.penicillinDot = 4.0; def.penicillinTick = 0; }
      if (spec.gimmick === "storm_blink") def.stormWeak = 4.0;

      const paradigmMult = this.reg.getParadigmBonus(atk.fighter.discipline, def.fighter.discipline);
      const atkSyns = atk.id === "p1" ? this.p1Synergies : this.p2Synergies;
      const synSuperMult = isSuper && (atkSyns || []).some((s) => s.id === "syn_creation_lab") ? 1.12 : 1;
      const zoneMult = this.zones.some((z) => z.ownerId === atk.id && Math.abs(atk.x - z.x) <= z.radius) ? 1.24 : 1;
      const defZoneMult = this.zones.some((z) => z.ownerId === def.id && Math.abs(def.x - z.x) <= z.radius) ? 0.95 : 1;
      const evoMult = atk.evoBuff > 0 ? 1.14 : 1;
      const gfpMult = def.gfpTagged > 0 ? 1.14 : 1;
      const ddntpDmgMult = def.ddntpSlow > 0 ? 1.06 : 1;
      const lnpDefMult = def.lnpShield > 0 ? 0.65 : 1;
      const opAtkMult = atk.operonState === 1 ? 1.18 : 1;
      const opDefMult = def.operonState === -1 ? 0.72 : 1;
      const stormMult = def.stormWeak > 0 ? 1.18 : 1;
      const decoctAtkMult = atk.decoctBuff > 0 ? 1.16 : 1;
      const aegisDefMult = def.oathAegis > 0 ? 0.78 : 1;
      const foldDefMult = def.foldShield > 0 ? 0.80 : 1;
      const artMult = (spec.gimmick === "artemisinin_burst" && (def.hp < def.maxHp * 0.5 || def.gfpTagged > 0 || def.ddntpSlow > 0 || def.penicillinDot > 0)) ? 1.3 : 1;
      const logicMult = (spec.gimmick === "logic_gate" && (atk.meter >= 45 || atk.comboCount >= 1 || atk.evoBuff > 0 || atk.decoctBuff > 0 || atk.operonState === 1 || def.gfpTagged > 0 || def.stormWeak > 0 || def.ddntpSlow > 0)) ? 1.35 : 1;
      const comboScale = Math.max(0.55, 1 - atk.comboCount * 0.08);
      const pacingScale = 0.56; // Tuned via 10,000-match sim for ~18s tactical rounds

      const raw = spec.damage * pacingScale * comboScale * (atk.fighter.stats.atk / 100) * atk.atkMult * paradigmMult * synSuperMult * zoneMult * defZoneMult * evoMult * gfpMult * ddntpDmgMult * def.defMult * lnpDefMult * opAtkMult * opDefMult * stormMult * decoctAtkMult * aegisDefMult * foldDefMult * artMult * logicMult;
      const blocked = def.blocking && !isSuper;

      // Just Guard: Peer Review Parry (0 damage + 15 ATP + brief counter opening)
      if (blocked && def.blockJustTimer > 0) {
        def.blockJustTimer = 0;
        def.meter = Math.min(100, def.meter + 15);
        atk.hitstun = Math.max(atk.hitstun, 0.22);
        this.hitstop = 0.09;
        this.triggerShake(6, 0.14);
        global.BioAudio.play("clash");
        global.BioVfx.spawn("clash_ring", (atk.x + def.x) / 2, def.y - 165, { duration: 0.36 });
        this.spawnPopup(def.x, def.y - 230, "PEER PARRY! +15 ATP", "#d97706");
        this.mechToast = {
          customKey: "peerParry",
          customSubKey: "peerParrySub",
          color: "#d97706",
          timer: 1.8
        };
        return;
      }

      const dmg = Math.max(6, Math.round(blocked ? raw * 0.22 : raw));

      def.hp = Math.max(0, def.hp - dmg);
      def.hitFlash = 0.12;
      def.vx = atk.facing * (isSuper ? 390 : blocked ? 140 : 230);

      // Crisp floating damage popup
      this.spawnPopup(
        def.x + (Math.random() - 0.5) * 32,
        def.y - 210,
        blocked ? `BLOCK -${dmg}` : `-${dmg}${gfpMult > 1 ? " CRIT!" : ""}`,
        blocked ? "#64748b" : isSuper ? "#d97706" : gfpMult > 1 ? "#059669" : "#e11d48"
      );

      if (!blocked) {
        if (def.lnpShield <= 0 || isSuper || spec.damage >= 100) {
          def.hitstun = isSuper ? 0.44 : 0.24;
          def.action = "hit";
        }
        atk.comboCount++;
        atk.comboTimer = 1.6;
        if (atk.action === "light" || atk.action === "heavy" || atk.action === "special") {
          atk.cancelWindow = 0.28;
        }
        global.BioAudio.play(isSuper ? "super" : spec.damage >= 100 ? "heavy" : "light");
        this.hitstop = isSuper ? 0.12 : 0.055;
        this.triggerShake(isSuper ? 16 : 6, isSuper ? 0.3 : 0.12);
      } else {
        global.BioAudio.play("block");
        this.hitstop = 0.03;
      }

      if (!isSuper && spec.meterGain) {
        const lockMult = atk.ddntpSlow > 0 ? 0 : 1;
        const opAtpMult = atk.operonState === -1 ? 1.3 : 1;
        atk.meter = Math.min(100, atk.meter + spec.meterGain * atk.meterMult * lockMult * opAtpMult);
      }
      if (def.ddntpSlow <= 0) {
        def.meter = Math.min(100, def.meter + (blocked ? 5 : 9));
      }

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

      if (!blocked && (spec.damage >= 135 || isSuper)) {
        this.showMechanismToast(atk.fighter, spec);
      }
    }

    spawnPopup(x, y, text, color = "#0f172a") {
      this.popups.push({ x, y, text, color, timer: 0.78, maxTimer: 0.78 });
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

    // ===================== RENDERING (Luminous Clinical Lab) =====================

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
      } else if (this.screen === "QUIZ_BREAK") {
        this.renderQuizBreak(ctx);
      } else if (this.screen === "FIGHT" || this.screen === "ROUND_OVER" || this.screen === "MATCH_OVER") {
        this.renderBattleScene(ctx);
        if (this.superFreeze) this.renderSuperCutIn(ctx);
        if (this.screen === "ROUND_OVER") this.renderRoundOverOverlay(ctx);
        if (this.screen === "MATCH_OVER") this.renderMatchOverOverlay(ctx);
        if (this.paused) this.renderPausedOverlay(ctx);
      }

      ctx.restore();
    }

    drawCleanroomBackdrop(ctx) {
      const grad = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
      grad.addColorStop(0, "#ffffff");
      grad.addColorStop(1, "#eaf1f8");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      // Subtle sterile laboratory grid
      ctx.strokeStyle = "rgba(15, 23, 42, 0.04)";
      ctx.lineWidth = 1;
      for (let x = 0; x < CANVAS_W; x += 40) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, CANVAS_H);
        ctx.stroke();
      }
      for (let y = 0; y < CANVAS_H; y += 40) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(CANVAS_W, y);
        ctx.stroke();
      }

      // Minimalist rotating DNA double-helix silhouette & geometric cell rings
      ctx.save();
      ctx.globalAlpha = 0.14;
      ctx.strokeStyle = "#0d9488";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(CANVAS_W / 2, 310, 235, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = "#0284c7";
      ctx.lineWidth = 2;
      for (let x = 140; x <= CANVAS_W - 140; x += 28) {
        const y1 = 310 + Math.sin(x * 0.015 + this.timeSec * 0.7) * 58;
        const y2 = 310 - Math.sin(x * 0.015 + this.timeSec * 0.7) * 58;
        ctx.beginPath();
        ctx.moveTo(x, y1);
        ctx.lineTo(x, y2);
        ctx.stroke();
      }
      ctx.restore();
    }

    renderTitle(ctx) {
      this.drawCleanroomBackdrop(ctx);

      // Minimalist English-Only Title Screen
      ctx.textAlign = "center";
      ctx.fillStyle = "#0d9488";
      ctx.font = "700 13px 'JetBrains Mono', monospace";
      ctx.fillText("SYNTHETIC BIOLOGY & BIOMEDICAL ARENA", CANVAS_W / 2, 118);

      ctx.fillStyle = "#0f172a";
      ctx.font = "900 58px 'Orbitron', sans-serif";
      ctx.fillText("KING OF SCIENTISTS", CANVAS_W / 2, 180);

      // Subtle hairline divider
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(CANVAS_W / 2 - 180, 206);
      ctx.lineTo(CANVAS_W / 2 + 180, 206);
      ctx.stroke();

      // Clean frosted white mode buttons (6 modes including Training Lab)
      const cardW = 380;
      const cardH = 48;
      const startY = 224;
      MODES.forEach((m, idx) => {
        const x = CANVAS_W / 2 - cardW / 2;
        const y = startY + idx * 57;
        const hovered = this.isHover(x, y, cardW, cardH);
        if (hovered) this.modeIndex = idx;
        const active = idx === this.modeIndex;

        ctx.fillStyle = active ? "#ffffff" : "rgba(255, 255, 255, 0.86)";
        ctx.strokeStyle = active ? "#0284c7" : "#cbd5e1";
        ctx.lineWidth = active ? 2.5 : 1;
        ctx.beginPath();
        ctx.roundRect(x, y, cardW, cardH, 10);
        ctx.fill();
        ctx.stroke();

        ctx.textAlign = "left";
        ctx.fillStyle = active ? "#0284c7" : "#0f172a";
        ctx.font = "800 16px 'Noto Sans TC', 'Orbitron', sans-serif";
        ctx.fillText(this.i18n.t("mode_" + m.id), x + 20, y + 22);

        ctx.fillStyle = "#64748b";
        ctx.font = "500 11.5px 'Noto Sans TC', 'JetBrains Mono', monospace";
        ctx.fillText(this.i18n.t("modeSub_" + m.id), x + 20, y + 39);

        ctx.textAlign = "right";
        ctx.fillStyle = "#0d9488";
        ctx.font = "700 14px 'JetBrains Mono', monospace";
        if (active) ctx.fillText("➔", x + cardW - 18, y + 29);

        this.addHotspot(x, y, cardW, cardH, () => this.selectMode(idx));
      });

      // Story Route Clear Badges (if any)
      if (this.clearedBadges && this.clearedBadges.length > 0) {
        ctx.textAlign = "right";
        ctx.fillStyle = "#0d9488";
        ctx.font = "700 12px 'Noto Sans TC', 'JetBrains Mono', monospace";
        ctx.fillText(`${this.i18n.t("badgeClear")}: ${this.clearedBadges.map((b) => this.i18n.t("route_" + b)).join(" · ")}`, CANVAS_W - 28, 36);
      }

      // Bio-Codex CTA
      const bx = CANVAS_W / 2 - 160;
      const by = 582;
      const bHover = this.isHover(bx, by, 320, 44);
      ctx.fillStyle = bHover ? "#0f766e" : "#0d9488";
      ctx.beginPath();
      ctx.roundRect(bx, by, 320, 44, 22);
      ctx.fill();

      ctx.textAlign = "center";
      ctx.fillStyle = "#ffffff";
      ctx.font = "700 14.5px 'Noto Sans TC', 'Orbitron', sans-serif";
      ctx.fillText(this.i18n.t("titleCodexBtn"), CANVAS_W / 2, by + 27);
      this.addHotspot(bx, by, 320, 44, () => {
        global.BioAudio.play("confirm");
        global.BioEduHub.openCodex(null, "dossier");
      });
    }

    renderCharSelect(ctx) {
      this.drawCleanroomBackdrop(ctx);

      ctx.textAlign = "left";
      ctx.fillStyle = "#0f172a";
      ctx.font = "800 23px 'Noto Sans TC', 'Orbitron', sans-serif";
      const targetWho = this.pickTurn === "p1" ? this.i18n.t("selectP1") : this.i18n.t("selectP2");
      ctx.fillText(`${this.i18n.t("mode_" + this.mode.id)} · ${targetWho}`, 36, 46);

      // Story Route selector pills for Arcade mode
      if (this.mode.id === "arcade") {
        let rx = 500;
        ctx.fillStyle = "#475569";
        ctx.font = "700 12px 'Noto Sans TC', sans-serif";
        ctx.fillText(this.i18n.t("routeLabel"), rx, 44);
        rx += 120;
        for (const rKey of ["gene", "herbal", "optics", "random"]) {
          const active = this.arcadeRoute === rKey;
          const label = this.i18n.t("route_" + rKey) + (this.clearedBadges.includes(rKey) ? " ✓" : "");
          const rw = 148;
          ctx.fillStyle = active ? "#0d9488" : "#ffffff";
          ctx.strokeStyle = active ? "#0d9488" : "#cbd5e1";
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.roundRect(rx, 24, rw, 30, 8);
          ctx.fill();
          ctx.stroke();
          ctx.textAlign = "center";
          ctx.fillStyle = active ? "#ffffff" : "#0f172a";
          ctx.font = "700 11.5px 'Noto Sans TC', sans-serif";
          ctx.fillText(fitText(ctx, label, rw - 10), rx + rw / 2, 43);
          this.addHotspot(rx, 24, rw, 30, () => {
            this.arcadeRoute = rKey;
            global.BioAudio.play("ui");
          });
          rx += rw + 8;
        }
        ctx.textAlign = "left";
      }

      const filters = [
        { id: "all", label: `${this.i18n.t("allDisciplines")} (${this.reg.fighters.length})` },
        ...Object.values(this.reg.disciplines).map((d) => ({
          id: d.id,
          label: `${d.icon} ${this.i18n.t("discShort_" + d.id)}`
        }))
      ];
      let fx = 36;
      ctx.font = "700 12.5px 'Noto Sans TC', sans-serif";
      filters.forEach((flt) => {
        const fw = Math.max(88, Math.ceil(ctx.measureText(flt.label).width) + 28);
        const active = this.discFilter === flt.id;
        ctx.fillStyle = active ? "#0284c7" : "#ffffff";
        ctx.strokeStyle = active ? "#0284c7" : "#cbd5e1";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(fx, 66, fw, 32, 16);
        ctx.fill();
        ctx.stroke();

        ctx.textAlign = "center";
        ctx.fillStyle = active ? "#ffffff" : "#334155";
        ctx.fillText(flt.label, fx + fw / 2, 87);
        this.addHotspot(fx, 66, fw, 32, () => {
          global.BioAudio.play("ui");
          this.discFilter = flt.id;
          this.charPage = 0;
        });
        fx += fw + 8;
      });

      const fullList = this.reg.fighters.filter(
        (f) => this.discFilter === "all" || f.discipline === this.discFilter
      );
      const perPage = 12;
      const totalPages = Math.max(1, Math.ceil(fullList.length / perPage));
      this.charPage = clamp(this.charPage, 0, totalPages - 1);
      const list = fullList.slice(this.charPage * perPage, (this.charPage + 1) * perPage);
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

        ctx.fillStyle = hover ? "#f0fdfa" : "#ffffff";
        ctx.strokeStyle = inP1 ? "#0d9488" : inP2 ? "#e11d48" : hover ? "#0284c7" : "#cbd5e1";
        ctx.lineWidth = inP1 || inP2 || hover ? 2.5 : 1;
        ctx.beginPath();
        ctx.roundRect(x, y, cellW, cellH, 10);
        ctx.fill();
        ctx.stroke();

        global.BioSprites.drawPortrait(ctx, f, x + 8, y + 8, 86, 86);

        ctx.textAlign = "left";
        ctx.fillStyle = disc.color;
        ctx.font = "700 11px 'JetBrains Mono', monospace";
        ctx.fillText(`${disc.icon} ${f.year}`, x + 102, y + 24);

        ctx.fillStyle = "#0f172a";
        ctx.font = "800 13.5px 'Noto Sans TC', sans-serif";
        ctx.fillText(fitText(ctx, this.i18n.pick(f.name, f.enName), 82), x + 100, y + 48);

        ctx.fillStyle = "#64748b";
        ctx.font = "500 11px 'Noto Sans TC', sans-serif";
        ctx.fillText(fitText(ctx, this.i18n.pick(f.title, f.enTitle), 82), x + 100, y + 70);

        ctx.fillStyle = "#334155";
        ctx.font = "600 11.5px 'Noto Sans TC', sans-serif";
        ctx.fillText(fitText(ctx, this.i18n.pick(f.discovery, f.enDiscovery), 170), x + 10, y + 118);

        if (inP1 || inP2) {
          ctx.fillStyle = inP1 ? "#0d9488" : "#e11d48";
          ctx.font = "800 11px 'JetBrains Mono', monospace";
          ctx.fillText(inP1 ? `1P ${this.i18n.t("readyTag")}` : `2P ${this.i18n.t("readyTag")}`, x + 10, y + 138);
        }

        this.addHotspot(x, y, cellW, cellH, () => this.pickFighter(f));
      });

      // Right Dossier & Team Preview Panel
      const px = 856;
      const py = 116;
      const pw = 388;
      const ph = 468;
      ctx.fillStyle = "rgba(255, 255, 255, 0.96)";
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(px, py, pw, ph, 12);
      ctx.fill();
      ctx.stroke();

      if (hoveredFighter) {
        const d = this.reg.getDiscipline(hoveredFighter.discipline);
        global.BioSprites.drawPortrait(ctx, hoveredFighter, px + 18, py + 18, 112, 112);

        ctx.textAlign = "left";
        ctx.fillStyle = "#0f172a";
        ctx.font = "800 19px 'Noto Sans TC', sans-serif";
        ctx.fillText(fitText(ctx, this.i18n.pick(hoveredFighter.name, hoveredFighter.enName), 226), px + 144, py + 42);

        ctx.fillStyle = d.color;
        ctx.font = "700 12px 'Noto Sans TC', sans-serif";
        ctx.fillText(fitText(ctx, `${d.icon} ${this.i18n.t("discShort_" + d.id)} · ${hoveredFighter.year}`, 226), px + 144, py + 66);

        ctx.fillStyle = "#334155";
        ctx.font = "700 12.5px 'Noto Sans TC', sans-serif";
        ctx.fillText(fitText(ctx, this.i18n.pick(hoveredFighter.discovery, hoveredFighter.enDiscovery), 226), px + 144, py + 92);

        const sp2 = hoveredFighter.moves.special2;
        ctx.fillStyle = "#7c3aed";
        ctx.font = "700 12px 'Noto Sans TC', sans-serif";
        if (sp2) {
          ctx.fillText(fitText(ctx, `SP2: ${this.i18n.pick(sp2.name, sp2.enName)}`, 226), px + 144, py + 114);
          ctx.fillStyle = "#475569";
          ctx.font = "500 11px 'Noto Sans TC', sans-serif";
          const mechText = this.i18n.pick(sp2.mechanism, sp2.enMechanism).replace(/\*\*/g, "");
          const mLines = wrapText(ctx, mechText, pw - 36, 2);
          mLines.forEach((ln, li) => {
            ctx.fillText(ln, px + 18, py + 146 + li * 15);
          });
        }

        const cxBtn = px + 18;
        const cyBtn = py + 174;
        ctx.fillStyle = "#f0fdfa";
        ctx.strokeStyle = "#0d9488";
        ctx.beginPath();
        ctx.roundRect(cxBtn, cyBtn, pw - 36, 30, 8);
        ctx.fill();
        ctx.stroke();
        ctx.textAlign = "center";
        ctx.fillStyle = "#0d9488";
        ctx.font = "700 12.5px 'Noto Sans TC', sans-serif";
        ctx.fillText(this.i18n.t("viewDossier"), px + pw / 2, cyBtn + 20);
        this.addHotspot(cxBtn, cyBtn, pw - 36, 30, () => {
          global.BioAudio.play("ui");
          global.BioEduHub.openCodex(hoveredFighter.id, "dossier");
        });
      }

      ctx.textAlign = "left";
      ctx.fillStyle = "#0d9488";
      ctx.font = "800 13.5px 'Noto Sans TC', 'Orbitron', sans-serif";
      ctx.fillText(`${this.i18n.t("team1Label")} (${this.p1Team.length}/${this.mode.teamSize})`, px + 18, py + 216);
      this.drawTeamSlots(ctx, this.p1Team, this.mode.teamSize, px + 18, py + 226, "#0d9488");

      const p1Syns = this.reg.detectTeamSynergies(this.p1Team.map((f) => f.id));
      if (p1Syns.length > 0) {
        ctx.textAlign = "left";
        ctx.fillStyle = "#d97706";
        ctx.font = "700 12px 'Noto Sans TC', sans-serif";
        ctx.fillText(
          fitText(ctx, `${this.i18n.t("synergyActive")}: ${this.i18n.pick(p1Syns[0].name, p1Syns[0].enName)}`, pw - 36),
          px + 18,
          py + 298
        );
      }

      ctx.textAlign = "left";
      ctx.fillStyle = "#e11d48";
      ctx.font = "800 13.5px 'Noto Sans TC', 'Orbitron', sans-serif";
      ctx.fillText(`${this.i18n.t("team2Label")} (${this.p2Team.length}/${this.mode.teamSize})`, px + 18, py + 336);
      this.drawTeamSlots(ctx, this.p2Team, this.mode.teamSize, px + 18, py + 346, "#e11d48");

      const bx1 = px + 18;
      const by1 = py + 414;
      ctx.fillStyle = "#0284c7";
      ctx.beginPath();
      ctx.roundRect(bx1, by1, 170, 38, 8);
      ctx.fill();
      ctx.textAlign = "center";
      ctx.fillStyle = "#ffffff";
      ctx.font = "700 13.5px 'Noto Sans TC', sans-serif";
      ctx.fillText(this.i18n.t("randomFight"), bx1 + 85, by1 + 24);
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
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = "#e11d48";
      ctx.beginPath();
      ctx.roundRect(bx2, by1, 170, 38, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#e11d48";
      ctx.fillText(this.i18n.t("resetTeam"), bx2 + 85, by1 + 24);
      this.addHotspot(bx2, by1, 170, 38, () => {
        global.BioAudio.play("ui");
        this.p1Team = [];
        this.p2Team = [];
        this.pickTurn = "p1";
      });

      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = "#cbd5e1";
      ctx.beginPath();
      ctx.roundRect(36, 650, 150, 38, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#475569";
      ctx.font = "700 13.5px 'Noto Sans TC', sans-serif";
      ctx.fillText(this.i18n.t("backTitle"), 111, 674);
      this.addHotspot(36, 650, 150, 38, () => {
        global.BioAudio.play("ui");
        this.screen = "TITLE";
      });

      if (totalPages > 1) {
        const pyBtn = 650;
        const drawPageBtn = (bx, label, enabled, onClick) => {
          ctx.fillStyle = enabled ? "#ffffff" : "#f1f5f9";
          ctx.strokeStyle = enabled ? "#0284c7" : "#cbd5e1";
          ctx.beginPath();
          ctx.roundRect(bx, pyBtn, 44, 38, 8);
          ctx.fill();
          ctx.stroke();
          ctx.textAlign = "center";
          ctx.fillStyle = enabled ? "#0284c7" : "#94a3b8";
          ctx.font = "800 15px 'JetBrains Mono', monospace";
          ctx.fillText(label, bx + 22, pyBtn + 24);
          if (enabled) this.addHotspot(bx, pyBtn, 44, 38, onClick);
        };
        drawPageBtn(320, "◀", this.charPage > 0, () => {
          global.BioAudio.play("ui");
          this.charPage--;
        });
        ctx.textAlign = "center";
        ctx.fillStyle = "#475569";
        ctx.font = "700 13px 'JetBrains Mono', monospace";
        ctx.fillText(`${this.charPage + 1} / ${totalPages}`, 404, pyBtn + 24);
        drawPageBtn(444, "▶", this.charPage < totalPages - 1, () => {
          global.BioAudio.play("ui");
          this.charPage++;
        });
      }
    }

    drawTeamSlots(ctx, team, size, x, y, color) {
      ctx.save();
      for (let i = 0; i < size; i++) {
        const sx = x + i * 118;
        ctx.fillStyle = "#f8fafc";
        ctx.strokeStyle = team[i] ? color : "#cbd5e1";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(sx, y, 112, 52, 8);
        ctx.fill();
        ctx.stroke();

        if (team[i]) {
          global.BioSprites.drawPortrait(ctx, team[i], sx + 4, y + 4, 44, 44);
          ctx.textAlign = "left";
          ctx.fillStyle = "#0f172a";
          ctx.font = "700 11.5px 'Noto Sans TC', sans-serif";
          ctx.fillText(fitText(ctx, this.i18n.pick(team[i].name, team[i].enName), 56), sx + 52, y + 24);
          ctx.fillStyle = "#64748b";
          ctx.font = "500 10.5px 'JetBrains Mono', monospace";
          ctx.fillText(String(team[i].year), sx + 52, y + 41);
        } else {
          ctx.textAlign = "center";
          ctx.fillStyle = "#94a3b8";
          ctx.font = "600 12px 'Noto Sans TC', sans-serif";
          ctx.fillText(this.i18n.t("pendingTag"), sx + 56, y + 31);
        }
      }
      ctx.restore();
    }

    renderStageSelect(ctx) {
      this.drawCleanroomBackdrop(ctx);

      ctx.textAlign = "left";
      ctx.fillStyle = "#0f172a";
      ctx.font = "800 24px 'Noto Sans TC', 'Orbitron', sans-serif";
      ctx.fillText(this.i18n.t("stageSelect"), 40, 52);

      const cols = 4;
      const cardW = 285;
      const cardH = 152;
      const gap = 16;
      const startX = 40;
      const startY = 82;

      const sPerPage = 12;
      const sTotalPages = Math.max(1, Math.ceil(this.reg.stages.length / sPerPage));
      this.stagePage = clamp(this.stagePage, 0, sTotalPages - 1);
      const stageSlice = this.reg.stages.slice(this.stagePage * sPerPage, (this.stagePage + 1) * sPerPage);

      stageSlice.forEach((st, idx) => {
        const c = idx % cols;
        const r = Math.floor(idx / cols);
        const x = startX + c * (cardW + gap);
        const y = startY + r * (cardH + gap);
        const hover = this.isHover(x, y, cardW, cardH);
        const sel = this.selectedStageId === st.id;

        // Dark clinical slate backing so white text is 100% legible even while stage JPG loads
        const cardGrad = ctx.createLinearGradient(x, y, x, y + cardH);
        cardGrad.addColorStop(0, "#0f172a");
        cardGrad.addColorStop(1, "#1e293b");
        ctx.fillStyle = cardGrad;
        ctx.strokeStyle = sel ? "#0d9488" : hover ? "#0284c7" : "#cbd5e1";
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
          ctx.fillStyle = "rgba(15, 23, 42, 0.62)";
          ctx.fillRect(x, y, cardW, cardH);
          ctx.restore();
        }
        ctx.stroke();

        ctx.textAlign = "left";
        ctx.fillStyle = "#7dd3fc";
        ctx.font = "700 11.5px 'JetBrains Mono', 'Noto Sans TC', monospace";
        ctx.fillText(fitText(ctx, `${st.year} · ${this.i18n.t("discShort_" + st.discipline)}`, cardW - 28), x + 14, y + 26);

        ctx.fillStyle = "#ffffff";
        ctx.font = "800 15.5px 'Noto Sans TC', sans-serif";
        ctx.fillText(fitText(ctx, this.i18n.pick(st.name, st.enName), cardW - 28), x + 14, y + 52);

        const dTxt = this.i18n.pick(st.desc, st.enDesc);
        ctx.fillStyle = "#e2e8f0";
        ctx.font = "500 12px 'Noto Sans TC', sans-serif";
        const lines = wrapText(ctx, dTxt, cardW - 28, 3);
        lines.forEach((ln, li) => {
          ctx.fillText(ln, x + 14, y + 80 + li * 19);
        });

        this.addHotspot(x, y, cardW, cardH, () => {
          this.selectedStageId = st.id;
          this.beginMatch();
        });
      });

      if (sTotalPages > 1) {
        const pyBtn = 638;
        const drawStagePageBtn = (bx, label, enabled, onClick) => {
          ctx.fillStyle = enabled ? "#ffffff" : "#f1f5f9";
          ctx.strokeStyle = enabled ? "#0284c7" : "#cbd5e1";
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.roundRect(bx, pyBtn, 44, 40, 8);
          ctx.fill();
          ctx.stroke();
          ctx.textAlign = "center";
          ctx.fillStyle = enabled ? "#0284c7" : "#94a3b8";
          ctx.font = "800 15px 'JetBrains Mono', monospace";
          ctx.fillText(label, bx + 22, pyBtn + 25);
          if (enabled) this.addHotspot(bx, pyBtn, 44, 40, onClick);
        };
        drawStagePageBtn(40, "◀", this.stagePage > 0, () => {
          global.BioAudio.play("ui");
          this.stagePage--;
        });
        ctx.textAlign = "center";
        ctx.fillStyle = "#0f172a";
        ctx.font = "700 13.5px 'JetBrains Mono', monospace";
        ctx.fillText(`${this.stagePage + 1} / ${sTotalPages}`, 122, pyBtn + 25);
        drawStagePageBtn(160, "▶", this.stagePage < sTotalPages - 1, () => {
          global.BioAudio.play("ui");
          this.stagePage++;
        });
      }

      const rx = CANVAS_W - 260;
      const ry = 636;
      ctx.fillStyle = "#0d9488";
      ctx.beginPath();
      ctx.roundRect(rx, ry, 220, 44, 10);
      ctx.fill();
      ctx.textAlign = "center";
      ctx.fillStyle = "#ffffff";
      ctx.font = "800 14.5px 'Noto Sans TC', sans-serif";
      ctx.fillText(this.i18n.t("randomStage"), rx + 110, ry + 28);
      this.addHotspot(rx, ry, 220, 44, () => {
        const list = this.reg.stages;
        this.selectedStageId = list[Math.floor(Math.random() * list.length)].id;
        this.beginMatch();
      });
    }

    renderVsIntro(ctx) {
      this.drawCleanroomBackdrop(ctx);

      const stage = this.reg.getStage(this.selectedStageId);
      const f1 = this.p1Team[this.p1Idx] || this.reg.fighters[0];
      const f2 = this.p2Team[this.p2Idx] || this.reg.fighters[1];

      global.BioSprites.drawPortrait(ctx, f1, 130, 128, 256, 256);
      global.BioSprites.drawPortrait(ctx, f2, CANVAS_W - 386, 128, 256, 256, { flip: true });

      ctx.strokeStyle = "#0d9488";
      ctx.lineWidth = 4;
      ctx.strokeRect(130, 128, 256, 256);
      ctx.strokeStyle = "#0284c7";
      ctx.strokeRect(CANVAS_W - 386, 128, 256, 256);

      ctx.textAlign = "center";
      ctx.fillStyle = "#0f172a";
      ctx.font = "900 62px 'Orbitron', sans-serif";
      ctx.fillText("VS", CANVAS_W / 2, 272);

      ctx.font = "800 26px 'Noto Sans TC', sans-serif";
      ctx.fillText(this.i18n.pick(f1.name, f1.enName), 258, 426);
      ctx.fillText(this.i18n.pick(f2.name, f2.enName), CANVAS_W - 258, 426);

      ctx.fillStyle = "#0d9488";
      ctx.font = "600 14.5px 'Noto Sans TC', sans-serif";
      ctx.fillText(this.i18n.pick(f1.discovery, f1.enDiscovery), 258, 456);
      ctx.fillStyle = "#0284c7";
      ctx.fillText(this.i18n.pick(f2.discovery, f2.enDiscovery), CANVAS_W - 258, 456);

      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(130, 502, CANVAS_W - 260, 102, 12);
      ctx.fill();
      ctx.stroke();

      const quote = this.i18n.lang === "en" && f1.enRivals ? f1.enRivals.intro : f1.rivals.intro;
      ctx.fillStyle = "#0f172a";
      ctx.font = "700 17px 'Noto Sans TC', sans-serif";
      ctx.fillText(`“${quote}”`, CANVAS_W / 2, 545);
      ctx.fillStyle = "#64748b";
      ctx.font = "500 13.5px 'Noto Sans TC', sans-serif";
      ctx.fillText(`${this.i18n.pick(stage.name, stage.enName)} (${stage.year}) · ${this.i18n.t("vsClickHint")}`, CANVAS_W / 2, 582);
    }

    renderBattleScene(ctx) {
      const stage = this.reg.getStage(this.selectedStageId);
      const camX = ((this.p1.x + this.p2.x) / 2 - CANVAS_W / 2) * 0.35;

      ctx.save();
      if (this.shakeTimer > 0) {
        ctx.translate((Math.random() - 0.5) * this.shakeMag * 2, (Math.random() - 0.5) * this.shakeMag * 2);
      }

      global.BioStages.draw(ctx, stage, CANVAS_W, CANVAS_H, GROUND_Y, this.timeSec, camX);

      // Full-screen cinematic Super backdrop spectacle behind fighters
      global.BioVfx.drawBackdropSpectacles(ctx);

      // Mendel Punnett floor zones (perspective-projected raster VFX art)
      for (const z of this.zones) {
        ctx.save();
        ctx.translate(z.x, GROUND_Y + 4);
        ctx.scale(1, 0.24);
        global.BioVfx.drawSprite(ctx, "pea_punnett", 0, 0, z.radius * 2.1, this.timeSec * 0.8, 0.88, 1);
        ctx.restore();
        ctx.save();
        ctx.fillStyle = "#047857";
        ctx.font = "800 12px 'JetBrains Mono', monospace";
        ctx.textAlign = "center";
        ctx.fillText("ZONE +24% ATK", z.x, GROUND_Y + 34);
        ctx.restore();
      }

      // Franklin instant X-ray beam (raster VFX tiled along diffraction path)
      for (const b of this.xrayBeams) {
        const alpha = clamp(b.timer / 0.28, 0, 1);
        const steps = 6;
        for (let i = 0; i <= steps; i++) {
          const bx = b.x1 + ((b.x2 - b.x1) * i) / steps;
          global.BioVfx.drawSprite(ctx, "dna_xray", bx, b.y, 145, this.timeSec * 4 + i * 0.4, alpha * 0.92, 1);
        }
      }

      global.BioSprites.drawFighter(ctx, this.p1, GROUND_Y, this.timeSec);
      global.BioSprites.drawFighter(ctx, this.p2, GROUND_Y, this.timeSec);

      // Keasling brewing yeast fermentation orbs (raster VFX art)
      for (const orb of this.fermentOrbs) {
        const p = 1 - orb.timer / orb.maxTimer;
        const sz = 110 + p * 115;
        global.BioVfx.drawSprite(ctx, "directed_evo", orb.x, GROUND_Y - 82, sz, this.timeSec * 3.2, 0.92, 1);
        global.BioVfx.drawSprite(ctx, "herbal_artemisinin", orb.x, GROUND_Y - 82, sz * 0.78, -this.timeSec * 4.5, 0.78, 1);
      }

      // Venter Synthia hovering Bio-Drones (raster VFX art)
      for (const d of this.drones) {
        const dy = d.y + Math.sin(this.timeSec * 6) * 8;
        global.BioVfx.drawSprite(ctx, "syn_genome", d.x, dy, 108, this.timeSec * 2.8, 0.95, 1);
      }

      // Projectiles (rendered with each move's generated raster VFX art + motion trail)
      for (const p of this.projectiles) {
        const vfxId = (p.move && p.move.vfx) || "hitspark";
        const rot = this.timeSec * 7.5 * p.dir;
        global.BioVfx.drawSprite(ctx, vfxId, p.x - p.dir * 26, p.y, 82, rot - 0.5, 0.45, p.dir);
        global.BioVfx.drawSprite(ctx, vfxId, p.x, p.y, 128, rot, 0.98, p.dir);
      }

      global.BioVfx.draw(ctx);
      for (const pop of this.popups) {
        ctx.save();
        ctx.globalAlpha = clamp(pop.timer / pop.maxTimer, 0, 1);
        ctx.font = "900 19px 'Orbitron', 'Noto Sans TC', sans-serif";
        ctx.textAlign = "center";
        ctx.lineWidth = 4;
        ctx.strokeStyle = "#ffffff";
        ctx.strokeText(pop.text, pop.x, pop.y);
        ctx.fillStyle = pop.color;
        ctx.fillText(pop.text, pop.x, pop.y);
        ctx.restore();
      }
      ctx.restore();

      this.renderBattleHud(ctx);
    }

    renderSuperCutIn(ctx) {
      const sf = this.superFreeze;
      const bw = 760;
      const bx = CANVAS_W / 2 - bw / 2;
      const by = 220;
      ctx.save();
      ctx.fillStyle = "rgba(255, 255, 255, 0.96)";
      ctx.strokeStyle = sf.fighter.colors.primary;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(bx, by, bw, 150, 14);
      ctx.fill();
      ctx.stroke();

      global.BioSprites.drawPortrait(ctx, sf.fighter, bx + 18, by + 15, 120, 120);
      ctx.strokeStyle = sf.fighter.colors.primary;
      ctx.lineWidth = 2;
      ctx.strokeRect(bx + 18, by + 15, 120, 120);

      ctx.textAlign = "left";
      ctx.fillStyle = sf.fighter.colors.primary;
      ctx.font = "800 13px 'JetBrains Mono', monospace";
      ctx.fillText(this.i18n.t("eurekaSuper"), bx + 158, by + 44);

      ctx.fillStyle = "#0f172a";
      ctx.font = "900 26px 'Noto Sans TC', 'Orbitron', sans-serif";
      ctx.fillText(fitText(ctx, this.i18n.pick(sf.move.name, sf.move.enName), 580), bx + 158, by + 84);

      ctx.fillStyle = "#475569";
      ctx.font = "600 14px 'Noto Sans TC', sans-serif";
      ctx.fillText(fitText(ctx, this.i18n.pick(sf.move.mechanism, sf.move.enMechanism), 580), bx + 158, by + 116);
      ctx.restore();
    }

    renderBattleHud(ctx) {
      this.drawFighterHudSide(ctx, this.p1, true, this.p1Wins, this.p1Team, this.p1Idx);
      this.drawFighterHudSide(ctx, this.p2, false, this.p2Wins, this.p2Team, this.p2Idx);

      // Center Clinical Timer Pill
      ctx.fillStyle = "rgba(255, 255, 255, 0.94)";
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(CANVAS_W / 2 - 46, 16, 92, 64, 10);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = "center";
      ctx.fillStyle = this.mode.id === "training" ? "#0d9488" : this.roundTimer <= 15 ? "#e11d48" : "#0f172a";
      ctx.font = "900 32px 'Orbitron', monospace";
      ctx.fillText(this.mode.id === "training" ? "∞" : String(Math.ceil(this.roundTimer)).padStart(2, "0"), CANVAS_W / 2, 55);

      ctx.fillStyle = "#64748b";
      ctx.font = "700 10px 'Noto Sans TC', 'JetBrains Mono', monospace";
      const roundLabel = this.mode.id === "training"
        ? "TRAINING"
        : this.i18n.lang === "zh"
          ? `${this.i18n.t("roundPrefix")} ${this.roundNum} ${this.i18n.t("roundSuffix")}`
          : `${this.i18n.t("roundPrefix")} ${this.roundNum}`;
      ctx.fillText(roundLabel, CANVAS_W / 2, 72);

      // Eureka Buff / Boss HUD tags
      if (this.p1.eurekaActive) {
        ctx.textAlign = "left";
        ctx.fillStyle = "#d97706";
        ctx.font = "800 12px 'Noto Sans TC', sans-serif";
        ctx.fillText(this.i18n.t("eurekaBuffActive"), 24, 126);
      }
      if (this.p2.isBoss) {
        ctx.textAlign = "right";
        ctx.fillStyle = "#e11d48";
        ctx.font = "900 13px 'Orbitron', 'Noto Sans TC', sans-serif";
        ctx.fillText(this.i18n.t("finalBossTag"), CANVAS_W - 24, 126);
      }

      // Training Lab interactive toolbar
      if (this.mode.id === "training") {
        const pills = [
          {
            label: this.trainingDummy === "STAND" ? this.i18n.t("trainDummyStand") : this.trainingDummy === "GUARD" ? this.i18n.t("trainDummyGuard") : this.i18n.t("trainDummyCpu"),
            fn: () => {
              this.trainingDummy = this.trainingDummy === "STAND" ? "GUARD" : this.trainingDummy === "GUARD" ? "CPU" : "STAND";
            }
          },
          {
            label: this.trainingInfAtp ? this.i18n.t("trainAtpInf") : this.i18n.t("trainAtpNorm"),
            fn: () => { this.trainingInfAtp = !this.trainingInfAtp; }
          },
          {
            label: this.i18n.t("trainReset"),
            fn: () => {
              this.p1.x = 340; this.p2.x = 940; this.p1.hp = this.p1.maxHp; this.p2.hp = this.p2.maxHp;
              this.p1.sp2Cooldown = 0; this.p2.sp2Cooldown = 0;
            }
          },
          {
            label: this.i18n.t("homeBtn"),
            fn: () => { this.screen = "TITLE"; }
          }
        ];
        let tx = CANVAS_W / 2 - 266;
        pills.forEach((pl) => {
          const pw = 128;
          ctx.fillStyle = "rgba(255,255,255,0.92)";
          ctx.strokeStyle = "#0284c7";
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.roundRect(tx, 114, pw, 28, 7);
          ctx.fill();
          ctx.stroke();
          ctx.textAlign = "center";
          ctx.fillStyle = "#0f172a";
          ctx.font = "700 11.5px 'Noto Sans TC', sans-serif";
          ctx.fillText(pl.label, tx + pw / 2, 132);
          this.addHotspot(tx, 114, pw, 28, () => { global.BioAudio.play("ui"); pl.fn(); });
          tx += pw + 8;
        });
      }

      if (this.p1.comboCount >= 2) {
        ctx.textAlign = "left";
        ctx.fillStyle = "#0d9488";
        ctx.font = "900 25px 'Noto Sans TC', 'Orbitron', sans-serif";
        ctx.fillText(`${this.p1.comboCount} ${this.i18n.t("comboSuffix")}`, 30, 166);
      }
      if (this.p2.comboCount >= 2) {
        ctx.textAlign = "right";
        ctx.fillStyle = "#0284c7";
        ctx.font = "900 25px 'Noto Sans TC', 'Orbitron', sans-serif";
        ctx.fillText(`${this.p2.comboCount} ${this.i18n.t("comboSuffix")}`, CANVAS_W - 30, 166);
      }

      if (this.mechToast) {
        const tw = 680;
        const tx = clamp(CANVAS_W / 2 - tw / 2, 24, CANVAS_W - tw - 24);
        const toastTitle = this.mechToast.customKey
          ? this.i18n.t(this.mechToast.customKey)
          : `${this.i18n.pick(this.mechToast.fighter.name, this.mechToast.fighter.enName)} · ${this.i18n.pick(this.mechToast.spec.name, this.mechToast.spec.enName)}`;
        const toastDesc = this.mechToast.customSubKey
          ? this.i18n.t(this.mechToast.customSubKey)
          : this.i18n.pick(this.mechToast.spec.mechanism, this.mechToast.spec.enMechanism);

        ctx.fillStyle = "rgba(255, 255, 255, 0.95)";
        ctx.strokeStyle = this.mechToast.color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(tx, 646, tw, 58, 10);
        ctx.fill();
        ctx.stroke();

        ctx.textAlign = "center";
        ctx.fillStyle = this.mechToast.color;
        ctx.font = "800 13.5px 'Noto Sans TC', sans-serif";
        ctx.fillText(fitText(ctx, toastTitle, tw - 28), CANVAS_W / 2, 667);
        ctx.fillStyle = "#334155";
        ctx.font = "500 12.5px 'Noto Sans TC', sans-serif";
        ctx.fillText(fitText(ctx, toastDesc, tw - 28), CANVAS_W / 2, 689);
      }
    }

    drawFighterHudSide(ctx, st, isLeft, wins, team, activeIdx) {
      const f = st.fighter;
      const disc = this.reg.getDiscipline(f.discipline);
      const barW = 478;
      const barH = 26;
      const portSize = 68;
      const portX = isLeft ? 24 : CANVAS_W - 24 - portSize;
      const barX = isLeft ? 102 : CANVAS_W - 102 - barW;

      // Frosted white clinical backing behind HUD block
      ctx.fillStyle = "rgba(255, 255, 255, 0.88)";
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(isLeft ? 16 : CANVAS_W - 16 - 574, 12, 574, 96, 10);
      ctx.fill();
      ctx.stroke();

      global.BioSprites.drawPortrait(ctx, f, portX, 18, portSize, portSize, { flip: !isLeft });
      ctx.strokeStyle = disc.color;
      ctx.lineWidth = 2.5;
      ctx.strokeRect(portX, 18, portSize, portSize);

      // Cell Viability HP Bar
      ctx.fillStyle = "#e2e8f0";
      ctx.fillRect(barX, 24, barW, barH);
      const hpRatio = clamp(st.hp / st.maxHp, 0, 1);
      const fillW = barW * hpRatio;
      const hpColor = hpRatio > 0.45 ? "#0d9488" : hpRatio > 0.22 ? "#d97706" : "#e11d48";
      ctx.fillStyle = hpColor;
      if (isLeft) ctx.fillRect(barX, 24, fillW, barH);
      else ctx.fillRect(barX + barW - fillW, 24, fillW, barH);
      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(barX, 24, barW, barH);

      ctx.textAlign = isLeft ? "left" : "right";
      const nameX = isLeft ? barX : barX + barW;
      ctx.fillStyle = "#0f172a";
      ctx.font = "800 14.5px 'Noto Sans TC', sans-serif";
      const hudLine = `${this.i18n.pick(f.name, f.enName)} · ${this.i18n.pick(f.discovery, f.enDiscovery)}`;
      ctx.fillText(fitText(ctx, hudLine, 410), nameX, 68);

      // ATP / EUREKA Meter
      const mW = 310;
      const mH = 12;
      const mX = isLeft ? barX : barX + barW - mW;
      ctx.fillStyle = "#e2e8f0";
      ctx.fillRect(mX, 78, mW, mH);
      const mRatio = clamp(st.meter / 100, 0, 1);
      ctx.fillStyle = mRatio >= 1 ? "#d97706" : "#0284c7";
      if (isLeft) ctx.fillRect(mX, 78, mW * mRatio, mH);
      else ctx.fillRect(mX + mW * (1 - mRatio), 78, mW * mRatio, mH);
      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 1;
      ctx.strokeRect(mX, 78, mW, mH);

      ctx.fillStyle = mRatio >= 1 ? "#d97706" : "#475569";
      ctx.font = "700 11px 'JetBrains Mono', monospace";
      const mLabelX = isLeft ? mX + mW + 8 : mX - 8;
      ctx.textAlign = isLeft ? "left" : "right";
      ctx.fillText(mRatio >= 1 ? this.i18n.t("atpMax") : `ATP ${Math.floor(st.meter)}%`, mLabelX, 88);
      const sp2Txt = st.sp2Cooldown > 0 ? `SP2 ${st.sp2Cooldown.toFixed(1)}s` : "SP2 READY";
      ctx.fillStyle = st.sp2Cooldown > 0 ? "#94a3b8" : "#7c3aed";
      ctx.font = "700 10px 'JetBrains Mono', monospace";
      ctx.textAlign = isLeft ? "right" : "left";
      ctx.fillText(sp2Txt, isLeft ? barX + barW : barX, 99);

      if (this.mode.id === "3v3") {
        for (let i = 0; i < team.length; i++) {
          const rx = isLeft ? 24 + i * 24 : CANVAS_W - 24 - (i + 1) * 24 + 6;
          ctx.fillStyle = i < activeIdx ? "#cbd5e1" : i === activeIdx ? "#0d9488" : "#0284c7";
          ctx.beginPath();
          ctx.arc(rx + 8, 98, 6, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        for (let i = 0; i < 2; i++) {
          const wx = isLeft ? barX + barW - 14 - i * 20 : barX + 14 + i * 20;
          ctx.fillStyle = i < wins ? "#d97706" : "#cbd5e1";
          ctx.beginPath();
          ctx.arc(wx, 63, 6, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    renderRoundOverOverlay(ctx) {
      ctx.fillStyle = "rgba(255, 255, 255, 0.88)";
      ctx.fillRect(0, 260, CANVAS_W, 150);
      ctx.textAlign = "center";
      ctx.fillStyle = "#0f172a";
      ctx.font = "900 48px 'Orbitron', sans-serif";
      ctx.fillText(this.i18n.t("koTitle"), CANVAS_W / 2, 330);

      const winner = this.lastRoundWinner === "p1" ? this.p1.fighter : this.p2.fighter;
      ctx.fillStyle = "#0d9488";
      ctx.font = "700 20px 'Noto Sans TC', sans-serif";
      ctx.fillText(`${this.i18n.pick(winner.name, winner.enName)} ${this.i18n.t("roundWinSuffix")}`, CANVAS_W / 2, 376);
    }

    renderMatchOverOverlay(ctx) {
      ctx.fillStyle = "rgba(248, 250, 252, 0.94)";
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      const winFighter = this.matchWinner === "p1" ? this.p1.fighter : this.p2.fighter;
      const winLabel = this.matchWinner === "p1"
        ? this.i18n.t("p1Victory")
        : (this.p2.isCpu ? this.i18n.t("cpuVictory") : this.i18n.t("p2Victory"));

      ctx.textAlign = "center";
      ctx.fillStyle = this.matchWinner === "p1" ? "#0d9488" : "#e11d48";
      ctx.font = "900 42px 'Orbitron', sans-serif";
      ctx.fillText(winLabel, CANVAS_W / 2, 108);

      global.BioSprites.drawPortrait(ctx, winFighter, CANVAS_W / 2 - 86, 132, 172, 172);
      ctx.strokeStyle = "#0d9488";
      ctx.lineWidth = 3;
      ctx.strokeRect(CANVAS_W / 2 - 86, 132, 172, 172);

      ctx.fillStyle = "#0f172a";
      ctx.font = "800 23px 'Noto Sans TC', sans-serif";
      ctx.fillText(`${this.i18n.pick(winFighter.name, winFighter.enName)} · ${this.i18n.pick(winFighter.discovery, winFighter.enDiscovery)}`, CANVAS_W / 2, 342);

      const winQuote = this.i18n.lang === "en" && winFighter.enRivals ? winFighter.enRivals.win : winFighter.rivals.win;
      ctx.fillStyle = "#0284c7";
      ctx.font = "600 16px 'Noto Sans TC', sans-serif";
      ctx.fillText(`“${winQuote}”`, CANVAS_W / 2, 378);

      // Clinical / Synthetic Biology insight card
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(160, 404, CANVAS_W - 320, 122, 12);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#0d9488";
      ctx.font = "700 14px 'Noto Sans TC', sans-serif";
      ctx.fillText(this.i18n.t("postNote"), CANVAS_W / 2, 432);
      ctx.fillStyle = "#1e293b";
      ctx.font = "500 13.5px 'Noto Sans TC', sans-serif";
      const edu = this.i18n.lang === "en" && winFighter.eduEn ? winFighter.eduEn : winFighter.edu;
      const appText = edu.clinicalApp || edu.summary;
      const insightLines = wrapText(ctx, appText, CANVAS_W - 380, 3);
      insightLines.forEach((ln, li) => {
        ctx.fillText(ln, CANVAS_W / 2, 460 + li * 22);
      });

      const buttons = [];
      if (this.matchWinner === "p1" && this.mode.id === "arcade" && this.arcadeLevel + 1 < this.arcadeQueue.length) {
        buttons.push({
          label: `${this.i18n.t("nextStage")} (${this.arcadeLevel + 2}/${this.arcadeQueue.length})`,
          col: "#0d9488",
          fn: () => {
            this.openEurekaQuiz(() => {
              this.arcadeLevel++;
              this.p2Team = [this.arcadeQueue[this.arcadeLevel]];
              this.selectedStageId = this.p2Team[0].stageId;
              this.beginMatch();
            });
          }
        });
      } else if (this.matchWinner === "p1" && this.mode.id === "endless") {
        buttons.push({
          label: `${this.i18n.t("continueEndless")} (${this.i18n.t("streak")} ${this.endlessStreak + 1})`,
          col: "#0d9488",
          fn: () => {
            this.openEurekaQuiz(() => {
              this.endlessStreak++;
              const pool = this.reg.fighters.filter((f) => f.id !== this.p1Team[0].id);
              this.p2Team = [pool[Math.floor(Math.random() * pool.length)]];
              this.selectedStageId = this.p2Team[0].stageId;
              this.beginMatch();
            });
          }
        });
      }

      buttons.push({ label: this.i18n.t("rematch"), col: "#0284c7", fn: () => this.beginMatch() });
      buttons.push({
        label: this.i18n.t("openProfile"),
        col: "#0d9488",
        fn: () => global.BioEduHub.openCodex(winFighter.id, "dossier")
      });
      buttons.push({
        label: this.i18n.t("homeBtn"),
        col: "#64748b",
        fn: () => {
          this.screen = "TITLE";
        }
      });

      const bw = 210;
      const gap = 16;
      const totalW = buttons.length * bw + (buttons.length - 1) * gap;
      let bx = CANVAS_W / 2 - totalW / 2;
      buttons.forEach((b) => {
        ctx.fillStyle = "#ffffff";
        ctx.strokeStyle = b.col;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(bx, 566, bw, 48, 10);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = b.col;
        ctx.font = "700 14px 'Noto Sans TC', sans-serif";
        ctx.fillText(b.label, bx + bw / 2, 595);
        this.addHotspot(bx, 566, bw, 48, () => {
          global.BioAudio.play("confirm");
          b.fn();
        });
        bx += bw + gap;
      });
    }

    openEurekaQuiz(onProceed) {
      const pool = this.reg.quizzes || [];
      if (!pool.length) { onProceed(); return; }
      const foeId = this.p2 && this.p2.fighter ? this.p2.fighter.id : null;
      const related = pool.filter((q) => q.fighterId === foeId);
      const q = related.length ? related[Math.floor(Math.random() * related.length)] : pool[Math.floor(Math.random() * pool.length)];
      this.quizBreak = { q, chosen: -1, onProceed };
      this.screen = "QUIZ_BREAK";
    }

    renderQuizBreak(ctx) {
      this.drawCleanroomBackdrop(ctx);
      const qb = this.quizBreak;
      if (!qb) return;
      const q = qb.q;

      ctx.textAlign = "center";
      ctx.fillStyle = "#0d9488";
      ctx.font = "900 26px 'Noto Sans TC', 'Orbitron', sans-serif";
      ctx.fillText(this.i18n.t("eurekaChallenge"), CANVAS_W / 2, 82);
      ctx.fillStyle = "#475569";
      ctx.font = "600 14px 'Noto Sans TC', sans-serif";
      ctx.fillText(this.i18n.t("eurekaSub"), CANVAS_W / 2, 112);

      // Question Card
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(140, 140, CANVAS_W - 280, 110, 14);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#0f172a";
      ctx.font = "700 18px 'Noto Sans TC', sans-serif";
      const qText = this.i18n.pick(q.question, q.enQuestion);
      const qLines = wrapText(ctx, qText, CANVAS_W - 340, 3);
      qLines.forEach((ln, idx) => ctx.fillText(ln, CANVAS_W / 2, 182 + idx * 28));

      // 4 Options
      const opts = this.i18n.lang === "en" && q.enOptions ? q.enOptions : q.options;
      opts.forEach((opt, idx) => {
        const ox = 160;
        const oy = 274 + idx * 62;
        const ow = CANVAS_W - 320;
        const oh = 50;
        const answered = qb.chosen !== -1;
        let bg = "#ffffff";
        let bd = "#cbd5e1";
        if (answered) {
          if (idx === q.answerIndex) { bg = "#ecfdf5"; bd = "#059669"; }
          else if (idx === qb.chosen) { bg = "#fff1f2"; bd = "#e11d48"; }
        } else if (this.isHover(ox, oy, ow, oh)) {
          bg = "#f0f9ff"; bd = "#0284c7";
        }
        ctx.fillStyle = bg;
        ctx.strokeStyle = bd;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(ox, oy, ow, oh, 10);
        ctx.fill();
        ctx.stroke();

        ctx.textAlign = "left";
        ctx.fillStyle = "#0f172a";
        ctx.font = "600 14.5px 'Noto Sans TC', sans-serif";
        ctx.fillText(fitText(ctx, `${String.fromCharCode(65 + idx)}. ${opt}`, ow - 36), ox + 18, oy + 30);

        if (!answered) {
          this.addHotspot(ox, oy, ow, oh, () => {
            qb.chosen = idx;
            if (idx === q.answerIndex) {
              this.nextEurekaBuff = true;
              global.BioAudio.play("you_win");
            } else {
              this.nextEurekaBuff = false;
              global.BioAudio.play("block");
            }
          });
        }
      });

      // Explanation & Continue / Skip CTA
      if (qb.chosen !== -1) {
        const exp = this.i18n.pick(q.explanation, q.enExplanation);
        ctx.textAlign = "center";
        ctx.fillStyle = qb.chosen === q.answerIndex ? "#059669" : "#e11d48";
        ctx.font = "700 14px 'Noto Sans TC', sans-serif";
        const expLines = wrapText(ctx, exp, CANVAS_W - 320, 2);
        expLines.forEach((ln, li) => ctx.fillText(ln, CANVAS_W / 2, 548 + li * 22));
      }

      const btnW = 320;
      const btnX = CANVAS_W / 2 - btnW / 2;
      const btnY = 612;
      const btnLabel = qb.chosen === -1
        ? this.i18n.t("eurekaSkip")
        : qb.chosen === q.answerIndex
          ? this.i18n.t("eurekaContinue")
          : this.i18n.t("eurekaContinuePlain");
      ctx.fillStyle = qb.chosen === q.answerIndex ? "#0d9488" : "#0284c7";
      ctx.beginPath();
      ctx.roundRect(btnX, btnY, btnW, 48, 12);
      ctx.fill();
      ctx.textAlign = "center";
      ctx.fillStyle = "#ffffff";
      ctx.font = "800 15px 'Noto Sans TC', sans-serif";
      ctx.fillText(btnLabel, CANVAS_W / 2, btnY + 30);
      this.addHotspot(btnX, btnY, btnW, 48, () => {
        global.BioAudio.play("confirm");
        const fn = qb.onProceed;
        this.quizBreak = null;
        fn();
      });
    }

    renderPausedOverlay(ctx) {
      ctx.fillStyle = "rgba(255, 255, 255, 0.84)";
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
      ctx.textAlign = "center";
      ctx.fillStyle = "#0f172a";
      ctx.font = "900 40px 'Orbitron', sans-serif";
      ctx.fillText(this.i18n.t("paused"), CANVAS_W / 2, 340);
      ctx.fillStyle = "#475569";
      ctx.font = "600 17px 'Noto Sans TC', sans-serif";
      ctx.fillText(this.i18n.t("pausedSub"), CANVAS_W / 2, 386);
    }
  }

  window.addEventListener("DOMContentLoaded", () => {
    global.BioEngine = new BioFightingEngine();
  });
})(typeof window !== "undefined" ? window : globalThis);
