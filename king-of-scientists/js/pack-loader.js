(function (global) {
  "use strict";

  const DISCIPLINES = {
    genetics: {
      id: "genetics",
      name: "遺傳與基因組學",
      enName: "Genetics & Genomics",
      short: "GENETICS",
      icon: "🧬",
      color: "#0284c7",
      beats: "synbio",
      desc: "揭示遺傳法則、染色體結構與基因調控密碼。",
      enDesc: "Uncovers inheritance laws, DNA structure, and dynamic genome regulation."
    },
    biochem: {
      id: "biochem",
      name: "生物化學與結構生物",
      enName: "Biochemistry & Structural Bio",
      short: "BIOCHEM",
      icon: "⚗️",
      color: "#0d9488",
      beats: "genetics",
      desc: "解析蛋白質摺疊、螢光標記與核酸化學修飾。",
      enDesc: "Decodes protein folding, fluorescent probes, sequencing, and RNA chemistry."
    },
    biotech: {
      id: "biotech",
      name: "生科技術與分子工具",
      enName: "Biotechnology & Bio-Tools",
      short: "BIOTECH",
      icon: "🔬",
      color: "#d97706",
      beats: "biochem",
      desc: "將分子機制轉化為擴增、重組與細胞重編程工具。",
      enDesc: "Transforms molecular mechanisms into PCR, recombinant DNA, and stem-cell tools."
    },
    synbio: {
      id: "synbio",
      name: "合成生物與基因編輯",
      enName: "Synthetic Biology & Editing",
      short: "SYNBIO",
      icon: "✂️",
      color: "#7c3aed",
      beats: "biotech",
      desc: "精準改寫基因序列、定向演化酵素與設計人造生命。",
      enDesc: "Rewrites genetic code with CRISPR, directed evolution, and synthetic genomes."
    }
  };

  const registry = {
    disciplines: DISCIPLINES,
    fighters: [],
    stages: [],
    synergies: [],
    quizzes: [],
    fighterMap: Object.create(null),
    stageMap: Object.create(null),
    packs: [],

    registerPack(pack) {
      if (!pack || typeof pack !== "object") {
        throw new Error("BioRegistry.registerPack requires a pack object");
      }
      this.packs.push(pack.packId || "unknown");

      if (Array.isArray(pack.stages)) {
        for (const st of pack.stages) {
          if (!this.stageMap[st.id]) {
            this.stageMap[st.id] = st;
            this.stages.push(st);
          }
        }
      }

      if (Array.isArray(pack.fighters)) {
        for (const f of pack.fighters) {
          if (!this.fighterMap[f.id]) {
            this.fighterMap[f.id] = f;
            this.fighters.push(f);
          }
        }
      }

      if (Array.isArray(pack.synergies)) {
        for (const syn of pack.synergies) {
          this.synergies.push(syn);
        }
      }
    },

    registerQuizBank(items) {
      if (Array.isArray(items)) {
        this.quizzes.push(...items);
      }
    },

    getFighter(id) {
      return this.fighterMap[id] || this.fighters[0] || null;
    },

    getStage(id) {
      return this.stageMap[id] || this.stages[0] || null;
    },

    getDiscipline(id) {
      return DISCIPLINES[id] || DISCIPLINES.genetics;
    },

    getParadigmBonus(attackerDisc, defenderDisc) {
      const d = DISCIPLINES[attackerDisc];
      if (d && d.beats === defenderDisc) {
        return 1.08;
      }
      return 1.0;
    },

    detectTeamSynergies(teamIds) {
      if (!Array.isArray(teamIds) || teamIds.length < 3) return [];
      const set = new Set(teamIds);
      return this.synergies.filter((syn) =>
        syn.members.every((memberId) => set.has(memberId))
      );
    }
  };

  global.BioRegistry = registry;
})(typeof window !== "undefined" ? window : globalThis);
