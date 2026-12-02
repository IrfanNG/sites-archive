# site14 — nota bacaan rujukan (ditulis sebelum kod)

Sumber: `assets/ref-deck/reference.mp4` 2218×1440, 30 fps, 32.6 s (strim video). Frame PNG 1100×714, 3 fps: `f_N` = t (N−1)/3 s.
Semua 98 frame dibaca; transisi dibaca semula dari video pada 15 fps (t 0.75–2.3, 4.2–5.8, 28.2–29.8).
Jalur hitam atas 49 px = bar sistem macOS, bukan reka bentuk. **Viewport reka bentuk = 2218 × 1391 px (W, H).**

## Beza antara brief dan apa yang video tunjuk
| Brief | Video |
|---|---|
| Header kecil kiri atas (nama koleksi + mono) | Tiada. Kiri atas hanya lencana dev Next.js "N". Nama koleksi = timbunan label biru **tengah atas** + **tengah bawah** |
| Pil biru "MORE DETAILS" kanan atas | Tiada. Ada pil biru "<> HOW IT'S MADE" **kiri bawah** (sambung nav 4 tab + 3 tag kod) |
| "03/12" dan "SWIPE" di sisi | Tiada. Ada `04 / 10 — TRAVEL` + lokasi·tahun + 5 titik, di bawah nama aktif |
| Footer "SCROLL DRIVES TO EXPLORE" | Tiada |
| Kad lain bertindih di belakang | Semasa rehat **tidak bertindih** (jurang ~55 px di bucu dalam). Bertindih hanya semasa tukar koleksi |
| Skew | Bukan skew afin: kad ialah **kain tersimulasi** (tepi beralun, lipatan berlorek, boleh terlipat atas diri sendiri) |
Keputusan: ikut video.

## Jumlah kad
- 10 koleksi (ALHAMBRA 01, CARRERA 02, MURALLA 03, POSITANO 04, RIVA 05, ROSSO 06, PETRA 07, SPIRAL 08, HOTHOUSE 09, SALK 10), gelung.
- 5 kad sekoleksi (5 titik), gelung → **50 kad**. Kelihatan serentak semasa rehat: 5 (1 penuh, 2 hampir penuh, 2 bucu).

## Kad & arka (rehat, f_001 resolusi penuh)
- Kad tengah x 796→1422, y 327→1161: **626 × 834 px = 0.60 H tinggi, nisbah 3:4**, tepat di tengah viewport, sudut ±3 px.
- Kad kiri: bucu (135,174) (741,321) (546,1131) → panjang 624×833 (tiada skala), putaran **+13.6°**, pusat (−768, −91.5) dari tengah.
- Kad kanan cermin: **−13.6°**. Kad ±2: **±27.2°**, hanya bucu (82,155)/(2136,155) kelihatan — dikira dari model, padan ±2 px.
- Maka semua kad duduk atas roda berpusat di ATAS: **R = 3273 px = 2.353 H, langkah 13.58°** (lengkok 776 px = lebar kad + 150 px).
  `x = R sinθ, y = −R(1−cosθ), putaran = −θ`. Senget diterbit dari kedudukan, bukan nombor rawak.
- Latar `#fdfdfd`. Tiada bayang jatuh; lorekan hanya dari lipatan kain.

## Label biru (gooey)
- Biru ≈ `#0b00e8`, teks `#f5f2ea`. Bucu ~26 px (0.019 H), cekung antara blok dilebur (penapis gooey).
- Nama: grotesk 400 huruf besar, tinggi huruf ≈ 46 px, baris 70 px = **0.0505 H**. Setiap nama senget sendiri ±4° (tetap setiap nama) dan beralih ±35 px mendatar.
- Timbunan atas 3 nama (2 lepas + aktif di bawah), mula y 73−49 = 0.018 H. Timbunan bawah 3 nama seterusnya, y 1186 → 1415.
- Nama aktif: gumpal anak panah ↗ di kanan; di bawahnya 2 baris kecil (~22 px, huruf besar, jarak) dan pil titik (1 pil putih 36×14 + 4 titik 12 px ungu cair). Baris meta berlapis **atas kad**.
- Nav kiri bawah: x 37→678, y 1313→1404; 4 tab (aktif = pil krim), pil "<> …", 3 tag mono.

## Transisi koleksi (skrol menegak) — t 0.85 → ~2.1 s
1. 0.85–1.0 s: meta + titik pudar, gumpal biru menguncup ke nama.
2. 0.95 s: nama pertama timbunan bawah naik lurus (~0.5 s, ease-out perlahan) ke timbunan atas, melintas depan kad. Baki naik satu baris; nama baru tumbuh dari skala 0; nama teratas atas mengecil hilang.
3. Deck lama berpusing roda ke kiri **~3.2 kad** sambil turun ~390 px sekad (≈0.28 H); deck baru datang dari atas-kanan (~2 kad, ~270 px sekad = 0.195 H), di **depan** yang lama. Pergerakan utama ≈ 0.75 s (ease-in-out).
   Jejak: lama 0.95/1.2/1.73/2.38/2.9 kad dan baru 1.3/1.13/.85/.43/.27 kad pada +0.4/.47/.53/.6/.67 s.
4. 1.5 s: meta baru tumbuh berperingkat (baris 1 → baris 2 → titik, selang ~0.07 s).
5. Kad ketinggalan (terutama kad −1) menyusul; kain rata semula ~0.5–0.6 s selepas itu. Jumlah ≈ **1.3 s**.
Skrol laju (f_064–f_076) menyusun transisi bertindan; deck lama sambung jatuh.

## Transisi kad (drag mendatar) — cth. t 4.4 → 5.3 s
- Kad digenggam naik atas baris meta/titik (label jadi di belakang kad); jari lepas → meta semula di depan.
- Titik yang digenggam ikut jari; roda ikut ~1:1. Lepas → roda terkunci ke kad terdekat ≈ 0.5 s, kain rata ≈ 0.6 s lagi.
- Pil titik meregang antara dua titik semasa transisi.
- Drag kanan (t 28+) simetri; juga t 30–32.

## Bagaimana "skew" berubah
- Laju 0 → rata sempurna, tiada herotan (f_001, f_098).
- Mula: **tepi berlawanan arah gerak tertinggal** — gerak ke kiri: tepi kanan cekung masuk ~60–90 px (10–14 % lebar), bucu kanan bawah terjurai keluar.
- Puncak (f_015, f_049): lebar tampak mengecut ke ~75–80 %, 1–2 lipatan pepenjuru gelap, bucu kanan atas melipat.
- Kad sisi ikut herot lebih kecil dan lewat; kad yang paling jauh perjalanannya paling kusut (f_006, f_071).
- Arah terbalik = herotan cermin (f_086). Pengenduran bermula di tepi hadapan, tepi ekor terakhir.
- Hover perlahan: riak kecil ±8 px dekat kursor (f_011–f_013, f_017–f_021).
