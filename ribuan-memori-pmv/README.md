PANDUAN SINGKAT SKILL: ribuan-memori-pmv
========================================

1. CARA PASANG
- Ekstrak "ribuan-memori-pmv-skill.zip".
- Pindahkan folder "ribuan-memori-pmv" ke:
  - Workspace : <folder-projek>/.agents/skills/ribuan-memori-pmv
  - Global    : ~/.gemini/config/skills/ribuan-memori-pmv
- Syarat: Node.js 18+, Python 3 (pillow, numpy, imageio-ffmpeg / ffmpeg).

2. BAHAN YANG DISIAPKAN
- Video/audio lagu "Ribuan Memori - Lomba Sihir" (.mp4/.mp3).
- Foto perpisahan/wisuda (ideal 25-31 foto unik, bisa upload atau folder).
- Logo kampus/sekolah (opsional; otomatis di-mask bundar transparan).

3. CARA PAKAI (CONTOH PROMPT)
Lampirkan video/audio + logo + foto (atau tulis lokasi foldernya), lalu ketik:

/ribuan-memori-pmv instagram: kopiisia, kelas: kopiisia, kampus/sekolah: politeknik caltex riau, tahun: 2024

Catatan:
- "kelas:" opsional (jika kosong, otomatis ikut nama instagram).
- Singkatan kampus/sekolah (misal PCR / SMAN 1) dibuat otomatis.

4. OUTPUT
Video PMV 4:5 (1080x1350), 60fps, 28 detik, H.264 siap upload IG/TikTok.
