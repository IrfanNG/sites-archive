// node site6/fetch-images.js --list "query" ...  -> cetak calon URL (Pexels/Pixabay sahaja) + simpan ke img/_cand.json
// PICK_FILE=site6/img/pick.txt node site6/fetch-images.js   (baris: "g01 <url> [crop]")  -> muat turun, crop 1:1 800x800
//   crop (pilihan) = ffmpeg crop expr sebelum scale, cth "iw*0.7:iw*0.7:iw*0.15:ih*0.2" (untuk ulangan dgn crop/zoom berbeza)
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const { spawnSync } = require('child_process');
const ffmpeg = require(path.join(__dirname, '..', 'node_modules', 'ffmpeg-static'));
const dir = path.join(__dirname, 'img'), tmp = path.join(dir, '_src');
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36';
const ok = u => /^https:\/\/(images\.pexels\.com|cdn\.pixabay\.com)\//.test(u) && !u.includes('/videos/');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const md5 = b => crypto.createHash('md5').update(b).digest('hex');

async function bing(q) {
  const html = await (await fetch(`https://www.bing.com/images/search?q=${encodeURIComponent(q + ' site:pexels.com OR site:pixabay.com')}&adlt=strict`, { headers: { 'User-Agent': UA } })).text();
  return [...html.matchAll(/murl&quot;:&quot;(.*?)&quot;/g)].map(m => m[1]).filter(ok);
}
async function ddg(q) {
  for (let a = 0; a < 4; a++) {
    await sleep(a ? 20000 * a : 3500);
    const page = await (await fetch(`https://duckduckgo.com/?q=${encodeURIComponent(q)}&iax=images&ia=images&kp=1`, { headers: { 'User-Agent': UA } })).text();
    const vqd = (page.match(/vqd=["']?([\d-]+)/) || [])[1];
    if (!vqd) continue;
    const r = await fetch(`https://duckduckgo.com/i.js?l=us-en&o=json&q=${encodeURIComponent(q)}&vqd=${vqd}&f=,,,,,&p=1`, { headers: { 'User-Agent': UA, Referer: 'https://duckduckgo.com/' } });
    const j = await r.json().catch(() => null);
    if (j && Array.isArray(j.results)) return j.results.map(x => ({ u: x.image, w: x.width, h: x.height, t: x.title })).filter(x => ok(x.u));
  }
  return [];
}
async function search(q) {
  const out = (await bing(q).catch(() => [])).map(u => ({ u }));
  for (const site of (process.env.SITES || 'pexels.com,pixabay.com').split(',')) out.push(...await ddg(`${q} site:${site}`));
  const seen = new Set();
  return out.filter(x => { const k = x.u.split('?')[0]; if (seen.has(k)) return false; seen.add(k); x.u = k; return true; });
}
async function save(n, u0, crop) {
  if (!ok(u0)) throw new Error('bukan pexels/pixabay: ' + u0);
  const u = u0.includes('images.pexels.com') ? u0.split('?')[0] + '?auto=compress&cs=tinysrgb&w=1400' : u0;
  const r = await fetch(u, { headers: { 'User-Agent': UA } });
  if (!r.ok) throw new Error('HTTP ' + r.status + ' ' + u);
  const buf = Buffer.from(await r.arrayBuffer());
  fs.mkdirSync(tmp, { recursive: true });
  const raw = path.join(tmp, n + '.src'), out = path.join(dir, n + '.jpg');
  fs.writeFileSync(raw, buf);
  const vf = (crop ? `crop=${crop},` : '') + 'scale=800:800:force_original_aspect_ratio=increase,crop=800:800';
  const c = spawnSync(ffmpeg, ['-y', '-loglevel', 'error', '-i', raw, '-vf', vf, '-q:v', '3', out]);
  if (c.status !== 0) throw new Error('ffmpeg ' + n + ' ' + c.stderr);
  return out;
}
(async () => {
  fs.mkdirSync(dir, { recursive: true });
  if (process.env.PICK_FILE) {
    const rows = fs.readFileSync(process.env.PICK_FILE, 'utf8').split('\n').map(s => s.trim()).filter(s => s && !s.startsWith('#'));
    const lines = [];
    for (const row of rows) {
      const [n, u, crop, ...note] = row.split(/\s+/);
      if (fs.existsSync(path.join(dir, n + '.jpg')) && !process.env.FORCE) { lines.push(`${n}.jpg\t${u}${crop && crop !== '-' ? '\tcrop=' + crop : ''}${note.length ? '\t' + note.join(' ') : ''}`); continue; }
      await save(n, u, crop && crop !== '-' ? crop : null); console.log('saved', n);
      lines.push(`${n}.jpg\t${u}${crop && crop !== '-' ? '\tcrop=' + crop : ''}${note.length ? '\t' + note.join(' ') : ''}`);
      await sleep(250);
    }
    fs.rmSync(tmp, { recursive: true, force: true });
    const files = fs.readdirSync(dir).filter(f => /^g\d\d\.jpg$/.test(f));
    const sums = files.map(f => md5(fs.readFileSync(path.join(dir, f))));
    console.log('md5 unik:', new Set(sums).size, '/', files.length);
    fs.writeFileSync(path.join(dir, 'SOURCES.txt'), 'Semua gambar dari Pexels / Pixabay (lesen percuma). Format: fail <tab> URL sumber [<tab> crop=... = ulangan sumber dgn crop/zoom berbeza]\n' + lines.join('\n') + '\n');
    return;
  }
  const qs = process.argv.slice(2).filter(a => !a.startsWith('--'));
  const candFile = path.join(dir, '_cand.json');
  const cand = fs.existsSync(candFile) ? JSON.parse(fs.readFileSync(candFile, 'utf8')) : {};
  for (const q of qs) {
    const urls = await search(q); cand[q] = urls;
    console.log(`${q}: ${urls.length}`); urls.slice(0, 14).forEach(x => console.log('   ', x.u, x.w ? `${x.w}x${x.h}` : '', (x.t || '').slice(0, 60)));
    fs.writeFileSync(candFile, JSON.stringify(cand, null, 1));
  }
})().catch(e => { console.error(e); process.exit(1); });
