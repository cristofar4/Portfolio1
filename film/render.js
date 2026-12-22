// node render.js <out folder> <w> <h> <q> <frames: a..b[:step] or comma list> [label]
// Serves the film page itself, then develops the frames one by one into numbered JPEGs.
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const [, , out, w = 1920, h = 1080, q = 1, spec = '0-0', label = ''] = process.argv, ROOT = path.join(__dirname, 'eng');
const LEAD = 240, L = spec.split(',').flatMap(s => { const m = /^(-?\d+)(?:\.\.(-?\d+))?(?::(\d+))?$/.exec(s.trim()), a = +m[1], b = m[2] === undefined ? a : +m[2], o = []; for (let i = a; i <= b; i += +(m[3] || 1)) o.push(i); return o; }); // story frames: 0 = the first frame after the opening, which runs from -240 to -1
const M = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.png': 'image/png', '.ttf': 'font/ttf', '.woff2': 'font/woff2' };
fs.mkdirSync(out, { recursive: true });
const srv = http.createServer((req, res) => {
  const u = decodeURIComponent(req.url.split('?')[0]);
  if (req.method === 'POST') { const f = path.join(out, path.basename(u)), c = []; req.on('data', d => c.push(d)); req.on('end', () => { fs.writeFileSync(f + '.part', Buffer.concat(c)); fs.renameSync(f + '.part', f); res.end('ok'); }); return; }
  const f = path.join(/^\/(cap|plates)\//.test(u) ? __dirname : ROOT, path.normalize(u)); if (!f.startsWith(__dirname)) { res.statusCode = 403; return res.end(); }
  fs.readFile(f, (e, d) => { if (e) { res.statusCode = 404; return res.end(); } res.setHeader('content-type', M[path.extname(f)] || 'application/octet-stream'); res.end(d); });
});
srv.listen(0, '127.0.0.1', async () => {
  const P = srv.address().port, b = await chromium.launch({ env: { ...process.env, EGL_PLATFORM: 'surfaceless', LIBGL_ALWAYS_SOFTWARE: '1', GALLIUM_DRIVER: 'llvmpipe', LP_NUM_THREADS: process.env.LPT || '4' }, args: ['--use-gl=angle', '--use-angle=gl-egl', '--ignore-gpu-blocklist', '--disable-gpu-watchdog'] });
  const p = await b.newPage({ viewport: { width: 800, height: 600 } }); const seen = new Set();
  p.on('console', m => { if (['error', 'warning'].includes(m.type())) { const s = m.text().slice(0, 900); if (!seen.has(s) && seen.size < 12) { seen.add(s); console.log('[page]', s); } } }); p.on('pageerror', e => console.log('[page error]', e.message.slice(0, 600)));
  await p.goto(`http://127.0.0.1:${P}/film.html?w=${w}&h=${h}&q=${q}${process.env.XQ || ''}`); await p.waitForFunction(() => window.film && (film.ok || film.err), null, { timeout: 20000 }); const er = await p.evaluate(() => film.err); if (er) { console.log('fonts', er); process.exit(1); }
  const t0 = Date.now(); let n = 0;
  for (const f of L) {
    const name = String(f + LEAD).padStart(5, '0') + '.jpg'; if (process.env.SKIP && fs.existsSync(path.join(out, name))) continue; const a = Date.now();
    try { await p.evaluate(([f, u]) => film.send(f, u), [f, `/put/${name}`]); } catch (e) { console.log('frame', f, 'FAILED', e.message.slice(0, 500)); process.exitCode = 1; break; }
    n++; if (L.length <= 12 || n % 30 === 0) console.log(label, 'frame', f, ((Date.now() - a) / 1000).toFixed(2) + 's', 'avg', ((Date.now() - t0) / n / 1000).toFixed(2) + 's');
  }
  await b.close(); srv.close();
});
