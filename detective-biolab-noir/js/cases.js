/* ==========================================================================
   CASE DATABASE & FORENSIC SCIENCE ENCYCLOPEDIA (中學至大學生化鑑識水平)
   ========================================================================== */

const CHARACTERS = {
  soma: {
    name: '白羽 蒼真',
    title: '高中生天才鑑識偵探',
    avatar: 'assets/soma.jpg',
    theme: 'cyan'
  },
  rin: {
    name: '橘 凜',
    title: '生化鑑識實驗室主任',
    avatar: 'assets/rin.jpg',
    theme: 'emerald'
  },
  absinthe: {
    name: '苦艾 (Absinthe)',
    title: '黑鴉組織 NOIR 毒理幹部',
    avatar: 'svg:absinthe',
    theme: 'crimson'
  }
};

const ENCYCLOPEDIA_ENTRIES = [
  {
    id: 'elisa',
    tag: '免疫學 / 生物化學',
    title: '夾心法 ELISA (Sandwich ELISA) 與比爾-朗伯定律',
    level: '高中選修生物 ～ 大學免疫學',
    summary: '利用兩種辨識不同抗原表位 (Epitopes) 的專一性抗體，將目標抗原「夾在中間」並透過酵素催化顯色進行定性與定量分析。',
    details: [
      '<strong>抗體特異性 (Specificity)</strong>：包被抗體 (Capture Ab) 固定於聚苯乙烯微孔盤底部；封閉液 (BSA) 填補未覆蓋空隙，防止非專一性吸附。',
      '<strong>關鍵洗滌 (Critical Wash)</strong>：加入偶聯辣根過氧化物酶 (HRP) 的檢測抗體 (Detect Ab) 後，必須徹底洗去游離抗體。否則游離 HRP 會直接氧化 TMB，導致陰性對照組出現<strong>假陽性 (False Positive)</strong>。',
      '<strong>酶促反應方程式</strong>：<code>TMB (無色) + H₂O₂ —[HRP]→ TMB⁺ 陽離子自由基 (藍色) + 2 H₂O</code>；加入硫酸終止液 (H₂SO₄) 後轉為黃色，於 450 nm 測得吸光度。',
      '<strong>定量原理</strong>：依據比爾-朗伯定律 <code>A = ε · b · c</code>，吸光度 (OD₄₅₀) 與孔內目標毒物濃度成正比。'
    ]
  },
  {
    id: 'luminol-pcr',
    tag: '法醫血清學 / 分子生物學',
    title: '魯米諾化學發光、PCR 擴增與瓊脂糖凝膠電泳',
    level: '高中生物 ～ 大學分子生物學',
    summary: '結合血紅素鐵離子催化的魯米諾顯影與 DNA 指紋電泳，即使血跡遭漂白水破壞仍可追蹤兇手基因。',
    details: [
      '<strong>魯米諾反應 (Luminol Chemiluminescence)</strong>：血紅素 (Hemoglobin) 中的亞鐵離子 (Fe²⁺) 作為催化劑，催化過氧化氫氧化魯米諾分子，釋放波長約 425 nm 的藍白色冷光。',
      '<strong>PCR 三階段溫控</strong>：① 變性 (Denaturation, 95°C) 打開雙股氫鍵 → ② 黏合 (Annealing, 58°C) 引子結合目標 STR 序列 → ③ 延伸 (Extension, 72°C) 耐熱 Taq DNA 聚合酶合成新股，使微量 DNA 呈 2ⁿ 指數擴增。',
      '<strong>瓊脂糖凝膠電泳 (Agarose Gel Electrophoresis)</strong>：DNA 骨架含大量帶負電的磷酸基團 (PO₄³⁻)，在電場中必由<strong>負極 (−) 泳動至正極 (+)</strong>。凝膠網孔如同分子篩，片段越短 (bp 越少) 阻力越小、移動越快。'
    ]
  },
  {
    id: 'tlc',
    tag: '分析化學 / 法醫毒理學',
    title: '薄層層析法 (TLC) 與 Rf 比移值鑑定',
    level: '高中化學 ～ 大學儀器分析',
    summary: '利用樣品成分在「極性固定相 (矽膠)」與「非極性/弱極性流動相 (有機展開液)」之間的分配係數差異進行快速分離與鑑定。',
    details: [
      '<strong>分離機理 (Polarity & Affinity)</strong>：矽膠板 (SiO₂) 表面富含極性矽醇基 (−OH)。極性越高的分子與矽膠吸附力越強，移動越慢；極性較低的分子較易溶於展開液，隨毛細現象上升越快。',
      '<strong>比移值 (Retention Factor, Rf)</strong>：計算公式為 <code>Rf = d_spot / d_solvent</code>（斑點移動距離 ÷ 展開液前沿距離），恆介於 0 與 1 之間。在相同固定相與展開液條件下，同一化合物必具備相同的 Rf 值。',
      '<strong>UV 254nm 螢光淬滅</strong>：矽膠板常含螢光指示劑，在 254 nm 紫外燈下呈亮綠色；含共軛雙鍵或芳香環的生物鹼毒物會吸收紫外光，顯現出清晰的暗斑。'
    ]
  },
  {
    id: 'blood-typing',
    tag: '法醫血清學 / 免疫遺傳學',
    title: 'ABO 與 Rh 血型凝集試驗 (Hemagglutination)',
    level: '國中生物 ～ 大學免疫學',
    summary: '利用抗 A、抗 B 與抗 D (Rh) 單株抗體血清，與紅血球表面特定醣蛋白抗原發生交聯凝集，快速篩檢並排除嫌疑人。',
    details: [
      '<strong>凝集機理 (Cross-Linking)</strong>：抗 A/抗 B 血清富含五聚體 IgM 抗體，能同時抓住多個紅血球表面的 A 或 B 抗原，形成肉眼可見的紅色凝塊 (Agglutination)。',
      '<strong>判讀原則</strong>：僅 Anti-A 凝集為 A 型；僅 Anti-B 凝集為 B 型；兩者皆凝集為 AB 型；兩者皆不凝集為 O 型。Anti-D 凝集則為 Rh⁺，否則為 Rh⁻。',
      '<strong>法醫價值</strong>：血型鑑定屬於「排除法」與快速初篩，若現場血跡為 AB⁺，即可立即排除 O 型或 A 型嫌疑人。'
    ]
  },
  {
    id: 'titration',
    tag: '分析化學 / 酸鹼平衡',
    title: '酸鹼中和滴定 (Acid-Base Titration) 與當量點',
    level: '高中化學 ～ 大學分析化學',
    summary: '使用已知精確濃度的標準鹼液 (如 0.100 M NaOH) 滴定未知強酸檢體，透過指示劑變色與 pH 突躍曲線求得未知酸莫耳濃度。',
    details: [
      '<strong>當量點公式</strong>：單質子強酸與強鹼完全中和時 <code>n(H⁺) = n(OH⁻)</code>，即 <code>M_a · V_a = M_b · V_b</code>。',
      '<strong>滴定終點與指示劑</strong>：酚酞 (Phenolphthalein) 在酸性溶液中無色，於 pH 8.2～10.0 轉為微粉紅色；強酸強鹼滴定在當量點附近 pH 會由 3 劇烈跳升至 11，半滴之差即可精準變色。'
    ]
  },
  {
    id: 'gc-ms',
    tag: '儀器分析 / 法醫毒理學',
    title: '氣相層析質譜儀 (GC-MS) 與分子碎片解析',
    level: '大學分析化學 / 有機光譜學',
    summary: '結合氣相層析 (GC) 的高解析分離能力與質譜儀 (MS) 的電子撞擊碎片指紋，是國際法醫毒理學界公認的「黃金標準」。',
    details: [
      '<strong>GC 滯留時間 (Retention Time, t_R)</strong>：揮發性混合物隨惰性載氣 (He) 通過高溫毛細管柱，依沸點與極性依序分離出獨立波峰。',
      '<strong>MS 質荷比 (m/z) 與分子離子峰 (M⁺)</strong>：70 eV 高能電子束將目標分子打碎成帶正電碎片離子。最右側代表完整分子量的稱為<strong>分子離子峰 (M⁺)</strong>，訊號最強 (100%) 者為<strong>基峰 (Base Peak)</strong>，可精準比對 NIST 質譜庫。'
    ]
  },
  {
    id: 'enzyme-kinetics',
    tag: '生物化學 / 毒理藥理學',
    title: '米氏酵素動力學 (Michaelis-Menten) 與抑制劑分類',
    level: '大學生物化學 / 藥理學',
    summary: '透過量測不同受質濃度 [S] 下的初反應速率 v₀，分析最大速率 Vmax 與米氏常數 Km 的變化，判斷神經毒劑的抑制機制並選定解毒劑。',
    details: [
      '<strong>米氏方程式</strong>：<code>v₀ = (Vmax · [S]) / (Km + [S])</code>，其中 Km 為達到 ½ Vmax 所需的受質濃度，反映酵素與受質的親和力。',
      '<strong>競爭性抑制 (Competitive Inhibition)</strong>：毒物與受質競爭同一活性位點，導致表觀 <strong>Km 升高</strong>，但只要提高受質或解毒劑濃度仍可達相同 <strong>Vmax 不變</strong>。',
      '<strong>非競爭性抑制 (Non-competitive)</strong>：毒物結合異位點，使 <strong>Vmax 下降</strong> 但 <strong>Km 不變</strong>。雙倒數圖 (Lineweaver-Burk) 可一眼區分兩者交點位置！'
    ]
  }
];

const CASES = [
  // =========================================================================
  // CASE 01: 毒宴的微笑 (Sandwich ELISA)
  // =========================================================================
  {
    id: 'case1',
    code: 'CASE 01',
    title: '毒宴的微笑',
    subtitle: '慈善晚宴 Sweet-X 毒殺事件',
    labType: 'elisa',
    labName: '夾心法 ELISA 免疫定量分析',
    difficulty: '★ ★ ☆',
    scienceTags: ['Sandwich ELISA', 'HRP-TMB 催化', 'OD450 定量'],
    syndicateClue: '現場留下黑鴉組織 (NOIR) 的「SWEET-X #01」暗號卡',
    briefing: '年度慈善晚宴上，奎姆比市長在品嚐甜點後突然過敏性休克昏迷！急診毒理快篩指出體內含有非法合成神經甜味劑「Sweet-X」。嫌犯鎖定兩位受邀糕點師，而現場似乎出現了神秘犯罪組織「黑鴉 (NOIR)」的蹤跡…',
    introDialogues: [
      { speaker: 'soma', text: '奎姆比市長剛吃下晚宴甜點就休克倒地……醫院證實是致命人工甜味劑「Sweet-X」引發的急性免疫風暴。' },
      { speaker: 'rin', text: '蒼真，我已經將兩位嫌疑糕點師的作品拆解為「麵團/餅皮」與「內餡/糖霜」四組檢體！不過在進實驗室前，我們先仔細勘查一下宴會現場吧。' },
      { speaker: 'soma', text: '沒錯，別漏掉任何細節。試著切換「UV 紫外燈」掃描甜點桌，黑鴉組織的人最喜歡留下挑釁的暗號。' }
    ],
    sceneKey: 'banquet',
    requiredClues: ['c1_pie', 'c1_cake', 'c1_card'],
    hotspots: [
      {
        id: 'c1_pie',
        x: 24, y: 74,
        label: '主廚亞倫的蘋果派',
        modeRequired: 'any',
        evidenceTitle: '檢體 A：蘋果派 (餅皮與內餡)',
        evidenceDesc: '主廚亞倫端給市長的招牌蘋果派，外觀無異狀。已採集「餅皮 (Al Crust)」與「蘋果內餡 (Al Filling)」送交 ELISA 實驗室。',
        dialogue: { speaker: 'rin', text: '蘋果派的餅皮與蘋果內餡都已經無菌採樣完成，表面聞起來只有肉桂與焦糖味。' }
      },
      {
        id: 'c1_glass',
        x: 49, y: 78,
        label: '打翻的香檳杯',
        modeRequired: 'any',
        evidenceTitle: '打翻的香檳杯與餐巾',
        evidenceDesc: '市長休克瞬間打翻的酒杯。杯緣僅有微量香檳殘留，無毒物反應，證實毒物來自固體甜點而非飲品。',
        dialogue: { speaker: 'soma', text: '酒杯是在他咬下第二口甜點後才摔落的。看來毒物確實藏在糕點之中。' }
      },
      {
        id: 'c1_cake',
        x: 74, y: 72,
        label: '貝蒂的香草年輪蛋糕',
        modeRequired: 'any',
        evidenceTitle: '檢體 B：香草蛋糕 (蛋糕體與糖霜)',
        evidenceDesc: '甜點師貝蒂特製的香草年輪蛋糕。若以 UV 365nm 照射，糖霜表層會出現微弱藍光！已採集「蛋糕體 (Betty Cake)」與「香草糖霜 (Betty Glaze)」。',
        dialogue: { speaker: 'soma', text: '這層香草糖霜的光澤有點太過均勻了……凜，務必把蛋糕體與表層糖霜分開做 ELISA 夾心檢測！' }
      },
      {
        id: 'c1_card',
        x: 87, y: 90,
        label: '黑色羽毛卡片',
        modeRequired: 'uv',
        evidenceTitle: '黑鴉組織暗號卡 (UV 顯影)',
        evidenceDesc: '藏在桌布陰影下的黑色卡片，在 365nm UV 燈下顯現隱形墨水「SWEET-X #01」。證明這並非單純的商業競爭，而是黑鴉組織的測試行動！',
        dialogue: { speaker: 'soma', text: '找到了！「SWEET-X #01」……黑鴉組織把這場慈善晚宴當成了新型毒物的實戰測試場！' }
      }
    ],
    suspects: [
      {
        id: 'alan',
        name: '主廚 亞倫 (Chef Alan)',
        role: '老字號法式主廚',
        alibi: '「我的蘋果派全程由兩名學徒看著出爐！我雖然和市長在市政補助上有過口角，但絕不可能在食物裡下毒！」',
        motive: '餐廳曾因市長推動的都更案面臨拆遷危機。'
      },
      {
        id: 'betty',
        name: '甜點師 貝蒂 (Patissier Betty)',
        role: '新銳分子料理甜點師',
        alibi: '「我的香草蛋糕是用傳統天然香草莢烘焙的，我根本沒聽過什麼 Sweet-X！最後淋糖霜時我是一個人在後台完成的，因為那是獨家秘方！」',
        motive: '近期欠下巨額債務，傳聞暗中收受神秘金主的「特製糖漿」贊助。'
      }
    ],
    deduction: {
      intro: '微孔盤的顯色與 OD₄₅₀ 吸光度數據已經無可辯駁！在眾目睽睽之下，揭穿這場毒宴的真相吧！',
      steps: [
        {
          question: '第一步【科學證據】：在嚴格通過陽性/陰性對照組驗證的 Sandwich ELISA 中，哪一項檢體呈現強陽性 (深藍/高 OD₄₅₀)？',
          options: [
            { id: 'a', text: '主廚亞倫的蘋果派內餡 (Al\'s Filling)', correct: false, feedback: '再看仔細！亞倫的餅皮與內餡孔洞皆保持清澈無色，OD₄₅₀ 接近 0，代表不含 Sweet-X。' },
            { id: 'b', text: '貝蒂的香草年輪蛋糕麵團 (Betty\'s Cake)', correct: false, feedback: '蛋糕麵團本身是陰性！毒物並不是在烘焙前混入麵團的。' },
            { id: 'c', text: '貝蒂的香草糖霜 (Betty\'s Glaze)', correct: true, feedback: '正解！只有陽性對照組與「貝蒂的香草糖霜」產生 HRP-TMB 強烈顯色反應！' }
          ]
        },
        {
          question: '第二步【破除偽證】：為什麼「蛋糕麵團陰性、唯獨糖霜陽性」能直接擊破兇手的辯詞？',
          options: [
            { id: 'a', text: '因為 Sweet-X 耐高溫，不可能只留在糖霜裡。', correct: false, feedback: '相反地，正因為糖霜是烘焙完成後「單獨在後台淋上去」的，才只有犯人本人有機會添加！' },
            { id: 'b', text: '貝蒂親口承認最後淋糖霜是她「獨自在後台完成」，其他人根本無法觸碰糖霜！', correct: true, feedback: '一針見血！完美的不在場辯詞反而成了鎖死她單獨犯案的鐵證！' },
            { id: 'c', text: '因為陰性對照組沒有洗乾淨，所以只有糖霜變色。', correct: false, feedback: '若未洗淨游離 HRP 抗體，會是「全盤假陽性」，而非單獨糖霜變色。' }
          ]
        },
        {
          question: '第三步【指認真兇】：誰收受了黑鴉組織 (NOIR) 的「特製糖漿」，在晚宴上毒害了奎姆比市長？',
          options: [
            { id: 'alan', text: '主廚 亞倫 (Chef Alan)', correct: false, feedback: '亞倫的檢體完全清白，別被表面的都更動機誤導了！' },
            { id: 'betty', text: '甜點師 貝蒂 (Patissier Betty)', correct: true, feedback: '真相只有一個！貝蒂，妳為了償還債務，替黑鴉組織測試了編號 SWEET-X #01 的神經毒劑！' }
          ]
        }
      ],
      epilogue: [
        { speaker: 'soma', text: '貝蒂已經認罪，她坦承是一名戴著黑色禮帽、代號「苦艾 (Absinthe)」的神秘人物交給她那瓶無色糖漿。' },
        { speaker: 'absinthe', text: '（遠處大廈天台）呵呵……沒想到警方身邊藏著這麼敏銳的小偵探。不過，Sweet-X 只是開胃菜罷了……' },
        { speaker: 'rin', text: '蒼真！大學生技中心剛剛發生了密室命案，死者生前似乎正在破解黑鴉組織的資料庫！我們立刻出發！' }
      ],
      scienceSummary: '本案運用 Sandwich ELISA（夾心酵素免疫分析）：Capture Ab 專一捕獲 Sweet-X 抗原，HRP 標記之 Detect Ab 形成夾心複合物，徹底洗滌去除游離酶後加入 TMB/H₂O₂ 催化顯色，並以 H₂SO₄ 終止反應讀取 OD₄₅₀ 吸光度。'
    }
  },

  // =========================================================================
  // CASE 02: 密室的隱形血跡 (Luminol + PCR & Agarose Gel Electrophoresis)
  // =========================================================================
  {
    id: 'case2',
    code: 'CASE 02',
    title: '密室的隱形血跡',
    subtitle: '生技實驗室 DNA 電泳追兇',
    labType: 'gel',
    labName: 'PCR 擴增與瓊脂糖凝膠電泳',
    difficulty: '★ ★ ★',
    scienceTags: ['魯米諾化學發光', 'PCR 溫控循環', 'DNA 凝膠電泳'],
    syndicateClue: '死者電腦記錄了「NOIR_DATA_BACKUP」，現場血跡遭漂白抹除',
    briefing: '聖星大學生技所研究員「佐伯」陳屍於反鎖的生化實驗室內。兇手用高濃度漂白水徹底擦拭了現場，試圖製造「無痕密室」。但科學不會說謊——利用魯米諾發光反應揪出隱形血跡，再以 PCR 與凝膠電泳比對 DNA 指紋！',
    introDialogues: [
      { speaker: 'rin', text: '佐伯研究員倒在實驗室裡，現場聞起來有刺鼻的漂白水味，肉眼完全看不到血跡……' },
      { speaker: 'soma', text: '兇手很懂基礎清潔，但他忘了一件事：血紅素裡的亞鐵離子 (Fe²⁺) 即使被漂白稀釋，依然能催化化學發光！' },
      { speaker: 'soma', text: '凜，關掉室內照明，切換成「魯米諾噴霧 (Luminol)」模式掃描地板和實驗台！' }
    ],
    sceneKey: 'biolab',
    requiredClues: ['c2_blood', 'c2_coat', 'c2_pc'],
    hotspots: [
      {
        id: 'c2_pc',
        x: 38, y: 40,
        label: '亮著的電腦終端',
        modeRequired: 'any',
        evidenceTitle: '實驗室電腦紀錄 (22:15)',
        evidenceDesc: '螢幕顯示 22:15 門禁鎖定前，死者正在備份名為「NOIR_DATA_BACKUP」的加密資料，隨即遭到襲擊。',
        dialogue: { speaker: 'soma', text: '22:15 的存取紀錄……死者顯然發現了實驗室裡藏著黑鴉組織的內鬼！' }
      },
      {
        id: 'c2_chair',
        x: 23, y: 78,
        label: '翻倒的辦公椅',
        modeRequired: 'any',
        evidenceTitle: '激烈掙扎痕跡',
        evidenceDesc: '辦公椅翻倒，椅背有銳利刮痕，顯示死者曾與兇手發生近身搏鬥，兇手本人極可能也在搏鬥中受傷流血。',
        dialogue: { speaker: 'rin', text: '從打鬥痕跡來看，兇手在搶奪硬碟時應該也被碎玻璃劃傷了！' }
      },
      {
        id: 'c2_blood',
        x: 52, y: 82,
        label: '發光的隱形血跡',
        modeRequired: 'luminol',
        evidenceTitle: '魯米諾顯影：地板拖曳血跡',
        evidenceDesc: '噴灑魯米諾與過氧化氫後發出強烈藍光！證實此處曾有大量出血並遭漂白水刻意擦拭。',
        dialogue: { speaker: 'soma', text: '漂亮！Fe²⁺ 催化魯米諾釋放 425nm 藍光——這間密室根本不是意外，而是蓄意謀殺後偽裝的現場！' }
      },
      {
        id: 'c2_coat',
        x: 78, y: 54,
        label: '桌角勾破的實驗袍碎布',
        modeRequired: 'luminol',
        evidenceTitle: '關鍵 DNA 樣本：兇手微量血跡 (Sample X)',
        evidenceDesc: '勾在桌角的白色碎布上，魯米諾偵測出與死者位置分離的兩滴微弱血斑！已送往 PCR 擴增並準備進行凝膠電泳。',
        dialogue: { speaker: 'rin', text: '這兩滴血不在死者倒臥的位置，一定是兇手逃離時劃傷留下的！馬上用 PCR 擴增這份微量 DNA！' }
      }
    ],
    suspects: [
      {
        id: 'lin',
        name: '林 教授 (Prof. Lin)',
        role: '生技所計畫主持人',
        alibi: '「22:00 我就離開大樓去參加學會晚宴了，手上的小傷口是切牛排劃到的。」',
        motive: '研究經費來源可疑，疑似暗中接受黑鴉組織資助。'
      },
      {
        id: 'gao',
        name: '高 助教 (TA Gao)',
        role: '實驗室門禁管理員',
        alibi: '「我一直在隔壁無菌室配製培養基，根本沒進主實驗室。但我確實有主實驗室的備用磁卡。」',
        motive: '曾因實驗數據造假被死者佐伯嚴厲警告。'
      },
      {
        id: 'kuroda',
        name: '黑田 研究員 (Dr. Kuroda)',
        role: '外聘毒理客座研究員',
        alibi: '「我對佐伯的死毫不知情。案發當時我在地下停車場講電話，實驗袍袖口破掉是因為勾到車門。」',
        motive: '三個月前才空降進入實驗室，背景資料高度保密，與黑鴉組織特徵高度吻合。'
      }
    ],
    deduction: {
      intro: 'UV 透射儀已經點亮了 SYBR Safe 螢光條帶！DNA 的分子指紋絕不會說謊，揪出潛伏在大學裡的黑鴉內鬼吧！',
      steps: [
        {
          question: '第一步【電泳原理】：在瓊脂糖凝膠電泳中，為什麼 DNA 片段會由負極 (−) 往正極 (+) 移動，且 280 bp 條帶比 850 bp 跑得更遠？',
          options: [
            { id: 'a', text: 'DNA 含帶負電的磷酸骨架被正極吸引；片段越短受到凝膠網孔阻力越小、泳動越快。', correct: true, feedback: '完全正確！這正是分子生物學中依據鹼基對長度 (bp) 分離 DNA 片段的核心機制。' },
            { id: 'b', text: 'DNA 帶正電被負極吸引；片段越長質量越重所以跑得越快。', correct: false, feedback: '觀念相反了！DNA 的磷酸基團 (PO₄³⁻) 帶負電，且長片段容易被瓊脂糖網孔卡住而移動較慢。' },
            { id: 'c', text: '純粹靠重力向下流，與電荷無關。', correct: false, feedback: '電泳是水平槽，驅動力來自電場與 DNA 磷酸骨架所帶的負電荷！' }
          ]
        },
        {
          question: '第二步【圖譜比對】：根據 UV 302nm 螢光電泳圖，現場桌角碎布血跡 (Sample X) 的三條 STR 條帶 (850 bp / 520 bp / 280 bp) 與哪位嫌疑人 100% 吻合？',
          options: [
            { id: 'lin', text: '林 教授 (條帶：900 / 610 / 350 bp)', correct: false, feedback: '條帶位置明顯不符！林教授的 DNA 圖譜與現場樣本 X 不同。' },
            { id: 'gao', text: '高 助教 (條帶：760 / 480 / 210 bp)', correct: false, feedback: '高助教的片段長度偏短，與樣本 X 並不吻合。' },
            { id: 'kuroda', text: '黑田 研究員 (條帶：850 / 520 / 280 bp)', correct: true, feedback: '完美吻合！三組 STR 擴增片段的分子量與遷移距離與現場血跡 X 完全一致！' }
          ]
        },
        {
          question: '第三步【擊碎不在場證明】：黑田辯稱實驗袍破口是「勾到車門」，我們該如何用現場證據與 DNA 結果將他定罪？',
          options: [
            { id: 'a', text: '勾破的白色碎布就留在反鎖的實驗室桌角，且上面沾有黑田本人的血跡 DNA，徹底戳破他在停車場的謊言！', correct: true, feedback: '真相只有一個！黑田，你就是潛伏在生技所的黑鴉組織內鬼！' },
            { id: 'b', text: '因為只有黑田有地下停車場的停車證。', correct: false, feedback: '這無法推翻不在場證明，請結合桌角碎布與 DNA 鑑定結果！' }
          ]
        }
      ],
      epilogue: [
        { speaker: 'soma', text: '黑田被捕前吞下了微型膠囊企圖銷毀手機，但我們搶先截獲了他發給「苦艾 (Absinthe)」的最後一封加密訊息……' },
        { speaker: 'rin', text: '解密出來了！今晚 23:00，黑鴉組織的毒理核心人物「苦艾」將親自現身「星穹天文台 VIP 晚宴」，執行最終毒殺計畫！' },
        { speaker: 'absinthe', text: '（冷笑）竟然能從漂白過的血跡裡追到這裡……白羽蒼真，今晚在星空之下，來一場最高水準的化學對決吧！' }
      ],
      scienceSummary: '本案結合法醫魯米諾化學發光 (Fe²⁺ 催化 H₂O₂ 氧化釋放 425 nm 藍光)、PCR 三段溫控擴增 (95°C 變性 / 58°C 黏合 / 72°C 延伸) 與瓊脂糖凝膠電泳 (負電 DNA 往正極移動，依 bp 大小分離) 鎖定真兇。'
    }
  },

  // =========================================================================
  // CASE 03: 黑鴉的終極毒藥 (Thin-Layer Chromatography & UV-Vis)
  // =========================================================================
  {
    id: 'case3',
    code: 'CASE 03 // FINAL',
    title: '黑鴉的終極毒藥',
    subtitle: '星穹天文台 TLC 層析與終極對決',
    labType: 'tlc',
    labName: '薄層層析法 (TLC) 與 Rf 毒理鑑定',
    difficulty: '★ ★ ★ ★',
    scienceTags: ['薄層層析 TLC', 'Rf 比移值計算', 'UV 254nm 螢光淬滅'],
    syndicateClue: '黑鴉幹部「苦艾 (Absinthe)」親臨現場，以無味生物鹼毒害國際檢察官',
    briefing: '最終決戰！在星穹天文台頂樓 VIP 廳，負責調查黑鴉組織的國際檢察官在舉杯後突發神經麻痺倒下。現場封鎖後，警方從三名可疑人士身上扣押了三瓶不明液體。利用薄層層析法 (TLC) 精準計算 Rf 值，揭穿「苦艾」的偽裝！',
    introDialogues: [
      { speaker: 'absinthe', text: '歡迎來到星穹天文台，小偵探。檢察官的紅酒裡被混入了無色無味的特製生物鹼——但這裡有三個嫌疑瓶，你能在十五分鐘內用化學證明哪一瓶才是真毒嗎？' },
      { speaker: 'soma', text: '苦艾，別想用魔術般的手法混淆視聽！分子的極性與層析比移值 (Rf) 是無法偽造的物理常數。' },
      { speaker: 'rin', text: '蒼真，先搜查天文台 VIP 廳，用 UV 254nm/365nm 找齊酒杯毒物殘留與現場物證，然後我們立刻進行 TLC 薄層層析！' }
    ],
    sceneKey: 'observatory',
    requiredClues: ['c3_wine', 'c3_ampoule', 'c3_cufflink'],
    hotspots: [
      {
        id: 'c3_keypad',
        x: 12, y: 50,
        label: 'VIP 門禁電子鎖',
        modeRequired: 'any',
        evidenceTitle: '門禁紀錄：僅三人進出吧台',
        evidenceDesc: '系統顯示案發前 10 分鐘內，僅有侍酒師「雷歐」、名媛「雪莉」與神秘賓客「銀髮紳士」曾靠近紅酒醒酒器。',
        dialogue: { speaker: 'soma', text: '進出吧台的只有這三個人，苦艾的偽裝一定就在他們之中！' }
      },
      {
        id: 'c3_wine',
        x: 56, y: 64,
        label: '紅酒醒酒器與酒杯',
        modeRequired: 'any',
        evidenceTitle: '核心檢體：毒酒萃取液 (Wine Extract)',
        evidenceDesc: '從中毒紅酒中以有機溶劑萃取出的未知生物鹼殘留液，將作為 TLC 層析的對照目標。',
        dialogue: { speaker: 'rin', text: '已用乙酸乙酯完成液-液萃取，去除紅酒色素干擾，準備點樣在矽膠 TLC 板上！' }
      },
      {
        id: 'c3_ampoule',
        x: 25, y: 87,
        label: '地毯邊的碎裂安瓿瓶',
        modeRequired: 'uv',
        evidenceTitle: '碎裂玻璃安瓿瓶 (微量結晶)',
        evidenceDesc: 'UV 燈下呈現強烈螢光反應，瓶身極薄，設計成可藏於袖口或戒指中捏碎下毒。',
        dialogue: { speaker: 'soma', text: '這種客製化的薄壁安瓿瓶……果然是黑鴉組織的慣用手法！' }
      },
      {
        id: 'c3_cufflink',
        x: 80, y: 84,
        label: '掉落的銀色黑鴉袖扣',
        modeRequired: 'uv',
        evidenceTitle: '沾有螢光毒粉的黑鴉袖扣',
        evidenceDesc: '刻有黑鴉紋章的銀色袖扣，UV 燈下可見縫隙中卡著與安瓿瓶相同的微晶毒粉！',
        dialogue: { speaker: 'soma', text: '袖扣縫隙裡沾滿了未完全溶解的生物鹼微晶！只要 TLC 證明哪個嫌疑瓶的 Rf 值與紅酒萃取液及 NOIR-V 標準品一致，就能一舉將苦艾將軍！' }
      }
    ],
    suspects: [
      {
        id: 'leo',
        name: '嫌疑人 A：侍酒師 雷歐',
        role: '天文台首席侍酒師',
        alibi: '「隨身瓶裡只是我調配的肉桂丁香香料萃取液，用來測試紅酒香氣層次的！」',
        motive: '扣押物：Vial A（棕色香料瓶）。'
      },
      {
        id: 'sherry',
        name: '嫌疑人 B：名媛 薇薇安',
        role: '製藥集團千金',
        alibi: '「那瓶液體只是醫生開的散瞳眼藥水（含微量阿托品），我因為眼壓高才隨身攜帶！」',
        motive: '扣押物：Vial B（透明滴眼瓶）。'
      },
      {
        id: 'guest',
        name: '嫌疑人 C：銀髮紳士（偽裝者）',
        role: '自稱藝術鑑賞家',
        alibi: '「我不過是來欣賞星空的賓客，銀色隨身瓶裡裝的是高純度薄荷漱口精罷了，別把我和黑鴉混為一談。」',
        motive: '扣押物：Vial C（銀色隨身瓶），且左手袖口缺少一枚銀色袖扣！'
      }
    ],
    deduction: {
      intro: 'UV 254nm 下的矽膠 TLC 板已經顯現出完美的淬滅暗斑！結合精準計算的 Rf 值與現場物證，揭開「苦艾 (Absinthe)」的真面目！',
      steps: [
        {
          question: '第一步【層析計算】：展開液前沿移動距離為 10.0 cm，毒酒萃取液 (Wine Extract) 與 NOIR-V 標準品斑點均上升了 7.4 cm，其 Rf 值為多少？',
          options: [
            { id: 'a', text: 'Rf = 0.26（高極性，緊密吸附於矽膠固定相）', correct: false, feedback: '算錯了！Rf = d_spot / d_solvent = 7.4 / 10.0，且數值越大代表極性越低、隨展開液移動越快。' },
            { id: 'b', text: 'Rf = 0.74（較低極性，與非極性流動相親和力較高）', correct: true, feedback: '精準無誤！Rf = 7.4 / 10.0 = 0.74，與黑鴉神經毒 NOIR-V 標準品完全一致！' },
            { id: 'c', text: 'Rf = 1.35（超出展開液前沿）', correct: false, feedback: '物理上不可能！任何溶質都不可能跑得比展開液前沿還快，Rf 值必介於 0 與 1 之間。' }
          ]
        },
        {
          question: '第二步【排除干擾】：名媛薇薇安的 Vial B 在 TLC 板上出現 Rf = 0.32 的暗斑，這代表什麼？',
          options: [
            { id: 'a', text: 'Vial B 與阿托品標準品 (Rf = 0.32) 吻合，確實只是普通散瞳眼藥水，並非本案毒藥 NOIR-V。', correct: true, feedback: '冷靜的科學判斷！TLC 層析一次就排除了阿托品的干擾，避免錯怪無辜！' },
            { id: 'b', text: 'Vial B 就是致命毒藥，只是被紅酒稀釋所以跑得比較慢。', correct: false, feedback: '在相同展開液與溫度下，同一化合物的 Rf 值是固定特徵，不會因為稀釋而從 0.74 變成 0.32！' }
          ]
        },
        {
          question: '第三步【終極指認】：哪位嫌疑人的隨身瓶呈現 Rf = 0.74 且通過 UV-Vis λmax = 285 nm 確證，他就是黑鴉幹部「苦艾 (Absinthe)」？',
          options: [
            { id: 'leo', text: '侍酒師 雷歐 (Vial A, Rf = 0.55)', correct: false, feedback: 'Vial A 的 Rf 為 0.55，與毒酒萃取液不符！' },
            { id: 'sherry', text: '名媛 薇薇安 (Vial B, Rf = 0.32)', correct: false, feedback: 'Vial B 是阿托品眼藥水，並不是 NOIR-V！' },
            { id: 'guest', text: '銀髮紳士 (Vial C, Rf = 0.74) —— 真正的「苦艾 (Absinthe)」！', correct: true, feedback: '真相永遠只有一個！Vial C 的 Rf = 0.74 與紅酒毒物完全一致，再加上地毯上的黑鴉袖扣，你無路可逃了，苦艾！' }
          ]
        }
      ],
      epilogue: [
        { speaker: 'absinthe', text: '啪、啪、啪……精彩的推理與無懈可擊的層析數據！白羽蒼真，我記住你的名字了。不過，黑鴉組織的冰山才剛露出一角，我們很快會再見的……（啟動煙霧彈自天文台外牆索降逃逸）' },
        { speaker: 'rin', text: '雖然被苦艾逃脫了，但我們成功保住了檢察官的性命，還繳獲了 NOIR-V 的完整樣本與製程線索！' },
        { speaker: 'soma', text: '無論黑鴉組織藏得多深，只要犯罪留下分子層級的痕跡，科學與推理就一定能將他們徹底揭穿。這場對決，才正要開始！' }
      ],
      scienceSummary: '本案運用薄層層析法 (TLC)：極性矽膠板為固定相、有機溶劑為流動相，依極性差異分離未知毒物並計算比移值 Rf = d_spot / d_solvent (= 0.74)，輔以 UV 254nm 螢光淬滅與紫外光譜 λmax = 285 nm 確證毒物分子。'
    }
  },

  // =========================================================================
  // CASE 04: 鮮紅的偽證 (ABO & Rh Blood Typing Agglutination)
  // =========================================================================
  {
    id: 'case4',
    code: 'CASE 04',
    title: '鮮紅的偽證',
    subtitle: '午夜碼頭貨倉 ABO/Rh 血型凝集案',
    labType: 'blood',
    labName: 'ABO 與 Rh 血型凝集試驗',
    difficulty: '★ ★ ☆',
    scienceTags: ['紅血球抗原抗體', 'IgM 交聯凝集', 'Rh(D) 因子'],
    syndicateClue: '黑鴉走私貨櫃遭劫，現場木箱與繃帶留下神秘血跡',
    briefing: '午夜橫濱港貨倉內，一批標記「NOIR-CARGO 04」的違禁化學原料遭不明人士破壞，現場留有新鮮血跡。三名碼頭嫌疑人各執一詞，甚至有人謊稱自己是 O 型血。立即採集血樣，透過抗 A、抗 B、抗 D 血清進行凝集試驗揪出說謊者！',
    introDialogues: [
      { speaker: 'soma', text: '黑鴉組織的走私貨櫃在碼頭被內鬼破壞了，木箱尖刺和角落的繃帶上都留有鮮紅血跡。' },
      { speaker: 'rin', text: 'DNA 電泳需要數小時，但我們可以先用「ABO / Rh 血型凝集試驗」在五分鐘內直接排除不符的嫌疑人，甚至當場戳破偽證！' },
      { speaker: 'soma', text: '走吧，先用魯米諾和 UV 燈把碼頭貨倉的物證全部採齊！' }
    ],
    sceneKey: 'harbor',
    requiredClues: ['c4_crate', 'c4_bandage', 'c4_manifest'],
    hotspots: [
      {
        id: 'c4_crate',
        x: 56, y: 58,
        label: '木箱尖刺血跡',
        modeRequired: 'any',
        evidenceTitle: '核心血樣：木箱尖刺新鮮血跡 (Scene Blood)',
        evidenceDesc: '破壞者在撬開 NOIR 貨箱時劃傷手臂留下的新鮮全血樣本，適合進行 ABO/Rh 凝集試驗。',
        dialogue: { speaker: 'rin', text: '血跡還沒完全凝固，紅血球細胞膜非常完整，做凝集試驗準確率 100%！' }
      },
      {
        id: 'c4_bandage',
        x: 77, y: 82,
        label: '丟棄的沾血繃帶',
        modeRequired: 'luminol',
        evidenceTitle: '魯米諾確認：逃逸者血繃帶',
        evidenceDesc: '藏在貨櫃陰影的急救繃帶，魯米諾呈強烈藍光，證實兇手左手掌有明顯割傷。',
        dialogue: { speaker: 'soma', text: '找到了！兇手逃跑前倉促包紮後丟棄了繃帶。待會核對誰的手上有新傷口！' }
      },
      {
        id: 'c4_manifest',
        x: 18, y: 79,
        label: '貨運提單夾板',
        modeRequired: 'uv',
        evidenceTitle: '黑鴉密印提單 (UV 顯影)',
        evidenceDesc: 'UV 365nm 下浮現「NOIR-BLD」暗記，記載這批貨本將運往黑鴉的地下毒氣工廠。',
        dialogue: { speaker: 'soma', text: '這批貨竟然是要送去製造揮發性神經毒氣的……無論內鬼是誰，我們都必須立刻抓到他！' }
      }
    ],
    suspects: [
      {
        id: 'kenji',
        name: '倉管員 健司',
        role: '夜班倉庫主管',
        alibi: '「我是 O 型 Rh⁺ 血，而且我整晚都在警衛室吃泡麵！」',
        motive: '體檢紀錄顯示：O 型 Rh⁺（Anti-A 無、Anti-B 無、Anti-D 凝集）。'
      },
      {
        id: 'mika',
        name: '報關員 美佳',
        role: '港口物流協調員',
        alibi: '「我只是來核對貨櫃編號，我的血型是 A 型 Rh⁻，不可能留下別種血型。」',
        motive: '體檢紀錄顯示：A 型 Rh⁻（僅 Anti-A 凝集，Anti-B 與 Anti-D 皆無）。'
      },
      {
        id: 'ryu',
        name: '搬運工 龍二',
        role: '外包貨櫃司機',
        alibi: '「別懷疑我！我手上的傷是修卡車割到的，而且我明明是 O 型血啦！」',
        motive: '真實醫療卡顯示：AB 型 Rh⁺（Anti-A、Anti-B、Anti-D 全部凝集）——他竟然隱瞞真實血型！'
      }
    ],
    deduction: {
      intro: '載玻片上的凝集反應已經一目了然！紅血球表面的醣蛋白抗原不會說謊，戳破那句拙劣的血型偽證吧！',
      steps: [
        {
          question: '第一步【凝集判讀】：將現場木箱血跡分別滴入 Anti-A、Anti-B 與 Anti-D 血清後，三個孔洞「全部出現明顯紅色凝塊」，這代表現場血跡是什麼血型？',
          options: [
            { id: 'a', text: 'O 型 Rh⁻（紅血球表面無任何抗原）', correct: false, feedback: '正好相反！若完全無抗原，三個血清孔都應該保持均勻滑順、完全不凝集。' },
            { id: 'b', text: 'AB 型 Rh⁺（紅血球同時具備 A 抗原、B 抗原與 Rh D 抗原）', correct: true, feedback: '精準判讀！三種單株抗體皆成功交聯紅血球表面抗原，確證為 AB⁺！' },
            { id: 'c', text: 'A 型 Rh⁺（僅具備 A 與 D 抗原）', correct: false, feedback: '請再看一次 Anti-B 孔！它也發生了明顯的凝集反應。' }
          ]
        },
        {
          question: '第二步【免疫原理】：為什麼抗 A 血清能讓 A 型或 AB 型紅血球聚集成肉眼可見的塊狀？',
          options: [
            { id: 'a', text: '血清中的 IgM 五聚體抗體具多個結合位點，能將多個紅血球表面的 A 抗原彼此交聯 (Cross-link) 成網狀凝塊。', correct: true, feedback: '大學級免疫學正解！五聚體 IgM 分子極大且擁有 10 個抗原結合位，是造成強效紅血球凝集的關鍵。' },
            { id: 'b', text: '血清裡含有強酸，直接把紅血球蛋白質煮熟凝固。', correct: false, feedback: '並非酸變性！若是強酸，連 O 型血都會凝固，無法區分血型。' }
          ]
        },
        {
          question: '第三步【指認真兇】：哪位嫌疑人的真實血型是 AB⁺，卻在筆錄中刻意謊稱自己是 O 型血？',
          options: [
            { id: 'kenji', text: '倉管員 健司 (O⁺)', correct: false, feedback: '健司是 O⁺，已被血型試驗直接排除！' },
            { id: 'mika', text: '報關員 美佳 (A⁻)', correct: false, feedback: '美佳是 A⁻，與現場 AB⁺ 血跡不符！' },
            { id: 'ryu', text: '搬運工 龍二 (真實血型 AB⁺)', correct: true, feedback: '真相只有一個！龍二，你的 AB⁺ 血型與手上的繃帶新傷徹底出賣了你！' }
          ]
        }
      ],
      epilogue: [
        { speaker: 'soma', text: '龍二招供了——他是受僱於黑鴉組織的運毒司機，企圖私吞貨櫃卻反遭組織派人滅口未遂。' },
        { speaker: 'rin', text: '蒼真，剛收到豪宅區通報：生技大亨的保險箱遭到強酸潑灑，裡面藏有黑鴉組織的金流遺囑！' }
      ],
      scienceSummary: '本案運用 ABO/Rh 血型凝集試驗：利用抗 A、抗 B (IgM) 與抗 D 單株抗體專一辨識紅血球膜表面抗原並交聯凝集，判定現場血跡為 AB⁺，迅速排除 O⁺ 與 A⁻ 嫌疑人並揭穿偽證。'
    }
  },

  // =========================================================================
  // CASE 05: 酸蝕的遺囑 (Acid-Base Titration)
  // =========================================================================
  {
    id: 'case5',
    code: 'CASE 05',
    title: '酸蝕的遺囑',
    subtitle: '豪宅保險箱強酸滴定定量案',
    labType: 'titration',
    labName: '酸鹼中和滴定與 pH 曲線定量',
    difficulty: '★ ★ ★',
    scienceTags: ['酸鹼中和滴定', '酚酞當量點', 'M₁V₁ = M₂V₂'],
    syndicateClue: '黑鴉金流遺囑遭特定濃度的鹽酸徹底腐蝕銷毀',
    briefing: '製藥大亨生前將揭露黑鴉組織洗錢的遺囑鎖在書房保險箱，卻遭人潑灑不明濃度的鹽酸 (HCl) 腐蝕殆盡！現場採集了 25.0 mL 的殘留強酸液。三位嫌疑人的私人實驗室各存放一瓶不同莫耳濃度的鹽酸——用 0.100 M NaOH 進行精密滴定，精算出殘酸濃度鎖定兇手！',
    introDialogues: [
      { speaker: 'soma', text: '保險箱裡的遺囑完全被強酸碳化了，但地板上還留有一攤未被稀釋的強酸殘液！' },
      { speaker: 'rin', text: '三位嫌疑人恰好都有接觸鹽酸的機會，差別只在於他們各自保管的鹽酸「精確莫耳濃度 (M)」不同！' },
      { speaker: 'soma', text: '先採集書房的強酸樣本與瓶身線索，然後進實驗室用 0.100 M NaOH 標準液做酸鹼滴定！' }
    ],
    sceneKey: 'study',
    requiredClues: ['c5_safe', 'c5_puddle', 'c5_vial'],
    hotspots: [
      {
        id: 'c5_safe',
        x: 50, y: 42,
        label: '遭腐蝕的保險箱與遺囑',
        modeRequired: 'any',
        evidenceTitle: '遭強酸碳化的遺囑殘頁',
        evidenceDesc: '紙張纖維已被強酸水解破壞，僅殘留「NOIR 金流」四字，證實犯人意圖滅證。',
        dialogue: { speaker: 'soma', text: '保險箱沒有撬痕，兇手顯然知道密碼，而且是有備而來帶著酸液銷毀證據的。' }
      },
      {
        id: 'c5_puddle',
        x: 49, y: 80,
        label: '地面強酸殘液與 pH 試紙',
        modeRequired: 'any',
        evidenceTitle: '核心檢體：未知濃度強酸液 (25.0 mL)',
        evidenceDesc: 'pH 試紙瞬間變為深紅色 (pH < 1.5)，已精確移取 25.0 mL 裝入錐形瓶準備滴定。',
        dialogue: { speaker: 'rin', text: '確定是單質子強酸鹽酸 (HCl)！只要滴定出當量點所需的 0.100 M NaOH 體積，就能反推出精確濃度！' }
      },
      {
        id: 'c5_vial',
        x: 78, y: 71,
        label: '書桌上的碎裂玻璃瓶',
        modeRequired: 'uv',
        evidenceTitle: 'UV 批號：實驗室配製標準鹽酸',
        evidenceDesc: 'UV 燈下可見瓶身殘留螢光標籤，證實酸液並非市售清潔劑，而是取自三位嫌疑人其中一人的標準配製瓶！',
        dialogue: { speaker: 'soma', text: '太好了！這代表這批酸液的濃度是經過精確標定的，滴定結果將直接成為一刀斃命的鐵證！' }
      }
    ],
    suspects: [
      {
        id: 'butler',
        name: '管家 賽巴斯汀',
        role: '豪宅總管',
        alibi: '「我儲藏室那瓶鹽酸是用來清洗大理石水垢的，濃度只有 0.050 M。」',
        motive: '保管酸液濃度：0.050 M HCl。'
      },
      {
        id: 'nephew',
        name: '姪子 浩二 (化學博士)',
        role: '集團繼承人候選',
        alibi: '「我雖然知道保險箱密碼，但我私人實驗室裡的鹽酸濃度是 0.120 M，你沒證據證明地上那攤是我的！」',
        motive: '保管酸液濃度：0.120 M HCl，且近期與黑鴉組織秘密會面。'
      },
      {
        id: 'lawyer',
        name: '顧問律師 杉田',
        role: '遺囑見證人',
        alibi: '「我事務所標本室確實有一瓶 0.240 M 的濃鹽酸，但我昨晚一直在機場！」',
        motive: '保管酸液濃度：0.240 M HCl。'
      }
    ],
    deduction: {
      intro: '滴定曲線的 pH 突躍與酚酞的微粉紅終點已經給出了精確答案！用化學計量公式揭穿毀滅遺囑的幕後黑手吧！',
      steps: [
        {
          question: '第一步【當量點計算】：滴定 25.0 mL 未知濃度 HCl 時，加入 30.0 mL 的 0.100 M NaOH 恰好使酚酞轉為持久微粉紅 (當量點)。請問未知酸液的精確濃度 M_a 為何？',
          options: [
            { id: 'a', text: '0.050 M（M_a = 0.100 × 12.5 / 25.0）', correct: false, feedback: '體積代錯了！當量點消耗的 NaOH 體積是 30.0 mL，不是 12.5 mL。' },
            { id: 'b', text: '0.120 M（M_a = 0.100 × 30.0 / 25.0）', correct: true, feedback: '計算完全正確！依據 M_a·V_a = M_b·V_b，0.100 × 30.0 ÷ 25.0 = 0.120 M！' },
            { id: 'c', text: '0.240 M（M_a = 0.100 × 60.0 / 25.0）', correct: false, feedback: '高估了一倍！若為 0.240 M，當量點會落在 60.0 mL。' }
          ]
        },
        {
          question: '第二步【化學原理】：為什麼強酸強鹼滴定在當量點 (30.0 mL) 附近僅需多加「0.1 mL (一兩滴)」NaOH，溶液 pH 就會由約 3.5 驟升至 10.5 以上？',
          options: [
            { id: 'a', text: '因為 pH 是氫離子濃度的對數刻度 (−log[H⁺])，當 H⁺ 幾乎完全被中和時，極微量的過量 OH⁻ 就會使 [H⁺] 改變數百萬倍。', correct: true, feedback: '極為透徹的分析化學理解！這就是滴定曲線出現垂直「pH 突躍」的原因。' },
            { id: 'b', text: '因為酚酞本身是極強的鹼，加入後會瞬間拉高 pH。', correct: false, feedback: '酚酞僅加數滴作為弱酸鹼指示劑，不會顯著改變溶液 pH！' }
          ]
        },
        {
          question: '第三步【指認真兇】：誰的私人實驗室恰好存放 0.120 M HCl，並利用保險箱密碼銷毀了黑鴉金流遺囑？',
          options: [
            { id: 'butler', text: '管家 賽巴斯汀 (0.050 M)', correct: false, feedback: '濃度不符！' },
            { id: 'nephew', text: '姪子 浩二 (0.120 M HCl)', correct: true, feedback: '真相只有一個！浩二，0.120 M 的滴定當量點與你熟知保險箱密碼的事實，已經將你徹底鎖死！' },
            { id: 'lawyer', text: '顧問律師 杉田 (0.240 M)', correct: false, feedback: '濃度相差一倍，律師是清白的！' }
          ]
        }
      ],
      epilogue: [
        { speaker: 'soma', text: '浩二認罪後交出了備份車票——黑鴉組織正派殺手搭乘午夜新幹線，企圖用無色毒氣暗殺一名轉污點證人的研究員！' },
        { speaker: 'rin', text: '我們立刻帶上攜帶式氣體採樣管，攔截那班午夜新幹線！' }
      ],
      scienceSummary: '本案運用強酸強鹼中和滴定：以 0.100 M NaOH 滴定 25.0 mL 未知 HCl，透過酚酞終點與 pH 突躍曲線測得當量點 V_eq = 30.0 mL，由 M_a·V_a = M_b·V_b 精算出 0.120 M 鎖定真兇。'
    }
  },

  // =========================================================================
  // CASE 06: 幽靈毒氣的分子碎片 (GC-MS Gas Chromatography-Mass Spectrometry)
  // =========================================================================
  {
    id: 'case6',
    code: 'CASE 06',
    title: '幽靈毒氣的分子碎片',
    subtitle: '午夜新幹線 GC-MS 質譜毒氣案',
    labType: 'gcms',
    labName: '氣相層析質譜儀 (GC-MS) 分析',
    difficulty: '★ ★ ★ ★',
    scienceTags: ['GC 滯留時間 tR', 'MS 質荷比 m/z', '分子離子峰 M⁺'],
    syndicateClue: '密閉新幹線頭等艙釋放無味揮發性毒氣，無液體殘留',
    briefing: '疾馳的午夜新幹線 VIP 包廂內，關鍵污點證人突然呼吸抑制昏迷！現場完全沒有毒杯或針筒，空氣中只飄散著淡雅薰衣草香氛。利用吸附管採集包廂氣體，投入 GC-MS 氣相層析質譜儀，從掩護香氛中分離出真正的致命毒氣波峰並解析分子碎片！',
    introDialogues: [
      { speaker: 'soma', text: '包廂門窗緊閉，兇手是把無色揮發性毒氣混在薰衣草香氛裡，透過空調出風口送進來的！' },
      { speaker: 'rin', text: '混合氣體用一般試紙根本測不出來，必須動用法醫界黃金標準——「氣相層析質譜儀 (GC-MS)」！先分離各成分，再把未知波峰打成碎片看 m/z 質譜圖！' }
    ],
    sceneKey: 'train',
    requiredClues: ['c6_vent', 'c6_diffuser', 'c6_ticket'],
    hotspots: [
      {
        id: 'c6_vent',
        x: 50, y: 12,
        label: '頭頂空調出風口',
        modeRequired: 'uv',
        evidenceTitle: '核心氣體樣本：出風口吸附管 (Cabin Air)',
        evidenceDesc: 'UV 燈下可見出風口沾染微細氣溶膠油膜，已用活性碳吸附管採集混合氣體送入 GC-MS。',
        dialogue: { speaker: 'rin', text: '氣體吸附完成！裡面混有溶劑、薰衣草香氛，以及我們要揪出的第三種神秘密毒氣！' }
      },
      {
        id: 'c6_diffuser',
        x: 50, y: 63,
        label: '遭改裝的香氛擴散器',
        modeRequired: 'any',
        evidenceTitle: '改裝香氛機（隱藏微型氣囊）',
        evidenceDesc: '底座暗藏定時釋放閥，兇手利用薰衣草精油掩蓋毒氣氣味，使受害者毫無防備。',
        dialogue: { speaker: 'soma', text: '好狡猾的雙層設計，用香氛做嗅覺偽裝……但在 GC 毛細管柱裡，不同沸點的分子無所遁形！' }
      },
      {
        id: 'c6_ticket',
        x: 27, y: 76,
        label: '掉落的新幹線黑鴉車票',
        modeRequired: 'any',
        evidenceTitle: '車票背面暗號：M⁺ = 152',
        evidenceDesc: '票根背面寫著一組神秘數字「MW 152」，似乎與黑鴉組織研發的新型神經毒氣分子量有關。',
        dialogue: { speaker: 'soma', text: '分子量 152？只要質譜儀的分子離子峰 M⁺ 指向 m/z = 152，我們就能精準比對出毒氣結構！' }
      }
    ],
    suspects: [
      {
        id: 'attendant',
        name: '頭等艙乘務員 佐藤',
        role: '列車服務人員',
        alibi: '「我只負責補充天然薰衣草精油 (分子量 154) 與乙醇消毒噴霧 (分子量 46)！」',
        motive: '持有一般香氛溶劑與消毒酒精。'
      },
      {
        id: 'doctor',
        name: '隨行醫師 桐生',
        role: '黑鴉組織潛伏特工',
        alibi: '「我的醫療箱裡只有常見麻醉劑氯仿 (MW 119)，怎麼可能製造出那種未知毒氣？」',
        motive: '行李夾層被搜出標示「NOIR-GAS 152」的微型高壓安瓿瓶！'
      }
    ],
    deduction: {
      intro: 'GC 氣相層析成功將混合氣體拆解為三大波峰，MS 質譜碎片也已揭曉毒氣真身！用質譜數據粉碎特工的謊言吧！',
      steps: [
        {
          question: '第一步【GC 層析分離】：在總離子層析圖 (TIC) 中，乙醇於 2.4 min 流出、薰衣草精油於 5.8 min 流出，而未知毒氣於 9.2 min 流出。這代表什麼？',
          options: [
            { id: 'a', text: '未知毒氣的沸點較高或與管柱固定相作用力較強，因此滯留時間 (t_R = 9.2 min) 最長，成功與香氛完全分離。', correct: true, feedback: '完全正確！氣相層析正是依靠分子沸點與極性差異將複雜混合物精準分開。' },
            { id: 'b', text: '未知毒氣跑得最慢是因為它完全不揮發。', correct: false, feedback: '若完全不揮發就無法進入氣相層析管柱並產生波峰！' }
          ]
        },
        {
          question: '第二步【MS 質譜解析】：點選 9.2 min 毒氣波峰進行 70 eV 電子撞擊質譜分析，測得分子離子峰 M⁺ = 152、基峰 m/z = 120 (100%) 與芳香環碎片 m/z = 92 / 65。它與資料庫哪種毒物完全吻合？',
          options: [
            { id: 'a', text: '氯仿 (Chloroform, M⁺ = 119)', correct: false, feedback: '分子量不符！氯仿分子離子峰在 119，且具典型氯同位素峰。' },
            { id: 'b', text: '氰基水楊酸甲酯毒氣 (NOIR-GAS 152, M⁺ = 152, Base Peak = 120)', correct: true, feedback: '精準命中！M⁺ = 152 失去 CH₃OH (−32) 產生基峰 m/z = 120，與黑鴉特工攜帶的 NOIR-GAS 152 質譜 100% 重疊！' },
            { id: 'c', text: '天然芳樟醇薰衣草香氛 (M⁺ = 154)', correct: false, feedback: '薰衣草香氛是在 5.8 min 流出的第二波峰，並非 9.2 min 的致病毒物！' }
          ]
        },
        {
          question: '第三步【指認黑鴉特工】：誰就是利用香氛掩護、在新幹線釋放 NOIR-GAS 152 的黑鴉殺手？',
          options: [
            { id: 'attendant', text: '頭等艙乘務員 佐藤', correct: false, feedback: '乘務員只接觸過乙醇與薰衣草香氛！' },
            { id: 'doctor', text: '隨行醫師 桐生（黑鴉特工）', correct: true, feedback: '真相只有一個！桐生醫師，GC-MS 的分子指紋已經讓你的「氯仿藉口」徹底破產！' }
          ]
        }
      ],
      epilogue: [
        { speaker: 'soma', text: '我們救下了污點證人！但桐生在被壓制時啟動了最後的倒數計時——苦艾已經入侵「首都水資源生技中心」！' },
        { speaker: 'absinthe', text: '（全息通訊螢幕）白羽蒼真，你能一路破到這裡確實令我驚艷。最終關卡就在生技控制室——如果無法判斷我的神經毒劑屬於哪種酵素抑制劑，整座城市的解毒劑都會失效！' }
      ],
      scienceSummary: '本案運用 GC-MS 氣相層析質譜儀：先透過毛細管氣相層析以滯留時間 (t_R = 9.2 min) 分離出隱藏在香氛中的毒氣，再以 70 eV 電子撞擊質譜解析分子離子峰 M⁺ = 152 與基峰 m/z = 120 確證分子結構。'
    }
  },

  // =========================================================================
  // CASE 07: 酵素動力學與終極解毒劑 (FINAL EPISODE - Enzyme Kinetics)
  // =========================================================================
  {
    id: 'case7',
    code: 'CASE 07 // FINALE',
    title: '終極解毒劑的方程式',
    subtitle: '生技控制室・米氏酵素動力學最終決戰',
    labType: 'kinetics',
    labName: '米氏酵素動力學 (Km / Vmax) 分析',
    difficulty: '★ ★ ★ ★ ★',
    scienceTags: ['Michaelis-Menten', '競爭性抑制劑', 'Lineweaver-Burk 圖'],
    syndicateClue: '苦艾釋放終極神經毒劑「NOIR-OMEGA」，阻斷乙醯膽鹼酯酶 (AChE)',
    briefing: '全劇最終決戰！苦艾將終極神經毒劑「NOIR-OMEGA」注入生技中心主控室，專門癱瘓人體神經傳導關鍵酵素——乙醯膽鹼酯酶 (AChE)。你必須現場量測不同受質濃度 [S] 下的反應速率 v₀，透過米氏曲線與雙倒數圖判定其抑制機制，配製唯一有效的終極解毒劑！',
    introDialogues: [
      { speaker: 'absinthe', text: '歡迎來到最終舞台，名偵探！NOIR-OMEGA 正在抑制 AChE 酵素活性。選錯解毒策略，系統就會徹底鎖死！' },
      { speaker: 'rin', text: '蒼真！如果 NOIR-OMEGA 是「競爭性抑制劑」，只要提高受質／競爭性活化劑濃度就能奪回活性位點；但若是「非競爭性抑制劑」，高濃度受質將毫無效果！' },
      { speaker: 'soma', text: '別慌！先採集主控台上的毒劑針筒與公式線索，再上酵素動力學分析儀測定 Km 與 Vmax 的變化！' }
    ],
    sceneKey: 'controlroom',
    requiredClues: ['c7_screen', 'c7_syringe', 'c7_note'],
    hotspots: [
      {
        id: 'c7_screen',
        x: 50, y: 30,
        label: '主控室紅色警報螢幕',
        modeRequired: 'any',
        evidenceTitle: '酵素標的：乙醯膽鹼酯酶 (AChE)',
        evidenceDesc: '系統顯示 AChE 活性急劇下降，正常狀態下其最大速率 Vmax = 100 μmol/min，米氏常數 Km = 2.0 mM。',
        dialogue: { speaker: 'rin', text: '正常對照組的基準參數已經讀取完畢：Vmax = 100 μmol/min，Km = 2.0 mM！' }
      },
      {
        id: 'c7_syringe',
        x: 34, y: 79,
        label: 'NOIR-OMEGA 毒劑針筒',
        modeRequired: 'any',
        evidenceTitle: '核心毒劑樣本：NOIR-OMEGA',
        evidenceDesc: '苦艾遺留的紅色毒劑原液，將加入不同受質濃度的 AChE 反應孔中進行動力學測定。',
        dialogue: { speaker: 'soma', text: '取得毒劑原液了！馬上拿去測它對 Km 與 Vmax 的影響！' }
      },
      {
        id: 'c7_note',
        x: 68, y: 79,
        label: '苦艾留下的生化公式卡',
        modeRequired: 'uv',
        evidenceTitle: 'UV 隱藏公式：Km\' = Km(1 + [I]/Ki)',
        evidenceDesc: 'UV 燈下浮現競爭性抑制劑的表觀米氏常數公式！這是苦艾留給高智慧對手的挑戰書。',
        dialogue: { speaker: 'soma', text: 'Km\' = Km(1 + [I]/Ki)……看來苦艾想考驗我們能不能親手用實驗數據驗證出來！' }
      }
    ],
    suspects: [
      {
        id: 'comp',
        name: '解毒策略 A：高濃度競爭性活化劑 (2-PAM 類)',
        role: '針對「競爭性抑制劑」',
        alibi: '機制：當 Vmax 不變、Km 顯著升高時，提高受質或競爭性活化劑濃度可將毒物擠出活性位點。',
        motive: '適用條件：Lineweaver-Burk 雙倒數圖中兩條直線相交於「Y 軸 (1/Vmax 相同)」。'
      },
      {
        id: 'noncomp',
        name: '解毒策略 B：異位構型修復劑',
        role: '針對「非競爭性抑制劑」',
        alibi: '機制：當 Vmax 顯著下降、Km 保持不變時，毒物結合在異位點，必須使用異位解離劑。',
        motive: '適用條件：Lineweaver-Burk 雙倒數圖中兩條直線相交於「X 軸 (−1/Km 相同)」。'
      }
    ],
    deduction: {
      intro: '米氏曲線與 Lineweaver-Burk 雙倒數圖已經繪製完成！解開苦艾最後的生化謎題，啟動終極解毒系統！',
      steps: [
        {
          question: '第一步【動力學判讀】：加入 NOIR-OMEGA 毒劑後，測得 AChE 的 Vmax 依然趨近 100 μmol/min，但表觀 Km 從 2.0 mM 暴增至 8.0 mM。這代表它是哪一種抑制劑？',
          options: [
            { id: 'a', text: '競爭性抑制劑 (Competitive Inhibitor)：毒物與受質爭搶同一個活性位點！', correct: true, feedback: '精準無誤！Km 升高（親和力下降）而 Vmax 不變，是競爭性抑制劑最經典的動力學特徵！' },
            { id: 'b', text: '非競爭性抑制劑 (Non-competitive Inhibitor)：毒物破壞酵素結構使 Vmax 減半。', correct: false, feedback: '再看一次曲線末端！高受質濃度下反應速率仍能逼近 100 μmol/min，Vmax 並未下降。' }
          ]
        },
        {
          question: '第二步【雙倒數圖驗證】：切換至大學生必學的 Lineweaver-Burk 雙倒數圖 (1/v₀ 對 1/[S]) 時，對照組與毒物組兩條直線會相交於何處？',
          options: [
            { id: 'a', text: '相交於 Y 軸正半軸 (相同的 1/Vmax 截距)，但毒物組斜率變陡！', correct: true, feedback: '滿分表現！Y 軸截距為 1/Vmax，兩線交於 Y 軸直接證明 Vmax 相同且為競爭性抑制！' },
            { id: 'b', text: '兩條直線完全平行永不相交。', correct: false, feedback: '平行線屬於「反競爭性抑制 (Uncompetitive)」，Km 與 Vmax 會等比例下降。' }
          ]
        },
        {
          question: '第三步【啟動終極解毒】：確認 NOIR-OMEGA 為競爭性抑制劑後，應立即注入哪一種解毒策略來逆轉神經毒危機並擊敗苦艾？',
          options: [
            { id: 'a', text: '策略 A：注入高濃度競爭性活化劑 (2-PAM 類)，將 NOIR-OMEGA 逐出活性位點！', correct: true, feedback: '危機解除！高濃度競爭分子成功搶回 AChE 活性位點，苦艾的終極計畫徹底瓦解！' },
            { id: 'b', text: '策略 B：注入異位構型修復劑。', correct: false, feedback: '錯了！NOIR-OMEGA 占據的是活性位點而非異位點！' }
          ]
        }
      ],
      epilogue: [
        { speaker: 'rin', text: '成功了！生技中心的 AChE 活性已全面恢復至 99.4%，全城危機解除！' },
        { speaker: 'absinthe', text: '（螢幕訊號逐漸雜訊化）竟然連米氏動力學與雙倒數圖都難不倒你……白羽蒼真，這局算你贏了。黑鴉組織暫時撤退，但真相的暗影永遠不會消失……' },
        { speaker: 'soma', text: '不管黑鴉組織未來藏在多深的黑暗裡，只要我們手中握有科學與邏輯之光，真相永遠只有一個！' }
      ],
      scienceSummary: '本案運用米氏酵素動力學 (Michaelis-Menten) 與 Lineweaver-Burk 雙倒數作圖：透過觀測加入毒劑後 Vmax 不變 (100 μmol/min) 且表觀 Km 升高 (2.0 → 8.0 mM)，確診為競爭性抑制劑，並成功選定高濃度競爭性解毒策略化解危機。'
    }
  }
];
