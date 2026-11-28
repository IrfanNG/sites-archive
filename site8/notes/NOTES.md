# site8 — nota ukuran dari `assets/ref-cloud/reference.mp4`

Rujukan: 2386×1904 @60fps, 15.79s (947 frame). Rakaman retina DPR2 → viewport CSS **1193×952**.
Frame saya: `notes/frames/f_NNN.png` (fps=2, skala 1193 lebar → **1 px frame = 1 px CSS**). f_001≈0.0s, f_i ≈ 0.5·(i−1).
Semua angka di bawah = px CSS rujukan.

## Warna (sampel piksel)
- Latar `#ffffff`. Panel kelabu case study `#e4e4e4`. Bulatan back/info `#e0e0e0` (gradient/kaca bila atas kandungan gelap → backdrop blur).
- Tajuk `#000`, subtajuk `#7e7e7e`. Nombor `#0c0c0c`.
- Garis aktif: 1px, merah pudar (luma ~140, chroma merah) → guna `#e8505b`.
- Garis label lain: 1px sangat pudar `#f0f0f0`–`#fafafa`.
- Garis panduan tetap: atas-tengah x=597, y 0→27, `#f5f5f5`; bawah-tengah y 925→952; kiri/kanan y=476, panjang 28, `#efefef`.

## Skrin utama (karusel)
- Paksi tengah x=597 (=vw/2). Teks mula x=603 (6px kanan garis).
- **Baris nombor** `01 02 03 …` di y≈228–240 (≈12px). Jarak mendatar **299px**. Nombor aktif di x=603. Nombor lain: garis pudar ~12px di kiri.
- **Tajuk aktif** y=263 (≈12.5px hitam), **subtajuk** y=276 (kelabu). Garis aktif x=597 dari y=228 → 282 (≈54px, merangkumi nombor+tajuk+subtajuk).
- **Kad**: x 378→816, y 312→640 → **438×328** (nisbah 1.335), pusat (597,476) = pusat viewport. Kad atas = subtajuk + ~36 (tajuk + 49).
- **Tulang menegak label**: senarai seragam, pic **165px**. i−1 di y=98, i di 263, i+1 & i+2 tersorok di belakang kad (428, 593), i+3 di 757/758, i+4 di 921. Subtajuk panjang dipotong `…` (lebar maks ≈208px).
- Projek rujukan (7): .solutions website / Krakatau / Bushido Zho S&T / Forgotten Garden / MNLT Archive / Memoria / C.M. Store.
- Kandungan kad = bahagian atas halaman case study (video bergerak).

## Tukar projek (kubus menegak)
- Kubus putar paksi X. Ke depan (next): muka baru naik dari bawah, muka lama ke atas (f_001: muka atas = 01, depan = 02). Ke belakang: baru turun dari atas (f_006).
- Tempoh kubus ≈ **0.35–0.4s** (1.53→1.77 gerak utama), ease-out. Nombor & label gelongsor serentak tapi ekor lebih panjang (f_004 @1.5: nombor masih 10px dari akhir) → ≈0.5s.
- Masa dalam rujukan: 0.15 (01→02), 1.45 (02→03), 2.5 (03→02), 3.5 (02→01).
- Perspektif: muka depan semasa 45° ≈ 465 lebar (kad 437) → kedalaman ≈ H/2, perspektif ≈ 1500px.

## Hover kad
- Kursor `zoom-in` (⊕) atas kad (f_010 @4.5, f_025 @12.0, f_031 @15.0).

## Buka (kad → case study), ~0.85s (4.88 → 5.75)
- 0–0.15: label/nombor kabur (blur) & pudar; kad melebar sikit (473 vs 438).
- 0.15–0.5: kubus putar paksi Y 90°, muka baru masuk dari kiri, muka kiri/kanan nampak (f_011 @5.0).
- 0.5–0.85: muka baru (halaman penuh dikecilkan ~0.4) membesar ke skrin penuh. Chrome (tajuk kiri atas, back/info) muncul dengan blur→jelas.
- Buka kedua (12.75 → 13.4) sama, lebih cepat sedikit (~0.65s).

## Tutup (back), ~0.95s (10.55 → 11.5)
- 0–0.2: butang ditekan (gradient). 0.2–0.55: halaman mengecil ke ~0.45. 0.55–0.9: kubus putar Y balik ke kad. Label/nombor muncul semula (blur→jelas, condong 3D).
- Tutup kedua 14.45 → 15.2.

## Halaman case study (scroll)
- Tetap kiri atas: tajuk x=15,y=13 (12px hitam) + subtajuk (kelabu). Butang bulat **back** x 9→63, **info** x 68→123, y 44→98 (Ø54), teks 12px tengah.
- Seksyen 1: hero penuh lebar 0→**670** (70.4vh) — kandungan bergerak.
- Seksyen 2: panel `#e4e4e4` inset **44px** kiri/kanan (x 44→1148), tinggi ≈945 (≈1 viewport). Dua bingkai desktop **528×352** bertindan, tengah, pad atas 116, jarak 10.
- Seksyen 3: putih penuh lebar ≈670 (produk/model).
- Seksyen 4: panel kelabu, dua bingkai mobile **237** lebar sebelah-menyebelah, jarak 10, pad atas ≈116.
- Kedudukan scroll: 5.75→0, 6.5→412, 7.0→997, 7.5→1655, 8.0→1678, 8.5→≈944, 9.0→87, 9.5→3, 10.0→0. Buka kedua: hampir tiada scroll.

## Keputusan clone
- Unit: (1) karusel nombor+label+kad kubus, (2) kursor zoom-in, (3) transisi buka/tutup kubus-Y + zoom, (4) halaman case study 4 seksyen + chrome tetap, (5) garis panduan.
- Tiada logo/nav/footer lain — rujukan tak tunjuk.
- `info`: rujukan tak tunjuk tindakannya → butang ada, tiada panel.
