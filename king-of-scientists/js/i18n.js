(function (global) {
  "use strict";

  const STORAGE_KEY = "kos_lang";

  const DICT = {
    zh: {
      brand: "KING OF SCIENTISTS",
      aiLabel: "AI",
      bgmTrackLabel: "♫ 曲目",
      bgmOn: "🎵 音樂: 開",
      bgmOff: "🎵 音樂: 關",
      sfxOn: "🔊 音效: 開",
      sfxOff: "🔊 音效: 關",
      langBtn: "🌐 EN / 中文",
      controlsBtn: "⌨️ 按鍵設定",
      movelistBtn: "📜 招式表",
      codexBtn: "🧬 生命科學殿堂",
      padOn: "🎮 虛擬手把: 開",
      padOff: "🎮 虛擬手把: 關",
      fullscreenBtn: "⛶ 全螢幕",
      codexTitle: "🧬 生命科學殿堂 · Bio-Codex",
      codexKicker: "SYNTHETIC BIOLOGY & BIOMEDICAL ARCHIVE",
      tabDossier: "🔬 研究檔案 Dossier",
      tabQuiz: "🧪 生技原理測驗 Quiz",
      tabTimeline: "🧬 演化時間軸 Timeline",
      movelistTitle: "📜 招式與科學機制表",
      movelistKicker: "SCIENTIFIC TECHNIQUE & GIMMICK LIST",
      controlsTitle: "⌨️ 雙人按鍵設定 (King of Poets 同款配置)",
      controlsKicker: "KOF-STYLE ARCADE INPUT MAPPING",
      presetSplit: "雙人左右分區 (1P: WASD+ERFCQXZV · 2P: 方向鍵+JKL;UIO+Enter)",
      presetSolo: "單人經典預設 (1P: WASD+JKL;UIO+Space · 2P: 數字鍵)",
      presetNumpad: "數字鍵雙人 (1P: WASD+ERFCQXZV · 2P: 方向鍵+數字鍵)",
      controlsTip: "💡 小提示：連按方向鍵兩下可前衝；被攻擊時按住 S 或後方向鍵可防禦；EUREKA / ATP 達 35% 可發動實驗室支援（Striker），100% 可施展全螢幕奧義！",
      allDisciplines: "全部領域",
      coreBreakthrough: "🔬 核心成就與突破",
      howItWorks: "⚙️ 科學機制：如何運作？",
      clinicalApp: "🏥 醫學與合成生物學應用",
      impact: "🌍 科學與產業影響",
      keyTerms: "📖 關鍵專有名詞",
      moveScience: "⚔️ 招式與 Gimmick 原理拆解",
      lightLabel: "輕擊 Light",
      heavyLabel: "重擊 Heavy",
      sp1Label: "生技特招 Special 1",
      sp2Label: "專屬機制 Special 2 (Gimmick)",
      superLabel: "EUREKA 奧義 (100% ATP)",
      quizQuestionPrefix: "題目",
      quizScore: "目前得分",
      quizBest: "最高紀錄",
      quizCorrect: "✅ 回答正確！",
      quizWrong: "❌ 再接再厲！",
      quizNext: "下一題 ➔",
      quizResult: "查看總成績",
      quizDoneTitle: "測驗完成！得分",
      quizBestLine: "個人最佳紀錄",
      quizRetry: "🔄 再挑戰一輪 (隨機抽題)",
      timelineHint: "點擊任一里程碑即可開啟該科學家的詳細研究與醫學應用檔案：",
      selectP1: "選擇 1P 研究團隊",
      selectP2: "選擇 2P / CPU 對手",
      stageSelect: "選擇對戰實驗室舞台 · STAGE SELECT",
      randomFight: "🎲 隨機補滿開戰",
      resetTeam: "↺ 重選隊伍",
      backTitle: "◀ 返回模式",
      randomStage: "🎲 隨機實驗室開戰",
      viewDossier: "🔬 查看研究與醫學應用檔案",
      synergyActive: "✨ 聯動啟動",
      readyTag: "就緒",
      pendingTag: "待選擇",
      cellViability: "細胞活性 CELL VIABILITY",
      atpMax: "ATP 100% MAX!",
      paradigmClash: "⚡ PARADIGM CLASH · 範式對撞！",
      paradigmClashSub: "理論正面交鋒，雙方獲得 +15% ATP 能量",
      guardBreak: "💥 GUARD BREAK · 防禦破除！",
      eurekaSuper: "⚡ EUREKA 奧義",
      paused: "PAUSED · 實驗暫停",
      pausedSub: "按 Esc / P 恢復對戰，或關閉彈窗繼續",
      koTitle: "K.O. · VERIFIED!",
      roundWinSuffix: "勝出本回合！",
      p1Victory: "PLAYER 1 VICTORY",
      p2Victory: "PLAYER 2 VICTORY",
      cpuVictory: "CPU VICTORY",
      postNote: "🔬 賽後醫學與生科應用筆記",
      rematch: "🔄 再戰一場",
      openProfile: "🧬 查閱完整檔案",
      homeBtn: "🏠 返回主畫面",
      nextStage: "➔ 下一關",
      continueEndless: "➔ 繼續無盡挑戰",
      streak: "連勝",
      vsClickHint: "點擊或按任意攻擊鍵立即開始"
    },
    en: {
      brand: "KING OF SCIENTISTS",
      aiLabel: "AI",
      bgmTrackLabel: "♫ Track",
      bgmOn: "🎵 BGM: ON",
      bgmOff: "🎵 BGM: OFF",
      sfxOn: "🔊 SFX: ON",
      sfxOff: "🔊 SFX: OFF",
      langBtn: "🌐 中文 / EN",
      controlsBtn: "⌨️ Controls",
      movelistBtn: "📜 Move List",
      codexBtn: "🧬 Bio-Codex",
      padOn: "🎮 Pad: ON",
      padOff: "🎮 Pad: OFF",
      fullscreenBtn: "⛶ Fullscreen",
      codexTitle: "🧬 Bio-Codex · Synthetic Biology & Medicine",
      codexKicker: "SYNTHETIC BIOLOGY & BIOMEDICAL ARCHIVE",
      tabDossier: "🔬 Dossier",
      tabQuiz: "🧪 Bio-Quiz",
      tabTimeline: "🧬 Timeline",
      movelistTitle: "📜 Command List & Scientific Mechanisms",
      movelistKicker: "SCIENTIFIC TECHNIQUE & GIMMICK LIST",
      controlsTitle: "⌨️ Keyboard Mapping (King of Poets Layout)",
      controlsKicker: "KOF-STYLE ARCADE INPUT MAPPING",
      presetSplit: "Dual Split (1P: WASD+ERFCQXZV · 2P: Arrows+JKL;UIO+Enter)",
      presetSolo: "Classic Solo (1P: WASD+JKL;UIO+Space · 2P: Numpad)",
      presetNumpad: "Numpad 2P (1P: WASD+ERFCQXZV · 2P: Arrows+Numpad)",
      controlsTip: "💡 Tip: Double-tap Left/Right to dash; hold Down or Back to guard; use Striker at 35% ATP and MAX Super at 100% ATP!",
      allDisciplines: "All Fields",
      coreBreakthrough: "🔬 Core Discovery",
      howItWorks: "⚙️ Mechanism: How It Works",
      clinicalApp: "🏥 Clinical & Synthetic Biology Applications",
      impact: "🌍 Impact on Science & Medicine",
      keyTerms: "📖 Key Terminology",
      moveScience: "⚔️ Combat Moves & Gimmick Breakdown",
      lightLabel: "Light Attack",
      heavyLabel: "Heavy Attack",
      sp1Label: "Special 1",
      sp2Label: "Special 2 (Signature Gimmick)",
      superLabel: "MAX Super (100% ATP)",
      quizQuestionPrefix: "Question",
      quizScore: "Score",
      quizBest: "Best",
      quizCorrect: "✅ Correct!",
      quizWrong: "❌ Not quite!",
      quizNext: "Next ➔",
      quizResult: "View Final Score",
      quizDoneTitle: "Quiz Complete! Score",
      quizBestLine: "Personal Best",
      quizRetry: "🔄 Play Again (Shuffled)",
      timelineHint: "Click any milestone to open that scientist's research & clinical dossier:",
      selectP1: "SELECT 1P LAB TEAM",
      selectP2: "SELECT 2P / CPU OPPONENT",
      stageSelect: "SELECT LABORATORY STAGE",
      randomFight: "🎲 Random Fill & Fight",
      resetTeam: "↺ Reset Team",
      backTitle: "◀ Title",
      randomStage: "🎲 Random Lab Stage",
      viewDossier: "🔬 Open Research & Clinical Dossier",
      synergyActive: "✨ Lab Synergy",
      readyTag: "READY",
      pendingTag: "OPEN",
      cellViability: "CELL VIABILITY",
      atpMax: "ATP 100% MAX!",
      paradigmClash: "⚡ PARADIGM CLASH!",
      paradigmClashSub: "Simultaneous strike! Both gain +15% ATP",
      guardBreak: "💥 GUARD BREAK!",
      eurekaSuper: "⚡ EUREKA MAX",
      paused: "PAUSED",
      pausedSub: "Press Esc / P to resume or close modal",
      koTitle: "K.O. · VERIFIED!",
      roundWinSuffix: "WINS THE ROUND!",
      p1Victory: "PLAYER 1 VICTORY",
      p2Victory: "PLAYER 2 VICTORY",
      cpuVictory: "CPU VICTORY",
      postNote: "🔬 Clinical & Synthetic Biology Insight",
      rematch: "🔄 Rematch",
      openProfile: "🧬 Open Bio-Codex",
      homeBtn: "🏠 Title Screen",
      nextStage: "➔ Next Stage",
      continueEndless: "➔ Next Challenger",
      streak: "Streak",
      vsClickHint: "Click or press any attack key to start"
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
