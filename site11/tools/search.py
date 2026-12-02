"""Cari fail Commons: python3 -I site11/tools/search.py "query" [limit]  -> cetak tajuk, saiz, lesen, uploader"""
import json, subprocess, urllib.parse, sys, time
UA = 'site-clone-builder/1.0 (offline mock)'
def api(params):
    url = 'https://commons.wikimedia.org/w/api.php?' + urllib.parse.urlencode(params)
    for a in range(6):
        b = subprocess.check_output(['curl', '-s', '--max-time', '30', '-A', UA, url])
        try: return json.loads(b)
        except ValueError: time.sleep(4 + 5 * a)
    raise RuntimeError('API gagal')
q = sys.argv[1]; lim = int(sys.argv[2]) if len(sys.argv) > 2 else 30
d = api(dict(action='query', format='json', generator='search', gsrsearch=q, gsrnamespace=6, gsrlimit=lim,
             prop='imageinfo', iiprop='url|size|extmetadata|user|mime'))
for p in sorted((d.get('query', {}).get('pages', {}) or {}).values(), key=lambda p: p['title']):
    ii = p['imageinfo'][0]; m = ii.get('extmetadata', {})
    print('%-80s %5dx%-5d %-14s %s' % (p['title'][5:85], ii['width'], ii['height'], m.get('LicenseShortName', {}).get('value', '')[:14], ii.get('user', '')))
