(function (global) {
  "use strict";

  const PACK_BIO_B02 = {
    packId: "bio-b02",
    version: "1.0.0",
    stages: [
      {
        id: "morgan_fly_room",
        name: "哥倫比亞大學果蠅室",
        enName: "Columbia Fly Room",
        year: 1910,
        discipline: "genetics",
        bg: "assets/stages/morgan_fly_room.jpg",
        palette: { skyTop: "#f1f5f9", skyBot: "#dbeafe", floor: "#e2e8f0", accent: "#0284c7" },
        desc: "摩根在此透過白眼果蠅突變實驗，證明基因位於染色體上並發現性聯遺傳。",
        enDesc: "Where Thomas Hunt Morgan proved genes reside on chromosomes using Drosophila."
      },
      {
        id: "monod_operon_lab",
        name: "巴斯德研究所乳糖操縱子室",
        enName: "Pasteur Institute Operon Lab",
        year: 1961,
        discipline: "genetics",
        bg: "assets/stages/monod_operon_lab.jpg",
        palette: { skyTop: "#f1f5f9", skyBot: "#e0f2fe", floor: "#e2e8f0", accent: "#0284c7" },
        desc: "莫諾與賈科布揭示細菌如何以 Lac 操縱子開關調控基因表現。",
        enDesc: "Where Monod and Jacob uncovered the Lac operon gene-regulation switch."
      },
      {
        id: "woese_phylo_lab",
        name: "伊利諾伊 16S rRNA 生命之樹室",
        enName: "Illinois 16S rRNA Phylogeny Lab",
        year: 1977,
        discipline: "genetics",
        bg: "assets/stages/woese_phylo_lab.jpg",
        palette: { skyTop: "#f0fdfa", skyBot: "#dbeafe", floor: "#e2e8f0", accent: "#0d9488" },
        desc: "卡爾·沃斯利用核糖體 RNA 序列重繪三域生命之樹，發現古菌域。",
        enDesc: "Where Carl Woese used 16S rRNA to discover Archaea and redraw the Tree of Life."
      },
      {
        id: "pauling_helix_lab",
        name: "加州理工 α-螺旋結構室",
        enName: "Caltech Alpha-Helix Lab",
        year: 1951,
        discipline: "biochem",
        bg: "assets/stages/pauling_helix_lab.jpg",
        palette: { skyTop: "#f0fdfa", skyBot: "#ccfbf1", floor: "#e2e8f0", accent: "#0d9488" },
        desc: "鮑林透過鍵角與氫鍵模型提出蛋白質 α-螺旋與 β-摺疊二級結構。",
        enDesc: "Where Linus Pauling deduced the protein alpha-helix and molecular disease."
      },
      {
        id: "hodgkin_crystal_lab",
        name: "牛津 X 光生物晶體學室",
        enName: "Oxford X-Ray Crystallography Lab",
        year: 1969,
        discipline: "biochem",
        bg: "assets/stages/hodgkin_crystal_lab.jpg",
        palette: { skyTop: "#f0f9ff", skyBot: "#e0f2fe", floor: "#e2e8f0", accent: "#0284c7" },
        desc: "桃樂絲·霍奇金以 X 光繞射解出青黴素、維生素 B12 與胰島素三維原子結構。",
        enDesc: "Where Dorothy Hodgkin solved the 3D structures of penicillin, B12, and insulin."
      },
      {
        id: "kornberg_polymerase_lab",
        name: "DNA 聚合酶複製實驗室",
        enName: "DNA Polymerase Synthesis Lab",
        year: 1956,
        discipline: "biochem",
        bg: "assets/stages/kornberg_polymerase_lab.jpg",
        palette: { skyTop: "#f0fdfa", skyBot: "#e0f2fe", floor: "#e2e8f0", accent: "#0d9488" },
        desc: "亞瑟·科恩伯格首度純化 DNA 聚合酶，在試管中實現生物性 DNA 合成。",
        enDesc: "Where Arthur Kornberg isolated DNA polymerase to synthesize DNA in vitro."
      },
      {
        id: "pasteur_microbe_lab",
        name: "巴黎巴斯德微生物無菌室",
        enName: "Paris Pasteur Microbiology Lab",
        year: 1861,
        discipline: "biotech",
        bg: "assets/stages/pasteur_micro_lab.jpg",
        palette: { skyTop: "#fff7ed", skyBot: "#ffedd5", floor: "#e2e8f0", accent: "#d97706" },
        desc: "路易·巴斯德以鵝頸瓶推翻自然發生說，開創巴氏殺菌與減毒疫苗時代。",
        enDesc: "Where Louis Pasteur proved germ theory and pioneered attenuated vaccines."
      },
      {
        id: "fleming_penicillin_lab",
        name: "聖瑪麗醫院青黴素培養室",
        enName: "St Mary's Penicillin Lab",
        year: 1928,
        discipline: "biotech",
        bg: "assets/stages/fleming_penicillin_lab.jpg",
        palette: { skyTop: "#f7fee7", skyBot: "#ecfccb", floor: "#e2e8f0", accent: "#65a30d" },
        desc: "亞歷山大·佛萊明在培養皿黴菌周圍發現抑菌圈，開啟抗生素醫療革命。",
        enDesc: "Where Alexander Fleming discovered penicillin's bacterial inhibition zone."
      },
      {
        id: "boyer_biotech_lab",
        name: "舊金山 Genentech 基因工廠",
        enName: "San Francisco Biotech Foundry",
        year: 1978,
        discipline: "biotech",
        bg: "assets/stages/boyer_biotech_lab.jpg",
        palette: { skyTop: "#fffbeb", skyBot: "#fef3c7", floor: "#e2e8f0", accent: "#d97706" },
        desc: "赫伯特·博耶利用大腸桿菌大量生產重組人類胰島素，創立現代生技產業。",
        enDesc: "Where Herbert Boyer engineered E. coli to produce synthetic human insulin."
      },
      {
        id: "charpentier_crispr_lab",
        name: "烏梅奧 tracrRNA 分子實驗室",
        enName: "Umeå tracrRNA & Cas9 Lab",
        year: 2011,
        discipline: "synbio",
        bg: "assets/stages/charpentier_crispr_lab.jpg",
        palette: { skyTop: "#fdf2f8", skyBot: "#fce7f3", floor: "#e2e8f0", accent: "#db2777" },
        desc: "夏龐蒂埃發現 tracrRNA 與 Cas9 協同機制，與道納共同打造 CRISPR 魔剪。",
        enDesc: "Where Emmanuelle Charpentier discovered tracrRNA, unlocking CRISPR-Cas9."
      },
      {
        id: "elowitz_circuit_lab",
        name: "普林斯頓合成基因迴路室",
        enName: "Princeton Repressilator Circuit Lab",
        year: 2000,
        discipline: "synbio",
        bg: "assets/stages/elowitz_circuit_lab.jpg",
        palette: { skyTop: "#f0fdfa", skyBot: "#ccfbf1", floor: "#e2e8f0", accent: "#0d9488" },
        desc: "埃洛維茨設計出首個合成基因振盪器 Repressilator，讓大腸桿菌隨週期閃爍螢光。",
        enDesc: "Where Michael Elowitz built the Repressilator, launching synthetic gene circuits."
      },
      {
        id: "church_genome_lab",
        name: "哈佛基因組讀寫核心室",
        enName: "Harvard Wyss Genome Lab",
        year: 2013,
        discipline: "synbio",
        bg: "assets/stages/church_genome_lab.jpg",
        palette: { skyTop: "#faf5ff", skyBot: "#f3e8ff", floor: "#e2e8f0", accent: "#7c3aed" },
        desc: "喬治·丘奇推動多重基因組工程（MAGE）與哺乳動物細胞 CRISPR 編輯。",
        enDesc: "Where George Church pioneered multiplex genome engineering and human CRISPR."
      }
    ],

    fighters: [
      {
        id: "morgan",
        name: "摩根",
        enName: "Thomas Hunt Morgan",
        title: "果蠅遺傳學宗師",
        enTitle: "Drosophila Genetics Pioneer",
        discovery: "基因位於染色體與性聯遺傳",
        enDiscovery: "Chromosomal Theory & Sex-Linked Inheritance",
        year: 1910,
        discipline: "genetics",
        stageId: "morgan_fly_room",
        portrait: "assets/portraits/morgan.jpg",
        sprite: "assets/sprites/morgan.png",
        colors: { primary: "#0284c7", secondary: "#dbeafe", glow: "#38bdf8" },
        stats: { hp: 1020, atk: 98, spd: 102, tech: 98 },
        moves: {
          light: { name: "白眼突變刺", enName: "White-Eye Mutation Jab", mechanism: "鎖定 X 染色體隱性白眼突變基因座", enMechanism: "Targets the X-linked recessive white-eye locus.", vfx: "pea_punnett", damage: 56, range: 112, startup: 5, active: 5, recovery: 8, meterGain: 9 },
          heavy: { name: "染色體聯鎖重擊", enName: "Chromosomal Linkage Slam", mechanism: "同條染色體上的基因傾向共同遺傳", enMechanism: "Linked genes on the same chromosome co-segregate.", vfx: "pea_punnett", damage: 108, range: 138, startup: 11, active: 6, recovery: 15, meterGain: 15 },
          special: { name: "互換重組飛刃", enName: "Crossing-Over Recombination", mechanism: "減數分裂時同源染色體發生互換重組", enMechanism: "Homologous chromosomes exchange segments during meiosis.", vfx: "transposon_jump", damage: 146, range: 260, startup: 12, active: 10, recovery: 17, meterGain: 20, isProjectile: true },
          special2: { name: "性聯牽引索", enName: "X-Linked Linkage Pull", gimmick: "x_linked_pull", mechanism: "射出染色體牽引索將對手拉至身前並短暫硬直，利於近身連段！", enMechanism: "Chromosomal tether pulls the opponent close and briefly stuns for combos!", vfx: "pea_punnett", damage: 82, range: 440, startup: 10, active: 8, recovery: 14, meterGain: 14 },
          super: { name: "果蠅室·全染色體圖譜", enName: "Fly Room: Chromosome Map", mechanism: "依互換率繪製完整染色體基因距離圖譜，全場震盪打擊", enMechanism: "Maps entire linkage groups in a full-screen chromosomal shockwave.", vfx: "pea_punnett", damage: 295, range: 350, startup: 15, active: 20, recovery: 22, meterCost: 100 }
        },
        rivals: { intro: "一隻白眼果蠅，就能揭開整個染色體的秘密！", win: "基因就排在染色體上，距離由互換率決定。" },
        enRivals: { intro: "One white-eyed fly reveals the architecture of the chromosome!", win: "Genes sit linearly on chromosomes—mapped by recombination." },
        edu: {
          summary: "摩根以果蠅為模式生物，透過白眼突變證明基因實際位於染色體上，並建立首張基因連鎖圖譜。",
          howItWorks: [
            "發現白眼雄蠅：觀察到性狀與性別（X 染色體）綁定遺傳。",
            "染色體互換：同源染色體在減數分裂交換片段產生重組子代。",
            "基因作圖：以互換頻率（centiMorgan）測定基因間相對距離。"
          ],
          clinicalApp: "性聯遺傳（如血友病、裘馨氏肌肉失養症）的臨床診斷與連鎖分析定位致病基因皆源於此。",
          impact: "1933 年獲諾貝爾生理醫學獎，確立遺傳學的物質基礎。",
          keyTerms: [
            { term: "性聯遺傳", def: "位於性染色體（X/Y）上的基因所表現的特殊遺傳模式。" },
            { term: "厘摩 (cM)", def: "紀念摩根的基因連鎖距離單位，1 cM 代表 1% 重組率。" }
          ]
        },
        eduEn: {
          summary: "Morgan proved genes reside on chromosomes via Drosophila white-eye mutants and pioneered genetic linkage mapping.",
          howItWorks: [
            "Sex-Linked Mutant: White-eye trait tracked directly with the X chromosome.",
            "Meiotic Crossing-Over: Chromosomes exchange segments to create new combinations.",
            "Linkage Mapping: Recombination frequency measures linear gene distance."
          ],
          clinicalApp: "Underpins clinical pedigree diagnosis of X-linked disorders (hemophilia, Duchenne muscular dystrophy) and disease-gene linkage mapping.",
          impact: "1933 Nobel Prize in Physiology or Medicine.",
          keyTerms: [
            { term: "Sex-Linked Inheritance", def: "Traits carried on X or Y sex chromosomes." },
            { term: "centiMorgan (cM)", def: "Unit of genetic linkage distance equal to 1% recombination." }
          ]
        }
      },
      {
        id: "monod",
        name: "雅克·莫諾",
        enName: "Jacques Monod",
        title: "基因開關解碼者",
        enTitle: "Operon Switch Architect",
        discovery: "Lac 操縱子與基因調控網絡",
        enDiscovery: "Lac Operon & Transcriptional Regulation",
        year: 1961,
        discipline: "genetics",
        stageId: "monod_operon_lab",
        portrait: "assets/portraits/monod.jpg",
        sprite: "assets/sprites/monod.png",
        colors: { primary: "#0284c7", secondary: "#e0f2fe", glow: "#0ea5e9" },
        stats: { hp: 1000, atk: 100, spd: 100, tech: 106 },
        moves: {
          light: { name: "抑制子結合擊", enName: "Repressor Binding Jab", mechanism: "LacI 抑制蛋白結合操縱基因阻斷轉錄", enMechanism: "LacI repressor binds operator DNA to block RNA polymerase.", vfx: "syn_genome", damage: 55, range: 112, startup: 5, active: 5, recovery: 8, meterGain: 9 },
          heavy: { name: "異乳糖誘導斬", enName: "Allolactose Induction", mechanism: "誘導物結合抑制子使之脫落，開啟基因表現", enMechanism: "Inducer releases repressor, switching structural genes ON.", vfx: "syn_genome", damage: 106, range: 138, startup: 11, active: 6, recovery: 15, meterGain: 15 },
          special: { name: "操縱子邏輯脈衝", enName: "Operon Logic Pulse", mechanism: "將環境訊號轉化為精準的基因開關輸出", enMechanism: "Converts metabolic signals into digital transcriptional output.", vfx: "syn_genome", damage: 148, range: 265, startup: 12, active: 10, recovery: 17, meterGain: 20, isProjectile: true },
          special2: { name: "操縱子雙態切換", enName: "Lac Operon Toggle", gimmick: "operon_toggle", mechanism: "在 ON（攻+18%/速+12%）與 OFF（減傷28%/集氣+30%）間切換並釋放脈衝！", enMechanism: "Toggles ON (+18% ATK/+12% SPD) vs OFF (-28% DMG/+30% ATP) with a pulse!", vfx: "syn_genome", damage: 68, range: 175, startup: 9, active: 7, recovery: 12, meterGain: 12 },
          super: { name: "Lac 操縱子·全基因組調控網", enName: "Lac Operon: Master Switch", mechanism: "cAMP-CAP 與誘導物雙重正負調控全開，引爆基因邏輯風暴", enMechanism: "Dual positive/negative transcriptional logic erupts across the arena.", vfx: "syn_genome", damage: 295, range: 360, startup: 15, active: 20, recovery: 22, meterCost: 100 }
        },
        rivals: { intro: "對大腸桿菌成立的法則，對大象同樣成立！", win: "基因不是永遠開著——生命的美在於精準的開與關。" },
        enRivals: { intro: "What is true for E. coli is true for the elephant!", win: "Life's elegance lies in precision transcriptional switches." },
        edu: {
          summary: "莫諾與賈科布提出「操縱子模型」，首次闡明細胞如何透過抑制子與誘導物動態開關基因表現。",
          howItWorks: [
            "預設關閉：無乳糖時 LacI 抑制子鎖住啟動子旁操縱序列。",
            "誘導開啟：乳糖衍生物改變抑制子構形使之脫落。",
            "雙重調控：低葡萄糖時 CAP 蛋白進一步放大轉錄效率。"
          ],
          clinicalApp: "合成生物學幾乎所有「誘導型基因表現系統」（如 IPTG 誘導重組蛋白、Tet-On/Off 細胞治療安全開關）皆直接沿用操縱子邏輯。",
          impact: "1965 年獲諾貝爾生理醫學獎，開啟分子調控與合成生物學閘門。",
          keyTerms: [
            { term: "操縱子 (Operon)", def: "共用同一啟動子與調控開關的細菌功能基因群。" },
            { term: "IPTG 誘導開關", def: "實驗室與生技製藥最常用的穩定乳糖操縱子人工誘導劑。" }
          ]
        },
        eduEn: {
          summary: "Monod and Jacob discovered the Lac operon, revealing how cells dynamically switch genes ON or OFF in response to nutrients.",
          howItWorks: [
            "Repression: LacI binds the operator to block transcription without lactose.",
            "Induction: Allolactose releases LacI, turning metabolic enzymes ON.",
            "CAP Activation: Low glucose amplifies transcription via cAMP-CAP."
          ],
          clinicalApp: "Forms the basis of IPTG-inducible biopharma protein production and Tet-On/Off safety switches in engineered CAR-T cell therapies.",
          impact: "1965 Nobel Prize; foundational logic gate of synthetic biology.",
          keyTerms: [
            { term: "Operon", def: "Co-regulated cluster of bacterial genes under a single promoter." },
            { term: "Inducible Switch", def: "Small-molecule trigger controlling therapeutic gene expression." }
          ]
        }
      },
      {
        id: "woese",
        name: "卡爾·沃斯",
        enName: "Carl Woese",
        title: "三域生命重繪者",
        enTitle: "Architect of the Three-Domain Tree",
        discovery: "16S rRNA 系統發育與古菌域",
        enDiscovery: "16S rRNA Phylogeny & Domain Archaea",
        year: 1977,
        discipline: "genetics",
        stageId: "woese_phylo_lab",
        portrait: "assets/portraits/woese.jpg",
        sprite: "assets/sprites/woese.png",
        colors: { primary: "#0d9488", secondary: "#ccfbf1", glow: "#14b8a6" },
        stats: { hp: 1020, atk: 98, spd: 96, tech: 108 },
        moves: {
          light: { name: "16S 序列比對", enName: "16S Sequence Probe", mechanism: "比對高度保守的核糖體 RNA 演化指紋", enMechanism: "Compares conserved 16S rRNA evolutionary signatures.", vfx: "sanger_gel", damage: 55, range: 112, startup: 6, active: 5, recovery: 8, meterGain: 9 },
          heavy: { name: "古菌極端衝擊", enName: "Extremophile Archaea Smash", mechanism: "在極端高溫高鹽環境仍穩定的古菌膜結構", enMechanism: "Ether-linked archaeal membranes withstand extreme heat.", vfx: "pcr_thermal", damage: 108, range: 138, startup: 12, active: 6, recovery: 15, meterGain: 15 },
          special: { name: "系統發育分支波", enName: "Phylogenetic Branch Wave", mechanism: "依分子鐘分歧度展開演化樹衝擊波", enMechanism: "Projects a branching molecular-clock shockwave.", vfx: "dna_xray", damage: 146, range: 265, startup: 12, active: 10, recovery: 17, meterGain: 20, isProjectile: true },
          special2: { name: "古菌熱泉噴發", enName: "Archaea Thermal Vent", gimmick: "archaea_pulse", mechanism: "從對手腳下引爆極端高溫古菌熱泉，將其擊飛浮空利於追擊！", enMechanism: "Erupts a hydrothermal 16S vent directly under the opponent, launching them upward!", vfx: "pcr_thermal", damage: 96, range: 600, startup: 12, active: 8, recovery: 15, meterGain: 14 },
          super: { name: "三域生命之樹·演化覺醒", enName: "Three Domains: Tree of Life", mechanism: "細菌、古菌、真核三域同步展開，揭示四億年生命共祖密碼", enMechanism: "Bacteria, Archaea, and Eukarya radiate across the full screen.", vfx: "dna_xray", damage: 295, range: 360, startup: 15, active: 20, recovery: 22, meterCost: 100 }
        },
        rivals: { intro: "別只看外型——16S rRNA 才是生命真正的演化時鐘。", win: "古菌不是細菌的分支，而是與我們並立的第三生命域！" },
        enRivals: { intro: "Ignore morphology—16S rRNA is the true evolutionary chronometer.", win: "Archaea stand as their own domain on the universal Tree of Life." },
        edu: {
          summary: "沃斯透過分析所有細胞共有的 16S/18S rRNA 分子序列，推翻「原核／真核」二分法，發現第三大生命域「古菌（Archaea）」。",
          howItWorks: [
            "選擇分子鐘：rRNA 在所有生物中功能相同且演化速率極慢。",
            "指紋比對：發現產甲烷菌的 rRNA 序列與細菌截然不同。",
            "建立三域：重繪為細菌、古菌與真核生物三大演化域。"
          ],
          clinicalApp: "現代人體腸道微生物體（Microbiome）宏基因組定序與醫院敗血症快速 16S rRNA 病原菌鑑定皆直接採用沃斯建立的分類標準。",
          impact: "奠定現代分子系統發育學與微生物生態基因組學。",
          keyTerms: [
            { term: "16S rRNA 定序", def: "鑑定細菌與古菌物種身份的標準分子條碼技術。" },
            { term: "古菌域 (Archaea)", def: "兼具原核形態與真核轉錄特徵的獨立生命域。" }
          ]
        },
        eduEn: {
          summary: "Carl Woese used 16S rRNA sequence comparison to overturn the two-empire view, discovering Archaea as a distinct third domain of life.",
          howItWorks: [
            "Universal Chronometer: rRNA is essential and conserved across all life.",
            "Signature Oligos: Methanogens showed unique RNA signatures distinct from bacteria.",
            "Three Domains: Redrew life into Bacteria, Archaea, and Eukarya."
          ],
          clinicalApp: "Powers clinical 16S rRNA pathogen identification in sepsis and human gut microbiome metagenomics.",
          impact: "Founded molecular phylogenetics and microbial genomics.",
          keyTerms: [
            { term: "16S rRNA Sequencing", def: "Standard molecular barcode for classifying microbial species." },
            { term: "Domain Archaea", def: "Third domain of life, often thriving in extreme environments." }
          ]
        }
      },
      {
        id: "pauling",
        name: "萊納斯·鮑林",
        enName: "Linus Pauling",
        title: "分子結構建築師",
        enTitle: "Master of Molecular Bonds",
        discovery: "蛋白質 α-螺旋與分子病概念",
        enDiscovery: "Protein Alpha-Helix & Molecular Disease",
        year: 1951,
        discipline: "biochem",
        stageId: "pauling_helix_lab",
        portrait: "assets/portraits/pauling.jpg",
        sprite: "assets/sprites/pauling.png",
        colors: { primary: "#0d9488", secondary: "#ccfbf1", glow: "#10b981" },
        stats: { hp: 1035, atk: 104, spd: 96, tech: 105 },
        moves: {
          light: { name: "肽鍵平面擊", enName: "Planar Peptide Strike", mechanism: "鎖定剛性肽鍵平面構築蛋白質骨幹", enMechanism: "Locks rigid planar peptide bonds along the protein backbone.", vfx: "gfp_rainbow", damage: 57, range: 114, startup: 6, active: 5, recovery: 9, meterGain: 9 },
          heavy: { name: "氫鍵螺旋重壓", enName: "Hydrogen-Bond Helix Slam", mechanism: "第 i 與 i+4 胺基酸間形成穩定氫鍵螺旋", enMechanism: "i to i+4 backbone hydrogen bonds stabilize the alpha-helix.", vfx: "gfp_rainbow", damage: 110, range: 140, startup: 12, active: 6, recovery: 16, meterGain: 15 },
          special: { name: "α-螺旋共振波", enName: "Alpha-Helix Resonance", mechanism: "每圈 3.6 個胺基酸的高效螺旋能量波", enMechanism: "3.6-residue-per-turn helical wave sweeps forward.", vfx: "gfp_rainbow", damage: 149, range: 270, startup: 12, active: 10, recovery: 17, meterGain: 20, isProjectile: true },
          special2: { name: "氫鍵螺旋吸能", enName: "Helix ATP Drain", gimmick: "helix_coil", mechanism: "以 α-螺旋氫鍵束縛對手，抽取對手 18 點 ATP 轉化為己用！", enMechanism: "Hydrogen-bond helix coils the foe and siphons 18 ATP energy to Pauling!", vfx: "gfp_rainbow", damage: 86, range: 360, startup: 10, active: 8, recovery: 14, meterGain: 12 },
          super: { name: "化學鍵本質·α-螺旋風暴", enName: "Alpha-Helix: Bond Resonance", mechanism: "蛋白質二級結構與共價鍵共振全場爆發", enMechanism: "Full-screen alpha-helix and beta-sheet structural resonance.", vfx: "gfp_rainbow", damage: 300, range: 365, startup: 15, active: 20, recovery: 22, meterCost: 100 }
        },
        rivals: { intro: "只要算準鍵長與氫鍵角度，蛋白質摺疊的秘密就無所遁形！", win: "從化學鍵到鐮刀型貧血，所有疾病終究是分子結構的問題。" },
        enRivals: { intro: "Get the bond angles and hydrogen bonds right, and protein folding reveals itself!", win: "From chemical bonds to sickle-cell anemia, disease is molecular." },
        edu: {
          summary: "鮑林闡明化學鍵本質並提出蛋白質 α-螺旋與 β-摺疊結構，更首度證明鐮刀型貧血源自血紅素蛋白單點變異（「分子病」）。",
          howItWorks: [
            "平面肽鍵：推導 C-N 具部分雙鍵性質使肽鍵呈剛性平面。",
            "α-螺旋：主鏈每 3.6 個殘基形成規則氫鍵螺旋。",
            "分子病：血紅素單一麩胺酸變為纈胺酸即導致紅血球變形。"
          ],
          clinicalApp: "開啟「分子醫學」時代，今日結構蛋白質設計（如 AlphaFold 與治療性勝肽藥物設計）皆建基於鮑林的立體化學規則。",
          impact: "史上唯一兩度獨得諾貝爾獎（化學獎與和平獎）的科學家。",
          keyTerms: [
            { term: "α-螺旋 (Alpha-Helix)", def: "蛋白質最常見的右手螺旋二級結構。" },
            { term: "分子病 (Molecular Disease)", def: "由單一基因與蛋白質結構異常引發的遺傳疾病。" }
          ]
        },
        eduEn: {
          summary: "Pauling defined the protein alpha-helix and beta-sheet, and proved sickle-cell anemia is a 'molecular disease' caused by altered hemoglobin.",
          howItWorks: [
            "Planar Peptide Bond: Partial double-bond character keeps peptide units flat.",
            "Alpha-Helix: Regular i to i+4 hydrogen bonds coil the polypeptide.",
            "Molecular Pathology: A single Glu→Val swap causes hemoglobin polymerization."
          ],
          clinicalApp: "Founded molecular medicine and rational peptide/protein engineering, forming the stereochemical rules behind modern AI protein folding.",
          impact: "Only person to win two unshared Nobel Prizes (Chemistry & Peace).",
          keyTerms: [
            { term: "Alpha-Helix", def: "Right-handed coiled secondary structure in proteins." },
            { term: "Molecular Disease", def: "Pathology traced directly to an altered biomolecule." }
          ]
        }
      },
      {
        id: "hodgkin",
        name: "桃樂絲·霍奇金",
        enName: "Dorothy Hodgkin",
        title: "原子解析女王",
        enTitle: "Queen of Biomolecular Crystallography",
        discovery: "青黴素、B12 與胰島素 X 光結構",
        enDiscovery: "3D Structures of Penicillin, B12 & Insulin",
        year: 1969,
        discipline: "biochem",
        stageId: "hodgkin_crystal_lab",
        portrait: "assets/portraits/hodgkin.jpg",
        sprite: "assets/sprites/hodgkin.png",
        colors: { primary: "#0284c7", secondary: "#e0f2fe", glow: "#38bdf8" },
        stats: { hp: 1005, atk: 100, spd: 100, tech: 108 },
        moves: {
          light: { name: "電子雲密度刺", enName: "Electron Density Jab", mechanism: "傅立葉轉換重建原子電子雲座標", enMechanism: "Fourier synthesis maps 3D electron density peaks.", vfx: "dna_xray", damage: 55, range: 114, startup: 5, active: 5, recovery: 8, meterGain: 9 },
          heavy: { name: "β-內醯胺環重擊", enName: "Beta-Lactam Ring Strike", mechanism: "破解青黴素核心高張力四元環結構", enMechanism: "Resolves penicillin's strained four-membered beta-lactam ring.", vfx: "dna_xray", damage: 106, range: 138, startup: 11, active: 6, recovery: 15, meterGain: 15 },
          special: { name: "晶體繞射脈衝", enName: "Crystal Diffraction Pulse", mechanism: "精準 X 光束穿過蛋白單晶散射", enMechanism: "Fires precision X-ray diffraction pulses from protein crystals.", vfx: "dna_xray", damage: 147, range: 265, startup: 12, active: 10, recovery: 17, meterGain: 20, isProjectile: true },
          special2: { name: "晶體繞射反彈鏡", enName: "Bragg Crystal Reflect", gimmick: "crystal_reflect", mechanism: "展開 2.4 秒晶體稜鏡屏障，可將對手飛行道具以 1.25 倍速度原路反彈！", enMechanism: "Raises a 2.4s crystal prism that reflects enemy projectiles back at 1.25x speed!", vfx: "dna_xray", damage: 74, range: 170, startup: 8, active: 8, recovery: 12, meterGain: 12 },
          super: { name: "胰島素六聚體·原子覺醒", enName: "Insulin Hexamer: Atomic Vision", mechanism: "歷時 35 年解析的胰島素三維原子模型全場綻放", enMechanism: "Full-screen 3D atomic insulin hexamer diffraction burst.", vfx: "dna_xray", damage: 298, range: 365, startup: 15, active: 20, recovery: 22, meterCost: 100 }
        },
        rivals: { intro: "即使分子有上千顆原子，只要結晶完美，我就能看見每一顆的位置。", win: "看見胰島素的原子結構，我們才能設計出更穩定的糖尿病藥物。" },
        enRivals: { intro: "Give me a crisp crystal, and I will map every single atom.", win: "Seeing insulin's 3D structure unlocked modern engineered insulins." },
        edu: {
          summary: "霍奇金克服手部類風濕關節炎與早年計算極限，以 X 光晶體學先後解開青黴素、維生素 B12 與胰島素的立體結構。",
          howItWorks: [
            "培育單晶：取得純化蛋白質或抗生素的規則三維晶體。",
            "收集繞射點：記錄數千個 X 光繞射斑點強度。",
            "電子密度圖：透過重原子置換法與傅立葉運算定出原子位置。"
          ],
          clinicalApp: "解開胰島素六聚體與青黴素結構後，藥廠得以設計出「速效／長效胰島素類似物」與抗藥性更低的半合成青黴素抗生素。",
          impact: "1964 年獲諾貝爾化學獎，為結構藥理學奠基。",
          keyTerms: [
            { term: "X 光蛋白晶體學", def: "以埃（Å）級解析度測定生物巨分子三維原子結構的技術。" },
            { term: "速效胰島素設計", def: "依六聚體解離介面修改胺基酸加速藥效的臨床應用。" }
          ]
        },
        eduEn: {
          summary: "Hodgkin solved the atomic 3D structures of penicillin, vitamin B12, and insulin using X-ray crystallography.",
          howItWorks: [
            "Crystallization: Grow ordered single crystals of biomolecules.",
            "Diffraction Data: Measure thousands of X-ray reflection spots.",
            "Fourier Synthesis: Reconstruct 3D electron density maps at atomic resolution."
          ],
          clinicalApp: "Directly enabled rational engineering of fast-acting and long-acting insulin analogs for diabetes and semi-synthetic beta-lactam antibiotics.",
          impact: "1964 Nobel Prize in Chemistry.",
          keyTerms: [
            { term: "Protein Crystallography", def: "Determining 3D atomic coordinates of biomolecules via X-rays." },
            { term: "Insulin Analogs", def: "Structure-engineered insulins tuned for rapid or basal release." }
          ]
        }
      },
      {
        id: "kornberg",
        name: "亞瑟·科恩伯格",
        enName: "Arthur Kornberg",
        title: "DNA 合成開創者",
        enTitle: "DNA Polymerase Discoverer",
        discovery: "純化 DNA 聚合酶與試管內 DNA 合成",
        enDiscovery: "DNA Polymerase & In Vitro DNA Synthesis",
        year: 1956,
        discipline: "biochem",
        stageId: "kornberg_polymerase_lab",
        portrait: "assets/portraits/kornberg.jpg",
        sprite: "assets/sprites/kornberg.png",
        colors: { primary: "#0d9488", secondary: "#ccfbf1", glow: "#10b981" },
        stats: { hp: 1030, atk: 102, spd: 96, tech: 104 },
        moves: {
          light: { name: "5'→3' 聚合擊", enName: "5'→3' Synthesis Jab", mechanism: "DNA 聚合酶沿 5' 至 3' 方向精準添加 dNTP", enMechanism: "Extends nascent DNA strictly in the 5' to 3' direction.", vfx: "sanger_gel", damage: 56, range: 114, startup: 5, active: 5, recovery: 8, meterGain: 9 },
          heavy: { name: "校對外切重斬", enName: "3'→5' Proofreading Cleave", mechanism: "自動偵測並切除錯配鹼基，確保複製高保真度", enMechanism: "3'→5' exonuclease proofreads and excises mismatched bases.", vfx: "sanger_gel", damage: 110, range: 140, startup: 12, active: 6, recovery: 16, meterGain: 15 },
          special: { name: "dNTP 連鎖延伸波", enName: "dNTP Chain Extension", mechanism: "以模板為藍本高速合成互補 DNA 能量波", enMechanism: "Template-guided synthesis fires rapid complementary strands.", vfx: "sanger_gel", damage: 148, range: 265, startup: 12, active: 10, recovery: 17, meterGain: 20, isProjectile: true },
          special2: { name: "3'→5' 外切校對淨化", enName: "Proofreading Purge", gimmick: "proofread_purge", mechanism: "切除自身所有負面狀態（GFP標記/鎖鏈/溶壁）並回復 +42 HP 後反擊！", enMechanism: "Purges all debuffs, restores +42 HP, and lands a proofreading slash!", vfx: "sanger_gel", damage: 84, range: 210, startup: 10, active: 7, recovery: 13, meterGain: 14 },
          super: { name: "Kornberg 酵素·試管生命複製", enName: "In Vitro Replication Surge", mechanism: "全場四種 dNTP 與聚合酶同步高速複製，展現無瑕生物合成力", enMechanism: "Full-screen template-directed DNA replication cascade.", vfx: "sanger_gel", damage: 298, range: 365, startup: 15, active: 20, recovery: 22, meterCost: 100 }
        },
        rivals: { intro: "別浪費時間在猜測上——把酵素純化出來，讓試管自己複製 DNA！", win: "只要有模板、引子與聚合酶，生命就能在玻璃器皿中延續。" },
        enRivals: { intro: "Purify the enzyme and let the test tube synthesize DNA itself!", win: "Template, primer, and polymerase—that is the engine of heredity." },
        edu: {
          summary: "亞瑟·科恩伯格從大腸桿菌純化出史上第一個 DNA 聚合酶（Pol I），證明 DNA 可在無細胞的試管系統中被酵素精確複製。",
          howItWorks: [
            "需要模板與引子：聚合酶無法從零起始，必須依附既有 3'-OH 末端。",
            "焦磷酸釋放驅動：每接入一個 dNTP 釋放焦磷酸（PPi）推動反應。",
            "雙向校對：內建 3'→5' 校對功能將複製錯誤率降至極低。"
          ],
          clinicalApp: "PCR 檢測、Sanger 定序、NGS 次世代定序與合成基因組組裝所使用的全部工程化 DNA 聚合酶皆為科恩伯格發現的後繼技術。",
          impact: "1959 年獲諾貝爾生理醫學獎。",
          keyTerms: [
            { term: "DNA 聚合酶", def: "依單股模板合成互補 DNA 新鏈的核心催化酵素。" },
            { term: "3'→5' 校對功能", def: "即時移除錯配核苷酸以維持基因組穩定性的機制。" }
          ]
        },
        eduEn: {
          summary: "Kornberg purified the first DNA polymerase from E. coli, proving enzymatic DNA synthesis works outside living cells.",
          howItWorks: [
            "Template & Primer: Polymerase requires a template strand and free 3'-OH primer.",
            "5'→3' Addition: Incorporates dNTPs driven by pyrophosphate release.",
            "Proofreading: Built-in 3'→5' exonuclease removes mismatched bases."
          ],
          clinicalApp: "Every polymerase used in clinical PCR diagnostics, Sanger sequencing, NGS, and synthetic gene assembly descends from Kornberg's discovery.",
          impact: "1959 Nobel Prize in Physiology or Medicine.",
          keyTerms: [
            { term: "DNA Polymerase", def: "Enzyme catalyzing template-directed DNA synthesis." },
            { term: "Proofreading", def: "3'→5' exonuclease error correction ensuring replication fidelity." }
          ]
        }
      },
      {
        id: "pasteur",
        name: "路易·巴斯德",
        enName: "Louis Pasteur",
        title: "微生物與疫苗之父",
        enTitle: "Father of Microbiology & Vaccines",
        discovery: "細菌致病論與減毒疫苗",
        enDiscovery: "Germ Theory & Attenuated Vaccines",
        year: 1861,
        discipline: "biotech",
        stageId: "pasteur_microbe_lab",
        portrait: "assets/portraits/pasteur.jpg",
        sprite: "assets/sprites/pasteur.png",
        colors: { primary: "#d97706", secondary: "#ffedd5", glow: "#f59e0b" },
        stats: { hp: 1050, atk: 100, spd: 92, tech: 102 },
        moves: {
          light: { name: "鵝頸瓶格擋擊", enName: "Swan-Neck Flask Jab", mechanism: "曲頸阻絕空氣微生物落入培養液", enMechanism: "Swan-neck curve traps airborne microbes before reaching broth.", vfx: "mrna_lnp", damage: 57, range: 114, startup: 6, active: 5, recovery: 9, meterGain: 9 },
          heavy: { name: "巴氏滅菌熱壓", enName: "Pasteurization Heat Slam", mechanism: "精準溫控消滅致病菌同時保留活性成分", enMechanism: "Controlled heating eliminates pathogens while preserving quality.", vfx: "pcr_thermal", damage: 110, range: 138, startup: 12, active: 6, recovery: 16, meterGain: 15 },
          special: { name: "減毒免疫脈衝", enName: "Attenuated Vaccine Pulse", mechanism: "以弱化病原體訓練免疫記憶，提前布防", enMechanism: "Weakened pathogen primes lasting adaptive immune memory.", vfx: "mrna_lnp", damage: 146, range: 265, startup: 12, active: 10, recovery: 17, meterGain: 20, isProjectile: true },
          special2: { name: "鵝頸無菌推波", enName: "Sterile Surge Wave", gimmick: "sterile_push", mechanism: "淨化自身負面狀態並釋放強力蒸汽波，將對手大幅擊退重置距離！", enMechanism: "Cleanses debuffs and blasts the opponent across the arena with aseptic force!", vfx: "mrna_lnp", damage: 88, range: 280, startup: 10, active: 8, recovery: 14, meterGain: 13 },
          super: { name: "微生物革命·無菌淨化風暴", enName: "Germ Theory: Sterile Surge", mechanism: "打破自然發生說，全場熱力與免疫光浪徹底淨化病原", enMechanism: "Full-screen thermal sterilization and vaccine immunity wave.", vfx: "pcr_thermal", damage: 298, range: 360, startup: 15, active: 20, recovery: 22, meterCost: 100 }
        },
        rivals: { intro: "機會只青睞有準備的頭腦——微小的細菌決定了生命的存亡！", win: "從狂犬病疫苗到無菌手術，科學戰勝了看不見的敵人。" },
        enRivals: { intro: "Chance favors the prepared mind—microbes govern health and disease!", win: "From rabies vaccines to antisepsis, science conquers the unseen." },
        edu: {
          summary: "巴斯德以鵝頸瓶實驗徹底推翻「自然發生說」，確立細菌致病論，並開發出炭疽病與狂犬病減毒疫苗。",
          howItWorks: [
            "鵝頸瓶實驗：煮沸肉湯後空氣可通但塵埃微生物被曲頸攔截，肉湯永不腐敗。",
            "巴氏殺菌：以溫和加熱殺死酒與牛乳中的有害微生物。",
            "減毒免疫：人工弱化病原體毒力卻保留抗原性，誘發持久免疫力。"
          ],
          clinicalApp: "奠定現代醫院無菌技術、生物安全櫃標準與全球免疫接種計畫（麻疹、脊髓灰質炎、狂犬病等減毒/滅活疫苗）。",
          impact: "使人類平均預期壽命在過去一世紀翻倍的關鍵醫學革命。",
          keyTerms: [
            { term: "細菌致病論", def: "證明特定傳染病由特定微生物而非「瘴氣」引起。" },
            { term: "減毒疫苗", def: "毒力降低但仍能刺激完整免疫記憶的活病原疫苗。" }
          ]
        },
        eduEn: {
          summary: "Pasteur disproved spontaneous generation with swan-neck flasks, established germ theory, and pioneered attenuated vaccines.",
          howItWorks: [
            "Swan-Neck Flask: Boiled broth stayed sterile as curved glass trapped airborne microbes.",
            "Pasteurization: Mild heat destroys spoilage/pathogenic microbes.",
            "Attenuation: Weakened pathogens safely train lifelong immune memory."
          ],
          clinicalApp: "Underpins modern hospital sterile technique, biosafety hoods, and global immunization programs against rabies, anthrax, and viral diseases.",
          impact: "Helped double human life expectancy over the past century.",
          keyTerms: [
            { term: "Germ Theory", def: "Infectious diseases are caused by specific microorganisms." },
            { term: "Attenuated Vaccine", def: "Weakened live pathogen inducing durable protective immunity." }
          ]
        }
      },
      {
        id: "fleming",
        name: "亞歷山大·佛萊明",
        enName: "Alexander Fleming",
        title: "抗生素時代開啟者",
        enTitle: "Penicillin Discoverer",
        discovery: "青黴素（盤尼西林）與抑菌圈效應",
        enDiscovery: "Penicillin & Antibacterial Inhibition",
        year: 1928,
        discipline: "biotech",
        stageId: "fleming_penicillin_lab",
        portrait: "assets/portraits/fleming.jpg",
        sprite: "assets/sprites/fleming.png",
        colors: { primary: "#65a30d", secondary: "#ecfccb", glow: "#84cc16" },
        stats: { hp: 1015, atk: 102, spd: 98, tech: 100 },
        moves: {
          light: { name: "溶菌酶點殺", enName: "Lysozyme Tap", mechanism: "天然溶菌酶切開細菌細胞壁肽聚醣", enMechanism: "Lysozyme hydrolyzes bacterial peptidoglycan cell walls.", vfx: "recombinant_splice", damage: 56, range: 112, startup: 5, active: 5, recovery: 8, meterGain: 9 },
          heavy: { name: "細胞壁瓦解斬", enName: "Cell-Wall Lysis Cleave", mechanism: "青黴素阻斷細菌細胞壁交聯酶導致滲透壓破裂", enMechanism: "Penicillin blocks transpeptidase, causing bacterial lysis.", vfx: "recombinant_splice", damage: 108, range: 138, startup: 11, active: 6, recovery: 15, meterGain: 15 },
          special: { name: "青黴素抑菌環", enName: "Penicillin Inhibition Ring", mechanism: "釋放擴散抑菌環，消融範圍內所有致病菌", enMechanism: "Fires an expanding zone-of-inhibition antibacterial ring.", vfx: "recombinant_splice", damage: 147, range: 265, startup: 12, active: 10, recovery: 17, meterGain: 20, isProjectile: true },
          special2: { name: "盤尼西林溶壁毒霧", enName: "Penicillin Lysis DoT", gimmick: "penicillin_dot", mechanism: "使對手陷入 4 秒肽聚醣溶壁持續失血狀態（每秒 18 傷害）！", enMechanism: "Inflicts a 4s cell-wall lysis DoT dealing continuous antibacterial damage!", vfx: "recombinant_splice", damage: 62, range: 260, startup: 10, active: 8, recovery: 14, meterGain: 13 },
          super: { name: "盤尼西林·奇蹟抑菌風暴", enName: "Penicillin: Miracle Zone", mechanism: "全場展開巨型無菌抑菌圈，徹底瓦解細菌細胞壁防線", enMechanism: "Full-screen antibiotic shockwave lyses all bacterial defenses.", vfx: "recombinant_splice", damage: 295, range: 360, startup: 15, active: 20, recovery: 22, meterCost: 100 }
        },
        rivals: { intro: "別小看培養皿邊緣那一圈透明帶——它拯救了數億條生命。", win: "在盤尼西林之前，一個小傷口都可能致命。" },
        enRivals: { intro: "Never overlook a clear halo on a Petri dish—it saved hundreds of millions.", win: "Before penicillin, even a minor scratch could prove fatal." },
        edu: {
          summary: "佛萊明在被青黴菌污染的葡萄球菌培養皿上敏銳發現「抑菌圈」，從而分離出人類首款高效抗生素——青黴素（盤尼西林）。",
          howItWorks: [
            "偶然中的敏銳：青黴菌分泌物質使周圍金黃色葡萄球菌溶解消失。",
            "靶向細胞壁：青黴素抑制細菌合成肽聚醣，人類細胞無細胞壁故安全無害。",
            "量產救世：後續由弗洛里與錢恩實現發酵純化與臨床量產。"
          ],
          clinicalApp: "開啟抗生素黃金時代，使肺炎、敗血症、外科手術感染死亡率斷崖式下降；同時提醒臨床合理用藥以對抗抗藥性（AMR）。",
          impact: "1945 年獲諾貝爾生理醫學獎。",
          keyTerms: [
            { term: "抑菌圈 (Zone of Inhibition)", def: "培養皿上抗生素擴散導致細菌無法生長的透明環帶。" },
            { term: "選擇性毒性", def: "僅攻擊細菌細胞壁而不傷害人體細胞的藥物設計原則。" }
          ]
        },
        eduEn: {
          summary: "Fleming noticed a clear zone of inhibition around Penicillium mold on a Staphylococcus plate, discovering penicillin.",
          howItWorks: [
            "Serendipitous Halo: Mold secreted a factor that lysed nearby bacteria.",
            "Cell-Wall Target: Blocks peptidoglycan cross-linking absent in human cells.",
            "Mass Fermentation: Florey and Chain scaled penicillin for clinical use."
          ],
          clinicalApp: "Launched the antibiotic era, slashing deaths from sepsis, pneumonia, and surgical infections while highlighting antibiotic stewardship against AMR.",
          impact: "1945 Nobel Prize in Physiology or Medicine.",
          keyTerms: [
            { term: "Zone of Inhibition", def: "Clear bacteria-free halo surrounding an antibiotic source." },
            { term: "Selective Toxicity", def: "Targeting bacterial structures absent in host human cells." }
          ]
        }
      },
      {
        id: "boyer",
        name: "赫伯特·博耶",
        enName: "Herbert Boyer",
        title: "生技製藥奠基人",
        enTitle: "Biopharma Industry Founder",
        discovery: "重組質體選殖與人造胰島素",
        enDiscovery: "Recombinant Cloning & Synthetic Human Insulin",
        year: 1978,
        discipline: "biotech",
        stageId: "boyer_biotech_lab",
        portrait: "assets/portraits/boyer.jpg",
        sprite: "assets/sprites/boyer.png",
        colors: { primary: "#d97706", secondary: "#fef3c7", glow: "#f59e0b" },
        stats: { hp: 1030, atk: 102, spd: 95, tech: 104 },
        moves: {
          light: { name: "pSC101 質體刺", enName: "Plasmid Vector Jab", mechanism: "將外源基因送入大腸桿菌質體載體", enMechanism: "Inserts target genes into engineered plasmid vectors.", vfx: "recombinant_splice", damage: 56, range: 114, startup: 6, active: 5, recovery: 9, meterGain: 9 },
          heavy: { name: "生物反應器轟擊", enName: "Bioreactor Surge", mechanism: "大型發酵槽高密度培養工程菌表現蛋白", enMechanism: "High-density bioreactor fermentation scales protein yield.", vfx: "recombinant_splice", damage: 110, range: 138, startup: 12, active: 6, recovery: 16, meterGain: 15 },
          special: { name: "重組胰島素波", enName: "Recombinant Insulin Wave", mechanism: "大腸桿菌高效合成純淨人類胰島素 A/B 鏈", enMechanism: "Engineered E. coli produces pure human insulin chains.", vfx: "recombinant_splice", damage: 148, range: 265, startup: 12, active: 10, recovery: 17, meterGain: 20, isProjectile: true },
          special2: { name: "胰島素代謝湧泉", enName: "Insulin Metabolic Surge", gimmick: "insulin_surge", mechanism: "啟動合成胰島素調控：立即回復 +55 HP 並注入 +28 點 ATP 能量！", enMechanism: "Triggers metabolic uptake: restores +55 HP and grants +28 ATP energy!", vfx: "recombinant_splice", damage: 58, range: 170, startup: 10, active: 7, recovery: 13, meterGain: 0 },
          super: { name: "Genentech·生技製藥革命", enName: "Biopharma: Synthetic Insulin", mechanism: "全場細菌發酵槽與重組質體環同步啟動，誕生首款基因工程藥物", enMechanism: "Full-screen recombinant biomanufacturing surge.", vfx: "recombinant_splice", damage: 298, range: 360, startup: 15, active: 20, recovery: 22, meterCost: 100 }
        },
        rivals: { intro: "不用再從幾千頭豬牛抽取胰島素了——一槽大腸桿菌就夠供應全國！", win: "分子生物學走出象牙塔，成為拯救病患的生物製藥工業。" },
        enRivals: { intro: "No more animal pancreases—one E. coli fermenter supplies a nation!", win: "Molecular cloning became modern biopharmaceutical manufacturing." },
        edu: {
          summary: "博耶與史丹利·科恩發明質體基因選殖技術，並共同創立首家生技製藥公司 Genentech，成功以大腸桿菌生產人類胰島素。",
          howItWorks: [
            "質體選殖：結合限制酶與抗藥性篩選標記建立標準選殖載體。",
            "雙鏈合成：分別在大腸桿菌表現人類胰島素 A 鏈與 B 鏈再組裝。",
            "臨床上市：1982 年獲 FDA 核准成為史上首款重組蛋白藥物（Humulin）。"
          ],
          clinicalApp: "讓全球數億糖尿病患不再依賴動物胰島素且大幅降低免疫過敏風險，並催生後續單株抗體癌症標靶藥。",
          impact: "開創全球現代生物技術產業。",
          keyTerms: [
            { term: "質體選殖 (Plasmid Cloning)", def: "將外源基因植入質體並在細菌內大量複製表現的技術。" },
            { term: "生物製藥 (Biologics)", def: "利用活細胞生產之重組蛋白、抗體與核酸治療藥物。" }
          ]
        },
        eduEn: {
          summary: "Boyer and Stanley Cohen invented plasmid DNA cloning, then co-founded Genentech to produce the first synthetic human insulin in E. coli.",
          howItWorks: [
            "Plasmid Vector: Combine restriction cuts with antibiotic selection markers.",
            "A/B Chain Expression: Produce human insulin chains separately in bacteria.",
            "FDA Approval: Humulin launched in 1982 as the first recombinant drug."
          ],
          clinicalApp: "Eliminated reliance on animal pancreases and allergic reactions for millions with diabetes, paving the way for therapeutic monoclonal antibodies.",
          impact: "Founded the global biotechnology and biopharma industry.",
          keyTerms: [
            { term: "Plasmid Cloning", def: "Replicating and expressing foreign genes inside bacterial hosts." },
            { term: "Biologics", def: "Therapeutic proteins, antibodies, and vaccines made by living cells." }
          ]
        }
      },
      {
        id: "charpentier",
        name: "艾曼紐·夏龐蒂埃",
        enName: "Emmanuelle Charpentier",
        title: "tracrRNA 發現者",
        enTitle: "tracrRNA & CRISPR Co-Inventor",
        discovery: "tracrRNA 導向機制與 CRISPR-Cas9",
        enDiscovery: "tracrRNA Mechanism & CRISPR-Cas9",
        year: 2011,
        discipline: "synbio",
        stageId: "charpentier_crispr_lab",
        portrait: "assets/portraits/charpentier.jpg",
        sprite: "assets/sprites/charpentier.png",
        colors: { primary: "#db2777", secondary: "#fce7f3", glow: "#ec4899" },
        stats: { hp: 995, atk: 106, spd: 108, tech: 106 },
        moves: {
          light: { name: "crRNA 配對斬", enName: "crRNA Pairing Slash", mechanism: "CRISPR RNA 精準鎖定病毒入侵序列", enMechanism: "crRNA hybridizes specifically to invading viral DNA.", vfx: "crispr_slash", damage: 57, range: 116, startup: 5, active: 5, recovery: 8, meterGain: 9 },
          heavy: { name: "tracrRNA 雙重啟動", enName: "tracrRNA Duplex Activation", mechanism: "tracrRNA 與 crRNA 形成雙股手柄激活 Cas9 蛋白", enMechanism: "tracrRNA scaffolds crRNA to activate Cas9 nuclease.", vfx: "crispr_slash", damage: 112, range: 144, startup: 11, active: 6, recovery: 15, meterGain: 15 },
          special: { name: "雙 RNA 基因剪刀", enName: "Dual-RNA Scissor Dash", mechanism: "化膿性鏈球菌 Cas9 系統高速突刺雙股切割", enMechanism: "Streptococcus pyogenes Cas9 dashes in for double-strand cleavage.", vfx: "crispr_slash", damage: 150, range: 265, startup: 11, active: 10, recovery: 16, meterGain: 21, dashDistance: 120 },
          special2: { name: "tracrRNA 雙軌交叉刃", enName: "Dual-RNA Cross Slash", gimmick: "tracr_dual", mechanism: "同時發射高低兩道交叉 RNA 剪刃，封鎖跳躍與地面閃避！", enMechanism: "Launches converging high and low RNA scissor waves simultaneously!", vfx: "crispr_slash", damage: 56, range: 460, startup: 11, active: 8, recovery: 14, meterGain: 12 },
          super: { name: "tracrRNA·CRISPR 覺醒", enName: "tracrRNA: CRISPR Awakening", mechanism: "天然免疫雙 RNA 融合為單導向分子剪刀，全屏分子斬擊", enMechanism: "Full-screen dual-RNA Cas9 cleavage slices the entire arena.", vfx: "crispr_slash", damage: 308, range: 380, startup: 14, active: 21, recovery: 22, meterCost: 100 }
        },
        rivals: { intro: "答案一直藏在化膿性鏈球菌的微小非編碼 RNA 裡！", win: "當 tracrRNA 遇見 Cas9，人類終於握住最精準的基因魔剪。" },
        enRivals: { intro: "The missing key was hiding inside a tiny bacterial non-coding RNA!", win: "Once tracrRNA met Cas9, programmable genome editing was born." },
        edu: {
          summary: "夏龐蒂埃在研究化膿性鏈球菌時發現關鍵的「tracrRNA」，隨後與道納合作將天然雙 RNA 簡化為單導向 sgRNA，共同發明 CRISPR-Cas9。",
          howItWorks: [
            "發現缺口：找到與 crRNA 互補並協助其成熟的 tracrRNA。",
            "簡化融合：把 tracrRNA 與 crRNA 接成單一工程化 sgRNA。",
            "隨插即用：僅更換 20 nt 序列即可引導 Cas9 切割任意基因。"
          ],
          clinicalApp: "與道納共獲 2020 年諾貝爾化學獎；如今廣泛用於遺傳血液病基因治療、CAR-T 免疫細胞強化與快速分子診斷（SHERLOCK/DETECTR）。",
          impact: "讓全球每個生物實驗室都能以低成本進行精準基因編輯。",
          keyTerms: [
            { term: "tracrRNA", def: "反式激活 CRISPR RNA，負責成熟 crRNA 並結合 Cas9 蛋白。" },
            { term: "CRISPR 分子診斷", def: "利用 Cas12/Cas13 附帶切割效應進行高靈敏度病毒快篩。" }
          ]
        },
        eduEn: {
          summary: "Charpentier discovered tracrRNA in Streptococcus pyogenes, partnering with Doudna to fuse it with crRNA into programmable CRISPR-Cas9.",
          howItWorks: [
            "tracrRNA Discovery: Identified the small RNA essential for crRNA maturation.",
            "Single-Guide Fusion: Simplified the complex into one programmable sgRNA.",
            "Universal Targeting: Swap 20 nucleotides to redirect Cas9 anywhere."
          ],
          clinicalApp: "Co-won the 2020 Nobel Prize; powers Casgevy gene therapy, multiplexed CAR-T engineering, and rapid CRISPR pathogen diagnostics.",
          impact: "Democratized precision genome editing across biology and medicine.",
          keyTerms: [
            { term: "tracrRNA", def: "Trans-activating crRNA that scaffolds Cas9 activation." },
            { term: "CRISPR Diagnostics", def: "Ultra-sensitive viral/cancer RNA detection using Cas enzymes." }
          ]
        }
      },
      {
        id: "elowitz",
        name: "邁克爾·埃洛維茨",
        enName: "Michael Elowitz",
        title: "合成基因迴路先驅",
        enTitle: "Synthetic Gene Circuit Pioneer",
        discovery: "Repressilator 合成基因振盪器",
        enDiscovery: "Repressilator Synthetic Genetic Oscillator",
        year: 2000,
        discipline: "synbio",
        stageId: "elowitz_circuit_lab",
        portrait: "assets/portraits/elowitz.jpg",
        sprite: "assets/sprites/elowitz.png",
        colors: { primary: "#0d9488", secondary: "#ccfbf1", glow: "#10b981" },
        stats: { hp: 990, atk: 100, spd: 104, tech: 108 },
        moves: {
          light: { name: "負反饋節拍擊", enName: "Negative Feedback Pulse", mechanism: "三基因環狀互鎖抑制形成時間延遲", enMechanism: "Three-gene cyclic repression generates rhythmic phase delay.", vfx: "gfp_rainbow", damage: 55, range: 114, startup: 5, active: 5, recovery: 8, meterGain: 9 },
          heavy: { name: "GFP 週期閃爍轟", enName: "GFP Oscillator Surge", mechanism: "振盪迴路週期性驅動綠色螢光蛋白表達", enMechanism: "Oscillator drives periodic emerald GFP fluorescence bursts.", vfx: "gfp_rainbow", damage: 106, range: 140, startup: 11, active: 6, recovery: 15, meterGain: 15 },
          special: { name: "隨機雜訊波動彈", enName: "Stochastic Noise Wave", mechanism: "利用單細胞基因表現隨機擾動發射雙脈衝", enMechanism: "Harnesses single-cell gene expression noise into pulse waves.", vfx: "gfp_rainbow", damage: 146, range: 265, startup: 12, active: 10, recovery: 17, meterGain: 20, isProjectile: true },
          special2: { name: "Repressilator 三拍脈衝", enName: "3-Beat Genetic Clock", gimmick: "repressilator_tick", mechanism: "啟動合成生物時鐘：接下來每 0.9 秒自動釋放一次 GFP 震盪環（共 3 次）！", enMechanism: "Activates a living clock pulsing a GFP shock-ring every 0.9s (3 beats)!", vfx: "gfp_rainbow", damage: 52, range: 220, startup: 10, active: 6, recovery: 12, meterGain: 10 },
          super: { name: "Repressilator·合成生物交響曲", enName: "Repressilator: Living Clock", mechanism: "TetR、LacI、λcI 三重合成基因邏輯門全場週期振盪爆發", enMechanism: "Full-screen three-node synthetic genetic clock resonance.", vfx: "gfp_rainbow", damage: 295, range: 360, startup: 15, active: 20, recovery: 22, meterCost: 100 }
        },
        rivals: { intro: "如果細胞能像電子電路一樣振盪與計算，生物學就正式成為工程學！", win: "每一顆閃爍 GFP 的細菌，都是活生生的生物微處理器。" },
        enRivals: { intro: "If cells can oscillate like electronic circuits, biology becomes engineering!", win: "Every blinking bacterium is a living programmable microprocessor." },
        edu: {
          summary: "埃洛維茨與萊布勒在 2000 年《Nature》發表史上首個合成基因振盪器「Repressilator」，與基因撥動開關共同宣告合成生物學誕生。",
          howItWorks: [
            "三節點負反饋：LacI 抑制 TetR → TetR 抑制 λcI → λcI 再抑制 LacI。",
            "週期振盪：三個抑制子濃度輪流上升下降，猶如生物時鐘。",
            "GFP 讀數：串接綠色螢光蛋白作為輸出，在顯微鏡下看見細菌週期明滅。"
          ],
          clinicalApp: "此類合成基因迴路正被裝入「智慧型 CAR-T 細胞」與「活體工程益生菌」，讓細胞僅在偵測到腫瘤微環境或發炎訊號時才定時定量釋放藥物。",
          impact: "確立合成生物學「設計—建構—測試—學習（DBTL）」工程範式。",
          keyTerms: [
            { term: "Repressilator", def: "由三個相互抑制的轉錄因子構成的首個合成基因振盪器。" },
            { term: "智慧細胞療法迴路", def: "具備邏輯判斷（AND/OR 閘）以降低脫靶毒性的工程化治療細胞。" }
          ]
        },
        eduEn: {
          summary: "Elowitz and Leibler built the Repressilator in 2000—the first synthetic genetic oscillator—launching modern synthetic biology.",
          howItWorks: [
            "3-Node Negative Loop: LacI represses TetR → TetR represses λcI → λcI represses LacI.",
            "Autonomous Oscillation: Protein levels rise and fall like an electronic clock.",
            "GFP Reporter: Bacteria visibly blink green under fluorescence microscopy."
          ],
          clinicalApp: "Synthetic gene circuits now program 'smart' CAR-T cells and engineered probiotics to sense tumor microenvironments and release drugs on schedule.",
          impact: "Established the Design-Build-Test-Learn (DBTL) engineering paradigm.",
          keyTerms: [
            { term: "Repressilator", def: "First synthetic biological oscillator built from three repressor genes." },
            { term: "Logic-Gated Cell Therapy", def: "Engineered immune cells using AND/OR circuits for tumor specificity." }
          ]
        }
      },
      {
        id: "church",
        name: "喬治·丘奇",
        enName: "George Church",
        title: "基因組讀寫宗師",
        enTitle: "Genome Engineering Visionary",
        discovery: "多重基因組工程與人類細胞 CRISPR",
        enDiscovery: "Multiplex Genome Engineering & Human CRISPR",
        year: 2013,
        discipline: "synbio",
        stageId: "church_genome_lab",
        portrait: "assets/portraits/church.jpg",
        sprite: "assets/sprites/church.png",
        colors: { primary: "#7c3aed", secondary: "#f3e8ff", glow: "#8b5cf6" },
        stats: { hp: 1050, atk: 106, spd: 94, tech: 108 },
        moves: {
          light: { name: "MAGE 多重突變擊", enName: "MAGE Multiplex Jab", mechanism: "自動化同時改寫基因組數十個密碼子", enMechanism: "Multiplex Automated Genome Engineering edits dozens of sites.", vfx: "syn_genome", damage: 58, range: 114, startup: 6, active: 5, recovery: 9, meterGain: 9 },
          heavy: { name: "全病毒抗性重寫", enName: "Recoded Genome Slam", mechanism: "重寫終止密碼子令細菌對所有噬菌體天然免疫", enMechanism: "Stop-codon recoding confers pan-viral resistance.", vfx: "syn_genome", damage: 112, range: 142, startup: 12, active: 6, recovery: 16, meterGain: 15 },
          special: { name: "人類細胞編輯波", enName: "Human CRISPR Pulse", mechanism: "率先將 CRISPR-Cas9 導入人類幹細胞精準編輯", enMechanism: "First demonstration of CRISPR-Cas9 editing in human cells.", vfx: "crispr_slash", damage: 150, range: 270, startup: 13, active: 10, recovery: 18, meterGain: 20, isProjectile: true },
          special2: { name: "MAGE 多重密碼子齊射", enName: "MAGE Multiplex Volley", gimmick: "mage_overload", mechanism: "一次並行改寫三組密碼子，連續射出三發高速交錯編輯彈！", enMechanism: "Fires 3 staggered multiplex codon-editing projectiles across varied heights!", vfx: "syn_genome", damage: 42, range: 520, startup: 11, active: 8, recovery: 15, meterGain: 10 },
          super: { name: "GP-Write·基因組重寫創世紀", enName: "GP-Write: Genome Recoding", mechanism: "全基因組密碼子重編與異種器官基因編輯同步引爆", enMechanism: "Full-screen genome recoding and xenotransplant CRISPR surge.", vfx: "syn_genome", damage: 305, range: 370, startup: 15, active: 21, recovery: 23, meterCost: 100 }
        },
        rivals: { intro: "別只改一個鹼基——我們要一次重寫整個基因組的密碼表！", win: "從抗病毒細胞到異種器官移植，讀寫生命的極限由我們定義。" },
        enRivals: { intro: "Why edit one base when you can recode an entire genetic alphabet?", win: "From virus-proof cells to pig-to-human organs, we rewrite biology." },
        edu: {
          summary: "丘奇開創次世代定序基礎技術、MAGE 多重自動基因組工程，並率先在人類細胞實現 CRISPR 編輯與去內源反轉錄病毒豬器官研究。",
          howItWorks: [
            "密碼子重編：將所有 UAG 終止密碼子替換為 UAA，騰出空位編碼非天然胺基酸。",
            "多重編輯：利用 CRISPR 同時清除豬基因組中數十個潛在內源病毒序列。",
            "個人基因組：推動低成本全基因組定序普及至臨床預防醫學。"
          ],
          clinicalApp: "直接促成全球首例基因編輯豬腎／豬心異種器官移植臨床試驗，並以重編碼技術製造不會被病毒污染的生物製藥細胞工廠。",
          impact: "現代合成生物學、個人基因組計畫（PGP）與再生器官工程核心推手。",
          keyTerms: [
            { term: "基因組重編碼 (Recoding)", def: "全基因組系統性替換特定密碼子以賦予抗病毒或新化學功能。" },
            { term: "異種器官移植編輯", def: "以 CRISPR 消除豬器官免疫排斥與內源病毒供人類移植。" }
          ]
        },
        eduEn: {
          summary: "Church co-pioneered NGS, MAGE multiplex engineering, human-cell CRISPR editing, and genomically recoded virus-resistant cells.",
          howItWorks: [
            "Codon Recoding: Replace all UAG stop codons with UAA to block viral translation.",
            "Multiplex CRISPR: Simultaneously knock out dozens of endogenous retroviruses.",
            "Personal Genomics: Drove sequencing costs down for preventive medicine."
          ],
          clinicalApp: "Enabled the first clinical gene-edited pig-to-human kidney and heart xenotransplants and virus-proof biomanufacturing cell lines.",
          impact: "Cornerstone innovator of synthetic genomics and xenotransplantation.",
          keyTerms: [
            { term: "Genome Recoding", def: "Reassigning codons genome-wide for viral immunity or new amino acids." },
            { term: "Xenotransplantation", def: "CRISPR-humanized porcine organs addressing the global donor shortage." }
          ]
        }
      }
    ],

    synergies: [
      {
        id: "syn_crispr_architects",
        name: "CRISPR 基因魔剪鐵三角",
        enName: "CRISPR Genome-Editing Trio",
        members: ["doudna", "charpentier", "church"],
        bonusLabel: "全隊奧義傷害 +15%",
        enBonusLabel: "Team MAX Super DMG +15%",
        desc: "道納與夏龐蒂埃打造可程式化 sgRNA 剪刀，結合丘奇在人類細胞與多重編輯的突破，實現全基因組重寫。",
        enDesc: "Doudna & Charpentier's sgRNA scalpel combined with Church's multiplex human-cell editing."
      },
      {
        id: "syn_structural_masters",
        name: "分子結構與複製宗師",
        enName: "Structural & Replication Masters",
        members: ["pauling", "hodgkin", "kornberg"],
        bonusLabel: "團隊基礎攻擊力 +12%",
        enBonusLabel: "Team Base ATK +12%",
        desc: "鮑林的 α-螺旋、霍奇金的原子晶體學與科恩伯格的 DNA 聚合酶，從原子結構到酵素合成貫穿生命化學。",
        enDesc: "Pauling's alpha-helix, Hodgkin's crystallography, and Kornberg's DNA polymerase."
      }
    ]
  };

  if (global.BioRegistry) {
    global.BioRegistry.registerPack(PACK_BIO_B02);
  }
})(typeof window !== "undefined" ? window : globalThis);

