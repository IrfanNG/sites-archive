"""Foto sebenar (Wikimedia Commons, lesen bebas), krop + kecil sahaja -> media/, foto.js, notes/kredit.txt, notes/photos.md5
python3 -I site18/tools/get-photos.py   (cache mentah /tmp/s18/full)"""
import json, subprocess, urllib.parse, hashlib, io, re, html, time
from pathlib import Path
from PIL import Image
root = Path(__file__).resolve().parents[1]; proj = root.parent; media = root / 'media'
UA = 'site-clone-builder/1.0 (offline mock)'; cache = Path('/tmp/s18/full'); cache.mkdir(parents=True, exist_ok=True)
# (fail, tajuk Commons, saiz, fokus x, fokus y, zum, baris 1, baris 2, alt)
SEL = [
 # produk (sarung) — satu foto = satu produk
 ('c-hitam', 'Apple iPhone 17 Silicone Case (Black) unboxing.jpg', (800, 1000), .5, .55, 1.25, 'produk', 'Sarung Matte', 'Sarung silikon hitam'),
 ('c-bayu', 'Protective phone case for OnePlus Nord.jpg', (800, 1000), .5, .5, 1.2, 'produk', 'Bayu', 'Sarung silikon biru firus'),
 ('c-kabus', 'Clear phone case.jpg', (800, 1000), .45, .45, 1.1, 'produk', 'Kabus', 'Sarung jernih kabur dipegang tangan'),
 ('c-mag1', 'IPhone 16 Pro Max in a Glossy Clear Case.jpg', (800, 1000), .5, .5, 1.15, 'magsafe', 'Kilau MagSafe', 'Telefon dalam sarung jernih MagSafe'),
 ('c-mag2', 'Back view of iPhone 16 in Pink.jpg', (800, 1000), .5, .45, 1.3, 'magsafe', 'Kilau MagSafe', 'Telefon merah jambu dalam sarung jernih MagSafe'),
 ('c-mag3', 'Back view of iPhone 16 Plus Teal.jpg', (800, 1000), .5, .45, 1.3, 'magsafe', 'Kilau MagSafe', 'Telefon hijau kebiruan dalam sarung jernih MagSafe'),
 ('c-senja', 'Smart Battery Case for iPhone XS Pink.jpg', (800, 1000), .5, .5, 1.15, 'produk', 'Senja', 'Sarung bateri merah jambu'),
 ('c-lasak', 'OtterBox Commuter Series case for Samsung Galaxy S6.jpg', (800, 1000), .5, .5, 1.1, 'produk', 'Sarung Lasak', 'Sarung lasak dua lapis'),
 ('c-tempur', 'Motorola Droid Ultra у гібридному чохлі.JPG', (800, 1000), .7, .5, 1.0, 'produk', 'Tempur', 'Sarung hibrid tahan hentakan'),
 ('c-dompet', 'Blackview A60 Smartphone Android mobile phone and folio case.jpg', (800, 1000), .3, .5, 1.0, 'produk', 'Dompet Folio', 'Sarung dompet folio hitam'),
 ('c-lipat', 'Mobile phone case.jpg', (800, 1000), .5, .5, 1.0, 'produk', 'Lipat Biru', 'Sarung lipat biru'),
 ('c-kulit', 'Smartphone case cover white.jpg', (800, 1000), .5, .5, 1.2, 'produk', 'Kulit Putih', 'Sarung kulit putih'),
 ('c-itik', 'A phone holder.jpg', (800, 1000), .45, .5, 1.1, 'produk', 'Itik Comel', 'Sarung silikon itik kuning'),
 ('c-kristal', 'IPhone XR MagSafe case.jpg', (800, 1000), .5, .5, 1.1, 'produk', 'Kristal', 'Sarung jernih MagSafe dipegang'),
 # aksesori
 ('a-jam', 'Apple Watch Ultra 2.jpg', (800, 800), .5, .5, 1.0, 'aksesori', 'Tali Jam', 'Jam pintar dengan tali fabrik'),
 ('a-pod', 'AirPods Pro (2nd generation).jpg', (400, 400), .55, .5, 1.3, 'aksesori', 'Fon Telinga', 'Fon telinga tanpa wayar dan bekasnya'),
 ('a-podcase', 'Airpods Pro in a Case.jpg', (400, 400), .5, .5, 1.1, 'aksesori', 'Sarung AirPods', 'Bekas fon telinga dalam sarung fabrik'),
 ('a-tag', 'Apple AirTag (51334123725).jpg', (400, 400), .62, .5, 1.6, 'aksesori', 'Penjejak', 'Penjejak dalam rantai kunci kulit'),
 ('a-xiaomi', 'XiaomiMi8ProBack20190714.jpg', (400, 400), .5, .45, 1.6, 'aksesori', 'Xiaomi', 'Belakang telefon Xiaomi'),
 ('a-pouch', 'Mobile phone cover.jpg', (400, 400), .5, .5, 1.1, 'aksesori', 'Pouch', 'Pouch kait telefon'),
 # gaya hidup / latar
 ('hero', 'IPhone Pro (Max).jpg', (1920, 860), .5, .45, 1.0, 'hero', '', 'Empat telefon pelbagai warna di atas meja'),
 ('gelap', 'More Painting With Light Experiments (341931642).jpg', (1920, 1200), .5, .5, 1.0, 'jalur', '', ''),
 ('ciri', 'Woman Holding Up An iPhone.jpg', (1000, 1000), .55, .5, 1.0, 'ciri', '', 'Wanita tersenyum memegang telefon'),
 ('corak', 'Shuk hacarmel mobile cases collection.jpg', (1400, 640), .5, .5, 1.0, 'ciri', '', 'Deretan sarung telefon bercorak di gerai'),
 ('kategori-sarung', 'CellPhoneCoverDisplay.jpg', (800, 640), .5, .45, 1.6, 'kategori', '', 'Rak sarung telefon berwarna'),
 ('promo', 'Wyręba, Poland (Unsplash).jpg', (1920, 1000), .5, .5, 1.0, 'promo', '', 'Lelaki berkaca mata hitam bercakap di telefon'),
 ('kedai', 'HK Sheung Wan CSL shop interior August 2017 apple 04.jpg', (1300, 1320), .5, .5, 1.0, 'info', '', 'Dalam kedai aksesori telefon'),
 ('hantar', 'Secretary Perdue and Senator Cornyn at McLane Global (20200716-OSEC-LSC-1597).jpg', (1300, 640), .5, .7, 1.0, 'info', '', 'Kotak kadbod di gudang pembungkusan'),
 ('waranti', 'TWC Hokitika Gorge • Stewart Nimmo • MRD 1.jpg', (1300, 640), .45, .4, 1.3, 'info', '', 'Dua sahabat ber-swafoto'),
 # avatar testimoni
 ('t1', 'Smiling Indonesian woman holding a smartphone.jpg', (300, 300), .5, .3, 3.0, 'avatar', 'Nurul A.', ''),
 ('t2', 'A woman holding a iPhone before food in Cheung Chau 01.jpg', (300, 300), .45, .22, 2.4, 'avatar', 'Mei Ling', ''),
 ('t3', 'Selfie at AI Agents Masterclass, Ilorin Innovation Hub, May 2026.jpg', (300, 300), .3, .72, 2.0, 'avatar', 'Daniel O.', ''),
 ('t4', 'The girl is taking selfie.jpg', (300, 300), .5, .3, 3.0, 'avatar', 'Aisyah R.', ''),
 ('t5', 'Woman taking Selfie at Elliott Bay, Seattle, 2014.jpg', (300, 300), .4, .45, 2.6, 'avatar', 'Sarah K.', ''),
 ('t6', '2018-02-05 Taking a selfie with a pony.jpg', (300, 300), .33, .42, 2.6, 'avatar', 'Farah Z.', ''),
 ('t7', 'Woman texting on a smartphone.jpg', (300, 300), .5, .3, 2.4, 'avatar', 'Priya S.', ''),
 ('t8', 'Young business woman with curly hair in uniform using smartphone at home. (51487906519).jpg', (300, 300), .55, .3, 2.2, 'avatar', 'Hana M.', ''),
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
            except Exception: print('  gagal, tunggu', url[-50:], flush=True); time.sleep(20)
    raise RuntimeError(urls[0])
clean = lambda s: re.sub(r'\s+', ' ', html.unescape(re.sub('<[^>]+>', '', s))).strip()
old = {hashlib.md5(f.read_bytes()).hexdigest(): str(f) for n in range(2, 18) for f in (proj / f'site{n}').glob('media/**/*') if f.suffix.lower() in ('.jpg', '.jpeg', '.png', '.webp')}
oldt = ' '.join(f.read_text(errors='ignore') for n in range(2, 18) for f in (proj / f'site{n}').glob('**/kredit*.txt'))
info = {}
for wd in (1920, 1280, 960):
    d = api(dict(action='query', format='json', titles='|'.join('File:' + s[1] for s in SEL), prop='imageinfo', iiprop='url|size|extmetadata', iiurlwidth=wd))
    for p in d['query']['pages'].values(): info.setdefault(p['title'], {})[wd] = p['imageinfo'][0]
out, cred, seen, raws, low = [], [], {}, {}, []
for name, t, (W, H), fx, fy, z, l1, l2, alt in SEL:
    ii = info['File:' + t]; c = cache / (name + '.jpg')
    if not c.exists(): c.write_bytes(fetch([ii[1920]['url'] if ii[1920]['width'] <= 1920 else ii[1920]['thumburl'], ii[1280]['thumburl'], ii[960]['thumburl']])); time.sleep(2.5)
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
(root / 'notes/kredit.txt').write_text('KEBAL (jenama fiksyen) / kredit foto\nFoto sebenar dari Wikimedia Commons, dikrop dan diubah saiz sahaja. Foto hanya ilustrasi: orang, jenama dan tempat dalam foto tiada kaitan dengan jenama fiksyen ini.\n\n' + '\n'.join(cred) + '\n')
(root / 'notes/photos.md5').write_text(''.join(f'{m}  media/{n}\n' for m, n in seen.items()))
print(len(seen), 'md5 unik /', len(raws), 'mentah unik; besarkan:', low)
