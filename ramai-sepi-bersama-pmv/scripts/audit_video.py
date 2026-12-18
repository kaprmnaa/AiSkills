#!/usr/bin/env python3
"""Audit video hasil render: jumlah frame, lonjakan glitch, dan contact sheet per scene."""
import argparse, os
import numpy as np
from PIL import Image, ImageDraw

try:
    import imageio_ffmpeg as ffmpeg
except ImportError:
    raise SystemExit("pip install imageio-ffmpeg pillow numpy")

# detik mulai tiap scene (harus sama dengan template/src/Main.tsx)
SCENE_STARTS = [0, 1.0, 2.9, 5.0, 8.0, 10.0, 12.0, 14.0, 17.0, 18.5, 22.0, 23.0, 24.0, 26.5, 31.0, 32.5, 35.0, 36.5]
EXPECT_FRAMES = 2396  # 39,93s @ 60fps
EXPECT_FPS = 60
# hentakan sengaja di dalam scene (ganti foto/klip + kilat putih) — bukan glitch
INTENTIONAL = [1.95, 2.5, 8.55, 9.2, 11.0, 22.5, 27.5, 28.4, 29.8]
TRANS_FRAMES = 22  # transisi antar scene ±0,32 dtk


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("video")
    ap.add_argument("--out-dir", default="out/audit")
    a = ap.parse_args()
    os.makedirs(a.out_dir, exist_ok=True)
    reader = ffmpeg.read_frames(a.video)
    meta = next(reader)
    w, h = meta["size"]; fps = meta["fps"]
    print(f"VIDEO: {w}x{h} @ {fps}fps -> {'OK' if abs(fps - EXPECT_FPS) < 0.5 else 'FPS TIDAK 60'}")
    want = {int((s + 0.6) * fps) for s in SCENE_STARTS}
    want |= {int(i * (EXPECT_FRAMES - 1) / 29) for i in range(30)}
    saved, mads, prev, idx = {}, [], None, 0
    for raw in reader:
        arr = np.frombuffer(raw, dtype=np.uint8).reshape((h, w, 3))
        small = arr[::4, ::4, :].astype(np.float32)
        if prev is not None:
            mads.append(float(np.mean(np.abs(small - prev))))
        prev = small
        if idx in want:
            saved[idx] = Image.fromarray(arr).resize((320, int(320 * h / w)))
        idx += 1
    total = idx
    print(f"TOTAL FRAMES: {total} (diharapkan {EXPECT_FRAMES}) -> {'OK' if abs(total - EXPECT_FRAMES) <= 2 else 'TIDAK SESUAI'}")
    m = np.array(mads)
    cuts = {int(s * fps) for s in SCENE_STARTS}
    hits = {int(s * fps) for s in INTENTIONAL}
    med = float(np.median(m)) if len(m) else 0
    spikes = [i + 1 for i in range(1, len(m) - 1) if m[i] > max(40, med * 12) and m[i] > 2.2 * max(m[i - 1], m[i + 1]) and not any(abs(i + 1 - c) <= TRANS_FRAMES for c in cuts) and not any(abs(i + 1 - c) <= 8 for c in hits)]
    print(f"LONJAKAN GLITCH DI LUAR PERGANTIAN SCENE: {len(spikes)} {spikes[:20]}")
    keys = sorted(saved)
    cols = 6; rows = (len(keys) + cols - 1) // cols
    th = saved[keys[0]].size[1]
    sheet = Image.new("RGB", (320 * cols, th * rows)); d = ImageDraw.Draw(sheet)
    for i, k in enumerate(keys):
        x, y = (i % cols) * 320, (i // cols) * th
        sheet.paste(saved[k], (x, y)); d.rectangle([x, y, x + 86, y + 13], fill="black"); d.text((x + 3, y + 1), f"f{k} ({k / fps:.2f}s)", fill="yellow")
    p = os.path.join(a.out_dir, "audit_contact_sheet.jpg")
    sheet.save(p, quality=88)
    print(f"CONTACT SHEET -> {p}")


if __name__ == "__main__":
    main()
