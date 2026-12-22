// Prepara il gioco da mettere su un sito (Cloudflare): node strumenti/web.mjs → cartella web/. Solo file fermi, nessun server.
import fs from 'node:fs'; import path from 'node:path'; import { createHash } from 'node:crypto'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const Q = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), W = path.join(Q, 'web'), no = (f) => !path.basename(f).startsWith('.');
execFileSync(process.execPath, [path.join(Q, 'strumenti/valida.mjs')], { stdio: 'inherit' });
fs.rmSync(W, { recursive: true, force: true }); fs.mkdirSync(W); for (const c of ['index.html', 'app.webmanifest', 'js', 'css', 'img', 'font', 'contenuti']) fs.cpSync(path.join(Q, c), path.join(W, c), { recursive: true, filter: no });
const file = fs.readdirSync(W, { recursive: true }).map(String).filter((f) => fs.statSync(path.join(W, f)).isFile()).sort(), im = (f) => createHash('sha256').update(fs.readFileSync(path.join(W, f))).digest('hex').slice(0, 12), elenco = Object.fromEntries(file.map((f) => [f.split(path.sep).join('/'), im(f)]));
const vers = createHash('sha256').update(JSON.stringify(elenco)).digest('hex').slice(0, 12);
fs.writeFileSync(path.join(W, 'sw.js'), `// Tiene il gioco nel dispositivo, così va anche senza rete. Un aggiornamento riscarica solo i file cambiati ed entra tutto insieme.
const V = 'albori-${vers}', F = ${JSON.stringify(elenco)};
const url = (f) => new URL(f === 'index.html' ? './' : f, self.registration.scope).href;
self.addEventListener('install', (e) => e.waitUntil((async () => { const c = await caches.open(V), vecchie = (await caches.keys()).filter((k) => k.startsWith('albori-') && k !== V), giu = Object.entries(F);
  const uno = async ([f, h]) => { const u = url(f); if ((await c.match(u))?.headers.get('x-impronta') === h) return; let r; for (const k of vecchie) { const q = await (await caches.open(k)).match(u); if (q?.headers.get('x-impronta') === h) { r = q; break; } } r ||= await fetch(u, { cache: 'no-cache' }); if (!r.ok) throw new Error(f + ' ' + r.status); const t = new Headers({ 'content-type': r.headers.get('content-type') || '', 'x-impronta': h }); await c.put(u, new Response(await r.blob(), { headers: t })); };
  await Promise.all(Array.from({ length: 4 }, async () => { while (giu.length) await uno(giu.shift()); })); })()));
self.addEventListener('activate', (e) => e.waitUntil((async () => { for (const k of await caches.keys()) if (k.startsWith('albori-') && k !== V) await caches.delete(k); await self.clients.claim(); })()));
self.addEventListener('message', (e) => { if (e.data === 'entra') self.skipWaiting(); });
self.addEventListener('fetch', (e) => { const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return; u.search = ''; u.hash = ''; e.respondWith(caches.open(V).then((c) => c.match(u.href)).then((r) => r || fetch(e.request))); });
`);
fs.writeFileSync(path.join(W, '_headers'), "/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: no-referrer\n  Content-Security-Policy: default-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; worker-src 'self'; connect-src 'self' https://aulwyvfudfqtnrcrrkpq.supabase.co\n  Cache-Control: no-cache\n");
const peso = file.reduce((s, f) => s + fs.statSync(path.join(W, f)).size, 0); console.log(`web/ pronta: ${file.length} file, ${(peso / 1e6).toFixed(1)} MB, versione ${vers}`);
