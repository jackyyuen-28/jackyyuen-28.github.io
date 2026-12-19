// Complete 66-building gameplay rules & stat table for 歐亞鐵道調度局 V6
window.RAIL_BUILDINGS_DATA = [
  {
    "id": "tod_lv4_arcology",
    "name": "TOD Lv.4 垂直生態鐵道穹頂城",
    "category": "futuristic",
    "tier": 4,
    "costM": 240,
    "upkeepM": 8,
    "regionBonus": "all",
    "unlock": {
      "todLevel": 3,
      "year": 2032
    },
    "effects": {
      "monthlyRent": 26,
      "paxGrowthPct": 22,
      "energySavePct": 12,
      "prestige": 35
    },
    "flavor": "巨型玻璃生態穹頂內自成垂直森林新城，客流與地產租金雙爆發。",
    "path": "assets/buildings/tod_lv4_arcology.webp"
  },
  {
    "id": "tod_lv5_orbital",
    "name": "TOD Lv.5 真空超迴路與空鐵樞紐",
    "category": "futuristic",
    "tier": 5,
    "costM": 420,
    "upkeepM": 14,
    "regionBonus": "all",
    "unlock": {
      "todLevel": 4,
      "year": 2040
    },
    "effects": {
      "monthlyRent": 45,
      "paxGrowthPct": 35,
      "ticketPremiumPct": 18,
      "prestige": 60
    },
    "flavor": "結合真空管道與 eVTOL 空鐵接駁的終極大都會地標。",
    "path": "assets/buildings/tod_lv5_orbital.webp"
  },
  {
    "id": "sta_maglev_terminal",
    "name": "超導磁浮極速終點站",
    "category": "futuristic",
    "tier": 4,
    "costM": 280,
    "upkeepM": 10,
    "regionBonus": "all",
    "unlock": {
      "hasMaglev": true
    },
    "effects": {
      "speedBonusPct": 12,
      "ticketPremiumPct": 15,
      "paxGrowthPct": 18,
      "prestige": 40
    },
    "flavor": "流線鈦翼屋頂專為 600 km/h 超導磁浮編組設計，大幅縮短折返時間。",
    "path": "assets/buildings/sta_maglev_terminal.webp"
  },
  {
    "id": "fut_floating_sea_hub",
    "name": "海上浮動磁浮生態站",
    "category": "futuristic",
    "tier": 4,
    "costM": 310,
    "upkeepM": 11,
    "regionBonus": "all",
    "unlock": {
      "year": 2035
    },
    "effects": {
      "monthlyRent": 28,
      "paxGrowthPct": 20,
      "energySavePct": 15,
      "prestige": 45
    },
    "flavor": "漂浮於碧海之上的環形磁浮人工島，波浪發電自給自足。",
    "path": "assets/buildings/fut_floating_sea_hub.webp"
  },
  {
    "id": "fut_stratosphere_spire",
    "name": "平流層軌道電梯轉乘塔",
    "category": "futuristic",
    "tier": 5,
    "costM": 520,
    "upkeepM": 18,
    "regionBonus": "all",
    "unlock": {
      "year": 2045,
      "prestige": 200
    },
    "effects": {
      "monthlyRent": 55,
      "ticketPremiumPct": 25,
      "paxGrowthPct": 30,
      "prestige": 80
    },
    "flavor": "直插雲霄的軌道電梯轉乘塔，吸引全球頂尖商務與航太客群。",
    "path": "assets/buildings/fut_stratosphere_spire.webp"
  },
  {
    "id": "fut_underground_cavern",
    "name": "地底深層霓虹巨穴總站",
    "category": "futuristic",
    "tier": 4,
    "costM": 260,
    "upkeepM": 9,
    "regionBonus": "all",
    "unlock": {
      "year": 2033
    },
    "effects": {
      "weatherResiliencePct": 40,
      "paxGrowthPct": 16,
      "monthlyRent": 20,
      "prestige": 38
    },
    "flavor": "深埋岩層之下的多層立體洞穴總站，完全無視颱風暴雪干擾。",
    "path": "assets/buildings/fut_underground_cavern.webp"
  },
  {
    "id": "fut_hyperloop_ring",
    "name": "雙環真空超迴路立交樞紐",
    "category": "futuristic",
    "tier": 5,
    "costM": 460,
    "upkeepM": 16,
    "regionBonus": "all",
    "unlock": {
      "hasMaglev": true,
      "year": 2042
    },
    "effects": {
      "speedBonusPct": 18,
      "paxGrowthPct": 26,
      "energySavePct": 10,
      "prestige": 65
    },
    "flavor": "多層真空透明管道立交轉乘，實現零阻力跨洲極速換乘。",
    "path": "assets/buildings/fut_hyperloop_ring.webp"
  },
  {
    "id": "fut_quantum_nexus",
    "name": "量子光束中央調度總樞紐",
    "category": "futuristic",
    "tier": 5,
    "costM": 480,
    "upkeepM": 15,
    "regionBonus": "all",
    "unlock": {
      "year": 2044
    },
    "effects": {
      "speedBonusPct": 14,
      "maintenanceDiscountPct": 18,
      "paxGrowthPct": 24,
      "prestige": 70
    },
    "flavor": "以量子運算即時優化全網運行圖，讓晚點成為歷史名詞。",
    "path": "assets/buildings/fut_quantum_nexus.webp"
  },
  {
    "id": "fut_desert_solar_oasis",
    "name": "沙漠太陽能鏡面綠洲站",
    "category": "futuristic",
    "tier": 3,
    "costM": 190,
    "upkeepM": 5,
    "regionBonus": "all",
    "unlock": {
      "year": 2030
    },
    "effects": {
      "energySavePct": 25,
      "monthlyRent": 14,
      "weatherResiliencePct": 20,
      "prestige": 28
    },
    "flavor": "弧形鏡面光伏天幕為沙漠幹線提供源源不絕的潔淨電力。",
    "path": "assets/buildings/fut_desert_solar_oasis.webp"
  },
  {
    "id": "fut_arctic_ice_dome",
    "name": "極地冰川熱能穹頂站",
    "category": "futuristic",
    "tier": 4,
    "costM": 230,
    "upkeepM": 7,
    "regionBonus": "all",
    "unlock": {
      "year": 2034
    },
    "effects": {
      "weatherResiliencePct": 45,
      "ticketPremiumPct": 14,
      "paxGrowthPct": 14,
      "prestige": 36
    },
    "flavor": "地熱加熱軌道與暖金玻璃穹頂，在極寒暴雪中維持 100% 準點率。",
    "path": "assets/buildings/fut_arctic_ice_dome.webp"
  },
  {
    "id": "fut_cloud_cantilever",
    "name": "雲端懸空雙塔飛橋站",
    "category": "futuristic",
    "tier": 4,
    "costM": 290,
    "upkeepM": 10,
    "regionBonus": "all",
    "unlock": {
      "todLevel": 2,
      "year": 2034
    },
    "effects": {
      "monthlyRent": 32,
      "ticketPremiumPct": 14,
      "paxGrowthPct": 18,
      "prestige": 44
    },
    "flavor": "列車凌空貫穿雙子摩天大樓的空中玻璃長廊，視覺震撼力滿分。",
    "path": "assets/buildings/fut_cloud_cantilever.webp"
  },
  {
    "id": "fut_bioluminescent_forest",
    "name": "生物發光垂直雨林站",
    "category": "futuristic",
    "tier": 4,
    "costM": 250,
    "upkeepM": 8,
    "regionBonus": "all",
    "unlock": {
      "year": 2036
    },
    "effects": {
      "paxGrowthPct": 22,
      "ticketPremiumPct": 12,
      "energySavePct": 10,
      "prestige": 42
    },
    "flavor": "瀑布與螢光雨林包圍的立體車站，是生態旅遊必訪打卡地標。",
    "path": "assets/buildings/fut_bioluminescent_forest.webp"
  },
  {
    "id": "fut_zero_g_airship_dock",
    "name": "飛艇與高鐵立體空港站",
    "category": "futuristic",
    "tier": 4,
    "costM": 300,
    "upkeepM": 11,
    "regionBonus": "all",
    "unlock": {
      "year": 2037
    },
    "effects": {
      "paxGrowthPct": 25,
      "ticketPremiumPct": 16,
      "monthlyRent": 22,
      "prestige": 48
    },
    "flavor": "太陽能平流層飛艇直連高鐵月台，徹底改寫空鐵聯運規則。",
    "path": "assets/buildings/fut_zero_g_airship_dock.webp"
  },
  {
    "id": "won_orbital_ring_port",
    "name": "近地軌道星環發射鐵道港",
    "category": "wonder",
    "tier": 5,
    "costM": 680,
    "upkeepM": 22,
    "regionBonus": "all",
    "unlock": {
      "year": 2048,
      "prestige": 300
    },
    "effects": {
      "monthlyRent": 70,
      "ticketPremiumPct": 30,
      "paxGrowthPct": 40,
      "prestige": 120
    },
    "flavor": "將電磁軌道發射台與高鐵總站融為一體的人類工程巔峰。",
    "path": "assets/buildings/won_orbital_ring_port.webp"
  },
  {
    "id": "won_underwater_atlantis",
    "name": "深海透明穹頂亞特蘭提斯總站",
    "category": "wonder",
    "tier": 5,
    "costM": 620,
    "upkeepM": 20,
    "regionBonus": "all",
    "unlock": {
      "year": 2045,
      "prestige": 250
    },
    "effects": {
      "monthlyRent": 60,
      "ticketPremiumPct": 28,
      "weatherResiliencePct": 50,
      "prestige": 110
    },
    "flavor": "坐落海底的海底高鐵明珠，窗外可見發光魔鬼魚與珊瑚群。",
    "path": "assets/buildings/won_underwater_atlantis.webp"
  },
  {
    "id": "won_cloud_city_spire",
    "name": "萬米高空浮島磁浮雲城站",
    "category": "wonder",
    "tier": 5,
    "costM": 650,
    "upkeepM": 22,
    "regionBonus": "all",
    "unlock": {
      "hasMaglev": true,
      "year": 2048
    },
    "effects": {
      "monthlyRent": 65,
      "ticketPremiumPct": 32,
      "paxGrowthPct": 35,
      "prestige": 115
    },
    "flavor": "反重力磁場托舉的浮空島嶼車站，雲海之上的超現實鐵道聖殿。",
    "path": "assets/buildings/won_cloud_city_spire.webp"
  },
  {
    "id": "won_dyson_beam_collector",
    "name": "軌道太陽能微波接收供電塔",
    "category": "wonder",
    "tier": 5,
    "costM": 540,
    "upkeepM": 12,
    "regionBonus": "all",
    "unlock": {
      "year": 2043
    },
    "effects": {
      "energySavePct": 45,
      "maintenanceDiscountPct": 15,
      "speedBonusPct": 8,
      "prestige": 85
    },
    "flavor": "直接接收太空太陽能光束供電，讓全線高鐵與磁浮能耗近乎歸零。",
    "path": "assets/buildings/won_dyson_beam_collector.webp"
  },
  {
    "id": "won_maglev_helix_tower",
    "name": "螺旋垂直爬升摩天車站塔",
    "category": "wonder",
    "tier": 5,
    "costM": 560,
    "upkeepM": 18,
    "regionBonus": "all",
    "unlock": {
      "todLevel": 3,
      "year": 2042
    },
    "effects": {
      "monthlyRent": 62,
      "paxGrowthPct": 30,
      "ticketPremiumPct": 20,
      "prestige": 95
    },
    "flavor": "磁浮軌道沿摩天大樓外牆螺旋攀升，將寸土寸金的都會空間發揮至極致。",
    "path": "assets/buildings/won_maglev_helix_tower.webp"
  },
  {
    "id": "won_crystal_desert_mirror",
    "name": "鏡面光稜海市蜃樓總站",
    "category": "wonder",
    "tier": 5,
    "costM": 500,
    "upkeepM": 15,
    "regionBonus": "all",
    "unlock": {
      "year": 2041
    },
    "effects": {
      "ticketPremiumPct": 24,
      "energySavePct": 22,
      "paxGrowthPct": 26,
      "prestige": 88
    },
    "flavor": "折射彩虹光譜的沙漠結晶棱鏡車站，絲路高鐵上最耀眼的奇蹟。",
    "path": "assets/buildings/won_crystal_desert_mirror.webp"
  },
  {
    "id": "won_time_heritage_vault",
    "name": "百年鐵道時光膠囊總館",
    "category": "wonder",
    "tier": 5,
    "costM": 480,
    "upkeepM": 14,
    "regionBonus": "all",
    "unlock": {
      "year": 2038,
      "prestige": 180
    },
    "effects": {
      "ticketPremiumPct": 20,
      "paxGrowthPct": 24,
      "monthlyRent": 38,
      "prestige": 100
    },
    "flavor": "並置古典蒸汽機車與全息未來磁浮的金色圓頂聖殿，鐵道迷朝聖終點。",
    "path": "assets/buildings/won_time_heritage_vault.webp"
  },
  {
    "id": "won_arctic_icebreaker_port",
    "name": "極地破冰船高鐵聯運港",
    "category": "wonder",
    "tier": 5,
    "costM": 510,
    "upkeepM": 16,
    "regionBonus": "all",
    "unlock": {
      "year": 2040
    },
    "effects": {
      "weatherResiliencePct": 50,
      "monthlyRent": 42,
      "paxGrowthPct": 22,
      "prestige": 90
    },
    "flavor": "核動力破冰船與極地高鐵無縫接駁，打通北極圈黃金航道。",
    "path": "assets/buildings/won_arctic_icebreaker_port.webp"
  },
  {
    "id": "won_bio_reef_bridge",
    "name": "生態人工魚礁跨海軌道橋",
    "category": "wonder",
    "tier": 4,
    "costM": 380,
    "upkeepM": 10,
    "regionBonus": "all",
    "unlock": {
      "year": 2036
    },
    "effects": {
      "weatherResiliencePct": 30,
      "ticketPremiumPct": 16,
      "energySavePct": 12,
      "prestige": 75
    },
    "flavor": "3D 列印仿生橋墩化身繁茂珊瑚礁，科技與海洋生態完美共生。",
    "path": "assets/buildings/won_bio_reef_bridge.webp"
  },
  {
    "id": "won_trans_eurasia_monument",
    "name": "歐亞大陸橋零公里紀念總站",
    "category": "wonder",
    "tier": 5,
    "costM": 720,
    "upkeepM": 24,
    "regionBonus": "all",
    "unlock": {
      "year": 2046,
      "prestige": 320
    },
    "effects": {
      "monthlyRent": 80,
      "paxGrowthPct": 45,
      "ticketPremiumPct": 28,
      "prestige": 150
    },
    "flavor": "中央懸浮歐亞全息地球儀的星形終極總站，見證橫貫大陸的榮耀。",
    "path": "assets/buildings/won_trans_eurasia_monument.webp"
  },
  {
    "id": "her_tokyo_redbrick",
    "name": "東京紅磚丸之內歷史總站",
    "category": "heritage",
    "tier": 3,
    "costM": 180,
    "upkeepM": 6,
    "regionBonus": "jp",
    "unlock": {
      "year": 2025
    },
    "effects": {
      "monthlyRent": 18,
      "paxGrowthPct": 16,
      "ticketPremiumPct": 10,
      "prestige": 35
    },
    "flavor": "八角銅頂與紅磚拱窗見證百年鐵道史，日本線客流與名譽大幅提升。",
    "path": "assets/buildings/her_tokyo_redbrick.webp"
  },
  {
    "id": "her_kyoto_timber",
    "name": "京都現代木構玻璃巨站",
    "category": "heritage",
    "tier": 3,
    "costM": 175,
    "upkeepM": 6,
    "regionBonus": "jp",
    "unlock": {
      "year": 2025
    },
    "effects": {
      "ticketPremiumPct": 14,
      "paxGrowthPct": 15,
      "monthlyRent": 14,
      "prestige": 34
    },
    "flavor": "溫潤檜木格柵與幾何玻璃穹頂融合，古都觀光票價溢價顯著。",
    "path": "assets/buildings/her_kyoto_timber.webp"
  },
  {
    "id": "her_paris_beauxarts",
    "name": "巴黎古典玻璃穹頂總站",
    "category": "heritage",
    "tier": 3,
    "costM": 185,
    "upkeepM": 6,
    "regionBonus": "eu",
    "unlock": {
      "year": 2025
    },
    "effects": {
      "monthlyRent": 17,
      "ticketPremiumPct": 14,
      "paxGrowthPct": 15,
      "prestige": 36
    },
    "flavor": "法式布雜藝術石造立面與宏偉拱形鐵玻雨棚，歐洲幹線核心門面。",
    "path": "assets/buildings/her_paris_beauxarts.webp"
  },
  {
    "id": "her_london_victorian",
    "name": "倫敦維多利亞哥德紅磚總站",
    "category": "heritage",
    "tier": 3,
    "costM": 190,
    "upkeepM": 6,
    "regionBonus": "eu",
    "unlock": {
      "year": 2025
    },
    "effects": {
      "monthlyRent": 19,
      "ticketPremiumPct": 15,
      "paxGrowthPct": 14,
      "prestige": 38
    },
    "flavor": "高聳哥德鐘樓配蔚藍鋼拱月台，歐洲之星跨海直通最佳起點。",
    "path": "assets/buildings/her_london_victorian.webp"
  },
  {
    "id": "her_hk_west_kowloon",
    "name": "香港海濱流線波形地底總站",
    "category": "heritage",
    "tier": 3,
    "costM": 210,
    "upkeepM": 7,
    "regionBonus": "cn",
    "unlock": {
      "year": 2025
    },
    "effects": {
      "monthlyRent": 24,
      "paxGrowthPct": 20,
      "ticketPremiumPct": 12,
      "prestige": 38
    },
    "flavor": "波浪形流線屋頂配維港天空走廊，華南跨境樞紐的旗艦名片。",
    "path": "assets/buildings/her_hk_west_kowloon.webp"
  },
  {
    "id": "her_lingnan_arcade",
    "name": "嶺南騎樓園林高鐵站",
    "category": "heritage",
    "tier": 2,
    "costM": 130,
    "upkeepM": 4,
    "regionBonus": "cn",
    "unlock": {
      "year": 2025
    },
    "effects": {
      "paxGrowthPct": 14,
      "monthlyRent": 12,
      "ticketPremiumPct": 8,
      "prestige": 26
    },
    "flavor": "滿洲窗彩玻、鑊耳山牆與荷花庭園，令高鐵轉乘充滿嶺南韻味。",
    "path": "assets/buildings/her_lingnan_arcade.webp"
  },
  {
    "id": "her_swiss_chalet",
    "name": "瑞士木造雪山齒軌小站",
    "category": "heritage",
    "tier": 2,
    "costM": 120,
    "upkeepM": 3,
    "regionBonus": "eu",
    "unlock": {
      "year": 2025
    },
    "effects": {
      "ticketPremiumPct": 16,
      "weatherResiliencePct": 20,
      "paxGrowthPct": 10,
      "prestige": 28
    },
    "flavor": "松林雪坡旁的木造暖燈小站，全景觀光列車與郵輪號必停秘境。",
    "path": "assets/buildings/her_swiss_chalet.webp"
  },
  {
    "id": "her_venice_lagoon",
    "name": "威尼斯潟湖水上列車總站",
    "category": "heritage",
    "tier": 3,
    "costM": 170,
    "upkeepM": 5,
    "regionBonus": "eu",
    "unlock": {
      "year": 2026
    },
    "effects": {
      "ticketPremiumPct": 18,
      "paxGrowthPct": 14,
      "monthlyRent": 14,
      "prestige": 34
    },
    "flavor": "大理石拱廊直通碧藍運河碼頭，走出車廂即刻換乘水上計程車。",
    "path": "assets/buildings/her_venice_lagoon.webp"
  },
  {
    "id": "her_milan_stone_arch",
    "name": "米蘭宏偉石拱門歷史總站",
    "category": "heritage",
    "tier": 3,
    "costM": 180,
    "upkeepM": 6,
    "regionBonus": "eu",
    "unlock": {
      "year": 2025
    },
    "effects": {
      "monthlyRent": 18,
      "paxGrowthPct": 16,
      "speedBonusPct": 5,
      "prestige": 34
    },
    "flavor": "五連跨巨型鋼玻拱頂氣勢磅礴，歐洲南北幹道超級換乘廳。",
    "path": "assets/buildings/her_milan_stone_arch.webp"
  },
  {
    "id": "her_nordic_fjord",
    "name": "北歐極光峽灣極簡玻璃站",
    "category": "heritage",
    "tier": 3,
    "costM": 160,
    "upkeepM": 5,
    "regionBonus": "eu",
    "unlock": {
      "year": 2027
    },
    "effects": {
      "ticketPremiumPct": 15,
      "energySavePct": 12,
      "weatherResiliencePct": 22,
      "prestige": 32
    },
    "flavor": "白樺木與無框全景玻璃懸於深藍峽灣之上，極簡北歐美學典範。",
    "path": "assets/buildings/her_nordic_fjord.webp"
  },
  {
    "id": "sta_undersea_portal",
    "name": "跨海海底隧道門戶站",
    "category": "engineering",
    "tier": 4,
    "costM": 270,
    "upkeepM": 9,
    "regionBonus": "all",
    "unlock": {
      "year": 2028
    },
    "effects": {
      "speedBonusPct": 10,
      "weatherResiliencePct": 35,
      "paxGrowthPct": 15,
      "prestige": 38
    },
    "flavor": "高鐵列車直接潛入發光海底玻璃隧道，全天候無懼風浪阻隔。",
    "path": "assets/buildings/sta_undersea_portal.webp"
  },
  {
    "id": "depot_ai_megahub",
    "name": "全自動 AI 動車所與機器人檢修庫",
    "category": "engineering",
    "tier": 4,
    "costM": 240,
    "upkeepM": 6,
    "regionBonus": "all",
    "unlock": {
      "year": 2030
    },
    "effects": {
      "maintenanceDiscountPct": 25,
      "speedBonusPct": 6,
      "energySavePct": 10,
      "prestige": 32
    },
    "flavor": "全自動機械臂與全息探傷系統大幅壓低車隊大修成本與停檢時間。",
    "path": "assets/buildings/depot_ai_megahub.webp"
  },
  {
    "id": "eng_cable_stayed_bridge",
    "name": "雙層公鐵兩用斜張跨海大橋",
    "category": "engineering",
    "tier": 3,
    "costM": 220,
    "upkeepM": 7,
    "regionBonus": "all",
    "unlock": {
      "year": 2026
    },
    "effects": {
      "speedBonusPct": 10,
      "paxGrowthPct": 14,
      "weatherResiliencePct": 15,
      "prestige": 32
    },
    "flavor": "雙層桁架同時承載高速鐵路與城際交通，顯著拉動跨海運量。",
    "path": "assets/buildings/eng_cable_stayed_bridge.webp"
  },
  {
    "id": "eng_spiral_viaduct",
    "name": "阿爾卑斯螺旋展線高架橋",
    "category": "engineering",
    "tier": 3,
    "costM": 165,
    "upkeepM": 5,
    "regionBonus": "eu",
    "unlock": {
      "year": 2025
    },
    "effects": {
      "ticketPremiumPct": 14,
      "weatherResiliencePct": 18,
      "speedBonusPct": 6,
      "prestige": 30
    },
    "flavor": "經典 360 度盤山石拱展線，既征服陡峭坡度又成攝影名勝。",
    "path": "assets/buildings/eng_spiral_viaduct.webp"
  },
  {
    "id": "eng_maglev_power_grid",
    "name": "超導磁浮超低溫變電站",
    "category": "engineering",
    "tier": 4,
    "costM": 230,
    "upkeepM": 6,
    "regionBonus": "all",
    "unlock": {
      "hasMaglev": true
    },
    "effects": {
      "energySavePct": 24,
      "speedBonusPct": 10,
      "maintenanceDiscountPct": 10,
      "prestige": 30
    },
    "flavor": "液氦超低溫冷卻與線性馬達專供電網，大幅降低磁浮營運電費。",
    "path": "assets/buildings/eng_maglev_power_grid.webp"
  },
  {
    "id": "eng_dual_voltage_gate",
    "name": "跨國多電流換流分相門",
    "category": "engineering",
    "tier": 3,
    "costM": 150,
    "upkeepM": 4,
    "regionBonus": "all",
    "unlock": {
      "year": 2026
    },
    "effects": {
      "speedBonusPct": 12,
      "maintenanceDiscountPct": 8,
      "paxGrowthPct": 10,
      "prestige": 24
    },
    "flavor": "支援 25kV/15kV/3kV 與 50Hz/60Hz 不停電高速平滑切換。",
    "path": "assets/buildings/eng_dual_voltage_gate.webp"
  },
  {
    "id": "eng_automated_freight",
    "name": "全自動智慧高鐵貨運港",
    "category": "engineering",
    "tier": 3,
    "costM": 195,
    "upkeepM": 6,
    "regionBonus": "all",
    "unlock": {
      "year": 2028
    },
    "effects": {
      "monthlyRent": 24,
      "maintenanceDiscountPct": 8,
      "energySavePct": 8,
      "prestige": 26
    },
    "flavor": "夜間天窗期自動裝卸高速貨運艙，將離峰軌道變成穩定印鈔機。",
    "path": "assets/buildings/eng_automated_freight.webp"
  },
  {
    "id": "eng_night_sleeper_yard",
    "name": "臥鋪動車組整備場",
    "category": "engineering",
    "tier": 2,
    "costM": 135,
    "upkeepM": 4,
    "regionBonus": "all",
    "unlock": {
      "year": 2025
    },
    "effects": {
      "ticketPremiumPct": 12,
      "maintenanceDiscountPct": 12,
      "monthlyRent": 10,
      "prestige": 22
    },
    "flavor": "專責高級臥鋪列車布草更換與餐車補給，提升夜行列車收益。",
    "path": "assets/buildings/eng_night_sleeper_yard.webp"
  },
  {
    "id": "eng_highspeed_turntable",
    "name": "未來圓形動車組轉盤車庫",
    "category": "engineering",
    "tier": 3,
    "costM": 185,
    "upkeepM": 5,
    "regionBonus": "all",
    "unlock": {
      "year": 2029
    },
    "effects": {
      "maintenanceDiscountPct": 20,
      "speedBonusPct": 5,
      "prestige": 28
    },
    "flavor": "放射狀玻璃車庫與發光旋轉轉盤，令多車型調度與入庫效率倍增。",
    "path": "assets/buildings/eng_highspeed_turntable.webp"
  },
  {
    "id": "eng_snow_shed_gallery",
    "name": "暴雪防雪長廊與除雪基地",
    "category": "engineering",
    "tier": 2,
    "costM": 125,
    "upkeepM": 4,
    "regionBonus": "all",
    "unlock": {
      "year": 2025
    },
    "effects": {
      "weatherResiliencePct": 40,
      "maintenanceDiscountPct": 8,
      "prestige": 20
    },
    "flavor": "防雪崩斜頂長廊配旋轉除雪機車庫，大雪季節依舊全速行駛。",
    "path": "assets/buildings/eng_snow_shed_gallery.webp"
  },
  {
    "id": "eng_seismic_damper_tower",
    "name": "地震早期預警與減震監控塔",
    "category": "engineering",
    "tier": 3,
    "costM": 160,
    "upkeepM": 4,
    "regionBonus": "jp",
    "unlock": {
      "year": 2026
    },
    "effects": {
      "weatherResiliencePct": 35,
      "maintenanceDiscountPct": 12,
      "prestige": 25
    },
    "flavor": "毫秒級地震波預警與主動避險聯控，大幅降低突發事故損失。",
    "path": "assets/buildings/eng_seismic_damper_tower.webp"
  },
  {
    "id": "eng_dispatch_hq",
    "name": "歐亞鐵道中央行車調度中心",
    "category": "engineering",
    "tier": 4,
    "costM": 280,
    "upkeepM": 9,
    "regionBonus": "all",
    "unlock": {
      "year": 2029
    },
    "effects": {
      "speedBonusPct": 10,
      "maintenanceDiscountPct": 15,
      "paxGrowthPct": 16,
      "prestige": 45
    },
    "flavor": "全景弧形行車大屏統籌全網運行圖，全面強化調度效率與準點獎勵。",
    "path": "assets/buildings/eng_dispatch_hq.webp"
  },
  {
    "id": "tod_ekiben_foodhall",
    "name": "駅弁美食廣場與站前夜市",
    "category": "tod_commercial",
    "tier": 1,
    "costM": 85,
    "upkeepM": 2,
    "regionBonus": "all",
    "unlock": {
      "year": 2025
    },
    "effects": {
      "monthlyRent": 10,
      "paxGrowthPct": 10,
      "ticketPremiumPct": 5,
      "prestige": 16
    },
    "flavor": "燈籠高掛的站前名物駅弁市集，讓每位候車旅客都忍不住消費。",
    "path": "assets/buildings/tod_ekiben_foodhall.webp"
  },
  {
    "id": "tod_luxury_rail_hotel",
    "name": "站上蓋五星級鐵道觀景酒店",
    "category": "tod_commercial",
    "tier": 3,
    "costM": 210,
    "upkeepM": 7,
    "regionBonus": "all",
    "unlock": {
      "todLevel": 2
    },
    "effects": {
      "monthlyRent": 26,
      "ticketPremiumPct": 12,
      "paxGrowthPct": 12,
      "prestige": 32
    },
    "flavor": "頂層無邊際泳池俯瞰高鐵進站，商務與高端旅客首選下榻處。",
    "path": "assets/buildings/tod_luxury_rail_hotel.webp"
  },
  {
    "id": "tod_onsen_resort",
    "name": "溫泉鄉秘境車站度假村",
    "category": "tod_commercial",
    "tier": 2,
    "costM": 145,
    "upkeepM": 4,
    "regionBonus": "jp",
    "unlock": {
      "year": 2025
    },
    "effects": {
      "ticketPremiumPct": 15,
      "monthlyRent": 14,
      "paxGrowthPct": 12,
      "prestige": 28
    },
    "flavor": "走出月台即達紅葉露天風呂，週末觀光與郵輪專列票價直線上升。",
    "path": "assets/buildings/tod_onsen_resort.webp"
  },
  {
    "id": "tod_cherry_blossom_park",
    "name": "櫻花鐵道攝影景觀公園",
    "category": "tod_commercial",
    "tier": 2,
    "costM": 110,
    "upkeepM": 3,
    "regionBonus": "jp",
    "unlock": {
      "year": 2025
    },
    "effects": {
      "paxGrowthPct": 12,
      "ticketPremiumPct": 10,
      "prestige": 26
    },
    "flavor": "環形玻璃天空步道專為鐵道攝影迷打造，大幅提高明信片收藏人氣。",
    "path": "assets/buildings/tod_cherry_blossom_park.webp"
  },
  {
    "id": "tod_tech_campus",
    "name": "鐵道直達未來科技研發園",
    "category": "tod_commercial",
    "tier": 3,
    "costM": 220,
    "upkeepM": 7,
    "regionBonus": "all",
    "unlock": {
      "year": 2028
    },
    "effects": {
      "monthlyRent": 24,
      "paxGrowthPct": 18,
      "energySavePct": 10,
      "prestige": 34
    },
    "flavor": "環形玻璃實驗室直通高鐵接駁線，帶來穩定的高票價商務通勤流。",
    "path": "assets/buildings/tod_tech_campus.webp"
  },
  {
    "id": "tod_concert_opera",
    "name": "站前水岸歌劇院與文化中心",
    "category": "tod_commercial",
    "tier": 3,
    "costM": 200,
    "upkeepM": 6,
    "regionBonus": "all",
    "unlock": {
      "todLevel": 2
    },
    "effects": {
      "monthlyRent": 18,
      "ticketPremiumPct": 14,
      "paxGrowthPct": 16,
      "prestige": 38
    },
    "flavor": "流線白色貝殼屋頂點亮水岸夜色，大幅拉高城市文化名譽。",
    "path": "assets/buildings/tod_concert_opera.webp"
  },
  {
    "id": "tod_sky_garden_mall",
    "name": "空中花園立體購物中心",
    "category": "tod_commercial",
    "tier": 3,
    "costM": 230,
    "upkeepM": 7,
    "regionBonus": "all",
    "unlock": {
      "todLevel": 2
    },
    "effects": {
      "monthlyRent": 28,
      "paxGrowthPct": 18,
      "prestige": 34
    },
    "flavor": "橫跨鐵路股道上空的懸垂綠化商場，把站內轉乘人潮轉化為租金。",
    "path": "assets/buildings/tod_sky_garden_mall.webp"
  },
  {
    "id": "tod_e_sports_arena",
    "name": "未來電競與大型體育館樞紐",
    "category": "tod_commercial",
    "tier": 3,
    "costM": 240,
    "upkeepM": 8,
    "regionBonus": "all",
    "unlock": {
      "year": 2027
    },
    "effects": {
      "monthlyRent": 25,
      "paxGrowthPct": 24,
      "ticketPremiumPct": 10,
      "prestige": 36
    },
    "flavor": "每逢大型賽事與演唱會瞬間引爆客流高峰，臨客插針收益爆表。",
    "path": "assets/buildings/tod_e_sports_arena.webp"
  },
  {
    "id": "tod_botanical_conservatory",
    "name": "玻璃植物溫室生態換乘站",
    "category": "tod_commercial",
    "tier": 3,
    "costM": 175,
    "upkeepM": 5,
    "regionBonus": "all",
    "unlock": {
      "year": 2027
    },
    "effects": {
      "paxGrowthPct": 16,
      "ticketPremiumPct": 12,
      "energySavePct": 8,
      "prestige": 32
    },
    "flavor": "熱帶棕櫚與水瀑藏身巨型玻璃溫室月台，成為全球最美換乘大廳。",
    "path": "assets/buildings/tod_botanical_conservatory.webp"
  },
  {
    "id": "tod_rail_university",
    "name": "國際鐵道工程學院與模擬館",
    "category": "tod_commercial",
    "tier": 3,
    "costM": 190,
    "upkeepM": 6,
    "regionBonus": "all",
    "unlock": {
      "year": 2026
    },
    "effects": {
      "maintenanceDiscountPct": 14,
      "speedBonusPct": 6,
      "energySavePct": 8,
      "prestige": 34
    },
    "flavor": "內建風洞實驗室與高鐵模擬駕駛館，持續培養頂尖工程與調度人才。",
    "path": "assets/buildings/tod_rail_university.webp"
  },
  {
    "id": "sta_alpine_sky",
    "name": "雲端懸崖景觀車站",
    "category": "eco_extreme",
    "tier": 3,
    "costM": 195,
    "upkeepM": 6,
    "regionBonus": "eu",
    "unlock": {
      "year": 2028
    },
    "effects": {
      "ticketPremiumPct": 18,
      "weatherResiliencePct": 25,
      "paxGrowthPct": 14,
      "prestige": 36
    },
    "flavor": "懸挑於雪峰峭壁之上的玻璃觀景車站，冰川景觀列車最夢幻一站。",
    "path": "assets/buildings/sta_alpine_sky.webp"
  },
  {
    "id": "eco_fusion_plant",
    "name": "潔淨核聚變鐵道供電廠",
    "category": "eco_extreme",
    "tier": 5,
    "costM": 440,
    "upkeepM": 10,
    "regionBonus": "all",
    "unlock": {
      "year": 2040
    },
    "effects": {
      "energySavePct": 40,
      "speedBonusPct": 8,
      "prestige": 65
    },
    "flavor": "環形托卡馬克發電廠直供牽引變電網，徹底擺脫電價波動。",
    "path": "assets/buildings/eco_fusion_plant.webp"
  },
  {
    "id": "eco_hydrogen_station",
    "name": "綠氫燃料列車加氫站",
    "category": "eco_extreme",
    "tier": 3,
    "costM": 160,
    "upkeepM": 4,
    "regionBonus": "all",
    "unlock": {
      "year": 2028
    },
    "effects": {
      "energySavePct": 22,
      "maintenanceDiscountPct": 10,
      "prestige": 26
    },
    "flavor": "為非電氣化支線與環保動車組提供零碳綠氫補給。",
    "path": "assets/buildings/eco_hydrogen_station.webp"
  },
  {
    "id": "eco_solar_canopy_yard",
    "name": "全覆蓋光伏發電車站廣場",
    "category": "eco_extreme",
    "tier": 2,
    "costM": 140,
    "upkeepM": 3,
    "regionBonus": "all",
    "unlock": {
      "year": 2026
    },
    "effects": {
      "energySavePct": 20,
      "monthlyRent": 8,
      "prestige": 22
    },
    "flavor": "波浪形藍寶石太陽能雨棚覆蓋全數股道，日間行車電力自發自用。",
    "path": "assets/buildings/eco_solar_canopy_yard.webp"
  },
  {
    "id": "eco_vertical_farm_hub",
    "name": "垂直農場與鮮食供應站",
    "category": "eco_extreme",
    "tier": 3,
    "costM": 155,
    "upkeepM": 4,
    "regionBonus": "all",
    "unlock": {
      "year": 2029
    },
    "effects": {
      "monthlyRent": 16,
      "ticketPremiumPct": 10,
      "energySavePct": 8,
      "prestige": 26
    },
    "flavor": "水耕玻璃農塔直連餐車補給線，為全線駅弁與郵輪號供應零公里鮮食。",
    "path": "assets/buildings/eco_vertical_farm_hub.webp"
  },
  {
    "id": "ext_volcano_geothermal",
    "name": "火山地熱觀景高架車站",
    "category": "eco_extreme",
    "tier": 4,
    "costM": 240,
    "upkeepM": 8,
    "regionBonus": "jp",
    "unlock": {
      "year": 2032
    },
    "effects": {
      "energySavePct": 28,
      "ticketPremiumPct": 18,
      "paxGrowthPct": 16,
      "prestige": 42
    },
    "flavor": "橫跨玄武岩熔岩峽谷的地熱奇觀站，同時汲取地熱發電與吸引探險客。",
    "path": "assets/buildings/ext_volcano_geothermal.webp"
  },
  {
    "id": "ext_karst_cliff_station",
    "name": "桂林喀斯特峰林穿山車站",
    "category": "eco_extreme",
    "tier": 3,
    "costM": 170,
    "upkeepM": 5,
    "regionBonus": "cn",
    "unlock": {
      "year": 2026
    },
    "effects": {
      "ticketPremiumPct": 16,
      "paxGrowthPct": 15,
      "prestige": 34
    },
    "flavor": "高鐵從水墨峰林玻璃洞口穿山而出，華南山水路線最具詩意一站。",
    "path": "assets/buildings/ext_karst_cliff_station.webp"
  },
  {
    "id": "ext_canyon_suspension",
    "name": "大峽谷玻璃懸索鐵道站",
    "category": "eco_extreme",
    "tier": 4,
    "costM": 250,
    "upkeepM": 8,
    "regionBonus": "all",
    "unlock": {
      "year": 2031
    },
    "effects": {
      "ticketPremiumPct": 20,
      "paxGrowthPct": 18,
      "speedBonusPct": 6,
      "prestige": 44
    },
    "flavor": "以鋼索凌空懸掛於赤岩大峽谷之上的玻璃站體，刺激與美感並存。",
    "path": "assets/buildings/ext_canyon_suspension.webp"
  },
  {
    "id": "ext_aurora_glass_lodge",
    "name": "極光玻璃穹頂臥鋪終點站",
    "category": "eco_extreme",
    "tier": 4,
    "costM": 235,
    "upkeepM": 7,
    "regionBonus": "eu",
    "unlock": {
      "year": 2030
    },
    "effects": {
      "ticketPremiumPct": 22,
      "monthlyRent": 18,
      "paxGrowthPct": 15,
      "prestige": 46
    },
    "flavor": "臥鋪夜車直達雪原極光玻璃屋群，躺著看極光的頂級鐵道假期。",
    "path": "assets/buildings/ext_aurora_glass_lodge.webp"
  },
  {
    "id": "ext_coral_atoll_pier",
    "name": "珊瑚礁環礁海上輕軌碼頭",
    "category": "eco_extreme",
    "tier": 3,
    "costM": 185,
    "upkeepM": 6,
    "regionBonus": "cn",
    "unlock": {
      "year": 2028
    },
    "effects": {
      "ticketPremiumPct": 18,
      "monthlyRent": 16,
      "paxGrowthPct": 16,
      "prestige": 36
    },
    "flavor": "架設於清澈珊瑚潟湖上的海上輕軌度假碼頭，熱帶島嶼直達體驗。",
    "path": "assets/buildings/ext_coral_atoll_pier.webp"
  },
  {
    "id": "ext_monolith_cyber_hub",
    "name": "賽博龐克霓虹巨型轉乘站",
    "category": "eco_extreme",
    "tier": 4,
    "costM": 320,
    "upkeepM": 11,
    "regionBonus": "all",
    "unlock": {
      "year": 2036
    },
    "effects": {
      "monthlyRent": 34,
      "paxGrowthPct": 26,
      "ticketPremiumPct": 14,
      "prestige": 50
    },
    "flavor": "多層立體霓虹高架與光管縱橫交錯的不夜城轉乘巨構。",
    "path": "assets/buildings/ext_monolith_cyber_hub.webp"
  }
];
