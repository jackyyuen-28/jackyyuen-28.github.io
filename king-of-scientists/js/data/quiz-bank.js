(function (global) {
  "use strict";

  const QUIZ_BANK = [
    {
      id: "q_mendel_01",
      fighterId: "mendel",
      discipline: "genetics",
      question: "孟德爾進行純合高莖 (TT) 與純合矮莖 (tt) 豌豆雜交後，F2 子代出現 3:1 的表現型比例，這直接證明了哪一項法則？",
      enQuestion: "After crossing true-breeding tall (TT) and dwarf (tt) peas, Mendel observed a 3:1 F2 ratio. What law did this establish?",
      options: [
        "遺傳分離律：成對等位基因在形成配子時會彼此分離",
        "融合遺傳假說：父母性狀像顏料一樣永久混合",
        "獲得性遺傳：環境使植物後天長高並遺傳",
        "半保留複製：DNA 每次複製都會保留一半舊鏈"
      ],
      enOptions: [
        "Law of Segregation: paired alleles separate during gamete formation",
        "Blending Inheritance: parental traits mix permanently like paint",
        "Acquired Inheritance: environmental growth passed directly to offspring",
        "Semiconservative Replication: each DNA copy keeps one old strand"
      ],
      answerIndex: 0,
      explanation: "F1 全為異合體 Tt（表現顯性高莖），自交產生 F2 時 T 與 t 分離進入不同配子，因此表現型比例為 3 高 : 1 矮。",
      enExplanation: "F1 hybrids (Tt) produce separate T and t gametes, yielding a 3:1 dominant-to-recessive phenotypic ratio in F2."
    },
    {
      id: "q_franklin_01",
      fighterId: "franklin",
      discipline: "genetics",
      question: "羅莎琳·富蘭克林拍攝的『第 51 號照片』中，中央顯著的『X』型 X 光繞射圖樣直接揭示了 DNA 分子的什麼特徵？",
      enQuestion: "In Rosalind Franklin's Photo 51, what structural feature of B-DNA is directly encoded by the prominent central X-shaped diffraction pattern?",
      options: [
        "DNA 是單股隨機線團結構",
        "DNA 具有規則的螺旋對稱結構",
        "DNA 主要由蛋白質摺疊而成",
        "DNA 只存在於植物葉綠體中"
      ],
      enOptions: [
        "DNA is a random single-stranded coil",
        "DNA has a regular helical symmetry",
        "DNA consists primarily of folded amino acids",
        "DNA exists only in plant chloroplasts"
      ],
      answerIndex: 1,
      explanation: "在 X 光繞射物理中，螺旋形周期結構會產生標誌性的交叉 X 型層線圖樣，且層線間距可算出 3.4Å 鹼基距與 34Å 螺距。",
      enExplanation: "Helical molecules produce a characteristic X-cross diffraction signature whose layer spacing gives the 3.4 Å base step and 34 Å pitch."
    },
    {
      id: "q_mcclintock_01",
      fighterId: "mcclintock",
      discipline: "genetics",
      question: "芭芭拉·麥克林托克研究玉米籽粒色素斑駁現象時發現的 Ac/Ds 系統，本質上屬於哪一類遺傳元件？",
      enQuestion: "What class of genetic elements did Barbara McClintock uncover with the maize Ac/Ds system?",
      options: [
        "限制性內切酶",
        "轉位子（跳躍基因，Transposon）",
        "核糖體 RNA",
        "微脂體奈米載體"
      ],
      enOptions: [
        "Restriction endonucleases",
        "Transposable elements (jumping genes)",
        "Ribosomal RNA",
        "Lipid nanoparticles"
      ],
      answerIndex: 1,
      explanation: "轉位子是能在染色體不同位點之間移動並調控鄰近基因開關的 DNA 片段，打破了『基因位置固定不變』的傳統認知。",
      enExplanation: "Transposons relocate across chromosomes and modulate nearby gene expression—now also harnessed for non-viral CAR-T engineering."
    },
    {
      id: "q_tsien_01",
      fighterId: "tsien",
      discipline: "biochem",
      question: "錢永鍵團隊運用 S65T 突變強化 GFP 亮度，GFP 分子能保護內部髮色團不受水分子淬滅的核心三維結構是什麼？",
      enQuestion: "What 3D structural fold in GFP protects its internal chromophore from water quenching?",
      options: [
        "雙股 DNA 螺旋",
        "由 11 條 β-摺疊組成的圓筒狀『β-桶狀結構』",
        "三層磷脂質雙分子膜",
        "核糖體大次單元裂隙"
      ],
      enOptions: [
        "A double-stranded DNA helix",
        "An 11-strand cylindrical beta-barrel",
        "A triple phospholipid bilayer",
        "The large ribosomal subunit cleft"
      ],
      answerIndex: 1,
      explanation: "GFP 的髮色團被嚴密包覆在 11 條反平行 β-摺疊構成的堅固桶狀中心，屏蔽溶劑碰撞以維持高量子產率。",
      enExplanation: "Eleven antiparallel beta-strands form a rigid barrel enclosing the Ser65-Tyr66-Gly67 chromophore away from solvent molecules."
    },
    {
      id: "q_tsien_02",
      fighterId: "tsien",
      discipline: "biochem",
      question: "利用錢永鍵推廣的 FRET（螢光共振能量轉移）技術時，供體 CFP 與受體 YFP 必須在多近的距離內才能高效率發生能量轉移？",
      enQuestion: "Within what distance range must a CFP donor and YFP acceptor sit for efficient FRET energy transfer?",
      options: [
        "約 1 至 10 奈米 (nm) 級距",
        "約 1 微米 (μm) 以上",
        "必須相距超過 1 毫米",
        "不需要空間接近，跨細胞即可轉移"
      ],
      enOptions: [
        "Approximately 1 to 10 nanometers (nm)",
        "Greater than 1 micrometer (μm)",
        "More than 1 millimeter apart",
        "Distance does not matter across separate cells"
      ],
      answerIndex: 0,
      explanation: "FRET 效率與距離六次方成反比，僅在約 1–10 nm（蛋白質直接交互作用的尺度）才會明顯放光，因此被稱為『分子尺』。",
      enExplanation: "FRET efficiency scales inversely with the sixth power of distance, acting as a 'molecular ruler' at 1–10 nm."
    },
    {
      id: "q_sanger_01",
      fighterId: "sanger",
      discipline: "biochem",
      question: "桑格雙去氧鏈終止定序法中，為什麼反應液裡加入的 ddNTP 能夠精確終止 DNA 鏈的延長？",
      enQuestion: "Why does incorporating a dideoxynucleotide (ddNTP) halt DNA synthesis in Sanger sequencing?",
      options: [
        "因為 ddNTP 帶有放射性會破壞聚合酶",
        "因為 ddNTP 核糖第 3 號碳缺少 -OH 基團，無法形成下一個磷酸二酯鍵",
        "因為 ddNTP 會與蛋白質結合使 DNA 沉澱",
        "因為 ddNTP 只在 95°C 時才會結合"
      ],
      enOptions: [
        "ddNTPs emit radiation that destroys polymerase",
        "ddNTPs lack a 3'-OH group, preventing formation of the next phosphodiester bond",
        "ddNTPs precipitate DNA upon binding",
        "ddNTPs bind only at 95°C"
      ],
      answerIndex: 1,
      explanation: "正常 DNA 延長需要上一個核苷酸的 3'-OH 攻擊下一個 dNTP 的磷酸基；ddNTP 同時缺少 2'-OH 與 3'-OH，一旦摻入便無法繼續延伸。",
      enExplanation: "DNA polymerase requires a free 3'-OH to link the next dNTP; without it, chain elongation terminates immediately."
    },
    {
      id: "q_kariko_01",
      fighterId: "kariko",
      discipline: "biochem",
      question: "考里科與魏斯曼突破 mRNA 療法障礙的核心化學改造，是將體外轉錄 mRNA 中的尿苷 (U) 替換為什麼？",
      enQuestion: "What nucleoside modification pioneered by Karikó and Weissman prevents synthetic mRNA from triggering TLR immune inflammation?",
      options: [
        "去氧胸苷 (dT)",
        "假尿苷 (Pseudouridine) 或 N1-甲基假尿苷",
        "胺基酸亮胺酸",
        "膽固醇酯"
      ],
      enOptions: [
        "Deoxythymidine (dT)",
        "Pseudouridine or N1-methylpseudouridine",
        "Leucine",
        "Cholesterol ester"
      ],
      answerIndex: 1,
      explanation: "將尿苷修飾為假尿苷可避免活化細胞內類鐸受體（TLR7/8），大幅降低發炎反應並顯著提高目標蛋白轉譯效率。",
      enExplanation: "Substituting uridine with pseudouridine/N1-methylpseudouridine evades TLR7/8 sensing and dramatically increases protein translation."
    },
    {
      id: "q_kariko_02",
      fighterId: "kariko",
      discipline: "biochem",
      question: "在現代 mRNA 疫苗與體內基因編輯藥物中，負責保護脆弱 mRNA 不被核酸酶分解並協助其進入細胞的載體是什麼？",
      enQuestion: "What nanocarrier protects fragile mRNA from nucleases and delivers it across cell membranes in mRNA vaccines and in vivo CRISPR?",
      options: [
        "聚丙烯醯胺電泳膠",
        "脂質奈米顆粒 (LNP)",
        "Taq 聚合酶",
        "限制性內切酶"
      ],
      enOptions: [
        "Polyacrylamide gel",
        "Lipid Nanoparticles (LNPs)",
        "Taq polymerase",
        "Restriction endonucleases"
      ],
      answerIndex: 1,
      explanation: "LNP 由可電離陽離子脂質、膽固醇、輔助磷脂與 PEG 脂質組成，可包裹負電 mRNA 並促進內吞釋放。",
      enExplanation: "Ionizable LNPs encapsulate negatively charged mRNA, shield it in circulation, and mediate endosomal escape into the cytoplasm."
    },
    {
      id: "q_mullis_01",
      fighterId: "mullis",
      discipline: "biotech",
      question: "在穆利斯發明的標準 PCR 三步驟熱循環中，哪一個步驟負責讓單股引子 (Primer) 與 DNA 模板專一性配對黏合？",
      enQuestion: "In Kary Mullis's standard PCR thermal cycle, which step allows short primers to hybridize specifically to single-stranded DNA?",
      options: [
        "95°C 高溫變性 (Denaturation)",
        "50–65°C 降溫黏合 (Annealing)",
        "72°C 高溫延伸 (Extension)",
        "4°C 冰浴保存"
      ],
      enOptions: [
        "95°C Denaturation",
        "50–65°C Annealing",
        "72°C Extension",
        "4°C Cold Hold"
      ],
      answerIndex: 1,
      explanation: "95°C 用來打開雙股氫鍵，降溫至約 55°C 讓引子專一結合到目標區段兩端，再升至 72°C 讓 Taq 聚合酶延伸合成。",
      enExplanation: "Cooling to 50–65°C lets forward and reverse primers anneal precisely before 72°C extension."
    },
    {
      id: "q_mullis_02",
      fighterId: "mullis",
      discipline: "biotech",
      question: "PCR 反應之所以能不需每輪重新添加聚合酶就自動完成幾十次循環，關鍵是採用了分離自溫泉細菌的哪種酵素？",
      enQuestion: "Which thermostable enzyme from hot-spring bacteria allows PCR to run 30+ automated heating cycles without enzyme replacement?",
      options: [
        "人類唾液澱粉酶",
        "耐熱的 Taq DNA 聚合酶",
        "Cas9 核酸內切酶",
        "T4 DNA 連接酶"
      ],
      enOptions: [
        "Human salivary amylase",
        "Thermostable Taq DNA polymerase",
        "Cas9 endonuclease",
        "T4 DNA ligase"
      ],
      answerIndex: 1,
      explanation: "來自嗜熱菌 Thermus aquaticus 的 Taq DNA 聚合酶在 95°C 高溫變性步驟中依然保持結構穩定，實現 PCR 自動化。",
      enExplanation: "Taq polymerase from Thermus aquaticus withstands repeated 95°C denaturation steps."
    },
    {
      id: "q_yamanaka_01",
      fighterId: "yamanaka",
      discipline: "biotech",
      question: "山中伸彌將成熟體細胞逆轉誘導為多能幹細胞 (iPSC) 時，著名的『山中四因子 (OSKM)』包含哪一組轉錄因子？",
      enQuestion: "Which four transcription factors make up the Yamanaka 'OSKM' cocktail for reprogramming adult cells into iPSCs?",
      options: [
        "Oct4、Sox2、Klf4、c-Myc",
        "Cas9、sgRNA、GFP、Taq",
        "EcoRI、HindIII、Ligase、ATP",
        "Insulin、Hemoglobin、Actin、Myosin"
      ],
      enOptions: [
        "Oct4, Sox2, Klf4, c-Myc",
        "Cas9, sgRNA, GFP, Taq",
        "EcoRI, HindIII, Ligase, ATP",
        "Insulin, Hemoglobin, Actin, Myosin"
      ],
      answerIndex: 0,
      explanation: "僅須將 Oct3/4、Sox2、Klf4、c-Myc 四個轉錄因子導入體細胞，即可重啟多能性基因調控網絡。",
      enExplanation: "Expressing Oct4, Sox2, Klf4, and c-Myc resets somatic epigenetics to pluripotency."
    },
    {
      id: "q_berg_01",
      fighterId: "berg",
      discipline: "biotech",
      question: "在重組 DNA 技術中，用來在特定迴文序列處剪開 DNA 並留下互補『黏性末端』的工具酵素是什麼？",
      enQuestion: "In recombinant DNA engineering, which enzymes cut palindromic DNA sequences to generate complementary sticky ends?",
      options: [
        "限制性內切酶 (Restriction Enzyme)",
        "RNA 聚合酶",
        "逆轉錄酶",
        "蛋白酶 K"
      ],
      enOptions: [
        "Restriction endonucleases",
        "RNA polymerase",
        "Reverse transcriptase",
        "Proteinase K"
      ],
      answerIndex: 0,
      explanation: "限制酶（如 EcoRI）最初是細菌用來防禦噬菌體的工具，生物學家用它精準剪切載體與外源 DNA，再以連接酶縫合。",
      enExplanation: "Restriction enzymes act as sequence-specific molecular scissors so plasmids and genes can be ligated together."
    },
    {
      id: "q_doudna_01",
      fighterId: "doudna",
      discipline: "synbio",
      question: "在常用的 SpCas9（CRISPR-Cas9）基因編輯系統中，Cas9 必須先在目標 DNA 上辨識哪一種短序列 (PAM) 才會開始與 sgRNA 配對檢查？",
      enQuestion: "Which short PAM sequence must SpCas9 recognize next to a DNA target before unwinding the duplex for sgRNA pairing?",
      options: [
        "5'-AAA-3'",
        "5'-NGG-3'",
        "5'-AUG-3'",
        "5'-UUUU-3'"
      ],
      enOptions: [
        "5'-AAA-3'",
        "5'-NGG-3'",
        "5'-AUG-3'",
        "5'-UUUU-3'"
      ],
      answerIndex: 1,
      explanation: "SpCas9 蛋白會先掃描目標旁是否存在 5'-NGG-3' PAM 基序，找到後才解開 DNA 雙股驗證 sgRNA 是否互補。",
      enExplanation: "SpCas9 scans for 5'-NGG-3' PAM motifs, preventing self-cleavage of the bacterial CRISPR array."
    },
    {
      id: "q_doudna_02",
      fighterId: "doudna",
      discipline: "synbio",
      question: "當 CRISPR-Cas9 在細胞內切出雙股 DNA 斷裂 (DSB) 後，若想『精準植入或替換』一段全新序列，通常依賴細胞哪種修復途徑搭配修復模板？",
      enQuestion: "After Cas9 induces a double-strand break, which cellular repair pathway uses a donor template to precisely insert new sequence?",
      options: [
        "非同源末端接合 (NHEJ)",
        "同源定向修復 (HDR)",
        "雙去氧鏈終止",
        "X 光晶體繞射"
      ],
      enOptions: [
        "Non-Homologous End Joining (NHEJ)",
        "Homology-Directed Repair (HDR)",
        "Dideoxy termination",
        "X-ray diffraction"
      ],
      answerIndex: 1,
      explanation: "NHEJ 直接黏合斷端容易產生隨機插入或缺失（常用於基因敲除）；若提供同源修復模板，細胞可透過 HDR 完成精準編輯。",
      enExplanation: "NHEJ creates knockouts via indels, whereas HDR uses a homologous DNA template for exact sequence replacement."
    },
    {
      id: "q_arnold_01",
      fighterId: "arnold",
      discipline: "synbio",
      question: "法蘭西絲·阿諾德獲得諾貝爾化學獎的『酵素定向演化』，最核心的實驗循環邏輯是什麼？",
      enQuestion: "What is the core iterative workflow of Frances Arnold's Nobel-winning Directed Evolution?",
      options: [
        "先隨機創造突變基因文庫 → 高通量篩選表現最優者 → 以該突變株為親本重複迭代",
        "只用超級電腦推算一次原子座標，不做任何實驗篩選",
        "從深海魚類抽取天然蛋白質直接使用，不改變序列",
        "將酵素加熱至 200°C 後直接結晶"
      ],
      enOptions: [
        "Generate mutant library → screen for top activity → iterate using the winner as parent",
        "Compute atomic coordinates once without any wet-lab screening",
        "Harvest wild enzymes unchanged from deep-sea fish",
        "Heat enzymes to 200°C for direct crystallization"
      ],
      answerIndex: 0,
      explanation: "定向演化模仿達爾文天擇，透過『製造多樣性 → 嚴格篩選 → 累積迭代』快速演化出高活性或具全新化學功能的人工酵素。",
      enExplanation: "Iterative mutagenesis + screening climbs the fitness landscape to create enzymes for green pharma synthesis."
    },
    {
      id: "q_venter_01",
      fighterId: "venter",
      discipline: "synbio",
      question: "文特爾團隊於 2010 年創造的 JCVI-syn1.0（Synthia）具有什麼劃時代的科學意義？",
      enQuestion: "What historic milestone did Craig Venter's JCVI-syn1.0 ('Synthia') achieve in 2010?",
      options: [
        "它是地球上第一個完全由化學合成基因組驅動並能自我複製的細菌細胞",
        "它是第一次利用顯微鏡觀察到軟木塞細胞",
        "它是第一支採用滅活病毒製成的傳統疫苗",
        "它是第一次測定牛胰島素的胺基酸順序"
      ],
      enOptions: [
        "The first self-replicating bacterial cell controlled entirely by a chemically synthesized genome",
        "The first microscopic observation of cork cells",
        "The first inactivated viral vaccine",
        "The first amino-acid sequence of bovine insulin"
      ],
      answerIndex: 0,
      explanation: "該團隊將電腦設計並化學合成的 108 萬 bp 基因組移植到去基因組受體細胞中，證明數位序列可直接寫出並啟動生命。",
      enExplanation: "Booting a 1.08-Mb synthetic chromosome inside a recipient cell proved genomes can be written digitally and brought to life."
    }
  ];

  if (global.BioRegistry) {
    global.BioRegistry.registerQuizBank(QUIZ_BANK);
  }
})(typeof window !== "undefined" ? window : globalThis);
