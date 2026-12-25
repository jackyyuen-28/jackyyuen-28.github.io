// ============================================================================
// THE PLASMID RACE — Complete Remastered Game Engine
// ============================================================================

// --- WEB AUDIO SYNTHESIZER ---
class BioAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }
  init() {
    if (this.muted) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === "suspended") this.ctx.resume();
    return this.ctx;
  }
  playTone(freqStart, freqEnd, duration, type = "triangle", gainVal = 0.08, delay = 0) {
    const ctx = this.init();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);
    }
    g.gain.setValueAtTime(gainVal, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }
  playLigate() {
    this.playTone(392, 587, 0.14, "triangle", 0.09, 0);
    this.playTone(587, 784, 0.18, "sine", 0.08, 0.08);
  }
  playCut() {
    this.playTone(680, 110, 0.24, "sawtooth", 0.08, 0);
    this.playTone(420, 90, 0.18, "square", 0.04, 0.05);
  }
  playShield() {
    this.playTone(523, 659, 0.12, "sine", 0.09, 0);
    this.playTone(659, 1046, 0.25, "triangle", 0.09, 0.09);
  }
  playWin() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      this.playTone(f, f, 0.28, "triangle", 0.09, i * 0.09);
    });
  }
  playFail() {
    this.playTone(300, 180, 0.22, "sawtooth", 0.07, 0);
    this.playTone(220, 130, 0.3, "sawtooth", 0.07, 0.18);
  }
}
const sfx = new BioAudio();

// --- GAME CONFIG & STATE ---
const CONFIG = {
  totalPlayers: 3,
  playstyle: "dual", // "dual" (官方雙動平衡) | "single" (官方單動精準)
  targetScore: 300,
  quickSetup: true,
  mentorMode: true,
  selectedScientistId: "doudna",
  aiSpeed: 2, // 1 = 1x, 2 = 2x, 0 = instant
  lang: "both" // "both" | "zh" | "en"
};

let state = {
  round: 1,
  starterIndex: 0,
  currentTurnIndex: 0,
  players: [], // index 0 = Human, 1..n-1 = AIs
  deck: [],
  discardPile: [],
  freeBuildLeft: 0,
  mainActionLeft: 0,
  singleActionLeft: 0,
  roundEnded: false,
  selectedHandIndex: null,
  pendingLigaseContext: null,
  mulliganUsed: false,
  turnCountInRound: 0,
  assayTimers: [],
  assayFinalizeFn: null,
  aiTimer: null
};

function getMaxHand(p) {
  return p && p.scientist && p.scientist.id === "miller" ? 8 : 7;
}

function aiDelay(ms) {
  if (CONFIG.aiSpeed === 0) return 60;
  if (CONFIG.aiSpeed === 2) return Math.round(ms * 0.48);
  return ms;
}

function sciBadgeHTML(sc, sizeCls = "w-7 h-7 text-[11px]") {
  const grad = sc.grad || "from-cyan-500 to-blue-600";
  const mono = sc.monogram || sc.name.slice(0, 2).toUpperCase();
  if (sc.portrait) {
    return `<span class="sci-badge bg-gradient-to-br ${grad} ${sizeCls}" title="${sc.name_zh} (${sc.name})"><img src="${sc.portrait}" alt="${sc.name}" /></span>`;
  }
  return `<span class="sci-badge bg-gradient-to-br ${grad} ${sizeCls}">${mono}</span>`;
}

function getCardPipsHTML(card, isGuardianActive = false) {
  if (!card) return "";
  const siteShort = (s) => s === "EcoRI" ? "E" : (s === "BamHI" ? "B" : "H");
  const pills = [];
  if (card.type === "vector") {
    pills.push(`<span class="pip-pill pip-site">${card.sites.map(siteShort).join("·")}</span>`);
    pills.push(`<span class="pip-pill">≤${card.limit}k</span>`);
    pills.push(`<span class="pip-pill pip-pts">${card.score}p</span>`);
  } else if (card.type === "gene") {
    const isProk = card.req === "Prokaryotic";
    pills.push(`<span class="pip-pill ${isProk ? "pip-prok" : "pip-euk"}">${isProk ? "P" : "E"}</span>`);
    pills.push(`<span class="pip-pill">${card.size}k</span>`);
    if (isGuardianActive) {
      pills.push(`<span class="pip-pill pip-shield">🛡</span>`);
    } else {
      pills.push(`<span class="pip-pill pip-site">${card.sites.map(siteShort).join("·")}</span>`);
    }
    pills.push(`<span class="pip-pill pip-pts">${card.score}p</span>`);
  } else if (card.type === "promoter" || card.type === "terminator") {
    const isProk = card.req === "Prokaryotic";
    pills.push(`<span class="pip-pill ${isProk ? "pip-prok" : "pip-euk"}">${isProk ? "PROK" : "EUK"}</span>`);
    pills.push(`<span class="pip-pill pip-pts">${card.score}p</span>`);
  } else if (card.type === "enzyme") {
    pills.push(`<span class="pip-pill pip-site">${card.site}</span>`);
    pills.push(`<span class="pip-pill pip-pts">${card.score}p</span>`);
  } else if (card.type === "ligase") {
    pills.push(`<span class="pip-pill pip-shield">🛡 FREE</span>`);
  } else if (card.type === "cas9") {
    pills.push(`<span class="pip-pill" style="border-color:#fb7185;color:#fecdd3;">Cas9</span>`);
  } else if (card.type === "cas12a") {
    pills.push(`<span class="pip-pill" style="border-color:#f43f5e;color:#ffe4e6;">×2 CUT</span>`);
  }
  return `<div class="card-pip-strip">${pills.join("")}</div>`;
}

// --- INITIALIZATION ---
window.onload = () => {
  renderSetupScientists();
  setPlayerCount(3);
  setPlaystyle("dual");
  setTargetScore(300);
  renderWiki("all");
};

function renderSetupScientists() {
  const grid = document.getElementById("setup-scientists-grid");
  grid.innerHTML = "";
  SCIENTIST_POOL.forEach(sc => {
    const selected = sc.id === CONFIG.selectedScientistId;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.onclick = () => {
      CONFIG.selectedScientistId = sc.id;
      renderSetupScientists();
    };
    btn.className = `p-2.5 rounded-xl border text-left transition-all flex items-center gap-2.5 ${
      selected
        ? "bg-cyan-500/15 border-cyan-400 shadow-[0_0_16px_rgba(34,211,238,0.25)]"
        : "bg-slate-950/70 border-slate-800 hover:border-slate-600"
    }`;
    btn.innerHTML = `
      ${sciBadgeHTML(sc, "w-9 h-9 text-xs")}
      <div class="min-w-0">
        <div class="text-xs font-extrabold text-white truncate">${sc.name_zh}</div>
        <div class="text-[10px] text-slate-400 truncate">${sc.title_zh}</div>
      </div>
    `;
    grid.appendChild(btn);
  });
  const active = SCIENTIST_POOL.find(s => s.id === CONFIG.selectedScientistId) || SCIENTIST_POOL[0];
  document.getElementById("selected-scientist-bio").innerHTML = `
    <span class="font-bold text-amber-300">★ 專屬技能：</span>${active.passive_zh}
    <span class="block text-slate-400 mt-0.5">${active.passive_en}</span>
  `;
}

function setPlayerCount(num) {
  CONFIG.totalPlayers = num;
  [2, 3, 4].forEach(n => {
    const btn = document.getElementById(`btn-players-${n}`);
    btn.className = n === num
      ? "py-2 rounded-xl text-xs font-extrabold border transition-all bg-emerald-500 border-emerald-400 text-slate-950 shadow-md shadow-emerald-500/20"
      : "py-2 rounded-xl text-xs font-extrabold border transition-all bg-slate-900 border-slate-700 text-slate-300 hover:border-cyan-500";
  });
}

function setPlaystyle(mode) {
  CONFIG.playstyle = mode;
  ["dual", "single"].forEach(m => {
    const btn = document.getElementById(`btn-mode-${m}`);
    btn.className = m === mode
      ? "py-2 px-2.5 rounded-xl text-xs font-extrabold border transition-all text-left bg-cyan-500 border-cyan-400 text-slate-950 shadow-md shadow-cyan-500/20"
      : "py-2 px-2.5 rounded-xl text-xs font-extrabold border transition-all text-left bg-slate-900 border-slate-700 text-slate-300 hover:border-cyan-500";
  });
}

function setTargetScore(pts) {
  CONFIG.targetScore = pts;
  [150, 300, 500].forEach(p => {
    const btn = document.getElementById(`btn-goal-${p}`);
    btn.className = p === pts
      ? "py-2 rounded-xl text-xs font-extrabold border transition-all bg-amber-400 border-amber-300 text-slate-950 shadow-md shadow-amber-500/20"
      : "py-2 rounded-xl text-xs font-extrabold border transition-all bg-slate-900 border-slate-700 text-slate-300 hover:border-amber-400";
  });
}

// --- TOURNAMENT & ROUND START ---
function startTournament() {
  CONFIG.quickSetup = document.getElementById("opt-quick-setup").checked;
  CONFIG.mentorMode = document.getElementById("opt-mentor-mode").checked;

  document.getElementById("setup-screen").classList.add("hidden");
  document.getElementById("header-target-score").innerText = CONFIG.targetScore;
  document.getElementById("board-target-score").innerText = CONFIG.targetScore;
  document.getElementById("mode-badge").innerText = CONFIG.playstyle === "dual" ? "⚡ 雙動平衡" : "🎯 單動精準";
  updateMentorToggleBtn();

  // Build player roster (Human first, then shuffled AI scientists)
  const chosen = SCIENTIST_POOL.find(s => s.id === CONFIG.selectedScientistId) || SCIENTIST_POOL[0];
  const others = shuffle([...SCIENTIST_POOL.filter(s => s.id !== chosen.id)]);

  state.players = [
    createPlayerObj(chosen, true, 0),
    ...others.slice(0, CONFIG.totalPlayers - 1).map((sc, idx) => createPlayerObj(sc, false, idx + 1))
  ];

  state.round = 1;
  state.starterIndex = 0;

  // Build AI panels container
  buildOpponentContainers();

  const human = state.players[0];
  document.getElementById("human-scientist-name").innerText = human.scientist.name_zh;
  const hBadge = document.getElementById("human-scientist-badge");
  if (hBadge) {
    hBadge.className = `sci-badge bg-gradient-to-br ${human.scientist.grad} w-9 h-9 text-[11px]`;
    hBadge.innerHTML = human.scientist.portrait
      ? `<img src="${human.scientist.portrait}" alt="${human.scientist.name}" />`
      : human.scientist.monogram;
  }

  initBenchDropZones();
  clearLogFeed();
  logFeed(`🧬 聯賽啟動！目標 ${CONFIG.targetScore} 分`, `text-cyan-300 font-bold`, `🧬 Tournament started! Goal: ${CONFIG.targetScore} pts`);
  startRound();
}

function createPlayerObj(scientist, isHuman, index) {
  return {
    index,
    isHuman,
    scientist,
    score: 0,
    hand: [],
    passivesUsed: { crisprDraw: false, crickSwap: false, franklinPeek: false },
    bench: { vector: null, enzyme: null, promoter: null, gene: null, terminator: null, geneSealed: false, geneGuardian: false }
  };
}

function buildOpponentContainers() {
  const container = document.getElementById("opponents-panels-container");
  container.innerHTML = "";
  state.players.slice(1).forEach(ai => {
    const div = document.createElement("div");
    div.id = `ai-panel-${ai.index}`;
    div.className = "bg-slate-950/75 border border-slate-800 rounded-2xl p-3 transition-all";
    div.innerHTML = `
      <div class="flex justify-between items-center mb-1.5">
        <div class="flex items-center gap-2 min-w-0">
          ${sciBadgeHTML(ai.scientist, "w-7 h-7 text-[10px]")}
          <div class="min-w-0">
            <div class="text-xs font-extrabold text-slate-100 truncate">${ai.scientist.name_zh}</div>
            <div class="text-[10px] text-amber-300 font-mono font-bold" id="ai-score-${ai.index}">0 / ${CONFIG.targetScore} pts</div>
          </div>
        </div>
        <span class="text-[10px] bg-slate-900 text-cyan-300 px-2 py-0.5 rounded-full border border-slate-700 font-mono font-bold" id="ai-hand-${ai.index}">0 張</span>
      </div>
      <div class="grid grid-cols-5 gap-1 mb-2" id="ai-progress-${ai.index}"></div>
      <div class="grid grid-cols-5 gap-1.5" id="ai-slots-${ai.index}"></div>
    `;
    container.appendChild(div);
  });
}

function startRound() {
  if (state.aiTimer) clearTimeout(state.aiTimer);
  state.roundEnded = false;
  state.mulliganUsed = false;
  state.turnCountInRound = 0;
  document.getElementById("round-indicator").innerText = `ROUND ${state.round}`;

  // Reset benches, hands & per-round scientist passives
  state.players.forEach(p => {
    p.hand = [];
    p.passivesUsed = { crisprDraw: false, crickSwap: false, franklinPeek: false };
    p.bench = { vector: null, enzyme: null, promoter: null, gene: null, terminator: null, geneSealed: false, geneGuardian: false };
  });

  // Compile fresh 54-card deck
  let freshDeck = OFFICIAL_DECK_54.map(c => ({ ...c, sites: c.sites ? [...c.sites] : undefined }));
  state.discardPile = [];

  // Quick Setup Option (Official Rulebook Section 3): Each player gets 1 Shuttle Vector into Slot 1
  if (CONFIG.quickSetup) {
    const vectors = shuffle(freshDeck.filter(c => c.type === "vector"));
    const nonVectors = freshDeck.filter(c => c.type !== "vector");
    state.players.forEach(p => {
      if (vectors.length > 0) {
        p.bench.vector = vectors.pop();
      }
    });
    freshDeck = shuffle([...nonVectors, ...vectors]);
  } else {
    freshDeck = shuffle(freshDeck);
  }

  state.deck = freshDeck;

  // Deal 5 starting cards to each player
  for (let i = 0; i < 5; i++) {
    state.players.forEach(p => drawCards(p, 1));
  }

  logFeed(
    `━━━ 第 ${state.round} 輪實驗競速開始（${CONFIG.quickSetup ? "快速開局：已預置載體" : "標準開局"}）━━━`,
    "text-purple-300 font-extrabold",
    `━━━ Round ${state.round} Started (${CONFIG.quickSetup ? "Quick Setup: Vector Placed" : "Standard Setup"}) ━━━`
  );

  state.currentTurnIndex = state.starterIndex;
  beginTurn(state.currentTurnIndex);
}

// --- DECK & DRAW ---
function drawCards(player, count = 1) {
  for (let i = 0; i < count; i++) {
    if (state.deck.length === 0) {
      if (state.discardPile.length === 0) break;
      state.deck = shuffle([...state.discardPile]);
      state.discardPile = [];
      logFeed("♻️ 牌庫已空，自動將棄牌堆重新洗勻配製新牌庫！", "text-indigo-300");
    }
    if (state.deck.length > 0) {
      player.hand.push(state.deck.pop());
    }
  }
}

function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// --- TURN LIFECYCLE ---
function beginTurn(playerIdx) {
  if (state.roundEnded) return;
  state.currentTurnIndex = playerIdx;
  state.turnCountInRound++;
  const p = state.players[playerIdx];
  p.passivesUsed.franklinPeek = false;

  const drawQty = CONFIG.playstyle === "dual" ? 2 : 1;
  drawCards(p, drawQty);

  if (CONFIG.playstyle === "dual") {
    state.freeBuildLeft = 1;
    state.mainActionLeft = 1;
    state.singleActionLeft = 0;
  } else {
    state.freeBuildLeft = 0;
    state.mainActionLeft = 0;
    state.singleActionLeft = 1;
  }

  if (p.isHuman) {
    logFeed(`▶ 輪到你了！已抽取 ${drawQty} 張卡牌。 / Your turn (+${drawQty}).`, "text-emerald-300 font-bold");
    updateUI();
  } else {
    logFeed(`🤖 ${p.scientist.name_zh} 行動中 (+${drawQty})...`, "text-slate-400");
    updateUI();
    state.aiTimer = setTimeout(() => executeAITurn(p), aiDelay(820));
  }
}

function hasAnyActionLeft() {
  return CONFIG.playstyle === "dual"
    ? (state.freeBuildLeft > 0 || state.mainActionLeft > 0)
    : (state.singleActionLeft > 0);
}

function canUseFreeBuild() {
  return CONFIG.playstyle === "dual" ? state.freeBuildLeft > 0 : state.singleActionLeft > 0;
}

function canUseMainAction() {
  return CONFIG.playstyle === "dual" ? state.mainActionLeft > 0 : state.singleActionLeft > 0;
}

function consumeFreeBuild() {
  if (CONFIG.playstyle === "dual") state.freeBuildLeft = Math.max(0, state.freeBuildLeft - 1);
  else state.singleActionLeft = Math.max(0, state.singleActionLeft - 1);
  postHumanActionCheck();
}

function consumeMainAction() {
  if (CONFIG.playstyle === "dual") state.mainActionLeft = Math.max(0, state.mainActionLeft - 1);
  else state.singleActionLeft = Math.max(0, state.singleActionLeft - 1);
  postHumanActionCheck();
}

function postHumanActionCheck() {
  closeCardModal();
  updateUI();
  const human = state.players[0];
  const v = validateBench(human.bench);
  // If the bench is 5/5 valid, NEVER auto-end turn so the player can click Verify!
  if (v.valid) {
    showVFXBanner("🔬 表達鏈就緒！快點擊「發表驗證」獲勝！", "emerald");
    return;
  }
  // If no actions remain and bench isn't ready to verify, wait comfortably then auto-end
  if (!hasAnyActionLeft() && !isBenchFull(human.bench)) {
    setTimeout(() => {
      if (state.currentTurnIndex === 0 && !state.roundEnded && !hasAnyActionLeft()) {
        endHumanTurn();
      }
    }, 1050);
  }
}

function endHumanTurn() {
  if (state.currentTurnIndex !== 0 || state.roundEnded) return;
  const human = state.players[0];

  // Official Hand Limit Check (Stanley Miller = 8, others = 7)
  if (human.hand.length > getMaxHand(human)) {
    openDiscardLimitModal();
    return;
  }

  advanceToNextPlayer();
}

function advanceToNextPlayer() {
  if (state.roundEnded) return;
  const nextIdx = (state.currentTurnIndex + 1) % state.players.length;
  beginTurn(nextIdx);
}

// --- HAND LIMIT (>7) INTERACTIVE MODAL ---
function openDiscardLimitModal() {
  const human = state.players[0];
  const maxH = getMaxHand(human);
  const excess = human.hand.length - maxH;
  document.getElementById("discard-limit-text").innerText = `你目前有 ${human.hand.length} 張手牌，上限為 ${maxH} 張。請點選 ${excess} 張要棄置的卡牌：`;
  const box = document.getElementById("discard-limit-cards");
  box.innerHTML = "";

  human.hand.forEach((card, idx) => {
    const wrap = document.createElement("div");
    wrap.className = "card-unit playable-unit w-24 sm:w-28 cursor-pointer group";
    wrap.innerHTML = `
      <div class="art-card w-full">
        <img src="${card.img}" alt="${card.name}" />
      </div>
      ${getCardPipsHTML(card)}
      <div class="text-[10px] text-rose-300 font-bold opacity-80 group-hover:opacity-100">點擊棄置 / Discard</div>
    `;
    wrap.onclick = () => {
      const removed = human.hand.splice(idx, 1)[0];
      state.discardPile.push(removed);
      logFeed(`🗑️ 手牌溢出棄置：${removed.name_zh}`, "text-slate-400");
      if (human.hand.length > maxH) {
        openDiscardLimitModal();
      } else {
        document.getElementById("discard-limit-modal").classList.add("hidden");
        updateUI();
        advanceToNextPlayer();
      }
    };
    box.appendChild(wrap);
  });

  document.getElementById("discard-limit-modal").classList.remove("hidden");
}

// --- CARD COMPATIBILITY & MENTOR ANALYSIS ---
function getCardMentorStatus(card, bench) {
  if (!CONFIG.mentorMode || state.currentTurnIndex !== 0 || state.roundEnded) return "";
  // Check if playable for build
  if (["vector", "promoter", "terminator"].includes(card.type) && canUseFreeBuild()) {
    if (!bench[card.type]) {
      // Check host hint for promoter/terminator
      const existingHost = bench.gene?.req || bench.promoter?.req || bench.terminator?.req;
      if (card.type === "vector" || !existingHost || card.req === existingHost) {
        return "mentor-build";
      }
    }
  }
  if (card.type === "enzyme" && canUseMainAction()) {
    const canCutOwn = bench.vector && !bench.enzyme && bench.vector.sites.includes(card.site);
    const canAttack = findEnzymeAttackTargets(0, card.site).length > 0;
    if (canCutOwn) return "mentor-build";
    if (canAttack) return "mentor-attack";
  }
  if (card.type === "gene" && canUseMainAction()) {
    if (bench.vector && bench.enzyme && card.sites.includes(bench.enzyme.site) && card.size <= bench.vector.limit) {
      const existingHost = bench.promoter?.req || bench.terminator?.req;
      if (!existingHost || card.req === existingHost) return "mentor-build";
    }
  }
  if ((card.type === "cas9" || card.type === "cas12a") && canUseMainAction()) {
    if (findCrisprTargets(0).length > 0) return "mentor-attack";
  }
  if (card.type === "ligase") {
    return "mentor-defense";
  }
  return "";
}

function findEnzymeAttackTargets(attackerIdx, site) {
  return state.players.filter(p =>
    p.index !== attackerIdx &&
    p.bench.gene &&
    !p.bench.geneSealed &&
    p.bench.gene.sites.includes(site)
  );
}

function findCrisprTargets(attackerIdx) {
  return state.players.filter(p =>
    p.index !== attackerIdx && (p.bench.promoter || p.bench.terminator)
  );
}

// --- CARD ACTION MODAL ---
function openCardModal(card, handIndex = null, readOnly = false) {
  state.selectedHandIndex = handIndex;

  const preview = document.getElementById("modal-card-preview");
  preview.innerHTML = `<div class="art-card shadow-2xl"><img src="${card.img}" alt="${card.name}" /></div>`;

  const typeLabels = {
    vector: "穿梭載體 VECTOR (槽位1)",
    enzyme: "限制酶 ENZYME (槽位2 / 攻擊)",
    promoter: "啟動子 PROMOTER (槽位3 暗置)",
    gene: "目的基因 GENE (槽位4)",
    terminator: "終止子 TERMINATOR (槽位5 暗置)",
    ligase: "連接酶 LIGASE (瞬間反制 / 封裝)",
    cas9: "基因編輯 CRISPR-Cas9",
    cas12a: "特別版 CRISPR-Cas12a"
  };

  document.getElementById("modal-card-type").innerText = typeLabels[card.type] || card.type;
  document.getElementById("modal-card-score").innerText = card.score > 0 ? `+${card.score} PTS` : "功能卡 / Utility 0 PTS";
  document.getElementById("modal-card-title").innerText = `${card.name_zh} (${card.name})`;
  document.getElementById("modal-card-desc-zh").innerText = card.desc_zh;
  const descEnEl = document.getElementById("modal-card-desc-en");
  if (descEnEl) descEnEl.innerText = card.desc_en || "";
  document.getElementById("modal-card-edu-zh").innerText = card.edu_zh;
  const eduEnEl = document.getElementById("modal-card-edu-en");
  if (eduEnEl) eduEnEl.innerText = card.edu_en || "";

  const actionsBox = document.getElementById("modal-actions-container");
  actionsBox.innerHTML = "";

  if (!readOnly && handIndex !== null && state.currentTurnIndex === 0 && !state.roundEnded) {
    const human = state.players[0];
    const b = human.bench;

    // 1. Free Build Components: Vector, Promoter, Terminator
    if (["vector", "promoter", "terminator"].includes(card.type)) {
      const enabled = canUseFreeBuild();
      const label = card.type === "vector"
        ? (b.vector ? "⚡ 替換實驗台載體 (消耗基礎建設)" : "⚡ 裝配載體至槽位 1 (基礎建設)")
        : (b[card.type] ? `⚡ 暗置替換${card.type === "promoter" ? "啟動子" : "終止子"} (基礎建設)` : `⚡ 暗置裝配至槽位 ${card.type === "promoter" ? "3" : "5"} (基礎建設)`);

      actionsBox.appendChild(makeModalBtn(
        enabled ? label : "本回合「基礎建設」次數已用完",
        enabled ? "bg-gradient-to-r from-cyan-500 to-blue-500 hover:brightness-110 text-slate-950" : "bg-slate-800 text-slate-500 cursor-not-allowed",
        enabled ? () => playBuildCard(handIndex) : null
      ));
    }

    // 2. Enzyme Digest: Linearize own Vector OR Attack Opponent Gene
    if (card.type === "enzyme") {
      const mainOk = canUseMainAction();
      // Linearize own vector
      const vectorExists = !!b.vector;
      const siteMatch = vectorExists && b.vector.sites.includes(card.site);
      let cutLabel = `🔥 以 ${card.site} 為載體開環 (核心操作)`;
      let canCut = mainOk && siteMatch;
      if (!mainOk) cutLabel = "本回合「核心操作」次數已用完";
      else if (!vectorExists) cutLabel = "需先於槽位 1 裝配載體才能開環";
      else if (!siteMatch) cutLabel = `切口不相容！載體僅支援 ${b.vector.sites.join(" / ")}`;

      actionsBox.appendChild(makeModalBtn(
        cutLabel,
        canCut ? "bg-gradient-to-r from-purple-500 to-indigo-500 hover:brightness-110 text-white" : "bg-slate-800 text-slate-500 cursor-not-allowed",
        canCut ? () => playBuildCard(handIndex) : null
      ));

      // Attack opponent's unsealed matching Gene
      const targets = findEnzymeAttackTargets(0, card.site);
      targets.forEach(t => {
        actionsBox.appendChild(makeModalBtn(
          `✂️ 惡意酶切：摧毀 ${t.scientist.name_zh} 的 ${t.bench.gene.name_zh}！`,
          mainOk ? "bg-gradient-to-r from-rose-600 to-pink-600 hover:brightness-110 text-white" : "bg-slate-800 text-slate-500 cursor-not-allowed",
          mainOk ? () => humanAttackWithEnzyme(handIndex, t.index) : null
        ));
      });
    }

    // 3. Gene Payload
    if (card.type === "gene") {
      const mainOk = canUseMainAction();
      let geneLabel = `🔥 裝配基因至槽位 4 (核心操作)`;
      let canPlayGene = mainOk;
      let warnNote = "";

      if (!mainOk) {
        geneLabel = "本回合「核心操作」次數已用完";
      } else if (!b.vector || !b.enzyme) {
        canPlayGene = false;
        geneLabel = "需先裝配「載體」並以「限制酶」開環後才能插入基因";
      } else if (!card.sites.includes(b.enzyme.site)) {
        canPlayGene = false;
        geneLabel = `黏性末端不符！槽位 2 為 ${b.enzyme.site}，此基因需 ${card.sites.join("/")}`;
      } else if (card.size > b.vector.limit) {
        warnNote = ` ⚠️ 警告：基因 ${card.size}kb 超出載體 ${b.vector.limit}kb 上限`;
      }

      actionsBox.appendChild(makeModalBtn(
        geneLabel + warnNote,
        canPlayGene ? "bg-gradient-to-r from-emerald-500 to-teal-500 hover:brightness-110 text-slate-950" : "bg-slate-800 text-slate-500 cursor-not-allowed",
        canPlayGene ? () => playBuildCard(handIndex) : null
      ));
    }

    // 4. T4 DNA Ligase (Proactive Seal — FREE for James Watson!)
    if (card.type === "ligase") {
      const isWatson = human.scientist.id === "watson";
      const mainOk = isWatson || canUseMainAction();
      const canSeal = mainOk && b.gene && !b.geneSealed;
      actionsBox.appendChild(makeModalBtn(
        canSeal
          ? (isWatson ? "🛡️ ★華生專長：免費封裝基因（不耗行動！）" : "🛡️ 主動封裝我的基因（永久免疫限制酶攻擊）")
          : (b.geneSealed ? "你的基因已被 T4 連接酶安全封裝" : "💡 建議留於手牌：對手攻擊基因時可免費瞬間反制！"),
        canSeal ? "bg-gradient-to-r from-purple-500 to-fuchsia-500 hover:brightness-110 text-white" : "bg-purple-950/60 text-purple-300 border border-purple-500/30 cursor-default",
        canSeal ? () => playProactiveLigase(handIndex) : null
      ));
    }

    // 5. CRISPR-Cas9 & Special Cas12a
    if (card.type === "cas9" || card.type === "cas12a") {
      const mainOk = canUseMainAction();
      const targets = findCrisprTargets(0);
      if (targets.length === 0) {
        actionsBox.appendChild(makeModalBtn("目前沒有對手暗置啟動子或終止子可供編輯", "bg-slate-800 text-slate-500 cursor-not-allowed", null));
      } else {
        targets.forEach(t => {
          const actionText = card.type === "cas12a"
            ? `⚡ 雙重剪切！同時摧毀 ${t.scientist.name_zh} 的啟動子與終止子！`
            : `✂️ Cas9 干擾：隨機摧毀 ${t.scientist.name_zh} 的 1 張暗置啟動/終止子`;
          actionsBox.appendChild(makeModalBtn(
            actionText,
            mainOk ? "bg-gradient-to-r from-rose-600 to-red-600 hover:brightness-110 text-white" : "bg-slate-800 text-slate-500 cursor-not-allowed",
            mainOk ? () => humanAttackWithCrispr(handIndex, t.index) : null
          ));
        });
      }
    }

    // 6. Research Reset (Discard 1 card)
    const canDiscard = canUseMainAction();
    actionsBox.appendChild(makeModalBtn(
      canDiscard ? "🗑️ 研究重置：棄置此牌 (消耗核心操作)" : "🗑️ 棄置此牌（本回合核心操作已用）",
      canDiscard ? "bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700" : "bg-slate-900 text-slate-600 cursor-not-allowed",
      canDiscard ? () => discardFromHand(handIndex) : null
    ));
  }

  document.getElementById("card-action-modal").classList.remove("hidden");
}

function makeModalBtn(text, cls, onClick) {
  const b = document.createElement("button");
  b.type = "button";
  b.className = `w-full py-2.5 px-3.5 rounded-xl font-extrabold text-xs transition-all shadow-md text-center ${cls}`;
  b.innerText = text;
  if (onClick) b.onclick = onClick;
  return b;
}

function closeCardModal() {
  document.getElementById("card-action-modal").classList.add("hidden");
}

// --- HUMAN GAMEPLAY ACTIONS ---
function playBuildCard(handIndex) {
  const human = state.players[0];
  const card = human.hand.splice(handIndex, 1)[0];

  if (human.bench[card.type]) {
    state.discardPile.push(human.bench[card.type]);
  }
  human.bench[card.type] = card;
  if (card.type === "gene") {
    human.bench.geneSealed = false;
    human.bench.geneGuardian = !!card.guardianShield;
  }

  sfx.playLigate();

  if (card.type === "promoter" || card.type === "terminator") {
    logFeed(`🔒 你暗置裝配了 ${card.name_zh}（${card.req === "Prokaryotic" ? "原核" : "真核"}）。`, "text-cyan-300");
    consumeFreeBuild();
  } else if (card.type === "vector") {
    logFeed(`🧬 你裝配了 ${card.name_zh}（容量 ≤ ${card.limit}kb，切口 ${card.sites.join("/")}）。`, "text-sky-300");
    consumeFreeBuild();
  } else if (card.type === "enzyme") {
    logFeed(`✂️ 你以 ${card.name_zh} (${card.seq}) 將載體線性化開環！`, "text-purple-300");
    consumeMainAction();
  } else if (card.type === "gene") {
    const shieldNote = card.guardianShield ? "［內建 1× 基因組守護盾］" : "";
    logFeed(`🧪 你將 ${card.name_zh} (${card.size}kb, +${card.score}分) 連接至實驗台！${shieldNote}`, "text-emerald-300 font-bold");
    consumeMainAction();
  }
}

function playProactiveLigase(handIndex) {
  const human = state.players[0];
  const card = human.hand.splice(handIndex, 1)[0];
  state.discardPile.push(card);
  human.bench.geneSealed = true;

  sfx.playShield();
  const isWatson = human.scientist.id === "watson";
  showVFXBanner(isWatson ? "🛡️ ★華生專長免費封裝完成！" : "🛡️ T4 DNA 連接酶封裝完成！", "purple");
  logFeed(`🛡️ ${isWatson ? "★華生專長(免費)：" : ""}你以 T4 DNA 連接酶封裝了 ${human.bench.gene.name_zh}！`, "text-purple-300 font-bold");
  if (isWatson) {
    closeCardModal();
    updateUI();
  } else {
    consumeMainAction();
  }
}

function humanAttackWithEnzyme(handIndex, targetIdx) {
  const human = state.players[0];
  const target = state.players[targetIdx];
  const enzymeCard = human.hand.splice(handIndex, 1)[0];
  state.discardPile.push(enzymeCard);

  // p53 Built-in Guardian Shield absorbs first Enzyme Digest!
  if (target.bench.geneGuardian) {
    target.bench.geneGuardian = false;
    sfx.playShield();
    showVFXBanner(`🛡️ ${target.scientist.name_zh} 的 p53 基因組守護盾擋下了這次酶切！`, "purple");
    logFeed(`🛡️ ${target.scientist.name_zh} 的 p53 基因組守護盾破裂，成功吸收了 ${enzymeCard.name_zh} 攻擊！`, "text-purple-300 font-bold");
    consumeMainAction();
    return;
  }

  // Check if AI has T4 DNA Ligase in hand to counter out-of-turn!
  const aiLigaseIdx = target.hand.findIndex(c => c.type === "ligase");
  if (aiLigaseIdx > -1) {
    const lig = target.hand.splice(aiLigaseIdx, 1)[0];
    state.discardPile.push(lig);
    sfx.playShield();
    showVFXBanner(`🛡️ ${target.scientist.name_zh} 瞬間打出 T4 DNA 連接酶反制成功！`, "purple");
    logFeed(`🛡️ 反制！你對 ${target.scientist.name_zh} 發動 ${enzymeCard.name_zh}，但對方瞬間打出 T4 DNA 連接酶抵擋！`, "text-purple-400 font-bold");
    consumeMainAction();
    return;
  }

  // Successful Enzyme Digest!
  const destroyed = target.bench.gene;
  target.bench.gene = null;
  target.bench.geneSealed = false;
  target.bench.geneGuardian = false;
  state.discardPile.push(destroyed);

  sfx.playCut();
  triggerScreenShake();
  showVFXBanner(`✂️ 酶切降解成功！摧毀 ${target.scientist.name_zh} 的 ${destroyed.name_zh}！`, "rose");
  logFeed(`✂️ 你打出 ${enzymeCard.name_zh}，成功切碎並摧毀了 ${target.scientist.name_zh} 的 ${destroyed.name_zh}！`, "text-rose-400 font-bold");
  consumeMainAction();
}

function humanAttackWithCrispr(handIndex, targetIdx) {
  const human = state.players[0];
  const target = state.players[targetIdx];
  const card = human.hand.splice(handIndex, 1)[0];
  state.discardPile.push(card);

  sfx.playCut();
  triggerScreenShake();

  if (card.type === "cas12a") {
    const removed = [];
    if (target.bench.promoter) { removed.push(target.bench.promoter); target.bench.promoter = null; }
    if (target.bench.terminator) { removed.push(target.bench.terminator); target.bench.terminator = null; }
    removed.forEach(c => state.discardPile.push(c));
    showVFXBanner(`⚡ 特別版 Cas12a 雙重剪切！清除了 ${target.scientist.name_zh} 的啟動與終止子！`, "rose");
    logFeed(`⚡ 你發動特別版 CRISPR-Cas12a，瞬間摧毀 ${target.scientist.name_zh} 的 ${removed.map(r => r.name_zh).join(" 與 ")}！`, "text-rose-400 font-extrabold");
  } else {
    const slots = [];
    if (target.bench.promoter) slots.push("promoter");
    if (target.bench.terminator) slots.push("terminator");
    const chosen = slots[Math.floor(Math.random() * slots.length)];
    const destroyed = target.bench[chosen];
    target.bench[chosen] = null;
    state.discardPile.push(destroyed);
    showVFXBanner(`✂️ CRISPR-Cas9 命中！摧毀了 ${target.scientist.name_zh} 的暗置組件！`, "rose");
    logFeed(`✂️ 你使用 CRISPR-Cas9 精準破壞了 ${target.scientist.name_zh} 的 ${destroyed.name_zh}！`, "text-rose-400 font-bold");
  }

  // Jennifer Doudna Passive: first Cas9/Cas12a per round draws +1 card!
  if (human.scientist.id === "doudna" && !human.passivesUsed.crisprDraw) {
    human.passivesUsed.crisprDraw = true;
    drawCards(human, 1);
    logFeed(`★ 道納專長觸發：精準引導額外抽取 1 張牌！ / Doudna Passive: +1 card!`, "text-fuchsia-300 font-bold");
  }

  consumeMainAction();
}

function discardFromHand(handIndex) {
  const human = state.players[0];
  const card = human.hand.splice(handIndex, 1)[0];
  state.discardPile.push(card);
  logFeed(`🗑️ 研究重置：你棄置了 ${card.name_zh}。`, "text-slate-400");
  consumeMainAction();
}

// --- OUT-OF-TURN T4 DNA LIGASE REACTION (HUMAN DEFENDING) ---
function promptHumanLigaseReaction(aiPlayer, enzymeCard, onComplete) {
  const human = state.players[0];
  const ligaseIdx = human.hand.findIndex(c => c.type === "ligase");
  const ligaseCard = human.hand[ligaseIdx];

  state.pendingLigaseContext = { aiPlayer, enzymeCard, ligaseIdx, onComplete };

  document.getElementById("ligase-attack-headline").innerText = `${aiPlayer.scientist.avatar} ${aiPlayer.scientist.name_zh} 打出 ${enzymeCard.name_zh}！`;
  document.getElementById("ligase-attack-sub").innerText = `對方試圖切碎你實驗台上的「${human.bench.gene.name_zh} (+${human.bench.gene.score}分)」！`;
  document.getElementById("ligase-attacker-card").innerHTML = `<div class="art-card"><img src="${enzymeCard.img}" /></div>`;
  document.getElementById("ligase-defender-card").innerHTML = `<div class="art-card border-purple-400"><img src="${ligaseCard.img}" /></div>`;

  sfx.playCut();
  document.getElementById("ligase-reaction-modal").classList.remove("hidden");
}

function resolveLigaseReaction(useLigase) {
  document.getElementById("ligase-reaction-modal").classList.add("hidden");
  const ctx = state.pendingLigaseContext;
  state.pendingLigaseContext = null;
  if (!ctx) return;

  const human = state.players[0];
  if (useLigase) {
    const lig = human.hand.splice(ctx.ligaseIdx, 1)[0];
    state.discardPile.push(lig);
    sfx.playShield();
    showVFXBanner("🛡️ 瞬間連接成功！你用 T4 DNA 連接酶擋下了攻擊！", "purple");
    logFeed(`🛡️ 瞬間反制！你免費打出 T4 DNA 連接酶，抵擋了 ${ctx.aiPlayer.scientist.name_zh} 的 ${ctx.enzymeCard.name_zh} 攻擊！`, "text-purple-300 font-extrabold");
  } else {
    const destroyed = human.bench.gene;
    human.bench.gene = null;
    human.bench.geneSealed = false;
    state.discardPile.push(destroyed);
    triggerScreenShake();
    showVFXBanner(`💥 你的 ${destroyed.name_zh} 被 ${ctx.enzymeCard.name_zh} 降解了！`, "rose");
    logFeed(`💥 ${ctx.aiPlayer.scientist.name_zh} 使用 ${ctx.enzymeCard.name_zh} 摧毀了你的 ${destroyed.name_zh}！`, "text-rose-400 font-bold");
  }
  updateUI();
  ctx.onComplete();
}

// --- 4-STEP VERIFICATION ASSAY (OFFICIAL RULES + SAFETY LOCK) ---
function isBenchFull(bench) {
  return !!(bench.vector && bench.enzyme && bench.promoter && bench.gene && bench.terminator);
}

function validateBench(bench) {
  const c1 = isBenchFull(bench);
  const c2 = !!(bench.promoter && bench.gene && bench.terminator &&
    bench.promoter.req === bench.gene.req && bench.gene.req === bench.terminator.req);
  const c3 = !!(bench.vector && bench.gene && bench.gene.size <= bench.vector.limit);
  const c4 = !!(bench.vector && bench.enzyme && bench.gene &&
    bench.vector.sites.includes(bench.enzyme.site) && bench.gene.sites.includes(bench.enzyme.site));

  const reasons = [];
  if (!c1) reasons.push("尚有空白槽位");
  if (c1 && !c2) reasons.push("原核 (PROK) 與真核 (EUK) 系統不一致");
  if (bench.vector && bench.gene && !c3) reasons.push(`基因 ${bench.gene.size}kb 超過載體上限 ${bench.vector.limit}kb`);
  if (bench.vector && bench.enzyme && bench.gene && !c4) reasons.push(`限制酶 ${bench.enzyme.site} 與載體/基因切口不符`);

  return { valid: c1 && c2 && c3 && c4, checks: { c1, c2, c3, c4 }, reasons };
}

function triggerVerification() {
  if (state.currentTurnIndex !== 0 || state.roundEnded) return;
  const human = state.players[0];
  if (!isBenchFull(human.bench)) {
    showVFXBanner("⚠️ 請先填滿全部 5 個實驗台槽位再宣告驗證！", "amber");
    return;
  }
  runVerificationAssay(human);
}

function getConflictingSlots(bench) {
  const conflicts = new Set();
  const hosts = ["promoter", "gene", "terminator"].filter(k => bench[k]);
  if (hosts.length >= 2) {
    const reqs = new Set(hosts.map(k => bench[k].req));
    if (reqs.size > 1) {
      hosts.forEach(k => conflicts.add(k));
    }
  }
  if (bench.vector && bench.gene && bench.gene.size > bench.vector.limit) {
    conflicts.add("vector");
    conflicts.add("gene");
  }
  if (bench.vector && bench.enzyme && !bench.vector.sites.includes(bench.enzyme.site)) {
    conflicts.add("vector");
    conflicts.add("enzyme");
  }
  if (bench.enzyme && bench.gene && !bench.gene.sites.includes(bench.enzyme.site)) {
    conflicts.add("enzyme");
    conflicts.add("gene");
  }
  return Array.from(conflicts);
}

function isPartialBenchConflictFree(bench) {
  return getConflictingSlots(bench).length === 0;
}

function clearAssayTimers() {
  state.assayTimers.forEach(id => clearTimeout(id));
  state.assayTimers = [];
}

function skipAssayAnimation() {
  if (!state.assayFinalizeFn) return;
  clearAssayTimers();
  document.getElementById("assay-flip-promoter")?.classList.add("is-flipped");
  document.getElementById("assay-flip-terminator")?.classList.add("is-flipped");
  const fn = state.assayFinalizeFn;
  state.assayFinalizeFn = null;
  fn(true);
}

function runVerificationAssay(player) {
  clearAssayTimers();
  const b = player.bench;
  const res = validateBench(b);

  const modal = document.getElementById("verify-assay-modal");
  document.getElementById("assay-title").innerText = `${player.scientist.name_zh} 宣告「發表驗證！」`;
  document.getElementById("assay-subtitle").innerText = "發表安全鎖生效：任何對手不得干擾，正在翻開暗置啟動子與終止子...";
  document.getElementById("assay-skip-wrap")?.classList.remove("hidden");

  const cardsRow = document.getElementById("assay-cards-row");
  cardsRow.innerHTML = "";
  const order = ["vector", "enzyme", "promoter", "gene", "terminator"];
  order.forEach(slot => {
    const card = b[slot];
    const isHidden = slot === "promoter" || slot === "terminator";
    const scene = document.createElement("div");
    scene.className = "flip-scene";
    scene.innerHTML = `
      <div class="flip-card ${isHidden ? "" : "is-flipped"}" id="assay-flip-${slot}">
        <div class="flip-face">
          <img src="${CARD_BACK_IMG}" class="w-full h-full object-cover" />
        </div>
        <div class="flip-face flip-face-back">
          <img src="${card.img}" class="w-full h-full object-cover" />
        </div>
      </div>
      <div class="text-center text-[10px] font-mono font-bold text-amber-300 mt-1">+${card.score} pts</div>
    `;
    cardsRow.appendChild(scene);
  });

  const checksBox = document.getElementById("assay-checks-list");
  const checkDefs = [
    { key: "c1", label: "1. 基礎結構 (5/5 槽位齊全)", detail: "載體・限制酶・啟動子・基因・終止子" },
    { key: "c2", label: "2. 宿主系統相容 (PROK / EUK)", detail: `${b.promoter.req === "Prokaryotic" ? "原核" : "真核"} / ${b.gene.req === "Prokaryotic" ? "原核" : "真核"} / ${b.terminator.req === "Prokaryotic" ? "原核" : "真核"}` },
    { key: "c3", label: "3. 載體容量限制 (Size ≤ Limit)", detail: `基因 ${b.gene.size} kb ≤ 載體 ${b.vector.limit} kb` },
    { key: "c4", label: "4. 酶切口相容 (Sticky Ends)", detail: `開環酶 ${b.enzyme.site} 匹配載體與基因` }
  ];

  checksBox.innerHTML = checkDefs.map(d => `
    <div id="assay-check-${d.key}" class="p-3 rounded-xl border border-slate-800 bg-slate-950/70 flex items-center justify-between gap-2 transition-all">
      <div>
        <div class="font-bold text-slate-200">${d.label}</div>
        <div class="text-[10px] text-slate-400">${d.detail}</div>
      </div>
      <span class="text-slate-500 font-black text-sm"><i class="fa-solid fa-spinner fa-spin"></i></span>
    </div>
  `).join("");

  document.getElementById("assay-result-box").classList.add("hidden");
  document.getElementById("assay-conflict-picker").classList.add("hidden");
  document.getElementById("assay-footer-actions").classList.add("hidden");
  modal.classList.remove("hidden");

  const finalize = (instant = false) => {
    state.assayFinalizeFn = null;
    document.getElementById("assay-skip-wrap")?.classList.add("hidden");
    if (instant) {
      checkDefs.forEach(d => {
        const ok = res.checks[d.key];
        const el = document.getElementById(`assay-check-${d.key}`);
        if (!el) return;
        el.className = `p-3 rounded-xl border flex items-center justify-between gap-2 transition-all ${
          ok ? "border-emerald-500/50 bg-emerald-950/35" : "border-rose-500/60 bg-rose-950/40"
        }`;
        el.querySelector("span").innerHTML = ok
          ? `<i class="fa-solid fa-circle-check text-emerald-400 text-base"></i>`
          : `<i class="fa-solid fa-circle-xmark text-rose-400 text-base"></i>`;
      });
    }

    const resultBox = document.getElementById("assay-result-box");
    resultBox.classList.remove("hidden");

    if (res.valid) {
      state.roundEnded = true;
      const baseScore = order.reduce((sum, s) => sum + b[s].score, 0);
      let bonusScore = 0;
      const bonusNotes = [];

      // Tu Youyou Passive: +20 pts for Eukaryotic win!
      if (player.scientist.id === "tu" && b.gene.req === "Eukaryotic") {
        bonusScore += 20;
        bonusNotes.push("★屠呦呦真核專長 +20");
      }

      const roundScore = baseScore + bonusScore;
      player.score += roundScore;

      // Runner-Up Research Progress Bonus (+20 pts for others with >= 4 conflict-free slots!)
      const runnerUps = [];
      state.players.forEach(other => {
        if (other.index !== player.index && countFilledSlots(other.bench) >= 4 && isPartialBenchConflictFree(other.bench)) {
          other.score += 20;
          runnerUps.push(other.scientist.name_zh);
        }
      });

      // Fair Starter Rule: LOWEST-scoring player starts next round (eliminates 2P 58% snowball!)
      const lowest = [...state.players].sort((a, b2) => a.score - b2.score)[0];
      state.starterIndex = lowest.index;

      sfx.playWin();

      const hostZh = b.gene.req === "Prokaryotic" ? "原核細菌（E. coli）" : "真核細胞（酵母／哺乳動物）";
      const hostEn = b.gene.req === "Prokaryotic" ? "Prokaryotic bacteria (E. coli)" : "Eukaryotic host cells";
      const bonusHtml = bonusNotes.length ? `<span class="text-fuchsia-300 font-bold ml-1">(${bonusNotes.join("、")})</span>` : "";
      const runnerHtml = runnerUps.length ? `<div class="text-[11px] text-amber-300 mt-1.5">🎖️ 研發進度獎 (+20 pts)：${runnerUps.join("、")}（完成 ≥4 槽且無衝突）</div>` : "";

      resultBox.className = "rounded-2xl p-4 mb-5 border border-emerald-500/40 bg-emerald-950/30 text-left";
      resultBox.innerHTML = `
        <div class="flex flex-wrap justify-between items-center gap-2 mb-2">
          <div class="text-base font-black text-emerald-300"><i class="fa-solid fa-award mr-1.5"></i> 發表驗證成功 / Verified! +${roundScore} PTS ${bonusHtml}</div>
          <div class="font-mono text-sm font-black text-amber-300">總分 Total: ${player.score} / ${CONFIG.targetScore}</div>
        </div>
        <div class="text-xs text-slate-200 leading-relaxed bg-slate-950/60 rounded-xl p-3 border border-emerald-500/20 space-y-1.5">
          <div class="text-[10px] font-extrabold text-cyan-400 uppercase"><i class="fa-solid fa-flask-vial mr-1"></i> 真實合成生物學實驗成果報告 / Real-World Lab Outcome</div>
          <p>利用 <strong>${b.vector.name_zh}</strong> 經 <strong>${b.enzyme.name_zh}</strong> 開環，搭配 <strong>${b.promoter.name_zh}</strong> 與 <strong>${b.terminator.name_zh}</strong>，成功於 <strong>${hostZh}</strong> 表達 <strong>${b.gene.name_zh}</strong>！<span class="text-emerald-300 font-semibold">${b.gene.outcome_zh || ""}</span></p>
          <p class="text-[11px] text-slate-400">Engineered <strong>${b.vector.name}</strong> linearized by <strong>${b.enzyme.name}</strong> with <strong>${b.promoter.name}</strong> &amp; <strong>${b.terminator.name}</strong> in <strong>${hostEn}</strong> to express <strong>${b.gene.name}</strong>. <span class="text-emerald-300/90">${b.gene.outcome_en || ""}</span></p>
          ${runnerHtml}
        </div>
      `;

      logFeed(`🏆 ${player.scientist.name_zh} 驗證成功！表達 ${b.gene.name_zh} 奪得 +${roundScore} 分（下輪由最低分 ${lowest.scientist.name_zh} 先手）！`, "text-amber-300 font-extrabold");
      updateUI();

      const footer = document.getElementById("assay-footer-actions");
      const btn = document.getElementById("assay-continue-btn");
      footer.classList.remove("hidden");

      const topScorer = [...state.players].sort((a, b2) => b2.score - a.score)[0];
      if (topScorer.score >= CONFIG.targetScore) {
        btn.innerText = "🏆 查看聯賽總冠軍榮耀報告！";
        btn.onclick = () => {
          modal.classList.add("hidden");
          showTournamentWinner(topScorer);
        };
      } else {
        btn.innerText = `🚀 進入第 ${state.round + 1} 輪實驗競速`;
        btn.onclick = () => {
          modal.classList.add("hidden");
          state.round++;
          startRound();
        };
      }
    } else {
      // FAILED VERIFICATION: STRICTLY ONLY ALLOW DISCARDING ACTUAL CONFLICTING CARDS!
      sfx.playFail();
      resultBox.className = "rounded-2xl p-4 mb-4 border border-rose-500/50 bg-rose-950/35 text-left";
      resultBox.innerHTML = `
        <div class="text-sm font-black text-rose-300 mb-1"><i class="fa-solid fa-triangle-exclamation mr-1"></i> 發表驗證失敗！科學容不得馬虎</div>
        <div class="text-xs text-rose-200/90">衝突原因：${res.reasons.join("；")}</div>
      `;
      logFeed(`❌ ${player.scientist.name_zh} 驗證失敗：${res.reasons.join("；")}`, "text-rose-400 font-bold");

      const conflictSlots = getConflictingSlots(b);
      const allowed = conflictSlots.length > 0 ? conflictSlots : order;

      const picker = document.getElementById("assay-conflict-picker");
      const btnRow = document.getElementById("assay-conflict-buttons");
      btnRow.innerHTML = "";
      allowed.forEach(slot => {
        const c = b[slot];
        const btn = document.createElement("button");
        btn.className = "px-3 py-2 rounded-xl bg-rose-900/70 hover:bg-rose-700 border border-rose-400/60 text-xs font-bold text-white transition-colors";
        btn.innerText = `棄置衝突卡：${c.name_zh}`;
        btn.onclick = () => {
          state.discardPile.push(b[slot]);
          b[slot] = null;
          if (slot === "gene") { b.geneSealed = false; b.geneGuardian = false; }
          modal.classList.add("hidden");
          logFeed(`🗑️ 你棄置了衝突卡牌「${c.name_zh}」，本回合直接結束。`, "text-amber-300");
          updateUI();
          endHumanTurn();
        };
        btnRow.appendChild(btn);
      });
      picker.classList.remove("hidden");
    }
  };

  state.assayFinalizeFn = finalize;

  // Step 1: Flip secret Promoter & Terminator after 420ms
  state.assayTimers.push(setTimeout(() => {
    document.getElementById("assay-flip-promoter")?.classList.add("is-flipped");
    document.getElementById("assay-flip-terminator")?.classList.add("is-flipped");
    sfx.playLigate();
  }, CONFIG.aiSpeed === 0 ? 120 : 420));

  // Step 2: Reveal each of the 4 scientific checks sequentially
  const stepMs = CONFIG.aiSpeed === 0 ? 80 : 280;
  checkDefs.forEach((d, idx) => {
    state.assayTimers.push(setTimeout(() => {
      const ok = res.checks[d.key];
      const el = document.getElementById(`assay-check-${d.key}`);
      if (!el) return;
      el.className = `p-3 rounded-xl border flex items-center justify-between gap-2 transition-all ${
        ok ? "border-emerald-500/50 bg-emerald-950/35" : "border-rose-500/60 bg-rose-950/40"
      }`;
      el.querySelector("span").innerHTML = ok
        ? `<i class="fa-solid fa-circle-check text-emerald-400 text-base"></i>`
        : `<i class="fa-solid fa-circle-xmark text-rose-400 text-base"></i>`;
    }, (CONFIG.aiSpeed === 0 ? 220 : 800) + idx * stepMs));
  });

  // Step 3: Final verdict
  state.assayTimers.push(setTimeout(() => finalize(false), CONFIG.aiSpeed === 0 ? 600 : 2000));
}

// --- SMART AI ENGINE (Supports Dual-Action & Single-Action + Ligase Counter) ---
function executeAITurn(ai) {
  if (state.roundEnded) return;

  // Check if AI already has a valid 5-card bench ready to verify!
  if (validateBench(ai.bench).valid) {
    runVerificationAssay(ai);
    return;
  }

  const performBuildFree = () => {
    // Priority: Vector -> Promoter (matching gene/term if present) -> Terminator (matching promoter/gene)
    const desiredHost = ai.bench.gene?.req || ai.bench.promoter?.req || ai.bench.terminator?.req;
    const freeOrder = ["vector", "promoter", "terminator"];
    for (const slot of freeOrder) {
      if (!ai.bench[slot]) {
        let idx = -1;
        if (slot === "vector") {
          idx = ai.hand.findIndex(c => c.type === "vector");
        } else {
          idx = ai.hand.findIndex(c => c.type === slot && (!desiredHost || c.req === desiredHost));
          if (idx === -1) idx = ai.hand.findIndex(c => c.type === slot);
        }
        if (idx > -1) {
          const card = ai.hand.splice(idx, 1)[0];
          ai.bench[slot] = card;
          sfx.playLigate();
          if (slot === "vector") {
            logFeed(`🤖 ${ai.scientist.name_zh} 裝配了載體 ${card.name_zh} (≤${card.limit}kb)。`, "text-slate-300");
          } else {
            logFeed(`🤖 ${ai.scientist.name_zh} 暗置放置了一張${slot === "promoter" ? "啟動子" : "終止子"}。`, "text-slate-400");
          }
          return true;
        }
      }
    }
    return false;
  };

  const performMainAction = (doneCallback) => {
    // 1. Try to place compatible Gene if vector & enzyme are ready
    if (ai.bench.vector && ai.bench.enzyme && !ai.bench.gene) {
      const desiredHost = ai.bench.promoter?.req || ai.bench.terminator?.req;
      let gIdx = ai.hand.findIndex(c =>
        c.type === "gene" &&
        c.sites.includes(ai.bench.enzyme.site) &&
        c.size <= ai.bench.vector.limit &&
        (!desiredHost || c.req === desiredHost)
      );
      if (gIdx === -1) {
        gIdx = ai.hand.findIndex(c =>
          c.type === "gene" && c.sites.includes(ai.bench.enzyme.site) && c.size <= ai.bench.vector.limit
        );
      }
      if (gIdx > -1) {
        const g = ai.hand.splice(gIdx, 1)[0];
        ai.bench.gene = g;
        ai.bench.geneSealed = false;
        ai.bench.geneGuardian = !!g.guardianShield;
        sfx.playLigate();
        logFeed(`🤖 ${ai.scientist.name_zh} 連接了目的基因 ${g.name_zh} (+${g.score}分)！`, "text-emerald-300");
        doneCallback();
        return;
      }
    }

    // 2. Try to place compatible Enzyme for own Vector
    if (ai.bench.vector && !ai.bench.enzyme) {
      const eIdx = ai.hand.findIndex(c => c.type === "enzyme" && ai.bench.vector.sites.includes(c.site));
      if (eIdx > -1) {
        const ez = ai.hand.splice(eIdx, 1)[0];
        ai.bench.enzyme = ez;
        sfx.playLigate();
        logFeed(`🤖 ${ai.scientist.name_zh} 使用 ${ez.name_zh} 為載體開環。`, "text-purple-300");
        doneCallback();
        return;
      }
    }

    // 3. Attack leading opponent with matching Restriction Enzyme
    for (let i = 0; i < ai.hand.length; i++) {
      const card = ai.hand[i];
      if (card.type === "enzyme") {
        const targets = findEnzymeAttackTargets(ai.index, card.site);
        if (targets.length > 0) {
          // Prefer attacking human or highest-progress target
          targets.sort((a, b) => countFilledSlots(b.bench) - countFilledSlots(a.bench));
          const target = targets[0];
          ai.hand.splice(i, 1);
          state.discardPile.push(card);

          if (target.isHuman) {
            if (target.bench.geneGuardian) {
              target.bench.geneGuardian = false;
              sfx.playShield();
              showVFXBanner(`🛡️ 你的 p53 基因組守護盾擋下了 ${ai.scientist.name_zh} 的酶切！`, "purple");
              logFeed(`🛡️ 你的 p53 基因組守護盾破裂，成功吸收了 ${ai.scientist.name_zh} 的 ${card.name_zh}！`, "text-purple-300 font-bold");
              doneCallback();
              return;
            }
            const hasLigase = target.hand.some(c => c.type === "ligase");
            if (hasLigase) {
              promptHumanLigaseReaction(ai, card, doneCallback);
              return;
            } else {
              const destroyed = target.bench.gene;
              target.bench.gene = null;
              target.bench.geneGuardian = false;
              state.discardPile.push(destroyed);
              sfx.playCut();
              triggerScreenShake();
              showVFXBanner(`💥 ${ai.scientist.name_zh} 用 ${card.name_zh} 摧毀了你的 ${destroyed.name_zh}！`, "rose");
              logFeed(`💥 警告！${ai.scientist.name_zh} 打出 ${card.name_zh}，降解了你的 ${destroyed.name_zh}！`, "text-rose-400 font-bold");
              doneCallback();
              return;
            }
          } else {
            // AI vs AI attack (p53 shield -> T4 ligase)
            if (target.bench.geneGuardian) {
              target.bench.geneGuardian = false;
              sfx.playShield();
              logFeed(`🛡️ ${target.scientist.name_zh} 的 p53 守護盾擋下了 ${ai.scientist.name_zh} 的酶切攻擊！`, "text-purple-300");
            } else {
              const tLigIdx = target.hand.findIndex(c => c.type === "ligase");
              if (tLigIdx > -1) {
                state.discardPile.push(target.hand.splice(tLigIdx, 1)[0]);
                sfx.playShield();
                logFeed(`🛡️ ${target.scientist.name_zh} 用 T4 連接酶擋下了 ${ai.scientist.name_zh} 的酶切攻擊！`, "text-purple-300");
              } else {
                const destroyed = target.bench.gene;
                target.bench.gene = null;
                target.bench.geneGuardian = false;
                state.discardPile.push(destroyed);
                sfx.playCut();
                logFeed(`✂️ ${ai.scientist.name_zh} 用 ${card.name_zh} 摧毀了 ${target.scientist.name_zh} 的 ${destroyed.name_zh}！`, "text-rose-300");
              }
            }
            doneCallback();
            return;
          }
        }
      }
    }

    // 4. Attack with CRISPR-Cas12a or Cas9
    const crisprIdx = ai.hand.findIndex(c => c.type === "cas12a" || c.type === "cas9");
    if (crisprIdx > -1) {
      const targets = findCrisprTargets(ai.index);
      if (targets.length > 0) {
        targets.sort((a, b) => countFilledSlots(b.bench) - countFilledSlots(a.bench));
        const target = targets[0];
        const card = ai.hand.splice(crisprIdx, 1)[0];
        state.discardPile.push(card);
        sfx.playCut();

        if (card.type === "cas12a") {
          if (target.bench.promoter) { state.discardPile.push(target.bench.promoter); target.bench.promoter = null; }
          if (target.bench.terminator) { state.discardPile.push(target.bench.terminator); target.bench.terminator = null; }
          if (target.isHuman) {
            triggerScreenShake();
            showVFXBanner(`⚡ ${ai.scientist.name_zh} 發動特別版 Cas12a，同時摧毀了你的啟動與終止子！`, "rose");
          }
          logFeed(`⚡ ${ai.scientist.name_zh} 發動特別版 Cas12a，清空了 ${target.scientist.name_zh} 的暗置啟動與終止子！`, "text-rose-400 font-bold");
        } else {
          const slots = [];
          if (target.bench.promoter) slots.push("promoter");
          if (target.bench.terminator) slots.push("terminator");
          const chosen = slots[Math.floor(Math.random() * slots.length)];
          const destroyed = target.bench[chosen];
          target.bench[chosen] = null;
          state.discardPile.push(destroyed);
          if (target.isHuman) {
            triggerScreenShake();
            showVFXBanner(`✂️ ${ai.scientist.name_zh} 用 CRISPR-Cas9 破壞了你的 ${destroyed.name_zh}！`, "rose");
          }
          logFeed(`✂️ ${ai.scientist.name_zh} 使用 CRISPR-Cas9 破壞了 ${target.scientist.name_zh} 的暗置組件！`, "text-rose-400");
        }
        doneCallback();
        return;
      }
    }

    // 5. Fallback: fix mismatched promoter OR terminator!
    if (ai.bench.gene) {
      if (ai.bench.promoter && ai.bench.promoter.req !== ai.bench.gene.req) {
        const fixIdx = ai.hand.findIndex(c => c.type === "promoter" && c.req === ai.bench.gene.req);
        if (fixIdx > -1) {
          state.discardPile.push(ai.bench.promoter);
          ai.bench.promoter = ai.hand.splice(fixIdx, 1)[0];
          logFeed(`🤖 ${ai.scientist.name_zh} 替換修正了暗置啟動子。`, "text-slate-400");
        }
      } else if (ai.bench.terminator && ai.bench.terminator.req !== ai.bench.gene.req) {
        const fixIdx = ai.hand.findIndex(c => c.type === "terminator" && c.req === ai.bench.gene.req);
        if (fixIdx > -1) {
          state.discardPile.push(ai.bench.terminator);
          ai.bench.terminator = ai.hand.splice(fixIdx, 1)[0];
          logFeed(`🤖 ${ai.scientist.name_zh} 替換修正了暗置終止子。`, "text-slate-400");
        }
      }
    }

    doneCallback();
  };

  const finishAITurn = () => {
    if (state.roundEnded) return;
    // Enforce hand limit (Stanley Miller = 8, others = 7)
    const maxH = getMaxHand(ai);
    while (ai.hand.length > maxH) {
      state.discardPile.push(ai.hand.pop());
    }
    updateUI();

    // Check if AI completed a valid 5-card plasmid!
    if (validateBench(ai.bench).valid) {
      setTimeout(() => runVerificationAssay(ai), aiDelay(520));
      return;
    }

    state.aiTimer = setTimeout(() => advanceToNextPlayer(), aiDelay(560));
  };

  if (CONFIG.playstyle === "dual") {
    performBuildFree();
    updateUI();
    state.aiTimer = setTimeout(() => {
      if (state.roundEnded) return;
      if (validateBench(ai.bench).valid) {
        runVerificationAssay(ai);
        return;
      }
      performMainAction(finishAITurn);
    }, aiDelay(460));
  } else {
    // Single-Action Mode (fixed!): intercept opponents at 4/5 slots before routine free builds!
    const urgentTarget = state.players.some(x => x.index !== ai.index && countFilledSlots(x.bench) >= 4);
    if (urgentTarget && ai.hand.some(c => c.type === "cas12a" || c.type === "cas9" || (c.type === "enzyme" && findEnzymeAttackTargets(ai.index, c.site).length > 0))) {
      performMainAction(finishAITurn);
    } else if (!performBuildFree()) {
      performMainAction(finishAITurn);
    } else {
      finishAITurn();
    }
  }
}

function countFilledSlots(bench) {
  return ["vector", "enzyme", "promoter", "gene", "terminator"].filter(s => !!bench[s]).length;
}

// --- UI RENDERING ---
function updateUI() {
  if (!state.players.length) return;
  const human = state.players[0];

  document.getElementById("deck-count").innerText = state.deck.length;
  document.getElementById("discard-count").innerText = state.discardPile.length;
  document.getElementById("player-hand-size").innerText = `${human.hand.length} / ${getMaxHand(human)}`;
  document.getElementById("header-player-score").innerText = human.score;

  // Render Human Bench (5 Real-Art Slots)
  renderHumanSlot("vector", human.bench.vector, false);
  renderHumanSlot("enzyme", human.bench.enzyme, false);
  renderHumanSlot("promoter", human.bench.promoter, true);
  renderHumanSlot("gene", human.bench.gene, false, human.bench.geneSealed, human.bench.geneGuardian);
  renderHumanSlot("terminator", human.bench.terminator, true);

  // Render Live Circular Plasmid SVG
  renderPlasmidVisualizer(human.bench);

  // Render Player Hand with Clean Capsule Strip BELOW Artwork + Double-Click & Drag-to-Bench
  const handBox = document.getElementById("hand-container");
  handBox.innerHTML = "";
  human.hand.forEach((card, idx) => {
    const mentorCls = getCardMentorStatus(card, human.bench);
    const unit = document.createElement("div");
    unit.className = "card-unit playable-unit w-28 sm:w-32 cursor-grab active:cursor-grabbing";
    unit.draggable = state.currentTurnIndex === 0 && !state.roundEnded;
    unit.title = "點擊檢視 / 雙擊或拖曳快速裝配 | Click to inspect / Double-click or drag to bench";
    unit.innerHTML = `
      <div class="art-card w-full ${mentorCls}">
        <img src="${card.img}" alt="${card.name}" loading="lazy" draggable="false" />
      </div>
      ${getCardPipsHTML(card)}
    `;
    unit.onclick = () => openCardModal(card, idx, false);
    unit.ondblclick = (e) => {
      e.stopPropagation();
      tryQuickAssembleCard(idx);
    };
    unit.ondragstart = (e) => {
      e.dataTransfer.setData("text/plain", String(idx));
      highlightValidDropSlot(card, true);
    };
    unit.ondragend = () => highlightValidDropSlot(card, false);
    handBox.appendChild(unit);
  });

  // Render Scientist Passive Bar + Interactive Triggers
  renderScientistPassiveBar(human);

  // Render Mulligan Button (Standard Setup, Turn 1, no Vector)
  const mulBar = document.getElementById("mulligan-bar");
  if (mulBar) {
    const showMull = !CONFIG.quickSetup && !state.mulliganUsed && state.currentTurnIndex === 0 &&
      state.turnCountInRound === 1 && !human.bench.vector && !human.hand.some(c => c.type === "vector");
    mulBar.classList.toggle("hidden", !showMull);
  }

  // Render Opponents + 5-slot mini progress lights
  state.players.slice(1).forEach(ai => {
    const scoreEl = document.getElementById(`ai-score-${ai.index}`);
    const handEl = document.getElementById(`ai-hand-${ai.index}`);
    const panelEl = document.getElementById(`ai-panel-${ai.index}`);
    const progEl = document.getElementById(`ai-progress-${ai.index}`);
    if (scoreEl) scoreEl.innerText = `${ai.score} / ${CONFIG.targetScore} pts`;
    if (handEl) handEl.innerText = `${ai.hand.length} 張`;
    if (panelEl) {
      panelEl.className = state.currentTurnIndex === ai.index
        ? "bg-slate-900/95 border-2 border-amber-400/70 rounded-2xl p-3 shadow-[0_0_20px_rgba(251,191,36,0.2)] transition-all"
        : "bg-slate-950/75 border border-slate-800 rounded-2xl p-3 transition-all";
    }
    if (progEl) {
      progEl.innerHTML = ["vector", "enzyme", "promoter", "gene", "terminator"].map(s => {
        const filled = !!ai.bench[s];
        const color = !filled ? "bg-slate-800" : ((s === "promoter" || s === "terminator") ? "bg-amber-400" : "bg-emerald-400");
        return `<div class="h-1 rounded-full ${color}"></div>`;
      }).join("");
    }
    renderAIBenchSlots(ai);
  });

  // Render Action Budget Pills & Turn Indicator
  const isHumanTurn = state.currentTurnIndex === 0 && !state.roundEnded;
  const turnEl = document.getElementById("turn-indicator");
  const handSec = document.getElementById("hand-section");
  const verifyBtn = document.getElementById("verify-btn");
  const endBtn = document.getElementById("end-turn-btn");
  const badgesBox = document.getElementById("action-badges-container");

  if (isHumanTurn) {
    turnEl.innerText = "✨ 你的回合 / YOUR TURN";
    turnEl.className = "text-xs font-extrabold text-emerald-400 mt-0.5";
    handSec.style.opacity = "1";
    handSec.style.pointerEvents = "auto";
    endBtn.disabled = false;
  } else {
    const cur = state.players[state.currentTurnIndex];
    turnEl.innerText = state.roundEnded ? "🏆 本輪結算中" : `⏳ ${cur?.scientist.name_zh || "對手"} 實驗操作中...`;
    turnEl.className = "text-xs font-extrabold text-amber-400 mt-0.5";
    handSec.style.opacity = "0.55";
    handSec.style.pointerEvents = "none";
    endBtn.disabled = true;
  }

  // Action Budget Badges
  if (CONFIG.playstyle === "dual") {
    badgesBox.innerHTML = `
      <span class="px-2.5 py-1 rounded-lg text-[11px] font-extrabold border ${
        state.freeBuildLeft > 0 && isHumanTurn
          ? "bg-cyan-500/15 border-cyan-400/50 text-cyan-300"
          : "bg-slate-900 border-slate-800 text-slate-500 line-through"
      }">⚡ 基礎建設 Free Build ${isHumanTurn ? state.freeBuildLeft : 0}/1</span>
      <span class="px-2.5 py-1 rounded-lg text-[11px] font-extrabold border ${
        state.mainActionLeft > 0 && isHumanTurn
          ? "bg-amber-500/15 border-amber-400/50 text-amber-300"
          : "bg-slate-900 border-slate-800 text-slate-500 line-through"
      }">🔥 核心操作 Main ${isHumanTurn ? state.mainActionLeft : 0}/1</span>
    `;
  } else {
    badgesBox.innerHTML = `
      <span class="px-2.5 py-1 rounded-lg text-[11px] font-extrabold border ${
        state.singleActionLeft > 0 && isHumanTurn
          ? "bg-emerald-500/15 border-emerald-400/50 text-emerald-300"
          : "bg-slate-900 border-slate-800 text-slate-500 line-through"
      }">🎯 精準行動 Action ${isHumanTurn ? state.singleActionLeft : 0}/1</span>
    `;
  }

  // Verify button state + Bench Status Label
  const v = validateBench(human.bench);
  const full = isBenchFull(human.bench);
  verifyBtn.disabled = !isHumanTurn || !full;

  const statusEl = document.getElementById("player-bench-status");
  if (v.valid) {
    statusEl.innerText = "✓ 5/5 科學邏輯完全相容！";
    statusEl.className = "text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/40 animate-pulse";
  } else if (full) {
    statusEl.innerText = `⚠ 存在衝突：${v.reasons[0]}`;
    statusEl.className = "text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/40";
  } else {
    statusEl.innerText = `進度 ${countFilledSlots(human.bench)} / 5`;
    statusEl.className = "text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-800 text-slate-300";
  }
}

function renderHumanSlot(slotKey, card, isSecret, isSealed = false, isGuardian = false) {
  const slotBox = document.getElementById(`slot-${slotKey}`);
  const emptyEl = document.getElementById(`slot-${slotKey}-empty`);
  const filledEl = document.getElementById(`slot-${slotKey}-filled`);

  slotBox.classList.remove("slot-ready", "slot-warn", "slot-sealed");

  if (!card) {
    emptyEl.classList.remove("hidden");
    filledEl.classList.add("hidden");
    filledEl.innerHTML = "";
    return;
  }

  emptyEl.classList.add("hidden");
  filledEl.classList.remove("hidden");
  slotBox.classList.add("slot-ready");
  if (isSealed || isGuardian) slotBox.classList.add("slot-sealed");

  filledEl.innerHTML = `
    <div class="card-unit w-full cursor-pointer" title="點擊檢視卡牌詳情">
      <div class="art-card w-full relative group">
        <img src="${card.img}" alt="${card.name}" />
        ${isSecret ? `<div class="absolute top-1.5 right-1.5 bg-amber-400 text-slate-950 text-[8px] font-black px-1.5 py-0.5 rounded shadow z-10">暗置</div>` : ""}
        ${isSealed ? `<div class="absolute bottom-1.5 inset-x-1.5 bg-purple-600/95 text-white text-[9px] font-black text-center py-0.5 rounded shadow z-10"><i class="fa-solid fa-shield-halved mr-0.5"></i>T4 封裝</div>` : ""}
      </div>
      ${getCardPipsHTML(card, isGuardian)}
    </div>
  `;
  filledEl.querySelector(".card-unit").onclick = () => openCardModal(card, null, true);
}

function renderAIBenchSlots(ai) {
  const box = document.getElementById(`ai-slots-${ai.index}`);
  if (!box) return;
  box.innerHTML = "";
  const slots = ["vector", "enzyme", "promoter", "gene", "terminator"];
  const labels = ["載", "酶", "啟", "基", "終"];

  slots.forEach((slot, i) => {
    const card = ai.bench[slot];
    const cell = document.createElement("div");
    if (!card) {
      cell.className = "aspect-[57/87] rounded-lg border border-dashed border-slate-800 bg-slate-900/50 flex items-center justify-center text-[10px] font-bold text-slate-600";
      cell.innerText = labels[i];
    } else if ((slot === "promoter" || slot === "terminator") && !state.roundEnded) {
      // Face-down official BACK.jpg!
      cell.className = "aspect-[57/87] rounded-lg overflow-hidden border border-cyan-500/40 shadow relative";
      cell.title = "對手暗置組件（驗證時才會公開）";
      cell.innerHTML = `<img src="${CARD_BACK_IMG}" class="w-full h-full object-cover" />`;
    } else {
      cell.className = "aspect-[57/87] rounded-lg overflow-hidden border border-slate-600 cursor-pointer hover:scale-105 transition-transform relative";
      cell.title = `${card.name_zh}（點擊放大檢視）`;
      cell.innerHTML = `<img src="${card.img}" class="w-full h-full object-cover" />`;
      cell.onclick = () => openCardModal(card, null, true);
    }
    box.appendChild(cell);
  });
}

// --- LIVE CIRCULAR PLASMID RING (HIGH-RES PNG IMAGE — ZERO SVG!) ---
function renderPlasmidVisualizer(bench) {
  const img = document.getElementById("plasmid-ring-img");
  const topTxt = document.getElementById("plasmid-ring-top");
  const subTxt = document.getElementById("plasmid-ring-sub");
  const seqTxt = document.getElementById("plasmid-ring-seq");

  const filled = countFilledSlots(bench);
  const v = validateBench(bench);

  if (img) {
    img.classList.toggle("plasmid-spin", v.valid);
    if (filled === 0) {
      img.style.opacity = "0.28";
      img.style.filter = "grayscale(65%)";
    } else if (v.valid) {
      img.style.opacity = "1";
      img.style.filter = "drop-shadow(0 0 18px rgba(52,211,153,0.75)) brightness(1.12)";
    } else {
      img.style.opacity = String(0.42 + filled * 0.12);
      img.style.filter = "drop-shadow(0 0 12px rgba(34,211,238,0.42))";
    }
  }

  if (topTxt) {
    topTxt.textContent = `${filled} / 5`;
    topTxt.className = `font-mono text-sm font-black ${v.valid ? "text-emerald-300" : "text-white"}`;
  }
  if (subTxt) {
    subTxt.textContent = v.valid ? "READY!" : (bench.enzyme ? bench.enzyme.site : (bench.vector ? `${bench.vector.limit}kb` : "EMPTY"));
    subTxt.className = `text-[9px] font-extrabold tracking-wide ${v.valid ? "text-emerald-300" : "text-cyan-300"}`;
  }
  if (seqTxt) {
    seqTxt.textContent = bench.enzyme?.seq ? bench.enzyme.seq.replace("5'-", "").replace("-3'", "") : "";
  }

  // Update Telemetry Readout
  const capEl = document.getElementById("tel-capacity");
  const hostEl = document.getElementById("tel-host");
  const scoreEl = document.getElementById("tel-score");

  if (bench.vector) {
    const used = bench.gene ? bench.gene.size : 0;
    const over = used > bench.vector.limit;
    capEl.innerText = `${used} / ${bench.vector.limit} kb (${bench.vector.sites.join("/")})`;
    capEl.className = `mono font-bold ${over ? "text-rose-400" : "text-cyan-300"}`;
  } else {
    capEl.innerText = "--";
    capEl.className = "mono text-slate-500 font-bold";
  }

  const hosts = [bench.promoter?.req, bench.gene?.req, bench.terminator?.req].filter(Boolean);
  if (hosts.length === 0) {
    hostEl.innerText = "尚未鎖定";
    hostEl.className = "font-bold text-slate-400";
  } else if (new Set(hosts).size === 1) {
    const isProk = hosts[0] === "Prokaryotic";
    hostEl.innerText = isProk ? "✓ 原核 PROK" : "✓ 真核 EUK";
    hostEl.className = `font-bold ${isProk ? "text-amber-300" : "text-fuchsia-300"}`;
  } else {
    hostEl.innerText = "⚠ 原核/真核衝突";
    hostEl.className = "font-bold text-rose-400";
  }

  const estScore = ["vector", "enzyme", "promoter", "gene", "terminator"]
    .reduce((acc, k) => acc + (bench[k]?.score || 0), 0);
  scoreEl.innerText = `${estScore} pts`;
}

// --- SCOREBOARD & TOURNAMENT WINNER ---
function toggleScoreboard() {
  const modal = document.getElementById("scoreboard-modal");
  if (!modal.classList.contains("hidden")) {
    modal.classList.add("hidden");
    return;
  }
  const container = document.getElementById("scoreboard-rows-container");
  container.innerHTML = "";
  const sorted = [...state.players].sort((a, b) => b.score - a.score);

  sorted.forEach((p, rank) => {
    const pct = Math.min(100, Math.round((p.score / CONFIG.targetScore) * 100));
    const row = document.createElement("div");
    row.className = `p-3 rounded-2xl border ${p.isHuman ? "bg-emerald-950/25 border-emerald-500/40" : "bg-slate-950/70 border-slate-800"}`;
    row.innerHTML = `
      <div class="flex justify-between items-center mb-1.5">
        <div class="flex items-center gap-2.5">
          <span class="font-mono font-black text-xs text-slate-400">#${rank + 1}</span>
          ${sciBadgeHTML(p.scientist, "w-7 h-7 text-[10px]")}
          <div>
            <div class="text-xs font-extrabold text-white">${p.scientist.name_zh} ${p.isHuman ? '<span class="text-[10px] text-emerald-400">(你)</span>' : ""}</div>
            <div class="text-[10px] text-slate-400">${p.scientist.title_zh}</div>
          </div>
        </div>
        <span class="font-mono font-black text-sm text-amber-300">${p.score} pts</span>
      </div>
      <div class="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
        <div class="h-full bg-gradient-to-r from-cyan-400 to-emerald-400 rounded-full transition-all" style="width:${pct}%"></div>
      </div>
    `;
    container.appendChild(row);
  });

  modal.classList.remove("hidden");
}

function showTournamentWinner(winner) {
  sfx.playWin();
  document.getElementById("tourney-winner-name").innerText = `${winner.scientist.name_zh} (${winner.scientist.name})`;
  document.getElementById("tourney-winner-score").innerText = `聯賽最終得分：${winner.score} 分（目標 ${CONFIG.targetScore} 分・共歷經 ${state.round} 輪競速）`;

  document.getElementById("breakthrough-report-content").innerHTML = `
    <div class="text-amber-300 font-black text-sm border-b border-slate-800 pb-2">
      <i class="fa-solid fa-newspaper mr-1.5"></i> 諾貝爾級合成生物學成果公報 / Nobel-Scale Breakthrough Report
    </div>
    <p><strong class="text-cyan-300">傳奇生平 / Pioneer Bio：</strong>${winner.scientist.bio_zh}<br/><span class="text-slate-400">${winner.scientist.bio}</span></p>
    <p><strong class="text-emerald-300">聯賽突破 / Breakthrough：</strong>${winner.scientist.breakthrough_zh}<br/><span class="text-slate-400">${winner.scientist.breakthrough_en || ""}</span></p>
  `;
  document.getElementById("tournament-over-modal").classList.remove("hidden");
}

function restartTournamentModeFull() {
  document.getElementById("tournament-over-modal").classList.add("hidden");
  document.getElementById("setup-screen").classList.remove("hidden");
}

// --- BIO-WIKI ENCYCLOPEDIA ---
function toggleWiki() {
  document.getElementById("wiki-drawer").classList.toggle("hidden");
}

function renderWiki(category) {
  document.querySelectorAll(".wiki-tab").forEach(btn => {
    const active = btn.dataset.cat === category;
    btn.className = active
      ? "wiki-tab px-3 py-1.5 rounded-lg text-xs font-black bg-cyan-400 text-slate-950 transition-colors"
      : "wiki-tab px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors";
  });

  const grid = document.getElementById("wiki-cards-grid");
  grid.innerHTML = "";

  const filtered = BIO_WIKI_CARDS.filter(c => {
    if (category === "all") return true;
    if (category === "enzyme") return c.type === "enzyme" || c.type === "ligase";
    if (category === "crispr") return c.type === "cas9" || c.type === "cas12a";
    return c.type === category;
  });

  filtered.forEach(c => {
    const item = document.createElement("div");
    item.className = "bg-slate-900/75 border border-slate-800 rounded-2xl p-3.5 flex gap-3.5 items-start hover:border-cyan-500/40 transition-colors";
    item.innerHTML = `
      <div class="w-24 shrink-0 art-card"><img src="${c.img}" alt="${c.name}" loading="lazy" /></div>
      <div class="min-w-0 space-y-1.5">
        <div class="flex flex-wrap items-center gap-1.5">
          <span class="text-xs font-black text-white">${c.name_zh}</span>
          <span class="text-[10px] text-slate-400 font-semibold">(${c.name})</span>
          <span class="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-300">${c.score} pts</span>
        </div>
        <p class="text-[11px] text-cyan-300 leading-snug">${c.desc_zh}</p>
        <p class="text-[10.5px] text-slate-400 leading-snug">${c.desc_en}</p>
        <div class="text-[11px] text-slate-200 leading-relaxed border-t border-slate-800 pt-1.5 space-y-1">
          <p><span class="text-emerald-400 font-bold">🔬 原理 / Science：</span>${c.edu_zh}</p>
          <p class="text-[10.5px] text-emerald-200/75">${c.edu_en}</p>
        </div>
      </div>
    `;
    grid.appendChild(item);
  });
}

// --- UTILITIES, VFX & TOGGLES ---
function toggleGuide() {
  document.getElementById("guide-drawer").classList.toggle("translate-x-full");
}

function toggleMentorMode() {
  CONFIG.mentorMode = !CONFIG.mentorMode;
  document.body.classList.toggle("hide-pips", !CONFIG.mentorMode);
  updateMentorToggleBtn();
  updateUI();
}

function updateMentorToggleBtn() {
  const btn = document.getElementById("btn-mentor-toggle");
  if (!btn) return;
  if (CONFIG.mentorMode) {
    btn.className = "bg-slate-900 hover:bg-slate-800 border border-cyan-500/50 px-2.5 py-1.5 rounded-xl font-bold flex items-center gap-1.5 text-cyan-300 transition-colors";
    btn.innerHTML = `<i class="fa-solid fa-graduation-cap"></i> <span class="hidden md:inline">導師:ON</span>`;
  } else {
    btn.className = "bg-slate-900 hover:bg-slate-800 border border-slate-700 px-2.5 py-1.5 rounded-xl font-bold flex items-center gap-1.5 text-slate-500 transition-colors";
    btn.innerHTML = `<i class="fa-solid fa-graduation-cap"></i> <span class="hidden md:inline">導師:OFF</span>`;
  }
}

function cycleSpeed() {
  if (CONFIG.aiSpeed === 2) CONFIG.aiSpeed = 0;
  else if (CONFIG.aiSpeed === 0) CONFIG.aiSpeed = 1;
  else CONFIG.aiSpeed = 2;
  const lbl = document.getElementById("speed-label");
  if (lbl) lbl.innerText = CONFIG.aiSpeed === 0 ? "即時" : `${CONFIG.aiSpeed}×`;
}

function cycleLang() {
  if (CONFIG.lang === "both") CONFIG.lang = "zh";
  else if (CONFIG.lang === "zh") CONFIG.lang = "en";
  else CONFIG.lang = "both";
  document.body.classList.remove("lang-zh", "lang-en");
  if (CONFIG.lang === "zh") document.body.classList.add("lang-zh");
  if (CONFIG.lang === "en") document.body.classList.add("lang-en");
  const lbl = document.getElementById("lang-label");
  if (lbl) lbl.innerText = CONFIG.lang === "both" ? "雙語" : (CONFIG.lang === "zh" ? "繁中" : "EN");
}

function useMulligan() {
  if (state.mulliganUsed || state.currentTurnIndex !== 0) return;
  const human = state.players[0];
  state.mulliganUsed = true;
  const old = [...human.hand];
  human.hand = [];
  state.deck.push(...old);
  shuffle(state.deck);
  drawCards(human, old.length);
  sfx.playLigate();
  logFeed("🔄 已使用免費起手重抽（Mulligan），重新抽取手牌！", "text-amber-300 font-bold");
  updateUI();
}

function renderScientistPassiveBar(human) {
  const bar = document.getElementById("scientist-passive-bar");
  if (!bar) return;
  const sc = human.scientist;
  const isTurn = state.currentTurnIndex === 0 && !state.roundEnded;
  let actionBtn = "";

  if (sc.id === "franklin" && isTurn && !human.passivesUsed.franklinPeek && !human.bench.enzyme && state.deck.length > 0) {
    actionBtn = `<button onclick="useFranklinPeek()" class="shrink-0 px-2 py-0.5 rounded bg-rose-500/25 hover:bg-rose-500/40 border border-rose-400/50 text-rose-200 font-black text-[10px]">偷看牌頂</button>`;
  } else if (sc.id === "crick" && isTurn && !human.passivesUsed.crickSwap &&
    human.hand.some(c => c.type === "promoter" || c.type === "terminator") &&
    state.discardPile.some(c => c.type === "promoter" || c.type === "terminator")) {
    actionBtn = `<button onclick="useCrickSwap()" class="shrink-0 px-2 py-0.5 rounded bg-teal-500/25 hover:bg-teal-500/40 border border-teal-400/50 text-teal-200 font-black text-[10px]">棄牌互換</button>`;
  }

  bar.innerHTML = `
    <span class="leading-snug"><strong class="text-amber-300">★ ${sc.name_zh}：</strong><span class="zh-only">${sc.passive_zh}</span><span class="en-only">${sc.passive_en}</span></span>
    ${actionBtn}
  `;
}

function useFranklinPeek() {
  const human = state.players[0];
  if (human.passivesUsed.franklinPeek || state.deck.length === 0) return;
  human.passivesUsed.franklinPeek = true;
  const topCard = state.deck[state.deck.length - 1];

  document.getElementById("passive-modal-title").innerText = "★ 富蘭克林：結構洞察（偷看牌庫頂）";
  document.getElementById("passive-modal-desc").innerText = `牌庫頂是「${topCard.name_zh}」，要留在牌頂或放回牌底？`;
  document.getElementById("passive-modal-body").innerHTML = `<div class="card-unit w-32"><div class="art-card w-full"><img src="${topCard.img}" /></div>${getCardPipsHTML(topCard)}</div>`;
  document.getElementById("passive-modal-actions").innerHTML = `
    <button onclick="finishFranklinPeek(true)" class="px-4 py-2 rounded-xl bg-emerald-500 text-slate-950 font-black text-xs">保留牌頂 Keep Top</button>
    <button onclick="finishFranklinPeek(false)" class="px-4 py-2 rounded-xl bg-slate-700 text-white font-bold text-xs">放回牌底 Sink Bottom</button>
  `;
  document.getElementById("passive-modal").classList.remove("hidden");
}

function finishFranklinPeek(keep) {
  document.getElementById("passive-modal").classList.add("hidden");
  if (!keep && state.deck.length > 1) {
    const top = state.deck.pop();
    state.deck.unshift(top);
    logFeed("★ 富蘭克林將牌庫頂卡牌沉至牌底。", "text-rose-300");
  } else {
    logFeed("★ 富蘭克林檢視並保留了牌庫頂卡牌。", "text-rose-300");
  }
  updateUI();
}

function useCrickSwap() {
  const human = state.players[0];
  if (human.passivesUsed.crickSwap) return;
  const handTargets = human.hand.map((c, idx) => ({ c, idx })).filter(x => x.c.type === "promoter" || x.c.type === "terminator");
  const discTargets = state.discardPile.map((c, idx) => ({ c, idx })).filter(x => x.c.type === "promoter" || x.c.type === "terminator");
  if (!handTargets.length || !discTargets.length) return;

  document.getElementById("passive-modal-title").innerText = "★ 克里克：轉錄校正（從棄牌堆取回）";
  document.getElementById("passive-modal-desc").innerText = "選擇要從棄牌堆取回手牌的啟動子或終止子（將自動換出手牌第一張同類卡）：";
  const body = document.getElementById("passive-modal-body");
  body.innerHTML = "";
  discTargets.forEach(dt => {
    const w = document.createElement("div");
    w.className = "card-unit playable-unit w-24 cursor-pointer";
    w.innerHTML = `<div class="art-card w-full"><img src="${dt.c.img}" /></div>${getCardPipsHTML(dt.c)}`;
    w.onclick = () => {
      human.passivesUsed.crickSwap = true;
      const outIdx = handTargets[0].idx;
      const outCard = human.hand.splice(outIdx, 1)[0];
      const inIdx = state.discardPile.indexOf(dt.c);
      const inCard = state.discardPile.splice(inIdx, 1)[0];
      human.hand.push(inCard);
      state.discardPile.push(outCard);
      document.getElementById("passive-modal").classList.add("hidden");
      sfx.playLigate();
      logFeed(`★ 克里克互換：以 ${outCard.name_zh} 換回 ${inCard.name_zh}！`, "text-teal-300 font-bold");
      updateUI();
    };
    body.appendChild(w);
  });
  document.getElementById("passive-modal-actions").innerHTML = `<button onclick="document.getElementById('passive-modal').classList.add('hidden')" class="px-4 py-1.5 rounded-xl bg-slate-800 text-slate-300 text-xs font-bold">取消 Cancel</button>`;
  document.getElementById("passive-modal").classList.remove("hidden");
}

function toggleMute() {
  sfx.muted = !sfx.muted;
  const btn = document.getElementById("btn-mute");
  btn.innerHTML = sfx.muted ? `<i class="fa-solid fa-volume-xmark text-rose-400"></i>` : `<i class="fa-solid fa-volume-high"></i>`;
}

function triggerScreenShake() {
  const root = document.getElementById("arena-root");
  if (!root) return;
  root.classList.remove("fx-shake");
  void root.offsetWidth;
  root.classList.add("fx-shake");
}

function showVFXBanner(text, theme = "cyan") {
  const layer = document.getElementById("vfx-layer");
  const styles = {
    cyan: "bg-cyan-950/95 border-cyan-400 text-cyan-200 shadow-cyan-500/30",
    emerald: "bg-emerald-950/95 border-emerald-400 text-emerald-200 shadow-emerald-500/30",
    purple: "bg-purple-950/95 border-purple-400 text-purple-200 shadow-purple-500/30",
    rose: "bg-rose-950/95 border-rose-400 text-rose-200 shadow-rose-500/30",
    amber: "bg-amber-950/95 border-amber-400 text-amber-200 shadow-amber-500/30"
  };
  const el = document.createElement("div");
  el.className = `fixed top-20 left-1/2 px-6 py-3 rounded-2xl border-2 font-black text-xs sm:text-sm shadow-2xl vfx-banner-anim whitespace-nowrap max-w-[92vw] truncate ${styles[theme] || styles.cyan}`;
  el.innerText = text;
  layer.appendChild(el);
  setTimeout(() => el.remove(), 1950);
}

function clearLogFeed() {
  const feed = document.getElementById("log-feed");
  if (feed) feed.innerHTML = "";
}

// --- QUICK ASSEMBLE: DOUBLE-CLICK & DRAG-AND-DROP ---
let dropZonesInitialized = false;
function initBenchDropZones() {
  if (dropZonesInitialized) return;
  dropZonesInitialized = true;
  ["vector", "enzyme", "promoter", "gene", "terminator"].forEach(slotKey => {
    const el = document.getElementById(`slot-${slotKey}`);
    if (!el) return;
    el.ondragover = (e) => {
      e.preventDefault();
    };
    el.ondrop = (e) => {
      e.preventDefault();
      highlightValidDropSlot(null, false);
      const raw = e.dataTransfer.getData("text/plain");
      const idx = parseInt(raw, 10);
      if (!Number.isNaN(idx)) {
        tryQuickAssembleCard(idx, slotKey);
      }
    };
  });
}

function highlightValidDropSlot(card, active) {
  ["vector", "enzyme", "promoter", "gene", "terminator"].forEach(slotKey => {
    const el = document.getElementById(`slot-${slotKey}`);
    if (!el) return;
    if (active && card && card.type === slotKey) {
      el.classList.add("drop-target-active");
    } else {
      el.classList.remove("drop-target-active");
    }
  });
}

function tryQuickAssembleCard(handIndex, droppedSlot = null) {
  if (state.currentTurnIndex !== 0 || state.roundEnded) return;
  const human = state.players[0];
  const card = human.hand[handIndex];
  if (!card) return;
  const b = human.bench;

  // Allow dropping T4 DNA Ligase onto the Gene slot to seal!
  if (card.type === "ligase" && (droppedSlot === "gene" || !droppedSlot)) {
    const isWatson = human.scientist.id === "watson";
    if ((isWatson || canUseMainAction()) && b.gene && !b.geneSealed) {
      playProactiveLigase(handIndex);
    } else {
      showVFXBanner("💡 T4 連接酶留手牌可免費反制攻擊 / Hold T4 Ligase to counter!", "purple");
    }
    return;
  }

  if (!["vector", "enzyme", "promoter", "gene", "terminator"].includes(card.type)) {
    openCardModal(card, handIndex, false);
    return;
  }
  if (droppedSlot && droppedSlot !== card.type) {
    showVFXBanner(`⚠️ 此卡須放入「${card.type.toUpperCase()}」槽位 / Drop in ${card.type.toUpperCase()} slot`, "amber");
    return;
  }

  if (["vector", "promoter", "terminator"].includes(card.type)) {
    if (!canUseFreeBuild()) {
      showVFXBanner("⚠️ 本回合「基礎建設」次數已用完 / Free Build used", "amber");
      return;
    }
    playBuildCard(handIndex);
    return;
  }

  if (card.type === "enzyme") {
    if (!canUseMainAction()) {
      showVFXBanner("⚠️ 本回合「核心操作」次數已用完 / Main Action used", "amber");
      return;
    }
    if (!b.vector || !b.vector.sites.includes(card.site)) {
      openCardModal(card, handIndex, false); // might want to attack opponent instead!
      return;
    }
    playBuildCard(handIndex);
    return;
  }

  if (card.type === "gene") {
    if (!canUseMainAction()) {
      showVFXBanner("⚠️ 本回合「核心操作」次數已用完 / Main Action used", "amber");
      return;
    }
    if (!b.vector || !b.enzyme || !card.sites.includes(b.enzyme.site)) {
      showVFXBanner("⚠️ 需先開環且切口相容 / Linearize with matching enzyme first", "amber");
      return;
    }
    playBuildCard(handIndex);
  }
}

function logFeed(msgZh, colorClass = "text-slate-300", msgEn = null) {
  const feed = document.getElementById("log-feed");
  if (!feed) return;
  const item = document.createElement("div");
  item.className = `py-1 border-b border-slate-800/50 leading-snug ${colorClass}`;
  let zh = msgZh;
  let en = msgEn;
  if (!en && typeof msgZh === "string" && msgZh.includes(" / ")) {
    const parts = msgZh.split(" / ");
    zh = parts[0];
    en = parts.slice(1).join(" / ");
  }
  if (!en) {
    // Auto-generate clean English summary for common Chinese log lines so EN mode is never blank
    en = zh
      .replace("輪到你了！已抽取", "Your turn! Drew")
      .replace("張卡牌。", "card(s).")
      .replace("行動中", "acting")
      .replace("你暗置裝配了", "Secretly placed")
      .replace("你裝配了", "Placed vector")
      .replace("你以", "Linearized vector with")
      .replace("你將", "Ligated gene")
      .replace("連接至實驗台！", "to bench!")
      .replace("將載體線性化開環！", "!")
      .replace("裝配了載體", "placed vector")
      .replace("暗置放置了一張啟動子。", "placed a hidden Promoter.")
      .replace("暗置放置了一張終止子。", "placed a hidden Terminator.")
      .replace("使用", "used")
      .replace("為載體開環。", "to cut vector.")
      .replace("連接了目的基因", "ligated gene")
      .replace("研究重置：你棄置了", "Discarded")
      .replace("手牌溢出棄置：", "Hand-limit discard:")
      .replace("牌庫已空，自動將棄牌堆重新洗勻配製新牌庫！", "Deck empty — reshuffled discard pile!")
      .replace("驗證成功！", "verified plasmid! ")
      .replace("驗證失敗：", "verification failed: ")
      .replace("原核", "PROK")
      .replace("真核", "EUK")
      .replace("（", " (").replace("）", ")");
  }
  item.innerHTML = `<span class="zh-only">${zh}</span><span class="log-sep">/</span><span class="en-only text-slate-400">${en}</span>`;
  feed.appendChild(item);
  while (feed.children.length > 40) feed.removeChild(feed.firstChild);
  feed.scrollTop = feed.scrollHeight;
}
