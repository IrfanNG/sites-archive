"""Thumbnail + contact sheet: python3 -I site12/tools/thumbs.py out.png "File:A.jpg" "File:B.jpg" ...  (atau --cat "Category:X" | --q "carian" [had])
Muat turun ke /tmp/s12/cand (direktori data berasingan)."""
import json, subprocess, urllib.parse, sys, time, hashlib
from pathlib import Path
from PIL import Image, ImageDraw
UA = 'site-clone-builder/1.0 (offline mock)'
OUT = Path('/tmp/s12/cand'); OUT.mkdir(parents=True, exist_ok=True)
def api(params):
    url = 'https://commons.wikimedia.org/w/api.php?' + urllib.parse.urlencode(params)
    for a in range(6):
        b = subprocess.check_output(['curl', '-s', '--max-time', '30', '-A', UA, url])
        try: return json.loads(b)
        except ValueError: time.sleep(4 + 5 * a)
args = sys.argv[2:]
if args[0] == '--q':
    d = api(dict(action='query', format='json', list='search', srsearch=args[1], srnamespace=6, srlimit=int(args[2]) if len(args) > 2 else 24))
    titles = [m['title'] for m in d['query']['search']]
elif args[0] == '--cat':
    d = api(dict(action='query', format='json', list='categorymembers', cmtitle=args[1], cmtype='file', cmlimit=200))
    titles = [m['title'] for m in d['query']['categorymembers']]
else: titles = args
rows = []
for i in range(0, len(titles), 40):
    d = api(dict(action='query', format='json', titles='|'.join(titles[i:i+40]), prop='imageinfo', iiprop='url|size|extmetadata|user', iiurlwidth=420))
    for p in d['query']['pages'].values():
        if 'imageinfo' not in p: continue
        ii = p['imageinfo'][0]; m = ii.get('extmetadata', {})
        rows.append(dict(title=p['title'], w=ii['width'], h=ii['height'], thumb=ii['thumburl'], url=ii['url'], page=ii['descriptionurl'],
                         license=m.get('LicenseShortName', {}).get('value', ''), artist=m.get('Artist', {}).get('value', ''), user=ii.get('user', '')))
rows.sort(key=lambda r: r['title'])
cw, ch = 260, 300
cols = 6
sheet = Image.new('RGB', (cols * cw, ((len(rows) + cols - 1) // cols) * ch), (30, 30, 30)); dr = ImageDraw.Draw(sheet)
for k, r in enumerate(rows):
    f = OUT / (hashlib.md5(r['title'].encode()).hexdigest()[:12] + '.jpg')
    if not f.exists():
        for a in range(4):
            subprocess.run(['curl', '-s', '--max-time', '30', '-A', UA, '-o', str(f), r['thumb']])
            try: Image.open(f).verify(); break
            except Exception: time.sleep(5 + 5 * a)
    r['file'] = str(f)
    try: im = Image.open(f).convert('RGB')
    except Exception: continue
    im.thumbnail((cw - 6, ch - 30)); x, y = (k % cols) * cw, (k // cols) * ch
    sheet.paste(im, (x + 3, y + 3)); dr.text((x + 4, y + ch - 26), '%d %s' % (k, r['title'][5:40]), fill=(255, 255, 0)); dr.text((x + 4, y + ch - 13), '%dx%d %s' % (r['w'], r['h'], r['license'][:12]), fill=(180, 180, 180))
sheet.save(sys.argv[1])
Path(sys.argv[1] + '.json').write_text(json.dumps(rows, indent=1))
for k, r in enumerate(rows): print(k, r['title'], r['w'], r['h'], r['license'])
