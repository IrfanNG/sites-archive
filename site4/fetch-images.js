// node site4/fetch-images.js
// Cari imej kain/tenun/potret dari Pexels atau Pixabay SAHAJA (melalui hasil Bing Images, medan murl),
// muat turun, crop/scale ke 900x1200, simpan site4/img/01..12.jpg. Imej yang sama (md5) dibuang.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const { spawnSync } = require('child_process');
const ffmpeg = require(path.join(__dirname, '..', 'node_modules', 'ffmpeg-static'));
const dir = path.join(__dirname, 'img'), tmp = path.join(__dirname, 'img', '_src');
fs.mkdirSync(tmp, { recursive: true });

const QUERIES = ['woman weaving loom', 'handwoven fabric texture', 'cotton yarn spools', 'natural dye yarn', 'batik fabric',
  'weaver hands loom', 'songket fabric', 'indigo dyed fabric', 'woven textile pattern', 'silk fabric folds',
  'traditional woven fabric portrait', 'thread weaving close up', 'textile artisan portrait', 'colorful yarn skeins',
  'fabric dyeing', 'woven basket texture'];
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36';
const ok = u => /^https:\/\/(images\.pexels\.com|cdn\.pixabay\.com)\//.test(u);

// Bing from this network ignores the query terms (returns generic or even adult results), so we use
// DuckDuckGo Images with strict SafeSearch + site: filter, and still keep only images.pexels.com / cdn.pixabay.com URLs.
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function ddg(query) {                              // DDG rate-limits bursts: space requests, back off and retry
  for (let attempt = 0; attempt < 4; attempt++) {
    await sleep(attempt ? 30000 * attempt : 15000);
    const page = await (await fetch(`https://duckduckgo.com/?q=${encodeURIComponent(query)}&iax=images&ia=images&kp=1`, { headers: { 'User-Agent': UA } })).text();
    const vqd = (page.match(/vqd=["']?([\d-]+)/) || [])[1];
    if (!vqd) continue;
    const r = await fetch(`https://duckduckgo.com/i.js?l=us-en&o=json&q=${encodeURIComponent(query)}&vqd=${vqd}&f=,,,,,&p=1`, { headers: { 'User-Agent': UA, Referer: 'https://duckduckgo.com/' } });
    const j = await r.json().catch(() => null);
    if (j && Array.isArray(j.results)) return j.results;
  }
  return [];
}
async function search(q) {
  const out = [];
  for (const site of ['pexels.com', 'pixabay.com']) {
    out.push(...(await ddg(`${q} site:${site}`)).map(x => x.image).filter(u => ok(u) && !u.includes('/videos/')));
    if (out.length >= 6) break;
  }
  return out;
}
(async () => {
  // resume: keep images already saved (from SOURCES.txt), skip their queries
  const seen = new Set(), saved = [];
  const srcFile = path.join(dir, 'SOURCES.txt');
  if (fs.existsSync(srcFile)) for (const line of fs.readFileSync(srcFile, 'utf8').trim().split('\n').filter(Boolean)) {
    const [file, q, u] = line.split('\t');
    if (!fs.existsSync(path.join(dir, file))) continue;
    seen.add(crypto.createHash('md5').update(fs.readFileSync(path.join(dir, file))).digest('hex'));
    saved.push({ n: file.replace('.jpg', ''), q, u });
  }
  if (saved.length) console.log(`resume with ${saved.length} saved`);
  for (const q of process.env.FALLBACK_ONLY ? [] : QUERIES) {     // FALLBACK_ONLY=1 skips the (rate-limited) search
    if (saved.some(s => s.q === q)) continue;
    if (saved.length >= 12) break;
    let urls = [];
    try { urls = await search(q); } catch (e) { console.log('search fail', q, e.message); continue; }
    console.log(`${q}: ${urls.length} pexels/pixabay hits`);
    for (let u of urls.slice(0, 4)) {
      if (saved.length >= 12) break;
      if (u.includes('images.pexels.com')) u = u.split('?')[0] + '?auto=compress&cs=tinysrgb&w=1400';
      try {
        const r = await fetch(u, { headers: { 'User-Agent': UA } });
        if (!r.ok) continue;
        const buf = Buffer.from(await r.arrayBuffer());
        if (buf.length < 20000) continue;
        const md5 = crypto.createHash('md5').update(buf).digest('hex');
        if (seen.has(md5)) continue;
        const n = String(saved.length + 1).padStart(2, '0');
        const raw = path.join(tmp, n + '.src'), out = path.join(dir, n + '.jpg');
        fs.writeFileSync(raw, buf);
        const c = spawnSync(ffmpeg, ['-y', '-loglevel', 'error', '-i', raw, '-vf', 'scale=900:1200:force_original_aspect_ratio=increase,crop=900:1200', '-q:v', '3', out]);
        if (c.status !== 0 || !fs.existsSync(out)) continue;
        const outMd5 = crypto.createHash('md5').update(fs.readFileSync(out)).digest('hex');
        if (seen.has(outMd5)) { fs.unlinkSync(out); continue; }
        seen.add(md5); seen.add(outMd5);
        saved.push({ n, q, u });
        console.log(`  saved ${n}.jpg  <- ${u}`);
        break;                                     // one per query keeps the set varied
      } catch (e) { /* try next */ }
    }
  }
  // fallback: Pexels/Pixabay URLs returned by earlier successful DDG searches (weaving loom / batik / yarn spools),
  // used when the search endpoint is rate-limiting. Same download + md5 de-dupe path.
  const FALLBACK = [
    ['weaving loom', 'https://images.pexels.com/photos/4219650/pexels-photo-4219650.jpeg'],
    ['weaving loom', 'https://images.pexels.com/photos/6634458/pexels-photo-6634458.jpeg'],
    ['weaving loom', 'https://images.pexels.com/photos/18340831/pexels-photo-18340831.jpeg'],
    ['batik fabric', 'https://images.pexels.com/photos/37883229/pexels-photo-37883229.jpeg'],
    ['batik fabric', 'https://images.pexels.com/photos/35243720/pexels-photo-35243720.jpeg'],
    ['batik fabric', 'https://images.pexels.com/photos/34161593/pexels-photo-34161593.jpeg'],
    ['yarn spools', 'https://cdn.pixabay.com/photo/2015/09/21/01/15/yarn-949146_960_720.jpg'],
    ['yarn spools', 'https://cdn.pixabay.com/photo/2013/06/10/17/37/yarn-126963_1280.jpg'],
    ['silk yarn', 'https://cdn.pixabay.com/photo/2013/10/16/22/43/silk-196543_1280.jpg'],
    ['jute spool', 'https://cdn.pixabay.com/photo/2015/04/03/09/28/coil-704749_960_720.jpg'],
  ];
  for (const [q, u0] of FALLBACK) {
    if (saved.length >= 12) break;
    if (saved.some(s => s.u.split('?')[0] === u0)) continue;
    const u = u0.includes('pexels') ? u0 + '?auto=compress&cs=tinysrgb&w=1400' : u0;
    try {
      const r = await fetch(u, { headers: { 'User-Agent': UA } });
      if (!r.ok) { console.log('  fallback', r.status, u0); continue; }
      const buf = Buffer.from(await r.arrayBuffer());
      const md5 = crypto.createHash('md5').update(buf).digest('hex');
      if (buf.length < 20000 || seen.has(md5)) continue;
      const n = String(saved.length + 1).padStart(2, '0'), raw = path.join(tmp, n + '.src'), out = path.join(dir, n + '.jpg');
      fs.writeFileSync(raw, buf);
      const c = spawnSync(ffmpeg, ['-y', '-loglevel', 'error', '-i', raw, '-vf', 'scale=900:1200:force_original_aspect_ratio=increase,crop=900:1200', '-q:v', '3', out]);
      if (c.status !== 0) continue;
      seen.add(md5); saved.push({ n, q, u }); console.log(`  saved ${n}.jpg  <- ${u} (fallback)`);
    } catch (e) { console.log('  fallback fail', u0, e.message); }
  }
  fs.rmSync(tmp, { recursive: true, force: true });
  fs.writeFileSync(path.join(dir, 'SOURCES.txt'), saved.map(s => `${s.n}.jpg\t${s.q}\t${s.u}`).join('\n') + '\n');
  console.log(`total ${saved.length}/12`);
})();
