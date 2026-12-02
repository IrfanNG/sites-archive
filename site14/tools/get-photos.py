"""Muat turun 50 foto (Wikimedia Commons, lesen bebas), krop 3:4 900x1200 -> site14/media + foto.js + kredit + md5
python3 -I site14/tools/get-photos.py   (cache mentah /tmp/s14/full)"""
import json, subprocess, urllib.parse, hashlib, io, re, html, time
from pathlib import Path
from PIL import Image
root = Path(__file__).resolve().parents[1]; media = root / 'media'; proj = root.parent
UA = 'site-clone-builder/1.0 (offline mock)'; cache = Path('/tmp/s14/full'); cache.mkdir(parents=True, exist_ok=True)
cal = json.loads(Path('/tmp/s14/prev/calon.json').read_text()) if not (root / 'notes/pilihan.json').exists() else None
# (nama, kategori, lokasi·tahun, kunci, [(indeks calon, fokus x, alt)...])
SEL = [
 ('Langkawi', 'Pantai', 'Langkawi, Kedah · 2026', 'langkawi', [(5,.45,'Sawah padi masak di Langkawi'),(0,.3,'Kereta kabel di atas hutan Langkawi'),(6,.5,'Air terjun di atas batu granit, Langkawi'),(14,.55,'Jambatan langit Langkawi dalam kabus'),(12,.5,'Trek kereta kabel curam di Langkawi')]),
 ('Cameron', 'Bukit', 'Tanah Tinggi, Pahang · 2026', 'cameron', [(1,.5,'Denai di ladang teh Cameron Highlands'),(16,.5,'Lembah teh di bawah awan'),(22,.7,'Pucuk teh dari dekat'),(31,.5,'Hutan berlumut Cameron Highlands'),(15,.45,'Barisan pokok teh yang dipangkas')]),
 ('Melaka', 'Bandar', 'Bandar Hilir, Melaka · 2025', 'melaka', [(13,.62,'Dinding merah bangunan lama Melaka'),(0,.72,'Pantulan rumah lama di Sungai Melaka'),(27,.5,'Corak kubah masjid dilihat dari bawah'),(14,.5,'Menara jam merah waktu malam'),(25,.5,'Gerbang Masjid Selat Melaka')]),
 ('Semporna', 'Pantai', 'Semporna, Sabah · 2026', 'semporna', [(11,.5,'Terumbu dan laguna biru Bohey Dulang dari atas'),(9,.42,'Rumah atas air di laut Semporna'),(26,.52,'Jerung di celah kawanan ikan'),(15,.3,'Rumah tiang berlampu waktu malam'),(23,.45,'Penyu di terumbu karang')]),
 ('Mulu', 'Rimba', 'Gunung Mulu, Sarawak · 2025', 'mulu', [(16,.5,'Puncak batu kapur tajam Gunung Mulu'),(12,.5,'Jambatan gantung di hutan Mulu'),(5,.5,'Titian kayu dalam hutan hujan Mulu'),(23,.5,'Periuk kera merah di Mulu'),(13,.6,'Hutan dan banjaran Mulu di bawah awan')]),
 ('Putrajaya', 'Bandar', 'Persiaran Tasik · 2026', 'putrajaya', [(14,.5,'Kubah merah jambu dibingkai gerbang'),(23,.5,'Kabel jambatan waktu senja di Putrajaya'),(27,.5,'Gerbang tinggi dan kolam masjid besi'),(19,.45,'Jambatan gerbang di Tasik Putrajaya'),(8,.5,'Masjid dan pantulan di tasik')]),
 ('Perhentian', 'Pantai', 'Besut, Terengganu · 2025', 'perhentian', [(15,.55,'Air biru jernih dan batu di Perhentian Kecil'),(35,.62,'Jeti kayu di Pulau Perhentian'),(17,.6,'Bot waktu matahari terbit di Perhentian'),(13,.5,'Lagun dibingkai dahan pokok'),(3,.5,'Jeti dan pokok kelapa di Perhentian Besar')]),
 ('Kinabalu', 'Bukit', 'Ranau, Sabah · 2026', 'kinabalu', [(21,.6,'Puncak Kinabalu disinari matahari pagi'),(31,.5,'Gunung Kinabalu dari bukit Ranau'),(5,.55,'Puncak runcing di atas lautan awan'),(19,.45,'Puncak Kinabalu waktu fajar ungu'),(17,.95,'Pendaki kecil di lereng granit Kinabalu')]),
 ('Georgetown', 'Bandar', 'George Town, Pulau Pinang · 2026', 'georgetown', [(37,.5,'Kaki lima biru rumah agam George Town'),(33,.6,'Pintu kayu dan dinding biru'),(31,.5,'Barisan tanglung merah'),(36,.5,'Beca lama di depan dinding biru'),(21,.45,'Sampan biru di jeti lama')]),
 ('Tioman', 'Pantai', 'Pulau Tioman, Pahang · 2025', 'tioman', [(8,.5,'Puncak kembar Pulau Tioman'),(1,.62,'Bayang pokok kelapa di atas pasir'),(3,.6,'Batu besar di pantai Tioman'),(4,.4,'Laut jernih Pulau Tioman'),(9,.5,'Rumah tamu kayu di Tioman')]),
]
pj = root / 'notes/pilihan.json'
if cal: pj.write_text(json.dumps({s[3]: [cal[s[3]][p[0]]['title'] for p in s[4]] for s in SEL}, indent=1, ensure_ascii=False))
TIT = json.loads(pj.read_text())
def api(params):
    url = 'https://commons.wikimedia.org/w/api.php?' + urllib.parse.urlencode(params)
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
            except Exception: print('  gagal %d bait, tunggu' % len(b), url[-60:], flush=True); time.sleep(15)
    raise RuntimeError(urls[0])
clean = lambda s: re.sub(r'\s+', ' ', html.unescape(re.sub('<[^>]+>', '', s))).strip()
old = {hashlib.md5(f.read_bytes()).hexdigest(): str(f) for n in range(2, 14) for f in (proj / f'site{n}').rglob('*') if f.suffix.lower() in ('.jpg', '.jpeg', '.png', '.webp')}
oldt = ' '.join(f.read_text(errors='ignore') for n in range(2, 14) for f in (proj / f'site{n}').glob('**/kredit*.txt')) 
out, cred, seen, raws, low = [], [], {}, {}, []
for nama, kat, lok, key, ph in SEL:
    tt = TIT[key]; info = {}
    for wd in (1920, 1280):
        d = api(dict(action='query', format='json', titles='|'.join(tt), prop='imageinfo', iiprop='url|size|extmetadata', iiurlwidth=wd))
        for p in d['query']['pages'].values(): info.setdefault(p['title'], {})[wd] = p['imageinfo'][0]
    fs = []
    for n, (t, (_, fx, alt)) in enumerate(zip(tt, ph), 1):
        ii = info[t][1920]; name = f'{key}-{n}.jpg'; c = cache / name
        if not c.exists():
            c.write_bytes(fetch([ii['thumburl']] + [info[t][1280]['thumburl']])); time.sleep(3)
        raw = hashlib.md5(c.read_bytes()).hexdigest(); assert raw not in raws, (name, raws[raw]); raws[raw] = name
        im = Image.open(c).convert('RGB'); w, h = im.size
        if w / h > .75: cw, chh = round(h * .75), h; x = min(max(round(w * fx - cw / 2), 0), w - cw); y = 0
        else: cw, chh = w, round(w / .75); x = 0; y = (h - chh) // 2
        if min(cw / 900, chh / 1200) < .8: low.append((name, cw, chh))
        im = im.crop((x, y, x + cw, y + chh)).resize((900, 1200), Image.LANCZOS) if cw >= 900 else im.crop((x, y, x + cw, y + chh))
        p = media / name; im.save(p, quality=84, optimize=True, progressive=True)
        md5 = hashlib.md5(p.read_bytes()).hexdigest(); assert md5 not in seen and md5 not in old, name; seen[md5] = name
        if t[5:] in oldt: print('  !! dipakai dalam site lama:', t)
        m = ii['extmetadata']; lic = m.get('LicenseShortName', {}).get('value', '?'); art = clean(m.get('Artist', {}).get('value', '')) or 'tidak dinyatakan'
        fs.append(dict(src='media/' + name, alt=alt, kredit=art[:80], lesen=lic, commons=ii['descriptionurl']))
        cred.append(f'{name}  {t[5:]} — {art}, {lic}\n    {ii["descriptionurl"]}'); print(name, im.size, lic, flush=True)
    out.append(dict(nama=nama, kat=kat, lokasi=lok, foto=fs))
(media / 'foto.js').write_text('window.KOLEKSI = ' + json.dumps(out, indent=1, ensure_ascii=False) + ';\n')
(root / 'notes/kredit.txt').write_text('Selasar (jenama resort fiksyen) / kredit fotografi\nFoto sebenar dari Wikimedia Commons, dikrop 3:4 dan dikecilkan sahaja. Tahun pada label adalah label koleksi fiksyen, bukan tarikh foto.\n\n' + '\n'.join(cred) + '\n')
(root / 'notes/photos.md5').write_text(''.join(f'{m}  media/{n}\n' for m, n in seen.items()))
print(len(seen), 'md5 unik;', len(raws), 'mentah unik; resolusi rendah:', low)
