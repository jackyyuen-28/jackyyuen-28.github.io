# King of Scientists — Batch 3 Asset Generation Prompt (Google AI Pro Gemini Web)

> 使用方式：打開 Google AI Pro 的 **Gemini Web**，開啟 **「電腦」模式（支援執行 Python + Pillow）**，將以下整段 Prompt 複製貼上即可一次產出全部 **39 張** Batch 3 正式點陣圖並自動裁切去背打包成 `kos-bio-b03-assets.zip`。
>
> 完成後將 `kos-bio-b03-assets.zip` 放到 `C:\Users\yopin\Downloads\` 並告訴我，我會立即安裝、啟用 3 個新 VFX、跑 `--strict-assets --bump` 驗證並部署上 GitHub Pages。

---

## Copy-Paste Prompt

```text
You are producing the complete Batch 3 raster art pack for "The King of Scientists" (a bright clinical-white synthetic biology & biomedical arcade fighting game with comic-ink outlines, matching Batches 1 and 2).

Use Nano Banana image generation AND your Python/Pillow computer environment to post-process and package ALL 39 files into a single ZIP named `kos-bio-b03-assets.zip` with this exact folder structure:

kos-bio-b03-assets.zip
├── vfx/        (3 files, 512x512 RGB JPG on PURE #000000 BLACK background)
├── portraits/  (12 files, 512x512 RGB JPG, bright cleanroom lab backdrop)
├── sprites/    (12 files, 1024x1024 RGBA PNG, transparent 2x2 grid, comic-ink outlines)
└── stages/     (12 files, 1280x720 RGB JPG, bright clinical cleanroom lab backgrounds)

CRITICAL RULES:
- NO text, NO letters, NO numbers, NO watermarks, NO logos, NO UI elements inside any image.
- ALL images must be high-craft raster illustrations matching the existing comic-ink cel-shaded anime-arcade fighting-game style (clean dark ink outlines, crisp cel shading, luminous bright synthetic-biology palette). NO SVG, NO flat clip-art.
- For `vfx/`: MUST have a pure solid `#000000` black background (rendered in-game with additive `screen` blending). Luminous center-focused energy effect with clean fade to black at all 4 edges.
- For `sprites/`: Generate a 2x2 grid sprite sheet on a flat pure `#00FF00` chroma-green background showing the SAME scientist in 4 distinct fighting poses:
  - Top-Left: Idle fighting stance facing RIGHT
  - Top-Right: Light/Heavy attack strike lunge facing RIGHT
  - Bottom-Left: Special cast / raised-hand power pose facing RIGHT
  - Bottom-Right: Defensive guard / hit recoil facing RIGHT
  NO baked-in glowing VFX/lasers/auras around the character. Then use Python + Pillow to:
  1. Split into 4 equal quadrants (each placed into a 512x512 tile).
  2. Remove the `#00FF00` green screen cleanly with soft anti-spill (desaturate any leftover green fringe pixels near edges).
  3. Scale each character pose proportionally so character height fills ~86% of tile height (440px inside 512x512).
  4. Bottom-align feet consistently to the baseline at y = 492px and horizontally center each figure.
  5. Reassemble into a single `1024x1024` transparent RGBA PNG.
- For `portraits/`: 512x512 RGB JPG chest-up dynamic hero portrait, facing slightly right, crisp comic-ink outlines, bright white/soft-tint clinical background matching the scientist's accent color.
- For `stages/`: 1280x720 RGB JPG wide side-scrolling 2D fighting game background, bright luminous cleanroom/white laboratory aesthetic (even for ancient medicine halls, keep them sunlit, bright marble/ivory/clean architectural daylight with a wide flat uncluttered floor band across the bottom 25% where fighters stand).

---
### 1. VFX SPRITES (3 files -> `vfx/<id>.jpg`, 512x512 RGB JPG, pure `#000000` black background)
1. `photochem_storm.jpg` — Super-resolution photochemical light burst: electric cyan and sapphire single-molecule star-flashes, crisp concentric optical diffraction rings, blinking laser photon points forming a swirling nanoscopic storm on pure #000000 black background.
2. `ethics_ccr5.jpg` — Bioethics red-alert DNA lock: crimson-rose geometric warning halo framing a fractured double-helix lock and precision energy ring, dramatic comic-energy sparks fading cleanly to pure #000000 black background.
3. `herbal_artemisinin.jpg` — Artemisinin botanical energy swirl: luminous emerald-jade and warm gold molecular peroxide-bridge ring surrounded by swirling stylized translucent leaf-essence arcs and healing sparks on pure #000000 black background.

---
### 2. FIGHTER PORTRAITS (12 files -> `portraits/<id>.jpg`, 512x512 RGB JPG) & SPRITE SHEETS (12 files -> `sprites/<id>.png`, 1024x1024 RGBA PNG)

1. `he_jiankui` — Chinese male biomedical scientist (late 30s), short black hair, rimless glasses, crisp white lab coat with crimson `#e11d48` accent lanyard & tie, serious reflective expression. Neutral scientific portrait, NO villain styling.
2. `al_zahrawi` — Medieval Andalusian scholar-surgeon (circa 1000 CE), neatly trimmed dark beard, white-and-sky-blue `#0284c7` scholarly robe with gold-trimmed turban, holding a sleek silver surgical forceps/caliper. Dignified heroic martial posture.
3. `zhang_zhongjing` — Classical Han-dynasty physician sage (circa 205 CE), wise serene expression, neat grey-streaked beard, flowing ivory-white and jade-teal `#0d9488` traditional scholar hanfu robe, carrying a subtle bamboo medical scroll.
4. `zhuang_xiaowei` — Chinese-American female biophysicist (50s), confident bright smile, shoulder-length dark hair, tailored white lab coat over sky-blue `#0284c7` blouse, modern precision optical aesthetic.
5. `moerner` — American male physical chemist (60s-70s), friendly sharp eyes, neat silver hair and mustache, glasses, crisp white lab coat over deep teal `#0d9488` shirt, subtle laser-optics pin.
6. `calvin` — Mid-century American male biochemist (1950s), classic wavy dark-grey hair, sharp suit beneath crisp white lab coat with olive-lime `#65a30d` tie, bright energetic smile.
7. `hippocrates` — Classical Greek physician sage (circa 400 BCE), noble marble-statue bearing, neatly curled white beard, crisp sunlit ivory-white himation cloak with cerulean-blue `#0284c7` trim, carrying a simple wooden staff of Asclepius (no harsh glow).
8. `li_shizhen` — Ming-dynasty Chinese master herbalist (1578 CE), dignified gentle expression, neat dark-grey goatee, Ming scholar cap, bright ivory and botanical-green `#65a30d` robe, subtle leather herb satchel strap.
9. `tu_youyou` — Chinese female pharmaceutical scientist (elderly, iconic Nobel-era poise), warm determined expression, neat short dark-grey hair, elegant glasses, crisp white lab coat over soft mint-teal `#0d9488` sweater.
10. `weiss` — Contemporary American male synthetic biologist (50s), short dark-brown hair, subtle stubble, smart white lab coat over violet `#7c3aed` collared shirt, futuristic cleanroom programmer vibe.
11. `keasling` — Contemporary American male metabolic engineer (50s), warm confident smile, neat short light-brown hair, crisp white lab coat over amber-gold `#d97706` button-down shirt, rolled cuffs.
12. `baker` — Contemporary American male protein-design scientist (60s), friendly energetic smile, short light-grey hair, clean white lab coat over sky-blue `#0284c7` shirt with subtle violet `#7c3aed` lanyard.

---
### 3. STAGES (12 files -> `stages/<id>.jpg`, 1280x720 RGB JPG, bright cleanroom / sunlit architectural daylight)

1. `he_jiankui_bioethics_lab.jpg` — Ultra-clean white modern gene-editing bioethics review cleanroom, glass observation wall, soft crimson `#e11d48` status strip accents, sleek glossy pale-slate fighting floor.
2. `al_zahrawi_surgery_hall.jpg` — Sunlit Andalusian Cordoba marble medical hall with white horseshoe arches, warm ivory sunlight, gleaming brass/silver surgical instrument display cabinets far in the background, bright flat marble floor.
3. `zhang_zhongjing_hall.jpg` — Serene bright Han-dynasty classical medical academy courtyard, pale wood pillars, soft jade-celadon ceramic herb jars neatly lined along the back wall, morning sunlight across a flat pale stone floor.
4. `zhuang_storm_lab.jpg` — Bright white Harvard optical imaging cleanroom, sleek glass optical tables, sky-blue laser safety partitions, glowing subtle cyan wall panels, clean epoxy lab floor.
5. `moerner_optics_lab.jpg` — Luminous Stanford single-molecule optics laboratory, white cleanroom ceiling panels, stainless optical bench far back, soft teal-and-cyan prism light reflections across a bright flat lab floor.
6. `calvin_photo_lab.jpg` — Bright sunlit Berkeley glasshouse-biochemistry lab, clear cylindrical glass algae bioreactors lined cleanly in the background, lush crisp green tint in daylight, pale flat cleanroom floor.
7. `hippocrates_temple.jpg` — Sunlit white marble medical sanctuary on Kos island overlooking calm azure Aegean sea sky, Doric white marble columns framing the far background, bright flat travertine courtyard floor.
8. `li_shizhen_herbarium.jpg` — Bright airy Ming-dynasty botanical herbarium pavilion overlooking sunlit terraced herb gardens, tidy wooden apothecary shelves far back, soft golden daylight on a flat pale stone floor.
9. `tu_youyou_lab.jpg` — Crisp white modern pharmaceutical extraction cleanroom, gleaming glass rotary evaporators and distillation glassware neatly arranged along the rear bench, soft mint-green accents, flat bright lab floor.
10. `weiss_circuit_lab.jpg` — Bright futuristic MIT synthetic biology cleanroom, frosted white glass walls with subtle violet `#7c3aed` circuit-grid etchings, sleek white bioreactor racks far back, flat glossy white floor.
11. `keasling_yeast_lab.jpg` — Bright modern Berkeley yeast biofoundry, gleaming stainless-steel fermentation tanks and golden-amber sight glasses behind clean glass walls, sunlit skylight ceiling, flat bright concrete-epoxy floor.
12. `baker_protein_lab.jpg` — Bright panoramic Seattle computational protein-design institute, floor-to-ceiling windows overlooking misty bright sky, large pale minimalist glass screen silhouettes displaying abstract ribbon curves (NO text) far behind, clean flat white floor.

---
### FINAL VERIFICATION & PACKAGING
Before zipping, run a Python verification script confirming:
- Exactly 3 JPGs in `vfx/` (512x512 RGB)
- Exactly 12 JPGs in `portraits/` (512x512 RGB)
- Exactly 12 PNGs in `sprites/` (1024x1024 RGBA with transparent background, alpha < 10 in corners)
- Exactly 12 JPGs in `stages/` (1280x720 RGB)
- All filenames match the exact IDs listed above.
- Zip everything cleanly into `kos-bio-b03-assets.zip` and present the download link.
```
