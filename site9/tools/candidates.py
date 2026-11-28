"""Kumpul calon foto Wikimedia Commons (lesen bebas) per projek -> /tmp/s9/cand/<key>/NN.jpg + cand.json.
python3 -I site9/tools/candidates.py"""
import json, subprocess, urllib.parse, concurrent.futures, sys, time
from pathlib import Path
OUT = Path('/tmp/s9/cand'); OUT.mkdir(parents=True, exist_ok=True)
UA = 'site-clone-builder/1.0 (offline portfolio mock)'
Q = {
 'melaka': ['Jonker Street Melaka night', 'Melaka river shophouses', 'Malacca heritage street', 'Christ Church Melaka', 'Melaka Straits Mosque', 'Malacca trishaw'],
 'cameron': ['Cameron Highlands tea plantation', 'BOH tea plantation hills', 'Cameron Highlands mist'],
 'kinabalu': ['Mount Kinabalu', 'Kinabalu summit', 'Kundasang Kinabalu'],
 'kl': ['Kuala Lumpur skyline night', 'Petaling Street Kuala Lumpur', 'Kuala Lumpur street photography', 'Masjid Jamek Kuala Lumpur'],
 'penang': ['George Town Penang shophouses', 'Penang clan jetty', 'George Town street art', 'Penang Hill'],
 'langkawi': ['Langkawi sky bridge', 'Langkawi beach sunset', 'Langkawi islands kayak', 'Pantai Cenang'],
 'terengganu': ['Terengganu fishing boat', 'Pulau Redang beach', 'Kuala Terengganu', 'Pulau Perhentian'],
 'tamannegara': ['Taman Negara rainforest', 'Taman Negara canopy walkway', 'Tahan River', 'Malaysia rainforest'],
}
def api(params):
    url = 'https://commons.wikimedia.org/w/api.php?' + urllib.parse.urlencode(params)
    for attempt in range(6):
        b = subprocess.check_output(['curl', '-s', '--max-time', '30', '-A', UA, url])
        try: return json.loads(b)
        except ValueError: time.sleep(3 + attempt * 4)  # had laju API -> tunggu dan cuba lagi
    raise RuntimeError('API gagal: ' + params.get('gsrsearch', ''))
def search(q):
    d = api(dict(action='query', format='json', generator='search', gsrsearch=q + ' filetype:bitmap', gsrnamespace=6, gsrlimit=20,
                 prop='imageinfo', iiprop='url|size|extmetadata|sha1|mime', iiurlwidth=480))
    rows = []
    for p in (d.get('query', {}).get('pages', {}) or {}).values():
        ii = p['imageinfo'][0]; m = ii.get('extmetadata', {})
        lic = m.get('LicenseShortName', {}).get('value', '')
        if ii['mime'] != 'image/jpeg' or ii['width'] < 1600 or ii['height'] < 1000: continue
        if not any(k in lic for k in ('CC BY', 'CC0', 'Public domain', 'CC-BY')): continue
        rows.append(dict(title=p['title'], w=ii['width'], h=ii['height'], thumb=ii['thumburl'], page=ii['descriptionurl'],
                         license=lic, artist=m.get('Artist', {}).get('value', ''), sha1=ii['sha1'], q=q))
    return rows
def thumb(args):
    path, url = args
    if not path.exists(): subprocess.run(['curl', '-s', '--max-time', '30', '-A', UA, '-o', str(path), url])
allc = {}
for key, qs in Q.items():
    seen = {};
    for q in qs:
        for r in search(q): seen.setdefault(r['sha1'], r)
    rows = list(seen.values())[:40]
    d = OUT / key; d.mkdir(exist_ok=True)
    for i, r in enumerate(rows): r['n'] = i
    with concurrent.futures.ThreadPoolExecutor(6) as ex:
        list(ex.map(thumb, [(d / ('%02d.jpg' % r['n']), r['thumb']) for r in rows]))
    allc[key] = rows; print(key, len(rows), file=sys.stderr)
(OUT / 'cand.json').write_text(json.dumps(allc, indent=1))
