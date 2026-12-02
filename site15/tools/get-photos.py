"""19 foto sebenar (Wikimedia Commons, lesen bebas), krop + kecil sahaja -> media/, foto.js, notes/kredit.txt, notes/photos.md5
python3 -I site15/tools/get-photos.py   (cache mentah /tmp/s15/full)"""
import json, subprocess, urllib.parse, hashlib, io, re, html, time
from pathlib import Path
from PIL import Image
root = Path(__file__).resolve().parents[1]; proj = root.parent; media = root / 'media'
UA = 'site-clone-builder/1.0 (offline mock)'; cache = Path('/tmp/s15/full'); cache.mkdir(parents=True, exist_ok=True)
G, D, S, K = (420, 532), (1000, 702), (720, 440), (900, 628)
# (fail, tajuk Commons, saiz, fokus x, fokus y, zum, alt BM)
SEL = [
 ('gelang-1', 'Jambatan Muar Kedua.jpg', G, .5, .5, 1, 'Dek jambatan kabel dengan satu menara'),
 ('gelang-2', 'CSIRO ScienceImage 2964 Liapotah Hydroelectric Power Station turbines.jpg', G, .5, .5, 1, 'Barisan penjana di dewan turbin hidro'),
 ('gelang-3', 'A renewable GTMO 141121-Z-CZ735-013.jpg', G, .5, .6, 1, 'Barisan panel solar'),
 ('gelang-4', 'Anchor tower of overhead powerline.jpg', G, .47, .4, 1, 'Menara talian penghantaran waktu senja'),
 ('gelang-5', 'Brickfields 1.jpg', G, .52, .5, 1, 'Landasan rel bandar di Brickfields, Kuala Lumpur'),
 ('gelang-6', 'Tallulah Water Plant clarifier 04.jpg', G, .5, .5, 1, 'Tangki penjernih loji rawatan air'),
 ('gelang-7', 'Penang Port day.jpg', G, .3, .6, 1.25, 'Kren kontena di pelabuhan Pulau Pinang'),
 ('gelang-8', 'Karak Highway 3.jpg', G, .45, .5, 1, 'Lebuh raya merentas banjaran hutan'),
 ('diff-1', 'Pan-Borneo Highway near Sebangkoi Park.jpg', D, .5, .55, 1, 'Jalan tanah dengan penghadang di tapak pembinaan lebuh raya'),
 ('diff-2', 'District-Kunak Sabah Maintenance-work-at-Sungai-Tingkayu-Bridge-01.jpg', D, .5, .5, 1, 'Kerja penyelenggaraan jambatan sungai di Sabah'),
 ('siapa-1', 'FEMA - 42292 - FEMA Public Assistance Officers with County Officials at Dam.jpg', S, .55, .4, 1.15, 'Pegawai awam dan jurutera meneliti pelan di empangan'),
 ('siapa-2', 'Solar installation technician on rooftop (5392894792).jpg', S, .42, .3, 1, 'Juruteknik bertopi keselamatan memasang panel solar'),
 ('siapa-3', 'Gray-haired man portrait (Unsplash).jpg', S, .55, .6, 1.2, 'Potret profesional lelaki berkaca mata'),
 ('siapa-4', 'School playground (2319800101).jpg', S, .55, .52, 1, 'Murid sekolah di laman sekolah kampung'),
 ('kipas-1', 'Vitoria - Olarizu - Estación de transformadores 01.jpg', K, .6, .5, 1.1, 'Pencawang elektrik dan menara penghantaran'),
 ('kipas-2', 'Karak Highway (240805).jpg', K, .4, .7, 1.1, 'Lebuh raya dilihat dari jejantas'),
 ('kipas-3', 'Penang Bridge cable-stayed towers and white TNB power pylons close-up (261108).jpg', K, .55, .6, 1.2, 'Menara kabel jambatan merentas selat'),
 ('kipas-4', 'Port of Penang, Seberang Perai 2024.jpg', K, .7, .6, 1, 'Pelabuhan kontena dari udara, Seberang Perai'),
 ('kipas-5', 'Putrajaya Seri Wawasan Bridge.jpg', K, .55, .55, 1, 'Jambatan kabel di tepi tasik Putrajaya'),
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
old = {hashlib.md5(f.read_bytes()).hexdigest(): str(f) for n in range(2, 15) for f in (proj / f'site{n}').glob('media/**/*') if f.suffix.lower() in ('.jpg', '.jpeg', '.png', '.webp')}
oldt = ' '.join(f.read_text(errors='ignore') for n in range(2, 15) for f in (proj / f'site{n}').glob('**/kredit*.txt'))
info = {}
for wd in (1920, 1280):
    d = api(dict(action='query', format='json', titles='|'.join('File:' + s[1] for s in SEL), prop='imageinfo', iiprop='url|size|extmetadata', iiurlwidth=wd))
    for p in d['query']['pages'].values(): info.setdefault(p['title'], {})[wd] = p['imageinfo'][0]
out, cred, seen, raws, low = [], [], {}, {}, []
for name, t, (W, H), fx, fy, z, alt in SEL:
    ii = info['File:' + t]; c = cache / (name + '.jpg')
    if not c.exists(): c.write_bytes(fetch([ii[1920]['thumburl'], ii[1280]['thumburl']][::-1 if ii[1920]['width'] <= 1920 else 1])); time.sleep(2.5)
    raw = hashlib.md5(c.read_bytes()).hexdigest(); assert raw not in raws, name; raws[raw] = name
    im = Image.open(c).convert('RGB'); w, h = im.size; s = min(w / W, h / H) / z; cw, ch = round(W * s), round(H * s)
    x = min(max(round(w * fx - cw / 2), 0), w - cw); y = min(max(round(h * fy - ch / 2), 0), h - ch)
    if s < 1: low.append((name, round(s, 2)))
    im = im.crop((x, y, x + cw, y + ch)).resize((W, H), Image.LANCZOS); p = media / (name + '.jpg'); im.save(p, quality=86, optimize=True, progressive=True)
    m5 = hashlib.md5(p.read_bytes()).hexdigest(); assert m5 not in seen and m5 not in old, name; seen[m5] = p.name
    if t in oldt: print('  !! sumber pernah dipakai site lama:', t)
    m = ii[1920]['extmetadata']; lic = m.get('LicenseShortName', {}).get('value', '?'); art = clean(m.get('Artist', {}).get('value', '')) or 'tidak dinyatakan'
    out.append(dict(file=p.name, alt=alt)); cred.append(f"{p.name}  {t} / {art} / {lic}\n    {ii[1920]['descriptionurl']}"); print(name, (w, h), lic, flush=True)
(media / 'foto.js').write_text('const FOTO = ' + json.dumps(out, ensure_ascii=False, indent=1) + ';\n')
(root / 'notes/kredit.txt').write_text('Nusalaras Berhad (syarikat fiksyen) / kredit foto\nFoto sebenar dari Wikimedia Commons, dikrop dan dikecilkan sahaja. Foto hanya ilustrasi: aset dan orang dalam foto tiada kaitan dengan syarikat fiksyen ini.\n\n' + '\n'.join(cred) + '\n')
(root / 'notes/photos.md5').write_text(''.join(f'{m}  media/{n}\n' for m, n in seen.items()))
print(len(seen), 'md5 unik /', len(raws), 'mentah unik; besarkan:', low)
