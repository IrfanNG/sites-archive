# site13 — nota bacaan rujukan (dibaca dari video/frame sahaja)

Sumber: `assets/ref-motiongoodies/clip1.mp4`, `clip2.mp4` (15 s, 894×720). Frame PNG dieksport 1000×805
(skala 1.1186 dari video), 2 fps → `f_001` = t 0.0 s, `f_N` = t (N−1)/2 s.
Semua ukuran di bawah dalam piksel frame 1000×805 + nisbah kepada tinggi (H) / lebar (W) supaya boleh dipindah ke 1600×1000.

## Pembetulan kepada brief (apa video sebenarnya tunjuk)
- Angka gergasi dalam klip 1 ialah **01–08** (dua digit, "08" paling kerap). Tiada "00" atau "26" sebagai angka gergasi.
  "26" ialah karya **dalam poster Frame 2** (angka biru atas foto, teks "toronto 09 17-26"); "3X" biru/oren ialah poster Frame 8.
- Tiada **progress bar** yang jelas. Yang ada: garis 1 px di atas setiap poster dengan label `NN / 08 · Frame N · 1080 × 1500`.
- "Halftone/checker" = motif **petak catur** (blok piksel 4×4 / 3×3) dalam poster dan pada poster jiran yang terpotong. Tiada titik halftone sebenar.
- Graf klip 2 bukan graf 2D rata: ia **sfera wireframe 3D** (meridian + selari) dengan jejari ungu dari pusat ke ~44 nod, berputar perlahan.

## Klip 1 — indeks angka gergasi + karusel poster menegak
**Susun atur (frame 1000×805)**
- Latar gelap `#141317` (t 0–7.3 s) → latar cerah `#efeee9` (t ≥ 7.5 s). Tukar tema **serta-merta** antara f_015 (7.0 s) dan f_016 (7.5 s).
- Angka gergasi: 2 digit, x ≈ 120 → 930 (**81 % W**), tinggi huruf besar y ≈ 115 → 700 (**≈ 585 px = 73 % H**).
  Grotesk geometri berat biasa (~400–450), tebal strok ≈ 75 px (≈ 13 % tinggi huruf). Jarak antara digit ≈ 0 (hampir bersentuh).
  Warna: `#e9e7e1` atas gelap, `#24231f` atas cerah. Berpusat; poster berada **di hadapan** angka.
- Poster tengah: x 357 → 642, y 205 → 592 → **285 × 387 px (28.5 % W, 48 % H)**, nisbah ≈ 0.736 (label kata 1080 × 1500 = 0.72). Sudut ~6 px.
- Garis label atas poster: y ≈ 158 (≈ 47 px atas poster), x 232 → 768 (**536 px = 53.6 % W**), 1 px kelabu.
  Kiri: `02 / 08` mono ~9 px; tengah-kiri (x = tepi kiri poster): `Frame 2` sans 11 px semi-bold; kanan (x ≈ 585): `1080 × 1500` mono 9 px.
  Label + garis guna **mix-blend difference** (cerah atas angka gelap, gelap atas latar cerah — nampak dalam f_026).
- Poster jiran atas/bawah: hanya jalur tengah kelihatan, lebar ≈ 235 px (x 383 → 617), dipotong oleh tepi frame, legap ~45 %, sedikit kabur.
  Label jiran bawah pada y ≈ 675 (garis x 245 → 752, sedikit lebih pendek). **Jarak slot ≈ 517 px (64 % H).**
- Labelnya merujuk frame seterusnya (cth. di atas "01" poster bawah berlabel `02 / 08 Frame 2`).

**Gerakan / masa**
| t (s) | angka | nota |
|---|---|---|
| 0.0–1.5 | 08 | pegun, poster "Frame 9" di tengah |
| 1.5–2.5 | 08→05→07→08 | putaran laju (skrol pantas), ~0.3 s setiap langkah, angka separa telus |
| 2.5–4.0 | 08 | pegun |
| 4.0–4.5 | →01 | lilit balik 08→01 |
| 4.5–5.5 | 01 | |
| 5.5–7.0 | 02 | |
| 7.0–8.5 | 03 | tema bertukar cerah ~7.3 s |
| 8.5–10 / 10–11 / 11–12.5 / 12.5–14 / 14–15 | 04 / 05 / 06 / 07 / 08 | ≈ 1.5 s setiap satu |
- Peralihan satu langkah ≈ **0.5 s**: poster gelongsor menegak satu slot (517 px), angka lama pudar keluar ke 0 → angka baru pudar masuk
  (f_009 tangkap "01" pada ~55 % legap; f_023 "06" pada ~25 % dengan poster di tengah gelongsor).
- Langkah selang ≈ 1.5 s → **kitaran 8 poster ≈ 12 s**.

## Klip 2 — sfera radial ungu + panel poster
**Susun atur**
- Latar `#f0efea` (cerah) dengan vinyet sangat halus (tidak diklon — tiada gradient).
- Sfera wireframe: bulatan luar + ~4 meridian (elips) + ekuator + 2 selari; garis 1 px `#b8b6af` (~60 %). Paksi menegak + mendatar melintas penuh.
  Pusat di tengah frame (500, 402). Sfera berputar perlahan pada paksi Y (meridian beranjak).
- Jejari: ~44 garis 1.2 px ungu `#7766ee` (~80 %) dari pusat ke nod. Nod: segi empat penuh **7–9 px** `#8676f2`; nod "belakang" lebih pudar.
- Label nod: 2 baris di kanan nod, ~6.5 px dalam frame (≈ 8 px pada 1600×1000):
  `PT-20 / F6 / R4.26` (separa tebal) + `X=0.99 Y=4.18 Z=0.58` (biasa). Warna kelabu gelap; label nod belakang lebih pudar.
- Thumbnail: 8–10 poster mini (≈ 60–90 px, terpotong segi empat), bertumpu dekat pusat/bawah, ikut nod masing-masing, bertindih.

**Pembesaran (jejari sfera r, H = 805)**
| t (s) | r (px) | r / H |
|---|---|---|
| 0.0–0.5 | ≈ 145 | 0.18 |
| 1.5 | ≈ 300 | 0.37 |
| 3.5 | ≈ 400 | 0.50 |
| 4.0–4.5 | ≈ 650+ (melebihi frame) | 0.80+ (zum "tumbuk") |
| 5.5 → 15 | ≈ 360 | 0.45 (tetap) |
- Lengkung: ease-out perlahan 0 → 3.5 s, lonjakan zum 3.5 → 4.5 s, kembali reda 4.5 → 5.5 s.

**Panel poster (klik nod bertumbnail)**
- Panel kiri: x 30 → 490, y 80 → 722 → **460 × 642 px (46 % W, 80 % H)**, sudut ~8 px, legap 100 % bila terbuka.
- Metadata bawah-kiri dalam poster, mono ~10 px: `FILE Frame 8` / `SIZE 1.19 MB · 1080 × 1500` / `DATE 24 Nov 2026 · 21:44`.
- Bila terbuka, pusat sfera beralih ke kanan ke x ≈ 600 (**+10 % W**); jejari & label sfera dilukis **di atas** panel.
- Masuk: pudar + sedikit skala ≈ 0.5 s (f_015 tangkap panel ~35 % legap). Keluar: pudar ≈ 0.4 s.
- Jadual: Frame 2 terbuka 6.8–8.3 s → tukar terus ke Frame 8 (8.5–10.7 s) → tutup 11–12 s → Frame 1 12.3–14.2 s → tutup 14.5 s.

## Keputusan klon untuk site13 (satu halaman indeks)
1. **Bahagian A (sticky, skrol)**: angka gergasi 01–08 + karusel poster menegak. Skrol/roda/anak panah/klik poster jiran = navigasi.
   Ukuran: angka 73 % tinggi viewport, poster 48 % H, slot 64 % H, garis label 53.6 % W (had pada skrin sempit).
   Tema gelap → cerah bila melepasi poster 03 (ikut rujukan), label blend difference.
2. **Bahagian B**: sfera radial 3D di kanvas; mengembang mengikut skrol (r 0.18H → 0.50H → lonjakan 0.80H → 0.45H), berputar,
   klik nod bertumbnail = panel poster kiri (46 % W × 80 % H) + sfera beralih +10 % W.
3. Mod `?capture`: satu garis masa 12 s ditentukan oleh `window.seek(t)` — A: 0–6 s (dark→light, 01→08 laju), B: 6–12 s (sfera tumbuh + panel).
4. Kandungan: kolektif poster fiksyen KL, foto Commons sebenar sahaja (malam Malaysia). Poster = foto + tipografi + blok warna rata (tiada gradient).

## Hasil binaan (ditulis selepas kod)
- Ukuran dilaksana (1600×1000): angka `font-size = min(100vh, 87vw)` + `scaleX(.86)` → tinggi huruf ≈ 73 % H; poster 48 % H (346×480);
  slot 64.2 % H; garis label 53.6 % W, 5.8 % H di atas poster; jiran skala .82, legap .45; label `mix-blend-mode: difference`.
  Skrin ≤ 700 px: digit disusun menegak (lebar tak cukup untuk 2 digit sebaris), poster 34 % H, slot 50 % H, rel angka di atas.
- Sfera: r/H mengikut jadual di atas (0.18 → 0.37 → 0.50 → 0.80 → 0.45), 44 nod (8 bertumbnail), meridian ×4, selari ×3,
  putaran Y 0.16 rad/s, condong 0.16 rad, label XYZ dikira semula setiap bingkai (macam rujukan — nombor berubah ikut putaran).
  Panel: 80 % H × (0.72 × itu), kiri 3 % W; sfera beralih +10 % W bila panel terbuka; kanvas dilukis di atas panel.
- Garis masa `?capture` (12 s): 0–5.6 s indeks 01→08 (tema cerah dari 03), 5.6–6.5 s skrol ke graf,
  6.5–9.6 s sfera tumbuh + tumbuk, 9.8 s panel Bingkai 2 ("26" biru), 10.8 s Bingkai 7 (biru/oren), 11.4–11.8 s tutup.
- Masa rujukan dimampatkan: langkah indeks ≈ 0.77 s (rujukan ≈ 1.5 s), pertumbuhan sfera 3.1 s (rujukan 5.5 s) supaya muat 12 s.

## Pengesahan
- `node site13/tools/render.cjs check` → 1440×900 & 390×844: seek idempoten (md5 sama selepas lompat ke masa lain),
  interaksi sebenar (roda/anak panah, rel angka, klik poster → graf + panel, klik thumbnail, Escape, "Kembangkan semula"),
  ralat konsol/halaman/HTTP = 0. Tangkapan dalam `site13/verify/`.
- `node site13/tools/render.cjs record` → `rec/site13-60.mp4` 1600×1000, 60/1, 720 bingkai, 12.000 s.
- 12 foto Commons, md5 unik, tiada yang sama dengan media site2–site12.
