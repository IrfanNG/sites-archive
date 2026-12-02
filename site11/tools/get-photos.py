"""Muat turun 7 foto (Wikimedia Commons, lesen bebas) -> site11/media/*.jpg + media/foto.json + notes/kredit.txt + notes/photos.md5
python3 -I site11/tools/get-photos.py   (cache mentah di /tmp/s11/full, berasingan dari skrip)"""
import json, subprocess, urllib.parse, hashlib, io, re, html, time
from pathlib import Path
from PIL import Image
root = Path(__file__).resolve().parents[1]; media = root / 'media'; media.mkdir(exist_ok=True)
UA = 'site-clone-builder/1.0 (offline mock)'
cache = Path('/tmp/s11/full'); cache.mkdir(parents=True, exist_ok=True)
PICK = [  # (fail keluaran, tajuk Commons, alt BM)
 ('cendawan-siang.jpg', 'File:Orange Nessino table lamp by Artemide 02.jpg', 'Lampu meja cendawan oren berkilat, dipadam, atas meja kayu'),
 ('cendawan-malam.jpg', 'File:Orange Nessino table lamp by Artemide 04.jpg', 'Lampu meja cendawan oren yang sama, menyala dalam bilik gelap'),
 ('titis-siang.jpg', 'File:Lamp at Lielahti Manor.jpg', 'Candelier titisan kaca putih tergantung di ruang tangga, dipadam'),
 ('titis-malam.jpg', 'File:Lamp at Lielahti Manor switched on.jpg', 'Candelier titisan kaca yang sama, menyala'),
 ('labu-siang.jpg', 'File:2026.06.05 USSR Milk Glass Table Lamp 02.jpg', 'Lampu meja kaca susu berbentuk labu dengan corak bunga kecil, dipadam'),
 ('labu-malam.jpg', 'File:2026.06.05 USSR Milk Glass Table Lamp 01.jpg', 'Lampu meja kaca susu yang sama, menyala'),
 ('pelita-siang.jpg', 'File:2024.06.10 Antique Kerosene Cobalt Lamp.jpg', 'Pelita minyak tanah antik kaca biru kobalt'),
]
def api(params):
    url = 'https://commons.wikimedia.org/w/api.php?' + urllib.parse.urlencode(params)
    for a in range(6):
        b = subprocess.check_output(['curl', '-s', '--max-time', '30', '-A', UA, url])
        try: return json.loads(b)
        except ValueError: time.sleep(4 + 5 * a)
def fetch(url):
    for a in range(3):  # 429 → cuba semula pendek, kemudian gagal dengan jelas (jangan tergantung)
        b = subprocess.check_output(['curl', '-sL', '--max-time', '90', '-A', UA, url])
        try: Image.open(io.BytesIO(b)).verify(); return b
        except Exception: print('  gagal (%d bait), tunggu 30 s' % len(b), flush=True); time.sleep(30)
    raise RuntimeError(url)
def clean(s): return re.sub(r'\s+', ' ', html.unescape(re.sub('<[^>]+>', '', s))).strip()
d = api(dict(action='query', format='json', titles='|'.join(p[1] for p in PICK), prop='imageinfo', iiprop='url|size|extmetadata', iiurlwidth=1920))  # 1920 = saiz thumb standard; 2000 kena 429
info = {p['title']: p['imageinfo'][0] for p in d['query']['pages'].values()}
out, credit, seen = [], [], set()
for name, title, alt in PICK:
    ii = info[title]; m = ii.get('extmetadata', {})
    c = cache / name
    # guna thumburl rasmi dari API (hos thumb.wikimedia.org); URL thumb binaan sendiri kena 429
    src = ii['url'] if ii['width'] <= 1920 else ii['thumburl']
    if not c.exists(): c.write_bytes(fetch(src)); print('  ok', name, flush=True); time.sleep(8)
    im = Image.open(c).convert('RGB')
    im.thumbnail((1920, 1920), Image.LANCZOS)
    p = media / name
    im.save(p, quality=84, optimize=True, progressive=True)
    md5 = hashlib.md5(p.read_bytes()).hexdigest(); assert md5 not in seen, p; seen.add(md5)
    lic = m.get('LicenseShortName', {}).get('value', '')
    out.append(dict(src='media/' + name, w=im.width, h=im.height, alt=alt, md5=md5, commons=ii['descriptionurl'], license=lic))
    credit.append('%s  %s — %s, %s\n    %s' % (name, title[5:], clean(m.get('Artist', {}).get('value', '')) or 'tidak dinyatakan', lic, ii['descriptionurl']))
    print(name, im.size, md5, lic)
(media / 'foto.json').write_text(json.dumps(out, indent=1, ensure_ascii=False))
(root / 'notes' / 'kredit.txt').write_text('seri. (jenama rekaan) / kredit fotografi\n\nSemua foto produk ialah foto sebenar dari Wikimedia Commons di bawah lesen bebas yang dinyatakan; dikecilkan ke lebar maksimum 1920px, tiada suntingan lain.\nNama "seri." dan nama produk adalah rekaan; foto tidak mewakili produk, kerja atau pengesahan oleh jurufoto asal atau pengeluar lampu.\n\n' + '\n'.join(credit) + '\n')
(root / 'notes' / 'photos.md5').write_text(''.join('%s  %s\n' % (o['md5'], o['src']) for o in out))
print(len(seen), 'berbeza')
