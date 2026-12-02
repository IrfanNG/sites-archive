"""Muat turun 12 foto (Wikimedia Commons, lesen bebas) -> site13/media/*.jpg + media/foto.json + notes/kredit.txt + notes/photos.md5
python3 -I site13/tools/get-photos.py   (cache mentah di /tmp/s13/full, berasingan dari skrip)"""
import json, subprocess, urllib.parse, hashlib, io, re, html, time
from pathlib import Path
from PIL import Image
root = Path(__file__).resolve().parents[1]; media = root / 'media'; media.mkdir(exist_ok=True)
UA = 'site-clone-builder/1.0 (offline mock)'
cache = Path('/tmp/s13/full'); cache.mkdir(parents=True, exist_ok=True)
PICK = [  # (fail keluaran, tajuk Commons, alt BM)
 ('alor.jpg', 'File:Jalan Alor - Kuala Lumpur.jpg', 'Gerai makan malam di Jalan Alor, Kuala Lumpur'),
 ('durian.jpg', 'File:Bukit Bintang at Night, Kuala Lumpur, Malaysia (10437410996).jpg', 'Gerai durian waktu malam di Bukit Bintang'),
 ('starhill.jpg', 'File:Fahrenheit 88 shopping mall night view in Bukit Bintang Kuala Lumpur.jpg 03.jpg', 'Bangunan dan lampu jalan Bukit Bintang waktu malam'),
 ('gerai.jpg', 'File:Kuala Lumpur, Malaysia, Chinese food in Bukit Bintang at night.jpg', 'Pelanggan beratur di gerai makanan malam, Bukit Bintang'),
 ('jonker.jpg', 'File:Fried oyster and carrot cake stall at Jonker Street Night Market in Melaka, Malaysia.jpg', 'Gerai goreng tiram di pasar malam Jonker, Melaka'),
 ('changkat.jpg', 'File:Night in Changkat Bukit Bintang1.jpg', 'Kaki lima Changkat Bukit Bintang yang gelap waktu malam'),
 ('heklir.jpg', 'File:59 Kuala Lumpur Chinatown night - restaurants at Jalan Hang Lekir street.jpg', 'Restoran dan papan neon di Jalan Hang Lekir waktu malam'),
 ('lebuhraya.jpg', 'File:Kuala Lumpur avenue night 02.jpg', 'Jalan kosong Kuala Lumpur waktu malam, menara berkembar di hujung'),
 ('kimberley.jpg', 'File:Hawker stalls at night on Lebuh Kimberley (Kimberley Street) in George Town, Penang - 53799515524.jpg', 'Gerai penjaja waktu malam di Lebuh Kimberley, George Town'),
 ('jelatek.jpg', 'File:Night market or pasar malam near Jelatek LRT Putra Station.jpg', 'Pasar malam berbumbung warna dekat stesen LRT Jelatek, dilihat dari atas'),
 ('bandaraya.jpg', 'File:LRT Bandaraya at night 20 Jan 2019.jpg', 'Kereta api LRT masuk ke stesen Bandaraya waktu malam'),
 ('ipoh.jpg', 'File:Ipoh Train Station At Night.jpg', 'Stesen kereta api Ipoh dan air pancut berlampu waktu malam'),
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
# fail asal <=1920 px: URL asal kena 429, jadi ambil thumb standard 1280 dari thumb.wikimedia.org
d2 = api(dict(action='query', format='json', titles='|'.join(p[1] for p in PICK), prop='imageinfo', iiprop='url', iiurlwidth=1280))
thumb1280 = {p['title']: p['imageinfo'][0]['thumburl'] for p in d2['query']['pages'].values()}
out, credit, seen = [], [], set()
for name, title, alt in PICK:
    ii = info[title]; m = ii.get('extmetadata', {})
    c = cache / name
    # guna thumburl rasmi dari API (hos thumb.wikimedia.org); URL thumb binaan sendiri kena 429
    src = thumb1280[title] if ii['width'] <= 1920 else ii['thumburl']
    if not c.exists(): c.write_bytes(fetch(src)); print('  ok', name, flush=True); time.sleep(8)
    im = Image.open(c).convert('RGB')
    im.thumbnail((1600, 1600), Image.LANCZOS)
    p = media / name
    im.save(p, quality=84, optimize=True, progressive=True)
    md5 = hashlib.md5(p.read_bytes()).hexdigest(); assert md5 not in seen, p; seen.add(md5)
    lic = m.get('LicenseShortName', {}).get('value', '')
    out.append(dict(src='media/' + name, w=im.width, h=im.height, alt=alt, md5=md5, commons=ii['descriptionurl'], license=lic))
    credit.append('%s  %s — %s, %s\n    %s' % (name, title[5:], clean(m.get('Artist', {}).get('value', '')) or 'tidak dinyatakan', lic, ii['descriptionurl']))
    print(name, im.size, md5, lic)
(media / 'foto.json').write_text(json.dumps(out, indent=1, ensure_ascii=False))
(root / 'notes' / 'kredit.txt').write_text('Lorong Neon (kolektif poster rekaan, Kuala Lumpur) / kredit fotografi\n\nSemua foto poster ialah foto sebenar dari Wikimedia Commons di bawah lesen bebas yang dinyatakan; dikecilkan ke sisi maksimum 1600px. Tipografi, blok warna rata dan petak catur poster ditindih dengan HTML/CSS pada masa paparan; fail foto tidak disunting selain dikecilkan.\nNama studio, klien dan projek adalah rekaan; foto tidak mewakili kerja atau pengesahan oleh jurufoto asal atau orang dalam foto.\n\n' + '\n'.join(credit) + '\n')
(root / 'notes' / 'photos.md5').write_text(''.join('%s  %s\n' % (o['md5'], o['src']) for o in out))
print(len(seen), 'berbeza')
