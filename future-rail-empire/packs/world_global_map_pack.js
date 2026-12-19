/**
 * 歐亞鐵道調度局 V10 · 全球單一無縫連通地圖 (Seamless Global World Map)
 * -------------------------------------------------------------------------
 * 將 6 大洲際走廊的 28 個旗艦樞紐與世界文明奇觀車站整合於同一張世界地圖！
 * 支援：
 *   - 香港 / 東京 ⇄ 撒馬爾罕 ⇄ 伊斯坦堡 ⇄ 巴黎 / 倫敦（歐亞大陸高速貫通）
 *   - 開羅 ⇄ 廷巴克圖 ⇄ 奈洛比 ⇄ 開普敦（縱貫非洲）
 *   - 紐約 ⇄ 墨西哥城 ⇄ 奇琴伊察 ⇄ 馬丘比丘 ⇄ 聖保羅（泛美走廊）
 *   - 跨大西洋 / 跨南洋海底超導真空磁浮通道
 * 零修改主引擎：在 index.html 引入一行 <script src="packs/world_global_map_pack.js"></script> 即可啟用！
 */
(function () {
  window.RAIL_PENDING_REGIONS = window.RAIL_PENDING_REGIONS || [];

  const GLOBAL_CITIES = [
    // East Asia & Japan
    { id: 'w_tyo', name: '東京', lat: 35.68, lng: 139.75, role: '太平洋門戶', pop: 39.1, yieldMul: 1.56, platforms: 8, hasSiding: true, lv: 3, ekiben: '深川飯與江戶前壽司盒', ekibenKey: 'shz_unagi' },
    { id: 'w_osa', name: '大阪京都', lat: 34.80, lng: 135.60, role: '關西古都圈', pop: 16.5, yieldMul: 1.46, platforms: 6, hasSiding: true, lv: 2, ekiben: '宇治抹茶京懷石九宮格', ekibenKey: 'kyo_matcha' },
    { id: 'w_bjs', name: '北京', lat: 39.90, lng: 116.40, role: '北方總樞紐', pop: 21.8, yieldMul: 1.48, platforms: 8, hasSiding: true, lv: 3, ekiben: '宮廷烤鴨精裝御膳', ekibenKey: 'cq_noodle' },
    { id: 'w_sha', name: '上海', lat: 31.23, lng: 121.47, role: '東海金融港', pop: 24.8, yieldMul: 1.52, platforms: 8, hasSiding: true, lv: 3, ekiben: '本幫蟹粉小籠便當', ekibenKey: 'gz_dimsum' },
    { id: 'w_hk',  name: '香港西九龍', lat: 22.32, lng: 114.17, role: '大灣區總門戶', pop: 25.0, yieldMul: 1.58, platforms: 8, hasSiding: true, lv: 3, ekiben: '港式黯然銷魂叉燒便當', ekibenKey: 'hk_roast' },
    { id: 'w_km',  name: '昆明南', lat: 25.04, lng: 102.71, role: '西南絲路門', pop: 8.5, yieldMul: 1.24, platforms: 4, hasSiding: false, lv: 2, ekiben: '雲南野生菌過橋米線', ekibenKey: 'cq_noodle' },

    // Southeast & South Asia
    { id: 'w_rep', name: '吳哥暹粒', lat: 13.36, lng: 103.86, role: '高棉蓮花古蹟', pop: 2.2, yieldMul: 1.48, platforms: 4, hasSiding: false, lv: 1, ekiben: '高棉阿莫克椰香魚飯盒', ekibenKey: 'kyo_matcha' },
    { id: 'w_sin', name: '新加坡', lat: 1.35, lng: 103.82, role: '赤道航空鐵路港', pop: 5.9, yieldMul: 1.58, platforms: 6, hasSiding: true, lv: 3, ekiben: '海南雞飯黑胡椒蟹餐盒', ekibenKey: 'hk_roast' },
    { id: 'w_del', name: '新德里', lat: 28.61, lng: 77.21, role: '南亞總樞紐', pop: 32.0, yieldMul: 1.44, platforms: 8, hasSiding: true, lv: 3, ekiben: '德里奶油咖哩烤餅御膳', ekibenKey: 'cq_noodle' },
    { id: 'w_bom', name: '孟買', lat: 19.08, lng: 72.88, role: '印度洋金融港', pop: 21.3, yieldMul: 1.48, platforms: 6, hasSiding: true, lv: 3, ekiben: '孟買海港咖哩海鮮飯盒', ekibenKey: 'gz_dimsum' },

    // Silk Road & Middle East
    { id: 'w_skd', name: '撒馬爾罕', lat: 39.65, lng: 66.96, role: '青金石絲路', pop: 3.0, yieldMul: 1.46, platforms: 4, hasSiding: true, lv: 2, ekiben: '絲路手抓羊肉抓飯餐盒', ekibenKey: 'cq_noodle' },
    { id: 'w_dxb', name: '杜拜', lat: 25.20, lng: 55.27, role: '波斯灣未來港', pop: 3.6, yieldMul: 1.58, platforms: 6, hasSiding: true, lv: 3, ekiben: '金箔椰棗海灣珍饈盒', ekibenKey: 'lon_tea' },
    { id: 'w_thr', name: '德黑蘭', lat: 35.69, lng: 51.39, role: '波斯高原關口', pop: 9.2, yieldMul: 1.28, platforms: 4, hasSiding: false, lv: 2, ekiben: '波斯藏紅花烤肉飯', ekibenKey: 'zur_fondue' },
    { id: 'w_pet', name: '佩特拉', lat: 30.33, lng: 35.44, role: '玫瑰峽谷奇蹟', pop: 1.4, yieldMul: 1.50, platforms: 2, hasSiding: false, lv: 1, ekiben: '約旦沙漠炙烤羊肉飯盒', ekibenKey: 'rom_pasta' },
    { id: 'w_ist', name: '伊斯坦堡', lat: 41.01, lng: 28.98, role: '歐亞總門戶', pop: 15.8, yieldMul: 1.52, platforms: 8, hasSiding: true, lv: 3, ekiben: '奧斯曼炭烤羊排蜜餅盒', ekibenKey: 'rom_pasta' },

    // Europe
    { id: 'w_mos', name: '莫斯科', lat: 55.76, lng: 37.62, role: '歐亞北部樞紐', pop: 12.6, yieldMul: 1.38, platforms: 6, hasSiding: true, lv: 3, ekiben: '西伯利亞羅宋湯烤餅盒', ekibenKey: 'zur_fondue' },
    { id: 'w_vie', name: '維也納', lat: 48.21, lng: 16.37, role: '中歐音樂十字', pop: 2.0, yieldMul: 1.42, platforms: 6, hasSiding: true, lv: 2, ekiben: '維也納炸牛排薩赫蛋糕', ekibenKey: 'zur_fondue' },
    { id: 'w_rom', name: '羅馬', lat: 41.90, lng: 12.50, role: '地中海古都', pop: 4.3, yieldMul: 1.48, platforms: 6, hasSiding: false, lv: 2, ekiben: '羅馬松露手工寬麵餐盒', ekibenKey: 'rom_pasta' },
    { id: 'w_par', name: '巴黎', lat: 48.86, lng: 2.35, role: '西歐總樞紐', pop: 11.2, yieldMul: 1.54, platforms: 8, hasSiding: true, lv: 3, ekiben: '法式牛角可頌松露鴨盒', ekibenKey: 'par_croissant' },
    { id: 'w_lon', name: '倫敦', lat: 51.51, lng: -0.13, role: '大西洋門戶', pop: 9.6, yieldMul: 1.56, platforms: 8, hasSiding: true, lv: 3, ekiben: '英倫皇家三層下午茶盒', ekibenKey: 'lon_tea' },

    // Africa
    { id: 'w_cai', name: '開羅', lat: 30.04, lng: 31.24, role: '尼羅河太陽站', pop: 21.3, yieldMul: 1.44, platforms: 6, hasSiding: true, lv: 3, ekiben: '尼羅河藏紅花烤餅餐盒', ekibenKey: 'rom_pasta' },
    { id: 'w_tom', name: '廷巴克圖', lat: 16.77, lng: -3.00, role: '撒哈拉泥磚站', pop: 1.2, yieldMul: 1.42, platforms: 2, hasSiding: false, lv: 1, ekiben: '西非撒哈拉香料烤雞飯', ekibenKey: 'rom_pasta' },
    { id: 'w_nbo', name: '奈洛比', lat: -1.29, lng: 36.82, role: '東非高原門戶', pop: 5.3, yieldMul: 1.36, platforms: 4, hasSiding: true, lv: 2, ekiben: '肯亞炭烤牛排咖啡餐盒', ekibenKey: 'lon_tea' },
    { id: 'w_cpt', name: '開普敦', lat: -33.92, lng: 18.42, role: '好望角終點站', pop: 4.8, yieldMul: 1.46, platforms: 4, hasSiding: false, lv: 2, ekiben: '南非海角烤肉果乾餐盒', ekibenKey: 'hk_roast' },

    // Americas & Oceania
    { id: 'w_nyc', name: '紐約中央', lat: 40.71, lng: -74.01, role: '美洲金融總站', pop: 19.6, yieldMul: 1.60, platforms: 8, hasSiding: true, lv: 3, ekiben: '曼哈頓煙燻牛肉貝果盒', ekibenKey: 'par_croissant' },
    { id: 'w_mex', name: '墨西哥城', lat: 19.43, lng: -99.13, role: '瑪雅高原門戶', pop: 22.1, yieldMul: 1.40, platforms: 6, hasSiding: true, lv: 3, ekiben: '墨城炭烤塔可酪梨餐盒', ekibenKey: 'cq_noodle' },
    { id: 'w_cus', name: '馬丘比丘', lat: -13.16, lng: -72.55, role: '安第斯雲端站', pop: 1.0, yieldMul: 1.56, platforms: 2, hasSiding: false, lv: 1, ekiben: '安第斯藜麥風味便當', ekibenKey: 'zur_fondue' },
    { id: 'w_sao', name: '聖保羅', lat: -23.55, lng: -46.63, role: '南美總樞紐', pop: 22.4, yieldMul: 1.44, platforms: 6, hasSiding: true, lv: 3, ekiben: '巴西窯烤牛排黑豆飯盒', ekibenKey: 'hk_roast' },
    { id: 'w_syd', name: '雪梨白帆港', lat: -33.87, lng: 151.21, role: '南半球總門戶', pop: 5.4, yieldMul: 1.56, platforms: 6, hasSiding: true, lv: 3, ekiben: '雪梨生蠔和牛海景便當', ekibenKey: 'spk_crab' }
  ];

  const GLOBAL_CONFIG = {
    id: 'world',
    name: '全球洲際連通高鐵網',
    shortName: '🌍全球',
    focusLabel: '歐亞大陸',
    projCenter: [28.0, 22.0],
    projScaleMul: 0.42,
    focusCenter: [65.0, 32.0],
    focusScale: 1.85,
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
      { name: '🗼 巴黎—東京 9,700km', lat: 52.0, lng: 75.0 },
      { name: '🌊 大西洋真空磁浮航道', lat: 45.0, lng: -38.0 },
      { name: '🌏 南洋跨海通道', lat: -14.0, lng: 120.0 }
    ],
    seaPairs: ['w_lon-w_nyc', 'w_sha-w_osa', 'w_hk-w_osa', 'w_sin-w_syd', 'w_bom-w_nbo', 'w_cai-w_pet'],
    labelOffsets: {
      w_hk: { dx: 0, dy: 12 }, w_sha: { dx: 20, dy: -4 }, w_bjs: { dx: 0, dy: -16 },
      w_tyo: { dx: 18, dy: -8 }, w_osa: { dx: -16, dy: 12 }, w_par: { dx: -14, dy: -14 },
      w_lon: { dx: -18, dy: -10 }, w_vie: { dx: 0, dy: -14 }, w_ist: { dx: 8, dy: -14 }
    },
    starterTracks: [
      ['w_hk', 'w_sha', 'double', 'standard'],
      ['w_sha', 'w_bjs', 'double', 'standard'],
      ['w_par', 'w_lon', 'double', 'tunnel']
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
    hintHtml: '全球連通模式！把 <span class="text-sky-300 font-semibold">香港—昆明—新德里—杜拜—伊斯坦堡—巴黎</span> 全線貫通，甚至興建 <span class="text-fuchsia-300 font-semibold">大西洋超導磁浮</span> 直達紐約！',
    postcards: [
      { id: 'pc_fuji_tokaido', title: '東方極速：東京—香港', cond: '乘車抵達東京或大阪京都', matchCities: ['w_tyo', 'w_osa'], unlocked: false },
      { id: 'pc_paris_tgv', title: '歐亞橫貫：巴黎—伊斯坦堡', cond: '乘車抵達巴黎或伊斯坦堡', matchCities: ['w_par', 'w_ist'], unlocked: false },
      { id: 'pc_chunnel_star', title: '大西洋真空磁浮奇蹟', cond: '乘車抵達紐約中央或倫敦', matchCities: ['w_nyc', 'w_lon'], unlocked: false }
    ],
    contracts: [
      { id: 'gl_eurasia', title: '新東方快車：貫通歐亞大陸', desc: '令香港西九龍與巴黎實現全線高速鐵路連通。', reward: 3500, requireConnect: ['w_hk', 'w_par'], done: false },
      { id: 'gl_atlantic', title: '跨大西洋超導磁浮', desc: '興建海底通道令倫敦與紐約中央實現直通。', reward: 4200, requireConnect: ['w_lon', 'w_nyc'], done: false },
      { id: 'gl_africa', title: '縱貫非洲大幹線', desc: '令開羅與開普敦全線貫通。', reward: 3200, requireConnect: ['w_cai', 'w_cpt'], done: false },
      { id: 'gl_americas', title: '泛美文明走廊', desc: '令紐約中央與馬丘比丘實現連通。', reward: 3600, requireConnect: ['w_nyc', 'w_cus'], done: false },
      { id: 'gl_oceania', title: '南洋—雪梨跨海線', desc: '令新加坡與雪梨白帆港全線直通。', reward: 3000, requireConnect: ['w_sin', 'w_syd'], done: false }
    ]
  };

  window.RAIL_PENDING_REGIONS.push({ id: 'world', config: GLOBAL_CONFIG });

  // Auto-add a prominent button on the Splash Screen too!
  document.addEventListener('DOMContentLoaded', function () {
    const sb = document.getElementById('btn-splash-sandbox');
    if (sb && sb.parentElement && !document.getElementById('btn-splash-world')) {
      const b = document.createElement('button');
      b.id = 'btn-splash-world';
      b.className = 'px-4 py-2 rounded-lg bg-gradient-to-r from-amber-400 via-sky-400 to-fuchsia-400 hover:brightness-110 text-slate-950 font-black text-xs sm:text-sm shadow-lg transition';
      b.textContent = '🌍 全球無縫連通開局 (6大洲)';
      b.addEventListener('click', function () {
        const sp = document.getElementById('v7-cover-splash');
        if (sp) { sp.style.opacity = '0'; setTimeout(() => sp.classList.add('hidden'), 260); }
        const mapBtn = document.getElementById('btn-map-world');
        if (mapBtn) mapBtn.click();
      });
      sb.insertAdjacentElement('beforebegin', b);
    }
  });
})();
