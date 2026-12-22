# site21 — Rangkai 1 (AI penaakulan Malaysia / klon rujukan Ravel 1)

Sumber rujukan: `https://x.com/tobiadonadon_/status/2134710423874375925` (`assets/ref-tobia/reference.mp4`, 10.1 s, 1920×1080, 60 fps, 606 bingkai; 20 bingkai @ 2 fps + helaian kenalan `contact_1fps.png`).
Jenama fiksyen Malaysia: **Rangkai** / **Rangkai 1** — model AI penaakulan yang menimbang pilihan secara telus dan menunjukkan titik perubahan jawapan (contoh harga tempatan Malaysia dalam RM: tempahan dewan, cetakan & penghantaran kurier).

## Warna (sampel piksel tepat dari frame rujukan)
- Alabaster cerah (latar Hero, Bagaimana ia menaakul, bingkai kaki): `#f7f7f3`
- Hitam dakwat (teks utama, butang pil, portal bulatan): `#0e0f10`
- Hitam gelap obsidian (seksyen interaktif): `#0b0c0d`
- Kelabu sekunder: `#6b6d68` (cerah) / `#8a8d89` (gelap)
- Aksen limau lembut pada seksyen gelap (tajuk italik, garis tab, tanda semak, ikon gelombang): `#b8f357`
- Penyerlah langkah penaakulan (condong halus seperti pen penyerlah):
  - Langkah 1 (`Bilangan tetamu`): merah jambu `#f9a8c9`
  - Langkah 2 (`Jumlah kos`): hijau pudina `#52f09a`
  - Langkah 3 (`Titik pulang`): kuning hangat `#f7d446`
- Tiub 3D pelangi berkilat (WebGL2): biru elektrik `#1b56ff`, ungu `#8d24f5`, magenta `#ff2093`, jingga `#ff6b00`, kuning `#ffe014`, hijau zamrud `#00d46a`, sian `#00c7d8`
- Bar 3D seksyen gelap:
  - Pilihan A: `#3a48ff` → `#12a2ff` → `#00dfc8`
  - Pilihan B: `#ffe100` → `#ff6d00` → `#ff228b`
- Kaki dot-matrix bendalir: jingga menyala `#ff7800`, merah tua `#d81c36`, biru ungu `#3b4be0`, titik matriks putih `#ffffff`

## Tipografi (tempatan, OFL, `fonts/`)
- Sans geometrik utama: **Inter** (400, 500, 600, 700, 800) dengan tracking rapat (`-0.04em`).
- Serif italik editorial berbeza tinggi: **Instrument Serif Italic** (400 italic) untuk perkataan penekanan (*`biasa.`*, *`menaakul`*, *`lebih jimat?`*).

## 4 Fasa Skrol & Interaksi Lengkap
1. **Hero (`#model`)**: Nav bersih atas (`Rangkai` dengan logo simpul trefoil, `Model`, `Cara ia berfungsi`, `Contoh`, pil hitam `Cuba demo ↗`), animasi masuk tiub 3D pelangi berkilat kiri & kanan, tajuk "Fikir melampaui yang *biasa.*", subteks, pil `Lihat cara ia berfikir ↓`.
2. **Bagaimana ia *menaakul* (`#cara-berfungsi`, skrol sticky)**: 3 langkah penaakulan (`Bilangan tetamu` / `Jumlah kos` / `Titik pulang`) dengan sorotan pen penyerlah beranimasi yang bertukar secara automatik ikut skrol atau klik langsung; tiub 3D kiri & kanan melingkar turun dan hampir bertemu di tengah bawah sebelum butang `Cuba kiraan ↓` mengecut menjadi bulatan hitam dan mengembang secara jejari memenuhi seluruh skrin.
3. **Contoh Interaktif Gelap (`#contoh`)**: 3 tab senario berfungsi penuh (`Dewan`, `Cetakan`, `Penghantaran`), peluncur julat masa nyata, 2 bar pil 3D berkilat dengan rumus & harga RM langsung, serta rumusan penjimatan & titik pulang modal.
4. **Peralihan Bar → Halftone Wipe → Kaki Dot-Matrix Bendalir (`#footer`)**: 2 bar berkilat membesar memenuhi skrin, disapu peralihan titik halftone yang mendedahkan latar shader bendalir organik beranimasi dengan grid titik matriks membentuk tulisan **"Kecerdasan / Buatan"**, lalu mengecut lembut ke dalam kad berbucu bulat di atas bar kaki minimalis (`Rangkai` | pautan | `Kembali ke atas ↑`).

## Pengesahan & Rakaman 60fps
- `node tools/render.cjs check` — ralat konsol/HTTP = 0, teks terpotong = 0, limpah mendatar = 0 pada `1440×900` dan `390×844`, serta ujian interaktif tab & peluncur.
- `node tools/render.cjs record` — rakaman deterministik **60fps** penuh (`1600×1000`, `site21-60.mp4` + `site21-post.mp4`).
