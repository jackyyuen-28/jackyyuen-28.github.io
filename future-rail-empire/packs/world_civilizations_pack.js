/**
 * 歐亞鐵道調度局 V7 · 世界文明與全球大區擴充包 (Zero-Token Plug-in Pack)
 * -------------------------------------------------------------------------
 * 新增：
 * - 12 座世界各地文化與文明建築車站（assets/buildings/civ_*.webp）
 * - 3 個可遊玩全球新大區：絲路中東 (silk)、泛美大陸 (americas)、南亞非澳 (indo_afro)
 * 本檔完全透過 window.RAIL_PENDING_BUILDINGS 與 window.RAIL_PENDING_REGIONS 自動掛載。
 */
(function () {
  window.RAIL_PENDING_BUILDINGS = window.RAIL_PENDING_BUILDINGS || [];
  window.RAIL_PENDING_REGIONS = window.RAIL_PENDING_REGIONS || [];

  // =========================================================================
  // A. 12 座世界文化與文明車站（分類：world_civ）
  // =========================================================================
  const WORLD_CIV_STATIONS = [
    {
      id: 'civ_istanbul_sirkeci',
      name: '伊斯坦堡奧斯曼絲路總站',
      category: 'world_civ',
      tier: 3,
      regionBonus: 'silk',
      path: 'assets/buildings/civ_istanbul_sirkeci.webp',
      costM: 1280,
      upkeepM: 18,
      unlock: { year: 2025 },
      effects: { monthlyRent: 92, paxGrowthPct: 24, ticketPremiumPct: 14, prestige: 22 },
      flavor: '以伊茲尼克藍瓷穹頂、馬蹄拱門與博斯普魯斯渡輪碼頭迎接歐亞列車，重現東方快車傳奇。'
    },
    {
      id: 'civ_cairo_nile_solar',
      name: '開羅尼羅河太陽金字塔站',
      category: 'world_civ',
      tier: 3,
      regionBonus: 'silk',
      path: 'assets/buildings/civ_cairo_nile_solar.webp',
      costM: 1350,
      upkeepM: 16,
      unlock: { year: 2026 },
      effects: { monthlyRent: 88, paxGrowthPct: 22, energySavePct: 22, prestige: 24 },
      flavor: '新法老砂岩塔門結合光伏玻璃金字塔天窗，於尼羅河畔以太陽能驅動沙漠高速列車。'
    },
    {
      id: 'civ_petra_rose_canyon',
      name: '佩特拉玫瑰岩鑿峽谷站',
      category: 'world_civ',
      tier: 3,
      regionBonus: 'silk',
      path: 'assets/buildings/civ_petra_rose_canyon.webp',
      costM: 1420,
      upkeepM: 20,
      unlock: { year: 2027 },
      effects: { monthlyRent: 76, ticketPremiumPct: 24, weatherResiliencePct: 25, prestige: 26 },
      flavor: '直接開鑿於納巴泰玫瑰紅砂岩峭壁的隧道車站，天然岩層阻絕風沙並化身世界級觀光奇蹟。'
    },
    {
      id: 'civ_samarkand_registan',
      name: '撒馬爾罕青金石絲路站',
      category: 'world_civ',
      tier: 4,
      regionBonus: 'silk',
      path: 'assets/buildings/civ_samarkand_registan.webp',
      costM: 1850,
      upkeepM: 24,
      unlock: { year: 2028, hasMaglev: true },
      effects: { monthlyRent: 120, paxGrowthPct: 28, speedBonusPct: 10, prestige: 34 },
      flavor: '帖木兒青金石馬賽克巨拱與肋狀松石穹頂下，600 km/h 磁浮高架貫穿千年絲路中樞。'
    },
    {
      id: 'civ_jaipur_hawa_palace',
      name: '齋浦爾粉紅風之宮車站',
      category: 'world_civ',
      tier: 3,
      regionBonus: 'indo_afro',
      path: 'assets/buildings/civ_jaipur_hawa_palace.webp',
      costM: 1180,
      upkeepM: 15,
      unlock: { year: 2025 },
      effects: { monthlyRent: 82, paxGrowthPct: 26, energySavePct: 15, prestige: 22 },
      flavor: '拉傑普特蜂巢式粉紅砂岩窗櫺運用文丘里自然通風降溫，讓熱帶候車大廳四季清涼。'
    },
    {
      id: 'civ_angkor_lotus_station',
      name: '吳哥蓮花叢林高架站',
      category: 'world_civ',
      tier: 3,
      regionBonus: 'indo_afro',
      path: 'assets/buildings/civ_angkor_lotus_station.webp',
      costM: 1320,
      upkeepM: 17,
      unlock: { year: 2026 },
      effects: { monthlyRent: 78, paxGrowthPct: 22, ticketPremiumPct: 18, weatherResiliencePct: 18, prestige: 25 },
      flavor: '高棉砂岩蓮花塔與百年榕樹氣根共生，生態高架鐵路優雅掠過熱帶雨林瀑布之上。'
    },
    {
      id: 'civ_nyc_grand_beaux',
      name: '紐約布雜藝術中央總站',
      category: 'world_civ',
      tier: 3,
      regionBonus: 'americas',
      path: 'assets/buildings/civ_nyc_grand_beaux.webp',
      costM: 1580,
      upkeepM: 22,
      unlock: { year: 2025 },
      effects: { monthlyRent: 135, paxGrowthPct: 30, ticketPremiumPct: 16, prestige: 26 },
      flavor: '銅綠曼薩德屋頂、巨型拱窗與青銅鐘樓交織大都會氣魄，超高吞吐量大幅拉升商務客流。'
    },
    {
      id: 'civ_machu_andes_sky',
      name: '馬丘比丘安第斯雲端齒軌站',
      category: 'world_civ',
      tier: 4,
      regionBonus: 'americas',
      path: 'assets/buildings/civ_machu_andes_sky.webp',
      costM: 1760,
      upkeepM: 22,
      unlock: { year: 2027 },
      effects: { monthlyRent: 96, ticketPremiumPct: 28, weatherResiliencePct: 22, prestige: 32 },
      flavor: '印加無縫乾砌梯田與金色太陽門玻璃穹頂盤踞雲海之巔，成為全球最奢華高山景觀終點。'
    },
    {
      id: 'civ_chichen_maya_step',
      name: '奇琴伊察瑪雅階梯羽蛇站',
      category: 'world_civ',
      tier: 3,
      regionBonus: 'americas',
      path: 'assets/buildings/civ_chichen_maya_step.webp',
      costM: 1460,
      upkeepM: 18,
      unlock: { year: 2026 },
      effects: { monthlyRent: 90, paxGrowthPct: 24, energySavePct: 18, prestige: 26 },
      flavor: '石灰岩階梯金字塔與環形太陽能玻璃廊道合體，每逢春分秋分將光影投射至月台軌道。'
    },
    {
      id: 'civ_timbuktu_sahara_adobe',
      name: '廷巴克圖撒哈拉泥磚太陽能站',
      category: 'world_civ',
      tier: 3,
      regionBonus: 'indo_afro',
      path: 'assets/buildings/civ_timbuktu_sahara_adobe.webp',
      costM: 1120,
      upkeepM: 12,
      unlock: { year: 2025 },
      effects: { monthlyRent: 72, energySavePct: 28, weatherResiliencePct: 24, maintenanceDiscountPct: 12, prestige: 22 },
      flavor: '薩赫勒赭紅土磚尖塔配金色太陽能棚架與沙漠綠洲，大幅降低高溫沙塵區段營運能耗。'
    },
    {
      id: 'civ_sydney_harbour_sail',
      name: '雪梨港灣白帆歌劇總站',
      category: 'world_civ',
      tier: 4,
      regionBonus: 'indo_afro',
      path: 'assets/buildings/civ_sydney_harbour_sail.webp',
      costM: 1820,
      upkeepM: 24,
      unlock: { year: 2027 },
      effects: { monthlyRent: 130, paxGrowthPct: 28, ticketPremiumPct: 22, prestige: 32 },
      flavor: '層疊白色陶瓷帆殼俯瞰碧藍海港渡輪碼頭，結合鐵路與海運聯乘打造南半球地標門戶。'
    },
    {
      id: 'civ_nordic_fjord_aurora',
      name: '北歐峽灣極光木構站',
      category: 'world_civ',
      tier: 3,
      regionBonus: 'eu',
      path: 'assets/buildings/civ_nordic_fjord_aurora.webp',
      costM: 1380,
      upkeepM: 14,
      unlock: { year: 2026 },
      effects: { monthlyRent: 84, energySavePct: 24, weatherResiliencePct: 30, ticketPremiumPct: 16, prestige: 25 },
      flavor: '斯堪的納維亞膠合雲杉流線木構屋頂配地熱除雪月台，暴雪嚴寒下依然保持超高準點率。'
    }
  ];

  WORLD_CIV_STATIONS.forEach(b => window.RAIL_PENDING_BUILDINGS.push(b));

  // =========================================================================
  // B. 3 個全新全球文明鐵道大區（自動加入頂部地圖切換列）
  // =========================================================================
  window.RAIL_PENDING_REGIONS.push(
    {
      id: 'silk',
      config: {
        id: 'silk',
        name: '絲路與中東文明走廊',
        shortName: '絲路',
        focusLabel: '兩河波斯灣',
        projCenter: [47.5, 33.0],
        projScaleMul: 2.35,
        focusCenter: [42.0, 31.5],
        focusScale: 2.0,
        startCash: 6000,
        cities: [
          { id: 'ist', name: '伊斯坦堡', lat: 41.0082, lng: 28.9784, role: '歐亞門戶', pop: 15.8, yieldMul: 1.46, platforms: 6, hasSiding: true, lv: 3, ekiben: '奧斯曼炭烤羊排果仁蜜餅盒', ekibenKey: 'rom_pasta' },
          { id: 'ank', name: '安卡拉', lat: 39.9334, lng: 32.8597, role: '高原樞紐', pop: 5.7, yieldMul: 1.18, platforms: 4, hasSiding: false, lv: 2, ekiben: '安納托利亞香料烤肉便當', ekibenKey: 'rom_pasta' },
          { id: 'cai', name: '開羅', lat: 30.0444, lng: 31.2357, role: '尼羅河總站', pop: 21.3, yieldMul: 1.40, platforms: 6, hasSiding: true, lv: 3, ekiben: '尼羅河藏紅花烤餅餐盒', ekibenKey: 'rom_pasta' },
          { id: 'pet', name: '佩特拉', lat: 30.3285, lng: 35.4444, role: '玫瑰峽谷奇蹟', pop: 1.4, yieldMul: 1.48, platforms: 2, hasSiding: false, lv: 1, ekiben: '約旦沙漠炙烤羊肉飯盒', ekibenKey: 'rom_pasta' },
          { id: 'bgw', name: '巴格達', lat: 33.3152, lng: 44.3661, role: '兩河古都', pop: 7.7, yieldMul: 1.22, platforms: 4, hasSiding: false, lv: 2, ekiben: '底格里斯河炭烤鮮魚餐', ekibenKey: 'par_croissant' },
          { id: 'ruh', name: '利雅德', lat: 24.7136, lng: 46.6753, role: '沙漠首都', pop: 7.6, yieldMul: 1.38, platforms: 4, hasSiding: true, lv: 2, ekiben: '阿拉伯卡布薩香料烤羊飯', ekibenKey: 'par_croissant' },
          { id: 'dxb', name: '杜拜', lat: 25.2048, lng: 55.2708, role: '海灣未來港', pop: 3.6, yieldMul: 1.56, platforms: 6, hasSiding: true, lv: 3, ekiben: '金箔椰棗海灣珍饈盒', ekibenKey: 'lon_tea' },
          { id: 'thr', name: '德黑蘭', lat: 35.6892, lng: 51.3890, role: '波斯高原樞紐', pop: 9.2, yieldMul: 1.26, platforms: 4, hasSiding: true, lv: 2, ekiben: '波斯藏紅花開心果烤肉飯', ekibenKey: 'zur_fondue' },
          { id: 'skd', name: '撒馬爾罕', lat: 39.6542, lng: 66.9597, role: '青金石絲路', pop: 1.6, yieldMul: 1.44, platforms: 4, hasSiding: false, lv: 2, ekiben: '絲路手抓羊肉抓飯餐盒', ekibenKey: 'cq_noodle' },
          { id: 'tas', name: '塔什干', lat: 41.2995, lng: 69.2401, role: '中亞大樞紐', pop: 3.0, yieldMul: 1.28, platforms: 4, hasSiding: true, lv: 2, ekiben: '中亞烤包子甜瓜茶點盒', ekibenKey: 'cq_noodle' }
        ],
        zones: [
          { id: 'anatolia', name: '安納托利亞高原', type: 'mountain', lat: 39.2, lng: 35.5, rLat: 2.2, rLng: 4.5 },
          { id: 'zagros', name: '札格羅斯山脈', type: 'mountain', lat: 33.5, lng: 48.0, rLat: 2.8, rLng: 2.5 },
          { id: 'persian_gulf', name: '波斯灣水域', type: 'sea', lat: 26.8, lng: 52.0, rLat: 1.5, rLng: 3.2 },
          { id: 'red_sea', name: '紅海海峽', type: 'sea', lat: 28.0, lng: 34.0, rLat: 2.2, rLng: 1.2 }
        ],
        landmarks: [
          { name: '🕌 博斯普魯斯海峽', lat: 41.2, lng: 29.1 },
          { name: '🏜️ 佩特拉玫瑰峽谷', lat: 30.2, lng: 36.2 },
          { name: '💎 撒馬爾罕雷吉斯坦', lat: 39.8, lng: 66.9 }
        ],
        seaPairs: ['cai-pet', 'dxb-thr'],
        labelOffsets: { ist: { dx: -16, dy: -16 }, cai: { dx: -16, dy: 12 }, dxb: { dx: 16, dy: 10 }, skd: { dx: 0, dy: 14 } },
        starterTracks: [['ruh', 'dxb', 'double', 'standard']],
        rival: { name: '奧斯曼—波斯商路聯運', tracks: [['ist', 'ank', 'double', 'standard']], leaseCost: 480, buyCost: 1550 },
        starterLine: { name: 'S1 海灣沙漠特快', stops: ['ruh', 'dxb'], serviceType: 'express', stockId: 'cr400af', consist: 8, dining: true, green: true, trainCount: 2, fareMul: 1.15 },
        hintHtml: '建議：向西貫通 <span class="text-amber-300 font-semibold">開羅 → 佩特拉 → 伊斯坦堡</span>，或往東以磁浮直抵 <span class="text-sky-300 font-semibold">撒馬爾罕</span> 並建造世界文明地標！',
        postcards: [
          { id: 'pc_paris_tgv', title: '歐亞博斯普魯斯晨光', cond: '乘車抵達伊斯坦堡或安卡拉', matchCities: ['ist', 'ank'], unlocked: false },
          { id: 'pc_karst_viaduct', title: '玫瑰峽谷高速飛虹', cond: '乘車穿越佩特拉或開羅', matchCities: ['pet', 'cai'], unlocked: false },
          { id: 'pc_gotthard_alps', title: '絲路青金石穹頂', cond: '乘車直抵撒馬爾罕或塔什干', matchCities: ['skd', 'tas'], unlocked: false }
        ],
        contracts: [
          { id: 'silk_petra', title: '玫瑰峽谷直通車', desc: '鋪軌接通佩特拉並開行停靠該站的營運交路。', reward: 1050, requireStop: 'pet', done: false },
          { id: 'silk_axis', title: '重現千年絲路', desc: '令伊斯坦堡與撒馬爾罕實現全線鐵路連通。', reward: 1900, requireConnect: ['ist', 'skd'], done: false },
          { id: 'silk_maglev', title: '波斯灣超導磁浮', desc: '興建超導磁浮導軌並開行磁浮列車。', reward: 1850, requireMaglev: true, done: false },
          { id: 'silk_wonders', title: '文明車站復興', desc: '於絲路大區建造至少 2 座地標或世界文明車站。', reward: 1500, requireBuildings: 2, done: false }
        ]
      }
    },
    {
      id: 'americas',
      config: {
        id: 'americas',
        name: '泛美大陸與古文明走廊',
        shortName: '美洲',
        focusLabel: '東北走廊',
        projCenter: [-76.0, 14.0],
        projScaleMul: 1.05,
        focusCenter: [-74.5, 40.5],
        focusScale: 3.4,
        startCash: 6400,
        cities: [
          { id: 'bos', name: '波士頓', lat: 42.3601, lng: -71.0589, role: '學術港都', pop: 4.9, yieldMul: 1.38, platforms: 4, hasSiding: false, lv: 2, ekiben: '新英格蘭龍蝦捲蛤蜊濃湯', ekibenKey: 'lon_tea' },
          { id: 'nyc', name: '紐約中央', lat: 40.7128, lng: -74.0060, role: '世界金融中心', pop: 19.6, yieldMul: 1.58, platforms: 6, hasSiding: true, lv: 3, ekiben: '曼哈頓煙燻牛肉貝果精選', ekibenKey: 'par_croissant' },
          { id: 'was', name: '華盛頓', lat: 38.9072, lng: -77.0369, role: '聯邦首府', pop: 6.3, yieldMul: 1.40, platforms: 4, hasSiding: true, lv: 2, ekiben: '馬里蘭蟹餅聯邦餐盒', ekibenKey: 'lon_tea' },
          { id: 'chi', name: '芝加哥', lat: 41.8781, lng: -87.6298, role: '五大湖總樞紐', pop: 9.4, yieldMul: 1.32, platforms: 6, hasSiding: true, lv: 3, ekiben: '芝加哥深盤披薩鐵道盒', ekibenKey: 'rom_pasta' },
          { id: 'mia', name: '邁阿密', lat: 25.7617, lng: -80.1918, role: '陽光門戶', pop: 6.1, yieldMul: 1.34, platforms: 4, hasSiding: false, lv: 2, ekiben: '古巴烤豬肉三明治海風盒', ekibenKey: 'hk_roast' },
          { id: 'mex', name: '墨西哥城', lat: 19.4326, lng: -99.1332, role: '高原巨都', pop: 22.1, yieldMul: 1.36, platforms: 6, hasSiding: true, lv: 3, ekiben: '墨城炭烤塔可酪梨餐盒', ekibenKey: 'cq_noodle' },
          { id: 'chi_m', name: '奇琴伊察', lat: 20.6843, lng: -88.5678, role: '瑪雅羽蛇聖城', pop: 1.2, yieldMul: 1.48, platforms: 2, hasSiding: false, lv: 1, ekiben: '猶加敦慢烤豬肉玉米餅盒', ekibenKey: 'st_beefball' },
          { id: 'lim', name: '利馬', lat: -12.0464, lng: -77.0428, role: '太平洋古港', pop: 11.1, yieldMul: 1.28, platforms: 4, hasSiding: true, lv: 2, ekiben: '秘魯檸檬漬鮮魚海鮮盒', ekibenKey: 'shz_unagi' },
          { id: 'cus', name: '馬丘比丘', lat: -13.1631, lng: -72.5450, role: '安第斯雲端城', pop: 0.9, yieldMul: 1.54, platforms: 2, hasSiding: false, lv: 1, ekiben: '安第斯藜麥烤羊駝風味盒', ekibenKey: 'zur_fondue' },
          { id: 'sao', name: '聖保羅', lat: -23.5505, lng: -46.6333, role: '南美第一樞紐', pop: 22.4, yieldMul: 1.40, platforms: 6, hasSiding: true, lv: 3, ekiben: '巴西窯烤牛排黑豆飯盒', ekibenKey: 'hk_roast' }
        ],
        zones: [
          { id: 'appalachia', name: '阿巴拉契亞山脈', type: 'mountain', lat: 38.5, lng: -80.5, rLat: 3.5, rLng: 2.5 },
          { id: 'gulf_mex', name: '墨西哥灣水域', type: 'sea', lat: 24.5, lng: -86.5, rLat: 3.2, rLng: 4.5 },
          { id: 'andes', name: '安第斯山脈', type: 'mountain', lat: -13.5, lng: -73.0, rLat: 6.5, rLng: 2.5 }
        ],
        landmarks: [
          { name: '🗽 紐約大都會', lat: 41.2, lng: -72.8 },
          { name: '🏛️ 奇琴伊察金字塔', lat: 21.0, lng: -88.2 },
          { name: '🏔️ 安第斯馬丘比丘', lat: -12.8, lng: -71.8 }
        ],
        seaPairs: ['mia-chi_m', 'mia-mex'],
        labelOffsets: { bos: { dx: 18, dy: -10 }, nyc: { dx: 20, dy: 2 }, was: { dx: -18, dy: 10 }, cus: { dx: 18, dy: -6 } },
        starterTracks: [['bos', 'nyc', 'double', 'standard'], ['nyc', 'was', 'double', 'standard']],
        rival: { name: '泛美太平洋鐵道公司', tracks: [['mex', 'chi_m', 'double', 'standard']], leaseCost: 520, buyCost: 1680 },
        starterLine: { name: 'A1 東北走廊特快', stops: ['bos', 'nyc', 'was'], serviceType: 'express', stockId: 'tgv_m', consist: 8, dining: true, green: true, trainCount: 2, fareMul: 1.15 },
        hintHtml: '建議：向南跨越墨西哥灣串聯 <span class="text-emerald-300 font-semibold">奇琴伊察瑪雅站</span> 與 <span class="text-amber-300 font-semibold">馬丘比丘安第斯雲端站</span>！',
        postcards: [
          { id: 'pc_paris_tgv', title: '紐約布雜藝術夕照', cond: '乘車行經紐約中央或波士頓', matchCities: ['nyc', 'bos'], unlocked: false },
          { id: 'pc_karst_viaduct', title: '瑪雅雨林金字塔線', cond: '乘車抵達奇琴伊察或墨西哥城', matchCities: ['chi_m', 'mex'], unlocked: false },
          { id: 'pc_gotthard_alps', title: '安第斯雲端齒軌鐵道', cond: '乘車登上馬丘比丘或利馬', matchCities: ['cus', 'lim'], unlocked: false }
        ],
        contracts: [
          { id: 'am_chi', title: '五大湖幹線直通', desc: '將紐約中央與芝加哥連通成東西高速幹線。', reward: 1150, requireConnect: ['nyc', 'chi'], done: false },
          { id: 'am_maya', title: '瑪雅羽蛇觀光線', desc: '鋪軌接通奇琴伊察並開行停靠交路。', reward: 1350, requireStop: 'chi_m', done: false },
          { id: 'am_machu', title: '登上安第斯雲端', desc: '鋪軌接通馬丘比丘並實現與利馬連通。', reward: 1750, requireConnect: ['lim', 'cus'], done: false },
          { id: 'am_wonders', title: '泛美地標巡禮', desc: '於美洲大區建造至少 2 座世界文明地標車站。', reward: 1600, requireBuildings: 2, done: false }
        ]
      }
    },
    {
      id: 'indo_afro',
      config: {
        id: 'indo_afro',
        name: '南亞・非澳文明走廊',
        shortName: '印非澳',
        focusLabel: '印度金三角',
        projCenter: [88.0, 6.0],
        projScaleMul: 0.92,
        focusCenter: [76.5, 24.5],
        focusScale: 3.2,
        startCash: 6500,
        cities: [
          { id: 'del', name: '新德里', lat: 28.6139, lng: 77.2090, role: '南亞首府', pop: 32.0, yieldMul: 1.42, platforms: 6, hasSiding: true, lv: 3, ekiben: '德里奶油咖哩烤餅御膳', ekibenKey: 'cq_noodle' },
          { id: 'jai', name: '齋浦爾', lat: 26.9124, lng: 75.7873, role: '粉紅風之宮', pop: 4.1, yieldMul: 1.44, platforms: 4, hasSiding: false, lv: 2, ekiben: '拉賈斯坦香料皇家塔利盒', ekibenKey: 'st_beefball' },
          { id: 'bom', name: '孟買', lat: 19.0760, lng: 72.8777, role: '印度洋金融港', pop: 21.3, yieldMul: 1.48, platforms: 6, hasSiding: true, lv: 3, ekiben: '孟買海港咖哩海鮮飯盒', ekibenKey: 'gz_dimsum' },
          { id: 'bkk', name: '曼谷', lat: 13.7563, lng: 100.5018, role: '湄南河樞紐', pop: 11.1, yieldMul: 1.36, platforms: 6, hasSiding: true, lv: 3, ekiben: '泰式冬蔭功芒果糯米盒', ekibenKey: 'hk_roast' },
          { id: 'rep', name: '吳哥暹粒', lat: 13.3633, lng: 103.8564, role: '高棉蓮花古蹟', pop: 1.1, yieldMul: 1.50, platforms: 2, hasSiding: false, lv: 1, ekiben: '高棉阿莫克椰香魚飯盒', ekibenKey: 'kyo_matcha' },
          { id: 'sin', name: '新加坡', lat: 1.3521, lng: 103.8198, role: '赤道花園樞紐', pop: 5.9, yieldMul: 1.56, platforms: 6, hasSiding: true, lv: 3, ekiben: '海南雞飯黑胡椒蟹餐盒', ekibenKey: 'hk_roast' },
          { id: 'tom', name: '廷巴克圖', lat: 16.7666, lng: -3.0026, role: '撒哈拉古學城', pop: 0.6, yieldMul: 1.42, platforms: 2, hasSiding: false, lv: 1, ekiben: '西非撒哈拉香料烤雞飯盒', ekibenKey: 'rom_pasta' },
          { id: 'nbo', name: '奈洛比', lat: -1.2921, lng: 36.8219, role: '東非高原門戶', pop: 5.3, yieldMul: 1.30, platforms: 4, hasSiding: true, lv: 2, ekiben: '東非肯亞炭烤牛排咖啡盒', ekibenKey: 'lon_tea' },
          { id: 'syd', name: '雪梨', lat: -33.8688, lng: 151.2093, role: '南半球白帆港', pop: 5.4, yieldMul: 1.54, platforms: 6, hasSiding: true, lv: 3, ekiben: '雪梨生蠔和牛海景便當', ekibenKey: 'spk_crab' },
          { id: 'mel', name: '墨爾本', lat: -37.8136, lng: 144.9631, role: '南澳文化之都', pop: 5.2, yieldMul: 1.44, platforms: 4, hasSiding: true, lv: 2, ekiben: '墨爾本精品澳白早午餐盒', ekibenKey: 'par_croissant' }
        ],
        zones: [
          { id: 'sahara', name: '撒哈拉熱沙帶', type: 'mountain', lat: 18.0, lng: 12.0, rLat: 5.0, rLng: 12.0 },
          { id: 'malacca', name: '馬六甲海峽', type: 'sea', lat: 4.5, lng: 101.0, rLat: 3.5, rLng: 3.0 },
          { id: 'indian_ocean', name: '印度洋跨海段', type: 'sea', lat: -8.0, lng: 118.0, rLat: 10.0, rLng: 14.0 }
        ],
        landmarks: [
          { name: '🏯 齋浦爾風之宮', lat: 27.1, lng: 76.2 },
          { name: '🌿 吳哥窟蓮花塔', lat: 13.8, lng: 104.2 },
          { name: '⛵ 雪梨白帆歌劇港', lat: -33.5, lng: 151.6 }
        ],
        seaPairs: ['sin-syd', 'bom-nbo', 'bkk-sin'],
        labelOffsets: { del: { dx: 16, dy: -12 }, jai: { dx: -18, dy: 6 }, rep: { dx: 18, dy: 4 }, syd: { dx: 16, dy: -8 } },
        starterTracks: [['del', 'jai', 'double', 'standard'], ['jai', 'bom', 'double', 'standard']],
        rival: { name: '南洋港灣航鐵財團', tracks: [['syd', 'mel', 'double', 'standard']], leaseCost: 540, buyCost: 1750 },
        starterLine: { name: 'I1 金三角粉紅快線', stops: ['del', 'jai', 'bom'], serviceType: 'express', stockId: 'cr400af', consist: 8, dining: true, green: true, trainCount: 2, fareMul: 1.1 },
        hintHtml: '建議：串聯 <span class="text-rose-300 font-semibold">齋浦爾 → 吳哥暹粒 → 新加坡</span>，並收購雪梨—墨爾本高鐵打造跨洋超導磁浮網！',
        postcards: [
          { id: 'pc_karst_viaduct', title: '吳哥蓮花雨林高架', cond: '乘車抵達吳哥暹粒或曼谷', matchCities: ['rep', 'bkk'], unlocked: false },
          { id: 'pc_seto_sunset', title: '雪梨白帆港灣落日', cond: '乘車抵達雪梨或墨爾本', matchCities: ['syd', 'mel'], unlocked: false },
          { id: 'pc_pre_sunrise', title: '赤道新加坡晨曦', cond: '乘車抵達新加坡或孟買', matchCities: ['sin', 'bom'], unlocked: false }
        ],
        contracts: [
          { id: 'ia_angkor', title: '吳哥雨林生態線', desc: '鋪軌接通吳哥暹粒並開行停靠交路。', reward: 1300, requireStop: 'rep', done: false },
          { id: 'ia_asean', title: '印度洋—馬六甲走廊', desc: '令曼谷與新加坡實現全線高速連通。', reward: 1450, requireConnect: ['bkk', 'sin'], done: false },
          { id: 'ia_maglev', title: '跨洋 600km/h 磁浮', desc: '興建超導磁浮導軌並開行磁浮列車。', reward: 1950, requireMaglev: true, done: false },
          { id: 'ia_wonders', title: '四大古文明巡禮', desc: '於本大區建造至少 2 座世界文明地標車站。', reward: 1650, requireBuildings: 2, done: false }
        ]
      }
    }
  );

  // =========================================================================
  // C. 自掛載啟動器（讓既有 V7 index.html 只需加一行 <script> 即可完整啟用，
  //    完全保留 repo 既有的「← 作品總覽」與「中文 / EN」等客製化修改！）
  // =========================================================================
  document.addEventListener('DOMContentLoaded', function () {
    // 1. 自動於「🏗️地標」分類列補上「🌍 世界文明 (12)」按鈕（在 window.onload 的 wireEvents 之前插入）
    const catBar = document.getElementById('bldg-cat-filters');
    if (catBar && !catBar.querySelector('[data-bcat="world_civ"]')) {
      const btn = document.createElement('button');
      btn.setAttribute('data-bcat', 'world_civ');
      btn.className = 'bcat-btn px-2 py-1 rounded bg-slate-800 text-amber-200 border border-amber-400/40 hover:bg-slate-700';
      btn.textContent = '🌍 世界文明 (12)';
      const firstBtn = catBar.querySelector('[data-bcat="all"]');
      if (firstBtn) {
        firstBtn.textContent = '全部 (78)';
        firstBtn.insertAdjacentElement('afterend', btn);
      } else {
        catBar.appendChild(btn);
      }
    }

    // 2. 自動於開場封面補上「絲路 / 美洲 / 印非澳」開局按鈕，並更新統計數字
    const euSplash = document.getElementById('btn-splash-eu');
    if (euSplash && euSplash.parentElement && !document.getElementById('btn-splash-silk')) {
      const wrap = euSplash.parentElement;
      const extraBtns = [
        { id: 'silk', label: '🕌 絲路中東開局', cls: 'bg-orange-500 hover:bg-orange-400 text-slate-950' },
        { id: 'americas', label: '🗽 泛美大陸開局', cls: 'bg-teal-500 hover:bg-teal-400 text-slate-950' },
        { id: 'indo_afro', label: '⛵ 印非澳文明開局', cls: 'bg-fuchsia-500 hover:bg-fuchsia-400 text-white' }
      ];
      let anchor = euSplash;
      extraBtns.forEach(item => {
        const b = document.createElement('button');
        b.id = 'btn-splash-' + item.id;
        b.className = 'px-3.5 py-2 rounded-lg font-bold text-xs sm:text-sm shadow-lg transition ' + item.cls;
        b.textContent = item.label;
        b.addEventListener('click', function () {
          const sp = document.getElementById('v7-cover-splash');
          if (sp) { sp.style.opacity = '0'; setTimeout(() => sp.classList.add('hidden'), 260); }
          const mapBtn = document.getElementById('btn-map-' + item.id);
          if (mapBtn) mapBtn.click();
        });
        anchor.insertAdjacentElement('afterend', b);
        anchor = b;
      });
    }
    const sbBtn = document.getElementById('btn-splash-sandbox');
    if (sbBtn && sbBtn.textContent.includes('66')) {
      sbBtn.textContent = sbBtn.textContent.replace('66', '78');
    }
  });

  window.addEventListener('load', function () {
    setTimeout(function () {
      if (typeof window.registerRailBuildings === 'function') {
        window.registerRailBuildings(WORLD_CIV_STATIONS);
      }
    }, 40);
  });
})();
