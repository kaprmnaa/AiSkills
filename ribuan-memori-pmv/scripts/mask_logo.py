"""
Auto-detect and circular-mask any campus/school logo into a crisp transparent PNG.
Handles:
  - Transparent PNG emblems
  - Logos on white/solid backgrounds
  - Downloaded logo previews with bottom watermark/download banners (e.g. YEDEPE / PNGWing / Freepik bars)
"""
import argparse
import os
import sys
import numpy as np
from PIL import Image, ImageDraw


def mask_campus_logo(input_path: str, output_path: str, size: int = 512) -> None:
    img = Image.open(input_path).convert("RGBA")
    arr = np.array(img)
    h, w, _ = arr.shape

    alpha = arr[:, :, 3]
    has_transparency = float(np.mean(alpha < 20)) > 0.05

    if has_transparency:
        fg = alpha > 24
    else:
        # Estimate background from top corners (most downloaded logos have solid white/light top corners)
        corners = np.concatenate([
            arr[: min(12, h), : min(12, w), :3].reshape(-1, 3),
            arr[: min(12, h), max(0, w - 12) :, :3].reshape(-1, 3),
        ], axis=0)
        bg = np.median(corners, axis=0)
        diff = np.max(np.abs(arr[:, :, :3].astype(np.float32) - bg.astype(np.float32)), axis=2)
        fg = diff > 24.0

    # Find vertical foreground bands separated by blank gaps (>= 4px)
    row_counts = fg.sum(axis=1)
    bands = []
    in_band = False
    start_y = 0
    gap = 0
    for y in range(h):
        if row_counts[y] > 2:
            if not in_band:
                start_y = y
                in_band = True
            gap = 0
        else:
            if in_band:
                gap += 1
                if gap >= 4:
                    bands.append((start_y, y - gap))
                    in_band = False
                    gap = 0
    if in_band:
        bands.append((start_y, h - 1 - gap))

    # Filter out wide bottom watermark/download banners
    valid_bands = []
    for y0, y1 in bands:
        bh = y1 - y0 + 1
        if bh < 16:
            continue
        sub = fg[y0 : y1 + 1, :]
        xs = np.where(sub.any(axis=0))[0]
        if len(xs) == 0:
            continue
        x0, x1 = int(xs[0]), int(xs[-1])
        bw = x1 - x0 + 1
        is_bottom_banner = (y1 >= h * 0.88) and (bw >= w * 0.72) and (bw / max(bh, 1) > 2.3)
        if not is_bottom_banner:
            valid_bands.append((bw * bh, x0, y0, x1, y1))

    if valid_bands:
        # Pick the primary emblem band (largest bounding area)
        valid_bands.sort(key=lambda t: t[0], reverse=True)
        _, x0, y0, x1, y1 = valid_bands[0]
    else:
        ys, xs = np.where(fg)
        if len(xs) == 0:
            x0, y0, x1, y1 = 0, 0, w - 1, h - 1
        else:
            x0, y0, x1, y1 = int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())

    bw = x1 - x0 + 1
    bh = y1 - y0 + 1
    cx = (x0 + x1) / 2.0
    cy = (y0 + y1) / 2.0
    aspect = bw / max(bh, 1)

    if 0.86 <= aspect <= 1.16:
        # Circular emblem: tight square crop with 1px inward trim to remove faint white fringe
        side = max(bw, bh) - 2
        half = side / 2.0
        crop_box = (
            max(0, int(round(cx - half))),
            max(0, int(round(cy - half))),
            min(w, int(round(cx + half))),
            min(h, int(round(cy + half))),
        )
        cropped = img.crop(crop_box).resize((size, size), Image.Resampling.LANCZOS)
    else:
        # Non-circular crest/shield: fit inside a crisp circular badge with clean padding
        pad_side = int(round(max(bw, bh) * 1.16))
        canvas = Image.new("RGBA", (pad_side, pad_side), (250, 248, 244, 255) if not has_transparency else (0, 0, 0, 0))
        emblem = img.crop((x0, y0, x1 + 1, y1 + 1))
        px = (pad_side - bw) // 2
        py = (pad_side - bh) // 2
        canvas.paste(emblem, (px, py), emblem)
        cropped = canvas.resize((size, size), Image.Resampling.LANCZOS)

    # 4x supersampled anti-aliased circular alpha mask (only the circular logo remains!)
    ss = size * 4
    mask_hi = Image.new("L", (ss, ss), 0)
    draw = ImageDraw.Draw(mask_hi)
    margin = 4  # 1px at final resolution for silky anti-aliased edge
    draw.ellipse((margin, margin, ss - margin - 1, ss - margin - 1), fill=255)
    circle_mask = mask_hi.resize((size, size), Image.Resampling.LANCZOS)

    r, g, b, a = cropped.split()
    a_np = np.array(a, dtype=np.float32)
    m_np = np.array(circle_mask, dtype=np.float32) / 255.0
    final_a = Image.fromarray(np.clip(a_np * m_np, 0, 255).astype(np.uint8), mode="L")
    result = Image.merge("RGBA", (r, g, b, final_a))

    os.makedirs(os.path.dirname(os.path.abspath(output_path)), exist_ok=True)
    result.save(output_path, "PNG")
    print(f"MASKED LOGO OK: {input_path} -> {output_path} ({size}x{size}, emblem box=({x0},{y0})-({x1},{y1}), aspect={aspect:.2f})")


def main() -> None:
    parser = argparse.ArgumentParser(description="Auto-detect and circular-mask a campus/school logo into transparent PNG.")
    parser.add_argument("input", help="Path to source logo image (JPG/PNG/WEBP)")
    parser.add_argument("output", help="Path to output circular transparent PNG")
    parser.add_argument("--size", type=int, default=512, help="Output PNG size (default: 512)")
    args = parser.parse_args()
    mask_campus_logo(args.input, args.output, size=args.size)


if __name__ == "__main__":
    main()
