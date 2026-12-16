"""
1,686-frame glitch & handoff audit + visual contact sheet generator for Ribuan Memori PMV.
"""
import argparse
import os
import numpy as np
import imageio_ffmpeg as ffmpeg
from PIL import Image, ImageDraw


def audit_video(video_path: str, out_dir: str) -> None:
    os.makedirs(out_dir, exist_ok=True)
    reader = ffmpeg.read_frames(video_path)
    vmeta = next(reader)
    w, h = vmeta["size"]
    fps = vmeta["fps"]
    dur = vmeta.get("duration")
    print(f"VIDEO: {w}x{h} @ {fps}fps, dur={dur}s")

    timeline_targets = [int(i * 1685 / 19) for i in range(20)]
    highlight_targets = [
        0, 95, 238, 256, 354,
        445, 532, 592, 645, 785,
        894, 944, 1004, 1005, 1135,
        1192, 1335, 1504, 1524, 1568,
    ]
    want = set(timeline_targets) | set(highlight_targets)
    saved = {}

    prev = None
    mads = []
    idx = 0
    for raw in reader:
        arr = np.frombuffer(raw, dtype=np.uint8).reshape((h, w, 3))
        small = arr[::4, ::4, :].astype(np.float32)
        if prev is not None:
            mads.append(float(np.mean(np.abs(small - prev))))
        prev = small
        if idx in want:
            saved[idx] = Image.fromarray(arr).resize((360, 450), Image.Resampling.LANCZOS)
        idx += 1

    mads = np.array(mads)
    print(f"TOTAL FRAMES: {idx}")
    print(f"MAD stats: mean={mads.mean():.2f}, p95={np.percentile(mads, 95):.2f}, p99={np.percentile(mads, 99):.2f}, max={mads.max():.2f} at f{int(np.argmax(mads)) + 1}")

    glitches = []
    for i in range(1, len(mads) - 1):
        nb = max(mads[i - 1], mads[i + 1], 0.5)
        if mads[i] > 18.0 and mads[i] > 3.5 * nb:
            glitches.append((i + 1, round(float(mads[i]), 2), round(float(mads[i - 1]), 2), round(float(mads[i + 1]), 2)))
    print(f"ISOLATED GLITCH SPIKES (>18 & >3.5x neighbors): {len(glitches)}")
    for g in glitches[:10]:
        print("  SPIKE:", g)

    if len(mads) > 1010:
        handoff = [(f, round(float(mads[f - 1]), 2)) for f in range(1002, 1009)]
        print("HANDOFF ReelsCard2->S6 (f1002..1008):", handoff)

    def make_sheet(frames: list[int], out_path: str) -> None:
        cols, rows = 5, 4
        cw, ch = 360, 450
        sheet = Image.new("RGB", (cols * cw, rows * ch), (12, 12, 14))
        draw = ImageDraw.Draw(sheet)
        for k, f in enumerate(frames[:20]):
            if f not in saved:
                continue
            r, c = divmod(k, cols)
            sheet.paste(saved[f], (c * cw, r * ch))
            draw.rectangle([c * cw + 6, r * ch + 6, c * cw + 148, r * ch + 30], fill=(0, 0, 0))
            draw.text((c * cw + 12, r * ch + 11), f"f{f} ({f / 60:.2f}s)", fill=(255, 235, 140))
        sheet.save(out_path, quality=92)
        print("SAVED:", out_path)

    make_sheet(timeline_targets, os.path.join(out_dir, "audit_timeline_sheet.jpg"))
    make_sheet(highlight_targets, os.path.join(out_dir, "audit_highlights_sheet.jpg"))


def main() -> None:
    parser = argparse.ArgumentParser(description="Audit rendered Ribuan Memori PMV video.")
    parser.add_argument("video", help="Path to rendered MP4 file")
    parser.add_argument("--out-dir", default="./audit_out", help="Directory to save contact sheets")
    args = parser.parse_args()
    audit_video(args.video, args.out_dir)


if __name__ == "__main__":
    main()
