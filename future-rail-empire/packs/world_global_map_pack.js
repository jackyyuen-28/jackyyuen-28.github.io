/**
 * 歐亞鐵道調度局 V14 · 單一無縫縮放世界地圖 (Option B: Single Seamless Zoomable World Map)
 * ------------------------------------------------------------------------------------
 * - 合併全 6 大洲、56 座代表性城市（26 座 Tier-1 全球樞紐 + 30 座 Tier-2 區域次級大站）
 * - 支援 LOD 縮放分層：縮小看全球僅顯示 Tier-1 一線樞紐，放大 (>=1.65x) 自動展開 Tier-2 區域站
 * - 支援「時代／洲際解鎖」：選擇起始洲開局，升時代或付費特許權即可逐洲開放跨洲幹線
 */
(function () {
  window.RAIL_PENDING_REGIONS = window.RAIL_PENDING_REGIONS || [];

  const WORLD_CONTINENTS = [
    {
      id: 'east_asia', name: '東亞與日本', short: '🌏 東亞',
      center: [122.0, 31.0], zoom: 3.1, unlockCost: 1800, unlockEra: 1,
      starterTracks: [['w_hk', 'w_sha', 'double', 'standard'], ['w_sha', 'w_bjs', 'double', 'standard']],
      starterLine: { name: 'G1 華夏縱貫特快', stops: ['w_hk', 'w_sha', 'w_bjs'], serviceType: 'express', stockId: 'cr400af', consist: 16, dining: true, green: true, trainCount: 2, fareMul: 1.15 }
    },
    {
      id: 'europe', name: '歐洲大陸', short: '🇪🇺 歐洲',
      center: [12.0, 48.0], zoom: 3.6, unlockCost: 1800, unlockEra: 2,
      starterTracks: [['w_lon', 'w_par', 'double', 'tunnel'], ['w_par', 'w_vie', 'double', 'standard']],
      starterLine: { name: 'TGV1 歐陸之星', stops: ['w_lon', 'w_par', 'w_vie'], serviceType: 'express', stockId: 'tgv_m', consist: 16, dining: true, green: true, trainCount: 2, fareMul: 1.15 }
    },
    {
      id: 'silk_mideast', name: '絲路與中東', short: '🕌 絲路中東',
      center: [52.0, 34.0], zoom: 3.2, unlockCost: 1800, unlockEra: 2,
      starterTracks: [['w_ist', 'w_thr', 'double', 'tunnel'], ['w_thr', 'w_skd', 'double', 'standard']],
      starterLine: { name: 'SR1 新絲路特快', stops: ['w_ist', 'w_thr', 'w_skd'], serviceType: 'express', stockId: 'cr400af', consist: 8, dining: true, green: false, trainCount: 2, fareMul: 1.1 }
    },
    {
      id: 'south_se_asia', name: '南亞與東南亞', short: '🌴 南亞東南亞',
      center: [92.0, 16.0], zoom: 3.0, unlockCost: 1800, unlockEra: 2,
      starterTracks: [['w_del', 'w_bom', 'double', 'standard'], ['w_sin', 'w_rep', 'double', 'standard']],
      starterLine: { name: 'SA1 季風快車', stops: ['w_del', 'w_bom'], serviceType: 'express', stockId: 'crh2a', consist: 8, dining: true, green: false, trainCount: 2, fareMul: 1.05 }
    },
    {
      id: 'africa', name: '非洲大陸', short: '🦁 非洲',
      center: [22.0, 2.0], zoom: 2.3, unlockCost: 2000, unlockEra: 3,
      starterTracks: [['w_cai', 'w_nbo', 'double', 'standard']],
      starterLine: { name: 'AF1 尼羅河縱貫', stops: ['w_cai', 'w_nbo'], serviceType: 'express', stockId: 'crh2a', consist: 8, dining: true, green: false, trainCount: 2, fareMul: 1.05 }
    },
    {
      id: 'americas_oceania', name: '美洲與大洋洲', short: '🗽 美洲大洋洲',
      center: [-80.0, 12.0], zoom: 2.1, unlockCost: 2200, unlockEra: 3,
      starterTracks: [['w_nyc', 'w_chi', 'double', 'standard'], ['w_syd', 'w_mel', 'double', 'standard']],
      starterLine: { name: 'AM1 帝國快線', stops: ['w_nyc', 'w_chi'], serviceType: 'express', stockId: 'tgv_m', consist: 8, dining: true, green: true, trainCount: 2, fareMul: 1.15 }
    }
  ];
  window.WORLD_CONTINENTS = WORLD_CONTINENTS;

  const GLOBAL_CITIES = [
    // ======================== EAST ASIA & JAPAN ========================
    { id: 'w_tyo', name: '東京', continent: 'east_asia', tier: 1, lat: 35.68, lng: 139.75, role: '太平洋總門戶', pop: 39.1, yieldMul: 1.56, platforms: 8, hasSiding: true, lv: 3, ekiben: '深川飯與江戶前壽司盒', ekibenKey: 'shz_unagi' },
    { id: 'w_osa', name: '大阪京都', continent: 'east_asia', tier: 1, lat: 34.80, lng: 135.60, role: '關西古都圈', pop: 16.5, yieldMul: 1.46, platforms: 6, hasSiding: true, lv: 2, ekiben: '宇治抹茶京懷石九宮格', ekibenKey: 'kyo_matcha' },
    { id: 'w_bjs', name: '北京', continent: 'east_asia', tier: 1, lat: 39.90, lng: 116.40, role: '北方總樞紐', pop: 21.8, yieldMul: 1.48, platforms: 8, hasSiding: true, lv: 3, ekiben: '宮廷烤鴨精裝御膳', ekibenKey: 'cq_noodle' },
    { id: 'w_sha', name: '上海', continent: 'east_asia', tier: 1, lat: 31.23, lng: 121.47, role: '東海金融港', pop: 24.8, yieldMul: 1.52, platforms: 8, hasSiding: true, lv: 3, ekiben: '本幫蟹粉小籠便當', ekibenKey: 'gz_dimsum' },
    { id: 'w_hk',  name: '香港西九龍', continent: 'east_asia', tier: 1, lat: 22.32, lng: 114.17, role: '大灣區總門戶', pop: 25.0, yieldMul: 1.58, platforms: 8, hasSiding: true, lv: 3, ekiben: '港式黯然銷魂叉燒便當', ekibenKey: 'hk_roast' },
    { id: 'w_km',  name: '昆明南', continent: 'east_asia', tier: 1, lat: 25.04, lng: 102.71, role: '西南絲路門', pop: 8.5, yieldMul: 1.24, platforms: 4, hasSiding: false, lv: 2, ekiben: '雲南野生菌過橋米線', ekibenKey: 'cq_noodle' },
    // Tier-2 East Asia (revealed when zoomed in)
    { id: 'w_gz',  name: '廣州南', continent: 'east_asia', tier: 2, lat: 23.13, lng: 113.26, role: '嶺南高鐵心臟', pop: 18.7, yieldMul: 1.42, platforms: 6, hasSiding: true, lv: 2, ekiben: '廣府蝦餃燒賣早茶盒', ekibenKey: 'gz_dimsum' },
    { id: 'w_cq',  name: '重慶北', continent: 'east_asia', tier: 2, lat: 29.56, lng: 106.55, role: '山城立體樞紐', pop: 16.9, yieldMul: 1.32, platforms: 6, hasSiding: false, lv: 2, ekiben: '山城麻辣小麵紅油盒', ekibenKey: 'cq_noodle' },
    { id: 'w_gl',  name: '桂林', continent: 'east_asia', tier: 2, lat: 25.27, lng: 110.29, role: '喀斯特山水站', pop: 4.9, yieldMul: 1.34, platforms: 4, hasSiding: false, lv: 1, ekiben: '桂林滷菜米粉便當', ekibenKey: 'st_beefball' },
    { id: 'w_tpe', name: '台北', continent: 'east_asia', tier: 2, lat: 25.03, lng: 121.56, role: '海峽島嶼樞紐', pop: 7.0, yieldMul: 1.44, platforms: 6, hasSiding: true, lv: 2, ekiben: '台鐵經典滷排骨便當', ekibenKey: 'hk_roast' },
    { id: 'w_sel', name: '首爾', continent: 'east_asia', tier: 2, lat: 37.56, lng: 126.97, role: '韓半島高速港', pop: 25.6, yieldMul: 1.48, platforms: 6, hasSiding: true, lv: 3, ekiben: '首爾石鍋拌飯烤牛盒', ekibenKey: 'fuk_ramen' },
    { id: 'w_fuk', name: '福岡博多', continent: 'east_asia', tier: 2, lat: 33.59, lng: 130.40, role: '九州門戶站', pop: 5.5, yieldMul: 1.38, platforms: 4, hasSiding: true, lv: 2, ekiben: '博多豚骨拉麵明太子盒', ekibenKey: 'fuk_ramen' },
    { id: 'w_spk', name: '札幌', continent: 'east_asia', tier: 2, lat: 43.06, lng: 141.35, role: '雪國北境終點', pop: 2.6, yieldMul: 1.40, platforms: 4, hasSiding: false, lv: 2, ekiben: '北海道帝王蟹海膽飯', ekibenKey: 'spk_crab' },

    // ======================== EUROPE ========================
    { id: 'w_mos', name: '莫斯科', continent: 'europe', tier: 1, lat: 55.76, lng: 37.62, role: '歐亞北部樞紐', pop: 12.6, yieldMul: 1.38, platforms: 6, hasSiding: true, lv: 3, ekiben: '西伯利亞羅宋湯烤餅盒', ekibenKey: 'zur_fondue' },
    { id: 'w_vie', name: '維也納', continent: 'europe', tier: 1, lat: 48.21, lng: 16.37, role: '中歐音樂十字', pop: 2.0, yieldMul: 1.42, platforms: 6, hasSiding: true, lv: 2, ekiben: '維也納炸牛排薩赫蛋糕', ekibenKey: 'zur_fondue' },
    { id: 'w_rom', name: '羅馬', continent: 'europe', tier: 1, lat: 41.90, lng: 12.50, role: '地中海古都', pop: 4.3, yieldMul: 1.48, platforms: 6, hasSiding: false, lv: 2, ekiben: '羅馬松露手工寬麵餐盒', ekibenKey: 'rom_pasta' },
    { id: 'w_par', name: '巴黎', continent: 'europe', tier: 1, lat: 48.86, lng: 2.35, role: '西歐總樞紐', pop: 11.2, yieldMul: 1.54, platforms: 8, hasSiding: true, lv: 3, ekiben: '法式牛角可頌松露鴨盒', ekibenKey: 'par_croissant' },
    { id: 'w_lon', name: '倫敦', continent: 'europe', tier: 1, lat: 51.51, lng: -0.13, role: '大西洋門戶', pop: 9.6, yieldMul: 1.56, platforms: 8, hasSiding: true, lv: 3, ekiben: '英倫皇家三層下午茶盒', ekibenKey: 'lon_tea' },
    // Tier-2 Europe
    { id: 'w_ber', name: '柏林', continent: 'europe', tier: 2, lat: 52.52, lng: 13.40, role: '德意志中央站', pop: 4.6, yieldMul: 1.44, platforms: 6, hasSiding: true, lv: 2, ekiben: '柏林咖哩香腸鹼水包', ekibenKey: 'zur_fondue' },
    { id: 'w_zur', name: '蘇黎世', continent: 'europe', tier: 2, lat: 47.37, lng: 8.54, role: '阿爾卑斯樞紐', pop: 1.4, yieldMul: 1.54, platforms: 6, hasSiding: true, lv: 2, ekiben: '瑞士芝士火鍋脆餅盒', ekibenKey: 'zur_fondue' },
    { id: 'w_mil', name: '米蘭', continent: 'europe', tier: 2, lat: 45.46, lng: 9.19, role: '南歐時尚總站', pop: 3.1, yieldMul: 1.46, platforms: 6, hasSiding: true, lv: 2, ekiben: '米蘭藏紅花燉飯盒', ekibenKey: 'rom_pasta' },
    { id: 'w_mad', name: '馬德里', continent: 'europe', tier: 2, lat: 40.42, lng: -3.70, role: '伊比利亞高鐵網', pop: 6.7, yieldMul: 1.40, platforms: 6, hasSiding: false, lv: 2, ekiben: '西班牙海鮮飯火腿盒', ekibenKey: 'rom_pasta' },
    { id: 'w_ams', name: '阿姆斯特丹', continent: 'europe', tier: 2, lat: 52.37, lng: 4.90, role: '北海運河總站', pop: 2.4, yieldMul: 1.46, platforms: 4, hasSiding: true, lv: 2, ekiben: '荷蘭焦糖煎餅煙燻魚', ekibenKey: 'par_croissant' },
    { id: 'w_sto', name: '斯德哥爾摩', continent: 'europe', tier: 2, lat: 59.33, lng: 18.07, role: '北歐群島門戶', pop: 2.4, yieldMul: 1.44, platforms: 4, hasSiding: false, lv: 2, ekiben: '北歐煙燻三文魚肉丸盒', ekibenKey: 'lon_tea' },

    // ======================== SILK ROAD & MIDDLE EAST ========================
    { id: 'w_skd', name: '撒馬爾罕', continent: 'silk_mideast', tier: 1, lat: 39.65, lng: 66.96, role: '青金石絲路', pop: 3.0, yieldMul: 1.46, platforms: 4, hasSiding: true, lv: 2, ekiben: '絲路手抓羊肉抓飯餐盒', ekibenKey: 'cq_noodle' },
    { id: 'w_dxb', name: '杜拜', continent: 'silk_mideast', tier: 1, lat: 25.20, lng: 55.27, role: '波斯灣未來港', pop: 3.6, yieldMul: 1.58, platforms: 6, hasSiding: true, lv: 3, ekiben: '金箔椰棗海灣珍饈盒', ekibenKey: 'lon_tea' },
    { id: 'w_thr', name: '德黑蘭', continent: 'silk_mideast', tier: 1, lat: 35.69, lng: 51.39, role: '波斯高原關口', pop: 9.2, yieldMul: 1.28, platforms: 4, hasSiding: false, lv: 2, ekiben: '波斯藏紅花烤肉飯', ekibenKey: 'zur_fondue' },
    { id: 'w_pet', name: '佩特拉', continent: 'silk_mideast', tier: 1, lat: 30.33, lng: 35.44, role: '玫瑰峽谷奇蹟', pop: 1.4, yieldMul: 1.50, platforms: 2, hasSiding: false, lv: 1, ekiben: '約旦沙漠炙烤羊肉飯盒', ekibenKey: 'rom_pasta' },
    { id: 'w_ist', name: '伊斯坦堡', continent: 'silk_mideast', tier: 1, lat: 41.01, lng: 28.98, role: '歐亞總門戶', pop: 15.8, yieldMul: 1.52, platforms: 8, hasSiding: true, lv: 3, ekiben: '奧斯曼炭烤羊排蜜餅盒', ekibenKey: 'rom_pasta' },
    // Tier-2 Silk Road & Middle East
    { id: 'w_ksh', name: '喀什', continent: 'silk_mideast', tier: 2, lat: 39.47, lng: 75.99, role: '帕米爾絲路古城', pop: 2.1, yieldMul: 1.32, platforms: 4, hasSiding: false, lv: 1, ekiben: '喀什缸子肉烤包子盒', ekibenKey: 'cq_noodle' },
    { id: 'w_ala', name: '阿拉木圖', continent: 'silk_mideast', tier: 2, lat: 43.24, lng: 76.89, role: '天山北麓門戶', pop: 2.2, yieldMul: 1.34, platforms: 4, hasSiding: true, lv: 2, ekiben: '哈薩克手抓馬肉麵盒', ekibenKey: 'cq_noodle' },
    { id: 'w_bgw', name: '巴格達', continent: 'silk_mideast', tier: 2, lat: 33.31, lng: 44.36, role: '兩河文明樞紐', pop: 7.7, yieldMul: 1.30, platforms: 4, hasSiding: false, lv: 2, ekiben: '底格里斯炭烤河魚飯', ekibenKey: 'rom_pasta' },
    { id: 'w_ruh', name: '利雅德', continent: 'silk_mideast', tier: 2, lat: 24.71, lng: 46.67, role: '阿拉伯半島高鐵', pop: 7.6, yieldMul: 1.48, platforms: 6, hasSiding: true, lv: 2, ekiben: '沙漠香料烤羊卡布薩', ekibenKey: 'lon_tea' },

    // ======================== SOUTH & SOUTHEAST ASIA ========================
    { id: 'w_rep', name: '吳哥暹粒', continent: 'south_se_asia', tier: 1, lat: 13.36, lng: 103.86, role: '高棉蓮花古蹟', pop: 2.2, yieldMul: 1.48, platforms: 4, hasSiding: false, lv: 1, ekiben: '高棉阿莫克椰香魚飯盒', ekibenKey: 'kyo_matcha' },
    { id: 'w_sin', name: '新加坡', continent: 'south_se_asia', tier: 1, lat: 1.35, lng: 103.82, role: '赤道航空鐵路港', pop: 5.9, yieldMul: 1.58, platforms: 6, hasSiding: true, lv: 3, ekiben: '海南雞飯黑胡椒蟹餐盒', ekibenKey: 'hk_roast' },
    { id: 'w_del', name: '新德里', continent: 'south_se_asia', tier: 1, lat: 28.61, lng: 77.21, role: '南亞總樞紐', pop: 32.0, yieldMul: 1.44, platforms: 8, hasSiding: true, lv: 3, ekiben: '德里奶油咖哩烤餅御膳', ekibenKey: 'cq_noodle' },
    { id: 'w_bom', name: '孟買', continent: 'south_se_asia', tier: 1, lat: 19.08, lng: 72.88, role: '印度洋金融港', pop: 21.3, yieldMul: 1.48, platforms: 6, hasSiding: true, lv: 3, ekiben: '孟買海港咖哩海鮮飯盒', ekibenKey: 'gz_dimsum' },
    // Tier-2 South & SE Asia
    { id: 'w_bkk', name: '曼谷', continent: 'south_se_asia', tier: 2, lat: 13.75, lng: 100.50, role: '湄南河十字樞紐', pop: 11.0, yieldMul: 1.42, platforms: 6, hasSiding: true, lv: 2, ekiben: '冬蔭功大蝦芒果糯米盒', ekibenKey: 'kyo_matcha' },
    { id: 'w_sgn', name: '胡志明市', continent: 'south_se_asia', tier: 2, lat: 10.82, lng: 106.63, role: '湄公河三角洲港', pop: 9.3, yieldMul: 1.36, platforms: 4, hasSiding: false, lv: 2, ekiben: '西貢牛肉河粉法包盒', ekibenKey: 'fuk_ramen' },
    { id: 'w_jkt', name: '雅加達', continent: 'south_se_asia', tier: 2, lat: -6.21, lng: 106.85, role: '爪哇高鐵門戶', pop: 11.2, yieldMul: 1.40, platforms: 6, hasSiding: true, lv: 2, ekiben: '印尼巴東牛肉沙嗲飯', ekibenKey: 'hk_roast' },
    { id: 'w_kul', name: '吉隆坡', continent: 'south_se_asia', tier: 2, lat: 3.14, lng: 101.69, role: '雙峰塔中央站', pop: 8.6, yieldMul: 1.42, platforms: 6, hasSiding: true, lv: 2, ekiben: '椰漿飯肉骨茶精裝盒', ekibenKey: 'gz_dimsum' },
    { id: 'w_ccu', name: '加爾各答', continent: 'south_se_asia', tier: 2, lat: 22.57, lng: 88.36, role: '孟加拉灣古站', pop: 15.1, yieldMul: 1.34, platforms: 6, hasSiding: false, lv: 2, ekiben: '孟加拉香料魚飯盒', ekibenKey: 'cq_noodle' },

    // ======================== AFRICA ========================
    { id: 'w_cai', name: '開羅', continent: 'africa', tier: 1, lat: 30.04, lng: 31.24, role: '尼羅河太陽站', pop: 21.3, yieldMul: 1.44, platforms: 6, hasSiding: true, lv: 3, ekiben: '尼羅河藏紅花烤餅餐盒', ekibenKey: 'rom_pasta' },
    { id: 'w_tom', name: '廷巴克圖', continent: 'africa', tier: 1, lat: 16.77, lng: -3.00, role: '撒哈拉泥磚站', pop: 1.2, yieldMul: 1.42, platforms: 2, hasSiding: false, lv: 1, ekiben: '西非撒哈拉香料烤雞飯', ekibenKey: 'rom_pasta' },
    { id: 'w_nbo', name: '奈洛比', continent: 'africa', tier: 1, lat: -1.29, lng: 36.82, role: '東非高原門戶', pop: 5.3, yieldMul: 1.36, platforms: 4, hasSiding: true, lv: 2, ekiben: '肯亞炭烤牛排咖啡餐盒', ekibenKey: 'lon_tea' },
    { id: 'w_cpt', name: '開普敦', continent: 'africa', tier: 1, lat: -33.92, lng: 18.42, role: '好望角終點站', pop: 4.8, yieldMul: 1.46, platforms: 4, hasSiding: false, lv: 2, ekiben: '南非海角烤肉果乾餐盒', ekibenKey: 'hk_roast' },
    // Tier-2 Africa
    { id: 'w_cas', name: '卡薩布蘭卡', continent: 'africa', tier: 2, lat: 33.57, lng: -7.59, role: '北非高鐵門戶', pop: 3.9, yieldMul: 1.40, platforms: 4, hasSiding: true, lv: 2, ekiben: '摩洛哥塔吉鍋燉羊盒', ekibenKey: 'rom_pasta' },
    { id: 'w_los', name: '拉各斯', continent: 'africa', tier: 2, lat: 6.52, lng: 3.38, role: '西非幾內亞灣港', pop: 15.9, yieldMul: 1.38, platforms: 6, hasSiding: false, lv: 2, ekiben: '西非喬洛夫香料飯盒', ekibenKey: 'hk_roast' },
    { id: 'w_jnb', name: '約翰尼斯堡', continent: 'africa', tier: 2, lat: -26.20, lng: 28.05, role: '南部非洲金融站', pop: 6.2, yieldMul: 1.42, platforms: 6, hasSiding: true, lv: 2, ekiben: '高原炭烤肉乾玉米盒', ekibenKey: 'lon_tea' },

    // ======================== AMERICAS & OCEANIA ========================
    { id: 'w_nyc', name: '紐約大中央', continent: 'americas_oceania', tier: 1, lat: 40.71, lng: -74.01, role: '美洲金融總站', pop: 19.6, yieldMul: 1.60, platforms: 8, hasSiding: true, lv: 3, ekiben: '曼哈頓煙燻牛肉貝果盒', ekibenKey: 'par_croissant' },
    { id: 'w_mex', name: '墨西哥城', continent: 'americas_oceania', tier: 1, lat: 19.43, lng: -99.13, role: '瑪雅高原門戶', pop: 22.1, yieldMul: 1.40, platforms: 6, hasSiding: true, lv: 3, ekiben: '墨城炭烤塔可酪梨餐盒', ekibenKey: 'cq_noodle' },
    { id: 'w_cus', name: '馬丘比丘', continent: 'americas_oceania', tier: 1, lat: -13.16, lng: -72.55, role: '安第斯雲端站', pop: 1.0, yieldMul: 1.56, platforms: 2, hasSiding: false, lv: 1, ekiben: '安第斯藜麥風味便當', ekibenKey: 'zur_fondue' },
    { id: 'w_sao', name: '聖保羅', continent: 'americas_oceania', tier: 1, lat: -23.55, lng: -46.63, role: '南美總樞紐', pop: 22.4, yieldMul: 1.44, platforms: 6, hasSiding: true, lv: 3, ekiben: '巴西窯烤牛排黑豆飯盒', ekibenKey: 'hk_roast' },
    { id: 'w_syd', name: '雪梨白帆港', continent: 'americas_oceania', tier: 1, lat: -33.87, lng: 151.21, role: '南半球總門戶', pop: 5.4, yieldMul: 1.56, platforms: 6, hasSiding: true, lv: 3, ekiben: '雪梨生蠔和牛海景便當', ekibenKey: 'spk_crab' },
    // Tier-2 Americas & Oceania
    { id: 'w_chi', name: '芝加哥', continent: 'americas_oceania', tier: 2, lat: 41.88, lng: -87.63, role: '五大湖鐵路十字', pop: 9.5, yieldMul: 1.46, platforms: 6, hasSiding: true, lv: 2, ekiben: '芝加哥厚批薩牛排盒', ekibenKey: 'par_croissant' },
    { id: 'w_lax', name: '洛杉磯', continent: 'americas_oceania', tier: 2, lat: 34.05, lng: -118.24, role: '西岸太平洋門戶', pop: 13.2, yieldMul: 1.52, platforms: 6, hasSiding: true, lv: 3, ekiben: '加州酪梨鮭魚碗餐盒', ekibenKey: 'spk_crab' },
    { id: 'w_yyz', name: '多倫多', continent: 'americas_oceania', tier: 2, lat: 43.65, lng: -79.38, role: '北美北境樞紐', pop: 6.4, yieldMul: 1.44, platforms: 6, hasSiding: true, lv: 2, ekiben: '楓糖煙燻肉薯條盒', ekibenKey: 'lon_tea' },
    { id: 'w_bue', name: '布宜諾斯艾利斯', continent: 'americas_oceania', tier: 2, lat: -34.60, lng: -58.38, role: '拉普拉塔大港', pop: 15.4, yieldMul: 1.42, platforms: 6, hasSiding: false, lv: 2, ekiben: '阿根廷炭烤安格斯牛盒', ekibenKey: 'hk_roast' },
    { id: 'w_mel', name: '墨爾本', continent: 'americas_oceania', tier: 2, lat: -37.81, lng: 144.96, role: '南澳文化總站', pop: 5.1, yieldMul: 1.48, platforms: 6, hasSiding: true, lv: 2, ekiben: '墨爾本精品澳白早午餐', ekibenKey: 'lon_tea' }
  ];

  const GLOBAL_CONFIG = {
    id: 'world',
    name: '單一無縫全球鐵道帝國',
    shortName: '🌍 全球',
    focusLabel: '起始洲',
    projCenter: [28.0, 22.0],
    projScaleMul: 0.42,
    focusCenter: [122.0, 31.0],
    focusScale: 3.1,
    startCash: 12000,
    cities: GLOBAL_CITIES,
    zones: [
      { id: 'himalaya', name: '喜馬拉雅屏障', type: 'mountain', lat: 31.0, lng: 86.0, rLat: 5.0, rLng: 11.0 },
      { id: 'alps_g', name: '阿爾卑斯山脈', type: 'snow', lat: 46.5, lng: 10.0, rLat: 2.0, rLng: 5.0 },
      { id: 'sahara_g', name: '撒哈拉沙漠', type: 'mountain', lat: 22.0, lng: 14.0, rLat: 6.5, rLng: 16.0 },
      { id: 'andes_g', name: '安第斯山脈', type: 'mountain', lat: -15.0, lng: -71.0, rLat: 11.0, rLng: 3.5 },
      { id: 'atlantic', name: '大西洋海底隧道區', type: 'sea', lat: 46.0, lng: -36.0, rLat: 8.0, rLng: 20.0 },
      { id: 'indian_g', name: '印度洋跨海走廊', type: 'sea', lat: -12.0, lng: 118.0, rLat: 10.0, rLng: 18.0 }
    ],
    landmarks: [
      { name: '🗼 歐亞大陸橫貫走廊', lat: 52.0, lng: 75.0 },
      { name: '🌊 大西洋真空磁浮航道', lat: 45.0, lng: -38.0 },
      { name: '🌏 南洋—雪梨跨海通道', lat: -14.0, lng: 120.0 }
    ],
    seaPairs: [
      'w_lon-w_nyc', 'w_lon-w_par', 'w_lon-w_ams', 'w_sha-w_osa', 'w_hk-w_osa',
      'w_hk-w_tpe', 'w_sha-w_tpe', 'w_fuk-w_sel', 'w_fuk-w_sha',
      'w_sin-w_jkt', 'w_jkt-w_syd', 'w_sin-w_syd', 'w_bom-w_nbo', 'w_cai-w_pet', 'w_mad-w_cas'
    ],
    labelOffsets: {
      w_hk: { dx: 0, dy: 12 }, w_gz: { dx: -16, dy: -12 }, w_sha: { dx: 18, dy: -4 },
      w_bjs: { dx: 0, dy: -16 }, w_tyo: { dx: 18, dy: -8 }, w_osa: { dx: -14, dy: 12 },
      w_par: { dx: -14, dy: -14 }, w_lon: { dx: -18, dy: -10 }, w_vie: { dx: 0, dy: -14 },
      w_ist: { dx: 8, dy: -14 }, w_sin: { dx: -14, dy: 10 }, w_kul: { dx: -16, dy: -10 }
    },
    starterTracks: [
      ['w_hk', 'w_sha', 'double', 'standard'],
      ['w_sha', 'w_bjs', 'double', 'standard']
    ],
    rival: {
      name: '泛歐亞聯運財團',
      tracks: [['w_par', 'w_vie', 'double', 'standard'], ['w_vie', 'w_ist', 'double', 'standard']],
      leaseCost: 850,
      buyCost: 2600
    },
    starterLine: {
      name: 'G1 華夏縱貫特快',
      stops: ['w_hk', 'w_sha', 'w_bjs'],
      serviceType: 'express',
      stockId: 'cr400af',
      consist: 16,
      dining: true,
      green: true,
      trainCount: 2,
      fareMul: 1.15
    },
    hintHtml: '單一無縫世界地圖！放大可自動展開 <span class="text-sky-400 font-semibold">次級區域大站 (LOD)</span>，並可透過頂部 <span class="text-amber-300 font-semibold">🌍 洲際導航選單</span> 解鎖六大洲！',
    postcards: [
      { id: 'pc_fuji_tokaido', title: '東方極速：東京—香港', cond: '乘車抵達東京或大阪京都', matchCities: ['w_tyo', 'w_osa'], unlocked: false },
      { id: 'pc_paris_tgv', title: '歐亞橫貫：巴黎—伊斯坦堡', cond: '乘車抵達巴黎或伊斯坦堡', matchCities: ['w_par', 'w_ist'], unlocked: false },
      { id: 'pc_chunnel_star', title: '大西洋真空磁浮奇蹟', cond: '乘車抵達紐約大中央或倫敦', matchCities: ['w_nyc', 'w_lon'], unlocked: false }
    ],
    contracts: [
      { id: 'gl_eurasia', title: '新東方快車：貫通歐亞大陸', desc: '令香港西九龍與巴黎實現全線高速鐵路連通。', reward: 3500, requireConnect: ['w_hk', 'w_par'], done: false },
      { id: 'gl_atlantic', title: '跨大西洋超導磁浮', desc: '興建海底通道令倫敦與紐約大中央實現直通。', reward: 4200, requireConnect: ['w_lon', 'w_nyc'], done: false },
      { id: 'gl_africa', title: '縱貫非洲大幹線', desc: '令開羅與開普敦全線貫通。', reward: 3200, requireConnect: ['w_cai', 'w_cpt'], done: false },
      { id: 'gl_americas', title: '泛美文明走廊', desc: '令紐約大中央與馬丘比丘實現連通。', reward: 3600, requireConnect: ['w_nyc', 'w_cus'], done: false },
      { id: 'gl_oceania', title: '南洋—雪梨跨海線', desc: '令新加坡與雪梨白帆港全線直通。', reward: 3000, requireConnect: ['w_sin', 'w_syd'], done: false }
    ]
  };

  window.RAIL_PENDING_REGIONS.push({ id: 'world', config: GLOBAL_CONFIG });

  // Upgrade Splash Screen to clean single-world starting continent dropdown
  document.addEventListener('DOMContentLoaded', function () {
    const sb = document.getElementById('btn-splash-sandbox');
    if (sb && sb.parentElement && !document.getElementById('v14-splash-bar')) {
      const wrap = document.createElement('div');
      wrap.id = 'v14-splash-bar';
      wrap.className = 'flex flex-wrap items-center justify-center gap-2 w-full mb-1';
      wrap.innerHTML = `
        <select id="v14-splash-continent" class="px-3 py-2 rounded-lg bg-slate-900/90 border border-sky-400/60 text-slate-100 text-xs sm:text-sm font-bold shadow">
          ${WORLD_CONTINENTS.map(c => `<option value="${c.id}">起始洲：${c.short} ${c.name}</option>`).join('')}
        </select>
        <button id="btn-splash-world" class="px-4 py-2 rounded-lg bg-gradient-to-r from-amber-400 via-sky-400 to-fuchsia-400 hover:brightness-110 text-slate-950 font-black text-xs sm:text-sm shadow-lg transition cursor-pointer">
          🌍 進入單一無縫世界地圖
        </button>
      `;
      sb.parentElement.insertBefore(wrap, sb.parentElement.firstChild);
      // Hide old regional splash buttons so UI stays uncluttered
      ['btn-splash-cn', 'btn-splash-jp', 'btn-splash-eu'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.style.display = 'none';
      });
      document.getElementById('btn-splash-world').addEventListener('click', function () {
        const sel = document.getElementById('v14-splash-continent');
        const cid = sel ? sel.value : 'east_asia';
        const sp = document.getElementById('v7-cover-splash');
        if (sp) { sp.style.opacity = '0'; setTimeout(() => sp.classList.add('hidden'), 260); }
        if (window.__RAIL_API && window.__RAIL_API.startWorldContinent) {
          window.__RAIL_API.startWorldContinent(cid, false);
        } else {
          const mapBtn = document.getElementById('btn-map-world');
          if (mapBtn) mapBtn.click();
        }
      });
      sb.addEventListener('click', function () {
        const sel = document.getElementById('v14-splash-continent');
        const cid = sel ? sel.value : 'east_asia';
        setTimeout(() => {
          if (window.__RAIL_API && window.__RAIL_API.startWorldContinent) {
            window.__RAIL_API.startWorldContinent(cid, true);
          }
        }, 40);
      });
    }
  });
})();
