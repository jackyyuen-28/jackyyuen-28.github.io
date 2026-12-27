// campaigns-data.js — 36 Historical Post-WWII Campaigns (6 Chapters) + 6 Tactical Teaching Puzzles (42 Unique Maps)
(function (global) {
  'use strict';

  const CHAPTERS = [
    { id: 0, nameZh: '戰術教學殘局 (6)', nameEn: 'Tactical Drills (6)' },
    { id: 1, nameZh: '第一章：冷戰序幕與核威懾 (1946–1962)', nameEn: 'Ch.1 Cold War Dawn (1946–1962)' },
    { id: 2, nameZh: '第二章：叢林、沙漠與熱戰 (1964–1975)', nameEn: 'Ch.2 Proxy Wars (1964–1975)' },
    { id: 3, nameZh: '第三章：特種突襲與冷戰末期 (1976–1989)', nameEn: 'Ch.3 Special Ops & Late Cold War' },
    { id: 4, nameZh: '第四章：高科技精準戰爭 (1990–2003)', nameEn: 'Ch.4 Precision Warfare (1990–2003)' },
    { id: 5, nameZh: '第五章：反恐、混合戰與無人機 (2004–2020)', nameEn: 'Ch.5 Hybrid & Drone Dawn' },
    { id: 6, nameZh: '第六章：電子戰與多域聯合作戰 (2022–2025)', nameEn: 'Ch.6 Multi-Domain Ops (2022–2025)' }
  ];

  const CAMPAIGNS = [
    // =========================================================================
    // CHAPTER 1: Cold War Dawn & Nuclear Shadow (1946–1962)
    // =========================================================================
    {
      id: 'berlin_airlift', chapter: 1, isPuzzle: false, year: '1948', biome: 'urban',
      nameZh: '柏林空運危機', missionType: 'airlift', goalCount: 2, defconStart: 4, willStart: 85, turnLimit: 12,
      gimmick: '純後勤零開火解謎：護送 2 架運輸機(VIP)穿越封鎖線抵達西柏林機場(a)，避免開火推升 DEFCON。',
      midEvent: { turn: 4, zh: '【史實事件】冬季暴風雪降臨，雷達進場管制(GCA)全面啟動，我方政治意志 +10%！', en: 'Winter fog hits Berlin; GCA radar keeps the airbridge alive (+10% Will).', effect: 'will_plus_10' },
      trumpCard: { nameZh: '全天候緊急空運調度', effect: 'air_boost', desc: '全體我方空中/VIP 單位重置行動冷卻並回復 +10% 政治意志（DEFCON -1）' },
      map: [
        'c..a..a.',
        '..cCCc..',
        '.B....B.',
        '........',
        '...c.c..',
        '.B....B.',
        '..c..c..',
        'a..c...a'
      ],
      pieces: [
        { type: 'c2', side: 'red', r: 0, c: 0 },
        { type: 'sam', side: 'red', r: 1, c: 2 },
        { type: 'sam', side: 'red', r: 1, c: 5 },
        { type: 'sam', side: 'red', r: 2, c: 1 },
        { type: 'ew', side: 'red', r: 2, c: 6 },
        { type: 'mech', side: 'red', r: 3, c: 3 },
        { type: 'mech', side: 'red', r: 3, c: 4 },
        { type: 'c2', side: 'blue', r: 7, c: 3 },
        { type: 'vip', side: 'blue', r: 7, c: 0, domain: 'air' },
        { type: 'vip', side: 'blue', r: 7, c: 7, domain: 'air' },
        { type: 'ew', side: 'blue', r: 6, c: 2 },
        { type: 'sead', side: 'blue', r: 6, c: 5 },
        { type: 'helo', side: 'blue', r: 5, c: 3 }
      ]
    },
    {
      id: 'inchon', chapter: 1, isPuzzle: false, year: '1950', biome: 'maritime',
      nameZh: '仁川兩棲登陸', missionType: 'ceasefire', defconStart: 4, willStart: 80, turnLimit: 12,
      gimmick: '極端潮汐：每 3 回合海岸灘頭(b)與深海(~)切換潮位，把握高潮搶佔漢城據點(F)！',
      tideEnabled: true,
      midEvent: { turn: 3, zh: '【史實事件】仁川 9 公尺大潮退去，灘頭泥濘浮現！', en: 'Inchon 9m tide shifts across the mudflats!', effect: 'tide_shift' },
      trumpCard: { nameZh: '艦砲岸轟支援', effect: 'cruise_strike', desc: '對最高價值敵方非指揮單位發動艦砲精準打擊（DEFCON -1）' },
      map: [
        'c.F..c.F',
        '..c..B..',
        '.B.c..c.',
        'bbbbbbbb',
        '~b~~b~~b',
        '~~~~~~~~',
        '~~~~~~~~',
        '~~~~~~~~'
      ],
      pieces: [
        { type: 'c2', side: 'red', r: 0, c: 5, armor: true },
        { type: 'mbt', side: 'red', r: 0, c: 3 },
        { type: 'mbt', side: 'red', r: 1, c: 2 },
        { type: 'atgm', side: 'red', r: 2, c: 1 },
        { type: 'atgm', side: 'red', r: 2, c: 4 },
        { type: 'mbt', side: 'red', r: 1, c: 5 },
        { type: 'mech', side: 'red', r: 2, c: 6 },
        { type: 'c2', side: 'blue', r: 7, c: 4, domain: 'sea', armor: true },
        { type: 'aegis', side: 'blue', r: 6, c: 1 },
        { type: 'aegis', side: 'blue', r: 6, c: 6 },
        { type: 'helo', side: 'blue', r: 5, c: 2 },
        { type: 'mech', side: 'blue', r: 3, c: 2 },
        { type: 'mech', side: 'blue', r: 3, c: 5 },
        { type: 'specops', side: 'blue', r: 3, c: 0 }
      ]
    },
    {
      id: 'chosin', chapter: 1, isPuzzle: false, year: '1950', biome: 'snow',
      nameZh: '長津湖冰雪突圍', missionType: 'airlift', goalCount: 2, defconStart: 4, willStart: 80, turnLimit: 13,
      gimmick: '零下 30 度山地包圍圈：護送 2 支後送車隊(VIP)突圍抵達南側興南港(F)。',
      midEvent: { turn: 4, zh: '【史實事件】空投水門橋鋼梁抵達，我方士氣大振（政治意志 +10%）。', en: 'Airdropped bridge spans arrive at Funchilin Pass (+10% Will).', effect: 'will_plus_10' },
      trumpCard: { nameZh: '海盜式近距空中掩護', effect: 'cruise_strike', desc: '空中火力壓制包圍圈最高價值敵軍（DEFCON -1）' },
      map: [
        'm..m.m..',
        'm......m',
        '..m..m..',
        '.m....m.',
        '..m..m..',
        'm..c...m',
        '.F....F.',
        '~b~~~~b~'
      ],
      pieces: [
        { type: 'c2', side: 'blue', r: 0, c: 4 },
        { type: 'vip', side: 'blue', r: 1, c: 4, domain: 'land' },
        { type: 'vip', side: 'blue', r: 2, c: 1, domain: 'land' },
        { type: 'vip', side: 'blue', r: 2, c: 6, domain: 'land' },
        { type: 'mbt', side: 'blue', r: 2, c: 3 },
        { type: 'mech', side: 'blue', r: 2, c: 4 },
        { type: 'helo', side: 'blue', r: 1, c: 5 },
        { type: 'c2', side: 'red', r: 5, c: 6 },
        { type: 'guerrilla', side: 'red', r: 3, c: 1 },
        { type: 'guerrilla', side: 'red', r: 3, c: 6 },
        { type: 'mech', side: 'red', r: 4, c: 2 },
        { type: 'atgm', side: 'red', r: 5, c: 2 },
        { type: 'mech', side: 'red', r: 4, c: 5 },
        { type: 'mech', side: 'red', r: 5, c: 4 }
      ]
    },
    {
      id: 'dien_bien_phu', chapter: 1, isPuzzle: false, year: '1954', biome: 'jungle',
      nameZh: '奠邊府山谷圍城', missionType: 'survive', defconStart: 4, willStart: 75, turnLimit: 10,
      gimmick: '高地重砲與防空封鎖山谷機場(a)：拆除高地防空與砲火或堅守指揮中心 10 回合。',
      midEvent: { turn: 4, zh: '【史實事件】雨季來臨泥濘加劇，高地火力增強！', en: 'Monsoon rains drench the valley trenches.', effect: 'enemy_push' },
      trumpCard: { nameZh: '緊急空投補給與支援', effect: 'air_boost', desc: '補給空投穩住防線並回復 +15% 政治意志（DEFCON -1）' },
      map: [
        'mmf..fmm',
        'm..f...m',
        'f.B..B.f',
        '..a..a..',
        '..B..B..',
        'f..f...f',
        'm......m',
        'mmf..fmm'
      ],
      pieces: [
        { type: 'c2', side: 'red', r: 0, c: 3 },
        { type: 'mlrs', side: 'red', r: 1, c: 5 },
        { type: 'sam', side: 'red', r: 1, c: 2 },
        { type: 'guerrilla', side: 'red', r: 2, c: 0 },
        { type: 'guerrilla', side: 'red', r: 2, c: 7 },
        { type: 'mech', side: 'red', r: 1, c: 6 },
        { type: 'c2', side: 'blue', r: 6, c: 4 },
        { type: 'mbt', side: 'blue', r: 4, c: 2 },
        { type: 'mech', side: 'blue', r: 4, c: 5 },
        { type: 'atgm', side: 'blue', r: 5, c: 2 },
        { type: 'sead', side: 'blue', r: 6, c: 1 },
        { type: 'helo', side: 'blue', r: 6, c: 6 }
      ]
    },
    {
      id: 'suez_1956', chapter: 1, isPuzzle: false, year: '1956', biome: 'desert',
      nameZh: '蘇伊士運河危機', missionType: 'ceasefire', defconStart: 3, willStart: 75, turnLimit: 10,
      gimmick: '外交停火倒數：美蘇在聯合國施壓！必須在 10 回合內奪佔運河兩岸據點(F)或摧毀敵方指揮。',
      midEvent: { turn: 4, zh: '【史實事件】聯合國緊急大會呼籲即刻停火，輿論壓力升高（政治意志 -10%）。', en: 'UN Emergency Session demands immediate ceasefire (-10% Will).', effect: 'will_minus_10' },
      trumpCard: { nameZh: '航母直升機垂直機降', effect: 'air_boost', desc: '全體空降部隊重新就緒（DEFCON -1）' },
      map: [
        '...~..F.',
        '.c.~.B..',
        '...~....',
        '..F~c...',
        '...~..c.',
        '.B.~....',
        '...~....',
        'b..~...b'
      ],
      pieces: [
        { type: 'c2', side: 'red', r: 0, c: 1 },
        { type: 'mbt', side: 'red', r: 1, c: 1 },
        { type: 'sam', side: 'red', r: 1, c: 5 },
        { type: 'mech', side: 'red', r: 2, c: 6 },
        { type: 'atgm', side: 'red', r: 2, c: 2 },
        { type: 'c2', side: 'blue', r: 7, c: 5 },
        { type: 'helo', side: 'blue', r: 6, c: 2 },
        { type: 'mbt', side: 'blue', r: 6, c: 5 },
        { type: 'mech', side: 'blue', r: 5, c: 6 },
        { type: 'specops', side: 'blue', r: 5, c: 1 },
        { type: 'sead', side: 'blue', r: 7, c: 1 }
      ]
    },
    {
      id: 'cuban_missile', chapter: 1, isPuzzle: false, year: '1962', biome: 'maritime',
      nameZh: '古巴飛彈危機', missionType: 'brinkmanship', defconStart: 2, willStart: 85, turnLimit: 10,
      gimmick: '核威懾極限（DEFCON 2 開局）：嚴禁開火擊沉蘇聯貨輪(VIP)（觸發 DEFCON 1 共輸）！以 2 艘驅逐艦相鄰包圍逼退它！',
      midEvent: { turn: 4, zh: '【史實事件】莫斯科—華盛頓秘密管道開啟，展現克制可回復 +10% 政治意志！', en: 'Backchannel diplomacy opens; restraint restores +10% Will.', effect: 'will_plus_10' },
      trumpCard: { nameZh: '全球戰略戒備威懾', effect: 'defcon_warn', desc: '警告：在 DEFCON 2 動用戰略王牌將推升至 DEFCON 1 核戰失控！' },
      map: [
        '~~~~~~~~',
        '~~F~~F~~',
        '~~~~~~~~',
        '~~~~b~~~',
        '~~~~~~~~',
        '~b~~~~~~',
        '~~~~~~~~',
        '~~~~~~~~'
      ],
      pieces: [
        { type: 'c2', side: 'red', r: 0, c: 7, domain: 'sea', armor: true },
        { type: 'vip', side: 'red', r: 0, c: 4, domain: 'sea', brinkTarget: true },
        { type: 'aegis', side: 'red', r: 1, c: 2 },
        { type: 'helo', side: 'red', r: 1, c: 5 },
        { type: 'missile_boat', side: 'red', r: 2, c: 2 },
        { type: 'missile_boat', side: 'red', r: 2, c: 5 },
        { type: 'c2', side: 'blue', r: 7, c: 3, domain: 'sea', armor: true },
        { type: 'aegis', side: 'blue', r: 5, c: 2 },
        { type: 'aegis', side: 'blue', r: 5, c: 5 },
        { type: 'aegis', side: 'blue', r: 6, c: 4 },
        { type: 'helo', side: 'blue', r: 6, c: 1 }
      ]
    },

    // =========================================================================
    // CHAPTER 2: Jungle, Desert & Proxy Wars (1964–1975)
    // =========================================================================
    {
      id: 'ia_drang', chapter: 2, isPuzzle: false, year: '1965', biome: 'jungle',
      nameZh: '越戰・德浪河谷機降', missionType: 'insurgency', defconStart: 4, willStart: 80, turnLimit: 12,
      gimmick: '空中騎兵垂直機降：善用休伊直升機越過叢林(f)支援步兵，防範山區游擊伏擊。',
      midEvent: { turn: 4, zh: '【史實事件】X-Ray 著陸區遭遇多方向滲透，空中支援就緒！', en: 'Multi-axis assault on LZ X-Ray; air support standing by.', effect: 'will_plus_5' },
      trumpCard: { nameZh: '砲兵集火覆蓋支援', effect: 'cruise_strike', desc: '呼叫基地重砲精準打擊敵方高價值目標（DEFCON -1）' },
      map: [
        'mf.f..fm',
        'f..f.f..',
        '..f..f..',
        'f..F...f',
        '...f..f.',
        'f.f..f..',
        '....a...',
        'f..f..f.'
      ],
      pieces: [
        { type: 'c2', side: 'red', r: 0, c: 4 },
        { type: 'guerrilla', side: 'red', r: 1, c: 1 },
        { type: 'guerrilla', side: 'red', r: 1, c: 6 },
        { type: 'atgm', side: 'red', r: 2, c: 3 },
        { type: 'mech', side: 'red', r: 2, c: 5 },
        { type: 'sam', side: 'red', r: 0, c: 5 },
        { type: 'c2', side: 'blue', r: 7, c: 4 },
        { type: 'helo', side: 'blue', r: 6, c: 2 },
        { type: 'helo', side: 'blue', r: 6, c: 6 },
        { type: 'mech', side: 'blue', r: 5, c: 3 },
        { type: 'specops', side: 'blue', r: 5, c: 5 },
        { type: 'mlrs', side: 'blue', r: 6, c: 4 }
      ]
    },
    {
      id: 'six_day', chapter: 2, isPuzzle: false, year: '1967', biome: 'desert',
      nameZh: '六日戰爭・焦點行動', missionType: 'surgical', defconStart: 4, willStart: 80, turnLimit: 10,
      gimmick: '制空權先行：利用 SEAD 與隱形突襲奪取制空，配合主戰坦克高速穿插西奈沙漠。',
      midEvent: { turn: 3, zh: '【史實事件】敵方前線機場癱瘓，我方空中戰力冷卻全面重置！', en: 'Forward airfields neutralized; friendly air cooldowns cleared!', effect: 'air_boost' },
      trumpCard: { nameZh: '焦點行動低空突襲', effect: 'cruise_strike', desc: '超低空奇襲直接摧毀敵方防空或裝甲核心（DEFCON -1）' },
      map: [
        'a..R...a',
        '....B...',
        '.m....m.',
        '...O....',
        '........',
        '.m....m.',
        '..B..B..',
        'a......a'
      ],
      pieces: [
        { type: 'c2', side: 'red', r: 0, c: 4 },
        { type: 'sam', side: 'red', r: 1, c: 2 },
        { type: 'mbt', side: 'red', r: 1, c: 5 },
        { type: 'mbt', side: 'red', r: 2, c: 3 },
        { type: 'mech', side: 'red', r: 2, c: 4 },
        { type: 'ew', side: 'red', r: 1, c: 4 },
        { type: 'c2', side: 'blue', r: 7, c: 4 },
        { type: 'sead', side: 'blue', r: 7, c: 0 },
        { type: 'stealth', side: 'blue', r: 7, c: 7 },
        { type: 'mbt', side: 'blue', r: 6, c: 3 },
        { type: 'mbt', side: 'blue', r: 6, c: 5 },
        { type: 'specops', side: 'blue', r: 5, c: 2 }
      ]
    },
    {
      id: 'hue_tet', chapter: 2, isPuzzle: false, year: '1968', biome: 'urban',
      nameZh: '順化古城與春節攻勢', missionType: 'insurgency', defconStart: 4, willStart: 75, turnLimit: 12,
      gimmick: '地道(T)滲透＋民區(C)限制：城內滿佈民居(C)，切勿動用重砲/空襲轟炸民區（扣 -25% 政治意志）！',
      midEvent: { turn: 4, zh: '【史實事件】電視記者進入順化採訪，國際輿論高度緊盯平民傷亡！', en: 'TV crews arrive in Hue—avoid collateral damage in Civilian zones!', effect: 'will_minus_5' },
      trumpCard: { nameZh: '特種精準清樓隊', effect: 'will_heal', desc: '改採嚴格交戰守則與人道走廊，回復 +20% 政治意志（DEFCON -1）' },
      map: [
        'c.T..c..',
        '.CC..uC.',
        '..u..c..',
        '.C.F..C.',
        '..c..u..',
        '.u..CC..',
        '.....T..',
        '..c..c..'
      ],
      pieces: [
        { type: 'c2', side: 'red', r: 0, c: 5 },
        { type: 'guerrilla', side: 'red', r: 0, c: 2 },
        { type: 'guerrilla', side: 'red', r: 2, c: 5 },
        { type: 'atgm', side: 'red', r: 2, c: 2 },
        { type: 'mech', side: 'red', r: 1, c: 4 },
        { type: 'c2', side: 'blue', r: 7, c: 3 },
        { type: 'mech', side: 'blue', r: 6, c: 2 },
        { type: 'mech', side: 'blue', r: 6, c: 4 },
        { type: 'specops', side: 'blue', r: 6, c: 5 },
        { type: 'mbt', side: 'blue', r: 7, c: 5 },
        { type: 'helo', side: 'blue', r: 7, c: 1 }
      ]
    },
    {
      id: 'trident_1971', chapter: 2, isPuzzle: false, year: '1971', biome: 'maritime',
      nameZh: '印巴・三叉戟行動', missionType: 'anti_ship', defconStart: 4, willStart: 80, turnLimit: 11,
      gimmick: '反艦飛彈夜襲：以靈活的飛彈快艇(FAC)貫穿敵方大型神盾主力艦的 2 HP 複合裝甲！',
      midEvent: { turn: 3, zh: '【史實事件】卡拉奇港油庫(O)起火濃煙蔽天，海面雷達受阻！', en: 'Karachi fuel tanks ignite, shrouding the harbor in smoke.', effect: 'ignite_oil' },
      trumpCard: { nameZh: '冥河反艦飛彈齊射', effect: 'cruise_strike', desc: '超視距反艦飛彈精準命中敵方主力艦（DEFCON -1）' },
      map: [
        'cO.b..Oc',
        '~b~~~~b~',
        '~~~~~~~~',
        '~~~b~~~~',
        '~~~~~~~~',
        '~~~~~~b~',
        '~~~~~~~~',
        '~~~~~~~~'
      ],
      pieces: [
        { type: 'c2', side: 'red', r: 1, c: 4, domain: 'sea', armor: true },
        { type: 'ew', side: 'red', r: 1, c: 3, domain: 'sea' },
        { type: 'helo', side: 'red', r: 1, c: 6 },
        { type: 'aegis', side: 'red', r: 2, c: 2 },
        { type: 'aegis', side: 'red', r: 2, c: 6 },
        { type: 'missile_boat', side: 'red', r: 3, c: 4 },
        { type: 'c2', side: 'blue', r: 7, c: 4, domain: 'sea', armor: true },
        { type: 'missile_boat', side: 'blue', r: 6, c: 1 },
        { type: 'missile_boat', side: 'blue', r: 6, c: 6 },
        { type: 'aegis', side: 'blue', r: 7, c: 2 }
      ]
    },
    {
      id: 'yom_kippur', chapter: 2, isPuzzle: false, year: '1973', biome: 'desert',
      nameZh: '贖罪日・渡越運河與淚谷', missionType: 'sead', defconStart: 3, willStart: 80, turnLimit: 12,
      gimmick: '防空傘與反戰車伏擊：敵方部署雙層 SAM 防空網與 ATGM 陣地，切忌單獨衝鋒，先拆 SAM 再步坦協同！',
      midEvent: { turn: 4, zh: '【史實事件】美軍「五分錢草」戰略空運補給抵達，我方戰力重整！', en: 'Operation Nickel Grass airlift replenishes frontline units.', effect: 'will_plus_10' },
      trumpCard: { nameZh: '特戰渡河摧毀防空連', effect: 'cruise_strike', desc: '精準打擊敵方一座 SAM 防空飛彈陣地（DEFCON -1）' },
      map: [
        '..B..B..',
        '....R...',
        '~~~b~~~~',
        '....b...',
        '..m..m..',
        '........',
        '.B....B.',
        'a......a'
      ],
      pieces: [
        { type: 'c2', side: 'red', r: 0, c: 4, armor: true },
        { type: 'sam', side: 'red', r: 1, c: 2 },
        { type: 'sam', side: 'red', r: 1, c: 6 },
        { type: 'mech', side: 'red', r: 2, c: 3 },
        { type: 'atgm', side: 'red', r: 3, c: 3 },
        { type: 'mbt', side: 'red', r: 3, c: 5 },
        { type: 'c2', side: 'blue', r: 7, c: 4 },
        { type: 'sead', side: 'blue', r: 6, c: 0 },
        { type: 'mbt', side: 'blue', r: 6, c: 3 },
        { type: 'mbt', side: 'blue', r: 6, c: 5 },
        { type: 'mech', side: 'blue', r: 5, c: 4 },
        { type: 'ew', side: 'blue', r: 6, c: 1 }
      ]
    },
    {
      id: 'frequent_wind', chapter: 2, isPuzzle: false, year: '1975', biome: 'urban',
      nameZh: '西貢・常風行動撤離', missionType: 'airlift', goalCount: 2, defconStart: 4, willStart: 80, turnLimit: 13,
      gimmick: '屋頂緊急撤離：護送 2 批 VIP 撤離直升機飛離市區抵達南方海上艦隊(F)。',
      midEvent: { turn: 3, zh: '【史實事件】電台播放《白色聖誕節》，撤離行動進入最後倒數！', en: 'Radio plays "White Christmas"—final evacuation window!', effect: 'air_boost' },
      trumpCard: { nameZh: '艦隊防空傘全面覆蓋', effect: 'will_heal', desc: '穩定撤離秩序，回復 +15% 政治意志（DEFCON -1）' },
      map: [
        'c.C..C.c',
        '..c..c..',
        '.C.a..C.',
        '........',
        'b..b..b.',
        '~~~~~~~~',
        '~~F~~F~~',
        '~~~~~~~~'
      ],
      pieces: [
        { type: 'c2', side: 'red', r: 0, c: 0 },
        { type: 'sam', side: 'red', r: 0, c: 6 },
        { type: 'mbt', side: 'red', r: 2, c: 1 },
        { type: 'mech', side: 'red', r: 0, c: 3 },
        { type: 'c2', side: 'blue', r: 7, c: 4, domain: 'sea', armor: true },
        { type: 'vip', side: 'blue', r: 1, c: 2, domain: 'air' },
        { type: 'vip', side: 'blue', r: 2, c: 5, domain: 'air' },
        { type: 'vip', side: 'blue', r: 3, c: 3, domain: 'air' },
        { type: 'helo', side: 'blue', r: 4, c: 2 },
        { type: 'sead', side: 'blue', r: 5, c: 6 },
        { type: 'aegis', side: 'blue', r: 6, c: 4 }
      ]
    },

    // =========================================================================
    // CHAPTER 3: Special Ops, Anti-Ship Missiles & Late Cold War (1976–1989)
    // =========================================================================
    {
      id: 'entebbe', chapter: 3, isPuzzle: false, year: '1976', biome: 'urban',
      nameZh: '恩德培雷霆突襲', missionType: 'surgical', defconStart: 4, willStart: 85, turnLimit: 10,
      gimmick: '長程反恐奇襲：特種部隊夜襲機場終端，配合精準火力快速瓦解守軍指揮。',
      midEvent: { turn: 3, zh: '【史實事件】突擊隊奇襲得手，敵方機場塔台通訊陷入混亂！', en: 'Airport control tower communications disrupted!', effect: 'air_boost' },
      trumpCard: { nameZh: '閃光震懾突擊協議', effect: 'cruise_strike', desc: '特戰突擊清除一名高威脅守軍（DEFCON -1）' },
      map: [
        '..a..a..',
        '.c.B..c.',
        '..R.....',
        '........',
        '.f....f.',
        '........',
        '..a..a..',
        '........'
      ],
      pieces: [
        { type: 'c2', side: 'red', r: 0, c: 3 },
        { type: 'sam', side: 'red', r: 1, c: 6 },
        { type: 'mech', side: 'red', r: 1, c: 3 },
        { type: 'mech', side: 'red', r: 2, c: 1 },
        { type: 'atgm', side: 'red', r: 2, c: 5 },
        { type: 'c2', side: 'blue', r: 7, c: 3 },
        { type: 'specops', side: 'blue', r: 5, c: 2 },
        { type: 'specops', side: 'blue', r: 5, c: 5 },
        { type: 'helo', side: 'blue', r: 6, c: 3 },
        { type: 'sead', side: 'blue', r: 6, c: 6 },
        { type: 'mech', side: 'blue', r: 6, c: 1 }
      ]
    },
    {
      id: 'panjshir', chapter: 3, isPuzzle: false, year: '1982', biome: 'snow',
      nameZh: '阿富汗・潘傑希爾峽谷', missionType: 'insurgency', defconStart: 4, willStart: 75, turnLimit: 12,
      gimmick: '山地峽谷與地道(T)：山脊遍布游擊隊與肩射防空，車輛受地形限制須靠步特與直升機協同。',
      midEvent: { turn: 4, zh: '【史實事件】峽谷兩側傳出肩射防空警報，低空旋翼機須留意紅圈！', en: 'MANPADS spotted on the ridgeline—watch SAM domes!', effect: 'enemy_push' },
      trumpCard: { nameZh: '高空戰略地毯壓制', effect: 'cruise_strike', desc: '高空轟炸壓制山地伏擊點（DEFCON -1）' },
      map: [
        'mT.m..Tm',
        'm......m',
        '.m.m..m.',
        '...c....',
        '.m....m.',
        'm..B...m',
        'm......m',
        'm..a...m'
      ],
      pieces: [
        { type: 'c2', side: 'red', r: 0, c: 4 },
        { type: 'guerrilla', side: 'red', r: 0, c: 1 },
        { type: 'guerrilla', side: 'red', r: 0, c: 6 },
        { type: 'atgm', side: 'red', r: 2, c: 2 },
        { type: 'sam', side: 'red', r: 1, c: 5 },
        { type: 'c2', side: 'blue', r: 7, c: 3 },
        { type: 'helo', side: 'blue', r: 6, c: 2 },
        { type: 'helo', side: 'blue', r: 6, c: 5 },
        { type: 'mbt', side: 'blue', r: 5, c: 3 },
        { type: 'specops', side: 'blue', r: 5, c: 4 },
        { type: 'mech', side: 'blue', r: 6, c: 4 }
      ]
    },
    {
      id: 'tanker_war', chapter: 3, isPuzzle: false, year: '1984', biome: 'maritime',
      nameZh: '兩伊戰爭・油輪護航', missionType: 'airlift', goalCount: 2, defconStart: 4, willStart: 80, turnLimit: 14,
      gimmick: '波斯灣油輪護航：護送 2 艘油輪(VIP)穿越水雷與飛彈快艇封鎖線抵達北端安全航道(F)。',
      midEvent: { turn: 4, zh: '【史實事件】近岸鑽油平台(O)起火濃煙瀰漫，遮蔽海面遠距雷達！', en: 'Offshore oil platform ignites, shrouding nearby waters in smoke.', effect: 'ignite_oil' },
      trumpCard: { nameZh: '艦載反潛/掃雷支援', effect: 'cruise_strike', desc: '海上直升機摧毀敵方攔截快艇（DEFCON -1）' },
      map: [
        '~~F~~F~~',
        '~~~~~~~~',
        '~O~~~~O~',
        '~~~x~~~~',
        '~~~~~x~~',
        '~~~~~~~~',
        '~~~~~~~~',
        '~~~~~~~~'
      ],
      pieces: [
        { type: 'c2', side: 'red', r: 0, c: 0, domain: 'sea', armor: true },
        { type: 'missile_boat', side: 'red', r: 1, c: 3 },
        { type: 'missile_boat', side: 'red', r: 1, c: 1 },
        { type: 'c2', side: 'blue', r: 7, c: 7, domain: 'sea', armor: true },
        { type: 'vip', side: 'blue', r: 5, c: 2, domain: 'sea' },
        { type: 'vip', side: 'blue', r: 5, c: 4, domain: 'sea' },
        { type: 'vip', side: 'blue', r: 5, c: 6, domain: 'sea' },
        { type: 'aegis', side: 'blue', r: 4, c: 3 },
        { type: 'aegis', side: 'blue', r: 4, c: 6 },
        { type: 'helo', side: 'blue', r: 4, c: 2 },
        { type: 'helo', side: 'blue', r: 4, c: 4 }
      ]
    },
    {
      id: 'falklands', chapter: 3, isPuzzle: false, year: '1982', biome: 'maritime',
      nameZh: '福克蘭群島海空戰', missionType: 'anti_ship', defconStart: 4, willStart: 80, turnLimit: 12,
      gimmick: '掠海飛魚飛彈威脅：敵方反艦快艇與戰機威脅我方艦隊，善用神盾防空傘與反制火力擊潰敵軍旗艦。',
      midEvent: { turn: 4, zh: '【史實事件】南大西洋強風海霧消散，艦載機出擊窗口開啟！', en: 'South Atlantic fog clears; carrier air sorties surge!', effect: 'air_boost' },
      trumpCard: { nameZh: '海鷂戰機攔截中隊', effect: 'cruise_strike', desc: '空中攔截擊毀敵方反艦平台（DEFCON -1）' },
      map: [
        'mmb~~~~b',
        'b.a~~~~~',
        '~~~~~~~~',
        '~~~~~~~~',
        '~~~~~b.b',
        '~~~~~~m~',
        '~~~~~~~~',
        '~~~~~~~~'
      ],
      pieces: [
        { type: 'c2', side: 'red', r: 0, c: 4, domain: 'sea', armor: true },
        { type: 'missile_boat', side: 'red', r: 2, c: 2 },
        { type: 'missile_boat', side: 'red', r: 2, c: 5 },
        { type: 'sead', side: 'red', r: 1, c: 2 },
        { type: 'aegis', side: 'red', r: 1, c: 6 },
        { type: 'c2', side: 'blue', r: 7, c: 3, domain: 'sea', armor: true },
        { type: 'aegis', side: 'blue', r: 6, c: 2 },
        { type: 'aegis', side: 'blue', r: 6, c: 5 },
        { type: 'missile_boat', side: 'blue', r: 5, c: 3 },
        { type: 'stealth', side: 'blue', r: 7, c: 6 },
        { type: 'helo', side: 'blue', r: 6, c: 0 }
      ]
    },
    {
      id: 'bekaa_valley', chapter: 3, isPuzzle: false, year: '1982', biome: 'desert',
      nameZh: '貝卡谷地防空大殲滅', missionType: 'sead', defconStart: 4, willStart: 85, turnLimit: 11,
      gimmick: '現代系統戰範本：整合電子戰(EW)致盲防空圈＋SEAD 反輻射戰機＋無人機，清光全部敵方 SAM 陣地！',
      midEvent: { turn: 3, zh: '【史實事件】我方誘餌無人機成功騙開敵軍雷達頻段，SEAD 全員冷卻重置！', en: 'Decoy UAVs expose SAM frequencies; SEAD cooldowns reset!', effect: 'air_boost' },
      trumpCard: { nameZh: '全頻段電磁壓制波', effect: 'ew_pulse', desc: '使全圖所有敵方 SAM 進入冷卻 1 回合（DEFCON -1）' },
      map: [
        'm..R...m',
        '..B..B..',
        'm......m',
        '...c....',
        'm......m',
        '..B..B..',
        '........',
        'a..R...a'
      ],
      pieces: [
        { type: 'c2', side: 'red', r: 0, c: 4 },
        { type: 'sam', side: 'red', r: 1, c: 2 },
        { type: 'sam', side: 'red', r: 1, c: 5 },
        { type: 'sam', side: 'red', r: 2, c: 4 },
        { type: 'mbt', side: 'red', r: 2, c: 2 },
        { type: 'c2', side: 'blue', r: 7, c: 4 },
        { type: 'ew', side: 'blue', r: 5, c: 3 },
        { type: 'sead', side: 'blue', r: 7, c: 0 },
        { type: 'sead', side: 'blue', r: 7, c: 7 },
        { type: 'ucav', side: 'blue', r: 6, c: 2 },
        { type: 'mlrs', side: 'blue', r: 6, c: 5 }
      ]
    },
    {
      id: 'able_archer', chapter: 3, isPuzzle: false, year: '1983', biome: 'steppe',
      nameZh: '優秀射手 83 核危機', missionType: 'brinkmanship', defconStart: 2, willStart: 85, turnLimit: 10,
      gimmick: '冷戰核誤判邊緣（DEFCON 2）：嚴禁攻擊敵方指揮部(否則 DEFCON 1 共輸)！搶先佔領 2 處外交降溫據點(F)解除警報！',
      midEvent: { turn: 4, zh: '【史實事件】雙邊情報官員確認演習性質，外交熱線穩定局勢（政治意志 +10%）。', en: 'Intelligence confirms exercise status; hotline calms nerves (+10% Will).', effect: 'will_plus_10' },
      trumpCard: { nameZh: '戰略戒備升級', effect: 'defcon_warn', desc: '警告：在 DEFCON 2 動用戰略王牌將立刻觸發 DEFCON 1 核戰失控！' },
      map: [
        '..R..R..',
        '.B....B.',
        'f..F...f',
        '........',
        '...F..f.',
        'f......f',
        '.B....B.',
        'a..R...a'
      ],
      pieces: [
        { type: 'c2', side: 'red', r: 0, c: 4, brinkTarget: true },
        { type: 'mbt', side: 'red', r: 1, c: 2 },
        { type: 'ew', side: 'red', r: 1, c: 5 },
        { type: 'mech', side: 'red', r: 2, c: 4 },
        { type: 'c2', side: 'blue', r: 7, c: 4 },
        { type: 'specops', side: 'blue', r: 6, c: 2 },
        { type: 'mech', side: 'blue', r: 6, c: 5 },
        { type: 'ew', side: 'blue', r: 5, c: 3 },
        { type: 'helo', side: 'blue', r: 7, c: 0 }
      ]
    },

    // =========================================================================
    // CHAPTER 4: High-Tech Precision Warfare & Post-Cold War (1990–2003)
    // =========================================================================
    {
      id: 'desert_storm_night1', chapter: 4, isPuzzle: false, year: '1991', biome: 'desert',
      nameZh: '沙漠風暴首夜・斬盲行動', missionType: 'sead', defconStart: 4, willStart: 85, turnLimit: 11,
      gimmick: '隱形＋精準斬盲：F-117 隱形機免疫雷達攔截，與阿帕契、SEAD 聯手清光防空雷達並癱瘓指揮中樞！',
      midEvent: { turn: 3, zh: '【史實事件】邊境預警雷達走廊被撕開，F-117 隱形機重新進入隱形狀態！', en: 'Border radar corridor breached; Stealth aircraft re-cloaked!', effect: 'air_boost' },
      trumpCard: { nameZh: '戰斧巡弋飛彈首夜齊射', effect: 'cruise_strike', desc: '從波斯灣發射戰斧飛彈精準摧毀敵方防空/裝甲（DEFCON -1）' },
      map: [
        'c..R..c.',
        '..B..B..',
        '.O....O.',
        '........',
        '...R....',
        '........',
        'a......a',
        '....R...'
      ],
      pieces: [
        { type: 'c2', side: 'red', r: 0, c: 4 },
        { type: 'sam', side: 'red', r: 0, c: 3 },
        { type: 'sam', side: 'red', r: 1, c: 2 },
        { type: 'sam', side: 'red', r: 1, c: 5 },
        { type: 'ew', side: 'red', r: 1, c: 4 },
        { type: 'mbt', side: 'red', r: 2, c: 3 },
        { type: 'mech', side: 'red', r: 2, c: 4 },
        { type: 'c2', side: 'blue', r: 7, c: 4 },
        { type: 'stealth', side: 'blue', r: 6, c: 0 },
        { type: 'sead', side: 'blue', r: 6, c: 7 },
        { type: 'helo', side: 'blue', r: 5, c: 2 },
        { type: 'specops', side: 'blue', r: 5, c: 5 },
        { type: 'mlrs', side: 'blue', r: 7, c: 2 }
      ]
    },
    {
      id: 'easting_73', chapter: 4, isPuzzle: false, year: '1991', biome: 'desert',
      nameZh: '73 東經坦克大決戰', missionType: 'surgical', defconStart: 4, willStart: 85, turnLimit: 11,
      gimmick: '沙塵暴熱成像優勢：切換 FLIR 夜視濾鏡感受戰場！以 2 HP 複合裝甲坦克與 ATGM 橫掃沙漠防線。',
      midEvent: { turn: 4, zh: '【史實事件】沙塵暴達到巔峰，我方 FLIR 熱成像優勢使我軍獲得額外精準鎖定！', en: 'Sandstorm peaks—FLIR thermal sights give decisive targeting edge!', effect: 'will_plus_10' },
      trumpCard: { nameZh: 'MLRS 鋼雨精準齊射', effect: 'cruise_strike', desc: '多管火箭精準清除敵方主力坦克（DEFCON -1）' },
      map: [
        '........',
        '.B.O..B.',
        '........',
        '..B..B..',
        '........',
        '.....O..',
        '........',
        '..R.....'
      ],
      pieces: [
        { type: 'c2', side: 'red', r: 0, c: 4 },
        { type: 'mbt', side: 'red', r: 1, c: 1 },
        { type: 'mbt', side: 'red', r: 1, c: 6 },
        { type: 'mbt', side: 'red', r: 3, c: 3 },
        { type: 'atgm', side: 'red', r: 3, c: 5 },
        { type: 'c2', side: 'blue', r: 7, c: 4 },
        { type: 'mbt', side: 'blue', r: 6, c: 2 },
        { type: 'mbt', side: 'blue', r: 6, c: 5 },
        { type: 'atgm', side: 'blue', r: 5, c: 3 },
        { type: 'mlrs', side: 'blue', r: 7, c: 1 },
        { type: 'helo', side: 'blue', r: 6, c: 6 }
      ]
    },
    {
      id: 'mogadishu', chapter: 4, isPuzzle: false, year: '1993', biome: 'urban',
      nameZh: '摩加迪休黑鷹救援戰', missionType: 'airlift', goalCount: 2, defconStart: 4, willStart: 75, turnLimit: 14,
      gimmick: '極度密集民區(C)：護送 2 組墜機飛官(VIP)穿過市區撤回南側基地(F)，嚴禁重火力轟炸民區！',
      midEvent: { turn: 4, zh: '【史實事件】巴基斯坦與馬來西亞聯合國維和裝甲車隊趕來接應（政治意志 +10%）。', en: 'Multinational UN armored relief convoy arrives (+10% Will).', effect: 'will_plus_10' },
      trumpCard: { nameZh: '小鳥直升機精準壓制', effect: 'will_heal', desc: '低空掩護撤離並穩定國內輿論 +15%（DEFCON -1）' },
      map: [
        'c.C..C.c',
        '.C.u..C.',
        '..C..C..',
        '.u....u.',
        '..C..C..',
        '.c....c.',
        '..F..F..',
        'c......c'
      ],
      pieces: [
        { type: 'c2', side: 'red', r: 0, c: 0 },
        { type: 'guerrilla', side: 'red', r: 0, c: 3 },
        { type: 'guerrilla', side: 'red', r: 1, c: 1 },
        { type: 'atgm', side: 'red', r: 1, c: 6 },
        { type: 'mech', side: 'red', r: 1, c: 4 },
        { type: 'c2', side: 'blue', r: 7, c: 4 },
        { type: 'vip', side: 'blue', r: 3, c: 2, domain: 'land' },
        { type: 'vip', side: 'blue', r: 4, c: 5, domain: 'land' },
        { type: 'vip', side: 'blue', r: 4, c: 2, domain: 'land' },
        { type: 'specops', side: 'blue', r: 4, c: 3 },
        { type: 'mech', side: 'blue', r: 5, c: 5 },
        { type: 'helo', side: 'blue', r: 6, c: 5 },
        { type: 'helo', side: 'blue', r: 6, c: 3 }
      ]
    },
    {
      id: 'grozny_1994', chapter: 4, isPuzzle: false, year: '1994', biome: 'urban',
      nameZh: '格羅茲尼跨年巷戰', missionType: 'insurgency', defconStart: 4, willStart: 70, turnLimit: 12,
      gimmick: '高樓廢墟(u)反戰車伏擊：主戰坦克無法進入廢墟(u)且易遭 ATGM 一擊破甲，務必以步兵與特戰先行清樓！',
      midEvent: { turn: 4, zh: '【史實事件】巷戰陷入僵持，步兵清樓戰術逐步取代單純裝甲衝鋒。', en: 'Urban combat shifts toward disciplined infantry-armor clearing.', effect: 'will_plus_5' },
      trumpCard: { nameZh: '步坦協同突擊令', effect: 'air_boost', desc: '重整所有前線單位作戰節奏（DEFCON -1）' },
      map: [
        'u..c..u.',
        '.u.C..u.',
        '..u..u..',
        'c..F...c',
        '..u..u..',
        '.c....c.',
        '........',
        'c..c...c'
      ],
      pieces: [
        { type: 'c2', side: 'red', r: 0, c: 3 },
        { type: 'atgm', side: 'red', r: 1, c: 1 },
        { type: 'atgm', side: 'red', r: 1, c: 6 },
        { type: 'guerrilla', side: 'red', r: 2, c: 2 },
        { type: 'guerrilla', side: 'red', r: 2, c: 5 },
        { type: 'c2', side: 'blue', r: 7, c: 3 },
        { type: 'mbt', side: 'blue', r: 6, c: 2 },
        { type: 'specops', side: 'blue', r: 5, c: 4 },
        { type: 'helo', side: 'blue', r: 6, c: 4 },
        { type: 'mech', side: 'blue', r: 5, c: 2 },
        { type: 'mech', side: 'blue', r: 5, c: 5 },
        { type: 'specops', side: 'blue', r: 5, c: 3 }
      ]
    },
    {
      id: 'allied_force', chapter: 4, isPuzzle: false, year: '1999', biome: 'steppe',
      nameZh: '巴爾幹空戰・隱形與雷達博弈', missionType: 'sead', defconStart: 4, willStart: 80, turnLimit: 11,
      gimmick: '隱形與機動防空對決：隱形機開火後會顯形 1 回合！務必配合 SEAD 與電子戰車拆除全部敵方 SAM。',
      midEvent: { turn: 4, zh: '【史實事件】敵軍低頻雷達短時開機捕獲隱形訊號，務必保護顯形中的隱形戰機！', en: 'Mobile VHF radar briefly tracks stealth signature—cover exposed jets!', effect: 'enemy_push' },
      trumpCard: { nameZh: 'EA-6B 徘徊者電戰壓制', effect: 'ew_pulse', desc: '強力電戰干擾使全部敵方 SAM 暫時熄滅 1 回合（DEFCON -1）' },
      map: [
        'm..R...m',
        '.f.B..f.',
        '..c..c..',
        'f..C...f',
        '........',
        '.m....m.',
        '........',
        'a......a'
      ],
      pieces: [
        { type: 'c2', side: 'red', r: 0, c: 4 },
        { type: 'sam', side: 'red', r: 1, c: 3 },
        { type: 'sam', side: 'red', r: 2, c: 5 },
        { type: 'ew', side: 'red', r: 2, c: 2 },
        { type: 'mbt', side: 'red', r: 2, c: 3 },
        { type: 'atgm', side: 'red', r: 2, c: 6 },
        { type: 'c2', side: 'blue', r: 7, c: 4 },
        { type: 'stealth', side: 'blue', r: 7, c: 0 },
        { type: 'sead', side: 'blue', r: 7, c: 7 },
        { type: 'ew', side: 'blue', r: 5, c: 3 },
        { type: 'ucav', side: 'blue', r: 6, c: 2 },
        { type: 'specops', side: 'blue', r: 6, c: 5 }
      ]
    },
    {
      id: 'thunder_run', chapter: 4, isPuzzle: false, year: '2003', biome: 'desert',
      nameZh: '巴格達雷霆突進', missionType: 'surgical', defconStart: 4, willStart: 80, turnLimit: 10,
      gimmick: '數位化高速裝甲穿插：沿開闊公路軸線直插巴格達國際機場(a)並擊毀防禦中樞。',
      midEvent: { turn: 3, zh: '【史實事件】藍軍數位追蹤系統鎖定公路缺口，裝甲縱隊加速推進！', en: 'Blue Force Tracker maps open highway corridor!', effect: 'air_boost' },
      trumpCard: { nameZh: 'A-10 近距空中支援', effect: 'cruise_strike', desc: '空中精準打擊公路兩側反戰車埋伏（DEFCON -1）' },
      map: [
        'c..a..c.',
        '..B..B..',
        '.C....C.',
        '........',
        '.u....u.',
        '........',
        '..c..c..',
        '........'
      ],
      pieces: [
        { type: 'c2', side: 'red', r: 0, c: 3 },
        { type: 'mbt', side: 'red', r: 1, c: 2 },
        { type: 'mbt', side: 'red', r: 1, c: 5 },
        { type: 'atgm', side: 'red', r: 2, c: 4 },
        { type: 'sam', side: 'red', r: 0, c: 5 },
        { type: 'c2', side: 'blue', r: 7, c: 3 },
        { type: 'mbt', side: 'blue', r: 6, c: 3 },
        { type: 'mbt', side: 'blue', r: 6, c: 4 },
        { type: 'mech', side: 'blue', r: 5, c: 2 },
        { type: 'sead', side: 'blue', r: 7, c: 0 },
        { type: 'helo', side: 'blue', r: 7, c: 6 }
      ]
    },

    // =========================================================================
    // CHAPTER 5: Counterinsurgency, Hybrid Warfare & Drone Dawn (2004–2020)
    // =========================================================================
    {
      id: 'fallujah', chapter: 5, isPuzzle: false, year: '2004', biome: 'urban',
      nameZh: '費盧傑第二戰役', missionType: 'insurgency', defconStart: 4, willStart: 80, turnLimit: 12,
      gimmick: '戰術無人機＋步工清剿：結合無人機破甲/偵察與步兵逐棟推進，同時保護市區平民格(C)。',
      midEvent: { turn: 4, zh: '【史實事件】營級戰術無人機傳回實時屋頂情資，我軍精度提升！', en: 'Battalion tactical UAVs stream live rooftop recon!', effect: 'air_boost' },
      trumpCard: { nameZh: '精準導引砲彈定點清除', effect: 'cruise_strike', desc: '無附帶傷害定點摧毀敵方據點（DEFCON -1）' },
      map: [
        'c.u..u.c',
        '..C..C..',
        '.u.F..u.',
        '..c..c..',
        '.C....C.',
        '..u..u..',
        '........',
        '.c....c.'
      ],
      pieces: [
        { type: 'c2', side: 'red', r: 0, c: 4 },
        { type: 'guerrilla', side: 'red', r: 1, c: 2 },
        { type: 'guerrilla', side: 'red', r: 2, c: 6 },
        { type: 'atgm', side: 'red', r: 2, c: 1 },
        { type: 'mech', side: 'red', r: 3, c: 4 },
        { type: 'c2', side: 'blue', r: 7, c: 4 },
        { type: 'ucav', side: 'blue', r: 6, c: 1 },
        { type: 'mech', side: 'blue', r: 6, c: 3 },
        { type: 'specops', side: 'blue', r: 6, c: 5 },
        { type: 'mbt', side: 'blue', r: 7, c: 2 },
        { type: 'helo', side: 'blue', r: 7, c: 6 }
      ]
    },
    {
      id: 'bint_jbeil', chapter: 5, isPuzzle: false, year: '2006', biome: 'desert',
      nameZh: '賓特朱拜勒混合戰', missionType: 'insurgency', defconStart: 4, willStart: 78, turnLimit: 12,
      gimmick: '多層地道(T)＋現代 ATGM：敵方善用地道瞬移與串聯反戰車飛彈，先以特戰封鎖坑道口！',
      midEvent: { turn: 4, zh: '【史實事件】敵方透過隱蔽坑道增援前線反戰車小組！', en: 'Defenders shift ATGM teams through subterranean tunnels.', effect: 'enemy_push' },
      trumpCard: { nameZh: '鑽地精準彈藥打擊', effect: 'cruise_strike', desc: '精準摧毀敵方地下工事防禦節點（DEFCON -1）' },
      map: [
        'm.T..T.m',
        '..u..u..',
        '.c....c.',
        '..T..T..',
        '.f....f.',
        '........',
        '.B....B.',
        '........'
      ],
      pieces: [
        { type: 'c2', side: 'red', r: 0, c: 4 },
        { type: 'atgm', side: 'red', r: 1, c: 2 },
        { type: 'atgm', side: 'red', r: 1, c: 5 },
        { type: 'guerrilla', side: 'red', r: 0, c: 2 },
        { type: 'guerrilla', side: 'red', r: 3, c: 5 },
        { type: 'c2', side: 'blue', r: 7, c: 4 },
        { type: 'mbt', side: 'blue', r: 6, c: 2 },
        { type: 'mbt', side: 'blue', r: 6, c: 5 },
        { type: 'specops', side: 'blue', r: 5, c: 2 },
        { type: 'ucav', side: 'blue', r: 6, c: 0 },
        { type: 'mech', side: 'blue', r: 5, c: 5 }
      ]
    },
    {
      id: 'gulf_aden', chapter: 5, isPuzzle: false, year: '2008', biome: 'maritime',
      nameZh: '亞丁灣跨國反海盜護航', missionType: 'airlift', goalCount: 2, defconStart: 5, willStart: 90, turnLimit: 14,
      gimmick: '跨國海上公共財護航：保護 2 艘商船(VIP)沿 IRTC 走廊安全抵達西側港口(F)。',
      midEvent: { turn: 3, zh: '【史實事件】多國海軍情資網同步標定海盜母船動向（政治意志 +10%）。', en: 'Multinational IRTC intel flags pirate skiffs (+10% Will).', effect: 'will_plus_10' },
      trumpCard: { nameZh: '特戰小艇登臨驅離', effect: 'cruise_strike', desc: '快速攔截並制伏敵方襲擊快艇（DEFCON -1）' },
      map: [
        '~~~~~~~~',
        '~~~F~~~~',
        '~~~~~~~~',
        '~~~b~~~~',
        '~~~~~~~~',
        '~~~F~~~~',
        '~~~~~~~~',
        '~~~b~~~~'
      ],
      pieces: [
        { type: 'c2', side: 'red', r: 0, c: 2, domain: 'sea', armor: true },
        { type: 'missile_boat', side: 'red', r: 0, c: 0 },
        { type: 'missile_boat', side: 'red', r: 4, c: 0 },
        { type: 'c2', side: 'blue', r: 7, c: 7, domain: 'sea', armor: true },
        { type: 'vip', side: 'blue', r: 1, c: 5, domain: 'sea' },
        { type: 'vip', side: 'blue', r: 3, c: 5, domain: 'sea' },
        { type: 'vip', side: 'blue', r: 5, c: 5, domain: 'sea' },
        { type: 'aegis', side: 'blue', r: 1, c: 4 },
        { type: 'aegis', side: 'blue', r: 5, c: 4 },
        { type: 'helo', side: 'blue', r: 3, c: 4 }
      ]
    },
    {
      id: 'mosul', chapter: 5, isPuzzle: false, year: '2016', biome: 'urban',
      nameZh: '摩蘇爾都市解放戰', missionType: 'insurgency', defconStart: 4, willStart: 75, turnLimit: 12,
      gimmick: '商用無人機巷戰初登場：善用電子戰干擾車(EW)切斷敵方改裝無人機群，保護密集民區(C)！',
      midEvent: { turn: 4, zh: '【史實事件】反無人機干擾裝備運抵前線，我方電子戰效能強化！', en: 'Counter-UAS jammers reach frontline urban squads.', effect: 'will_plus_5' },
      trumpCard: { nameZh: '全城反無人機電磁傘', effect: 'ew_pulse', desc: '電磁脈衝癱瘓敵方空中與無人機系統（DEFCON -1）' },
      map: [
        'c.C..c.C',
        '..u..u..',
        '.C.c..C.',
        '..~..~..',
        '.c.F..c.',
        '..C..C..',
        '........',
        'c..R...c'
      ],
      pieces: [
        { type: 'c2', side: 'red', r: 0, c: 5 },
        { type: 'ucav', side: 'red', r: 1, c: 1 },
        { type: 'mech', side: 'red', r: 1, c: 6 },
        { type: 'guerrilla', side: 'red', r: 2, c: 3 },
        { type: 'atgm', side: 'red', r: 2, c: 5 },
        { type: 'c2', side: 'blue', r: 7, c: 4 },
        { type: 'ew', side: 'blue', r: 6, c: 3 },
        { type: 'mech', side: 'blue', r: 6, c: 5 },
        { type: 'specops', side: 'blue', r: 5, c: 4 },
        { type: 'mbt', side: 'blue', r: 6, c: 1 },
        { type: 'helo', side: 'blue', r: 6, c: 6 },
        { type: 'ucav', side: 'blue', r: 7, c: 6 }
      ]
    },
    {
      id: 'hormuz', chapter: 5, isPuzzle: false, year: '2019', biome: 'maritime',
      nameZh: '荷姆茲海峽護航危機', missionType: 'brinkmanship', defconStart: 2, willStart: 85, turnLimit: 10,
      gimmick: '海峽灰色地帶降溫（DEFCON 2）：嚴禁擊沉敵方旗艦！以神盾艦佔領 2 處海峽安全節點(F)或包圍逼退敵艦！',
      midEvent: { turn: 4, zh: '【史實事件】海事 AIS 衛星監控透明化，國際航運險情降溫（政治意志 +10%）。', en: 'Satellite AIS monitoring eases Strait of Hormuz tensions (+10% Will).', effect: 'will_plus_10' },
      trumpCard: { nameZh: '海峽戒備升級', effect: 'defcon_warn', desc: '警告：在 DEFCON 2 動用戰略王牌將立刻觸發 DEFCON 1 危機失控！' },
      map: [
        'm.b~~~b.',
        '~~F~~~F~',
        '~~~~x~~~',
        '~~~~~~~~',
        '~~x~~~~~',
        '~~~~~~~~',
        '~b~~~~~b',
        '~~~~~~~~'
      ],
      pieces: [
        { type: 'c2', side: 'red', r: 0, c: 4, domain: 'sea', armor: true, brinkTarget: true },
        { type: 'missile_boat', side: 'red', r: 1, c: 3 },
        { type: 'missile_boat', side: 'red', r: 1, c: 5 },
        { type: 'c2', side: 'blue', r: 7, c: 4, domain: 'sea', armor: true },
        { type: 'aegis', side: 'blue', r: 5, c: 4 },
        { type: 'aegis', side: 'blue', r: 6, c: 2 },
        { type: 'aegis', side: 'blue', r: 6, c: 5 },
        { type: 'helo', side: 'blue', r: 5, c: 3 },
        { type: 'helo', side: 'blue', r: 5, c: 5 },
        { type: 'ew', side: 'blue', r: 6, c: 1 }
      ]
    },
    {
      id: 'nagorno_2020', chapter: 5, isPuzzle: false, year: '2020', biome: 'steppe',
      nameZh: '納卡衝突・無人機革命', missionType: 'sead', defconStart: 4, willStart: 80, turnLimit: 11,
      gimmick: '低成本無人機獵殺：察打無人機(UCAV)可破裝甲且陣亡不扣政治意志！先清掉防空再獵殺敵軍裝甲。',
      midEvent: { turn: 3, zh: '【史實事件】改裝誘餌機暴露敵軍防空位置，我方無人機中隊全面就緒！', en: 'Decoy planes reveal SAM positions; UCAV squadrons surge!', effect: 'air_boost' },
      trumpCard: { nameZh: '巡飛彈蜂群飽和打擊', effect: 'cruise_strike', desc: '巡飛彈直接貫穿敵方防空或重甲單位（DEFCON -1）' },
      map: [
        'm..m..m.',
        '..B..B..',
        'm......m',
        '..R..B..',
        '........',
        '.m....m.',
        '........',
        'a..a...a'
      ],
      pieces: [
        { type: 'c2', side: 'red', r: 0, c: 4, armor: true },
        { type: 'sam', side: 'red', r: 0, c: 2 },
        { type: 'sam', side: 'red', r: 0, c: 5 },
        { type: 'ew', side: 'red', r: 1, c: 4 },
        { type: 'sam', side: 'red', r: 1, c: 2 },
        { type: 'sam', side: 'red', r: 1, c: 5 },
        { type: 'sam', side: 'red', r: 2, c: 2 },
        { type: 'helo', side: 'red', r: 2, c: 4 },
        { type: 'mbt', side: 'red', r: 2, c: 3 },
        { type: 'mlrs', side: 'red', r: 2, c: 5 },
        { type: 'c2', side: 'blue', r: 7, c: 4 },
        { type: 'sead', side: 'blue', r: 7, c: 0 },
        { type: 'ucav', side: 'blue', r: 6, c: 2 },
        { type: 'ucav', side: 'blue', r: 6, c: 5 },
        { type: 'ew', side: 'blue', r: 6, c: 3 },
        { type: 'specops', side: 'blue', r: 5, c: 4 }
      ]
    },

    // =========================================================================
    // CHAPTER 6: Contemporary EW, USVs & Multi-Domain Operations (2022–2025)
    // =========================================================================
    {
      id: 'antonov_airport', chapter: 6, isPuzzle: false, year: '2022', biome: 'steppe',
      nameZh: '安東諾夫機場空降攻防', missionType: 'ceasefire', defconStart: 4, willStart: 80, turnLimit: 11,
      gimmick: '跑道爭奪戰：敵方直升機機降搶佔跑道(a/F)，立即以防空網與遠程精準火箭封鎖反擊並奪回據點！',
      midEvent: { turn: 3, zh: '【史實事件】遠程砲兵鎖定跑道中線，阻止重型運輸機降落！', en: 'Artillery interdicts the runway, blocking heavy transport landings.', effect: 'will_plus_10' },
      trumpCard: { nameZh: '海馬斯精準砲兵反制', effect: 'cruise_strike', desc: '遠程精準火箭打擊機場敵軍核心（DEFCON -1）' },
      map: [
        'f..a..f.',
        '..F..F..',
        'f..a...f',
        '....c...',
        '.f....f.',
        '..B..B..',
        '........',
        'c..R...c'
      ],
      pieces: [
        { type: 'c2', side: 'red', r: 0, c: 3 },
        { type: 'helo', side: 'red', r: 1, c: 2 },
        { type: 'helo', side: 'red', r: 1, c: 5 },
        { type: 'specops', side: 'red', r: 2, c: 3 },
        { type: 'mech', side: 'red', r: 2, c: 4 },
        { type: 'c2', side: 'blue', r: 7, c: 4 },
        { type: 'sam', side: 'blue', r: 5, c: 2 },
        { type: 'mlrs', side: 'blue', r: 6, c: 5 },
        { type: 'mbt', side: 'blue', r: 5, c: 5 },
        { type: 'mech', side: 'blue', r: 5, c: 3 },
        { type: 'ucav', side: 'blue', r: 6, c: 1 }
      ]
    },
    {
      id: 'black_sea_usv', chapter: 6, isPuzzle: false, year: '2023', biome: 'maritime',
      nameZh: '黑海無人艇不對稱對決', missionType: 'anti_ship', defconStart: 4, willStart: 85, turnLimit: 11,
      gimmick: '無人艇群海上拒止：以多艘低成本無人快艇(FAC)與察打無人機包抄並擊沉敵方重甲旗艦！',
      midEvent: { turn: 4, zh: '【史實事件】衛星導引無人艇群突破港口防雷網，重開糧食航運走廊！', en: 'Satellite-guided USVs breach harbor barriers!', effect: 'air_boost' },
      trumpCard: { nameZh: '岸基海王星反艦齊射', effect: 'cruise_strike', desc: '岸基反艦飛彈重創敵方護衛艦（DEFCON -1）' },
      map: [
        'c.b~~~b.',
        '~~~~~~~~',
        '~~~b~~~~',
        '~~~~~~~~',
        '~~~~~~~~',
        '~~~~~b~~',
        '~~~~~~~~',
        'b..R...b'
      ],
      pieces: [
        { type: 'c2', side: 'red', r: 0, c: 4, domain: 'sea', armor: true },
        { type: 'helo', side: 'red', r: 1, c: 2 },
        { type: 'ew', side: 'red', r: 1, c: 3, domain: 'sea' },
        { type: 'aegis', side: 'red', r: 2, c: 2 },
        { type: 'aegis', side: 'red', r: 2, c: 6 },
        { type: 'missile_boat', side: 'red', r: 3, c: 2 },
        { type: 'missile_boat', side: 'red', r: 3, c: 4 },
        { type: 'missile_boat', side: 'red', r: 3, c: 6 },
        { type: 'helo', side: 'red', r: 1, c: 6 },
        { type: 'c2', side: 'blue', r: 7, c: 3, domain: 'land' },
        { type: 'missile_boat', side: 'blue', r: 6, c: 1 },
        { type: 'missile_boat', side: 'blue', r: 6, c: 5 },
        { type: 'ucav', side: 'blue', r: 6, c: 7 }
      ]
    },
    {
      id: 'ew_fpv_front', chapter: 6, isPuzzle: false, year: '2023', biome: 'steppe',
      nameZh: '密集雷區與 FPV 電戰前線', missionType: 'sead', defconStart: 4, willStart: 80, turnLimit: 12,
      gimmick: '全頻譜電子戰：密集雷區(x)阻隔裝甲，推進電子戰車(EW)反制敵方無人機群，再用特戰與精準火力破防！',
      midEvent: { turn: 4, zh: '【史實事件】前線啟用跳頻電子干擾，敵方 FPV 訊號大幅衰減！', en: 'Frequency-hopping EW blankets the front against FPV drones.', effect: 'ew_pulse' },
      trumpCard: { nameZh: '精準導引排雷與反砲兵', effect: 'cruise_strike', desc: '反砲兵雷達鎖定並摧毀敵方防空/砲兵（DEFCON -1）' },
      map: [
        '..B..B..',
        '....R...',
        '.x.x..x.',
        '........',
        '.x..x.x.',
        '........',
        '..B..B..',
        '........'
      ],
      pieces: [
        { type: 'c2', side: 'red', r: 0, c: 4 },
        { type: 'sam', side: 'red', r: 1, c: 2 },
        { type: 'sam', side: 'red', r: 1, c: 5 },
        { type: 'ucav', side: 'red', r: 2, c: 4 },
        { type: 'ew', side: 'red', r: 1, c: 6 },
        { type: 'mbt', side: 'red', r: 1, c: 3 },
        { type: 'c2', side: 'blue', r: 7, c: 4 },
        { type: 'ew', side: 'blue', r: 5, c: 3 },
        { type: 'specops', side: 'blue', r: 5, c: 2 },
        { type: 'sead', side: 'blue', r: 7, c: 0 },
        { type: 'mlrs', side: 'blue', r: 6, c: 5 },
        { type: 'ucav', side: 'blue', r: 6, c: 1 }
      ]
    },
    {
      id: 'red_sea_aegis', chapter: 6, isPuzzle: false, year: '2024', biome: 'maritime',
      nameZh: '紅海神盾防空攔截', missionType: 'anti_ship', defconStart: 4, willStart: 85, turnLimit: 11,
      gimmick: '艦隊防空反導傘：善用兩艘神盾驅逐艦自帶的 2 格防空圈攔截來襲無人機，同時反制敵方飛彈發射平台！',
      midEvent: { turn: 4, zh: '【史實事件】多國驅逐艦協同共享雷達圖資，防空攔截冷卻刷新！', en: 'Coalition destroyers link air-defense radar tracks!', effect: 'air_boost' },
      trumpCard: { nameZh: '標準三型區域防空反擊', effect: 'cruise_strike', desc: '精準攔截並摧毀敵方飛彈快艇/無人機基地（DEFCON -1）' },
      map: [
        'm.b~~~b.',
        '~~O~~~~~',
        '~~~~~~~~',
        '~~~~~~b~',
        '~~~~~~~~',
        '~b~~~~~~',
        '~~~~~~~~',
        '~~~F~~~~'
      ],
      pieces: [
        { type: 'c2', side: 'red', r: 0, c: 4, domain: 'sea', armor: true },
        { type: 'ucav', side: 'red', r: 1, c: 2 },
        { type: 'ucav', side: 'red', r: 1, c: 6 },
        { type: 'missile_boat', side: 'red', r: 2, c: 3 },
        { type: 'missile_boat', side: 'red', r: 2, c: 5 },
        { type: 'c2', side: 'blue', r: 7, c: 4, domain: 'sea', armor: true },
        { type: 'aegis', side: 'blue', r: 5, c: 2 },
        { type: 'aegis', side: 'blue', r: 5, c: 5 },
        { type: 'missile_boat', side: 'blue', r: 6, c: 3 },
        { type: 'sead', side: 'blue', r: 6, c: 6 }
      ]
    },
    {
      id: 'highland_standoff', chapter: 6, isPuzzle: false, year: '2024', biome: 'snow',
      nameZh: '現代高原邊境危機降溫', missionType: 'brinkmanship', defconStart: 2, willStart: 85, turnLimit: 10,
      gimmick: '極高海拔核威懾降溫（DEFCON 2）：嚴禁摧毀敵方指揮所！搶佔 2 處高原制高點(F)建立脫離接觸緩衝區！',
      midEvent: { turn: 4, zh: '【史實事件】雙方軍長級會談達成共識，建立緩衝區（政治意志 +10%）。', en: 'Corps-commander talks establish buffer zone (+10% Will).', effect: 'will_plus_10' },
      trumpCard: { nameZh: '高原戰備升級', effect: 'defcon_warn', desc: '警告：在 DEFCON 2 動用戰略王牌將立刻推升至 DEFCON 1 核戰失控！' },
      map: [
        'mm..R.mm',
        'm..m...m',
        '.m.F..m.',
        'm......m',
        '.m..F.m.',
        'm..m...m',
        'm......m',
        'mm..R.mm'
      ],
      pieces: [
        { type: 'c2', side: 'red', r: 0, c: 3, brinkTarget: true },
        { type: 'mech', side: 'red', r: 1, c: 4 },
        { type: 'atgm', side: 'red', r: 2, c: 5 },
        { type: 'ucav', side: 'red', r: 1, c: 2 },
        { type: 'c2', side: 'blue', r: 7, c: 4 },
        { type: 'specops', side: 'blue', r: 6, c: 2 },
        { type: 'mech', side: 'blue', r: 6, c: 5 },
        { type: 'ew', side: 'blue', r: 6, c: 3 },
        { type: 'atgm', side: 'blue', r: 5, c: 4 }
      ]
    },
    {
      id: 'multidomain_2025', chapter: 6, isPuzzle: false, year: '2025', biome: 'steppe',
      nameZh: '終章：2025 多域聯合作戰演習', missionType: 'surgical', defconStart: 4, willStart: 85, turnLimit: 12,
      gimmick: '終極多域大考：整合電子戰(EW)、SEAD、隱形機、無人機、特戰雷射標定與 HIMARS 全圖斬首！',
      midEvent: { turn: 4, zh: '【演習動態】低軌衛星星座即時回傳戰場態勢，全軍精準冷卻重置！', en: 'LEO satellite constellation refreshes targeting kill-chain!', effect: 'air_boost' },
      trumpCard: { nameZh: '多域極音速精準打擊', effect: 'cruise_strike', desc: '跨越防空網直接摧毀敵方高價值節點（DEFCON -1）' },
      map: [
        'a.R..B.a',
        '.T....T.',
        '..C..c..',
        '~b....b~',
        '........',
        '.T....T.',
        '..B..B..',
        'a..R...a'
      ],
      pieces: [
        { type: 'c2', side: 'red', r: 0, c: 4 },
        { type: 'sam', side: 'red', r: 1, c: 2 },
        { type: 'ew', side: 'red', r: 1, c: 5 },
        { type: 'mbt', side: 'red', r: 2, c: 4 },
        { type: 'ucav', side: 'red', r: 2, c: 1 },
        { type: 'atgm', side: 'red', r: 2, c: 6 },
        { type: 'c2', side: 'blue', r: 7, c: 4 },
        { type: 'stealth', side: 'blue', r: 7, c: 0 },
        { type: 'sead', side: 'blue', r: 7, c: 7 },
        { type: 'specops', side: 'blue', r: 5, c: 1 },
        { type: 'mlrs', side: 'blue', r: 6, c: 5 },
        { type: 'ew', side: 'blue', r: 6, c: 2 },
        { type: 'mbt', side: 'blue', r: 6, c: 3 }
      ]
    },

    // =========================================================================
    // 6 TACTICAL TEACHING PUZZLES (Chapter 0)
    // =========================================================================
    {
      id: 'pz_combo_2ap', chapter: 0, isPuzzle: true, year: 'DRILL 01', biome: 'desert',
      nameZh: '教學 1：2 AP 雷射標定全圖斬首', missionType: 'surgical', defconStart: 4, willStart: 90, turnLimit: 4,
      gimmick: '第 1 AP：特種部隊(SPEC)移至敵方指揮中心旁觸發雷射標定 → 第 2 AP：後方 HIMARS(MLRS)全圖精準斬首！',
      midEvent: { turn: 3, zh: '【教官提示】特戰移動相鄰敵軍即自動標定，MLRS 隨後可無視距離直接點擊標定紅心！', en: 'Tip: Move SPEC adjacent to HQ, then fire MLRS across the map!', effect: 'will_plus_5' },
      trumpCard: { nameZh: '演習火力支援', effect: 'air_boost', desc: '重置行動冷卻（DEFCON -1）' },
      map: [
        '..m..m..',
        '........',
        '.m.m.m..',
        '........',
        '........',
        '..B..B..',
        '........',
        '....R...'
      ],
      pieces: [
        { type: 'c2', side: 'red', r: 0, c: 4 },
        { type: 'mbt', side: 'red', r: 1, c: 3 },
        { type: 'c2', side: 'blue', r: 7, c: 4 },
        { type: 'specops', side: 'blue', r: 2, c: 4 },
        { type: 'mlrs', side: 'blue', r: 7, c: 1 }
      ]
    },
    {
      id: 'pz_sead_sam', chapter: 0, isPuzzle: true, year: 'DRILL 02', biome: 'steppe',
      nameZh: '教學 2：SEAD 拆防空＋直升機機降', missionType: 'ceasefire', defconStart: 4, willStart: 90, turnLimit: 4,
      gimmick: '第 1 AP：用 SEAD 反輻射戰機摧毀紅色防空圈中心的 SAM → 第 2 AP：直升機安全飛入據點(F)！',
      midEvent: { turn: 3, zh: '【教官提示】SEAD 免疫 SAM 首次攔截，先清掉 SAM 再派直升機進入紅圈。', en: 'Tip: SEAD survives SAM overwatch—kill SAM first!', effect: 'will_plus_5' },
      trumpCard: { nameZh: '電子壓制支援', effect: 'ew_pulse', desc: '使敵方 SAM 暫時熄滅 1 回合（DEFCON -1）' },
      map: [
        '........',
        '...F....',
        '..f..f..',
        '........',
        'f......f',
        '........',
        'a......a',
        '........'
      ],
      pieces: [
        { type: 'c2', side: 'red', r: 0, c: 7 },
        { type: 'sam', side: 'red', r: 2, c: 3 },
        { type: 'c2', side: 'blue', r: 7, c: 4 },
        { type: 'sead', side: 'blue', r: 5, c: 0 },
        { type: 'helo', side: 'blue', r: 3, c: 3 }
      ]
    },
    {
      id: 'pz_atgm_armor', chapter: 0, isPuzzle: true, year: 'DRILL 03', biome: 'desert',
      nameZh: '教學 3：ATGM 貫穿 2 HP 複合裝甲', missionType: 'surgical', defconStart: 4, willStart: 90, turnLimit: 4,
      gimmick: '敵方主戰坦克擁有藍盾 2 HP 複合裝甲！使用 ATGM 反戰車飛彈破甲一擊必殺，再開路摧毀敵方指揮。',
      midEvent: { turn: 3, zh: '【教官提示】ATGM 的超視距飛彈無視複合裝甲直接擊毀重甲坦克！', en: 'Tip: ATGM missiles pierce 2 HP Composite Armor in one shot!', effect: 'will_plus_5' },
      trumpCard: { nameZh: '反裝甲火力加強', effect: 'air_boost', desc: '重置冷卻（DEFCON -1）' },
      map: [
        '........',
        '..B..B..',
        '........',
        '.u....u.',
        '........',
        '........',
        '........',
        '........'
      ],
      pieces: [
        { type: 'c2', side: 'red', r: 0, c: 3 },
        { type: 'mbt', side: 'red', r: 2, c: 3 },
        { type: 'c2', side: 'blue', r: 7, c: 3 },
        { type: 'atgm', side: 'blue', r: 4, c: 3 },
        { type: 'mbt', side: 'blue', r: 5, c: 3 }
      ]
    },
    {
      id: 'pz_ew_drone', chapter: 0, isPuzzle: true, year: 'DRILL 04', biome: 'urban',
      nameZh: '教學 4：電子戰車癱瘓無人機群', missionType: 'survive', defconStart: 4, willStart: 90, turnLimit: 4,
      gimmick: '敵方察打無人機逼近指揮部！將電子戰車(EW)移至無人機 2 格內，紫藍干擾區將令其失聯墜毀！',
      midEvent: { turn: 3, zh: '【教官提示】進入敵方 EW 干擾區的無人機無法攻擊且在回合結束自動墜毀！', en: 'Tip: Move EW within 2 tiles of UCAVs to crash them at turn end!', effect: 'will_plus_5' },
      trumpCard: { nameZh: '電磁干擾脈衝', effect: 'ew_pulse', desc: '全圖干擾脈衝（DEFCON -1）' },
      map: [
        'c......c',
        '........',
        '..c..c..',
        '........',
        '..c..c..',
        '........',
        '........',
        'c..R...c'
      ],
      pieces: [
        { type: 'c2', side: 'red', r: 0, c: 4 },
        { type: 'ucav', side: 'red', r: 3, c: 2 },
        { type: 'ucav', side: 'red', r: 3, c: 5 },
        { type: 'c2', side: 'blue', r: 7, c: 4 },
        { type: 'ew', side: 'blue', r: 6, c: 3 },
        { type: 'mech', side: 'blue', r: 6, c: 4 }
      ]
    },
    {
      id: 'pz_tunnel_ambush', chapter: 0, isPuzzle: true, year: 'DRILL 05', biome: 'jungle',
      nameZh: '教學 5：地下坑道瞬移繞後斬首', missionType: 'surgical', defconStart: 4, willStart: 90, turnLimit: 4,
      gimmick: '正面佈滿雷區(x)！讓特種部隊或游擊隊站在坑道(T)格，點擊後方空置的 T 格瞬間穿越至敵後！',
      midEvent: { turn: 3, zh: '【教官提示】站在 T 格上時，所有其他空置 T 格都會亮起金色瞬移圓圈！', en: 'Tip: Standing on T lets SPEC/GUER teleport to any open T tile!', effect: 'will_plus_5' },
      trumpCard: { nameZh: '地下滲透支援', effect: 'air_boost', desc: '重置行動狀態（DEFCON -1）' },
      map: [
        'f.T..f..',
        '........',
        'xxxxxxxx',
        '........',
        '........',
        'f.T..f..',
        '........',
        '........'
      ],
      pieces: [
        { type: 'c2', side: 'red', r: 0, c: 3 },
        { type: 'sam', side: 'red', r: 0, c: 4 },
        { type: 'mbt', side: 'red', r: 1, c: 4 },
        { type: 'c2', side: 'blue', r: 7, c: 3 },
        { type: 'specops', side: 'blue', r: 5, c: 2 },
        { type: 'guerrilla', side: 'blue', r: 6, c: 2 },
        { type: 'mlrs', side: 'blue', r: 7, c: 6 }
      ]
    },
    {
      id: 'pz_cuba_brink', chapter: 0, isPuzzle: true, year: 'DRILL 06', biome: 'maritime',
      nameZh: '教學 6：古巴危機零開火包圍逼退', missionType: 'brinkmanship', defconStart: 2, willStart: 90, turnLimit: 4,
      gimmick: 'DEFCON 2 教學：切勿向敵方貨輪(VIP)開火！將兩艘神盾驅逐艦移至其相鄰格包圍隔離，迫使敵船無傷折返！',
      midEvent: { turn: 3, zh: '【教官提示】只要有 2 艘我方單位與敵方 VIP 相鄰，即完成無殺傷隔離勝利！', en: 'Tip: Place 2 friendly ships adjacent to the red VIP without firing!', effect: 'will_plus_10' },
      trumpCard: { nameZh: '核戒備警告', effect: 'defcon_warn', desc: '警告：在 DEFCON 2 動用將觸發 DEFCON 1！' },
      map: [
        '~~~~~~~~',
        '~~~~~~~~',
        '~~~b~~~~',
        '~~~~~~~~',
        '~~~~~~~~',
        '~~~~b~~~',
        '~~~~~~~~',
        '~~~~~~~~'
      ],
      pieces: [
        { type: 'c2', side: 'red', r: 0, c: 7, domain: 'sea', armor: true },
        { type: 'vip', side: 'red', r: 3, c: 4, domain: 'sea', brinkTarget: true },
        { type: 'c2', side: 'blue', r: 7, c: 0, domain: 'sea', armor: true },
        { type: 'aegis', side: 'blue', r: 5, c: 3 },
        { type: 'aegis', side: 'blue', r: 5, c: 5 }
      ]
    }
  ];

  global.CHAPTERS = CHAPTERS;
  global.CAMPAIGNS = CAMPAIGNS;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { CHAPTERS, CAMPAIGNS };
  }
})(typeof window !== 'undefined' ? window : globalThis);
