(function (global) {
  "use strict";

  const PACK_BIO_B03 = {
    packId: "bio-b03",
    version: "1.0.0",
    stages: [
      {
        id: "he_jiankui_bioethics_lab",
        name: "基因編輯與生物倫理評估室",
        enName: "Gene Editing & Bioethics Lab",
        year: 2018,
        discipline: "genetics",
        bg: "assets/stages/he_jiankui_bioethics_lab.jpg",
        palette: { skyTop: "#f8fafc", skyBot: "#e2e8f0", floor: "#cbd5e1", accent: "#e11d48" },
        desc: "探討 CCR5-Δ32 生殖系編輯技術邊界與全球生物倫理共識的潔白無塵檢測室。",
        enDesc: "Clinical lab framing the CCR5-Δ32 germline-editing debate and global bioethics moratorium."
      },
      {
        id: "al_zahrawi_surgery_hall",
        name: "科爾多瓦醫學與外科殿堂",
        enName: "Cordoba Surgical Hall",
        year: 1000,
        discipline: "genetics",
        bg: "assets/stages/al_zahrawi_surgery_hall.jpg",
        palette: { skyTop: "#fefce8", skyBot: "#f1f5f9", floor: "#e2e8f0", accent: "#0284c7" },
        desc: "宰赫拉維撰寫《醫學百科》並發明逾兩百種精密外科器械與羊腸縫線的明亮醫學殿堂。",
        enDesc: "Luminous Andalusian medical hall where Al-Zahrawi pioneered 200+ surgical instruments and catgut sutures."
      },
      {
        id: "zhang_zhongjing_hall",
        name: "南陽傷寒本草醫學書院",
        enName: "Nanyang Classical Medicine Hall",
        year: 205,
        discipline: "genetics",
        bg: "assets/stages/zhang_zhongjing_hall.jpg",
        palette: { skyTop: "#f8fafc", skyBot: "#ecfccb", floor: "#e2e8f0", accent: "#0d9488" },
        desc: "張仲景確立六經辨證論治與經方體系的素雅明亮漢代醫學講堂。",
        enDesc: "Serene classical academy where Zhang Zhongjing systematized herbal clinical formulas."
      },
      {
        id: "zhuang_storm_lab",
        name: "哈佛 STORM 超解析光學室",
        enName: "Harvard STORM Optical Lab",
        year: 2006,
        discipline: "biochem",
        bg: "assets/stages/zhuang_storm_lab.jpg",
        palette: { skyTop: "#f0f9ff", skyBot: "#e0f2fe", floor: "#e2e8f0", accent: "#0284c7" },
        desc: "莊小威突破繞射極限，以光切換單分子定位成像看清奈米級細胞骨架的實驗室。",
        enDesc: "Where Xiaowei Zhuang broke the diffraction limit with STORM super-resolution imaging."
      },
      {
        id: "moerner_optics_lab",
        name: "史丹佛單分子光化學室",
        enName: "Stanford Single-Molecule Optics Lab",
        year: 1997,
        discipline: "biochem",
        bg: "assets/stages/moerner_optics_lab.jpg",
        palette: { skyTop: "#f0fdfa", skyBot: "#e0f2fe", floor: "#e2e8f0", accent: "#0d9488" },
        desc: "莫納實現室溫單一 GFP 分子光開關與單分子光譜探測的光化學平台。",
        enDesc: "Where W. E. Moerner achieved room-temperature single-molecule GFP photoswitching."
      },
      {
        id: "calvin_photo_lab",
        name: "柏克萊光合作用固碳室",
        enName: "Berkeley Photosynthesis Lab",
        year: 1950,
        discipline: "biochem",
        bg: "assets/stages/calvin_photo_lab.jpg",
        palette: { skyTop: "#f7fee7", skyBot: "#ccfbf1", floor: "#e2e8f0", accent: "#65a30d" },
        desc: "卡爾文利用放射性碳-14 追蹤微藻光化學反應，揭示固碳循環的明亮溫室實驗室。",
        enDesc: "Where Melvin Calvin traced carbon-14 in algae to map photosynthetic carbon fixation."
      },
      {
        id: "hippocrates_temple",
        name: "科斯島潔白大理石醫學院",
        enName: "Kos Marble Medical Sanctuary",
        year: -400,
        discipline: "biotech",
        bg: "assets/stages/hippocrates_temple.jpg",
        palette: { skyTop: "#f8fafc", skyBot: "#dbeafe", floor: "#e2e8f0", accent: "#0284c7" },
        desc: "希波克拉底倡導實證臨床觀察與《希波克拉底誓言》的愛琴海潔白醫學聖殿。",
        enDesc: "Sunlit marble sanctuary where Hippocrates founded empirical clinical medicine."
      },
      {
        id: "li_shizhen_herbarium",
        name: "蘄州本草藥圃典籍閣",
        enName: "Qizhou Materia Medica Pavilion",
        year: 1578,
        discipline: "biotech",
        bg: "assets/stages/li_shizhen_herbarium.jpg",
        palette: { skyTop: "#f7fee7", skyBot: "#fef3c7", floor: "#e2e8f0", accent: "#65a30d" },
        desc: "李時珍耗時二十七載編纂《本草綱目》、系統分類近兩千種天然藥材的明亮藥圃。",
        enDesc: "Bright botanical pavilion where Li Shizhen cataloged 1,892 natural medicines."
      },
      {
        id: "tu_youyou_lab",
        name: "北京青蒿素天然藥物萃取室",
        enName: "Artemisinin Extraction Cleanroom",
        year: 1972,
        discipline: "biotech",
        bg: "assets/stages/tu_youyou_lab.jpg",
        palette: { skyTop: "#f0fdfa", skyBot: "#ecfccb", floor: "#e2e8f0", accent: "#0d9488" },
        desc: "屠呦呦受古籍啟發改採低溫乙醚萃取，分離出拯救數百萬人的抗瘧新藥青蒿素。",
        enDesc: "Modern extraction lab where Tu Youyou isolated antimalarial artemisinin from sweet wormwood."
      },
      {
        id: "weiss_circuit_lab",
        name: "MIT 哺乳類基因電路中心",
        enName: "MIT Mammalian Circuit Lab",
        year: 2000,
        discipline: "synbio",
        bg: "assets/stages/weiss_circuit_lab.jpg",
        palette: { skyTop: "#faf5ff", skyBot: "#e0f2fe", floor: "#e2e8f0", accent: "#7c3aed" },
        desc: "羅恩·韋斯在哺乳類細胞內建構 AND/OR 合成基因邏輯閘與可程式化類器官。",
        enDesc: "Cleanroom where Ron Weiss engineered mammalian genetic logic gates and programmable tissues."
      },
      {
        id: "keasling_yeast_lab",
        name: "柏克萊酵母代謝工廠",
        enName: "Berkeley Yeast Biofoundry",
        year: 2006,
        discipline: "synbio",
        bg: "assets/stages/keasling_yeast_lab.jpg",
        palette: { skyTop: "#fffbeb", skyBot: "#ecfccb", floor: "#e2e8f0", accent: "#d97706" },
        desc: "傑·基斯林重構酵母代謝途徑，實現抗瘧藥青蒿酸的合成生物學低成本發酵量產。",
        enDesc: "Where Jay Keasling engineered yeast fermentation to manufacture semi-synthetic artemisinin."
      },
      {
        id: "baker_protein_lab",
        name: "西雅圖從頭蛋白設計中心",
        enName: "Seattle De Novo Protein Institute",
        year: 2024,
        discipline: "synbio",
        bg: "assets/stages/baker_protein_lab.jpg",
        palette: { skyTop: "#f0f9ff", skyBot: "#f3e8ff", floor: "#e2e8f0", accent: "#0284c7" },
        desc: "大衛·貝克運用 Rosetta 與擴散模型從零設計自然界不存在的功能性蛋白質。",
        enDesc: "Bright computational institute where David Baker pioneered de novo protein design."
      }
    ],

    fighters: [
      {
        id: "he_jiankui",
        name: "賀建奎",
        enName: "He Jiankui",
        title: "基因倫理爭議焦點",
        enTitle: "Germline Ethics Case Study",
        discovery: "CCR5-Δ32 胚胎編輯與倫理紅線",
        enDiscovery: "CCR5-Δ32 Editing & Bioethics Moratorium",
        year: 2018,
        discipline: "genetics",
        stageId: "he_jiankui_bioethics_lab",
        portrait: "assets/portraits/he_jiankui.jpg",
        sprite: "assets/sprites/he_jiankui.png",
        colors: { primary: "#e11d48", secondary: "#ffe4e6", glow: "#f43f5e" },
        stats: { hp: 990, atk: 105, spd: 100, tech: 100 },
        moves: {
          light: { name: "CCR5 位點掃描", enName: "CCR5 Locus Scan", mechanism: "定位免疫細胞膜上 HIV 入侵所需之 CCR5 共受體基因", enMechanism: "Targets the CCR5 co-receptor gene involved in HIV cell entry.", vfx: "crispr_slash", damage: 56, range: 114, startup: 5, active: 5, recovery: 8, meterGain: 9 },
          heavy: { name: "脫靶風險重擊", enName: "Off-Target Cleave", mechanism: "非可控雙股切割可能引發基因組嵌合與脫靶突變風險", enMechanism: "Uncontrolled editing risks mosaicism and unintended off-target mutations.", vfx: "ethics_ccr5", damage: 110, range: 140, startup: 12, active: 6, recovery: 16, meterGain: 15 },
          special: { name: "Δ32 缺失脈衝", enName: "Delta-32 Deletion Pulse", mechanism: "模擬自然界 32 鹼基缺失突變，阻斷病毒結合受體", enMechanism: "Mimics the natural 32-bp deletion disrupting viral entry.", vfx: "ethics_ccr5", damage: 146, range: 265, startup: 12, active: 10, recovery: 17, meterGain: 20, isProjectile: true },
          special2: { name: "倫理反噬鎖定", enName: "Ethics Backlash Lock", gimmick: "ccr5_lockout", mechanism: "強行延長對手 SP2 冷卻 +2.2 秒並重創，但自身承擔代價 (-10 HP)！", enMechanism: "Extends foe SP2 cooldown by +2.2s with heavy strike, taking -10 HP recoil!", vfx: "ethics_ccr5", damage: 148, range: 360, startup: 11, active: 8, recovery: 15, meterGain: 12 },
          super: { name: "生殖系紅線·全球倫理警鐘", enName: "Germline Red Line: Global Alert", mechanism: "高能量編輯衝擊伴隨倫理警報光陣，提醒科學必須受規範約束", enMechanism: "High-impact editing shockwave underscoring global bioethics guardrails.", vfx: "ethics_ccr5", damage: 295, range: 360, startup: 15, active: 20, recovery: 22, meterCost: 100 }
        },
        rivals: { intro: "技術的邊界在哪裡？這場辯論寫進了現代科學史。", win: "力量愈大，生物倫理與安全審查的紅線就愈不能逾越。" },
        enRivals: { intro: "Where is the red line of germline engineering? Science remembers.", win: "Power without rigorous ethics and safety review invites lasting cost." },
        edu: {
          summary: "2018 年賀建奎未經合規倫理審查即對人類胚胎進行 CCR5 基因編輯，引發全球科學界強烈譴責，促成國際間針對可遺傳生殖系基因編輯的嚴格監管與暫緩令。",
          howItWorks: [
            "CCR5-Δ32 概念：天然帶此缺失突變者對多數 HIV 毒株具抗性。",
            "風險問題：胚胎階段編輯易產生嵌合體、脫靶突變與未知跨世代遺傳風險。",
            "倫理共識：目前國際科學界嚴格禁止將可遺傳生殖系編輯用於臨床懷孕。"
          ],
          clinicalApp: "正統醫學改採安全可控的『體細胞（Somatic）基因編輯』——例如針對成人造血幹細胞進行 CCR5 或 BCL11A 編輯，不影響後代基因組。",
          impact: "成為現代生物醫學倫理、知情同意與基因編輯法規最重要的警示案例。",
          keyTerms: [
            { term: "生殖系 vs 體細胞編輯", def: "體細胞編輯僅作用於病患本身；生殖系編輯會遺傳給所有後代，受全球嚴格管制。" },
            { term: "脫靶效應 (Off-Target)", def: "基因編輯酵素誤切非目標 DNA 序列所導致的潛在致癌或異常風險。" }
          ]
        },
        eduEn: {
          summary: "In 2018, He Jiankui's unapproved CCR5 editing of human embryos sparked worldwide condemnation, cementing strict international oversight and a moratorium on clinical heritable germline editing.",
          howItWorks: [
            "CCR5-Δ32 Concept: A natural 32-bp deletion confers resistance to most HIV strains.",
            "Scientific Risks: Embryo editing risks genetic mosaicism, off-target cuts, and unknown heritable harms.",
            "Global Consensus: Heritable human germline editing remains strictly barred from clinical pregnancy."
          ],
          clinicalApp: "Legitimate medicine focuses on somatic gene editing (e.g., adult stem cells), which treats patients safely without altering future generations.",
          impact: "Landmark bioethics case study shaping modern informed consent and gene-editing governance.",
          keyTerms: [
            { term: "Somatic vs. Germline", def: "Somatic edits affect only the patient; germline edits pass to offspring." },
            { term: "Off-Target Effects", def: "Unintended DNA cuts elsewhere in the genome." }
          ]
        }
      },
      {
        id: "al_zahrawi",
        name: "宰赫拉維",
        enName: "Al-Zahrawi",
        title: "古代外科學之父",
        enTitle: "Father of Operative Surgery",
        discovery: "《醫學百科》與羊腸縫線、兩百種器械",
        enDiscovery: "Kitab al-Tasrif & Catgut Sutures",
        year: 1000,
        discipline: "genetics",
        stageId: "al_zahrawi_surgery_hall",
        portrait: "assets/portraits/al_zahrawi.jpg",
        sprite: "assets/sprites/al_zahrawi.png",
        colors: { primary: "#0284c7", secondary: "#fef3c7", glow: "#0ea5e9" },
        stats: { hp: 1030, atk: 98, spd: 96, tech: 102 },
        moves: {
          light: { name: "精密銀鉗點擊", enName: "Forceps Precision Jab", mechanism: "改良手術鉗精準夾持止血與分離組織", enMechanism: "Engineered forceps isolate vessels with minimal tissue trauma.", vfx: "dna_xray", damage: 56, range: 114, startup: 5, active: 5, recovery: 8, meterGain: 9 },
          heavy: { name: "黃金手術刀斬", enName: "Scalpel Arc Strike", mechanism: "繪製並標準化逾兩百種外科器械形制", enMechanism: "Standardized over 200 precision surgical instruments.", vfx: "crispr_slash", damage: 108, range: 138, startup: 11, active: 6, recovery: 15, meterGain: 15 },
          special: { name: "止血結紮脈衝", enName: "Vascular Ligature Wave", mechanism: "以結紮線阻斷出血點提升手術存活率", enMechanism: "Arterial ligature seals vessels cleanly to prevent hemorrhage.", vfx: "recombinant_splice", damage: 145, range: 260, startup: 12, active: 10, recovery: 17, meterGain: 20, isProjectile: true },
          special2: { name: "羊腸縫線修復", enName: "Catgut Suture Heal", gimmick: "catgut_suture", mechanism: "可吸收羊腸線縫合創口：清除 DoT 並回復 +52 HP，近身反震敵人！", enMechanism: "Absorbable suture cleanses DoT, restores +52 HP, and knocks back close foes!", vfx: "ipsc_reprogram", damage: 72, range: 170, startup: 10, active: 8, recovery: 14, meterGain: 12 },
          super: { name: "醫學百科·外科黃金時代", enName: "Al-Tasrif: Surgical Mastery", mechanism: "三十卷醫學百科化作精密光影器械陣列橫掃全場", enMechanism: "Thirty volumes of surgical innovation unleash a gleaming precision array.", vfx: "dna_xray", damage: 292, range: 355, startup: 15, active: 20, recovery: 22, meterCost: 100 }
        },
        rivals: { intro: "在刀鋒落下的那一刻，精準與對生命的敬畏同樣重要。", win: "羊腸縫線終將被身體吸收，而醫學的技藝流傳千年。" },
        enRivals: { intro: "When the blade falls, precision and reverence for life move together.", win: "Absorbable sutures vanish—surgical knowledge endures for millennia." },
        edu: {
          summary: "安達盧西亞外科先驅宰赫拉維著成三十卷《醫學百科》，記載逾兩百種外科器械圖譜，並首度推廣可吸收的羊腸縫線與血友病遺傳觀察。",
          howItWorks: [
            "器械標準化：設計手術鉗、骨鋸、產鉗與縫合針並繪製教學圖解。",
            "生物可吸收材料：利用羊腸製成體內可自然降解的縫線。",
            "早期遺傳紀錄：是最早明確記載血友病具家族遺傳傾向的學者之一。"
          ],
          clinicalApp: "現代生物可降解醫用高分子縫線（如 PGA/PLGA）與微創顯微手術器械皆延續他的核心設計理念。",
          impact: "作為歐洲大學醫學教科書流傳超過五百年。",
          keyTerms: [
            { term: "羊腸縫線 (Catgut)", def: "史上最早廣泛應用的生物可吸收天然外科縫合線。" },
            { term: "早期血友病觀察", def: "記錄男性出血不止具家族遺傳模式的先驅文獻。" }
          ]
        },
        eduEn: {
          summary: "Andalusian surgeon Al-Zahrawi authored the 30-volume Kitab al-Tasrif, cataloging 200+ surgical tools, catgut sutures, and early familial hemophilia notes.",
          howItWorks: [
            "Tool Standardization: Illustrated specialized scalpels, forceps, and bone saws.",
            "Bioabsorbable Sutures: Introduced catgut threads that dissolve naturally inside tissue.",
            "Familial Bleeding Notes: Documented hereditary patterns resembling hemophilia."
          ],
          clinicalApp: "Direct ancestor of modern biodegradable polymer sutures (PGA/PLGA) and minimally invasive microsurgical instruments.",
          impact: "Standard European medical text for over five centuries.",
          keyTerms: [
            { term: "Catgut Suture", def: "First widely used bioabsorbable surgical thread." },
            { term: "Kitab al-Tasrif", def: "Foundational illustrated encyclopedia of operative surgery." }
          ]
        }
      },
      {
        id: "zhang_zhongjing",
        name: "張仲景",
        enName: "Zhang Zhongjing",
        title: "古代醫聖",
        enTitle: "Sage of Classical Medicine",
        discovery: "《傷寒雜病論》與六經辨證經方",
        enDiscovery: "Treatise on Cold Damage & Herbal Formulas",
        year: 205,
        discipline: "genetics",
        stageId: "zhang_zhongjing_hall",
        portrait: "assets/portraits/zhang_zhongjing.jpg",
        sprite: "assets/sprites/zhang_zhongjing.png",
        colors: { primary: "#0d9488", secondary: "#ecfccb", glow: "#10b981" },
        stats: { hp: 1045, atk: 98, spd: 92, tech: 104 },
        moves: {
          light: { name: "切脈探微", enName: "Pulse Diagnosis Tap", mechanism: "望聞問切四診合參判斷寒熱虛實", enMechanism: "Reads physiological balance before administering targeted therapy.", vfx: "pea_punnett", damage: 56, range: 112, startup: 6, active: 5, recovery: 8, meterGain: 9 },
          heavy: { name: "桂枝解肌掌", enName: "Cinnamon Decoction Palm", mechanism: "調和營衛平衡，祛散表邪", enMechanism: "Balances immune warmth and surface circulation.", vfx: "herbal_artemisinin", damage: 106, range: 138, startup: 12, active: 6, recovery: 15, meterGain: 15 },
          special: { name: "經方藥氣波", enName: "Classical Formula Wave", mechanism: "君臣佐使精密配伍形成協同效應", enMechanism: "Synergistic herbal pairing fires a balanced medicinal wave.", vfx: "herbal_artemisinin", damage: 145, range: 265, startup: 12, active: 10, recovery: 17, meterGain: 20, isProjectile: true },
          special2: { name: "六經調和湯", enName: "Six-Meridian Balance", gimmick: "decoction_balance", mechanism: "依血量自適應！HP≥50% 強化攻擊 +16%（5s），HP<50% 回復 +62 HP！", enMechanism: "Adaptive formula: +16% ATK if HP≥50%, or restores +62 HP if HP<50%!", vfx: "herbal_artemisinin", damage: 68, range: 165, startup: 10, active: 8, recovery: 14, meterGain: 12 },
          super: { name: "傷寒論·萬方歸宗", enName: "Treatise of Formulas: Harmony", mechanism: "三陰三陽六經共鳴，化為翠金藥陣席捲全場", enMechanism: "Full-screen emerald herbal array harmonizes and overwhelms the foe.", vfx: "herbal_artemisinin", damage: 294, range: 360, startup: 15, active: 20, recovery: 22, meterCost: 100 }
        },
        rivals: { intro: "同病異治、異病同治——體質與系統平衡決定一切。", win: "良方不在名貴，而在對證與精準配伍。" },
        enRivals: { intro: "Treat the individual system, not just the surface symptom.", win: "True medicine balances synergy, dosage, and timing." },
        edu: {
          summary: "東漢醫聖張仲景撰寫《傷寒雜病論》，確立「辨證論治」原則與嚴謹方劑配伍，被譽為『眾方之祖』。",
          howItWorks: [
            "六經辨證：按疾病演進階段與全身反應進行分層診斷。",
            "系統配伍：君臣佐使多味協同，兼顧主效與減輕副作用。",
            "個人化治療：隨患者體質動態調整方藥劑量。"
          ],
          clinicalApp: "當代『系統藥理學（Network Pharmacology）』與多標靶聯合用藥正重新驗證這種多成分協同調控機制的現代價值。",
          impact: "影響東亞醫學逾一千八百年，至今仍是天然藥物開發的重要線索庫。",
          keyTerms: [
            { term: "辨證論治", def: "依整體生理表徵分層決策的早期個人化醫學思維。" },
            { term: "系統藥理學", def: "以分子網絡視角分析多成分藥物協同作用之現代學科。" }
          ]
        },
        eduEn: {
          summary: "Zhang Zhongjing wrote the Treatise on Cold Damage, establishing stratified diagnosis and multi-herb synergistic formulas.",
          howItWorks: [
            "Stratified Staging: Tracks disease progression across systemic patterns.",
            "Synergistic Formulations: Combines active agents to boost efficacy and curb toxicity.",
            "Dynamic Dosing: Adjusts formulas to individual patient response."
          ],
          clinicalApp: "Inspires modern network pharmacology and multi-target combination therapy research using natural-product libraries.",
          impact: "Foundational classic of East Asian medicine for over 1,800 years.",
          keyTerms: [
            { term: "Network Pharmacology", def: "Studying multi-component synergy across biological pathways." },
            { term: "Precision Staging", def: "Tailoring treatment intensity to systemic disease phase." }
          ]
        }
      },
      {
        id: "zhuang_xiaowei",
        name: "莊小威",
        enName: "Xiaowei Zhuang",
        title: "超解析光化學女王",
        enTitle: "Super-Resolution Imaging Pioneer",
        discovery: "STORM 單分子光切換超解析成像",
        enDiscovery: "STORM Single-Molecule Photophysics",
        year: 2006,
        discipline: "biochem",
        stageId: "zhuang_storm_lab",
        portrait: "assets/portraits/zhuang_xiaowei.jpg",
        sprite: "assets/sprites/zhuang_xiaowei.png",
        colors: { primary: "#0284c7", secondary: "#e0f2fe", glow: "#38bdf8" },
        stats: { hp: 995, atk: 103, spd: 106, tech: 108 },
        moves: {
          light: { name: "單分子點亮", enName: "Single-Molecule Flash", mechanism: "以低強度雷射隨機激活極少數光切換螢光分子", enMechanism: "Stochastically activates sparse photoswitchable fluorophores.", vfx: "photochem_storm", damage: 56, range: 115, startup: 5, active: 5, recovery: 8, meterGain: 9 },
          heavy: { name: "突破繞射極限", enName: "Sub-Diffraction Strike", mechanism: "超越 200nm 阿貝繞射極限，精確鎖定至 20nm 位置", enMechanism: "Breaks the 200nm optical limit down to 20nm localization.", vfx: "photochem_storm", damage: 108, range: 140, startup: 11, active: 6, recovery: 15, meterGain: 15 },
          special: { name: "MERFISH 光學條碼", enName: "MERFISH Barcode Beam", mechanism: "多重輪次螢光雜交同時定位數千種單細胞 mRNA", enMechanism: "Combinatorial optical barcoding maps thousands of RNA species.", vfx: "photochem_storm", damage: 149, range: 270, startup: 12, active: 10, recovery: 17, meterGain: 20, isProjectile: true },
          special2: { name: "STORM 閃爍定格", enName: "STORM Blink Lock", gimmick: "storm_blink", mechanism: "光化學切換瞬間定格對手 0.38s 並暴露奈米弱點（受傷 +18%，4s）！", enMechanism: "Photoswitches the foe frozen for 0.38s and exposes +18% DMG weakness (4s)!", vfx: "photochem_storm", damage: 88, range: 340, startup: 10, active: 8, recovery: 13, meterGain: 14 },
          super: { name: "STORM·奈米宇宙顯影", enName: "STORM: Nanoscale Cosmos", mechanism: "數萬顆單分子光點匯聚重建神經元膜骨架極致光景", enMechanism: "Tens of thousands of blinking photons reconstruct a full-screen storm.", vfx: "photochem_storm", damage: 300, range: 370, startup: 15, active: 20, recovery: 22, meterCost: 100 }
        },
        rivals: { intro: "別說光學顯微鏡看不到 20 奈米——讓分子輪流閃爍就看得一清二楚！", win: "每一次光化學明滅，都畫出了細胞最真實的座標。" },
        enRivals: { intro: "They said light couldn't resolve 20 nanometers—watch molecules blink!", win: "Every photochemical flash reveals a hidden cellular galaxy." },
        edu: {
          summary: "莊小威融合光化學與單分子光譜，發明 STORM（隨機光學重建顯微術）並進一步開發空間轉錄體技術 MERFISH。",
          howItWorks: [
            "光化學開關：利用 Cy5/Cy3 染料在暗態與亮態間可逆切換。",
            "稀疏定位：每幀僅點亮少量不重疊分子，以高斯擬合算出奈米中心。",
            "超解析重建：疊加數千幀畫面獲得比傳統顯微鏡清晰十倍的影像。"
          ],
          clinicalApp: "揭示神經元軸突週期性肌動蛋白環結構，並以 MERFISH 繪製腫瘤微環境與腦組織單細胞空間基因圖譜，推動精準癌症病理診斷。",
          impact: "開創現代超解析度生物成像與空間多體學革命。",
          keyTerms: [
            { term: "STORM 超解析術", def: "突破可見光繞射極限至 ~20 nm 的單分子定位顯微技術。" },
            { term: "MERFISH", def: "多重抗錯螢光原位雜交，在完整組織中讀取數千種基因位置。" }
          ]
        },
        eduEn: {
          summary: "Xiaowei Zhuang invented STORM super-resolution microscopy using photoswitchable dyes and developed MERFISH spatial transcriptomics.",
          howItWorks: [
            "Photoswitching: Reversible dark/bright states separate overlapping fluorophores in time.",
            "Gaussian Fitting: Each isolated spot is pinpointed to ~20 nm accuracy.",
            "Image Reconstruction: Thousands of frames merge into a sub-diffraction map."
          ],
          clinicalApp: "Maps periodic neuronal membrane skeletons and single-cell tumor microenvironments for precision spatial pathology.",
          impact: "Transformed nanobiology and spatial multi-omics.",
          keyTerms: [
            { term: "STORM", def: "Stochastic Optical Reconstruction Microscopy achieving ~20 nm resolution." },
            { term: "MERFISH", def: "Multiplexed error-robust FISH profiling thousands of RNAs in situ." }
          ]
        }
      },
      {
        id: "moerner",
        name: "威廉·莫納",
        enName: "W. E. Moerner",
        title: "單分子光譜開拓者",
        enTitle: "Single-Molecule Photochemist",
        discovery: "單分子光學偵測與室溫 GFP 光開關",
        enDiscovery: "Single-Molecule Detection & GFP Photoswitching",
        year: 1997,
        discipline: "biochem",
        stageId: "moerner_optics_lab",
        portrait: "assets/portraits/moerner.jpg",
        sprite: "assets/sprites/moerner.png",
        colors: { primary: "#0d9488", secondary: "#ccfbf1", glow: "#2dd4bf" },
        stats: { hp: 1005, atk: 101, spd: 102, tech: 107 },
        moves: {
          light: { name: "光子激發擊", enName: "Photon Excitation Jab", mechanism: "單一雷射光子精準激發單個染料分子躍遷", enMechanism: "Single laser photons excite individual fluorophore dipoles.", vfx: "photochem_storm", damage: 55, range: 114, startup: 5, active: 5, recovery: 8, meterGain: 9 },
          heavy: { name: "光漂白脈衝", enName: "Photobleach Pulse", mechanism: "強光脈衝使目標分子暫時進入暗態失去反應", enMechanism: "High-intensity pulse pushes targets into a dark triplet state.", vfx: "gfp_rainbow", damage: 106, range: 138, startup: 11, active: 6, recovery: 15, meterGain: 15 },
          special: { name: "室溫 GFP 雙波長", enName: "Dual-Laser GFP Wave", mechanism: "488nm 讀取與 405nm 喚醒交錯運作", enMechanism: "Alternating 488nm readout and 405nm photoactivation beam.", vfx: "gfp_rainbow", damage: 147, range: 265, startup: 12, active: 10, recovery: 17, meterGain: 20, isProjectile: true },
          special2: { name: "光開關重啟", enName: "Photoswitch Reset", gimmick: "photo_switch", mechanism: "405nm 藍紫光重啟分子開關：抽取對手 12 ATP 並縮短自身冷卻 -1.5s！", enMechanism: "405nm reset siphons 12 ATP from the foe and speeds own tempo!", vfx: "photochem_storm", damage: 82, range: 280, startup: 10, active: 7, recovery: 12, meterGain: 14 },
          super: { name: "單分子光譜·光子極光", enName: "Single-Molecule Aurora", mechanism: "室溫單分子光化學閃爍化作萬丈青藍極光覆蓋全場", enMechanism: "Full-screen single-molecule laser spectroscopy aurora burst.", vfx: "photochem_storm", damage: 298, range: 365, startup: 15, active: 20, recovery: 22, meterCost: 100 }
        },
        rivals: { intro: "即使只有一顆分子，在光化學雷射下也藏不住它的閃耀。", win: "從低溫固體到活細胞 GFP，我看見了單一分子的呼吸。" },
        enRivals: { intro: "Even a single molecule shines clearly under laser spectroscopy.", win: "Watching single molecules blink unlocked nanoscale biology." },
        edu: {
          summary: "莫納首度在凝聚態光學偵測到『單一分子』，更關鍵發現室溫下的黃綠色螢光蛋白（GFP 變體）可被 405nm 雷射重新「點亮」，催生單分子超解析顯微學。",
          howItWorks: [
            "極致信噪比：壓低背景光學雜訊以捕獲單分子微弱吸收與螢光。",
            "GFP 光切換：發現暗態 GFP 可被特定波長雷射可逆喚醒。",
            "奠定 PALM/STORM：為活體奈米追蹤提供物理與光化學基礎。"
          ],
          clinicalApp: "廣泛應用於病毒入侵活細胞路徑追蹤、核糖體翻譯動態研究與抗癌藥物靶點單分子結合動力學測試。",
          impact: "2014 年榮獲諾貝爾化學獎。",
          keyTerms: [
            { term: "單分子光譜學", def: "繞過整體平均、逐一觀測單個分子行為的光物理化學技術。" },
            { term: "可逆光切換 (Photoswitching)", def: "以特定光波長控制螢光蛋白在亮態與暗態間反覆切換。" }
          ]
        },
        eduEn: {
          summary: "W. E. Moerner achieved the first optical detection of a single molecule and discovered room-temperature photoswitching of GFP variants.",
          howItWorks: [
            "Single-Molecule Signal: Suppressed background noise to measure individual dipoles.",
            "405nm Reactivation: Proved dark GFP molecules can be switched back ON with light.",
            "Super-Resolution Foundation: Enabled PALM/STORM nanoscopy inside live cells."
          ],
          clinicalApp: "Tracks single viral particles entering cells and measures real-time binding kinetics of targeted cancer drugs.",
          impact: "2014 Nobel Prize in Chemistry.",
          keyTerms: [
            { term: "Single-Molecule Optics", def: "Measuring individual molecules instead of ensemble averages." },
            { term: "GFP Photoswitching", def: "Light-controlled blinking powering nanoscopic live-cell imaging." }
          ]
        }
      },
      {
        id: "calvin",
        name: "梅爾文·卡爾文",
        enName: "Melvin Calvin",
        title: "光合作用光化學家",
        enTitle: "Photosynthesis Photochemist",
        discovery: "卡爾文循環（光合作用固碳路徑）",
        enDiscovery: "Calvin Cycle & Carbon Fixation",
        year: 1950,
        discipline: "biochem",
        stageId: "calvin_photo_lab",
        portrait: "assets/portraits/calvin.jpg",
        sprite: "assets/sprites/calvin.png",
        colors: { primary: "#65a30d", secondary: "#ecfccb", glow: "#84cc16" },
        stats: { hp: 1025, atk: 99, spd: 96, tech: 106 },
        moves: {
          light: { name: "碳-14 標記擊", enName: "Carbon-14 Tracer Jab", mechanism: "以放射性 ¹⁴CO₂ 追蹤光合作用初級產物", enMechanism: "Traces early photosynthetic intermediates with ¹⁴CO₂.", vfx: "pea_punnett", damage: 55, range: 112, startup: 6, active: 5, recovery: 8, meterGain: 9 },
          heavy: { name: "RuBisCO 固碳壓", enName: "RuBisCO Fixation Slam", mechanism: "將二氧化碳固定於五碳糖 RuBP 啟動合成", enMechanism: "RuBisCO fixes CO₂ into five-carbon RuBP sugars.", vfx: "pea_punnett", damage: 106, range: 138, startup: 12, active: 6, recovery: 15, meterGain: 15 },
          special: { name: "光化學還原波", enName: "Photochemical ATP Wave", mechanism: "將光反應產生的 ATP 與 NADPH 轉化為化學能", enMechanism: "Converts light-harvested ATP/NADPH into organic energy waves.", vfx: "herbal_artemisinin", damage: 146, range: 265, startup: 12, active: 10, recovery: 17, meterGain: 20, isProjectile: true },
          special2: { name: "光合固碳充能", enName: "Carbon Fixation Recharge", gimmick: "carbon_fix", mechanism: "吸收場上光能轉化為自身能量：立即 +22 ATP 並回復 +28 HP！", enMechanism: "Harvests light energy into +22 ATP meter and +28 HP recovery!", vfx: "pea_punnett", damage: 60, range: 165, startup: 10, active: 8, recovery: 14, meterGain: 0 },
          super: { name: "卡爾文循環·生命光能矩陣", enName: "Calvin Cycle: Solar Fixation", mechanism: "固碳、還原與再生三階段循環化作全屏翠綠光化學洪流", enMechanism: "Full-screen fixation, reduction, and regeneration photochemical burst.", vfx: "pea_punnett", damage: 294, range: 360, startup: 15, active: 20, recovery: 22, meterCost: 100 }
        },
        rivals: { intro: "陽光、二氧化碳與一盆綠藻——那就是地球所有食物與能量的起點！", win: "¹⁴C 畫出的每一圈循環，都是植物把光寫成糖的秘密。" },
        enRivals: { intro: "Sunlight, CO₂, and green algae—the engine powering all life on Earth!", win: "Carbon-14 traced the cycle turning light into living sugar." },
        edu: {
          summary: "卡爾文運用放射性碳-14（¹⁴C）與二維紙層析技術，在綠藻中解開植物將 CO₂ 轉化為葡萄糖的『卡爾文循環』光化學路徑。",
          howItWorks: [
            "固碳階段：RuBisCO 酵素將 CO₂ 固定生成三碳化合物 3-PGA。",
            "還原階段：消耗光反應產生的 ATP 與 NADPH 合成 G3P 糖。",
            "再生階段：部分 G3P 循環再生五碳 RuBP 維持運作。"
          ],
          clinicalApp: "當代合成生物學正改造 RuBisCO 酵素與設計人工固碳路徑（如 CETCH 循環），用於開發高產量生質燃料、微藻碳捕捉與永續醫藥原料生產。",
          impact: "1961 年獲諾貝爾化學獎。",
          keyTerms: [
            { term: "RuBisCO", def: "地球上含量最豐富的酵素，負責光合作用固定二氧化碳。" },
            { term: "合成固碳路徑", def: "透過合成生物學提升碳捕捉效率的新世代代謝工程。" }
          ]
        },
        eduEn: {
          summary: "Using radioactive carbon-14 and 2D chromatography, Melvin Calvin mapped how plants convert CO₂ into sugars via the Calvin Cycle.",
          howItWorks: [
            "Fixation: RuBisCO fixes CO₂ into 3-phosphoglycerate.",
            "Reduction: Light-derived ATP and NADPH build energy-rich G3P sugars.",
            "Regeneration: Five-carbon RuBP is recycled for continuous turnover."
          ],
          clinicalApp: "Guides modern synthetic-biology carbon-capture circuits and engineered algae biofactories making sustainable pharmaceuticals and biofuels.",
          impact: "1961 Nobel Prize in Chemistry.",
          keyTerms: [
            { term: "RuBisCO", def: "Most abundant enzyme on Earth, catalyzing CO₂ fixation." },
            { term: "Synthetic Carbon Fixation", def: "Engineered metabolic pathways boosting CO₂ capture efficiency." }
          ]
        }
      },
      {
        id: "hippocrates",
        name: "希波克拉底",
        enName: "Hippocrates",
        title: "古希臘醫學之父",
        enTitle: "Father of Clinical Medicine",
        discovery: "實證臨床醫學與醫師誓言",
        enDiscovery: "Empirical Medicine & Hippocratic Oath",
        year: -400,
        discipline: "biotech",
        stageId: "hippocrates_temple",
        portrait: "assets/portraits/hippocrates.jpg",
        sprite: "assets/sprites/hippocrates.png",
        colors: { primary: "#0284c7", secondary: "#f8fafc", glow: "#38bdf8" },
        stats: { hp: 1040, atk: 98, spd: 94, tech: 102 },
        moves: {
          light: { name: "蛇杖點擊", enName: "Asclepius Staff Jab", mechanism: "實證觀察病徵區分自然成因與迷信", enMechanism: "Grounds diagnosis in systematic bedside observation.", vfx: "dna_xray", damage: 56, range: 114, startup: 6, active: 5, recovery: 8, meterGain: 9 },
          heavy: { name: "科斯學派重擊", enName: "Kos School Strike", mechanism: "記錄病程發展並強調預防與衛生", enMechanism: "Documents prognosis with emphasis on diet and hygiene.", vfx: "dna_xray", damage: 108, range: 138, startup: 12, active: 6, recovery: 15, meterGain: 15 },
          special: { name: "誓言護體波", enName: "Oath Pulse Wave", mechanism: "『首先不傷害』原則化作潔白防護衝擊波", enMechanism: "First-do-no-harm principle projects a radiant protective wave.", vfx: "ipsc_reprogram", damage: 145, range: 265, startup: 12, active: 10, recovery: 17, meterGain: 20, isProjectile: true },
          special2: { name: "醫師誓言聖盾", enName: "Oath Aegis", gimmick: "oath_aegis", mechanism: "展開 3.2 秒誓言光環：減免投擲與破防，並震開近身敵人！", enMechanism: "Raises a 3.2s oath ward reducing damage and pushing close foes back!", vfx: "ipsc_reprogram", damage: 76, range: 185, startup: 9, active: 8, recovery: 12, meterGain: 12 },
          super: { name: "希波克拉底·實證醫學曙光", enName: "Hippocratic Oath: Dawn of Science", mechanism: "潔白大理石光柱降臨，宣告醫學邁入理性與倫理時代", enMechanism: "Full-screen luminous marble shockwave honoring empirical medical ethics.", vfx: "ipsc_reprogram", damage: 294, range: 360, startup: 15, active: 20, recovery: 22, meterCost: 100 }
        },
        rivals: { intro: "首先，不傷害（Primum non nocere）——這是所有科學與醫學的第一課。", win: "疾病並非神靈降罪，而是可以被觀察、理解與治癒的自然現象。" },
        enRivals: { intro: "First, do no harm—that is the timeless foundation of medicine.", win: "Disease is a natural process to be observed, understood, and healed." },
        edu: {
          summary: "希波克拉底將醫學從神巫信仰獨立出來，建立床邊觀察紀錄、預後評估與延續兩千多年的《希波克拉底誓言》醫療倫理。",
          howItWorks: [
            "去迷信化：主張癲癇等疾病皆有自然生理成因。",
            "臨床紀錄：詳細追蹤病患飲食、氣候與每日症狀變化。",
            "職業倫理：確立保密義務與『首先不傷害』原則。"
          ],
          clinicalApp: "直接構成當代循證醫學（Evidence-Based Medicine）、臨床試驗 IRB 倫理審查與現代醫學誓詞的核心精神。",
          impact: "被尊稱為西方臨床醫學與生物倫理之父。",
          keyTerms: [
            { term: "希波克拉底誓言", def: "強調病患利益優先與不傷害原則的醫療倫理典範。" },
            { term: "循證醫學", def: "以系統臨床觀察與數據而非臆測為依據的現代治療模式。" }
          ]
        },
        eduEn: {
          summary: "Hippocrates separated medicine from superstition, pioneering bedside case histories, prognosis, and the Hippocratic Oath.",
          howItWorks: [
            "Natural Causes: Treated epilepsy and fevers as biological rather than supernatural.",
            "Clinical Logging: Recorded diet, environment, and daily symptom curves.",
            "Medical Ethics: Codified confidentiality and non-maleficence."
          ],
          clinicalApp: "Forms the ethical bedrock of modern evidence-based medicine, clinical trial IRB oversight, and modern gene-therapy safety standards.",
          impact: "Honored as the Father of Western Clinical Medicine.",
          keyTerms: [
            { term: "Hippocratic Oath", def: "Enduring ethical pledge prioritizing patient welfare." },
            { term: "Evidence-Based Medicine", def: "Grounding treatments in systematic empirical observation." }
          ]
        }
      },
      {
        id: "li_shizhen",
        name: "李時珍",
        enName: "Li Shizhen",
        title: "本草分類巨匠",
        enTitle: "Master of Materia Medica",
        discovery: "《本草綱目》與天然藥物分類",
        enDiscovery: "Compendium of Materia Medica",
        year: 1578,
        discipline: "biotech",
        stageId: "li_shizhen_herbarium",
        portrait: "assets/portraits/li_shizhen.jpg",
        sprite: "assets/sprites/li_shizhen.png",
        colors: { primary: "#65a30d", secondary: "#fef3c7", glow: "#84cc16" },
        stats: { hp: 1020, atk: 101, spd: 98, tech: 104 },
        moves: {
          light: { name: "採藥鋤點擊", enName: "Herb-Pick Strike", mechanism: "實地考察辨識藥材真偽與產地", enMechanism: "Field verification prevents misidentified botanical species.", vfx: "herbal_artemisinin", damage: 56, range: 114, startup: 5, active: 5, recovery: 8, meterGain: 9 },
          heavy: { name: "本草分類重斬", enName: "Taxonomy Sweep", mechanism: "首創『從微至巨、從賤至貴』自然分類法", enMechanism: "Systematically classifies natural products by shared traits.", vfx: "herbal_artemisinin", damage: 108, range: 138, startup: 11, active: 6, recovery: 15, meterGain: 15 },
          special: { name: "百草飛葉彈", enName: "Botanical Essence Volley", mechanism: "濃縮天然化合物釋放植物藥理能量波", enMechanism: "Concentrated phytochemical wave strikes across the lab.", vfx: "herbal_artemisinin", damage: 147, range: 265, startup: 12, active: 10, recovery: 17, meterGain: 20, isProjectile: true },
          special2: { name: "百草精萃三選", enName: "Materia Medica Trio", gimmick: "materia_burst", mechanism: "隨機釋放本草功效：回血 +46 HP / 溶壁毒霧 / 自身加速 +15%！", enMechanism: "Random botanical synergy: heal +46 HP, lysis DoT, or +15% speed boost!", vfx: "herbal_artemisinin", damage: 78, range: 230, startup: 10, active: 8, recovery: 13, meterGain: 13 },
          super: { name: "本草綱目·千藥歸元", enName: "Materia Medica: 1,892 Remedies", mechanism: "收錄 1,892 種藥材與 11,096 附方化作金翠藥嵐", enMechanism: "1,892 cataloged natural medicines erupt in an emerald-gold botanical storm.", vfx: "herbal_artemisinin", damage: 296, range: 360, startup: 15, active: 20, recovery: 22, meterCost: 100 }
        },
        rivals: { intro: "實地採集二十七年，草木石蟲皆有其理！", win: "讀懂自然界的分子寶庫，就能為現代新藥點亮方向。" },
        enRivals: { intro: "Twenty-seven years in the field—every plant holds chemistry.", win: "Nature's catalog remains the richest library for drug discovery." },
        edu: {
          summary: "明代藥學家李時珍實地考察二十七年著成《本草綱目》，收錄 1,892 種藥物與超過一萬條方劑，建立領先時代的天然物分類體系。",
          howItWorks: [
            "田野校正：糾正前代典籍混淆藥名與誤記毒性的問題。",
            "系統分類：依水火土金草木獸人十六部井然排列。",
            "分子寶庫：記錄黃花蒿、麻黃、青蒿等數百種具明確生物活性植物。"
          ],
          clinicalApp: "直接成為現代天然藥物化學（如青蒿素、麻黃素、紫杉醇與合成生物學異源植物代謝物篩選）的重要資料庫來源。",
          impact: "被譯為多國文字，獲達爾文引用稱譽為『中國古代百科全書』。",
          keyTerms: [
            { term: "天然產物藥物學", def: "從植物、微生物與海洋生物中挖掘活性先導分子的學科。" },
            { term: "十六部自然分類", def: "《本草綱目》建立的系統性生物與礦物藥物分類框架。" }
          ]
        },
        eduEn: {
          summary: "Li Shizhen spent 27 years compiling the Compendium of Materia Medica, cataloging 1,892 natural medicines in a systematic taxonomy.",
          howItWorks: [
            "Field Verification: Corrected misidentifications and toxicity errors from older texts.",
            "16-Section Taxonomy: Organized minerals, herbs, fungi, and animals logically.",
            "Bioactive Archive: Preserved clues to active phytochemicals used centuries later."
          ],
          clinicalApp: "Serves as a vital lead-discovery resource for modern phytochemistry, natural-product pharmacology, and synthetic plant-biosynthesis engineering.",
          impact: "Translated globally and cited by Charles Darwin.",
          keyTerms: [
            { term: "Pharmacognosy", def: "Drug discovery from medicinal plants and natural organisms." },
            { term: "Botanical Lead Library", def: "Historical ethnobotanical records guiding modern compound screening." }
          ]
        }
      },
      {
        id: "tu_youyou",
        name: "屠呦呦",
        enName: "Tu Youyou",
        title: "青蒿素開創者",
        enTitle: "Artemisinin Discoverer",
        discovery: "低溫乙醚萃取抗瘧新藥青蒿素",
        enDiscovery: "Artemisinin Low-Temp Extraction",
        year: 1972,
        discipline: "biotech",
        stageId: "tu_youyou_lab",
        portrait: "assets/portraits/tu_youyou.jpg",
        sprite: "assets/sprites/tu_youyou.png",
        colors: { primary: "#0d9488", secondary: "#ccfbf1", glow: "#10b981" },
        stats: { hp: 1010, atk: 104, spd: 100, tech: 107 },
        moves: {
          light: { name: "低溫乙醚點萃", enName: "Cold-Ether Extract", mechanism: "受《肘後備急方》絞汁啟發避開高溫破壞過氧橋鍵", enMechanism: "Cold-ether extraction preserves the heat-sensitive peroxide bridge.", vfx: "herbal_artemisinin", damage: 56, range: 114, startup: 5, active: 5, recovery: 8, meterGain: 9 },
          heavy: { name: "倍半萜內酯斬", enName: "Sesquiterpene Cleave", mechanism: "青蒿素分子裂解產生自由基精準毒殺瘧原蟲", enMechanism: "Endoperoxide cleavage releases radicals selectively toxic to parasites.", vfx: "herbal_artemisinin", damage: 110, range: 140, startup: 11, active: 6, recovery: 15, meterGain: 15 },
          special: { name: "青蒿萃取脈衝", enName: "Artemisinin Pulse", mechanism: "快速清除血中紅內期瘧原蟲降低致死率", enMechanism: "Rapidly clears blood-stage Plasmodium parasites.", vfx: "herbal_artemisinin", damage: 149, range: 265, startup: 12, active: 10, recovery: 17, meterGain: 20, isProjectile: true },
          special2: { name: "過氧橋鍵精準爆破", enName: "Peroxide Bridge Burst", gimmick: "artemisinin_burst", mechanism: "對半血以下或帶負面狀態的對手造成 **+30% 斬殺傷害**！", enMechanism: "Deals **+30% bonus execute damage** to debuffed or <50% HP foes!", vfx: "herbal_artemisinin", damage: 106, range: 290, startup: 10, active: 8, recovery: 14, meterGain: 14 },
          super: { name: "青蒿素·全球抗瘧曙光", enName: "Artemisinin: ACT Global Shield", mechanism: "翠綠過氧橋鍵星環全場爆破，致敬拯救全球數百萬生命的突破", enMechanism: "Full-screen peroxide-bridge burst honoring millions of lives saved.", vfx: "herbal_artemisinin", damage: 302, range: 370, startup: 15, active: 20, recovery: 22, meterCost: 100 }
        },
        rivals: { intro: "『青蒿一握，以水二升漬，絞取汁』——高溫會毀掉最珍貴的分子結構。", win: "古籍智慧與現代化學萃取的結合，拯救了數百萬生命。" },
        enRivals: { intro: "One line in an ancient text revealed why boiling destroyed the active bond.", win: "Bridging ancient botany and modern chemistry saved millions." },
        edu: {
          summary: "屠呦呦受東晉葛洪《肘後備急方》啟發，將高溫水煎改為低溫乙醚萃取，成功從黃花蒿分離出全球一線抗瘧藥——青蒿素。",
          howItWorks: [
            "古籍線索：『絞取汁』提示有效成分不耐熱。",
            "改進萃取：改採低沸點乙醚冷萃，保留關鍵過氧橋鍵結構。",
            "自由基殺蟲：過氧橋遇瘧原蟲體內血紅素鐵離子激活，精準瓦解蟲體。"
          ],
          clinicalApp: "青蒿素聯合療法（ACT）成為 WHO 推薦的全球惡性瘧疾首選藥物，拯救全球逾數百萬患者（多為非洲兒童）。",
          impact: "2015 年獲諾貝爾生理醫學獎。",
          keyTerms: [
            { term: "過氧橋鍵 (Endoperoxide)", def: "青蒿素發揮抗瘧活性不可或缺的不穩定化學核心。" },
            { term: "ACT 聯合療法", def: "結合青蒿素與其他抗瘧藥以延緩抗藥性產生的標準治療。" }
          ]
        },
        eduEn: {
          summary: "Inspired by a 1,600-year-old recipe, Tu Youyou switched to cold-ether extraction to isolate artemisinin, the cornerstone antimalarial drug.",
          howItWorks: [
            "Heat Sensitivity: 'Wring out the juice' hinted that boiling destroyed the molecule.",
            "Cold-Ether Process: Preserved the delicate endoperoxide bridge structure.",
            "Radical Action: Activated by heme iron inside malaria parasites to trigger lethality."
          ],
          clinicalApp: "Artemisinin-based combination therapy (ACT) is the WHO global frontline cure saving millions of lives from severe malaria.",
          impact: "2015 Nobel Prize in Physiology or Medicine.",
          keyTerms: [
            { term: "Endoperoxide Bridge", def: "Oxygen-oxygen bond essential for artemisinin's antimalarial activity." },
            { term: "ACT Therapy", def: "Combination regimens preventing drug resistance in Plasmodium." }
          ]
        }
      },
      {
        id: "weiss",
        name: "羅恩·韋斯",
        enName: "Ron Weiss",
        title: "細胞編程先驅",
        enTitle: "Synthetic Biology Programmer",
        discovery: "合成基因邏輯閘與哺乳類電路",
        enDiscovery: "Mammalian Genetic Logic Gates",
        year: 2000,
        discipline: "synbio",
        stageId: "weiss_circuit_lab",
        portrait: "assets/portraits/weiss.jpg",
        sprite: "assets/sprites/weiss.png",
        colors: { primary: "#7c3aed", secondary: "#f3e8ff", glow: "#8b5cf6" },
        stats: { hp: 1000, atk: 102, spd: 103, tech: 108 },
        moves: {
          light: { name: "訊號輸入擊", enName: "Signal Input Pulse", mechanism: "偵測細胞內外環境小分子作為布林輸入", enMechanism: "Reads intracellular microRNAs and ligands as Boolean inputs.", vfx: "syn_genome", damage: 56, range: 114, startup: 5, active: 5, recovery: 8, meterGain: 9 },
          heavy: { name: "NAND 邏輯斬", enName: "NAND Gate Strike", mechanism: "在活細胞內實作可組合的數位反及閘", enMechanism: "Executes composable digital NAND logic inside living cells.", vfx: "syn_genome", damage: 108, range: 140, startup: 11, active: 6, recovery: 15, meterGain: 15 },
          special: { name: "級聯放大脈衝", enName: "Cascade Amplifier Beam", mechanism: "多層基因開關級聯放大訊號輸出", enMechanism: "Multi-layer transcriptional cascades sharpen signal switching.", vfx: "syn_genome", damage: 148, range: 270, startup: 12, active: 10, recovery: 17, meterGain: 20, isProjectile: true },
          special2: { name: "AND/OR 邏輯共振", enName: "AND/OR Logic Gate", gimmick: "logic_gate", mechanism: "若 ATP≥45、連段中或場上存在增益/減益，立即觸發 **1.35× 邏輯爆發**！", enMechanism: "Triggers a **1.35x logic surge** if ATP≥45, mid-combo, or any buff/debuff is active!", vfx: "syn_genome", damage: 114, range: 260, startup: 10, active: 8, recovery: 14, meterGain: 14 },
          super: { name: "合成細胞·生物計算機", enName: "Living Computer: Circuit Boot", mechanism: "全屏哺乳類合成基因邏輯電路同步開機計算", enMechanism: "Full-screen mammalian Boolean circuit erupts with precision light.", vfx: "syn_genome", damage: 300, range: 365, startup: 15, active: 20, recovery: 22, meterCost: 100 }
        },
        rivals: { intro: "每一顆哺乳類細胞，都能被寫成精準識別癌細胞的邏輯處理器！", win: "當生物學學會布林邏輯，藥物就有了『大腦』。" },
        enRivals: { intro: "Program mammalian cells with Boolean logic to sense disease!", win: "When gene circuits think, therapies gain precision intelligence." },
        edu: {
          summary: "羅恩·韋斯是合成生物學奠基者之一，擅長將電子工程中的邏輯閘（AND、OR、NOT、帶通濾波器）實作於細菌與哺乳類細胞中。",
          howItWorks: [
            "感測器模組：讀取特定 microRNA 或發炎訊號作為輸入。",
            "邏輯閘運算：只有同時滿足多個癌症條件（AND 閘）才啟動輸出。",
            "精準治療輸出：釋放細胞凋亡蛋白或免疫激活劑消滅病灶。"
          ],
          clinicalApp: "正推動智慧型抗癌溶瘤病毒、精準 CAR-T 細胞與可程式化人類類器官分化控制系統。",
          impact: "成為現代 MIT 合成生物學教育與 iGEM 國際基因工程競賽的靈魂人物之一。",
          keyTerms: [
            { term: "基因邏輯閘 (Gene Logic Gate)", def: "利用轉錄與 RNA 調控實現 IF-THEN-AND 運算的分子元件。" },
            { term: "智慧腫瘤感測迴路", def: "同步辨識多重癌細胞特徵以大幅降低副作用的工程療法。" }
          ]
        },
        eduEn: {
          summary: "Ron Weiss pioneered synthetic gene logic gates (AND/OR/NOT) in bacteria and mammalian cells to create programmable living therapies.",
          howItWorks: [
            "Biosensing: Detects cancer-associated microRNA or ligand signatures.",
            "Boolean Logic: AND gates fire only when multiple disease markers match.",
            "Controlled Output: Triggers apoptosis or cytokine release on target."
          ],
          clinicalApp: "Drives smart tumor-sensing CAR-T cells, programmable oncolytic circuits, and self-organizing stem-cell organoids.",
          impact: "Core pioneer of synthetic biology and mammalian cell computing.",
          keyTerms: [
            { term: "Genetic Logic Gate", def: "Molecular circuitry implementing Boolean computation in living cells." },
            { term: "Multi-Input Classifier", def: "Synthetic circuit distinguishing tumor from healthy cells with high specificity." }
          ]
        }
      },
      {
        id: "keasling",
        name: "傑·基斯林",
        enName: "Jay Keasling",
        title: "代謝工程宗師",
        enTitle: "Yeast Metabolic Engineer",
        discovery: "合成酵母發酵量產青蒿酸",
        enDiscovery: "Semi-Synthetic Artemisinin in Yeast",
        year: 2006,
        discipline: "synbio",
        stageId: "keasling_yeast_lab",
        portrait: "assets/portraits/keasling.jpg",
        sprite: "assets/sprites/keasling.png",
        colors: { primary: "#d97706", secondary: "#fef3c7", glow: "#f59e0b" },
        stats: { hp: 1020, atk: 102, spd: 96, tech: 106 },
        moves: {
          light: { name: "甲羥戊酸通量", enName: "Mevalonate Flux Jab", mechanism: "拉高酵母內部萜類前驅物代謝流量", enMechanism: "Boosts yeast mevalonate pathway flux toward terpenoids.", vfx: "herbal_artemisinin", damage: 56, range: 114, startup: 6, active: 5, recovery: 8, meterGain: 9 },
          heavy: { name: "P450 氧化重擊", enName: "P450 Oxidation Strike", mechanism: "植入植物細胞色素 P450 酵素完成關鍵氧化", enMechanism: "Heterologous plant P450 oxidizes amorphadiene to artemisinic acid.", vfx: "directed_evo", damage: 110, range: 140, startup: 12, active: 6, recovery: 16, meterGain: 15 },
          special: { name: "酵母發酵波", enName: "Yeast Ferment Wave", mechanism: "以工程酵母取代大規模農田種植穩定產藥", enMechanism: "Engineered yeast replaces volatile crop harvests with steady output.", vfx: "herbal_artemisinin", damage: 148, range: 265, startup: 12, active: 10, recovery: 17, meterGain: 20, isProjectile: true },
          special2: { name: "代謝爆裂酵母球", enName: "Delayed Ferment Orb", gimmick: "yeast_ferment", mechanism: "投放一枚延時發酵能量球，1.4 秒後膨脹引爆造成高額範圍傷害！", enMechanism: "Deploys a brewing yeast orb that expands and detonates after 1.4s!", vfx: "directed_evo", damage: 128, range: 250, startup: 10, active: 6, recovery: 13, meterGain: 15 },
          super: { name: "合成青蒿·全球供應鏈覺醒", enName: "SynBio Yeast: Global Cure", mechanism: "巨型生物反應器與金色代謝路徑同時引爆全場", enMechanism: "Full-screen metabolic flux explosion honors scalable synbio medicine.", vfx: "directed_evo", damage: 300, range: 365, startup: 15, active: 20, recovery: 22, meterCost: 100 }
        },
        rivals: { intro: "不必等黃花蒿長大——給工程酵母糖，它就能釀出救命藥！", win: "當代謝工程接手製藥，全世界都能用得起青蒿素。" },
        enRivals: { intro: "Feed sugar to engineered yeast and brew life-saving antimalarials!", win: "Metabolic engineering turns fermentation tanks into global pharmacies." },
        edu: {
          summary: "傑·基斯林團隊將黃花蒿與細菌基因移植進麵包酵母，成功在發酵槽中大量合成青蒿素前驅物（青蒿酸），成為合成生物學史上最著名的里程碑。",
          howItWorks: [
            "打通路徑：強化酵母甲羥戊酸代謝通量並導入青蒿合成酵素基因。",
            "精準調控：利用動態啟動子避免毒性中間產物累積抑制酵母生長。",
            "工業放大：實現低成本穩定供應全球抗瘧聯合療法。"
          ],
          clinicalApp: "直接開創『半合成青蒿素』與酵母釀造紫杉醇前驅物、大麻素及永續生質航空燃料的全球合成生物製造產業。",
          impact: "讓合成生物學從實驗室概念躍升為真實拯救數百萬患者的產業支柱。",
          keyTerms: [
            { term: "代謝工程 (Metabolic Engineering)", def: "改造微生物酵素網絡以高效合成目標藥物或化學品。" },
            { term: "半合成青蒿素", def: "先由工程酵母發酵出青蒿酸再經光化學轉化而成的抗瘧藥。" }
          ]
        },
        eduEn: {
          summary: "Jay Keasling engineered baker's yeast with plant and bacterial genes to brew artemisinic acid, creating a landmark triumph for synthetic biology.",
          howItWorks: [
            "Pathway Engineering: Upregulated mevalonate flux and inserted plant synthases.",
            "Dynamic Control: Tuned promoters to prevent toxic intermediate buildup.",
            "Scale-Up: Delivered reliable, affordable global antimalarial supply."
          ],
          clinicalApp: "Paved the way for yeast-brewed taxol precursors, sustainable pharmaceuticals, and renewable drop-in biofuels.",
          impact: "Proved synthetic biology can scale to real-world global healthcare.",
          keyTerms: [
            { term: "Metabolic Engineering", def: "Rewiring cellular enzyme networks to overproduce target molecules." },
            { term: "Semi-Synthetic Artemisinin", def: "Yeast-fermented precursor chemically converted into active drug." }
          ]
        }
      },
      {
        id: "baker",
        name: "大衛·貝克",
        enName: "David Baker",
        title: "從頭蛋白設計宗師",
        enTitle: "De Novo Protein Architect",
        discovery: "從頭蛋白質設計與 RFdiffusion",
        enDiscovery: "De Novo Protein Design & RFdiffusion",
        year: 2024,
        discipline: "synbio",
        stageId: "baker_protein_lab",
        portrait: "assets/portraits/baker.jpg",
        sprite: "assets/sprites/baker.png",
        colors: { primary: "#0284c7", secondary: "#f3e8ff", glow: "#38bdf8" },
        stats: { hp: 1015, atk: 105, spd: 101, tech: 109 },
        moves: {
          light: { name: "胺基酸折疊刺", enName: "Residue Fold Jab", mechanism: "計算能量最低點即時折疊局部主鏈結構", enMechanism: "Folds polypeptide motifs toward the lowest free-energy basin.", vfx: "dna_xray", damage: 57, range: 115, startup: 5, active: 5, recovery: 8, meterGain: 9 },
          heavy: { name: "Top7 拓撲重斬", enName: "Top7 Topology Strike", mechanism: "史上首個完全由人工設計的自然界不存在蛋白摺疊", enMechanism: "Unleashes the first fully artificial de novo protein fold, Top7.", vfx: "syn_genome", damage: 110, range: 142, startup: 11, active: 6, recovery: 15, meterGain: 15 },
          special: { name: "RFdiffusion 擴散刃", enName: "RFdiffusion Blade", mechanism: "生成式擴散模型從雜訊中雕刻高親和力結合蛋白", enMechanism: "Diffusion AI sculpts bespoke high-affinity binders from noise.", vfx: "photochem_storm", damage: 150, range: 270, startup: 12, active: 10, recovery: 17, meterGain: 20, isProjectile: true },
          special2: { name: "從頭折疊盾刃", enName: "De Novo Fold Lance", gimmick: "denovo_fold", mechanism: "凝聚 0.9 秒防禦蛋白盾（減傷20%）並向前發射高傷穿甲蛋白錐！", enMechanism: "Forms a brief crystalline protein shield (-20% DMG) and fires a piercing lance!", vfx: "dna_xray", damage: 92, range: 440, startup: 10, active: 8, recovery: 14, meterGain: 14 },
          super: { name: "Rosetta·造物主蛋白質風暴", enName: "Rosetta: De Novo Genesis", mechanism: "無數全新人工設計蛋白籠與結合體化作全屏晶體極光", enMechanism: "Full-screen symphony of custom AI-designed protein cages and binders.", vfx: "photochem_storm", damage: 306, range: 375, startup: 15, active: 21, recovery: 22, meterCost: 100 }
        },
        rivals: { intro: "不必再侷限於演化碰巧留下的蛋白質——我們現在能從零設計任何形狀！", win: "從抗病毒奈米籠到人工酵素，每一段序列都是全新的創造。" },
        enRivals: { intro: "Why rely only on proteins evolution happened to make? Design your own!", win: "From nanoparticle vaccines to novel enzymes, protein space is wide open." },
        edu: {
          summary: "大衛·貝克開發 Rosetta 與 RFdiffusion，成功實現從零創造自然界從未存在過的新型蛋白質（如 2003 年 Top7 與抗病毒奈米顆粒疫苗）。",
          howItWorks: [
            "指定功能骨架：先定義目標幾何形狀或需結合的病毒表面。",
            "反向序列設計：利用 AI 與物理能量函數找出會摺疊成該形狀的胺基酸序列。",
            "濕實驗驗證：將合成基因送入細菌表達並以 X 光/冷凍電鏡確認精準吻合。"
          ],
          clinicalApp: "已實際用於核准上市的奈米顆粒疫苗、高穩定性微型抗病毒結合蛋白、精準蛇毒中和劑與可降解塑膠人工酵素。",
          impact: "2024 年榮獲諾貝爾化學獎（與 AlphaFold 團隊共享），開啟蛋白質設計新紀元。",
          keyTerms: [
            { term: "從頭設計 (De Novo Design)", def: "不仿照自然界既有模板，從物理與 AI 原理直接設計全新蛋白質。" },
            { term: "RFdiffusion", def: "將影像擴散生成 AI 遷移至三維蛋白質結構生成的突破模型。" }
          ]
        },
        eduEn: {
          summary: "David Baker built Rosetta and RFdiffusion to design brand-new proteins from scratch—starting with Top7 and culminating in clinical nanoparticle vaccines.",
          howItWorks: [
            "Backbone Generation: Define target geometry or viral binding surface.",
            "Inverse Folding: Compute amino-acid sequences stabilizing that exact 3D fold.",
            "Lab Validation: Express synthetic genes and confirm structure with cryo-EM/X-ray."
          ],
          clinicalApp: "Powers approved nanoparticle vaccines, hyper-stable mini-protein antivirals, antivenoms, and plastic-degrading designer enzymes.",
          impact: "2024 Nobel Prize in Chemistry.",
          keyTerms: [
            { term: "De Novo Protein Design", def: "Creating entirely new functional proteins absent in nature." },
            { term: "RFdiffusion", def: "Generative diffusion model sculpting custom 3D protein backbones." }
          ]
        }
      }
    ],

    synergies: [
      {
        id: "syn_ancient_masters",
        name: "古代醫學三大宗師",
        enName: "Ancient Medical Pioneers",
        members: ["hippocrates", "zhang_zhongjing", "al_zahrawi"],
        bonusLabel: "團隊防禦減傷 +14%",
        enBonusLabel: "Team Damage Taken -14%",
        desc: "希波克拉底實證醫學、張仲景經方體系與宰赫拉維外科器械，跨越東西方千年醫療智慧。",
        enDesc: "Hippocrates, Zhang Zhongjing, and Al-Zahrawi unite empirical diagnosis, herbal synergy, and operative surgery."
      },
      {
        id: "syn_photochem_optics",
        name: "光化學與超解析顯微陣線",
        enName: "Photochemistry & Nanoscopy Trio",
        members: ["zhuang_xiaowei", "moerner", "calvin"],
        bonusLabel: "團隊 ATP 充能 +25%",
        enBonusLabel: "Team ATP Gain +25%",
        desc: "從光合固碳、單分子光開關到 STORM 20nm 超解析成像，用光揭開生命最微小的動態。",
        enDesc: "Calvin's carbon fixation, Moerner's single-molecule optics, and Zhuang's STORM nanoscopy."
      },
      {
        id: "syn_artemisinin_chain",
        name: "青蒿素千年傳承鏈",
        enName: "Artemisinin Millennial Chain",
        members: ["li_shizhen", "tu_youyou", "keasling"],
        bonusLabel: "全隊奧義傷害 +15%",
        enBonusLabel: "Team MAX Super DMG +15%",
        desc: "《本草綱目》天然寶庫 → 低溫乙醚萃取青蒿素 → 合成生物學酵母工業量產，完整演繹現代藥物誕生史。",
        enDesc: "Materia Medica catalog → cold-ether extraction → engineered yeast biomanufacturing."
      }
    ]
  };

  if (global.BioRegistry) {
    global.BioRegistry.registerPack(PACK_BIO_B03);
  }
})(typeof window !== "undefined" ? window : globalThis);
