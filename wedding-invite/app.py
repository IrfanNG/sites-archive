from flask import Flask, request, send_file, abort, jsonify
from pathlib import Path
from io import BytesIO
from uuid import uuid4
from PIL import Image
import sqlite3, os, av, qrcode

app = Flask(__name__, static_folder=None)
app.config["MAX_CONTENT_LENGTH"] = 26*1024*1024
root = Path(__file__).resolve().parent
import sys, tempfile, subprocess, threading, shutil, re
from urllib.request import urlopen
tunnel = '--tunnel' in sys.argv
temp = tempfile.TemporaryDirectory() if tunnel else None
folder = Path(temp.name) if tunnel else root / 'simpanan'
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
@app.get('/lagu.mp3')
def background():
    return send_file(root/request.path[1:],conditional=True)

@app.get('/qr')
def qr():
    out = BytesIO()
    url = os.getenv('BASE_URL') or request.url_root
    if tunnel:
        url = app.config.get('PUBLIC_URL')
        if not url:
            abort(503)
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
    if tunnel and (sum(p.stat().st_size for p in folder.iterdir() if p.is_file()) >= 200*1024*1024 or sql('SELECT count(*) AS n FROM entries')[0]['n']>=300):
        abort(429)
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

HTML = r"""<!doctype html><html lang=ms><head><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>Amir & Aisyah</title>
<script src="https://cdn.jsdelivr.net/npm/lucide@0.475.0/dist/umd/lucide.min.js"></script>
<style>
*{box-sizing:border-box}
html,body{margin:0;padding:0;background:#180209;color:#fff2d4;text-align:center;font:16px/1.5 Georgia,serif;overflow-x:hidden}
main{margin:auto;max-width:510px;width:100%;height:100dvh;min-height:510px;position:relative;overflow:hidden;background:#420418;isolation:isolate;box-shadow:0 0 60px rgba(0,0,0,.75)}
#hall,.wing,#cover,#intro,#inside{position:absolute;inset:0}
#hall{background:center/cover no-repeat;transition:transform 6s ease;z-index:-1}.open #hall{transform:scale(1.08)}
.wing{width:50%;background:linear-gradient(90deg,#31000b,#740722,#30000b);background-size:200% 100%;transition:transform 2.3s .35s cubic-bezier(.6,0,.18,1)}#right{left:50%;background-position:right}.open #left{transform:translateX(-102%)}.open #right{transform:translateX(102%)}
#intro{display:grid;align-content:center;justify-items:center;gap:clamp(12px,3vh,28px);padding:20px;transition:opacity .45s;text-shadow:0 2px 8px #180000}.open #intro{opacity:0}.open #cover{pointer-events:none}
small,.kicker{font:600 11px/1.5 system-ui,-apple-system,sans-serif;letter-spacing:2.8px;color:#e8c47e;text-transform:uppercase;display:block}
h1,h2,h3,p{margin:0}
h1{font:italic clamp(46px,9vh,82px)/1 Georgia,serif;color:#fff1ca}
h1 span{display:block;font-size:.5em;color:#e4b86e}
h2{font:italic 32px/1.15 Georgia,serif;color:#f8d696}
button,a.btn{cursor:pointer;border:1px solid #d4a866;border-radius:32px;background:#380613dd;color:#ffe3a9;padding:11px 18px;text-decoration:none;font:14px Georgia,serif;display:inline-flex;align-items:center;justify-content:center;gap:7px;transition:transform .15s,background .2s,border-color .2s;max-width:100%}
button:active,a.btn:active{transform:scale(.97)}
button:disabled{opacity:.5;cursor:not-allowed}
.gold{background:linear-gradient(110deg,#c99651,#fff0bc,#d9aa67);color:#430713;border-color:#f4d597;padding:13px 26px;letter-spacing:.6px;font-weight:700}
#inside{display:flex;flex-direction:column;opacity:0;transition:opacity 1s 2.25s;min-height:0}.open #inside{opacity:1}
header{display:flex;justify-content:space-between;align-items:center;gap:8px;background:#22020ae6;padding:8px 10px;border-bottom:1px solid #bd925644;flex-shrink:0}
header button{padding:8px 12px;font-size:13px;white-space:nowrap}
header small{letter-spacing:2.2px;font-size:10px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
nav{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:2px;background:#22020af2;padding:6px 4px max(8px,env(safe-area-inset-bottom));border-top:1px solid #bd925666;flex-shrink:0}
nav button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;border:0;background:transparent;padding:6px 2px;color:#cdb39c;border-radius:10px;font:500 11px/1.15 system-ui,-apple-system,BlinkMacSystemFont,sans-serif;position:relative;min-width:0;transition:color .2s,background .2s}
nav button .nav-ico{display:flex;align-items:center;justify-content:center;width:22px;height:22px}
nav button svg{width:20px;height:20px;stroke-width:1.75;display:block;flex-shrink:0}
nav button .nav-lbl{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
nav button.on{color:#ffe195;background:rgba(251,213,138,.14);font-weight:600}
nav button.on::before{content:"";position:absolute;top:0;left:22%;right:22%;height:2px;border-radius:2px;background:#e4b86e}
article#view{flex:1;min-height:0;overflow-y:auto;overflow-x:hidden;display:flex;flex-direction:column;text-align:left}
.tab-body{width:100%;min-height:100%;animation:appear .45s ease;overflow-wrap:anywhere}
@keyframes appear{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
input,textarea{font:16px/1.4 system-ui,-apple-system,sans-serif;color:#340511;border:1px solid #d4a86688;border-radius:10px;padding:12px 14px;width:100%;max-width:100%;background:#fff4da;outline:none;transition:border-color .2s,box-shadow .2s}
input:focus,textarea:focus{border-color:#ffe195;box-shadow:0 0 0 3px rgba(228,184,110,.25)}
output{display:block;color:#ffe39c;font:14px/1.45 system-ui,-apple-system,sans-serif;min-height:1.2em}
svg.lucide{width:17px;height:17px;stroke-width:1.75;flex-shrink:0}

/* Tab 0: Utama */
article#view.home{background:linear-gradient(transparent 34%,#1c0008eb 82%);text-align:center}
.home .tab-body{display:flex;flex-direction:column;justify-content:flex-end;align-items:center;padding:24px 18px 26px;gap:12px;text-shadow:0 2px 8px #000}
#clock{letter-spacing:1px;color:#ffe8b6;font:500 14px/1.4 system-ui,-apple-system,sans-serif;background:rgba(28,2,10,.62);border:1px solid rgba(212,168,102,.4);padding:7px 14px;border-radius:999px}
.home-actions{display:flex;flex-wrap:wrap;justify-content:center;gap:10px;margin-top:4px}

/* Tab 1: Majlis (Atrium & Timeline menegak) */
article#view.tab-majlis{background:linear-gradient(180deg,rgba(28,2,10,.94),rgba(50,5,18,.97))}
.majlis-wrap{padding:22px 20px 30px;display:flex;flex-direction:column;gap:20px}
.majlis-head{text-align:center;padding-bottom:14px;border-bottom:1px solid rgba(212,168,102,.32)}
.majlis-head h2{margin-top:4px}
.majlis-invite{text-align:center;padding:16px 8px;border-top:1px solid rgba(212,168,102,.25);border-bottom:1px solid rgba(212,168,102,.25);display:flex;flex-direction:column;gap:10px;font-size:15px;color:#f7e5c4}
.majlis-parents{font-weight:600;color:#ffe8b6;line-height:1.6}
.majlis-couple{font:italic 22px/1.35 Georgia,serif;color:#ffe195;padding-top:4px}
.majlis-date-bar{display:flex;align-items:center;justify-content:center;gap:8px;flex-wrap:wrap;padding:10px 14px;background:rgba(228,184,110,.1);border-left:3px solid #e4b86e;font:600 13px/1.4 system-ui,-apple-system,sans-serif;color:#ffe8b6;letter-spacing:.4px}
.timeline{position:relative;padding-left:28px;margin:4px 0;display:flex;flex-direction:column;gap:18px}
.timeline::before{content:"";position:absolute;left:9px;top:6px;bottom:6px;width:2px;background:linear-gradient(180deg,#e4b86e,#9c7034 80%,transparent)}
.tl-item{position:relative;padding:2px 0 4px}
.tl-dot{position:absolute;left:-24px;top:5px;width:12px;height:12px;border-radius:50%;background:#e4b86e;border:2px solid #2b030e;box-shadow:0 0 0 3px rgba(228,184,110,.22)}
.tl-time{font:600 12px/1.3 system-ui,-apple-system,sans-serif;letter-spacing:.8px;text-transform:uppercase;color:#e8c47e}
.tl-title{font:18px/1.35 Georgia,serif;color:#fff4da;margin-top:2px}
.majlis-actions{display:flex;flex-wrap:wrap;gap:10px;padding-top:6px}
.majlis-actions>*{flex:1 1 150px}

/* Tab 2: Lokasi (Peta besar + butang arah) */
article#view.tab-lokasi{background:rgba(24,2,8,.95)}
.lokasi-wrap{padding:16px 14px 18px;display:flex;flex-direction:column;gap:12px;height:100%}
.lokasi-head{display:flex;flex-direction:column;gap:3px;padding:0 2px}
.lokasi-head .kicker{display:inline-flex;align-items:center;gap:6px}
.lokasi-addr{font:14px/1.4 system-ui,-apple-system,sans-serif;color:#e8d3b3}
.map-frame{flex:1;min-height:260px;border-radius:14px;overflow:hidden;border:1px solid rgba(212,168,102,.55);background:#1b0209;box-shadow:0 12px 28px rgba(0,0,0,.45)}
.map-frame iframe{width:100%;height:100%;border:0;display:block;min-height:260px}
.map-actions{display:grid;grid-template-columns:1fr 1fr;gap:10px;flex-shrink:0}
.map-actions .btn{width:100%;border-radius:12px;padding:13px 12px;font-size:15px}

/* Tab 3: RSVP (Minimal satu kolum + animasi kejayaan) */
article#view.tab-rsvp{background:radial-gradient(circle at 50% 0%,rgba(104,12,38,.55),rgba(24,2,8,.97) 70%);text-align:center}
.rsvp-wrap{margin:auto;max-width:360px;width:100%;padding:28px 20px;display:flex;flex-direction:column;gap:16px}
.rsvp-meta{font:14px/1.5 system-ui,-apple-system,sans-serif;color:#ebd8b8}
.rsvp-form{display:flex;flex-direction:column;gap:12px;margin-top:6px}
.rsvp-form input{text-align:center;padding:15px 16px;border-radius:12px}
.rsvp-btn{width:100%;padding:16px 22px;border-radius:12px;font-size:16px}
.rsvp-done{display:flex;flex-direction:column;align-items:center;gap:12px;padding:22px 16px;border:1px solid rgba(228,184,110,.45);border-radius:16px;background:rgba(44,4,15,.78);animation:rsvpPop .55s cubic-bezier(.2,.85,.3,1)}
.rsvp-ring{width:64px;height:64px;border-radius:50%;background:rgba(228,184,110,.15);border:2px solid #e4b86e;display:flex;align-items:center;justify-content:center;color:#ffe195}
.rsvp-ring svg{width:32px;height:32px}
.rsvp-ring path{stroke-dasharray:48;stroke-dashoffset:48;animation:drawCheck .55s .15s ease forwards}
.rsvp-done h3{font:italic 24px/1.2 Georgia,serif;color:#ffe195}
.rsvp-done p{font:14px/1.5 system-ui,-apple-system,sans-serif;color:#f7e6c8}
.rsvp-badge{font:600 11px/1.3 system-ui,-apple-system,sans-serif;letter-spacing:1.4px;text-transform:uppercase;color:#e4b86e;padding:6px 12px;border-radius:999px;background:rgba(228,184,110,.1)}
@keyframes rsvpPop{from{opacity:0;transform:scale(.88) translateY(8px)}to{opacity:1;transform:scale(1) translateY(0)}}
@keyframes drawCheck{to{stroke-dashoffset:0}}

/* Tab 4: Galeri (Masonry + Carian + Upload ringkas) */
article#view.tab-galeri{background:rgba(22,1,8,.96)}
.gal-wrap{padding:16px 12px 26px;display:flex;flex-direction:column;gap:12px}
.gal-top{display:flex;align-items:flex-end;justify-content:space-between;gap:10px}
.gal-top h2{font-size:28px}
.gal-sub{font:13px/1.4 system-ui,-apple-system,sans-serif;color:#dfd0b4;margin-top:2px}
#scan{padding:8px 12px;font-size:12px;border-radius:10px;white-space:nowrap;flex-shrink:0}
#qr-modal{margin:auto;padding:16px;border:0;background:transparent;max-width:100vw;max-height:100dvh;width:100%;height:100%;overflow:auto;color:#fff2d4}
#qr-modal:not([open]){display:none}
#qr-modal[open]{display:grid;place-items:center}
#qr-modal::backdrop{background:rgba(16,1,6,.76);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}
.qr-card{width:min(340px,100%);background:linear-gradient(160deg,#3d0415,#24020b);border:1px solid rgba(228,184,110,.65);border-radius:20px;padding:18px 18px 20px;box-shadow:0 24px 60px rgba(0,0,0,.7),inset 0 0 0 1px rgba(255,241,202,.12);display:flex;flex-direction:column;align-items:center;gap:14px;text-align:center;animation:rsvpPop .22s ease}
.qr-head{width:100%;display:flex;align-items:center;justify-content:space-between;gap:10px;padding-bottom:8px;border-bottom:1px solid rgba(212,168,102,.28)}
.qr-head .kicker{margin:0;letter-spacing:2.4px}
#qr-close{width:34px;height:34px;padding:0;border-radius:50%;border:1px solid rgba(212,168,102,.55);background:rgba(30,2,10,.75);color:#ffe3a9;flex-shrink:0}
#qr-close:hover{background:#52081e;border-color:#ffe195}
#qr-body{display:flex;flex-direction:column;align-items:center;gap:14px;width:100%}
#qr-body img{width:260px;max-width:100%;height:auto;aspect-ratio:1/1;border-radius:12px;background:#fff;padding:10px;box-shadow:0 8px 24px rgba(0,0,0,.4)}
#qr-body .btn{width:100%;border-radius:12px}
.qr-msg{font:14px/1.5 system-ui,-apple-system,sans-serif;color:#ebd8b8;padding:12px 4px}
.gal-form{display:flex;flex-direction:column;gap:9px;padding:12px;border-radius:14px;background:#2b030e;border:1px solid rgba(212,168,102,.32)}
.gal-form input[type=file]{padding:10px;font-size:13px;background:#fff4da;color:#340511;border-radius:10px;overflow:hidden}
.gal-form .gold{width:100%;border-radius:10px;padding:12px 16px}
.gal-hint{font:12px/1.4 system-ui,-apple-system,sans-serif;color:#d6bfa0}
.gal-search{position:relative;display:flex;align-items:center}
.gal-search svg{position:absolute;left:13px;color:#7a3e4d;pointer-events:none}
.gal-search input{padding-left:38px;border-radius:999px;font-size:14px}
#album{column-count:2;column-gap:10px}
#album:empty{display:none}
.gal-empty{text-align:center;padding:24px 12px;font:14px/1.5 system-ui,-apple-system,sans-serif;color:#d8c1a3;border:1px dashed rgba(212,168,102,.3);border-radius:12px}
figure.gal-card{break-inside:avoid;margin:0 0 10px;background:#2b030f;border:1px solid rgba(212,168,102,.32);border-radius:12px;overflow:hidden;display:inline-block;width:100%;vertical-align:top}
figure.gal-card img,figure.gal-card video{width:100%;height:auto;max-height:320px;display:block;background:#140005}
.gal-meta{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:8px 9px}
.gal-name{font:600 13px/1.3 system-ui,-apple-system,sans-serif;color:#fff2d4;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
.gal-dl{font:500 11px/1 system-ui,-apple-system,sans-serif;color:#ffe195;text-decoration:none;border:1px solid rgba(212,168,102,.5);border-radius:8px;padding:5px 8px;display:inline-flex;align-items:center;gap:4px;white-space:nowrap;flex-shrink:0}

/* Tab 5: Ucapan */
article#view.tab-ucapan{background:rgba(26,2,9,.96)}
.ucapan-wrap{padding:18px 16px 28px;display:flex;flex-direction:column;gap:14px}
.ucapan-top{display:flex;align-items:center;justify-content:space-between;gap:10px}
.ucapan-form{display:flex;flex-direction:column;gap:10px}
.ucapan-form textarea{min-height:92px;resize:vertical}
.ucapan-form .gold{width:100%;border-radius:12px}
#notes{display:flex;flex-direction:column;gap:10px}
.wish-card{padding:13px 14px;border-left:3px solid #e4b86e;background:#2b030f;border-radius:0 12px 12px 0;display:flex;flex-direction:column;gap:6px}
.wish-text{font:italic 15px/1.5 Georgia,serif;color:#fff4da}
.wish-author{font:600 12px/1.3 system-ui,-apple-system,sans-serif;color:#e8c47e}
.ucapan-doa{text-align:center;font-size:14px;color:#e6d2b3;padding-top:10px;border-top:1px solid rgba(212,168,102,.25)}

@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}.rsvp-ring path{stroke-dashoffset:0}}
</style>
</head>
<body>
<audio id=bgm src="/lagu.mp3" loop preload="metadata"></audio>
<main id=stage><div id=hall></div><div id=inside inert><header><button id=restart> A ❧ A </button><small>Walimatulurus</small><button id=sound aria-pressed=false>♫ Muzik</button></header><article id=view></article><nav id=menu></nav></div>
<div id=cover><div class=wing id=left></div><div class=wing id=right></div><div id=intro>
<small>✧　 Walimatulurus 　✧</small><h1>Amir<span>&</span>Aisyah</h1><div>Ahad　·　12 Disember 2027</div><i>Dengan penuh kesyukuran,<br>kami menjemput anda.</i><button class=gold id=enter>Buka Jemputan</button></div></div></main>
<dialog id=qr-modal aria-modal=true aria-labelledby=qr-title><div class=qr-card><div class=qr-head><span id=qr-title class=kicker>Kod QR Galeri</span><button type=button id=qr-close aria-label="Tutup"><i data-lucide="x"></i></button></div><div id=qr-body></div></div></dialog>
<script>
const $=id=>document.getElementById(id),online=true;
$('left').style.backgroundImage=$('right').style.backgroundImage='url(/langsir.png)';
$('hall').style.backgroundImage='url(/dewan.png)';

const bgm=$('bgm'),soundBtn=$('sound');
function setSoundUI(playing){
  soundBtn.textContent=playing?'Ⅱ Jeda':'♫ Muzik';
  soundBtn.setAttribute('aria-pressed',playing?'true':'false');
}
function playMusic(){
  if(!bgm)return;
  try{
    const p=bgm.play();
    if(p&&typeof p.then==='function'){
      p.then(()=>setSoundUI(true)).catch(()=>setSoundUI(false));
    }else{
      setSoundUI(!bgm.paused);
    }
  }catch{setSoundUI(false)}
}
function pauseMusic(){
  if(!bgm)return;
  bgm.pause();
  setSoundUI(false);
}
soundBtn.onclick=()=>{if(!bgm)return;if(bgm.paused)playMusic();else pauseMusic()};
bgm.addEventListener('play',()=>setSoundUI(true));
bgm.addEventListener('pause',()=>setSoundUI(false));

const FALLBACK_NAV={
  'home':'<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  'calendar-heart':'<path d="M3 10h18V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h7"/><path d="M8 2v4"/><path d="M16 2v4"/><path d="M21.29 14.7a2.43 2.43 0 0 0-2.65-.52c-.3.12-.57.3-.8.53l-.34.34-.35-.34a2.43 2.43 0 0 0-2.65-.53c-.3.12-.56.3-.79.53-.95.94-1 2.53.2 3.74L17.5 22l3.6-3.55c1.2-1.21 1.14-2.8.19-3.74Z"/>',
  'map-pin':'<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>',
  'mail-check':'<path d="M22 13V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v12c0 1.1.9 2 2 2h8"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/><path d="m16 19 2 2 4-4"/>',
  'images':'<path d="M18 22H4a2 2 0 0 1-2-2V6"/><path d="m22 13-1.296-1.296a2.41 2.41 0 0 0-3.408 0L11 18"/><circle cx="12" cy="8" r="2"/><rect width="16" height="16" x="6" y="2" rx="2"/>',
  'x':'<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  'download':'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/>'
};
function renderIcons(){
  if(window.lucide&&typeof lucide.createIcons==='function'){
    lucide.createIcons({attrs:{'stroke-width':1.75}});
  }else{
    document.querySelectorAll('i[data-lucide]').forEach(el=>{
      const k=el.getAttribute('data-lucide');
      if(FALLBACK_NAV[k]){
        const s=document.createElementNS('http://www.w3.org/2000/svg','svg');
        s.setAttribute('viewBox','0 0 24 24');s.setAttribute('fill','none');
        s.setAttribute('stroke','currentColor');s.setAttribute('stroke-width','1.75');
        s.setAttribute('stroke-linecap','round');s.setAttribute('stroke-linejoin','round');
        s.innerHTML=FALLBACK_NAV[k];
        el.replaceWith(s);
      }
    });
  }
}

let guest='',pics=[],wishes=[],tab=0,picsData=[],galQuery='';
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function start(i){$('stage').classList.add('open');$('cover').inert=true;$('inside').inert=false;show(i);if(i===0)playMusic()}
$('enter').onclick=()=>start(0);
$('restart').onclick=()=>{pauseMusic();$('stage').classList.remove('open');$('cover').inert=false;$('inside').inert=true};

const titles=['Utama','Majlis','Lokasi','RSVP','Galeri'];
const navIcons=['home','calendar-heart','map-pin','mail-check','images'];
titles.forEach((t,i)=>{
  let b=document.createElement('button');
  b.type='button';
  b.innerHTML='<span class=nav-ico><i data-lucide="'+navIcons[i]+'"></i></span><span class=nav-lbl>'+t+'</span>';
  b.onclick=()=>show(i);
  $('menu').append(b);
});
renderIcons();

const qrModal=$('qr-modal'),qrBody=$('qr-body'),qrClose=$('qr-close');
let qrOpener=null;
function qrFocusable(){
  return [...qrModal.querySelectorAll('button,a[href],[tabindex]:not([tabindex="-1"])')].filter(el=>!el.disabled&&el.offsetParent!==null);
}
function openQR(){
  qrOpener=document.activeElement||$('scan');
  qrBody.innerHTML=online
    ?'<img alt="QR galeri" src="/qr"><a class="btn gold" href="/qr" download="galeri.png"><i data-lucide="download"></i>Simpan QR</a>'
    :'<p class=qr-msg>QR tersedia selepas galeri mempunyai alamat pelayan.</p>';
  renderIcons();
  if(typeof qrModal.showModal==='function'){if(!qrModal.open)qrModal.showModal();}
  else qrModal.setAttribute('open','');
  qrClose.focus();
}
function closeQR(){
  if(typeof qrModal.close==='function'){if(qrModal.open)qrModal.close();}
  else qrModal.removeAttribute('open');
  if(qrOpener&&qrOpener.isConnected)qrOpener.focus();
}
qrClose.onclick=closeQR;
qrModal.addEventListener('click',e=>{if(e.target===qrModal)closeQR()});
qrModal.addEventListener('cancel',e=>{e.preventDefault();closeQR()});
qrModal.addEventListener('keydown',e=>{
  if(e.key==='Escape'){e.preventDefault();closeQR();return}
  if(e.key!=='Tab')return;
  const list=qrFocusable();
  if(!list.length)return;
  const first=list[0],last=list[list.length-1];
  if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}
  else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}
});

const nameField='<input name="nama" required maxlength=70 aria-label="Nama" placeholder="Nama anda">',
venue='Dewan Perdana FELDA, Jalan Maktab, Kuala Lumpur',
loc=encodeURIComponent(venue),
mapEmbed='https://www.google.com/maps?q='+loc+'&z=16&output=embed';

function rsvpSuccessHTML(n){
  return '<div class=rsvp-done id=rsvp-done>'+
    '<div class=rsvp-ring><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 13l4 4L19 7"/></svg></div>'+
    '<h3>Kehadiran Disahkan</h3>'+
    '<p>Terima kasih, <strong>'+esc(n)+'</strong>. Jumpa di majlis nanti!</p>'+
    '<span class=rsvp-badge>Dewan Perdana FELDA · 12 Dis 2027</span>'+
  '</div>';
}

function show(i){
  tab=i;
  [...$('menu').children].forEach((b,j)=>b.className=j===i?'on':'');
  let a=$('view');
  const cls=['home','tab-majlis','tab-lokasi','tab-rsvp','tab-galeri','tab-ucapan'];
  a.className=cls[i]||'';
  a.scrollTop=0;
  a.innerHTML='<div class=tab-body>'+[
    '<small>Selamat datang</small><h2>Amir &amp; Aisyah</h2><p>Ahad, 12 Disember 2027<br>Dewan Perdana FELDA</p><div id=clock></div><div class=home-actions><button class=gold id=respond>Sahkan Kehadiran</button><button id=book>Ucapan</button></div>',

    '<div class=majlis-wrap>'+
      '<div class=majlis-head><span class=kicker>Walimatulurus</span><h2>Majlis Kami</h2></div>'+
      '<div class=majlis-invite>'+
        '<p>Assalamualaikum dan salam sejahtera.</p>'+
        '<p class=majlis-parents>Haji Ismail &amp; Hajah Salmah<br>bersama Encik Rahman &amp; Puan Mariam</p>'+
        '<p>Dengan penuh kesyukuran menjemput anda sekeluarga meraikan perkahwinan anakanda kami</p>'+
        '<div class=majlis-couple>Amir bin Ismail &amp; Aisyah binti Rahman</div>'+
      '</div>'+
      '<div class=majlis-date-bar><i data-lucide="calendar"></i><span>Ahad · 12 Disember 2027 · 11.00 pagi – 4.00 petang</span></div>'+
      '<div class=timeline>'+
        '<div class=tl-item><span class=tl-dot></span><div class=tl-time>11.00 pagi</div><div class=tl-title>Jamuan bermula</div></div>'+
        '<div class=tl-item><span class=tl-dot></span><div class=tl-time>12.30 tengah hari</div><div class=tl-title>Ketibaan pengantin</div></div>'+
        '<div class=tl-item><span class=tl-dot></span><div class=tl-time>1.00 petang</div><div class=tl-title>Makan beradab</div></div>'+
        '<div class=tl-item><span class=tl-dot></span><div class=tl-time>4.00 petang</div><div class=tl-title>Majlis berakhir</div></div>'+
      '</div>'+
      '<div class=majlis-actions>'+
        '<a class=btn target=_blank rel=noopener href="https://calendar.google.com/calendar/render?action=TEMPLATE&text=Amir%20%26%20Aisyah&dates=20271212T030000Z/20271212T080000Z&location='+loc+'"><i data-lucide="calendar"></i>Simpan ke kalendar</a>'+
        '<button type=button id=gift><i data-lucide="heart"></i>Salam Kaut</button>'+
      '</div>'+
      '<output id=info></output>'+
    '</div>',

    '<div class=lokasi-wrap>'+
      '<div class=lokasi-head><span class=kicker><i data-lucide="map-pin"></i>Lokasi Majlis</span><h2>Dewan Perdana FELDA</h2><p class=lokasi-addr>Jalan Maktab, Kuala Lumpur</p></div>'+
      '<div class=map-frame><iframe title="Peta Lokasi Dewan Perdana FELDA" src="'+mapEmbed+'" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe></div>'+
      '<div class=map-actions>'+
        '<a class="btn gold" target=_blank rel=noopener href="https://www.google.com/maps/search/?api=1&query='+loc+'"><i data-lucide="map-pin"></i>Google Maps</a>'+
        '<a class=btn target=_blank rel=noopener href="https://www.waze.com/ul?q='+loc+'&navigate=yes"><i data-lucide="navigation"></i>Waze</a>'+
      '</div>'+
    '</div>',

    '<div class=rsvp-wrap>'+
      '<span class=kicker>Pengesahan Kehadiran</span>'+
      '<h2>Kehadiran</h2>'+
      '<p class=rsvp-meta>Ahad, 12 Disember 2027<br>11.00 pagi – 4.00 petang</p>'+
      '<form class=rsvp-form>'+nameField+'<button class="gold rsvp-btn">Saya Akan Hadir</button></form>'+
      '<output id=info></output>'+
    '</div>',

    '<div class=gal-wrap>'+
      '<div class=gal-top><div><h2>Galeri Kita</h2><p class=gal-sub>Kongsi detik yang anda rakam.</p></div><button type=button id=scan><i data-lucide="qr-code"></i>Kod QR</button></div>'+
      '<form class=gal-form>'+nameField+
        '<input required type=file name=media accept="image/jpeg,image/png,image/webp,video/mp4,video/quicktime,video/webm" multiple>'+
        '<div class=gal-hint>Foto (JPG, PNG, WebP) atau video ≤ 30 saat · Maks 25 MB/fail.</div>'+
        '<button class=gold><i data-lucide="upload"></i>Muat Naik</button>'+
      '</form>'+
      '<output id=info></output>'+
      '<div class=gal-search><i data-lucide="search"></i><input type=search id=gal-search placeholder="Cari nama atau gambar..." aria-label="Cari gambar atau nama"></div>'+
      '<div id=album-empty class=gal-empty hidden></div>'+
      '<div id=album></div>'+
    '</div>',

    '<div class=ucapan-wrap>'+
      '<div class=ucapan-top><h2>Buku Tetamu</h2><button type=button id=back-home>Utama</button></div>'+
      '<form class=ucapan-form>'+nameField+'<textarea required name=wish maxlength=500 placeholder="Titipkan doa dan ucapan"></textarea><button class=gold>Kirim Ucapan</button></form>'+
      '<output id=info></output>'+
      '<div id=notes></div>'+
      '<div class=ucapan-doa><i>Semoga Allah memberkati penyatuan ini dan menghimpunkan kami dalam kebaikan.</i><p>Terima kasih atas doa dan kehadiran anda.</p></div>'+
    '</div>'
  ][i]+'</div>';

  renderIcons();

  if(i===0){$('respond').onclick=()=>show(3);$('book').onclick=()=>show(5);tick()}
  if(i===1)$('gift').onclick=()=>$('info').textContent='QR pemberian hadiah belum disediakan. Doa anda amat kami hargai.';
  if(i===4){
    $('scan').onclick=openQR;
    const searchEl=$('gal-search');
    searchEl.value=galQuery;
    searchEl.oninput=()=>{galQuery=searchEl.value;renderGallery()};
  }
  if(i===5)$('back-home').onclick=()=>show(0);

  if(i>=3){
    let form=a.querySelector('form');
    form.elements.nama.value=guest;
    if(i===3&&guest){
      form.hidden=true;
      $('info').innerHTML=rsvpSuccessHTML(guest);
    }
    form.onsubmit=async e=>{
      e.preventDefault();
      let n=form.elements.nama.value.trim(),msg=$('info'),btn=form.querySelector('button');
      if(!n){msg.textContent='Sila isi nama.';return}
      btn.disabled=true;
      msg.textContent='Sebentar…';
      let done=0;
      try{
        for(let f of (i===4?[...form.elements.media.files]:[null])){
          let d=new FormData();
          d.set('nama',n);
          d.set('type',i);
          if(i===5){
            let w=form.elements.wish.value.trim();
            if(!w)throw Error('Sila tulis ucapan.');
            d.set('wish',w);
          }
          if(f){
            if(f.size>25*1024*1024||!f.size)throw Error('Saiz fail tidak sesuai.');
            if(f.type.startsWith('video/'))await check(f);
            else if(!/^image\/(jpeg|png|webp)$/.test(f.type))throw Error('Pilih JPG, PNG, WebP atau video.');
            d.set('media',f);
          }
          if(online){
            let r=await fetch('/send',{method:'POST',body:d});
            if(!r.ok)throw Error('Gagal menyimpan. Semak fail dan cuba lagi.');
          }else if(f){
            pics.unshift({nama:n,url:URL.createObjectURL(f),video:f.type.startsWith('video/'),file:f.name});
          }else if(i===5){
            wishes.unshift({nama:n,wish:d.get('wish')});
          }
          done++;
        }
        if(i===3){
          guest=n;
          form.hidden=true;
          msg.innerHTML=rsvpSuccessHTML(n);
        }else{
          form.reset();
          form.elements.nama.value=n;
          msg.textContent=i===4?done+' fail ditambah.':'Terima kasih atas ucapan anda.';
          if(i===4&&$('gal-search')){$('gal-search').value='';galQuery=''}
          await refresh(true);
        }
      }catch(err){
        msg.textContent=(done?done+' fail berjaya. ':'')+err.message;
      }finally{
        btn.disabled=false;
      }
    };
    refresh(true);
  }
}

function check(f){
  return new Promise((ok,no)=>{
    let v=document.createElement('video'),url=URL.createObjectURL(f);
    function finish(pass){URL.revokeObjectURL(url);pass?ok():no(Error('Video perlu boleh dimainkan dan tidak melebihi 30 saat.'))}
    v.onloadedmetadata=()=>finish(v.duration>0&&v.duration<=30);
    v.onerror=()=>finish(false);
    v.src=url;
  });
}

function tick(){
  let el=$('clock');if(!el)return;
  let s=Math.max(0,Math.floor((Date.parse('2027-12-12T11:00:00+08:00')-Date.now())/1000));
  el.textContent=s?Math.floor(s/86400)+' hari · '+Math.floor(s/3600)%24+' jam · '+Math.floor(s/60)%60+' min · '+s%60+' s':'Hari yang dinanti telah tiba';
}
setInterval(tick,1000);

function renderGallery(){
  let box=$('album'),empty=$('album-empty');
  if(!box||!empty)return;
  const q=galQuery.trim().toLowerCase();
  const filtered=q?picsData.filter(r=>(r.nama||'').toLowerCase().includes(q)||(r.file||'').toLowerCase().includes(q)):picsData;
  const sig=q+'|'+filtered.map(r=>r.file).join(',');
  if(box.dataset.sig===sig)return;
  box.dataset.sig=sig;
  box.replaceChildren();
  if(!filtered.length){
    empty.hidden=false;
    empty.textContent=q?'Tiada gambar sepadan dengan "'+galQuery.trim()+'".':'Jadilah yang pertama berkongsi kenangan.';
    return;
  }
  empty.hidden=true;
  for(let r of filtered){
    let card=document.createElement('figure');
    card.className='gal-card';
    let m=document.createElement(r.video?'video':'img');
    m.src=r.url;
    if(r.video){m.controls=true;m.playsInline=true;m.preload='metadata'}
    else{m.loading='lazy';m.alt=r.nama}
    let meta=document.createElement('figcaption');
    meta.className='gal-meta';
    let nameSpan=document.createElement('span');
    nameSpan.className='gal-name';
    nameSpan.textContent=r.nama;
    let link=document.createElement('a');
    link.className='gal-dl';
    link.href=r.url;
    link.download=r.file;
    link.innerHTML='<i data-lucide="download"></i>Muat turun';
    meta.append(nameSpan,link);
    card.append(m,meta);
    box.append(card);
  }
  renderIcons();
}

async function refresh(force=false){
  let album=$('album'),notes=$('notes');
  if(!album&&!notes)return;
  let gallery=!!album;
  try{
    let rows=online?await (await fetch(gallery?'/pics':'/wishes')).json():gallery?pics:wishes;
    if(gallery){
      const dataSig=rows.map(r=>r.file).join(',');
      if(!force&&album.dataset.dataSig===dataSig)return;
      album.dataset.dataSig=dataSig;
      picsData=rows;
      renderGallery();
    }else{
      const dataSig=rows.map(r=>r.nama+':'+r.wish).join('|');
      if(!force&&notes.dataset.sig===dataSig)return;
      notes.dataset.sig=dataSig;
      notes.replaceChildren();
      if(!rows.length){
        let p=document.createElement('p');
        p.className='gal-empty';
        p.textContent='Belum ada ucapan.';
        notes.append(p);
        return;
      }
      for(let r of rows){
        let card=document.createElement('div');
        card.className='wish-card';
        let t=document.createElement('div');
        t.className='wish-text';
        t.textContent='“'+r.wish+'”';
        let w=document.createElement('div');
        w.className='wish-author';
        w.textContent='— '+r.nama;
        card.append(t,w);
        notes.append(card);
      }
    }
  }catch{
    if(gallery){
      let empty=$('album-empty');
      if(empty){empty.hidden=false;empty.textContent='Tidak dapat memuatkan kandungan.'}
    }else{
      notes.textContent='Tidak dapat memuatkan kandungan.';
    }
  }
}
if(online)setInterval(()=>refresh(false),8000);
if(location.hash==='#galeri')start(4);
</script></body></html>"""

if __name__=='__main__':
    from waitress import serve
    if not tunnel:
        serve(app,host=os.getenv('BIND','127.0.0.1'),port=8080)
    else:
        from waitress import create_server
        exe = shutil.which("cloudflared")
        if not exe:
            raise SystemExit("Pasang cloudflared dan pastikan ia ada dalam PATH.")
        for name in ('langsir.png','dewan.png'):
            if not (root/name).is_file():
                raise SystemExit('Fail tiada: '+name)
        server = create_server(app,host='127.0.0.1',port=0)
        local = 'http://127.0.0.1:'+str(server.effective_port)
        threading.Thread(target=server.run,daemon=True).start()
        with urlopen(local+'/',timeout=8) as res:
            if res.read() != HTML.encode():
                raise SystemExit('Semakan laman gagal.')
        print('Pratonton tempatan',local,flush=True)
        print('Sesi awam dengan data contoh. Tekan Ctrl+C untuk tamat.',flush=True)
        proc = subprocess.Popen([exe,'tunnel','--url',local],stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True,errors='replace')
        try:
            for line in proc.stdout:
                match = re.search(r'https://[a-z0-9-]+\.trycloudflare\.com\b',line)
                if match:
                    app.config['PUBLIC_URL']=match.group()
                    print('Buka pada telefon:',match.group(),flush=True)
                else:
                    print(line,end='',flush=True)
        except KeyboardInterrupt:
            pass
        finally:
            if proc.poll() is None:
                proc.terminate()
                try:
                    proc.wait(timeout=5)
                except subprocess.TimeoutExpired:
                    proc.kill()
                    proc.wait()
            server.close()
            temp.cleanup()