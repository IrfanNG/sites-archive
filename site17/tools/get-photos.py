"""12 foto sebenar (Wikimedia Commons, lesen bebas), krop + kecil sahaja -> media/, foto.js, notes/kredit.txt, notes/photos.md5
python3 -I site17/tools/get-photos.py   (cache mentah /tmp/s17/full)"""
import json, subprocess, urllib.parse, hashlib, io, re, html, time
from pathlib import Path
from PIL import Image
root = Path(__file__).resolve().parents[1]; proj = root.parent; media = root / 'media'
UA = 'site-clone-builder/1.0 (offline mock)'; cache = Path('/tmp/s17/full'); cache.mkdir(parents=True, exist_ok=True)
# (fail, tajuk Commons, saiz, fokus x, fokus y, zum, baris 1, baris 2, alt)
SEL = [
 ('hero', 'Samridhhi Sondhi 2017 (Unsplash).jpg', (1920, 1200), .5, .5, 1, 'hero', '', 'Profil lelaki berkaca mata disimbah cahaya merah dan biru'),
 ('about', 'Silhouette woman standing sunset (Unsplash).jpg', (600, 552), .6, .4, 2.4, 'about', '', 'Siluet wanita menghadap langit senja'),
 ('p1', 'DSCF0816b.jpg', (1300, 866), .5, .55, 1, 'kad', '', 'Pelari dengan kesan gerak kabur'),
 ('p2', 'Folkloric Tanoura dance performed by man.jpg', (1300, 866), .5, .5, 1, 'kad', '', 'Penari berpusing dengan skirt berwarna kabur'),
 ('p3', 'Motorcycle Motion (8041517634).jpg', (1300, 866), .5, .5, 1, 'kad', '', 'Penunggang motosikal dirakam secara panning'),
 ('p4', 'Gussadi Dance 03.jpg', (1300, 866), .5, .4, 1, 'kad', '', 'Penari berkostum bulu dalam gerakan'),
 ('a1', '03 portrait motion blur experimental digital photography by Rick Doble.jpg', (1920, 1200), .5, .4, 1, 'anugerah', '', 'Potret wanita dengan rambut kabur bergerak'),
 ('a2', '02 self-portrait motion blur experimental digital photography by Rick Doble.jpg', (1920, 1200), .5, .5, 1, 'anugerah', '', 'Potret kabur dengan jalur cahaya jingga'),
 ('a3', '03 self-portrait motion blur experimental digital photography by Rick Doble.jpg', (1920, 1200), .5, .5, 1, 'anugerah', '', 'Potret lelaki berkaca mata dengan jalur lampu'),
 ('a4', 'Blurred woman with bracelet (Unsplash).jpg', (1920, 1200), .5, .45, 1, 'anugerah', '', 'Wajah wanita kabur dalam cahaya merah gelap'),
 ('banner', '01 portrait motion blur experimental digital photography by Rick Doble.jpg', (1920, 1200), .5, .5, 1, 'banner', '', 'Wanita memandu dengan cahaya kota kabur'),
 ('t1', "Always smile (Unsplash).jpg", (560, 592), 0.5, 0.25, 2.0, 'testi', '', 'Potret lelaki tersenyum berbaju putih'),
 ('t2', 'Pexels-photo-707448.jpg', (560, 592), 0.5, 0.38, 1.7, 'testi', '', 'Potret wanita'),
 ('t3', 'Man with crossed arms (Unsplash).jpg', (560, 592), 0.5, 0.3, 1.9, 'testi', '', 'Potret lelaki tersenyum'),
 ('f1', "Man's face with a flower (Unsplash).jpg", (720, 960), .5, .45, 1, 'kipas', '', 'Lelaki dengan bunga lili menutup mata'),
 ('f2', 'Mother Nature, Summer (Unsplash).jpg', (720, 960), .5, .4, 1, 'kipas', '', 'Wanita bermahkota bunga dengan latar kuning'),
 ('f3', 'Grossed Out (Unsplash).jpg', (720, 960), .5, .4, 1, 'kipas', '', 'Lelaki berlatar langit biru'),
 ('bgrock', 'Basalt 2 (48674616636).jpg', (1920, 1200), .5, .5, 1, 'tekstur', '', ''),
 ('bgstar', 'Night Sky Stars Silverthorne (Unsplash).jpg', (1920, 1200), .5, .5, 1, 'tekstur', '', ''),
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
old = {hashlib.md5(f.read_bytes()).hexdigest(): str(f) for n in range(2, 17) for f in (proj / f'site{n}').glob('media/**/*') if f.suffix.lower() in ('.jpg', '.jpeg', '.png', '.webp')}
oldt = ' '.join(f.read_text(errors='ignore') for n in range(2, 17) for f in (proj / f'site{n}').glob('**/kredit*.txt'))
info = {}
for wd in (1920, 1280):
    d = api(dict(action='query', format='json', titles='|'.join('File:' + s[1] for s in SEL), prop='imageinfo', iiprop='url|size|extmetadata', iiurlwidth=wd))
    for p in d['query']['pages'].values(): info.setdefault(p['title'], {})[wd] = p['imageinfo'][0]
out, cred, seen, raws, low = [], [], {}, {}, []
for name, t, (W, H), fx, fy, z, l1, l2, alt in SEL:
    ii = info['File:' + t]; c = cache / (name + '.jpg')
    if not c.exists(): c.write_bytes(fetch([ii[1920]['url'] if ii[1920]['width'] <= 1920 else ii[1920]['thumburl'], ii[1280]['thumburl']])); time.sleep(2.5)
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
(root / 'notes/kredit.txt').write_text('Studio Kertas, studio fiksyen / kredit foto\nFoto sebenar dari Wikimedia Commons, dikrop dan dikecilkan sahaja. Foto hanya ilustrasi: orang dan tempat dalam foto tiada kaitan dengan studio fiksyen ini.\n\n' + '\n'.join(cred) + '\n')
(root / 'notes/photos.md5').write_text(''.join(f'{m}  media/{n}\n' for m, n in seen.items()))
print(len(seen), 'md5 unik /', len(raws), 'mentah unik; besarkan:', low)
