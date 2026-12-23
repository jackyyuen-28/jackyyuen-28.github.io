/* Aetheria Rails — Rail-Bound World Map, Story Choices, Train Interior & Endings */
window.GameApp = {
  lang: "zh",
  audioMain: null,
  audioBoss: null,
  currentBgm: null,
  muted: false,
  mapRaf: null,
  trainAnim: null,
  steam: [],
  rivalT: 0,
  storyIdx: 0,
  activeChapter: null,
  state: {
    unlockedChapter: 1,
    completedChapters: [],
    currentChapterNum: 1,
    party: ["noa", "heinrich"],
    relics: [],
    quipu: [],
    equippedQuipu: null,
    upgradedModules: [],
    compass: { emp: 0, util: 0, stoic: 0 },
    battleBuff: { atk: 0, hp: 0 }
  },

  bi(obj) {
    if (!obj) return "";
    if (typeof obj === "string") return obj;
    return obj[this.lang] || obj.zh || obj.en || "";
  },

  boot() {
    this.audioMain = new Audio(window.RPG_DATA.ASSETS.audio.main);
    this.audioMain.loop = true;
    this.audioMain.volume = 0.35;
    this.audioBoss = new Audio(window.RPG_DATA.ASSETS.audio.boss);
    this.audioBoss.loop = true;
    this.audioBoss.volume = 0.4;

    document.getElementById("battle-canvas").addEventListener("click", (e) => window.TacticalBattle.onCanvasClick(e));
    this.updateChrome();
    this.showScreen("title-screen");
  },

  save() {
    try {
      localStorage.setItem("aetheria_tactical_save_v2", JSON.stringify(this.state));
    } catch (e) {}
  },

  hasSave() {
    try {
      return !!localStorage.getItem("aetheria_tactical_save_v2");
    } catch (e) { return false; }
  },

  newGame() {
    this.state = {
      unlockedChapter: 1,
      completedChapters: [],
      currentChapterNum: 1,
      party: ["noa", "heinrich"],
      relics: [],
      quipu: [],
      equippedQuipu: null,
      upgradedModules: [],
      compass: { emp: 0, util: 0, stoic: 0 },
      battleBuff: { atk: 0, hp: 0 }
    };
    this.save();
    this.playBgm("main");
    this.openChapterStory(1);
  },

  continueGame() {
    try {
      const raw = localStorage.getItem("aetheria_tactical_save_v2");
      if (raw) this.state = JSON.parse(raw);
    } catch (e) {}
    this.playBgm("main");
    this.openWorldMap();
  },

  playBgm(kind) {
    if (this.muted) return;
    const t = kind === "boss" ? this.audioBoss : this.audioMain;
    const o = kind === "boss" ? this.audioMain : this.audioBoss;
    if (this.currentBgm === t && !t.paused) return;
    if (o) { o.pause(); o.currentTime = 0; }
    this.currentBgm = t;
    if (t) t.play().catch(() => {});
  },

  toggleMute() {
    this.muted = !this.muted;
    if (this.muted) {
      if (this.audioMain) this.audioMain.pause();
      if (this.audioBoss) this.audioBoss.pause();
    } else {
      const inBattle = !document.getElementById("battle-screen").classList.contains("hidden");
      this.playBgm(inBattle ? "boss" : "main");
    }
    this.updateChrome();
  },

  toggleLang() {
    this.lang = this.lang === "zh" ? "en" : "zh";
    this.updateChrome();
    if (!document.getElementById("world-screen").classList.contains("hidden")) this.renderStationPins();
    if (!document.getElementById("battle-screen").classList.contains("hidden")) window.TacticalBattle.renderActionBar();
  },

  showScreen(id) {
    ["title-screen", "world-screen", "story-screen", "battle-screen", "ending-screen"].forEach((s) => {
      document.getElementById(s).classList.toggle("hidden", s !== id);
    });
    const hud = document.getElementById("top-hud");
    hud.classList.toggle("hidden", id === "title-screen" || id === "ending-screen");
    if (id !== "world-screen" && this.mapRaf) { cancelAnimationFrame(this.mapRaf); this.mapRaf = null; }
    if (id !== "battle-screen") window.TacticalBattle.stop();
    this.updateChrome();
  },

  toast(msg) {
    const el = document.getElementById("toast");
    el.textContent = msg;
    el.classList.remove("hidden");
    clearTimeout(this._tt);
    this._tt = setTimeout(() => el.classList.add("hidden"), 2800);
  },

  updateChrome() {
    const zh = this.lang === "zh";
    const set = (id, t) => { const e = document.getElementById(id); if (e) e.textContent = t; };
    set("btn-new", zh ? "開始旅程" : "New Journey");
    set("btn-cont", zh ? "繼續旅程" : "Continue");
    set("btn-hud-map", zh ? "世界鐵道圖" : "World Map");
    set("btn-hud-train", zh ? "進入魔導車廂" : "Train Interior");
    set("btn-hud-mute", this.muted ? (zh ? "音樂: 關" : "BGM: OFF") : (zh ? "音樂: 開" : "BGM: ON"));
    set("btn-hud-lang", zh ? "繁 / EN" : "EN / 繁");

    const cont = document.getElementById("btn-cont");
    if (cont) cont.style.display = this.hasSave() ? "inline-flex" : "none";

    const nextCh = window.RPG_DATA.CHAPTERS.find((c) => c.num === this.state.unlockedChapter) || window.RPG_DATA.CHAPTERS[4];
    set("hud-objective", zh ? `目標：${this.bi(nextCh.short)}` : `Objective: ${this.bi(nextCh.short)}`);

    const c = this.state.compass;
    set("hud-compass", `E:${c.emp}  U:${c.util}  S:${c.stoic}`);

    const roster = document.getElementById("hud-party");
    if (roster) {
      roster.innerHTML = this.state.party.map((id) =>
        `<img class="hud-mini-face" src="${window.RPG_DATA.ASSETS.portraits[id]}" title="${this.bi(window.RPG_DATA.HEROES[id].name)}"/>`
      ).join("");
    }
  },

  /* ================= RAIL-BOUND WORLD MAP ================= */
  openWorldMap() {
    this.showScreen("world-screen");
    this.playBgm("main");
    this.renderStationPins();
    if (!this.mapRaf) this.loopWorldMap();
  },

  getTrackControl(a, b) {
    const mx = (a.x + b.x) / 2;
    const my = (a.y + b.y) / 2;
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    return { x: mx - dy * 0.16, y: my + dx * 0.16 };
  },

  evalQuad(p0, cp, p1, t) {
    const u = 1 - t;
    return {
      x: u * u * p0.x + 2 * u * t * cp.x + t * t * p1.x,
      y: u * u * p0.y + 2 * u * t * cp.y + t * t * p1.y
    };
  },

  renderStationPins() {
    const layer = document.getElementById("station-pins");
    const zh = this.lang === "zh";
    layer.innerHTML = window.RPG_DATA.CHAPTERS.map((ch) => {
      const unlocked = ch.num <= this.state.unlockedChapter;
      const done = this.state.completedChapters.includes(ch.num);
      const isObj = ch.num === this.state.unlockedChapter && !done;
      const cls = `station-pin ${unlocked ? "unlocked" : "locked"} ${isObj ? "objective" : ""} ${done ? "done" : ""}`;
      return `
        <button class="${cls}" style="left:${ch.x}%; top:${ch.y}%;" ${unlocked ? `onclick="GameApp.travelToChapter(${ch.num})"` : "disabled"}>
          <span class="pin-dot">${done ? "✓" : (unlocked ? ch.num : "🔒")}</span>
          <span class="pin-label">${this.bi(ch.short)}</span>
          ${isObj ? `<span class="pin-cta">${zh ? "乘車前往" : "Travel Here"}</span>` : ""}
        </button>
      `;
    }).join("");
  },

  travelToChapter(targetNum) {
    if (this.trainAnim) return;
    const fromNum = this.state.currentChapterNum;
    if (fromNum === targetNum) {
      this.openChapterStory(targetNum);
      return;
    }
    const fromCh = window.RPG_DATA.CHAPTERS.find((c) => c.num === fromNum) || window.RPG_DATA.CHAPTERS[0];
    const toCh = window.RPG_DATA.CHAPTERS.find((c) => c.num === targetNum);
    this.trainAnim = { from: fromCh, to: toCh, cp: this.getTrackControl(fromCh, toCh), t: 0 };
  },

  loopWorldMap() {
    const canvas = document.getElementById("world-canvas");
    const ctx = canvas.getContext("2d");
    const W = canvas.width;
    const H = canvas.height;
    const mapImg = new Image();
    mapImg.src = window.RPG_DATA.ASSETS.backgrounds.world_map_parchment;
    const trainImg = new Image();
    trainImg.src = window.RPG_DATA.ASSETS.sprites.train_overworld;
    const rivalImg = new Image();
    rivalImg.src = window.RPG_DATA.ASSETS.sprites.rival_trains;

    const frame = () => {
      if (document.getElementById("world-screen").classList.contains("hidden")) { this.mapRaf = null; return; }
      ctx.clearRect(0, 0, W, H);
      if (mapImg.complete && mapImg.naturalWidth > 0) ctx.drawImage(mapImg, 0, 0, W, H);

      // Draw curved brass-and-timber sequential railway tracks
      const chs = window.RPG_DATA.CHAPTERS;
      for (let i = 0; i < chs.length - 1; i++) {
        const a = chs[i], b = chs[i + 1];
        const cp = this.getTrackControl(a, b);
        ctx.save();
        ctx.strokeStyle = "#3a2e25";
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.moveTo(a.x / 100 * W, a.y / 100 * H);
        ctx.quadraticCurveTo(cp.x / 100 * W, cp.y / 100 * H, b.x / 100 * W, b.y / 100 * H);
        ctx.stroke();

        ctx.strokeStyle = "#c8a252";
        ctx.lineWidth = 3;
        ctx.setLineDash([12, 8]);
        ctx.stroke();
        ctx.restore();
      }

      // Rival AI train patrolling Ch.2 <-> Ch.3 curve
      this.rivalT += 0.004;
      const rt = (Math.sin(this.rivalT) + 1) / 2;
      const rPos = this.evalQuad(chs[1], this.getTrackControl(chs[1], chs[2]), chs[2], rt);
      if (rivalImg.complete && rivalImg.naturalWidth > 0) {
        const cw = rivalImg.naturalWidth / 2, chh = rivalImg.naturalHeight / 2;
        ctx.drawImage(rivalImg, 0, 0, cw, chh, rPos.x / 100 * W - 26, rPos.y / 100 * H - 26, 52, 52);
      }

      // Player train strictly locked onto station or spline
      let px, py, flip = false;
      if (this.trainAnim) {
        this.trainAnim.t += 0.015;
        const t = Math.min(1, this.trainAnim.t);
        const cur = this.evalQuad(this.trainAnim.from, this.trainAnim.cp, this.trainAnim.to, t);
        const nxt = this.evalQuad(this.trainAnim.from, this.trainAnim.cp, this.trainAnim.to, Math.min(1, t + 0.02));
        px = cur.x / 100 * W;
        py = cur.y / 100 * H;
        flip = nxt.x < cur.x;
        this.steam.push({ x: px, y: py - 14, r: 5, a: 0.7 });

        if (t >= 1) {
          const dest = this.trainAnim.to.num;
          this.state.currentChapterNum = dest;
          this.trainAnim = null;
          this.save();
          this.openChapterStory(dest);
        }
      } else {
        const curCh = chs.find((c) => c.num === this.state.currentChapterNum) || chs[0];
        px = curCh.x / 100 * W;
        py = curCh.y / 100 * H;
      }

      // Steam particles
      this.steam = this.steam.filter((s) => {
        s.y -= 0.7; s.r += 0.18; s.a -= 0.02;
        if (s.a <= 0) return false;
        ctx.fillStyle = `rgba(255, 248, 232, ${s.a})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
        return true;
      });

      if (trainImg.complete && trainImg.naturalWidth > 0) {
        const cw = trainImg.naturalWidth / 2, chh = trainImg.naturalHeight / 2;
        ctx.save();
        ctx.translate(px, py - 8);
        if (flip) ctx.scale(-1, 1);
        ctx.drawImage(trainImg, 0, 0, cw, chh, -34, -34, 68, 68);
        ctx.restore();
      }

      this.mapRaf = requestAnimationFrame(frame);
    };
    this.mapRaf = requestAnimationFrame(frame);
  },

  /* ================= 100% WORKING DOM STORY & PHILOSOPHY CHOICES ================= */
  openChapterStory(num) {
    this.activeChapter = window.RPG_DATA.CHAPTERS.find((c) => c.num === num) || window.RPG_DATA.CHAPTERS[0];
    this.storyIdx = 0;
    this.showScreen("story-screen");
    this.playBgm("main");
    this.renderStoryLine();
  },

  renderStoryLine() {
    const ch = this.activeChapter;
    const screen = document.getElementById("story-screen");
    screen.style.backgroundImage = `url('${window.RPG_DATA.ASSETS.backgrounds[ch.bg]}')`;
    const box = document.getElementById("story-box");
    const zh = this.lang === "zh";

    if (this.storyIdx < ch.intro.length) {
      const line = ch.intro[this.storyIdx];
      const spName = this.getSpeakerName(line.speaker);
      box.innerHTML = `
        <div class="story-row">
          <img class="story-portrait" src="${window.RPG_DATA.ASSETS.portraits[line.speaker]}" alt="${spName}"/>
          <div class="story-text">
            <div class="story-chapter">${this.bi(ch.title)}</div>
            <h3>${spName}</h3>
            <p>${this.bi(line.text)}</p>
            <div class="story-actions">
              <button class="btn gold" onclick="GameApp.storyIdx++; GameApp.renderStoryLine();">${zh ? "下一句 Next" : "Next"}</button>
            </div>
          </div>
        </div>
      `;
    } else {
      // Philosophy Dilemma Choices
      const choicesHtml = ch.dilemma.choices.map((c, idx) =>
        `<button class="btn choice" onclick="GameApp.pickDilemma(${idx})">${this.bi(c.label)}</button>`
      ).join("");
      box.innerHTML = `
        <div class="story-row">
          <img class="story-portrait" src="${window.RPG_DATA.ASSETS.portraits[ch.mentor]}" alt="${ch.mentor}"/>
          <div class="story-text">
            <div class="story-chapter">${this.bi(ch.title)}</div>
            <h3>${this.bi(ch.dilemma.prompt)}</h3>
            <div class="choice-list">${choicesHtml}</div>
          </div>
        </div>
      `;
    }
  },

  pickDilemma(idx) {
    const ch = this.activeChapter;
    const c = ch.dilemma.choices[idx];
    if (!c) return;
    this.state.compass.emp += c.delta.emp || 0;
    this.state.compass.util += c.delta.util || 0;
    this.state.compass.stoic += c.delta.stoic || 0;
    this.state.battleBuff = c.buff || { atk: 0, hp: 0 };
    this.save();
    this.updateChrome();
    this.toast(this.bi(c.toast));

    const zh = this.lang === "zh";
    const spName = this.getSpeakerName(c.reply.speaker);
    document.getElementById("story-box").innerHTML = `
      <div class="story-row">
        <img class="story-portrait" src="${window.RPG_DATA.ASSETS.portraits[c.reply.speaker]}" alt="${spName}"/>
        <div class="story-text">
          <div class="story-chapter">${this.bi(ch.title)}</div>
          <h3>${spName}</h3>
          <p>${this.bi(c.reply.text)}</p>
          <div class="story-actions">
            <button class="btn gold large" onclick="GameApp.launchBattle()">${zh ? "進入回合制戰棋關卡" : "Enter Tactical Battle"}</button>
          </div>
        </div>
      </div>
    `;
  },

  getSpeakerName(id) {
    if (window.RPG_DATA.HEROES[id]) return this.bi(window.RPG_DATA.HEROES[id].name);
    const map = {
      npc_ananda: { zh: "阿難陀", en: "Ananda" },
      npc_ratu: { zh: "拉圖", en: "Ratu" },
      npc_amadou: { zh: "阿瑪杜", en: "Amadou" },
      npc_anne: { zh: "安妮", en: "Anne" },
      npc_old_sisyphus: { zh: "老卡繆", en: "Old Sisyphus" },
      rival_bentham: { zh: "維克多・邊沁", en: "Viktor Bentham" },
      rival_isolde: { zh: "伊索德", en: "Isolde" },
      rival_gongshu: { zh: "公輸墨大師", en: "Master Gongshu" }
    };
    return map[id] ? this.bi(map[id]) : id;
  },

  /* ================= BATTLE LAUNCH & REWARDS ================= */
  launchBattle() {
    this.showScreen("battle-screen");
    this.playBgm("boss");
    window.TacticalBattle.start(this.activeChapter);
  },

  onBattleVictory(ch) {
    if (!this.state.completedChapters.includes(ch.num)) this.state.completedChapters.push(ch.num);
    if (ch.num >= this.state.unlockedChapter && ch.num < 5) this.state.unlockedChapter = ch.num + 1;
    if (ch.rewardRelic && !this.state.relics.includes(ch.rewardRelic)) this.state.relics.push(ch.rewardRelic);
    if (ch.rewardQuipu && !this.state.quipu.includes(ch.rewardQuipu)) {
      this.state.quipu.push(ch.rewardQuipu);
      if (!this.state.equippedQuipu) this.state.equippedQuipu = ch.rewardQuipu;
    }
    if (ch.recruit && !this.state.party.includes(ch.recruit)) this.state.party.push(ch.recruit);
    this.save();

    if (ch.isFinal) {
      this.showEnding();
      return;
    }

    const zh = this.lang === "zh";
    const rewardHtml = `
      <h2>${zh ? "戰棋勝利！" : "Victory!"}</h2>
      <div class="reward-list">
        ${ch.rewardRelic ? `<div class="reward-chip"><img src="${window.RPG_DATA.ASSETS.relics[ch.rewardRelic]}"/><span>${this.bi(window.RPG_DATA.RELICS[ch.rewardRelic].name)}</span></div>` : ""}
        ${ch.rewardQuipu ? `<div class="reward-chip"><img src="${window.RPG_DATA.ASSETS.quipu[ch.rewardQuipu]}"/><span>${this.bi(window.RPG_DATA.QUIPU[ch.rewardQuipu].name)}</span></div>` : ""}
        ${ch.recruit ? `<div class="reward-chip"><img class="round" src="${window.RPG_DATA.ASSETS.portraits[ch.recruit]}"/><span>${this.bi(window.RPG_DATA.HEROES[ch.recruit].name)} ${zh ? "加入隊伍！" : "joined!"}</span></div>` : ""}
      </div>
      <div class="modal-actions">
        <button class="btn gold" onclick="GameApp.closeModal(); GameApp.openWorldMap();">${zh ? "返回世界鐵道圖" : "Return to World Map"}</button>
      </div>
    `;
    this.openModal(rewardHtml);
  },

  onBattleDefeat() {
    const zh = this.lang === "zh";
    this.openModal(`
      <h2>${zh ? "暫時撤退" : "Retreated"}</h2>
      <p>${zh ? "整頓隊形後再挑戰一次吧！" : "Regroup and try again!"}</p>
      <div class="modal-actions">
        <button class="btn gold" onclick="GameApp.closeModal(); GameApp.launchBattle();">${zh ? "重新挑戰" : "Retry Battle"}</button>
        <button class="btn" onclick="GameApp.closeModal(); GameApp.openWorldMap();">${zh ? "返回地圖" : "World Map"}</button>
      </div>
    `);
  },

  /* ================= TRAIN INTERIOR ================= */
  openTrainInterior(tabId) {
    const tab = tabId || "obs_library";
    const ev = window.RPG_DATA.SALON_EVENTS.find((x) => x.id === tab) || window.RPG_DATA.SALON_EVENTS[0];
    const zh = this.lang === "zh";
    let body = "";

    if (ev.type === "quipu") {
      const owned = this.state.quipu;
      const cards = owned.length
        ? owned.map((id) => {
            const q = window.RPG_DATA.QUIPU[id];
            const eq = this.state.equippedQuipu === id;
            return `<button class="knot-card ${eq ? "active" : ""}" onclick="GameApp.equipQuipu('${id}')">
              <img src="${window.RPG_DATA.ASSETS.quipu[id]}"/>
              <div><strong>${this.bi(q.name)}</strong><small>${this.bi(q.desc)}</small></div>
            </button>`;
          }).join("")
        : `<p>${zh ? "完成第 1 章後即可獲得奇普繩結。" : "Clear Chapter 1 to unlock Quipu Knots."}</p>`;
      body = `<div class="knot-grid">${cards}</div>`;
    } else if (ev.type === "debate") {
      body = `
        <div class="story-row">
          <img class="story-portrait" src="${window.RPG_DATA.ASSETS.portraits[ev.speaker]}"/>
          <div>
            <p>${this.bi(ev.text)}</p>
            <div class="choice-list">
              ${ev.choices.map((c, idx) => `<button class="btn choice" onclick="GameApp.pickSalonDebate(${idx})">${this.bi(c.label)}</button>`).join("")}
            </div>
          </div>
        </div>
      `;
    } else {
      body = `<div class="mod-grid">${ev.modules.map((m) => {
        const upg = this.state.upgradedModules.includes(m.id);
        return `<div class="mod-card ${upg ? "upg" : ""}">
          <strong>${this.bi(m.name)}</strong>
          <small>${this.bi(m.desc)}</small>
          ${upg ? `<span>✓</span>` : `<button class="btn small gold" onclick="GameApp.upgradeMod('${m.id}')">${zh ? "替換零件" : "Upgrade"}</button>`}
        </div>`;
      }).join("")}</div>`;
    }

    this.openModal(`
      <div class="interior-banner" style="background-image:url('${window.RPG_DATA.ASSETS.backgrounds[ev.bg]}')">
        <div class="interior-scrim">
          <h2>${zh ? "魔導列車內部車廂" : "Train Interior"}</h2>
          <div class="tab-bar">
            ${window.RPG_DATA.SALON_EVENTS.map((x) => `<button class="btn small ${x.id === tab ? "gold" : ""}" onclick="GameApp.openTrainInterior('${x.id}')">${this.bi(x.tabName)}</button>`).join("")}
          </div>
        </div>
      </div>
      ${body}
      <div class="modal-actions"><button class="btn" onclick="GameApp.closeModal()">${zh ? "關閉" : "Close"}</button></div>
    `);
  },

  equipQuipu(id) {
    this.state.equippedQuipu = id;
    this.save();
    this.toast(`${this.bi(window.RPG_DATA.QUIPU[id].name)} ✓`);
    this.openTrainInterior("obs_library");
  },

  pickSalonDebate(idx) {
    const ev = window.RPG_DATA.SALON_EVENTS.find((x) => x.id === "sahelian_salon");
    const c = ev.choices[idx];
    this.state.compass.emp += c.delta.emp || 0;
    this.state.compass.util += c.delta.util || 0;
    this.state.compass.stoic += c.delta.stoic || 0;
    this.save();
    this.updateChrome();
    this.toast(this.bi(c.label));
  },

  upgradeMod(id) {
    if (!this.state.upgradedModules.includes(id)) {
      this.state.upgradedModules.push(id);
      this.save();
    }
    if (this.state.upgradedModules.length >= 3) {
      this.toast(this.lang === "zh" ? "忒修斯之船悖論觸發：替換 3 項零件後，它仍是原本的星軌號嗎？" : "Ship of Theseus: With 3+ parts replaced, is it still Aetheria?");
    }
    this.openTrainInterior("engine_room");
  },

  /* ================= 3 TRUE ENDINGS ================= */
  showEnding() {
    const c = this.state.compass;
    let key = "sisyphus";
    if (c.emp >= Math.abs(c.util) && c.emp >= Math.abs(c.stoic)) key = "empiricism";
    else if (Math.abs(c.util) >= Math.abs(c.stoic)) key = "symbiosis";

    const end = window.RPG_DATA.ENDINGS[key];
    const scr = document.getElementById("ending-screen");
    scr.style.backgroundImage = `url('${window.RPG_DATA.ASSETS.backgrounds[end.bg]}')`;
    document.getElementById("ending-title").textContent = this.bi(end.title);
    document.getElementById("ending-text").textContent = this.bi(end.text);
    this.showScreen("ending-screen");
    this.playBgm("main");
  },

  openModal(html) {
    document.getElementById("modal-body").innerHTML = html;
    document.getElementById("modal-overlay").classList.remove("hidden");
  },

  closeModal() {
    document.getElementById("modal-overlay").classList.add("hidden");
  }
};

window.addEventListener("DOMContentLoaded", () => window.GameApp.boot());
