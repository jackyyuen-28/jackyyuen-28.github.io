(function (global) {
  "use strict";

  const STORAGE_KEY = "kos_lang";

  const DICT = {
    zh: {
      brand: "KING OF SCIENTISTS",
      aiLabel: "AI",
      bgmTrackLabel: "♫",
      bgmOn: "🎵 音樂:開",
      bgmOff: "🎵 音樂:關",
      sfxOn: "🔊 音效:開",
      sfxOff: "🔊 音效:關",
      langBtn: "🌐 EN",
      controlsBtn: "⌨️ 按鍵",
      movelistBtn: "📜 招式表",
      codexBtn: "🧬 科學殿堂",
      padOn: "🎮 手把:開",
      padOff: "🎮 手把:關",
      fullscreenBtn: "⛶ 全螢幕",
      codexTitle: "🧬 生命科學殿堂",
      codexKicker: "合成生物學與生物醫學檔案庫",
      tabDossier: "🔬 研究檔案",
      tabQuiz: "🧪 原理測驗",
      tabTimeline: "🧬 演化時間軸",
      movelistTitle: "📜 招式與科學機制表",
      movelistKicker: "科學技術與專屬特技一覽",
      controlsTitle: "⌨️ 雙人按鍵設定",
      controlsKicker: "街機格鬥雙人按鍵配置",
      presetSplit: "雙人左右分區 (1P: WASD+ERFCQXZV · 2P: 方向鍵+JKL;UIO+Enter)",
      presetSolo: "單人經典預設 (1P: WASD+JKL;UIO+Space · 2P: 數字鍵)",
      presetNumpad: "數字鍵雙人 (1P: WASD+ERFCQXZV · 2P: 方向鍵+數字鍵)",
      controlsTip: "💡 提示：雙擊左右可前衝；被攻擊時按住下或後可防禦；ATP 達 35% 可發動實驗室支援，達 100% 可施展全螢幕奧義！",
      allDisciplines: "全部",
      discShort_genetics: "遺傳學",
      discShort_biochem: "生物化學",
      discShort_biotech: "生科技術",
      discShort_synbio: "合成生物",
      coreBreakthrough: "🔬 核心成就與突破",
      howItWorks: "⚙️ 科學機制：如何運作？",
      clinicalApp: "🏥 醫學與合成生物學應用",
      impact: "🌍 科學與產業影響",
      keyTerms: "📖 關鍵專有名詞",
      moveScience: "⚔️ 招式與特技原理拆解",
      lightLabel: "輕擊",
      heavyLabel: "重擊",
      sp1Label: "特招 1",
      sp2Label: "專屬特技 (SP2)",
      superLabel: "奧義 (100% ATP)",
      player1Label: "玩家 1",
      player2Label: "玩家 2",
      team1Label: "1P 隊伍",
      team2Label: "2P / CPU 隊伍",
      quizQuestionPrefix: "題目",
      quizScore: "得分",
      quizBest: "最高紀錄",
      quizCorrect: "✅ 回答正確！",
      quizWrong: "❌ 再接再厲！",
      quizNext: "下一題 ➔",
      quizResult: "查看總成績",
      quizDoneTitle: "測驗完成！得分",
      quizBestLine: "個人最佳紀錄",
      quizRetry: "🔄 再挑戰一輪 (隨機抽題)",
      timelineHint: "點擊任一里程碑即可開啟該科學家的研究與醫學應用檔案：",
      selectP1: "選擇 1P 研究團隊",
      selectP2: "選擇 2P / CPU 對手",
      stageSelect: "選擇對戰實驗室舞台",
      randomFight: "🎲 隨機開戰",
      resetTeam: "↺ 重選隊伍",
      backTitle: "◀ 返回首頁",
      randomStage: "🎲 隨機實驗室開戰",
      viewDossier: "🔬 查看研究與醫學檔案",
      synergyActive: "✨ 聯動啟動",
      readyTag: "就緒",
      pendingTag: "待選",
      atpMax: "ATP 100% 滿載!",
      roundPrefix: "第",
      roundSuffix: "回合",
      comboSuffix: "連擊！",
      paradigmClash: "⚡ 範式對撞！",
      paradigmClashSub: "理論正面交鋒，雙方獲得 +15% ATP 能量",
      guardBreak: "💥 防禦破除！",
      guardBreakSub: "破防投擲打破對手防禦姿態",
      eurekaSuper: "⚡ EUREKA 奧義",
      paused: "實驗暫停",
      pausedSub: "按 Esc / P 恢復對戰，或關閉彈窗繼續",
      koTitle: "勝負已分！",
      roundWinSuffix: "勝出本回合！",
      p1Victory: "玩家 1 勝利",
      p2Victory: "玩家 2 勝利",
      cpuVictory: "CPU 勝利",
      postNote: "🔬 賽後醫學與生科應用筆記",
      rematch: "🔄 再戰一場",
      openProfile: "🧬 查閱檔案",
      homeBtn: "🏠 返回首頁",
      nextStage: "➔ 下一關",
      continueEndless: "➔ 繼續挑戰",
      streak: "連勝",
      vsClickHint: "點擊或按任意攻擊鍵立即開始",
      mode_1v1: "1v1 單挑對決",
      modeSub_1v1: "1P 對戰 CPU",
      mode_3v3: "3v3 團隊接力",
      modeSub_3v3: "三人實驗室聯動加成",
      mode_arcade: "街機闖關",
      modeSub_arcade: "四大領域連戰 4 關",
      mode_endless: "無盡挑戰",
      modeSub_endless: "連勝生存模式",
      mode_2p: "2P 同機對戰",
      modeSub_2p: "雙人分割鍵盤對決",
      mode_training: "無塵練習室",
      modeSub_training: "無限 ATP · 自由測試 36 招式",
      titleCodexBtn: "🧬 生命科學殿堂與測驗",
      peerParry: "⚡ 同行評審彈反！",
      peerParrySub: "精準防禦零傷反制，獲得 +15% ATP",
      eurekaChallenge: "🧪 靈感突破挑戰（可選）",
      eurekaSub: "答對下一關開局獲得 +35% ATP 與 +10% 攻擊加成！",
      eurekaSkip: "略過，直接下一關 ➔",
      eurekaContinue: "帶上加成進入下一關 ➔",
      eurekaContinuePlain: "進入下一關 ➔",
      eurekaBuffActive: "✨ 靈感加成：+35 ATP · +10% 攻擊",
      finalBossTag: "👑 FINAL BOSS",
      routeLabel: "選擇科學史路線：",
      route_gene: "🧬 基因密碼",
      route_herbal: "🌿 本草合成",
      route_optics: "✨ 光化學設計",
      route_random: "🎲 隨機連戰",
      badgeClear: "已通關路線徽章",
      trainDummyStand: "木樁: 站立",
      trainDummyGuard: "木樁: 防禦",
      trainDummyCpu: "木樁: AI實戰",
      trainAtpInf: "ATP: 無限",
      trainAtpNorm: "ATP: 正常",
      trainReset: "↺ 重置位置",
      legMove: "移動",
      legLight: "輕",
      legHeavy: "重",
      legSp1: "特1",
      legSp2: "特2",
      legThrow: "投",
      legRoll: "閃",
      legAssist: "支援",
      legSuper: "奧義"
    },
    en: {
      brand: "KING OF SCIENTISTS",
      aiLabel: "AI",
      bgmTrackLabel: "♫",
      bgmOn: "🎵 BGM:ON",
      bgmOff: "🎵 BGM:OFF",
      sfxOn: "🔊 SFX:ON",
      sfxOff: "🔊 SFX:OFF",
      langBtn: "🌐 中文",
      controlsBtn: "⌨️ Controls",
      movelistBtn: "📜 Moves",
      codexBtn: "🧬 Bio-Codex",
      padOn: "🎮 Pad:ON",
      padOff: "🎮 Pad:OFF",
      fullscreenBtn: "⛶ Full",
      codexTitle: "🧬 Bio-Codex",
      codexKicker: "SYNTHETIC BIOLOGY & BIOMEDICAL ARCHIVE",
      tabDossier: "🔬 Dossier",
      tabQuiz: "🧪 Bio-Quiz",
      tabTimeline: "🧬 Timeline",
      movelistTitle: "📜 Command List & Mechanisms",
      movelistKicker: "SCIENTIFIC TECHNIQUE & GIMMICK LIST",
      controlsTitle: "⌨️ Keyboard Mapping",
      controlsKicker: "ARCADE FIGHTER INPUT CONFIGURATION",
      presetSplit: "Dual Split (1P: WASD+ERFCQXZV · 2P: Arrows+JKL;UIO+Enter)",
      presetSolo: "Classic Solo (1P: WASD+JKL;UIO+Space · 2P: Numpad)",
      presetNumpad: "Numpad 2P (1P: WASD+ERFCQXZV · 2P: Arrows+Numpad)",
      controlsTip: "💡 Tip: Double-tap Left/Right to dash; hold Down or Back to guard; use Lab Assist at 35% ATP and MAX Super at 100% ATP!",
      allDisciplines: "All",
      discShort_genetics: "Genetics",
      discShort_biochem: "Biochem",
      discShort_biotech: "Biotech",
      discShort_synbio: "SynBio",
      coreBreakthrough: "🔬 Core Discovery",
      howItWorks: "⚙️ Mechanism: How It Works",
      clinicalApp: "🏥 Clinical & Synthetic Biology Applications",
      impact: "🌍 Impact on Science & Medicine",
      keyTerms: "📖 Key Terminology",
      moveScience: "⚔️ Combat Moves & Gimmick Breakdown",
      lightLabel: "Light",
      heavyLabel: "Heavy",
      sp1Label: "Special 1",
      sp2Label: "Special 2 (Gimmick)",
      superLabel: "MAX Super (100% ATP)",
      player1Label: "Player 1",
      player2Label: "Player 2",
      team1Label: "1P TEAM",
      team2Label: "2P / CPU TEAM",
      quizQuestionPrefix: "Question",
      quizScore: "Score",
      quizBest: "Best",
      quizCorrect: "✅ Correct!",
      quizWrong: "❌ Not quite!",
      quizNext: "Next ➔",
      quizResult: "Final Score",
      quizDoneTitle: "Quiz Complete! Score",
      quizBestLine: "Personal Best",
      quizRetry: "🔄 Play Again (Shuffled)",
      timelineHint: "Click any milestone to open that scientist's research & clinical dossier:",
      selectP1: "SELECT 1P TEAM",
      selectP2: "SELECT 2P / CPU",
      stageSelect: "SELECT LABORATORY STAGE",
      randomFight: "🎲 Random Fight",
      resetTeam: "↺ Reset Team",
      backTitle: "◀ Title",
      randomStage: "🎲 Random Lab",
      viewDossier: "🔬 Open Research & Clinical Dossier",
      synergyActive: "✨ Synergy",
      readyTag: "READY",
      pendingTag: "OPEN",
      atpMax: "ATP 100% MAX!",
      roundPrefix: "ROUND",
      roundSuffix: "",
      comboSuffix: "HIT COMBO!",
      paradigmClash: "⚡ PARADIGM CLASH!",
      paradigmClashSub: "Simultaneous strike! Both gain +15% ATP",
      guardBreak: "💥 GUARD BREAK!",
      guardBreakSub: "Unblockable throw shatters opponent's guard",
      eurekaSuper: "⚡ EUREKA MAX",
      paused: "PAUSED",
      pausedSub: "Press Esc / P to resume or close modal",
      koTitle: "K.O. · VERIFIED!",
      roundWinSuffix: "WINS!",
      p1Victory: "PLAYER 1 VICTORY",
      p2Victory: "PLAYER 2 VICTORY",
      cpuVictory: "CPU VICTORY",
      postNote: "🔬 Clinical & Synthetic Biology Insight",
      rematch: "🔄 Rematch",
      openProfile: "🧬 Bio-Codex",
      homeBtn: "🏠 Title",
      nextStage: "➔ Next Stage",
      continueEndless: "➔ Next Foe",
      streak: "Streak",
      vsClickHint: "Click or press any attack key to start",
      mode_1v1: "1V1 VERSUS",
      modeSub_1v1: "1P vs CPU",
      mode_3v3: "3V3 TEAM",
      modeSub_3v3: "Lab Relay · Synergy",
      mode_arcade: "ARCADE",
      modeSub_arcade: "4-Stage Gauntlet",
      mode_endless: "ENDLESS",
      modeSub_endless: "Survival Lab",
      mode_2p: "2P VERSUS",
      modeSub_2p: "Local Split Keyboard",
      mode_training: "TRAINING LAB",
      modeSub_training: "Infinite ATP · Test All 36 SP2s",
      titleCodexBtn: "🧬 BIO-CODEX & QUIZ",
      peerParry: "⚡ PEER REVIEW PARRY!",
      peerParrySub: "Just Guard negates damage & grants +15% ATP",
      eurekaChallenge: "🧪 EUREKA QUIZ CHALLENGE (OPTIONAL)",
      eurekaSub: "Answer correctly for +35% starting ATP & +10% ATK next stage!",
      eurekaSkip: "Skip to Next Stage ➔",
      eurekaContinue: "Proceed with Eureka Buff ➔",
      eurekaContinuePlain: "Proceed to Next Stage ➔",
      eurekaBuffActive: "✨ EUREKA BUFF: +35 ATP · +10% ATK",
      finalBossTag: "👑 FINAL BOSS",
      routeLabel: "STORY ROUTE:",
      route_gene: "🧬 Gene Code",
      route_herbal: "🌿 Herbal→SynBio",
      route_optics: "✨ Optics & Design",
      route_random: "🎲 Random",
      badgeClear: "CLEARED ROUTES",
      trainDummyStand: "Dummy: STAND",
      trainDummyGuard: "Dummy: GUARD",
      trainDummyCpu: "Dummy: CPU",
      trainAtpInf: "ATP: MAX",
      trainAtpNorm: "ATP: NORM",
      trainReset: "↺ RESET",
      legMove: "Move",
      legLight: "L",
      legHeavy: "H",
      legSp1: "SP1",
      legSp2: "SP2",
      legThrow: "Throw",
      legRoll: "Roll",
      legAssist: "Assist",
      legSuper: "MAX"
    }
  };

  const listeners = [];

  const i18n = {
    lang: (function () {
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        return saved === "en" || saved === "zh" ? saved : "zh";
      } catch (_) {
        return "zh";
      }
    })(),

    t(key) {
      return (DICT[this.lang] && DICT[this.lang][key]) || DICT.zh[key] || key;
    },

    pick(zh, en) {
      if (this.lang === "en") return en || zh || "";
      return zh || en || "";
    },

    setLang(next) {
      this.lang = next === "en" ? "en" : "zh";
      try {
        localStorage.setItem(STORAGE_KEY, this.lang);
      } catch (_) {}
      this.applyDom();
      for (const cb of listeners) cb(this.lang);
    },

    toggle() {
      this.setLang(this.lang === "zh" ? "en" : "zh");
    },

    onChange(cb) {
      if (typeof cb === "function") listeners.push(cb);
    },

    applyDom() {
      const setTxt = (id, key) => {
        const el = document.getElementById(id);
        if (el) el.textContent = this.t(key);
      };
      setTxt("lbl-ai", "aiLabel");
      setTxt("lbl-bgm-track", "bgmTrackLabel");
      setTxt("btn-lang", "langBtn");
      setTxt("btn-controls", "controlsBtn");
      setTxt("btn-movelist", "movelistBtn");
      setTxt("btn-codex", "codexBtn");
      setTxt("btn-fullscreen", "fullscreenBtn");
      setTxt("codex-title", "codexTitle");
      setTxt("codex-kicker", "codexKicker");
      setTxt("tab-dossier", "tabDossier");
      setTxt("tab-quiz", "tabQuiz");
      setTxt("tab-timeline", "tabTimeline");
      setTxt("movelist-title", "movelistTitle");
      setTxt("movelist-kicker", "movelistKicker");
      setTxt("controls-title", "controlsTitle");
      setTxt("controls-kicker", "controlsKicker");
      setTxt("preset-split", "presetSplit");
      setTxt("preset-solo", "presetSolo");
      setTxt("preset-numpad", "presetNumpad");
      setTxt("controls-tip", "controlsTip");
    }
  };

  global.BioI18n = i18n;
})(typeof window !== "undefined" ? window : globalThis);
