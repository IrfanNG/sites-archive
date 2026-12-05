# site19 — Teguh (jenama fiksyen) / nota binaan

Jenama: **Teguh**, kasut kulit untuk kerja, bengkel fiksyen di Shah Alam. Kedai: Bangsar, Subang, Johor Bahru.
Asas = Baudoin & Lange (B&L). Tambahan: John Lobb (jubin kategori kaki memakai kasut), Zeve (RM, ansuran, bayaran tempatan, stok kedai),
Crockett & Jones (spesifikasi 2 baris di kad, lebar acuan di sebelah saiz).

## Ukuran (1440 desktop → 390 mudah alih)
| Elemen | Desktop | 390 | Sumber |
|---|---|---|---|
| Jalur atas | 34px, Lato 11px huruf besar, jarak 1.9px | 2 baris, 10px | Zeve |
| Header | 72px putih, logo Garamond 30px, nav 11px/1.9px | 60px, nav disorok | B&L / Lobb |
| Hero | 100vh−106 (min 640), tajuk Garamond 72/1.02, 2 butang garis 44px | tajuk 42px | B&L 837px, 72px |
| Jalur biru laut | 79px `#1E2C3D`, 3 dakwaan italik 21px, titik emas `#C9A86A` | bertindan 3 baris | B&L |
| Grid kategori | 4 lajur, gutter 8px, foto 3:4, label putih 12px/1.9px | 2 lajur | B&L 469x587 + Lobb |
| Panel pasir | 2/3 foto + 1/3 teks `#F2E5DE`; label emas 13px → tajuk 43px → perenggan 15.5/24.8 | bertindan | B&L |
| Kad produk | 4 lajur latar `#F8F4F0`, nama Lato 14/500, spek 13px, harga 13px, lencana 10px biru laut | 2 lajur | B&L + C&J |
| Bahagian produk | foto 2x2 gutter 8 + panel; tajuk 58px; butang saiz 48px; butang troli `#974E3A` | 1 lajur, tajuk 40px | B&L |
| Angka dakwaan | Garamond 96px terakota `#974E3A` | 72px | B&L "90%" |
| Kaki | biru laut, 4 lajur | 1 lajur | — |

Palet: putih, pasir `#F2E5DE`, kad `#F8F4F0`, biru laut `#1E2C3D`, emas `#C9A86A`, terakota `#974E3A`, teks `#222`.
Fon: EB Garamond 400/500 + italik, Lato 400/700 (OFL, `fonts/`). Dua fon sahaja seperti B&L.

## Keputusan
- 4 kategori (Loafer, Derby, Oxford, Slip-on) jadi 4 lajur, bukan 3 seperti B&L. Setiap jubin = kaki memakai kasut (Lobb).
- Saiz UK 6–11 dengan EU + panjang kaki (cm), dan lebar acuan **F (standard) / G (lebar)** — kaki Asia lazimnya lebih lebar.
- Lapik kulit penuh (bukan tanpa lapik seperti B&L) — iklim lembap; dinyatakan dalam jalur biru laut.
- Harga RM429–RM529 + "atau 3 × RM.. dengan Atome"; bayaran FPX, GrabPay, Touch 'n Go eWallet, Boost, kad.
- Stok kedai berubah ikut saiz yang dipilih (data contoh tetap, bukan rawak).
- Tiada popup, tiada karusel automatik. Semua gerakan = fungsi kedudukan skrol → `?capture` + `seek(t)` sama piksel dengan skrol biasa.
- Gerakan: hero parallax ringan, jalur biru laut anjak mendatar, imej jubin zum 1.06→1, angka 92% dikira naik.
- Foto: 14 foto sebenar asal Unsplash (CC0, dihos Commons kerana unsplash.com menyekat pelayar automatik). Kredit `notes/kredit.txt`,
  md5 `notes/photos.md5`. Foto produk hanya ilustrasi; model kasut dalam foto bukan produk Teguh.

## Rakaman
`node tools/render.cjs check|shot|record` — 1600x1000, 60fps, 14s: rehat 0–1.2s atas, skrol trapezium, rehat 12.8–14s bawah.
`check`: rehat/tengah md5 sama, seek idempoten, tangkapan 1440 & 390, interaksi (saiz, lebar, stok), teks terpotong, limpah mendatar.
Pelayan: `python3 -m http.server 18769` dari folder site19.
