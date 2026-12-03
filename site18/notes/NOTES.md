# site18 — nota ukuran rujukan "Futurer" (kedai aksesori telefon)

Sumber: `assets/ref-futurer/reference.mp4` (16.4 s, 854x480, 60 fps) + 82 frame `f_001..082.png` (1100x618, 5 fps).
Semua 82 frame dibaca satu per satu. Ukuran di bawah: **fpx** = piksel frame 1100 lebar;
**px** = ditukar ke viewport 1440 (faktor 1440/1100 = **1.309**). Viewport rujukan 1100x618 fpx = 1440x809 px.

## Gerakan rakaman rujukan (diukur dengan padanan baris antara frame)
- Skrol malar ~110 fpx setiap frame (0.2 s) = 550 fpx/s = **~720 px/s** @1440, linear.
- Frame 33→51 (3.6 s): skrin "berhenti" — seksyen Best Sellers **dipin** (sticky) dan slaid bertukar
  3 kali (Matte → Extreme → Limone → Styla) pada frame 38, 43, 47 → slaid digerakkan oleh skrol
  (jarak pin ≈ 18 x 110 = 1980 fpx ≈ 2590 px, ≈ 650 px skrol setiap slaid).
- Frame 80→82 rehat di dasar footer.
- Pendedahan (reveal) fade-up pada kad apabila masuk viewport (bayang separa lut sinar di frame 5-7, 57-58, 67).
- Jalur gelap (frame 24-30) ialah video latar (cahaya biru, sarung terapung) → saya guna foto sebenar + zum ikut skrol.
- Imej promo "Black Friday" ada paralaks ringan.
- Panel "Your bundle" sticky (frame 62-67 kekal di atas ~8 fpx = 10 px).

## Susunan seksyen + ukuran (atas ke bawah)
| # | Seksyen | fpx | px @1440 | Catatan |
|---|---|---|---|---|
| 0 | Bar pengumuman biru | ≥12 (terpotong di f1) | ~36 | marquee teks putih kecil |
| 1 | Nav (atas hero, lutsinar, garis bawah) | 52 | 68 | logo kiri 20 fpx bold putih; menu tengah 12.5 fpx; ikon kanan carian/akaun/troli+lencana |
| 2 | Hero foto 3 telefon | 458 tinggi | **600** | teks 3 baris 15 fpx (20 px) di x=29 fpx (38 px), butang pil biru 140x42 fpx (183x55); 3 titik slaid menegak kanan (aktif = garis biru panjang) |
| 2b| Ruang kosong selepas hero | 217 | 284 | **kosong dalam rujukan** (kemungkinan elemen tak dimuat) — dikekalkan sebagai ruang putih |
| 3 | 2 kad kategori (Phone Case / Accessories) | 498x373, jurang 22, radius ~16 | 652x488, jurang 29, r 20 | tajuk 19 fpx semibold, "Shop all" pil 81x37 (106x48); kolaj foto kanan pudar ke bawah; 4 ikon sub-kategori + label 11 fpx |
| 4 | "Latest Sales" | tajuk 30 fpx bold (40 px); 96 fpx (126) di bawah kad kategori | | |
|   | 4 kad produk | 241x347, jurang 18 | 315x454, jurang 24 | lencana merah "Sale 15%" kiri atas; nama 13 fpx; harga coret + harga; swatch warna 14 fpx; garis pager biru 42x4 fpx (55x4) 30 fpx di bawah |
| 5 | Blok ciri | tinggi 482, kiri 498 lebar | 631 tinggi | kiri: foto wanita + sarung jernih, "SPECIAL FEATURES" 10 fpx caps, "Super" 22 fpx + "Slim" ~80 fpx (105 px) putih; kanan atas kad kelabu 229 fpx (300): tajuk 2 baris 18 fpx (24 px) + 3 ikon berpembahagi; kanan bawah foto sarung bercorak + pil "Shop now" di tengah |
| 6 | MagSafe (latar kelabu) | jurang putih 82 di atas; tinggi 706 | 107 / **924** | tajuk 3 baris "Extreme Case / MagSafe / Compatible" ~34 fpx (44 px) lh 48 fpx (63); 3 lajur 346 fpx (453): nombor "01" 11 fpx, foto produk 210 fpx tinggi (275), kapsyen 2 baris 15 fpx |
| 7 | Jalur gelap video | 616 (=1 viewport) | **100vh** | pil "Shop now" 92x37 (120x48) di tengah |
| 8 | Best Sellers (latar #f4f4f4, dipin) | panel ~700 | ~916 | label "BEST SELLERS" 10 fpx caps; tajuk besar ~68 fpx (90 px) weight 800 tracking -0.04em; tajuk lain kelabu #d3d3d3 kabur, jurang ~45 fpx; kad putih 391x336 (512x440) bertindih bawah tajuk; harga, deskripsi 4 baris 12 fpx, jadual 3 baris (Depth/Weight/IP) 39 fpx setiap baris, butang "Add to cart" 283x41 (370x54); foto produk ~200x400 (262x524) dengan cahaya biru kabur bulat ~400 fpx di belakang. Peralihan: jalur tajuk luncur kiri, foto lama mengecil ke kanan bawah + pudar, foto baru membesar dari tengah |
| 9 | Banner promo "Black Friday" | 572 | **749** | foto lelaki + telefon atas langit biru; teks putih 4 baris ~38 fpx (50 px), pitch 57 fpx; kad mini putih 390x136 (510x178), 51 fpx (67) dari bawah: lakaran kecil, nama, deskripsi 2 baris, harga, butang "+" segi empat biru |
| 10| "Product bundle" | tajuk 58 fpx bawah banner; kad 105 | 76 / 137 | grid 4 lajur: 2 baris x 3 produk (237x342 → 310x448, jurang 23 → 30) + panel "Your bundle" sticky di lajur 4 (h 332 → 435): tajuk 17 fpx, "Add 3+ items to save 10%", garis, ikon kotak + lencana "0", "Limited time…" 15 fpx |
| 11| "Customers say about us" | tajuk 2 baris 30 fpx (40), anak panah 2 bulatan biru 27 fpx (36) | medan avatar ~360 fpx (470) | 8 avatar bulat bertaburan (48–95 fpx → 63–124 px), avatar aktif dengan cahaya biru; gelembung petikan kelabu 385x120 (504x157) |
| 12| 3 kad foto info | kiri 2 bertindan 498x240 (jurang 25); kanan 498x505 | 652x314 / 652x661 | tajuk putih 28 fpx (36 px) semibold atas-kiri |
| 13| 3 kad servis | 324x210, jurang 22, 50 di atas | 424x275, jurang 29, 65 | ikon garis 34 fpx, tajuk 13 fpx bold, deskripsi 12 fpx kelabu tengah |
| 14| Footer biru | 48 di atas; tinggi ~407 | 63 / ~533 | logo + teks 5 baris (w ~190 fpx); lajur HOME (x 491) & COLLECTION (x 666), pautan 13 fpx pitch 24.5; bar langganan lebar 1062x104 (1390x136, lebih lebar dari bekas, margin 19 fpx) placeholder ~38 fpx (50 px) bold; baris bawah © + ikon bayaran + bahasa/mata wang |

Bekas kandungan: x 41 → 1058 fpx (margin 41 fpx = **3.73 %** → 54 px @1440).

## Warna (sampel piksel)
- Aksen biru (butang, footer, anak panah): **#0b5ffd** (footer #0d5ffd)
- Bar langganan footer: #2570fd (putih ~12 % atas biru); teks placeholder #a3c5fc
- Latar halaman #fdfdfd; kad / seksyen kelabu **#f4f4f4**
- Lencana jualan merah ~#e21b2c; swatch hijau #0ea642
- Tajuk tak aktif slider #d3d3d3; cahaya slider ~#9bbcff
- Teks #111, teks kelabu #6b6b6b, harga coret #9a9a9a

## Tipografi
Badan: Inter (ada dalam projek, OFL). Tajuk rujukan ialah grotesk geometri ketat (tidak dapat dikenal pasti dengan pasti) → Inter 600–800 dengan tracking negatif.

## Pelan klon (unit sahaja yang ditunjuk rujukan)
Bar pengumuman, nav, hero, ruang, 2 kad kategori, Latest Sales (4), blok ciri (3 sel), MagSafe (3), jalur gelap, Best Sellers dipin (4 slaid), banner promo + kad mini, Product bundle (6 + panel sticky), testimoni (8 avatar + gelembung + anak panah), 3 kad foto, 3 kad servis, footer. Pil terapung kanan (↑ / bulan) hanya di f1 → dikekalkan, sorok selepas skrol.

## Rakaman
`?capture` + `window.seek(t)` → semua keadaan fungsi tulen `scrollY` (tiada masa/rAF), jadi bingkai rehat = halaman biasa.
14 s, 60 fps, 1600x1000. Rehat 0–1.0 s dan 13.0–14 s; skrol linear dengan hujung lembut di antaranya.
