"""Muat turun foto pilihan (Wikimedia Commons, lesen bebas) -> site9/media/pNN-K.jpg + media/foto.json + notes/kredit.txt.
Perlu /tmp/s9/cand/cand.json dari candidates.py.  python3 -I site9/tools/get-photos.py
Kod pilihan: nombor calon + 'P' (potong potret 3:4) atau 'L' (landskap 3:2)."""
import json, subprocess, hashlib, io, re, html, time
from pathlib import Path
from PIL import Image, ImageEnhance
root = Path(__file__).resolve().parents[1]; media = root / 'media'; media.mkdir(exist_ok=True)
UA = 'site-clone-builder/1.0 (offline portfolio mock)'
cand = json.loads(Path('/tmp/s9/cand/cand.json').read_text())
PICK = [
 ('melaka',      'Melaka',            '14P 6P 19L 26P 9P 25L 1P'),
 ('cameron',     'Cameron Highlands', '2P 24L 17L 7P 18L 28P'),
 ('kinabalu',    'Kinabalu',          '4L 13P 17L 29P 1L 36L'),
 ('kl',          'Kuala Lumpur',      '6P 0L 20P 23L 33L 2P'),
 ('penang',      'George Town',       '0P 5L 16L 13P 21L 15L'),
 ('langkawi',    'Langkawi',          '0P 2L 26L 19L 14P 22L'),
 ('terengganu',  'Terengganu',        '2P 23L 3L 34L 29L 36L'),
 ('tamannegara', 'Taman Negara',      '0P 27L 15P 13L 29P 5L'),
]
def fetch(url):
    for a in range(6):
        b = subprocess.check_output(['curl', '-sL', '--max-time', '60', '-A', UA, url])
        try: Image.open(io.BytesIO(b)).verify(); return b
        except Exception: time.sleep(10 + 15 * a)
    raise RuntimeError(url)
def crop(im, ratio):  # potong tengah ke nisbah w/h
    w, h = im.size
    if w / h > ratio: nw = round(h * ratio); x = (w - nw) // 2; return im.crop((x, 0, x + nw, h))
    nh = round(w / ratio); y = (h - nh) // 2; return im.crop((0, y, w, y + nh))
def clean(s): return re.sub(r'\s+', ' ', html.unescape(re.sub('<[^>]+>', '', s))).strip()
projects = []; credit = []; seen = set()
for pi, (key, name, codes) in enumerate(PICK, 1):
    rows = {r['n']: r for r in cand[key]}; imgs = []
    for k, code in enumerate(codes.split(), 1):
        n, kind = int(code[:-1]), code[-1]; r = rows[n]
        base = r['thumb'].split('?')[0]
        src = re.sub(r'/\d+px-', '/1920px-', base) if r['w'] > 1920 else base.rsplit('/', 1)[0].replace('thumb.wikimedia.org/wikipedia/commons/thumb/', 'upload.wikimedia.org/wikipedia/commons/')
        out = media / ('p%02d-%d.jpg' % (pi, k))
        cache = Path('/tmp/s9/full') / ('%s-%d.jpg' % (key, n)); cache.parent.mkdir(exist_ok=True)
        if not cache.exists(): cache.write_bytes(fetch(src)); time.sleep(1.5)
        im = Image.open(cache).convert('RGB')
        if kind == 'P' and im.width / im.height > 0.76: im = crop(im, 3 / 4)
        if kind == 'L' and abs(im.width / im.height - 1.5) > 0.02: im = crop(im, 3 / 2)
        im.thumbnail((1280, 1280), Image.LANCZOS)
        # gred teredam seperti rujukan: kurang tepu, sedikit gelap, kontras sedikit naik (foto asal, hanya pelarasan warna)
        im = ImageEnhance.Contrast(ImageEnhance.Brightness(ImageEnhance.Color(im).enhance(.68)).enhance(.84)).enhance(1.06)
        im.save(out, quality=82, optimize=True, progressive=True)
        md5 = hashlib.md5(out.read_bytes()).hexdigest(); assert md5 not in seen, out; seen.add(md5)
        imgs.append(dict(src='media/' + out.name, w=im.width, h=im.height, md5=md5, commons=r['page'], license=r['license']))
        credit.append('%s  %s — %s, %s\n    %s' % (out.name, clean(r['title'][5:]), clean(r['artist']) or 'tidak dinyatakan', r['license'], r['page']))
        print(out.name, im.size, md5)
    projects.append(dict(key=key, name=name, images=imgs))
(media / 'foto.json').write_text(json.dumps(projects, indent=1, ensure_ascii=False))
(root / 'notes' / 'kredit.txt').write_text('Studio Kelana (rekaan) / kredit fotografi\n\nSemua foto dari Wikimedia Commons di bawah lesen bebas yang dinyatakan; dipotong ke nisbah 3:4 atau 3:2, dikecilkan, dan diubah warna (kurang tepu, lebih gelap).\nNama studio adalah rekaan; foto tidak mewakili hubungan klien atau pengesahan oleh jurufoto asal.\n\n' + '\n'.join(credit) + '\n')
print(len(seen), 'distinct')
