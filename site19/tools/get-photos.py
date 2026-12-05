"""14 foto sebenar (asal Unsplash, dihos Wikimedia Commons), kecil sahaja -> media/, notes/kredit.txt, notes/photos.md5
python3 -I site19/tools/get-photos.py   (cache mentah /tmp/s19/full)"""
import json, subprocess, urllib.parse, hashlib, io, re, html, time
from pathlib import Path
from PIL import Image
root = Path(__file__).resolve().parents[1]; proj = root.parent; media = root / 'media'; media.mkdir(exist_ok=True)
UA = 'site-clone-builder/1.0 (offline mock)'; cache = Path('/tmp/s19/full'); cache.mkdir(parents=True, exist_ok=True)
SEL = [
 ('hero', 'Elegant man tying shoes (Unsplash).jpg'),
 ('ikat', 'Elegant man tying shoes (Unsplash ryVaXaOJO2Q).jpg'),
 ('barisan', 'Leather shoes and boots (Unsplash).jpg'),
 ('derby', 'Brown leather boots on a wood floor (Unsplash).jpg'),
 ('oxford', 'Photostockeditor 2015 (Unsplash).jpg'),
 ('pakai', 'Business man is putting on elegant shoes (Unsplash).jpg'),
 ('jubin', "Stylish couple's footwear (Unsplash).jpg"),
 ('titi', 'Man balancing and exploring (Unsplash).jpg'),
 ('beg', 'Time to go (Unsplash).jpg'),
 ('atas', 'Man looking down at shoes (Unsplash).jpg'),
 ('seluar', 'Baggy trousers (Unsplash).jpg'),
 ('daun', 'Letchworth Garden City in fall (Unsplash).jpg'),
 ('slipon', 'Boat shoes and jeans (Unsplash).jpg'),
 ('bengkel', 'Leather trinket craftsman (Unsplash).jpg'),
]
def api(p):
    url = 'https://commons.wikimedia.org/w/api.php?' + urllib.parse.urlencode(p)
    for a in range(6):
        b = subprocess.run(['curl', '-s', '--max-time', '30', '-A', UA, url], capture_output=True).stdout
        try: return json.loads(b)
        except ValueError: time.sleep(4 + 5 * a)
    raise RuntimeError('API')
def fetch(url):
    for a in range(6):
        b = subprocess.run(['curl', '-sL', '--max-time', '90', '-A', UA, url], capture_output=True).stdout
        try: Image.open(io.BytesIO(b)).verify(); return b
        except Exception: print('  gagal, tunggu', url[-50:], flush=True); time.sleep(20 + 10 * a)
    raise RuntimeError(url)
clean = lambda s: re.sub(r'\s+', ' ', html.unescape(re.sub('<[^>]+>', '', s))).strip()
old = {hashlib.md5(f.read_bytes()).hexdigest() for n in range(2, 19) for f in (proj / f'site{n}').glob('media/**/*') if f.suffix.lower() in ('.jpg', '.jpeg', '.png', '.webp')}
d = api(dict(action='query', format='json', titles='|'.join('File:' + s[1] for s in SEL), prop='imageinfo', iiprop='url|size|extmetadata', iiurlwidth=1920))
info = {p['title']: p['imageinfo'][0] for p in d['query']['pages'].values()}
seen, raws, cred = {}, set(), []
for name, t in SEL:
    ii = info['File:' + t]; c = cache / (name + '.jpg')
    if not c.exists(): c.write_bytes(fetch(ii['thumburl'])); time.sleep(6)
    raw = hashlib.md5(c.read_bytes()).hexdigest(); assert raw not in raws, name; raws.add(raw)
    im = Image.open(c).convert('RGB'); im.thumbnail((2000, 2000), Image.LANCZOS)
    p = media / (name + '.jpg'); im.save(p, quality=84, optimize=True, progressive=True)
    m5 = hashlib.md5(p.read_bytes()).hexdigest(); assert m5 not in seen and m5 not in old, name; seen[m5] = p.name
    m = ii['extmetadata']; lic = m.get('LicenseShortName', {}).get('value', '?'); art = clean(m.get('Artist', {}).get('value', '')) or 'tidak dinyatakan'
    cred.append(f"{p.name}  {t} / {art} / {lic}\n    {ii['descriptionurl']}"); print(name, im.size, lic, flush=True)
(root / 'notes/kredit.txt').write_text('Kasut Teguh, jenama fiksyen / kredit foto\nFoto sebenar asal Unsplash (dihos Wikimedia Commons), dikecilkan sahaja. Orang dalam foto tiada kaitan dengan jenama fiksyen ini.\n\n' + '\n'.join(cred) + '\n')
(root / 'notes/photos.md5').write_text(''.join(f'{m}  media/{n}\n' for m, n in seen.items()))
print(len(seen), 'md5 unik /', len(raws), 'mentah unik')
