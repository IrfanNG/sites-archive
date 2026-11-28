Sela Pagi — indeks visual dan kajian katalog Kebun Sela (demo rekaan).

Hidangkan folder ini sebagai laman statik pada /jln2/. Semua aset dirujuk secara relatif; tiada permintaan aset luar. Port 8124 tidak dikonfigurasi oleh projek ini.

Paparan biasa memainkan demonstrasi 16s. Klik nombor atau guna kekunci anak panah untuk ambil alih indeks; klik Kebun Sela untuk buka projek. Skrol / leret pada projek untuk semak papan reka bentuk. Balik atau Escape menutupnya. Bakul, harga dan kawalan kecil pada papan ialah sebahagian daripada mockup, bukan kedai sebenar. Dengan prefers-reduced-motion, demonstrasi tidak dimainkan secara automatik.

?capture mematikan jam langsung. await window.seek(t) menerima saat 0–16, termasuk pencarian ke belakang; ia menunggu foto, fon dan dua frame paparan. Dari root projek:
  node site8/tools/render.cjs check http://127.0.0.1:18738/jln2/
  node site8/tools/render.cjs record http://127.0.0.1:18738/jln2/
Memerlukan Chromium headless (CHROME boleh ditetapkan), playwright-core dan ffmpeg/ffprobe. Eksport menggunakan screenshot setiap frame, bukan recordVideo. Tiada audio.

Bukti: notes/ukuran.md (32 sampel sebelum kod); verify/ (screenshot dua lebar); media/katalog.json, notes/photos.md5 dan notes/kredit.txt (foto dan sumber); rec/site8-60.mp4 (master).
