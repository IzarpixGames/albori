// Dove sono e dove vado: la mappa di chi è sceso, le frecce ai bordi dello schermo, il segnaposto e i primi passi.
import * as G from '../sim/giocatore.js'; import { L, idx, dist, lim } from '../sim/base.js'; import { COLORI } from './disegno.js'; import { escape as E } from './testi.js'; import * as Q from '../sim/richieste.js'; import * as Im from '../sim/imprese.js';

const $ = (s) => document.querySelector(s), SCURO = '#21122f', CREMA = '#fff1dc', BRACE = '#ffb765', CORALLO = '#ff7a45', ACQUA = '#63d6bf', LILLA = '#cdb4e6';
export const ICONE = { bimbo: 'u3_14', bestia: 'u3_15', cura: 'u3_16', voce: 'u3_13', cibo: 'u2_cibo', mat: 'u2_materiali' };

// q: quello di creaGiu. o: { io, ferma(), entra(), azione(a) }
export function creaOrienta(q, o) {
  let segna = null, manca = null, frecce = [], vicini = { t: -1e9, l: new Map() }, base = null, baseT = -1, carta = null, passi = null, conta = 0;
  const cv = $('#mappa');
  const azzera = () => { segna = null; manca = null; passi = null; frecce = []; vicini.t = -1e9; };

  // ---- dove si trova una cosa: la pianta, la roccia o il cespuglio più vicino che la dà ----
  function dove(w, R, p, r) {
    const v = w._.vil.get(p.v), z = w._.zona[idx(p.x | 0, p.y | 0)]; let m = null, md = 1e9;
    for (const n of w._.nodoA.values()) { const d = R.nodi[n.k]; if (!d || d.decoro || n.cep || n.a < 1 || !d.da || (d.serve && !v?.sa[d.serve])) continue; if (r === 'cibo' ? !Object.keys(d.da).some((k) => R.risorse[k]?.tipo === 'cibo') : !(r in d.da)) continue; const s = dist(n.x + 0.5, n.y + 0.5, p.x, p.y); if (s < md && (d.attivita === 'pesca' ? s < 40 : w._.zona[idx(n.x, Math.min(L - 1, n.y + 1))] === z)) { md = s; m = n; } } return m && { x: m.x + 0.5, y: m.y + 0.6, n: m };
  }
  const trova = (w, R, p, r) => { const t = performance.now(); if (t - vicini.t > 900) { vicini.t = t; vicini.l.clear(); } if (!vicini.l.has(r)) vicini.l.set(r, dove(w, R, p, r)); return vicini.l.get(r); };
  const haDi = (R, p, r) => (r === 'cibo' ? Object.keys(p.sacco || {}).reduce((s, k) => s + (R.risorse[k]?.tipo === 'cibo' ? p.sacco[k] : 0), 0) : p.sacco?.[r] || 0);
  function cerca(r, n) { const w = q.w(), p = o.io(); if (!p) return false; vicini.t = -1e9; if (!trova(w, q.R(), p, r)) return false; manca = { r, n }; return true; }

  // ---- i primi passi ----
  const STRADA = { popolo: ['cammina', 'raccogli', 'ascolta', 'carta'], solo: ['cammina', 'legno', 'riparo', 'carta', 'gente'] };
  function comincia(solo) { const k = solo ? 'solo' : 'popolo'; if (q.prefs['passi_' + k]) return; const p = o.io(); passi = { k, i: 0, x: p.x, y: p.y, sac: G.peso(p) }; }
  const finisci = () => { if (passi) q.ricorda('passi_' + passi.k, true); passi = null; };
  function offertaVicina(w, p) { let m = null, md = 60; for (const f of w.offerte || []) { const c = w._.id.get(f.chi); if (!c || c.dentro || c.nave || c.morto) continue; const d = dist(c.x, c.y, p.x, p.y); if (d < md) { md = d; m = c; } } return m; }
  function passo(w, R, p) { // a che punto è, e che cosa indicare
    if (!passi) return null; const k = STRADA[passi.k][passi.i]; if (!k) { finisci(); return null; } const tocco = matchMedia('(pointer:coarse)').matches; let ok = false, s = '', m = null, ic = 'u_idea';
    if (k === 'cammina') { s = tocco ? 'Tieni premuto dove vuoi andare' : 'Cammina con le frecce, o tieni premuto'; ok = dist(p.x, p.y, passi.x, passi.y) > 3; }
    if (k === 'raccogli') { s = 'Raccogli da mangiare'; ic = 'u_cesto'; m = trova(w, R, p, 'cibo'); ok = G.peso(p) > passi.sac + 0.4 || !m; }
    if (k === 'ascolta') { s = 'Ascolta chi ha un «!»'; ic = 'u3_12'; m = offertaVicina(w, p); ok = (p.imp || []).length > 0; }
    if (k === 'legno') { s = `Raccogli legno: ${Math.min(6, Math.floor(p.sacco.legno || 0))}/6`; ic = 'i_ascia'; m = trova(w, R, p, 'legno'); ok = (p.sacco.legno || 0) >= 6 || !m; }
    if (k === 'riparo') { s = 'Costruisci un riparo'; ic = 'u_lavoro'; ok = w.edifici.some((e) => e.v === p.v && e.fatto); }
    if (k === 'carta') { s = tocco ? 'Tocca la mappa' : 'Apri la mappa (N)'; ic = 'u_mondo'; ok = carta === 0; }
    if (k === 'gente') { s = 'Trova un popolo, o fondane uno'; ic = 'u_gente'; const v = vicinato(w, p)[0]; m = v && { x: v.x, y: v.y + 2 }; ok = p.v !== G.SOLO || !v || dist(v.x, v.y, p.x, p.y) < 10; }
    if (ok) { passi.i++; passi.sac = G.peso(p); if (passi.i >= STRADA[passi.k].length) finisci(); return null; } return { s, m, ic };
  }
  const vicinato = (w, p) => w.villaggi.filter((v) => !v.al && w._.pop.get(v.id)?.length && w._.zona[idx(v.x, v.y)] === w._.zona[idx(p.x | 0, p.y | 0)]).sort((a, b) => dist(a.x, a.y, p.x, p.y) - dist(b.x, b.y, p.x, p.y));

  // ---- tutto quello verso cui si può andare ----
  function casa(w, p) { const e = p.casa && w._.ed.get(p.casa); if (e?.fatto) return { x: e.x + e.w / 2, y: e.y + e.h + 0.4 }; const v = p.v !== G.SOLO && w._.vil.get(p.v); return v ? { x: v.x + 0.5, y: v.y + 2.5 } : null; }
  function mete(w, R, p) {
    const l = [], metti = (x) => x.m && l.push({ x: x.m.x, y: x.m.y, ...x }); if (segna) l.push({ x: segna.x, y: segna.y, k: 'segno', c: CORALLO });
    for (const i of p.imp || []) { let m = Q.meta(w, R, p, i); if (!m && i.r) m = trova(w, R, p, i.r); if (!m && i.k === 'bimbo') { const b = w._.id.get(i.q); if (b) m = zona(b); } metti({ m, k: 'imp', c: BRACE, ic: ICONE[i.k] }); }
    if (p.impresa) { let m = Im.meta(w, R, p); if (!m && p.impresa.k === 'fame') m = trova(w, R, p, 'cibo'); if (m) metti({ m, k: 'impresa', c: CORALLO, ic: Im.icona(p.impresa) }); }
    if (manca) { if (haDi(R, p, manca.r) >= manca.n) manca = null; else metti({ m: trova(w, R, p, manca.r), k: 'manca', c: BRACE, ic: R.risorse[manca.r]?.icona }); }
    if (!p.int) { let b = null, bd = 46; for (const o of w.pirati || []) if (o.hp > 0 && !o.mio && o.s !== 'tana') { const d = dist(o.x, o.y, p.x, p.y); if (d < bd) { bd = d; b = o; } } if (b) metti({ m: b, k: 'pirata', c: CORALLO, ic: 'vo_18' }); let mia = null, md = 1e9; for (const o of [...(w.mezzi || []), ...(w.pirati || []), ...(w.carri || [])]) if (o.mio === p.id && !o.chi && o.hp !== 0) { const d = dist(o.x, o.y, p.x, p.y); if (d > 7 && d < md) { md = d; mia = o; } } if (mia) metti({ m: mia, k: 'mezzo', c: ACQUA, ic: 'vo_19' }); }
    const g = passo(w, R, p); if (g?.m) metti({ m: g.m, k: 'passo', c: ACQUA, ic: g.ic }); const h = casa(w, p); if (h && dist(h.x, h.y, p.x, p.y) > 9) metti({ m: h, k: 'casa', c: ACQUA });
    if (!(p.imp?.length > 2)) { let n = 0; for (const f of (w.offerte || [])) { const c = w._.id.get(f.chi); if (!c || c.dentro || c.nave || c.morto || n > 1 || c === g?.m || dist(c.x, c.y, p.x, p.y) > 38) continue; n++; metti({ m: c, k: 'chiede', c: LILLA, ic: 'u3_12', a: { id: 'ascolta', c: 'gente', b: c.id } }); } } return { l, g };
  }
  // un bambino perso si cerca in una zona, non in un punto preciso
  const zona = (b) => ({ x: b.x + ((b.id * 7) % 9) - 4, y: b.y + ((b.id * 5) % 7) - 3 });

  // ---- le frecce ai bordi ----
  function disegna(g, X, Y, W, H, dpr, sotto) {
    const w = q.w(), p = o.io(), t = performance.now(); if (!p) return; const { l, g: gu } = mete(w, q.R(), p); chip(w, q.R(), p, gu); frecce = []; const px = X(p.x), py = Y(p.y - 0.6), r = 21 * dpr, basso = H - sotto * dpr, x0 = 34 * dpr, x1 = W - 34 * dpr, y0 = (W < 1130 * dpr ? 162 : 104) * dpr, y1 = basso - 26 * dpr;
    for (const m of l) {
      const x = X(m.x), y = Y(m.y); if (x > 12 * dpr && x < W - 12 * dpr && y > 70 * dpr && y < basso + 10 * dpr) { if (m.k === 'chiede' || m.k === 'pirata' || (m.k === 'imp' && m.m.st)) continue; const s = Math.sin(t / 200) * 3 * dpr; punta(g, x, y - (m.k === 'casa' ? 0 : 44) * dpr + s, Math.PI / 2, m.c, dpr * 1.7); if (m.k === 'segno') { g.strokeStyle = m.c; g.lineWidth = 2.5 * dpr; g.beginPath(); g.ellipse(x, y, 17 * dpr, 7 * dpr, 0, 0, 7); g.stroke(); } continue; }
      const dx = x - px, dy = y - py, k = Math.min(dx > 0 ? (x1 - px) / dx : dx < 0 ? (x0 - px) / dx : 9, dy > 0 ? (y1 - py) / dy : dy < 0 ? (y0 - py) / dy : 9); let a = px + dx * k, b = py + dy * k; const ang = Math.atan2(dy, dx), lato = Math.abs(a - x0) < 1 || Math.abs(a - x1) < 1;
      for (let n = 0; n < 6; n++) { const f = frecce.find((f) => Math.abs(f.a - a) < 48 * dpr && Math.abs(f.b - b) < 58 * dpr); if (!f) break; if (lato) b = f.b + 60 * dpr; else a = f.a + 52 * dpr; } a = lim(a, x0, x1); b = lim(b, y0, y1);
      if (a > W - 190 * dpr && b < 330 * dpr) { a = W - 210 * dpr; } frecce.push({ a, b, m }); // lì c'è la mappa
      g.globalAlpha = 0.94; g.fillStyle = SCURO; g.beginPath(); g.arc(a, b, r, 0, 7); g.fill(); g.globalAlpha = 1; g.strokeStyle = m.c; g.lineWidth = 2.5 * dpr; g.stroke(); punta(g, a + Math.cos(ang) * (r + 9 * dpr), b + Math.sin(ang) * (r + 9 * dpr), ang, m.c, dpr);
      if (m.k === 'casa') tetto(g, a, b, dpr, m.c); else if (m.k === 'segno') bandiera(g, a, b, dpr); else { const A = q.dis.a[m.ic]; if (A) q.dis.sp(m.ic, Math.round(a), Math.round(b + 13 * dpr), 26 * dpr / Math.max(A[2], A[3]), 0, 1); }
      const n = Math.round(dist(m.x, m.y, p.x, p.y)); g.font = `700 ${14 * dpr}px Alegreya Sans`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 4 * dpr; g.strokeStyle = SCURO; g.lineJoin = 'round'; g.strokeText(n, a, b + r + 4 * dpr); g.fillStyle = CREMA; g.fillText(n, a, b + r + 4 * dpr);
    }
  }
  function punta(g, x, y, a, c, d) { g.save(); g.translate(x, y); g.rotate(a); for (const [k, z] of [[SCURO, 9], [c, 6]]) { g.fillStyle = k; g.beginPath(); g.moveTo(z * d, 0); g.lineTo(-z * 0.7 * d, z * d); g.lineTo(-z * 0.7 * d, -z * d); g.fill(); } g.restore(); }
  function tetto(g, x, y, d, c) { g.fillStyle = c; g.beginPath(); g.moveTo(x, y - 11 * d); g.lineTo(x + 12 * d, y); g.lineTo(x - 12 * d, y); g.fill(); g.fillRect(x - 8 * d, y, 16 * d, 9 * d); g.fillStyle = SCURO; g.fillRect(x - 2.5 * d, y + 2 * d, 5 * d, 7 * d); }
  function bandiera(g, x, y, d) { g.fillStyle = CREMA; g.fillRect(x - 7 * d, y - 11 * d, 3 * d, 22 * d); g.fillStyle = CORALLO; g.fillRect(x - 4 * d, y - 11 * d, 12 * d, 9 * d); }
  // toccare una freccia porta lì
  function tocca(mx, my) { const f = frecce.find((f) => Math.hypot(f.a - mx, f.b - my) < 30 * q.ui.dpr); if (!f) return false; if (f.m.a) { if (!G.manda(q.w(), q.R(), o.io(), f.m.a)) vai(f.m); } else vai(f.m); return true; }

  // ---- il segnaposto ----
  function vai(m, soloSegno) { segna = { x: m.x, y: m.y, va: !soloSegno, no: 0 }; if (!soloSegno) cammina(); }
  function cammina() { const w = q.w(), p = o.io(); if (!segna?.va || !p) return; if (q.ui.vel === 0) q.velocita(1); if (!G.manda(w, q.R(), p, { x: segna.x, y: segna.y })) { if (++segna.no > 2) { segna.va = false; q.avviso({ k: 'guida', p: 2, s: 'A piedi non ci si arriva da qui.' }); } } }
  function segue() { // ogni tanto: si è arrivati? ci si è fermati per strada?
    const w = q.w(), p = o.io(); if (!segna || !p) return; if (dist(segna.x, segna.y, p.x, p.y) < 1.8) { segna = null; return; } if (segna.va && !p.via && !w._.mano && !p.f && p.st === 'fermo' && ++conta % 3 === 0) { if (dist(p.x, p.y, segna.ux ?? -9, segna.uy ?? -9) < 0.5) segna.no++; segna.ux = p.x; segna.uy = p.y; if (segna.no > 3) { if (dist(segna.x, segna.y, p.x, p.y) < 5) segna = null; else segna.va = false; return; } cammina(); }
  }
  const aMano = () => { if (segna) segna.va = false; };

  // ---- la cosa da fare adesso, in cima agli impegni ----
  let testo = ''; const chip = (w, R, p, g) => { testo = (g ? `<div class="impegno primi">${q.ic(g.ic, 28)}<span>${E(g.s)}</span><button data-passi aria-label="Non mi serve">×</button></div>` : '') + (manca ? `<div class="impegno">${q.ic(R.risorse[manca.r].icona, 28)}<span>${E(R.risorse[manca.r].nome)}: ${Math.floor(haDi(R, p, manca.r))}/${manca.n}</span><button data-manca aria-label="Lascia perdere">×</button></div>` : ''); };
  const clic = (e) => { if (e.target.closest('[data-passi]')) return finisci(), true; if (e.target.closest('[data-manca]')) return (manca = null), true; return false; };

  // ---- la mappa ----
  function fondo(w) { if (!base || w.t - baseT > 2500 || w.t < baseT || base.w !== w) { base = { c: q.mappina(w), w }; baseT = w.t; const g = base.c.getContext('2d'); if (w.strade) { g.fillStyle = '#8b8092'; for (let i = 0; i < L * L; i++) if (w.strade[i]) g.fillRect(i % L, (i / L) | 0, 1, 1); } } return base.c; }
  function dipingi(g, S, cx, cy, lato, d, nomi) {
    const w = q.w(), p = o.io(), k = S / lato, X = (x) => (x - cx) * k + S / 2, Y = (y) => (y - cy) * k + S / 2, qui = (x, y, m = 0) => x > -m && y > -m && x < S + m && y < S + m; g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; g.fillStyle = '#2b3d79'; g.fillRect(0, 0, S, S); g.drawImage(fondo(w), X(0), Y(0), L * k, L * k);
    if (k > 1.1 * d) for (const e of w.edifici) { const x = X(e.x), y = Y(e.y); if (!qui(x, y, 20)) continue; const c = w._.vil.get(e.v); g.fillStyle = SCURO; g.fillRect(x - 1, y - 1, e.w * k + 2, e.h * k + 2); g.fillStyle = c ? COLORI[c.colore] || CREMA : CREMA; g.globalAlpha = 0.8; g.fillRect(x, y, e.w * k, e.h * k); g.globalAlpha = 1; }
    const occ = []; for (const v of [...w.villaggi].sort((a, b) => (b.id === p?.v) - (a.id === p?.v) || (w._.pop.get(b.id)?.length || 0) - (w._.pop.get(a.id)?.length || 0))) { if (!w._.pop.get(v.id)?.length) continue; const x = X(v.x + 0.5), y = Y(v.y + 0.5); if (!qui(x, y)) continue; const z = 4 * d; g.fillStyle = SCURO; g.fillRect(x - z - d, y - z - d, (z + d) * 2, (z + d) * 2); g.fillStyle = COLORI[v.colore]; g.fillRect(x - z, y - z, z * 2, z * 2); if (nomi) { g.font = `600 ${15 * d}px Alegreya Sans`; g.textAlign = 'center'; g.textBaseline = 'top'; const l = g.measureText(v.nome).width / 2 + 3 * d, a = lim(x, l, S - l), b = y + 7 * d; if (occ.some((o) => Math.abs(o[0] - a) < o[2] + l && Math.abs(o[1] - b) < 16 * d)) continue; occ.push([a, b, l, v]); } }
    const scritte = () => { g.font = `600 ${15 * d}px Alegreya Sans`; g.textAlign = 'center'; g.textBaseline = 'top'; g.lineWidth = 4 * d; g.lineJoin = 'round'; for (const [a, b, , v] of occ) { g.strokeStyle = SCURO; g.strokeText(v.nome, a, b); g.fillStyle = v.id === p?.v ? BRACE : CREMA; g.fillText(v.nome, a, b); } };
    if (!p) return scritte(); for (const m of mete(w, q.R(), p).l.reverse()) { let x = X(m.x), y = Y(m.y); if (!qui(x, y)) { if (nomi) continue; const a = Math.atan2(y - S / 2, x - S / 2), z = S / 2 - 8 * d, f = Math.min(z / Math.abs(Math.cos(a)), z / Math.abs(Math.sin(a))); punta(g, S / 2 + Math.cos(a) * f, S / 2 + Math.sin(a) * f, a, m.c, d * 0.8); continue; } if (m.k === 'casa') { g.fillStyle = SCURO; g.beginPath(); g.arc(x, y, 14 * d * (nomi ? 1 : 0.7), 0, 7); g.fill(); tetto(g, x, y, d * (nomi ? 0.85 : 0.6), m.c); } else if (m.k === 'segno') { g.fillStyle = SCURO; g.beginPath(); g.arc(x, y, 14 * d * (nomi ? 1 : 0.7), 0, 7); g.fill(); bandiera(g, x, y, d * (nomi ? 0.8 : 0.55)); } else { g.fillStyle = SCURO; g.beginPath(); g.arc(x, y, 6.5 * d, 0, 7); g.fill(); g.fillStyle = m.c; g.beginPath(); g.arc(x, y, 4.5 * d, 0, 7); g.fill(); } }
    scritte(); const x = X(p.x), y = Y(p.y), r = (nomi ? 8 : 6) * d; g.fillStyle = CREMA; g.beginPath(); g.arc(x, y, r + 2.5 * d, 0, 7); g.fill(); g.fillStyle = CORALLO; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  }
  function piccola() { const p = o.io(); if (!p) return; const d = 2; if (cv.width !== 160 * d) cv.width = cv.height = 160 * d; dipingi(cv.getContext('2d'), cv.width, p.x, p.y, Math.min(110, L), d, false); }
  function apri() {
    const w = q.w(), p = o.io(), D = $('#finestra'); if (!p || D.open) return; const V = Math.min(110, L), S = { x: p.x, y: p.y, lato: Math.min(L, 220), s: segna && { x: segna.x, y: segna.y } }; carta = 1; o.ferma();
    D.innerHTML = `<div class="testa"><h2>Mappa ${q.info('Il cerchio corallo sei tu, il tetto è casa tua. Tocca un punto per scegliere dove andare, trascina per spostarti. Anche le frecce ai bordi dello schermo si possono toccare: il numero dice quanti passi mancano.')}</h2><div class="scelte"><button data-l="${V}">Vicino</button><button data-l="${Math.min(L, 220)}">Regione</button>${L > 220 ? `<button data-l="${L}">Mondo</button>` : ''}</div><button class="x" data-no aria-label="Chiudi">×</button></div><canvas></canvas><div class="piede"><span></span><button class="piccolo" data-segna>Segna</button><button class="piccolo si" data-vai>Cammina fin lì</button></div>`; D.classList.add('carta');
    const c = D.querySelector('canvas'), g = c.getContext('2d'), d = Math.min(2, devicePixelRatio || 1), lato = () => c.getBoundingClientRect().width; D.showModal(); document.activeElement?.blur(); const m = Math.floor(Math.min(D.clientWidth - 32, innerHeight * 0.92 - D.querySelector('.testa').offsetHeight - D.querySelector('.piede').offsetHeight - 52)); c.style.width = c.style.height = m + 'px'; c.width = c.height = m * d;
    const nome = () => { if (!S.s) return ''; const v = w.villaggi.find((v) => w._.pop.get(v.id)?.length && dist(v.x, v.y, S.s.x, S.s.y) < 6), n = Math.round(dist(p.x, p.y, S.s.x, S.s.y)); return `${v ? `<b>${E(v.nome)}</b> ` : ''}${n} passi`; };
    const rifai = () => { const h = S.lato / 2; S.x = S.lato >= L ? L / 2 : lim(S.x, h - 8, L - h + 8); S.y = S.lato >= L ? L / 2 : lim(S.y, h - 8, L - h + 8); dipingi(g, c.width, S.x, S.y, S.lato, d, true); if (S.s) { const k = c.width / S.lato, x = (S.s.x - S.x) * k + c.width / 2, y = (S.s.y - S.y) * k + c.height / 2; g.strokeStyle = SCURO; g.lineWidth = 6 * d; g.beginPath(); g.arc(x, y, 13 * d, 0, 7); g.stroke(); g.strokeStyle = CREMA; g.lineWidth = 3 * d; g.stroke(); } D.querySelector('.piede span').innerHTML = nome(); D.querySelectorAll('.piede button').forEach((b) => (b.disabled = !S.s)); D.querySelectorAll('[data-l]').forEach((b) => b.classList.toggle('si', +b.dataset.l === S.lato)); };
    let t = null; c.onpointerdown = (e) => { c.setPointerCapture(e.pointerId); t = { x: e.offsetX, y: e.offsetY, cx: S.x, cy: S.y, m: 0 }; }; c.onpointermove = (e) => { if (!t) return; const k = S.lato / lato(), a = e.offsetX - t.x, b = e.offsetY - t.y; t.m = Math.max(t.m, Math.hypot(a, b)); if (t.m > 7) { S.x = t.cx - a * k; S.y = t.cy - b * k; rifai(); } }; c.onpointercancel = () => (t = null);
    c.onpointerup = (e) => { const f = t; t = null; if (!f || f.m > 7) return; const k = S.lato / lato(); let x = S.x + (e.offsetX - lato() / 2) * k, y = S.y + (e.offsetY - lato() / 2) * k; const r = 16 * k; let bd = r; for (const v of [...w.villaggi.filter((v) => w._.pop.get(v.id)?.length).map((v) => ({ x: v.x + 0.5, y: v.y + 2.5 })), ...mete(w, q.R(), p).l]) { const z = dist(v.x, v.y, x, y); if (z < bd) { bd = z; S.s = { x: v.x, y: v.y }; } } if (bd === r) S.s = { x: lim(x, 1, L - 2), y: lim(y, 1, L - 2) }; rifai(); };
    const via = () => D.close(); D.addEventListener('close', () => { D.classList.remove('carta'); carta = 0; }, { once: true }); D.querySelector('[data-no]').onclick = via; D.querySelectorAll('[data-l]').forEach((b) => (b.onclick = () => { S.lato = +b.dataset.l; if (S.lato < L && !S.s) { S.x = p.x; S.y = p.y; } rifai(); })); D.querySelector('[data-segna]').onclick = () => { vai(S.s, true); via(); }; D.querySelector('[data-vai]').onclick = () => { via(); vai(S.s); }; rifai();
  }
  return { vai, azzera, cerca, comincia, disegna, tocca, segue, aMano, chip: () => testo, primi: () => !!passi, clic, piccola, apri };
}
