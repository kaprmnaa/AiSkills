#!/usr/bin/env python3
"""
Siapkan proyek Remotion "Ramai Sepi Bersama" (Hindia) dari template skill.

Contoh:
  python setup_project.py --dest ./rsb-studio --instagram elvara.class --class-name "XII A3" --year 2026 \
      --photos ./Semua_Foto [--clips ./klip] [--media lagu.mp3]
"""
import argparse, json, os, re, shutil, subprocess, sys
from pathlib import Path

try:
    from PIL import Image, ImageOps
except ImportError:
    sys.exit("Pillow belum terpasang. Jalankan: pip install pillow")

SKILL = Path(__file__).resolve().parent.parent
IMG_EXT = {".jpg", ".jpeg", ".png", ".webp", ".heic", ".bmp"}
VID_EXT = {".mp4", ".mov", ".m4v", ".webm", ".mkv"}


def ffmpeg_exe():
    exe = shutil.which("ffmpeg")
    if exe:
        return exe
    try:
        import imageio_ffmpeg
        return imageio_ffmpeg.get_ffmpeg_exe()
    except Exception:
        return None


def collect(arg):
    files = []
    for part in [p.strip() for p in re.split(r"[;,]", arg) if p.strip()] if arg else []:
        p = Path(part).expanduser()
        if p.is_dir():
            files += sorted([x for x in p.rglob("*") if x.is_file()], key=lambda x: x.name.lower())
        elif p.is_file():
            files.append(p)
        else:
            print(f"PERINGATAN: tidak ditemukan -> {p}")
    return files


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--dest", required=True)
    ap.add_argument("--instagram", required=True)
    ap.add_argument("--class-name", required=True)
    ap.add_argument("--year", required=True)
    ap.add_argument("--photos", required=True, help="folder atau daftar file dipisah koma")
    ap.add_argument("--clips", default="", help="(opsional) folder/daftar video pendek untuk scene klip")
    ap.add_argument("--media", default="", help="(opsional) ganti lagu: mp3/video. Default: lagu bawaan skill")
    a = ap.parse_args()

    if not re.fullmatch(r"\d{4}", a.year.strip()):
        sys.exit("--year harus 4 digit, contoh 2026")
    dest = Path(a.dest).resolve()
    if dest.exists() and any(dest.iterdir()):
        sys.exit(f"Folder tujuan sudah berisi file: {dest}. Pakai --dest baru atau kosongkan dulu.")
    shutil.copytree(SKILL / "template", dest, ignore=shutil.ignore_patterns("node_modules", "out", ".git"), dirs_exist_ok=True)
    pub = dest / "public"
    (pub / "photos").mkdir(parents=True, exist_ok=True)
    (pub / "clips").mkdir(parents=True, exist_ok=True)

    # ---- lagu
    song = pub / "song.mp3"
    if a.media:
        src = Path(a.media).expanduser()
        if src.suffix.lower() == ".mp3":
            shutil.copy(src, song)
        else:
            ff = ffmpeg_exe() or sys.exit("ffmpeg tidak ditemukan untuk mengekstrak audio")
            subprocess.run([ff, "-y", "-i", str(src), "-vn", "-acodec", "libmp3lame", "-q:a", "2", str(song)], check=True, capture_output=True)
    else:
        shutil.copy(SKILL / "assets" / "ramai-sepi-bersama.mp3", song)
    print(f"LAGU -> {song}")

    # ---- beat lagu (sinkron motion). Lagu bawaan sudah punya beats.ts; lagu pengganti dianalisis ulang.
    if a.media:
        try:
            sys.path.insert(0, str(Path(__file__).resolve().parent))
            from analyze_beats import analyze, write_ts
            beats = analyze(song)
            write_ts(beats, dest / "src" / "lib" / "beats.ts")
            print(f"BEAT -> {len(beats)} onset terdeteksi dari lagu baru")
        except Exception as e:
            print(f"PERINGATAN: analisis beat gagal ({e}); motion tetap jalan tetapi tidak sinkron ke lagu baru")

    # ---- foto
    names, skipped = [], []
    for f in collect(a.photos):
        if f.suffix.lower() not in IMG_EXT:
            continue
        try:
            im = ImageOps.exif_transpose(Image.open(f)).convert("RGB")
        except Exception as e:
            skipped.append((f.name, f"tidak bisa dibuka: {e}")); continue
        w, h = im.size
        ratio = w / h
        if min(w, h) < 400:
            skipped.append((f.name, "terlalu kecil (<400px)")); continue
        if ratio > 2.6 or ratio < 0.38:
            skipped.append((f.name, "rasio ekstrem (panorama/screenshot panjang)")); continue
        im.thumbnail((1600, 1600))
        n = f"p{len(names) + 1:02d}.jpg"
        im.save(pub / "photos" / n, quality=92)
        names.append(n)
    if len(names) < 8:
        print(f"PERINGATAN: hanya {len(names)} foto valid. Disarankan minimal 15 (ideal 20-25).")
    print(f"FOTO: {len(names)} dipakai, {len(skipped)} dilewati")
    for n, why in skipped:
        print(f"  - lewati {n}: {why}")

    # ---- klip (opsional)
    clips = []
    ff = ffmpeg_exe()
    for f in collect(a.clips):
        if f.suffix.lower() not in VID_EXT:
            continue
        if not ff:
            print("PERINGATAN: ffmpeg tidak ada, klip dilewati"); break
        n = f"c{len(clips) + 1:02d}.mp4"
        r = subprocess.run([ff, "-y", "-i", str(f), "-t", "8", "-an", "-vf", "scale=-2:720", "-fpsmax", "60", "-c:v", "libx264", "-crf", "20", "-pix_fmt", "yuv420p", str(pub / "clips" / n)], capture_output=True)
        if r.returncode == 0:
            clips.append(n)
        else:
            print(f"PERINGATAN: gagal konversi klip {f.name}")
    print(f"KLIP: {len(clips)} (kosong = scene klip memakai foto bergerak)")

    cfg = (
        "// Ditulis oleh scripts/setup_project.py\n"
        "export const PMV = {\n"
        f"  instagram: {json.dumps(a.instagram.strip().lstrip('@'))},\n"
        f"  className: {json.dumps(a.class_name.strip())},\n"
        f"  year: {json.dumps(a.year.strip())},\n"
        f"  photos: {json.dumps(names)} as string[],\n"
        f"  clips: {json.dumps(clips)} as string[],\n"
        "};\n"
    )
    (dest / "src" / "pmvConfig.ts").write_text(cfg, encoding="utf8")
    print(f"CONFIG -> {dest / 'src' / 'pmvConfig.ts'}")
    print(f"SELESAI. Proyek: {dest}")


if __name__ == "__main__":
    main()
