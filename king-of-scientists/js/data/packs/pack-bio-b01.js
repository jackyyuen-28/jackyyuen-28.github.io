(function (global) {
  "use strict";

  const PACK_BIO_B01 = {
    packId: "bio-b01",
    version: "2.0.0",
    stages: [
      {
        id: "mendel_greenhouse",
        name: "布爾諾修道院豌豆溫室",
        enName: "Brno Abbey Pea Greenhouse",
        year: 1866,
        discipline: "genetics",
        bg: "assets/stages/mendel_greenhouse.jpg",
        palette: { skyTop: "#f1f5f9", skyBot: "#dbeafe", floor: "#e2e8f0", accent: "#0d9488" },
        desc: "孟德爾在此進行近三萬株豌豆雜交實驗，歸納出遺傳分離律與獨立分配律。",
        enDesc: "Where Mendel crossed nearly 28,000 pea plants to establish quantitative genetics."
      },
      {
        id: "franklin_xray",
        name: "國王學院 X 光繞射暗房",
        enName: "King's College X-Ray Lab",
        year: 1952,
        discipline: "genetics",
        bg: "assets/stages/franklin_xray.jpg",
        palette: { skyTop: "#f1f5f9", skyBot: "#e0f2fe", floor: "#e2e8f0", accent: "#0284c7" },
        desc: "著名的第 51 號照片在此拍攝，X 型繞射圖樣直接揭示 DNA 的雙螺旋幾何。",
        enDesc: "Site of Photo 51, whose X-shaped diffraction pattern proved the DNA double helix."
      },
      {
        id: "mcclintock_maize",
        name: "冷泉港玉米遺傳實驗田",
        enName: "Cold Spring Harbor Maize Field",
        year: 1950,
        discipline: "genetics",
        bg: "assets/stages/mcclintock_maize.jpg",
        palette: { skyTop: "#fefce8", skyBot: "#fef3c7", floor: "#e2e8f0", accent: "#d97706" },
        desc: "麥克林托克透過玉米籽粒斑點，證明基因可在染色體間「跳躍」。",
        enDesc: "Where McClintock discovered mobile genetic elements (transposons) in maize."
      },
      {
        id: "tsien_gfp_lab",
        name: "聖地牙哥螢光蛋白光學室",
        enName: "UCSD Bioluminescence Optical Lab",
        year: 1994,
        discipline: "biochem",
        bg: "assets/stages/tsien_gfp_lab.jpg",
        palette: { skyTop: "#f0fdfa", skyBot: "#ccfbf1", floor: "#e2e8f0", accent: "#0d9488" },
        desc: "錢永鍵改造水母 GFP 並開發出全光譜螢光蛋白，讓活細胞內部過程如極光般可視化。",
        enDesc: "Where Roger Tsien engineered the rainbow GFP palette to illuminate living cells."
      },
      {
        id: "sanger_gel_lab",
        name: "劍橋電泳定序實驗室",
        enName: "Cambridge Sequencing Gel Lab",
        year: 1977,
        discipline: "biochem",
        bg: "assets/stages/sanger_gel_lab.jpg",
        palette: { skyTop: "#f0f9ff", skyBot: "#e0f2fe", floor: "#e2e8f0", accent: "#0284c7" },
        desc: "桑格提出雙去氧鏈終止法，在電泳膠上逐一讀出 A、T、C、G 的精確排列順序。",
        enDesc: "Home of dideoxy chain-termination sequencing—reading life letter by letter."
      },
      {
        id: "kariko_mrna_lab",
        name: "核糖核酸與奈米微脂體平台",
        enName: "mRNA & LNP Formulation Suite",
        year: 2005,
        discipline: "biochem",
        bg: "assets/stages/kariko_mrna_lab.jpg",
        palette: { skyTop: "#faf5ff", skyBot: "#f3e8ff", floor: "#e2e8f0", accent: "#7c3aed" },
        desc: "考里科發現以假尿苷替換尿苷可避免免疫警報，為 mRNA 疫苗與核酸藥物奠基。",
        enDesc: "Where pseudouridine-modified mRNA unlocked safe vaccines and RNA therapeutics."
      },
      {
        id: "mullis_pcr_lab",
        name: "熱循環 PCR 分子擴增艙",
        enName: "Thermal Cycler PCR Bay",
        year: 1983,
        discipline: "biotech",
        bg: "assets/stages/mullis_pcr_lab.jpg",
        palette: { skyTop: "#fff7ed", skyBot: "#ffedd5", floor: "#e2e8f0", accent: "#d97706" },
        desc: "95°C 變性、55°C 黏合、72°C 延伸——PCR 讓微量 DNA 在數小時內指數級放大上億倍。",
        enDesc: "Denature, anneal, extend—PCR amplifies a single DNA copy a billion-fold."
      },
      {
        id: "yamanaka_stem_lab",
        name: "京都 iPSC 多能幹細胞無塵室",
        enName: "Kyoto iPSC Reprogramming Cleanroom",
        year: 2006,
        discipline: "biotech",
        bg: "assets/stages/yamanaka_stem_lab.jpg",
        palette: { skyTop: "#f0f9ff", skyBot: "#dbeafe", floor: "#e2e8f0", accent: "#0284c7" },
        desc: "山中伸彌導入四個轉錄因子，成功將成熟體細胞時光倒流為誘導性多能幹細胞。",
        enDesc: "Where four OSKM factors reprogrammed adult cells into pluripotent stem cells."
      },
      {
        id: "berg_recombinant_lab",
        name: "史丹佛重組 DNA 分子工作站",
        enName: "Stanford Recombinant DNA Bench",
        year: 1972,
        discipline: "biotech",
        bg: "assets/stages/berg_recombinant_lab.jpg",
        palette: { skyTop: "#f7fee7", skyBot: "#ecfccb", floor: "#e2e8f0", accent: "#65a30d" },
        desc: "保羅·伯格首度拼接不同物種的 DNA，並召開阿西洛馬會議確立生技安全準則。",
        enDesc: "Birthplace of recombinant DNA and the Asilomar biosafety framework."
      },
      {
        id: "doudna_crispr_lab",
        name: "柏克萊 CRISPR 基因編輯核心室",
        enName: "Berkeley CRISPR-Cas9 Core Lab",
        year: 2012,
        discipline: "synbio",
        bg: "assets/stages/doudna_crispr_lab.jpg",
        palette: { skyTop: "#fdf2f8", skyBot: "#fce7f3", floor: "#e2e8f0", accent: "#db2777" },
        desc: "道納團隊將細菌免疫系統改造成可程式化的分子剪刀，能精準編輯任何基因位點。",
        enDesc: "Where RNA-guided Cas9 became a programmable molecular scalpel for DNA."
      },
      {
        id: "arnold_evo_lab",
        name: "加州理工定向演化高通量室",
        enName: "Caltech Directed Evolution Foundry",
        year: 1993,
        discipline: "synbio",
        bg: "assets/stages/arnold_evo_lab.jpg",
        palette: { skyTop: "#fffbeb", skyBot: "#fef3c7", floor: "#e2e8f0", accent: "#d97706" },
        desc: "阿諾德在試管中模擬達爾文天擇，演化出自然界不存在的高效人工酵素。",
        enDesc: "Harnessing iterative mutation and selection to evolve bespoke enzymes."
      },
      {
        id: "venter_synthia_lab",
        name: "全自動合成基因組生物工廠",
        enName: "Synthetic Genome Biofoundry",
        year: 2010,
        discipline: "synbio",
        bg: "assets/stages/venter_synthia_lab.jpg",
        palette: { skyTop: "#f0fdfa", skyBot: "#e0f2fe", floor: "#e2e8f0", accent: "#0d9488" },
        desc: "文特爾團隊以化學合成出完整細菌基因組並移植入受體細胞，誕生首個人造基因組細胞。",
        enDesc: "Where a chemically synthesized chromosome booted up the first synthetic cell."
      }
    ],

    fighters: [
      {
        id: "mendel",
        name: "孟德爾",
        enName: "Gregor Mendel",
        title: "現代遺傳學之父",
        enTitle: "Father of Modern Genetics",
        discovery: "遺傳分離律與獨立分配律",
        enDiscovery: "Laws of Segregation & Independent Assortment",
        year: 1866,
        discipline: "genetics",
        stageId: "mendel_greenhouse",
        portrait: "assets/portraits/mendel.jpg",
        sprite: "assets/sprites/mendel.png",
        colors: { primary: "#0d9488", secondary: "#ccfbf1", glow: "#10b981" },
        stats: { hp: 1040, atk: 96, spd: 88, tech: 94 },
        moves: {
          light: {
            name: "花藥點授",
            enName: "Cross-Pollination Tap",
            mechanism: "人工移除雄蕊並精準異花授粉，控制親代雜交來源",
            enMechanism: "Emasculates anthers for controlled F1 cross-pollination.",
            vfx: "pea_punnett",
            damage: 58, range: 112, startup: 6, active: 5, recovery: 9, meterGain: 9
          },
          heavy: {
            name: "顯性壓制",
            enName: "Dominant Allele Smash",
            mechanism: "F1 子代全數表現顯性性狀，掩蓋隱性等位基因",
            enMechanism: "F1 hybrids uniformly express the dominant allele over recessive traits.",
            vfx: "pea_punnett",
            damage: 108, range: 136, startup: 12, active: 6, recovery: 16, meterGain: 15
          },
          special: {
            name: "3:1 莢果連彈",
            enName: "3:1 Segregation Volley",
            mechanism: "配子形成時等位基因彼此分離，F2 呈現 3:1 顯隱比例",
            enMechanism: "Alleles segregate into gametes, yielding a 3:1 F2 phenotypic ratio.",
            vfx: "pea_punnett",
            damage: 146, range: 260, startup: 13, active: 10, recovery: 18, meterGain: 20,
            isProjectile: true
          },
          special2: {
            name: "龐氏領域展開",
            enName: "Punnett Field Matrix",
            gimmick: "punnett_zone",
            mechanism: "在地面展開遺傳矩陣力場，身處領域內攻擊力提升 +20% (5 秒)",
            enMechanism: "Deploys a Punnett floor matrix granting +20% ATK while standing inside (5s).",
            vfx: "pea_punnett",
            damage: 82, range: 190, startup: 10, active: 8, recovery: 15, meterGain: 14
          },
          super: {
            name: "龐氏矩陣·9:3:3:1 獨立分配",
            enName: "Punnett Square: 9:3:3:1 Assortment",
            mechanism: "兩對非連鎖基因獨立分配，產生 9:3:3:1 多維表型組合全場衝擊",
            enMechanism: "Two unlinked genes assort independently into a full-screen 9:3:3:1 wave.",
            vfx: "pea_punnett",
            damage: 295, range: 350, startup: 16, active: 20, recovery: 24, meterCost: 100
          }
        },
        rivals: {
          intro: "八年兩萬八千株豌豆，從不說謊的是數學比例！",
          win: "隱性只是暫時退居幕後，總會在下一個世代重現。"
        },
        enRivals: {
          intro: "Eight years and 28,000 pea plants—probability never lies!",
          win: "A recessive trait is never lost; it awaits the next generation."
        },
        edu: {
          summary: "孟德爾透過豌豆七組對比性狀進行定量雜交統計，推翻融合遺傳假說，證明遺傳由離散的「遺傳因子」（基因）決定。",
          howItWorks: [
            "純系選育：確認親代自交多代性狀穩定，建立純合顯性（AA）與隱性（aa）。",
            "分離律：配子形成時成對等位基因分離，F2 穩定出現 3:1 顯隱比例。",
            "獨立分配律：不同染色體上的基因自由組合，形成 9:3:3:1 分佈。"
          ],
          clinicalApp: "現代臨床遺傳諮詢、單基因遺傳病（如地中海貧血、囊性纖維化）帶因者篩檢與產前風險計算皆直接基於孟德爾定律。",
          impact: "奠定古典遺傳學與統計遺傳學基石，連結達爾文演化論成為現代綜合演化論核心。",
          keyTerms: [
            { term: "等位基因 (Allele)", def: "同一基因座上的不同版本，如高莖 T 與矮莖 t。" },
            { term: "單基因遺傳病預測", def: "依顯性/隱性模式計算子代患病與帶因機率的臨床方法。" }
          ]
        },
        eduEn: {
          summary: "By quantifying seven pea traits across 28,000 plants, Mendel disproved blending inheritance and showed traits pass as discrete units (genes).",
          howItWorks: [
            "True-Breeding Lines: Establish homozygous dominant (AA) and recessive (aa) parents.",
            "Law of Segregation: Paired alleles separate into gametes, giving a 3:1 F2 ratio.",
            "Independent Assortment: Unlinked traits assort independently in a 9:3:3:1 ratio."
          ],
          clinicalApp: "Directly powers clinical genetic counseling, pedigree analysis, and carrier risk screening for autosomal disorders like cystic fibrosis and thalassemia.",
          impact: "Founded classical genetics and quantitative inheritance modeling across agriculture and medicine.",
          keyTerms: [
            { term: "Allele", def: "Alternative forms of a gene at a specific chromosomal locus." },
            { term: "Pedigree Risk Model", def: "Clinical probability tree predicting dominant/recessive inheritance." }
          ]
        }
      },
      {
        id: "franklin",
        name: "羅莎琳·富蘭克林",
        enName: "Rosalind Franklin",
        title: "雙螺旋光學先驅",
        enTitle: "Double Helix Crystallographer",
        discovery: "Photo 51 X 光繞射與 DNA 雙螺旋結構關鍵證據",
        enDiscovery: "Photo 51 X-Ray Diffraction & B-DNA Geometry",
        year: 1952,
        discipline: "genetics",
        stageId: "franklin_xray",
        portrait: "assets/portraits/franklin.jpg",
        sprite: "assets/sprites/franklin.png",
        colors: { primary: "#0284c7", secondary: "#e0f2fe", glow: "#0ea5e9" },
        stats: { hp: 990, atk: 102, spd: 104, tech: 105 },
        moves: {
          light: {
            name: "精密準直擊",
            enName: "Collimated Beam Jab",
            mechanism: "以細微 X 光束準直對準濕潤 B 型 DNA 纖維",
            enMechanism: "Collimates fine X-rays onto hydrated B-DNA fibers.",
            vfx: "dna_xray",
            damage: 56, range: 115, startup: 5, active: 5, recovery: 8, meterGain: 9
          },
          heavy: {
            name: "3.4Å 螺距重斬",
            enName: "3.4 Å Helix Sweep",
            mechanism: "量測繞射層線間距，精準鎖定鹼基堆疊 3.4 埃與螺距 34 埃",
            enMechanism: "Measures layer lines to lock 3.4 Å base stacking and 34 Å pitch.",
            vfx: "dna_xray",
            damage: 106, range: 142, startup: 11, active: 6, recovery: 15, meterGain: 15
          },
          special: {
            name: "X 型交叉繞射波",
            enName: "X-Pattern Diffraction Wave",
            mechanism: "X 光穿透螺旋結構產生標誌性交叉干涉圖樣貫穿敵陣",
            enMechanism: "Fires an X-shaped helical diffraction wave across the arena.",
            vfx: "dna_xray",
            damage: 148, range: 270, startup: 12, active: 10, recovery: 17, meterGain: 20,
            isProjectile: true
          },
          special2: {
            name: "全貫穿晶體光束",
            enName: "B-DNA X-Ray Lance",
            gimmick: "xray_laser",
            mechanism: "瞬間射出貫穿全場的 X 光繞射極光束，可遠距離打斷對手動作",
            enMechanism: "Instant full-stage piercing X-ray crystallographic beam.",
            vfx: "dna_xray",
            damage: 118, range: 1100, startup: 11, active: 8, recovery: 16, meterGain: 14
          },
          super: {
            name: "第 51 號照片·雙螺旋真相",
            enName: "Photo 51: Double Helix Revelation",
            mechanism: "62 小時曝光凝結 B-DNA 雙螺旋結構，磷酸骨架朝外鎖定真理",
            enMechanism: "62-hour exposure erupts into a full-screen Photo 51 helical eclipse.",
            vfx: "dna_xray",
            damage: 300, range: 380, startup: 15, active: 20, recovery: 22, meterCost: 100
          }
        },
        rivals: {
          intro: "別用猜的——把數據放進 X 光室，結構自己會說話。",
          win: "雙螺旋的每一個螺距，都寫在底片的幾何交叉裡。"
        },
        enRivals: {
          intro: "Stop guessing—put the sample in the X-ray beam and read the geometry.",
          win: "Every pitch and radius of the double helix is etched in Photo 51."
        },
        edu: {
          summary: "富蘭克林擅長 X 光晶體繞射與精微濕度控制，區分出 A 型與 B 型 DNA，並拍下關鍵「第 51 號照片」揭示雙螺旋幾何。",
          howItWorks: [
            "濕度控制：調控樣品腔濕度取得高水合度 B 型 DNA 纖維。",
            "X 型繞射：底片中央呈清晰 X 形，數學上直接對應螺旋對稱結構。",
            "骨架朝外：推導出親水磷酸骨架在外側、鹼基配對堆疊於內側。"
          ],
          clinicalApp: "她後續發表的菸草鑲嵌病毒與脊髓灰質炎病毒 X 光結構研究，直接奠定了現代病毒蛋白外殼解析與結構導向抗病毒藥物設計。",
          impact: "沒有第 51 號照片與她精確參數，DNA 雙螺旋模型與現代結構生物學無從誕生。",
          keyTerms: [
            { term: "X 光纖維繞射", def: "利用 X 光散射干涉反推生物巨分子空間週期與半徑。" },
            { term: "結構生物學藥物設計", def: "解析病毒與靶蛋白原子結構以精準設計小分子抑制劑。" }
          ]
        },
        eduEn: {
          summary: "Franklin mastered humidity-controlled X-ray fiber diffraction, separating A- and B-DNA and capturing Photo 51—the decisive proof of the double helix.",
          howItWorks: [
            "Hydration Control: Stabilized wet B-DNA fibers for crisp diffraction.",
            "X-Cross Geometry: Central X pattern directly encodes helical symmetry and 34 Å pitch.",
            "Exterior Backbone: Proved hydrophilic phosphate chains sit outside paired bases."
          ],
          clinicalApp: "Her later X-ray structural work on TMV and poliovirus laid the foundation for modern cryo-EM viral capsid mapping and structure-based antiviral drug design.",
          impact: "Catalyzed molecular biology and structural pharmacology.",
          keyTerms: [
            { term: "X-Ray Diffraction", def: "Scattering X-rays through ordered fibers to reconstruct molecular 3D geometry." },
            { term: "Structure-Based Drug Design", def: "Using atomic protein/viral structures to engineer targeted therapies." }
          ]
        }
      },
      {
        id: "mcclintock",
        name: "麥克林托克",
        enName: "Barbara McClintock",
        title: "跳躍基因先知",
        enTitle: "Transposon Pioneer",
        discovery: "轉位子（跳躍基因）與基因調控動態性",
        enDiscovery: "Transposable Elements (Jumping Genes)",
        year: 1950,
        discipline: "genetics",
        stageId: "mcclintock_maize",
        portrait: "assets/portraits/mcclintock.jpg",
        sprite: "assets/sprites/mcclintock.png",
        colors: { primary: "#d97706", secondary: "#fef3c7", glow: "#f59e0b" },
        stats: { hp: 980, atk: 100, spd: 108, tech: 102 },
        moves: {
          light: {
            name: "染色體斷點刺",
            enName: "Chromosome Break Poke",
            mechanism: "追蹤 Ds 解離因子在染色體短臂引發的精確斷裂點",
            enMechanism: "Tracks Ds dissociation break points along maize chromosomes.",
            vfx: "transposon_jump",
            damage: 55, range: 110, startup: 5, active: 5, recovery: 8, meterGain: 9
          },
          heavy: {
            name: "Ac/Ds 雙因子重擊",
            enName: "Ac/Ds Activator Strike",
            mechanism: "激活因子 Ac 驅動 Ds 跳脫原位，瞬間改變鄰近基因表現",
            enMechanism: "Activator (Ac) mobilizes Ds, switching nearby pigment expression.",
            vfx: "transposon_jump",
            damage: 104, range: 138, startup: 11, active: 6, recovery: 15, meterGain: 15
          },
          special: {
            name: "轉位子瞬移突襲",
            enName: "Transposon Jump Blitz",
            mechanism: "基因片段剪下並插入遠端位點，造成突發性染色體躍遷",
            enMechanism: "Cut-and-paste transposition dashes forward through defenses.",
            vfx: "transposon_jump",
            damage: 145, range: 250, startup: 11, active: 11, recovery: 16, meterGain: 20,
            dashDistance: 140
          },
          special2: {
            name: "基因組背刺躍遷",
            enName: "Genomic Locus Blink",
            gimmick: "transposon_blink",
            mechanism: "瞬間轉位跳躍至對手身後並留下花色殘影斬擊，擅長繞背偷襲",
            enMechanism: "Teleports behind the opponent via chromosomal transposition and strikes.",
            vfx: "transposon_jump",
            damage: 110, range: 160, startup: 10, active: 7, recovery: 14, meterGain: 16
          },
          super: {
            name: "千變玉米·基因組重排風暴",
            enName: "Jumping Genes: Mosaic Storm",
            mechanism: "全基因組轉位子同步重編程，釋放絢爛斑駁的染色體重排浪潮",
            enMechanism: "Genome-wide transposon mobilization triggers a chromatic mosaic storm.",
            vfx: "transposon_jump",
            damage: 295, range: 350, startup: 15, active: 20, recovery: 22, meterCost: 100
          }
        },
        rivals: {
          intro: "你們以為基因組像鐵軌一樣死板？它其實一直在跳動！",
          win: "玉米粒上的每一塊斑點，都是基因組寫給未來的筆記。"
        },
        enRivals: {
          intro: "You thought genomes were static? Watch them leap!",
          win: "Every variegated kernel records dynamic genetic regulation."
        },
        edu: {
          summary: "麥克林托克觀察玉米染色體與籽粒花色變化，獨力發現能在基因組移動並開關基因的「轉位子（Transposons）」。",
          howItWorks: [
            "雙因子系統：自主型元件 Ac 提供轉位酶，驅動非自主型元件 Ds 移動。",
            "插入調控：轉位子插入色素基因使之失活；再次跳離時恢復表現形成色斑。",
            "壓力回應：細胞遭遇環境壓力或斷裂時，轉位子加速基因組重塑。"
          ],
          clinicalApp: "現代合成生物學與血液腫瘤基因治療廣泛利用工程化轉位子系統（如 Sleeping Beauty 與 PiggyBac），無須病毒載體即可將 CAR-T 抗癌基因穩定寫入免疫細胞！",
          impact: "人類基因組超過 45% 源自轉位子，她比時代早三十年預見動態基因組與表觀調控。",
          keyTerms: [
            { term: "轉位子 (Transposon)", def: "可在基因組不同位點移動或複製的 DNA 序列。" },
            { term: "PiggyBac / Sleeping Beauty", def: "用於非病毒 CAR-T 細胞治療的工程化安全轉位子載體。" }
          ]
        },
        eduEn: {
          summary: "Through cytogenetics in maize kernels, McClintock proved genes are not fixed—transposons jump across chromosomes to switch nearby genes on or off.",
          howItWorks: [
            "Two-Element Ac/Ds: Autonomous Ac encodes transposase that mobilizes Ds.",
            "Insertional Switching: Insertion silences pigment genes; excision restores mosaic spots.",
            "Stress Adaptation: Genomic stress accelerates transposon remodeling."
          ],
          clinicalApp: "Engineered DNA transposons such as Sleeping Beauty and PiggyBac now enable non-viral gene integration for clinical CAR-T cancer immunotherapies.",
          impact: "Over 45% of the human genome derives from transposon-related sequences.",
          keyTerms: [
            { term: "Transposon", def: "Mobile DNA element capable of relocating within a genome." },
            { term: "Non-Viral CAR-T", def: "Using transposase plasmids to stably arm T cells against tumors." }
          ]
        }
      },
      {
        id: "tsien",
        name: "錢永鍵",
        enName: "Roger Y. Tsien",
        title: "生命之光工程師",
        enTitle: "Architect of Cellular Light",
        discovery: "GFP 螢光蛋白調色盤與 FRET 分子探針",
        enDiscovery: "Rainbow GFP Palette & FRET Biosensors",
        year: 1994,
        discipline: "biochem",
        stageId: "tsien_gfp_lab",
        portrait: "assets/portraits/tsien.jpg",
        sprite: "assets/sprites/tsien.png",
        colors: { primary: "#0d9488", secondary: "#ccfbf1", glow: "#10b981" },
        stats: { hp: 1000, atk: 104, spd: 102, tech: 108 },
        moves: {
          light: {
            name: "488nm 藍光激發",
            enName: "488nm Excitation Flash",
            mechanism: "以藍光激發 GFP 髮色團 Ser65-Tyr66-Gly67 發射綠光",
            enMechanism: "488nm blue light excites the Ser65-Tyr66-Gly67 chromophore.",
            vfx: "gfp_rainbow",
            damage: 56, range: 116, startup: 5, active: 5, recovery: 8, meterGain: 9
          },
          heavy: {
            name: "β-桶結構轟擊",
            enName: "Beta-Barrel Resonance",
            mechanism: "11 條 β-摺疊構成的圓筒保護內部髮色團免受水分子淬滅",
            enMechanism: "11-strand beta-barrel shields the chromophore from solvent quenching.",
            vfx: "gfp_rainbow",
            damage: 108, range: 140, startup: 12, active: 6, recovery: 15, meterGain: 15
          },
          special: {
            name: "FRET 能量共振轉移",
            enName: "FRET Spectral Beam",
            mechanism: "當兩蛋白距離小於 10nm 時，CFP 無輻射轉移能量激發 YFP 放光",
            enMechanism: "Non-radiative CFP→YFP energy transfer fires within <10nm.",
            vfx: "gfp_rainbow",
            damage: 152, range: 280, startup: 12, active: 10, recovery: 17, meterGain: 21,
            isProjectile: true
          },
          special2: {
            name: "腫瘤螢光標記",
            enName: "GFP Optical Tagging",
            gimmick: "gfp_tag",
            mechanism: "替對手標記 GFP 螢光蛋白標籤！標記期間受到的所有傷害 +22% (6 秒)",
            enMechanism: "Tags the opponent with GFP fluorescence, amplifying all hits +22% for 6s!",
            vfx: "gfp_rainbow",
            damage: 90, range: 240, startup: 10, active: 8, recovery: 14, meterGain: 16
          },
          super: {
            name: "彩虹螢光·活細胞極光",
            enName: "Fluorescent Palette: Living Aurora",
            mechanism: "BFP、CFP、eGFP、mCherry 全光譜標記同場引爆活細胞光學極光",
            enMechanism: "BFP, CFP, eGFP, and mCherry erupt in full-spectrum prismatic beams.",
            vfx: "gfp_rainbow",
            damage: 305, range: 370, startup: 15, active: 22, recovery: 23, meterCost: 100
          }
        },
        rivals: {
          intro: "想知道蛋白質在活細胞裡去哪了？讓我替它們點一盞燈！",
          win: "從綠光到彩虹色盤，每一顆活細胞都有自己的星海。"
        },
        enRivals: {
          intro: "Want to track proteins inside a living cell? Let me light them up!",
          win: "From emerald GFP to a full rainbow palette—every cell glows with truth."
        },
        edu: {
          summary: "錢永鍵解析 GFP 髮色團形成化學機制，並以定點突變打造 eGFP、CFP、YFP 及 mCherry 等全光譜螢光蛋白調色盤。",
          howItWorks: [
            "自發環化：Ser65-Tyr66-Gly67 不需外加輔因子即可氧化成發光核心。",
            "S65T 強化突變：使激發峰單一化並讓螢光亮度暴增數十倍。",
            "FRET 分子尺：即時量測活體神經鈣離子與蛋白交互作用。"
          ],
          clinicalApp: "錢永鍵晚年更開發出「可激活螢光勝肽探針」，協助神經外科與腫瘤醫師在開刀房即時看見肉眼難辨的微小癌細胞邊界，大幅降低腫瘤殘留！",
          impact: "徹底革新細胞顯微成像、合成生物學基因迴路追蹤與癌症手術導航。",
          keyTerms: [
            { term: "β-桶狀結構 (Beta-barrel)", def: "11 條 β-摺疊組成的圓筒保護殼，維持高螢光量子產率。" },
            { term: "螢光導航手術", def: "利用特異性螢光探針照亮腫瘤邊界輔助精準切除的臨床技術。" }
          ]
        },
        eduEn: {
          summary: "Tsien elucidated GFP chromophore chemistry and engineered an entire rainbow palette (BFP, CFP, eGFP, YFP, mCherry) plus FRET biosensors.",
          howItWorks: [
            "Autocatalytic Cyclization: Ser65-Tyr66-Gly67 forms a fluorophore with O2 alone.",
            "S65T Mutation: Boosted brightness and simplified excitation at 488nm.",
            "FRET Biosensors: Measures nanometer-scale protein interactions and calcium signaling."
          ],
          clinicalApp: "Tsien also pioneered activatable fluorescent peptide probes for real-time fluorescence-guided tumor surgery, helping surgeons distinguish microscopic cancer margins.",
          impact: "Transformed live-cell imaging, synthetic gene-circuit reporters, and precision oncology.",
          keyTerms: [
            { term: "Beta-Barrel", def: "11-strand cylindrical shield protecting the GFP chromophore from water." },
            { term: "Fluorescence-Guided Surgery", def: "Illuminating tumor margins intraoperatively with targeted optical probes." }
          ]
        }
      },
      {
        id: "sanger",
        name: "弗雷德里克·桑格",
        enName: "Frederick Sanger",
        title: "雙諾貝爾定序宗師",
        enTitle: "Two-Time Nobel Sequencing Master",
        discovery: "雙去氧鏈終止定序法 (Sanger Sequencing)",
        enDiscovery: "Dideoxy Chain-Termination Sequencing",
        year: 1977,
        discipline: "biochem",
        stageId: "sanger_gel_lab",
        portrait: "assets/portraits/sanger.jpg",
        sprite: "assets/sprites/sanger.png",
        colors: { primary: "#0284c7", secondary: "#e0f2fe", glow: "#0284c7" },
        stats: { hp: 1020, atk: 98, spd: 94, tech: 106 },
        moves: {
          light: {
            name: "引子黏合刺",
            enName: "Primer Annealing Strike",
            mechanism: "短引子精準結合單股模板，為 DNA 聚合酶開啟合成起點",
            enMechanism: "Anneals a specific primer to initiate DNA polymerase extension.",
            vfx: "sanger_gel",
            damage: 55, range: 112, startup: 6, active: 5, recovery: 8, meterGain: 9
          },
          heavy: {
            name: "ddNTP 鏈終止截擊",
            enName: "Dideoxy Chain Terminator",
            mechanism: "缺少 3'-OH 基團的雙去氧核苷酸一旦嵌入，立即終止鏈延長",
            enMechanism: "Lacking a 3'-OH group, ddNTP halts strand elongation on contact.",
            vfx: "sanger_gel",
            damage: 110, range: 136, startup: 12, active: 6, recovery: 16, meterGain: 15
          },
          special: {
            name: "四道電泳脈衝",
            enName: "4-Lane Electrophoresis Wave",
            mechanism: "依分子片段長度在聚丙烯醯胺膠體中展開單鹼基解析階梯",
            enMechanism: "Separates fragments by single-base resolution across 4 gel lanes.",
            vfx: "sanger_gel",
            damage: 146, range: 265, startup: 13, active: 10, recovery: 17, meterGain: 20,
            isProjectile: true
          },
          special2: {
            name: "3'-OH 鏈終止鎖",
            enName: "Chain-Termination Lock",
            gimmick: "ddntp_lock",
            mechanism: "強制鎖死對手複製鏈！命中後暫時凍結對手 ATP 充能並減緩移動速度 (3.5 秒)",
            enMechanism: "Terminates enemy elongation: freezes ATP meter gain and slows movement (3.5s).",
            vfx: "sanger_gel",
            damage: 96, range: 220, startup: 11, active: 8, recovery: 15, meterGain: 12
          },
          super: {
            name: "生命天書·全序列判讀",
            enName: "Code Breaker: Capillary Readout",
            mechanism: "A/T/C/G 四色螢光毛細管電泳全屏掃描，逐字解構敵方基因防線",
            enMechanism: "Full-height A/T/C/G fluorescent electropherogram waterfall assault.",
            vfx: "sanger_gel",
            damage: 295, range: 360, startup: 15, active: 20, recovery: 22, meterCost: 100
          }
        },
        rivals: {
          intro: "給我一點聚合酶和 ddNTP，我能把生命寫下的每個字母讀給你聽。",
          win: "從胰島素到基因組，讀懂序列是一切的開端。"
        },
        enRivals: {
          intro: "Give me polymerase and ddNTPs, and I will read every letter of life.",
          win: "From insulin to whole genomes, reading sequence is where mastery begins."
        },
        edu: {
          summary: "桑格兩度榮獲諾貝爾化學獎：先測定蛋白質胰島素胺基酸序列，又發明準確率達 99.99% 的 DNA 雙去氧鏈終止定序法。",
          howItWorks: [
            "引入終止子：反應液中加入少量缺少 3'-OH 的 ddNTP。",
            "隨機停止：聚合酶混入 ddNTP 即終止延長，產生差一鹼基的片段群。",
            "電泳判讀：依長度排序並讀取末端螢光標記，讀出完整 DNA 序列。"
          ],
          clinicalApp: "至今仍是臨床遺傳病檢測驗證（如 BRCA1/2 致病突變覆核）與合成生物學質體構建後驗證序列無誤的黃金標準（Gold Standard）。",
          impact: "支撐人類基因組計畫（HGP）完成首份人類基因藍圖。",
          keyTerms: [
            { term: "ddNTP", def: "缺少 3'-OH 基團的核苷酸類似物，用於在特定鹼基處終止複製。" },
            { term: "臨床突變驗證", def: "以 99.99% 高準確率複核 NGS 檢出之致病位點。" }
          ]
        },
        eduEn: {
          summary: "Sanger won two Chemistry Nobels—first sequencing insulin's protein chain, then inventing 99.99%-accurate dideoxy DNA sequencing.",
          howItWorks: [
            "Chain Terminators: Add small ratios of 3'-OH-lacking ddNTPs.",
            "Nested Fragments: Synthesis stops randomly at each base position.",
            "Capillary Readout: Fluorescent dye-terminators resolve A, T, C, G in order."
          ],
          clinicalApp: "Remains the clinical gold standard for confirming pathogenic BRCA1/2 or newborn-screening variants and verifying engineered synthetic plasmids.",
          impact: "Powered the Human Genome Project and modern genomic medicine.",
          keyTerms: [
            { term: "ddNTP", def: "Dideoxynucleotide missing the 3'-OH required to form phosphodiester bonds." },
            { term: "Clinical Validation", def: "Confirming diagnostic mutations with 99.99% base-call accuracy." }
          ]
        }
      },
      {
        id: "kariko",
        name: "卡塔琳·考里科",
        enName: "Katalin Karikó",
        title: "mRNA 療法破壁者",
        enTitle: "Architect of mRNA Medicine",
        discovery: "假尿苷修飾 mRNA 逃避免疫風暴技術",
        enDiscovery: "Pseudouridine-Modified mRNA & LNP Delivery",
        year: 2005,
        discipline: "biochem",
        stageId: "kariko_mrna_lab",
        portrait: "assets/portraits/kariko.jpg",
        sprite: "assets/sprites/kariko.png",
        colors: { primary: "#7c3aed", secondary: "#f3e8ff", glow: "#8b5cf6" },
        stats: { hp: 1010, atk: 98, spd: 100, tech: 107 },
        moves: {
          light: {
            name: "核苷替換擊",
            enName: "Nucleoside Swap Jab",
            mechanism: "將體外轉錄 mRNA 中的尿苷精準替換為 N1-甲基假尿苷",
            enMechanism: "Substitutes uridine with N1-methylpseudouridine in synthetic mRNA.",
            vfx: "mrna_lnp",
            damage: 55, range: 112, startup: 5, active: 5, recovery: 8, meterGain: 9
          },
          heavy: {
            name: "類鐸受體靜默",
            enName: "TLR Stealth Guardbreak",
            mechanism: "修飾後的 mRNA 繞過 TLR7/TLR8 免疫警報，免於發炎降解",
            enMechanism: "Evades TLR7/TLR8 innate immune sensors to preserve translation.",
            vfx: "mrna_lnp",
            damage: 105, range: 138, startup: 11, active: 6, recovery: 15, meterGain: 15
          },
          special: {
            name: "脂質奈米粒投遞",
            enName: "LNP Capsule Delivery",
            mechanism: "可電離脂質球體包裹脆弱 mRNA 穿越細胞膜直達細胞質",
            enMechanism: "Ionizable lipid nanoparticles escort mRNA across cell membranes.",
            vfx: "mrna_lnp",
            damage: 148, range: 265, startup: 12, active: 10, recovery: 17, meterGain: 20,
            isProjectile: true
          },
          special2: {
            name: "LNP 隱形護膜",
            enName: "LNP Stealth Barrier",
            gimmick: "lnp_shield",
            mechanism: "生成脂質奈米微粒保護膜：5 秒內所受傷害減半 (-50%) 並免疫硬直反擊",
            enMechanism: "Activates a Lipid Nanoparticle barrier: -50% damage taken for 5s.",
            vfx: "mrna_lnp",
            damage: 78, range: 150, startup: 9, active: 8, recovery: 12, meterGain: 14
          },
          super: {
            name: "核糖體覺醒·蛋白質風暴",
            enName: "Ribosome Translation Surge",
            mechanism: "千萬條修飾 mRNA 同步被核糖體高速轉譯，引爆全方位生醫光浪",
            enMechanism: "Massive LNP swarm fuels high-output ribosomal protein translation.",
            vfx: "mrna_lnp",
            damage: 298, range: 360, startup: 15, active: 20, recovery: 22, meterCost: 100
          }
        },
        rivals: {
          intro: "他們說 mRNA 太脆弱、會引發致命發炎——但只要改寫一個尿苷就夠了。",
          win: "四十年的冷板凳，只為讓細胞讀懂安全無害的生命指令。"
        },
        enRivals: {
          intro: "They called mRNA too unstable and inflammatory—until we modified uridine.",
          win: "Four decades of persistence turned mRNA into programmable medicine."
        },
        edu: {
          summary: "考里科克服人工合成 mRNA 引發先天免疫風暴與低產量難題，與德魯·魏斯曼共同開創現代 mRNA 醫療革命。",
          howItWorks: [
            "識別障礙：未修飾體外 mRNA 會觸發細胞 TLR7/8 發炎警報。",
            "假尿苷偽裝：以假尿苷（Ψ）替換尿苷，繞過免疫感測並穩定結構。",
            "LNP 護送：搭配可電離脂質奈米粒護送進入細胞質高速轉譯。"
          ],
          clinicalApp: "不僅實現 COVID-19 mRNA 疫苗快速問世，目前更進入個人化黑色素瘤/胰臟癌 mRNA 治療性疫苗、RSV 疫苗與體內（in vivo）CRISPR 基因編輯藥物臨床試驗。",
          impact: "將人體細胞轉化為按需生產治療性蛋白的「可程式化生物工廠」，獲 2023 年諾貝爾生理醫學獎。",
          keyTerms: [
            { term: "N1-甲基假尿苷", def: "降低免疫原性並大幅提升 mRNA 轉譯產量的關鍵核苷修飾。" },
            { term: "個人化癌症 mRNA 疫苗", def: "針對患者腫瘤新抗原設計的 mRNA，精準訓練 T 細胞消滅癌細胞。" }
          ]
        },
        eduEn: {
          summary: "Karikó and Weissman solved synthetic mRNA's inflammatory barrier via nucleoside modification, unlocking programmable RNA medicine.",
          howItWorks: [
            "TLR Evasion: Unmodified mRNA activates TLR7/8; pseudouridine silences the alarm.",
            "Boosted Translation: Modified bases stabilize ribosomes and elevate protein output.",
            "LNP Encapsulation: Ionizable lipids protect mRNA and trigger endosomal escape."
          ],
          clinicalApp: "Powers mRNA infectious-disease vaccines, personalized neoantigen cancer vaccines (melanoma/pancreatic), and LNP-delivered in vivo CRISPR liver editing.",
          impact: "Turned the patient's own cells into programmable drug factories; 2023 Nobel Prize.",
          keyTerms: [
            { term: "N1-Methylpseudouridine", def: "Modified nucleoside that suppresses innate inflammation and boosts yield." },
            { term: "In Vivo LNP-CRISPR", def: "Delivering Cas9 mRNA + sgRNA directly to organs without viral vectors." }
          ]
        }
      },
      {
        id: "mullis",
        name: "凱利·穆利斯",
        enName: "Kary Mullis",
        title: "分子影印狂人",
        enTitle: "Molecular Photocopy Maverick",
        discovery: "PCR 聚合酶連鎖反應",
        enDiscovery: "Polymerase Chain Reaction (PCR)",
        year: 1983,
        discipline: "biotech",
        stageId: "mullis_pcr_lab",
        portrait: "assets/portraits/mullis.jpg",
        sprite: "assets/sprites/mullis.png",
        colors: { primary: "#d97706", secondary: "#ffedd5", glow: "#f97316" },
        stats: { hp: 990, atk: 106, spd: 106, tech: 98 },
        moves: {
          light: {
            name: "95°C 高溫變性擊",
            enName: "95°C Denaturation Jab",
            mechanism: "瞬間高溫打開雙股 DNA 氫鍵，分離成兩條單股模板",
            enMechanism: "95°C heat breaks hydrogen bonds, melting duplex DNA into single strands.",
            vfx: "pcr_thermal",
            damage: 58, range: 114, startup: 5, active: 5, recovery: 8, meterGain: 9
          },
          heavy: {
            name: "Taq 聚合酶延伸斬",
            enName: "Taq Polymerase Extension",
            mechanism: "嗜熱菌 Taq 酶在 72°C 耐熱運作，高速補齊互補新鏈",
            enMechanism: "Thermostable Taq polymerase extends primers at 72°C.",
            vfx: "pcr_thermal",
            damage: 112, range: 140, startup: 12, active: 6, recovery: 16, meterGain: 15
          },
          special: {
            name: "熱循環多倍擴增彈",
            enName: "Thermal Cycle Volley",
            mechanism: "每累積一層熱循環（最高 3 層），發射的 DNA 複本彈數量隨之倍增！",
            enMechanism: "Fires amplified DNA projectiles—count scales with Thermal Cycle stacks (up to 3x)!",
            vfx: "pcr_thermal",
            damage: 138, range: 270, startup: 11, active: 11, recovery: 17, meterGain: 18,
            isProjectile: true
          },
          special2: {
            name: "PCR 熱循環疊層",
            enName: "Thermal Cycle Charge (2^n)",
            gimmick: "pcr_cycle",
            mechanism: "執行一次完整 95→55→72°C 熱循環，疊加擴增層數（1→2→3 層）強化特招火力與倍增彈數！",
            enMechanism: "Runs a 95→55→72°C cycle, stacking amplification up to 3x for multi-shot Special 1!",
            vfx: "pcr_thermal",
            damage: 85, range: 170, startup: 10, active: 8, recovery: 14, meterGain: 18
          },
          super: {
            name: "指數級擴增·2 的 30 次方衝擊",
            enName: "Exponential Surge: 2^30 Amplification",
            mechanism: "30 次熱循環瞬間釋放十億倍 DNA 複本熱浪吞沒全場",
            enMechanism: "30 thermal cycles unleash a billion-copy exponential thermal shockwave.",
            vfx: "pcr_thermal",
            damage: 308, range: 380, startup: 15, active: 22, recovery: 23, meterCost: 100
          }
        },
        rivals: {
          intro: "給我一條 DNA 和一台加熱器，兩小時後我還你十億條！",
          win: "2、4、8、16……數學的指數爆發，比任何拳頭都兇猛！"
        },
        enRivals: {
          intro: "Give me one DNA molecule and a thermal cycler—I'll hand you a billion copies!",
          win: "2, 4, 8, 16... exponential math beats brute force every time!"
        },
        edu: {
          summary: "穆利斯將熱循環與特異性引子結合，發明能從極微量樣本指數放大特定 DNA 片段的聚合酶連鎖反應（PCR）。",
          howItWorks: [
            "變性 (95°C)：高溫分離雙股 DNA 成單股。",
            "黏合 (55°C)：降溫讓成對引子精準夾住目標序列兩端。",
            "延伸 (72°C)：耐熱 Taq 聚合酶合成新鏈，30 輪即可放大 10 億倍。"
          ],
          clinicalApp: "現代醫學即時定量 PCR（RT-qPCR）檢測病毒載量、癌症液態活檢（偵測血液中微量 ctDNA 突變）、法醫 STR 鑑定與合成生物學基因組裝的基礎引擎。",
          impact: "1993 年獲諾貝爾化學獎，現代任何分子生物或醫院檢驗室都無法缺少 PCR。",
          keyTerms: [
            { term: "Taq DNA 聚合酶", def: "源自溫泉嗜熱菌的耐熱酵素，能承受反覆 95°C 高溫。" },
            { term: "RT-qPCR 臨床檢驗", def: "結合逆轉錄與螢光定量即時測算病原體或基因表現量。" }
          ]
        },
        eduEn: {
          summary: "Mullis paired thermal cycling with specific primers and heat-stable polymerase, inventing PCR to amplify trace DNA exponentially.",
          howItWorks: [
            "Denature (95°C): Melts double-stranded DNA into single-stranded templates.",
            "Anneal (55°C): Forward and reverse primers bind flanking target sites.",
            "Extend (72°C): Thermostable Taq polymerase builds copies; 30 cycles = >10^9x."
          ],
          clinicalApp: "Backbone of hospital RT-qPCR infectious diagnostics, liquid biopsy circulating tumor DNA (ctDNA) detection, forensic profiling, and synthetic gene assembly.",
          impact: "Indispensable across every biomedical, diagnostic, and synbio lab worldwide.",
          keyTerms: [
            { term: "Taq Polymerase", def: "Heat-tolerant enzyme from Thermus aquaticus surviving 95°C denaturation." },
            { term: "Liquid Biopsy qPCR", def: "Non-invasive blood assay detecting ultra-low tumor DNA mutations." }
          ]
        }
      },
      {
        id: "yamanaka",
        name: "山中伸彌",
        enName: "Shinya Yamanaka",
        title: "細胞時光逆轉者",
        enTitle: "Cellular Reprogramming Pioneer",
        discovery: "iPSC 誘導性多能幹細胞與山中四因子",
        enDiscovery: "Induced Pluripotent Stem Cells (iPSCs)",
        year: 2006,
        discipline: "biotech",
        stageId: "yamanaka_stem_lab",
        portrait: "assets/portraits/yamanaka.jpg",
        sprite: "assets/sprites/yamanaka.png",
        colors: { primary: "#0284c7", secondary: "#e0f2fe", glow: "#38bdf8" },
        stats: { hp: 1030, atk: 96, spd: 98, tech: 104 },
        moves: {
          light: {
            name: "表觀擦除掌",
            enName: "Epigenetic Reset Palm",
            mechanism: "逐步清除體細胞分化鎖定的 DNA 甲基化標記",
            enMechanism: "Erases somatic epigenetic locks to reopen stemness chromatin.",
            vfx: "ipsc_reprogram",
            damage: 54, range: 112, startup: 5, active: 5, recovery: 8, meterGain: 9
          },
          heavy: {
            name: "多能性覺醒重擊",
            enName: "Pluripotency Surge",
            mechanism: "喚醒胚胎核心調控網絡，恢復分化為三胚層的潛能",
            enMechanism: "Reactivates embryonic core networks across all three germ layers.",
            vfx: "ipsc_reprogram",
            damage: 106, range: 138, startup: 11, active: 6, recovery: 15, meterGain: 15
          },
          special: {
            name: "四因子軌道波",
            enName: "OSKM Four-Factor Orbit",
            mechanism: "Oct4、Sox2、Klf4、c-Myc 四大轉錄因子環繞重編程",
            enMechanism: "Fires orbiting Oct4, Sox2, Klf4, and c-Myc reprogramming spheres.",
            vfx: "ipsc_reprogram",
            damage: 146, range: 260, startup: 12, active: 10, recovery: 17, meterGain: 20,
            isProjectile: true
          },
          special2: {
            name: "iPSC 細胞再生術",
            enName: "OSKM Cellular Rebirth",
            gimmick: "oskm_heal",
            mechanism: "啟動山中四因子逆轉老化細胞：立即回復 +95 點細胞活性（HP）並震退近身敵人！",
            enMechanism: "Rejuvenates damaged cells: restores +95 Cell Viability HP with a knockback pulse!",
            vfx: "ipsc_reprogram",
            damage: 65, range: 160, startup: 12, active: 8, recovery: 16, meterGain: 10
          },
          super: {
            name: "OSKM 逆轉時鐘·再生創世紀",
            enName: "Reprogramming: Cellular Rebirth",
            mechanism: "成熟細胞逆轉回多能幹細胞起點，展開全場四重光環與組織再生脈衝",
            enMechanism: "Full-screen OSKM spiral resets cellular destiny and unleashes stem-cell surge.",
            vfx: "ipsc_reprogram",
            damage: 292, range: 360, startup: 15, active: 20, recovery: 22, meterCost: 100
          }
        },
        rivals: {
          intro: "分化不是單行道——只要四個基因開關，任何細胞都能重獲新生。",
          win: "病患自己的皮膚細胞，就能化為修復心臟與神經的希望。"
        },
        enRivals: {
          intro: "Differentiation is not a one-way street—four factors turn back the clock.",
          win: "A patient's own skin cell can regenerate heart, retina, or neurons."
        },
        edu: {
          summary: "山中伸彌發現僅需導入 Oct4、Sox2、Klf4、c-Myc 四個轉錄因子，即可將已分化的體細胞重編程為多能幹細胞（iPSC）。",
          howItWorks: [
            "篩選候選因子：從 24 個胚胎幹細胞高表達基因中鎖定最小充分組合。",
            "強制表達 OSKM：重開染色質開放狀態並關閉成體組織特異性基因。",
            "定向誘導分化：在培養液中加入訊號因子，導向心肌、視網膜或神經細胞。"
          ],
          clinicalApp: "已實際用於黃斑部病變視網膜移植、巴金森氏症多巴胺神經元細胞療法、心衰竭心肌片貼布，以及體外「器官晶片（Organoids）」新藥毒性測試。",
          impact: "徹底繞開胚胎幹細胞倫理爭議，與約翰·格登共獲 2012 年諾貝爾生理醫學獎。",
          keyTerms: [
            { term: "iPSC 誘導性多能幹細胞", def: "由成體細胞逆轉誘導而來、具無限增殖與三胚層分化潛能的幹細胞。" },
            { term: "再生醫學與類器官", def: "利用患者自體 iPSC 培育迷你器官以進行移植修復與個人化試藥。" }
          ]
        },
        eduEn: {
          summary: "Yamanaka proved just four transcription factors (Oct4, Sox2, Klf4, c-Myc) can reprogram mature somatic cells back into embryonic-like iPSCs.",
          howItWorks: [
            "Combinatorial Screen: Narrowed 24 embryonic candidates down to 4 essential factors.",
            "Chromatin Remodeling: OSKM erases somatic identity and activates pluripotency genes.",
            "Directed Differentiation: Lineage cues turn iPSCs into cardiomyocytes, neurons, or RPE."
          ],
          clinicalApp: "In clinical trials for macular degeneration retinal grafts, Parkinson's dopaminergic neuron replacement, cardiac patches, and patient-specific organoid drug screening.",
          impact: "Solved ethical barriers of embryonic stem cells; 2012 Nobel Prize.",
          keyTerms: [
            { term: "OSKM Factors", def: "Oct4, Sox2, Klf4, and c-Myc—the minimal cocktail for cellular reprogramming." },
            { term: "Organoids", def: "3D mini-organs grown from iPSCs to model disease and test personalized therapies." }
          ]
        }
      },
      {
        id: "berg",
        name: "保羅·伯格",
        enName: "Paul Berg",
        title: "重組 DNA 架橋者",
        enTitle: "Recombinant DNA Pioneer",
        discovery: "跨物種重組 DNA 技術與生技安全規範",
        enDiscovery: "Recombinant DNA & Asilomar Biosafety",
        year: 1972,
        discipline: "biotech",
        stageId: "berg_recombinant_lab",
        portrait: "assets/portraits/berg.jpg",
        sprite: "assets/sprites/berg.png",
        colors: { primary: "#65a30d", secondary: "#ecfccb", glow: "#84cc16" },
        stats: { hp: 1050, atk: 100, spd: 90, tech: 101 },
        moves: {
          light: {
            name: "EcoRI 黏性切擊",
            enName: "EcoRI Sticky-End Cut",
            mechanism: "限制酶精準辨識迴文序列，切出互補黏性單股突出端",
            enMechanism: "EcoRI cleaves palindromic DNA leaving complementary sticky overhangs.",
            vfx: "recombinant_splice",
            damage: 57, range: 114, startup: 6, active: 5, recovery: 9, meterGain: 9
          },
          heavy: {
            name: "DNA 連接酶封鎖",
            enName: "Ligase Phosphodiester Lock",
            mechanism: "T4 DNA 連接酶催化磷酸二酯鍵形成，無縫縫合外源基因",
            enMechanism: "T4 DNA ligase seals covalent phosphodiester bonds across chimeric DNA.",
            vfx: "recombinant_splice",
            damage: 110, range: 138, startup: 12, active: 6, recovery: 16, meterGain: 15
          },
          special: {
            name: "嵌合質體迴旋刃",
            enName: "Chimeric Plasmid Disc",
            mechanism: "搭載外源基因的環狀質體載體高速旋轉飛出",
            enMechanism: "Hurls a spinning circular chimeric plasmid vector.",
            vfx: "recombinant_splice",
            damage: 147, range: 265, startup: 13, active: 10, recovery: 18, meterGain: 20,
            isProjectile: true
          },
          special2: {
            name: "雙向折返重組環",
            enName: "Boomerang Plasmid Ring",
            gimmick: "plasmid_boomerang",
            mechanism: "擲出會中途折返的雙重質體環，去程與回程皆能造成切割傷害！",
            enMechanism: "Throws a returning recombinant plasmid ring hitting on both pass and return!",
            vfx: "recombinant_splice",
            damage: 90, range: 320, startup: 11, active: 10, recovery: 15, meterGain: 16
          },
          super: {
            name: "阿西洛馬·跨物種基因嵌合",
            enName: "Asilomar Protocol: Recombinant Fusion",
            mechanism: "剪接雙物種藍圖完成重組質體，展開全屏雙環嵌合安全力場爆發",
            enMechanism: "Interlocking dual-species plasmid rings erupt in a containment shockwave.",
            vfx: "recombinant_splice",
            damage: 295, range: 360, startup: 16, active: 20, recovery: 22, meterCost: 100
          }
        },
        rivals: {
          intro: "拼接不同物種的基因需要高超技術，更需要負責任的安全邊界。",
          win: "從人造胰島素到生技製藥，第一步始於首條重組 DNA 分子。"
        },
        enRivals: {
          intro: "Splicing genomes across species demands both precision and ethical rigor.",
          win: "Recombinant insulin and biologics all began with that first chimeric DNA."
        },
        edu: {
          summary: "保羅·伯格在 1972 年拼接出史上第一條人工重組 DNA，並發起阿西洛馬會議建立生物安全防護標準。",
          howItWorks: [
            "分子剪裁：限制內切酶在特定迴文序列處切開 DNA 露出黏性末端。",
            "退火配對：目標基因與質體載體依 A-T、C-G 鹼基互補配對。",
            "共價縫合：DNA 連接酶修補骨架，送入宿主細胞表現人類蛋白。"
          ],
          clinicalApp: "重組 DNA 直接催生了大腸桿菌大量合成『基因重組人類胰島素』、B 型肝炎重組蛋白疫苗、單株抗體藥物與血友病凝血因子，造福全球數億病患。",
          impact: "奠定全球生物製藥產業與現代合成生物學生物安全（BSL）分級規範。",
          keyTerms: [
            { term: "基因重組人類胰島素", def: "人類最早獲批上市的重組 DNA 生物製劑（Humulin），免除動物過敏。" },
            { term: "阿西洛馬共識", def: "確立高風險實驗須有實體圍堵與生物安全自限的科學倫理典範。" }
          ]
        },
        eduEn: {
          summary: "In 1972 Berg stitched DNA from two distinct organisms into the first recombinant molecule and convened the Asilomar biosafety summit.",
          howItWorks: [
            "Restriction Cutting: Endonucleases cleave palindromic DNA into sticky ends.",
            "Complementary Annealing: Foreign genes hybridize into plasmid vectors.",
            "Covalent Ligation: DNA ligase seals the backbone for microbial protein production."
          ],
          clinicalApp: "Directly enabled recombinant human insulin (Humulin), recombinant Hepatitis B vaccines, monoclonal antibodies, and clotting factors for hemophilia.",
          impact: "Launched the modern biopharma industry and global BSL containment standards.",
          keyTerms: [
            { term: "Recombinant Insulin", def: "First FDA-approved biotech drug produced via engineered bacteria." },
            { term: "Asilomar Guidelines", def: "Foundational biosafety framework governing genetic engineering." }
          ]
        }
      },
      {
        id: "doudna",
        name: "珍妮佛·道納",
        enName: "Jennifer Doudna",
        title: "基因魔剪掌門",
        enTitle: "CRISPR-Cas9 Pioneer",
        discovery: "可程式化 CRISPR-Cas9 基因編輯系統",
        enDiscovery: "Programmable CRISPR-Cas9 Genome Editing",
        year: 2012,
        discipline: "synbio",
        stageId: "doudna_crispr_lab",
        portrait: "assets/portraits/doudna.jpg",
        sprite: "assets/sprites/doudna.png",
        colors: { primary: "#db2777", secondary: "#fce7f3", glow: "#ec4899" },
        stats: { hp: 995, atk: 108, spd: 106, tech: 106 },
        moves: {
          light: {
            name: "PAM 序列掃描",
            enName: "PAM Scanner Strike",
            mechanism: "Cas9 快速巡檢 DNA 上的 5'-NGG-3' 前間區序列鄰近基序",
            enMechanism: "Cas9 scans duplex DNA for 5'-NGG-3' PAM recognition motifs.",
            vfx: "crispr_slash",
            damage: 57, range: 116, startup: 5, active: 5, recovery: 8, meterGain: 9
          },
          heavy: {
            name: "sgRNA 導引雙鏈斬",
            enName: "sgRNA Double-Strand Cleave",
            mechanism: "單導向 RNA 精準配對 20 nt 靶位，HNH 與 RuvC 雙域同步切斷雙股",
            enMechanism: "20-nt sgRNA pairing triggers HNH + RuvC double-strand cleavage.",
            vfx: "crispr_slash",
            damage: 112, range: 145, startup: 11, active: 6, recovery: 15, meterGain: 15
          },
          special: {
            name: "基因編輯突刺",
            enName: "Cas9 Precision Slash",
            mechanism: "切換一條導向序列即可瞬間改寫攻擊靶點，完成定點切割",
            enMechanism: "Reprogram a 20-nt guide to dash and cleave any genomic target.",
            vfx: "crispr_slash",
            damage: 152, range: 270, startup: 11, active: 10, recovery: 16, meterGain: 21,
            dashDistance: 120
          },
          special2: {
            name: "NGG 標靶瞬鎖斬",
            enName: "PAM Lock-On Cleave",
            gimmick: "pam_cleave",
            mechanism: "以 5'-NGG-3' 瞄準框瞬間鎖定對手並閃現進行破防雙股切割！",
            enMechanism: "Locks a 5'-NGG-3' target reticle onto the foe and blinks into a guard-breaking cleave!",
            vfx: "crispr_slash",
            damage: 126, range: 460, startup: 11, active: 8, recovery: 15, meterGain: 16
          },
          super: {
            name: "CRISPR-Cas9·生命密碼重寫",
            enName: "CRISPR-Cas9: Precision Rewrite",
            mechanism: "啟動 HDR 同源重組修復模板，全屏交叉分子魔剪瞬間改寫生命密碼",
            enMechanism: "Full-screen Cas9 cleavage and HDR template rewrite slices across the arena.",
            vfx: "crispr_slash",
            damage: 310, range: 380, startup: 14, active: 21, recovery: 22, meterCost: 100
          }
        },
        rivals: {
          intro: "給我 20 個核苷酸的導向序列，全基因組任何角落我都切得準！",
          win: "當編輯基因變得像改寫文字一樣精確，醫學的邊界將被徹底改寫。"
        },
        enRivals: {
          intro: "Give me a 20-nucleotide guide RNA and I can edit any locus on demand!",
          win: "Rewriting DNA like text transforms incurable genetic diseases into history."
        },
        edu: {
          summary: "道納與夏龐蒂埃將細菌防禦病毒的 CRISPR-Cas9 改造成單導向 RNA（sgRNA）可程式化分子剪刀，徹底革新基因編輯。",
          howItWorks: [
            "鎖定 PAM：Cas9 辨識靶點旁 5'-NGG-3' 序列並解旋雙股 DNA。",
            "鹼基配對：sgRNA 與 20 nt 目標互補確認後啟動 HNH/RuvC 核酸酶域。",
            "切割修復：產生雙股斷裂後由 NHEJ（敲除）或 HDR / 鹼基編輯完成修復。"
          ],
          clinicalApp: "全球首款 CRISPR 基因編輯療法 Casgevy 已正式獲批治療鐮刀型貧血與 β-地中海貧血；新一代鹼基編輯（Base Editing）與引導編輯（Prime Editing）也正用於治療高膽固醇血症與 T 細胞白血病。",
          impact: "醫學、農業抗病育種與合成生物學基因迴路工程的跨時代工具，獲 2020 年諾貝爾化學獎。",
          keyTerms: [
            { term: "sgRNA (單導向 RNA)", def: "融合天然 crRNA 與 tracrRNA 的導引分子，決定基因編輯靶點。" },
            { term: "Casgevy 臨床療法", def: "首個獲 FDA/EMA 核准的 CRISPR 遺傳血液病基因治療藥物。" }
          ]
        },
        eduEn: {
          summary: "Doudna and Charpentier reprogrammed bacterial CRISPR-Cas9 into a single-guide RNA molecular scalpel for precision genome engineering.",
          howItWorks: [
            "PAM Scan: Cas9 locates 5'-NGG-3' and unwinds adjacent duplex DNA.",
            "R-Loop Pairing: 20-nt sgRNA verifies match before activating HNH & RuvC domains.",
            "Edit & Repair: Cellular NHEJ knocks out genes; HDR or Prime Editing writes new code."
          ],
          clinicalApp: "Delivered Casgevy—the world's first approved CRISPR therapy for sickle-cell disease and beta-thalassemia—and drives next-gen base editing for inherited cardiovascular and leukemia care.",
          impact: "2020 Nobel Prize in Chemistry; core engine of modern synthetic biology.",
          keyTerms: [
            { term: "sgRNA", def: "Engineered single-guide RNA directing Cas9 to any 20-nt target." },
            { term: "Prime / Base Editing", def: "Next-gen CRISPR tools rewriting single bases without double-strand breaks." }
          ]
        }
      },
      {
        id: "arnold",
        name: "法蘭西絲·阿諾德",
        enName: "Frances Arnold",
        title: "酵素演化架構師",
        enTitle: "Directed Evolution Pioneer",
        discovery: "酵素定向演化技術",
        enDiscovery: "Directed Evolution of Enzymes",
        year: 1993,
        discipline: "synbio",
        stageId: "arnold_evo_lab",
        portrait: "assets/portraits/arnold.jpg",
        sprite: "assets/sprites/arnold.png",
        colors: { primary: "#d97706", secondary: "#fef3c7", glow: "#eab308" },
        stats: { hp: 1015, atk: 103, spd: 99, tech: 105 },
        moves: {
          light: {
            name: "隨機突變打擊",
            enName: "Error-Prone Strike",
            mechanism: "利用易錯 PCR 在酵素活性位點周圍製造多樣化點突變文庫",
            enMechanism: "Error-prone PCR introduces beneficial point mutations near active sites.",
            vfx: "directed_evo",
            damage: 56, range: 112, startup: 5, active: 5, recovery: 8, meterGain: 9
          },
          heavy: {
            name: "高通量篩選壓",
            enName: "High-Throughput Selection",
            mechanism: "從數千個突變株中淘汰低效個體，保留催化活性飆升的冠軍",
            enMechanism: "Screens thousands of variants in 96-well plates to isolate peak catalysts.",
            vfx: "directed_evo",
            damage: 108, range: 138, startup: 11, active: 6, recovery: 15, meterGain: 15
          },
          special: {
            name: "催化躍遷脈衝",
            enName: "Catalytic Fitness Leap",
            mechanism: "每代累積有益突變攀升適應度高峰，突破有機溶劑高溫極限",
            enMechanism: "Climbs the evolutionary fitness peak via iterative catalytic pulses.",
            vfx: "directed_evo",
            damage: 149, range: 260, startup: 12, active: 10, recovery: 17, meterGain: 20,
            isProjectile: true
          },
          special2: {
            name: "酵素適應度進化",
            enName: "Iterative Enzyme Boost",
            gimmick: "directed_mutate",
            mechanism: "進行一輪定向演化篩選：自身攻擊力與移動速度提升 +18% (6 秒)！",
            enMechanism: "Evolves a hyper-efficient enzyme: +18% ATK & Speed buff for 6s!",
            vfx: "directed_evo",
            damage: 80, range: 165, startup: 10, active: 8, recovery: 14, meterGain: 15
          },
          super: {
            name: "定向演化·超自然催化風暴",
            enName: "Directed Evolution: Apex Catalyst",
            mechanism: "在試管中濃縮百萬年天擇，誕生能催化全新矽-碳鍵的人工酵素浪潮",
            enMechanism: "Fitness-peak golden wave catalyzes abiotic carbon-silicon reactions across the stage.",
            vfx: "directed_evo",
            damage: 300, range: 360, startup: 15, active: 20, recovery: 22, meterCost: 100
          }
        },
        rivals: {
          intro: "自然界已經花了四十億年測試蛋白質——我只是把演化加速到幾週內完成。",
          win: "把有益的突變留下來，再跑下一輪，這就是生命最強大的演算法。"
        },
        enRivals: {
          intro: "Nature spent 4 billion years testing proteins—I compress it into weeks.",
          win: "Keep the beneficial mutations, iterate again: evolution is the ultimate algorithm."
        },
        edu: {
          summary: "阿諾德將達爾文的「突變＋選擇」帶入試管，在無須從零推算蛋白質摺疊下演化出能在高溫或非自然反應運作的新型酵素。",
          howItWorks: [
            "製造多樣性：以易錯 PCR 或基因洗牌建立龐大突變文庫。",
            "高通量篩選：在目標工業或醫療反應條件下選出活性最高的變體。",
            "迭代攀峰：以冠軍變體為親本重複多輪突變，催化效率提升數百倍。"
          ],
          clinicalApp: "製藥業廣泛運用定向演化酵素取代昂貴有毒的重金屬催化劑來合成抗糖尿病藥物西格列汀（Sitagliptin）、抗病毒藥物莫納皮拉韋（Molnupiravir）及高效治療性抗體。",
          impact: "推動綠色化學製藥與合成生物學代謝途徑設計，獲 2018 年諾貝爾化學獎。",
          keyTerms: [
            { term: "適應度景觀 (Fitness Landscape)", def: "蛋白質序列對應催化活性的高維山峰模型。" },
            { term: "綠色生物催化製藥", def: "以演化酵素取代重金屬與有機溶劑進行高立體選擇性藥物合成。" }
          ]
        },
        eduEn: {
          summary: "Arnold brought Darwinian mutation and selection into test tubes, evolving enzymes that catalyze high-temperature and even non-natural reactions.",
          howItWorks: [
            "Mutagenesis: Generate diverse variant libraries via error-prone PCR or DNA shuffling.",
            "Selection: Screen thousands of clones under target industrial or solvent pressures.",
            "Iteration: Breed the top mutant across cycles until catalytic efficiency surges."
          ],
          clinicalApp: "Used industrially to replace toxic heavy-metal catalysts in synthesizing diabetes drugs (sitagliptin), antivirals (molnupiravir), and high-affinity therapeutic antibodies.",
          impact: "Transformed green pharmaceutical synthesis and metabolic engineering; 2018 Nobel Prize.",
          keyTerms: [
            { term: "Fitness Landscape", def: "Topography mapping sequence variants to enzymatic performance." },
            { term: "Biocatalytic Drug Synthesis", def: "Using evolved enzymes for clean, stereoselective pharmaceutical manufacturing." }
          ]
        }
      },
      {
        id: "venter",
        name: "克雷格·文特爾",
        enName: "J. Craig Venter",
        title: "人造生命締造者",
        enTitle: "Synthetic Cell Architect",
        discovery: "霰彈槍全基因組定序與 Synthia 合成細菌",
        enDiscovery: "Shotgun Genomics & Synthetic Cell Synthia",
        year: 2010,
        discipline: "synbio",
        stageId: "venter_synthia_lab",
        portrait: "assets/portraits/venter.jpg",
        sprite: "assets/sprites/venter.png",
        colors: { primary: "#0d9488", secondary: "#ccfbf1", glow: "#14b8a6" },
        stats: { hp: 1045, atk: 105, spd: 96, tech: 104 },
        moves: {
          light: {
            name: "霰彈槍片段擊",
            enName: "Shotgun Fragment Jab",
            mechanism: "將龐大基因組隨機打碎為數百萬段並高速並行定序",
            enMechanism: "Randomly shears genomes for high-speed parallel shotgun assembly.",
            vfx: "syn_genome",
            damage: 58, range: 114, startup: 6, active: 5, recovery: 9, meterGain: 9
          },
          heavy: {
            name: "吉布森組裝轟擊",
            enName: "Gibson Assembly Slam",
            mechanism: "單管等溫將上百段重疊 DNA 片段精準拼接成百萬鹼基大環",
            enMechanism: "Isothermal Gibson assembly seamlessly joins overlapping DNA cassettes.",
            vfx: "syn_genome",
            damage: 112, range: 140, startup: 12, active: 6, recovery: 16, meterGain: 15
          },
          special: {
            name: "數位 DNA 寫入波",
            enName: "Digital-to-Biology Pulse",
            mechanism: "將電腦硬碟上的數位序列直接化學合成為具生物活性的染色體",
            enMechanism: "Converts digital ATCG code into biologically active DNA pulses.",
            vfx: "syn_genome",
            damage: 150, range: 270, startup: 13, active: 10, recovery: 18, meterGain: 20,
            isProjectile: true
          },
          special2: {
            name: "人造細胞無人機",
            enName: "Synthia Bio-Drone",
            gimmick: "synthia_drone",
            mechanism: "釋放一顆開機運作的 JCVI-syn 合成細胞無人機，自動朝對手發射 3 發生物脈衝！",
            enMechanism: "Deploys an autonomous synthetic cell drone that fires 3 timed bio-pulses!",
            vfx: "syn_genome",
            damage: 60, range: 200, startup: 11, active: 6, recovery: 14, meterGain: 14
          },
          super: {
            name: "Synthia JCVI-syn1.0·合成生命啟動",
            enName: "Synthia: Boot Up Synthetic Cell",
            mechanism: "全化學合成染色體植入細胞並啟動，全場 ATCG 數位基因雨與合成細胞核爆發",
            enMechanism: "ATCG code rain boots a full-screen synthetic chromosome hologram shockwave.",
            vfx: "syn_genome",
            damage: 305, range: 370, startup: 15, active: 21, recovery: 23, meterCost: 100
          }
        },
        rivals: {
          intro: "過去我們只能閱讀 DNA；今天，我們要從電腦開始直接『寫出』一個細胞！",
          win: "它的雙親是一台電腦與幾瓶化學試劑——合成生物學的新紀元已經開機。"
        },
        enRivals: {
          intro: "First we read DNA; now we boot a living cell straight from a computer file!",
          win: "Its parent is a computer—the synthetic genomics era has booted up."
        },
        edu: {
          summary: "文特爾先以全基因組霰彈槍法加速人類基因組定序，再帶領團隊創造出全球首個由化學合成基因組驅動並自我複製的細胞 Synthia。",
          howItWorks: [
            "數位寫入：在電腦設計並加入水線浮水印序列，分段化學合成寡核苷酸。",
            "多層組裝：利用吉布森組裝法與酵母菌重組拼出超過 100 萬 bp 完整基因組。",
            "基因組移植：植入空殼受體細菌並「開機」，使細胞依人工基因組複製。"
          ],
          clinicalApp: "此套「數位轉生物（Digital-to-Biological）」合成管線大幅加速了疫苗候選株（如流感、SARS-CoV-2 合成抗原）與最小細胞活體藥物工廠（Synbio Living Therapeutics）的開發。",
          impact: "後續 JCVI-syn3.0 更定義出維持獨立生命所需的最小基因組（473 個基因）。",
          keyTerms: [
            { term: "最小基因組 (JCVI-syn3.0)", def: "僅保留 473 個必要基因即可存活複製的極簡人造細胞底盤。" },
            { term: "吉布森組裝 (Gibson Assembly)", def: "合成生物學最常用的等溫無痕多片段 DNA 拼接技術。" }
          ]
        },
        eduEn: {
          summary: "Venter accelerated human genome sequencing via shotgun assembly and built Synthia (JCVI-syn1.0), the first self-replicating cell booted from synthetic DNA.",
          howItWorks: [
            "Digital Design: Encode sequences with watermarks and synthesize 1-kb DNA cassettes.",
            "Hierarchical Assembly: Stitch cassettes in yeast and via isothermal Gibson Assembly.",
            "Genome Transplantation: Boot the 1.08-Mb synthetic chromosome inside a recipient cell."
          ],
          clinicalApp: "Digital-to-biological pipelines speed up synthetic vaccine seed generation and engineered minimal-cell chassis (JCVI-syn3.0) for smart living therapeutics.",
          impact: "Proved cellular software can be written from scratch and minimized to 473 genes.",
          keyTerms: [
            { term: "Minimal Genome", def: "The 473-gene core instruction set required for autonomous cellular life." },
            { term: "Gibson Assembly", def: "Single-tube isothermal method joining multiple overlapping DNA fragments." }
          ]
        }
      }
    ],

    synergies: [
      {
        id: "syn_modern_engineering",
        name: "現代基因工程流水線",
        enName: "Modern Bioengineering Pipeline",
        members: ["mullis", "doudna", "tsien"],
        bonusLabel: "團隊 ATP 充能 +25%",
        enBonusLabel: "Team ATP Gain +25%",
        desc: "PCR 擴增目標片段 → CRISPR-Cas9 精準編輯 → GFP 螢光驗證表現，完整涵蓋現代分子生物學核心實驗流。",
        enDesc: "PCR amplification → CRISPR-Cas9 precision editing → GFP fluorescence validation."
      },
      {
        id: "syn_central_dogma",
        name: "資訊流解碼鏈 (DNA → 序列 → mRNA)",
        enName: "Central Dogma Decoder Chain",
        members: ["franklin", "sanger", "kariko"],
        bonusLabel: "團隊防禦減傷 +12%",
        enBonusLabel: "Team Damage Taken -12%",
        desc: "從 X 光雙螺旋結構解析，到讀取 A/T/C/G 序列，再到工程化 mRNA 藥物設計，貫穿生命中心法則。",
        enDesc: "X-ray helix structure → Sanger base readout → pseudouridine mRNA therapeutics."
      },
      {
        id: "syn_creation_lab",
        name: "人造生命創世紀鏈",
        enName: "Synthetic Life Foundry Chain",
        members: ["berg", "venter", "arnold"],
        bonusLabel: "全隊奧義傷害 +12%",
        enBonusLabel: "Team MAX Super DMG +12%",
        desc: "重組 DNA 開端 → 合成整個細菌基因組 → 定向演化出超自然酵素，實現從讀寫到設計生命。",
        enDesc: "Recombinant DNA → synthetic cell boot-up → directed evolution catalysts."
      },
      {
        id: "syn_genetics_pioneers",
        name: "遺傳密碼先驅陣線",
        enName: "Genetics Pioneers Vanguard",
        members: ["mendel", "franklin", "mcclintock"],
        bonusLabel: "團隊基礎攻擊力 +10%",
        enBonusLabel: "Team Base ATK +10%",
        desc: "從豌豆定律、DNA 結構到動態跳躍基因，奠定人類對遺傳物質本質的三次關鍵躍遷。",
        enDesc: "Mendelian ratios, Photo 51 DNA structure, and jumping transposon regulation."
      }
    ]
  };

  if (global.BioRegistry) {
    global.BioRegistry.registerPack(PACK_BIO_B01);
  }
})(typeof window !== "undefined" ? window : globalThis);
