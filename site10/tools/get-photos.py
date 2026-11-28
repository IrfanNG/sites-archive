"""Muat turun 10 foto pilihan (Wikimedia Commons, lesen bebas) -> site10/media/g01..g10.jpg + media/foto.json + notes/kredit.txt + notes/photos.md5
Perlu /tmp/s10/cand/cand.json dari candidates.py.   python3 -I site10/tools/get-photos.py"""
import json, subprocess, hashlib, io, re, html, time
from pathlib import Path
from PIL import Image, ImageEnhance
root = Path(__file__).resolve().parents[1]; media = root / 'media'; media.mkdir(exist_ok=True)
UA = 'site-clone-builder/1.0 (offline gallery mock)'
cand = {r['n']: r for r in json.loads(Path('/tmp/s10/cand/cand.json').read_text())}
# (nombor calon, alt teks BM, anjakan tengah potongan menegak 0..1)
PICK = [
 (14, 'Masjid Selat Melaka ketika senja, Pulau Melaka', .5),
 (65, 'Laman Masjid Negara pada waktu biru, Kuala Lumpur', .5),
 (11, 'Jambatan Langit Langkawi melengkung di puncak Gunung Mat Cincang', .5),
 (75, 'Belon udara panas di atas Tasik Putrajaya ketika matahari terbit', .5),
 (19, 'Kubah dalaman Masjid Tuanku Mizan Zainal Abidin, Putrajaya', .5),
 (7, 'Jambatan Seri Wawasan bercahaya hijau pada waktu malam, Putrajaya', .5),
 (22, 'Masjid Tuanku Mizan Zainal Abidin terpantul di Tasik Putrajaya', .5),
 (27, 'Tangga warna-warni Batu Caves, Selangor', .5),
 (32, 'Siling kubah merah jambu Masjid Putra, Putrajaya', .5),
 (23, 'Masjid Bandaraya Kota Kinabalu dan pantulannya, Sabah', .5),
]
def fetch(url):
    for a in range(6):
        b = subprocess.check_output(['curl', '-sL', '--max-time', '90', '-A', UA, url])
        try: Image.open(io.BytesIO(b)).verify(); return b
        except Exception: time.sleep(8 + 12 * a)
    raise RuntimeError(url)
def crop32(im, cy):
    w, h = im.size; r = 1.5
    if w / h > r: nw = round(h * r); x = (w - nw) // 2; return im.crop((x, 0, x + nw, h))
    nh = round(w / r); y = int((h - nh) * cy); return im.crop((0, y, w, y + nh))
def clean(s): return re.sub(r'\s+', ' ', html.unescape(re.sub('<[^>]+>', '', s))).strip()
out, credit, seen = [], [], set()
cache = Path('/tmp/s10/full'); cache.mkdir(exist_ok=True)
for i, (n, alt, cy) in enumerate(PICK, 1):
    r = cand[n]
    tw = 1920 if r['w'] > 1920 else 1280  # thumb.wikimedia.org (fail asal kena had 429)
    src = re.sub(r'/\d+px-', '/%dpx-' % tw, r['thumb'].split('?')[0])
    c = cache / ('%03d.jpg' % n)
    if not c.exists(): c.write_bytes(fetch(src)); time.sleep(1.5)
    im = crop32(Image.open(c).convert('RGB'), cy)
    if im.width > 1500: im = im.resize((1500, 1000), Image.LANCZOS)
    # pelarasan warna ringan sahaja (foto asal): sedikit kurang tepu & kontras naik sikit supaya sepadan nada rujukan
    im = ImageEnhance.Contrast(ImageEnhance.Color(im).enhance(.9)).enhance(1.04)
    p = media / ('g%02d.jpg' % i)
    im.save(p, quality=84, optimize=True, progressive=True)
    md5 = hashlib.md5(p.read_bytes()).hexdigest(); assert md5 not in seen, p; seen.add(md5)
    out.append(dict(src='media/' + p.name, alt=alt, md5=md5, commons=r['page'], license=r['license']))
    credit.append('%s  %s — %s, %s\n    %s' % (p.name, clean(r['title'][5:]), clean(r['artist']) or 'tidak dinyatakan', r['license'], r['page']))
    print(p.name, md5, r['title'])
(media / 'foto.json').write_text(json.dumps(out, indent=1, ensure_ascii=False))
(root / 'notes' / 'kredit.txt').write_text('Arca Nusa (rekaan) / kredit fotografi\n\nSemua foto dari Wikimedia Commons di bawah lesen bebas yang dinyatakan; dipotong ke 3:2, dikecilkan ke 1500×1000, pelarasan warna ringan.\nNama "Arca Nusa" adalah rekaan; foto tidak mewakili kerja, klien atau pengesahan oleh jurufoto asal atau arkitek bangunan.\n\n' + '\n'.join(credit) + '\n')
(root / 'notes' / 'photos.md5').write_text(''.join('%s  %s\n' % (o['md5'], o['src']) for o in out))
print(len(seen), 'berbeza')
