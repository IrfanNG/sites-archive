# site20 — ESOK (fintech Malaysia / klon rujukan Morrow)

Sumber rujukan: `https://x.com/peterrock_/status/2134559656282325399` (`assets/ref-morrow/reference.mp4`, 40.77 s, 1280x720, 30 fps; 82 frame `f_001..082.png` @ 2 fps + frame karusel tambahan @ 5 fps).
Jenama fiksyen Malaysia: **ESOK** (`/// ESOK`) — platform kewangan moden Malaysia (pendahuluan tunai, kad kredit, talian kredit & pengurusan wang dengan DuitNow, FPX, tarikh gaji 25hb, skor kredit CTOS/CCRIS, RM0 caj lewat).

## Warna (sampel piksel tepat dari frame rujukan)
- Hijau hutan gelap (latar utama gelap, teks gelap, kaki): `#06271f` (hero `#052b21`, kad gelap `#0d382c`, gelombang berlapis `#114b3a` / `#0c3d2f`, butang Log masuk kaki `#194338`)
- Hijau limau elektrik (aksen utama, kad, bar nav, hero halaman kedua): `#c6fe3c`
- Biru langit lembut: `#a7d6f2`
- Lavender lembut: `#c8b1ff`
- Krim pudar / off-white (latar halaman cerah): `#f4f5ed`
- Putih tulen (seksyen Ruang untuk berkembang & kad UI): `#ffffff`
- Jalur kolaj oren/gelap: `#f05a28` / `#06271f`

## Tipografi (tempatan, OFL, `fonts/`)
- Paparan & tajuk: **Plus Jakarta Sans** (600, 700, 800) dengan tracking rapat (`-0.04em`), tinggi baris padat (`0.96–1.05`).
- Badan & UI: **Inter** (400, 500, 600, 700, 800).

## Struktur lengkap (dua halaman penuh seperti dalam video)

### Bar navigasi terapung adaptif (pil bulat tetap di atas)
- Ikon bulatan kiri bertukar automatik mengikut seksyen aktif (emblem 3 jalur → kad → perisai → kilat → wang kertas → meter → tabung → carta pai).
- Tema warna pil bar navigasi bertukar lancar mengikut seksyen: putih (hero) → limau (karusel produk) → hijau gelap (lima sebab) → biru langit (foto mengembang) → hijau gelap (kos penuh) → lavender (ruang berkembang) → hijau gelap (alat kecil) → limau (orang sebenar).
- Menu: `Produk ▾` (menu lungsur interaktif), `Cara ia berfungsi` (tukar ke halaman penuh kedua dengan garis bawah aktif), `Yuran`, `Syarikat ▾` (menu lungsur), logo tengah `/// ESOK`, butang `Log masuk` & `Daftar` (modal interaktif).

### Halaman 1: Utama
1. **Hero gelap** (`#052b21`): potret wanita Malaysia tersenyum melihat telefon di kiri (adun halus ke hijau gelap di kanan), tajuk besar "Sambut hari esok", subteks, butang pil limau `Mula sekarang`, dan 3 lapisan gelombang bertingkat di dasar hero dengan paralaks skrol.
2. **Karusel Produk ("Wang untuk hari ini. / Kredit untuk esok.")**: 3 slaid interaktif dengan kad jiran kabur di kiri/kanan, anak panah `←` / `→`, dan indikator titik boleh klik (`Kad Kredit`, `Pendahuluan Tunai`, `Talian Kredit` dengan pratonton UI kad & telefon).
3. **Grid Bento 5 Kad ("Lima sebab untuk tidur lebih lena")**: baris 1 asimetri `1.85fr : 1fr` (limau + hijau gelap), baris 2 tiga lajur sama rata (biru langit + limau + lavender), ilustrasi halftone 3D duoton.
4. **Arka Cerita 3 Bahagian** (indikator 3 titik di bawah):
   - **Bahagian 1 — Foto Mengembang Gelombang ("Anda yang sama. [foto beralun] Hari yang baharu.")**: skrol sticky yang mengembangkan potret keluarga Malaysia daripada bentuk reben gelombang kecil kepada penuh skrin, mendedahkan "Bangun dengan lebih pilihan", "Sedia sebelum hari gaji", dan peralihan topeng gelombang krim ke bahagian seterusnya.
   - **Bahagian 2 — Kos Penuh Interaktif ("Kos penuh, sejak awal")**: 5 cip pil interaktif (`Anda terima RM1,000`, `Kos RM45`, `Jumlah bayar RM1,045`, `Tarikh 25 Januari`, `Caj lewat RM0`); klik/hover menukar cip limau aktif + menukar ilustrasi halftone 3D (Kalkulator ↔ Syiling + resit koyak ↔ Dompet ↔ Kalendar ↔ Perisai) beserta lencana terapung condong.
   - **Bahagian 3 — Syiling Mengorbit ("Ruang untuk berkembang")**: latar putih tulen, potret tersenyum berkaca mata hijau dikelilingi 6 syiling halftone 3D mengorbit secara lancar depan/belakang.
5. **Alat Kecil ("Alat kecil yang bekerja semasa anda tidur")**: 3 kad vertikal berwarna dengan ilustrasi halftone atas + widget aplikasi putih bertindih (`AutoSimpan — Percutian Langkawi RM2,560`, `Pemantauan skor kredit — 718 / +18 mata`, `Bajet peribadi — RM740 Selamat dibelanja`) + 2 butang gelap.
6. **Orang Sebenar ("Orang sebenar. Pagi yang tenang.")**: 4 kad statistik bento — `4.8` ★ (kira naik), `250K+` dengan teks berputar menegak ("hari gaji yang tenang" / "permulaan baharu" / "kewangan lebih jelas"), kad janji limau dengan butang jeda/main (`||`) + bar kemajuan langsung, kad `RM0` gelap dengan butang `Aplikasi iPhone` & `Aplikasi Android`, butang `Sertai Esok`.

### Halaman 2: Cara ia berfungsi (klik `Cara ia berfungsi` pada nav)
1. **Hero Limau Elektrik** (`#c6fe3c`): pil atas, tajuk besar "Alat kewangan yang bergerak bersama anda.", ilustrasi halftone pin peta kiri & papan tanda kanan, peralihan gelombang bertingkat krim di bawah.
2. **Anda lebih daripada sekadar angka**: 3 kad (`Lihat peluang anda`, `Buat keputusan tepat`, `Bina masa hadapan`).
3. **Tiga langkah. Gambaran kewangan lebih jelas.**: 3 kad bernombor `1`, `2`, `3` (`Cipta akaun anda`, `Terokai pilihan anda`, `Bergerak mengikut rentak anda`).
4. **Semuanya bermula dengan memahami pilihan anda.**: grid 2×2 4 kad produk (`Pendahuluan Tunai`, `Kad Kredit`, `Talian Kredit`, `Pengurusan Wang`).
5. **Sepanduk CTA Limau**: roket halftone besar di kiri + "Langkah kewangan anda bermula di sini." + butang `Mula bersama Esok`.

### Kaki Gelombang Bertingkat (dikongsi kedua-dua halaman)
- Pinggir atas gelombang bertingkat (`#06271f` naik dari `#f4f5ed`).
- Logo + slogan, 3 lajur pautan (`Produk`, `Pelajari`, `Syarikat`), butang `Log masuk` & `Daftar`.
- Suis togol berfungsi di bawah kiri: **Gerakan halaman dihidupkan / dimatikan** (`Page motion is on`).

## Pengesahan & Rakaman
- `node tools/render.cjs check` — menyemak ralat konsol/HTTP = 0, teks terpotong = 0, limpah mendatar = 0 pada 1440×900 dan 390×844, serta interaksi penuh (karusel, cip kos penuh, jeda janji, suis gerakan halaman, penukaran halaman Cara ia berfungsi).
- Pelayan statik tempatan: `python3 -m http.server 18770` dari folder `site20`.
