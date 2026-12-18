#!/usr/bin/env python3
"""Deteksi onset/beat dari lagu -> template/src/lib/beats.ts (dipakai untuk sinkron motion).

  python analyze_beats.py lagu.mp3 --out template/src/lib/beats.ts
Hanya butuh numpy + ffmpeg (atau imageio-ffmpeg).
"""
import argparse, shutil, subprocess, sys
from pathlib import Path
import numpy as np


def ffmpeg_exe():
    exe = shutil.which("ffmpeg")
    if exe:
        return exe
    try:
        import imageio_ffmpeg
        return imageio_ffmpeg.get_ffmpeg_exe()
    except Exception:
        sys.exit("ffmpeg tidak ditemukan (pip install imageio-ffmpeg)")


def analyze(path, sr=22050, hop=256, win=1024, max_dur=40.5):
    raw = subprocess.run([ffmpeg_exe(), "-v", "error", "-i", str(path), "-t", str(max_dur), "-ac", "1", "-ar", str(sr), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, dtype=np.float32)
    n = 1 + (len(x) - win) // hop
    w = np.hanning(win)
    frames = np.stack([x[i * hop:i * hop + win] * w for i in range(n)])
    mag = np.abs(np.fft.rfft(frames, axis=1))
    mag = np.log1p(mag * 20)
    flux = np.maximum(0, np.diff(mag, axis=0)).sum(axis=1)
    flux = np.concatenate([[0], flux])
    # tekankan low-mid (kick/snare/bass) sedikit
    low = np.maximum(0, np.diff(mag[:, :60], axis=0)).sum(axis=1)
    flux = flux / (flux.max() + 1e-9) + 0.8 * np.concatenate([[0], low]) / (low.max() + 1e-9)
    k = 9
    smooth = np.convolve(flux, np.ones(k) / k, mode="same")
    thr = np.convolve(flux, np.ones(43) / 43, mode="same") * 1.35 + 0.05
    fps = sr / hop
    peaks, last = [], -1
    for i in range(2, len(flux) - 2):
        if flux[i] >= flux[i - 1] and flux[i] > flux[i + 1] and flux[i] > thr[i] and flux[i] > smooth[i]:
            t = i / fps
            if t - last > 0.14:
                peaks.append((t, float(flux[i])))
                last = t
    mx = max(p[1] for p in peaks) if peaks else 1
    return [(round(t, 3), round(s / mx, 2)) for t, s in peaks]


def write_ts(beats, out):
    body = ",\n".join(f"  [{t}, {s}]" for t, s in beats)
    Path(out).write_text(
        "// Dibuat oleh scripts/analyze_beats.py — [detik, kekuatan 0..1]\n"
        "export const BEATS: Array<[number, number]> = [\n" + body + "\n];\n", encoding="utf8")


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("audio")
    ap.add_argument("--out", required=True)
    a = ap.parse_args()
    b = analyze(a.audio)
    write_ts(b, a.out)
    print(f"{len(b)} beat -> {a.out}")
