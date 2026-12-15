#!/usr/bin/env node
/**
 * Validates all packs, fighters, stages, synergies, and quiz items in King of Scientists.
 * Flags:
 *   --bump           Bump ?v=YYYYMMDD_HHMM cache-busters in index.html
 *   --strict-assets  Require every referenced portrait, sprite, and stage image to exist on disk
 */

import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const ROOT = process.cwd();
const args = new Set(process.argv.slice(2));
const strictAssets = args.has("--strict-assets");
const shouldBump = args.has("--bump");

const sandbox = {
  window: {},
  globalThis: {},
  console
};
sandbox.window = sandbox;
sandbox.globalThis = sandbox;

function loadScript(relPath) {
  const abs = path.join(ROOT, relPath);
  const code = fs.readFileSync(abs, "utf8");
  vm.runInNewContext(code, sandbox, { filename: relPath });
}

loadScript("js/pack-loader.js");

const packsDir = path.join(ROOT, "js", "data", "packs");
const packFiles = fs
  .readdirSync(packsDir)
  .filter((f) => f.endsWith(".js"))
  .sort();

for (const pf of packFiles) {
  loadScript(path.join("js", "data", "packs", pf));
}

loadScript("js/data/quiz-bank.js");

const reg = sandbox.BioRegistry;
const errors = [];
const warnings = [];

if (!reg) {
  errors.push("BioRegistry failed to initialize.");
} else {
  const seenFighters = new Set();
  const seenStages = new Set();

  for (const st of reg.stages) {
    if (!st.id || !st.name || !st.bg) {
      errors.push(`Stage missing required fields: ${JSON.stringify(st)}`);
    }
    if (seenStages.has(st.id)) {
      errors.push(`Duplicate stage id: ${st.id}`);
    }
    seenStages.add(st.id);

    if (!reg.disciplines[st.discipline]) {
      errors.push(`Stage ${st.id} has invalid discipline: ${st.discipline}`);
    }
    if (strictAssets && !fs.existsSync(path.join(ROOT, st.bg))) {
      errors.push(`Missing stage asset file: ${st.bg}`);
    }
  }

  for (const f of reg.fighters) {
    if (!f.id || !f.name || !f.discovery || !f.edu || !f.moves) {
      errors.push(`Fighter missing core fields: ${f.id}`);
      continue;
    }
    if (seenFighters.has(f.id)) {
      errors.push(`Duplicate fighter id: ${f.id}`);
    }
    seenFighters.add(f.id);

    if (!reg.disciplines[f.discipline]) {
      errors.push(`Fighter ${f.id} has invalid discipline: ${f.discipline}`);
    }
    if (!reg.stageMap[f.stageId]) {
      errors.push(`Fighter ${f.id} references unknown stageId: ${f.stageId}`);
    }
    for (const mk of ["light", "heavy", "special", "super"]) {
      const mv = f.moves[mk];
      if (!mv || !mv.name || !mv.mechanism || !mv.vfx || typeof mv.damage !== "number") {
        errors.push(`Fighter ${f.id} move '${mk}' is incomplete`);
      }
    }
    if (!Array.isArray(f.edu.howItWorks) || f.edu.howItWorks.length < 3) {
      errors.push(`Fighter ${f.id} edu.howItWorks must have at least 3 steps`);
    }
    if (strictAssets) {
      for (const rel of [f.portrait, f.sprite]) {
        if (!fs.existsSync(path.join(ROOT, rel))) {
          errors.push(`Missing fighter asset for ${f.id}: ${rel}`);
        }
      }
    } else {
      if (!fs.existsSync(path.join(ROOT, f.portrait))) {
        warnings.push(`Pending portrait: ${f.portrait}`);
      }
      if (!fs.existsSync(path.join(ROOT, f.sprite))) {
        warnings.push(`Pending sprite sheet: ${f.sprite}`);
      }
    }
  }

  for (const syn of reg.synergies) {
    if (!syn.id || !Array.isArray(syn.members) || syn.members.length !== 3) {
      errors.push(`Invalid synergy entry: ${syn.id}`);
      continue;
    }
    for (const m of syn.members) {
      if (!reg.fighterMap[m]) {
        errors.push(`Synergy ${syn.id} references unknown fighter: ${m}`);
      }
    }
  }

  const seenQuiz = new Set();
  for (const q of reg.quizzes) {
    if (!q.id || !q.question || !Array.isArray(q.options) || q.options.length !== 4) {
      errors.push(`Invalid quiz item: ${q.id}`);
      continue;
    }
    if (seenQuiz.has(q.id)) errors.push(`Duplicate quiz id: ${q.id}`);
    seenQuiz.add(q.id);
    if (!reg.fighterMap[q.fighterId]) {
      errors.push(`Quiz ${q.id} references unknown fighterId: ${q.fighterId}`);
    }
    if (q.answerIndex < 0 || q.answerIndex > 3) {
      errors.push(`Quiz ${q.id} has out-of-range answerIndex: ${q.answerIndex}`);
    }
  }
}

if (shouldBump && errors.length === 0) {
  const now = new Date();
  const stamp = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
    "_",
    String(now.getHours()).padStart(2, "0"),
    String(now.getMinutes()).padStart(2, "0")
  ].join("");
  const htmlPath = path.join(ROOT, "index.html");
  const html = fs.readFileSync(htmlPath, "utf8");
  const updated = html.replace(/\?v=[0-9_]+/g, `?v=${stamp}`);
  fs.writeFileSync(htmlPath, updated, "utf8");
  console.log(`[bump] Updated index.html cache-busters to ?v=${stamp}`);
}

console.log(
  `[validate] Packs: ${reg.packs.length} | Fighters: ${reg.fighters.length} | Stages: ${reg.stages.length} | Synergies: ${reg.synergies.length} | Quizzes: ${reg.quizzes.length}`
);
console.log(`[validate] Errors: ${errors.length} | Pending image assets (using procedural fallback): ${warnings.length}`);

if (errors.length > 0) {
  for (const err of errors) console.error("  ERROR:", err);
  process.exit(1);
}
