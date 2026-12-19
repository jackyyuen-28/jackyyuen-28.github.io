/**
 * 歐亞鐵道調度局 V15 · 單一無縫縮放世界地圖（124 城・6 大洲・3 級縮放 LOD）
 */
(function () {
  window.RAIL_PENDING_REGIONS = window.RAIL_PENDING_REGIONS || [];

  const WORLD_CONTINENTS = [
    {
      id: 'east_asia', name: '東亞與日本', short: '🌏 東亞',
      center: [120.0, 30.5], zoom: 3.1, unlockCost: 1800, unlockEra: 1,
      starterTracks: [['w_hk', 'w_sha', 'double', 'standard'], ['w_sha', 'w_bjs', 'double', 'standard']],
      starterLine: { name: 'G1 華夏縱貫特快', stops: ['w_hk', 'w_sha', 'w_bjs'], serviceType: 'express', stockId: 'cr400af', consist: 16, dining: true, green: true, trainCount: 2, fareMul: 1.15 }
    },
    {
      id: 'europe', name: '歐洲大陸', short: '🇪🇺 歐洲',
      center: [11.0, 48.0], zoom: 3.6, unlockCost: 1800, unlockEra: 2,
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
      starterTracks: [['w_del', 'w_bom', 'double', 'standard'], ['w_bkk', 'w_sin', 'double', 'standard']],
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
      center: [-84.0, 18.0], zoom: 2.1, unlockCost: 2200, unlockEra: 3,
      starterTracks: [['w_nyc', 'w_chi', 'double', 'standard'], ['w_syd', 'w_mel', 'double', 'standard']],
      starterLine: { name: 'AM1 帝國快線', stops: ['w_nyc', 'w_chi'], serviceType: 'express', stockId: 'tgv_m', consist: 8, dining: true, green: true, trainCount: 2, fareMul: 1.15 }
    }
  ];
  window.WORLD_CONTINENTS = WORLD_CONTINENTS;

  const GLOBAL_CITIES = [
    {"id": "w_hk", "name": "香港西九龍", "continent": "east_asia", "tier": 1, "lat": 22.32, "lng": 114.17, "role": "大灣區總門戶", "pop": 25.0, "yieldMul": 1.58, "platforms": 8, "hasSiding": true, "lv": 3, "ekiben": "港式黯然銷魂叉燒便當", "ekibenKey": "hk_roast"},
    {"id": "w_sha", "name": "上海", "continent": "east_asia", "tier": 1, "lat": 31.23, "lng": 121.47, "role": "東海金融港", "pop": 24.8, "yieldMul": 1.52, "platforms": 8, "hasSiding": true, "lv": 3, "ekiben": "本幫蟹粉小籠便當", "ekibenKey": "gz_dimsum"},
    {"id": "w_bjs", "name": "北京", "continent": "east_asia", "tier": 1, "lat": 39.9, "lng": 116.4, "role": "北方總樞紐", "pop": 21.8, "yieldMul": 1.48, "platforms": 8, "hasSiding": true, "lv": 3, "ekiben": "宮廷烤鴨精裝御膳", "ekibenKey": "cq_noodle"},
    {"id": "w_tyo", "name": "東京", "continent": "east_asia", "tier": 1, "lat": 35.68, "lng": 139.75, "role": "太平洋總門戶", "pop": 39.1, "yieldMul": 1.56, "platforms": 8, "hasSiding": true, "lv": 3, "ekiben": "深川飯與江戶前壽司盒", "ekibenKey": "shz_unagi"},
    {"id": "w_osa", "name": "大阪京都", "continent": "east_asia", "tier": 1, "lat": 34.8, "lng": 135.6, "role": "關西古都圈", "pop": 16.5, "yieldMul": 1.46, "platforms": 6, "hasSiding": true, "lv": 2, "ekiben": "宇治抹茶京懷石九宮格", "ekibenKey": "kyo_matcha"},
    {"id": "w_sel", "name": "首爾", "continent": "east_asia", "tier": 1, "lat": 37.56, "lng": 126.97, "role": "韓半島高速港", "pop": 25.6, "yieldMul": 1.48, "platforms": 6, "hasSiding": true, "lv": 3, "ekiben": "首爾石鍋拌飯烤牛盒", "ekibenKey": "fuk_ramen"},
    {"id": "w_km", "name": "昆明南", "continent": "east_asia", "tier": 1, "lat": 25.04, "lng": 102.71, "role": "西南絲路門", "pop": 8.5, "yieldMul": 1.24, "platforms": 4, "hasSiding": false, "lv": 2, "ekiben": "雲南野生菌過橋米線", "ekibenKey": "cq_noodle"},
    {"id": "w_gz", "name": "廣州南", "continent": "east_asia", "tier": 2, "lat": 23.13, "lng": 113.26, "role": "嶺南高鐵心臟", "pop": 18.7, "yieldMul": 1.42, "platforms": 6, "hasSiding": true, "lv": 2, "ekiben": "廣府蝦餃燒賣早茶盒", "ekibenKey": "gz_dimsum"},
    {"id": "w_wh", "name": "武漢", "continent": "east_asia", "tier": 2, "lat": 30.59, "lng": 114.3, "role": "九省通衢十字", "pop": 13.7, "yieldMul": 1.38, "platforms": 6, "hasSiding": true, "lv": 2, "ekiben": "武漢熱乾麵武昌魚盒", "ekibenKey": "cq_noodle"},
    {"id": "w_cq", "name": "重慶北", "continent": "east_asia", "tier": 2, "lat": 29.56, "lng": 106.55, "role": "山城立體樞紐", "pop": 16.9, "yieldMul": 1.32, "platforms": 6, "hasSiding": false, "lv": 2, "ekiben": "山城麻辣小麵紅油盒", "ekibenKey": "cq_noodle"},
    {"id": "w_cd", "name": "成都東", "continent": "east_asia", "tier": 2, "lat": 30.66, "lng": 104.07, "role": "天府熊貓總站", "pop": 21.2, "yieldMul": 1.38, "platforms": 6, "hasSiding": true, "lv": 2, "ekiben": "成都擔擔麵夫妻肺片盒", "ekibenKey": "cq_noodle"},
    {"id": "w_xa", "name": "西安北", "continent": "east_asia", "tier": 2, "lat": 34.26, "lng": 108.94, "role": "古絲路起點站", "pop": 13.0, "yieldMul": 1.4, "platforms": 6, "hasSiding": true, "lv": 2, "ekiben": "長安肉夾饃羊肉泡饃盒", "ekibenKey": "cq_noodle"},
    {"id": "w_tpe", "name": "台北", "continent": "east_asia", "tier": 2, "lat": 25.03, "lng": 121.56, "role": "海峽島嶼樞紐", "pop": 7.0, "yieldMul": 1.44, "platforms": 6, "hasSiding": true, "lv": 2, "ekiben": "台鐵經典滷排骨便當", "ekibenKey": "hk_roast"},
    {"id": "w_fuk", "name": "福岡博多", "continent": "east_asia", "tier": 2, "lat": 33.59, "lng": 130.4, "role": "九州門戶站", "pop": 5.5, "yieldMul": 1.38, "platforms": 4, "hasSiding": true, "lv": 2, "ekiben": "博多豚骨拉麵明太子盒", "ekibenKey": "fuk_ramen"},
    {"id": "w_spk", "name": "札幌", "continent": "east_asia", "tier": 2, "lat": 43.06, "lng": 141.35, "role": "雪國北境終點", "pop": 2.6, "yieldMul": 1.4, "platforms": 4, "hasSiding": false, "lv": 2, "ekiben": "北海道帝王蟹海膽飯", "ekibenKey": "spk_crab"},
    {"id": "w_hrb", "name": "哈爾濱", "continent": "east_asia", "tier": 2, "lat": 45.8, "lng": 126.53, "role": "冰雪高寒樞紐", "pop": 9.8, "yieldMul": 1.3, "platforms": 4, "hasSiding": true, "lv": 2, "ekiben": "哈爾濱紅腸鍋包肉便當", "ekibenKey": "cq_noodle"},
    {"id": "w_sz", "name": "深圳北", "continent": "east_asia", "tier": 3, "lat": 22.61, "lng": 114.03, "role": "科創高鐵港", "pop": 17.6, "yieldMul": 1.48, "platforms": 6, "hasSiding": true, "lv": 2, "ekiben": "光明乳鴿椰子雞飯盒", "ekibenKey": "hk_roast"},
    {"id": "w_st", "name": "潮汕", "continent": "east_asia", "tier": 3, "lat": 23.56, "lng": 116.62, "role": "粵東美食門戶", "pop": 5.5, "yieldMul": 1.34, "platforms": 4, "hasSiding": false, "lv": 1, "ekiben": "手打牛肉丸滷鵝便當", "ekibenKey": "st_beefball"},
    {"id": "w_xm", "name": "廈門北", "continent": "east_asia", "tier": 3, "lat": 24.48, "lng": 118.09, "role": "閩南海灣樞紐", "pop": 5.3, "yieldMul": 1.36, "platforms": 4, "hasSiding": true, "lv": 2, "ekiben": "沙茶麵土筍凍海味盒", "ekibenKey": "gz_dimsum"},
    {"id": "w_fz", "name": "福州", "continent": "east_asia", "tier": 3, "lat": 26.07, "lng": 119.3, "role": "海西中心站", "pop": 8.4, "yieldMul": 1.3, "platforms": 4, "hasSiding": false, "lv": 2, "ekiben": "佛跳牆魚丸風味餐盒", "ekibenKey": "gz_dimsum"},
    {"id": "w_gl", "name": "桂林", "continent": "east_asia", "tier": 3, "lat": 25.27, "lng": 110.29, "role": "喀斯特山水站", "pop": 4.9, "yieldMul": 1.34, "platforms": 4, "hasSiding": false, "lv": 1, "ekiben": "桂林滷菜米粉便當", "ekibenKey": "st_beefball"},
    {"id": "w_cs", "name": "長沙南", "continent": "east_asia", "tier": 3, "lat": 28.23, "lng": 112.94, "role": "湘江十字樞紐", "pop": 10.4, "yieldMul": 1.34, "platforms": 6, "hasSiding": true, "lv": 2, "ekiben": "長沙小炒肉臭豆腐盒", "ekibenKey": "cq_noodle"},
    {"id": "w_hz", "name": "杭州東", "continent": "east_asia", "tier": 3, "lat": 30.27, "lng": 120.15, "role": "西湖江南樞紐", "pop": 12.4, "yieldMul": 1.44, "platforms": 6, "hasSiding": true, "lv": 2, "ekiben": "西湖醋魚東坡肉便當", "ekibenKey": "gz_dimsum"},
    {"id": "w_nj", "name": "南京南", "continent": "east_asia", "tier": 3, "lat": 32.06, "lng": 118.8, "role": "六朝長江總站", "pop": 9.4, "yieldMul": 1.38, "platforms": 6, "hasSiding": true, "lv": 2, "ekiben": "金陵鹽水鴨湯包便當", "ekibenKey": "gz_dimsum"},
    {"id": "w_qd", "name": "青島", "continent": "east_asia", "tier": 3, "lat": 36.07, "lng": 120.38, "role": "黃海啤酒港站", "pop": 10.3, "yieldMul": 1.34, "platforms": 4, "hasSiding": true, "lv": 2, "ekiben": "青島辣炒蛤蜊海鮮盒", "ekibenKey": "spk_crab"},
    {"id": "w_lxa", "name": "拉薩", "continent": "east_asia", "tier": 3, "lat": 29.65, "lng": 91.11, "role": "世界屋脊天路", "pop": 0.9, "yieldMul": 1.5, "platforms": 2, "hasSiding": false, "lv": 1, "ekiben": "青藏犛牛肉酥油茶盒", "ekibenKey": "zur_fondue"},
    {"id": "w_pus", "name": "釜山", "continent": "east_asia", "tier": 3, "lat": 35.18, "lng": 129.07, "role": "韓日海峽大港", "pop": 3.4, "yieldMul": 1.38, "platforms": 4, "hasSiding": true, "lv": 2, "ekiben": "釜山豬肉湯飯魚糕盒", "ekibenKey": "fuk_ramen"},
    {"id": "w_ngo", "name": "名古屋", "continent": "east_asia", "tier": 3, "lat": 35.17, "lng": 136.88, "role": "東海道磁浮樞紐", "pop": 9.5, "yieldMul": 1.44, "platforms": 6, "hasSiding": true, "lv": 2, "ekiben": "名古屋鰻魚三吃便當", "ekibenKey": "shz_unagi"},
    {"id": "w_hij", "name": "廣島", "continent": "east_asia", "tier": 3, "lat": 34.39, "lng": 132.46, "role": "瀨戶內海名城", "pop": 2.8, "yieldMul": 1.34, "platforms": 4, "hasSiding": false, "lv": 2, "ekiben": "宮島星鰻牡蠣便當", "ekibenKey": "shz_unagi"},
    {"id": "w_sdj", "name": "仙台", "continent": "east_asia", "tier": 3, "lat": 38.27, "lng": 140.87, "role": "東北新幹線心臟", "pop": 2.3, "yieldMul": 1.36, "platforms": 4, "hasSiding": true, "lv": 2, "ekiben": "仙台厚切炭烤牛舌盒", "ekibenKey": "spk_crab"},
    {"id": "w_lon", "name": "倫敦", "continent": "europe", "tier": 1, "lat": 51.51, "lng": -0.13, "role": "大西洋總門戶", "pop": 9.6, "yieldMul": 1.56, "platforms": 8, "hasSiding": true, "lv": 3, "ekiben": "英倫皇家三層下午茶盒", "ekibenKey": "lon_tea"},
    {"id": "w_par", "name": "巴黎", "continent": "europe", "tier": 1, "lat": 48.86, "lng": 2.35, "role": "西歐總樞紐", "pop": 11.2, "yieldMul": 1.54, "platforms": 8, "hasSiding": true, "lv": 3, "ekiben": "法式牛角可頌松露鴨盒", "ekibenKey": "par_croissant"},
    {"id": "w_ber", "name": "柏林", "continent": "europe", "tier": 1, "lat": 52.52, "lng": 13.4, "role": "德意志中央站", "pop": 4.6, "yieldMul": 1.46, "platforms": 6, "hasSiding": true, "lv": 3, "ekiben": "柏林咖哩香腸鹼水包", "ekibenKey": "zur_fondue"},
    {"id": "w_vie", "name": "維也納", "continent": "europe", "tier": 1, "lat": 48.21, "lng": 16.37, "role": "中歐音樂十字", "pop": 2.0, "yieldMul": 1.42, "platforms": 6, "hasSiding": true, "lv": 2, "ekiben": "維也納炸牛排薩赫蛋糕", "ekibenKey": "zur_fondue"},
    {"id": "w_rom", "name": "羅馬", "continent": "europe", "tier": 1, "lat": 41.9, "lng": 12.5, "role": "地中海古都", "pop": 4.3, "yieldMul": 1.48, "platforms": 6, "hasSiding": false, "lv": 2, "ekiben": "羅馬松露手工寬麵餐盒", "ekibenKey": "rom_pasta"},
    {"id": "w_mad", "name": "馬德里", "continent": "europe", "tier": 1, "lat": 40.42, "lng": -3.7, "role": "伊比利亞高鐵網", "pop": 6.7, "yieldMul": 1.42, "platforms": 6, "hasSiding": true, "lv": 2, "ekiben": "西班牙海鮮飯火腿盒", "ekibenKey": "rom_pasta"},
    {"id": "w_mos", "name": "莫斯科", "continent": "europe", "tier": 1, "lat": 55.76, "lng": 37.62, "role": "歐亞北部樞紐", "pop": 12.6, "yieldMul": 1.38, "platforms": 6, "hasSiding": true, "lv": 3, "ekiben": "西伯利亞羅宋湯烤餅盒", "ekibenKey": "zur_fondue"},
    {"id": "w_ams", "name": "阿姆斯特丹", "continent": "europe", "tier": 2, "lat": 52.37, "lng": 4.9, "role": "北海運河總站", "pop": 2.4, "yieldMul": 1.46, "platforms": 6, "hasSiding": true, "lv": 2, "ekiben": "荷蘭焦糖煎餅煙燻魚", "ekibenKey": "par_croissant"},
    {"id": "w_zur", "name": "蘇黎世", "continent": "europe", "tier": 2, "lat": 47.37, "lng": 8.54, "role": "阿爾卑斯樞紐", "pop": 1.4, "yieldMul": 1.54, "platforms": 6, "hasSiding": true, "lv": 2, "ekiben": "瑞士芝士火鍋脆餅盒", "ekibenKey": "zur_fondue"},
    {"id": "w_mil", "name": "米蘭", "continent": "europe", "tier": 2, "lat": 45.46, "lng": 9.19, "role": "南歐時尚總站", "pop": 3.1, "yieldMul": 1.46, "platforms": 6, "hasSiding": true, "lv": 2, "ekiben": "米蘭藏紅花燉飯盒", "ekibenKey": "rom_pasta"},
    {"id": "w_muc", "name": "慕尼黑", "continent": "europe", "tier": 2, "lat": 48.14, "lng": 11.58, "role": "巴伐利亞門戶", "pop": 2.6, "yieldMul": 1.44, "platforms": 6, "hasSiding": true, "lv": 2, "ekiben": "巴伐利亞烤豬手白腸盒", "ekibenKey": "zur_fondue"},
    {"id": "w_bcn", "name": "巴塞隆拿", "continent": "europe", "tier": 2, "lat": 41.39, "lng": 2.17, "role": "地中海高第港", "pop": 5.6, "yieldMul": 1.46, "platforms": 6, "hasSiding": true, "lv": 2, "ekiben": "加泰隆尼亞海鮮飯盒", "ekibenKey": "rom_pasta"},
    {"id": "w_prg", "name": "布拉格", "continent": "europe", "tier": 2, "lat": 50.08, "lng": 14.44, "role": "波希米亞百塔城", "pop": 2.2, "yieldMul": 1.38, "platforms": 4, "hasSiding": true, "lv": 2, "ekiben": "捷克烤鴨煙囪捲餐盒", "ekibenKey": "zur_fondue"},
    {"id": "w_waw", "name": "華沙", "continent": "europe", "tier": 2, "lat": 52.23, "lng": 21.01, "role": "東歐平原十字", "pop": 3.1, "yieldMul": 1.34, "platforms": 4, "hasSiding": true, "lv": 2, "ekiben": "波蘭手工餃子酸湯盒", "ekibenKey": "zur_fondue"},
    {"id": "w_sto", "name": "斯德哥爾摩", "continent": "europe", "tier": 2, "lat": 59.33, "lng": 18.07, "role": "北歐群島門戶", "pop": 2.4, "yieldMul": 1.44, "platforms": 4, "hasSiding": false, "lv": 2, "ekiben": "北歐煙燻三文魚肉丸盒", "ekibenKey": "lon_tea"},
    {"id": "w_led", "name": "聖彼得堡", "continent": "europe", "tier": 2, "lat": 59.93, "lng": 30.33, "role": "波羅的海冬宮港", "pop": 5.6, "yieldMul": 1.38, "platforms": 6, "hasSiding": true, "lv": 2, "ekiben": "俄式魚子醬薄餅餐盒", "ekibenKey": "zur_fondue"},
    {"id": "w_edi", "name": "愛丁堡", "continent": "europe", "tier": 3, "lat": 55.95, "lng": -3.19, "role": "蘇格蘭古堡站", "pop": 1.4, "yieldMul": 1.4, "platforms": 4, "hasSiding": false, "lv": 2, "ekiben": "蘇格蘭煙燻鮭魚酥餅", "ekibenKey": "lon_tea"},
    {"id": "w_bru", "name": "布魯塞爾", "continent": "europe", "tier": 3, "lat": 50.85, "lng": 4.35, "role": "歐盟高速十字", "pop": 2.1, "yieldMul": 1.44, "platforms": 6, "hasSiding": true, "lv": 2, "ekiben": "比利時青口窩夫朱古力", "ekibenKey": "par_croissant"},
    {"id": "w_fra", "name": "法蘭克福", "continent": "europe", "tier": 3, "lat": 50.11, "lng": 8.68, "role": "萊茵金融總站", "pop": 2.3, "yieldMul": 1.48, "platforms": 6, "hasSiding": true, "lv": 2, "ekiben": "法蘭克福香腸蘋果酒盒", "ekibenKey": "zur_fondue"},
    {"id": "w_lys", "name": "里昂", "continent": "europe", "tier": 3, "lat": 45.76, "lng": 4.84, "role": "法國美食高鐵站", "pop": 2.3, "yieldMul": 1.4, "platforms": 4, "hasSiding": true, "lv": 2, "ekiben": "里昂紅酒燉雞肉派盒", "ekibenKey": "par_croissant"},
    {"id": "w_mrs", "name": "馬賽", "continent": "europe", "tier": 3, "lat": 43.3, "lng": 5.37, "role": "蔚藍海岸大港", "pop": 1.9, "yieldMul": 1.38, "platforms": 4, "hasSiding": false, "lv": 2, "ekiben": "普羅旺斯馬賽魚湯盒", "ekibenKey": "par_croissant"},
    {"id": "w_vce", "name": "威尼斯", "continent": "europe", "tier": 3, "lat": 45.44, "lng": 12.32, "role": "潟湖水上總站", "pop": 0.8, "yieldMul": 1.52, "platforms": 4, "hasSiding": false, "lv": 2, "ekiben": "威尼斯墨魚麵提拉米蘇", "ekibenKey": "rom_pasta"},
    {"id": "w_lis", "name": "里斯本", "continent": "europe", "tier": 3, "lat": 38.72, "lng": -9.14, "role": "大西洋西端門戶", "pop": 2.9, "yieldMul": 1.4, "platforms": 4, "hasSiding": false, "lv": 2, "ekiben": "葡式蛋撻烤沙丁魚盒", "ekibenKey": "rom_pasta"},
    {"id": "w_bud", "name": "布達佩斯", "continent": "europe", "tier": 3, "lat": 47.5, "lng": 19.04, "role": "多瑙河雙子城", "pop": 3.0, "yieldMul": 1.36, "platforms": 4, "hasSiding": true, "lv": 2, "ekiben": "匈牙利燉牛肉湯餐盒", "ekibenKey": "zur_fondue"},
    {"id": "w_ist", "name": "伊斯坦堡", "continent": "silk_mideast", "tier": 1, "lat": 41.01, "lng": 28.98, "role": "歐亞總門戶", "pop": 15.8, "yieldMul": 1.52, "platforms": 8, "hasSiding": true, "lv": 3, "ekiben": "奧斯曼炭烤羊排蜜餅盒", "ekibenKey": "rom_pasta"},
    {"id": "w_dxb", "name": "杜拜", "continent": "silk_mideast", "tier": 1, "lat": 25.2, "lng": 55.27, "role": "波斯灣未來港", "pop": 3.6, "yieldMul": 1.58, "platforms": 6, "hasSiding": true, "lv": 3, "ekiben": "金箔椰棗海灣珍饈盒", "ekibenKey": "lon_tea"},
    {"id": "w_thr", "name": "德黑蘭", "continent": "silk_mideast", "tier": 1, "lat": 35.69, "lng": 51.39, "role": "波斯高原關口", "pop": 9.2, "yieldMul": 1.28, "platforms": 4, "hasSiding": false, "lv": 2, "ekiben": "波斯藏紅花烤肉飯", "ekibenKey": "zur_fondue"},
    {"id": "w_skd", "name": "撒馬爾罕", "continent": "silk_mideast", "tier": 1, "lat": 39.65, "lng": 66.96, "role": "青金石絲路", "pop": 3.0, "yieldMul": 1.46, "platforms": 4, "hasSiding": true, "lv": 2, "ekiben": "絲路手抓羊肉抓飯餐盒", "ekibenKey": "cq_noodle"},
    {"id": "w_pet", "name": "佩特拉", "continent": "silk_mideast", "tier": 1, "lat": 30.33, "lng": 35.44, "role": "玫瑰峽谷奇蹟", "pop": 1.4, "yieldMul": 1.5, "platforms": 2, "hasSiding": false, "lv": 1, "ekiben": "約旦沙漠炙烤羊肉飯盒", "ekibenKey": "rom_pasta"},
    {"id": "w_ath", "name": "雅典", "continent": "silk_mideast", "tier": 2, "lat": 37.98, "lng": 23.73, "role": "愛琴海衛城港", "pop": 3.8, "yieldMul": 1.44, "platforms": 4, "hasSiding": true, "lv": 2, "ekiben": "希臘烤肉捲橄欖沙拉盒", "ekibenKey": "rom_pasta"},
    {"id": "w_ank", "name": "安卡拉", "continent": "silk_mideast", "tier": 2, "lat": 39.93, "lng": 32.86, "role": "安納托利亞高鐵", "pop": 5.7, "yieldMul": 1.34, "platforms": 4, "hasSiding": true, "lv": 2, "ekiben": "土耳其旋轉烤肉餅盒", "ekibenKey": "rom_pasta"},
    {"id": "w_bgw", "name": "巴格達", "continent": "silk_mideast", "tier": 2, "lat": 33.31, "lng": 44.36, "role": "兩河文明樞紐", "pop": 7.7, "yieldMul": 1.3, "platforms": 4, "hasSiding": false, "lv": 2, "ekiben": "底格里斯炭烤河魚飯", "ekibenKey": "rom_pasta"},
    {"id": "w_ruh", "name": "利雅德", "continent": "silk_mideast", "tier": 2, "lat": 24.71, "lng": 46.67, "role": "阿拉伯半島高鐵", "pop": 7.6, "yieldMul": 1.48, "platforms": 6, "hasSiding": true, "lv": 2, "ekiben": "沙漠香料烤羊卡布薩", "ekibenKey": "lon_tea"},
    {"id": "w_ala", "name": "阿拉木圖", "continent": "silk_mideast", "tier": 2, "lat": 43.24, "lng": 76.89, "role": "天山北麓門戶", "pop": 2.2, "yieldMul": 1.34, "platforms": 4, "hasSiding": true, "lv": 2, "ekiben": "哈薩克手抓馬肉麵盒", "ekibenKey": "cq_noodle"},
    {"id": "w_urc", "name": "烏魯木齊", "continent": "silk_mideast", "tier": 2, "lat": 43.83, "lng": 87.62, "role": "亞歐大陸之心", "pop": 4.1, "yieldMul": 1.36, "platforms": 6, "hasSiding": true, "lv": 2, "ekiben": "新疆大盤雞烤羊肉串盒", "ekibenKey": "cq_noodle"},
    {"id": "w_ksh", "name": "喀什", "continent": "silk_mideast", "tier": 2, "lat": 39.47, "lng": 75.99, "role": "帕米爾絲路古城", "pop": 2.1, "yieldMul": 1.32, "platforms": 4, "hasSiding": false, "lv": 1, "ekiben": "喀什缸子肉烤包子盒", "ekibenKey": "cq_noodle"},
    {"id": "w_izm", "name": "伊茲密爾", "continent": "silk_mideast", "tier": 3, "lat": 38.42, "lng": 27.14, "role": "愛琴海明珠港", "pop": 4.4, "yieldMul": 1.36, "platforms": 4, "hasSiding": false, "lv": 2, "ekiben": "愛琴海無花果烤魚盒", "ekibenKey": "rom_pasta"},
    {"id": "w_doh", "name": "多哈", "continent": "silk_mideast", "tier": 3, "lat": 25.29, "lng": 51.53, "role": "海灣珍珠樞紐", "pop": 2.4, "yieldMul": 1.52, "platforms": 4, "hasSiding": true, "lv": 2, "ekiben": "卡達香料海鮮飯餐盒", "ekibenKey": "lon_tea"},
    {"id": "w_jed", "name": "吉達", "continent": "silk_mideast", "tier": 3, "lat": 21.49, "lng": 39.19, "role": "紅海朝聖高鐵港", "pop": 4.7, "yieldMul": 1.42, "platforms": 6, "hasSiding": true, "lv": 2, "ekiben": "紅海炭烤香料魚飯盒", "ekibenKey": "lon_tea"},
    {"id": "w_isf", "name": "伊斯法罕", "continent": "silk_mideast", "tier": 3, "lat": 32.65, "lng": 51.67, "role": "波斯半天下古城", "pop": 2.2, "yieldMul": 1.38, "platforms": 4, "hasSiding": false, "lv": 1, "ekiben": "波斯石榴核桃燉雞盒", "ekibenKey": "zur_fondue"},
    {"id": "w_tas", "name": "塔什干", "continent": "silk_mideast", "tier": 3, "lat": 41.3, "lng": 69.24, "role": "中亞綠洲首都", "pop": 3.0, "yieldMul": 1.36, "platforms": 4, "hasSiding": true, "lv": 2, "ekiben": "烏茲別克婚宴抓飯盒", "ekibenKey": "cq_noodle"},
    {"id": "w_bhk", "name": "布哈拉", "continent": "silk_mideast", "tier": 3, "lat": 39.77, "lng": 64.43, "role": "絲路宣禮塔古城", "pop": 1.2, "yieldMul": 1.4, "platforms": 2, "hasSiding": false, "lv": 1, "ekiben": "布哈拉香料烤肉餅盒", "ekibenKey": "cq_noodle"},
    {"id": "w_del", "name": "新德里", "continent": "south_se_asia", "tier": 1, "lat": 28.61, "lng": 77.21, "role": "南亞總樞紐", "pop": 32.0, "yieldMul": 1.44, "platforms": 8, "hasSiding": true, "lv": 3, "ekiben": "德里奶油咖哩烤餅御膳", "ekibenKey": "cq_noodle"},
    {"id": "w_bom", "name": "孟買", "continent": "south_se_asia", "tier": 1, "lat": 19.08, "lng": 72.88, "role": "印度洋金融港", "pop": 21.3, "yieldMul": 1.48, "platforms": 6, "hasSiding": true, "lv": 3, "ekiben": "孟買海港咖哩海鮮飯盒", "ekibenKey": "gz_dimsum"},
    {"id": "w_sin", "name": "新加坡", "continent": "south_se_asia", "tier": 1, "lat": 1.35, "lng": 103.82, "role": "赤道航空鐵路港", "pop": 5.9, "yieldMul": 1.58, "platforms": 6, "hasSiding": true, "lv": 3, "ekiben": "海南雞飯黑胡椒蟹餐盒", "ekibenKey": "hk_roast"},
    {"id": "w_bkk", "name": "曼谷", "continent": "south_se_asia", "tier": 1, "lat": 13.75, "lng": 100.5, "role": "湄南河十字樞紐", "pop": 11.0, "yieldMul": 1.44, "platforms": 6, "hasSiding": true, "lv": 3, "ekiben": "冬蔭功大蝦芒果糯米盒", "ekibenKey": "kyo_matcha"},
    {"id": "w_jkt", "name": "雅加達", "continent": "south_se_asia", "tier": 1, "lat": -6.21, "lng": 106.85, "role": "爪哇高鐵門戶", "pop": 11.2, "yieldMul": 1.42, "platforms": 6, "hasSiding": true, "lv": 3, "ekiben": "印尼巴東牛肉沙嗲飯", "ekibenKey": "hk_roast"},
    {"id": "w_rep", "name": "吳哥暹粒", "continent": "south_se_asia", "tier": 2, "lat": 13.36, "lng": 103.86, "role": "高棉蓮花古蹟", "pop": 2.2, "yieldMul": 1.48, "platforms": 4, "hasSiding": false, "lv": 1, "ekiben": "高棉阿莫克椰香魚飯盒", "ekibenKey": "kyo_matcha"},
    {"id": "w_sgn", "name": "胡志明市", "continent": "south_se_asia", "tier": 2, "lat": 10.82, "lng": 106.63, "role": "湄公河三角洲港", "pop": 9.3, "yieldMul": 1.38, "platforms": 6, "hasSiding": true, "lv": 2, "ekiben": "西貢牛肉河粉法包盒", "ekibenKey": "fuk_ramen"},
    {"id": "w_han", "name": "河內", "continent": "south_se_asia", "tier": 2, "lat": 21.03, "lng": 105.85, "role": "紅河千年古都", "pop": 8.4, "yieldMul": 1.36, "platforms": 4, "hasSiding": true, "lv": 2, "ekiben": "河內烤肉米線滴漏咖啡", "ekibenKey": "fuk_ramen"},
    {"id": "w_kul", "name": "吉隆坡", "continent": "south_se_asia", "tier": 2, "lat": 3.14, "lng": 101.69, "role": "雙峰塔中央站", "pop": 8.6, "yieldMul": 1.42, "platforms": 6, "hasSiding": true, "lv": 2, "ekiben": "椰漿飯肉骨茶精裝盒", "ekibenKey": "gz_dimsum"},
    {"id": "w_mnl", "name": "馬尼拉", "continent": "south_se_asia", "tier": 2, "lat": 14.6, "lng": 120.98, "role": "南海群島大港", "pop": 14.7, "yieldMul": 1.38, "platforms": 6, "hasSiding": true, "lv": 2, "ekiben": "菲式烤乳豬酸湯飯盒", "ekibenKey": "hk_roast"},
    {"id": "w_ccu", "name": "加爾各答", "continent": "south_se_asia", "tier": 2, "lat": 22.57, "lng": 88.36, "role": "孟加拉灣古站", "pop": 15.1, "yieldMul": 1.34, "platforms": 6, "hasSiding": false, "lv": 2, "ekiben": "孟加拉香料魚飯盒", "ekibenKey": "cq_noodle"},
    {"id": "w_blr", "name": "班加羅爾", "continent": "south_se_asia", "tier": 2, "lat": 12.97, "lng": 77.59, "role": "南亞矽谷樞紐", "pop": 13.6, "yieldMul": 1.46, "platforms": 6, "hasSiding": true, "lv": 2, "ekiben": "南印薄餅濾泡咖啡盒", "ekibenKey": "cq_noodle"},
    {"id": "w_lhe", "name": "拉合爾", "continent": "south_se_asia", "tier": 2, "lat": 31.52, "lng": 74.36, "role": "旁遮普花園古城", "pop": 13.5, "yieldMul": 1.32, "platforms": 6, "hasSiding": false, "lv": 2, "ekiben": "旁遮普炭烤羊肉饢盒", "ekibenKey": "cq_noodle"},
    {"id": "w_dac", "name": "達卡", "continent": "south_se_asia", "tier": 3, "lat": 23.81, "lng": 90.41, "role": "恒河三角洲大站", "pop": 23.2, "yieldMul": 1.3, "platforms": 6, "hasSiding": false, "lv": 2, "ekiben": "達卡香料羊肉飯餐盒", "ekibenKey": "cq_noodle"},
    {"id": "w_maa", "name": "清奈", "continent": "south_se_asia", "tier": 3, "lat": 13.08, "lng": 80.27, "role": "孟加拉灣海港", "pop": 11.5, "yieldMul": 1.36, "platforms": 4, "hasSiding": true, "lv": 2, "ekiben": "清奈椰香咖哩蟹餐盒", "ekibenKey": "gz_dimsum"},
    {"id": "w_jai", "name": "齋浦爾", "continent": "south_se_asia", "tier": 3, "lat": 26.91, "lng": 75.79, "role": "粉紅之城觀光站", "pop": 4.2, "yieldMul": 1.44, "platforms": 4, "hasSiding": false, "lv": 1, "ekiben": "拉賈斯坦皇室拼盤盒", "ekibenKey": "cq_noodle"},
    {"id": "w_cmb", "name": "科倫坡", "continent": "south_se_asia", "tier": 3, "lat": 6.93, "lng": 79.86, "role": "錫蘭紅茶海港", "pop": 2.3, "yieldMul": 1.42, "platforms": 4, "hasSiding": false, "lv": 2, "ekiben": "錫蘭紅茶咖哩蟹餐盒", "ekibenKey": "lon_tea"},
    {"id": "w_cnx", "name": "清邁", "continent": "south_se_asia", "tier": 3, "lat": 18.79, "lng": 98.98, "role": "泰北蘭納山城", "pop": 1.2, "yieldMul": 1.4, "platforms": 2, "hasSiding": false, "lv": 1, "ekiben": "泰北金麵芒果糯米盒", "ekibenKey": "kyo_matcha"},
    {"id": "w_cai", "name": "開羅", "continent": "africa", "tier": 1, "lat": 30.04, "lng": 31.24, "role": "尼羅河太陽站", "pop": 21.3, "yieldMul": 1.44, "platforms": 6, "hasSiding": true, "lv": 3, "ekiben": "尼羅河藏紅花烤餅餐盒", "ekibenKey": "rom_pasta"},
    {"id": "w_nbo", "name": "奈洛比", "continent": "africa", "tier": 1, "lat": -1.29, "lng": 36.82, "role": "東非高原門戶", "pop": 5.3, "yieldMul": 1.36, "platforms": 4, "hasSiding": true, "lv": 2, "ekiben": "肯亞炭烤牛排咖啡餐盒", "ekibenKey": "lon_tea"},
    {"id": "w_cpt", "name": "開普敦", "continent": "africa", "tier": 1, "lat": -33.92, "lng": 18.42, "role": "好望角終點站", "pop": 4.8, "yieldMul": 1.46, "platforms": 4, "hasSiding": false, "lv": 2, "ekiben": "南非海角烤肉果乾餐盒", "ekibenKey": "hk_roast"},
    {"id": "w_los", "name": "拉各斯", "continent": "africa", "tier": 1, "lat": 6.52, "lng": 3.38, "role": "西非幾內亞灣港", "pop": 15.9, "yieldMul": 1.4, "platforms": 6, "hasSiding": true, "lv": 3, "ekiben": "西非喬洛夫香料飯盒", "ekibenKey": "hk_roast"},
    {"id": "w_cas", "name": "卡薩布蘭卡", "continent": "africa", "tier": 2, "lat": 33.57, "lng": -7.59, "role": "北非高鐵門戶", "pop": 3.9, "yieldMul": 1.42, "platforms": 4, "hasSiding": true, "lv": 2, "ekiben": "摩洛哥塔吉鍋燉羊盒", "ekibenKey": "rom_pasta"},
    {"id": "w_tom", "name": "廷巴克圖", "continent": "africa", "tier": 2, "lat": 16.77, "lng": -3.0, "role": "撒哈拉泥磚站", "pop": 1.2, "yieldMul": 1.42, "platforms": 2, "hasSiding": false, "lv": 1, "ekiben": "西非撒哈拉香料烤雞飯", "ekibenKey": "rom_pasta"},
    {"id": "w_add", "name": "阿迪斯阿貝巴", "continent": "africa", "tier": 2, "lat": 9.03, "lng": 38.74, "role": "東非高原首都", "pop": 5.4, "yieldMul": 1.36, "platforms": 4, "hasSiding": true, "lv": 2, "ekiben": "衣索比亞咖啡香料燉肉", "ekibenKey": "lon_tea"},
    {"id": "w_jnb", "name": "約翰尼斯堡", "continent": "africa", "tier": 2, "lat": -26.2, "lng": 28.05, "role": "南部非洲金融站", "pop": 6.2, "yieldMul": 1.44, "platforms": 6, "hasSiding": true, "lv": 2, "ekiben": "高原炭烤肉乾玉米盒", "ekibenKey": "lon_tea"},
    {"id": "w_dkr", "name": "達喀爾", "continent": "africa", "tier": 2, "lat": 14.72, "lng": -17.47, "role": "西非大西洋角", "pop": 3.9, "yieldMul": 1.36, "platforms": 4, "hasSiding": false, "lv": 2, "ekiben": "塞內加爾香料魚飯盒", "ekibenKey": "rom_pasta"},
    {"id": "w_aly", "name": "亞歷山大", "continent": "africa", "tier": 3, "lat": 31.2, "lng": 29.92, "role": "地中海燈塔港", "pop": 5.5, "yieldMul": 1.38, "platforms": 4, "hasSiding": true, "lv": 2, "ekiben": "地中海烤海鮮鷹嘴豆盒", "ekibenKey": "rom_pasta"},
    {"id": "w_tun", "name": "突尼斯", "continent": "africa", "tier": 3, "lat": 36.81, "lng": 10.18, "role": "迦太基海灣站", "pop": 2.7, "yieldMul": 1.38, "platforms": 4, "hasSiding": false, "lv": 2, "ekiben": "突尼斯北非小米燉羊盒", "ekibenKey": "rom_pasta"},
    {"id": "w_alg", "name": "阿爾及爾", "continent": "africa", "tier": 3, "lat": 36.75, "lng": 3.06, "role": "地中海白城港", "pop": 4.5, "yieldMul": 1.34, "platforms": 4, "hasSiding": false, "lv": 2, "ekiben": "北非香料烤肉薄餅盒", "ekibenKey": "rom_pasta"},
    {"id": "w_mba", "name": "蒙巴薩", "continent": "africa", "tier": 3, "lat": -4.04, "lng": 39.67, "role": "印度洋標軌終點", "pop": 1.5, "yieldMul": 1.36, "platforms": 4, "hasSiding": false, "lv": 2, "ekiben": "東非椰香海鮮烤飯盒", "ekibenKey": "lon_tea"},
    {"id": "w_fih", "name": "金沙薩", "continent": "africa", "tier": 3, "lat": -4.44, "lng": 15.27, "role": "剛果河盆地樞紐", "pop": 16.3, "yieldMul": 1.3, "platforms": 4, "hasSiding": false, "lv": 2, "ekiben": "中非芭蕉烤魚風味盒", "ekibenKey": "hk_roast"},
    {"id": "w_nyc", "name": "紐約大中央", "continent": "americas_oceania", "tier": 1, "lat": 40.71, "lng": -74.01, "role": "美洲金融總站", "pop": 19.6, "yieldMul": 1.6, "platforms": 8, "hasSiding": true, "lv": 3, "ekiben": "曼哈頓煙燻牛肉貝果盒", "ekibenKey": "par_croissant"},
    {"id": "w_lax", "name": "洛杉磯", "continent": "americas_oceania", "tier": 1, "lat": 34.05, "lng": -118.24, "role": "西岸太平洋門戶", "pop": 13.2, "yieldMul": 1.52, "platforms": 6, "hasSiding": true, "lv": 3, "ekiben": "加州酪梨鮭魚碗餐盒", "ekibenKey": "spk_crab"},
    {"id": "w_mex", "name": "墨西哥城", "continent": "americas_oceania", "tier": 1, "lat": 19.43, "lng": -99.13, "role": "瑪雅高原門戶", "pop": 22.1, "yieldMul": 1.4, "platforms": 6, "hasSiding": true, "lv": 3, "ekiben": "墨城炭烤塔可酪梨餐盒", "ekibenKey": "cq_noodle"},
    {"id": "w_sao", "name": "聖保羅", "continent": "americas_oceania", "tier": 1, "lat": -23.55, "lng": -46.63, "role": "南美總樞紐", "pop": 22.4, "yieldMul": 1.44, "platforms": 6, "hasSiding": true, "lv": 3, "ekiben": "巴西窯烤牛排黑豆飯盒", "ekibenKey": "hk_roast"},
    {"id": "w_syd", "name": "雪梨白帆港", "continent": "americas_oceania", "tier": 1, "lat": -33.87, "lng": 151.21, "role": "南半球總門戶", "pop": 5.4, "yieldMul": 1.56, "platforms": 6, "hasSiding": true, "lv": 3, "ekiben": "雪梨生蠔和牛海景便當", "ekibenKey": "spk_crab"},
    {"id": "w_chi", "name": "芝加哥", "continent": "americas_oceania", "tier": 2, "lat": 41.88, "lng": -87.63, "role": "五大湖鐵路十字", "pop": 9.5, "yieldMul": 1.46, "platforms": 6, "hasSiding": true, "lv": 2, "ekiben": "芝加哥厚批薩牛排盒", "ekibenKey": "par_croissant"},
    {"id": "w_yyz", "name": "多倫多", "continent": "americas_oceania", "tier": 2, "lat": 43.65, "lng": -79.38, "role": "北美北境樞紐", "pop": 6.4, "yieldMul": 1.44, "platforms": 6, "hasSiding": true, "lv": 2, "ekiben": "楓糖煙燻肉薯條盒", "ekibenKey": "lon_tea"},
    {"id": "w_sfo", "name": "三藩市", "continent": "americas_oceania", "tier": 2, "lat": 37.77, "lng": -122.42, "role": "金門灣矽谷港", "pop": 4.7, "yieldMul": 1.54, "platforms": 6, "hasSiding": true, "lv": 2, "ekiben": "酸種麵包蛤蜊濃湯盒", "ekibenKey": "spk_crab"},
    {"id": "w_yvr", "name": "溫哥華", "continent": "americas_oceania", "tier": 2, "lat": 49.28, "lng": -123.12, "role": "洛磯山太平洋港", "pop": 2.6, "yieldMul": 1.46, "platforms": 4, "hasSiding": true, "lv": 2, "ekiben": "加拿大野生鮭魚餐盒", "ekibenKey": "spk_crab"},
    {"id": "w_cus", "name": "馬丘比丘", "continent": "americas_oceania", "tier": 2, "lat": -13.16, "lng": -72.55, "role": "安第斯雲端站", "pop": 1.0, "yieldMul": 1.56, "platforms": 2, "hasSiding": false, "lv": 1, "ekiben": "安第斯藜麥風味便當", "ekibenKey": "zur_fondue"},
    {"id": "w_bog", "name": "波哥大", "continent": "americas_oceania", "tier": 2, "lat": 4.71, "lng": -74.07, "role": "安第斯高原門戶", "pop": 11.5, "yieldMul": 1.36, "platforms": 4, "hasSiding": false, "lv": 2, "ekiben": "哥倫比亞咖啡烤肉盒", "ekibenKey": "lon_tea"},
    {"id": "w_bue", "name": "布宜諾斯艾利斯", "continent": "americas_oceania", "tier": 2, "lat": -34.6, "lng": -58.38, "role": "拉普拉塔大港", "pop": 15.4, "yieldMul": 1.42, "platforms": 6, "hasSiding": false, "lv": 2, "ekiben": "阿根廷炭烤安格斯牛盒", "ekibenKey": "hk_roast"},
    {"id": "w_mel", "name": "墨爾本", "continent": "americas_oceania", "tier": 2, "lat": -37.81, "lng": 144.96, "role": "南澳文化總站", "pop": 5.1, "yieldMul": 1.48, "platforms": 6, "hasSiding": true, "lv": 2, "ekiben": "墨爾本精品澳白早午餐", "ekibenKey": "lon_tea"},
    {"id": "w_akl", "name": "奧克蘭", "continent": "americas_oceania", "tier": 2, "lat": -36.85, "lng": 174.76, "role": "千帆之都終點", "pop": 1.7, "yieldMul": 1.46, "platforms": 4, "hasSiding": false, "lv": 2, "ekiben": "紐西蘭青口羊排餐盒", "ekibenKey": "spk_crab"},
    {"id": "w_was", "name": "華盛頓", "continent": "americas_oceania", "tier": 3, "lat": 38.9, "lng": -77.04, "role": "東北走廊首都站", "pop": 6.3, "yieldMul": 1.48, "platforms": 6, "hasSiding": true, "lv": 2, "ekiben": "馬里蘭蟹餅牛排餐盒", "ekibenKey": "par_croissant"},
    {"id": "w_mia", "name": "邁阿密", "continent": "americas_oceania", "tier": 3, "lat": 25.76, "lng": -80.19, "role": "加勒比陽光高鐵", "pop": 6.2, "yieldMul": 1.44, "platforms": 4, "hasSiding": true, "lv": 2, "ekiben": "古巴三文治青檸派盒", "ekibenKey": "par_croissant"},
    {"id": "w_hou", "name": "休士頓", "continent": "americas_oceania", "tier": 3, "lat": 29.76, "lng": -95.37, "role": "墨西哥灣航太城", "pop": 7.3, "yieldMul": 1.42, "platforms": 4, "hasSiding": true, "lv": 2, "ekiben": "德州慢燻牛胸肉餐盒", "ekibenKey": "hk_roast"},
    {"id": "w_lim", "name": "利馬", "continent": "americas_oceania", "tier": 3, "lat": -12.05, "lng": -77.04, "role": "秘魯太平洋大港", "pop": 11.2, "yieldMul": 1.38, "platforms": 4, "hasSiding": true, "lv": 2, "ekiben": "秘魯檸檬醃魚海鮮盒", "ekibenKey": "spk_crab"},
    {"id": "w_scl", "name": "聖地牙哥", "continent": "americas_oceania", "tier": 3, "lat": -33.45, "lng": -70.67, "role": "安第斯紅酒名城", "pop": 6.9, "yieldMul": 1.4, "platforms": 4, "hasSiding": true, "lv": 2, "ekiben": "智利海鮮餡餅紅酒盒", "ekibenKey": "rom_pasta"},
    {"id": "w_bne", "name": "布里斯本", "continent": "americas_oceania", "tier": 3, "lat": -27.47, "lng": 153.03, "role": "黃金海岸陽光港", "pop": 2.6, "yieldMul": 1.42, "platforms": 4, "hasSiding": true, "lv": 2, "ekiben": "昆士蘭炭烤虎蝦餐盒", "ekibenKey": "spk_crab"}
  ];

  const GLOBAL_CONFIG = {
    id: 'world',
    name: '單一無縫全球鐵道帝國（124城）',
    shortName: '🌍 全球',
    focusLabel: '起始洲',
    projCenter: [28.0, 22.0],
    projScaleMul: 0.42,
    focusCenter: [120.0, 30.5],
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
      'w_lon-w_nyc', 'w_lon-w_par', 'w_lon-w_ams', 'w_lon-w_bru',
      'w_sha-w_osa', 'w_hk-w_osa', 'w_hk-w_tpe', 'w_xm-w_tpe', 'w_fz-w_tpe', 'w_sha-w_tpe',
      'w_fuk-w_pus', 'w_fuk-w_sel', 'w_fuk-w_sha', 'w_tpe-w_mnl', 'w_hk-w_mnl',
      'w_sin-w_jkt', 'w_jkt-w_syd', 'w_sin-w_syd', 'w_syd-w_akl', 'w_mel-w_akl',
      'w_bom-w_nbo', 'w_maa-w_cmb', 'w_cai-w_pet', 'w_mad-w_cas', 'w_lis-w_cas', 'w_rom-w_tun', 'w_mrs-w_alg'
    ],
    labelOffsets: {
      w_hk: { dx: 0, dy: 12 }, w_gz: { dx: -16, dy: -12 }, w_sz: { dx: 16, dy: 0 },
      w_sha: { dx: 18, dy: -4 }, w_bjs: { dx: 0, dy: -16 }, w_tyo: { dx: 18, dy: -8 },
      w_osa: { dx: -14, dy: 12 }, w_par: { dx: -14, dy: -14 }, w_lon: { dx: -18, dy: -10 },
      w_vie: { dx: 0, dy: -14 }, w_ist: { dx: 8, dy: -14 }, w_sin: { dx: -14, dy: 10 }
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
    hintHtml: '單一無縫 124 城世界地圖！放大可自動展開 <span class="text-sky-400 font-semibold">區域與風景次級站 (LOD)</span>，並可透過頂部 <span class="text-amber-300 font-semibold">🌍 洲際導航選單</span> 解鎖六大洲！',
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
          🌍 進入單一無縫世界地圖（124城）
        </button>
        <button id="btn-splash-resume" class="hidden px-3.5 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs sm:text-sm shadow-lg transition cursor-pointer">
          📂 繼續上次存檔
        </button>
      `;
      sb.parentElement.insertBefore(wrap, sb.parentElement.firstChild);

      try {
        const hasSave = localStorage.getItem('eurasian_rail_v6_save') || localStorage.getItem('eurasian_rail_v15_slot_auto') || localStorage.getItem('eurasian_rail_v15_slot_1');
        if (hasSave) document.getElementById('btn-splash-resume').classList.remove('hidden');
      } catch (e) {}

      document.getElementById('btn-splash-resume').addEventListener('click', function () {
        const sp = document.getElementById('v7-cover-splash');
        if (sp) { sp.style.opacity = '0'; setTimeout(() => sp.classList.add('hidden'), 260); }
        if (window.openV15SaveModal) window.openV15SaveModal();
        else {
          const lb = document.getElementById('btn-load-game');
          if (lb) lb.click();
        }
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
