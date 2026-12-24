// La grotta a forma di teschio e i tesori dell'isola: trappole, quattro idoli, il capitano, e una corsa per uscire.
// w.teso = { liv: quante volte è stata vinta, v: quando si riempie di nuovo, presi: { casella: quando torna }, x, y: solo nei mondi senza isole }
// p.int.gr = { ord: ordine degli idoli, on: quelli toccati, b: porta degli idoli aperta, ch: chiave, cap: 0 dorme, 1 in piedi, 2 caduto, preso, fine: quando crolla, ris: pericoli che cadono, let: diario letto, vu: già svuotata }
// La grotta non è un edificio del mondo: luogo(w) ne finge uno, con id GROTTA, che non appartiene a nessuno.
import { L, T, ANNO, LUCE, rf, ri, lim, idx, dist } from './base.js';
import { pianta, strada, vede, libero } from './piante.js'; import { ferisci, emo } from './favilli.js'; import { racconta } from './cronaca.js';
import { metti } from './giocatore.js'; import { nascono } from './strani.js';

export const GROTTA = -7, RITORNO = 5, MOSTRI = new Set(['scheletro', 'capitano']);
const dico = (w, s, k = 'guida') => (w._.voci ||= []).push({ s, k }), isola = (w) => w.isole?.find((s) => s.tesoro), IDOLI = ['sole', 'luna', 'teschio', 'pappagallo'];
const INDIZI = { sole: 'chi porta il giorno', luna: 'chi di notte muove il mare', teschio: 'chi non ha più niente da dire', pappagallo: 'chi ripete ogni parola' };
export function luogo(w) { const m = w._; if (m.grotta) return m.grotta; const c = isola(w)?.cose?.find((c) => c[2] === 2) || (w.teso?.x !== undefined ? [w.teso.x, w.teso.y] : null); return c ? (m.grotta = { id: GROTTA, k: 'grotta', v: 0, x: c[0] - 0.5, y: c[1] - 1, w: 2, h: 2, fatto: 1, hp: 100 }) : null; }
// i mondi piccoli non hanno l'isola del tesoro: lì il teschio di pietra spunta su una riva lontana da tutti, la prima volta che qualcuno scende
export function trovaPosto(w, p) {
  sgombra(w); if (luogo(w) || w.teso?.no) return; const q = (w.teso ||= { liv: 0 }), z = w._.zona?.[idx(p.x | 0, p.y | 0)]; let b = null, bs = -1e9;
  for (let y = 6; y < L - 6; y++) for (let x = 6; x < L - 6; x++) { const i = idx(x, y); if (w._.zona?.[i] !== z || w.terra[i] <= T.ACQUA) continue; let ok = true, mare = 0; for (let b2 = -3; b2 <= 2 && ok; b2++) for (let a = -2; a <= 2; a++) { const j = idx(x + a, y + b2); if (w._.bl[j] || w.terra[j] <= T.ACQUA || w.strade?.[j]) { ok = false; break; } } if (!ok) continue; for (const [a, c] of [[5, 0], [-5, 0], [0, 5], [0, -5]]) if (w.terra[idx(x + a, y + c)] <= T.ACQUA) mare++; let d = 60; for (const v of w.villaggi) d = Math.min(d, dist(v.x, v.y, x, y)); const s = d + (mare ? 25 : 0) + ((x * 7 + y * 13) % 10) / 10; if (d > 12 && s > bs) { bs = s; b = [x, y]; } }
  if (b) { q.x = b[0]; q.y = b[1]; } else q.no = 1;
}
// davanti al teschio e ai forzieri non crescono alberi: si devono vedere e raggiungere
function sgombra(w) { const e = luogo(w), l = e ? [[e.x + 0.5, e.y + 1, 2.6, 4]] : []; for (const [x, y, k] of isola(w)?.cose || []) if (TES[k]) l.push([x, y, 1.6, 2.6]); if (!l.length) return; const via = (n) => l.some(([x, y, a, b]) => Math.abs(n.x - x) <= a && n.y >= y - 1 && n.y <= y + b); if (w.nodi.some(via)) { w.nodi = w.nodi.filter((n) => !via(n)); w._.sporco = true; } }
export const vuota = (w) => (w.teso?.v || 0) > w.t, preso = (w, i) => (w.teso?.presi?.[i] || 0) > w.t;

// ---- fuori, sull'isola ----
const TES = { 0: ['prendi_tes', 'Prendi il tesoro', 'vo_11', 'Forziere'], 1: ['prendi_tes', 'Prendi il tesoro', 'vo_11', 'Corona e monete'], 8: ['scava_tes', 'Scava', 'i_pietra', 'Buca lasciata a metà'] };
export function vicine(w, p) {
  const out = [], e = luogo(w); if (e && Math.abs(p.x - e.x - 1) < 2.6 && Math.abs(p.y - e.y - 2) < 2.2) out.push({ id: 'dentro', nome: 'Entra', ic: 'u_teschio', c: 'casa', b: GROTTA, su: 'Grotta del teschio' });
  for (const [x, y, k] of isola(w)?.cose || []) { const t = TES[k]; if (t && !preso(w, idx(x, y)) && Math.abs(p.x - x - 0.5) < 2 && Math.abs(p.y - y - 0.85) < 1.7) out.push({ id: t[0], nome: t[1], ic: t[2], su: t[3], c: 'teso', b: idx(x, y) }); } return out;
}
export const cosa = (w, i) => { const c = isola(w)?.cose?.find((c) => idx(c[0], c[1]) === i); return c && !preso(w, i) ? { id: i, x: c[0] + 0.5, y: c[1] + 0.9, k: c[2] } : null; };
export function* segni(w, p) { const e = luogo(w); if (e) yield [e.x + 1, e.y + 1.9, 'u_teschio']; for (const [x, y, k] of isola(w)?.cose || []) if (TES[k] && !preso(w, idx(x, y))) yield [x + 0.5, y - 0.3, TES[k][2]]; }
const oro = (w, R, p, n) => { if (w.mon) { const m = Math.round(n * (w.mon.px || 1)); p.soldi = (p.soldi || 0) + m; w.mon.massa += m; return `${m} monete`; } const r = R.risorse.oro ? 'oro' : 'rame', q = metti(w, p, r, Math.max(3, Math.round(n / 25))); return q >= 1 ? `${Math.round(q)} di ${R.risorse[r].nome.toLowerCase()}` : 'solo quello che entra nello zaino'; };
export function finitaFuori(w, R, p, f) {
  const c = cosa(w, f.b); if (!c) return; const q = (w.teso ||= { liv: 0 }); (q.presi ||= {})[f.b] = w.t + ANNO * RITORNO;
  if (f.id === 'scava_tes') { const e = luogo(w); dico(w, `In fondo alla buca c'è una mappa, e ${oro(w, R, p, 40)}. Una croce rossa segna un teschio di pietra.`, 'dono'); if (e) w._.segnala = { x: e.x + 1, y: e.y + 2.4 }; return; }
  p.fama = (p.fama || 0) + 4; dico(w, `Il tesoro è tuo: ${oro(w, R, p, c.k ? 180 : 130)}.`, 'dono'); racconta(w, 'incontro', 2, `${p.nome} riempie il sacco sull'isola del tesoro. I vecchi proprietari non l'hanno presa bene.`, p, p.id);
  for (let i = 0; i < (c.k ? 4 : 3); i++) { const a = i * 2.1 + 0.6, x = lim(p.x + Math.cos(a) * 4.5, 2, L - 3), y = lim(p.y + Math.sin(a) * 3.5, 2, L - 3); if (!w._.bl[idx(x | 0, y | 0)]) nascono(w, 'scheletro', x, y, true); } dico(w, 'Dalla sabbia spuntano delle mani.', 'sfida');
}

// ---- dentro: misure prese dalla pianta 'grotta' ----
export const LAME = { x: 0.8, y: 28.3, l: 2.48, n: 9, r: 4, giri: 24, su: 10, buchi: [[2, 7], [4, 8], [1, 6], [3, 7]] }; // righe di lame: ognuna ha due mattonelle buone
export const lama = (w, r, c, fr = 0) => { if (LAME.buchi[r].includes(c)) return -1; const n = (w.t + fr + r * 6) % LAME.giri; return n < LAME.su ? 2 : n > LAME.giri - 4 ? 1 : 0; };
export const MASSI = [30, 34.6, 39.2, 43.8], GIRO = 24, masso = (w, i, fr = 0) => { const n = (w.t + fr + i * 9) % GIRO; return n < 13 ? 44.2 + n * 0.9 : null; };
export const PORTE = { b: { x: 38, y: 18, n: 'porta_teschio' }, c: { x: 24, y: 9, n: 'masso', lato: 1 }, d: { x: 12, y: 18, n: 'griglia' } };
export const aperta = (q, k) => q.vu || (k === 'b' ? q.b : k === 'c' ? q.cap === 2 : q.preso);
export const chiuso = (p, x, y) => { const q = p.int.gr; if (!q) return false; for (const k in PORTE) { const g = PORTE[k]; if (!aperta(q, k) && (g.lato ? Math.abs(x - g.x) < 1.1 && Math.abs(y - g.y) < 1.8 : Math.abs(x - g.x) < 1.7 && y > g.y - 0.5 && y < g.y + 4.3)) return true; } return false; };
export function prepara(w, p) { const liv = w.teso?.liv || 0, s = Math.abs((w.semeTerra | 0) + liv * 7919), l = [...IDOLI], ord = []; let n = s; while (l.length) { ord.push(l.splice(n % l.length, 1)[0]); n = Math.floor(n / 5) + 3; } p.int.gr = { ord, on: [], cap: 0, ris: [], liv, vu: vuota(w) ? 1 : 0 }; if (p.int.gr.vu) dico(w, 'La grotta è vuota. Prima o poi qualcuno verrà a nascondere altro.'); }
const vicino = (p, a) => !!a && dist(p.int.x, p.int.y * 1.15, a[0], a[1] * 1.15) < a[2], svegli = (p) => p.int.pe.some((g) => MOSTRI.has(g.r) && g.hp > 0);
export function azioni(w, R, p, P, A) {
  const q = p.int.gr; if (!q) return; if (vicino(p, P.diario)) A('gr_diario', 'Leggi', 'u3_12', { su: 'Diario del capitano' }); if (q.vu) return;
  for (const k of IDOLI) if (vicino(p, P[k]) && !q.b && !q.on.includes(k)) A('gr_' + k, 'Tocca', 'u_stella', { su: { sole: 'Sole', luna: 'Luna', teschio: 'Teschio', pappagallo: 'Pappagallo' }[k] });
  if (vicino(p, P.chiave) && !q.ch) A('gr_chiave', 'Apri', 'vo_9', { su: 'Cassa dimenticata' }); if (vicino(p, P.tesoro) && !q.preso) A('gr_tesoro', q.ch ? 'Apri il forziere' : 'Forza il lucchetto', 'vo_11', { su: 'Tesoro del capitano' }); if (vicino(p, P.amaca) && !svegli(p) && !q.fine && p.hp < 99) A('gr_riposa', 'Riposa', 'u_cura', { su: 'Amaca' });
}
export function comincia(w, R, p, a, via) { const q = p.int.gr; if (!q) return false; if (a.id === 'gr_tesoro' && !q.ch) { dico(w, 'Il lucchetto è un teschio con la bocca a forma di chiave. La chiave dev\'essere da qualche parte.'); return true; } return via('esci', a.id === 'gr_diario' ? 'studia' : a.id === 'gr_riposa' ? 'cura' : 'lavora', { gr_diario: 10, gr_riposa: 14, gr_tesoro: 22, gr_chiave: 14 }[a.id] || 5); }
export function finita(w, R, p, f) {
  const q = p.int.gr, k = f.id.slice(3); if (!q) return;
  if (k === 'diario') { q.let = 1; dico(w, `«Tocca ${q.ord.map((o, i) => (i ? 'poi ' : 'prima ') + INDIZI[o]).join(', ')}. E la chiave l'ho lasciata dove rotolano i sassi.»`, 'dono'); return; }
  if (k === 'riposa') { p.hp = Math.min(100, p.hp + 16); return; }
  if (k === 'chiave') { if (q.ch) return; q.ch = 1; dico(w, `Una chiave d'osso, e ${oro(w, R, p, 45)}.`, 'dono'); return; }
  if (k === 'tesoro') { if (q.preso) return; q.preso = 1; q.fine = w.t + 230; dico(w, 'Il forziere si apre, e la montagna trema. Esci, adesso!', 'sfida'); (w._.scoppi ||= []).push({ x: 12, y: 5, r: 0.1 }); return; }
  if (!IDOLI.includes(k) || q.b || q.on.includes(k)) return; if (q.ord[q.on.length] === k) { q.on.push(k); if (q.on.length === 4) { q.b = 1; dico(w, 'I quattro idoli si accendono. La porta del teschio si apre.', 'dono'); } return; }
  q.on = []; const io = p.int; for (const s of [-1, 1]) (w._.dardi ||= []).push({ x0: io.x + s * 9, y0: io.y - 1, x: io.x, y: io.y - 1, k: 'arco', t: w.t }); ferisci(w, R, p, 38, 'pirata'); dico(w, q.let ? 'Ordine sbagliato: dai muri partono delle frecce.' : 'Dai muri partono delle frecce. Forse qualcuno ha scritto l\'ordine giusto.', 'sfida'); sorge(w, p, 'scheletro', 30, 34); sorge(w, p, 'scheletro', 46, 34);
}
function sorge(w, p, r, x, y) { const l = p.int.pe, liv = p.int.gr.liv, vivi = l.filter((g) => g.hp > 0).length; if (vivi > 8) return; p.int.gr.n = (p.int.gr.n || 0) + 1; const hp = r === 'capitano' ? 1000 + Math.min(4, liv) * 160 : 75 + Math.min(4, liv) * 12; l.push({ i: 200 + p.int.gr.n, id: 0, m: 0, sm: p.int.gr.n * 13, s: 'm', r, x, y, dir: 1, hp, max: hp, pr: w.t + 16, nato: w.t }); }
export function cade(w, R, p, g) {
  g.hp = 0; g.mo = w.t; g.via = null; if (g.r !== 'capitano') return; const q = p.int.gr; q.cap = 2; q.ris = []; for (const o of p.int.pe) if (MOSTRI.has(o.r) && o.hp > 0) { o.hp = 0; o.mo = w.t; } p.fama = (p.fama || 0) + 6; p.hp = Math.min(100, p.hp + 25); dico(w, `Il capitano torna polvere. Il masso accanto al ponte si sposta.${q.ch ? '' : ' Ma il suo forziere vuole una chiave.'}`, 'dono');
}
const cadeQui = (w, q, x, y, k, dopo) => q.ris.push({ x, y, r: k === 'bomba' ? 2.2 : 1.7, t: w.t + dopo, da: w.t, k });
export function tick(w, R, p) {
  const io = p.int, q = io.gr, P = pianta('grotta'); if (!q || q.vu) return; const male = (n, k) => { if (w.t - (q.col ?? -99) < 8) return; const h = p.hp; ferisci(w, R, p, n, 'pirata'); if (p.hp < h) { q.col = w.t; q.ult = k; } };
  { const c = Math.floor((io.x - LAME.x) / LAME.l), r = Math.floor((io.y - LAME.y) / LAME.l); if (io.x < 24 && c >= 0 && c < LAME.n && r >= 0 && r < LAME.r && lama(w, r, c) === 2) male(36, 'lama'); }
  if (io.x > 24 && io.y > 43) MASSI.forEach((x, i) => { const y = masso(w, i); if (y !== null && Math.abs(io.x - x) < 1.5 && Math.abs(io.y - y) < 1.5) male(48, 'masso'); });
  const ora = q.ris.filter((b) => b.t <= w.t); if (ora.length) { q.ris = q.ris.filter((b) => b.t > w.t); for (const b of ora) { if (b.k === 'bomba') (w._.scoppi ||= []).push({ x: b.x, y: b.y, r: b.r }); if (Math.hypot(io.x - b.x, (io.y - b.y) * 1.2) < b.r) male(b.k === 'bomba' ? 46 : 40, b.k); } }
  if (q.cap === 0 && io.x > 24.5 && io.y < 15) { q.cap = 1; sorge(w, p, 'capitano', 38, 8); sorge(w, p, 'scheletro', 30, 12); sorge(w, p, 'scheletro', 46, 12); dico(w, 'Dal trono di legno si alza qualcosa col cappello. «Chi tocca le mie cose resta con me.»', 'sfida'); }
  if (q.fine) { const m = q.fine - w.t; if (w.t % 7 === 0) { const v = w._.mano, k = v && (v.dx || v.dy) ? 5 : 0; cadeQui(w, q, io.x + (v?.dx || 0) * k + rf(w, -2, 2), io.y + (v?.dy || 0) * k + rf(w, -1.5, 1.5), 'sasso', 9); const s = P.st[ri(w, 0, P.st.length - 1)]; cadeQui(w, q, rf(w, s.x + 2, s.x + s.w - 2), rf(w, s.y + 6, s.y + s.h - 1), 'sasso', 9); } if (m <= 0) { q.preso = 0; q.fine = 0; q.seppe = 1; p.hp = Math.max(8, p.hp - 45); return 'fuori'; } }
  for (const g of io.pe) {
    if (!MOSTRI.has(g.r) || g.hp <= 0 || w.t < g.pr) continue; const boss = g.r === 'capitano', d = dist(g.x, g.y, io.x, io.y), arr = boss ? 3 : 1.9, scappato = boss && (io.y > 18.5 || io.x < 24);
    for (const o of [...io.pe, io]) { if (o === g || o.hp <= 0) continue; const vx = g.x - o.x, vy = (g.y - o.y) * 1.3, e = Math.hypot(vx, vy), m = (boss || o.r === 'capitano' ? 2.4 : 1.5); if (e >= m) continue; const a = e < 0.05 ? g.i * 2.4 : Math.atan2(vy, vx), X = g.x + Math.cos(a) * 0.3, Y = g.y + Math.sin(a) * 0.25; if (libero(P, X, Y)) { g.x = X; g.y = Y; } } // ognuno col suo spazio
    if (g.car) { if (w.t < g.car) continue; g.car = 0; g.tiro = w.t; g.pr = w.t + (boss ? 14 : 12); if (d < (boss ? 3.6 : 2.4)) male(boss ? 50 : 24, g.r); continue; }
    if (scappato) { g.hp = Math.min(g.max, g.hp + 0.6); if (dist(g.x, g.y, 38, 8) > 1) passo(w, P, g, 38, 8, 0.5); continue; } g.dir = io.x < g.x ? -1 : 1;
    if (boss) { const meta = g.hp < g.max / 2; if (meta && !g.rab) { g.rab = 1; sorge(w, p, 'scheletro', 32, 7); sorge(w, p, 'scheletro', 44, 7); dico(w, '«Ciurma! In piedi!»', 'sfida'); } if ((w.t - g.nato) % (meta ? 46 : 64) === 40) { g.lan = w.t; cadeQui(w, q, io.x, io.y, 'bomba', 13); for (let i = 0; i < (meta ? 4 : 2); i++) cadeQui(w, q, lim(io.x + rf(w, -6, 6), 26, 50), lim(io.y + rf(w, -4, 4), 5, 17), 'bomba', 13 + i * 2); } }
    if (d < arr) { g.via = null; g.car = w.t + (boss ? 8 : 5); continue; } passo(w, P, g, io.x, io.y, boss ? (g.rab ? 0.72 : 0.58) : 0.62);
  }
}
function passo(w, P, g, x, y, s) { let n; if (dist(g.x, g.y, x, y) < 14 && vede(P, g.x, g.y, x, y) && (w.t + g.i) % 6) n = [x, y]; else { if (!g.via || (w.t + g.i) % 8 === 0) g.via = strada(P, g.x, g.y, x, y); n = g.via?.[0]; if (!n) return; if (dist(g.x, g.y, n[0], n[1]) <= s) { g.x = n[0]; g.y = n[1]; g.via.shift(); if (!g.via.length) g.via = null; g.va = w.t; return; } } const dx = n[0] - g.x, dy = n[1] - g.y, d = Math.hypot(dx, dy) || 1, X = g.x + dx / d * s, Y = g.y + dy / d * s; if (libero(P, X, Y)) { g.x = X; g.y = Y; } else { g.via = strada(P, g.x, g.y, x, y); const m = g.via?.[0]; if (m) { const e = dist(g.x, g.y, m[0], m[1]) || 1, k = Math.min(1, s / e); g.x += (m[0] - g.x) * k; g.y += (m[1] - g.y) * k; } } g.va = w.t; }
// si esce: col tesoro, se si è ancora in piedi
export function fuori(w, p) {
  const q = p.int?.gr; if (!q) return; if (q.seppe) { dico(w, 'La grotta crolla e ti sputa fuori. Il tesoro è rimasto sotto.', 'morte'); return; } if (!q.preso || p.hp <= 0) return; const t = (w.teso ||= { liv: 0 }); t.liv = (t.liv || 0) + 1; t.v = w.t + ANNO * RITORNO; p.teschi = (p.teschi || 0) + 1;
  p.fama = (p.fama || 0) + 20; const s = oro(w, w._.R || { risorse: {} }, p, 420 + Math.min(4, q.liv) * 80); p.hp = Math.max(p.hp, 60); emo(w, p, 'u_sole', 90); dico(w, `Fuori! Il tesoro del capitano è tuo: ${s}.`, 'dono'); p.bio.push({ t: w.t, s: 'esce dalla grotta del teschio con il tesoro' }); racconta(w, 'incontro', 3, `${p.nome} esce dal teschio di pietra mentre dietro crolla tutto. Nel sacco c'è il tesoro del capitano.`, p, p.id, { tit: 'Il tesoro del capitano' });
}
