from flask import Flask, request, send_file, abort, jsonify
from pathlib import Path
from io import BytesIO
from uuid import uuid4
from PIL import Image
import sqlite3, os, av, qrcode

app = Flask(__name__, static_folder=None)
app.config["MAX_CONTENT_LENGTH"] = 26*1024*1024
root = Path(__file__).resolve().parent
folder = root / 'simpanan'
folder.mkdir(exist_ok=True)
db = folder / 'majlis.db'

def sql(query, args=()):
    con = sqlite3.connect(db)
    con.row_factory = sqlite3.Row
    try:
        with con:
            return [dict(x) for x in con.execute(query,args)]
    finally:
        con.close()

sql("CREATE TABLE IF NOT EXISTS entries(id INTEGER PRIMARY KEY, kind INTEGER, nama TEXT, wish TEXT, file TEXT, video INTEGER)")
@app.get('/')
def home():
    return HTML

@app.get('/langsir.png')
@app.get('/dewan.png')
def background():
    return send_file(root/request.path[1:])

@app.get('/qr')
def qr():
    out = BytesIO()
    url = os.getenv('BASE_URL') or request.url_root
    qrcode.make(url.rstrip('/')+'/#galeri').save(out, format='PNG')
    out.seek(0)
    return send_file(out,mimetype='image/png',max_age=0)

@app.get('/pics')
def photos():
    return jsonify(sql("SELECT nama,file,video,'/media/'||file AS url FROM entries WHERE kind=4 ORDER BY id DESC"))

@app.get('/wishes')
def wishes():
    return jsonify(sql("SELECT nama,wish FROM entries WHERE kind=5 ORDER BY id DESC"))

@app.get('/media/<key>')
def media(key):
    if not sql("SELECT id FROM entries WHERE file=? AND kind=4",(key,)):
        abort(404)
    response=send_file(folder/key,conditional=True)
    response.headers['X-Content-Type-Options']='nosniff'
    return response

@app.post('/send')
def send():
    kind = request.form.get('type',type=int)
    name = request.form.get('nama','').strip()
    if kind not in (3,4,5) or not 1<=len(name)<=70:
        abort(400)
    wish = request.form.get('wish','').strip() if kind==5 else ''
    if kind==5 and not 1<=len(wish)<=500:
        abort(400)
    key = None
    video = 0
    if kind==4:
        f = request.files['media']
        buf = f.read(25*1024*1024+1)
        if not buf or len(buf)>25*1024*1024:
            abort(413)
        try:
            if f.mimetype.startswith('video/'):
                with av.open(BytesIO(buf),options={'protocol_whitelist':'pipe'},format='webm' if f.mimetype=='video/webm' else 'mov') as clip:
                    if not clip.streams.video or not clip.duration or not 0<clip.duration<=30*av.time_base:
                        raise ValueError()
                    next(clip.decode(video=0))
                ext={'video/mp4':'.mp4','video/quicktime':'.mov','video/webm':'.webm'}[f.mimetype]
                video=1
            else:
                with Image.open(BytesIO(buf),formats=['JPEG','PNG','WEBP']) as im:
                    if im.width*im.height>50000000:
                        raise ValueError()
                    ext={'JPEG':'.jpg','PNG':'.png','WEBP':'.webp'}[im.format]
                    im.verify()
        except Exception:
            abort(400)
        key=uuid4().hex+ext
        (folder/key).write_bytes(buf)
    sql("INSERT INTO entries(kind,nama,wish,file,video) VALUES(?,?,?,?,?)",(kind,name,wish,key,video))
    return '',201

HTML = r"""<!doctype html><html lang=ms><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>Amir & Aisyah</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#180209;color:#fff2d4;text-align:center;font:17px/1.5 Georgia,serif}main{margin:auto;max-width:510px;height:100dvh;min-height:510px;position:relative;overflow:hidden;background:#420418;isolation:isolate}
#hall,.wing,#cover,#intro,#inside{position:absolute;inset:0}
#hall{background:center/100% 100%;transition:transform 6s ease;z-index:-1}.open #hall{transform:scale(1.08)}
.wing{width:50%;background:linear-gradient(90deg,#31000b,#740722,#30000b);background-size:200% 100%;transition:transform 2.3s .35s cubic-bezier(.6,0,.18,1)}#right{left:50%;background-position:right}.open #left{transform:translateX(-102%)}.open #right{transform:translateX(102%)}
#intro{display:grid;align-content:center;justify-items:center;gap:clamp(12px,3vh,30px);transition:opacity .45s;text-shadow:0 2px 8px #180000}.open #intro{opacity:0}.open #cover{pointer-events:none}
small{font:11px/1.6 system-ui;letter-spacing:3px;color:#f4d293;text-transform:uppercase}
h1,h2,p{margin:0}h1{font:italic clamp(47px,9vh,84px)/1 Georgia;color:#fff1ca}h1 span{display:block;font-size:.5em;color:#e4b86e}h2{font:italic 34px Georgia;color:#f8d696}button,a{cursor:pointer;border:1px solid #d4a866;border-radius:32px;background:#380613dd;color:#ffe3a9;padding:12px 17px;text-decoration:none;font:14px Georgia;display:inline-block}button:active{transform:scale(.96)}.gold{background:linear-gradient(110deg,#c99651,#fff0bc,#d9aa67);color:#430713;padding:14px 27px;letter-spacing:1px;font-weight:bold}
#inside{display:flex;flex-direction:column;opacity:0;transition:opacity 1s 2.25s}.open #inside{opacity:1}header,nav{display:flex;justify-content:space-between;background:#26020add;padding:8px;align-items:center}header button{padding:9px 13px}nav{padding:6px 0 max(8px,env(safe-area-inset-bottom));border-top:1px solid #bd9256}nav button{width:20%;font:12px system-ui;border:0;background:none;padding:4px;color:#d4baa4;border-radius:0}nav b{display:block;font:23px Georgia}nav .on{color:#ffe195;background:#fbd58a15}
article{flex:1;overflow:auto;display:flex;padding:18px 12px;background:#24000866}section{margin:auto;width:100%;background:#2a020bea;border:1px solid #bb9156;padding:24px 15px;border-radius:90px 90px 10px 10px;animation:appear .6s;overflow-wrap:anywhere}section>*{margin:12px 0}article.home{background:linear-gradient(transparent 38%,#1c0008e8 82%)}.home section{margin:auto 0 0;border:none;background:none;padding:0;text-shadow:0 2px 6px black}
@keyframes appear{from{opacity:0;transform:translateY(14px)}}
input,textarea{font:16px Georgia;color:#340511;border:none;border-radius:8px;padding:13px;width:100%;margin-bottom:12px;background:#fff4da}form{padding:0 5%}#album{display:grid;grid-template-columns:1fr 1fr;gap:10px}figure{margin:0;min-width:0;font-size:14px}figure img,video{width:100%;aspect-ratio:3/4;object-fit:contain;background:#180006}#album a{font-size:12px;padding:7px}output{display:block;color:#ffe39c}#qr img{width:190px;max-width:100%}#clock{letter-spacing:1px;color:#ffe8b6;font-size:15px}hr{border:0;border-top:1px solid #b28c58}button:disabled{opacity:.5}
@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
</style>
<main id=stage><div id=hall></div><div id=inside inert><header><button id=restart> A ❧ A </button><small>Walimatulurus</small><button id=sound>♫ Muzik</button></header><article id=view></article><nav id=menu></nav></div>
<div id=cover><div class=wing id=left></div><div class=wing id=right></div><div id=intro>
<small>✧　 Walimatulurus 　✧</small><h1>Amir<span>&</span>Aisyah</h1><div>Ahad　·　12 Disember 2027</div><i>Dengan penuh kesyukuran,<br>kami menjemput anda.</i><button class=gold id=enter>✉　Buka Jemputan</button></div></div></main>
<script>
const $=id=>document.getElementById(id),online=true;
$('left').style.backgroundImage=$('right').style.backgroundImage='url(/langsir.png)';$('hall').style.backgroundImage='url(/dewan.png)'
let audio,timer,beat=0;
function music(){
if(audio){clearInterval(timer);audio.close();audio=null;$('sound').textContent='♫ Main';return}
try{audio=new AudioContext();audio.resume();$('sound').textContent='Ⅱ Jeda'
function note(f,d,v){let o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime;o.frequency.value=f;g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(v,t+.025);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(audio.destination);o.start();o.stop(t+d)}
timer=setInterval(()=>{let f=[294,440,494,523,494,440,392,330,294,330,392,440,587,523,494,440,392,440,392,330,294,0,220,262][beat%24];if(f){note(f,1,.065);note(f*2,.36,.022)}if(beat%3==0)note(beat%6?110:73.4,.48,.08);beat++},292)
}catch{$('sound').textContent='Tiada audio'}}
$('sound').onclick=music;
let guest='',pics=[],wishes=[],tab=0;
function start(i){$('stage').classList.add('open');$('cover').inert=true;$('inside').inert=false;show(i);if(!audio&&i===0)music()}
$('enter').onclick=()=>start(0);$('restart').onclick=()=>{if(audio)music();$('stage').classList.remove('open');$('cover').inert=false;$('inside').inert=true}
const titles=['Utama','Majlis','Lokasi','RSVP','Galeri'];
titles.forEach((t,i)=>{let b=document.createElement('button');b.innerHTML='<b>'+['⌂','◇','⌖','✉','▧'][i]+'</b>'+t;b.onclick=()=>show(i);$('menu').append(b)})
const nameField='<input name="nama" required maxlength=70 aria-label="Nama" placeholder="Nama anda">',
venue='Dewan Perdana FELDA, Jalan Maktab, Kuala Lumpur',loc=encodeURIComponent(venue);
function show(i){tab=i;[...$('menu').children].forEach((b,j)=>b.className=j===i?'on':'');let a=$('view');a.className=i===0?'home':'';a.scrollTop=0;
a.innerHTML='<section>'+[
'<small>Selamat datang</small><h2>Amir & Aisyah</h2><p>Ahad, 12 Disember 2027<br>Dewan Perdana FELDA</p><div id=clock></div><button class=gold id=respond>Sahkan Kehadiran</button> <button id=book>Ucapan</button>',
'<h2>Majlis Kami</h2><p>Assalamualaikum dan salam sejahtera.</p><p>Haji Ismail & Hajah Salmah<br>bersama Encik Rahman & Puan Mariam</p><p>Dengan sukacitanya menjemput anda sekeluarga meraikan perkahwinan anakanda kami</p><i>Amir bin Ismail & Aisyah binti Rahman</i><hr><p>Ahad, 12 Disember 2027</p><p>11.00 pagi · Jamuan bermula<br>12.30 tengah hari · Ketibaan pengantin<br>1.00 petang · Makan beradab<br>4.00 petang · Majlis berakhir</p><a target="_blank" href="https://calendar.google.com/calendar/render?action=TEMPLATE&text=Amir%20%26%20Aisyah&dates=20271212T030000Z/20271212T080000Z&location='+loc+'">Simpan ke kalendar</a><p><button id=gift>Salam Kaut</button></p><output id=info></output>',
'<h2>Lokasi</h2><p>'+venue+'</p><a target="_blank" href="https://www.google.com/maps/search/?api=1&query='+loc+'">Google Maps</a> <a target="_blank" href="https://www.waze.com/ul?q='+loc+'&navigate=yes">Waze</a>',
'<h2>Kehadiran</h2><p>Ahad, 12 Disember 2027<br>11.00 pagi – 4.00 petang</p><form>'+nameField+'<button class=gold>Saya Akan Hadir</button></form><output id=info></output>',
'<h2>Galeri Kita</h2><p>Kongsi detik yang anda rakam.</p><form>'+nameField+'<input required type=file name=media accept="image/jpeg,image/png,image/webp,video/mp4,video/quicktime,video/webm" multiple><p>Foto atau video sehingga 30 saat.<br>25 MB setiap fail. Semua tetamu boleh melihat dan memuat turun.</p><button class=gold>Muat Naik</button></form><output id=info></output><button id=scan>Kod QR Galeri</button><div id=qr></div><div id=album></div>',
'<h2>Buku Tetamu</h2><form>'+nameField+'<textarea required name=wish maxlength=500 placeholder="Titipkan doa dan ucapan"></textarea><button class=gold>Kirim Ucapan</button></form><output id=info></output><div id=notes></div><hr><i>Semoga Allah memberkati penyatuan ini dan menghimpunkan kami dalam kebaikan.</i><p>Terima kasih atas doa dan kehadiran anda.</p>'
][i]+'</section>';
if(i===0){$('respond').onclick=()=>show(3);$('book').onclick=()=>show(5);tick()}
if(i===1)$('gift').onclick=()=>$('info').textContent='QR pemberian hadiah belum disediakan. Doa anda amat kami hargai.'
if(i===4)$('scan').onclick=()=>$('qr').innerHTML=online?'<img alt="QR galeri" src="/qr"><br><a href="/qr" download="galeri.png">Simpan QR</a>':'QR tersedia selepas galeri mempunyai alamat pelayan.'
if(i>=3){let form=a.querySelector('form');form.elements.nama.value=guest;if(i===3&&guest){form.hidden=true;$('info').textContent='Terima kasih, '+guest+'. Kehadiran anda telah direkodkan.'}
form.onsubmit=async e=>{e.preventDefault();let n=form.elements.nama.value.trim(),msg=$('info'),btn=form.querySelector('button');if(!n){msg.textContent='Sila isi nama.';return}btn.disabled=true;msg.textContent='Sebentar…';let done=0
try{for(let f of (i===4?[...form.elements.media.files]:[null])){
let d=new FormData();d.set('nama',n);d.set('type',i);if(i===5){let w=form.elements.wish.value.trim();if(!w)throw Error('Sila tulis ucapan.');d.set('wish',w)}
if(f){if(f.size>25*1024*1024||!f.size)throw Error('Saiz fail tidak sesuai.');if(f.type.startsWith('video/'))await check(f);else if(!/^image\/(jpeg|png|webp)$/.test(f.type))throw Error('Pilih JPG, PNG, WebP atau video.');d.set('media',f)}
if(online){let r=await fetch('/send',{method:'POST',body:d});if(!r.ok)throw Error('Gagal menyimpan. Semak fail dan cuba lagi.')}
else if(f)pics.unshift({nama:n,url:URL.createObjectURL(f),video:f.type.startsWith('video/'),file:f.name})
else if(i===5)wishes.unshift({nama:n,wish:d.get('wish')})
done++}
if(i===3){guest=n;form.hidden=true;msg.textContent='Terima kasih, '+n+'. Jumpa di majlis nanti!'}else{form.reset();form.elements.nama.value=n;msg.textContent=i===4?done+' fail ditambah.':'Terima kasih atas ucapan anda.';refresh()}
}catch(err){msg.textContent=(done?done+' fail berjaya. ':'')+err.message}finally{btn.disabled=false}}
refresh()}}
function check(f){return new Promise((ok,no)=>{let v=document.createElement('video'),url=URL.createObjectURL(f);function finish(pass){URL.revokeObjectURL(url);pass?ok():no(Error('Video perlu boleh dimainkan dan tidak melebihi 30 saat.'))}v.onloadedmetadata=()=>finish(v.duration>0&&v.duration<=30);v.onerror=()=>finish(false);v.src=url})}
function tick(){let el=$('clock');if(!el)return;let s=Math.max(0,Math.floor((Date.parse('2027-12-12T11:00:00+08:00')-Date.now())/1000));el.textContent=s?Math.floor(s/86400)+' hari · '+Math.floor(s/3600)%24+' jam · '+Math.floor(s/60)%60+' min · '+s%60+' s':'Hari yang dinanti telah tiba'}
setInterval(tick,1000)
async function refresh(){let box=$('album')||$('notes');if(!box)return;let gallery=!!$('album');try{let rows=online?await (await fetch(gallery?'/pics':'/wishes')).json():gallery?pics:wishes;
if(box.dataset.count==String(rows.length))return;box.dataset.count=rows.length;box.replaceChildren();if(!rows.length)box.textContent=gallery?'Jadilah yang pertama berkongsi kenangan.':'Belum ada ucapan.'
for(let r of rows){let card=document.createElement(gallery?'figure':'p');if(gallery){let m=document.createElement(r.video?'video':'img');m.src=r.url;m.controls=true;m.playsInline=true;m.preload='metadata';m.loading='lazy';m.alt=r.nama;let link=document.createElement('a');link.href=r.url;link.download=r.file;link.textContent='Muat turun';card.append(m,r.nama,document.createElement('br'),link)}else card.textContent=r.wish+' — '+r.nama;box.append(card)}
}catch{box.textContent='Tidak dapat memuatkan kandungan.'}}
if(online)setInterval(refresh,8000);if(location.hash==='#galeri')start(4)
</script></html>"""

if __name__=='__main__':
    from waitress import serve
    serve(app,host=os.getenv('BIND','127.0.0.1'),port=8080)