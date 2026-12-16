"""
Turnkey project setup for the shareable `ribuan-memori-pmv` skill.
Scaffolds the exact 60fps 4:5 AE-style 3D Remotion PMV project, extracts song.mp3
from any user-supplied video/audio file, auto-masks any campus/school logo into a
clean circular transparent PNG, maps up to 31 unique user photos across all scene
slots (zero repetition when 31+ photos are supplied!), and writes pmvConfig.ts.
"""
import argparse
import json
import os
import re
import shutil
import subprocess
from pathlib import Path
from PIL import Image, ImageOps

from mask_logo import mask_campus_logo

PHOTO_SLOTS = [
    # 6 unique Desk photos
    "desk_01", "desk_02", "desk_03", "desk_04", "desk_05", "desk_hero",
    # 2 unique IG Feed slides
    "ig_slide1", "ig_slide2",
    # 2 unique TikTok DM backgrounds
    "tiktok_bg1", "tiktok_bg2",
    # 12 unique Reels Wall cards
    "reel_01", "reel_02", "reel_03", "reel_04", "reel_05", "reel_06",
    "reel_07", "reel_08", "reel_09", "reel_10", "reel_11", "reel_12",
    # 3 unique Darkroom photos (s6_pedih also serves as Reels Center Card #2 portal!)
    "s6_pedih", "s6_wall_bg", "s6_mengikat",
    # 6 unique Sunlit Hanging Gallery photos
    "gal_01", "gal_02", "gal_03", "gal_04", "gal_hero", "gal_06",
]

IMAGE_EXTS = {".jpg", ".jpeg", ".png", ".webp"}


def smart_title(name: str) -> str:
    acronyms = {"SMA", "SMK", "SMP", "SD", "MAN", "MTS", "ITB", "ITS", "UI", "UGM", "IPB", "UNAIR", "UNDIP", "PCR", "PNJ", "POLBAN"}
    words = []
    for w in name.strip().split():
        up = w.upper()
        if up in acronyms or (w.isupper() and len(w) <= 5):
            words.append(up)
        else:
            words.append(w.capitalize())
    return " ".join(words)


def derive_short_school(school: str) -> str:
    tokens = [t for t in re.split(r"[\s\-_/]+", school.strip()) if t]
    if not tokens:
        return "CLASS"
    if len(tokens) == 1:
        return tokens[0][:6].upper()
    if tokens[0].upper() in {"SMA", "SMK", "SMP", "SD"} and len(tokens) >= 3 and tokens[1].lower() in {"negeri", "n"}:
        num = tokens[2] if tokens[2].isdigit() else ""
        return f"{tokens[0].upper()}N {num}".strip()
    initials = "".join(t[0].upper() for t in tokens if t[0].isalnum())
    return initials[:6] or tokens[0][:6].upper()


def format_likes(year: str) -> str:
    digits = re.sub(r"\D", "", year)
    if digits and len(digits) == 4:
        return f"{int(digits):,} likes"
    return "2,024 likes"


def find_ffmpeg() -> str:
    exe = shutil.which("ffmpeg")
    if exe:
        return exe
    try:
        import imageio_ffmpeg
        return imageio_ffmpeg.get_ffmpeg_exe()
    except Exception:
        raise RuntimeError("ffmpeg not found in PATH and imageio_ffmpeg is not installed. Install ffmpeg or run: pip install imageio-ffmpeg")


def extract_audio(media_path: str, out_mp3: str) -> None:
    src = Path(media_path)
    if not src.exists():
        raise FileNotFoundError(f"Audio/video source not found: {media_path}")
    os.makedirs(os.path.dirname(os.path.abspath(out_mp3)), exist_ok=True)
    if src.suffix.lower() == ".mp3":
        shutil.copy2(src, out_mp3)
        print(f"AUDIO COPIED: {src} -> {out_mp3}")
        return
    ffmpeg_exe = find_ffmpeg()
    proc = subprocess.run(
        [ffmpeg_exe, "-y", "-i", str(src), "-vn", "-acodec", "libmp3lame", "-q:a", "2", str(out_mp3)],
        capture_output=True, text=True,
    )
    if proc.returncode != 0:
        raise RuntimeError(f"ffmpeg audio extraction failed:\n{proc.stderr}")
    print(f"AUDIO EXTRACTED: {src} -> {out_mp3}")


def collect_photos(photo_args: list[str]) -> list[Path]:
    found: list[Path] = []
    for item in photo_args:
        for part in item.split(","):
            p = Path(part.strip())
            if not p.exists():
                continue
            if p.is_dir():
                # Collect recursively (including subfolders like `edit/`), skipping copy duplicates like `(1)`
                imgs = sorted(
                    [f for f in p.rglob("*") if f.is_file() and f.suffix.lower() in IMAGE_EXTS and "(1)" not in f.name],
                    key=lambda x: str(x).lower(),
                )
                found.extend(imgs)
            elif p.is_file() and p.suffix.lower() in IMAGE_EXTS:
                found.append(p)
    seen = set()
    unique = []
    for f in found:
        key = str(f.resolve()).lower()
        if key not in seen:
            seen.add(key)
            unique.append(f)
    return unique


def main() -> None:
    parser = argparse.ArgumentParser(description="Scaffold a ready-to-render Ribuan Memori 3D PMV Remotion project.")
    parser.add_argument("--dest", required=True, help="Destination directory for the Remotion project")
    parser.add_argument("--instagram", required=True, help="Instagram username (without or with @)")
    parser.add_argument("--class-name", default="", help="Optional class name for 'Class of <name>' (defaults to instagram handle)")
    parser.add_argument("--school", required=True, help="Campus or school name (e.g. 'Politeknik Caltex Riau')")
    parser.add_argument("--short-school", default="", help="Optional short acronym (auto-derived if omitted)")
    parser.add_argument("--year", required=True, help="Graduation year (e.g. '2024')")
    parser.add_argument("--media", required=True, help="Path to Ribuan Memori video (.mp4/.mov) or audio (.mp3/.wav)")
    parser.add_argument("--photos", nargs="+", required=True, help="Folder path(s) or list of graduation/farewell photo paths")
    parser.add_argument("--logo", default="", help="Optional path to campus/school logo image (auto circular-masked for the Desk)")
    args = parser.parse_args()

    skill_root = Path(__file__).resolve().parent.parent
    template_dir = skill_root / "template"
    dest_dir = Path(args.dest).resolve()

    dest_dir.mkdir(parents=True, exist_ok=True)
    for item in template_dir.iterdir():
        target = dest_dir / item.name
        if item.is_dir():
            shutil.copytree(item, target, dirs_exist_ok=True)
        else:
            shutil.copy2(item, target)
    print(f"TEMPLATE SCAFFOLDED -> {dest_dir}")

    extract_audio(args.media, str(dest_dir / "public" / "song.mp3"))

    has_logo = False
    if args.logo and Path(args.logo).exists():
        mask_campus_logo(args.logo, str(dest_dir / "public" / "campus_logo.png"), size=512)
        has_logo = True
    else:
        print("NO LOGO PROVIDED -> proceeding cleanly with hasLogo=false")

    photo_files = collect_photos(args.photos)
    if not photo_files:
        raise ValueError(f"No valid images (.jpg/.png/.webp) found in --photos: {args.photos}")

    # Spread selection evenly across all supplied photos if >31 are provided so scenes have maximum visual variety!
    if len(photo_files) >= len(PHOTO_SLOTS):
        step = len(photo_files) / len(PHOTO_SLOTS)
        chosen = [photo_files[int(i * step)] for i in range(len(PHOTO_SLOTS))]
    else:
        chosen = [photo_files[i % len(photo_files)] for i in range(len(PHOTO_SLOTS))]

    farewell_dir = dest_dir / "public" / "farewell_v26"
    farewell_dir.mkdir(parents=True, exist_ok=True)
    slot_map: dict[str, str] = {}
    for idx, (slot, src_img) in enumerate(zip(PHOTO_SLOTS, chosen), start=1):
        out_name = f"p{idx:02d}_{slot}.jpg"
        out_path = farewell_dir / out_name
        # EXIF-correct and optimize to crisp 1600px JPEG so Remotion renders fast & sharp!
        im = Image.open(src_img)
        im = ImageOps.exif_transpose(im).convert("RGB")
        im.thumbnail((1600, 1600), Image.Resampling.LANCZOS)
        im.save(out_path, "JPEG", quality=90, optimize=True)
        slot_map[slot] = f"farewell_v26/{out_name}"
    print(f"PHOTOS MAPPED: {len(photo_files)} available -> {len(PHOTO_SLOTS)} slots ({min(len(photo_files), len(PHOTO_SLOTS))} unique)")

    ig_clean = args.instagram.strip().lstrip("@")
    class_clean = args.class_name.strip() if args.class_name.strip() else ig_clean
    school_clean = smart_title(args.school)
    short_clean = args.short_school.strip().upper() if args.short_school.strip() else derive_short_school(school_clean)
    year_clean = str(args.year).strip()
    likes_label = format_likes(year_clean)

    slot_types = "\n".join(f"    {s}: string;" for s in PHOTO_SLOTS)
    config_ts = f"""export interface PMVConfig {{
  instagram: string;
  className: string;
  school: string;
  shortSchool: string;
  year: string;
  likesLabel: string;
  hasLogo: boolean;
  logoPath: string;
  audioPath: string;
  photos: {{
{slot_types}
  }};
}}

export const PMV_CONFIG: PMVConfig = {{
  instagram: {json.dumps(ig_clean)},
  className: {json.dumps(class_clean)},
  school: {json.dumps(school_clean)},
  shortSchool: {json.dumps(short_clean)},
  year: {json.dumps(year_clean)},
  likesLabel: {json.dumps(likes_label)},
  hasLogo: {"true" if has_logo else "false"},
  logoPath: "campus_logo.png",
  audioPath: "song.mp3",
  photos: {json.dumps(slot_map, indent=4)},
}};
"""
    cfg_path = dest_dir / "src" / "ae3d_v25" / "pmvConfig.ts"
    cfg_path.write_text(config_ts, encoding="utf-8")
    print(f"CONFIG WRITTEN -> {cfg_path} (instagram={ig_clean}, class=Class of {class_clean}, school={school_clean} [{short_clean}], year={year_clean}, hasLogo={has_logo})")


if __name__ == "__main__":
    main()
