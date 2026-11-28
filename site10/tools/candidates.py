"""Kumpul calon foto Wikimedia Commons (lesen bebas) -> /tmp/s10/cand/NN.jpg + cand.json + contact sheet.
python3 -I site10/tools/candidates.py"""
import json, subprocess, urllib.parse, concurrent.futures, sys, time
from pathlib import Path
from PIL import Image, ImageDraw
OUT = Path('/tmp/s10/cand'); OUT.mkdir(parents=True, exist_ok=True)
UA = 'site-clone-builder/1.0 (offline gallery mock)'
Q = ['Crystal Mosque Kuala Terengganu', 'Seri Wawasan Bridge night', 'Langkawi Sky Bridge', 'Malacca Straits Mosque sunset',
     'Tuanku Mizan Zainal Abidin Mosque', 'Kota Kinabalu City Mosque reflection', 'Batu Caves stairs', 'Penang Bridge sunset',
     'Putra Mosque Putrajaya', 'Tugu Negara', 'Kek Lok Si', 'Putrajaya Seri Gemilang Bridge', 'Istana Budaya',
     'Masjid Negara Kuala Lumpur', 'Sultan Salahuddin Abdul Aziz Mosque', 'Putrajaya Millennium Monument', 'Perdana Putra']
def api(params):
    url = 'https://commons.wikimedia.org/w/api.php?' + urllib.parse.urlencode(params)
    for attempt in range(6):
        b = subprocess.check_output(['curl', '-s', '--max-time', '30', '-A', UA, url])
        try: return json.loads(b)
        except ValueError: time.sleep(3 + attempt * 4)
    raise RuntimeError('API gagal')
def search(q):
    d = api(dict(action='query', format='json', generator='search', gsrsearch=q + ' filetype:bitmap', gsrnamespace=6, gsrlimit=12,
                 prop='imageinfo', iiprop='url|size|extmetadata|sha1|mime', iiurlwidth=360))
    rows = []
    for p in (d.get('query', {}).get('pages', {}) or {}).values():
        ii = p['imageinfo'][0]; m = ii.get('extmetadata', {})
        lic = m.get('LicenseShortName', {}).get('value', '')
        if ii['mime'] != 'image/jpeg' or ii['width'] < 1600 or ii['width'] < ii['height'] * 1.2: continue
        if not any(k in lic for k in ('CC BY', 'CC0', 'Public domain', 'CC-BY')): continue
        rows.append(dict(title=p['title'], w=ii['width'], h=ii['height'], thumb=ii['thumburl'], url=ii['url'], page=ii['descriptionurl'],
                         license=lic, artist=m.get('Artist', {}).get('value', ''), sha1=ii['sha1'], q=q))
    return rows
seen = {}
for q in Q:
    for r in search(q): seen.setdefault(r['sha1'], r)
    time.sleep(0.5)
rows = list(seen.values())
for i, r in enumerate(rows): r['n'] = i
def thumb(r):
    p = OUT / ('%03d.jpg' % r['n'])
    if not p.exists(): subprocess.run(['curl', '-s', '--max-time', '30', '-A', UA, '-o', str(p), r['thumb']])
with concurrent.futures.ThreadPoolExecutor(4) as ex: list(ex.map(thumb, rows))
(OUT / 'cand.json').write_text(json.dumps(rows, indent=1))
# contact sheets, 30 per sheet
cw, ch = 240, 175
for s in range(0, len(rows), 30):
    sheet = Image.new('RGB', (6 * cw, 5 * ch), (20, 20, 20)); d = ImageDraw.Draw(sheet)
    for k, r in enumerate(rows[s:s + 30]):
        try: im = Image.open(OUT / ('%03d.jpg' % r['n'])).convert('RGB')
        except Exception: continue
        im.thumbnail((cw - 6, ch - 18)); x, y = (k % 6) * cw, (k // 6) * ch
        sheet.paste(im, (x + 3, y + 3)); d.text((x + 4, y + ch - 14), '%d %s' % (r['n'], r['q'][:26]), fill=(255, 255, 0))
    sheet.save(OUT / ('sheet%d.png' % (s // 30)))
print(len(rows), 'calon', file=sys.stderr)
