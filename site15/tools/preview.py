"""Calon foto Commons untuk site15: python3 -I site15/tools/preview.py -> /tmp/s15/prev/<koleksi>/NN.jpg + calon.json"""
import json, subprocess, urllib.parse, time, io
from pathlib import Path
from PIL import Image
UA = 'site-clone-builder/1.0 (offline mock)'
base = Path('/tmp/s15/prev'); base.mkdir(parents=True, exist_ok=True)
Q = {
 'unsplash': ['insource:unsplash man suit office', 'insource:unsplash woman office laptop', 'insource:unsplash meeting table people', 'insource:unsplash construction worker helmet', 'insource:unsplash portrait man glasses'],
 'pro': ['Malaysia corporate portrait executive', 'Malaysian engineer', 'Malaysian businesswoman', 'Malaysian workers construction MRT', 'welder working Malaysia', 'Kuala Lumpur office worker'],
}
def api(params):
    url = 'https://commons.wikimedia.org/w/api.php?' + urllib.parse.urlencode(params)
    for a in range(6):
        b = subprocess.check_output(['curl', '-s', '--max-time', '30', '-A', UA, url])
        try: return json.loads(b)
        except ValueError: time.sleep(4 + 5 * a)
    raise RuntimeError('API gagal')
cat = {}
for key, qs in Q.items():
    d = base / key; d.mkdir(exist_ok=True); seen = []; cat[key] = []
    for q in qs:
        r = api(dict(action='query', format='json', generator='search', gsrsearch=q + ' filetype:bitmap filew:>1400 fileh:>1200', gsrnamespace=6, gsrlimit=14,
                     prop='imageinfo', iiprop='url|size|mime', iiurlwidth=330))
        pages = sorted((r.get('query', {}).get('pages', {}) or {}).values(), key=lambda p: p.get('index', 99))
        n = 0
        for p in pages:
            ii = p['imageinfo'][0]
            if p['title'] in seen or ii['mime'] != 'image/jpeg' or ii['width'] / ii['height'] > 2.1: continue
            seen.append(p['title']); n += 1
            if n > 8: break
            f = d / ('%02d.jpg' % len(cat[key]))
            for a in range(3):
                b = subprocess.run(['curl', '-sL', '--max-time', '40', '-A', UA, ii['thumburl']], capture_output=True).stdout
                try: Image.open(io.BytesIO(b)).verify(); f.write_bytes(b); break
                except Exception: time.sleep(10)
            else: continue
            cat[key].append(dict(title=p['title'], w=ii['width'], h=ii['height'])); time.sleep(.6)
        time.sleep(.5)
    print(key, len(cat[key]), flush=True)
    (base / 'calon.json').write_text(json.dumps(cat, indent=1, ensure_ascii=False))
    N = len(cat[key]); cw, ch = 300, 300; sheet = Image.new('RGB', (cw * 6, ch * ((N + 5) // 6)), 'white')
    from PIL import ImageDraw
    dr = ImageDraw.Draw(sheet)
    for i in range(N):
        im = Image.open(d / ('%02d.jpg' % i)).convert('RGB'); im.thumbnail((cw - 6, ch - 6)); x, y = (i % 6) * cw, (i // 6) * ch
        sheet.paste(im, (x, y)); dr.rectangle((x, y, x + 34, y + 18), fill='black'); dr.text((x + 4, y + 3), str(i), fill='white')
    sheet.save(base / (key + '.png'))
