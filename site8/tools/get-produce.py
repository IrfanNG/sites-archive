"""Fetch one photographic specimen per class; retain original bytes + attribution."""
import concurrent.futures,hashlib,json,io,subprocess,urllib.parse
from pathlib import Path
from PIL import Image
root=Path(__file__).resolve().parents[1]; folder=root/'media'/'pasar'; folder.mkdir(exist_ok=True,parents=True)
classes='Almonds|Chestnut|Dates|Hazelnut|Nut Pecan|Pistachio|Walnut|Caju seed|Lychee|Longan|Banana|Banana Lady Finger|Mango|Mango Red|Rambutan|Mangostan|Salak|Papaya|Pineapple|Carambola|Pitahaya Red|Guava|Cocos|Avocado|Avocado Black|Passion Fruit|Maracuja|Cherimoya|Granadilla|Cactus fruit|Orange|Limes|Lemon|Kumquats|Clementine|Grapefruit Pink|Mandarine|Pomelo Sweetie|Tangelo|Kaki|Eggplant|Cucumber|Zucchini|Bean pod|Pepper Red|Pepper Green|Pepper Yellow|Carrot|Corn|Corn Husk|Ginger|garlic bulb|Onion Red|Onion White|Potato Sweet|Potato Red|Beetroot|Cauliflower|Cabbage red|Mushroom champignon|Strawberry|Blackberry|Blueberry|Cherry|Grape Blue|Fig|Pomegranate|Tomato Heart|Pear|Apricot|Peach|Plum|Kiwi|Melon Piel de Sapo|Watermelon'.split('|')
def get(item):
 i,n=item
 for name in ['0_100.jpg','1_100.jpg','r_0_100.jpg','2_100.jpg','4_100.jpg','10_100.jpg']:
  url='https://raw.githubusercontent.com/fruits-360/fruits-360-100x100/main/Training/'+urllib.parse.quote(n+' 1')+'/'+name
  b=subprocess.check_output(['curl','-Ls','--max-time','10',url]);
  try: Image.open(io.BytesIO(b)).verify()
  except: continue
  path='media/pasar/%02d.jpg'%i;(root/path).write_bytes(b);return dict(path=path,subject=n,source=url,md5=hashlib.md5(b).hexdigest())
with concurrent.futures.ThreadPoolExecutor(8) as ex: rows=[r for r in ex.map(get,enumerate(classes)) if r]
assert len(rows)==len({r['md5'] for r in rows}) and len(rows)>55,len(rows)
(root/'media'/'katalog.json').write_text(json.dumps(rows,indent=1));print(len(rows),'distinct')
