# site10 — nota rujukan (ref-gallerytwist)

Sumber: `assets/ref-gallerytwist/reference.mp4` 1440×1080, 60fps, 568 bingkai (9.47 s), dan 28 bingkai 3fps.
Pemetaan: `f_k` = bingkai 60fps ke-`10 + 20(k-1)` (padanan beza min < 0.85/255 untuk semua 28).
Semua ukuran di bawah dalam piksel sebenar 1440×1080 (bukan saiz paparan 1100×825).

## Unit yang diklon
Satu skrin sahaja: galeri cincin 3D "berpintal" + dua butang anak panah + kaunter `NN / 10` + kursor bulat tersuai.
Tiada tajuk, menu, logo, kapsyen atau teks lain dalam rujukan.

## Susun atur (keadaan rehat, indeks 01, bingkai 10)
- Latar: tepi/sudut `#0c0b0e`–`#0f0e11`; elips cerah hangat berpusat ~(720, 820), puncak ~rgb(37,32,31) di bawah tengah,
  pudar ke `#0f0e11` pada jejari ~620 (mendatar) / ~720 (menegak). Bayang gelap lembut di bawah kad.
- Kad hero: 728×485 (3:2), pusat (720, 487.5), bucu ~5px, rim cahaya halus 1px.
- Kurungan sudut (4 "L"): 25px di luar bucu kad, lengan 32px, garis 2px, warna ~rgb(200,195,190).
  Kurungan melekat pada kad (ikut skala) dan pudar bila kad keluar dari tengah (kelihatan separa pada kedua-dua kad masa transisi).
- Nav: butang 60×54, bucu ~7px, bg `#161518`, sempadan 1px ~`#2c2a2d`, anak panah putih ~13×8 garis 1.5px.
  Butang kiri x 608–668, kanan x 773–833, pusat y 987. Kaunter berpusat x 720: "01" ~rgb(165,160,158), "/ 10" ~rgb(95,90,90), Inter ~15px.
- Kursor tersuai: bulatan 34px, rim cerah ~rgb(155,155,155) pudar ke tengah gelap lut sinar.

## Laluan kad (dua salinan, simetri titik di sekitar pusat hero)
d = kedudukan relatif kepada hero (negatif = sebelumnya). Salinan A (nampak untuk d ≤ 0 dan d ≥ ~2.6):
| d | pusat (x,y) | skala | nota |
|---|---|---|---|
| 0 | 720, 487.5 | 1.00 | hero |
| -0.5 | 490, 447 | 0.71 | (bingkai 444, transisi klik) |
| -1 | 348, 410 | 0.474 | timbunan kiri depan |
| -2 | 329, 354 | ~0.45 | timbunan kiri belakang (atas-kiri) |
| -3 | 372, 246 | 0.20 | baris atas, kiri |
| -4 | 529, 208 | 0.19 | baris atas |
| ±5 | 700, 183 | 0.19 | baris atas, tengah |
| +4 | ~880, 150 | ~0.22 | gugus kanan-atas, condong (skewX ~ -12°) |
| +3 | ~1030, 140 | ~0.25 | gugus, condong ~ -21°, lut sinar ~0.5 |
| (0, 2.5) | — | — | tersembunyi |
Baris atas: putaran kad ~ +1.5°, malap (~0.55), kabur sedikit.
Salinan B = putaran 180° kedudukan salinan A pada d → -d (B(d) = 2·C − A(−d), C = (720,487.5)).
Disahkan: B(+1)=(1092,565) vs ukur (1098,578); B(+4)=(911,767) vs (912,780); B(±5)=(740,792) vs (745,795); B(+3)=(1068,729) vs (1065,750).
Baris bawah (B, |d| ≥ 3) lebih malap (~0.45) dan lebih kabur (~2.5px). Kad baru masuk dari kanan-bawah (B), keluar ke kiri-atas (A).
Setiap item kelihatan dua kali (baris atas & bawah) — itulah "twist".
Susunan-z: |d| kecil di depan.

## Gerakan & timing (60fps)
- Kedudukan mengejar sasaran secara eksponen: ~0.13 per bingkai (≈ 8.4/s); klik → mendap ~0.7 s (bingkai 436→478), tiada lajak.
- Kaunter = indeks bulat kedudukan semasa (berubah ~7 bingkai selepas klik), bukan sasaran.
- Garis masa rujukan:
  - 0–0.75 s: rehat pada 01; kursor masuk dari kiri (30,776)→(181,749).
  - 0.75–2.1 s: putaran roda/trackpad +19 item (01→10), laju puncak ~40 item/s, ekor momentum panjang; rehat 10 pada ~2.1 s.
  - 2.8–3.9 s: putaran kedua +27 item (10→07), rehat ~3.9 s. Kursor diam di (181,749) sepanjang putaran.
  - 4.97–5.4 s: seret: kursor (898,724)→(449,727)→(898,724); kaunter 07→09→07 (~225 px seretan = 1 item).
  - 6.0–6.5 s: kursor ke butang kanan (818,1009).
  - Klik "seterusnya": 6.62 s (→08), 7.4 s (→09), 8.28 s (→10).
  - 9.0 s+: kursor keluar ke (1143,835).

## Tidak diklon (sengaja)
- Jalur samar ~90×8 px di atas nav pada beberapa bingkai: +3 aras kecerahan, tidak konsisten — dianggap artifak mampatan.
