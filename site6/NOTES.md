# Nota rujukan — assets/ref-cloud (32 frame @0.5s, dibaca semua)

Ukuran di bawah diambil pada frame yang dipaparkan 1280x1021 (asal 2386x1904, faktor 1.864).

## Apa sebenarnya rujukan ini
Showreel **portfolio studio** (bukan satu kedai): senarai projek menegak + kad media 4:3 di tengah;
projek ".solutions website" = kedai streetwear dengan **awan produk**. Peralihan antara projek = **kiub 3D**
(rotateX bila tukar projek, rotateY bila masuk/keluar subhalaman) dengan blur gerakan pada nombor.

Beza dengan brief (disahkan sendiri):
- Tajuk poster merah dalam rujukan ialah **"SWEET ANDTEARZ"** (bukan "SWALLOW INTENSELY").
- **Tiada** baris "APPROVED BY JADEN" dalam 32 frame. Kapsyen kecil yang ada: nama + harga di bawah item
  bila hover ("antarctida puffer jacket / 18 970"), dan harga kecil di bawah setiap bulatan bila dizum.
- Nav kedai **bukan mono**: pil grotesk kecil — kiri "item | model" (pil hitam aktif), tengah "all" (pil kelabu),
  kanan "cart" (pil hitam) + "23" (bulatan kelabu). Label projek pun grotesk (≈13px hitam + 12px kelabu).
- Item awan duduk atas **bulatan kelabu muda (~#F0F0F0)**, disambung **garis nipis kelabu** (rangkaian/graf),
  bukan thumbnail segi empat atas putih kosong.

## Susun atur (1280 lebar)
- Latar #FAFAFA. Garis rambut daftar: tegak di x=640 (atas 0–28px, bawah), mendatar y=510 di tepi kiri/kanan (28px).
- Kad media: 469x352 (36.6vw, 4:3), pusat tepat di tengah viewport (640,511).
- Baris nombor "01 02 03 04" y=250, jarak 320px (25vw); nombor aktif di x=647 sebelah **garis merah tegak** x=640, y245–302.
- Senarai tajuk projek menegak: jarak ~177px; aktif di y=282 (hitam), lain kelabu.
- Kedai skrin penuh: butang "back"/"info" bulatan kelabu 58px (gradien radial kaca) kiri atas; logo blob hitam 30px kanan bawah;
  3 titik zum menegak di kiri (x=63, y=365/385/406).
- Awan: ~10 item/baris, baris ~95px, offset separuh (hex) + jitter, diameter bulatan 70–140px (saiz rawak).
  Zum 3 tahap: 10/baris → 5/baris → 3/baris; bila besar bulatan bercantum seperti metaball.
- Hover item (f020): item + bulatan membesar ~1.5x, jiran ditolak keluar, kapsyen tebal kecil di bawah.
- Product page (f015–f018): nama+harga 15px rata kanan di kiri model (x287–442); model potong penuh di tengah;
  **bulatan hitam "add to cart" Ø93px** (x836–929); saiz s/m/l/xl/xxl = bulatan kelabu ~18px atas **lengkok** turun ke kiri,
  saiz dipilih = hitam. Topbar: "back" pil | thumb + "info" | "cart" + kiraan.
- Poster merah: jalur merah atas (lambang + tajuk serif lebar tebal 2 baris, leading rapat),
  tengah foto bibir close-up hitam-putih kontras tinggi full-bleed, jalur bawah merah (lampu bulat).

## Masa (0.5s/frame)
0–0.5 kiub masuk (rotateX) → 0.5–2 projek 02 (model jaket hitam) statik → 2–3 kiub turun ke 03 poster merah
(imej poster bertukar bibir → teks chrome) → 3–3.5 kiub naik → 4–5.5 awan dalam kad, kandungan hanyut perlahan ke atas,
kursor zum (+) → 5.5–6 kiub ke skrin penuh → 6–7.5 skrol kedai → 7.5–9 product page → 9.5–11 awan + hover magnify
→ 11.5 kiub rotateY keluar → 12–14 awan dalam kad dizum (item makin besar, harga muncul) → 14.5 kiub → 15–16 zum maksimum.
Easing: semua peralihan ease-in-out lembut (~0.5–0.6s), tiada lompatan; hover ~0.3s.

## Apa site6 tiru
- Grid daftar (garis rambut tengah/tepi), garis merah penanda + nombor indeks, label grotesk 2 baris (hitam + kelabu).
- Kad hero 4:3 (36.6vw) dengan model jaket hitam + label UI kecil (About/Search/Details/Materials, silang +).
- Awan: bulatan kelabu + garis rangkaian + saiz rawak + offset hex; hover magnify + tolak jiran + kapsyen nama/harga;
  harga kecil muncul bila awan membesar.
- Panel produk: nama/harga rata kanan, bulatan hitam besar "Tambah ke beg", saiz atas lengkok, dipilih = hitam.
- Pil nav (pil hitam aktif / kelabu) + kiraan beg dalam bulatan kelabu; butang bulat kaca.
- Poster merah 3 jalur dengan foto bibir B/W kontras tinggi + tajuk serif lebar tebal.
