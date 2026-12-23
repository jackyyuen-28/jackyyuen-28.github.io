/* Aetheria Rails: Natural Philosophy 2D ARPG - Data & Bilingual Dictionary */
window.GAME_DATA = {
  ASSET_PATHS: {
    portraits: {
      noa: "assets/portraits/noa.jpg",
      heinrich: "assets/portraits/heinrich.jpg",
      selena: "assets/portraits/selena.jpg",
      fio: "assets/portraits/fio.jpg",
      shadow_golem: "assets/portraits/shadow_golem.jpg",
      mist_wraith: "assets/portraits/mist_wraith.jpg",
      kant_automaton: "assets/portraits/kant_automaton.jpg",
      sovereign_stasis: "assets/portraits/sovereign_stasis.jpg",
      npc_ananda: "assets/portraits/npc_ananda.jpg",
      npc_ratu: "assets/portraits/npc_ratu.jpg",
      npc_amadou: "assets/portraits/npc_amadou.jpg",
      npc_anne: "assets/portraits/npc_anne.jpg",
      npc_old_sisyphus: "assets/portraits/npc_old_sisyphus.jpg",
      rival_bentham: "assets/portraits/rival_bentham.jpg",
      rival_isolde: "assets/portraits/rival_isolde.jpg",
      rival_gongshu: "assets/portraits/rival_gongshu.jpg"
    },
    sprites: {
      noa: "assets/sprites/noa.png",
      heinrich: "assets/sprites/heinrich.png",
      selena: "assets/sprites/selena.png",
      fio: "assets/sprites/fio.png",
      shadow_golem: "assets/sprites/shadow_golem.png",
      mist_wraith: "assets/sprites/mist_wraith.png",
      kant_automaton: "assets/sprites/kant_automaton.png",
      sovereign_stasis: "assets/sprites/sovereign_stasis.png",
      mob_black_slime: "assets/sprites/mob_black_slime.png",
      mob_chinese_room_puppet: "assets/sprites/mob_chinese_room_puppet.png",
      mob_selknam_stalker: "assets/sprites/mob_selknam_stalker.png",
      mob_zeno_scarab: "assets/sprites/mob_zeno_scarab.png",
      train_overworld: "assets/sprites/train_overworld.png",
      rival_trains: "assets/sprites/rival_trains.png"
    },
    props: {
      boulder: "assets/tiles/prop_boulder_rune.png",
      prism: "assets/tiles/prop_prism_pedestal.png",
      cracked_wall: "assets/tiles/prop_cracked_wall.png",
      chest: "assets/tiles/prop_treasure_chest.png"
    },
    circles: {
      meadow: "assets/tiles/circle_meadow_optical.png",
      silvermoon: "assets/tiles/circle_silvermoon_mycelium.png",
      ironforge: "assets/tiles/circle_ironforge_sona.png",
      astral: "assets/tiles/circle_astral_sami.png"
    },
    tiles: {
      meadow: "assets/tiles/tile_meadow_grass.png",
      plaza: "assets/tiles/tile_plaza_stone.png",
      volcanic: "assets/tiles/tile_volcanic_forge.png",
      frost: "assets/tiles/tile_frosthold_ice.png"
    },
    backgrounds: {
      title: "assets/backgrounds/title_keyart.jpg",
      world_map: "assets/backgrounds/world_map_parchment.jpg",
      emerald_meadow: "assets/backgrounds/bg_emerald_meadow.jpg",
      silvermoon_woods: "assets/backgrounds/bg_silvermoon_woods.jpg",
      ironforge_gorge: "assets/backgrounds/bg_ironforge_gorge.jpg",
      frosthold_trench: "assets/backgrounds/bg_frosthold_trench.jpg",
      astral_citadel: "assets/backgrounds/bg_astral_citadel.jpg",
      interior_observatory: "assets/backgrounds/interior_observatory_library.jpg",
      interior_salon: "assets/backgrounds/interior_sahelian_salon.jpg",
      interior_engine: "assets/backgrounds/interior_engine_room.jpg",
      ending_empiricism: "assets/backgrounds/ending_empiricism.jpg",
      ending_symbiosis: "assets/backgrounds/ending_symbiosis.jpg",
      ending_sisyphus: "assets/backgrounds/ending_sisyphus.jpg"
    },
    relics: {
      prism_of_truth: "assets/icons/relic_prism_of_truth.png",
      occams_edge: "assets/icons/relic_occams_edge.png",
      carnot_core: "assets/icons/relic_carnot_core.png",
      astral_quipu: "assets/icons/relic_astral_quipu.png"
    },
    quipu: {
      doubt: "assets/icons/quipu_doubt.png",
      occam: "assets/icons/quipu_occam.png",
      symmetry: "assets/icons/quipu_symmetry.png",
      stoic: "assets/icons/quipu_stoic.png"
    },
    chess: {
      gold_king: "assets/icons/chess_gold_king.png",
      gold_queen: "assets/icons/chess_gold_queen.png",
      gold_rook: "assets/icons/chess_gold_rook.png",
      gold_knight: "assets/icons/chess_gold_knight.png",
      stasis_king: "assets/icons/chess_stasis_king.png",
      stasis_queen: "assets/icons/chess_stasis_queen.png",
      stasis_rook: "assets/icons/chess_stasis_rook.png",
      stasis_knight: "assets/icons/chess_stasis_knight.png"
    },
    audio: {
      main: "assets/audio/bgm_main_theme.mp3",
      boss: "assets/audio/bgm_boss_duel.mp3"
    }
  },

  PARTY: [
    {
      id: "noa",
      name: { zh: "諾亞", en: "Noa" },
      role: { zh: "星軌列車長 / 羅盤法杖", en: "Conductor / Compass-Staff" },
      chessPiece: "gold_king",
      maxHp: 120,
      maxMp: 100,
      atk: 20,
      speed: 210,
      weaponType: "beam",
      bio: { zh: "歐亞血統的 INTJ 列車長，相信可否證的觀察與理性的光束。", en: "Eurasian INTJ conductor trusting falsifiable observation and rational light." }
    },
    {
      id: "heinrich",
      name: { zh: "海因里希", en: "Heinrich" },
      role: { zh: "重裝槍盾騎士 / 城堡", en: "Spear-Shield Knight / Rook" },
      chessPiece: "gold_rook",
      maxHp: 180,
      maxMp: 60,
      atk: 26,
      speed: 175,
      weaponType: "melee",
      bio: { zh: "老練的騎士，守護隊伍與不可違背的誓約。", en: "Veteran knight guarding the party and categorical vows." }
    },
    {
      id: "selena",
      name: { zh: "賽蓮娜", en: "Selena" },
      role: { zh: "自然哲學家 / 星盤", en: "Naturalist Philosopher / Astrolabe" },
      chessPiece: "gold_queen",
      maxHp: 100,
      maxMp: 140,
      atk: 18,
      speed: 195,
      weaponType: "arc",
      bio: { zh: "融合日越意象的博物哲學家，聆聽菌絲與星象的共鳴。", en: "Naturalist philosopher with Japanese-Vietnamese motifs attuned to mycelia and stars." }
    },
    {
      id: "fio",
      name: { zh: "菲歐", en: "Fio" },
      role: { zh: "發條機關師 / 扳手", en: "Clockwork Engineer / Knight" },
      chessPiece: "gold_knight",
      maxHp: 130,
      maxMp: 90,
      atk: 22,
      speed: 225,
      weaponType: "bomb",
      bio: { zh: "以扳手與蒸汽炸彈拆解難題的少女機關師。", en: "Clockwork engineer dismantling riddles with wrenches and steam bombs." }
    }
  ],

  RELICS: {
    prism_of_truth: {
      id: "prism_of_truth",
      name: { zh: "真理稜鏡", en: "Prism of Truth" },
      desc: { zh: "折射洞穴幻象，揭露西洋棋的真實棋種。", en: "Refracts cave illusions and reveals true chess pieces." }
    },
    occams_edge: {
      id: "occams_edge",
      name: { zh: "奧卡姆之刃", en: "Occam's Edge" },
      desc: { zh: "剔除冗餘假設與敵方護盾。", en: "Shaves away redundant hypotheses and enemy shields." }
    },
    carnot_core: {
      id: "carnot_core",
      name: { zh: "卡諾熱核", en: "Carnot Core" },
      desc: { zh: "提升魔導列車效率與能量上限。", en: "Boosts train thermal efficiency and max energy." }
    },
    astral_quipu: {
      id: "astral_quipu",
      name: { zh: "星象奇普", en: "Astral Quipu" },
      desc: { zh: "編織跨文明哲學繩結的古老星軌。", en: "Ancient star-cord weaving cross-cultural philosophical knots." }
    }
  },

  QUIPU_KNOTS: [
    {
      id: "doubt",
      name: { zh: "懷疑結", en: "Cartesian Doubt" },
      effect: { zh: "揭穿假影，法術範圍擴大 25%。", en: "Reveals illusions and expands magic circle radius by 25%." }
    },
    {
      id: "occam",
      name: { zh: "剔除結", en: "Occam's Razor" },
      effect: { zh: "淨化敵方護盾並追加真實傷害。", en: "Strips enemy shields and deals bonus true damage." }
    },
    {
      id: "symmetry",
      name: { zh: "對稱結", en: "Categorical Symmetry" },
      effect: { zh: "對敵我施加對稱法則，真實傷害加倍。", en: "Applies symmetric rules; doubles true damage for both sides." }
    },
    {
      id: "stoic",
      name: { zh: "懸置結", en: "Stoic Epoché" },
      effect: { zh: "展開太陽十字結界，免疫擊退並回復少量生命。", en: "Raises a solar-cross ward granting knockback immunity and minor heal." }
    }
  ],

  TRAIN_MODULES: [
    { id: "wheels", name: { zh: "星軌動輪", en: "Drive Wheels" }, orig: { zh: "皇家青銅輪", en: "Royal Bronze" }, upg: { zh: "秘銀無摩擦輪", en: "Mithril Frictionless" } },
    { id: "boiler", name: { zh: "蒸汽鍋爐", en: "Steam Boiler" }, orig: { zh: "舊式燃煤爐", en: "Old Coal Furnace" }, upg: { zh: "卡諾熱核爐", en: "Carnot Core Boiler" } },
    { id: "wings", name: { zh: "摺疊光翼", en: "Prism Light-Wings" }, orig: { zh: "木質導流翼", en: "Timber Vanes" }, upg: { zh: "折射琉璃翼", en: "Refractive Glass Wings" } },
    { id: "dome", name: { zh: "溫室穹頂", en: "Conservatory Dome" }, orig: { zh: "古典彩繪玻璃", en: "Classical Stained Glass" }, upg: { zh: "星象觀測穹頂", en: "Astral Observatory Dome" } }
  ],

  REGIONS: [
    {
      id: "r1",
      name: { zh: "晨曦翡翠平原", en: "Emerald Meadow" },
      short: { zh: "R1 翡翠平原", en: "R1 Meadow" },
      x: 0.20, y: 0.72,
      bg: "emerald_meadow",
      tile: "meadow",
      circle: "meadow",
      boss: "shadow_golem",
      mob: "mob_black_slime",
      npc: "npc_ananda",
      npcName: { zh: "阿難陀", en: "Ananda" },
      relic: "prism_of_truth",
      chessSize: 6,
      mainQuest: {
        title: { zh: "光學折射 × 柏拉圖洞穴", en: "Optics × Plato's Cave" },
        prompt: {
          zh: "阿難陀指著牆上的影子問：我們看見的平原究竟是真實光線，還是被折射的洞穴幻象？",
          en: "Ananda points to the cave shadows: is the meadow true light, or a refracted illusion?"
        },
        choices: [
          { label: { zh: "用稜鏡測量折射角，以實證檢驗（經驗論）", en: "Measure refraction with a prism (Empiricism)" }, delta: { emp: 15, util: 0, stoic: 0 } },
          { label: { zh: "懷疑一切感官，從『我思』出發（理性論）", en: "Doubt all senses and start from 'Cogito' (Rationalism)" }, delta: { emp: -15, util: 0, stoic: 5 } }
        ]
      }
    },
    {
      id: "r2",
      name: { zh: "銀月櫻華迷霧林", en: "Silvermoon Sakura Woods" },
      short: { zh: "R2 銀月迷霧林", en: "R2 Silvermoon" },
      x: 0.27, y: 0.44,
      bg: "silvermoon_woods",
      tile: "plaza",
      circle: "silvermoon",
      boss: "mist_wraith",
      mob: "mob_chinese_room_puppet",
      npc: "npc_ratu",
      npcName: { zh: "拉圖", en: "Ratu" },
      relic: "occams_edge",
      chessSize: 6,
      mainQuest: {
        title: { zh: "菌絲共生 × 奧卡姆剃刀", en: "Mycelial Symbiosis × Occam's Razor" },
        prompt: {
          zh: "拉圖說森林的櫻花透過地底菌絲交談。你會如何看待『中文房間』裡的精靈人偶？",
          en: "Ratu notes the sakura trees speak via mycelia. How do you judge the Chinese Room puppet?"
        },
        choices: [
          { label: { zh: "剃除『靈魂』假設，只觀察功能輸出（實證）", en: "Shave away the 'soul' hypothesis; inspect output" }, delta: { emp: 10, util: 10, stoic: 0 } },
          { label: { zh: "子非魚安知魚之樂，保留敬畏（存在）", en: "Keep reverence for other minds (Existential)" }, delta: { emp: -10, util: 0, stoic: -10 } }
        ]
      }
    },
    {
      id: "r3",
      name: { zh: "赤鐵熔岩峽谷", en: "Ironforge Magma Gorge" },
      short: { zh: "R3 赤鐵峽谷", en: "R3 Ironforge" },
      x: 0.68, y: 0.56,
      bg: "ironforge_gorge",
      tile: "volcanic",
      circle: "ironforge",
      boss: "kant_automaton",
      mob: "mob_selknam_stalker",
      npc: "npc_amadou",
      npcName: { zh: "阿瑪杜", en: "Amadou" },
      relic: "carnot_core",
      chessSize: 7,
      mainQuest: {
        title: { zh: "熱力學熵增 × 電車難題", en: "Entropy × Trolley Dilemma" },
        prompt: {
          zh: "熔爐閘道即將過熱。阿瑪杜問：若轉轍能救五名工匠卻會犧牲一名守衛，列車長該如何選擇？",
          en: "The forge track overheats. Amadou asks: divert the train to save five workers at the cost of one guard?"
        },
        choices: [
          { label: { zh: "轉轍以最大化存活總數（功利主義）", en: "Divert to maximize lives saved (Utilitarianism)" }, delta: { emp: 0, util: 20, stoic: 0 } },
          { label: { zh: "絕不把人當作手段（康德義務論）", en: "Never treat a person merely as a means (Deontology)" }, delta: { emp: 0, util: -20, stoic: 5 } }
        ]
      }
    },
    {
      id: "r4",
      name: { zh: "凜冬龍脊＆亞特蘭海溝", en: "Frosthold & Abyssal Trench" },
      short: { zh: "R4 凜冬海溝", en: "R4 Frosthold" },
      x: 0.34, y: 0.24,
      bg: "frosthold_trench",
      tile: "frost",
      circle: "astral",
      boss: "kant_automaton",
      mob: "mob_zeno_scarab",
      npc: "npc_anne",
      npcName: { zh: "安妮", en: "Anne" },
      relic: "astral_quipu",
      chessSize: 7,
      mainQuest: {
        title: { zh: "相變浮力 × 斯多葛二分法", en: "Phase Change × Stoic Control" },
        prompt: {
          zh: "暴風雪封鎖冰橋。安妮問：面對無法掌控的極地潮汐，旅人該如何保持內心平靜？",
          en: "Blizzards lock the ice bridge. Anne asks how a traveler keeps calm amidst uncontrollable tides."
        },
        choices: [
          { label: { zh: "區分可控與不可控，順應自然（斯多葛）", en: "Separate what is in our control (Stoicism)" }, delta: { emp: 0, util: 0, stoic: 20 } },
          { label: { zh: "在荒謬風雪中主動賦予旅程意義（存在主義）", en: "Forge meaning inside the absurd storm (Existentialism)" }, delta: { emp: 0, util: 0, stoic: -20 } }
        ]
      }
    },
    {
      id: "r5",
      name: { zh: "北方終焉星象城", en: "Northern Astral Citadel" },
      short: { zh: "R5 星象城", en: "R5 Astral Citadel" },
      x: 0.56, y: 0.16,
      bg: "astral_citadel",
      tile: "plaza",
      circle: "astral",
      boss: "sovereign_stasis",
      mob: "mob_zeno_scarab",
      npc: "npc_old_sisyphus",
      npcName: { zh: "老卡繆", en: "Old Sisyphus" },
      relic: "astral_quipu",
      chessSize: 8,
      mainQuest: {
        title: { zh: "重力與時間之箭 × 永恆輪迴", en: "Arrow of Time × Eternal Recurrence" },
        prompt: {
          zh: "靜滯君王企圖凍結時間之箭。老卡繆遞給你一封未拆的百年信：若必須無限次重走這段旅程，你願意嗎？",
          en: "The Sovereign of Stasis seeks to freeze time. Old Sisyphus hands you a 100-year letter: would you live this journey infinitely?"
        },
        choices: [
          { label: { zh: "拆解靜滯星盤，讓未知重新流動（實證之曉）", en: "Dismantle the stasis astrolabe (Observer's Dawn)" }, delta: { emp: 15, util: 0, stoic: 0 } },
          { label: { zh: "笑著推起巨石，繼續駛向星海（西西弗斯之歌）", en: "Smile and push the stone onward (Song of Sisyphus)" }, delta: { emp: 0, util: 0, stoic: -15 } }
        ]
      }
    }
  ],

  RIVALS: [
    {
      id: "bentham",
      name: { zh: "維克多・邊沁", en: "Viktor Bentham" },
      title: { zh: "功利鐵道鉅子", en: "Utilitarian Rail Magnate" },
      portrait: "rival_bentham",
      line: { zh: "只要鐵路能讓最多人更快抵達，一點犧牲是可以計算的。", en: "If the line carries the greatest number fastest, a small loss is calculable." },
      delta: { emp: 5, util: 12, stoic: 0 }
    },
    {
      id: "isolde",
      name: { zh: "伊索德", en: "Isolde" },
      title: { zh: "靜軌貴族", en: "Quiet Track Aristocrat" },
      portrait: "rival_isolde",
      line: { zh: "唯有凍結變數，才能避免苦難與熵增。", en: "Only by freezing variables can we halt suffering and entropy." },
      delta: { emp: -8, util: -5, stoic: 12 }
    },
    {
      id: "gongshu",
      name: { zh: "公輸墨大師", en: "Master Gongshu" },
      title: { zh: "墨家機關工會", en: "Mohist Artisan Guild" },
      portrait: "rival_gongshu",
      line: { zh: "兼愛非攻，奇鐵當為天下共享之軌。", en: "Universal love and non-aggression: rails belong to all." },
      delta: { emp: 0, util: -12, stoic: -5 }
    }
  ],

  SALON_DEBATES: [
    {
      id: "d1",
      title: { zh: "夜間茶會：白馬非馬", en: "Salon: White Horse is Not Horse" },
      speaker: "selena",
      text: { zh: "賽蓮娜：「如果概念只是便利的標籤，我們的地圖還等同於真正的山川嗎？」", en: "Selena: If concepts are mere labels, does our map equal the real mountains?" },
      choices: [
        { label: { zh: "地圖是可修正的模型（經驗論）", en: "Maps are revisable models" }, delta: { emp: 10, util: 0, stoic: 0 } },
        { label: { zh: "理念高於易逝的山川（理性論）", en: "Forms outlast fleeting peaks" }, delta: { emp: -10, util: 0, stoic: 5 } }
      ]
    },
    {
      id: "d2",
      title: { zh: "夜間茶會：溫室裡的責任", en: "Salon: Duty in the Conservatory" },
      speaker: "heinrich",
      text: { zh: "海因里希：「若列車必須拋下部分補給才能在風暴前抵達，我們該先救誰？」", en: "Heinrich: If we must shed cargo to beat the storm, whom do we save first?" },
      choices: [
        { label: { zh: "救最多數人（功利主義）", en: "Save the greatest number" }, delta: { emp: 0, util: 12, stoic: 0 } },
        { label: { zh: "依公平契約抽籤（義務論）", en: "Draw lots by fair contract" }, delta: { emp: 0, util: -12, stoic: 0 } }
      ]
    }
  ],

  ENDINGS: {
    empiricism: {
      title: { zh: "結局 I：觀測者之曉", en: "Ending I: Observer's Dawn" },
      bg: "ending_empiricism",
      text: {
        zh: "你們拆解了靜滯星盤，讓時間之箭與可否證的未知重新流動。晨光灑落在新的稜鏡軌道上，星軌號繼續測量未知的邊界。",
        en: "You dismantled the Stasis Astrolabe, letting the arrow of time and falsifiable wonder flow again. Dawn hits the prismatic rails as Aetheria charts the unknown."
      }
    },
    symbiosis: {
      title: { zh: "結局 II：共生星軌", en: "Ending II: Symbiotic Rails" },
      bg: "ending_symbiosis",
      text: {
        zh: "以對稱法則重鑄五大文明的跨陸鐵道，建立共享能源與知識的北方聯邦。每一座車站都亮起平等的燈火。",
        en: "You reforged the continental railway under symmetric law, founding a northern commonwealth sharing energy and knowledge."
      }
    },
    sisyphus: {
      title: { zh: "結局 III：西西弗斯之歌", en: "Ending III: Song of Sisyphus" },
      bg: "ending_sisyphus",
      text: {
        zh: "你們接受世界沒有預設終點，在老卡繆的鐘聲下笑著把未拆的百年信留給下一代旅人，繼續駛向無盡的北方星海。",
        en: "Accepting there is no fixed destination, you leave the unopened century letter for future travelers and ride laughing toward the endless northern stars."
      }
    }
  },

  I18N: {
    zh: {
      gameTitle: "星軌自然哲學記",
      gameSubtitle: "Aetheria Rails: Natural Philosophy",
      startJourney: "展開旅程",
      continueJourney: "繼續旅程",
      overworld: "大陸地圖",
      enterTrain: "進入車廂",
      diplomacy: "外交條約",
      compass: "哲學羅盤",
      journal: "任務日誌",
      arpgBtn: "進入薩爾達地城 ARPG",
      chessBtn: "挑戰哲學西洋棋聖殿",
      close: "關閉",
      save: "已自動存檔",
      empAxis: "經驗 ↔ 理性",
      utilAxis: "功利 ↔ 義務",
      stoicAxis: "斯多葛 ↔ 存在",
      bgmOn: "音樂: 開",
      bgmOff: "音樂: 關",
      victory: "勝利！獲得遺物：",
      defeat: "撤退，已回復隊伍狀態。",
      controlsHint: "WASD 移動 / 1-4 切換角色 / J 攻擊 / K 奇普魔法陣 / L 炸彈或互動 / Shift 衝刺"
    },
    en: {
      gameTitle: "Aetheria Rails",
      gameSubtitle: "Natural Philosophy 2D ARPG",
      startJourney: "Start Journey",
      continueJourney: "Continue",
      overworld: "Overworld",
      enterTrain: "Enter Train",
      diplomacy: "Diplomacy",
      compass: "Compass",
      journal: "Journal",
      arpgBtn: "Enter Zelda ARPG Dungeon",
      chessBtn: "Challenge Philosophy Chess",
      close: "Close",
      save: "Auto-saved",
      empAxis: "Empiricism ↔ Rationalism",
      utilAxis: "Utilitarian ↔ Deontology",
      stoicAxis: "Stoic ↔ Existential",
      bgmOn: "BGM: ON",
      bgmOff: "BGM: OFF",
      victory: "Victory! Acquired Relic: ",
      defeat: "Retreated. Party restored.",
      controlsHint: "WASD Move / 1-4 Swap Hero / J Attack / K Quipu Magic Circle / L Bomb or Interact / Shift Dash"
    }
  }
};
