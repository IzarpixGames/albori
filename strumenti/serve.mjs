// Piccolo server locale: serve il gioco e tiene i mondi in file sul Mac. Nessuna dipendenza, nessuna rete.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import { execFile } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const RADICE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), PORTA = +(process.env.PORTA || 4827);
const DATI = process.env.ALBORI_DATI || path.join(os.homedir(), 'Library/Application Support/Albori'), MONDI = path.join(DATI, 'mondi'), CESTINO = path.join(DATI, 'cestino');
fs.mkdirSync(MONDI, { recursive: true }); fs.mkdirSync(CESTINO, { recursive: true });
const TIPI = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8', json: 'application/json; charset=utf-8', png: 'image/png', jpg: 'image/jpeg', woff2: 'font/woff2', svg: 'image/svg+xml', webmanifest: 'application/manifest+json' };
const APERTI = ['index.html', 'app.webmanifest', 'js', 'css', 'img', 'font', 'contenuti'];
const scrivi = (f, s) => { fs.writeFileSync(f + '.tmp', s); if (fs.existsSync(f)) fs.copyFileSync(f, f + '.bak'); fs.renameSync(f + '.tmp', f); };
const J = (r, c, o) => { r.writeHead(c, { 'content-type': TIPI.json, 'cache-control': 'no-store' }); r.end(JSON.stringify(o)); };

const stessa = (q) => { const o = q.headers.origin; if (!o) return true; try { return new URL(o).host === q.headers.host; } catch { return false; } };
// se il riassunto di un mondo si perde, si rifà dal mondo stesso
const riassumi = (f) => { const w = JSON.parse(fs.readFileSync(path.join(MONDI, f), 'utf8')), vivi = new Set(w.gente.map((p) => p.v)); return { id: w.id, nome: w.nome, modo: w.modo, continua: w.continua, visto: w.visto || 0, anno: Math.floor(w.t / ((w.gps || 1) * 1920)) + 1, gente: w.gente.length, popoli: vivi.size, scoperte: Object.keys(w.primi).length, era: '', creato: w.creato }; };
const elenco = () => fs.readdirSync(MONDI).filter((f) => /^[a-z0-9]{3,40}\.json$/.test(f)).flatMap((f) => { try { return [JSON.parse(fs.readFileSync(path.join(MONDI, f.replace('.json', '.meta.json')), 'utf8'))]; } catch { try { return [riassumi(f)]; } catch { return []; } } }).sort((a, b) => b.visto - a.visto);

const server = http.createServer((q, r) => { try { rispondi(q, r); } catch { if (!r.headersSent) J(r, 400, { errore: 'richiesta non valida' }); else r.end(); } });
function rispondi(q, r) {
  const host = (q.headers.host || '').split(':')[0]; if (host !== '127.0.0.1' && host !== 'localhost') return J(r, 403, { errore: 'solo da questo computer' });
  const u = new URL(q.url, 'http://x'), p = decodeURIComponent(u.pathname);
  if (p.startsWith('/api/')) {
    if (q.method !== 'GET' && !stessa(q)) return J(r, 403, { errore: 'origine non valida' });
    if (p === '/api/ciao') return J(r, 200, { albori: true });
    if (p === '/api/mondi') return J(r, 200, elenco());
    const m = p.match(/^\/api\/mondi\/([a-z0-9]{3,40})$/); if (!m) return J(r, 404, {}); const f = path.join(MONDI, m[1] + '.json'), fm = path.join(MONDI, m[1] + '.meta.json');
    if (q.method === 'GET') { for (const c of [f, f + '.bak']) { try { const s = fs.readFileSync(c, 'utf8'); JSON.parse(s); r.writeHead(200, { 'content-type': TIPI.json, 'cache-control': 'no-store' }); return r.end(s); } catch {} } return J(r, 404, {}); }
    if (q.method === 'DELETE') { for (const x of [f, fm]) if (fs.existsSync(x)) fs.renameSync(x, path.join(CESTINO, Date.now() + '-' + path.basename(x))); if (fs.existsSync(f + '.bak')) fs.unlinkSync(f + '.bak'); return J(r, 200, { ok: true }); }
    if (q.method === 'PUT' || q.method === 'POST') { const pz = []; let n = 0; q.on('data', (d) => { n += d.length; if (n > 60e6) q.destroy(); else pz.push(d); }); q.on('end', () => { try { const b = JSON.parse(Buffer.concat(pz).toString('utf8')); if (!b.meta || (!b.mondo && !fs.existsSync(f))) return J(r, 400, {}); if (b.mondo) scrivi(f, JSON.stringify(b.mondo)); fs.writeFileSync(fm + '.tmp', JSON.stringify(b.meta)); fs.renameSync(fm + '.tmp', fm); J(r, 200, { ok: true }); } catch (e) { J(r, 500, { errore: String(e) }); } }); return; }
    return J(r, 405, {});
  }
  const rel = p === '/' ? 'index.html' : p.slice(1), file = path.resolve(RADICE, rel); if (!APERTI.includes(path.relative(RADICE, file).split(path.sep)[0])) { r.writeHead(404); return r.end(); }
  fs.readFile(file, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TIPI[path.extname(file).slice(1)] || 'application/octet-stream', 'cache-control': 'no-cache' }); r.end(d); });
}
const url = `http://127.0.0.1:${PORTA}/`;
const apri = () => process.argv.includes('--apri') && execFile('open', [url]);
server.on('error', (e) => { if (e.code === 'EADDRINUSE') { console.log('Albori è già acceso su ' + url); apri(); setTimeout(() => process.exit(0), 300); } else throw e; });
server.listen(PORTA, '127.0.0.1', () => { console.log('Albori è acceso su ' + url); apri(); });
if (process.argv.includes('--con-app')) process.stdin.resume().on('end', () => process.exit(0)); // si spegne insieme all'app
