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
,
    {
      id: "q_morgan_01",
      fighterId: "morgan",
      discipline: "genetics",
      question: "摩根透過白眼突變果蠅雜交實驗，證明了哪一項遺傳學核心觀念？",
      enQuestion: "What core genetics principle did Thomas Hunt Morgan prove using white-eyed Drosophila mutants?",
      options: [
        "基因位於染色體上，且存在性聯遺傳現象",
        "蛋白質比 DNA 更是唯一的遺傳物質",
        "所有基因都能在染色體間自由跳躍",
        "後天受傷會直接遺傳給下一代"
      ],
      enOptions: [
        "Genes reside linearly on chromosomes and can be sex-linked",
        "Proteins are the sole genetic material",
        "Every gene jumps randomly across chromosomes",
        "Acquired injuries are directly inherited"
      ],
      answerIndex: 0,
      explanation: "白眼突變只出現在特定比例的雄蠅身上，直接證明決定眼色的基因位於 X 染色體上。",
      enExplanation: "The white-eye mutation segregated with the X chromosome, proving genes live on chromosomes."
    },
    {
      id: "q_monod_01",
      fighterId: "monod",
      discipline: "genetics",
      question: "在莫諾與賈科布發現的 Lac 操縱子中，當環境沒有乳糖時，哪種蛋白會鎖住操縱序列以關閉基因表現？",
      enQuestion: "In the Lac operon discovered by Monod and Jacob, what blocks transcription when lactose is absent?",
      options: [
        "LacI 抑制子蛋白 (Repressor)",
        "Taq DNA 聚合酶",
        "Cas9 核酸內切酶",
        "GFP 綠色螢光蛋白"
      ],
      enOptions: [
        "The LacI repressor protein bound to the operator",
        "Taq DNA polymerase",
        "Cas9 endonuclease",
        "Green Fluorescent Protein (GFP)"
      ],
      answerIndex: 0,
      explanation: "無乳糖時 LacI 抑制子結合在操縱子 DNA 上阻止 RNA 聚合酶前進；加入乳糖誘導物後才會脫落啟動轉錄。",
      enExplanation: "Without lactose, LacI binds operator DNA to prevent transcription until an inducer releases it."
    },
    {
      id: "q_woese_01",
      fighterId: "woese",
      discipline: "genetics",
      question: "卡爾·沃斯之所以能夠發現獨立於細菌與真核生物之外的『古菌域 (Archaea)』，主要是比較所有細胞共有的哪一種分子序列？",
      enQuestion: "Which conserved molecule did Carl Woese compare to discover the third domain of life, Archaea?",
      options: [
        "16S rRNA（核糖體 RNA）序列",
        "人類血紅素胺基酸序列",
        "植物葉綠素分子",
        "細胞膜膽固醇含量"
      ],
      enOptions: [
        "16S ribosomal RNA (rRNA) sequences",
        "Human hemoglobin amino-acid sequences",
        "Plant chlorophyll molecules",
        "Plasma membrane cholesterol levels"
      ],
      answerIndex: 0,
      explanation: "16S rRNA 幾乎存在於所有原核細胞且演化速率穩定，是重建生命演化樹的黃金分子鐘。",
      enExplanation: "Conserved 16S rRNA serves as the universal molecular chronometer for redrawing the Tree of Life."
    },
    {
      id: "q_pauling_01",
      fighterId: "pauling",
      discipline: "biochem",
      question: "萊納斯·鮑林提出蛋白質 α-螺旋二級結構，並將鐮刀型貧血歸因於血紅素單一胺基酸變異，他把這類疾病稱為什麼？",
      enQuestion: "Linus Pauling traced sickle-cell anemia to a single altered hemoglobin protein, coining which foundational term?",
      options: [
        "分子病 (Molecular Disease)",
        "空氣瘴氣病 (Miasma Disease)",
        "病毒性細胞裂解",
        "染色體非整倍體"
      ],
      enOptions: [
        "Molecular disease",
        "Miasma disease",
        "Viral cytolysis",
        "Chromosomal aneuploidy"
      ],
      answerIndex: 0,
      explanation: "鮑林證明鐮刀型貧血患者的血紅素電泳移動率異常，開啟了從分子結構解釋疾病成因的分子醫學時代。",
      enExplanation: "Demonstrating altered hemoglobin in sickle-cell patients launched modern molecular medicine."
    },
    {
      id: "q_hodgkin_01",
      fighterId: "hodgkin",
      discipline: "biochem",
      question: "桃樂絲·霍奇金利用 X 光晶體學先後解析出青黴素、維生素 B12 與哪一種調節血糖的關鍵蛋白質三維原子結構？",
      enQuestion: "Alongside penicillin and vitamin B12, which vital hormone's 3D atomic structure did Dorothy Hodgkin solve?",
      options: [
        "胰島素 (Insulin)",
        "Cas9 核酸酶",
        "Taq 聚合酶",
        "膠原蛋白原"
      ],
      enOptions: [
        "Insulin",
        "Cas9 nuclease",
        "Taq polymerase",
        "Procollagen"
      ],
      answerIndex: 0,
      explanation: "霍奇金歷時 35 年解出胰島素六聚體三維結構，讓藥廠得以設計出速效與長效胰島素類似物。",
      enExplanation: "Solving insulin's 3D hexamer guided the engineering of modern rapid- and long-acting insulin drugs."
    },
    {
      id: "q_kornberg_01",
      fighterId: "kornberg",
      discipline: "biochem",
      question: "亞瑟·科恩伯格純化出的 DNA 聚合酶在合成新 DNA 鏈時，必須嚴格遵守哪一個方向？",
      enQuestion: "In which chemical direction does DNA polymerase (discovered by Arthur Kornberg) synthesize new DNA strands?",
      options: [
        "5' → 3' 方向",
        "3' → 5' 方向",
        "N 端 → C 端方向",
        "完全隨機雙向同時延長"
      ],
      enOptions: [
        "5' to 3' direction",
        "3' to 5' direction",
        "N-terminus to C-terminus",
        "Randomly in either direction"
      ],
      answerIndex: 0,
      explanation: "DNA 聚合酶只能把新的 dNTP 接到既有鏈的自由 3'-OH 末端，因此合成方向一律為 5' → 3'。",
      enExplanation: "New dNTPs can only be added to a free 3'-OH group, forcing synthesis strictly in the 5'→3' direction."
    },
    {
      id: "q_pasteur_01",
      fighterId: "pasteur",
      discipline: "biotech",
      question: "路易·巴斯德著名的『鵝頸瓶實驗』，主要推翻了哪一項流傳百年的舊觀念？",
      enQuestion: "What centuries-old misconception did Louis Pasteur's swan-neck flask experiment definitively disprove?",
      options: [
        "自然發生說（認為生物能從無生命肉湯中憑空產生）",
        "遺傳分離律",
        "細胞膜磷脂質雙層模型",
        "DNA 雙螺旋結構"
      ],
      enOptions: [
        "Spontaneous generation of microbes from sterile broth",
        "Mendelian segregation",
        "The phospholipid bilayer model",
        "The DNA double helix"
      ],
      answerIndex: 0,
      explanation: "曲頸阻擋了空氣中的微生物卻允許空氣進入，證明肉湯腐敗完全來自外來微生物污染。",
      enExplanation: "Air entered the flask while dust-borne microbes settled in the curved neck, keeping broth sterile."
    },
    {
      id: "q_fleming_01",
      fighterId: "fleming",
      discipline: "biotech",
      question: "佛萊明發現的青黴素（盤尼西林）能選擇性殺死細菌卻不傷害人體細胞，最主要的原因是什麼？",
      enQuestion: "Why does Fleming's penicillin kill bacteria selectively without harming human cells?",
      options: [
        "青黴素抑制細菌細胞壁肽聚醣合成，而人體細胞沒有細胞壁",
        "青黴素只在 95°C 高溫下啟動",
        "人體細胞不含任何蛋白質",
        "青黴素會直接破壞細菌的葉綠體"
      ],
      enOptions: [
        "It blocks bacterial peptidoglycan cell-wall synthesis, which human cells lack",
        "It activates only at 95°C",
        "Human cells contain no proteins",
        "It dissolves bacterial chloroplasts"
      ],
      answerIndex: 0,
      explanation: "選擇性毒性使抗生素能精準攻擊細菌獨有的結構（肽聚醣細胞壁），成為拯救數億人的醫療突破。",
      enExplanation: "Targeting peptidoglycan cell-wall cross-linking gives penicillin high selective toxicity against bacteria."
    },
    {
      id: "q_boyer_01",
      fighterId: "boyer",
      discipline: "biotech",
      question: "赫伯特·博耶與 Genentech 在 1978–1982 年寫下的哪一項里程碑，正式宣告現代生物製藥產業誕生？",
      enQuestion: "Which milestone by Herbert Boyer and Genentech launched the modern biopharmaceutical industry?",
      options: [
        "利用基因工程大腸桿菌量產人類胰島素 (Humulin)",
        "第一次以顯微鏡看見果蠅複眼",
        "發明第一個電子計算機晶片",
        "從青黴菌中提取維生素 C"
      ],
      enOptions: [
        "Producing synthetic human insulin (Humulin) in engineered E. coli",
        "Observing Drosophila compound eyes under a microscope",
        "Inventing the first silicon microprocessor",
        "Extracting vitamin C from mold"
      ],
      answerIndex: 0,
      explanation: "Humulin 是人類史上首個獲 FDA 核准的重組 DNA 蛋白藥物，免除對動物胰島素的依賴。",
      enExplanation: "Humulin became the first FDA-approved recombinant DNA drug, transforming biomanufacturing."
    },
    {
      id: "q_charpentier_01",
      fighterId: "charpentier",
      discipline: "synbio",
      question: "艾曼紐·夏龐蒂埃在化膿性鏈球菌中發現哪一種關鍵非編碼 RNA，從而與道納共同解鎖 CRISPR-Cas9？",
      enQuestion: "Which essential non-coding RNA did Emmanuelle Charpentier discover to unlock programmable CRISPR-Cas9?",
      options: [
        "tracrRNA（反式激活 CRISPR RNA）",
        "rRNA 18S 次單元",
        "Poly-A 尾端序列",
        "tRNA 轉運胺基酸環"
      ],
      enOptions: [
        "tracrRNA (trans-activating CRISPR RNA)",
        "18S ribosomal RNA",
        "Poly-A mRNA tail",
        "Transfer RNA anticodon loop"
      ],
      answerIndex: 0,
      explanation: "tracrRNA 負責協助 crRNA 成熟並激活 Cas9，與 crRNA 融合後即成為單導向 sgRNA。",
      enExplanation: "tracrRNA matures crRNA and activates Cas9; fusing them created the programmable sgRNA."
    },
    {
      id: "q_elowitz_01",
      fighterId: "elowitz",
      discipline: "synbio",
      question: "邁克爾·埃洛維茨在 2000 年打造的『Repressilator』在合成生物學史上代表什麼意義？",
      enQuestion: "What did Michael Elowitz's Repressilator (2000) demonstrate for the birth of synthetic biology?",
      options: [
        "可像電子電路一樣在活細胞內設計出週期振盪的合成基因迴路",
        "首次在無細胞系統中提取青黴素",
        "證明細菌完全無法表現螢光蛋白",
        "第一次測定人類粒線體全長"
      ],
      enOptions: [
        "Three repressor genes can be wired like a circuit to create a living genetic clock",
        "First extraction of penicillin in cell-free broth",
        "Proof that bacteria cannot express GFP",
        "First sequencing of human mitochondrial DNA"
      ],
      answerIndex: 0,
      explanation: "Repressilator 以 LacI → TetR → λcI 環狀負反饋產生週期性 GFP 閃爍，證明生物元件可模組化設計。",
      enExplanation: "Cyclic negative feedback among three repressors generated autonomous GFP oscillations in living E. coli."
    },
    {
      id: "q_church_01",
      fighterId: "church",
      discipline: "synbio",
      question: "喬治·丘奇團隊運用多重 CRISPR 基因編輯技術對豬基因組進行改造，最受矚目的臨床醫學突破是什麼？",
      enQuestion: "What landmark clinical breakthrough is enabled by George Church's multiplex CRISPR editing of porcine genomes?",
      options: [
        "消除內源反轉錄病毒並降低排斥，實現異種器官移植（豬腎/豬心）",
        "讓豬隻自行合成青黴素藥丸",
        "讓植物產生血紅素進行輸血",
        "取代所有疫苗注射"
      ],
      enOptions: [
        "Removing endogenous retroviruses and immune rejection barriers for xenotransplantation",
        "Making pigs synthesize oral penicillin pills",
        "Using plant chlorophyll as human blood",
        "Replacing all global vaccines"
      ],
      answerIndex: 0,
      explanation: "透過多重編輯移除數十個內源病毒與排斥抗原，讓基因編輯豬器官成為解決器官捐贈短缺的新希望。",
      enExplanation: "Multiplex CRISPR removes retroviruses and rejection antigens to help address the organ shortage."
    }
,
    {
      id: "q_he_jiankui_01",
      fighterId: "he_jiankui",
      discipline: "genetics",
      question: "2018 年賀建奎事件引發全球科學界強烈譴責，國際間目前對『可遺傳人類生殖系（胚胎）基因編輯』的共識是什麼？",
      enQuestion: "Following the 2018 He Jiankui controversy, what is the global scientific consensus on clinical heritable germline (embryo) gene editing?",
      options: [
        "因脫靶風險、嵌合體與跨世代未知影響，目前嚴格禁止用於臨床懷孕",
        "已廣泛核准取代所有疫苗接種",
        "證實胚胎基因編輯完全零風險",
        "可自由應用於任何外觀增強目的"
      ],
      enOptions: [
        "Strictly barred from clinical pregnancy due to off-target, mosaicism, and heritable risks",
        "Widely approved to replace all vaccines",
        "Proven completely risk-free across generations",
        "Freely permitted for cosmetic trait enhancement"
      ],
      answerIndex: 0,
      explanation: "正統基因治療聚焦於僅影響病患本身的『體細胞編輯』，生殖系編輯因安全性與倫理紅線仍受嚴格管制。",
      enExplanation: "Legitimate clinical gene editing focuses on somatic cells; heritable germline editing remains barred."
    },
    {
      id: "q_al_zahrawi_01",
      fighterId: "al_zahrawi",
      discipline: "genetics",
      question: "古代外科先驅宰赫拉維在《醫學百科》中推廣哪一種劃時代的天然縫合材料，日後演變為現代可吸收醫用縫線？",
      enQuestion: "Which pioneering bioabsorbable surgical material did Al-Zahrawi popularize in Kitab al-Tasrif?",
      options: [
        "羊腸縫線 (Catgut Suture)",
        "生鐵細絲",
        "未滅菌麻繩",
        "玻璃纖維"
      ],
      enOptions: [
        "Catgut suture",
        "Cast-iron wire",
        "Unsterilized hemp rope",
        "Fiberglass thread"
      ],
      answerIndex: 0,
      explanation: "羊腸線可於體內自然降解吸收，不必二次拆線，是現代 PLGA 可吸收縫線的始祖。",
      enExplanation: "Catgut dissolves inside healing tissue, pioneering modern biodegradable surgical sutures."
    },
    {
      id: "q_zhang_zhongjing_01",
      fighterId: "zhang_zhongjing",
      discipline: "genetics",
      question: "張仲景《傷寒雜病論》確立的『辨證論治』原則，與當代哪一種醫學思維最為契合？",
      enQuestion: "Which modern medical paradigm most closely parallels Zhang Zhongjing's stratified diagnosis and multi-herb synergy?",
      options: [
        "系統藥理學與個人化分層精準治療",
        "對所有患者一律使用完全相同單一劑量",
        "忽略所有臨床症狀觀察",
        "完全不使用任何植物天然產物"
      ],
      enOptions: [
        "Network pharmacology and stratified personalized therapy",
        "Identical single-dose treatment for every patient",
        "Ignoring clinical symptom progression",
        "Rejecting all natural botanical compounds"
      ],
      answerIndex: 0,
      explanation: "依據疾病階段與個體反應調整多成分協同配方，與現代系統藥理學高度呼應。",
      enExplanation: "Tailoring multi-component synergy to disease stage anticipates modern network pharmacology."
    },
    {
      id: "q_zhuang_xiaowei_01",
      fighterId: "zhuang_xiaowei",
      discipline: "biochem",
      question: "莊小威發明的 STORM 超解析度顯微術，是透過哪一種光化學原理突破約 200 nm 的光學繞射極限？",
      enQuestion: "How does Xiaowei Zhuang's STORM microscopy break the ~200 nm optical diffraction limit?",
      options: [
        "利用可逆光切換螢光分子稀疏隨機閃爍，逐一精準定位至奈米級並重建影像",
        "把可見光替換為高能 X 光直接擊毀細胞",
        "把傳統玻璃透鏡放大一百倍",
        "完全不使用螢光分子"
      ],
      enOptions: [
        "Stochastically switching sparse fluorophores ON/OFF to localize single molecules to ~20 nm",
        "Replacing visible light with destructive high-energy X-rays",
        "Making glass objective lenses 100x thicker",
        "Removing all fluorophores from cells"
      ],
      answerIndex: 0,
      explanation: "在時間維度上錯開發光分子以避免影像重疊，即可算出每個單分子的精確中心座標。",
      enExplanation: "Separating blinking molecules in time lets each spot be pinpointed far beyond the diffraction limit."
    },
    {
      id: "q_moerner_01",
      fighterId: "moerner",
      discipline: "biochem",
      question: "威廉·莫納獲得 2014 年諾貝爾化學獎的關鍵突破之一，是發現室溫下處於暗態的 GFP 變體分子可被什麼重新『點亮』？",
      enQuestion: "What did W. E. Moerner discover can reactivate dark-state single GFP variant molecules at room temperature?",
      options: [
        "特定波長雷射（如 405 nm 藍紫光）的可逆光切換激活",
        "加熱至 200°C 沸騰",
        "加入高濃度強酸溶解蛋白",
        "完全放置在黑暗中一千年"
      ],
      enOptions: [
        "Specific-wavelength laser illumination (e.g., 405 nm photoswitching)",
        "Heating samples to 200°C",
        "Dissolving protein in concentrated acid",
        "Storing samples in pitch darkness forever"
      ],
      answerIndex: 0,
      explanation: "莫納證明單一 GFP 分子能以光學開關反覆亮暗切換，奠定了 PALM 等活細胞超解析顯微技術。",
      enExplanation: "Light-controlled GFP blinking unlocked single-molecule super-resolution imaging in live cells."
    },
    {
      id: "q_calvin_01",
      fighterId: "calvin",
      discipline: "biochem",
      question: "梅爾文·卡爾文追蹤光合作用固碳路徑時，使用了哪一種關鍵同位素與地球上含量最豐富的固碳酵素？",
      enQuestion: "Which radioactive tracer and enzyme are central to Melvin Calvin's discovery of photosynthetic carbon fixation?",
      options: [
        "碳-14 (¹⁴C) 與 RuBisCO 酵素",
        "鈾-235 與 Taq 聚合酶",
        "碘-131 與 Cas9 核酸酶",
        "氦-4 與胰島素"
      ],
      enOptions: [
        "Carbon-14 (¹⁴C) and the enzyme RuBisCO",
        "Uranium-235 and Taq polymerase",
        "Iodine-131 and Cas9 nuclease",
        "Helium-4 and insulin"
      ],
      answerIndex: 0,
      explanation: "卡爾文以 ¹⁴CO₂ 餵養綠藻追蹤短時反應產物，完整繪出由 RuBisCO 啟動的固碳循環。",
      enExplanation: "Tracing ¹⁴CO₂ incorporation mapped the RuBisCO-driven Calvin Cycle."
    },
    {
      id: "q_hippocrates_01",
      fighterId: "hippocrates",
      discipline: "biotech",
      question: "希波克拉底對現代臨床醫學與生醫倫理最深遠的貢獻為何？",
      enQuestion: "What is Hippocrates' most enduring contribution to modern clinical medicine and bioethics?",
      options: [
        "主張疾病源自自然成因，建立床邊實證觀察與『首先不傷害』的醫療倫理",
        "發明第一個 PCR 熱循環儀",
        "首次發現人類染色體有 23 對",
        "發明 CRISPR 基因魔剪"
      ],
      enOptions: [
        "Treating disease as natural, promoting bedside observation, and the 'do no harm' ethic",
        "Inventing the first PCR thermal cycler",
        "Counting 23 human chromosome pairs",
        "Inventing CRISPR-Cas9 editing"
      ],
      answerIndex: 0,
      explanation: "《希波克拉底誓言》與實證紀錄精神是今日循證醫學與臨床試驗倫理審查（IRB）的起源。",
      enExplanation: "Empirical observation and non-maleficence underpin evidence-based medicine and clinical ethics."
    },
    {
      id: "q_li_shizhen_01",
      fighterId: "li_shizhen",
      discipline: "biotech",
      question: "李時珍耗時二十七年編纂的《本草綱目》，在現代天然藥物開發上具備什麼重要價值？",
      enQuestion: "Why is Li Shizhen's Compendium of Materia Medica still valuable to modern biotechnology and pharmacology?",
      options: [
        "保存了 1,892 種天然動植物藥材的田野分類與活性線索資料庫",
        "首次使用基因組定序儀測定病毒",
        "直接合成了全人類第一個合成細胞",
        "提出量子力學波函數方程式"
      ],
      enOptions: [
        "It preserves 1,892 field-verified natural-product records guiding lead compound discovery",
        "It sequenced the first viral genome",
        "It booted the first synthetic bacterial cell",
        "It formulated quantum wave mechanics"
      ],
      answerIndex: 0,
      explanation: "系統化的本草分類與效用紀錄為現代天然物萃取與合成生物學代謝途徑挖掘提供關鍵線索。",
      enExplanation: "Its organized ethnobotanical records guide modern natural-product pharmacology and biosynthesis."
    },
    {
      id: "q_tu_youyou_01",
      fighterId: "tu_youyou",
      discipline: "biotech",
      question: "屠呦呦受古籍『絞取汁』啟發改採低溫乙醚萃取，最主要是為了保護青蒿素分子中的哪一個不耐熱核心結構？",
      enQuestion: "Why did Tu Youyou switch to cold-ether extraction when isolating antimalarial artemisinin?",
      options: [
        "保護不耐熱、負責殺滅瘧原蟲的『過氧橋鍵 (Endoperoxide bridge)』",
        "加速破壞青蒿素中的 DNA 雙螺旋",
        "讓蛋白質變性凝固成塊",
        "提高反應液的沸點至 200°C"
      ],
      enOptions: [
        "To preserve the heat-sensitive endoperoxide bridge essential for antimalarial activity",
        "To melt artemisinin's DNA helix",
        "To coagulate structural proteins",
        "To raise the boiling point to 200°C"
      ],
      answerIndex: 0,
      explanation: "高溫水煎會破壞過氧橋鍵導致抗瘧活性喪失；低溫乙醚萃取成功保留此關鍵基團。",
      enExplanation: "Boiling breaks the peroxide bond; cold ether preserved the active antimalarial core."
    },
    {
      id: "q_weiss_01",
      fighterId: "weiss",
      discipline: "synbio",
      question: "羅恩·韋斯將『AND 基因邏輯閘』設計進智慧型抗癌細胞療法中，主要好處是什麼？",
      enQuestion: "What is the key clinical advantage of engineering a synthetic AND logic gate into smart cancer cell therapies?",
      options: [
        "必須同時偵測到多重腫瘤特異訊號才會啟動殺傷，大幅降低誤傷正常細胞的副作用",
        "只要遇到任何健康細胞就立刻攻擊",
        "不需要任何基因轉錄元件即可運作",
        "能讓腫瘤細胞加速分裂"
      ],
      enOptions: [
        "Fires only when multiple tumor markers match simultaneously, reducing off-target toxicity",
        "Attacks every healthy cell on contact",
        "Requires no transcriptional parts at all",
        "Accelerates tumor cell division"
      ],
      answerIndex: 0,
      explanation: "多重輸入邏輯分類能大幅提高腫瘤辨識專一性，使細胞療法更安全精準。",
      enExplanation: "Multi-input Boolean classification dramatically improves therapeutic specificity."
    },
    {
      id: "q_keasling_01",
      fighterId: "keasling",
      discipline: "synbio",
      question: "傑·基斯林利用合成生物學改造麵包酵母發酵量產青蒿酸，最主要的產業與醫療貢獻為何？",
      enQuestion: "What major healthcare milestone did Jay Keasling achieve by engineering baker's yeast to brew artemisinic acid?",
      options: [
        "建立穩定低成本的半合成青蒿素供應鏈，不再受植物氣候與農田產量限制",
        "證明酵母菌完全不能進行發酵",
        "取代所有抗生素的臨床使用",
        "首次在實驗室觀測到細胞核"
      ],
      enOptions: [
        "Enabled scalable, affordable semi-synthetic artemisinin supply independent of crop swings",
        "Proved yeast cannot undergo fermentation",
        "Replaced all clinical antibiotics",
        "Observed the cell nucleus for the first time"
      ],
      answerIndex: 0,
      explanation: "透過強化甲羥戊酸代謝途徑並植入植物酵素，將酵母轉化為高效率抗瘧藥物前驅物工廠。",
      enExplanation: "Rewiring yeast metabolism turned fermentation tanks into reliable antimalarial drug factories."
    },
    {
      id: "q_baker_01",
      fighterId: "baker",
      discipline: "synbio",
      question: "大衛·貝克獲得 2024 年諾貝爾化學獎的『從頭蛋白質設計 (De Novo Design)』與傳統蛋白質工程有何不同？",
      enQuestion: "How does David Baker's Nobel-winning de novo protein design differ from traditional protein engineering?",
      options: [
        "不依賴自然界既有模板，直接從物理能量與 AI 模型創造全新摺疊與功能的蛋白質",
        "只將野生蛋白質原封不動萃取使用",
        "只能改變蛋白質的顏色而無法改變結構",
        "完全不需要任何電腦運算或濕實驗驗證"
      ],
      enOptions: [
        "It designs brand-new protein folds and functions from scratch using physics and AI, beyond natural templates",
        "It extracts wild proteins without modification",
        "It only alters protein color, never structure",
        "It skips both computation and lab validation"
      ],
      answerIndex: 0,
      explanation: "透過 Rosetta 與 RFdiffusion，人類現已能從零設計奈米顆粒疫苗、微型抗病毒蛋白與全新人工酵素。",
      enExplanation: "Tools like Rosetta and RFdiffusion sculpt novel therapeutic proteins absent from nature."
    }
  ];

  if (global.BioRegistry) {
    global.BioRegistry.registerQuizBank(QUIZ_BANK);
  }
})(typeof window !== "undefined" ? window : globalThis);

