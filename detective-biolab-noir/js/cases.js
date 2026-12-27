/* ==========================================================================
   CASE DATABASE & FORENSIC SCIENCE ENCYCLOPEDIA (Bilingual ZH / EN)
   ========================================================================== */

const CHARACTERS = {
  soma: {
    name: '白羽 蒼真',
    nameEn: 'Shirohane Soma',
    title: '高中生天才鑑識偵探',
    titleEn: 'Prodigy Forensic Detective',
    avatar: 'assets/soma.jpg',
    theme: 'cyan'
  },
  rin: {
    name: '橘 凜',
    nameEn: 'Tachibana Rin',
    title: '生化鑑識實驗室主任',
    titleEn: 'Forensic Biochemistry Director',
    avatar: 'assets/rin.jpg',
    theme: 'emerald'
  },
  absinthe: {
    name: '苦艾 (Absinthe)',
    nameEn: 'Absinthe',
    title: '黑鴉組織 NOIR 毒理幹部',
    titleEn: 'NOIR Syndicate Toxicology Executive',
    avatar: 'assets/absinthe.jpg',
    theme: 'crimson'
  }
};

const NOIR_ARCHIVES = [
  { caseId: 'case1', code: 'FILE #01', title: '黑鴉的誕生：Sweet-X 計畫', titleEn: 'Project Sweet-X Genesis', text: '黑鴉組織最初以「分子美食贊助商」名義滲透政商晚宴，Sweet-X 是他們第一代可透過免疫風暴偽裝成過敏休克的合成毒劑。', textEn: 'NOIR first infiltrated high-society galas as molecular gastronomy patrons. Sweet-X was their Gen-1 allergen-mimicking neurotoxin.' },
  { caseId: 'case2', code: 'FILE #02', title: '聖星大學內鬼名單', titleEn: 'St. Star University Mole Roster', text: '佐伯研究員生前破譯的硬碟顯示，黑鴉在三所頂尖大學都安插了客座研究員，專門竊取未發表的生物合成專利。', textEn: 'Saeki’s encrypted backup revealed NOIR planted visiting fellows across three top universities to steal synthetic biology patents.' },
  { caseId: 'case3', code: 'FILE #03', title: '銀色黑鴉袖扣的意義', titleEn: 'The Silver Raven Cufflink', text: '只有黑鴉毒理部門「前五順位」的核心幹部才獲頒銀色黑鴉袖扣——苦艾正是其中的第二順位「化學魔術師」。', textEn: 'Only the top five executives of NOIR’s Toxicology Wing receive silver raven cufflinks—Absinthe ranks #2, the "Chemical Illusionist".' },
  { caseId: 'case4', code: 'FILE #04', title: '橫濱港 04 號暗線', titleEn: 'Yokohama Pier 04 Smuggling Line', text: '這批被劫的原料原定送往東京灣的移動式海上合成船，龍二的背叛意外讓警方提早掌握了黑鴉的原料供應鏈。', textEn: 'The sabotaged pier shipment was bound for a mobile synthesis vessel in Tokyo Bay; Ryu’s greed inadvertently exposed NOIR’s supply chain.' },
  { caseId: 'case5', code: 'FILE #05', title: '金流遺囑與白羽家', titleEn: 'The Ledger & The Shirohane Name', text: '遭強酸燒毀的遺囑殘頁角落，其實曾出現「白羽 誠一（蒼真之父）」的名字——五年前他也是在追查 NOIR 金流時失蹤的。', textEn: 'The acid-charred will once bore the name Seiichi Shirohane—Soma’s father, who vanished five years ago investigating NOIR’s finances.' },
  { caseId: 'case6', code: 'FILE #06', title: '新幹線幽靈氣霧專案', titleEn: 'Shinkansen Aerosol Protocol', text: 'NOIR-GAS 152 專為密閉交通工具設計，利用常見薰衣草芳樟醇掩蓋沸點相近的酯類毒氣，若無 GC-MS 幾乎無法定罪。', textEn: 'NOIR-GAS 152 was engineered for sealed transit cabins, masked by lavender linalool—virtually undetectable without GC-MS.' },
  { caseId: 'case7', code: 'FILE #07', title: 'NOIR-OMEGA 的設計弱點', titleEn: 'NOIR-OMEGA’s Deliberate Flaw', text: '橘凜在分析完 AChE 動力學後驚覺：苦艾刻意將 NOIR-OMEGA 設計成可逆的競爭性抑制劑，似乎並不想真的毀滅整座城市，而是想測試蒼真。', textEn: 'Rin realized Absinthe intentionally designed NOIR-OMEGA as a reversible competitive inhibitor—not to destroy the city, but to test Soma.' },
  { caseId: 'case8', code: 'FILE #08', title: '42 kDa 重組毒蛋白秘辛', titleEn: 'The 42 kDa Recombinant Secret', text: 'NOIR-P42 刻意模仿人體白蛋白表位以欺騙常規 ELISA，這項技術源自黑鴉首領「烏鴉之王」早年的蛋白質摺疊研究。', textEn: 'NOIR-P42 mimics human albumin epitopes to fool standard ELISA—derived from early protein-folding work by NOIR’s unseen Leader.' },
  { caseId: 'case9', code: 'FILE #09', title: '密碼子 104 的基因簽名', titleEn: 'Codon 104 Genetic Watermark', text: '黑曜生技在 nt 104 留下的 G→A 突變不只是產毒開關，同時也是一段基因浮水印，指向歐洲某間神秘製藥基金會。', textEn: 'Obsidian Lab’s G→A edit at nt 104 acts as both a toxin switch and a genetic watermark pointing to a shadow European pharma trust.' },
  { caseId: 'case10', code: 'FILE #10 // TRUE END', title: '苦艾的真實身分與父親的下落', titleEn: 'Absinthe’s True Identity', text: '被捕前苦艾留給蒼真一張折疊紙條：「你父親還活著，就在歐洲總部『鏡像塔』裡。我一直用化學考驗你，是為了讓你足夠強大去救他。」', textEn: 'Before arrest, Absinthe slipped Soma a note: "Your father lives—held in Europe’s Mirror Tower. Every chemical duel was my way of preparing you to save him."' }
];

const ENCYCLOPEDIA_ENTRIES = [
  {
    id: 'elisa',
    tag: '免疫學 / 生物化學',
    tagEn: 'Immunology / Biochemistry',
    title: '夾心法 ELISA (Sandwich ELISA) 與比爾-朗伯定律',
    titleEn: 'Sandwich ELISA & Beer-Lambert Law',
    level: '高中選修生物 ～ 大學免疫學',
    levelEn: 'High School Bio ~ Univ. Immunology',
    summary: '利用兩種辨識不同抗原表位 (Epitopes) 的專一性抗體，將目標抗原「夾在中間」並透過酵素催化顯色進行定性與定量分析。',
    summaryEn: 'Uses two specific antibodies recognizing distinct epitopes to "sandwich" a target antigen and quantify it via enzymatic color development.',
    details: [
      '<strong>抗體特異性 (Specificity)</strong>：包被抗體 (Capture Ab) 固定於聚苯乙烯微孔盤底部；封閉液 (BSA) 填補未覆蓋空隙，防止非專一性吸附。',
      '<strong>關鍵洗滌 (Critical Wash)</strong>：加入偶聯辣根過氧化物酶 (HRP) 的檢測抗體 (Detect Ab) 後，必須徹底洗去游離抗體。否則游離 HRP 會直接氧化 TMB，導致陰性對照組出現<strong>假陽性 (False Positive)</strong>。',
      '<strong>酶促反應方程式</strong>：<code>TMB (無色) + H₂O₂ —[HRP]→ TMB⁺ 陽離子自由基 (藍色) + 2 H₂O</code>；加入硫酸終止液 (H₂SO₄) 後轉為黃色，於 450 nm 測得吸光度。',
      '<strong>定量原理</strong>：依據比爾-朗伯定律 <code>A = ε · b · c</code>，吸光度 (OD₄₅₀) 與孔內目標毒物濃度成正比。'
    ],
    detailsEn: [
      '<strong>Antibody Specificity</strong>: Capture Ab coats the polystyrene well bottom; BSA blocking buffer fills uncovered sites to prevent non-specific binding.',
      '<strong>Critical Wash</strong>: After adding HRP-conjugated Detection Ab, unbound enzyme must be thoroughly washed away; otherwise free HRP oxidizes TMB directly, causing a <strong>False Positive</strong>.',
      '<strong>Enzymatic Reaction</strong>: <code>TMB (colorless) + H₂O₂ —[HRP]→ TMB⁺ radical (blue) + 2 H₂O</code>; adding H₂SO₄ Stop Solution turns it yellow for 450 nm absorbance reading.',
      '<strong>Quantification</strong>: By the Beer-Lambert Law <code>A = ε · b · c</code>, OD₄₅₀ absorbance is directly proportional to toxin concentration.'
    ]
  },
  {
    id: 'luminol-pcr',
    tag: '法醫血清學 / 分子生物學',
    tagEn: 'Forensic Serology / Molecular Biology',
    title: '魯米諾化學發光、PCR 擴增與瓊脂糖凝膠電泳',
    titleEn: 'Luminol Chemiluminescence, PCR & Gel Electrophoresis',
    level: '高中生物 ～ 大學分子生物學',
    levelEn: 'High School Bio ~ Univ. Molecular Biology',
    summary: '結合血紅素鐵離子催化的魯米諾顯影與 DNA 指紋電泳，即使血跡遭漂白水破壞仍可追蹤兇手基因。',
    summaryEn: 'Combines iron-catalyzed Luminol glow with PCR and DNA gel electrophoresis to track culprit DNA even after bleach cleanup.',
    details: [
      '<strong>魯米諾反應 (Luminol Chemiluminescence)</strong>：血紅素 (Hemoglobin) 中的亞鐵離子 (Fe²⁺) 作為催化劑，催化過氧化氫氧化魯米諾分子，釋放波長約 425 nm 的藍白色冷光。',
      '<strong>PCR 三階段溫控</strong>：① 變性 (Denaturation, 95°C) 打開雙股氫鍵 → ② 黏合 (Annealing, 58°C) 引子結合目標 STR 序列 → ③ 延伸 (Extension, 72°C) 耐熱 Taq DNA 聚合酶合成新股，使微量 DNA 呈 2ⁿ 指數擴增。',
      '<strong>瓊脂糖凝膠電泳 (Agarose Gel Electrophoresis)</strong>：DNA 骨架含大量帶負電的磷酸基團 (PO₄³⁻)，在電場中必由<strong>負極 (−) 泳動至正極 (+)</strong>。凝膠網孔如同分子篩，片段越短 (bp 越少) 阻力越小、移動越快。'
    ],
    detailsEn: [
      '<strong>Luminol Reaction</strong>: Ferrous ions (Fe²⁺) in hemoglobin catalyze H₂O₂ oxidation of luminol, emitting ~425 nm blue-white chemiluminescence.',
      '<strong>PCR Thermal Cycling</strong>: ① Denaturation (95°C) separates strands → ② Annealing (58°C) binds primers → ③ Extension (72°C) synthesizes DNA via Taq polymerase for 2ⁿ exponential amplification.',
      '<strong>Agarose Gel Electrophoresis</strong>: Negatively charged phosphate backbones (PO₄³⁻) drive DNA from <strong>Cathode (−) to Anode (+)</strong>; shorter fragments (fewer bp) migrate faster through the gel pores.'
    ]
  },
  {
    id: 'tlc',
    tag: '分析化學 / 法醫毒理學',
    tagEn: 'Analytical Chemistry / Toxicology',
    title: '薄層層析法 (TLC) 與 Rf 比移值鑑定',
    titleEn: 'Thin-Layer Chromatography (TLC) & Rf Identification',
    level: '高中化學 ～ 大學儀器分析',
    levelEn: 'High School Chem ~ Univ. Instrumental Analysis',
    summary: '利用樣品成分在「極性固定相 (矽膠)」與「非極性/弱極性流動相 (有機展開液)」之間的分配係數差異進行快速分離與鑑定。',
    summaryEn: 'Separates and identifies unknown compounds based on partitioning between a polar silica stationary phase and an organic mobile phase.',
    details: [
      '<strong>分離機理 (Polarity & Affinity)</strong>：矽膠板 (SiO₂) 表面富含極性矽醇基 (−OH)。極性越高的分子與矽膠吸附力越強，移動越慢；極性較低的分子較易溶於展開液，隨毛細現象上升越快。',
      '<strong>比移值 (Retention Factor, Rf)</strong>：計算公式為 <code>Rf = d_spot / d_solvent</code>（斑點移動距離 ÷ 展開液前沿距離），恆介於 0 與 1 之間。在相同固定相與展開液條件下，同一化合物必具備相同的 Rf 值。',
      '<strong>UV 254nm 螢光淬滅</strong>：矽膠板常含螢光指示劑，在 254 nm 紫外燈下呈亮綠色；含共軛雙鍵或芳香環的生物鹼毒物會吸收紫外光，顯現出清晰的暗斑。'
    ],
    detailsEn: [
      '<strong>Polarity Partitioning</strong>: Polar silica (SiO₂) strongly adsorbs polar molecules (slower migration), while less polar molecules dissolve in the organic eluent and travel higher.',
      '<strong>Retention Factor (Rf)</strong>: <code>Rf = d_spot / d_solvent</code> (between 0 and 1). Under identical plate and solvent conditions, identical compounds yield identical Rf values.',
      '<strong>UV 254nm Quenching</strong>: Plates contain a fluorescent indicator glowing green at 254 nm; UV-absorbing aromatic toxins appear as crisp dark quenching spots.'
    ]
  },
  {
    id: 'blood-typing',
    tag: '法醫血清學 / 免疫遺傳學',
    tagEn: 'Forensic Serology / Immunogenetics',
    title: 'ABO 與 Rh 血型凝集試驗 (Hemagglutination)',
    titleEn: 'ABO & Rh Blood Typing (Hemagglutination)',
    level: '國中生物 ～ 大學免疫學',
    levelEn: 'Middle School Bio ~ Univ. Immunology',
    summary: '利用抗 A、抗 B 與抗 D (Rh) 單株抗體血清，與紅血球表面特定醣蛋白抗原發生交聯凝集，快速篩檢並排除嫌疑人。',
    summaryEn: 'Uses Anti-A, Anti-B, and Anti-D monoclonal antisera to cross-link red blood cell surface antigens for rapid forensic screening and exclusion.',
    details: [
      '<strong>凝集機理 (Cross-Linking)</strong>：抗 A/抗 B 血清富含五聚體 IgM 抗體，能同時抓住多個紅血球表面的 A 或 B 抗原，形成肉眼可見的紅色凝塊 (Agglutination)。',
      '<strong>判讀原則</strong>：僅 Anti-A 凝集為 A 型；僅 Anti-B 凝集為 B 型；兩者皆凝集為 AB 型；兩者皆不凝集為 O 型。Anti-D 凝集則為 Rh⁺，否則為 Rh⁻。',
      '<strong>法醫價值</strong>：血型鑑定屬於「排除法」與快速初篩，若現場血跡為 AB⁺，即可立即排除 O 型或 A 型嫌疑人。'
    ],
    detailsEn: [
      '<strong>IgM Cross-Linking</strong>: Pentameric IgM antibodies bind multiple RBCs simultaneously, forming visible red agglutination clumps.',
      '<strong>Interpretation</strong>: Anti-A(+) only = A; Anti-B(+) only = B; both (+) = AB; neither = O. Anti-D(+) = Rh⁺; Anti-D(−) = Rh⁻.',
      '<strong>Forensic Value</strong>: Enables rapid suspect exclusion and instantly exposes false blood-type alibis.'
    ]
  },
  {
    id: 'titration',
    tag: '分析化學 / 酸鹼平衡',
    tagEn: 'Analytical Chemistry / Acid-Base Equilibria',
    title: '酸鹼中和滴定 (Acid-Base Titration) 與當量點',
    titleEn: 'Acid-Base Titration & Equivalence Point',
    level: '高中化學 ～ 大學分析化學',
    levelEn: 'High School Chem ~ Univ. Analytical Chem',
    summary: '使用已知精確濃度的標準鹼液 (如 0.100 M NaOH) 滴定未知強酸檢體，透過指示劑變色與 pH 突躍曲線求得未知酸莫耳濃度。',
    summaryEn: 'Titrates an unknown strong acid with standardized 0.100 M NaOH using phenolphthalein and pH curve inflection to calculate exact molarity.',
    details: [
      '<strong>當量點公式</strong>：單質子強酸與強鹼完全中和時 <code>n(H⁺) = n(OH⁻)</code>，即 <code>M_a · V_a = M_b · V_b</code>。',
      '<strong>滴定終點與指示劑</strong>：酚酞 (Phenolphthalein) 在酸性溶液中無色，於 pH 8.2～10.0 轉為微粉紅色；強酸強鹼滴定在當量點附近 pH 會由 3 劇烈跳升至 11，半滴之差即可精準變色。'
    ],
    detailsEn: [
      '<strong>Equivalence Stoichiometry</strong>: For monoprotic strong acid + strong base, <code>n(H⁺) = n(OH⁻)</code>, so <code>M_a · V_a = M_b · V_b</code>.',
      '<strong>Endpoint & Indicator</strong>: Phenolphthalein turns faint persistent pink around pH 8.2–10.0; near equivalence, pH jumps sharply from ~3 to ~11 within a fraction of a drop.'
    ]
  },
  {
    id: 'gc-ms',
    tag: '儀器分析 / 法醫毒理學',
    tagEn: 'Instrumental Analysis / Forensic Toxicology',
    title: '氣相層析質譜儀 (GC-MS) 與分子碎片解析',
    titleEn: 'GC-MS Gas Chromatography–Mass Spectrometry',
    level: '大學分析化學 / 有機光譜學',
    levelEn: 'Univ. Analytical Chem / Spectroscopy',
    summary: '結合氣相層析 (GC) 的高解析分離能力與質譜儀 (MS) 的電子撞擊碎片指紋，是國際法醫毒理學界公認的「黃金標準」。',
    summaryEn: 'Combines capillary gas chromatographic separation with 70 eV electron-impact mass fragmentation—the gold standard in forensic toxicology.',
    details: [
      '<strong>GC 滯留時間 (Retention Time, t_R)</strong>：揮發性混合物隨惰性載氣 (He) 通過高溫毛細管柱，依沸點與極性依序分離出獨立波峰。',
      '<strong>MS 質荷比 (m/z) 與分子離子峰 (M⁺)</strong>：70 eV 高能電子束將目標分子打碎成帶正電碎片離子。最右側代表完整分子量的稱為<strong>分子離子峰 (M⁺)</strong>，訊號最強 (100%) 者為<strong>基峰 (Base Peak)</strong>，可精準比對 NIST 質譜庫。'
    ],
    detailsEn: [
      '<strong>GC Retention Time (t_R)</strong>: Volatile gases carried by helium separate in a heated capillary column by boiling point and polarity.',
      '<strong>MS m/z & Molecular Ion (M⁺)</strong>: 70 eV electron ionization creates a unique fragmentation pattern; the intact <strong>M⁺ peak</strong> gives molar mass while the 100% <strong>Base Peak</strong> confirms structure against NIST libraries.'
    ]
  },
  {
    id: 'enzyme-kinetics',
    tag: '生物化學 / 毒理藥理學',
    tagEn: 'Biochemistry / Biochemical Pharmacology',
    title: '米氏酵素動力學 (Michaelis-Menten) 與抑制劑分類',
    titleEn: 'Michaelis-Menten Kinetics & Inhibitor Classification',
    level: '大學生物化學 / 藥理學',
    levelEn: 'Univ. Biochemistry / Pharmacology',
    summary: '透過量測不同受質濃度 [S] 下的初反應速率 v₀，分析最大速率 Vmax 與米氏常數 Km 的變化，判斷神經毒劑的抑制機制並選定解毒劑。',
    summaryEn: 'Measures initial velocity v₀ across substrate concentrations [S] to track Vmax and Km shifts, diagnosing inhibitor mechanisms to pick the right antidote.',
    details: [
      '<strong>米氏方程式</strong>：<code>v₀ = (Vmax · [S]) / (Km + [S])</code>，其中 Km 為達到 ½ Vmax 所需的受質濃度，反映酵素與受質的親和力。',
      '<strong>競爭性抑制 (Competitive Inhibition)</strong>：毒物與受質競爭同一活性位點，導致表觀 <strong>Km 升高</strong>，但只要提高受質或解毒劑濃度仍可達相同 <strong>Vmax 不變</strong>。',
      '<strong>非競爭性抑制 (Non-competitive)</strong>：毒物結合異位點，使 <strong>Vmax 下降</strong> 但 <strong>Km 不變</strong>。雙倒數圖 (Lineweaver-Burk) 可一眼區分兩者交點位置！'
    ],
    detailsEn: [
      '<strong>Michaelis-Menten Equation</strong>: <code>v₀ = (Vmax · [S]) / (Km + [S])</code>, where Km is the [S] at ½ Vmax.',
      '<strong>Competitive Inhibition</strong>: Inhibitor competes at the active site—apparent <strong>Km increases</strong>, while <strong>Vmax stays unchanged</strong> (lines intersect on the Y-axis in Lineweaver-Burk plots).',
      '<strong>Non-competitive Inhibition</strong>: Binds an allosteric site—<strong>Vmax decreases</strong> while <strong>Km stays unchanged</strong> (lines intersect on the X-axis).'
    ]
  },
  {
    id: 'western-blot',
    tag: '蛋白質體學 / 免疫印跡',
    tagEn: 'Proteomics / Immunoblotting',
    title: '西方墨點法 (Western Blot) 與 SDS-PAGE 分子量鑑定',
    titleEn: 'SDS-PAGE & Western Blot (ECL Chemiluminescence)',
    level: '大學生物化學 / 分子生物學',
    levelEn: 'Univ. Biochemistry / Molecular Biology',
    summary: '先以 SDS-PAGE 依蛋白質分子量 (kDa) 分離，再電轉漬至 PVDF 膜並利用一抗／HRP 二抗與 ECL 化學發光專一偵測目標毒蛋白。',
    summaryEn: 'Separates denatured proteins by molecular weight (kDa) via SDS-PAGE, transfers to PVDF membrane, and detects target bands via Primary/HRP-Secondary antibodies + ECL.',
    details: [
      '<strong>SDS 變性與均勻負電</strong>：界面活性劑 SDS 打開蛋白質三級結構並賦予一致的負電荷密度，使泳動速率嚴格反比於分子量 (kDa)。',
      '<strong>解決 ELISA 交叉反應</strong>：當檢體含有結構相似的干擾蛋白 (68 kDa) 時，Western Blot 能同時驗證「抗體專一性」與「精確分子量 (42 kDa)」。'
    ],
    detailsEn: [
      '<strong>SDS Denaturation</strong>: SDS unfolds proteins and coats them uniformly with negative charge so migration depends strictly on molecular weight (kDa).',
      '<strong>Overcoming Cross-Reactivity</strong>: Verifies both antibody specificity and exact kDa size (42 kDa vs. 68 kDa interferent).'
    ]
  },
  {
    id: 'sanger-seq',
    tag: '基因體學 / 分子遺傳學',
    tagEn: 'Genomics / Molecular Genetics',
    title: '桑格 DNA 定序法 (Sanger Sequencing) 與點突變分析',
    titleEn: 'Sanger DNA Sequencing (ddNTP Chain Termination)',
    level: '高中選修生物 ～ 大學基因體學',
    levelEn: 'AP Biology ~ Univ. Genomics',
    summary: '利用缺乏 3\'-OH 的四色螢光雙去氧核苷酸 (ddNTP) 隨機終止 DNA 合成，經毛細管電泳與雷射讀出單鹼基解析度的 DNA 序列。',
    summaryEn: 'Uses 4 fluorescent dideoxynucleotides (ddNTPs lacking 3\'-OH) to terminate DNA extension at every base, read by capillary laser electrophoresis.',
    details: [
      '<strong>鏈終止機理</strong>：ddNTP 缺少 3\' 端羥基 (−OH)，無法與下一個核苷酸形成磷酸二酯鍵，產生相差 1 nt 的完整片段階梯。',
      '<strong>錯義突變 (Missense Mutation)</strong>：單一鹼基置換 (如 GGA → AGA) 會改變轉譯出的胺基酸 (Gly → Arg)，賦予工程菌異常產毒能力。'
    ],
    detailsEn: [
      '<strong>Chain Termination</strong>: Without a 3\'-OH group, ddNTP halts DNA polymerase, yielding a single-base ladder sorted by capillary electrophoresis.',
      '<strong>Missense Mutation</strong>: A single nucleotide swap (GGA → AGA) alters the encoded amino acid (Gly → Arg), creating a traceable genetic signature.'
    ]
  },
  {
    id: 'polarimetry',
    tag: '有機立體化學 / 藥物化學',
    tagEn: 'Stereochemistry / Medicinal Chemistry',
    title: '旋光儀 (Polarimetry) 與手性對映異構物 (Enantiomers)',
    titleEn: 'Optical Polarimetry & Chiral Enantiomers',
    level: '大學有機化學 / 藥物化學',
    levelEn: 'Univ. Organic & Medicinal Chemistry',
    summary: '一對手性鏡像異構物 (R)/(S) 擁有完全相同的熔點、TLC Rf 與質譜，唯獨使平面偏振光朝相反方向旋轉，可用旋光儀精準區分救命藥與致命毒物。',
    summaryEn: 'Chiral enantiomers (R)/(S) share identical melting points, TLC Rf, and mass spectra—only their opposite rotation of plane-polarized light distinguishes medicine from poison.',
    details: [
      '<strong>比旋光度公式</strong>：<code>[α] = α / (l · c)</code>，其中 α 為觀測旋光角，l 為樣品管長 (dm)，c 為濃度 (g/mL)。右旋標為 (+)，左旋標為 (−)。',
      '<strong>消旋混合物 (Racemic Mixture)</strong>：等量 (50:50) 的 (R) 與 (S) 異構物旋光效應互相抵銷，觀測旋光度為 0°。'
    ],
    detailsEn: [
      '<strong>Specific Rotation</strong>: <code>[α] = α / (l · c)</code>, where α is observed rotation, l is path length (dm), and c is concentration (g/mL).',
      '<strong>Racemic Mixture</strong>: A 50:50 mixture of (R) and (S) cancels out optical rotation to 0°.'
    ]
  }
];

const CASES = [
  // =========================================================================
  // CASE 01
  // =========================================================================
  {
    id: 'case1',
    code: 'CASE 01',
    title: '毒宴的微笑',
    titleEn: 'Smile at the Poisoned Banquet',
    subtitle: '慈善晚宴 Sweet-X 毒殺事件',
    subtitleEn: 'Charity Gala Sweet-X Neurotoxin Case',
    labType: 'elisa',
    labName: '夾心法 ELISA 免疫定量分析',
    labNameEn: 'Sandwich ELISA Quantitative Immunoassay',
    difficulty: '★ ★ ☆',
    scienceTags: ['Sandwich ELISA', 'HRP-TMB', 'OD450'],
    briefing: '年度慈善晚宴上，奎姆比市長在品嚐甜點後突然過敏性休克昏迷！體內檢出非法合成甜味劑「Sweet-X」。嫌犯鎖定兩位受邀糕點師，而現場似乎出現了「黑鴉組織 (NOIR)」的蹤跡…',
    briefingEn: 'At the Annual Charity Gala, Mayor Quimby collapsed into anaphylactic shock after tasting dessert! Toxicology detected the banned sweetener "Sweet-X". Two pastry chefs are suspects—and the NOIR syndicate left a hidden trace.',
    introDialogues: [
      { speaker: 'soma', text: '奎姆比市長剛吃下晚宴甜點就休克倒地……醫院證實是致命人工甜味劑「Sweet-X」引發的急性免疫風暴。', textEn: 'Mayor Quimby collapsed right after dessert… Doctors confirmed an acute immune shock triggered by the illegal sweetener "Sweet-X".' },
      { speaker: 'rin', text: '蒼真，我已經將兩位嫌疑糕點師的作品拆解為「麵團/餅皮」與「內餡/糖霜」四組檢體！進實驗室前先仔細勘查宴會現場吧。', textEn: 'Soma, I separated both suspects’ desserts into dough/crust vs. filling/glaze samples! Let’s inspect the banquet table before entering the lab.' },
      { speaker: 'soma', text: '沒錯，試著切換「UV 紫外燈」掃描甜點桌，黑鴉組織的人最喜歡留下挑釁的暗號。', textEn: 'Agreed. Switch to the UV 365nm Lamp to scan the dessert table—NOIR operatives love leaving hidden calling cards.' }
    ],
    sceneKey: 'banquet',
    requiredClues: ['c1_pie', 'c1_cake', 'c1_card'],
    hotspots: [
      {
        id: 'c1_pie', x: 24, y: 74,
        label: '主廚亞倫的蘋果派', labelEn: "Chef Alan's Apple Pie",
        modeRequired: 'any',
        evidenceTitle: '檢體 A：蘋果派 (餅皮與內餡)', evidenceTitleEn: 'Sample A: Apple Pie (Crust & Filling)',
        evidenceDesc: '主廚亞倫端給市長的招牌蘋果派，外觀無異狀。已採集「餅皮 (Al Crust)」與「蘋果內餡 (Al Filling)」送交 ELISA 實驗室。',
        evidenceDescEn: 'Chef Alan’s signature apple pie. Sterile swabs of both Crust and Apple Filling were collected for Sandwich ELISA.',
        dialogue: { speaker: 'rin', text: '蘋果派的餅皮與蘋果內餡都已經無菌採樣完成，表面聞起來只有肉桂與焦糖味。', textEn: 'Both crust and apple filling are sampled—only cinnamon and caramel notes detected by smell.' }
      },
      {
        id: 'c1_glass', x: 49, y: 78,
        label: '打翻的香檳杯', labelEn: 'Overturned Champagne Glass',
        modeRequired: 'any',
        evidenceTitle: '打翻的香檳杯與餐巾', evidenceTitleEn: 'Spilled Champagne Flute',
        evidenceDesc: '市長休克瞬間打翻的酒杯。杯緣僅有微量香檳殘留，無毒物反應，證實毒物來自固體甜點而非飲品。',
        evidenceDescEn: 'Knocked over as the Mayor collapsed. Residue tests negative for Sweet-X, confirming the toxin was in a dessert.',
        dialogue: { speaker: 'soma', text: '酒杯是在他咬下第二口甜點後才摔落的。看來毒物確實藏在糕點之中。', textEn: 'The glass fell after his second bite of dessert. The poison is definitely inside one of the pastries.' }
      },
      {
        id: 'c1_cake', x: 74, y: 72,
        label: '貝蒂的香草年輪蛋糕', labelEn: "Betty's Vanilla Bundt Cake",
        modeRequired: 'any',
        evidenceTitle: '檢體 B：香草蛋糕 (蛋糕體與糖霜)', evidenceTitleEn: 'Sample B: Bundt Cake (Dough & Glaze)',
        evidenceDesc: '甜點師貝蒂特製的香草年輪蛋糕。UV 365nm 照射下糖霜表層出現微弱藍光！已採集「蛋糕體」與「香草糖霜」。',
        evidenceDescEn: 'Patissier Betty’s vanilla bundt cake. Under UV 365nm, the glaze faintly fluoresces! Both Cake Dough and Vanilla Glaze were sampled.',
        dialogue: { speaker: 'soma', text: '這層香草糖霜的光澤有點太過均勻了……凜，務必把蛋糕體與表層糖霜分開做 ELISA 夾心檢測！', textEn: 'That glaze looks unusually glossy… Rin, make sure to assay the cake dough and the glaze separately!' }
      },
      {
        id: 'c1_card', x: 87, y: 88,
        label: '黑色羽毛卡片', labelEn: 'Black Calling Card',
        modeRequired: 'uv',
        evidenceTitle: '黑鴉組織暗號卡 (UV 顯影)', evidenceTitleEn: 'NOIR Syndicate Card (UV Revealed)',
        evidenceDesc: '藏在桌布陰影下的黑色卡片，在 365nm UV 燈下顯現隱形墨水「SWEET-X #01」。證明這是黑鴉組織的實戰測試！',
        evidenceDescEn: 'A black card hidden on the table reveals invisible UV ink "SWEET-X #01"—proof of a live NOIR syndicate field test.',
        dialogue: { speaker: 'soma', text: '找到了！「SWEET-X #01」……黑鴉組織把這場慈善晚宴當成了新型毒物的實戰測試場！', textEn: 'Found it! "SWEET-X #01"… The NOIR syndicate used this gala as a live proving ground!' }
      }
    ],
    suspects: [
      {
        id: 'alan', name: '主廚 亞倫 (Chef Alan)', nameEn: 'Chef Alan',
        role: '老字號法式主廚', roleEn: 'Veteran French Chef',
        alibi: '「我的蘋果派全程由兩名學徒看著出爐！我雖然和市長有口角，但絕不可能下毒！」',
        alibiEn: '"Two apprentices watched my pie bake start to finish! I argued with the Mayor, yes, but I would never poison food!"',
        motive: '餐廳曾因市長推動的都更案面臨拆遷危機。',
        motiveEn: 'His restaurant faced demolition under the Mayor’s redevelopment plan.'
      },
      {
        id: 'betty', name: '甜點師 貝蒂 (Patissier Betty)', nameEn: 'Patissier Betty',
        role: '新銳分子料理甜點師', roleEn: 'Molecular Pastry Chef',
        alibi: '「我的香草蛋糕用傳統香草莢烘焙！最後淋糖霜時我是一個人在後台完成的，因為那是獨家秘方！」',
        alibiEn: '"My cake uses pure vanilla bean! Only the final glaze pour was done completely alone backstage—it’s my secret recipe!"',
        motive: '近期欠下巨額債務，傳聞暗中收受神秘金主的「特製糖漿」贊助。',
        motiveEn: 'Heavily in debt and rumored to accept "specialty syrup" from a mysterious patron.'
      }
    ],
    deduction: {
      intro: '微孔盤的顯色與 OD₄₅₀ 吸光度數據已經無可辯駁！揭穿這場毒宴的真相吧！',
      introEn: 'The microplate colors and OD₄₅₀ readings leave no room for doubt. Expose the truth behind the poisoned banquet!',
      steps: [
        {
          question: '第一步【科學證據】：在通過對照組驗證的 Sandwich ELISA 中，哪一項檢體呈現強陽性 (深藍/高 OD₄₅₀)？',
          questionEn: 'Step 1 [Scientific Evidence]: In the validated Sandwich ELISA, which sample tested strongly positive (deep blue / high OD₄₅₀)?',
          options: [
            { id: 'a', text: '主廚亞倫的蘋果派內餡 (Al\'s Filling)', textEn: "Chef Alan's Apple Filling", correct: false, feedback: '亞倫的餅皮與內餡孔洞皆維持無色，OD₄₅₀ 接近 0！', feedbackEn: 'Alan’s crust and filling wells stayed clear with OD₄₅₀ near zero!' },
            { id: 'b', text: '貝蒂的香草年輪蛋糕麵團 (Betty\'s Cake)', textEn: "Betty's Bundt Cake Dough", correct: false, feedback: '蛋糕麵團本身是陰性！毒物不是在烘焙前混入的。', feedbackEn: 'The cake dough itself is negative! The toxin was not mixed prior to baking.' },
            { id: 'c', text: '貝蒂的香草糖霜 (Betty\'s Glaze)', textEn: "Betty's Vanilla Glaze", correct: true, feedback: '正解！只有陽性對照組與「貝蒂的香草糖霜」產生 HRP-TMB 強烈顯色反應！', feedbackEn: 'Correct! Only the Positive Control and Betty’s Vanilla Glaze triggered strong HRP-TMB conversion!' }
          ]
        },
        {
          question: '第二步【破除偽證】：為什麼「蛋糕麵團陰性、唯獨糖霜陽性」能直接擊破兇手的辯詞？',
          questionEn: 'Step 2 [Shatter the Alibi]: Why does "Cake Dough Negative / Glaze Positive" fatally contradict the suspect’s alibi?',
          options: [
            { id: 'a', text: '因為糖霜是烘焙完成後由貝蒂「獨自在後台」淋上去的，別人根本沒機會動手腳！', textEn: 'Betty admitted she poured the glaze completely alone backstage—meaning no one else had access!', correct: true, feedback: '一針見血！她的獨家秘方說詞反而鎖死了她單獨下毒的鐵證！', feedbackEn: 'Bullseye! Her "secret recipe alone backstage" excuse traps her completely!' },
            { id: 'b', text: '因為陰性對照組沒有洗乾淨。', textEn: 'Because the negative control wasn’t washed.', correct: false, feedback: '若未洗淨會造成全盤假陽性，而非單獨糖霜變色。', feedbackEn: 'Skipping the wash causes false positives across the whole plate, not just the glaze.' }
          ]
        },
        {
          question: '第三步【指認真兇】：誰收受了黑鴉組織 (NOIR) 的「特製糖漿」，毒害了奎姆比市長？',
          questionEn: 'Step 3 [Name the Culprit]: Who accepted NOIR’s "specialty syrup" and poisoned Mayor Quimby?',
          options: [
            { id: 'alan', text: '主廚 亞倫 (Chef Alan)', textEn: 'Chef Alan', correct: false, feedback: '亞倫的檢體完全清白！', feedbackEn: 'Alan’s samples are completely clean!' },
            { id: 'betty', text: '甜點師 貝蒂 (Patissier Betty)', textEn: 'Patissier Betty', correct: true, feedback: '真相只有一個！貝蒂，妳替黑鴉組織測試了 SWEET-X #01 神經毒劑！', feedbackEn: 'There is only one truth! Betty, you tested NOIR’s SWEET-X #01 toxin!' }
          ]
        }
      ],
      epilogue: [
        { speaker: 'soma', text: '貝蒂已經認罪，她坦承是一名戴著黑色禮帽、代號「苦艾 (Absinthe)」的神秘人物交給她那瓶糖漿。', textEn: 'Betty confessed—a black-fedora operative codenamed "Absinthe" gave her the toxin syrup.' },
        { speaker: 'absinthe', text: '（遠處大廈天台）呵呵……沒想到警方身邊藏著這麼敏銳的小偵探。不過，Sweet-X 只是開胃菜罷了……', textEn: '(From a distant rooftop) Heh… what a sharp young detective. Still, Sweet-X was merely an appetizer…' },
        { speaker: 'rin', text: '蒼真！大學生技中心剛剛發生了密室命案，死者生前似乎正在破解黑鴉資料庫！我們立刻出發！', textEn: 'Soma! A locked-room murder just occurred at the university biolab—the victim was decrypting NOIR files!' }
      ],
      scienceSummary: '本案運用 Sandwich ELISA（夾心酵素免疫分析）：Capture Ab 專一捕獲 Sweet-X 抗原，HRP 標記之 Detect Ab 形成夾心複合物，徹底洗滌去除游離酶後加入 TMB/H₂O₂ 催化顯色，並以 H₂SO₄ 終止反應讀取 OD₄₅₀ 吸光度。',
      scienceSummaryEn: 'Sandwich ELISA captures Sweet-X via Capture Ab, binds HRP-Detection Ab, washes away free enzyme to prevent false positives, develops color with TMB/H₂O₂, and quantifies OD₄₅₀ after H₂SO₄ Stop Solution.'
    }
  },

  // =========================================================================
  // CASE 02
  // =========================================================================
  {
    id: 'case2',
    code: 'CASE 02',
    title: '密室的隱形血跡',
    titleEn: 'Invisible Blood in the Locked Lab',
    subtitle: '生技實驗室 DNA 電泳追兇',
    subtitleEn: 'Biolab Luminol & DNA Gel Electrophoresis',
    labType: 'gel',
    labName: 'PCR 擴增與瓊脂糖凝膠電泳',
    labNameEn: 'PCR Amplification & Agarose Gel Electrophoresis',
    difficulty: '★ ★ ★',
    scienceTags: ['Luminol', 'PCR', 'Gel Electrophoresis'],
    briefing: '聖星大學生技所研究員「佐伯」陳屍於反鎖的生化實驗室。兇手用漂白水擦拭現場企圖製造無痕密室。利用魯米諾揪出隱形血跡，再以 PCR 與凝膠電泳比對 DNA 指紋！',
    briefingEn: 'Researcher Saeki was found dead inside a locked university biolab. The killer scrubbed the floor with bleach to fake a bloodless scene. Use Luminol to reveal hidden blood, then match DNA via PCR & Agarose Gel Electrophoresis!',
    introDialogues: [
      { speaker: 'rin', text: '佐伯研究員倒在實驗室裡，現場聞起來有刺鼻的漂白水味，肉眼完全看不到血跡……', textEn: 'Saeki is dead inside the lab, and the air reeks of bleach—no blood is visible to the naked eye…' },
      { speaker: 'soma', text: '血紅素裡的亞鐵離子 (Fe²⁺) 即使被漂白稀釋，依然能催化魯米諾發出藍光！切換「魯米諾噴霧」掃描地板與實驗台！', textEn: 'Even after bleach cleanup, iron (Fe²⁺) in hemoglobin still catalyzes Luminol chemiluminescence! Switch to Luminol Spray!' }
    ],
    sceneKey: 'biolab',
    requiredClues: ['c2_blood', 'c2_coat', 'c2_pc'],
    hotspots: [
      {
        id: 'c2_pc', x: 38, y: 40,
        label: '亮著的電腦終端', labelEn: 'Glowing Computer Terminal',
        modeRequired: 'any',
        evidenceTitle: '實驗室電腦紀錄 (22:15)', evidenceTitleEn: 'Lab Terminal Log (22:15)',
        evidenceDesc: '螢幕顯示 22:15 門禁鎖定前，死者正在備份名為「NOIR_DATA_BACKUP」的加密資料，隨即遭到襲擊。',
        evidenceDescEn: 'Shows Saeki backing up "NOIR_DATA_BACKUP" at 22:15 right before being attacked.',
        dialogue: { speaker: 'soma', text: '22:15 的存取紀錄……死者顯然發現了實驗室裡藏著黑鴉組織的內鬼！', textEn: '22:15 access log… Saeki uncovered a NOIR mole right inside this laboratory!' }
      },
      {
        id: 'c2_chair', x: 23, y: 78,
        label: '翻倒的辦公椅', labelEn: 'Overturned Office Chair',
        modeRequired: 'any',
        evidenceTitle: '激烈掙扎痕跡', evidenceTitleEn: 'Signs of Struggle',
        evidenceDesc: '辦公椅翻倒且有刮痕，顯示死者曾與兇手近身搏鬥，兇手本人極可能也在搏鬥中受傷流血。',
        evidenceDescEn: 'Scuffed overturned chair proves a struggle—the killer likely bled during the scuffle.',
        dialogue: { speaker: 'rin', text: '從打鬥痕跡來看，兇手在搶奪硬碟時應該也被碎玻璃劃傷了！', textEn: 'Judging from the struggle, the culprit was likely cut by shattered glassware!' }
      },
      {
        id: 'c2_blood', x: 52, y: 82,
        label: '發光的隱形血跡', labelEn: 'Glowing Hidden Blood',
        modeRequired: 'luminol',
        evidenceTitle: '魯米諾顯影：地板拖曳血跡', evidenceTitleEn: 'Luminol Match: Bleached Drag Trail',
        evidenceDesc: '噴灑魯米諾與過氧化氫後發出強烈藍光！證實此處曾有大量出血並遭漂白水刻意擦拭。',
        evidenceDescEn: 'Emits intense 425 nm blue glow under Luminol + H₂O₂, proving blood was bleached away.',
        dialogue: { speaker: 'soma', text: '漂亮！Fe²⁺ 催化魯米諾釋放 425nm 藍光——這間密室是蓄意偽裝的現場！', textEn: 'Bingo! Fe²⁺ catalyzed a 425 nm Luminol glow—this locked room was staged!' }
      },
      {
        id: 'c2_coat', x: 78, y: 54,
        label: '桌角勾破的實驗袍碎布', labelEn: 'Torn Lab Coat Scrap',
        modeRequired: 'luminol',
        evidenceTitle: '關鍵 DNA 樣本：兇手微量血跡 (Sample X)', evidenceTitleEn: 'Key DNA Evidence: Sample X',
        evidenceDesc: '勾在桌角的白色碎布上，魯米諾偵測出與死者位置分離的兩滴微弱血斑！已送往 PCR 擴增準備進行電泳。',
        evidenceDescEn: 'Torn lab-coat fabric snagged on the bench bears two Luminol-positive drops separate from the victim—ready for PCR!',
        dialogue: { speaker: 'rin', text: '這兩滴血一定是兇手逃離時留下的！馬上用 PCR 擴增這份微量 DNA！', textEn: 'Those drops must belong to the fleeing killer! Let’s amplify Sample X via PCR!' }
      }
    ],
    suspects: [
      {
        id: 'lin', name: '林 教授 (Prof. Lin)', nameEn: 'Prof. Lin',
        role: '生技所計畫主持人', roleEn: 'Principal Investigator',
        alibi: '「22:00 我就離開大樓去參加晚宴了，手上的小傷口是切牛排劃到的。」',
        alibiEn: '"I left at 22:00 for a gala dinner; this cut happened slicing steak."',
        motive: '研究經費來源可疑，疑似暗中接受黑鴉資助。', motiveEn: 'Suspicious research funding linked to NOIR shell firms.'
      },
      {
        id: 'gao', name: '高 助教 (TA Gao)', nameEn: 'TA Gao',
        role: '實驗室門禁管理員', roleEn: 'Lab Keycard Admin',
        alibi: '「我一直在隔壁無菌室配培養基，根本沒進主實驗室。但我確實有備用磁卡。」',
        alibiEn: '"I was preparing media next door all night, though I do hold the spare keycard."',
        motive: '曾因實驗數據造假被死者嚴厲警告。', motiveEn: 'Reprimanded by Saeki for data fabrication.'
      },
      {
        id: 'kuroda', name: '黑田 研究員 (Dr. Kuroda)', nameEn: 'Dr. Kuroda',
        role: '外聘毒理客座研究員', roleEn: 'Visiting Toxicology Researcher',
        alibi: '「案發時我在地下停車場講電話，實驗袍袖口破掉是因為勾到車門。」',
        alibiEn: '"I was on a phone call in the underground garage; my coat tore on a car door."',
        motive: '三個月前空降進入實驗室，背景資料高度保密。', motiveEn: 'Recruited three months ago with a classified background.'
      }
    ],
    deduction: {
      intro: 'UV 透射儀已經點亮了 SYBR Safe 螢光條帶！DNA 的分子指紋絕不會說謊，揪出內鬼吧！',
      introEn: 'The UV transilluminator lit up the SYBR Safe DNA bands! Molecular fingerprints never lie—expose the mole!',
      steps: [
        {
          question: '第一步【電泳原理】：為什麼 DNA 片段會由負極 (−) 往正極 (+) 移動，且 280 bp 比 850 bp 跑得更遠？',
          questionEn: 'Step 1 [Electrophoresis Physics]: Why does DNA migrate from (−) to (+) with 280 bp traveling farther than 850 bp?',
          options: [
            { id: 'a', text: 'DNA 含帶負電的磷酸骨架被正極吸引；片段越短受到凝膠網孔阻力越小、泳動越快。', textEn: 'Negatively charged phosphate backbones pull DNA toward (+); shorter fragments face less gel pore resistance.', correct: true, feedback: '完全正確！這正是分子生物學依鹼基對長度分離 DNA 的核心機制。', feedbackEn: 'Spot on! That’s the core principle of agarose gel size separation.' },
            { id: 'b', text: 'DNA 帶正電被負極吸引，長片段較重跑較快。', textEn: 'DNA is positive and heavier fragments fall faster.', correct: false, feedback: '正好相反！DNA 磷酸骨架帶負電，且短片段才跑得快。', feedbackEn: 'Opposite! Phosphate groups are negative, and shorter bands migrate faster.' }
          ]
        },
        {
          question: '第二步【圖譜比對】：現場碎布血跡 (Sample X) 的三條 STR 條帶 (850 / 520 / 280 bp) 與哪位嫌疑人 100% 吻合？',
          questionEn: 'Step 2 [Band Matching]: Which suspect matches Sample X’s three STR bands (850 / 520 / 280 bp)?',
          options: [
            { id: 'lin', text: '林 教授 (900 / 610 / 350 bp)', textEn: 'Prof. Lin (900 / 610 / 350 bp)', correct: false, feedback: '條帶位置明顯不符！', feedbackEn: 'Band sizes do not match!' },
            { id: 'gao', text: '高 助教 (760 / 480 / 210 bp)', textEn: 'TA Gao (760 / 480 / 210 bp)', correct: false, feedback: '高助教的片段長度偏短！', feedbackEn: 'Gao’s fragments are shorter than Sample X!' },
            { id: 'kuroda', text: '黑田 研究員 (850 / 520 / 280 bp)', textEn: 'Dr. Kuroda (850 / 520 / 280 bp)', correct: true, feedback: '完美吻合！三組 STR 條帶與現場血跡 X 完全一致！', feedbackEn: '100% match! All three STR bands align identically!' }
          ]
        },
        {
          question: '第三步【擊碎不在場證明】：黑田辯稱袖口勾到車門，我們該如何將他定罪？',
          questionEn: 'Step 3 [Shatter the Alibi]: How does the evidence shatter Kuroda’s "car door" excuse?',
          options: [
            { id: 'a', text: '勾破的白色碎布就留在反鎖的實驗室桌角，且沾有黑田本人的血跡 DNA！', textEn: 'The torn coat scrap was snagged right inside the locked lab and carries Kuroda’s own DNA!', correct: true, feedback: '真相只有一個！黑田，你就是潛伏在生技所的黑鴉內鬼！', feedbackEn: 'There is only one truth! Kuroda, you are the NOIR mole!' },
            { id: 'b', text: '因為只有黑田有停車證。', textEn: 'Because only Kuroda has a parking pass.', correct: false, feedback: '請結合碎布物證與 DNA 鑑定結果！', feedbackEn: 'Cite the torn lab coat scrap and DNA match!' }
          ]
        }
      ],
      epilogue: [
        { speaker: 'soma', text: '我們截獲了黑田發給「苦艾 (Absinthe)」的最後一封加密訊息……', textEn: 'We intercepted Kuroda’s final encrypted message to Absinthe…' },
        { speaker: 'rin', text: '解密了！今晚 23:00，「苦艾」將親自現身「星穹天文台 VIP 晚宴」執行毒殺計畫！', textEn: 'Decrypted! Tonight at 23:00, Absinthe will appear in person at the Starlight Observatory VIP Lounge!' }
      ],
      scienceSummary: '本案結合魯米諾化學發光 (Fe²⁺ 催化 H₂O₂ 釋放 425 nm 藍光)、PCR 三段溫控擴增 (95°C / 58°C / 72°C) 與瓊脂糖凝膠電泳 (負電 DNA 往正極泳動，依 bp 大小分離) 鎖定真兇。',
      scienceSummaryEn: 'Combines Luminol chemiluminescence (425 nm blue glow), 3-step PCR thermal cycling (95°C/58°C/72°C), and Agarose Gel Electrophoresis (anodic migration sorted by bp size).'
    }
  },

  // =========================================================================
  // CASE 03
  // =========================================================================
  {
    id: 'case3',
    code: 'CASE 03',
    title: '黑鴉的終極毒藥',
    titleEn: "The Crow's Alkaloid",
    subtitle: '星穹天文台 TLC 層析對決',
    subtitleEn: 'Observatory VIP Lounge TLC & Rf Assay',
    labType: 'tlc',
    labName: '薄層層析法 (TLC) 與 Rf 毒理鑑定',
    labNameEn: 'Thin-Layer Chromatography (TLC) & Rf Analysis',
    difficulty: '★ ★ ★ ★',
    scienceTags: ['TLC', 'Rf Value', 'UV 254nm'],
    briefing: '在星穹天文台 VIP 廳，國際檢察官舉杯後突發神經麻痺倒下。警方從三名可疑人士身上扣押了三瓶不明液體。利用薄層層析法 (TLC) 精準計算 Rf 值，揭穿「苦艾」的偽裝！',
    briefingEn: 'In the Starlight Observatory VIP Lounge, an international prosecutor collapsed after sipping red wine. Three suspects carry mystery vials. Use Thin-Layer Chromatography (TLC) and Rf values to unmask Absinthe!',
    introDialogues: [
      { speaker: 'absinthe', text: '歡迎來到星穹天文台，小偵探。這裡有三個嫌疑瓶，你能用化學證明哪一瓶才是紅酒裡的真毒嗎？', textEn: 'Welcome to the observatory, little detective. Three suspect vials sit before you—can chemistry prove which holds the real wine poison?' },
      { speaker: 'soma', text: '苦艾，分子的極性與層析比移值 (Rf) 是無法偽造的物理常數！凜，用 UV 燈搜查現場後立刻進行 TLC！', textEn: 'Absinthe, polarity and Rf values cannot be forged! Rin, scan the lounge under UV then run TLC!' }
    ],
    sceneKey: 'observatory',
    requiredClues: ['c3_wine', 'c3_ampoule', 'c3_cufflink'],
    hotspots: [
      {
        id: 'c3_keypad', x: 12, y: 50,
        label: 'VIP 門禁電子鎖', labelEn: 'VIP Electronic Keypad',
        modeRequired: 'any',
        evidenceTitle: '門禁紀錄：僅三人進出吧台', evidenceTitleEn: 'Access Log: Three Bar Visitors',
        evidenceDesc: '系統顯示案發前 10 分鐘內，僅有侍酒師「雷歐」、名媛「薇薇安」與神秘賓客「銀髮紳士」曾靠近紅酒醒酒器。',
        evidenceDescEn: 'Only Sommelier Leo, Socialite Vivian, and the Silver-Haired Guest approached the wine decanter in the last 10 minutes.',
        dialogue: { speaker: 'soma', text: '進出吧台的只有這三個人，苦艾的偽裝一定就在他們之中！', textEn: 'Only those three approached the bar—Absinthe is hiding among them!' }
      },
      {
        id: 'c3_wine', x: 56, y: 64,
        label: '紅酒醒酒器與酒杯', labelEn: 'Wine Decanter & Glass',
        modeRequired: 'any',
        evidenceTitle: '核心檢體：毒酒萃取液 (Wine Extract)', evidenceTitleEn: 'Core Sample: Wine Extract',
        evidenceDesc: '從中毒紅酒中以乙酸乙酯萃取出的未知生物鹼殘留液，作為 TLC 層析的比對目標。',
        evidenceDescEn: 'Ethyl-acetate extract from the poisoned wine containing the unknown alkaloid toxin.',
        dialogue: { speaker: 'rin', text: '已去除紅酒色素干擾，準備點樣在矽膠 TLC 板上！', textEn: 'Wine pigments removed—ready to spot onto the silica TLC plate!' }
      },
      {
        id: 'c3_ampoule', x: 25, y: 87,
        label: '地毯邊的碎裂安瓿瓶', labelEn: 'Shattered Glass Ampoule',
        modeRequired: 'uv',
        evidenceTitle: '碎裂玻璃安瓿瓶 (微量結晶)', evidenceTitleEn: 'Shattered Micro-Ampoule',
        evidenceDesc: 'UV 燈下呈現強烈螢光反應，瓶身極薄，可藏於袖口捏碎下毒。',
        evidenceDescEn: 'Fluoresces under UV; ultra-thin glass designed to be crushed discreetly.',
        dialogue: { speaker: 'soma', text: '這種客製化的薄壁安瓿瓶……果然是黑鴉組織的慣用手法！', textEn: 'Custom thin-walled ampoules… classic NOIR syndicate tradecraft!' }
      },
      {
        id: 'c3_cufflink', x: 80, y: 84,
        label: '掉落的銀色黑鴉袖扣', labelEn: 'Dropped Silver Cufflink',
        modeRequired: 'uv',
        evidenceTitle: '沾有螢光毒粉的黑鴉袖扣', evidenceTitleEn: 'Toxin-Dusted Raven Cufflink',
        evidenceDesc: '刻有黑鴉紋章的銀色袖扣，UV 燈下縫隙卡著與安瓿瓶相同的微晶毒粉！',
        evidenceDescEn: 'Silver cufflink bearing a raven crest; UV reveals the same fluorescent toxin crystals in its seam!',
        dialogue: { speaker: 'soma', text: '袖扣縫隙裡沾滿了微晶毒粉！只要 TLC 證明哪個嫌疑瓶的 Rf 與紅酒一致，就能一舉將苦艾將軍！', textEn: 'Toxin powder in the cufflink seam! Once TLC matches the Rf value, Absinthe is cornered!' }
      }
    ],
    suspects: [
      { id: 'leo', name: '侍酒師 雷歐', nameEn: 'Sommelier Leo', role: '首席侍酒師', roleEn: 'Head Sommelier', alibi: '「隨身瓶只是肉桂丁香香料萃取液！」', alibiEn: '"My vial is just cinnamon-clove aroma extract!"', motive: '扣押物：Vial A（棕色香料瓶）。', motiveEn: 'Seized item: Vial A (amber spice vial).' },
      { id: 'sherry', name: '名媛 薇薇安', nameEn: 'Vivian', role: '製藥千金', roleEn: 'Pharma Heiress', alibi: '「那只是醫生開的散瞳眼藥水（含微量阿托品）！」', alibiEn: '"That’s just my prescribed atropine eye drops!"', motive: '扣押物：Vial B（透明滴眼瓶）。', motiveEn: 'Seized item: Vial B (eye-drop bottle).' },
      { id: 'guest', name: '銀髮紳士（偽裝者）', nameEn: 'Silver-Haired Guest', role: '神秘賓客', roleEn: 'Mysterious Guest', alibi: '「銀色隨身瓶裡裝的是薄荷漱口精罷了。」', alibiEn: '"My silver flask only holds mint breath concentrate."', motive: '扣押物：Vial C，且左手袖口缺少一枚銀色袖扣！', motiveEn: 'Seized: Vial C, and missing one silver cufflink!' }
    ],
    deduction: {
      intro: 'UV 254nm 下的矽膠 TLC 板已經顯現出暗斑！揭開「苦艾 (Absinthe)」的真面目！',
      introEn: 'The UV 254nm quenching spots are crystal clear! Unmask Absinthe!',
      steps: [
        {
          question: '第一步【層析計算】：展開液前沿為 10.0 cm，毒酒萃取液與 NOIR-V 標準品上升 7.4 cm，Rf 值為何？',
          questionEn: 'Step 1 [Rf Calculation]: Solvent front = 10.0 cm; Wine Extract & NOIR-V Std moved 7.4 cm. What is Rf?',
          options: [
            { id: 'a', text: 'Rf = 0.26', textEn: 'Rf = 0.26', correct: false, feedback: 'Rf = d_spot / d_solvent = 7.4 / 10.0！', feedbackEn: 'Rf = d_spot / d_solvent = 7.4 / 10.0!' },
            { id: 'b', text: 'Rf = 0.74（極性較低，與流動相親和力較高）', textEn: 'Rf = 0.74 (less polar, higher affinity for mobile phase)', correct: true, feedback: '精準無誤！Rf = 0.74 與 NOIR-V 標準品完全一致！', feedbackEn: 'Exact! Rf = 0.74 matches the NOIR-V toxin standard!' },
            { id: 'c', text: 'Rf = 1.35', textEn: 'Rf = 1.35', correct: false, feedback: 'Rf 恆介於 0 與 1 之間！', feedbackEn: 'Rf can never exceed 1.0!' }
          ]
        },
        {
          question: '第二步【排除干擾】：名媛薇薇安的 Vial B 出現 Rf = 0.32 的暗斑，代表什麼？',
          questionEn: 'Step 2 [Rule Out Interference]: Vivian’s Vial B shows Rf = 0.32. What does this prove?',
          options: [
            { id: 'a', text: 'Vial B 與阿托品標準品 (Rf = 0.32) 吻合，確為普通眼藥水，非本案毒藥。', textEn: 'It matches Atropine Std (Rf = 0.32)—confirming harmless eye drops, not the wine poison.', correct: true, feedback: '冷靜的科學判斷！成功排除無辜者！', feedbackEn: 'Sharp forensic elimination!' },
            { id: 'b', text: 'Vial B 就是毒藥，只是被稀釋了。', textEn: 'It’s the poison, just diluted.', correct: false, feedback: '同一化合物在相同條件下 Rf 值是固定常數！', feedbackEn: 'Dilution does not alter a compound’s characteristic Rf!' }
          ]
        },
        {
          question: '第三步【終極指認】：哪位嫌疑人的隨身瓶呈現 Rf = 0.74 且 λmax = 285 nm，他就是「苦艾 (Absinthe)」？',
          questionEn: 'Step 3 [Unmask Absinthe]: Whose vial yields Rf = 0.74 and λmax = 285 nm?',
          options: [
            { id: 'leo', text: '侍酒師 雷歐 (Vial A, Rf = 0.55)', textEn: 'Sommelier Leo (Vial A, Rf = 0.55)', correct: false, feedback: 'Vial A 的 Rf 不符！', feedbackEn: 'Vial A does not match Rf 0.74!' },
            { id: 'sherry', text: '名媛 薇薇安 (Vial B, Rf = 0.32)', textEn: 'Vivian (Vial B, Rf = 0.32)', correct: false, feedback: 'Vial B 是阿托品眼藥水！', feedbackEn: 'Vial B is atropine!' },
            { id: 'guest', text: '銀髮紳士 (Vial C, Rf = 0.74) —— 真正的「苦艾」！', textEn: 'Silver-Haired Guest (Vial C, Rf = 0.74) — Absinthe!', correct: true, feedback: '真相永遠只有一個！Vial C 與黑鴉袖扣徹底揭穿了你的偽裝，苦艾！', feedbackEn: 'There is only one truth! Vial C and the cufflink expose you, Absinthe!' }
          ]
        }
      ],
      epilogue: [
        { speaker: 'absinthe', text: '精彩的層析數據！白羽蒼真，我記住你了……不過我們很快會再見的！（啟動煙霧彈逃逸）', textEn: 'Splendid chromatography! I’ll remember your name, Shirohane Soma… we will meet again! (Vanishes in smoke)' },
        { speaker: 'rin', text: '我們保住了檢察官，還繳獲了 NOIR-V 樣本！', textEn: 'We saved the prosecutor and secured the NOIR-V sample!' }
      ],
      scienceSummary: '本案運用薄層層析法 (TLC)：極性矽膠板為固定相、有機溶劑為流動相，計算比移值 Rf = d_spot / d_solvent (= 0.74)，輔以 UV 254nm 螢光淬滅與紫外光譜 λmax = 285 nm 確證毒物。',
      scienceSummaryEn: 'TLC separates molecules by polarity on silica gel; Rf = d_spot / d_solvent (0.74) with UV 254nm quenching and λmax = 285 nm confirms NOIR-V.'
    }
  },

  // =========================================================================
  // CASE 04
  // =========================================================================
  {
    id: 'case4',
    code: 'CASE 04',
    title: '鮮紅的偽證',
    titleEn: 'Crimson Perjury',
    subtitle: '午夜碼頭貨倉 ABO/Rh 血型凝集案',
    subtitleEn: 'Midnight Harbor ABO/Rh Blood Typing',
    labType: 'blood',
    labName: 'ABO 與 Rh 血型凝集試驗',
    labNameEn: 'ABO & Rh Hemagglutination Assay',
    difficulty: '★ ★ ☆',
    scienceTags: ['ABO / Rh', 'IgM Cross-Link', 'Serology'],
    briefing: '午夜橫濱港貨倉內，標記「NOIR-CARGO 04」的違禁原料遭破壞並留有新鮮血跡。有嫌疑人謊稱自己是 O 型血，用抗 A、抗 B、抗 D 血清進行凝集試驗揪出說謊者！',
    briefingEn: 'At a midnight harbor warehouse, a NOIR chemical crate was sabotaged, leaving fresh blood. One suspect lied about being Type O. Use Anti-A, Anti-B, and Anti-D sera to expose the perjury!',
    introDialogues: [
      { speaker: 'soma', text: '黑鴉的走私貨櫃在碼頭被破壞，木箱尖刺和角落繃帶上都留有鮮紅血跡。', textEn: 'A NOIR crate was sabotaged here—fresh blood remains on a splintered corner and a discarded bandage.' },
      { speaker: 'rin', text: '先用「ABO / Rh 血型凝集試驗」在五分鐘內排除無辜者，甚至當場戳破偽證！', textEn: 'We can use ABO/Rh hemagglutination in five minutes to rule out innocents and catch any liar!' }
    ],
    sceneKey: 'harbor',
    requiredClues: ['c4_crate', 'c4_bandage', 'c4_manifest'],
    hotspots: [
      {
        id: 'c4_crate', x: 56, y: 58,
        label: '木箱尖刺血跡', labelEn: 'Splintered Crate Blood',
        modeRequired: 'any',
        evidenceTitle: '核心血樣：木箱尖刺新鮮血跡 (Scene Blood)', evidenceTitleEn: 'Core Sample: Crime Scene Blood',
        evidenceDesc: '破壞者撬開貨箱時劃傷手臂留下的新鮮全血樣本，適合進行 ABO/Rh 凝集試驗。',
        evidenceDescEn: 'Fresh whole blood left on a sharp splinter—ideal for ABO/Rh typing.',
        dialogue: { speaker: 'rin', text: '紅血球細胞膜非常完整，凝集試驗準確率 100%！', textEn: 'Intact red blood cell membranes—100% reliable agglutination!' }
      },
      {
        id: 'c4_bandage', x: 77, y: 82,
        label: '丟棄的沾血繃帶', labelEn: 'Discarded Bloodied Bandage',
        modeRequired: 'luminol',
        evidenceTitle: '魯米諾確認：逃逸者血繃帶', evidenceTitleEn: 'Luminol Match: Fleeing Suspect’s Bandage',
        evidenceDesc: '藏在貨櫃陰影的急救繃帶，魯米諾呈強烈藍光，證實兇手左手掌有明顯割傷。',
        evidenceDescEn: 'Hidden bandage glows brightly under Luminol, confirming a fresh hand wound.',
        dialogue: { speaker: 'soma', text: '待會核對誰的手上有新傷口！', textEn: 'Let’s check which suspect has a fresh cut!' }
      },
      {
        id: 'c4_manifest', x: 18, y: 79,
        label: '貨運提單夾板', labelEn: 'Cargo Manifest Clipboard',
        modeRequired: 'uv',
        evidenceTitle: '黑鴉密印提單 (UV 顯影)', evidenceTitleEn: 'NOIR Stamp Manifest (UV)',
        evidenceDesc: 'UV 365nm 下浮現「NOIR-BLD」暗記，記載這批貨本將運往黑鴉的毒氣工廠。',
        evidenceDescEn: 'UV reveals "NOIR-BLD" linking the cargo to NOIR’s gas lab.',
        dialogue: { speaker: 'soma', text: '這批貨竟要送去製造神經毒氣……必須立刻抓到內鬼！', textEn: 'Bound for a nerve-gas facility… we must catch the insider now!' }
      }
    ],
    suspects: [
      { id: 'kenji', name: '倉管員 健司', nameEn: 'Kenji (Clerk)', role: '夜班倉庫主管', roleEn: 'Night Shift Clerk', alibi: '「我是 O 型 Rh⁺ 血，整晚都在警衛室！」', alibiEn: '"I’m O⁺ and stayed in the guard booth all night!"', motive: '體檢紀錄：O 型 Rh⁺。', motiveEn: 'Medical file: O⁺.' },
      { id: 'mika', name: '報關員 美佳', nameEn: 'Mika (Customs)', role: '物流協調員', roleEn: 'Customs Coordinator', alibi: '「我的血型是 A 型 Rh⁻，不可能留下別種血型。」', alibiEn: '"My blood is A⁻, it cannot match anything else."', motive: '體檢紀錄：A 型 Rh⁻。', motiveEn: 'Medical file: A⁻.' },
      { id: 'ryu', name: '搬運工 龍二', nameEn: 'Ryu (Driver)', role: '外包司機', roleEn: 'Cargo Driver', alibi: '「我手上的傷是修卡車割到的，我明明是 O 型血啦！」', alibiEn: '"I cut my hand fixing a truck, and I swear I’m Type O!"', motive: '醫療卡待實驗室核對！手上包著新鮮紗布。', motiveEn: 'Medical blood type pending lab verification; wearing a fresh bandage.' }
    ],
    deduction: {
      intro: '載玻片上的凝集反應已經一目了然！戳破那句拙劣的血型偽證吧！',
      introEn: 'The agglutination slide is crystal clear! Expose the blood-type perjury!',
      steps: [
        {
          question: '第一步【凝集判讀】：現場血跡在 Anti-A、Anti-B 與 Anti-D 三個孔洞「全部凝集」，這代表什麼血型？',
          questionEn: 'Step 1 [Read the Slide]: Scene blood clumped in Anti-A, Anti-B, AND Anti-D. What blood type is it?',
          options: [
            { id: 'a', text: 'O 型 Rh⁻', textEn: 'O⁻ (No antigens)', correct: false, feedback: 'O⁻ 三孔都應該完全不凝集！', feedbackEn: 'O⁻ shows zero clumping in all three wells!' },
            { id: 'b', text: 'AB 型 Rh⁺（同時具 A、B 與 Rh D 抗原）', textEn: 'AB⁺ (Carries A, B, and Rh D antigens)', correct: true, feedback: '精準判讀！確證為 AB⁺！', feedbackEn: 'Exact reading! Confirmed AB⁺!' },
            { id: 'c', text: 'A 型 Rh⁺', textEn: 'A⁺', correct: false, feedback: 'Anti-B 孔也發生了明顯凝集！', feedbackEn: 'Anti-B also agglutinated!' }
          ]
        },
        {
          question: '第二步【免疫原理】：為什麼抗 A 血清能讓紅血球聚集成肉眼可見的凝塊？',
          questionEn: 'Step 2 [Immunology]: How does Anti-A serum clump red blood cells?',
          options: [
            { id: 'a', text: 'IgM 五聚體抗體具多個結合位點，能交聯 (Cross-link) 多個紅血球表面的 A 抗原成網狀凝塊。', textEn: 'Pentameric IgM antibodies cross-link A antigens across multiple RBCs into visible clumps.', correct: true, feedback: '大學級免疫學正解！', feedbackEn: 'University-level immunology bullseye!' },
            { id: 'b', text: '血清裡有強酸把蛋白質煮熟。', textEn: 'Strong acid denatures the blood.', correct: false, feedback: '並非酸變性，而是專一性抗原-抗體結合！', feedbackEn: 'It is specific antigen-antibody binding, not acid!' }
          ]
        },
        {
          question: '第三步【指認真兇】：誰的真實血型是 AB⁺，卻在筆錄中謊稱自己是 O 型血？',
          questionEn: 'Step 3 [Name the Liar]: Who is truly AB⁺ despite claiming to be Type O?',
          options: [
            { id: 'kenji', text: '倉管員 健司 (O⁺)', textEn: 'Kenji (O⁺)', correct: false, feedback: '健司是 O⁺，已排除！', feedbackEn: 'Kenji is O⁺—excluded!' },
            { id: 'mika', text: '報關員 美佳 (A⁻)', textEn: 'Mika (A⁻)', correct: false, feedback: '美佳是 A⁻，已排除！', feedbackEn: 'Mika is A⁻—excluded!' },
            { id: 'ryu', text: '搬運工 龍二 (真實血型 AB⁺)', textEn: 'Ryu (True blood type AB⁺)', correct: true, feedback: '真相只有一個！龍二，你的 AB⁺ 血型徹底出賣了你！', feedbackEn: 'There is only one truth! Your AB⁺ blood exposed your lie, Ryu!' }
          ]
        }
      ],
      epilogue: [
        { speaker: 'soma', text: '龍二招供了——他是受僱於黑鴉組織的運毒司機。', textEn: 'Ryu confessed to smuggling chemical cargo for NOIR.' },
        { speaker: 'rin', text: '剛收到豪宅區通報：生技大亨的保險箱遭到強酸潑灑，裡面藏有黑鴉金流遺囑！', textEn: 'Urgent call from the estate: a tycoon’s safe containing NOIR’s financial will was doused in strong acid!' }
      ],
      scienceSummary: '本案運用 ABO/Rh 血型凝集試驗：利用抗 A、抗 B (IgM) 與抗 D 抗體辨識紅血球表面抗原並交聯凝集，判定現場血跡為 AB⁺，迅速排除無辜者並揭穿偽證。',
      scienceSummaryEn: 'ABO/Rh hemagglutination uses IgM Anti-A, Anti-B, and Anti-D sera to cross-link RBC antigens, proving the scene blood is AB⁺ and exposing perjury.'
    }
  },

  // =========================================================================
  // CASE 05
  // =========================================================================
  {
    id: 'case5',
    code: 'CASE 05',
    title: '酸蝕的遺囑',
    titleEn: 'The Acid-Etched Will',
    subtitle: '豪宅保險箱強酸滴定定量案',
    subtitleEn: 'Estate Safe Acid-Base Titration',
    labType: 'titration',
    labName: '酸鹼中和滴定與 pH 曲線定量',
    labNameEn: 'Acid-Base Titration & pH Curve',
    difficulty: '★ ★ ★',
    scienceTags: ['Titration', 'Phenolphthalein', 'M₁V₁=M₂V₂'],
    briefing: '製藥大亨揭露黑鴉組織洗錢的遺囑鎖在書房保險箱，卻遭潑灑不明濃度的鹽酸 (HCl) 毀損！現場採集 25.0 mL 殘酸，用 0.100 M NaOH 滴定精算出濃度，鎖定對應瓶裝酸液的主人！',
    briefingEn: 'A tycoon’s will exposing NOIR money laundering was dissolved in his safe using HCl of unknown molarity! Titrate the 25.0 mL sample with 0.100 M NaOH to calculate its exact concentration and catch the culprit.',
    introDialogues: [
      { speaker: 'soma', text: '保險箱裡的遺囑完全被強酸碳化了，但地板還留有未被稀釋的強酸殘液！', textEn: 'The will was charred by strong acid, yet an undiluted puddle remains on the floor!' },
      { speaker: 'rin', text: '三位嫌疑人保管的鹽酸「精確莫耳濃度 (M)」各不相同！用 0.100 M NaOH 做酸鹼滴定就能算出真兇！', textEn: 'Each suspect owns HCl of a different exact molarity! Titrating with 0.100 M NaOH will pinpoint the culprit!' }
    ],
    sceneKey: 'study',
    requiredClues: ['c5_safe', 'c5_puddle', 'c5_vial'],
    hotspots: [
      {
        id: 'c5_safe', x: 50, y: 42,
        label: '遭腐蝕的保險箱與遺囑', labelEn: 'Corroded Safe & Will',
        modeRequired: 'any',
        evidenceTitle: '遭強酸碳化的遺囑殘頁', evidenceTitleEn: 'Acid-Charred Will Fragments',
        evidenceDesc: '紙張纖維已被強酸水解破壞，僅殘留「NOIR 金流」四字。',
        evidenceDescEn: 'Cellulose charred by strong acid, leaving only the words "NOIR Ledger".',
        dialogue: { speaker: 'soma', text: '保險箱沒有撬痕，兇手顯然知道密碼！', textEn: 'No forced-entry marks—the culprit knew the safe combination!' }
      },
      {
        id: 'c5_puddle', x: 49, y: 80,
        label: '地面強酸殘液與 pH 試紙', labelEn: 'Acid Puddle & pH Strip',
        modeRequired: 'any',
        evidenceTitle: '核心檢體：未知濃度強酸液 (25.0 mL)', evidenceTitleEn: 'Core Sample: 25.0 mL Unknown HCl',
        evidenceDesc: 'pH 試紙瞬間變為深紅色 (pH < 1.5)，已精確移取 25.0 mL 裝入錐形瓶準備滴定。',
        evidenceDescEn: 'pH strip turns crimson (pH < 1.5); 25.0 mL pipetted into an Erlenmeyer flask.',
        dialogue: { speaker: 'rin', text: '確定是單質子強酸 HCl！準備用 0.100 M NaOH 滴定當量點！', textEn: 'Confirmed monoprotic HCl—ready to titrate with 0.100 M NaOH!' }
      },
      {
        id: 'c5_vial', x: 78, y: 71,
        label: '書桌上的碎裂玻璃瓶', labelEn: 'Shattered Reagent Bottle',
        modeRequired: 'uv',
        evidenceTitle: 'UV 批號：實驗室配製標準鹽酸', evidenceTitleEn: 'UV Lot Label: Standardized Lab HCl',
        evidenceDesc: 'UV 燈下可見螢光標籤，證實酸液取自三位嫌疑人其中一人的標準配製瓶！',
        evidenceDescEn: 'UV fluorescent batch label proves the acid came from one suspect’s standardized lab bottle.',
        dialogue: { speaker: 'soma', text: '這代表濃度經過精確標定，滴定結果將是一刀斃命的鐵證！', textEn: 'That means exact molarity will serve as airtight forensic proof!' }
      }
    ],
    suspects: [
      { id: 'butler', name: '管家 賽巴斯汀', nameEn: 'Sebastian (Butler)', role: '豪宅總管', roleEn: 'Estate Butler', alibi: '「我的鹽酸只用來洗大理石水垢，濃度只有 0.050 M。」', alibiEn: '"My cleaning HCl is only 0.050 M."', motive: '保管濃度：0.050 M HCl。', motiveEn: 'Bottle molarity: 0.050 M HCl.' },
      { id: 'nephew', name: '姪子 浩二 (化學博士)', nameEn: 'Dr. Koji (Nephew)', role: '繼承人候選', roleEn: 'Chemist Nephew', alibi: '「我確實知道保險箱密碼，但沒證據證明地上那攤是我的 0.120 M 鹽酸！」', alibiEn: '"I knew the safe code, sure, but prove that puddle matches my 0.120 M HCl!"', motive: '保管濃度：0.120 M HCl，曾秘密會晤黑鴉幹部。', motiveEn: 'Bottle molarity: 0.120 M HCl; met with NOIR.' },
      { id: 'lawyer', name: '顧問律師 杉田', nameEn: 'Sugita (Attorney)', role: '遺囑見證人', roleEn: 'Legal Counsel', alibi: '「我標本室有一瓶 0.240 M 濃鹽酸，但我昨晚在機場！」', alibiEn: '"My 0.240 M HCl never left my office—I was at the airport!"', motive: '保管濃度：0.240 M HCl。', motiveEn: 'Bottle molarity: 0.240 M HCl.' }
    ],
    deduction: {
      intro: '滴定曲線的 pH 突躍與酚酞終點已經給出精確答案！揭穿毀滅遺囑的黑手吧！',
      introEn: 'The pH jump and phenolphthalein endpoint give the exact molarity—expose the culprit!',
      steps: [
        {
          question: '第一步【當量點計算】：滴定 25.0 mL 未知 HCl 消耗 30.0 mL 的 0.100 M NaOH 達當量點。未知酸濃度 M_a 為何？',
          questionEn: 'Step 1 [Equivalence Calc]: 25.0 mL HCl required 30.0 mL of 0.100 M NaOH. What is M_a?',
          options: [
            { id: 'a', text: '0.050 M', textEn: '0.050 M', correct: false, feedback: 'M_a = (0.100 × 30.0) / 25.0！', feedbackEn: 'Check M_a = (0.100 × 30.0) / 25.0!' },
            { id: 'b', text: '0.120 M（M_a = 0.100 × 30.0 / 25.0）', textEn: '0.120 M (M_a = 0.100 × 30.0 / 25.0)', correct: true, feedback: '計算完全正確！精確濃度就是 0.120 M！', feedbackEn: 'Exact calculation! 0.120 M!' },
            { id: 'c', text: '0.240 M', textEn: '0.240 M', correct: false, feedback: '高估了一倍！', feedbackEn: 'That is double the true value!' }
          ]
        },
        {
          question: '第二步【化學原理】：為什麼強酸強鹼滴定在當量點附近僅需多加一滴鹼液，pH 就會劇烈突躍？',
          questionEn: 'Step 2 [pH Jump]: Why does pH shoot up near the equivalence point within a single drop?',
          options: [
            { id: 'a', text: 'pH 為 −log[H⁺] 對數刻度，當 H⁺ 幾乎完全被中和時，極微量過量 OH⁻ 即會使 [H⁺] 改變數百萬倍。', textEn: 'pH is logarithmic (−log[H⁺]); once H⁺ is neutralized, tiny excess OH⁻ shifts [H⁺] by orders of magnitude.', correct: true, feedback: '極為透徹的分析化學理解！', feedbackEn: 'Crystal-clear analytical chemistry!' },
            { id: 'b', text: '因為酚酞本身是極強的鹼。', textEn: 'Because phenolphthalein is a strong base.', correct: false, feedback: '酚酞僅是弱酸鹼指示劑，不會顯著改變 pH。', feedbackEn: 'Phenolphthalein is only an indicator in trace drops.' }
          ]
        },
        {
          question: '第三步【指認真兇】：誰存放 0.120 M HCl 並知曉保險箱密碼？',
          questionEn: 'Step 3 [Name the Culprit]: Who owns 0.120 M HCl and knew the safe combination?',
          options: [
            { id: 'butler', text: '管家 賽巴斯汀 (0.050 M)', textEn: 'Butler Sebastian (0.050 M)', correct: false, feedback: '濃度不符！', feedbackEn: 'Molarity does not match!' },
            { id: 'nephew', text: '姪子 浩二 (0.120 M HCl)', textEn: 'Dr. Koji (0.120 M HCl)', correct: true, feedback: '真相只有一個！浩二，0.120 M 的滴定鐵證將你徹底鎖死！', feedbackEn: 'There is only one truth! Your 0.120 M HCl condemns you, Koji!' },
            { id: 'lawyer', text: '顧問律師 杉田 (0.240 M)', textEn: 'Attorney Sugita (0.240 M)', correct: false, feedback: '濃度相差一倍！', feedbackEn: 'Double the measured molarity!' }
          ]
        }
      ],
      epilogue: [
        { speaker: 'soma', text: '浩二交出了車票——黑鴉殺手正搭乘午夜新幹線，企圖用無色毒氣暗殺污點證人！', textEn: 'Koji yielded a train ticket—a NOIR assassin is targeting a key witness on the Midnight Shinkansen!' },
        { speaker: 'rin', text: '立刻帶上氣體吸附管攔截那班新幹線！', textEn: 'Grab the gas sampling tubes—let’s intercept that bullet train!' }
      ],
      scienceSummary: '本案運用強酸強鹼中和滴定：以 0.100 M NaOH 滴定 25.0 mL 未知 HCl，測得當量點 V_eq = 30.0 mL，由 M_a·V_a = M_b·V_b 精算出 0.120 M 鎖定真兇。',
      scienceSummaryEn: 'Strong acid-base titration with 0.100 M NaOH reaches equivalence at 30.0 mL, yielding M_a = 0.120 M via M_a·V_a = M_b·V_b.'
    }
  },

  // =========================================================================
  // CASE 06
  // =========================================================================
  {
    id: 'case6',
    code: 'CASE 06',
    title: '幽靈毒氣的分子碎片',
    titleEn: 'Phantom Gas Fragments',
    subtitle: '午夜新幹線 GC-MS 質譜毒氣案',
    subtitleEn: 'Midnight Shinkansen GC-MS Forensics',
    labType: 'gcms',
    labName: '氣相層析質譜儀 (GC-MS) 分析',
    labNameEn: 'GC-MS Mass Spectrometry Analysis',
    difficulty: '★ ★ ★ ★',
    scienceTags: ['GC-MS', 'm/z', 'Molecular Ion M⁺'],
    briefing: '疾馳的午夜新幹線 VIP 包廂內，污點證人突然呼吸抑制昏迷！空氣中飄散著薰衣草香氛。採集包廂氣體投入 GC-MS 氣相層析質譜儀，分離出致命毒氣波峰並解析分子碎片！',
    briefingEn: 'Inside a speeding Midnight Shinkansen VIP cabin, a key witness collapsed with respiratory arrest while lavender mist filled the air. Run GC-MS on the cabin air to separate and identify the hidden toxin gas!',
    introDialogues: [
      { speaker: 'soma', text: '兇手把無色毒氣混在薰衣草香氛裡，透過空調出風口送進包廂！', textEn: 'The killer masked a colorless volatile gas inside lavender aroma mist through the AC vent!' },
      { speaker: 'rin', text: '必須動用法醫界黃金標準「GC-MS」：先用 GC 分離各成分，再用質譜儀看 m/z 碎片！', textEn: 'We need the forensic gold standard—GC-MS—to separate the gases and inspect m/z fragments!' }
    ],
    sceneKey: 'train',
    requiredClues: ['c6_vent', 'c6_diffuser', 'c6_ticket'],
    hotspots: [
      {
        id: 'c6_vent', x: 50, y: 12,
        label: '頭頂空調出風口', labelEn: 'Overhead AC Vent',
        modeRequired: 'uv',
        evidenceTitle: '核心氣體樣本：出風口吸附管 (Cabin Air)', evidenceTitleEn: 'Core Sample: Cabin Air Tube',
        evidenceDesc: 'UV 燈下可見出風口沾染氣溶膠油膜，已用活性碳吸附管採集混合氣體送入 GC-MS。',
        evidenceDescEn: 'UV reveals volatile aerosol residue on the vent; trapped in an activated carbon tube for GC-MS.',
        dialogue: { speaker: 'rin', text: '氣體吸附完成！裡面混有溶劑、香氛與第三種致命毒氣！', textEn: 'Air sampled! It holds solvent, fragrance, and a third hidden toxin!' }
      },
      {
        id: 'c6_diffuser', x: 50, y: 63,
        label: '遭改裝的香氛擴散器', labelEn: 'Tampered Aroma Diffuser',
        modeRequired: 'any',
        evidenceTitle: '改裝香氛機（隱藏微型氣囊）', evidenceTitleEn: 'Modified Diffuser (Hidden Capsule)',
        evidenceDesc: '底座暗藏定時釋放閥，利用薰衣草精油掩蓋毒氣氣味。',
        evidenceDescEn: 'A hidden timer valve concealed inside the base masked the toxin odor with lavender oil.',
        dialogue: { speaker: 'soma', text: '但在 GC 毛細管柱裡，不同沸點的分子無所遁形！', textEn: 'Inside a GC capillary column, molecules of different boiling points cannot hide!' }
      },
      {
        id: 'c6_ticket', x: 27, y: 76,
        label: '掉落的新幹線黑鴉車票', labelEn: 'Dropped Shinkansen Ticket',
        modeRequired: 'any',
        evidenceTitle: '車票背面暗號：M⁺ = 152', evidenceTitleEn: 'Ticket Back Note: M⁺ = 152',
        evidenceDesc: '票根背面寫著「MW 152」，與黑鴉組織研發的新型毒氣分子量有關。',
        evidenceDescEn: 'The back reads "MW 152"—matching NOIR’s novel volatile neurotoxin.',
        dialogue: { speaker: 'soma', text: '只要質譜儀的分子離子峰 M⁺ 指向 m/z = 152，就能鎖定毒氣結構！', textEn: 'If the MS molecular ion peak hits m/z = 152, we nail the toxin’s identity!' }
      }
    ],
    suspects: [
      { id: 'attendant', name: '頭等艙乘務員 佐藤', nameEn: 'Sato (Attendant)', role: '列車乘務員', roleEn: 'Cabin Attendant', alibi: '「我只補充薰衣草精油 (MW 154) 與乙醇 (MW 46)！」', alibiEn: '"I only refilled lavender oil (MW 154) and ethanol (MW 46)!"', motive: '持有一般香氛與酒精。', motiveEn: 'Carried standard cleaner and oil.' },
      { id: 'doctor', name: '隨行醫師 桐生', nameEn: 'Dr. Kiryu', role: '黑鴉潛伏特工', roleEn: 'NOIR Field Operative', alibi: '「我醫療箱裡只有常見麻醉劑氯仿 (MW 119)！」', alibiEn: '"My medical kit only holds ordinary chloroform (MW 119)!"', motive: '行李夾層搜出標示「NOIR-GAS 152」的微型安瓿瓶！', motiveEn: 'Hidden compartment held an ampoule labeled "NOIR-GAS 152"!' }
    ],
    deduction: {
      intro: 'GC 拆解出三大波峰，MS 質譜碎片也已揭曉毒氣真身！粉碎特工的謊言吧！',
      introEn: 'GC separated all three peaks and EI-MS revealed the fragments! Crush the operative’s lie!',
      steps: [
        {
          question: '第一步【GC 層析分離】：乙醇於 2.4 min、香氛於 5.8 min、未知毒氣於 9.2 min 流出，代表什麼？',
          questionEn: 'Step 1 [GC Separation]: Ethanol elutes at 2.4 min, Lavender at 5.8 min, and Unknown Toxin at 9.2 min. Why?',
          options: [
            { id: 'a', text: '未知毒氣沸點較高或與固定相作用力較強，故滯留時間 (t_R = 9.2 min) 最長，成功與香氛分離。', textEn: 'Higher boiling point / stronger column affinity gives t_R = 9.2 min, cleanly separating it from lavender.', correct: true, feedback: '完全正確！', feedbackEn: 'Spot on!' },
            { id: 'b', text: '因為它完全不揮發。', textEn: 'Because it is completely non-volatile.', correct: false, feedback: '不揮發無法進入 GC 氣相管柱！', feedbackEn: 'Non-volatile solids cannot travel through GC!' }
          ]
        },
        {
          question: '第二步【MS 質譜解析】：Peak 3 測得分子離子峰 M⁺ = 152、基峰 m/z = 120 (100%)，與資料庫哪種毒物吻合？',
          questionEn: 'Step 2 [MS Spectrum]: Peak 3 gives M⁺ = 152 and Base Peak = 120. Which NIST entry matches?',
          options: [
            { id: 'a', text: '氯仿 (M⁺ = 119)', textEn: 'Chloroform (M⁺ = 119)', correct: false, feedback: '分子量不符！', feedbackEn: 'Molar mass mismatch!' },
            { id: 'b', text: 'NOIR-GAS 152 (M⁺ = 152, Base Peak = 120)', textEn: 'NOIR-GAS 152 (M⁺ = 152, Base Peak = 120)', correct: true, feedback: '精準命中！99.8% 吻合 NOIR-GAS 152！', feedbackEn: '99.8% match with NOIR-GAS 152!' },
            { id: 'c', text: '薰衣草香氛 (M⁺ = 154)', textEn: 'Linalool Lavender (M⁺ = 154)', correct: false, feedback: '香氛是 5.8 min 的第二波峰！', feedbackEn: 'Lavender was Peak 2 at 5.8 min!' }
          ]
        },
        {
          question: '第三步【指認特工】：誰是在新幹線釋放 NOIR-GAS 152 的黑鴉殺手？',
          questionEn: 'Step 3 [Name the Operative]: Who released NOIR-GAS 152 aboard the Shinkansen?',
          options: [
            { id: 'attendant', text: '乘務員 佐藤', textEn: 'Attendant Sato', correct: false, feedback: '乘務員只接觸乙醇與香氛！', feedbackEn: 'Sato only handled ethanol and lavender!' },
            { id: 'doctor', text: '隨行醫師 桐生（黑鴉特工）', textEn: 'Dr. Kiryu (NOIR Operative)', correct: true, feedback: '真相只有一個！桐生醫師，GC-MS 徹底擊碎了你的「氯仿藉口」！', feedbackEn: 'There is only one truth! GC-MS shattered your chloroform alibi, Kiryu!' }
          ]
        }
      ],
      epilogue: [
        { speaker: 'soma', text: '我們救下了污點證人！但桐生啟動了最後倒數——苦艾已經入侵「首都水資源生技中心」！', textEn: 'The witness is safe—but Absinthe just infiltrated the Metro Biotech Water Control Center!' },
        { speaker: 'absinthe', text: '（通訊螢幕）白羽蒼真，最終關卡就在生技控制室——判斷不出我的神經毒劑屬於哪種酵素抑制劑，全城解毒劑都會失效！', textEn: '(Comms screen) Final stage, Soma—diagnose my nerve agent’s enzyme inhibition mode, or the city’s antidote fails!' }
      ],
      scienceSummary: '本案運用 GC-MS：透過毛細管氣相層析以滯留時間 (t_R = 9.2 min) 分離毒氣，再以 70 eV 質譜解析分子離子峰 M⁺ = 152 與基峰 m/z = 120 確證分子結構。',
      scienceSummaryEn: 'GC-MS separates volatile toxins by retention time (t_R = 9.2 min) and confirms identity via 70 eV M⁺ = 152 and base peak m/z = 120.'
    }
  },

  // =========================================================================
  // CASE 07
  // =========================================================================
  {
    id: 'case7',
    code: 'CASE 07 // FINALE',
    title: '終極解毒劑的方程式',
    titleEn: 'Equation of the Final Antidote',
    subtitle: '生技控制室・米氏酵素動力學決戰',
    subtitleEn: 'Control Room Enzyme Kinetics Finale',
    labType: 'kinetics',
    labName: '米氏酵素動力學 (Km / Vmax) 分析',
    labNameEn: 'Michaelis-Menten Enzyme Kinetics',
    difficulty: '★ ★ ★ ★ ★',
    scienceTags: ['Michaelis-Menten', 'Competitive Inhibition', 'Lineweaver-Burk'],
    briefing: '全劇最終決戰！苦艾將終極神經毒劑「NOIR-OMEGA」注入生技中心主控室，阻斷乙醯膽鹼酯酶 (AChE)。量測不同受質濃度 [S] 下的初速率 v₀，透過米氏曲線與雙倒數圖判定抑制機制，啟動唯一有效的終極解毒劑！',
    briefingEn: 'Final Showdown! Absinthe injected "NOIR-OMEGA" to block Acetylcholinesterase (AChE). Measure v₀ across [S], analyze Michaelis-Menten and Lineweaver-Burk plots to diagnose inhibition type, and deploy the true antidote!',
    introDialogues: [
      { speaker: 'absinthe', text: '歡迎來到最終舞台，名偵探！選錯解毒策略，系統就會徹底鎖死！', textEn: 'Welcome to the grand finale, detective! Pick the wrong antidote mechanism and the city locks down!' },
      { speaker: 'rin', text: '蒼真！若是「競爭性抑制」，提高受質／競爭活化劑就能奪回活性位點；若是「非競爭性」，高濃度受質將毫無效果！', textEn: 'Soma! If it’s competitive inhibition, raising activator levels rescues AChE; if non-competitive, it fails completely!' }
    ],
    sceneKey: 'controlroom',
    requiredClues: ['c7_screen', 'c7_syringe', 'c7_note'],
    hotspots: [
      {
        id: 'c7_screen', x: 50, y: 30,
        label: '主控室紅色警報螢幕', labelEn: 'Red Alert Monitor',
        modeRequired: 'any',
        evidenceTitle: '酵素標的：乙醯膽鹼酯酶 (AChE)', evidenceTitleEn: 'Target Enzyme: AChE Baseline',
        evidenceDesc: '正常狀態下 AChE 最大速率 Vmax = 100 μmol/min，米氏常數 Km = 2.0 mM。',
        evidenceDescEn: 'Healthy AChE baseline shows Vmax = 100 μmol/min and Km = 2.0 mM.',
        dialogue: { speaker: 'rin', text: '正常對照組基準參數讀取完畢：Vmax = 100，Km = 2.0 mM！', textEn: 'Baseline kinetic constants locked: Vmax = 100, Km = 2.0 mM!' }
      },
      {
        id: 'c7_syringe', x: 34, y: 79,
        label: 'NOIR-OMEGA 毒劑針筒', labelEn: 'NOIR-OMEGA Syringe',
        modeRequired: 'any',
        evidenceTitle: '核心毒劑樣本：NOIR-OMEGA', evidenceTitleEn: 'Core Sample: NOIR-OMEGA Toxin',
        evidenceDesc: '苦艾遺留的紅色毒劑原液，將加入 AChE 反應孔中進行動力學測定。',
        evidenceDescEn: 'Red toxin vial left by Absinthe—ready for Michaelis-Menten kinetic scanning.',
        dialogue: { speaker: 'soma', text: '取得毒劑原液了！馬上測定它對 Km 與 Vmax 的影響！', textEn: 'Sample secured! Let’s measure its effect on Km and Vmax!' }
      },
      {
        id: 'c7_note', x: 68, y: 79,
        label: '苦艾留下的生化公式卡', labelEn: "Absinthe's Formula Card",
        modeRequired: 'uv',
        evidenceTitle: "UV 隱藏公式：Km' = Km(1 + [I]/Ki)", evidenceTitleEn: "UV Formula: Km' = Km(1 + [I]/Ki)",
        evidenceDesc: 'UV 燈下浮現競爭性抑制劑的表觀米氏常數公式，這是苦艾留下的終極挑戰書。',
        evidenceDescEn: 'UV ink reveals the apparent Km equation for competitive inhibition—Absinthe’s final challenge.',
        dialogue: { speaker: 'soma', text: "Km' = Km(1 + [I]/Ki)……我們用實驗數據直接證明它！", textEn: "Km' = Km(1 + [I]/Ki)… let’s verify it straight from the kinetic data!" }
      }
    ],
    suspects: [
      { id: 'comp', name: '策略 A：高濃度競爭性活化劑 (2-PAM)', nameEn: 'Strategy A: High-Dose Competitive Activator', role: '針對競爭性抑制', roleEn: 'For Competitive Inhibition', alibi: '當 Vmax 不變、Km 顯著升高時，提高競爭分子濃度可把毒物擠出活性位點。', alibiEn: 'When Vmax is unchanged and Km rises, high activator concentration outcompetes the toxin.', motive: '雙倒數圖交於 Y 軸 (1/Vmax 相同)。', motiveEn: 'Lineweaver-Burk lines intersect at the Y-axis.' },
      { id: 'noncomp', name: '策略 B：異位構型修復劑', nameEn: 'Strategy B: Allosteric Repair Agent', role: '針對非競爭性抑制', roleEn: 'For Non-Competitive Inhibition', alibi: '當 Vmax 下降、Km 不變時，毒物結合於異位點。', alibiEn: 'Used when Vmax drops while Km remains unchanged.', motive: '雙倒數圖交於 X 軸 (−1/Km 相同)。', motiveEn: 'Lineweaver-Burk lines intersect at the X-axis.' }
    ],
    deduction: {
      intro: '米氏曲線與 Lineweaver-Burk 雙倒數圖已繪製完成！解開最後的生化謎題！',
      introEn: 'Both Michaelis-Menten and Lineweaver-Burk plots are complete! Solve the final puzzle!',
      steps: [
        {
          question: '第一步【動力學判讀】：加入 NOIR-OMEGA 後，Vmax 仍趨近 100 μmol/min，但表觀 Km 由 2.0 升至 8.0 mM。這是哪種抑制？',
          questionEn: 'Step 1 [Kinetic Diagnosis]: With NOIR-OMEGA, Vmax stays 100 μmol/min while Km jumps 2.0 → 8.0 mM. Which inhibition is this?',
          options: [
            { id: 'a', text: '競爭性抑制劑 (Competitive Inhibitor)：與受質爭搶活性位點！', textEn: 'Competitive Inhibitor: competes at the active site!', correct: true, feedback: '精準無誤！Km 升高而 Vmax 不變是競爭性抑制的經典特徵！', feedbackEn: 'Exact! Increased Km with unchanged Vmax defines competitive inhibition!' },
            { id: 'b', text: '非競爭性抑制劑 (Non-competitive Inhibitor)', textEn: 'Non-competitive Inhibitor', correct: false, feedback: '高受質濃度下 Vmax 並未下降！', feedbackEn: 'Vmax did not drop at high [S]!' }
          ]
        },
        {
          question: '第二步【雙倒數圖驗證】：切換至 Lineweaver-Burk 雙倒數圖時，兩條直線相交於何處？',
          questionEn: 'Step 2 [Lineweaver-Burk Plot]: Where do the two lines intersect on the double-reciprocal plot?',
          options: [
            { id: 'a', text: '相交於 Y 軸正半軸（相同的 1/Vmax 截距），毒物組斜率變陡！', textEn: 'On the positive Y-axis (same 1/Vmax intercept) with a steeper slope!', correct: true, feedback: '滿分表現！Y 軸截距相同直接證明 Vmax 不變！', feedbackEn: 'Full marks! Shared Y-intercept confirms constant Vmax!' },
            { id: 'b', text: '兩條直線完全平行永不相交。', textEn: 'Parallel lines that never intersect.', correct: false, feedback: '平行線屬於反競爭性抑制！', feedbackEn: 'Parallel lines indicate uncompetitive inhibition!' }
          ]
        },
        {
          question: '第三步【啟動終極解毒】：應立即注入哪種解毒策略逆轉危機並擊敗苦艾？',
          questionEn: 'Step 3 [Deploy Final Antidote]: Which antidote strategy defeats NOIR-OMEGA?',
          options: [
            { id: 'a', text: '策略 A：注入高濃度競爭性活化劑 (2-PAM 類)，將 NOIR-OMEGA 逐出活性位點！', textEn: 'Strategy A: High-dose competitive activator to displace NOIR-OMEGA!', correct: true, feedback: '危機解除！苦艾的終極計畫徹底瓦解！', feedbackEn: 'Crisis averted! Absinthe’s ultimate scheme is crushed!' },
            { id: 'b', text: '策略 B：注入異位構型修復劑。', textEn: 'Strategy B: Allosteric repair agent.', correct: false, feedback: '錯了！NOIR-OMEGA 占據的是活性位點！', feedbackEn: 'Wrong! NOIR-OMEGA occupies the active site!' }
          ]
        }
      ],
      epilogue: [
        { speaker: 'rin', text: '成功了！AChE 活性已全面恢復至 99.4%，全城危機解除！', textEn: 'Success! AChE activity is restored to 99.4%—the entire city is safe!' },
        { speaker: 'absinthe', text: '（螢幕訊號雜訊化）連米氏動力學與雙倒數圖都難不倒你……白羽蒼真，這局算你贏了。', textEn: '(Signal breaking up) Even Michaelis-Menten and Lineweaver-Burk couldn’t stop you… You win this round, Soma.' },
        { speaker: 'soma', text: '只要手中握有科學與邏輯之光，真相永遠只有一個！', textEn: 'As long as we hold the light of science and logic, there is always only one truth!' }
      ],
      scienceSummary: '本案運用米氏酵素動力學與 Lineweaver-Burk 雙倒數作圖：觀測加入毒劑後 Vmax 不變 (100 μmol/min) 且表觀 Km 升高 (2.0 → 8.0 mM)，確診為競爭性抑制劑並啟動競爭性解毒方案化解危機。',
      scienceSummaryEn: 'Michaelis-Menten & Lineweaver-Burk kinetics confirm Vmax unchanged (100 μmol/min) and Km rising (2.0 → 8.0 mM)—competitive inhibition solved by high-dose competitive activator.'
    }
  },

  // =========================================================================
  // CASE 08: 偽造的蛋白指紋 (Western Blot / SDS-PAGE)
  // =========================================================================
  {
    id: 'case8',
    code: 'CASE 08',
    title: '偽造的蛋白指紋',
    titleEn: 'The Forged Protein Print',
    subtitle: '無菌藥廠 SDS-PAGE 與西方墨點法追兇',
    subtitleEn: 'Cleanroom SDS-PAGE & Western Blot Mystery',
    labType: 'western',
    labName: 'SDS-PAGE 與西方墨點法 (Western Blot)',
    labNameEn: 'SDS-PAGE & Western Blot (ECL)',
    difficulty: '★ ★ ★ ★',
    scienceTags: ['SDS-PAGE', 'Western Blot', '42 kDa ECL'],
    briefing: '製藥集團總裁注射胰島素後陷入深度昏迷！一般 ELISA 因檢體含 68 kDa 相似蛋白發生交叉反應而無法定案。運用 SDS-PAGE 依分子量分離並以西方墨點法 (ECL) 專一揪出 42 kDa 的黑鴉毒蛋白 NOIR-P42！',
    briefingEn: 'A pharma CEO fell into a coma after an insulin injection! Standard ELISA cross-reacted with a harmless 68 kDa protein. Use SDS-PAGE and ECL Western Blot to isolate the lethal 42 kDa NOIR-P42 toxin!',
    introDialogues: [
      { speaker: 'rin', text: '蒼真，總裁注射的胰島素裡混有 68 kDa 穩定劑蛋白，導致快篩 ELISA 出現嚴重交叉反應！', textEn: 'Soma, a harmless 68 kDa stabilizer in the insulin caused cross-reactivity on standard ELISA!' },
      { speaker: 'soma', text: '那就上「SDS-PAGE + 西方墨點法」！同時鎖定分子量 42 kDa 與抗體專一性，讓黑鴉毒蛋白無所遁形！', textEn: 'Then we run SDS-PAGE + Western Blot—locking down both exact 42 kDa size and antibody specificity!' }
    ],
    sceneKey: 'cleanroom',
    requiredClues: ['c8_syringe', 'c8_fridge', 'c8_badge'],
    hotspots: [
      {
        id: 'c8_syringe', x: 50, y: 58,
        label: '生物安全櫃上的針筒', labelEn: 'Syringe in Biosafety Hood',
        modeRequired: 'any',
        evidenceTitle: '核心檢體：現場針筒殘液 (Victim Syringe)', evidenceTitleEn: 'Core Sample: Victim Syringe',
        evidenceDesc: '總裁注射後的殘留胰島素液，外觀清澈，需以 SDS-PAGE 確認是否藏有 42 kDa 異常條帶。',
        evidenceDescEn: 'Clear residual insulin from the victim’s syringe—ready for SDS-PAGE and Western Blot.',
        dialogue: { speaker: 'rin', text: '針筒殘液採樣完成！我們馬上跑膠確認裡面的蛋白質組成！', textEn: 'Syringe sample secured—let’s separate its proteins by kDa!' }
      },
      {
        id: 'c8_fridge', x: 22, y: 48,
        label: '微開的冷鏈冰箱門', labelEn: 'Ajar Cold-Storage Fridge',
        modeRequired: 'any',
        evidenceTitle: '冷鏈樣本：Vial A 與 Vial B', evidenceTitleEn: 'Cold-Chain Vials A & B',
        evidenceDesc: '冷藏庫內僅存林主任經手的 Batch #A 與森田研究員經手的 Batch #B 兩批胰島素原液。',
        evidenceDescEn: 'Only two insulin batches were accessed tonight: Dr. Lin’s Batch #A and Morita’s Batch #B.',
        dialogue: { speaker: 'soma', text: '兩批樣本都在這裡了，等等一起點上膠片對照！', textEn: 'Both suspect batches collected—let’s run them side by side!' }
      },
      {
        id: 'c8_badge', x: 75, y: 80,
        label: '掉落的無菌室門禁卡', labelEn: 'Dropped Cleanroom Badge',
        modeRequired: 'uv',
        evidenceTitle: 'UV 顯影：門禁卡 42 kDa 殘留印記', evidenceTitleEn: 'UV Trace: 42 kDa Protein Smudge',
        evidenceDesc: 'UV 燈下門禁卡背面的微弱蛋白液漬與黑鴉毒蛋白標記批號一致，進出時間指向深夜 01:40。',
        evidenceDescEn: 'UV reveals a faint protein smudge on the dropped badge logged at 01:40 AM.',
        dialogue: { speaker: 'soma', text: '01:40 偷偷潛入冷鏈庫調包的人，就藏在兩批檢體之中！', textEn: 'Whoever swapped the vials at 01:40 AM left their protein signature right here!' }
      }
    ],
    suspects: [
      { id: 'lin', name: '林 主任 (Dr. Lin)', nameEn: 'Dr. Lin', role: '品管部主任', roleEn: 'QA Director', alibi: '「Batch #A 只含胰島素與 68 kDa 白蛋白穩定劑，絕無 42 kDa 毒蛋白！」', alibiEn: '"Batch #A only holds insulin and 68 kDa albumin stabilizer—zero 42 kDa toxin!"', motive: '經手 Vial A。', motiveEn: 'Handled Vial A.' },
      { id: 'morita', name: '森田 研究員 (Morita)', nameEn: 'Morita', role: '蛋白工程師', roleEn: 'Protein Engineer', alibi: '「Batch #B 是我親手從總部冷鏈領出來的，和現場針筒完全無關！」', alibiEn: '"I signed out Batch #B straight from HQ—it has nothing to do with the syringe!"', motive: '經手 Vial B，且專長為重組毒蛋白表現。', motiveEn: 'Handled Vial B; specialist in recombinant toxin expression.' }
    ],
    deduction: {
      intro: 'ECL 化學發光膠片已經曝光完成！那道 42 kDa 的冰藍亮帶指向誰？',
      introEn: 'The ECL chemiluminescence blot is exposed! Who owns the glowing 42 kDa band?',
      steps: [
        {
          question: '第一步【SDS-PAGE 原理】：為什麼 SDS-PAGE 能夠嚴格依據蛋白質分子量 (kDa) 將 68 kDa 與 42 kDa 分開？',
          questionEn: 'Step 1 [SDS-PAGE]: Why does SDS-PAGE separate 68 kDa and 42 kDa proteins strictly by molecular weight?',
          options: [
            { id: 'a', text: 'SDS 使蛋白質變性展開並賦予均勻負電荷密度，使電泳遷移速率僅取決於分子大小。', textEn: 'SDS denatures proteins and imparts uniform negative charge-to-mass ratio, sorting strictly by size.', correct: true, feedback: '精準無誤！這正是 SDS-PAGE 排除蛋白質原本電荷與形狀干擾的原理。', feedbackEn: 'Exact! Uniform negative charge isolates molecular weight as the sole factor.' },
            { id: 'b', text: 'SDS 會直接溶解所有 68 kDa 蛋白使其消失。', textEn: 'SDS dissolves 68 kDa proteins away.', correct: false, feedback: 'SDS 不會溶解蛋白，只是變性並帶上負電！', feedbackEn: 'SDS denatures and coats proteins; it does not destroy them!' }
          ]
        },
        {
          question: '第二步【ECL 判讀】：在 ECL 化學發光顯影中，除了標準品外，哪兩道泳道同時出現專一性的 42 kDa 亮帶？',
          questionEn: 'Step 2 [ECL Blot]: Besides the standard, which two lanes glow specifically at 42 kDa?',
          options: [
            { id: 'a', text: '現場針筒殘液 與 森田的 Vial B (Batch #B)', textEn: 'Victim Syringe & Morita’s Vial B', correct: true, feedback: '完全吻合！Vial A 僅含無害的 68 kDa 蛋白，唯獨 Vial B 與現場針筒含 42 kDa 毒蛋白！', feedbackEn: 'Exact match! Only Victim Syringe and Vial B contain the 42 kDa NOIR-P42 band!' },
            { id: 'b', text: '現場針筒殘液 與 林主任的 Vial A (Batch #A)', textEn: 'Victim Syringe & Dr. Lin’s Vial A', correct: false, feedback: 'Vial A 在 ECL 墨點圖中完全沒有 42 kDa 亮帶！', feedbackEn: 'Vial A showed zero 42 kDa signal on the ECL blot!' }
          ]
        },
        {
          question: '第三步【指認真兇】：誰在無菌室冷鏈庫調包了 NOIR-P42 重組毒蛋白？',
          questionEn: 'Step 3 [Culprit]: Who swapped in the recombinant NOIR-P42 toxin?',
          options: [
            { id: 'lin', text: '林 主任 (Dr. Lin)', textEn: 'Dr. Lin', correct: false, feedback: '林主任的 Vial A 完全清白！', feedbackEn: 'Dr. Lin’s Vial A is clean!' },
            { id: 'morita', text: '森田 研究員 (Morita)', textEn: 'Morita', correct: true, feedback: '真相只有一個！森田，42 kDa 的 ECL 亮帶就是你的罪證！', feedbackEn: 'There is only one truth! That 42 kDa ECL band convicts you, Morita!' }
          ]
        }
      ],
      epilogue: [
        { speaker: 'soma', text: '森田被捕後供出，製造這批毒蛋白的工程菌株來自某間秘密溫室實驗室！', textEn: 'Morita confessed the toxin-producing bacteria came from a clandestine greenhouse lab!' },
        { speaker: 'rin', text: '我們已經鎖定那座溫室生技中心，馬上出發做桑格 DNA 定序追蹤突變源頭！', textEn: 'We’ve located the biotech greenhouse—let’s run Sanger sequencing to trace the mutant strain!' }
      ],
      scienceSummary: '本案運用 SDS-PAGE 變性電泳與西方墨點法 (Western Blot)：先依分子量分離，再電轉漬至 PVDF 膜並以一抗／HRP 二抗與 ECL 化學發光專一偵測 42 kDa 毒蛋白，徹底排除 68 kDa 交叉干擾。',
      scienceSummaryEn: 'SDS-PAGE + ECL Western Blot separates proteins by kDa and specifically detects the 42 kDa NOIR-P42 band while ruling out 68 kDa cross-reactivity.'
    }
  },

  // =========================================================================
  // CASE 09: 雙重螺旋的密碼 (Sanger DNA Sequencing)
  // =========================================================================
  {
    id: 'case9',
    code: 'CASE 09',
    title: '雙重螺旋的密碼',
    titleEn: 'Cipher of the Double Helix',
    subtitle: '生技溫室桑格定序與點突變追源',
    subtitleEn: 'Greenhouse Sanger DNA Sequencing',
    labType: 'sanger',
    labName: '桑格 DNA 定序法 (Sanger Sequencing)',
    labNameEn: 'Sanger DNA Sequencing (4-Color ddNTP)',
    difficulty: '★ ★ ★ ★',
    scienceTags: ['Sanger Sequencing', 'ddNTP', 'Missense Mutation'],
    briefing: '深夜植物生技溫室驚傳基因改造毒菌外洩！三間生技公司都否認培育過產毒菌株。利用四色螢光 ddNTP 桑格定序法比對四色電泳峰圖，找出單一鹼基錯義突變 (nt 104)，揪出暗中替黑鴉養菌的幕後實驗室！',
    briefingEn: 'An engineered toxin-producing bacterium leaked inside a midnight biotech greenhouse! Three rival labs deny involvement. Run 4-color ddNTP Sanger Sequencing to pinpoint the single-base missense mutation at nt 104!',
    introDialogues: [
      { speaker: 'rin', text: '這株工程菌和無害野生型幾乎一模一樣，只有單一鹼基突變讓它開始合成黑鴉毒素！', textEn: 'This strain is nearly identical to harmless wild-type—only a single point mutation turns on toxin synthesis!' },
      { speaker: 'soma', text: '普通凝膠電泳分不出單一鹼基差異，必須動用「桑格 DNA 定序法」直接讀出每一個鹼基！', textEn: 'Standard gels cannot resolve a single nucleotide swap—we need Sanger Sequencing to read every base!' }
    ],
    sceneKey: 'greenhouse',
    requiredClues: ['c9_flask', 'c9_usb', 'c9_spill'],
    hotspots: [
      {
        id: 'c9_flask', x: 74, y: 42,
        label: '發光細菌培養瓶', labelEn: 'Glowing Culture Flasks',
        modeRequired: 'any',
        evidenceTitle: '核心菌株：溫室培養液樣本 (Scene Broth)', evidenceTitleEn: 'Core Sample: Greenhouse Broth',
        evidenceDesc: '正在表達綠色螢光的改造大腸桿菌，已純化其質體 DNA 準備進行桑格定序。',
        evidenceDescEn: 'Fluorescent engineered E. coli plasmid DNA purified for Sanger sequencing.',
        dialogue: { speaker: 'rin', text: '質體 DNA 純度極高，可以立刻加入四色螢光 ddNTP 定序！', textEn: 'Plasmid DNA is ultra-pure—ready for 4-color ddNTP Sanger sequencing!' }
      },
      {
        id: 'c9_usb', x: 52, y: 80,
        label: '地上的加密隨身碟', labelEn: 'Fallen Encrypted USB',
        modeRequired: 'any',
        evidenceTitle: '三間嫌疑實驗室比對序列庫', evidenceTitleEn: '3 Suspect Lab Plasmid Samples',
        evidenceDesc: '隨身碟內含東都 (Lab A)、黑曜 (Lab B)、新星 (Lab C) 三間實驗室本週的質體存檔檢體。',
        evidenceDescEn: 'Contains archived plasmid samples from Toto (Lab A), Obsidian (Lab B), and Nova (Lab C).',
        dialogue: { speaker: 'soma', text: '三家實驗室的檢體都齊了，只要比對出誰的突變位點完全一致就破案！', textEn: 'All three suspect lab strains acquired—now let’s compare their chromatograms!' }
      },
      {
        id: 'c9_spill', x: 52, y: 86,
        label: '地面螢光培養液漬', labelEn: 'Fluorescent Broth Spill',
        modeRequired: 'uv',
        evidenceTitle: 'UV 確認：外洩點位於密碼子 104–106', evidenceTitleEn: 'UV Note: Target Region nt 100–110',
        evidenceDesc: 'UV 燈下培養液呈鮮明綠色螢光，標記目標突變區段位於 nt 100–110 的關鍵活性密碼子。',
        evidenceDescEn: 'Bright GFP fluorescence confirms the engineered gene cassette spanning nt 100–110.',
        dialogue: { speaker: 'soma', text: '目標鎖定在 nt 100–110 區段！回實驗室上定序儀！', textEn: 'Target region locked at nt 100–110—let’s sequence it!' }
      }
    ],
    suspects: [
      { id: 'lab_a', name: '東都生技 Lab A', nameEn: 'Toto Bio Lab A', role: '合法醫藥廠', roleEn: 'Licensed Pharma', alibi: '「我們只培養標準野生型無毒菌株 (GGA)。」', alibiEn: '"We only culture harmless wild-type GGA strains."', motive: '序列待定序核對。', motiveEn: 'Pending Sanger trace.' },
      { id: 'lab_b', name: '黑曜生技 Lab B', nameEn: 'Obsidian Lab B', role: '神秘私營實驗室', roleEn: 'Private Biotech', alibi: '「溫室外洩與我們無關，我們沒動過 104 號位點！」', alibiEn: '"We never touched nucleotide 104!"', motive: '資金流向疑似與黑鴉組織重疊。', motiveEn: 'Funding linked to NOIR shell accounts.' },
      { id: 'lab_c', name: '新星生技 Lab C', nameEn: 'Nova Bio Lab C', role: '大學育成中心', roleEn: 'Campus Incubator', alibi: '「我們做的是其他位置的無害突變研究！」', alibiEn: '"Our study edits a totally different harmless site!"', motive: '序列待定序核對。', motiveEn: 'Pending Sanger trace.' }
    ],
    deduction: {
      intro: '四色螢光電泳峰圖已讀出每一個鹼基！揪出替黑鴉製造突變毒菌的秘密實驗室！',
      introEn: 'The 4-color Sanger chromatogram has spoken! Expose the clandestine lab!',
      steps: [
        {
          question: '第一步【鏈終止原理】：桑格定序中，為什麼加入雙去氧核苷酸 (ddNTP) 會讓 DNA 合成精準停止？',
          questionEn: 'Step 1 [Sanger Mechanism]: Why does incorporating a ddNTP halt DNA extension?',
          options: [
            { id: 'a', text: 'ddNTP 缺乏 3\' 端羥基 (−OH)，無法與下一個核苷酸形成磷酸二酯鍵。', textEn: 'ddNTP lacks a 3\'-OH group, preventing phosphodiester bond formation with the next nucleotide.', correct: true, feedback: '滿分分子生物學！這正是 ddNTP 鏈終止法的核心。', feedbackEn: 'Exact molecular biology! No 3\'-OH means immediate chain termination.' },
            { id: 'b', text: 'ddNTP 會直接把雙股 DNA 剪斷成兩半。', textEn: 'ddNTP cuts double-stranded DNA in half.', correct: false, feedback: '剪斷 DNA 是限制酶的功能，ddNTP 是終止延伸！', feedbackEn: 'Cutting is done by restriction enzymes; ddNTP halts polymerization!' }
          ]
        },
        {
          question: '第二步【突變判讀】：現場菌株於 nt 104 發生 G → A 點突變，使密碼子由 GGA (Gly) 變為 AGA (Arg)。這屬於何種突變？',
          questionEn: 'Step 2 [Mutation Type]: nt 104 changed G → A (GGA Gly → AGA Arg). What type of mutation is this?',
          options: [
            { id: 'a', text: '錯義突變 (Missense Mutation)：單一鹼基替換改變了編碼的胺基酸。', textEn: 'Missense Mutation: a single base substitution changes the encoded amino acid.', correct: true, feedback: '完全正確！Gly → Arg 賦予了菌株合成毒素的能力！', feedbackEn: 'Spot on! Gly → Arg activates the toxin pathway!' },
            { id: 'b', text: '同義突變 (Silent Mutation)：胺基酸完全沒變。', textEn: 'Silent Mutation: amino acid unchanged.', correct: false, feedback: '甘胺酸 (Gly) 已變成精胺酸 (Arg)，並非同義突變！', feedbackEn: 'Glycine changed to Arginine—so it is missense, not silent!' }
          ]
        },
        {
          question: '第三步【鎖定幕後實驗室】：哪間實驗室的定序峰圖與現場毒菌 (nt 104 = A, 密碼子 AGA) 100% 吻合？',
          questionEn: 'Step 3 [Culprit Lab]: Which lab’s chromatogram matches nt 104 = A (AGA) 100%?',
          options: [
            { id: 'lab_a', text: '東都生技 Lab A (GGA)', textEn: 'Toto Bio Lab A (GGA)', correct: false, feedback: 'Lab A 是無毒野生型！', feedbackEn: 'Lab A is harmless wild-type!' },
            { id: 'lab_b', text: '黑曜生技 Lab B (ATCCAGAACGT)', textEn: 'Obsidian Lab B (ATCCAGAACGT)', correct: true, feedback: '真相只有一個！黑曜生技就是黑鴉組織的地下產毒基地！', feedbackEn: 'There is only one truth! Obsidian Lab B is NOIR’s secret bio-factory!' },
            { id: 'lab_c', text: '新星生技 Lab C (nt 107 突變)', textEn: 'Nova Bio Lab C (nt 107 edit)', correct: false, feedback: 'Lab C 的突變位置不在 nt 104！', feedbackEn: 'Lab C’s edit is at nt 107, not nt 104!' }
          ]
        }
      ],
      epilogue: [
        { speaker: 'soma', text: '警方查封了黑曜生技，但我們在主機裡發現了「苦艾」的最終暗殺計畫——目標是今晚東京國際化學峰會的諾貝爾獎得主！', textEn: 'Obsidian Lab is shut down—but its server revealed Absinthe’s ultimate plot at tonight’s Tokyo International Chemistry Summit!' },
        { speaker: 'absinthe', text: '（語音留言）白羽蒼真，這次我用的毒藥在 TLC、質譜儀、熔點測試裡和救命藥完全一模一樣！來看看你的光學與立體化學夠不夠格吧！', textEn: '(Voice message) Soma, this time my poison has the exact same TLC, MS, and melting point as the medicine! Let’s test your stereochemistry!' }
      ],
      scienceSummary: '本案運用桑格 DNA 定序法 (Sanger Sequencing)：利用缺乏 3\'-OH 的四色螢光 ddNTP 終止 DNA 合成並經毛細管雷射讀取序列，精準定位 nt 104 (G→A) 錯義突變並鎖定黑曜生技。',
      scienceSummaryEn: 'Sanger Sequencing with 4-color ddNTPs (no 3\'-OH) resolved the single-base missense mutation at nt 104 (G→A, Gly→Arg), tracing the strain to Obsidian Lab B.'
    }
  },

  // =========================================================================
  // CASE 10 (TRUE GRAND FINALE): 結晶裡的鏡像殺機 (Polarimetry & Chirality)
  // =========================================================================
  {
    id: 'case10',
    code: 'CASE 10 // GRAND FINALE',
    title: '結晶裡的鏡像殺機',
    titleEn: 'Mirror-Image Kill in the Crystal',
    subtitle: '國際化學峰會・旋光儀與手性對映體最終決戰',
    subtitleEn: 'Chemistry Summit Polarimetry Grand Finale',
    labType: 'polarimeter',
    labName: '旋光儀 (Polarimetry) 與手性異構物鑑定',
    labNameEn: 'Optical Polarimetry & Chiral Enantiomers',
    difficulty: '★ ★ ★ ★ ★',
    scienceTags: ['Polarimetry', 'Chirality (R)/(S)', 'Specific Rotation [α]'],
    briefing: '真正的大結局！苦艾在國際化學峰會貴賓室調包了諾貝爾得主的心臟急救膠囊：右旋 (R)-異構物 (+42°) 是救命藥，而它的鏡像左旋 (S)-異構物 (−42°) 是致命神經毒！兩者 TLC 與質譜完全相同，唯有「旋光儀」能揭穿這場完美鏡像魔術！',
    briefingEn: 'True Grand Finale! Absinthe swapped a Nobel laureate’s heart capsules: the (R)-enantiomer (+42°) is life-saving medicine, while its mirror-image (S)-enantiomer (−42°) is lethal! With identical TLC and MS, only a Polarimeter can shatter the illusion!',
    introDialogues: [
      { speaker: 'absinthe', text: '歡迎來到最終帷幕，名偵探。這顆白色膠囊的分子量、質譜、Rf 值都與心臟藥分毫不差——你憑什麼說它是毒藥？', textEn: 'Welcome to the final curtain, detective. This white capsule has the exact same mass spectrum and Rf as the heart medicine—how can you prove it’s poison?' },
      { speaker: 'soma', text: '苦艾，你忘了「分子的手性 (Chirality)」！只要讓平面偏振光穿過旋光儀，左旋還是右旋立刻現形！', textEn: 'You forgot molecular chirality, Absinthe! Pass plane-polarized light through a Polarimeter, and left vs. right rotation exposes everything!' }
    ],
    sceneKey: 'summit',
    requiredClues: ['c10_capsule', 'c10_water', 'c10_feather'],
    hotspots: [
      {
        id: 'c10_capsule', x: 46, y: 66,
        label: '銀色藥盒與白色膠囊', labelEn: 'Silver Pill Case & Capsules',
        modeRequired: 'any',
        evidenceTitle: '核心檢體：現場膠囊萃取液 (Victim Capsule)', evidenceTitleEn: 'Core Sample: Victim Capsule Extract',
        evidenceDesc: '與原裝心臟藥外觀、熔點、質譜完全一致，已配製為 1.0 g/mL 溶液裝入 1.0 dm 旋光管。',
        evidenceDescEn: 'Identical in appearance, melting point, and MS to the real medicine—prepared at 1.0 g/mL in a 1.0 dm polarimeter tube.',
        dialogue: { speaker: 'rin', text: '樣品管準備好了！我們馬上旋轉檢偏鏡，量測它的精確比旋光度 [α]！', textEn: 'Polarimeter tube ready! Let’s rotate the analyzer lens and measure [α]!' }
      },
      {
        id: 'c10_water', x: 30, y: 58,
        label: '水晶水瓶與藥單', labelEn: 'Crystal Carafe & Prescription',
        modeRequired: 'any',
        evidenceTitle: '處方箋：限用純 (R)-右旋異構物 (+42°)', evidenceTitleEn: 'Rx: Pure (R)-Enantiomer (+42°) Only',
        evidenceDesc: '藥典註明：(R)-對映體 ([α] = +42°) 為強心劑；(S)-對映體 ([α] = −42°) 為劇毒神經阻斷劑；消旋體為 0°。',
        evidenceDescEn: 'Pharmacopoeia: (R) = +42° medicine; (S) = −42° lethal neurotoxin; racemic = 0°.',
        dialogue: { speaker: 'soma', text: '只要證明這顆膠囊使偏振光向左旋轉到 −42°，苦艾就無從狡辯！', textEn: 'If the capsule rotates polarized light to −42°, Absinthe has nowhere left to run!' }
      },
      {
        id: 'c10_feather', x: 76, y: 66,
        label: '化妝鏡旁的黑色羽毛', labelEn: 'Black Feather by Mirror',
        modeRequired: 'uv',
        evidenceTitle: 'UV 暗號：苦艾的最後挑戰 [α] = −42°', evidenceTitleEn: 'UV Code: Absinthe’s Final Mark',
        evidenceDesc: 'UV 燈下羽毛根部浮現黑鴉徽記與手性符號，證實苦艾就在峰會後台親自調包！',
        evidenceDescEn: 'UV reveals NOIR’s raven crest on the feather—Absinthe made the swap in person!',
        dialogue: { speaker: 'soma', text: '苦艾就在這棟大樓裡！進實驗室鎖定旋光數據，這次徹底將他繩之以法！', textEn: 'Absinthe is still in this building! Lock the polarimetry data and end this!' }
      }
    ],
    suspects: [
      { id: 'r_med', name: '假說 A：正常 (R)-心臟藥 (+42°)', nameEn: 'Hypothesis A: Normal (R)-Drug (+42°)', role: '右旋救命藥', roleEn: 'Dextrorotatory Medicine', alibi: '若為正常藥品，檢偏鏡將於 +42° 達成雙半圓等亮。', alibiEn: 'Analyzer matches split-field at +42°.', motive: '無毒。', motiveEn: 'Safe.' },
      { id: 's_tox', name: '假說 B：苦艾調包的純 (S)-毒物 (−42°)', nameEn: 'Hypothesis B: Swapped Pure (S)-Toxin (−42°)', role: '左旋致命神經毒', roleEn: 'Levorotatory Neurotoxin', alibi: '若遭調包，檢偏鏡將於 −42° 達成雙半圓等亮，證明純 (S) 鏡像異構物！', alibiEn: 'Analyzer matches split-field at −42°, proving pure (S)-enantiomer swap!', motive: '黑鴉幹部苦艾蓄意下毒！', motiveEn: 'Deliberate chiral swap by Absinthe!' }
    ],
    deduction: {
      intro: '檢偏鏡的雙半圓光場已經完美對齊！用立體化學的終極鐵證，為這場與黑鴉組織的智鬥畫下句點！',
      introEn: 'The split-field polarimeter eyepiece is locked! Deliver the final stereochemical verdict!',
      steps: [
        {
          question: '第一步【立體化學原理】：為什麼一般 TLC 層析與 GC-MS 質譜儀都無法區分 (R)-救命藥與 (S)-毒物？',
          questionEn: 'Step 1 [Stereochemistry]: Why can neither standard TLC nor GC-MS distinguish (R) from (S) enantiomers?',
          options: [
            { id: 'a', text: '對映異構物在非手性環境下具有完全相同的分子量、極性、沸點與碎片模式，僅旋光方向相反。', textEn: 'Enantiomers share identical mass, polarity, boiling point, and MS fragments in achiral environments—differing only in optical rotation.', correct: true, feedback: '教科書等級的有機化學洞察！唯有手性環境或平面偏振光能區分它們。', feedbackEn: 'Textbook organic chemistry! Only chiral selectors or plane-polarized light distinguish them.' },
            { id: 'b', text: '因為 (S)-異構物的分子量是 (R)-異構物的兩倍。', textEn: '(S) has double the molecular weight of (R).', correct: false, feedback: '鏡像異構物的分子式與分子量完全相同！', feedbackEn: 'Enantiomers have identical molecular formulas and weights!' }
          ]
        },
        {
          question: '第二步【旋光判讀】：旋光儀量得現場膠囊萃取液 (l=1 dm, c=1 g/mL) 的旋光度 α = −42.0°，代表裡面裝的是什麼？',
          questionEn: 'Step 2 [Polarimetry Reading]: The capsule solution measured α = −42.0°. What does it contain?',
          options: [
            { id: 'a', text: '高純度的致命左旋 (S)-對映異構物 ([α] = −42°)，絕非 +42° 的心臟藥！', textEn: 'Pure lethal levorotatory (S)-enantiomer ([α] = −42°), NOT the +42° medicine!', correct: true, feedback: '無可辯駁！精準擊穿苦艾的鏡像偽裝！', feedbackEn: 'Irrefutable! You shattered Absinthe’s mirror-image trick!' },
            { id: 'b', text: '等量混合的消旋混合物 (Racemic 50:50)。', textEn: 'A 50:50 racemic mixture.', correct: false, feedback: '消旋混合物的旋光度互相抵銷，讀值應為 0°！', feedbackEn: 'A 50:50 racemic mixture cancels out to 0°!' }
          ]
        },
        {
          question: '第三步【最終將軍】：憑藉 −42° 的手性旋光鐵證與黑鴉羽毛，揭開這場十連案的終極勝利！',
          questionEn: 'Step 3 [Final Checkmate]: With α = −42° and the raven feather, seal the victory over Absinthe!',
          options: [
            { id: 'a', text: '當場攔截調包膠囊，以純 (S)-對映體毒物證據將「苦艾 (Absinthe)」逮捕歸案！', textEn: 'Intercept the swapped (S)-capsules and arrest Absinthe on airtight chiral proof!', correct: true, feedback: '真相永遠只有一個！十宗黑鴉大案全數告破，科學與正義獲得最終勝利！', feedbackEn: 'There is always only one truth! All 10 NOIR cases solved—science prevails!' },
            { id: 'b', text: '認定這只是藥廠合成時產生的無害消旋副產物。', textEn: 'Dismiss it as harmless racemic byproduct.', correct: false, feedback: '純 −42° 絕不可能是自然消旋，必為蓄意合成調包！', feedbackEn: 'Pure −42° proves deliberate enantioselective swap, not racemization!' }
          ]
        }
      ],
      epilogue: [
        { speaker: 'absinthe', text: '（被警方包圍，摘下黑色禮帽微微一笑）……−42°。真不愧是我選中的宿敵，白羽蒼真。這場十局生化對決，我心服口服。', textEn: '(Surrounded by police, tipping his fedora with a smirk) …−42°. Truly worthy of being my rival, Shirohane Soma. I concede this 10-case duel.' },
        { speaker: 'rin', text: '太棒了蒼真！諾貝爾得主平安無事，黑鴉組織的毒理部門也被我們徹底瓦解了！', textEn: 'We did it, Soma! The laureate is safe and NOIR’s entire toxicology division is dismantled!' },
        { speaker: 'soma', text: '從 ELISA 到旋光儀，分子世界裡沒有「完美犯罪」。謝謝你一直以來的推理相伴——我們下個謎題再見！', textEn: 'From ELISA to polarimetry, there is no perfect crime at the molecular level. Until our next mystery!' }
      ],
      scienceSummary: '本案運用旋光儀 (Polarimetry) 與有機立體化學：手性鏡像異構物 (R)/(S) 物理性質與質譜皆相同，唯獨旋轉平面偏振光方向相反；透過 [α] = α / (l·c) 測得 −42.0° 確證純 (S)-毒物調包，徹底擊敗苦艾。',
      scienceSummaryEn: 'Optical Polarimetry distinguishes chiral (R)/(S) enantiomers invisible to TLC/MS; measuring [α] = −42.0° proved the pure (S)-toxin swap and defeated Absinthe.'
    }
  }
];
