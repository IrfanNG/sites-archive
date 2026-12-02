# site12 — nota rujukan (ref-vhs)

Sumber: `assets/ref-vhs/reference.mp4` 1018×720, ~54fps, 3.79 s + 38 bingkai 10fps (`f_k` = t (k−1)·0.1 s, 1000×707).
Semua ukuran di bawah dalam piksel bingkai 1000×707. Tapak skala ikut viewport (nisbah sahaja yang penting).

## Unit yang diklon (satu skrin, tiada skrol)
1. Bingkai TV CRT: skrin bucu bulat dalam bezel hitam, vignet, garis imbas halus.
2. Kepala: HOME · kod masa VHS · logo (jalur pelangi + wordmark, "YEAR 2025") · PROFILE · NEWS WATCH · CONTACT.
3. Karusel 7 kotak VHS (lengkung skrin + 3D), roda/seret/kekunci memusing; tengah terang, sisi berkabus kelabu.
4. Kaset hitam terjongol dari atas kotak tengah bila karusel berhenti.
5. Kapsyen projek (nama · deskripsi 2–3 baris · kategori) yang ketinggalan di belakang karusel dan bertukar dengan animasi keluar/masuk baris demi baris.
6. Kaki: jam tempatan + zon · B&W [OFF] (togol) · kategori · SOURCE: <peranti> · EMAIL.
7. Kursor tangan + label "[PLAY TAPE]".
TIADA halaman projek, menu, skrol, atau intro — rujukan tak tunjuk.

## Bingkai CRT
- Luar: hitam #000. Skrin: x 33–967, y 22–686 (934×664), bucu ~45, tepi skrin ada bibir cerah #3a3a3a → bayang dalam tebal.
- Latar skrin ~#1d1d1d, tengah-atas sedikit cerah; jalur menegak samar (pantulan langsir) kanan-atas x 600–850, y 40–250.
- Vignet kuat di tepi skrin (tepi ~60% lebih gelap). Kandungan di bucu (kotak ke-4) hilang dalam vignet.

## Kepala / kaki (fon mono ~9.5px huruf besar, jarak huruf ~0.04em, #b9b9b9)
- Baris kepala y=79 (54 dari atas skrin). Lajur x: 77 (HOME) · 200 (kod masa 00:01:00) · tengah (logo) · 737 (PROFILE) · 802 · 884–923 (CONTACT, sejajar kanan).
- Logo: x 465–535, y 64–84. 6 jalur condong (hijau→kuning→oren→merah→ungu→biru) di kiri, wordmark tebal "Arc" putih ~22px,
  garis 1px di bawah y 85 merentas logo, "YEAR" kiri + "2025" kanan, 6px, y 92.
- Kaki y=638 (48 dari bawah skrin): x 77 "16:07 SAST" · 200 "B&W [OFF]" · tengah kategori (#8a8a8a) · 737 "SOURCE: MACBOOK 14"" · kanan 923 "EMAIL".
- Kapsyen tengah: nama y 582 (#9a9a9a), deskripsi y 598/610/622 (#ececec, lebih tebal), kategori = item tengah baris kaki.
- Kod masa: 00:01:00 bertambah 1/s (f10 = :01, f20 = :02, f30 = :03).

## Kotak VHS
- Tengah (diam, f38): x 378–623 (245 lebar), y 142–517 (375 tinggi) → nisbah 0.653; tinggi = 53% tinggi viewport = 37.5% lebar.
  Pusat kotak y ≈ 330 (sedikit atas tengah skrin 354).
- Kulit: tepi putih koyak/haus 4–8px (lebih tebal di bucu), dalam hitam/warna gelap.
- Muka: logo kecil "Home Video" y 165 + garis y 178 · bingkai foto bergaris 1px x 405–600, y 190–365 · tajuk serif besar 2 baris
  (baris 1 penuh, baris 2 garis luar sahaja dalam REMY SHOOTS) · baris bawah y 480–500: lencana "VHS" kiri, tahun tengah, lambang glob kanan.
- 7 reka: merah (foto duoton), ungu (tipografi tinggi sempit), zaitun (potret dalam bingkai), biru (foto duoton + teks menegak),
  merah tipografi, hitam-putih (foto + serif besar), hitam + jalur kuning (foto kabur dalam jalur).
- Tebal kotak ~30–45px; nampak sisi dalam pada kotak sisi, dan sisi kanan bila berpusing ke kiri (condong ikut halaju).
- Kaset: badan hitam + tingkap kelabu bulat (x 468–552, y 120–140) terjongol ~25px atas kotak tengah.
  Keluar ~0.3 s selepas berhenti (f33→f35), masih kelihatan semasa mula bergerak (f2–f3), masuk semula ~0.3 s.

## Susunan karusel (d = jarak indeks dari tengah)
- x pusat: ±293 pada d=1, ~±520 pada d=2 (sliver di tepi skrin). Langkah mengecil di luar d=1.
- Putaran Z: ~14°·d (kiri lawan jam, kanan ikut jam) → susunan lengkung roda.
- Turun Y: ~+15 pada d=1, ~+60 pada d=2. Saiz sisi ~1.03× tengah.
- Sisi: lapisan kabus kelabu ~55% + kontras rendah. Tengah penuh terang. Bayang lembut di bawah setiap kotak (lengkung gelap y ~540).

## Masa (f_k → kedudukan p, indeks tengah berterusan; urutan: Remy 0, Depth 1, Makereign 2, Refresh 3, Startup 4, Rumor 5, Pollen 6)
- f1 0.0 · f2 0.2 · f3 0.55 · f4 0.85 · f5 1.2 · f6 1.75 · f7 2.0 · f8 3.1 · f9 3.5 · f10 3.9 · f11 5.0 · f12 5.7 · f13 6.5
  · f14 7.2 · f15 8.0 · f16 9.0 · f17 10.0 · f19 11.3 · f20 12.0 · f22 13.0 · f23 13.0 · f24–f31 13.3→13.95 · f32–38 14.0.
- = dua pusingan penuh (14 langkah) dalam ~3 s: pecut 0.3 s, puncak ~10 item/s, perlahan ke 13 pada f22, jeda, kemudian merayap perlahan
  13→14 (~0.8 s) dan berhenti. Kursor tidak bergerak (input roda tetikus).
- Kapsyen ketinggalan: f1–7 REMY, f8 pudar, f9 kosong, f10–13 REFRESH, f14–15 tiada, f16–20 DEPTHFIRST, f21–23 pudar,
  f24–32 POLLEN, f33 pudar, f34–38 REMYSHOOTS masuk baris demi baris. Kitaran ≈ keluar 0.15 + masuk 0.3 + tahan ~0.25 s.

## Kursor
- Tangan putih (x 557, y 490 → 55.7%, 69.3%) + label mono "[PLAY TAPE]" di kanan atas tangan, putih atas hitam.

## Rancangan kandungan (Malaysia, rekaan)
- Jenama: studio reka "Kaset" (rekaan) oleh pereka rekaan. 7 projek klien rekaan Malaysia, setiap poster guna foto sebenar Commons.
- Rakaman 8 s: 0–1.2 diam di item 0 · 1.2–3.4 pusing 13 langkah (puncak ~9 item/s) · jeda · 3.6–4.5 rayap ke 14 ·
  tahan · 6.2–6.9 satu langkah ke item 1 · tahan hingga 8.0.
