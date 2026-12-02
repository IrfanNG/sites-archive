"""12 foto sebenar (Wikimedia Commons, lesen bebas), krop + kecil sahaja -> media/, foto.js, notes/kredit.txt, notes/photos.md5
python3 -I site16/tools/get-photos.py   (cache mentah /tmp/s16/full)"""
import json, subprocess, urllib.parse, hashlib, io, re, html, time
from pathlib import Path
from PIL import Image
root = Path(__file__).resolve().parents[1]; proj = root.parent; media = root / 'media'
UA = 'site-clone-builder/1.0 (offline mock)'; cache = Path('/tmp/s16/full'); cache.mkdir(parents=True, exist_ok=True)
C = (1440, 876)  # nisbah kad rujukan 713x434
# (fail, tajuk Commons, saiz, fokus x, fokus y, zum, baris 1, baris 2, alt)
SEL = [
 ('s01', 'Dülmen, Wiesmann Sports Cars, Wiesmann GT MF5 -- 2018 -- 9589.jpg', C, .5, .5, 1, 'Selekoh Panel', 'Lampu Bulat dan Kilat Perak', 'Empat lampu belakang bulat pada badan kereta perak'),
 ('s02', 'MotorcycleRacingGlove.jpg', C, .5, .45, 1, 'Selekoh Kedai', 'Sarung Tangan Buku Lima', 'Sarung tangan kulit motosikal dengan pelindung buku lima'),
 ('s03', 'Triumph Spitfire sports car cockpit.jpg', C, .5, .55, 1, 'Selekoh Kabin', 'Papan Pemuka Kayu', 'Kokpit kereta sport klasik dengan papan pemuka kayu'),
 ('s04', 'Detailed view of a motorcycle engine showing craftsmanship and design.jpg', C, .5, .5, 1, 'Selekoh Bengkel', 'Servis Enjin Dua Silinder', 'Enjin motosikal dari dekat'),
 ('s05', 'New-613-Schott Perfecto-cut-out-and-shaded.jpg', C, .5, .5, 1, 'Selekoh Kedai', 'Jaket Kulit Penunggang', 'Jaket kulit hitam dengan zip serong'),
 ('s06', 'Car headlights illuminated with raindrops on a rainy day in an urban environment.jpg', C, .5, .5, 1, 'Selekoh Panel', 'Kaca Depan Musim Tengkujuh', 'Lampu depan kereta hitam dengan titisan hujan'),
 ('s07', 'The Night Bus (Unsplash).jpg', C, .5, .5, 1, 'Selekoh Malam', 'Dedahan Panjang Empat Puluh', 'Jejak lampu merah dan putih pada waktu malam'),
 ('s08', 'Vintage car interior shows classic steering wheel and dashboard details in a garage setting.jpg', C, .5, .5, 1, 'Selekoh Kabin', 'Stereng Nipis Dua Jejari', 'Stereng dan papan pemuka kereta lama'),
 ('s09', 'Dülmen, Wiesmann Sports Cars, Wiesmann Spyder Concept -- 2018 -- 9611.jpg', C, .5, .5, 1, 'Selekoh Panel', 'Cat Biru Dua Lapis', 'Dua lampu bulat pada badan kereta biru'),
 ('s10', 'Karak Highway 4.jpg', C, .5, .55, 1, 'Selekoh Jalan', 'Terowong Karak Arah Timur', 'Mulut terowong lebuh raya Karak'),
 ('s11', 'Entry parking garage night (Unsplash).jpg', C, .5, .5, 1, 'Selekoh Malam', 'Pintu Masuk Aras Bawah', 'Pintu masuk tempat letak kereta waktu malam dengan lampu neon'),
 ('s12', '1 Utama Car Park Level 4.jpg', C, .55, .5, 1, 'Selekoh Jalan', 'Aras Empat Petaling Jaya', 'Tempat letak kereta bertingkat di Petaling Jaya'),
]
def api(p):
    url = 'https://commons.wikimedia.org/w/api.php?' + urllib.parse.urlencode(p)
    for a in range(6):
        b = subprocess.run(['curl', '-s', '--max-time', '30', '-A', UA, url], capture_output=True).stdout
        try: return json.loads(b)
        except ValueError: time.sleep(4 + 5 * a)
    raise RuntimeError('API')
def fetch(urls):
    for url in urls:
        for a in range(3):
            b = subprocess.run(['curl', '-sL', '--max-time', '90', '-A', UA, url], capture_output=True).stdout
            try: Image.open(io.BytesIO(b)).verify(); return b
            except Exception: print('  gagal, tunggu', url[-50:], flush=True); time.sleep(12)
    raise RuntimeError(urls[0])
clean = lambda s: re.sub(r'\s+', ' ', html.unescape(re.sub('<[^>]+>', '', s))).strip()
old = {hashlib.md5(f.read_bytes()).hexdigest(): str(f) for n in range(2, 16) for f in (proj / f'site{n}').glob('media/**/*') if f.suffix.lower() in ('.jpg', '.jpeg', '.png', '.webp')}
oldt = ' '.join(f.read_text(errors='ignore') for n in range(2, 16) for f in (proj / f'site{n}').glob('**/kredit*.txt'))
info = {}
for wd in (1920, 1280):
    d = api(dict(action='query', format='json', titles='|'.join('File:' + s[1] for s in SEL), prop='imageinfo', iiprop='url|size|extmetadata', iiurlwidth=wd))
    for p in d['query']['pages'].values(): info.setdefault(p['title'], {})[wd] = p['imageinfo'][0]
out, cred, seen, raws, low = [], [], {}, {}, []
for name, t, (W, H), fx, fy, z, l1, l2, alt in SEL:
    ii = info['File:' + t]; c = cache / (name + '.jpg')
    if not c.exists(): c.write_bytes(fetch([ii[1920]['thumburl'], ii[1280]['thumburl']][::-1 if ii[1920]['width'] <= 1920 else 1])); time.sleep(2.5)
    raw = hashlib.md5(c.read_bytes()).hexdigest(); assert raw not in raws, name; raws[raw] = name
    im = Image.open(c).convert('RGB'); w, h = im.size; s = min(w / W, h / H) / z; cw, ch = round(W * s), round(H * s)
    x = min(max(round(w * fx - cw / 2), 0), w - cw); y = min(max(round(h * fy - ch / 2), 0), h - ch)
    if s < 1: low.append((name, round(s, 2)))
    im = im.crop((x, y, x + cw, y + ch)).resize((W, H), Image.LANCZOS); p = media / (name + '.jpg'); im.save(p, quality=88, optimize=True, progressive=True)
    m5 = hashlib.md5(p.read_bytes()).hexdigest(); assert m5 not in seen and m5 not in old, name; seen[m5] = p.name
    if t in oldt: print('  !! sumber pernah dipakai site lama:', t)
    m = ii[1920]['extmetadata']; lic = m.get('LicenseShortName', {}).get('value', '?'); art = clean(m.get('Artist', {}).get('value', '')) or 'tidak dinyatakan'
    out.append(dict(file=p.name, a=l1, b=l2, alt=alt)); cred.append(f"{p.name}  {t} / {art} / {lic}\n    {ii[1920]['descriptionurl']}"); print(name, (w, h), lic, flush=True)
(media / 'foto.js').write_text('const FOTO = ' + json.dumps(out, ensure_ascii=False, indent=1) + ';\n')
(root / 'notes/kredit.txt').write_text('Selekoh Motor (jenama fiksyen) / kredit foto\nFoto sebenar dari Wikimedia Commons, dikrop dan dikecilkan sahaja. Foto hanya ilustrasi: barang, kenderaan dan tempat dalam foto tiada kaitan dengan jenama fiksyen ini.\n\n' + '\n'.join(cred) + '\n')
(root / 'notes/photos.md5').write_text(''.join(f'{m}  media/{n}\n' for m, n in seen.items()))
print(len(seen), 'md5 unik /', len(raws), 'mentah unik; besarkan:', low)
