#!/usr/bin/env python3
"""
Zero-token local asset pipeline for King of Scientists: Bio-Genesis.
Processes raw Gemini Web (Nano Banana) images from incoming/<batch>/ into:
  - assets/portraits/<id>.jpg   (512x512 RGB)
  - assets/sprites/<id>.png     (1024x1024 RGBA 2x2 sheet, 86% height, foot-baseline aligned)
  - assets/stages/<id>.jpg      (1280x720 RGB)
  - qa/overview-<batch>.png     (QA inspection contact sheet)

Usage:
  python scripts/build_pack_assets.py --batch bio-b01
"""

import argparse
from pathlib import Path
from PIL import Image, ImageDraw, ImageOps


def remove_greenscreen_and_spill(img: Image.Image) -> Image.Image:
    """Remove green-screen (#00FF00), corner solid bg, or checkerboard gray/white bg with edge anti-spill."""
    rgba = img.convert("RGBA")
    w, h = rgba.size
    px = rgba.load()

    # Sample corners to detect background type
    corners = [px[0, 0], px[w - 1, 0], px[0, h - 1], px[w - 1, h - 1]]
    avg_r = sum(c[0] for c in corners) / 4
    avg_g = sum(c[1] for c in corners) / 4
    avg_b = sum(c[2] for c in corners) / 4
    is_greenscreen = avg_g > avg_r + 35 and avg_g > avg_b + 35

    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            if a == 0:
                continue

            if is_greenscreen:
                # Key out green-dominant pixels and soften transition fringe
                green_dom = g - max(r, b)
                if green_dom > 55 and g > 110:
                    px[x, y] = (r, g, b, 0)
                elif green_dom > 18 and g > 90:
                    alpha_scale = max(0.0, min(1.0, 1.0 - (green_dom - 18) / 37.0))
                    # De-spill green tint on boundary pixels
                    new_g = min(g, max(r, b) + 10)
                    px[x, y] = (r, new_g, b, int(a * alpha_scale))
            else:
                # Corner-matched neutral/checkerboard background removal
                if abs(r - g) < 16 and abs(g - b) < 16:
                    dist_corner = abs(r - avg_r)
                    if dist_corner < 28 or (r > 238 and g > 238 and b > 238):
                        px[x, y] = (r, g, b, 0)

    return rgba


def normalize_sprite_sheet(raw_path: Path, out_path: Path) -> Image.Image:
    """Slice 2x2 sheet, clean background, normalize each pose to 86% height anchored at foot baseline."""
    img = Image.open(raw_path)
    clean = remove_greenscreen_and_spill(img)
    w, h = clean.size
    cw, ch = w // 2, h // 2

    target_cell = 512
    target_height = int(target_cell * 0.86)  # 440 px height
    foot_baseline = 500  # Anchor feet 12px above cell bottom

    sheet = Image.new("RGBA", (target_cell * 2, target_cell * 2), (0, 0, 0, 0))

    for idx in range(4):
        col = idx % 2
        row = idx // 2
        cell = clean.crop((col * cw, row * ch, (col + 1) * cw, (row + 1) * ch))

        # Find tight bounding box of non-transparent pixels
        alpha = cell.getchannel("A")
        bbox = alpha.getbbox()
        if not bbox:
            continue

        cropped = cell.crop(bbox)
        bw, bh = cropped.size
        if bw == 0 or bh == 0:
            continue

        scale = min(target_height / bh, (target_cell - 32) / bw)
        nw = max(1, int(round(bw * scale)))
        nh = max(1, int(round(bh * scale)))
        resized = cropped.resize((nw, nh), Image.Resampling.LANCZOS)

        dest_x = col * target_cell + (target_cell - nw) // 2
        dest_y = row * target_cell + (foot_baseline - nh)
        sheet.paste(resized, (dest_x, dest_y), resized)

    out_path.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(out_path, "PNG", optimize=True)
    return sheet


def process_portrait(raw_path: Path, out_path: Path) -> Image.Image:
    img = Image.open(raw_path).convert("RGB")
    fitted = ImageOps.fit(img, (512, 512), method=Image.Resampling.LANCZOS)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    fitted.save(out_path, "JPEG", quality=92, optimize=True)
    return fitted


def process_stage(raw_path: Path, out_path: Path) -> Image.Image:
    img = Image.open(raw_path).convert("RGB")
    fitted = ImageOps.fit(img, (1280, 720), method=Image.Resampling.LANCZOS)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    fitted.save(out_path, "JPEG", quality=90, optimize=True)
    return fitted


def build_qa_sheet(entries: list, qa_path: Path):
    if not entries:
        return
    tile_w, tile_h = 360, 140
    cols = 3
    rows = (len(entries) + cols - 1) // cols
    canvas = Image.new("RGB", (cols * tile_w, rows * tile_h), (10, 22, 36))
    draw = ImageDraw.Draw(canvas)

    for i, (label, port_img, spr_img) in enumerate(entries):
        c = i % cols
        r = i // cols
        x0, y0 = c * tile_w, r * tile_h
        draw.rectangle([x0 + 4, y0 + 4, x0 + tile_w - 4, y0 + tile_h - 4], outline=(0, 212, 255))
        if port_img:
            p_thumb = port_img.resize((96, 96), Image.Resampling.LANCZOS)
            canvas.paste(p_thumb, (x0 + 12, y0 + 28))
        if spr_img:
            s_thumb = spr_img.resize((112, 112), Image.Resampling.LANCZOS)
            canvas.paste(s_thumb, (x0 + 120, y0 + 16), s_thumb)
        draw.text((x0 + 12, y0 + 8), label, fill=(0, 245, 160))

    qa_path.parent.mkdir(parents=True, exist_ok=True)
    canvas.save(qa_path, "PNG")


def find_image(folder: Path, stem: str):
    if not folder.exists():
        return None
    for ext in (".png", ".jpg", ".jpeg", ".webp"):
        cand = folder / f"{stem}{ext}"
        if cand.exists():
            return cand
    return None


def main():
    parser = argparse.ArgumentParser(description="Build King of Scientists production assets.")
    parser.add_argument("--batch", default="bio-b01", help="Subfolder inside incoming/")
    parser.add_argument("--root", default=".", help="Project root directory")
    args = parser.parse_args()

    root = Path(args.root).resolve()
    incoming = root / "incoming" / args.batch
    portraits_in = incoming / "portraits"
    sprites_in = incoming / "sprites_raw"
    stages_in = incoming / "stages_raw"

    stems = set()
    for d in (portraits_in, sprites_in):
        if d.exists():
            for p in d.iterdir():
                if p.is_file() and p.suffix.lower() in (".png", ".jpg", ".jpeg", ".webp"):
                    stems.add(p.stem)

    qa_entries = []
    for stem in sorted(stems):
        p_in = find_image(portraits_in, stem)
        s_in = find_image(sprites_in, stem)
        port_img = process_portrait(p_in, root / "assets" / "portraits" / f"{stem}.jpg") if p_in else None
        spr_img = normalize_sprite_sheet(s_in, root / "assets" / "sprites" / f"{stem}.png") if s_in else None
        qa_entries.append((stem, port_img, spr_img))
        print(f"[fighter] {stem}: portrait={'OK' if port_img else '-'} sprite={'OK' if spr_img else '-'}")

    stage_count = 0
    if stages_in.exists():
        for p in sorted(stages_in.iterdir()):
            if p.is_file() and p.suffix.lower() in (".png", ".jpg", ".jpeg", ".webp"):
                process_stage(p, root / "assets" / "stages" / f"{p.stem}.jpg")
                stage_count += 1
                print(f"[stage]   {p.stem}: OK")

    if qa_entries:
        qa_out = root / "qa" / f"overview-{args.batch}.png"
        build_qa_sheet(qa_entries, qa_out)
        print(f"[qa]      Saved overview sheet: {qa_out}")

    print(f"Done: {len(qa_entries)} fighter entries, {stage_count} stages processed.")


if __name__ == "__main__":
    main()
