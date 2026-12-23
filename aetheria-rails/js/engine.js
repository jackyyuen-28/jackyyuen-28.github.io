/* Aetheria Rails - Core Engine, Asset Preloader, Audio & Save State */
window.ASSETS = {
  portraits: {},
  sprites: {},
  props: {},
  circles: {},
  tiles: {},
  backgrounds: {},
  relics: {},
  quipu: {},
  chess: {}
};

window.GAME_STATE = {
  lang: "zh",
  scene: "title", // title, overworld, arpg, chess, interior, ending
  currentRegionId: "r1",
  activeHeroIndex: 0,
  party: {},
  relics: [],
  completedQuests: [],
  completedDebates: [],
  unlockedKnots: ["doubt", "occam", "symmetry", "stoic"],
  equippedKnots: ["doubt", "occam"],
  upgradedModules: [],
  compass: { emp: 0, util: 0, stoic: 0 }, // -100..100
  trainPos: { x: 0.20, y: 0.72 },
  bgmMuted: false,
  theseusTriggered: false
};

window.Engine = {
  canvas: null,
  ctx: null,
  audioMain: null,
  audioBoss: null,
  currentBgm: null,
  loopId: null,
  lastTime: 0,

  initParty() {
    window.GAME_DATA.PARTY.forEach((h) => {
      window.GAME_STATE.party[h.id] = {
        hp: h.maxHp,
        maxHp: h.maxHp,
        mp: h.maxMp,
        maxMp: h.maxMp
      };
    });
  },

  preloadAll() {
    const paths = window.GAME_DATA.ASSET_PATHS;
    Object.keys(window.ASSETS).forEach((cat) => {
      const group = paths[cat];
      if (!group) return;
      Object.entries(group).forEach(([key, src]) => {
        const img = new Image();
        img.src = src;
        window.ASSETS[cat][key] = img;
      });
    });

    this.audioMain = new Audio(paths.audio.main);
    this.audioMain.loop = true;
    this.audioMain.volume = 0.35;

    this.audioBoss = new Audio(paths.audio.boss);
    this.audioBoss.loop = true;
    this.audioBoss.volume = 0.4;
  },

  playBgm(kind) {
    if (window.GAME_STATE.bgmMuted) return;
    const target = kind === "boss" ? this.audioBoss : this.audioMain;
    const other = kind === "boss" ? this.audioMain : this.audioBoss;
    if (this.currentBgm === target && !target.paused) return;
    if (other) {
      other.pause();
      other.currentTime = 0;
    }
    this.currentBgm = target;
    if (target) {
      target.play().catch(() => {});
    }
  },

  toggleMute() {
    window.GAME_STATE.bgmMuted = !window.GAME_STATE.bgmMuted;
    if (window.GAME_STATE.bgmMuted) {
      if (this.audioMain) this.audioMain.pause();
      if (this.audioBoss) this.audioBoss.pause();
    } else {
      const kind = (window.GAME_STATE.scene === "arpg" || window.GAME_STATE.scene === "chess") ? "boss" : "main";
      this.playBgm(kind);
    }
    this.updateHUD();
  },

  t(key) {
    const dict = window.GAME_DATA.I18N[window.GAME_STATE.lang] || window.GAME_DATA.I18N.zh;
    return dict[key] || key;
  },

  bi(obj) {
    if (!obj) return "";
    if (typeof obj === "string") return obj;
    return obj[window.GAME_STATE.lang] || obj.zh || obj.en || "";
  },

  shiftCompass(delta) {
    if (!delta) return;
    const c = window.GAME_STATE.compass;
    c.emp = Math.max(-100, Math.min(100, c.emp + (delta.emp || 0)));
    c.util = Math.max(-100, Math.min(100, c.util + (delta.util || 0)));
    c.stoic = Math.max(-100, Math.min(100, c.stoic + (delta.stoic || 0)));
    this.save();
    this.updateHUD();
  },

  grantRelic(relicId) {
    if (!relicId) return;
    if (!window.GAME_STATE.relics.includes(relicId)) {
      window.GAME_STATE.relics.push(relicId);
      this.save();
      this.updateHUD();
    }
  },

  save() {
    try {
      localStorage.setItem("aetheria_rails_save_v1", JSON.stringify(window.GAME_STATE));
    } catch (e) {}
  },

  load() {
    try {
      const raw = localStorage.getItem("aetheria_rails_save_v1");
      if (!raw) return false;
      const parsed = JSON.parse(raw);
      Object.assign(window.GAME_STATE, parsed);
      return true;
    } catch (e) {
      return false;
    }
  },

  hasSave() {
    try {
      return !!localStorage.getItem("aetheria_rails_save_v1");
    } catch (e) {
      return false;
    }
  },

  getRegion(id) {
    return window.GAME_DATA.REGIONS.find((r) => r.id === id) || window.GAME_DATA.REGIONS[0];
  },

  getActiveHero() {
    return window.GAME_DATA.PARTY[window.GAME_STATE.activeHeroIndex] || window.GAME_DATA.PARTY[0];
  },

  drawSpriteCell(ctx, img, col, row, x, y, w, h, flipX) {
    if (!img || !img.complete || img.naturalWidth === 0) {
      ctx.fillStyle = "#C8A252";
      ctx.fillRect(x - w / 2, y - h / 2, w, h);
      return;
    }
    const cw = img.naturalWidth / 2;
    const ch = img.naturalHeight / 2;
    ctx.save();
    ctx.translate(x, y);
    if (flipX) ctx.scale(-1, 1);
    ctx.drawImage(img, col * cw, row * ch, cw, ch, -w / 2, -h / 2, w, h);
    ctx.restore();
  },

  setScene(scene) {
    window.GAME_STATE.scene = scene;
    const titleEl = document.getElementById("title-screen");
    const hudEl = document.getElementById("hud");
    const stageEl = document.getElementById("game-canvas");
    const modalEl = document.getElementById("modal-overlay");
    if (modalEl) modalEl.classList.add("hidden");

    if (scene === "title") {
      titleEl.classList.remove("hidden");
      hudEl.classList.add("hidden");
      stageEl.classList.add("hidden");
      this.playBgm("main");
    } else {
      titleEl.classList.add("hidden");
      hudEl.classList.remove("hidden");
      stageEl.classList.remove("hidden");
      if (scene === "arpg" || scene === "chess") {
        this.playBgm("boss");
      } else {
        this.playBgm("main");
      }
    }

    if (scene === "arpg") window.ARPGMode.enter(window.GAME_STATE.currentRegionId);
    if (scene === "chess") window.ChessMode.enter(window.GAME_STATE.currentRegionId);
    if (scene === "overworld") window.Overworld.enter();

    this.updateHUD();
  },

  toggleLang() {
    window.GAME_STATE.lang = window.GAME_STATE.lang === "zh" ? "en" : "zh";
    this.save();
    this.updateHUD();
  },

  updateHUD() {
    const hero = this.getActiveHero();
    const state = window.GAME_STATE.party[hero.id] || { hp: hero.maxHp, maxHp: hero.maxHp, mp: hero.maxMp, maxMp: hero.maxMp };

    const portrait = document.getElementById("hud-portrait");
    if (portrait) portrait.src = window.GAME_DATA.ASSET_PATHS.portraits[hero.id];
    const hName = document.getElementById("hud-hero-name");
    if (hName) hName.textContent = this.bi(hero.name);
    const hpBar = document.getElementById("hud-hp-fill");
    if (hpBar) hpBar.style.width = `${Math.max(0, (state.hp / state.maxHp) * 100)}%`;
    const mpBar = document.getElementById("hud-mp-fill");
    if (mpBar) mpBar.style.width = `${Math.max(0, (state.mp / state.maxMp) * 100)}%`;

    const relicBox = document.getElementById("hud-relics");
    if (relicBox) {
      relicBox.innerHTML = "";
      ["prism_of_truth", "occams_edge", "carnot_core", "astral_quipu"].forEach((rid) => {
        const slot = document.createElement("div");
        const owned = window.GAME_STATE.relics.includes(rid);
        slot.className = "relic-slot" + (owned ? " owned" : "");
        slot.title = this.bi(window.GAME_DATA.RELICS[rid].name);
        const img = document.createElement("img");
        img.src = window.GAME_DATA.ASSET_PATHS.relics[rid];
        slot.appendChild(img);
        relicBox.appendChild(slot);
      });
    }

    const setText = (id, text) => {
      const el = document.getElementById(id);
      if (el) el.textContent = text;
    };
    setText("title-zh", window.GAME_DATA.I18N.zh.gameTitle);
    setText("title-en", window.GAME_DATA.I18N.en.gameSubtitle);
    setText("btn-start", this.t("startJourney"));
    setText("btn-continue", this.t("continueJourney"));
    setText("btn-overworld", this.t("overworld"));
    setText("btn-train", this.t("enterTrain"));
    setText("btn-diplomacy", this.t("diplomacy"));
    setText("btn-compass", this.t("compass"));
    setText("btn-mute", window.GAME_STATE.bgmMuted ? this.t("bgmOff") : this.t("bgmOn"));
    setText("btn-lang", window.GAME_STATE.lang === "zh" ? "繁 / EN" : "EN / 繁");
    setText("hud-controls", this.t("controlsHint"));

    const contBtn = document.getElementById("btn-continue");
    if (contBtn) contBtn.style.display = this.hasSave() ? "inline-flex" : "none";

    const c = window.GAME_STATE.compass;
    setText("hud-compass-mini", `E:${c.emp} U:${c.util} S:${c.stoic}`);
  },

  showModal(html) {
    const overlay = document.getElementById("modal-overlay");
    const body = document.getElementById("modal-body");
    body.innerHTML = html;
    overlay.classList.remove("hidden");
  },

  closeModal() {
    document.getElementById("modal-overlay").classList.add("hidden");
  },

  showToast(msg) {
    const toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.remove("hidden");
    clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => toast.classList.add("hidden"), 2600);
  },

  openCompassModal() {
    const c = window.GAME_STATE.compass;
    this.showModal(`
      <h2>${this.t("compass")}</h2>
      <div class="compass-row"><span>${this.t("empAxis")}</span><strong>${c.emp}</strong></div>
      <div class="bar-track"><div class="bar-fill gold" style="width:${(c.emp + 100) / 2}%"></div></div>
      <div class="compass-row"><span>${this.t("utilAxis")}</span><strong>${c.util}</strong></div>
      <div class="bar-track"><div class="bar-fill gold" style="width:${(c.util + 100) / 2}%"></div></div>
      <div class="compass-row"><span>${this.t("stoicAxis")}</span><strong>${c.stoic}</strong></div>
      <div class="bar-track"><div class="bar-fill gold" style="width:${(c.stoic + 100) / 2}%"></div></div>
      <div class="modal-actions"><button class="btn" onclick="Engine.closeModal()">${this.t("close")}</button></div>
    `);
  },

  openDiplomacyModal() {
    const cards = window.GAME_DATA.RIVALS.map((r) => `
      <div class="rival-card">
        <img src="${window.GAME_DATA.ASSET_PATHS.portraits[r.portrait]}" alt="${this.bi(r.name)}"/>
        <div>
          <h3>${this.bi(r.name)} <small>${this.bi(r.title)}</small></h3>
          <p>${this.bi(r.line)}</p>
          <button class="btn small" onclick="Engine.treatyWith('${r.id}')">${window.GAME_STATE.lang === "zh" ? "締結哲學條約" : "Sign Treaty"}</button>
        </div>
      </div>
    `).join("");
    this.showModal(`
      <h2>${this.t("diplomacy")}</h2>
      <div class="rival-list">${cards}</div>
      <div class="modal-actions"><button class="btn" onclick="Engine.closeModal()">${this.t("close")}</button></div>
    `);
  },

  treatyWith(rivalId) {
    const r = window.GAME_DATA.RIVALS.find((x) => x.id === rivalId);
    if (!r) return;
    this.shiftCompass(r.delta);
    this.showToast(`${this.bi(r.name)} — ${this.t("save")}`);
    this.closeModal();
  },

  startLoop() {
    this.lastTime = performance.now();
    const tick = (now) => {
      const dt = Math.min(0.05, (now - this.lastTime) / 1000);
      this.lastTime = now;
      if (this.ctx) {
        if (window.GAME_STATE.scene === "overworld") window.Overworld.updateAndDraw(this.ctx, dt, this.canvas.width, this.canvas.height);
        else if (window.GAME_STATE.scene === "arpg") window.ARPGMode.updateAndDraw(this.ctx, dt, this.canvas.width, this.canvas.height);
        else if (window.GAME_STATE.scene === "chess") window.ChessMode.draw(this.ctx, this.canvas.width, this.canvas.height);
      }
      this.loopId = requestAnimationFrame(tick);
    };
    this.loopId = requestAnimationFrame(tick);
  },

  boot() {
    this.canvas = document.getElementById("game-canvas");
    this.ctx = this.canvas.getContext("2d");
    this.initParty();
    this.preloadAll();
    this.updateHUD();
    this.startLoop();

    window.addEventListener("keydown", (e) => {
      if (window.GAME_STATE.scene === "arpg") window.ARPGMode.onKeyDown(e);
      if (window.GAME_STATE.scene === "overworld") window.Overworld.onKeyDown(e);
    });
    window.addEventListener("keyup", (e) => {
      if (window.GAME_STATE.scene === "arpg") window.ARPGMode.onKeyUp(e);
    });
    this.canvas.addEventListener("click", (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width;
      const ny = (e.clientY - rect.top) / rect.height;
      if (window.GAME_STATE.scene === "overworld") window.Overworld.onClick(nx, ny);
      if (window.GAME_STATE.scene === "chess") window.ChessMode.onClick(nx, ny, this.canvas.width, this.canvas.height);
      if (window.GAME_STATE.scene === "arpg") window.ARPGMode.triggerAttack();
    });
  }
};

window.addEventListener("DOMContentLoaded", () => window.Engine.boot());
