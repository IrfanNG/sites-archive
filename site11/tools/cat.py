"""Senarai ahli kategori Commons: python3 -I site11/tools/cat.py "Category:Table lamps" [type=subcat|file] [limit]"""
import json, subprocess, urllib.parse, sys, time
UA = 'site-clone-builder/1.0 (offline mock)'
def api(params):
    url = 'https://commons.wikimedia.org/w/api.php?' + urllib.parse.urlencode(params)
    for a in range(6):
        b = subprocess.check_output(['curl', '-s', '--max-time', '30', '-A', UA, url])
        try: return json.loads(b)
        except ValueError: time.sleep(4 + 5 * a)
c = sys.argv[1]; t = sys.argv[2] if len(sys.argv) > 2 else 'subcat|file'; lim = sys.argv[3] if len(sys.argv) > 3 else '200'
d = api(dict(action='query', format='json', list='categorymembers', cmtitle=c, cmtype=t, cmlimit=lim))
for m in d['query']['categorymembers']: print(m['title'])
