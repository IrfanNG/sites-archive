"""Calon foto Commons untuk site18: python3 -I site18/tools/preview.py [kunci..] -> /tmp/s18/prev/<kunci>.png + calon.json"""
import json, subprocess, urllib.parse, time, io, sys
from pathlib import Path
from PIL import Image, ImageDraw
UA = 'site-clone-builder/1.0 (offline mock)'
base = Path('/tmp/s18/prev'); base.mkdir(parents=True, exist_ok=True)
Q = json.loads(Path(sys.argv[1]).read_text())
only = sys.argv[2:]
def api(params):
    url = 'https://commons.wikimedia.org/w/api.php?' + urllib.parse.urlencode(params)
    for a in range(6):
        b = subprocess.run(['curl', '-s', '--max-time', '30', '-A', UA, url], capture_output=True).stdout
        try: return json.loads(b)
        except ValueError: time.sleep(4 + 5 * a)
    raise RuntimeError('API gagal')
cf = base / 'calon.json'; cat = json.loads(cf.read_text()) if cf.exists() else {}
for key, qs in Q.items():
    if only and key not in only: continue
    d = base / key; d.mkdir(exist_ok=True); seen = []; cat[key] = []
    for q in qs:
        lim = 16
        if q.startswith('cat:'): q, lim = q[4:], 40
        if '|' in q: q, lim = q.split('|')[0], int(q.split('|')[1])
        if q.startswith('Category:'):
            r = api(dict(action='query', format='json', generator='categorymembers', gcmtitle=q, gcmtype='file', gcmlimit=lim, prop='imageinfo', iiprop='url|size|mime', iiurlwidth=300))
        else:
            r = api(dict(action='query', format='json', generator='search', gsrsearch=q + ' filetype:bitmap filew:>1100 fileh:>1100', gsrnamespace=6, gsrlimit=lim,
                     prop='imageinfo', iiprop='url|size|mime', iiurlwidth=300))
        pages = sorted((r.get('query', {}).get('pages', {}) or {}).values(), key=lambda p: p.get('index', 99)); n = 0
        for p in pages:
            if 'imageinfo' not in p: continue
            ii = p['imageinfo'][0]
            if p['title'] in seen or ii['mime'] != 'image/jpeg': continue
            seen.append(p['title']); n += 1
            if n > lim // 2 + 4 and not q.startswith('Category:'): break
            if min(ii['width'], ii['height']) < 1000: continue
            f = d / ('%02d.jpg' % len(cat[key]))
            for a in range(3):
                b = subprocess.run(['curl', '-sL', '--max-time', '40', '-A', UA, ii['thumburl']], capture_output=True).stdout
                try: Image.open(io.BytesIO(b)).verify(); f.write_bytes(b); break
                except Exception: time.sleep(8)
            else: continue
            cat[key].append(dict(title=p['title'], w=ii['width'], h=ii['height'])); time.sleep(.5)
        time.sleep(.5)
    print(key, len(cat[key]), flush=True); cf.write_text(json.dumps(cat, indent=1, ensure_ascii=False))
    N = len(cat[key]); cw, ch = 260, 260; cols = 8; sheet = Image.new('RGB', (cw * cols, ch * max(1, (N + cols - 1) // cols)), 'white'); dr = ImageDraw.Draw(sheet)
    for i in range(N):
        im = Image.open(d / ('%02d.jpg' % i)).convert('RGB'); im.thumbnail((cw - 6, ch - 6)); x, y = (i % cols) * cw, (i // cols) * ch
        sheet.paste(im, (x, y)); dr.rectangle((x, y, x + 30, y + 16), fill='black'); dr.text((x + 3, y + 2), str(i), fill='white')
    sheet.save(base / (key + '.png'))
