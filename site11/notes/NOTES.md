# site11 — nota rujukan (ref-lamp)

Sumber: `assets/ref-lamp/reference.mp4` 720×720, 60fps, 775 bingkai (12.92 s) + 52 bingkai 4fps (`f_k` = t (k−1)·0.25 s, 1000×1000 = video ×1.389).
Semua ukuran di bawah dalam piksel bingkai 1000×1000 (nisbah sahaja yang penting; tapak skala ikut viewport).

## Unit yang diklon (satu skrin, tiada skrol sebenar)
1. Grid 4 lampu (keadaan asal) — kepala + 4 lajur kad gerbang + label.
2. Paparan butiran satu lampu (kad kembang jadi panel penuh) + butang balik "‹ ALL LAMPS".
3. Togol terang/gelap — mod gelap menukar foto ke versi lampu MENYALA.
4. Kursor tersuai (titik 8px + cincin ~28px).
Tiada menu, footer, halaman lain, skrol. "Scroll to explore ↓" hanya label (rujukan tak skrol).

## Susun atur (bingkai 52, mod terang)
- Latar luar `#e4dbca`; panel `#f0e8d8` x 28–972, y 28–972 (944×944), bucu ~10px. Margin luar 28 (2.8%).
- Garis pembahagi 1px ~`#e6decd`: mendatar y 243 (kepala = 215 tinggi = 22.8% panel); menegak x 264 / 500 / 736 → 4 lajur sama 236.
  Garis menegak merentas seluruh panel (dari atas kepala hingga bawah), juga kelihatan di atas foto dalam paparan butiran (putih ~12% alfa).
- Logo serif: x 47, y 47–68 (~24px fon), `#251c0c`.
- Tagline sans 2 baris: x 283 (lajur 2 + 19), y 47–70, ~10px, line-height 15.
- Tajuk serif "Shapes / that *glow*": x 520 (lajur 3 + 20), baris 1 y 50–111, baris 2 y 115–184 → fon ~64px, line-height ~0.98.
  Perkataan italik berwarna merah `#d02a26` (mod terang) / oren `#f5a35a` + text-shadow glow (mod gelap).
- Butang pil "SHOP THE COLLECTION": x 519–665, y 194–223 (146×29), sempadan 1px ~`#8c8070`, teks 8px uppercase spasi huruf ~0.12em.
- Togol: pil x 894–953, y 47–76 (~59×29), sempadan 1px; tombol bulat ~22px gelap berikon matahari (kiri). Mod gelap: tombol ke kanan, ikon bulan.
- Kad gerbang: x 47–244 / 283–480 / 519–716 / 755–952 → lebar 198 (pad kiri 19, kanan 20 dalam lajur 236); y 262–899 (tinggi 638).
  Atas separuh bulatan (jejari = lebar/2 = 99), bawah segi empat. Nisbah lebar:tinggi = 0.31. Jarak garis kepala → atas gerbang 19.
  Warna latar gerbang (foto): merah jambu (219,158,151), hijau sage (153,161,129), kuning (228,192,112), lavender (173,153,196).
  Lampu duduk di sepertiga bawah gerbang (tapak ~y 825, puncak ~y 555).
- Label: nombor "01" sans 7px y 919–926; nama serif ~26px y 933–960; x = kiri gerbang.

## Hover kad (0.85–1.25 s, 4.6–5.0 s)
Gerbang naik ~10px & membesar ~2% (atas 262→252, kiri/kanan ±2), nombor label jadi merah. Ease-out ~0.4 s.

## Kembang → butiran (1.70–2.35 s = 0.65 s; 5.42–6.05 s)
- Elemen panel kembang dari rect kad ke panel penuh (28–972), bucu gerbang → bucu ~10px. Ease in-out (perlahan mula, laju tengah).
- Kandungan panel didedah oleh klip (bukan diskala): "Wiggle" & teks deskripsi berada pada kedudukan akhir dan terpotong oleh tepi klip.
- Foto dalam panel: lampu membesar dari pose kad (tinggi lampu ~270) ke pose butiran (~720, skala ~2.65×), tengah x 146→500.
- Kabur gerakan pada seluruh panel di tengah transisi (~6–8px), tepi klip lembut.
- Teks kepala: versi putih dalam panel, versi gelap di luar → "that glo|w" berpecah warna di tepi klip.
- Butang "SHOP THE COLLECTION" bertukar ke "‹ ALL LAMPS" (versi dalam panel).

## Paparan butiran (bingkai 11)
- Foto penuh panel + scrim menegak: atas ~ −20% kecerahan, tengah jelas, bawah ~ −36%.
- Teks putih: kepala sama kedudukan. "01 — Table lamp" sans 9px x 47 y 832. Nama italik serif ~95px x 47, y 850–930.
- Deskripsi 3 baris sans ~12.5px, line-height 19, x 519, y 903–950.
- "DETAILS" (8px, spasi huruf) di atas bulatan butiran: bulatan Ø115 x 838–953, y 790–905 (zum foto yang sama pada bahagian kap),
  butang anak panah putih Ø26 di bawah kanan bulatan. Hover: bulatan membesar ~4%, anak panah ↗ → →.
- "Scroll to explore ↓" 8px rata kanan x ~955, y 950.

## Kuncup ← butiran (3.63–4.15 s utama, mendap hingga ~4.4 s; 7.37–7.9 s, mendap ~8.15 s)
Songsangan kembang (~0.52 s), kabur gerakan sama. Kad mendarat dalam keadaan hover kemudian turun.

## Mod gelap (8.72–9.30 s masuk, ~0.58 s; 11.48–12.0 s keluar)
- Semua warna lerp serentak: latar luar `#040503`, panel `#100c09`, garis `#1a1713`, teks kepala krim (~#e9e0d0),
  gerbang → foto lampu menyala atas latar gelap berwarna (atas gerbang ~(26,10,5) merah, (17,12,4), (24,12,3), (27,16,22) ungu).
- Foto terang → foto menyala crossfade (bukan penapis): kap lampu bercahaya, cahaya hangat jatuh di lantai.
- Togol: tombol gelincir ke kanan, ikon bulan. "glow" oren dengan cahaya kabur.

## Garis masa rujukan (kursor)
| t (s) | peristiwa |
|---|---|
| 0–0.8 | rehat grid; kursor dari togol ke kad 2 ke kad 1 |
| 0.85–1.25 | hover kad 1 |
| 1.70–2.35 | klik kad 1 → kembang |
| 2.35–3.62 | butiran 01; kursor (148,594) → butang balik (568,210) |
| 3.63–4.15 | klik balik → kuncup |
| 4.6–5.0 | hover kad 3 (kursor ~ (620,620)) |
| 5.42–6.05 | klik kad 3 → kembang |
| 6.05–7.35 | butiran 03; kursor ke bulatan butiran (hover ~6.7–6.9) → butang balik |
| 7.37–7.9 | klik balik → kuncup |
| 8.3–8.7 | kursor ke togol (hover) |
| 8.72–9.30 | klik togol → gelap |
| 9.3–11.4 | rehat gelap; kursor merayau kad 3 → kepala → togol |
| 11.48–12.0 | klik togol → terang |
| 12.0–12.9 | rehat terang |

## Status siap (2026-11-29)
- Foto: 7 foto sebenar Commons, 1920px (sebelum ini tersangkut pada thumbnail 500px akibat 429; `get-photos.py` kini guna `thumburl` API, lebar 1920). md5 unik → `notes/photos.md5`, kredit → `notes/kredit.txt`, metadata → `media/foto.json`.
- KURANG STOK: tiada foto menyala sebenar untuk 04 Pelita. Mod gelap = foto siang yang sama dimalapkan (`brightness`), tiada cahaya dilukis. Perlu satu foto menyala sebenar untuk tutup jurang ini.
- seek idempotent: kursor guna left/top + saiz cincin (tanpa transform), `#cursor` & `.photo` lapisan sendiri (repaint separa Chrome beri selisih piksel bawah kursor).
- Telefon: panel butiran full-bleed tanpa bucu; foto potret dipaksa cover → lampu terpotong (had foto, bukan dilukis).
- Uji: `node site11/tools/render.cjs check http://127.0.0.1:18751/site11/`; rakaman: `... record ...` → `rec/site11-60.mp4`.
