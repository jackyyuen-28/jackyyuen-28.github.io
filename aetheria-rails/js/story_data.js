/* Aetheria Rails: Chronicles of Natural Philosophy — Complete 5-Chapter Story & Tactical RPG Data */
window.RPG_DATA = {
  ASSETS: {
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
    backgrounds: {
      title_keyart: "assets/backgrounds/title_keyart.jpg",
      world_map_parchment: "assets/backgrounds/world_map_parchment.jpg",
      bg_emerald_meadow: "assets/backgrounds/bg_emerald_meadow.jpg",
      bg_silvermoon_woods: "assets/backgrounds/bg_silvermoon_woods.jpg",
      bg_ironforge_gorge: "assets/backgrounds/bg_ironforge_gorge.jpg",
      bg_frosthold_trench: "assets/backgrounds/bg_frosthold_trench.jpg",
      bg_astral_citadel: "assets/backgrounds/bg_astral_citadel.jpg",
      interior_observatory_library: "assets/backgrounds/interior_observatory_library.jpg",
      interior_sahelian_salon: "assets/backgrounds/interior_sahelian_salon.jpg",
      interior_engine_room: "assets/backgrounds/interior_engine_room.jpg",
      ending_empiricism: "assets/backgrounds/ending_empiricism.jpg",
      ending_symbiosis: "assets/backgrounds/ending_symbiosis.jpg",
      ending_sisyphus: "assets/backgrounds/ending_sisyphus.jpg"
    },
    tiles: {
      tile_meadow_grass: "assets/tiles/tile_meadow_grass.png",
      tile_plaza_stone: "assets/tiles/tile_plaza_stone.png",
      tile_volcanic_forge: "assets/tiles/tile_volcanic_forge.png",
      tile_frosthold_ice: "assets/tiles/tile_frosthold_ice.png"
    },
    circles: {
      circle_meadow_optical: "assets/tiles/circle_meadow_optical.png",
      circle_silvermoon_mycelium: "assets/tiles/circle_silvermoon_mycelium.png",
      circle_ironforge_sona: "assets/tiles/circle_ironforge_sona.png",
      circle_astral_sami: "assets/tiles/circle_astral_sami.png"
    },
    props: {
      boulder: "assets/tiles/prop_boulder_rune.png",
      prism: "assets/tiles/prop_prism_pedestal.png",
      cracked_wall: "assets/tiles/prop_cracked_wall.png",
      chest: "assets/tiles/prop_treasure_chest.png"
    },
    relics: {
      relic_prism_of_truth: "assets/icons/relic_prism_of_truth.png",
      relic_occams_edge: "assets/icons/relic_occams_edge.png",
      relic_carnot_core: "assets/icons/relic_carnot_core.png",
      relic_astral_quipu: "assets/icons/relic_astral_quipu.png"
    },
    quipu: {
      quipu_doubt: "assets/icons/quipu_doubt.png",
      quipu_occam: "assets/icons/quipu_occam.png",
      quipu_symmetry: "assets/icons/quipu_symmetry.png",
      quipu_stoic: "assets/icons/quipu_stoic.png"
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

  HEROES: {
    noa: {
      id: "noa",
      name: { zh: "諾亞", en: "Noa" },
      role: { zh: "星軌列車長", en: "Astral Conductor" },
      joinChapter: 1,
      hp: 95,
      atk: 24,
      mov: 3,
      rng: 2,
      skill: {
        name: { zh: "稜鏡折射", en: "Prism Beam" },
        desc: { zh: "無視護盾並揭穿幻象（遠距射程 2 格）。", en: "Pierces armor & dispels illusions (RNG 2)." },
        type: "beam",
        power: 1.35
      },
      bio: { zh: "歐亞血統的 INTJ 列車長，相信可否證的觀察與理性的光束。", en: "Eurasian INTJ conductor trusting falsifiable observation and rational light." }
    },
    heinrich: {
      id: "heinrich",
      name: { zh: "海因里希", en: "Heinrich" },
      role: { zh: "重裝槍盾騎士", en: "Veteran Knight" },
      joinChapter: 1,
      hp: 140,
      atk: 28,
      mov: 3,
      rng: 1,
      skill: {
        name: { zh: "鐵壁衝鋒", en: "Rook Charge" },
        desc: { zh: "重擊並擊退目標一格，自身進入守護狀態。", en: "Heavy strike with knockback and self-guard." },
        type: "charge",
        power: 1.4
      },
      bio: { zh: "老練的重裝騎士，守護隊伍與不可違背的誓約。", en: "Veteran knight guarding the party and categorical vows." }
    },
    selena: {
      id: "selena",
      name: { zh: "賽蓮娜", en: "Selena" },
      role: { zh: "自然哲學家", en: "Natural Philosopher" },
      joinChapter: 1, // joins at end of Ch.1
      hp: 85,
      atk: 22,
      mov: 3,
      rng: 2,
      skill: {
        name: { zh: "奧卡姆剃刀", en: "Occam's Razor" },
        desc: { zh: "淨化敵方分身與護盾，或回復周圍我方生命。", en: "Strips enemy decoys/shields or heals nearby allies." },
        type: "razor",
        power: 1.2
      },
      bio: { zh: "融合日越意象的博物哲學家，聆聽菌絲與星象的共鳴。", en: "Naturalist philosopher attuned to mycelia and stars." }
    },
    fio: {
      id: "fio",
      name: { zh: "菲歐", en: "Fio" },
      role: { zh: "發條機關師", en: "Clockwork Engineer" },
      joinChapter: 2, // joins at end of Ch.2
      hp: 105,
      atk: 26,
      mov: 4,
      rng: 1,
      skill: {
        name: { zh: "發條破甲彈", en: "Clockwork Bomb" },
        desc: { zh: "範圍爆破並擊碎裂牆障礙。", en: "AoE blast that shatters cracked walls." },
        type: "bomb",
        power: 1.3
      },
      bio: { zh: "以扳手與蒸汽炸彈拆解難題的少女機關師，移動如西洋棋騎士般靈活。", en: "Clockwork engineer moving with knight-like agility and steam bombs." }
    }
  },

  QUIPU: {
    quipu_doubt: {
      id: "quipu_doubt",
      name: { zh: "懷疑結", en: "Cartesian Doubt" },
      desc: { zh: "揭穿幻象與凍結，法術射程 +1。", en: "Dispels illusions and frost; skill range +1." }
    },
    quipu_occam: {
      id: "quipu_occam",
      name: { zh: "剔除結", en: "Occam's Razor" },
      desc: { zh: "立即清除目標護盾與分身，傷害 +20%。", en: "Purges target shields & decoys; +20% DMG." }
    },
    quipu_symmetry: {
      id: "quipu_symmetry",
      name: { zh: "對稱結", en: "Categorical Symmetry" },
      desc: { zh: "觸發對稱法則：雙方受到真實傷害。", en: "Symmetric rule: attacks deal true damage." }
    },
    quipu_stoic: {
      id: "quipu_stoic",
      name: { zh: "懸置結", en: "Stoic Epoché" },
      desc: { zh: "免疫風雪擊退並回復 20 HP。", en: "Grants gale immunity and restores 20 HP." }
    }
  },

  RELICS: {
    relic_prism_of_truth: { id: "relic_prism_of_truth", name: { zh: "真理稜鏡", en: "Prism of Truth" } },
    relic_occams_edge: { id: "relic_occams_edge", name: { zh: "奧卡姆之刃", en: "Occam's Edge" } },
    relic_carnot_core: { id: "relic_carnot_core", name: { zh: "卡諾熱核", en: "Carnot Core" } },
    relic_astral_quipu: { id: "relic_astral_quipu", name: { zh: "星象奇普", en: "Astral Quipu" } }
  },

  CHAPTERS: [
    {
      num: 1,
      id: "ch1",
      title: { zh: "第 1 章：晨曦翡翠平原", en: "Ch.1: Emerald Meadow" },
      short: { zh: "第1章 翡翠平原", en: "Ch.1 Meadow" },
      x: 26, y: 74,
      bg: "bg_emerald_meadow",
      tile: "tile_meadow_grass",
      circle: "circle_meadow_optical",
      boardCols: 8, boardRows: 6,
      mentor: "npc_ananda",
      mentorName: { zh: "阿難陀", en: "Ananda" },
      rewardRelic: "relic_prism_of_truth",
      rewardQuipu: "quipu_doubt",
      recruit: "selena",
      mechanicHint: {
        zh: "波普爾否證論：黑影史萊姆若連續受到相同類型攻擊會展開護盾，交替使用「攻擊」與「哲學技能」可破防造成 1.5 倍傷害！",
        en: "Popper's Falsifiability: Black Slimes shield against repeated identical actions. Alternate Attack and Skill for 1.5x break damage!"
      },
      intro: [
        { speaker: "noa", text: { zh: "星軌號已抵達晨曦翡翠平原。這裡的光學折射異常，彷彿整片草原都在隱瞞著什麼。", en: "Aetheria has arrived at Emerald Meadow. The optical refraction here feels strangely distorted." } },
        { speaker: "heinrich", text: { zh: "列車長，前方石碑旁有位老賢者，而且陰影正在聚集。", en: "Conductor, an elder waits by the stele—and shadows are gathering." } },
        { speaker: "npc_ananda", text: { zh: "年輕的旅人們，歡迎來到洞穴之外。你們看見的平原，究竟是真實的光線，還是被折射的幻象？", en: "Young travelers, tell me: is this meadow true light, or a refracted cave illusion?" } }
      ],
      dilemma: {
        prompt: { zh: "面對阿難陀的提問，你的判斷是？", en: "How do you answer Ananda?" },
        choices: [
          {
            label: { zh: "以稜鏡實測折射角，尋找可否證的證據（經驗論 +15｜全隊 ATK +3）", en: "Measure refraction with a prism (Empiricism +15 | Team ATK +3)" },
            toast: { zh: "經驗論 +15｜獲得戰術增益：全隊 ATK +3", en: "Empiricism +15 | Buff: Team ATK +3" },
            delta: { emp: 15, util: 0, stoic: 0 },
            buff: { atk: 3, hp: 0 },
            reply: { speaker: "npc_ananda", text: { zh: "很好！用可檢驗的觀測戳破幻影，這正是真理稜鏡的用法。", en: "Splendid! Testing illusions through observation is the true path of the Prism." } }
          },
          {
            label: { zh: "懷疑一切感官，先確立理性『我思』（理性論 +15｜全隊 HP +15）", en: "Doubt all senses and trust pure reason (Rationalism +15 | Team HP +15)" },
            toast: { zh: "理性主義 +15｜獲得戰術增益：全隊 HP +15", en: "Rationalism +15 | Buff: Team HP +15" },
            delta: { emp: -15, util: 0, stoic: 5 },
            buff: { atk: 0, hp: 15 },
            reply: { speaker: "noa", text: { zh: "即便感官可能欺騙我們，思考這件事本身無可置疑。海因里希，準備迎戰！", en: "Even if senses deceive, our thought itself is undeniable. Ready your lance, Heinrich!" } }
          }
        ]
      },
      enemies: [
        { sprite: "shadow_golem", name: { zh: "洞穴影魔像", en: "Shadow Golem" }, x: 6, y: 2, hp: 95, atk: 20, mov: 2, rng: 1, isBoss: true },
        { sprite: "mob_black_slime", name: { zh: "否證史萊姆", en: "Black Slime" }, x: 5, y: 1, hp: 55, atk: 14, mov: 2, rng: 1, type: "slime" },
        { sprite: "mob_black_slime", name: { zh: "否證史萊姆", en: "Black Slime" }, x: 5, y: 4, hp: 55, atk: 14, mov: 2, rng: 1, type: "slime" }
      ],
      circles: [{ x: 3, y: 2 }, { x: 4, y: 3 }],
      obstacles: [{ type: "boulder", x: 3, y: 4 }, { type: "prism", x: 4, y: 1 }]
    },
    {
      num: 2,
      id: "ch2",
      title: { zh: "第 2 章：銀月櫻華迷霧林", en: "Ch.2: Silvermoon Sakura Woods" },
      short: { zh: "第2章 銀月迷霧林", en: "Ch.2 Silvermoon" },
      x: 23, y: 50,
      bg: "bg_silvermoon_woods",
      tile: "tile_plaza_stone",
      circle: "circle_silvermoon_mycelium",
      boardCols: 8, boardRows: 6,
      mentor: "npc_ratu",
      mentorName: { zh: "拉圖", en: "Ratu" },
      rewardRelic: "relic_occams_edge",
      rewardQuipu: "quipu_occam",
      recruit: "fio",
      mechanicHint: {
        zh: "奧卡姆剃刀：迷霧靈體開場帶有 2 層鏡像分身，使用賽蓮娜的技能或「剔除結」可瞬間淨化！",
        en: "Occam's Razor: Mist Wraith starts with 2 Mirror Decoys. Selena's Skill or Quipu Occam purges them instantly!"
      },
      intro: [
        { speaker: "selena", text: { zh: "這片櫻林的地底菌絲正在彼此傳遞訊號，像是無聲的詩篇。", en: "Mycelia beneath these sakura trees whisper to one another like silent poetry." } },
        { speaker: "npc_ratu", text: { zh: "你們追尋的『中文房間』人偶只會照著規則書翻頁，它真的理解櫻花的悲歡嗎？", en: "The Chinese Room puppet only flips rulebooks. Does it truly understand joy or sorrow?" } }
      ],
      dilemma: {
        prompt: { zh: "面對『中文房間』與他心問題，你怎麼看？", en: "How do you judge the Chinese Room puppet?" },
        choices: [
          {
            label: { zh: "剔除冗餘的『靈魂』假設，只看輸出（實證 +12｜ATK +4）", en: "Shave the 'soul' hypothesis; judge output (Empiricism +12 | ATK +4)" },
            toast: { zh: "實證傾向 +12｜獲得戰術增益：全隊 ATK +4", en: "Empiricism +12 | Buff: Team ATK +4" },
            delta: { emp: 12, util: 5, stoic: 0 },
            buff: { atk: 4, hp: 0 },
            reply: { speaker: "selena", text: { zh: "如非必要，勿增實體。那就用奧卡姆之刃斬破多餘的幻影吧。", en: "Do not multiply entities unnecessarily. Let Occam's Razor clear the mist." } }
          },
          {
            label: { zh: "子非魚安知魚之樂，保留對未知意識的敬畏（存在 +12｜HP +20）", en: "Revere other minds like Zhuangzi (Existential +12 | HP +20)" },
            toast: { zh: "存在主義 +12｜獲得戰術增益：全隊 HP +20", en: "Existential +12 | Buff: Team HP +20" },
            delta: { emp: -8, util: 0, stoic: -12 },
            buff: { atk: 0, hp: 20 },
            reply: { speaker: "npc_ratu", text: { zh: "溫柔的回答。願菌絲與星光庇佑你們的前路。", en: "A gentle answer. May the mycelia and starlight shelter your path." } }
          }
        ]
      },
      enemies: [
        { sprite: "mist_wraith", name: { zh: "迷霧鏡靈", en: "Mist Wraith" }, x: 6, y: 2, hp: 105, atk: 22, mov: 3, rng: 2, isBoss: true, decoys: 2 },
        { sprite: "mob_chinese_room_puppet", name: { zh: "中文房間人偶", en: "Chinese Room Puppet" }, x: 5, y: 1, hp: 62, atk: 15, mov: 2, rng: 2 },
        { sprite: "mob_chinese_room_puppet", name: { zh: "中文房間人偶", en: "Chinese Room Puppet" }, x: 5, y: 4, hp: 62, atk: 15, mov: 2, rng: 2 }
      ],
      circles: [{ x: 3, y: 1 }, { x: 4, y: 4 }],
      obstacles: [{ type: "cracked_wall", x: 3, y: 2 }, { type: "boulder", x: 4, y: 3 }]
    },
    {
      num: 3,
      id: "ch3",
      title: { zh: "第 3 章：赤鐵熔岩峽谷", en: "Ch.3: Ironforge Magma Gorge" },
      short: { zh: "第3章 赤鐵峽谷", en: "Ch.3 Ironforge" },
      x: 68, y: 46,
      bg: "bg_ironforge_gorge",
      tile: "tile_volcanic_forge",
      circle: "circle_ironforge_sona",
      boardCols: 8, boardRows: 6,
      mentor: "npc_amadou",
      mentorName: { zh: "阿瑪杜", en: "Amadou" },
      rewardRelic: "relic_carnot_core",
      rewardQuipu: "quipu_symmetry",
      recruit: null,
      mechanicHint: {
        zh: "康德對稱法則：站在索納魔法陣上的單位，攻防雙方傷害皆平等提升 50%！",
        en: "Kant's Categorical Imperative: Units on Sona Magic Circles gain +50% ATK symmetrically for BOTH sides!"
      },
      intro: [
        { speaker: "fio", text: { zh: "哇啊！這座熔岩鐵道的蒸汽壓強超高！剛好適合幫星軌號升級鍋爐！", en: "Whoa! The steam pressure here is wild—perfect for upgrading our boiler!" } },
        { speaker: "rival_bentham", text: { zh: "只要犧牲一條支線的守衛，就能保住五位工匠的產能。這是再清楚不過的算術。", en: "Sacrifice one guard on the siding to save five workers. Simple arithmetic." } },
        { speaker: "npc_amadou", text: { zh: "列車長，在熱力學的熵增與道德法則之間，你會扳下轉轍器嗎？", en: "Conductor, between entropy and moral law, will you pull the lever?" } }
      ],
      dilemma: {
        prompt: { zh: "電車難題：你會如何抉擇？", en: "The Trolley Dilemma: what is your choice?" },
        choices: [
          {
            label: { zh: "最大化存活總數，扳下轉轍器（功利主義 +20｜ATK +5）", en: "Pull the lever to save five (Utilitarian +20 | ATK +5)" },
            toast: { zh: "功利主義 +20｜獲得戰術增益：全隊 ATK +5", en: "Utilitarian +20 | Buff: Team ATK +5" },
            delta: { emp: 5, util: 20, stoic: 0 },
            buff: { atk: 5, hp: 0 },
            reply: { speaker: "rival_bentham", text: { zh: "明智的務實主義者。但願我們不必再面對更大的代價。", en: "A sharp pragmatist. Let us hope the next sum is kinder." } }
          },
          {
            label: { zh: "絕不把任何人當成工具，守護普遍法則（義務論 +20｜HP +25）", en: "Never treat a person as a mere means (Deontology +20 | HP +25)" },
            toast: { zh: "康德義務論 +20｜獲得戰術增益：全隊 HP +25", en: "Deontology +20 | Buff: Team HP +25" },
            delta: { emp: 0, util: -20, stoic: 10 },
            buff: { atk: 0, hp: 25 },
            reply: { speaker: "heinrich", text: { zh: "列車長，這正是我願意為這列火車揮槍的理由。", en: "That vow is exactly why I carry my spear for this train." } }
          }
        ]
      },
      enemies: [
        { sprite: "kant_automaton", name: { zh: "康德自動機", en: "Kant Automaton" }, x: 6, y: 2, hp: 130, atk: 25, mov: 2, rng: 2, isBoss: true },
        { sprite: "mob_black_slime", name: { zh: "否證史萊姆", en: "Black Slime" }, x: 5, y: 1, hp: 65, atk: 16, mov: 2, rng: 1, type: "slime" },
        { sprite: "mob_black_slime", name: { zh: "否證史萊姆", en: "Black Slime" }, x: 5, y: 4, hp: 65, atk: 16, mov: 2, rng: 1, type: "slime" }
      ],
      circles: [{ x: 3, y: 2 }, { x: 4, y: 2 }, { x: 5, y: 3 }],
      obstacles: [{ type: "cracked_wall", x: 3, y: 4 }, { type: "boulder", x: 4, y: 0 }]
    },
    {
      num: 4,
      id: "ch4",
      title: { zh: "第 4 章：凜冬龍脊＆亞特蘭海溝", en: "Ch.4: Frosthold & Abyssal Trench" },
      short: { zh: "第4章 凜冬海溝", en: "Ch.4 Frosthold" },
      x: 31, y: 27,
      bg: "bg_frosthold_trench",
      tile: "tile_frosthold_ice",
      circle: "circle_astral_sami",
      boardCols: 8, boardRows: 6,
      mentor: "npc_anne",
      mentorName: { zh: "安妮", en: "Anne" },
      rewardRelic: null,
      rewardQuipu: "quipu_stoic",
      recruit: null,
      mechanicHint: {
        zh: "斯多葛二分法：每第 2 個敵方回合會吹起極地暴風雪，將未站在薩米魔法陣上的單位向右吹退 1 格！",
        en: "Stoic Control: Every 2nd enemy turn, an Arctic Gale pushes units off Sámi Circles 1 tile right!"
      },
      intro: [
        { speaker: "npc_anne", text: { zh: "暴風雪不是敵人，它只是不屬於我們掌控的自然韻律。", en: "The blizzard is not our foe—only nature beyond our control." } },
        { speaker: "rival_gongshu", text: { zh: "墨家兼愛非攻，若能以巧思抗衡極寒，天下旅人皆能受惠。", en: "With Mohist craft and universal love, all travelers can endure the frost." } }
      ],
      dilemma: {
        prompt: { zh: "面對不可控的極地風暴，你選擇？", en: "Facing an uncontrollable storm, how do you stand?" },
        choices: [
          {
            label: { zh: "區分可控與不可控，順應自然（斯多葛 +20｜HP +25）", en: "Focus only on what is in our control (Stoic +20 | HP +25)" },
            toast: { zh: "斯多葛主義 +20｜獲得戰術增益：全隊 HP +25", en: "Stoicism +20 | Buff: Team HP +25" },
            delta: { emp: 0, util: 0, stoic: 20 },
            buff: { atk: 0, hp: 25 },
            reply: { speaker: "npc_anne", text: { zh: "穩住心神，站在薩米太陽十字結界內，風雪便無法動搖你們。", en: "Steady your mind. Inside the Sámi solar cross, no gale can move you." } }
          },
          {
            label: { zh: "在荒謬風雪中主動創造意義（存在主義 +20｜ATK +6）", en: "Forge meaning inside the storm (Existential +20 | ATK +6)" },
            toast: { zh: "存在主義 +20｜獲得戰術增益：全隊 ATK +6", en: "Existential +20 | Buff: Team ATK +6" },
            delta: { emp: 0, util: -5, stoic: -20 },
            buff: { atk: 6, hp: 0 },
            reply: { speaker: "fio", text: { zh: "沒錯！風越強，我們的發條燈就越亮！", en: "Yes! The fiercer the wind, the brighter our clockwork lanterns!" } }
          }
        ]
      },
      enemies: [
        { sprite: "mob_selknam_stalker", name: { zh: "極夜追獵者", en: "Selknam Stalker" }, x: 6, y: 1, hp: 85, atk: 20, mov: 3, rng: 1 },
        { sprite: "mob_selknam_stalker", name: { zh: "極夜追獵者", en: "Selknam Stalker" }, x: 6, y: 4, hp: 85, atk: 20, mov: 3, rng: 1 },
        { sprite: "mob_zeno_scarab", name: { zh: "芝諾聖甲蟲", en: "Zeno Scarab" }, x: 5, y: 2, hp: 75, atk: 18, mov: 2, rng: 2 },
        { sprite: "mob_zeno_scarab", name: { zh: "芝諾聖甲蟲", en: "Zeno Scarab" }, x: 5, y: 3, hp: 75, atk: 18, mov: 2, rng: 2 }
      ],
      circles: [{ x: 2, y: 2 }, { x: 3, y: 3 }, { x: 4, y: 2 }],
      obstacles: [{ type: "boulder", x: 6, y: 2 }, { type: "prism", x: 4, y: 4 }]
    },
    {
      num: 5,
      id: "ch5",
      title: { zh: "第 5 章：北方終焉星象城", en: "Ch.5: Northern Astral Citadel" },
      short: { zh: "第5章 星象城", en: "Ch.5 Citadel" },
      x: 58, y: 18,
      bg: "bg_astral_citadel",
      tile: "tile_plaza_stone",
      circle: "circle_astral_sami",
      boardCols: 8, boardRows: 8,
      mentor: "npc_old_sisyphus",
      mentorName: { zh: "老卡繆", en: "Old Sisyphus" },
      rewardRelic: "relic_astral_quipu",
      rewardQuipu: null,
      recruit: null,
      isFinal: true,
      mechanicHint: {
        zh: "終戰 8×8 聖殿：靜滯君王每回合會凍結一列星軌，使用諾亞「稜鏡折射」或「懷疑結」可破除靜滯！",
        en: "Final 8x8 Shrine: Sovereign of Stasis freezes a row each turn. Break it with Noa's Prism Beam or Doubt Knot!"
      },
      intro: [
        { speaker: "npc_old_sisyphus", text: { zh: "孩子們，這封百年信我還沒拆開。若時間必須無限重演，你們仍願意登上這列火車嗎？", en: "Children, I never opened this 100-year letter. If time repeats forever, would you still board this train?" } },
        { speaker: "rival_isolde", text: { zh: "只要凍結時間之箭，就再也不會有離別與熵增。", en: "Freeze the arrow of time, and there will be no more farewells or entropy." } },
        { speaker: "noa", text: { zh: "沒有終點也好，但我們絕不會停在靜止裡。全員就位，迎接最終戰！", en: "Even without a fixed end, we will never freeze in place. Ready for the final battle!" } }
      ],
      dilemma: {
        prompt: { zh: "面對『永恆輪迴』的最終提問，你的答案將引導結局：", en: "Your final answer to Eternal Recurrence guides the ending:" },
        choices: [
          {
            label: { zh: "拆解靜滯星盤，讓可否證的未來流動（實證結局傾向）", en: "Dismantle the astrolabe and free the future (Empiricism)" },
            toast: { zh: "經驗論 +20｜邁向《觀測者之曉》", en: "Empiricism +20 | Toward Observer's Dawn" },
            delta: { emp: 20, util: 0, stoic: 0 },
            buff: { atk: 5, hp: 10 },
            reply: { speaker: "noa", text: { zh: "未知不可怕，停止提問才可怕。開始吧！", en: "The unknown is not frightening—ceasing to ask is." } }
          },
          {
            label: { zh: "以對稱法則連結所有文明的鐵道（共生結局傾向）", en: "Unite all civilizations under symmetric rails (Symbiosis)" },
            toast: { zh: "義務論 +20｜邁向《共生星軌》", en: "Deontology +20 | Toward Symbiotic Rails" },
            delta: { emp: 0, util: -20, stoic: 0 },
            buff: { atk: 3, hp: 20 },
            reply: { speaker: "selena", text: { zh: "每一座車站的燈火，都會彼此映照。", en: "Every station lantern shall reflect the light of another." } }
          },
          {
            label: { zh: "笑著推起巨石，駛向沒有終點的星海（西西弗斯結局傾向）", en: "Smile and push the stone onward (Sisyphus)" },
            toast: { zh: "存在主義 +20｜邁向《西西弗斯之歌》", en: "Existential +20 | Toward Song of Sisyphus" },
            delta: { emp: 0, util: 0, stoic: -20 },
            buff: { atk: 6, hp: 15 },
            reply: { speaker: "npc_old_sisyphus", text: { zh: "哈哈！那就出發吧，我們必須想像旅人是幸福的。", en: "Ha! Then onward—we must imagine the traveler happy." } }
          }
        ]
      },
      enemies: [
        { sprite: "sovereign_stasis", name: { zh: "靜滯君王", en: "Sovereign of Stasis" }, x: 6, y: 3, hp: 185, atk: 28, mov: 2, rng: 2, isBoss: true },
        { sprite: "kant_automaton", name: { zh: "星軌護衛", en: "Stasis Guard" }, x: 5, y: 2, hp: 90, atk: 20, mov: 2, rng: 1 },
        { sprite: "mist_wraith", name: { zh: "鏡影護衛", en: "Mirror Guard" }, x: 5, y: 5, hp: 90, atk: 20, mov: 2, rng: 2 }
      ],
      circles: [{ x: 3, y: 3 }, { x: 4, y: 4 }, { x: 2, y: 5 }],
      obstacles: [{ type: "prism", x: 3, y: 1 }, { type: "boulder", x: 4, y: 6 }]
    }
  ],

  SALON_EVENTS: [
    {
      id: "obs_library",
      tabName: { zh: "天文溫室書齋", en: "Observatory Library" },
      bg: "interior_observatory_library",
      type: "quipu"
    },
    {
      id: "sahelian_salon",
      tabName: { zh: "薩赫勒茶室沙龍", en: "Sahelian Salon" },
      bg: "interior_sahelian_salon",
      type: "debate",
      speaker: "selena",
      text: {
        zh: "賽蓮娜：「如果在夜間茶會裡，我們連『白馬是不是馬』都吵不完，還能在星象城達成共識嗎？」",
        en: "Selena: If we debate whether a 'white horse is a horse' all night, will we ever agree at the Astral Citadel?"
      },
      choices: [
        { label: { zh: "爭論本身能修正錯誤（經驗論 +10）", en: "Debate refines error (Empiricism +10)" }, delta: { emp: 10, util: 0, stoic: 0 } },
        { label: { zh: "保持對他者觀點的寬容（存在 +10）", en: "Keep gentle empathy (Existential +10)" }, delta: { emp: 0, util: 0, stoic: -10 } }
      ]
    },
    {
      id: "engine_room",
      tabName: { zh: "黃金星軌機關室", en: "Engine Room" },
      bg: "interior_engine_room",
      type: "theseus",
      modules: [
        { id: "wheels", name: { zh: "星軌動輪", en: "Drive Wheels" }, desc: { zh: "秘銀無摩擦輪", en: "Mithril Frictionless" } },
        { id: "boiler", name: { zh: "蒸汽鍋爐", en: "Steam Boiler" }, desc: { zh: "卡諾熱核爐", en: "Carnot Core Boiler" } },
        { id: "wings", name: { zh: "摺疊光翼", en: "Light-Wings" }, desc: { zh: "折射琉璃翼", en: "Refractive Glass Wings" } },
        { id: "dome", name: { zh: "溫室穹頂", en: "Conservatory Dome" }, desc: { zh: "星象觀測穹頂", en: "Astral Observatory Dome" } }
      ]
    }
  ],

  ENDINGS: {
    empiricism: {
      title: { zh: "真結局 I：觀測者之曉", en: "True Ending I: Observer's Dawn" },
      bg: "ending_empiricism",
      text: {
        zh: "你們拆解了靜滯星盤，讓時間之箭與可否證的未知重新流動。晨光灑落在稜鏡軌道上，星軌號繼續測量未知的邊界。",
        en: "You dismantled the Stasis Astrolabe, freeing time and falsifiable wonder. Dawn hits the prismatic rails as Aetheria charts the unknown."
      }
    },
    symbiosis: {
      title: { zh: "真結局 II：共生星軌", en: "True Ending II: Symbiotic Rails" },
      bg: "ending_symbiosis",
      text: {
        zh: "以對稱法則重鑄五大文明的跨陸鐵道，建立共享能源與知識的北方聯邦。每一座車站都亮起平等的燈火。",
        en: "You reforged the continental railway under symmetric law, founding a northern commonwealth sharing energy and knowledge."
      }
    },
    sisyphus: {
      title: { zh: "真結局 III：西西弗斯之歌", en: "True Ending III: Song of Sisyphus" },
      bg: "ending_sisyphus",
      text: {
        zh: "你們接受世界沒有預設終點，在老卡繆的鐘聲下笑著把未拆的百年信留給下一代旅人，繼續駛向無盡的北方星海。",
        en: "Accepting there is no fixed destination, you leave the unopened century letter for future travelers and ride laughing toward the northern stars."
      }
    }
  }
};
