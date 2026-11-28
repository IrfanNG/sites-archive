# site9 — nota ukuran dari `assets/ref-signature/reference.mp4`

Rujukan: 3200×1940 @60fps, 29.18s. Kanvas kelabu `#ebebeb` dengan tetingkap laman di dalam
(video px 160→3040, 160→1780 = 2880×1620). Rakaman DPR2 → **viewport CSS 1440×810**.
Frame `frames/f_NNN.png` = 1280×776 (skala 0.4); viewport dalam frame x 64→1215, y 64→711 → css = (fx−64)/0.8.
58 frame ≈ 0.5s sekali, tapi tidak seragam — timing di bawah diambil dari sampel video 20fps (`fps=20`), bukan nombor frame.
Semua angka = px CSS rujukan (1440×810).

## Grid & warna
- Margin luar **8px** semua sisi. Grid **12 lajur**, gutter **4px** → lajur 115, pic 119:
  mula lajur 8·127·246·365·484·603·722·841·960·1079·1198·1317. (Grid 6 lajur = dua lajur 12, pic 238, lebar 234.7.)
- Latar `#0c0c0c`/`#0d0d0d`. Teks utama putih (`#fff`/`#eee`), baris 2 logo kelabu ~`#8c8c8c`,
  item senarai pudar ~`#585858`, aktif `#d3d3d3`. Nav lain pudar ~`#555` bila satu dihover.
- Garis rambut melintang penuh y=**160** (≈`#272727`, 1 device px). Pemisah senarai ≈`#262626`. Garis bawah item aktif lebih cerah ≈`#989898`.
- Fon: grotesk sans (Helvetica/Neue Haas). Guna Inter (tempatan).

## Header (semua halaman)
- Baris 1 y=9 (cap 6px → font ≈ **8.5px**, line-height 9px). Logo 2 baris: NAMA (putih) / PHOTOGRAPHER (kelabu), x=8.
- ABOUT x=484 (lajur 5), PROJECTS x=960 (lajur 9), GRID x=1079 (lajur 10), CONTACT rapat kanan x→1432. Semua HURUF BESAR.
- Di halaman Grid: label kecil **MONO** muncul bawah GRID (y=18). Hover MONO → semua jubin jadi kelabu (≈0.5s), keluar → warna balik.

## Indeks projek (PROJECTS)
- Senarai lajur 1–3 (x 8→361), mula y=168. Baris pic **21px**: nombor `01.` x=8, nama x=127. Pemisah 1px antara baris.
  Item aktif: teks cerah + garis bawah cerah 2 device px (y=181). 8 projek.
- Label **INDEX** bawah kiri: cap 17px → font ≈ **24px**, garis dasar y≈802 (bawah − 8). Bilangan `8` (8.5px) rapat kanan lajur 3 (x≈361), sejajar bawah.
- Pratonton kanan = **jalur galeri projek aktif**, mula x=**484** (lajur 5), y 168→802 (tinggi **634** = vh − 176). Imej dipotong di tepi kanan viewport.
  Contoh: dua potret 3:4 (474×634) 484→958 & 962→1432; landskap 3:2 950×634 penuh 484→1432.
- Hover item → jalur projek bertukar dengan crossfade ≈ **0.35s**.

## Halaman projek (klik item)
- Senarai & INDEX hilang serta-merta; bar detail muncul (fade **0.45s**) pada y≈143 (font 8.5px):
  `BACK TO PROJECTS` x=8 · `NEXT` x=127 + nama projek seterusnya (pudar) · Tajuk (Huruf Biasa) x=484 · `01 / 07` x=603.
- Jalur sama meluncur dari x=484 ke x=**8** (≈1.0s, ease-out; 9.00→~10.0s).
- Jalur: semua imej tinggi 634, lebar ikut nisbah asal, gap **4px**. Scroll roda/seret → mendatar dengan lerp lembut.
- Kaunter `NN / TT` = imej yang menutup tepi kiri (x=8).
- **NEXT**: jalur lama keluar ke kiri (≈0.4s ease-in, 12.55→12.95), skrin kosong seketika, jalur baru masuk dari kanan
  dan perlahan ke x=8 (≈1.3s ease-out kuat, 14.4→15.8). Tajuk/kaunter/NEXT bertukar.

## Grid (klik GRID)
- Halaman pudar ke hitam **0.3s** (16.05→16.35), kosong ≈0.55s, jubin muncul fade + naik ≈10px, stagger kiri→kanan ≈0.04s/jubin, tiap satu ≈0.6s.
- 6 lajur (lebar 234.7, gap 4), jubin potret 3:4 (234.7×316), baris pic **406** (gap 90). Baris pertama mula y=**206**.
  Susunan bersepah: ada sel kosong. Baris A: lajur 1,2,4,6 · B: 1,2,4,5(landskap, 157 tinggi, rapat atas),6 · C: 1,3,4,6. Bawah halaman: 47px.
- Hover jubin → jubin lain malap ≈40% (0.3s).
- Klik jubin → jubin lain malap + kabur (blur ≈10px); imej terbang (FLIP) dari jubin ke tengah: **474×634** di x 484, y 88 (pusat skrin), ≈0.5s ease-in-out.
  Klik lagi → imej seterusnya (crossfade ≈0.45s). Tutup → imej kembali ke jubin asalnya (jubin imej semasa), semua kembali jelas (0.45s).

## Pemuat (intro, 0→5.4s)
- 0.0–0.2: garis 1px mendatar lebar **235** (x 602→837) di y=**327**.
- 0.2–0.9: garis membuka ke bawah menjadi kotak imej 235×316 (clip atas→bawah, ease-in-out).
- 0.8–2.3: imej bertukar tiap ≈0.5s; imej baru disapu masuk atas→bawah (≈0.2s).
- 3.0–4.15: kotak membesar skala 0.5→1 (235×316 → 474×634, pusat tetap 720,485), ease-in-out ≈1.1s → jadi imej pertama jalur di indeks.
- 4.2–4.65: imej kedua jalur disapu masuk kiri→kanan. 4.4–4.85: nav fade in. 4.95: senarai muncul (pudar), 5.2–5.4 item 1 aktif. 5.35: INDEX + bilangan muncul. 5.45: garis rambut y=160.

## Urutan dalam rujukan (masa video)
0–5.4 pemuat → 6.0 hover senarai (03, 05, kembali 01) → 8.95 klik projek 01 → 10–12.5 scroll jalur (01→05/07) →
12.55 NEXT → 14.05 NEXT lagi → 16.05 GRID → 17–19.5 scroll grid → 19.55 klik jubin, 21.5 & 22.0 imej seterusnya, 23.05 tutup →
24.3–26 hover MONO → 27.0 PROJECTS → 27.45 indeks muncul semula dengan projek terakhir (03) aktif.
