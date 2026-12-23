/* ==========================================================================
   V47.0 Unified Culture Archive DB (Migrated 100% Lossless from V22/V24/V33)
   Lazy-loaded on demand — 0 KB at boot!
   assets/v47_culture_archive_db.js
   ========================================================================== */
(function () {
  const V22_MAGLEV_FLEET = [
    {
      id: 'tr09_maglev',
      name: 'Transrapid TR-09 常導磁浮 ⚡',
      maxSpeed: 450,
      cost: 520,
      upkeep: 21.0,
      era: 1,
      accel: 2.1,
      maglev: true,
      multiSys: true,
      powerMW: 22.0,
      color: '#38bdf8',
      img: 'assets/v22/trains/tr09_maglev.webp',
      tag: '現代常導磁浮 · 450 km/h',
      desc: '經典常導電磁懸浮技術，靜音貼地飛行，適合大都會機場快線與近郊城際走廊。'
    },
    {
      id: 'euro_maglev_x',
      name: 'EuroMaglev X 洲際超導磁浮 ⚡',
      maxSpeed: 800,
      cost: 820,
      upkeep: 36.0,
      era: 2,
      accel: 3.1,
      maglev: true,
      multiSys: true,
      powerMW: 42.0,
      color: '#a855f7',
      img: 'assets/v22/trains/euro_maglev_x.webp',
      tag: '次代超導磁浮 · 800 km/h',
      desc: '液氮高溫超導磁浮旗艦，配備流體氣動外殼與低噪音懸浮架，直通亞歐干線。'
    },
    {
      id: 'tflight_1000',
      name: 'T-Flight 1000 低真空管道磁浮 🚀',
      maxSpeed: 1000,
      cost: 1080,
      upkeep: 48.0,
      era: 2,
      accel: 3.8,
      maglev: true,
      multiSys: true,
      powerMW: 56.0,
      color: '#f472b6',
      img: 'assets/v22/trains/tflight_1000.webp',
      tag: '高速飛車 · 1,000 km/h',
      desc: '結合超導磁浮與低真空管道減阻技術，巡航速度突破千公里，30 分鐘串聯鄰近大都會。'
    },
    {
      id: 'hyperloop_1200',
      name: 'Hyperloop Ω 超音速真空磁浮 🌌',
      maxSpeed: 1200,
      cost: 1380,
      upkeep: 62.0,
      era: 3,
      accel: 4.5,
      maglev: true,
      multiSys: true,
      powerMW: 68.0,
      color: '#22d3ee',
      img: 'assets/v22/trains/hyperloop_1200.webp',
      tag: '極速真空 · 1,200 km/h (Mach 0.98)',
      desc: '近未來跨洲真空磁浮極致形態，以接近音速在透明防爆真空管道內平穩巡航，徹底改寫洲際版圖。'
    }
  ];
  const CABIN_THEMES = {
    auto: { id: 'auto', label: '自動配對車型' },
    hsr: {
      id: 'hsr',
      label: '當代頭等艙',
      img: 'assets/v22/cabins/cabin_hsr_first.webp',
      desc: '溫潤胡桃木與全景大窗，享受茶席與駅弁時光'
    },
    maglev: {
      id: 'maglev',
      label: '超導觀景艙',
      img: 'assets/v22/cabins/cabin_maglev_lounge.webp',
      desc: '珍珠白未來感全息觀景廊，零震動極速巡航'
    },
    hyperloop: {
      id: 'hyperloop',
      label: 'Hyperloop 1200 真空艙',
      img: 'assets/v22/cabins/cabin_hyperloop_pod.webp',
      desc: '航太級碳纖維與鈦合金加壓客艙，窗外光軌飛逝'
    }
  };
  const SCENERY_LIBRARY = {
    auto: { id: 'auto', label: '🌐 自動實地實時' },
    hyperloop_tube: {
      id: 'hyperloop_tube',
      label: '🌌 1200 真空管',
      img: 'assets/v22/scenery/scenery_hyperloop_tube.webp',
      caption: '超音速低真空透明管道 · 光環極速掠影',
      isTube: true
    },
    scifi_skybridge: {
      id: 'scifi_skybridge',
      label: '🌉 未來跨海大橋',
      img: 'assets/v22/scenery/scenery_scifi_skybridge.webp',
      caption: '近未來跨海光能高架橋 · 蔚藍海岸都會'
    },
    cyber_megacity: {
      id: 'cyber_megacity',
      label: '🌃 科幻不夜城',
      img: 'assets/v22/scenery/scenery_cyber_megacity.webp',
      caption: '近未來都會夜景 · 光軌立交與摩天群樓'
    },
    silk_desert: {
      id: 'silk_desert',
      label: '🏜️ 絲路太陽能綠洲',
      img: 'assets/v22/scenery/scenery_silk_desert.webp',
      caption: '絲綢之路沙漠太陽能矩陣 · 翡翠綠洲走廊'
    },
    station_scifi: {
      id: 'station_scifi',
      label: '🚉 未來進站月台',
      img: 'assets/v22/scenery/scenery_station_scifi.webp',
      caption: '進站減速停靠 · 生態木構玻璃巨型月台',
      isStation: true
    },
    fuji: {
      id: 'fuji',
      label: '🗻 富士山東海道',
      img: 'assets/backdrops/fuji.webp',
      caption: '日本東海道新幹線經典遠眺 · 富士山雪頂'
    },
    alps: {
      id: 'alps',
      label: '🏔️ 阿爾卑斯雪峰',
      img: 'assets/backdrops/alps.webp',
      caption: '歐洲跨阿爾卑斯高速鐵道 · 冰川與松林'
    },
    karst: {
      id: 'karst',
      label: '⛰️ 喀斯特峰林',
      img: 'assets/backdrops/karst.webp',
      caption: '中國西南喀斯特高架橋隧群 · 雲霧峰林'
    }
  };
  const GALLERY_ITEMS = [
    // Fleet
    ...V22_MAGLEV_FLEET.map(f => ({
      cat: 'fleet',
      title: f.name,
      sub: f.tag,
      desc: f.desc,
      img: f.img,
      tag: '⚡ 磁浮車隊',
      demoSpeed: f.maxSpeed,
      demoCabin: f.maxSpeed >= 950 ? 'hyperloop' : 'maglev',
      demoScenery: f.maxSpeed >= 950 ? 'hyperloop_tube' : 'scifi_skybridge'
    })),
    // Cabins & Scenery
    {
      cat: 'cabin',
      title: '當代高鐵頭等艙實景窗',
      sub: '胡桃木茶席 · 全景實時窗景',
      desc: '可即時配對全線高速列車，窗外風景隨所在地區、日夜與進站狀態動態切換。',
      img: 'assets/v22/cabins/cabin_hsr_first.webp',
      tag: '🪟 車廂實景',
      demoSpeed: 350,
      demoCabin: 'hsr',
      demoScenery: 'fuji'
    },
    {
      cat: 'cabin',
      title: '超導磁浮全景觀景艙',
      sub: '流線珍珠白客艙 · 800 km/h',
      desc: '低重力感懸浮客艙配搭超大弧形全景玻璃，俯瞰未來跨海橋與都會天際線。',
      img: 'assets/v22/cabins/cabin_maglev_lounge.webp',
      tag: '🪟 車廂實景',
      demoSpeed: 800,
      demoCabin: 'maglev',
      demoScenery: 'scifi_skybridge'
    },
    {
      cat: 'cabin',
      title: 'Hyperloop 1200 航太真空艙',
      sub: '碳纖維鈦合金加壓艙 · Mach 0.98',
      desc: '專為時速 1,200 公里真空管道打造的近未來加壓客艙，體驗近音速地平線掠影。',
      img: 'assets/v22/cabins/cabin_hyperloop_pod.webp',
      tag: '🪟 車廂實景',
      demoSpeed: 1200,
      demoCabin: 'hyperloop',
      demoScenery: 'hyperloop_tube'
    },
    {
      cat: 'cabin',
      title: '1,200 km/h 透明真空管道風光',
      sub: '動態光環視差 · 超音速視覺',
      desc: '透明複合材料真空管與電磁推進光環，在黃昏天際間高速延伸。',
      img: 'assets/v22/scenery/scenery_hyperloop_tube.webp',
      tag: '🌌 窗外風景',
      demoSpeed: 1200,
      demoCabin: 'hyperloop',
      demoScenery: 'hyperloop_tube'
    },
    {
      cat: 'cabin',
      title: '近未來跨海光能天橋',
      sub: '大灣區／沿海都會實時風景',
      desc: '太陽能高架磁浮橋橫越碧藍海灣，遠方為生態垂直都會群。',
      img: 'assets/v22/scenery/scenery_scifi_skybridge.webp',
      tag: '🌉 窗外風景',
      demoSpeed: 650,
      demoCabin: 'maglev',
      demoScenery: 'scifi_skybridge'
    },
    {
      cat: 'cabin',
      title: '科幻都會霓虹不夜城',
      sub: '夜間巡航自動切換風景',
      desc: '遊戲時鐘進入夜間（19:00–06:00）時，車窗外自動呈現璀璨立體交通與摩天群樓。',
      img: 'assets/v22/scenery/scenery_cyber_megacity.webp',
      tag: '🌃 窗外風景',
      demoSpeed: 550,
      demoCabin: 'maglev',
      demoScenery: 'cyber_megacity'
    },
    {
      cat: 'cabin',
      title: '絲綢之路沙漠光能綠洲',
      sub: '中亞／中東／西北實時風景',
      desc: '金色沙丘間鋪設大片太陽能集電陣列與翡翠綠洲，磁浮高架筆直貫穿大陸腹地。',
      img: 'assets/v22/scenery/scenery_silk_desert.webp',
      tag: '🏜️ 窗外風景',
      demoSpeed: 800,
      demoCabin: 'maglev',
      demoScenery: 'silk_desert'
    },
    {
      cat: 'cabin',
      title: '近未來生態木構進站月台',
      sub: '進站減速與停靠實時實景',
      desc: '當列車減速進站或停靠上下客時，窗外將切換為通透明亮的未來巨型車站月台。',
      img: 'assets/v22/scenery/scenery_station_scifi.webp',
      tag: '🚉 進站實景',
      demoSpeed: 40,
      demoCabin: 'maglev',
      demoScenery: 'station_scifi'
    },
    // Architecture
    {
      cat: 'arch',
      title: '中東沙漠鏡面玻璃磁浮樞紐',
      sub: '沙漠綠洲幾何穹頂 · 絲路未來門戶',
      desc: '融合伊斯蘭幾何光影網格與鏡面生態建築，銀翼超音速磁浮列車自翡翠水池與沙丘間飛馳進站。',
      img: 'assets/v22/enc/enc_neom_maglev_hub.webp',
      tag: '🏛️ 科幻建築'
    },
    {
      cat: 'arch',
      title: '新加坡空中瀑布生態高鐵樞紐',
      sub: '熱帶雨林穹頂 · 多層高架磁浮換乘',
      desc: '巨型木構玻璃穹頂中央傾瀉室內瀑布，雙層磁浮列車穿梭於立體空中花園之間。',
      img: 'assets/v22/enc/enc_singapore_skyhub.webp',
      tag: '🏛️ 科幻建築'
    },
    // Dining
    {
      cat: 'dining',
      title: '磁浮頭等艙分子料理便當',
      sub: '炙燒和牛 · 柚子魚子晶球 · 全息杯墊抹茶',
      desc: '專為時速 800–1,200 公里超導磁浮頭等艙設計的近未來星級餐盒，以鈦合金保溫盤承載精緻料理。',
      img: 'assets/v22/enc/food_molecular_maglev.webp',
      tag: '🍱 未來餐飲'
    },
    {
      cat: 'dining',
      title: '香港西九龍高鐵豪華點心餐盒',
      sub: '水晶蝦餃 · 蟹籽燒賣 · 酥皮蛋撻 · 普洱名茶',
      desc: '從香港西九龍站出發必嚐的粵式早茶便當，手工竹籠盛載熱騰騰點心，伴隨晨光窗景細味。',
      img: 'assets/v22/enc/food_hk_dimsum_hsr.webp',
      tag: '🥟 粵式餐飲'
    }
  ];
  const V24_FOOD_CATALOG = [
    {
      id: 'beijing_duck',
      cityRegex: /北京|beijing|w_bj|bj/i,
      region: 'china',
      station: '北京南站 · 京滬／京港高鐵',
      title: '宮廷片皮鴨高鐵尊享漆盒',
      sub: '酥脆鴨皮 · 荷葉春餅 · 甜麵醬 · 茉莉花茶',
      img: 'assets/v24/foods/food_beijing_duck.webp',
      desc: '北京南站高鐵餐飲代表作：將傳統掛爐烤鴨改製為雙層漆器保溫餐盒，上層獨立蒸格鎖住荷葉餅溫熱，配搭青瓜條、京蔥絲與手工甜麵醬。',
      tip: '💡 賞味貼士：開車 15 分鐘內趁微溫捲餅配茉莉花茶，穿越華北平原最寫意。'
    },
    {
      id: 'shanghai_xlb',
      cityRegex: /上海|shanghai|w_sha|sha/i,
      region: 'china',
      station: '上海虹橋站 · 江南高鐵網',
      title: '南翔蟹粉小籠與本幫燻魚便當',
      sub: '現蒸蟹黃湯包 · 濃油赤醬燻魚 · 西湖龍井',
      img: 'assets/v24/foods/food_shanghai_xiaolongbao.webp',
      desc: '虹橋樞紐商務艙限定盒餐，以透氣小竹籠盛載皮薄汁豐的蟹粉小籠包，佐以薑絲鎮江香醋與外酥內潤的上海本幫爆魚。',
      tip: '💡 賞味貼士：先咬開一小口啜飲蟹粉高湯，再配一口清香龍井茶解膩。'
    },
    {
      id: 'xian_roujiamo',
      cityRegex: /西安|xian|w_xa|xa/i,
      region: 'china',
      station: '西安北站 · 絲路高鐵門戶',
      title: '秦韻臘汁肉夾饃與油潑涼皮食盒',
      sub: '白吉饃老滷臘肉 · 秦椒油潑涼皮 · 冰峰橙汁',
      img: 'assets/v24/foods/food_xian_roujiamo.webp',
      desc: '絲綢之路起點最具煙火氣的鐵道套餐：炭火現烤虎背菊花心白吉饃夾滿肥而不膩的老滷臘肉，旁配紅亮油潑涼皮與經典冰峰汽水。',
      tip: '💡 賞味貼士：過秦嶺隧道群前來一口冰涼油潑涼皮，瞬間喚醒旅途精神。'
    },
    {
      id: 'seoul_bibimbap',
      cityRegex: /首爾|漢城|釜山|seoul|busan|w_sel|w_pus/i,
      region: 'eastasia',
      station: '首爾站 KTX · 京釜高速線',
      title: 'KTX 全州韓牛拌飯與御膳便當',
      sub: '炭烤韓牛 · 五色山菜 · 溫泉蛋 · 烘焙大麥茶',
      img: 'assets/v24/foods/food_seoul_bibimbap.webp',
      desc: '韓國高鐵 KTX 頭等艙最受歡迎的韓式漆盒便當（도시락），集齊炭烤韓牛片、菠菜、蕨菜、紅蘿蔔與太陽蛋，拌入全州秘製辣醬香氣四溢。',
      tip: '💡 賞味貼士：趁熱將韓式辣醬與蛋黃均勻拌開，配爽脆泡菜與大麥茶最對味。'
    },
    {
      id: 'bangkok_padthai',
      cityRegex: /曼谷|清邁|bangkok|w_bkk/i,
      region: 'seasia',
      station: '曼谷阿皮瓦中央站 · 泛亞高鐵',
      title: '皇室炭炒虎蝦金邊粉與芒果糯米飯',
      sub: '大頭蝦 Pad Thai · 椰漿甜芒果糯米 · 泰式奶茶',
      img: 'assets/v24/foods/food_bangkok_padthai.webp',
      desc: '以芭蕉葉與手工竹編分隔的熱帶高鐵餐盒，左格是鍋氣十足的虎蝦金邊粉配花生碎與青檸，右格為金黃熟芒果淋上濃郁椰漿糯米飯。',
      tip: '💡 賞味貼士：擠上新鮮青檸汁再搭一口冰鎮泰式奶茶，望住窗外椰林稻田超治癒。'
    },
    {
      id: 'singapore_laksa',
      cityRegex: /新加坡|吉隆坡|singapore|kuala|w_sin|w_kul/i,
      region: 'seasia',
      station: '新加坡星耀生態樞紐 · 新隆磁浮',
      title: '娘惹加東叻沙與海南雞飯頭等席',
      sub: '椰香鮮蝦叻沙 · 嫩滑白斬雞 · 班蘭咖央多士',
      img: 'assets/v24/foods/food_singapore_laksa.webp',
      desc: '新加坡未來空中花園樞紐旗艦餐盒，一次集齊濃郁椰漿加東叻沙、油飯配嫩滑海南雞、炭烤班蘭咖央牛油多士與南洋傳統咖啡（Kopi）。',
      tip: '💡 賞味貼士：加少許參巴辣椒醬提鮮，最後以香脆咖央多士與南洋咖啡作結。'
    },
    {
      id: 'paris_tgv_bistro',
      cityRegex: /巴黎|里昂|馬賽|波爾多|paris|lyon|marseille|w_par|par/i,
      region: 'europe',
      station: '巴黎里昂站 · TGV / Eurostar',
      title: 'TGV 法式餐車：勃艮第紅酒燉牛肉',
      sub: '鑄鐵鍋紅酒燉牛 · 法棍諾曼第牛油 · 布里芝士與馬卡龍',
      img: 'assets/v24/foods/food_paris_tgv_bistro.webp',
      desc: '法國高鐵頭等艙與米芝蓮名廚聯乘的經典法式小館菜單，以迷你鑄鐵鍋慢燉勃艮第牛肉，配外脆內軟法棍、熟成布里芝士及巴黎粉彩馬卡龍。',
      tip: '💡 賞味貼士：列車飛馳過勃艮第葡萄園時舉杯細品，最能感受歐洲鐵道浪漫。'
    },
    {
      id: 'munich_ice_pretzel',
      cityRegex: /慕尼黑|法蘭克福|柏林|漢堡|維也納|munich|berlin|frankfurt|vienna|w_muc|w_ber|w_fra|w_vie/i,
      region: 'europe',
      station: '慕尼黑中央站 · ICE 餐車',
      title: 'ICE 餐車巴伐利亞白腸與黑森林蛋糕',
      sub: '傳統白腸 · 焦香扭結包 · 甜芥末 · 櫻桃黑森林',
      img: 'assets/v24/foods/food_munich_ice_pretzel.webp',
      desc: '德國高鐵 ICE Bordbistro 最具人氣的南德風味套餐：熱湯瓷盅盛載巴伐利亞白腸，搭配微溫扭結包、巴伐利亞甜芥末、小麥啤酒及黑森林櫻桃蛋糕。',
      tip: '💡 賞味貼士：按巴伐利亞傳統「正午之前吃白腸」，記得剝去腸衣再蘸甜芥末。'
    },
    {
      id: 'madrid_ave_paella',
      cityRegex: /馬德里|巴塞隆拿|瓦倫西亞|塞維利亞|madrid|barcelona|w_mad|w_bcn/i,
      region: 'europe',
      station: '馬德里阿托查站 · AVE 頭等',
      title: 'AVE 瓦倫西亞藏紅花海鮮飯與火腿席',
      sub: '藏紅花海鮮燉飯 · 伊比利亞橡果火腿 · 鮮果桑格利亞',
      img: 'assets/v24/foods/food_madrid_ave_paella.webp',
      desc: '西班牙 AVE 頭等車廂的陽光饗宴：迷你鐵鍋呈上金黃藏紅花大蝦青口海鮮飯，旁配薄切橡果級伊比利亞火腿、安達盧西亞橄欖與無酒精果味桑格利亞。',
      tip: '💡 賞味貼士：窗外掠過成片橄欖林時，擠少許鮮檸檬汁在海鮮飯上更添清香。'
    },
    {
      id: 'istanbul_kebab',
      cityRegex: /istanbul|ankara|izmir|athens|伊斯坦堡|安卡拉|雅典|土耳其/i,
      region: 'seasia',
      station: '伊斯坦堡博斯普魯斯樞紐 · 歐亞絲路',
      title: '奧斯曼炭烤羊排藏紅花飯與果仁蜜餅',
      sub: '炭烤羊排串 · 藏紅花香飯 · 開心果巴克拉瓦 · 鬱金香紅茶',
      img: 'assets/v24/foods/food_istanbul_kebab_baklava.webp',
      desc: '橫跨歐亞兩洲的絲路高鐵標誌性餐車體驗：炭火慢烤香料羊排鋪於金黃藏紅花飯上，佐以酥脆開心果果仁蜜餅與紅寶石般透亮的土耳其鬱金香杯紅茶。',
      tip: '💡 賞味貼士：黃昏駛過博斯普魯斯海峽時品嚐最絕配，紅茶配蜜餅甜而不膩。'
    },
    {
      id: 'nyc_lobster',
      cityRegex: /紐約|波士頓|華盛頓|芝加哥|三藩市|洛杉磯|多倫多|new york|boston|washington|w_nyc|w_bos|w_was/i,
      region: 'americas',
      station: '紐約賓州站 · Acela 東北走廊',
      title: 'Acela 頭等緬因牛油龍蝦卷與冷萃',
      sub: '溫熱牛油龍蝦布里歐卷 · 手工脆薯片 · 精釀冷萃咖啡',
      img: 'assets/v24/foods/food_nyc_amtrak_lobster.webp',
      desc: '北美東北走廊 Acela 頭等車廂的星級輕食：烤至金黃微脆的牛油布里歐麵包夾滿彈牙緬因龍蝦肉，配撒香蔥融化牛油、手工厚切薯片與冰釀冷萃咖啡。',
      tip: '💡 賞味貼士：秋季沿新英格蘭紅葉海岸線北上波士頓時享用，氛圍感滿分。'
    },
    {
      id: 'sydney_barramundi',
      cityRegex: /悉尼|雪梨|墨爾本|布里斯本|奧克蘭|sydney|melbourne|w_syd|w_mel/i,
      region: 'americas',
      station: '悉尼中央站 · 澳洲東岸高鐵',
      title: '澳洲香煎盲鰽魚與澳白咖啡早午餐',
      sub: '脆皮盲鰽魚 · 牛油果酸種吐司 · 拉花 Flat White',
      img: 'assets/v24/foods/food_sydney_barramundi.webp',
      desc: '南半球海濱高鐵獨有的陽光 Brunch：外皮煎至香脆的澳洲盲鰽魚配檸檬桃金孃時蔬、牛油果酸種麵包，再附上一杯絲滑拉花澳白咖啡（Flat White）。',
      tip: '💡 賞味貼士：列車沿太平洋藍岸懸崖疾馳時，來一杯熱騰騰澳白最能體驗澳洲慢活。'
    }
,
    {
      id: 'rome_frecciarossa_truffle',
      region: 'europe',
      cityRegex: /rome|roma|milan|milano|florence|venice|羅馬|米蘭|佛羅倫斯|威尼斯|義大利|意大利/i,
      station: '羅馬特米尼／米蘭中央站 · Frecciarossa 1000',
      title: '紅箭行政艙托斯卡納黑松露手工意粉',
      sub: '現刨翁布里亞黑松露 · 義式濃縮咖啡 · 酸種麵包',
      img: 'assets/v24/foods/food_rome_frecciarossa_truffle.webp',
      desc: '在時速 360 公里掠過托斯卡納丘陵的紅箭行政車廂內，主廚現刨當季黑松露於手切細蛋麵之上，配搭金黃油脂豐厚的義式濃縮，將文藝復興半島的餐桌搬上鐵軌。',
      tip: '💡 賞味貼士：從羅馬北上佛羅倫斯與米蘭僅需 1.5–2.5 小時，建議一上車即點餐。'
    },
    {
      id: 'zurich_glacier_fondue',
      region: 'europe',
      cityRegex: /zurich|geneva|bern|basel|alps|蘇黎世|日內瓦|伯恩|瑞士|阿爾卑斯/i,
      station: '蘇黎世中央站 · 阿爾卑斯冰河全景列車',
      title: '阿爾卑斯全景餐車格呂耶爾芝士火鍋',
      sub: '陳年格呂耶爾與埃文達芝士 · 風乾牛肉 · 瓦萊白酒',
      img: 'assets/v24/foods/food_zurich_glacier_fondue.webp',
      desc: '車窗外是銀裝素裹的阿爾卑斯冰川與松林，桌上的紅陶鍋正咕嘟冒泡；用長叉蘸起濃郁拉絲的瑞士芝士配搭風乾高山牛肉，是歐洲最夢幻的冬日鐵道儀式。',
      tip: '💡 賞味貼士：配一杯微冰的瑞士白葡萄酒解膩，切忌喝冰水。'
    },
    {
      id: 'london_afternoon_tea',
      region: 'europe',
      cityRegex: /london|edinburgh|manchester|倫敦|愛丁堡|英國/i,
      station: '倫敦聖潘克拉斯國際站 · 歐洲之星頭等艙',
      title: '聖潘克拉斯普爾曼三層英式下午茶',
      sub: '現烤司康配凝脂奶油 · 煙燻三文魚三文治 · 伯爵茶',
      img: 'assets/v24/foods/food_london_afternoon_tea.webp',
      desc: '承襲維多利亞時代普爾曼豪華餐車傳統，由制服侍應生在窗邊斟上熱氣騰騰的伯爵紅茶，三層銀架整齊陳列青瓜與煙燻三文魚三文治、溫熱司康與手工果醬。',
      tip: '💡 賞味貼士：穿越英法海峽隧道前點上一套，抵達巴黎北站前剛好細味完畢。'
    },
    {
      id: 'mumbai_rajdhani_thali',
      region: 'mea',
      cityRegex: /mumbai|delhi|bengaluru|chennai|kolkata|孟買|德里|新德里|班加羅爾|印度/i,
      station: '孟買 CSMT／新德里站 · 致敬印度號高鐵',
      title: '皇家黃銅塔利全席與陶杯香料奶茶',
      sub: '藏紅花印度香飯 · 蒜香烤餅 · 四色咖喱 · Kulhad 奶茶',
      img: 'assets/v24/foods/food_mumbai_rajdhani_thali.webp',
      desc: '亮澤黃銅大圓盤上齊集北印奶油芝士咖喱、慢燉扁豆、藏紅花香料飯、現烤蒜香饢餅與甜奶球，再以紅泥素燒陶杯奉上剛煮沸的肉桂小荳蔻瑪薩拉奶茶。',
      tip: '💡 賞味貼士：紅泥陶杯會為熱奶茶添上獨特大地幽香，黃昏穿越德干高原時享用最為醉人。'
    },
    {
      id: 'dubai_maglev_saffron',
      region: 'mea',
      cityRegex: /dubai|abu dhabi|riyadh|doha|jeddah|杜拜|迪拜|阿布達比|利雅德|多哈|沙特|中東/i,
      station: '杜拜沙漠超高速綠洲站 · 海灣真空磁浮',
      title: '海灣真空磁浮頭等藏紅花烤羊腿飯',
      sub: '慢烤香料羊膝 · 椰棗 · 黃金壺小荳蔻阿拉伯咖啡',
      img: 'assets/v24/foods/food_dubai_maglev_saffron.webp',
      desc: '在穿越阿拉伯金黃沙海的 1,200 km/h 真空管道頭等艙，品嚐以藏紅花與烤杏仁鋪面的傳統 Machboos 羊肉飯，並由金黃阿拉伯長嘴壺注入清香微苦的 Gahwa 咖啡。',
      tip: '💡 賞味貼士：先吃一顆飽滿的帝王椰棗再啜飲阿拉伯咖啡，甘甜與香料層次瞬間綻放。'
    },
    {
      id: 'cairo_nile_koshari',
      region: 'africa',
      cityRegex: /cairo|alexandria|casablanca|tanger|marrakech|開羅|亞歷山大|卡薩布蘭卡|埃及|摩洛哥/i,
      station: '開羅拉美西斯站／丹吉爾 · 北非高鐵',
      title: '尼羅河高鐵杏脯羊肉塔吉鍋與埃及庫沙里',
      sub: '慢燉陶蓋塔吉鍋 · 酥脆洋蔥庫沙里 · 鮮泡北非薄荷茶',
      img: 'assets/v24/foods/food_cairo_nile_koshari.webp',
      desc: '結合摩洛哥 Al Boraq 高鐵與尼羅河高速走廊的雙城美饌：掀開尖頂陶蓋即湧出甜杏仁與慢燉羊肉香氣，配搭爽脆焦糖洋蔥庫沙里與滾燙青翠薄荷茶。',
      tip: '💡 賞味貼士：高舉茶壺拉出泡沫的薄荷茶是北非鐵道待客的最高禮遇。'
    },
    {
      id: 'capetown_blue_train',
      region: 'africa',
      cityRegex: /cape town|johannesburg|nairobi|lagos|開普敦|約翰內斯堡|奈羅比|南非|非洲/i,
      station: '開普敦總站 · 傳奇藍色列車餐車',
      title: '開普馬來香料烤肉派與南非國寶紅茶',
      sub: '金黃焗 Bobotie · 薑黃葡萄乾飯 · 路易博士茶',
      img: 'assets/v24/foods/food_capetown_blue_train.webp',
      desc: '當列車沿桌山海岸懸崖緩緩加速，白桌布餐車端出剛出爐的南非國菜 Bobotie：月桂葉烘烤蛋奶頂層下藏著微甜辛香肉餡，配搭無咖啡因的琥珀色國寶紅茶。',
      tip: '💡 賞味貼士：必配一匙南非甜杏桃果醬（Chutney），酸甜交織極具好望角風情。'
    },
    {
      id: 'buenosaires_asado_empanada',
      region: 'americas',
      cityRegex: /buenos aires|santiago|lima|bogota|mexico|布宜諾斯艾利斯|聖地牙哥|利馬|墨西哥|阿根廷/i,
      station: '布宜諾斯艾利斯雷蒂羅站 · 跨安第斯高速鐵路',
      title: '安第斯雪峰炭烤牛排、黃金餡餅與瑪黛茶',
      sub: '潘帕斯炭烤 Asado · 青醬 Chimichurri · 銀吸管瑪黛茶',
      img: 'assets/v24/foods/food_buenosaires_asado_empanada.webp',
      desc: '橫越終年積雪的安第斯山脈時，餐車木板奉上外焦內嫩的潘帕斯厚切炭烤牛排、兩枚手工捏花牛肉餡餅與傳統銀邊瑪黛茶壺，豪邁展現南美鐵道靈魂。',
      tip: '💡 賞味貼士：沾滿香草蒜蓉青醬並配一杯門多薩馬爾貝克紅酒，堪稱南美鐵道絕配。'
    },
    {
      id: 'rio_feijoada_pao',
      region: 'americas',
      cityRegex: /rio|sao paulo|brasilia|里約|聖保羅|巴西/i,
      station: '里約熱內盧／聖保羅高鐵 · 甜麵包山快線',
      title: '里約聖保羅高鐵陶鍋黑豆燉肉與巴西芝士球',
      sub: '慢燉 Feijoada · 現烤 Pão de Queijo · 冰涼巴西莓碗',
      img: 'assets/v24/foods/food_rio_feijoada_pao.webp',
      desc: '俯瞰瓜納巴拉灣碧藍海岸線的車窗旁，端上濃香黑豆燉肉配鮮橙片與烤木薯粉，再咬開外脆內 Q 的現烤木薯芝士麵包球，最後以冰涼巴西莓碗作結。',
      tip: '💡 賞味貼士：週三與週六班次特別供應完整陶鍋黑豆宴，是最道地的巴西節奏。'
    },
    {
      id: 'vancouver_rocky_salmon',
      region: 'americas',
      cityRegex: /vancouver|toronto|montreal|calgary|溫哥華|多倫多|滿地可|加拿大/i,
      station: '溫哥華太平洋中央站 · 洛磯山玻璃穹頂列車',
      title: '洛磯山穹頂餐車楓糖香煎野生三文魚',
      sub: '太平洋紅鮭 · 楓糖釉汁 · 香草燉飯 · 歐肯那根黑皮諾',
      img: 'assets/v24/foods/food_vancouver_rocky_salmon.webp',
      desc: '在 360 度玻璃拱頂下掠過翡翠冰川湖與針葉林海，主廚以魁北克純楓糖為野生太平洋三文魚刷上焦糖釉色，配搭烤蘆筍與卑詩省歐肯那根河谷黑皮諾紅酒。',
      tip: '💡 賞味貼士：上層全景穹頂座可邊用餐邊仰望洛磯山白頭鷹盤旋。'
    }
  ];
  const FEATURED_LEGACY_FOODS = [
    {
      id: 'hk_dimsum',
      region: 'china',
      station: '香港西九龍站 · 廣深港高鐵',
      title: '西九龍高鐵豪華竹籠點心席',
      sub: '水晶蝦餃 · 蟹籽燒賣 · 酥皮蛋撻 · 陳年普洱',
      img: 'assets/v22/enc/food_hk_dimsum_hsr.webp',
      desc: '從西九龍出發的港式早茶名片，手工透氣竹籠鎖住蝦餃鮮甜與燒賣肉汁，配現烤酥皮蛋撻與青瓷壺普洱。',
      tip: '💡 賞味貼士：清晨頭班高鐵北上時最受香港商務客與旅客追捧。'
    },
    {
      id: 'molecular_maglev',
      region: 'eastasia',
      station: 'Hyperloop 1200 / 超導磁浮頭等艙',
      title: '2035 磁浮頭等分子料理便當',
      sub: '炙燒和牛 · 柚子魚子晶球 · 和菓子 · 全息抹茶拿鐵',
      img: 'assets/v22/enc/food_molecular_maglev.webp',
      desc: '專為時速 800–1,200 公里跨洲真空磁浮打造的未來感星級料理，以霧白鈦合金恆溫托盤呈獻精緻日式分子美學。',
      tip: '💡 賞味貼士：僅於超導磁浮與 Hyperloop 頭等觀景艙供應。'
    },
    {
      id: 'yokohama_shumai',
      region: 'eastasia',
      station: '橫濱／東京站 · 東海道新幹線',
      title: '崎陽軒「燒賣便當」（シウマイ弁当）',
      sub: '1954 年傳奇 · 天然薄木片飯盒 · 干貝燒賣',
      img: 'assets/enc/food_yokohama_shumai.webp',
      desc: '日本銷量第一的國民駅弁，薄木片盒身吸收多餘水氣，令冷食米飯依然彈牙，5 顆干貝燒賣與杏脯乾成為經典象徵。',
      tip: '💡 賞味貼士：開車前於東京或新橫濱月台搶購，傍晚常提前售罄。'
    },
    {
      id: 'taiwan_pork',
      region: 'china',
      station: '台北／台中／高雄 · 環島高鐵',
      title: '台鐵經典八角木片滷排骨便當',
      sub: '飄香七十載 · 老滷帶骨排骨 · 滷蛋酸菜',
      img: 'assets/enc/food_taiwan_pork.webp',
      desc: '先拍鬆薄炸再浸入老滷汁的厚切排骨，配滷蛋、豆干、酸菜與蓬萊米飯，是無數旅人記憶中最暖心的台灣鐵道味。',
      tip: '💡 賞味貼士：搭高鐵南下高雄前順手帶一盒八角排骨便當是老饕鐵律。'
    }
  ];
  const V24_STATION_STAMPS = [
    { id: 'tokyo', code: 'TYO-01', city: '東京', station: '東京駅 · 東海道／超導磁浮總站', icon: '🗼', color: '#b91c1c', rot: -7, featured: true, match: /tokyo|東京|yokohama|橫濱/i, note: '紅磚丸之內站舍與超導磁浮地下大廳交匯，鐵道迷一生必蓋的起點紀念章。' },
    { id: 'hk_wk', code: 'HKG-02', city: '香港', station: '香港西九龍站 · 廣深港高鐵', icon: '🥟', color: '#991b1b', rot: 6, featured: true, match: /hong kong|香港|west kowloon|西九龍|shenzhen|深圳|guangzhou|廣州/i, note: '流線型天幕俯瞰維港天際線，蓋章後順道在站內歎一籠熱辣辣蝦餃燒賣。' },
    { id: 'paris', code: 'PAR-03', city: '巴黎', station: '巴黎里昂站 · TGV 黃金列車樞紐', icon: '🥐', color: '#1d4ed8', rot: -10, featured: true, match: /paris|巴黎|lyon|里昂/i, note: '百年金色鐘樓與藍色列車壁畫餐廳，歐陸高鐵黃金時代的浪漫印記。' },
    { id: 'zurich', code: 'ZRH-04', city: '蘇黎世', station: '蘇黎世中央站 · 阿爾卑斯全景網', icon: '🏔️', color: '#0369a1', rot: 8, featured: false, match: /zurich|蘇黎世|geneva|日內瓦|bern|伯恩/i, note: '以秒計時的瑞士鐘錶級準點樞紐，通往冰河列車與雪山芝士火鍋的門戶。' },
    { id: 'rome', code: 'ROM-05', city: '羅馬', station: '羅馬特米尼站 · 紅箭 1000 總站', icon: '🏛️', color: '#9a3412', rot: -5, featured: false, match: /rome|羅馬|milan|米蘭|florence|佛羅倫斯/i, note: '古羅馬城牆遺跡就在月台旁，現代高鐵與千年歷史同框的奇觀印章。' },
    { id: 'mumbai', code: 'BOM-06', city: '孟買', station: '孟買 CSMT 站 · 世界遺產總站', icon: '🕌', color: '#c2410c', rot: 9, featured: false, match: /mumbai|孟買|delhi|德里|bengaluru|班加羅爾/i, note: '維多利亞哥德式圓頂與印度彩繪石雕，南亞最宏偉的鐵路宮殿印記。' },
    { id: 'dubai', code: 'DXB-07', city: '杜拜', station: '杜拜沙漠綠洲站 · 1200km/h 真空港', icon: '🌌', color: '#b45309', rot: -8, featured: false, match: /dubai|杜拜|迪拜|riyadh|利雅德|doha|多哈|istanbul|伊斯坦堡/i, note: '鏡面穹頂與太陽能光能陣列環繞，象徵海灣超高速真空管道新紀元。' },
    { id: 'cairo', code: 'CAI-08', city: '開羅', station: '開羅拉美西斯站 · 尼羅河高鐵', icon: '🌴', color: '#15803d', rot: 5, featured: false, match: /cairo|開羅|alexandria|亞歷山大|casablanca|卡薩布蘭卡/i, note: '阿拉伯風格拱廊與尼羅河畔棕櫚微風，北非跨國高鐵走廊的核心印記。' },
    { id: 'capetown', code: 'CPT-09', city: '開普敦', station: '開普敦總站 · 藍色列車終點', icon: '🌊', color: '#1e3a8a', rot: -9, featured: false, match: /cape town|開普敦|johannesburg|約翰內斯堡|nairobi|奈羅比/i, note: '背靠桌山、面向好望角兩洋交匯處，南半球最具傳奇色彩的鐵道紀念章。' },
    { id: 'buenosaires', code: 'BUE-10', city: '布宜諾斯艾利斯', station: '雷蒂羅車站 · 跨安第斯高速線', icon: '🥩', color: '#7e22ce', rot: 7, featured: false, match: /buenos aires|布宜諾斯艾利斯|santiago|聖地牙哥|rio|里約|sao paulo|聖保羅/i, note: '法式鐵藝穹頂與南美探戈風情，乘車直奔安第斯雪峰的起點紀念章。' },
    { id: 'vancouver', code: 'YVR-11', city: '溫哥華', station: '太平洋中央站 · 洛磯山全景號', icon: '🍁', color: '#be123c', rot: -6, featured: false, match: /vancouver|溫哥華|toronto|多倫多|new york|紐約/i, note: '北太平洋岸的經典紅磚總站，見證玻璃穹頂列車駛入翡翠冰川湖的起點。' },
    { id: 'sydney', code: 'SYD-12', city: '悉尼', station: '悉尼中央站 · 環澳高速走廊', icon: '⛵', color: '#0f766e', rot: 8, featured: false, match: /sydney|悉尼|雪梨|melbourne|墨爾本|singapore|新加坡|bangkok|曼谷/i, note: '砂岩鐘樓配搭未來感地下月台，南太平洋海岸高速鐵路的璀璨明珠。' }
  ];
  const CURATED_EVENTS = [
    { id: 'geo_2008_dawn', minY: 2008, maxY: 2009, prob: 1.0, cat: 'geo', title: '歐亞高速鐵道世紀揭幕：跨區走廊協定簽署', text: '多國交通部長發表聯合公報，將 300 km/h 級高速鐵路定為中短途陸運骨幹，並啟動首批跨區軌道標準互認談判。', impact: '開局政策紅利 +$30M', cash: 30 },
    { id: 'geo_2009_credit', minY: 2009, maxY: 2011, prob: 0.7, cat: 'econ', title: '全球基建振興方案：鐵道債券獲超額認購', text: '在金融震盪後的經濟刺激浪潮中，高速鐵路成為最具長期回報的實體基建資產，各國主權基金紛紛加碼投資。', impact: '基建融資補貼 +$55M', cash: 55 },
    { id: 'tech_2010_etcs', minY: 2010, maxY: 2013, prob: 0.72, cat: 'tech', title: '跨國信號標準互認：邊境停車換車頭成為歷史', text: 'CTCS 與 ETCS 雙模車載列控系統通過實車驗證，列車得以在邊界以時速 250 公里不減速直通切換供電區。', impact: '技術升級獎勵 +$40M', cash: 40 },
    { id: 'geo_2012_belt', minY: 2012, maxY: 2015, prob: 0.75, cat: 'geo', title: '中歐陸橋貨運班列常態化：內陸樞紐身價倍增', text: '橫貫歐亞大陸的快速貨運與冷鏈專列班次破千，內陸轉運樞紐從地理邊陲躍升為國際貿易前線。', impact: '陸橋商貿紅利 +$50M', cash: 50 },
    { id: 'soc_2013_slow', minY: 2013, maxY: 2016, prob: 0.65, cat: 'social', title: '鐵道攝影與「車站建築巡禮」風靡全球社群', text: '越來越多旅人不再把車站當作匆匆路過的通道，而是專程為了古典鐘樓、天幕穹頂與月台便當安排鐵道假期。', impact: '文旅品牌收益 +$35M', cash: 35 },
    { id: 'tech_2014_50yr', minY: 2014, maxY: 2015, prob: 0.85, cat: 'tech', title: '世界高鐵開業半世紀紀念：零致命事故傳奇', text: '自 1964 年東海道新幹線通車以來，高速鐵路以壓倒性的安全紀錄改寫人類對長途陸運的信任。', impact: '週年紀念票收益 +$45M', cash: 45 },
    { id: 'geo_2016_gotthard', minY: 2016, maxY: 2018, prob: 0.78, cat: 'geo', title: '阿爾卑斯深埋基線隧道全線通車：南北歐不再隔山', text: '長達 57 公里的平坡基線隧道讓高鐵無須翻越雪峰，蘇黎世與米蘭之間的商務與貨運版圖徹底重繪。', impact: '跨山幹線紅利 +$65M', cash: 65 },
    { id: 'econ_2017_lcc', minY: 2017, maxY: 2020, prob: 0.68, cat: 'econ', title: '廉價航空價格戰爆發：高鐵憑準點與市中心直達應戰', text: '區域廉航大打低價牌，但機場延誤與遠郊接駁耗時反而令商務客更青睞準點直達市中心的高速列車。', impact: '商務客回流 +$45M', cash: 45 },
    { id: 'geo_2018_gba', minY: 2018, maxY: 2020, prob: 0.78, cat: 'geo', title: '「一地兩檢」跨境直通模式落地：一小時跨城生活圈成形', text: '口岸通關流程壓縮至十數分鐘內，跨城早茶、雙城上班與週末跨境看展成為新一代都市日常。', impact: '跨境客流獎勵 +$60M', cash: 60 },
    { id: 'soc_2019_shame', minY: 2019, maxY: 2022, prob: 0.72, cat: 'social', title: '北歐興起「飛行羞恥（Flygskam）」綠色出行思潮', text: '環保意識令歐洲年輕世代主動改搭跨國高鐵與夜行臥鋪，鐵道公司罕見迎來連續數季一票難求的盛況。', impact: '綠色轉乘收益 +$55M', cash: 55 },
    { id: 'geo_2021_suez', minY: 2021, maxY: 2024, prob: 0.75, cat: 'geo', title: '海運咽喉受阻：歐亞高鐵快運與陸橋需求暴漲', text: '國際航運通道連番堵塞，高附加值電子零件與生鮮冷鏈轉向高速鐵路快運，跨洲軌道戰略價值飆升。', impact: '陸橋應急運價紅利 +$85M', cash: 85 },
    { id: 'geo_2023_shortflight', minY: 2023, maxY: 2026, prob: 0.8, cat: 'geo', title: '歐盟與東亞多國推動「3 小時高鐵可達禁飛令」', text: '政策正式引導短途航線讓位予高速鐵路，機場釋出寶貴時段予洲際長途航班，形成「空鐵聯運」新格局。', impact: '減碳轉型補貼 +$90M', cash: 90 },
    { id: 'tech_2025_gauge', minY: 2025, maxY: 2028, prob: 0.75, cat: 'tech', title: '霍爾果斯與歐亞邊境啟用「高速自動可變軌距」', text: '新世代列車得以在 4 分鐘內自動從 1435mm 準軌無縫切換至 1520mm 寬軌，中亞與東歐直通再無物理斷層。', impact: '跨軌直通紅利 +$80M', cash: 80 },
    { id: 'econ_2026_hydro', minY: 2026, maxY: 2029, prob: 0.7, cat: 'econ', title: '再生煞車電網回饋：下坡列車發電供上坡列車使用', text: '阿爾卑斯與山岳幹線全面接駁智慧雙向電網，列車制動回收的電能直接降低全網 18% 牽引電費。', impact: '節能返利 +$75M', cash: 75 },
    { id: 'tech_2028_glass', minY: 2028, maxY: 2031, prob: 0.72, cat: 'tech', title: '電致變色防眩光全景車窗普及：進隧道自動調光', text: '新一代旗艦車廂採用智慧調光玻璃，穿梭雪地強光與長大隧道時不再刺眼，旅人可隨時輕觸窗框調節透光度。', impact: '頭等艙溢價 +$70M', cash: 70 },
    { id: 'geo_2030_seamless', minY: 2030, maxY: 2033, prob: 0.8, cat: 'geo', title: '「車廂內無感電子清關」條約生效：喝著咖啡過邊境', text: '歐亞多國互認生物識別電子通行證，乘客無需中途下車排隊檢查護照，跨國夜行列車徹底告別半夜查證。', impact: '國際幹線紅利 +$110M', cash: 110 },
    { id: 'soc_2032_nomad', minY: 2032, maxY: 2035, prob: 0.74, cat: 'social', title: '低軌衛星直連＋靜音辦公車廂催生「跨國高鐵通勤族」', text: '全程 1Gbps 零斷線網路加上 46 分貝超靜音座艙，令「住蘇黎世、每週兩天搭車去米蘭開會」成為新常態。', impact: '季票訂閱潮 +$95M', cash: 95 },
    { id: 'geo_2034_solar', minY: 2034, maxY: 2038, prob: 0.75, cat: 'geo', title: '中東與絲路「光伏遮陽高架長廊」併網發電', text: '沿沙漠高鐵架設的數千公里太陽能遮陽棚，一方面替車廂擋住酷熱沙塵，一方面輸出盈餘綠電供應沿線綠洲城市。', impact: '綠電外售收益 +$125M', cash: 125 },
    { id: 'tech_2036_maglev', minY: 2036, maxY: 2042, prob: 0.8, cat: 'tech', title: '洲際 600–1,000 km/h 磁浮與低真空幹網串聯成功', text: '歷史學家將這一年稱為「大陸縮尺元年」——跨洲陸地旅行時間首次追平甚至超越民航門到門總耗時。', impact: '劃時代里程碑 +$160M', cash: 160 }
  ];
  const CITY_WAVE_TEMPLATES = [
    { cat: 'econ', tplTitle: '{city}獲批設立「跨境自由貿易與免簽試驗港」', tplText: '大量區域總部與國際會展進駐{city}，商務旅客與高鐵一等座需求在未來數季明顯攀升。', popAdd: 0.8, yieldMul: 1.07, cash: 25 },
    { cat: 'tech', tplTitle: '{city}高新區迎來「先進半導體與光電產業走廊」', tplText: '跨國工程師與研發人員密集往返{city}與周邊大都會，帶動早晚高峰高鐵班次接近滿載。', popAdd: 0.9, yieldMul: 1.08, cash: 30 },
    { cat: 'social', tplTitle: '{city}歷史老城與鐵道古蹟入選年度世界必訪榜單', tplText: '旅遊專欄大讚「搭高鐵直達{city}是最優雅的打開方式」，週末觀光客流與車站駅弁銷量雙雙走高。', popAdd: 0.4, yieldMul: 1.06, cash: 20 },
    { cat: 'geo', tplTitle: '{city}簽署多邊陸港聯運協定，成為區域轉運門戶', tplText: '周邊衛星城鎮的客貨流加速向{city}車站集結，使該站躍升為跨區直通交路的關鍵換乘點。', popAdd: 1.1, yieldMul: 1.06, cash: 30 },
    { cat: 'econ', tplTitle: '{city}啟用零碳綠氫能源基地與清潔科技園區', tplText: '歐洲與亞洲能源代表團頻繁造訪{city}考察，高鐵企業差旅合約金額顯著增加。', popAdd: 0.7, yieldMul: 1.07, cash: 25 },
    { cat: 'social', tplTitle: '{city}舉辦國際建築與設計雙年展，車站廣場化作露天展館', tplText: '來自各國的設計師與學生乘搭高鐵蜂擁而至，{city}車站周邊 TOD 商業物業租金同步水漲船高。', popAdd: 0.5, yieldMul: 1.05, cash: 22 },
    { cat: 'tech', tplTitle: '{city}鐵路大學城與軌道工程研究院正式落成', tplText: '數萬名師生與研究人員常態化跨城交流，為{city}帶來極為穩定的全年無淡季高鐵客源。', popAdd: 0.8, yieldMul: 1.04, cash: 20 },
    { cat: 'econ', tplTitle: '{city}舊港區完成文創與水岸再生，躍升美食旅遊新熱點', tplText: '昔日工業碼頭搖身一變為精品咖啡與美術館聚落，吸引大量週末短途高鐵自由行旅客。', popAdd: 0.6, yieldMul: 1.06, cash: 22 },
    { cat: 'geo', tplTitle: '{city}獲選為下屆國際氣候與永續交通峰會主辦城市', tplText: '主辦方倡議各國代表團優先乘搭高速鐵路赴會，{city}站迎來歷史最高規格的外交專列潮。', popAdd: 0.5, yieldMul: 1.09, cash: 40 },
    { cat: 'social', tplTitle: '一部取景於{city}月台的鐵道電影橫掃國際影展', tplText: '影迷紛紛模仿片中主角在{city}站買一杯熱茶、搭上黃昏列車，掀起意想不到的朝聖人潮。', popAdd: 0.4, yieldMul: 1.06, cash: 25 },
    { cat: 'econ', tplTitle: '{city}離岸金融與跨境結算中心擴編', tplText: '高淨值商務客群激增，對{city}始發的頭等靜音車廂與極速特快班次支付意願大幅提高。', popAdd: 0.7, yieldMul: 1.10, cash: 35 },
    { cat: 'tech', tplTitle: '{city}建成區域數據中心與低軌衛星地面關口站', tplText: '科技業高頻跨城差旅令{city}成為新興數位經濟節點，車站商務貴賓室全天爆滿。', popAdd: 0.6, yieldMul: 1.07, cash: 28 }
  ];
  window.V47_CULTURE_DB = {
    maglevFleet: V22_MAGLEV_FLEET,
    cabinThemes: CABIN_THEMES,
    sceneryLibrary: SCENERY_LIBRARY,
    galleryItems: GALLERY_ITEMS,
    foodCatalog: V24_FOOD_CATALOG,
    featuredFoods: FEATURED_LEGACY_FOODS,
    stationStamps: V24_STATION_STAMPS,
    historyEvents: CURATED_EVENTS,
    cityWaveTemplates: CITY_WAVE_TEMPLATES
  };
})();
