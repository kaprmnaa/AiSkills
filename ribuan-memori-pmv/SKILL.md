---
name: ribuan-memori-pmv
description: >-
  Reproduces the exact 60fps 4:5 After Effects-style 3D Farewell Photo Music Video (PMV)
  synced to "Ribuan Memori" by Lomba Sihir using Remotion. Use when the user invokes
  /ribuan-memori-pmv (or asks to generate this exact Ribuan Memori farewell PMV) with
  their Instagram handle, campus/school name, graduation year, Ribuan Memori video/audio,
  campus/school logo, and graduation/farewell photos.
---

# Ribuan Memori — Exact 3D Farewell PMV Skill

This self-contained skill reproduces the **exact 60fps 4:5 (`1080×1350`, `28.10s`, 1,686 frames)** After Effects-grade 3D Farewell PMV synced to **"Ribuan Memori" — Lomba Sihir**, personalized with the user's own:
- **Instagram username & Class Name** (`Class of <nama_kelas>` on chalkboard, TikTok DM header, TikTok streak modal, Reels caption, and Finale Polaroids `CLASS OF <NAMA_KELAS>`; defaults to the Instagram username if `kelas:` is omitted)
- **Campus / School name & acronym** (classroom chalkboard, IG location, Polaroid labels, Hero Polaroid, Reels captions)
- **Graduation year** (classroom chalkboard, intro badge, desk Polaroid, IG likes count, TikTok DM `Class of YYYY`, finale credits)
- **Circular masked campus/school logo** (auto-stripped of white backgrounds & download banners via `scripts/mask_logo.py`, placed cleanly as a die-cut circular emblem on the **Scene `"Oh, tak apa-apa"` green cutting-mat desk** — keeping Scene 1 intro chalkboard clean)
- **Graduation / farewell photos** (auto-mapped cleanly across **31 unique slots** — Desk, IG Feed, TikTok DM, 5-column Reels Wall, Darkroom, and Hanging Gallery — with zero looping when 31+ photos are supplied)
- **Song audio** (automatically extracted from the user's attached *Ribuan Memori* `.mp4`/`.mov` video or `.mp3` audio)

---

## Expected User Prompt Format

Users can invoke this skill directly with a one-line prompt:

```text
/ribuan-memori-pmv instagram: kopiisia, kelas: kopiisia, kampus/sekolah: politeknik caltex riau, tahun: 2024
```
*(Parameter `kelas:` bersifat opsional — jika tidak ditulis, label `Class of ...` otomatis memakai nama Instagram yang diinput.)*

Along with attachments or local paths for:
1. **Video/audio *Ribuan Memori*** (`.mp4`, `.mov`, `.mp3`, `.wav`, or `.m4a` — audio is extracted automatically into `public/song.mp3`)
2. **Logo kampus/sekolah** (optional or attached `.jpg`/`.png`/`.webp` — automatically cropped & circular-masked into transparent `public/campus_logo.png`)
3. **Foto-foto perpisahan/wisuda** (disarankan 25–31+ foto atau folder berisi koleksi foto agar setiap scene menggunakan foto berbeda tanpa pengulangan; jika kurang dari 31 foto, skrip tetap memetakan dengan rapi)

If any required input (`instagram`, `kampus/sekolah`, `tahun`, audio/video *Ribuan Memori*, or photos) is missing from the prompt, ask the user briefly for the missing item before running setup.

---

## Exact Execution Procedure (DO NOT Alter Scene Choreography or Timing)

> **CRITICAL:** Do NOT rewrite or redesign the Remotion scenes. Every timing curve, overlapping 3D null camera rig, 2-beat intro shake (`3.96s` & `4.27s`), delayed Spotify vocal sync (`+0.16s`), floating 3D IG feed, TikTok streak modal -> Reels morph, cartoon shape-explosion splashes, smooth-sliding `"kau begitu"`, pixel-exact `16.74s` handoff, unbroken C¹ silk ribbons, behind-photo toga toss, and 6-pane window shadow finale is already locked inside `template/`.

### Step 1 — Parse Inputs & Run Turnkey Setup Script

Locate this skill's folder (`<SKILL_DIR>`, i.e., the directory containing this `SKILL.md`) and run `scripts/setup_project.py`:

```powershell
python "<SKILL_DIR>/scripts/setup_project.py" `
  --dest "<WORKSPACE>/ribuan-memori-pmv-studio" `
  --instagram "<INSTAGRAM_HANDLE>" `
  --class-name "<CLASS_NAME_OR_SAME_AS_INSTAGRAM>" `
  --school "<CAMPUS_OR_SCHOOL_NAME>" `
  --year "<YEAR>" `
  --media "<PATH_TO_RIBUAN_MEMORI_VIDEO_OR_AUDIO>" `
  --logo "<PATH_TO_CAMPUS_LOGO_IMAGE>" `
  --photos "<PHOTOS_FOLDER_OR_COMMA_SEPARATED_IMAGE_PATHS>"
```

- Pass `--short-school "<ACRONYM>"` only if the user specifies a custom abbreviation (otherwise `setup_project.py` derives it automatically, e.g. `"Politeknik Caltex Riau"` -> `"PCR"`, `"SMA Negeri 1 Jakarta"` -> `"SMAN 1"`).
- Omit `--logo` if the user did not attach a logo (the scenes cleanly hide the crest/sticker when `hasLogo: false`).
- **Requirements:** Python 3 (`pillow`, `numpy`, `imageio-ffmpeg` or `ffmpeg` in `PATH`) and Node.js 18+.

### Step 2 — Install Dependencies & Verify TypeScript

Inside `<WORKSPACE>/ribuan-memori-pmv-studio`:

```powershell
$env:NODE_OPTIONS = "--dns-result-order=ipv4first"
if (-not (Test-Path "node_modules")) { npm install }
npx tsc --noEmit
```

### Step 3 — Bundle Once & Inspect Key Verification Stills

Bundle once so both verification stills and the full 60fps render reuse the exact same bundle:

```powershell
$env:NODE_OPTIONS = "--dns-result-order=ipv4first"
npx remotion bundle src/index.ts --out-dir out/bundle
New-Item -ItemType Directory -Force -Path out/stills | Out-Null
foreach ($f in @(95, 354, 592, 944, 1568)) {
  npx remotion still out/bundle RibuanMemoriPMV "out/stills/f$f.png" --frame=$f --log=error
}
```

Inspect `out/stills/f95.png` (Scene 1 wall logo + year/school), `out/stills/f354.png` (Desk circular logo + Polaroids), `out/stills/f592.png` (3D IG username & likes), `out/stills/f944.png` (`TERUSLAH kau begitu` + Reels username), and `out/stills/f1568.png` (Finale Polaroids, school/year, togas, window shadow) using `read_file` to confirm the user's logo, photos, school name, Instagram handle, and year rendered cleanly.

### Step 4 — Render Full 60fps 4:5 Video

```powershell
$env:NODE_OPTIONS = "--dns-result-order=ipv4first"
Remove-Item -Recurse -Force out/stills -ErrorAction SilentlyContinue
npx remotion render out/bundle RibuanMemoriPMV "<WORKSPACE>/Ribuan_Memori_<INSTAGRAM>_<YEAR>_4x5.mp4" --codec=h264 --crf=16 --pixel-format=yuv420p --concurrency=8
Remove-Item -Recurse -Force out/bundle -ErrorAction SilentlyContinue
```

### Step 5 — Mandatory 1,686-Frame Glitch Audit

Run the bundled audit script and inspect both generated contact sheets via `read_file`:

```powershell
python "<SKILL_DIR>/scripts/audit_video.py" "<WORKSPACE>/Ribuan_Memori_<INSTAGRAM>_<YEAR>_4x5.mp4" --out-dir "<WORKSPACE>/ribuan-memori-pmv-studio/out/audit"
```

Confirm:
- `TOTAL FRAMES: 1686` (`1080x1350 @ 60.0fps`)
- `ISOLATED GLITCH SPIKES: 0`
- Smooth handoff at `f1004 -> f1005` (`MAD < 6.0`)

Deliver the final MP4 path cleanly to the user.

---

## License

Personal / non-commercial use only. **Strictly NO resale or redistribution.** See [LICENSE.md](./LICENSE.md).
