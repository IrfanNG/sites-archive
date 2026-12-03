# site17 — nota ukuran rujukan (Olivia12 / UI Bucket)

Sumber: `assets/ref-olivia/reference.mp4` (21.9 s, 60 fps) + 110 frame `f_001..110.png` (5 fps, 1100×618).
Semua 110 frame dibaca (contact sheet 2×2, `/tmp/s17/sheets`), frame kunci diukur piksel dengan PIL.

## Skala
- Frame 1100 px lebar ≈ viewport desktop 1440 → **×1.309** (nisbah 1.78, tinggi viewport ≈ 809).
- Kelajuan skrol rujukan malar: **≈110 px frame / 0.2 s = 550 px/s frame ≈ 720 px/s @1440**.
- Panjang halaman ≈ 12 300 px frame ≈ 16 100 px @1440.
- Saiz dalam kod: `--u = 100vw/1440` (desktop), jadi semua nombor @1440 di bawah terus jadi `calc(N*var(--u))`. Pin/sticky pakai vh.

## Warna (sampel piksel)
- Latar: `#020202` (hitam hampir tulen).
- Oren hero/aksen: `rgb(229,83,1)` ≈ **#E55301**; puncak cahaya footer `rgb(221,80,6)`.
- Teks dedah: kelabu belum didedah **#6C6C6C** → putih #FFF. Sub-label kelabu #676767.
- Garis grid: putih ~4–5 % (hampir tak nampak), "+" kecil di persilangan.

## Grid
- Kad hero inset **30 px** kiri/kanan (x 23..1077 frame), atas 0, bawah 612/618 → tinggi `100vh − 8px`.
- Kandungan: pad 70 px; 4 lajur 325 px → sempadan x = 70/395/720/1045/1370. Garis grid menegak di sempadan lajur (frame x 298/550/802/1053).
- Label seksyen: "/ ABOUT" kiri + "N. 01" kanan, ~14 px huruf besar.

## Seksyen (y dokumen dalam px frame, ×1.309 untuk @1440)
| # | Unit | Ukuran |
|---|------|--------|
| 0 | Hero | kad foto penuh, nama gergasi bold (O..a lebar 558 frame = 50.7 % lebar → ~280 px @1440, tinggi 'l' 145 frame), "Hi, I am" kiri + nama keluarga kanan pada garis dasar (y 570/618). Kiri atas: logo + ©; kanan atas: hamburger 2 garis. Teks sisi y 188 (13 px frame). Ikon glob + lokasi kanan. "+" di (550,210),(52,441),(1047,441). |
| 1 | About (N.01) | label 224 frame bawah hero; tajuk 74 bawah label; potret segi empat 149×137 frame di lajur 1; tajuk lajur 2–4, baris 47 frame (61.5 px @1440, font ~55 px, 600). Statistik 13+ / 290+ (tinggi digit 47 frame → font ~84 px), label putih + sub kelabu 60 frame bawah. |
| 2 | Projects (N.02) | latar foto batu gelap. "(19-25)" ~72 px + "Explore All →" sticky, tengah di **31.5 % vh**. Kad 496×330 frame (**649×432 @1440**, 3:2) lajur 2–3, kapsyen nama kiri + "/ 2025" kanan 21 px bawah. Pic kad 360 frame (471 @1440). |
| 3 | Expertise (N.03) | 280 frame selepas kad terakhir. Tajuk dedah. Grid 2×2 kad (487 px lebar, pic baris 504 px), ikon glif 40 px atas, tajuk + "/01" bawah, "+" kanan, sempadan halus. |
| 4 | Awards (N.04) | penuh skrin tepi-ke-tepi, **pin 100vh**, jumlah tinggi seksyen 2508 frame = **4.06 vh**. Nama besar tengah (cap 67 frame → font ~120 px), baris bawah "/ 01 · 2024 · Best Minimal Design" 72 px dari bawah, label atas 48 px. 4 entri; tukar pada **34 % / 62 % / 84 %** daripada jarak pin, silang-pudar pendek dengan hantu mendatar (kabur gerak). |
| 5 | Testimonials (N.05) | tajuk dedah; avatar 181×191 (takuk hitam kecil penjuru kanan atas) lajur 2; "/02" + petikan 29/36 px; nama + jawatan; 2 butang bulat putih 58 px kanan; "96%" ~80 px + "13k+ Satisfied Clients / Avg 4.9". Baris 5 logo, sel 260×235 dengan garis halus. |
| 6 | Price (N.06) | tajuk dedah; pil Monthly/Yearly (123×44, aktif putih), "Save - 20%" kanan. 2 pelan, pic 419 px: nama + harga ~70 px kiri, senarai "+" dan butang garis "Subscribe Now" 425×62 kanan (mula x 913). |
| 7 | Banner | foto penuh lebar tinggi 650 frame (**59vw**), butang main bulat putih + "Watch / My Journey" kanan bawah. Tiada parallaks (diukur: muka ikut tepi atas ±2 px). |
| 8 | FAQ (N.07) | lajur tengah 785 px (x 330..1102 @1440), 5 soalan, pic 115 px, teks ~19.6 px, "+" kanan. |
| 9 | CTA | "Anything in Mind?" putih / "Let's Talk" kelabu, tengah, font ~120 px; butang putih segi empat 161×62. 3 kad potret kipas (tengah 350×465 tegak, sisi berputar) atas latar foto bintang/habuk. |
| 10 | Footer | telefon · 3 pautan · FB BE LI; tanda kata gergasi + © dengan cahaya jejari oren dari bawah. |

## Gerakan (semua fungsi kedudukan skrol — tiada masa)
- **Dedah aksara** (tajuk about/expertise/testimoni/harga/CTA): kiraan aksara putih naik malar ≈ 0.1 aksara/px frame dari tajuk masuk (top ≈ 0.97 vh) hingga top ≈ 0.04 vh, lalu berhenti — hanya **~55 aksara** jadi putih, selebihnya kekal kelabu (disahkan: about 54, expertise 52, testimoni 55 pada top≈25). Peralihan lembut ~1 aksara.
- **Kabur masuk**: aksara kelabu kabur bila tajuk di 20 % bawah viewport (f73, f97), jelas bila naik; aksara putih tajam.
- **Kad projek bertindan**: kad melekat pada top 29/80/125 px (@1440 ⇒ 3.6/9.9/15.5 % vh), lepas melekat mengecil dalam 1 pic skrol ke skala akhir **0.63 / 0.73 / 0.84**, tepi atas visual akhir 65/92/115 px (8/11.4/14.2 % vh). Kad ke-4 tak melekat; bila ia sampai 23 % vh seluruh timbunan dilepaskan & naik bersama. Header "(19-25)" lepas bila kapsyen kad terakhir sampai kepadanya.
- **Anugerah**: silang-pudar + kabur mendatar (gambar & nama hantu bertindih, f48/f53/f57). Foto sendiri foto motion-blur.
- **FAQ**: baris pudar masuk 0→1 antara top 1.0 vh → 0.78 vh.
- **Kipas CTA**: kad sisi tersebar ikut skrol: anjakan 45 %→73 % lebar kad, putaran ∓5°→∓11°.
- Hero/banner: skrol biasa, tiada parallaks.

## Font
Rujukan: grotesk ala Helvetica Neue (bold untuk nama, medium/semibold tajuk). Guna **Inter** 400/500/600/700 (fail tempatan).

## Konten (tukar)
Studio kreatif fiksyen **Studio Kertas** (studio fotografi dan rekaan visual), Petaling Jaya. Suara "kami"/"studio kami", tiada nama orang. Teks Bahasa Melayu, harga RM, telefon +60. Nama projek/anugerah/klien/logo semua rekaan.
