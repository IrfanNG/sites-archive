// node site5/fetch-images.js [--list]
// Foto produk kosmetik dari Pexels/Pixabay SAHAJA -> site5/img/01..04.jpg (1200x1500), md5 berbeza.
// Bing (murl&quot;) dicuba dulu; dari rangkaian ini Bing abaikan query (hasil rawak), jadi fallback ke
// DuckDuckGo Images (SafeSearch strict + site:). Hanya host images.pexels.com / cdn.pixabay.com diterima.
//   --list : cetak calon URL sahaja (untuk pilih manual), tak muat turun.
//   PICK="01=url,02=url,..." : muat turun URL tertentu (mesti Pexels/Pixabay).
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const { spawnSync } = require('child_process');
const ffmpeg = require(path.join(__dirname, '..', 'node_modules', 'ffmpeg-static'));
const dir = path.join(__dirname, 'img'), tmp = path.join(dir, '_src');
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36';
const ok = u => /^https:\/\/(images\.pexels\.com|cdn\.pixabay\.com)\//.test(u) && !u.includes('/videos/');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const md5 = b => crypto.createHash('md5').update(b).digest('hex');

const QUERIES = process.argv.slice(2).filter(a => !a.startsWith('--')).length
  ? process.argv.slice(2).filter(a => !a.startsWith('--'))
  : ['serum dropper bottle', 'skincare serum bottle beige', 'cosmetic bottle shadow', 'lip tint lipstick product'];

async function bing(q) {
  const html = await (await fetch(`https://www.bing.com/images/search?q=${encodeURIComponent(q + ' site:pexels.com OR site:pixabay.com')}&adlt=strict`, { headers: { 'User-Agent': UA } })).text();
  return [...html.matchAll(/murl&quot;:&quot;(.*?)&quot;/g)].map(m => m[1]).filter(ok);
}
async function ddg(q) {
  for (let a = 0; a < 4; a++) {
    await sleep(a ? 25000 * a : 6000);
    const page = await (await fetch(`https://duckduckgo.com/?q=${encodeURIComponent(q)}&iax=images&ia=images&kp=1`, { headers: { 'User-Agent': UA } })).text();
    const vqd = (page.match(/vqd=["']?([\d-]+)/) || [])[1];
    if (!vqd) continue;
    const r = await fetch(`https://duckduckgo.com/i.js?l=us-en&o=json&q=${encodeURIComponent(q)}&vqd=${vqd}&f=,,,,,&p=1`, { headers: { 'User-Agent': UA, Referer: 'https://duckduckgo.com/' } });
    const j = await r.json().catch(() => null);
    if (j && Array.isArray(j.results)) return j.results.map(x => x.image).filter(ok);
  }
  return [];
}
async function search(q) {
  let u = await bing(q).catch(() => []);
  if (u.length) console.log(`  bing: ${u.length} pexels/pixabay`);
  for (const site of ['pexels.com', 'pixabay.com']) u.push(...await ddg(`${q} site:${site}`));
  return [...new Set(u.map(x => x.split('?')[0]))];
}
async function save(n, u0) {
  if (!ok(u0)) throw new Error('bukan pexels/pixabay: ' + u0);
  const u = u0.includes('images.pexels.com') ? u0.split('?')[0] + '?auto=compress&cs=tinysrgb&w=1600' : u0;
  const r = await fetch(u, { headers: { 'User-Agent': UA } });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  const buf = Buffer.from(await r.arrayBuffer());
  fs.mkdirSync(tmp, { recursive: true });
  const raw = path.join(tmp, n + '.src'), out = path.join(dir, n + '.jpg');
  fs.writeFileSync(raw, buf);
  const c = spawnSync(ffmpeg, ['-y', '-loglevel', 'error', '-i', raw, '-vf', 'scale=1200:1500:force_original_aspect_ratio=increase,crop=1200:1500', '-q:v', '2', out]);
  if (c.status !== 0) throw new Error('ffmpeg');
  return out;
}
(async () => {
  fs.mkdirSync(dir, { recursive: true });
  if (process.env.PICK) {
    const lines = [];
    for (const pair of process.env.PICK.split(',')) {
      const [n, u] = pair.split('='); await save(n, u); lines.push(`${n}.jpg\t${u}`); console.log('saved', n, u);
    }
    fs.rmSync(tmp, { recursive: true, force: true });
    const files = fs.readdirSync(dir).filter(f => /^\d\d\.jpg$/.test(f));
    const sums = files.map(f => md5(fs.readFileSync(path.join(dir, f))));
    console.log('md5 unik:', new Set(sums).size, '/', files.length);
    fs.writeFileSync(path.join(dir, 'SOURCES.txt'), lines.join('\n') + '\n');
    return;
  }
  for (const q of QUERIES) {
    const urls = await search(q);
    console.log(`${q}: ${urls.length}`); urls.slice(0, 10).forEach(u => console.log('   ', u));
  }
})().catch(e => { console.error(e); process.exit(1); });
