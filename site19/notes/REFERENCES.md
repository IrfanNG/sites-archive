# site19 — Rujukan (dinilai 5 Dis 2026)

Cara: setiap laman dibuka dengan Chromium headless pada 1440x900 dan 390x844 (`tools/refs.cjs`), skrol penuh,
kemudian saiz fon, warna dan kotak elemen dibaca dengan `getComputedStyle`. Untuk 3 jenama, halaman produk turut dibuka.
Tangkapan mentah ada di `/tmp/s19/ref/` (tidak disalin ke projek; hak cipta milik jenama masing-masing).

## Semua calon

| Jenama | URL | Apa yang menjadikan susun aturnya kuat | Apa yang tak sesuai untuk Malaysia |
|---|---|---|---|
| Crockett & Jones | crockettandjones.com | Kad produk 2 baris spesifikasi di bawah nama ("Dark Brown Suede / Dainite Rubber Sole"), harga + "ADD +" sebaris. Halaman produk: 4 foto 2x2 latar kelabu (sisi, tumit, atas, tapak), pilihan **lebar acuan (Fitting E)** di sebelah saiz UK, "Size Guide / Fitting Guide". Tajuk huruf skrip + huruf besar Proxima 32px. | Popup senarai mel menutup separuh skrin semasa laman dibuka. Saiz UK sahaja, harga £495–£685. Banyak bot musim sejuk / suede kasar. Tajuk skrip sukar dibaca di 390. |
| Loake | loake.com | Jalur kategori 8 jubin kecil berfoto; tajuk serif + italik ("Timeless Pieces for *Every Occasion*"); foto kerja tangan (menggilap kasut) skrin penuh. | Popup pilih negara ("we notice you are in Singapore") menghalang hero. Josefin Sans 20px pada nav terasa berat. Hadiah Krismas, but Wellington. |
| Alden (The Alden Shop) | aldenshop.com | Paling ringkas: hero kedai + grid 2x2 kategori (Loafers / Shoes / Boots / Shell Cordovan) dengan foto makro kulit gelap. Cardo serif 16px. | Terlalu nipis untuk laman jenama (halaman utama 2541px sahaja); teks putih atas foto gelap kurang kontras; tiada cerita bahan atau saiz di halaman utama. |
| Tricker's | trickers.com | Foto makro broguing di hero; pengenalan koleksi "The Classics" dengan tab nama model. | Kalendar Krismas 12 hari + kiraan masa + popup hadiah + chatbot — terlalu sesak; gaya desa Inggeris (bot, tweed). |
| **Baudoin & Lange** | baudoinlange.com | Grid foto rapat (gutter 8px) bercampur panel pasir `#F2E5DE`; Garamond 72/43/29px + Lato 11–12px huruf besar jarak 1.9px; jalur biru laut `#1E2C3D` dengan 3 dakwaan italik; kad produk latar `#F8F4F0`; halaman produk: grid saiz EU, "90% pelanggan tepat saiz kali pertama", gambar rajah kasut bernombor 1-4 ("Look closer"), bar tambah-ke-troli melekat. | Saiz EU sahaja dan tiada lebar; harga £420–£640; "duties paid in UK/EU/US" tak relevan; hampir semua loafer tanpa lapik (panas & lembap Malaysia lebih sesuai dengan lapik kulit yang menyerap peluh). |
| Velasca | velasca.com | Hero foto gaya hidup penuh + 3 kad kategori (foto 3:4, label huruf besar + "→"); jubin "Made in Italy" kotak putih di tengah foto tukang. | Banyak pakaian (blazer, seluar) mencairkan fokus kasut; warna biru teal pada pautan. |
| John Lobb | johnlobb.com | Header putih tetap 100px yang tenang; karusel kategori 3 jubin "LOAFERS / OXFORDS & DERBIES / BOOTS" dengan kaki memakai kasut — cara terbaik tunjuk kasut di kaki. Domaine Text 16px. | Harga £1,560; nada eksklusif Paris/London; foto kempen hitam putih kurang menjual di pasaran tempatan. |
| Cheaney | cheaney.co.uk | — | Laman menyekat pelayar automatik ("Are you human?"); tak dapat dinilai. |
| Carmina, Morjas | carminashoemaker.com, morjas.com | — | HTTP 403 kepada pelayar automatik. Carmina hanya dinilai melalui halaman "about last" (200+ acuan) dari carian. |
| Sanders | sanders-shoes.com | — | Tiada jawapan (sambungan gagal). |
| Zeve (Malaysia) | zeve.com.my | Jalur atas lokasi kedai ("KL · Subang · Bangi · Johor Bahru"); harga RM + "atau 3 × RM126.33 dengan Atome"; ikon bayaran tempatan (FPX, GrabPay, Touch 'n Go, Boost); "Penghantaran percuma atas RM199", "Tukar dalam 30 hari", "Semak stok di kedai"; "Tapak Flexi" sebagai label kad. | Popup RM30 menutup hero; Montserrat 11px terlalu kecil; banyak sut/pakaian. |

## 3 rujukan terpilih

### 1. Baudoin & Lange — ASAS (struktur + disiplin visual)
**Sebab:** satu-satunya laman yang menyatukan foto gaya hidup, kad produk dan cerita kraf dalam satu grid yang sama tanpa
popup yang merosakkan. Hierarki tipografi dua fon sahaja (serif besar + sans kecil huruf besar), palet 4 warna.
Diambil (ukuran sebenar dalam `NOTES.md`):
- Grid foto rapat 8px antara jubin, tanpa margin luar besar (jubin bermula x=8).
- Hero skrin penuh 837px, tajuk serif 72px di tengah bawah + 2 butang garis (Lelaki / Wanita).
- Jalur biru laut 79px dengan 3 dakwaan italik serif dipisah titik emas.
- Jubin 3 lajur 469x587 (foto potret) dengan label huruf besar putih 12px di bawah.
- Panel pasir 2/3 + 1/3 (foto besar + teks: label emas 13px huruf besar → tajuk 43px → perenggan 15.5/24.8 → 2 butang).
- Kad produk 4 lajur latar `#F8F4F0`, lencana "Terlaris" biru laut 10px, nama Lato 14px/500, harga 13px.
- Bahagian produk: tajuk 58px, ciri sebaris "TANPA LAPIK | ... | DIBUAT DI ...", grid butang saiz, butang tambah `#974E3A`,
  rajah kasut bernombor ("Lihat dekat"), angka besar serif terakota ("90%") untuk dakwaan saiz.

### 2. Crockett & Jones — cara tunjuk saiz, kulit dan kaedah jahitan
**Sebab:** paling jelas tentang pembinaan kasut dan padanan saiz untuk kasut berjahit welt.
Diambil:
- Spesifikasi 2 baris di setiap kad: kulit + tapak ("Kulit anak lembu hitam / Tapak kulit").
- Pilihan **lebar** (Standard / Lebar) bersebelahan saiz — sangat relevan untuk kaki Asia yang lebih lebar.
- Halaman produk 2x2 foto bersih latar terang + panduan saiz; pengenalan langkah kilang (Goodyear welt) sebagai cerita bernombor.

### 3. Zeve — penyesuaian pasaran Malaysia
**Sebab:** jenama Malaysia tulen; menunjukkan apa yang pembeli tempatan perlukan pada titik beli.
Diambil:
- Jalur atas lokasi kedai + penghantaran percuma (ambang RM).
- Harga RM + ansuran "3 × RM.." di bawah harga.
- Senarai jaminan di troli: hantar percuma atas RM, tukar saiz 30 hari, bayaran FPX / kad / e-dompet.

## Apa yang sengaja TIDAK diambil
- Popup (C&J, Loake, Zeve, Tricker's) — semua menutup hero; tiada popup di site19.
- Tajuk huruf skrip (C&J) dan kalendar/kiraan masa (Tricker's).
- Pakaian/aksesori lain (Velasca, Zeve) — site19 kasut kulit sahaja.
- Saiz EU sahaja (B&L) — site19 tunjuk UK + EU + panjang kaki (cm), kerana kedai Malaysia biasa guna UK.
