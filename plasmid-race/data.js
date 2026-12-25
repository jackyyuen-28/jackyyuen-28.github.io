// ============================================================================
// THE PLASMID RACE — Official 54-Card Dataset, Bio-Wiki & Scientist Profiles
// ============================================================================

const CARD_BACK_IMG = "assets/cards/BACK.jpg";
const BOX_FRONT_IMG = "assets/cards/BOX - front.jpg";

// Rich bilingual educational profiles for the 6 legendary molecular biologists
const SCIENTIST_POOL = [
  {
    id: "franklin",
    portrait: "assets/ui/sci_rf.jpg",
    name: "Rosalind Franklin",
    name_zh: "羅莎琳·富蘭克林",
    avatar: "🧬",
    accent: "#fb7185",
    badgeClass: "text-rose-400 border-rose-500/40 bg-rose-500/10",
    title_zh: "DNA 結構先驅",
    title_en: "DNA Structure Pioneer",
    monogram: "RF",
    grad: "from-rose-500 to-pink-600",
    passive_zh: "結構洞察：回合開始若載體未開環，可免費偷看牌庫頂 1 張並決定是否保留或放回牌底。",
    passive_en: "Diffraction Sight: If your Vector isn't cut at turn start, peek at the top deck card (keep or sink).",
    bio: "British biophysicist whose famous X-ray diffraction 'Photo 51' revealed the double-helix structure of DNA.",
    bio_zh: "英國生物物理學家，其拍攝著名的「照片 51」為 DNA 雙螺旋結構提供關鍵 X 射線繞射證據。",
    breakthrough_zh: "利用高精準度分子結構模型設計出自我組裝 DNA 納米載體，徹底攻克多種抗藥性病毒。",
    breakthrough_en: "Engineered precision self-assembling DNA nanocages from diffraction blueprints to neutralize drug-resistant viruses worldwide."
  },
  {
    id: "doudna",
    portrait: "assets/ui/sci_jd.jpg",
    name: "Jennifer Doudna",
    name_zh: "珍妮佛·道納",
    avatar: "✂️",
    accent: "#e879f9",
    badgeClass: "text-fuchsia-400 border-fuchsia-500/40 bg-fuchsia-500/10",
    title_zh: "CRISPR 基因編輯之母",
    title_en: "CRISPR Co-Inventor",
    monogram: "JD",
    grad: "from-fuchsia-500 to-purple-600",
    passive_zh: "精準引導：每輪首次打出 Cas9 / Cas12a 後，額外免費抽 1 張牌。",
    passive_en: "Guide RNA: Once per round, your first Cas9/Cas12a play draws +1 bonus card.",
    bio: "American biochemist who co-invented CRISPR-Cas9 genome editing, winning the 2020 Nobel Prize in Chemistry.",
    bio_zh: "美國生物化學家，基因編輯技術 CRISPR-Cas9 共同發明者，榮獲 2020 年諾貝爾化學獎。",
    breakthrough_zh: "研製出零脫靶率單劑量基因治療質粒載體，全球消除數十種致命性先天遺傳疾病。",
    breakthrough_en: "Delivered a zero-off-target single-dose CRISPR therapeutic plasmid, eradicating dozens of fatal congenital disorders."
  },
  {
    id: "tu",
    portrait: "assets/ui/sci_ty.jpg",
    name: "Tu Youyou",
    name_zh: "屠呦呦",
    avatar: "🌿",
    accent: "#34d399",
    badgeClass: "text-emerald-400 border-emerald-500/40 bg-emerald-500/10",
    title_zh: "青蒿素發現者",
    title_en: "Artemisinin Discoverer",
    monogram: "TY",
    grad: "from-emerald-500 to-teal-600",
    passive_zh: "真核萃取：以「真核 EUK」表達鏈驗證獲勝時，額外獲得 +20 研發獎勵分。",
    passive_en: "Eukaryotic Mastery: Winning a round with a Eukaryotic (EUK) plasmid awards +20 bonus pts.",
    bio: "Chinese pharmaceutical chemist who discovered artemisinin (qinghaosu), saving millions from malaria.",
    bio_zh: "中國藥學家，發現並提煉抗瘧特效藥青蒿素，榮獲 2015 年諾貝爾生理學或醫學獎。",
    breakthrough_zh: "將天然植物代謝通路整合至真核酵母質粒中，低成本量產抗瘧藥物，拯救數百萬生命。",
    breakthrough_en: "Integrated botanical biosynthesis pathways into eukaryotic yeast plasmids to mass-produce affordable antimalarials."
  },
  {
    id: "crick",
    portrait: "assets/ui/sci_fc.jpg",
    name: "Francis Crick",
    name_zh: "法蘭西斯·克里克",
    avatar: "📐",
    accent: "#2dd4bf",
    badgeClass: "text-teal-400 border-teal-500/40 bg-teal-500/10",
    title_zh: "中心法則提出者",
    title_en: "Central Dogma Theorist",
    monogram: "FC",
    grad: "from-teal-400 to-cyan-600",
    passive_zh: "轉錄校正：每輪 1 次可將手牌 1 張啟動/終止子與棄牌堆中的啟動/終止子互換。",
    passive_en: "Transcript Repair: Once per round, swap 1 Promoter/Terminator in hand with one in the Discard Pile.",
    bio: "British molecular biologist who proposed the Central Dogma: DNA → RNA → Protein.",
    bio_zh: "英國分子生物學家，提出分子生物學「中心法則」，揭示遺傳訊息從 DNA 到蛋白質的流向。",
    breakthrough_zh: "將中心法則轉錄調控推向極致，打造可即時感測並清除癌細胞突變的智慧型表達載體。",
    breakthrough_en: "Built smart transcriptional biosensors based on Central Dogma logic that detect and eliminate oncogenic mutations in real time."
  },
  {
    id: "miller",
    portrait: "assets/ui/sci_sm.jpg",
    name: "Stanley Miller",
    name_zh: "史丹利·米勒",
    avatar: "🧪",
    accent: "#fbbf24",
    badgeClass: "text-amber-400 border-amber-500/40 bg-amber-500/10",
    title_zh: "生命起源化學家",
    title_en: "Origin-of-Life Chemist",
    monogram: "SM",
    grad: "from-amber-400 to-orange-600",
    passive_zh: "化學儲備：你的手牌上限由 7 張提升至 8 張，大幅降低溢牌壓力。",
    passive_en: "Prebiotic Buffer: Your max hand size is increased from 7 to 8 cards.",
    bio: "American chemist famous for the Miller-Urey experiment, synthesizing amino acids from prebiotic gases.",
    bio_zh: "美國化學家，以「米勒-尤里實驗」聞名，證明在原始地球環境下可由無機物合成胺基酸。",
    breakthrough_zh: "設計出高效人工光合合成質粒，能直接吸收大氣過量二氧化碳並轉化為可用生質蛋白。",
    breakthrough_en: "Designed synthetic photosynthetic plasmids that capture excess atmospheric CO2 and convert it into sustainable protein."
  },
  {
    id: "watson",
    portrait: "assets/ui/sci_jw.jpg",
    name: "James Watson",
    name_zh: "詹姆斯·華生",
    avatar: "🔬",
    accent: "#38bdf8",
    badgeClass: "text-sky-400 border-sky-500/40 bg-sky-500/10",
    title_zh: "雙螺旋共同發現者",
    title_en: "Double Helix Co-Discoverer",
    monogram: "JW",
    grad: "from-sky-400 to-blue-600",
    passive_zh: "雙股封裝：主動以 T4 DNA 連接酶封裝基因改為「免費動作」（不耗核心操作）。",
    passive_en: "Helix Lock: Proactively sealing your Gene with T4 DNA Ligase is a FREE action.",
    bio: "American molecular biologist who co-discovered the DNA double helix and led the Human Genome Project.",
    bio_zh: "美國分子生物學家，DNA 雙螺旋結構共同發表者，並推動人類基因組計畫（HGP）。",
    breakthrough_zh: "開發出通用型細胞代謝修復質粒系統，顯著延緩細胞轉錄衰退並提升再生醫學療效。",
    breakthrough_en: "Developed universal cellular repair plasmids that counteract transcriptional aging and accelerate regenerative medicine."
  }
];

// Official 54-Card Deck — exact stats, filenames, and rich SynBio educational notes
const OFFICIAL_DECK_54 = [
  // ===================== 1. SHUTTLE VECTORS (6 Cards) =====================
  {
    uid: "01", img: "assets/cards/01 pRS426 Shuttle Vector.jpg",
    name: "pRS426 Shuttle Vector", name_zh: "pRS426 穿梭載體",
    type: "vector", limit: 6.0, sites: ["EcoRI", "BamHI"], score: 40,
    desc_en: "High copy-number multi-host vehicle (E. coli ori + Yeast 2μ). Capacity ≤ 6.0 kb.",
    desc_zh: "高拷貝數大腸桿菌／酵母穿梭載體。容量高達 6.0 kb，支援 EcoRI / BamHI 酶切口。",
    edu_zh: "穿梭載體（Shuttle Vector）同時擁有原核複製起點（ori）與真核複製起點（如酵母 2μ），因此能先在細菌中大量複製，再轉殖入真核細胞表達！",
    edu_en: "Shuttle vectors carry two origins of replication (e.g., bacterial ori + yeast 2μ), allowing DNA amplification in E. coli before expression in yeast."
  },
  {
    uid: "02", img: "assets/cards/02 pYAM7SP Shuttle Vector.jpg",
    name: "pYAM7SP Shuttle Vector", name_zh: "pYAM7SP 穿梭載體",
    type: "vector", limit: 5.0, sites: ["BamHI", "HindIII"], score: 40,
    desc_en: "Optimized for rapid selection and cross-species secretional expression. Capacity ≤ 5.0 kb.",
    desc_zh: "專為快速篩選與跨物種分泌表達設計。容量 ≤ 5.0 kb，支援 BamHI / HindIII。",
    edu_zh: "分泌型載體帶有訊號肽（Signal Peptide），可引導合成好的蛋白質直接分泌到細胞外培養液中，大幅簡化後續純化流程。",
    edu_en: "Secretory shuttle vectors include a signal peptide sequence that exports synthesized proteins out of the host cell for easy purification."
  },
  {
    uid: "03", img: "assets/cards/03 pBABE-Puro Shuttle Vector.jpg",
    name: "pBABE-Puro Shuttle Vector", name_zh: "pBABE-Puro 穿梭載體",
    type: "vector", limit: 1.0, sites: ["EcoRI", "HindIII"], score: 70, bonusTag: "+15 平衡加成",
    desc_en: "Retroviral shuttle vector backbone. Tight capacity ≤ 1.0 kb — rebalanced to 70 pts (+15 high-difficulty bonus)!",
    desc_zh: "逆轉錄病毒穿梭骨架，容量嚴苛（≤ 1.0 kb），經平衡調升至 70 分（高難度獎勵）！支援 EcoRI / HindIII。",
    edu_zh: "pBABE-Puro 含有 Puromycin（嘌呤黴素）抗性篩選基因，常用於哺乳動物細胞穩定轉染；病毒包裝有嚴格的基因長度限制，因此在遊戲中容量小但分數高。",
    edu_en: "pBABE-Puro is a classic retroviral vector using Puromycin selection. Viral packaging limits insert size—making tight-capacity builds high-reward!"
  },
  {
    uid: "04", img: "assets/cards/04 pMET-A Shuttle Vector.jpg",
    name: "pMET-A Shuttle Vector", name_zh: "pMET-A 穿梭載體",
    type: "vector", limit: 2.0, sites: ["EcoRI", "BamHI"], score: 65, bonusTag: "+10 平衡加成",
    desc_en: "Engineered for complex, high-yield metabolic tracking. Capacity ≤ 2.0 kb — rebalanced to 65 pts!",
    desc_zh: "高產量代謝追蹤專用載體。容量 ≤ 2.0 kb，經平衡調升至 65 分！支援 EcoRI / BamHI。",
    edu_zh: "代謝工程載體常搭配特定誘導系統（如甲硫胺酸或甲醇調控），精準控制目標酵素的表現量，避免細胞代謝負荷過重。",
    edu_en: "Metabolic tracking vectors balance expression load so engineered cells produce high yields without toxic metabolic stress."
  },
  {
    uid: "05", img: "assets/cards/05 pPICZ Shuttle Vector.jpg",
    name: "pPICZ Shuttle Vector", name_zh: "pPICZ 穿梭載體",
    type: "vector", limit: 4.0, sites: ["BamHI", "HindIII"], score: 45,
    desc_en: "Compact, high-efficiency system using Zeocin resistance for dual selection. Capacity ≤ 4.0 kb.",
    desc_zh: "精巧高效的畢赤酵母穿梭載體，具 Zeocin 雙重抗性篩選。容量 ≤ 4.0 kb，支援 BamHI / HindIII。",
    edu_zh: "pPICZ 是工業界量產重組蛋白的明星載體，單一 Zeocin 抗性基因就能同時在細菌與酵母中篩選成功轉形的菌株。",
    edu_en: "pPICZ uses Zeocin resistance for dual prokaryotic/eukaryotic selection and is widely used in industrial Pichia pastoris protein production."
  },
  {
    uid: "06", img: "assets/cards/06 pES BP-Dual Shuttle Vector.jpg",
    name: "pES BP-Dual Shuttle Vector", name_zh: "pES BP-Dual 雙表達載體",
    type: "vector", limit: 3.0, sites: ["EcoRI", "HindIII"], score: 45,
    desc_en: "Dual-promoter multi-cloning cassettes for parallel two-gene screening. Capacity ≤ 3.0 kb.",
    desc_zh: "雙啟動子多克隆位點設計。容量 ≤ 3.0 kb，支援 EcoRI / HindIII，積分 45 分。",
    edu_zh: "多克隆位點（MCS, Multiple Cloning Site）集中了多種限制酶切位，讓科學家像拼樂高一樣靈活插入目標基因片段。",
    edu_en: "A Multiple Cloning Site (MCS) clusters unique restriction sites so biologists can modularly swap genes like molecular Lego bricks."
  },

  // ===================== 2. PROMOTERS (8 Cards) =====================
  ...[7, 8].map(n => ({
    uid: String(n).padStart(2, "0"), img: `assets/cards/${String(n).padStart(2, "0")} T7 Promoter.jpg`,
    name: "T7 Promoter", name_zh: "T7 啟動子",
    type: "promoter", req: "Prokaryotic", score: 20,
    desc_en: "Locks expression slot to Prokaryotic. Recruits bacterial/phage T7 RNA polymerase.",
    desc_zh: "【原核 PROK】高效啟動子。招募 T7 RNA 聚合酶進行極高速轉錄，暗置於槽位 3。",
    edu_zh: "源自 T7 噬菌體的啟動子，轉錄速度比大腸桿菌自身聚合酶快 5 倍以上，是實驗室大量生產重組蛋白的首選工具！",
    edu_en: "Derived from bacteriophage T7, this promoter drives ultra-high transcription rates in prokaryotic hosts like E. coli."
  })),
  ...[9, 10].map(n => ({
    uid: String(n).padStart(2, "0"), img: `assets/cards/${String(n).padStart(2, "0")} lac Promoter.jpg`,
    name: "lac Promoter", name_zh: "lac 乳糖啟動子",
    type: "promoter", req: "Prokaryotic", score: 15,
    desc_en: "Locks expression slot to Prokaryotic. Inducible bacterial operator switch.",
    desc_zh: "【原核 PROK】可誘導型啟動子開關（乳糖操縱組），暗置於槽位 3。",
    edu_zh: "大腸桿菌經典的「乳糖操縱組」開關！平時被抑制蛋白鎖住，加入乳糖或 IPTG 這把「鑰匙」後才會啟動基因轉錄。",
    edu_en: "The classic E. coli lac operon switch: locked by the LacI repressor until an inducer (lactose or IPTG) unlocks transcription."
  })),
  ...[11, 12].map(n => ({
    uid: String(n).padStart(2, "0"), img: `assets/cards/${String(n).padStart(2, "0")} CMV Promoter.jpg`,
    name: "CMV Promoter", name_zh: "CMV 啟動子",
    type: "promoter", req: "Eukaryotic", score: 25,
    desc_en: "Locks expression slot to Eukaryotic. Strong constitutive mammalian expression signal.",
    desc_zh: "【真核 EUK】強力組成型哺乳動物啟動子，積分 25 分！暗置於槽位 3。",
    edu_zh: "來自巨細胞病毒（Cytomegalovirus）的強力啟動子，能在人類與哺乳動物細胞中持續發出強烈轉錄訊號，廣泛用於基因治療與疫苗研發。",
    edu_en: "From Cytomegalovirus, CMV is one of the strongest constitutive promoters in mammalian cells, widely used in gene therapy and vaccines."
  })),
  ...[13, 14].map(n => ({
    uid: String(n).padStart(2, "0"), img: `assets/cards/${String(n).padStart(2, "0")} GAL1 Promoter.jpg`,
    name: "GAL1 Promoter", name_zh: "GAL1 半乳糖啟動子",
    type: "promoter", req: "Eukaryotic", score: 20,
    desc_en: "Locks expression slot to Eukaryotic. Galactose-inducible yeast expression node.",
    desc_zh: "【真核 EUK】半乳糖誘導型酵母啟動子，積分 20 分。暗置於槽位 3。",
    edu_zh: "釀酒酵母中的精密基因開關：在葡萄糖環境下關閉，切換到半乳糖時表達量可飆升上千倍！",
    edu_en: "A tightly regulated yeast promoter: repressed by glucose and strongly activated (up to 1,000x) when galactose is supplied."
  })),

  // ===================== 3. GENES / PAYLOADS (12 Cards) =====================
  ...[15, 16].map(n => ({
    uid: String(n).padStart(2, "0"), img: `assets/cards/${String(n).padStart(2, "0")} sfGFP gene.jpg`,
    name: "sfGFP Gene", name_zh: "sfGFP 超折疊綠色螢光蛋白",
    type: "gene", req: "Prokaryotic", size: 0.7, sites: ["EcoRI", "BamHI"], score: 30,
    desc_en: "Superfolder Green Fluorescent Protein. 0.7 kb, PROK, EcoRI / BamHI.",
    desc_zh: "【原核 PROK】0.7 kb 超小巧螢光報導基因，適配 EcoRI / BamHI，積分 30。",
    edu_zh: "超折疊綠色螢光蛋白（sfGFP）改良自水母 GFP，折疊速度極快且超穩定，在藍光／紫外光下會發出耀眼綠光，是合成生物學最常用的「視覺指示燈」。",
    edu_en: "Superfolder GFP is an engineered variant of jellyfish GFP that folds rapidly and brightly, serving as the #1 visual reporter in synbio.",
    outcome_zh: "大腸桿菌菌落在藍光下綻放出耀眼的螢光綠，成功建立高靈敏度生物感測器！",
    outcome_en: "E. coli colonies glow brilliant neon green under blue light, forming an ultrasensitive live biosensor!"
  })),
  ...[17, 18].map(n => ({
    uid: String(n).padStart(2, "0"), img: `assets/cards/${String(n).padStart(2, "0")} mCherry gene.jpg`,
    name: "mCherry Gene", name_zh: "mCherry 紅色螢光蛋白",
    type: "gene", req: "Eukaryotic", size: 0.7, sites: ["BamHI", "HindIII"], score: 30,
    desc_en: "Monomeric Red Fluorescent Protein. 0.7 kb, EUK, BamHI / HindIII.",
    desc_zh: "【真核 EUK】0.7 kb 紅色螢光蛋白基因，適配 BamHI / HindIII，積分 30。",
    edu_zh: "源自海葵的紅色螢光蛋白，紅光穿透細胞組織能力比綠光更強，常與 GFP 搭配進行雙色活細胞顯微追蹤！",
    edu_en: "Derived from sea anemone DsRed, mCherry emits bright red fluorescence that penetrates tissue deeper for live-cell microscopy.",
    outcome_zh: "真核細胞在共聚焦顯微鏡下閃耀著寶石般的櫻桃紅光，精準標記胞內胞器動態！",
    outcome_en: "Eukaryotic cells shimmer ruby-red under confocal microscopy, tracking intracellular organelle dynamics!"
  })),
  {
    uid: "19", img: "assets/cards/19 lacZ Marker.jpg",
    name: "lacZ Marker", name_zh: "lacZ 藍白篩選標記",
    type: "gene", req: "Prokaryotic", size: 3.1, sites: ["BamHI", "HindIII"], score: 50,
    desc_en: "Beta-galactosidase blue-white screening gene. 3.1 kb, PROK, BamHI / HindIII.",
    desc_zh: "【原核 PROK】3.1 kb β-半乳糖苷酶基因，適配 BamHI / HindIII，高分 50 分！",
    edu_zh: "lacZ 編碼 β-半乳糖苷酶，能分解無色受質 X-gal 產生深藍色沉澱，這就是分子選殖中最經典的「藍白篩選法（Blue-White Screening）」原理！",
    edu_en: "lacZ encodes β-galactosidase, which cleaves X-gal into a vivid blue pigment—the basis of classic Blue-White colony screening.",
    outcome_zh: "培養皿上的菌落分解 X-gal 呈現經典寶藍色，完美驗證基因選殖活性！",
    outcome_en: "Bacterial colonies cleave X-gal into vibrant cobalt blue, confirming active recombinant cloning!"
  },
  {
    uid: "20", img: "assets/cards/20 Luciferase.jpg",
    name: "Luciferase", name_zh: "螢光素酶基因",
    type: "gene", req: "Eukaryotic", size: 1.7, sites: ["EcoRI", "BamHI"], score: 40,
    desc_en: "Bioluminescent firefly reporter enzyme. 1.7 kb, EUK, EcoRI / BamHI.",
    desc_zh: "【真核 EUK】1.7 kb 生物冷光酶基因，適配 EcoRI / BamHI，積分 40。",
    edu_zh: "源自螢火蟲的生物發光酵素！不同於 GFP 需要外來激發光，Luciferase 催化螢光素氧化即可自行發出冷光，背景雜訊幾乎為零。",
    edu_en: "Firefly Luciferase catalyzes luciferin oxidation to emit light with near-zero background—ideal for ultrasensitive quantitative assays.",
    outcome_zh: "真核細胞在暗室中自主發出溫暖的金色冷光，達成極高訊噪比的基因活性定量檢測！",
    outcome_en: "Eukaryotic cells emit warm golden bioluminescence in the dark, enabling ultra-high signal-to-noise assays!"
  },
  {
    uid: "21", img: "assets/cards/21 Taq Polymerase.jpg",
    name: "Taq Polymerase", name_zh: "Taq 耐高溫聚合酶",
    type: "gene", req: "Prokaryotic", size: 2.5, sites: ["EcoRI", "HindIII"], score: 45,
    desc_en: "Thermostable DNA polymerase from hot springs. 2.5 kb, PROK, EcoRI / HindIII.",
    desc_zh: "【原核 PROK】2.5 kb PCR 核心耐高溫酵素基因，適配 EcoRI / HindIII，積分 45。",
    edu_zh: "發現於美國黃石公園 75°C 溫泉的嗜熱水生菌（Thermus aquaticus），它在 95°C 高溫下也不會變性，讓現代 PCR 核酸放大技術成為可能！",
    edu_en: "Isolated from Thermus aquaticus in Yellowstone hot springs, Taq withstands 95°C denaturation cycles, powering modern PCR.",
    outcome_zh: "成功量產耐高溫 Taq DNA 聚合酶，為全球分子診斷與 PCR 檢測提供源源不絕的核心試劑！",
    outcome_en: "Mass-produced thermostable Taq DNA polymerase, supplying core reagents for global PCR diagnostics!"
  },
  {
    uid: "22", img: "assets/cards/22 Human Insulin.jpg",
    name: "Human Insulin", name_zh: "人類胰島素基因",
    type: "gene", req: "Eukaryotic", size: 1.4, sites: ["EcoRI", "BamHI", "HindIII"], score: 60,
    desc_en: "Life-saving recombinant hormone payload. 1.4 kb, EUK, All-Site Compatible (EcoRI / BamHI / HindIII)!",
    desc_zh: "【真核 EUK】1.4 kb 人類胰島素基因（全切口相容平衡調整！），超高分 60 分！",
    edu_zh: "1978 年人類首次利用基因重組技術合成胰島素，終結了過去必須從數千頭豬牛胰臟萃取的時代，開啟了現代生物製藥產業！",
    edu_en: "Recombinant human insulin (1978) was biotech's first triumph, replacing animal-extracted insulin and saving millions of diabetic patients.",
    outcome_zh: "真核表達系統成功摺疊出具備完整雙硫鍵的人類胰島素，為全球糖尿病患帶來純淨救命藥物！",
    outcome_en: "Eukaryotic cells folded pure human insulin with intact disulfide bonds—delivering life-saving medicine!"
  },
  {
    uid: "23", img: "assets/cards/23 p53 Tumor Suppressor.jpg",
    name: "p53 Tumor Suppressor", name_zh: "p53 腫瘤抑制基因",
    type: "gene", req: "Eukaryotic", size: 4.2, sites: ["EcoRI", "BamHI", "HindIII"], score: 90, guardianShield: true,
    desc_en: "'Guardian of the Genome'. 4.2 kb EUK, All-Site Compatible! Built-in 1× Enzyme Immunity Shield & 90 pts!",
    desc_zh: "【真核 EUK】「基因組守護者」！4.2 kb（全切口相容！），內建「1 次限制酶免疫護盾」，90 分！",
    edu_zh: "p53 蛋白被譽為「基因組守護者」，當細胞 DNA 受損時它會立刻暫停細胞週期進行修復，或在無法修復時啟動凋亡以防止癌變。",
    edu_en: "Known as the 'Guardian of the Genome', p53 halts cell division to repair damaged DNA or triggers apoptosis to prevent cancer.",
    outcome_zh: "成功重組並表達 4.2 kb 巨型 p53 守護者蛋白，啟動精準抗癌細胞修復機制，震驚生醫界！",
    outcome_en: "Successfully expressed the massive 4.2 kb p53 Guardian protein, activating precision tumor-suppression pathways!"
  },
  ...[24, 25].map(n => ({
    uid: String(n).padStart(2, "0"), img: `assets/cards/${String(n).padStart(2, "0")} AmilCP Blue.jpg`,
    name: "AmilCP Blue", name_zh: "AmilCP 珊瑚藍色素蛋白",
    type: "gene", req: "Prokaryotic", size: 0.7, sites: ["EcoRI", "HindIII"], score: 35,
    desc_en: "Vibrant coral chromoprotein visible under normal light. 0.7 kb, PROK, EcoRI / HindIII.",
    desc_zh: "【原核 PROK】0.7 kb 珊瑚紫藍色素蛋白，肉眼直接可見！適配 EcoRI / HindIII，積分 35。",
    edu_zh: "源自鹿角珊瑚（Acropora millepora）的天然色素蛋白，不需昂貴的螢光顯微鏡或紫外燈，肉眼在日光下就能直接看到濃郁藍紫色菌落，深受 iGEM 團隊喜愛！",
    edu_en: "A coral chromoprotein from Acropora millepora that produces vivid blue-purple colonies visible to the naked eye without UV light.",
    outcome_zh: "大腸桿菌無需任何紫外光激發，在日光下直接綻放鮮豔的珊瑚靛藍色，是完美的低成本生物染料！",
    outcome_en: "E. coli colonies shine vivid coral-indigo in normal daylight without UV—an ideal low-cost bio-pigment!"
  })),
  {
    uid: "26", img: "assets/cards/26 PET Hydrolase.jpg",
    name: "PET Hydrolase", name_zh: "PET 塑膠分解酶",
    type: "gene", req: "Prokaryotic", size: 0.9, sites: ["BamHI", "HindIII"], score: 50,
    desc_en: "Eco-hero enzyme that breaks down PET plastic bottles. 0.9 kb, PROK, BamHI / HindIII.",
    desc_zh: "【原核 PROK】0.9 kb 環保塑膠分解酶（PETase），適配 BamHI / HindIII，高分 50 分！",
    edu_zh: "2016 年在日本回收場細菌（Ideonella sakaiensis）中發現的神奇酵素，能在常溫下將寶特瓶 PET 塑膠分解回可再生的單體原料！",
    edu_en: "Discovered in Ideonella sakaiensis (2016), PETase depolymerizes PET plastic bottles into recyclable monomers at mild temperatures.",
    outcome_zh: "工程菌分泌出高效 PETase 塑膠分解酶，將廢棄寶特瓶轉化為環保再生原料，守護海洋生態！",
    outcome_en: "Engineered microbes secrete PETase to depolymerize plastic bottles into eco-friendly recyclable monomers!"
  },

  // ===================== 4. RESTRICTION ENZYMES (12 Cards) =====================
  ...[27, 28, 29, 30].map(n => ({
    uid: String(n).padStart(2, "0"), img: `assets/cards/${String(n).padStart(2, "0")} EcoRI Digest.jpg`,
    name: "EcoRI Digest", name_zh: "EcoRI 限制酶",
    type: "enzyme", site: "EcoRI", seq: "5'-GAATTC-3'", score: 10,
    desc_en: "Cuts 5'-GAATTC-3'. Linearizes your Vector's EcoRI site OR destroys an opponent's unsealed EcoRI-compatible Gene.",
    desc_zh: "辨識迴文序列 5'-GAATTC-3'。可為載體開環，或發動惡意酶切摧毀對手 EcoRI 相容基因！",
    edu_zh: "EcoRI 來自大腸桿菌（E. coli），專一辨識「5'-GAATTC-3'」迴文序列並切出 5' 黏性末端（Sticky Ends），讓不同來源的 DNA 能精準互補配對！",
    edu_en: "From E. coli, EcoRI recognizes the palindromic 5'-GAATTC-3' sequence and leaves cohesive 'sticky ends' for precise DNA ligation."
  })),
  ...[31, 32, 33, 34].map(n => ({
    uid: String(n).padStart(2, "0"), img: `assets/cards/${String(n).padStart(2, "0")} BamHI Digest.jpg`,
    name: "BamHI Digest", name_zh: "BamHI 限制酶",
    type: "enzyme", site: "BamHI", seq: "5'-GGATCC-3'", score: 10,
    desc_en: "Cuts 5'-GGATCC-3'. Linearizes your Vector's BamHI site OR destroys an opponent's unsealed BamHI-compatible Gene.",
    desc_zh: "辨識迴文序列 5'-GGATCC-3'。可為載體開環，或發動惡意酶切摧毀對手 BamHI 相容基因！",
    edu_zh: "BamHI 分離自解澱粉芽孢桿菌（Bacillus amyloliquefaciens），能精準切開 5'-GGATCC-3'，是基因選殖實驗最常用的「分子剪刀」之一。",
    edu_en: "From Bacillus amyloliquefaciens, BamHI cleaves 5'-GGATCC-3' to create sticky ends—a workhorse molecular scissor in cloning."
  })),
  ...[35, 36, 37, 38].map(n => ({
    uid: String(n).padStart(2, "0"), img: `assets/cards/${String(n).padStart(2, "0")} HindIII Digest.jpg`,
    name: "HindIII Digest", name_zh: "HindIII 限制酶",
    type: "enzyme", site: "HindIII", seq: "5'-AAGCTT-3'", score: 15,
    desc_en: "Cuts 5'-AAGCTT-3'. Linearizes your Vector's HindIII site OR destroys an opponent's unsealed HindIII-compatible Gene.",
    desc_zh: "辨識迴文序列 5'-AAGCTT-3'。積分較高（15分）！可為載體開環或摧毀對手 HindIII 基因。",
    edu_zh: "HindIII 分離自流感嗜血桿菌（Haemophilus influenzae），專一辨識 5'-AAGCTT-3'，其發現者 Hamilton Smith 也因限制酶研究榮獲 1978 年諾貝爾醫學獎！",
    edu_en: "From Haemophilus influenzae, HindIII cuts 5'-AAGCTT-3'. Discovery of restriction enzymes won the 1978 Nobel Prize in Medicine."
  })),

  // ===================== 5. T4 DNA LIGASE (4 Cards — 4 Unique Artworks!) =====================
  ...[39, 40, 41, 42].map(n => ({
    uid: String(n).padStart(2, "0"), img: `assets/cards/${String(n).padStart(2, "0")} T4 DNA Ligase.jpg`,
    name: "T4 DNA Ligase", name_zh: "T4 DNA 連接酶",
    type: "ligase", score: 0,
    desc_en: "[Instant Reaction] Counter an opponent's Enzyme Digest attack out-of-turn (free!) OR attach to seal your Gene.",
    desc_zh: "【瞬間防禦／封裝保護】對手對你的基因發動限制酶攻擊時可立即免費反制！也可主動封裝保護你的基因。",
    edu_zh: "源自 T4 噬菌體的「分子膠水」，消耗 ATP 催化 DNA 骨架之間形成磷酸二酯鍵，將黏性末端牢固黏合封口！",
    edu_en: "The 'molecular glue' from phage T4: uses ATP to forge phosphodiester bonds, permanently sealing DNA breaks and sticky ends."
  })),

  // ===================== 6. TERMINATORS (8 Cards) =====================
  ...[43, 44, 45, 46].map(n => ({
    uid: String(n).padStart(2, "0"), img: `assets/cards/${String(n).padStart(2, "0")} T7 Terminator.jpg`,
    name: "T7 Terminator", name_zh: "T7 終止子",
    type: "terminator", req: "Prokaryotic", score: 15,
    desc_en: "Must match a Prokaryotic Promoter & Gene. Halts bacterial transcription.",
    desc_zh: "【原核 PROK】原核轉錄終止錨點，積分 15。暗置於槽位 5。",
    edu_zh: "原核終止子會讓 mRNA 折疊成穩定的「髮夾結構（Hairpin Loop）」，像煞車一樣迫使 RNA 聚合酶脫落並精準結束轉錄。",
    edu_en: "Prokaryotic terminators form an RNA hairpin loop followed by a poly-U stretch, physically halting RNA polymerase transcription."
  })),
  ...[47, 48, 49, 50].map(n => ({
    uid: String(n).padStart(2, "0"), img: `assets/cards/${String(n).padStart(2, "0")} SV40 PolyA Terminator.jpg`,
    name: "SV40 PolyA", name_zh: "SV40 PolyA 終止子",
    type: "terminator", req: "Eukaryotic", score: 20,
    desc_en: "Must match a Eukaryotic Promoter & Gene. Directs eukaryotic poly-A tail processing.",
    desc_zh: "【真核 EUK】真核轉錄終止與加尾訊號，積分 20。暗置於槽位 5。",
    edu_zh: "真核細胞轉錄結束時，會由 SV40 PolyA 訊號引導加上長長的「多聚腺苷酸尾巴（Poly-A Tail）」，保護 mRNA 不被細胞酵素降解並助其輸出細胞核！",
    edu_en: "In eukaryotes, the SV40 PolyA signal triggers cleavage and adds a protective poly-adenine tail so mRNA can exit the nucleus intact."
  })),

  // ===================== 7. GENE EDITS — CRISPR (4 Cards — Unique Artworks!) =====================
  ...[51, 52, 53].map(n => ({
    uid: String(n).padStart(2, "0"), img: `assets/cards/${String(n).padStart(2, "0")} Cas9.jpg`,
    name: "CRISPR-Cas9", name_zh: "CRISPR-Cas9 基因剪刀",
    type: "cas9", score: 0,
    desc_en: "Precision-target and deactivate 1 of an opponent's face-down Promoter or Terminator cards.",
    desc_zh: "【基因編輯干擾】指定一名對手，強制隨機摧毀其 1 張暗置的「啟動子」或「終止子」！",
    edu_zh: "源自細菌適應性免疫系統的革命性基因編輯工具：由嚮導 RNA（sgRNA）精準導航至目標 DNA 序列，再由 Cas9 蛋白切斷雙股 DNA！",
    edu_en: "Adapted from bacterial immunity, CRISPR-Cas9 uses a programmable guide RNA to locate and cleave a precise double-stranded DNA target."
  })),
  {
    uid: "54", img: "assets/cards/54 Cas12a.jpg",
    name: "CRISPR-Cas12a (Special)", name_zh: "特別版 CRISPR-Cas12a",
    type: "cas12a", score: 0,
    desc_en: "[Special Edition] Execute a dual-cut: discard BOTH an opponent's active Promoter AND Terminator instantly!",
    desc_zh: "【特別版雙重剪切】全牌庫僅此 1 張！鎖定一名對手，瞬間同時摧毀其「啟動子」與「終止子」！",
    edu_zh: "Cas12a（又稱 Cpf1）是新一代 CRISPR 系統，能利用單一陣列同時處理多個目標位點並產生黏性切口，在多重基因編輯（Multiplex Editing）中威力驚人！",
    edu_en: "Cas12a (Cpf1) processes its own guide-RNA arrays for multiplex editing and creates staggered cuts—making it a powerhouse dual-cutter!"
  }
];

// Unique card templates for the Bio-Wiki Encyclopedia (deduplicated by name)
const BIO_WIKI_CARDS = (() => {
  const seen = new Set();
  return OFFICIAL_DECK_54.filter(c => {
    if (seen.has(c.name)) return false;
    seen.add(c.name);
    return true;
  });
})();
