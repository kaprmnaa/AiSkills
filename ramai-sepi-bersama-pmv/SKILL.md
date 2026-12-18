---
name: ramai-sepi-bersama-pmv
description: >-
  Membuat video PMV perpisahan kelas 39,9 detik (768x576, 60fps, 2396 frame) bergaya "UI montage"
  (Instagram Story, Finder, Google Maps, Pinterest, photobooth, credits) dengan Remotion, penuh motion dan
  kinetic typography yang sinkron beat lagu "Ramai Sepi Bersama" - Hindia. Gunakan saat user memanggil
  /ramai-sepi-bersama-pmv dengan instagram, namakelas, dan tahun, beserta folder foto kelas (opsional: klip video pendek).
---

# Ramai Sepi Bersama — PMV Skill (Antigravity / Remotion)

Menghasilkan `out/Ramai_Sepi_Bersama_PMV.mp4`: 768x576, **60fps**, 39,93 detik (2396 frame), audio `ramai-sepi-bersama.mp3`
sudah dibundel di `assets/` dan cocok dengan timing template ini. Semua animasi berbasis waktu (detik), jadi gerakannya
halus di 60fps; ubah `FPS` di `template/src/lib/t.ts` untuk render 30fps (`DURATION` ikut otomatis).

## Cara pakai

```text
/ramai-sepi-bersama-pmv instagram: elvara.class, namakelas: XII A3, tahun: 2026
```

| Parameter | Dipakai di | Wajib |
|---|---|---|
| `instagram` | username di Story, watermark klip, label lirik, credits ("produced by", ©) | ya |
| `namakelas` | kartu Google Maps ("XII A3."), kartu catatan planner, credits "footages used" | ya |
| `tahun` | credits "© {tahun} by {instagram}", tanggal di saku jeans, kartu planner | ya (4 digit) |
| folder foto | semua scene (dipetakan otomatis ke ±62 slot, foto dipakai berulang) | ya, minimal 15, ideal 20–25 |
| folder klip video pendek | scene kolam/menari/story (opsional) | tidak |

Jika `instagram`, `namakelas`, `tahun`, atau folder foto belum diberikan, tanyakan singkat sebelum mulai.
Jangan menebak data personal.

## Tips foto (sampaikan ke user bila relevan)

- Urutan **nama file** menentukan slot. Beri awalan angka pada foto terbaik: `01_...`, `02_...`.
  Foto 1 = layar pembuka Story, foto 2–5 = kartu berputar, foto 18 = bingkai photobooth biru besar, foto 63 = latar credits.
  Foto grup horizontal paling cocok untuk slot-slot awal.
- Buang dulu: screenshot (Story IG, layar monitor), foto yang sudah ditempeli logo/teks, foto miring/terbalik.
  Script otomatis melewati gambar < 400px dan rasio ekstrem, tapi tidak bisa mendeteksi screenshot biasa.
- Klip (`--clips`) opsional, mp4/mov pendek (diambil maks. 8 detik, dikonversi ke 720p, fps asli dipertahankan maks. 60). Dipakai di 3 tempat:
  scene 11 (dua klip bermusik, 22.0–23.0s), scene 14 (story + lirik, 26.5–31.0s), scene 17 (hitam-putih, 35.0–36.5s).
  Tanpa klip, scene itu memakai foto dengan gerakan zoom.

## Prosedur

`<SKILL_DIR>` = folder berisi SKILL.md ini. Butuh Node.js 18+, Python 3 + `pip install pillow imageio-ffmpeg numpy`.
Render 60fps ±2× lebih lama dari 30fps (±0,1–0,3 detik/frame per core). Pakai `--concurrency` Remotion untuk mempercepat.

### 1. Setup

```powershell
python "<SKILL_DIR>/scripts/setup_project.py" `
  --dest "<WORKSPACE>/ramai-sepi-bersama-studio" `
  --instagram "<INSTAGRAM>" `
  --class-name "<NAMAKELAS>" `
  --year "<TAHUN>" `
  --photos "<FOLDER_FOTO>" `
  --clips "<FOLDER_KLIP_OPSIONAL>"
```
Baca output: jumlah foto yang dipakai/dilewati dan alasannya. Jika foto valid < 15, beri tahu user.

### 2. Dependensi dan typecheck

```powershell
cd "<WORKSPACE>/ramai-sepi-bersama-studio"
npm install
npx tsc --noEmit
```

### 3. Cek still (wajib sebelum render penuh)

```powershell
New-Item -ItemType Directory -Force -Path out/stills | Out-Null
foreach ($s in @(0.4, 2.3, 4.0, 6.0, 9.0, 11.5, 13.0, 15.5, 17.6, 20.4, 22.3, 24.2, 28.8, 31.5, 33.5, 35.8, 37.5)) {
  $f = [int]($s * 60)
  npx remotion still RamaiSepiBersamaPMV "out/stills/s_$f.png" --frame=$f --log=error
}
```
Periksa: handle IG dan nama kelas tampil benar, tidak ada slot foto kosong/abu-abu, teks tidak terpotong.
Cek juga momen kinetic (mis. 0.45, 3.25, 10.7, 19.7, 21.0, 28.0, 28.6 detik) dan frame transisi (mis. 2.95, 5.04, 10.05).
Bandingkan dengan `reference/timeline_*.jpg` (frame video referensi per 0,5 detik; layout & timing scene sama, motion di versi ini lebih kaya).

### 4. Render

```powershell
npm run render        # 768x576
# atau, lebih tajam:
npm run render:hd     # 1152x864 (scale 1.5)
```
Hasil: `out/Ramai_Sepi_Bersama_PMV.mp4`. Untuk menyimpan dengan nama lain, salin file hasilnya setelah selesai.

### 5. Audit

```powershell
python "<SKILL_DIR>/scripts/audit_video.py" "out/Ramai_Sepi_Bersama_PMV.mp4" --out-dir out/audit
```
Pastikan `@ 60.0fps`, `TOTAL FRAMES: 2396`, glitch di luar pergantian scene = 0, lalu lihat `out/audit/audit_contact_sheet.jpg`.

## Peta scene (detik)

| # | Waktu | Scene | Kata/teks utama |
|---|---|---|---|
| 1 | 0.0–1.0 | Story pembuka + judul (3 kata menghantam bergantian) | "Ramai sepi bersama" + @instagram |
| 2 | 1.0–2.9 | Kartu foto squircle berputar di layar hitam | — |
| 3 | 2.9–5.0 | Desktop Finder, folder & file foto | "Malam / Nanti" |
| 4 | 5.0–8.0 | Panel Peta/Foto + badge | 657, 15, 3, 4 977 |
| 5 | 8.0–10.0 | Zoom hitam-putih sinematik | — |
| 6 | 10.0–12.0 | Bingkai photobooth biru | "Kita hanya." "COOL" "Punya bersama" |
| 7 | 12.0–14.0 | Meja hijau: strip foto + koran | — |
| 8 | 14.0–17.0 | Kotak pencarian AI + banner | "Listening.." "Lewati.." "Curam" "Terjalnya" "Dunia-" |
| 9 | 17.0–18.5 | Grid Pinterest miring | — |
| 10 | 18.5–22.0 | Google Maps | "Ramai sepi" → "Ini milik" → "Bersama" |
| 11 | 22.0–23.0 | Dua klip + watermark | @INSTAGRAM, "Original music: Hindia." |
| 12 | 23.0–24.0 | Foto + tooltip | "Ramai sepi ini milik bersama..." |
| 13 | 24.0–26.5 | Kartu tempat Maps + tab Photos | **{namakelas}.** 4,5 ★ (56) |
| 14 | 26.5–31.0 | Story klip + lirik | "kita sama” takkan kemana" |
| 15 | 31.0–32.5 | Planner kulit + film strip | nama kelas, tahun |
| 16 | 32.5–35.0 | Saku jeans + strip stiker | "in the beginning" |
| 17 | 35.0–36.5 | Klip menari hitam-putih + timecode | — |
| 18 | 36.5–39.9 | Credits + logo "Hindia" | produced by @instagram, © tahun |

Waktu scene ada di `template/src/Main.tsx` (array `SCENES`). Jika mengubah durasi, ubah juga `SCENE_STARTS`/`INTENTIONAL` di
`scripts/audit_video.py` dan angka `39.9334` di `DURATION` (`template/src/lib/t.ts`).

## Sistem motion (v2: 60fps, kinetic, beat-sync)

| Lapisan | Di mana | Isinya |
|---|---|---|
| Transisi antar scene | `Main.tsx` → `SceneFX` | zoom, whip kiri/kanan, circle reveal, flash, spin, wipe-up. Scene lama tetap tampil 0,32 dtk di bawah scene baru (dorong/geser), bukan potongan keras. Jenis transisi per scene ada di kolom ke-4 array `SCENES`. |
| Kamera global | `SceneFX` | dorongan zoom pelan sepanjang scene + denyut skala pada tiap beat lagu. |
| Film grain | `Grain` di `Main.tsx` | noise tipis berganti tiap 2 frame agar layar UI tidak terasa beku. Hapus `<Grain />` bila tak suka. |
| Beat lagu | `lib/beats.ts` (dibuat `scripts/analyze_beats.py`) | daftar `[detik, kekuatan]` onset. Pakai `useBeat(detikMulaiScene)` → angka 0..1 yang melonjak di tiap beat lalu meluruh. |
| Kinetic typography | `lib/kinetic.tsx` → `<KText>` | per-huruf/per-kata: masuk (`rise`, `pop`, `drop`, `flip`, `blur`, `slide`, `spin`, `stamp`, `elastic`, `type`), keluar (`rise`, `scatter`, `zoom`, `fall`, `fade`), plus `float` (melayang), `wobble` (goyang stop-motion), `pulse`+`beat` (denyut ke lagu). |
| Easing | `lib/t.ts` | `eexp`, `eelastic`, `ebounce`, `eback2` (overshoot kuat), `eq`, `spring`, `noise`, `stepT` (gerak patah-patah). |
| Angka & tulisan tangan | `countText`, `WriteOn` | angka berputar naik (657 → 4 977, rating 4,5) dan teks "ditulis" kiri→kanan. |

Contoh pakai di scene:

```tsx
const bt = useBeat(18.5);            // 18.5 = detik mulai scene di lagu
<KText text="Bersama" mode="elastic" start={2.38} stagger={0.06} dur={0.75}
       float={0.012} pulse={bt} beat={0.1} />
```

Aturan praktis: `start + jumlahHuruf × stagger + dur` harus lebih kecil dari `outStart` (atau akhir scene), kalau tidak
teks sudah keluar sebelum selesai masuk. `out="rise"` hanya cocok dengan `mode="rise"`.

Lagu pengganti (`--media lagu.mp3`): `setup_project.py` otomatis menganalisis beat baru. Timing scene tetap mengikuti
lagu bawaan, jadi sesuaikan `SCENES` bila lagunya berbeda.

## Catatan

- Jangan menulis ulang scene dari nol. Perbaikan cukup di `src/scenes/*.tsx` (A: scene 1–5, B: 6/7/15/16, C: 8–10, D: 11–14/17/18).
- Semua gerakan harus berbasis waktu (`useT()` / `useBeat()`), bukan `useCurrentFrame()` mentah, supaya tetap benar di 30 maupun 60fps.
- Slot foto dipilih lewat `<Photo k={n}>` (n = nomor slot, dipakai berulang dengan modulo jumlah foto).
- Font (Inter, Caveat, Yellowtail, Bangers) dimuat dari Google Fonts lewat `@remotion/google-fonts`: butuh internet saat render pertama.
- Template ini meniru gaya video referensi dengan UI buatan sendiri (bukan salinan aset aslinya). Lagu © Hindia, hanya untuk penggunaan pribadi/non-komersial.
