# site16 — nota ukuran (ditulis SEBELUM kod)

Sumber: `assets/ref-curl/reference.mov` (480×1040, 558 bingkai VFR ±55 fps, 11.0 s) + 55 frame (5 fps). Semua 55 frame dibaca.
"px1440" = koordinat pentas rujukan dibesarkan 3× (480 → 1440 lebar, 306 → 918 tinggi).

## Apa yang diabaikan (chrome)
- Bar status, pil rakaman merah, butang balik/…, nama dan teks post, like, kawalan video.
- **Bulatan kelabu berlapis di kanan atas (±72 px, x 395–468, y 346–420) ialah butang AssistiveTouch iOS, BUKAN komponen.** Bukti: kedudukan, saiz dan rupa sama dalam semua 55 frame, termasuk bila slide bertukar dan bila mod butiran dibuka.
- Komponen rujukan TIADA penanda bulatan. Satu-satunya penanda ialah nombor `01/12`.

## Pentas
- Kotak komponen: y 316–621, 480×305 → nisbah 1.574 (hampir 1600×1000).
- Latar: #FCFCFC rata hingga ±72% tinggi, kemudian menurun lembut ke ±#E7E7E7 di bawah. Teks hampir hitam.

## Kad (rehat)
- Jalur mendatar, kad berlainan lebar: potret ±336 px1440 (0.775) dan lebar **713×434 px1440 (nisbah 1.643)** = 49.5% lebar pentas. Atas y=246, bawah y=680 (frame 24–25: 396..540 pada 480).
- Jurang 4 px @480 = **12 px1440**. Bucu tajam, tiada radius, tiada bayang kad.
- Frame 35–47 ialah mod butiran (klik): kad ke ±844×516, jiran jatuh keluar, "Close" kanan atas, lipatan mengendur jadi rata.

## Lipatan (tetap pada skrin; jalur yang bergerak melaluinya)
Bukan page-curl. Kain dua lapis: lapis depan diricih SELARI dengan garis pepenjuru, terputus tepat di garis itu, dan jalur rata nampak di belakang/bawahnya.
- **Kanan**: garis dari puncak (1120,120) ke kanan-bawah, arah (0.776,0.63), keluar skrin di (1440,±380). Anjakan ke KIRI-ATAS. Mula terangkat di tepi atas x≈960 (199 px dari garis); tepi bawah mula melengkung x≈1230 (365 px dari garis) dan naik ke (1400,450).
  Anjakan diukur: puncak 200 px; 75 px dari garis → 124; 134 px → ±65; bawah (80 px dari garis) → ±365. Jadi kon: makin ke bawah makin lebar dan kuat.
- **Kiri**: garis dari hujung (280,775) ke kiri-atas hingga (0,510), arah ±45°. Anjakan ke KANAN-BAWAH, 138 px di hujung; mula di tepi bawah x≈500 (222 px). Tepi atas kiri NAIK sedikit: (230,246) → (0,210).
- Gulung: kad lama bergerak ke kiri, sudut bawahnya ditarik turun ke hujung (280,775) lalu hilang di bawah garis. Kad baru datang dari jalur rata di belakang garis kanan, muncul dari puncak.
- Aberasi kromatik kuat dekat garis: biru/sian di tepi luar, oren/kuning di tepi dalam jurang, gelap jadi biru tua; kabur ±20–60 px berhampiran garis. Merah dianjak paling jauh, biru paling sedikit.

## Gerak
- Beza-bingkai: gerak 1.02–2.46 s (01→03, jarak 885 px1440) = **±1.45 s satu gerakan**, masuk ±0.55 s, puncak ±1.6–1.9, ekor perlahan. Gerakan kedua 2.56–4.0 s (03→06). Fail ada loncatan bingkai (VFR) dalam rakaman.
- Masa laju, kad **mengecil ±0.944** (145 → 137 tinggi @480) terhadap pusat sendiri; jurang melebar 12 → ±33 px1440. Kembali 1.0 semasa berhenti.
- Tajuk dan nombor bertukar serta-merta, tanpa fade.

## Teks
- Dua baris di tengah atas: y 153 dan 176, ±14 px1440, jarak baris 23, grotesk rapat (bukan mono).
- Nombor `NN/12` di tengah bawah y=773, ±13 px1440, font sama.
- Frame 22+: teks putih halus "Product Design: Apparel" atas kad aktif — sebahagian daripada gambar (ia membesar bersama kad dalam mod butiran).

## Saiz penanda
- Nombor: ±38×11 px1440. Bulatan: tiada dalam rujukan (lihat atas).
- Keputusan: brief wajibkan penanda bulatan, jadi 12 titik 6 px, jarak 14 px, ±30 px di bawah nombor, gaya setenang teks rujukan. Dilaporkan sebagai tambahan.

## Keputusan bina
- Semua slide guna kad lebar 1.643 (brief: satu kad besar di tengah), 12 slide.
- WebGL2 tulen tanpa pustaka: peta songsang analitik dalam fragment shader (src = p − t·A(jarak,q)), 2 lapis (depan ricih + rata di belakang), bayang pada lapis rata, sorot/gelap pada lengkung, sebaran spektrum.
- Semasa transisi: kad 0.944, anjakan lipatan dan garis masuk sedikit ke tengah (tambahan kecil supaya lipatan jelas).
- Satu transisi 1.45 s. Rakaman 10 s: 1.2 rehat · 1.45 · 1.2 rehat · 1.45 · rehat hingga 10.0 (4.7 s).
