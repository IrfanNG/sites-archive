"""Muat turun 7 foto (Wikimedia Commons, lesen bebas) -> site12/media/*.jpg + media/foto.json + notes/kredit.txt + notes/photos.md5
python3 -I site12/tools/get-photos.py   (cache mentah di /tmp/s12/full, berasingan dari skrip)"""
import json, subprocess, urllib.parse, hashlib, io, re, html, time
from pathlib import Path
from PIL import Image
root = Path(__file__).resolve().parents[1]; media = root / 'media'; media.mkdir(exist_ok=True)
UA = 'site-clone-builder/1.0 (offline mock)'
cache = Path('/tmp/s12/full'); cache.mkdir(parents=True, exist_ok=True)
PICK = [  # (fail keluaran, tajuk Commons, alt BM)
 ('lorong.jpg', 'File:Kuala lumpur nightlife (49057746383).jpg', 'Penari breakdance di dataran Kuala Lumpur pada waktu malam, penonton duduk mencangkung'),
 ('monorel.jpg', 'File:KL Monorail @ Hang Tuah (3) 20230709 (53332350814).jpg', 'Landasan monorel dan jalan raya Kuala Lumpur waktu malam'),
 ('tenun.jpg', 'File:Wanita Melayu, Alor Star, Kedah Menenun Songket.png', 'Wanita Melayu menenun songket di Alor Setar, Kedah (foto hitam putih)'),
 ('lrt.jpg', 'File:Kelana Jaya Line (train interior).jpg', 'Dalam gerabak LRT laluan Kelana Jaya'),
 ('ampang.jpg', 'File:Jalan Ampang at night..jpg', 'Jejak lampu kereta di Jalan Ampang waktu malam'),
 ('tehtarik.jpg', 'File:Teh tarik man pulling tea.jpg', 'Lelaki menarik teh di kedai kopi'),
 ('bungaraya.jpg', 'File:Hibiscus rosa-sinensis at FELDA Sungai Sayong, Johor 20250401 125621.jpg', 'Bunga raya di FELDA Sungai Sayong, Johor'),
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
    # tenun.jpg: asal PNG 952px kena 429 di upload.wikimedia.org; thumb rasmi 500px (thumb.wikimedia.org) diletak manual dalam cache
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
(root / 'notes' / 'kredit.txt').write_text('Kaset (studio rekaan) / kredit fotografi\n\nSemua foto poster ialah foto sebenar dari Wikimedia Commons di bawah lesen bebas yang dinyatakan; dikecilkan ke lebar maksimum 1920px. Rawatan warna (duoton/kabur) dibuat dengan CSS pada masa paparan, fail asal tidak disunting.\nNama studio, klien dan projek adalah rekaan; foto tidak mewakili kerja atau pengesahan oleh jurufoto asal atau orang dalam foto.\n\n' + '\n'.join(credit) + '\n')
(root / 'notes' / 'photos.md5').write_text(''.join('%s  %s\n' % (o['md5'], o['src']) for o in out))
print(len(seen), 'berbeza')
