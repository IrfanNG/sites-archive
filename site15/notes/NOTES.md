# site15: ukuran rujukan (ditulis sebelum kod)

Sumber: `assets/ref-corp/reference.mp4` 960×720 60fps 59.97s. PNG `f_001..120` sebenarnya **1200×900** (bukan 960×720),
semua 120 unik. Semua ukuran di bawah dalam px ruang 1200×900; `u` = lebar kad / 1067. Koordinat relatif kepada kad.

## Bingkai
- Latar #ACCAF2 (172,202,242), rata. Tiada apa apa lain di luar kad.
- Kad x 67..1133, y 150..749 = **1067×600** (16:9), 88.9% lebar skrin, jidar atas/bawah 150. Radius **26** (tepi mula lurus pada 32).
- Kad tak bergerak sepanjang 60s. Hanya isi dalam yang scroll. Warna kad #F7F7F7, hero #EFF0F1, dakwat navy ~#14305C.
- **Bar atas sebenar**: tinggi 50. Bukan bar traffic light: kiri ikon 4 titik (x 23, 14×14) + label "x6sense" 13px (tengah y 28);
  kanan butang biru 98×24, radius 5, sinar biru kabur (tepi kanan 28). Telus; teks lalu di bawahnya dan bertindih.

## Seksyen (masa dalam video → ukuran)
| # | masa | isi | ukuran |
|---|---|---|---|
| 1 | 0–3.6 | Hero, 8 kad foto dalam gelang | H1 x47, 47px, baris 48, garis dasar akhir y 572; pusat gelang (541,300) jejari 163; kad 82×104 r17, berputar ikut tangen; "+" 539,288, petunjuk y 342; senarai kategori kanan x1012 jarak 29, 10.5px; perenggan x740 y433 11/18 lebar 280; butang (740,540) |
| 2 | 3.7–9 | Difference: chip, H2, perenggan, angka 211%, 2 kad banding | chip→kad 208; H2 40/43; p 11/18; garis tegak x745 tinggi 169; angka 60px; kad x47 dan x541, lebar 479, jurang 15, r18, tinggi ≈525, #F1F1F1 dan #D0DEF0; gambar dalam kad 350×245 r12; ikon 38 |
| 3 | 9–18.3 | Who is it for (pin + scroll mendatar, 4 panel) | tajuk 60px x47 tengah; panel y50..577 (527), lebar 760, jurang 28, r17; pil gambar 229×140 inset (42,38); tajuk panel 46/49; p 11.5/20; warna #FFFFFF #F0F0F0 #DEE4EB #5999F0; panel 1 melindungi tajuk; pil bergerak ke kanan dalam panel semasa panel keluar |
| 4 | 18.5–23 | Create & Earn: panel kelabu, 3 angka | panel 1021×358 r22 x23 #F0F0F0; H2 47/48, satu kata biru #5C9BF0; garis y206; angka 60px pada x67/290/495 dengan garis tegak kiri; lajur kanan x764; kad kecil putih 254×102; garis progres biru |
| 5 | 23.2–30 | 1,000+ Tier-1 Designs, dinding 6 lajur 127×88 jarak 176/122 | tajuk 88px |
| 6 | 30.3–39.5 | 10,000+ Components (dinding UI) | sama |
| 7 | 40–46 | What is $36, really? tajuk pin + 3 bulatan naik | tajuk 60/61 x47; bulatan d535 pusat x739; dua garis nipis, yang ketiga biru (117,166,233→74,136,219); teks dalam 37/39 |
| 8 | 46–49.5 | "Make" gergasi + folder | – |
| 9 | 49.5–54 | Ready to unlock more: kipas 5 kad | tajuk 60/60; kad 287×200 r14, anjak (114,43); 2 tag condong |
| 10 | 54.2–60 | Harga (2 kad) | – |

## Gerakan
- Scroll kad = hanyut perlahan diselangi luncuran: hanyut ≈ 8–25 px/s (rehat baca 1–3 s), luncuran ≈ 400–600 px dalam 0.6–0.9 s, perlahan di hujung (expo out). Tak pernah benar benar kaku.
- Intro hero: bar 0.1s; H1 naik baris demi baris dari topeng 0.4–1.2 (huruf condong lambat kiri→kanan); kad gelang membesar dari 0, jam demi jam bermula atas 0.5–1.2; kategori 0.6; "+" 0.9; perenggan dari kabur 0.85–1.6; butang 1.1; label jenama 1.6–1.9. Gelang pusing ≈ 18°/s ikut jam.
- H2: naik dari topeng per kata, ≈0.9s. Angka kira 0→211 ≈1.3s (6,12,21,33,48,66,88,111,136,160,180,194,202,207,209,210 setiap 1/15s = S-lengkung).
  Jadi "180%" dalam brief ialah bingkai tengah kiraan; angka akhirnya 211%.
- Kad banding: pudar masuk kiri kemudian kanan (+0.2s). Petikan dalam kad dari kabur.
- "Who is it for?": kata pertama besar + kabur lalu mengecil, kata lain menyusul dari kabur ≈1.2s.
- Kipas: 5 kad berlapis → menyebar ikut masa/scroll ≈1.0s, tag muncul selepas itu.

## Keputusan klon
Ambil 1, 2, 3, 4, 7 (bulatan biru = testimoni), 9 (penutup + jalur footer). Tinggalkan 5, 6, 8, 10: brief minta hero, angka,
siapa, satu testimoni, footer; 5/6/10 dinding templat & harga produk digital, 8 perlukan folder lukisan. 12s juga tak muat 10 seksyen.
Rujukan **tiada** testimoni dan **tiada** footer; itu permintaan brief, dipetakan ke unit 7 dan 9.

## Selepas bina
- Bar telus macam rujukan; legap hanya dalam Prestasi (dan di telefon) supaya teks tak bertindih jenama.
- Gelang pusing 18 darjah/s lalu berhenti pada saat ke 10 (rujukan terus berpusing) supaya halaman ada keadaan rehat sebenar.
- Rakaman: 7716 px dalam 12 s, 1 hingga 53 px setiap bingkai, 720 bingkai unik. `rec/frames.md5`, `verify/rehat-md5.txt`.
- `will-change: transform` pada kad gelang buat raster ikut sejarah seek; dibuang. Pada kipas pula perlu (anjakan sahaja).

## Pusingan 2: skrin penuh, rakaman 20 s (menggantikan bahagian Bingkai, laluan scroll dan bar telus di atas)
- Pembalut dibuang (latar biru, kad, radius, titik di bar). Tetingkap sendiri yang scroll; `u = min(vw/1067, vh/600)`, `--x` jidar bila lebih lebar dari 16:9.
- Bar tetap legap sewarna seksyen. Teks panel mendatar dan tajuk "Untuk siapa?" pudar sebelum menyentuh tepi. Kipas dirapatkan (anjak 82) supaya tak terpotong.
- Laluan: rehat 1.5 s, satu tatal berterusan (3 hingga 10 px/bingkai, dulu sehingga 53), rehat 1.5 s. Purata semasa bergerak 518 px/s, dulu 829 (62%).
- Intro hero dah selesai pada t=0 (trig intro -2.6) supaya bingkai pertama tak kosong.
- Foto gelang dilukis ke `<canvas>` pada saiz peranti: `<img>` berputar melalui cache dekod yang bergantung pada sejarah seek/muat, jadi md5 kadang berbeza.
