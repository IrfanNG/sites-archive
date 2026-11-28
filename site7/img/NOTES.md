# NOTES — ukuran dari rujukan `assets/ref-cloud`

## Skala
- `reference.mp4`: 2386×1904 @60fps, 15.79s (865 frame). Rakaman retina → viewport CSS ≈ **1193×952** (DPR 2).
- `frames/f_NNN.png`: 1280×1021. **1 px frame = 0.932 px CSS = 1.864 px video.**
- Semua angka di bawah dalam **px frame** (1280 lebar), dengan nilai CSS dalam kurungan bila berguna.
- Masa frame (disahkan dengan padanan piksel ke video): **f_i = 0.2s + 0.5s × (i−1)** → f_001=0.2s … f_032=15.7s.

## Warna
- Latar halaman `#fdfdfd`. Isian bulatan item `#f4f4f4` (sama dengan "jambatan" antara bulatan).
- Seksyen kelabu bawah awan `#e2e2e2`. Placeholder poster `#ededed`.
- Penanda aktif: garis merah menegak di x=640, y 246→302 (56px, ~2px tebal). Garis panduan nipis kelabu di tengah (x=640 atas/bawah, y=511 kiri/kanan).

## Senarai projek (skrin 01/02/03)
- Paksi tengah x=640. Teks label mula x=647 (7px kanan garis).
- Baris indeks `01 02 03 04` di y=250; jarak antara indeks **321px** (≈299 CSS). Indeks aktif sejajar x=647; baris beranjak 321px ke kiri/kanan bila tukar projek.
- Tajuk aktif y≈282 (13–14px, hitam), subtajuk y≈296 (kelabu `#777`).
- Label projek lain bertindan menegak dengan jarak **~176px**; blok aktif "terbuka" 530px (282→812) untuk poster.
- **Poster: x 406–875, y 335–687 → 470×353 (≈438×329 CSS), nisbah 4:3, berpusat di (640, 511).** Jarak subtajuk→poster ≈39px.
- Projek: 01 `.solutions website` (pratonton = awan produk), 02 `Krakatau` (model puffer, hero), 03 `Bushido Zho S&T` (poster merah "SWEET AND TEARZ" + bibir hitam-putih kontras tinggi), lain: MNLT Archive, Memoria, C.M. Store, Forgotten Garden.

## Skrin penuh awan (.solutions)
- Label kiri atas `.solutions website / digital, art direction` di (16,14).
- Nav **back / info**: 2 bulatan Ø **57px (≈53 CSS)**, x 10–67 dan 74–131, y 47–104 (bertindih ~ -7px). Isian gradient kelabu radial semasa hover/transisi, `#e6e6e6` biasa.
- Pill `item | model` tersorok di belakang nav (x≈65–150, y 62–76). Pill `all` tengah atas (620–655, y≈66). Pill `cart` hitam 42×15 di x 1162–1204, y 62–76 + bulatan kiraan `23` (Ø15) di x≈1215.
- Suis paparan kiri: 3 titik Ø≈16 di x=63, y=365/386/407 (jarak 21).
- Ikon blob kanan bawah Ø≈30 di (1210, 697).
- **Awan zoom 1 (f_19–f_22):** ~10 bulatan per baris, baris berselang (stagger ~50px). **Pitch mendatar ~100px, menegak ~105px. Diameter bulatan 70–115px (65–107 CSS), saiz berbeza-beza**, disambung jambatan `#f4f4f4` ~8–12px. Awan merangkumi x≈115–1165 (~1050px ≈ 980 CSS), baris pertama y≈130 (selepas nav), harga kecil (7px) di bawah item.
- Hover item: bulatan membesar ke Ø≈137 dengan label `antarctida puffer jacket / 18 970` di bawah (f_20).
- **Zoom 2 (f_28):** 5 per baris, Ø 150–190px, pitch ~170px. **Zoom 3 (f_29):** 3 per baris, Ø≈300px, pitch ~300px.
- Seksyen kelabu `#e2e2e2` x 48–1231 (margin 48px ≈45 CSS), bermula y≈719 bila di atas; mengandungi tangkapan skrin bersarang lebar 568px (356–923).
- Halaman produk (f_15–f_17): tajuk kanan-jajar berakhir x=442, y≈820/115; harga bawahnya. Model berdiri ~x 555–745 (≈190×570). Butang **add to cart** bulatan hitam Ø **93px (≈87 CSS)** x 836–928; bulatan saiz s/m/l/xl/xxl Ø≈18–20 melengkung di kanan bawahnya.

## Timing peralihan (analisis beza-frame 20fps)
| masa | apa |
|---|---|
| 0.00–0.45 | kiub 3D (putaran menegak) habis mendarat ke 02 Krakatau |
| 0.45–1.35 | tahan 02 |
| 1.35–1.70 | gelongsor ke 03 (indeks −321px), **~0.35s** |
| 1.70–2.50 | tahan 03 (poster video main: grill → bibir) |
| 2.50–3.00 | kiub 3D kembali ke 02, **~0.45s** (f_006) |
| 3.00–3.50 | tahan 02 |
| 3.50–3.85 | gelongsor ke 01 **~0.35s** |
| 3.85–4.85 | tahan 01, pratonton awan skrol perlahan |
| 4.85–5.70 | masuk: poster → skrin penuh sebagai kiub 3D, **~0.85s** (f_011 @5.2) |
| 5.70–6.15 | tahan awan skrin penuh |
| 6.15–8.00 | skrol ke bawah: seksyen kelabu → halaman produk (2 tolakan: 6.15–6.55, 6.60–7.90) |
| 8.00–8.40 | tahan halaman produk |
| 8.40–9.70 | skrol balik ke atas |
| 9.70–10.70 | hover item (membesar @10.15) |
| 10.70–11.10 | klik back: nav bergerak/morph |
| 11.10–11.55 | keluar: kiub 3D zoom-out ke senarai (f_023 @11.2), **~0.45s**, label senarai blur masuk |
| 11.55–12.65 | senarai, pratonton zoom-2 skrol |
| 12.65–13.55 | masuk semula (blur + kiub), **~0.9s** |
| 13.55–14.60 | skrin penuh: zoom 2 → zoom 3 (klik @13.8, @14.15) |
| 14.60–15.05 | keluar kiub ke senarai **~0.45s** (f_030) |
| 15.05–15.79 | senarai, pratonton skrol |

## Beza vs arahan
- Rujukan ada **~84 item** dalam awan (≈9 baris × 10; cart = 23), bukan 36. Aset disediakan 36 (g01–g36) — perlu ulang/guna semula untuk penuhkan awan, atau cari lagi.
- Poster & hero dalam rujukan dipapar **4:3 landskap (470×353)**, bukan potret. `hero.jpg` disimpan 1200×1500 seperti diminta → perlu `object-fit: cover` (crop atas-tengah) dalam poster 4:3.
- `lips.jpg` disimpan **1600×1200 (4:3)** untuk padan poster, bukan 4:5.
- Item dalam rujukan semuanya hitam/kelabu atas putih (cut-out); stok Pexels kebanyakannya berwarna → cadang `filter: grayscale(1) contrast(1.1)` + `mix-blend-mode: multiply` di dalam bulatan `#f4f4f4`.
