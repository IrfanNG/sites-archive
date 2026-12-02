"""Cari Openverse: python3 -I site11/tools/ov.py "query" [page] -> id, saiz, lesen, pencipta, tajuk"""
import json, subprocess, urllib.parse, sys, time
UA = 'site-clone-builder/1.0 (offline mock)'
q = sys.argv[1]; pg = sys.argv[2] if len(sys.argv) > 2 else '1'
url = 'https://api.openverse.org/v1/images/?' + urllib.parse.urlencode(dict(q=q, page=pg, page_size=40, license_type='commercial,modification'))
for a in range(5):
    b = subprocess.check_output(['curl', '-s', '--max-time', '40', '-A', UA, url])
    try: d = json.loads(b); break
    except ValueError: time.sleep(5 + 5 * a)
print('count', d.get('result_count'), d.get('detail', ''))
for r in d.get('results', []):
    print('%s %5sx%-5s %-8s %-22s %s' % (r['id'][:8], r.get('width'), r.get('height'), (r['license'] + r['license_version'])[:8], (r.get('creator') or '')[:22], (r.get('title') or '')[:70]))
