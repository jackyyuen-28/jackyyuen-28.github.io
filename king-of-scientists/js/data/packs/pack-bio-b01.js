(function (global) {
  "use strict";

  const PACK_BIO_B01 = {
    packId: "bio-b01",
    version: "1.0.0",
    stages: [
      {
        id: "mendel_greenhouse",
        name: "布爾諾修道院豌豆溫室",
        enName: "Brno Abbey Pea Greenhouse",
        year: 1866,
        discipline: "genetics",
        bg: "assets/stages/mendel_greenhouse.jpg",
        palette: { skyTop: "#0e221b", skyBot: "#1c4a35", floor: "#13291f", accent: "#6be585" },
        motifs: ["glasshouse", "pea_vines", "punnett_grid"],
        desc: "孟德爾在此進行近三萬株豌豆雜交實驗，歸納出遺傳分離律與獨立分配律。"
      },
      {
        id: "franklin_xray",
        name: "國王學院 X 光繞射暗房",
        enName: "King's College X-Ray Lab",
        year: 1952,
        discipline: "genetics",
        bg: "assets/stages/franklin_xray.jpg",
        palette: { skyTop: "#071324", skyBot: "#102d4f", floor: "#0a1728", accent: "#00d4ff" },
        motifs: ["xray_cross", "helix_shadow", "camera_bench"],
        desc: "著名的第 51 號照片在此拍攝，經典的 X 型繞射圖樣直接揭示 DNA 的雙螺旋幾何。"
      },
      {
        id: "mcclintock_maize",
        name: "冷泉港玉米遺傳實驗田",
        enName: "Cold Spring Harbor Maize Field",
        year: 1950,
        discipline: "genetics",
        bg: "assets/stages/mcclintock_maize.jpg",
        palette: { skyTop: "#1c150c", skyBot: "#3e2e16", floor: "#1c160e", accent: "#ffd166" },
        motifs: ["maize_stalks", "chromosome_band", "microscope"],
        desc: "麥克林托克透過玉米籽粒斑點，證明基因並非固定不動，而是可在染色體間「跳躍」。"
      },
      {
        id: "tsien_gfp_lab",
        name: "聖地牙哥螢光蛋白暗室",
        enName: "UCSD Bioluminescence Optical Lab",
        year: 1994,
        discipline: "biochem",
        bg: "assets/stages/tsien_gfp_lab.jpg",
        palette: { skyTop: "#041614", skyBot: "#083830", floor: "#061918", accent: "#00f5a0" },
        motifs: ["laser_optics", "glowing_flasks", "beta_barrel"],
        desc: "錢永鍵改造水母 GFP 並開發出藍、青、黃螢光變體，讓活細胞內部過程如霓虹般可視化。"
      },
      {
        id: "sanger_gel_lab",
        name: "劍橋電泳定序實驗室",
        enName: "Cambridge Sequencing Gel Lab",
        year: 1977,
        discipline: "biochem",
        bg: "assets/stages/sanger_gel_lab.jpg",
        palette: { skyTop: "#081621", skyBot: "#123447", floor: "#0b1a24", accent: "#4cc9f0" },
        motifs: ["gel_lanes", "uv_lightbox", "pipettes"],
        desc: "桑格提出雙去氧鏈終止法，在電泳膠片上逐一讀出 A、T、C、G 的精確排列順序。"
      },
      {
        id: "kariko_mrna_lab",
        name: "核糖核酸與奈米微脂體平台",
        enName: "mRNA & LNP Formulation Suite",
        year: 2005,
        discipline: "biochem",
        bg: "assets/stages/kariko_mrna_lab.jpg",
        palette: { skyTop: "#140b24", skyBot: "#2a164a", floor: "#120c21", accent: "#c77dff" },
        motifs: ["lipid_spheres", "ribosome_arc", "clean_hood"],
        desc: "考里科發現以假尿苷替換尿苷可避免免疫警報，為 mRNA 疫苗與核酸藥物奠基。"
      },
      {
        id: "mullis_pcr_lab",
        name: "熱循環 PCR 分子擴增艙",
        enName: "Thermal Cycler PCR Bay",
        year: 1983,
        discipline: "biotech",
        bg: "assets/stages/mullis_pcr_lab.jpg",
        palette: { skyTop: "#1d0c08", skyBot: "#451a11", floor: "#190e0b", accent: "#ff7b00" },
        motifs: ["thermal_blocks", "thermus_vents", "amp_curve"],
        desc: "95°C 變性、55°C 黏合、72°C 延伸——PCR 讓微量 DNA 在數小時內指數級放大上億倍。"
      },
      {
        id: "yamanaka_stem_lab",
        name: "京都 iPSC 多能幹細胞無塵室",
        enName: "Kyoto iPSC Reprogramming Cleanroom",
        year: 2006,
        discipline: "biotech",
        bg: "assets/stages/yamanaka_stem_lab.jpg",
        palette: { skyTop: "#081826", skyBot: "#0e374d", floor: "#081722", accent: "#38bdf8" },
        motifs: ["petri_colonies", "biosafety_cabinet", "four_factors"],
        desc: "山中伸彌僅導入四個轉錄因子，便成功將成熟體細胞時光倒流為誘導性多能幹細胞。"
      },
      {
        id: "berg_recombinant_lab",
        name: "史丹佛重組 DNA 分子工作站",
        enName: "Stanford Recombinant DNA Bench",
        year: 1972,
        discipline: "biotech",
        bg: "assets/stages/berg_recombinant_lab.jpg",
        palette: { skyTop: "#101a0d", skyBot: "#233a1d", floor: "#0e170d", accent: "#aacc00" },
        motifs: ["plasmid_rings", "centrifuge", "restriction_map"],
        desc: "保羅·伯格首度拼接不同物種的 DNA，並召開阿西洛馬會議確立生技安全倫理規範。"
      },
      {
        id: "doudna_crispr_lab",
        name: "柏克萊 CRISPR 基因編輯核心室",
        enName: "Berkeley CRISPR-Cas9 Core Lab",
        year: 2012,
        discipline: "synbio",
        bg: "assets/stages/doudna_crispr_lab.jpg",
        palette: { skyTop: "#1c0919", skyBot: "#3f1236", floor: "#160917", accent: "#ff3b9a" },
        motifs: ["cas9_holo", "guide_rna", "pam_scanner"],
        desc: "道納團隊將細菌免疫系統改造成可程式化的分子剪刀，能精準定位並編輯任何基因位點。"
      },
      {
        id: "arnold_evo_lab",
        name: "加州理工定向演化高通量室",
        enName: "Caltech Directed Evolution Foundry",
        year: 1993,
        discipline: "synbio",
        bg: "assets/stages/arnold_evo_lab.jpg",
        palette: { skyTop: "#1c1306", skyBot: "#422c0c", floor: "#171108", accent: "#ffb703" },
        motifs: ["enzyme_folds", "microplates", "fitness_peaks"],
        desc: "阿諾德在試管中模擬達爾文天擇，經多輪突變與篩選，演化出自然界不存在的高效酵素。"
      },
      {
        id: "venter_synthia_lab",
        name: "全自動合成基因組生物工廠",
        enName: "Synthetic Genome Biofoundry",
        year: 2010,
        discipline: "synbio",
        bg: "assets/stages/venter_synthia_lab.jpg",
        palette: { skyTop: "#061422", skyBot: "#122f4a", floor: "#06111c", accent: "#00f5d4" },
        motifs: ["bioreactor", "digital_dna", "synthia_cell"],
        desc: "文特爾團隊以化學合成出完整細菌基因組並移植入受體細胞，誕生首個由人造基因組驅動的細胞。"
      }
    ],

    fighters: [
      {
        id: "mendel",
        name: "孟德爾",
        enName: "Gregor Mendel",
        title: "現代遺傳學之父",
        discovery: "遺傳分離律與獨立分配律",
        year: 1866,
        discipline: "genetics",
        stageId: "mendel_greenhouse",
        portrait: "assets/portraits/mendel.jpg",
        sprite: "assets/sprites/mendel.png",
        colors: { primary: "#52b788", secondary: "#d8f3dc", glow: "#00f5a0" },
        stats: { hp: 1040, atk: 96, spd: 88, tech: 94 },
        moves: {
          light: {
            name: "花藥點授",
            enName: "Cross-Pollination Tap",
            mechanism: "人工移除雄蕊並精準異花授粉，控制親代雜交來源",
            vfx: "pea_punnett",
            damage: 58,
            range: 112,
            startup: 6,
            active: 5,
            recovery: 9,
            meterGain: 9
          },
          heavy: {
            name: "顯性壓制",
            enName: "Dominant Allele Smash",
            mechanism: "F1 子代全數表現顯性性狀，掩蓋隱性等位基因",
            vfx: "pea_punnett",
            damage: 108,
            range: 134,
            startup: 12,
            active: 6,
            recovery: 16,
            meterGain: 15
          },
          special: {
            name: "3:1 莢果連彈",
            enName: "Segregation Volley",
            mechanism: "配子形成時等位基因彼此分離，F2 呈現 3:1 顯隱比例",
            vfx: "pea_punnett",
            damage: 146,
            range: 260,
            startup: 13,
            active: 10,
            recovery: 18,
            meterGain: 20,
            isProjectile: true
          },
          super: {
            name: "龐氏矩陣·獨立分配領域",
            enName: "Punnett Square: Independent Assortment",
            mechanism: "兩對非連鎖基因獨立分配，產生 9:3:3:1 多維表型組合衝擊",
            vfx: "pea_punnett",
            damage: 285,
            range: 340,
            startup: 16,
            active: 18,
            recovery: 24,
            meterCost: 100
          }
        },
        rivals: {
          intro: "八年兩萬八千株豌豆，從不說謊的是數學比例！",
          win: "隱性只是暫時退居幕後，總會在下一個世代重現。"
        },
        edu: {
          summary: "孟德爾透過豌豆七組對比鮮明的性狀進行定量雜交統計，推翻了當時主流的「融合遺傳」假說，證明遺傳是由離散的「遺傳因子」（即今日的基因）所決定。",
          howItWorks: [
            "純系選育：先確認親代自交多代性狀穩定，建立純合顯性（AA）與純合隱性（aa）。",
            "分離律：形成配子時成對等位基因彼此分離，各自進入不同配子，F2 出現 3:1 比例。",
            "獨立分配律：位於不同染色體上的基因互不干擾，自由組合成 9:3:3:1 後代分佈。"
          ],
          impact: "奠定古典遺傳學基石，後來的基因定位、育種工程與遺傳疾病風險推算皆源於此。",
          keyTerms: [
            { term: "等位基因 (Allele)", def: "同一基因座上的不同版本，如決定高莖或矮莖的 T 與 t。" },
            { term: "表現型 vs 基因型", def: "外在可觀察的性狀特徵與內在真正的等位基因組合。" }
          ]
        }
      },
      {
        id: "franklin",
        name: "羅莎琳·富蘭克林",
        enName: "Rosalind Franklin",
        title: "雙螺旋光學先驅",
        discovery: "Photo 51 X 光繞射與 DNA 雙螺旋結構關鍵證據",
        year: 1952,
        discipline: "genetics",
        stageId: "franklin_xray",
        portrait: "assets/portraits/franklin.jpg",
        sprite: "assets/sprites/franklin.png",
        colors: { primary: "#00d4ff", secondary: "#b8f2ff", glow: "#00d4ff" },
        stats: { hp: 990, atk: 102, spd: 104, tech: 105 },
        moves: {
          light: {
            name: "精密準直擊",
            enName: "Collimated Beam Jab",
            mechanism: "以細微 X 光束準直對準濕潤的 B 型 DNA 纖維",
            vfx: "dna_xray",
            damage: 56,
            range: 115,
            startup: 5,
            active: 5,
            recovery: 8,
            meterGain: 9
          },
          heavy: {
            name: "3.4Å 螺距重斬",
            enName: "3.4 Angstrom Helix Sweep",
            mechanism: "量測繞射層線間距，精準鎖定鹼基堆疊 3.4 埃與螺距 34 埃",
            vfx: "dna_xray",
            damage: 106,
            range: 142,
            startup: 11,
            active: 6,
            recovery: 15,
            meterGain: 15
          },
          special: {
            name: "X 型交叉繞射波",
            enName: "X-Pattern Diffraction Wave",
            mechanism: "X 光穿透螺旋結構產生標誌性交叉干涉圖樣貫穿敵陣",
            vfx: "dna_xray",
            damage: 148,
            range: 270,
            startup: 12,
            active: 10,
            recovery: 17,
            meterGain: 20,
            isProjectile: true
          },
          super: {
            name: "第 51 號照片·雙螺旋真相",
            enName: "Photo 51: Double Helix Revelation",
            mechanism: "62 小時曝光凝結出 B-DNA 雙螺旋結構，磷酸骨架朝外鎖定真理",
            vfx: "dna_xray",
            damage: 295,
            range: 360,
            startup: 15,
            active: 18,
            recovery: 22,
            meterCost: 100
          }
        },
        rivals: {
          intro: "別用猜的——把數據放進 X 光室，結構自己會說話。",
          win: "雙螺旋的每一個螺距，都寫在底片的幾何交叉裡。"
        },
        edu: {
          summary: "富蘭克林擅長 X 光晶體繞射與精微濕度控制，成功區分出 A 型與 B 型 DNA，並拍下關鍵的「第 51 號照片」，為人類解開遺傳物質的三維結構提供鐵證。",
          howItWorks: [
            "控制濕度：精準調控樣品腔濕度，獲得高水合度的 B 型 DNA 纖維。",
            "X 型圖樣：繞射底片中央呈現清晰「X」形，數學上直接對應螺旋對稱結構。",
            "磷酸骨架朝外：推導出親水性磷酸骨架位於外側，疏水性鹼基堆疊於內側。"
          ],
          impact: "沒有第 51 號照片與她精確的參數測算，DNA 雙螺旋模型與後續分子生物學革命無從誕生。",
          keyTerms: [
            { term: "X 光纖維繞射", def: "利用 X 光散射干涉反推生物巨分子的空間週期與半徑。" },
            { term: "B 型 DNA", def: "細胞生理環境中最主要的右手雙螺旋構形，每圈約 10 個鹼基對。" }
          ]
        }
      },
      {
        id: "mcclintock",
        name: "麥克林托克",
        enName: "Barbara McClintock",
        title: "跳躍基因先知",
        discovery: "轉位子（跳躍基因）與基因調控動態性",
        year: 1950,
        discipline: "genetics",
        stageId: "mcclintock_maize",
        portrait: "assets/portraits/mcclintock.jpg",
        sprite: "assets/sprites/mcclintock.png",
        colors: { primary: "#ffd166", secondary: "#fff3b0", glow: "#ffb703" },
        stats: { hp: 980, atk: 100, spd: 108, tech: 102 },
        moves: {
          light: {
            name: "染色體斷點刺",
            enName: "Chromosome Break Poke",
            mechanism: "追蹤 Ds 解離因子在染色體短臂引發的精確斷裂點",
            vfx: "transposon_jump",
            damage: 55,
            range: 110,
            startup: 5,
            active: 5,
            recovery: 8,
            meterGain: 9
          },
          heavy: {
            name: "Ac/Ds 雙因子重擊",
            enName: "Ac/Ds Activator Strike",
            mechanism: "激活因子 Ac 驅動 Ds 跳脫原位，瞬間改變鄰近基因表現",
            vfx: "transposon_jump",
            damage: 104,
            range: 138,
            startup: 11,
            active: 6,
            recovery: 15,
            meterGain: 15
          },
          special: {
            name: "轉位子瞬移突襲",
            enName: "Transposon Jump Blitz",
            mechanism: "基因片段剪下並插入遠端位點，造成突發性染色體躍遷",
            vfx: "transposon_jump",
            damage: 145,
            range: 250,
            startup: 11,
            active: 11,
            recovery: 16,
            meterGain: 20,
            dashDistance: 140
          },
          super: {
            name: "千變玉米·基因組重排風暴",
            enName: "Jumping Genes: Genome Mosaic",
            mechanism: "全基因組轉位子同步重編程，綻放出絢爛斑駁的表觀遺傳圖譜",
            vfx: "transposon_jump",
            damage: 290,
            range: 340,
            startup: 15,
            active: 18,
            recovery: 22,
            meterCost: 100
          }
        },
        rivals: {
          intro: "你們以為基因組像鐵軌一樣死板？它其實一直在跳動！",
          win: "玉米粒上的每一塊斑點，都是基因組寫給未來的筆記。"
        },
        edu: {
          summary: "麥克林托克以顯微鏡觀察玉米染色體與籽粒花色變化，獨力發現了會在基因組中移動位置並開關其他基因的「轉位子（Transposons）」。",
          howItWorks: [
            "雙因子系統：自主型元件 Ac 提供轉位酶，驅動非自主型元件 Ds 移動。",
            "插入調控：轉位子插入色素基因時使其失活（無色）；再次跳離時恢復表現（色斑）。",
            "壓力回應：細胞遭遇環境壓力或斷裂時，轉位子會加速重組基因組。"
          ],
          impact: "人類基因組有超過 45% 由轉位子相關序列組成，她比時代早了三十年預見動態基因組與基因調控。",
          keyTerms: [
            { term: "轉位子 (Transposon)", def: "可在基因組不同位置間移動或複製的 DNA 序列。" },
            { term: "Ac/Ds 系統", def: "玉米中最經典的激活子／解離子轉位調控模型。" }
          ]
        }
      },
      {
        id: "tsien",
        name: "錢永鍵",
        enName: "Roger Y. Tsien",
        title: "生命之光工程師",
        discovery: "GFP 螢光蛋白調色盤與 FRET 分子探針",
        year: 1994,
        discipline: "biochem",
        stageId: "tsien_gfp_lab",
        portrait: "assets/portraits/tsien.jpg",
        sprite: "assets/sprites/tsien.png",
        colors: { primary: "#00f5a0", secondary: "#a8ff78", glow: "#00f5a0" },
        stats: { hp: 1000, atk: 104, spd: 102, tech: 108 },
        moves: {
          light: {
            name: "488nm 藍光激發",
            enName: "488nm Excitation Flash",
            mechanism: "以藍光激發 GFP 髮色團 Ser65-Tyr66-Gly67 發射綠光",
            vfx: "gfp_rainbow",
            damage: 56,
            range: 116,
            startup: 5,
            active: 5,
            recovery: 8,
            meterGain: 9
          },
          heavy: {
            name: "β-桶結構轟擊",
            enName: "Beta-Barrel Resonance",
            mechanism: "11 條 β-摺疊構成的圓筒保護內部髮色團免受水分子淬滅",
            vfx: "gfp_rainbow",
            damage: 108,
            range: 140,
            startup: 12,
            active: 6,
            recovery: 15,
            meterGain: 15
          },
          special: {
            name: "FRET 能量共振轉移",
            enName: "FRET Spectral Beam",
            mechanism: "當兩蛋白距離小於 10nm 時，CFP 無輻射轉移能量激發 YFP 放光",
            vfx: "gfp_rainbow",
            damage: 152,
            range: 280,
            startup: 12,
            active: 10,
            recovery: 17,
            meterGain: 21,
            isProjectile: true
          },
          super: {
            name: "彩虹螢光·活細胞極光",
            enName: "Fluorescent Palette: Living Aurora",
            mechanism: "BFP、CFP、eGFP、mCherry 全光譜標記同場點亮細胞內部的生命交響曲",
            vfx: "gfp_rainbow",
            damage: 300,
            range: 360,
            startup: 15,
            active: 20,
            recovery: 23,
            meterCost: 100
          }
        },
        rivals: {
          intro: "想知道蛋白質在活細胞裡去哪了？讓我替它們點一盞燈！",
          win: "從綠光到彩虹色盤，每一顆活細胞都有自己的星海。"
        },
        edu: {
          summary: "錢永鍵解析了綠色螢光蛋白（GFP）髮色團的形成化學機制，並透過定點突變設計出 eGFP、CFP、YFP 及源自珊瑚的 mCherry 等全光譜螢光蛋白。",
          howItWorks: [
            "自發環化：GFP 內部的 Ser65-Tyr66-Gly67 不需任何外加輔因子即可氧化形成發光髮色團。",
            "S65T 強化突變：把第 65 位絲胺酸改成蘇胺酸，使激發峰單一化且亮度暴增數十倍。",
            "多色同步追蹤：結合 FRET 技術，能即時量測活體神經鈣離子流或蛋白交互作用。"
          ],
          impact: "徹底改變細胞生物學、神經科學與癌症手術導航，讓他與下村脩、查爾菲共享 2008 年諾貝爾化學獎。",
          keyTerms: [
            { term: "β-桶狀結構 (Beta-barrel)", def: "由 11 條 β-摺疊組成的圓筒外殼，為發光核心提供無水保護微環境。" },
            { term: "FRET", def: "螢光共振能量轉移，作為檢測分子間奈米級距離的「分子尺」。" }
          ]
        }
      },
      {
        id: "sanger",
        name: "弗雷德里克·桑格",
        enName: "Frederick Sanger",
        title: "雙諾貝爾定序宗師",
        discovery: "雙去氧鏈終止定序法 (Sanger Sequencing)",
        year: 1977,
        discipline: "biochem",
        stageId: "sanger_gel_lab",
        portrait: "assets/portraits/sanger.jpg",
        sprite: "assets/sprites/sanger.png",
        colors: { primary: "#4cc9f0", secondary: "#caf0f8", glow: "#4cc9f0" },
        stats: { hp: 1020, atk: 98, spd: 94, tech: 106 },
        moves: {
          light: {
            name: "引子黏合刺",
            enName: "Primer Annealing Strike",
            mechanism: "短引子精準結合單股模板，為 DNA 聚合酶開啟合成起點",
            vfx: "sanger_gel",
            damage: 55,
            range: 112,
            startup: 6,
            active: 5,
            recovery: 8,
            meterGain: 9
          },
          heavy: {
            name: "ddNTP 鏈終止截擊",
            enName: "Dideoxy Chain Terminator",
            mechanism: "缺少 3'-OH 基團的雙去氧核苷酸一旦嵌入，立即終止鏈延長",
            vfx: "sanger_gel",
            damage: 110,
            range: 136,
            startup: 12,
            active: 6,
            recovery: 16,
            meterGain: 15
          },
          special: {
            name: "四道電泳脈衝",
            enName: "4-Lane Electrophoresis Wave",
            mechanism: "依分子片段長度在聚丙烯醯胺膠體中展開單鹼基解析階梯",
            vfx: "sanger_gel",
            damage: 146,
            range: 265,
            startup: 13,
            active: 10,
            recovery: 17,
            meterGain: 20,
            isProjectile: true
          },
          super: {
            name: "生命天書·全序列判讀",
            enName: "Code Breaker: Full Sequence Readout",
            mechanism: "A/T/C/G 螢光峰圖同步掃描，將敵方基因弱點逐字讀出並徹底瓦解",
            vfx: "sanger_gel",
            damage: 290,
            range: 350,
            startup: 15,
            active: 18,
            recovery: 22,
            meterCost: 100
          }
        },
        rivals: {
          intro: "給我一點聚合酶和 ddNTP，我能把生命寫下的每個字母讀給你聽。",
          win: "從胰島素到基因組，讀懂序列是一切的開端。"
        },
        edu: {
          summary: "桑格是史上極少數兩度獲得諾貝爾化學獎的學者：先解開蛋白質胺基酸序列（胰島素），又發明準確率高達 99.99% 的 DNA 雙去氧鏈終止定序法。",
          howItWorks: [
            "引入終止子：在反應中加入少量缺少 3'-OH 的 ddNTP（雙去氧核苷三磷酸）。",
            "隨機停止：每當聚合酶混入 ddNTP，合成便於該鹼基處戛然而止，產生差一鹼基的片段群。",
            "電泳判讀：依長短排序並讀取末端螢光或標記，從短到長拼出完整 DNA 序列。"
          ],
          impact: "成為人類基因組計畫（HGP）的主力定序技術，至今仍是臨床驗證單點突變的黃金標準。",
          keyTerms: [
            { term: "ddNTP", def: "2',3'-雙去氧核苷三磷酸，因缺少 3'-OH 無法形成磷酸二酯鍵而終止延長。" },
            { term: "毛細管電泳", def: "依 DNA 長度與電荷在細管膠體中分離不同長度片段的技術。" }
          ]
        }
      },
      {
        id: "kariko",
        name: "卡塔琳·考里科",
        enName: "Katalin Karikó",
        title: "mRNA 療法破壁者",
        discovery: "假尿苷修飾 mRNA 逃避免疫風暴技術",
        year: 2005,
        discipline: "biochem",
        stageId: "kariko_mrna_lab",
        portrait: "assets/portraits/kariko.jpg",
        sprite: "assets/sprites/kariko.png",
        colors: { primary: "#c77dff", secondary: "#f3d5ff", glow: "#c77dff" },
        stats: { hp: 1010, atk: 98, spd: 100, tech: 107 },
        moves: {
          light: {
            name: "核苷替換擊",
            enName: "Nucleoside Swap Jab",
            mechanism: "將體外轉錄 mRNA 中的尿苷精準替換為 N1-甲基假尿苷",
            vfx: "mrna_lnp",
            damage: 55,
            range: 112,
            startup: 5,
            active: 5,
            recovery: 8,
            meterGain: 9
          },
          heavy: {
            name: "類鐸受體靜默",
            enName: "TLR Stealth Guardbreak",
            mechanism: "修飾後的 mRNA 繞過 TLR7/TLR8 免疫警報，免於發炎降解",
            vfx: "mrna_lnp",
            damage: 105,
            range: 138,
            startup: 11,
            active: 6,
            recovery: 15,
            meterGain: 15
          },
          special: {
            name: "脂質奈米粒投遞",
            enName: "LNP Capsule Delivery",
            mechanism: "可電離脂質球體包裹脆弱 mRNA 穿越細胞膜直達細胞質",
            vfx: "mrna_lnp",
            damage: 148,
            range: 265,
            startup: 12,
            active: 10,
            recovery: 17,
            meterGain: 20,
            isProjectile: true
          },
          super: {
            name: "核糖體覺醒·抗原蛋白風暴",
            enName: "Ribosome Translation Surge",
            mechanism: "千萬條修飾 mRNA 同時被核糖體高效轉譯，喚醒精準持久的免疫防線",
            vfx: "mrna_lnp",
            damage: 292,
            range: 350,
            startup: 15,
            active: 18,
            recovery: 22,
            meterCost: 100
          }
        },
        rivals: {
          intro: "他們說 mRNA 太脆弱、會引發致命發炎——但只要改寫一個尿苷就夠了。",
          win: "四十年的冷板凳，只為讓細胞讀懂安全無害的生命指令。"
        },
        edu: {
          summary: "考里科克服了人工合成 mRNA 容易引發嚴重先天免疫反應且蛋白質產量低落的難題，與德魯·魏斯曼共同開創了現代 mRNA 疫苗與基因療法革命。",
          howItWorks: [
            "識別問題：未修飾的體外合成 mRNA 會觸發細胞內類鐸受體（TLR），引發發炎並阻斷轉譯。",
            "假尿苷偽裝：將尿苷（U）改為假尿苷（Ψ），模擬人體自身 RNA 化學特徵以逃避免疫警報。",
            "LNP 護送：搭配微脂體奈米顆粒保護進入細胞，轉譯量大幅提升數十倍。"
          ],
          impact: "促成 COVID-19 mRNA 疫苗以創紀錄速度問世，並正拓展至個人化癌症疫苗與遺傳病治療。",
          keyTerms: [
            { term: "假尿苷 (Pseudouridine)", def: "尿苷的同分異構體修飾，能降低免疫原性並提升 mRNA 穩定性與轉譯效率。" },
            { term: "LNP 微脂體", def: "脂質奈米顆粒，負責在血液中保護 mRNA 並協助其通過細胞膜進入細胞質。" }
          ]
        }
      },
      {
        id: "mullis",
        name: "凱利·穆利斯",
        enName: "Kary Mullis",
        title: "分子影印狂人",
        discovery: "PCR 聚合酶連鎖反應",
        year: 1983,
        discipline: "biotech",
        stageId: "mullis_pcr_lab",
        portrait: "assets/portraits/mullis.jpg",
        sprite: "assets/sprites/mullis.png",
        colors: { primary: "#ff7b00", secondary: "#ffd6a5", glow: "#ff7b00" },
        stats: { hp: 990, atk: 106, spd: 106, tech: 98 },
        moves: {
          light: {
            name: "95°C 高溫變性擊",
            enName: "95°C Denaturation Jab",
            mechanism: "瞬間高溫打開雙股 DNA 之間的氫鍵，分離成兩條單股模板",
            vfx: "pcr_thermal",
            damage: 58,
            range: 114,
            startup: 5,
            active: 5,
            recovery: 8,
            meterGain: 9
          },
          heavy: {
            name: "Taq 聚合酶延伸斬",
            enName: "Taq Polymerase Extension",
            mechanism: "來自溫泉嗜熱菌的 Taq 酶在 72°C 耐熱運作，高速補齊新鏈",
            vfx: "pcr_thermal",
            damage: 112,
            range: 140,
            startup: 12,
            active: 6,
            recovery: 16,
            meterGain: 15
          },
          special: {
            name: "熱循環三連衝",
            enName: "Thermal Cycle Rush",
            mechanism: "變性→黏合→延伸三步連環推進，產物每一輪精準倍增",
            vfx: "pcr_thermal",
            damage: 150,
            range: 255,
            startup: 11,
            active: 11,
            recovery: 17,
            meterGain: 21,
            dashDistance: 130
          },
          super: {
            name: "指數級擴增·2 的 30 次方衝擊",
            enName: "Exponential Amplification: 2^30",
            mechanism: "30 次熱循環瞬間釋放十億倍 DNA 複本洪流吞沒全場",
            vfx: "pcr_thermal",
            damage: 302,
            range: 360,
            startup: 15,
            active: 19,
            recovery: 23,
            meterCost: 100
          }
        },
        rivals: {
          intro: "給我一條 DNA 和一台加熱器，兩小時後我還你十億條！",
          win: "2、4、8、16……數學的指數爆發，比任何拳頭都兇猛！"
        },
        edu: {
          summary: "穆利斯在加州公路夜駕時靈光一現，將「熱循環」與「一對特異性引子」結合，發明了能從微乎其微的樣本中精準複製特定 DNA 片段的 PCR 技術。",
          howItWorks: [
            "變性 (94–96°C)：加熱破壞鹼基對間氫鍵，使雙股 DNA 解開成單股。",
            "黏合 (50–65°C)：降溫讓成對的專一性引子（Primers）夾住目標區段兩端。",
            "延伸 (72°C)：耐熱 Taq DNA 聚合酶沿模板合成互補股；重複 30 輪即可擴增超過 10 億倍。"
          ],
          impact: "現代醫學檢測（RT-qPCR）、法醫指紋比對、古生物 DNA 提取與基因選殖不可或缺的基礎工具。",
          keyTerms: [
            { term: "Taq 聚合酶", def: "分離自水生棲熱菌（Thermus aquaticus）的耐熱酵素，能承受反覆高溫不失活。" },
            { term: "引子 (Primer)", def: "人工合成的短單股寡核苷酸，決定 PCR 要鎖定複製哪一段基因。" }
          ]
        }
      },
      {
        id: "yamanaka",
        name: "山中伸彌",
        enName: "Shinya Yamanaka",
        title: "細胞時光逆轉者",
        discovery: "iPSC 誘導性多能幹細胞與山中四因子",
        year: 2006,
        discipline: "biotech",
        stageId: "yamanaka_stem_lab",
        portrait: "assets/portraits/yamanaka.jpg",
        sprite: "assets/sprites/yamanaka.png",
        colors: { primary: "#38bdf8", secondary: "#e0f2fe", glow: "#38bdf8" },
        stats: { hp: 1030, atk: 96, spd: 98, tech: 104 },
        moves: {
          light: {
            name: "表觀擦除掌",
            enName: "Epigenetic Reset Palm",
            mechanism: "逐步清除體細胞分化鎖定的 DNA 甲基化標記",
            vfx: "ipsc_reprogram",
            damage: 54,
            range: 112,
            startup: 5,
            active: 5,
            recovery: 8,
            meterGain: 9
          },
          heavy: {
            name: "多能性覺醒重擊",
            enName: "Pluripotency Surge",
            mechanism: "喚醒胚胎核心調控網絡，恢復分化為三胚層的潛能",
            vfx: "ipsc_reprogram",
            damage: 106,
            range: 138,
            startup: 11,
            active: 6,
            recovery: 15,
            meterGain: 15
          },
          special: {
            name: "四因子軌道波",
            enName: "OSKM Four-Factor Orbit",
            mechanism: "Oct4、Sox2、Klf4、c-Myc 四大轉錄因子環繞重編程",
            vfx: "ipsc_reprogram",
            damage: 146,
            range: 260,
            startup: 12,
            active: 10,
            recovery: 17,
            meterGain: 20,
            isProjectile: true
          },
          super: {
            name: "OSKM 逆轉時鐘·再生創世紀",
            enName: "Reprogramming: Cellular Rebirth",
            mechanism: "成熟皮膚細胞逆轉回多能幹細胞起點，同時展開無限再生分化能量",
            vfx: "ipsc_reprogram",
            damage: 288,
            range: 350,
            startup: 15,
            active: 18,
            recovery: 22,
            meterCost: 100
          }
        },
        rivals: {
          intro: "分化不是單行道——只要四個基因開關，任何細胞都能重獲新生。",
          win: "不再需要爭議的胚胎來源，病患自己的細胞就能成為修復的起點。"
        },
        edu: {
          summary: "山中伸彌從 24 個候選基因中反覆篩選，發現僅需導入 4 個轉錄因子（Oct3/4、Sox2、Klf4、c-Myc），就能將已分化的成體細胞重編程為類似胚胎幹細胞的 iPSC。",
          howItWorks: [
            "篩選候選因子：逐一測試在胚胎幹細胞高度表現的 24 個轉錄因子組合。",
            "強制表達 OSKM：這四個主調控因子重新改寫染色質開放狀態，關閉體細胞基因。",
            "多能分化：生成的 iPSC 可被誘導分化成心肌細胞、神經元、視網膜色素上皮細胞等組織。"
          ],
          impact: "避開了使用人類胚胎的倫理爭議，開啟再生醫學、個人化疾病模型與藥物篩選新紀元。",
          keyTerms: [
            { term: "iPSC", def: "誘導性多能幹細胞（Induced Pluripotent Stem Cells），具分化為全身各種細胞的能力。" },
            { term: "山中四因子 (OSKM)", def: "Oct4、Sox2、Klf4 與 c-Myc 四個負責重啟細胞多能性的轉錄因子。" }
          ]
        }
      },
      {
        id: "berg",
        name: "保羅·伯格",
        enName: "Paul Berg",
        title: "重組 DNA 架橋者",
        discovery: "跨物種重組 DNA 技術與生技安全規範",
        year: 1972,
        discipline: "biotech",
        stageId: "berg_recombinant_lab",
        portrait: "assets/portraits/berg.jpg",
        sprite: "assets/sprites/berg.png",
        colors: { primary: "#aacc00", secondary: "#ecf39e", glow: "#aacc00" },
        stats: { hp: 1050, atk: 100, spd: 90, tech: 101 },
        moves: {
          light: {
            name: "EcoRI 黏性切擊",
            enName: "EcoRI Sticky-End Cut",
            mechanism: "限制酶精準辨識迴文序列，切出互補的黏性單股突出端",
            vfx: "recombinant_splice",
            damage: 57,
            range: 114,
            startup: 6,
            active: 5,
            recovery: 9,
            meterGain: 9
          },
          heavy: {
            name: "DNA 連接酶封鎖",
            enName: "Ligase Phosphodiester Lock",
            mechanism: "T4 DNA 連接酶催化磷酸二酯鍵形成，無縫縫合外源基因",
            vfx: "recombinant_splice",
            damage: 110,
            range: 138,
            startup: 12,
            active: 6,
            recovery: 16,
            meterGain: 15
          },
          special: {
            name: "嵌合質體迴旋刃",
            enName: "Chimeric Plasmid Disc",
            mechanism: "搭載外源基因的環狀質體載體高速旋轉飛出，跨物種攜帶指令",
            vfx: "recombinant_splice",
            damage: 147,
            range: 265,
            startup: 13,
            active: 10,
            recovery: 18,
            meterGain: 20,
            isProjectile: true
          },
          super: {
            name: "阿西洛馬·跨物種基因嵌合",
            enName: "Asilomar Protocol: Recombinant Fusion",
            mechanism: "剪接雙物種藍圖完成重組質體，並在絕對生物安全屏障內爆發力量",
            vfx: "recombinant_splice",
            damage: 290,
            range: 350,
            startup: 16,
            active: 18,
            recovery: 22,
            meterCost: 100
          }
        },
        rivals: {
          intro: "拼接不同物種的基因需要高超技術，更需要負責任的安全邊界。",
          win: "從人造胰島素到生技製藥，第一步始於首條重組 DNA 分子。"
        },
        edu: {
          summary: "保羅·伯格在 1972 年成功將猴病毒 SV40 DNA 與 λ 噬菌體 DNA 拼接成史上第一條人工重組 DNA，並主動發起阿西洛馬會議制定生物安全準則。",
          howItWorks: [
            "分子剪裁：利用限制內切酶在特定序列處剪開 DNA，露出互補「黏性末端」。",
            "退火配對：將目標基因與質體載體混合，讓互補鹼基依 A-T、C-G 配對。",
            "共價縫合：加入 DNA 連接酶修補骨架缺口，形成可送入細菌大量表現的嵌合質體。"
          ],
          impact: "直接催生了現代基因工程產業，讓大腸桿菌得以低成本生產人類胰島素與生長激素。",
          keyTerms: [
            { term: "限制酶 (Restriction Enzyme)", def: "如同分子手術刀，專一辨識並切割特定 4–8 bp 迴文序列的酵素。" },
            { term: "質體載體 (Plasmid)", def: "細菌中獨立於染色體外的小型環狀 DNA，常作為攜帶外源基因的載具。" }
          ]
        }
      },
      {
        id: "doudna",
        name: "珍妮佛·道納",
        enName: "Jennifer Doudna",
        title: "基因魔剪掌門",
        discovery: "可程式化 CRISPR-Cas9 基因編輯系統",
        year: 2012,
        discipline: "synbio",
        stageId: "doudna_crispr_lab",
        portrait: "assets/portraits/doudna.jpg",
        sprite: "assets/sprites/doudna.png",
        colors: { primary: "#ff3b9a", secondary: "#ffc2e2", glow: "#ff3b9a" },
        stats: { hp: 995, atk: 108, spd: 106, tech: 106 },
        moves: {
          light: {
            name: "PAM 序列掃描",
            enName: "PAM Scanner Strike",
            mechanism: "Cas9 快速巡檢 DNA 上的 5'-NGG-3' 前間區序列鄰近基序",
            vfx: "crispr_slash",
            damage: 57,
            range: 116,
            startup: 5,
            active: 5,
            recovery: 8,
            meterGain: 9
          },
          heavy: {
            name: "sgRNA 導引雙鏈斬",
            enName: "sgRNA Double-Strand Cleave",
            mechanism: "單導向 RNA 精準配對 20 nt 靶位，HNH 與 RuvC 雙域同步切斷雙股",
            vfx: "crispr_slash",
            damage: 112,
            range: 145,
            startup: 11,
            active: 6,
            recovery: 15,
            meterGain: 15
          },
          special: {
            name: "基因編輯飛刃",
            enName: "Cas9 Precision Slash",
            mechanism: "切換一條導向序列即可瞬間改寫攻擊靶點，完成定點切割",
            vfx: "crispr_slash",
            damage: 152,
            range: 270,
            startup: 11,
            active: 10,
            recovery: 16,
            meterGain: 21,
            dashDistance: 120
          },
          super: {
            name: "CRISPR-Cas9·生命密碼重寫",
            enName: "CRISPR-Cas9: Precision Rewrite",
            mechanism: "啟動 HDR 同源重組修復模板，在閃電雙股斷裂瞬間精準植入全新基因序列",
            vfx: "crispr_slash",
            damage: 305,
            range: 365,
            startup: 14,
            active: 19,
            recovery: 22,
            meterCost: 100
          }
        },
        rivals: {
          intro: "給我 20 個核苷酸的導向序列，全基因組任何角落我都切得準！",
          win: "當編輯基因變得像改寫文字一樣精確，醫學的邊界將被徹底改寫。"
        },
        edu: {
          summary: "道納與艾曼紐·夏龐蒂埃發現細菌防禦病毒的 CRISPR-Cas9 系統可簡化為單一導向 RNA（sgRNA）與 Cas9 蛋白，成為史上最易用且精準的基因編輯工具。",
          howItWorks: [
            "鎖定 PAM：Cas9 先辨識靶點旁的 NGG（PAM）短序列並局部解旋雙股 DNA。",
            "鹼基配對：sgRNA 與目標 20 個鹼基互補結合，確認無誤後啟動構形變化。",
            "定點切割與修復：Cas9 切出雙股斷口，細胞透過 NHEJ（敲除基因）或 HDR（精準植入新片段）完成修復。"
          ],
          impact: "已獲批用於鐮刀型貧血基因治療，並廣泛應用於抗病作物、基因驅動與高通量功能基因篩選。",
          keyTerms: [
            { term: "sgRNA (單導向 RNA)", def: "將天然 crRNA 與 tracrRNA 融合而成的工程化導引分子，負責定位目標序列。" },
            { term: "PAM 序列", def: "Cas9 啟動辨識的必備短序列（如 SpCas9 需 NGG），避免誤切自身基因組。" }
          ]
        }
      },
      {
        id: "arnold",
        name: "法蘭西絲·阿諾德",
        enName: "Frances Arnold",
        title: "酵素演化架構師",
        discovery: "酵素定向演化技術",
        year: 1993,
        discipline: "synbio",
        stageId: "arnold_evo_lab",
        portrait: "assets/portraits/arnold.jpg",
        sprite: "assets/sprites/arnold.png",
        colors: { primary: "#ffb703", secondary: "#ffe599", glow: "#ffb703" },
        stats: { hp: 1015, atk: 103, spd: 99, tech: 105 },
        moves: {
          light: {
            name: "隨機突變打擊",
            enName: "Error-Prone Strike",
            mechanism: "利用易錯 PCR 在酵素活性位點周圍製造多樣化點突變文庫",
            vfx: "directed_evo",
            damage: 56,
            range: 112,
            startup: 5,
            active: 5,
            recovery: 8,
            meterGain: 9
          },
          heavy: {
            name: "高通量篩選壓",
            enName: "High-Throughput Selection",
            mechanism: "從數千個突變株中淘汰低效個體，保留催化活性飆升的冠軍",
            vfx: "directed_evo",
            damage: 108,
            range: 138,
            startup: 11,
            active: 6,
            recovery: 15,
            meterGain: 15
          },
          special: {
            name: "催化躍遷脈衝",
            enName: "Catalytic Fitness Leap",
            mechanism: "每代累積有益突變攀升適應度高峰，突破有機溶劑高溫極限",
            vfx: "directed_evo",
            damage: 149,
            range: 260,
            startup: 12,
            active: 10,
            recovery: 17,
            meterGain: 20,
            isProjectile: true
          },
          super: {
            name: "定向演化·超自然催化風暴",
            enName: "Directed Evolution: Apex Catalyst",
            mechanism: "在試管中濃縮百萬年自然選擇，誕生能催化矽-碳鍵的全新人工酵素",
            vfx: "directed_evo",
            damage: 295,
            range: 350,
            startup: 15,
            active: 18,
            recovery: 22,
            meterCost: 100
          }
        },
        rivals: {
          intro: "自然界已經花了四十億年測試蛋白質——我只是把演化加速到幾週內完成。",
          win: "把有益的突變留下來，再跑下一輪，這就是生命最強大的演算法。"
        },
        edu: {
          summary: "阿諾德沒有從零用電腦硬算複雜的蛋白質摺疊，而是將達爾文的「突變＋選擇」帶進實驗室試管，成功演化出能在非自然環境高效運作的新型酵素。",
          howItWorks: [
            "建立多樣性：以易錯 PCR 或 DNA 洗牌技術產生大量帶有微小突變的酵素基因文庫。",
            "嚴格篩選：在目標條件（高溫、有機溶劑或新受質）下進行高通量活性測試。",
            "迭代攀峰：選出表現最佳的少數突變株作為下一代親本，重複循環直到活性提升百倍以上。"
          ],
          impact: "大幅減少製藥、生質燃料與綠色化學工業中的重金屬催化劑與有毒溶劑使用，獲 2018 年諾貝爾化學獎。",
          keyTerms: [
            { term: "適應度景觀 (Fitness Landscape)", def: "將蛋白質序列空間對應到催化表現的高維山峰模型，定向演化即是向高峰攀登。" },
            { term: "易錯 PCR (Error-prone PCR)", def: "刻意降低聚合酶忠實度以引入隨機點突變的分子育種技術。" }
          ]
        }
      },
      {
        id: "venter",
        name: "克雷格·文特爾",
        enName: "J. Craig Venter",
        title: "人造生命締造者",
        discovery: "霰彈槍全基因組定序與 Synthia 合成細菌",
        year: 2010,
        discipline: "synbio",
        stageId: "venter_synthia_lab",
        portrait: "assets/portraits/venter.jpg",
        sprite: "assets/sprites/venter.png",
        colors: { primary: "#00f5d4", secondary: "#bdfcf4", glow: "#00f5d4" },
        stats: { hp: 1045, atk: 105, spd: 96, tech: 104 },
        moves: {
          light: {
            name: "霰彈槍片段擊",
            enName: "Shotgun Fragment Jab",
            mechanism: "將龐大基因組隨機打碎為數百萬段並高速並行定序",
            vfx: "syn_genome",
            damage: 58,
            range: 114,
            startup: 6,
            active: 5,
            recovery: 9,
            meterGain: 9
          },
          heavy: {
            name: "吉布森組裝轟擊",
            enName: "Gibson Assembly Slam",
            mechanism: "單管等溫將上百段重疊 DNA 片段精準拼接成百萬鹼基大環",
            vfx: "syn_genome",
            damage: 112,
            range: 140,
            startup: 12,
            active: 6,
            recovery: 16,
            meterGain: 15
          },
          special: {
            name: "數位 DNA 寫入波",
            enName: "Digital-to-Biology Pulse",
            mechanism: "將電腦硬碟上的數位序列直接化學合成為具生物活性的染色體",
            vfx: "syn_genome",
            damage: 150,
            range: 270,
            startup: 13,
            active: 10,
            recovery: 18,
            meterGain: 20,
            isProjectile: true
          },
          super: {
            name: "Synthia JCVI-syn1.0·合成生命啟動",
            enName: "Synthia: Boot Up Synthetic Cell",
            mechanism: "將全化學合成染色體移植入空殼受體細胞，徹底改寫並重啟生命作業系統",
            vfx: "syn_genome",
            damage: 300,
            range: 360,
            startup: 15,
            active: 19,
            recovery: 23,
            meterCost: 100
          }
        },
        rivals: {
          intro: "過去我們只能閱讀 DNA；今天，我們要從電腦開始直接『寫出』一個細胞！",
          win: "它的雙親是一台電腦與幾瓶化學試劑——合成生物學的新紀元已經開機。"
        },
        edu: {
          summary: "文特爾先以全基因組霰彈槍法大幅加速人類基因組定序，隨後帶領團隊完成史上第一個完全由化學合成染色體控制並可自我複製的細胞 JCVI-syn1.0（Synthia）。",
          howItWorks: [
            "數位設計與分段合成：在電腦編寫並刻上浮水印序列，分段合成約 1000 bp 的寡核苷酸盒。",
            "多層次組裝：利用吉布森組裝法與酵母菌同源重組，逐級組合成超過 100 萬鹼基對的完整基因組。",
            "基因組移植：將合成染色體植入近緣細菌中取代原基因組，細胞依新指令開始分裂運作。"
          ],
          impact: "證明生命遺傳軟體可被從頭編寫與「開機」，後續 JCVI-syn3.0 更探索出維持生命所需的最小基因組（僅 473 個基因）。",
          keyTerms: [
            { term: "最小基因組 (Minimal Genome)", def: "在理想培養環境下，維持一個獨立細胞存活與複製所需的最精簡基因集合。" },
            { term: "吉布森組裝 (Gibson Assembly)", def: "利用外切酶、聚合酶與連接酶在單一恆溫反應中無縫連接多段 DNA 的核心技術。" }
          ]
        }
      }
    ],

    synergies: [
      {
        id: "syn_modern_engineering",
        name: "現代基因工程流水線",
        members: ["mullis", "doudna", "tsien"],
        bonusLabel: "團隊 EUREKA 充能 +25%",
        desc: "PCR 擴增目標片段 → CRISPR-Cas9 精準編輯 → GFP 螢光驗證表現，完整涵蓋現代分子生物學核心實驗流。"
      },
      {
        id: "syn_central_dogma",
        name: "資訊流解碼鏈 (DNA → 序列 → mRNA)",
        members: ["franklin", "sanger", "kariko"],
        bonusLabel: "團隊防禦減傷 +12%",
        desc: "從 X 光雙螺旋結構解析，到讀取 A/T/C/G 序列，再到工程化 mRNA 藥物設計，貫穿生命中心法則。"
      },
      {
        id: "syn_creation_lab",
        name: "人造生命創世紀鏈",
        members: ["berg", "venter", "arnold"],
        bonusLabel: "全隊奧義傷害 +12%",
        desc: "重組 DNA 開端 → 合成整個細菌基因組 → 定向演化出超自然酵素，實現從讀寫到設計生命。"
      },
      {
        id: "syn_genetics_pioneers",
        name: "遺傳密碼先驅陣線",
        members: ["mendel", "franklin", "mcclintock"],
        bonusLabel: "團隊基礎攻擊力 +10%",
        desc: "從豌豆定律、DNA 結構到動態跳躍基因，奠定人類對遺傳物質本質的三次關鍵躍遷。"
      }
    ]
  };

  if (global.BioRegistry) {
    global.BioRegistry.registerPack(PACK_BIO_B01);
  }
})(typeof window !== "undefined" ? window : globalThis);
