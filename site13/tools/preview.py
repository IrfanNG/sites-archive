"""Pratonton calon foto Commons: python3 -I site13/tools/preview.py "carian|subrentetan" ...
-> /tmp/s13/prev/NN.jpg (thumb 360px) + /tmp/s13/prev/list.txt (indeks -> tajuk penuh)"""
import json, subprocess, urllib.parse, sys, time
from pathlib import Path
UA = 'site-clone-builder/1.0 (offline mock)'
out = Path('/tmp/s13/prev'); out.mkdir(parents=True, exist_ok=True)
def api(params):
    url = 'https://commons.wikimedia.org/w/api.php?' + urllib.parse.urlencode(params)
    for a in range(6):
        b = subprocess.check_output(['curl', '-s', '--max-time', '30', '-A', UA, url])
        try: return json.loads(b)
        except ValueError: time.sleep(4 + 5 * a)
    raise RuntimeError('API gagal')
lines, i = [], 0
for arg in sys.argv[1:]:
    q, sub = arg.split('|')
    d = api(dict(action='query', format='json', generator='search', gsrsearch=q, gsrnamespace=6, gsrlimit=20,
                 prop='imageinfo', iiprop='url|size', iiurlwidth=360))
    for p in (d.get('query', {}).get('pages', {}) or {}).values():
        if sub.lower() not in p['title'].lower(): continue
        ii = p['imageinfo'][0]; i += 1
        f = out / ('%02d.jpg' % i)
        f.write_bytes(subprocess.check_output(['curl', '-sL', '--max-time', '40', '-A', UA, ii['thumburl']]))
        lines.append('%02d\t%dx%d\t%s' % (i, ii['width'], ii['height'], p['title']))
        print(lines[-1], flush=True); time.sleep(1.5)
        break
(out / 'list.txt').write_text('\n'.join(lines) + '\n')
