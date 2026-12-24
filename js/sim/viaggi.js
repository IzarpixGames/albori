// I viaggi: barche che restano dove si lasciano, navi fra una costa e l'altra, strade fra i villaggi e i carri che le percorrono.
import { viaCarro } from './vie.js';
import { L, GIORNO, STAGIONE, ANNO, T, rnd, rf, ri, prob, uno, lim, idx, dentro, dist, eta, ora } from './base.js';
import { rotta, sfoltisci, percorso, libera } from './strade.js';
import { racconta } from './cronaca.js';
import { abitanti, deposita, mod, trapela, inGuerra, centro } from './villaggi.js';
import { incasso } from './moneta.js'; import { un, Su } from './parole.js'; import { avvista } from './isole.js';
import { BARCHE, barcaDi } from './favilli.js';

// ---- il mare ----
// Le acque collegate fra loro (la terra non cambia mai, quindi si calcola una volta sola), e quanto si è lontani da riva
export function acque(w) {
  const m = w._; if (m.acque) return m.acque; const z = new Int16Array(L * L), aree = [0], blw = new Uint8Array(L * L), costa = new Uint8Array(L * L); let n = 0;
  for (let i = 0; i < L * L; i++) { blw[i] = w.terra[i] > T.ACQUA ? 1 : 0; if (z[i] || blw[i]) continue; n++; let c = 0; const q = [i]; z[i] = n; while (q.length) { const j = q.pop(); c++; const x = j % L, y = (j / L) | 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + a, Y = y + b; if (!dentro(X, Y)) continue; const k = idx(X, Y); if (!z[k] && w.terra[k] <= T.ACQUA) { z[k] = n; q.push(k); } } } aree.push(c); }
  for (let y = 1; y < L - 1; y++) for (let x = 1; x < L - 1; x++) { const i = idx(x, y); if (blw[i]) continue; if (blw[i - 1] || blw[i + 1] || blw[i - L] || blw[i + L]) costa[i] = 1; }
  return (m.acque = { z, aree, blw, costa, appr: new Map() });
}
// il punto della riva più vicino, dove una barca si può fermare: acqua aperta da una parte, terra dall'altra
export function approdo(w, x, y, r = 24, zonaT = 0) {
  const A = acque(w), k = `${x | 0},${y | 0},${r},${zonaT}`; if (A.appr.has(k)) return A.appr.get(k); let best = null, bd = r + 0.5;
  for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) { const X = (x | 0) + a, Y = (y | 0) + b; if (X < 2 || Y < 2 || X > L - 3 || Y > L - 3) continue; const i = idx(X, Y); if (!A.costa[i] || A.aree[A.z[i]] < 260) continue; const d = Math.hypot(a, b); if (d >= bd) continue;
    for (const [p, q] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) { const j = idx(X + p, Y + q); if (w.terra[j] > T.ACQUA && w._.zona[j] && (!zonaT || w._.zona[j] === zonaT)) { bd = d; best = { x: X + 0.5, y: Y + 0.5, tx: X + p + 0.5, ty: Y + q + 0.5, z: A.z[i] }; break; } } }
  if (best) { const [ax, ay] = rada(w, A, best); best.ax = ax; best.ay = ay; } A.appr.set(k, best); return best;
}
// dove una nave getta l'ancora: vicino al molo, ma con abbastanza acqua intorno da non finire con la prua sul prato
function rada(w, A, b) {
  const bx = b.x | 0, by = b.y | 0; let m = [b.x, b.y], mv = -1e9;
  for (let j = -6; j <= 6; j++) for (let i = -7; i <= 7; i++) { const X = bx + i, Y = by + j; if (X < 4 || Y < 4 || X > L - 5 || Y > L - 5 || A.z[idx(X, Y)] !== b.z) continue; let n = 0; for (let y = -1; y <= 1; y++) for (let x = -2; x <= 2; x++) if (!A.blw[idx(X + x, Y + y)]) n++; const v = n - Math.hypot(i, j) * 0.7; if (v > mv) { mv = v; m = [X + 0.5, Y + 0.5]; } }
  return m;
}
export const portoDi = (w, v) => approdo(w, v.x + 1, v.y + 1, v.cul === 'riva' ? 28 : 22, w._.zona[idx(v.x, v.y)]);
export const rottaMare = (w, x0, y0, x1, y1) => { const A = acque(w), a = idx(x0 | 0, y0 | 0), b = idx(x1 | 0, y1 | 0); if (!A.z[a] || A.z[a] !== A.z[b]) return null; const v = rotta(a, b, (i) => (A.blw[i] ? 0 : A.costa[i] ? 2.2 : 1), false, 70000, 1.3); return v && v.length > 1 ? sfoltisci(A.blw, v) : null; };

// ---- le barche di tutti i giorni ----
// Ogni barca è una cosa sola: chi la prende la porta con sé, e dove scende la lascia legata.
const postiBarca = (w, v) => { const n = abitanti(w, v).length; return v.cul === 'riva' ? 3 + Math.ceil(n / 7) : 2 + Math.ceil(n / 14); };
const livello = (v) => { let k = 0; BARCHE.forEach((q, i) => { if (v.sa[q[0]] || (q[0] === 'vapore' && v.sa.vaporetti)) k = i; }); return k; };
// fra una barca e l'altra resta sempre acqua: mai ammucchiate
export const occupata = (w, x, y, me, tutte) => w.barche.some((b) => b !== me && (tutte || !b.chi) && Math.abs(b.x - x) < 2.7 && Math.abs(b.y - y) < 1.7) || w.mezzi.some((m) => m.bx !== undefined && Math.abs(m.bx - x) < 3.2 && Math.abs(m.by - y) < 2);
// cerca un posto libero lungo la riva per legare la barca
function ormeggia(w, b) {
  const A = acque(w), bx = b.x | 0, by = b.y | 0; let m = null, md = 1e9;
  for (let r = 0; r <= 10 && md > r; r++) for (let y = by - r; y <= by + r; y++) for (let x = bx - r; x <= bx + r; x++) { if (Math.max(Math.abs(x - bx), Math.abs(y - by)) !== r || !dentro(x, y)) continue; const i = idx(x, y); if (!A.costa[i] || occupata(w, x + 0.5, y + 0.5, b)) continue; const d = Math.hypot(x - bx, y - by); if (d < md) { md = d; m = [x + 0.5, y + 0.5]; } }
  b.chi = 0; b.t = w.t; if (m) { b.x = m[0]; b.y = m[1]; } else { w.barche = w.barche.filter((q) => q !== b); w._.ba.delete(b.id); } // riva piena: la barca si tira in secco
}
export function imbarca(w, p, v) {
  if (!barcaDi(v)) return; w.barche ||= []; const kk = livello(v); let b = null, bd = 9, n = 0, lontana = null, ld = -1;
  for (const q of w.barche) { if (q.v !== v.id) continue; n++; if (q.chi) continue; const d = dist(q.x, q.y, p.x, p.y); if (d < bd) { bd = d; b = q; } if (d > ld) { ld = d; lontana = q; } }
  if (!b && n < postiBarca(w, v)) { b = { id: w.prossimo++, v: v.id, k: kk, x: p.x, y: p.y, dir: p.dir, chi: 0, t: w.t, c: ri(w, 0, 9) }; w.barche.push(b); w._.ba.set(b.id, b); }
  b ||= lontana; if (!b) return; b.chi = p.id; b.k = Math.max(b.k, bd < 9 && prob(w, 0.7) ? b.k : kk); p.barca = b.id;
}
export function sbarca(w, p) { const b = w._.ba.get(p.barca); p.barca = 0; if (b && b.chi === p.id) ormeggia(w, b); }
export function giornoBarche(w) { // le barche di chi non c'è più, quelle vecchie dimenticate lontano, quelle da rifare meglio
  if (!w.barche?.length) return; const via = new Set();
  for (const b of w.barche) { const v = w._.vil.get(b.v), p = b.chi && w._.id.get(b.chi); if (b.chi && (!p || p.morto || p.barca !== b.id || w.terra[idx(p.x | 0, p.y | 0)] > T.ACQUA)) { if (p && p.barca === b.id) p.barca = 0; ormeggia(w, b); }
    if (b.chi) continue; const n = v ? abitanti(w, v).length : 0, f = w.t - b.t; if (!v || !n ? f > ANNO * 6 : f > ANNO * (dist(b.x, b.y, v.x, v.y) > 26 ? 2 : 5)) via.add(b); else if (n && b.k < livello(v) && prob(w, 0.02)) b.k = livello(v); }
  const stretta = w.barche.find((b) => !b.chi && !via.has(b) && occupata(w, b.x, b.y, b)); if (stretta) { const t = stretta.t; ormeggia(w, stretta); stretta.t = t; }
  if (via.size) { w.barche = w.barche.filter((b) => !via.has(b)); for (const b of via) w._.ba.delete(b.id); }
}

// ---- navi: partono con un motivo, arrivano, restano attraccate, tornano ----
export const carico = (w, R, v, o, n) => { let r = null, m = 8; for (const k in v.m) { const g = v.m[k] - (o ? o.m[k] || 0 : 0) * 0.7; if (g > m && R.risorse[k]) { m = g; r = k; } } if (!r) return null; const q = Math.min(n, v.m[r] * 0.3); v.m[r] -= q; return { r, n: q }; };
const scarica = (w, R, v, c) => { if (c?.r && R.risorse[c.r]) deposita(w, R, v, c.r, c.n); };
// chiesta di continuo dalle navi: l'elenco delle guerre aperte si rifà ogni otto passi
export const inLotta = (w, a, b) => { const m = w._, q = w.t >> 3; if (m.guT !== q || !m.gu) { m.guT = q; m.gu = new Set(); for (const k in w.guerre || {}) { const g = w.guerre[k]; if (!g.fine) m.gu.add(Math.min(g.a, g.b) * 1048576 + Math.max(g.a, g.b)); } } return m.gu.size > 0 && m.gu.has(Math.min(a.id, b.id) * 1048576 + Math.max(a.id, b.id)); };
export const muoviVia = (q, passo) => { let s = passo; while (q.via.length) { const dx = q.via[0] - q.x, dy = q.via[1] - q.y, d = Math.hypot(dx, dy); if (d > 0.01) { q.vx = dx / d; q.vy = dy / d; } if (Math.abs(dx) > 0.12) q.dir = dx < 0 ? -1 : 1; if (d <= s) { q.x = q.via[0]; q.y = q.via[1]; s -= d; q.via.splice(0, 2); continue; } q.x += dx / d * s; q.y += dy / d * s; return true; } q.via = null; return false; };

export function tickNave(w, R, q, d, casa, v) {
  if (q.freno > w.t) return; if (q.via) { if (muoviVia(q, d.passo)) return; return arrivoNave(w, R, q, d, v); }
  if (q.att > 0) { q.att--; return; }
  const preso = (b) => w.mezzi.some((m) => m !== q && m.bx !== undefined && Math.abs(m.bx - b.x) < 4.4 && Math.abs(m.by - b.y) < 2.6); let base = null; if (q.bx === undefined || !q.rada || preso({ x: q.bx, y: q.by })) for (const [a, b] of [[0, 0], [4, 0], [-4, 0], [0, 4], [0, -4], [7, 3], [-7, 3], [7, -4], [-7, -4], [11, 0], [-11, 0], [0, 9], [0, -9], [12, 7], [-12, 7]]) { const o = approdo(w, casa.x + casa.w / 2 + a, casa.y + casa.h + b, 14), c = o && { x: o.ax, y: o.ay }; if (c && (!base || !preso(c))) { base = c; if (!preso(c)) break; } } // ogni nave ha il suo posto
  q.rada = 1; if (base) { q.bx = base.x; q.by = base.y; }
  if (q.bx === undefined) { q.att = 400; return; }
  if (w.terra[idx(q.x | 0, q.y | 0)] > T.ACQUA) { q.x = q.bx; q.y = q.by; q.att = 40; q.fuori = 0; q.tx = q.ty = null; return; } // le navi dei mondi vecchi partivano da terra
  if (q.fuori) { const r = rottaMare(w, q.x, q.y, q.bx, q.by); q.fuori = 0; q.scopo = 'casa'; q.o = 0; if (r) q.via = r; else { q.x = q.bx; q.y = q.by; q.att = 200; } return; }
  if (!abitanti(w, v).length) { q.att = 600; return; }
  // in guerra le navi armate vanno davanti al porto nemico, e le altre restano a casa più spesso
  const nemici = w.villaggi.filter((o) => o !== v && inLotta(w, v, o) && abitanti(w, o).length); if (nemici.length && (d.scopo === 'guerra' || v.sa.polvere && prob(w, 0.3))) { const o = uno(w, nemici), po = portoDi(w, o); if (po && po.z === acque(w).z[idx(q.x | 0, q.y | 0)]) { const via = rottaMare(w, q.x, q.y, po.ax, po.ay); if (via) { if (via.length > 4) via.length -= 2; q.via = via; q.fuori = 1; q.o = o.id; q.scopo = 'assedio'; if (!(w.flotte ||= {})[v.id + ':' + o.id] || w.t - w.flotte[v.id + ':' + o.id] > ANNO * 3) { w.flotte[v.id + ':' + o.id] = w.t; racconta(w, 'guerra', 2, `Le navi di ${v.nome} escono in mare con i portelli aperti, verso ${o.nome}.`, { x: q.x, y: q.y }); } return; } } }
  if (d.scopo === 'guerra' && prob(w, 0.5)) { q.att = ri(w, 200, 500); return; }
  // perché partire: vendere, portare qualcuno, cercare gente nuova, pescare al largo
  const zm = acque(w).z[idx(q.x | 0, q.y | 0)], mete = [];
  if (d.scopo !== 'pesca') for (const o of w.villaggi) { if (o === v || !abitanti(w, o).length) continue; const po = portoDi(w, o); if (!po || po.z !== zm) continue; const r = v.rel[o.id], l = dist(q.x, q.y, po.x, po.y); if (r === undefined ? prob(w, v.cul === 'riva' ? 0.5 : 0.2) && l < 190 : r > -15 && !inLotta(w, v, o)) mete.push([o, po, (r === undefined ? 0.7 : 1 + r / 80) * (v.cul === 'riva' ? 1.3 : 1) / (1 + l / 110)]); }
  // oltre il bordo del Continente ci sono isole: prima si cercano, poi ci si torna
  if (w.isole && v?.sa.vela && d.scopo !== 'pesca' && prob(w, 0.2)) { const nuove = w.isole.filter((s) => !s.vista && s.r > 6 && !((s.no || 0) > w.t)), l = nuove.length ? nuove : w.isole.filter((s) => s.r > 6), s = l.length && l.map((s) => [s, dist(s.x, s.y, q.x, q.y) * rf(w, 0.6, 1.4)]).sort((a, b) => a[1] - b[1])[0][0], a = s && approdo(w, s.x, s.y, Math.ceil(s.r * 1.3) + 5), via = a && a.z === zm && rottaMare(w, q.x, q.y, a.ax, a.ay); if (via) { q.via = via; q.fuori = 1; q.o = 0; q.is = s.id; q.scopo = 'isola'; return; } if (s) s.no = w.t + ANNO * 4; }
  let tot = 0; for (const m of mete) tot += m[2]; const pesca = d.scopo === 'pesca' ? 1 : 0.5; let x = rnd(w) * (tot + pesca);
  for (const [o, po, p] of mete) { x -= p; if (x > 0) continue; const via = rottaMare(w, q.x, q.y, po.ax, po.ay); if (!via) break; q.via = via; q.fuori = 1; q.o = o.id; q.scopo = v.rel[o.id] === undefined ? 'scoperta' : 'commercio'; q.car = carico(w, R, v, o, d.carico || 12); imbarcati(w, q, v, o, d); return; }
  for (let k = 0; k < 24; k++) { const a = rnd(w) * 6.28, r = rf(w, 7, 26), X = lim(Math.round(q.x + Math.cos(a) * r), 3, L - 4), Y = lim(Math.round(q.y + Math.sin(a) * r), 3, L - 4), i = idx(X, Y), A = acque(w); if (A.z[i] !== zm || A.costa[i]) continue; const via = rottaMare(w, q.x, q.y, X, Y); if (!via) continue; q.via = via; q.fuori = 1; q.o = 0; q.scopo = 'pesca'; return; }
  q.att = 240;
}
// chi si trasferisce sale a bordo: di solito giovani senza compagno, verso un popolo amico
function imbarcati(w, q, v, o, d) {
  if ((v.rel[o.id] ?? 0) < 0 || abitanti(w, v).length < 10 || !prob(w, 0.35)) return; q.gente = []; const max = d.posti || 3;
  for (const p of abitanti(w, v)) { if (q.gente.length >= max) break; const e = eta(w, p); if (p.morto || p.id === w.giu || p.nave || p.pa || p.car || p.id === v.capo || p.barca || e < 16 || e > 40 || dist(p.x, p.y, q.x, q.y) > 26 || w.terra[idx(p.x | 0, p.y | 0)] <= T.ACQUA || !prob(w, 0.25)) continue; q.gente.push(p.id); p.nave = q.id; p.dentro = 1; p.via = null; p.f = { k: 'bordo' }; p.st = 'fermo'; }
  if (!q.gente.length) delete q.gente;
}
export function aTerra(w, p, x, y) { p.nave = 0; p.dentro = 0; p.f = { k: 'migra' }; p.via = null; p.att = 6; p.st = 'fermo'; const q = libera(w._.bl, x, y); if (q) { p.x = q[0]; p.y = q[1]; } }
function arrivoNave(w, R, q, d, v) {
  if (q.scopo === 'assedio') { q.att = ri(w, 300, 620); return; }
  if (q.scopo === 'casa') { if (q.hp !== undefined) q.hp = d.scafo || 60; scarica(w, R, v, q.car); q.car = null; if (q.gente) scendi(w, q, v, v); q.scopo = ''; q.att = ri(w, 260, 760) * (v.cul === 'riva' ? 0.7 : 1); return; }
  if (q.scopo === 'pesca') { q.car = { r: R.risorse.pesce ? 'pesce' : null, n: rf(w, 5, 11) * mod(v, 'resa.pesca') }; q.att = ri(w, 90, 200); return; }
  if (q.scopo === 'isola') { const s = w.isole?.find((s) => s.id === q.is); q.att = ri(w, 300, 600); if (s) { avvista(w, s, v, q.x, q.y); for (const n of w.nodi) if (Math.abs(n.x - s.x) < s.r && Math.abs(n.y - s.y) < s.r) v.visti[n.k] ||= 1; } q.car = { r: R.risorse.bacche ? 'bacche' : null, n: rf(w, 6, 14) }; return; }
  const o = w._.vil.get(q.o); q.att = ri(w, 260, 620); if (!o || !abitanti(w, o).length) { q.gente && scendi(w, q, v, v); return; }
  if (v.rel[o.id] === undefined) { const r = rf(w, -6, 30); v.rel[o.id] = o.rel[v.id] = r; racconta(w, 'incontro', 3, uno(w, [`Una vela entra nella baia di ${o.nome}: sono quelli di ${v.nome}. ${r > 5 ? 'Si scambiano pesci e parole.' : 'Nessuno abbassa le lance.'}`, `Da ${v.nome} si naviga finché la costa cambia colore. Lì vive ${o.nome}.`]), { x: q.x, y: q.y }); }
  else if (!(v.rotte ||= {})[o.id]) { v.rotte[o.id] = w.t; racconta(w, 'mezzo', 2, uno(w, [`Da ${v.nome} parte la prima nave per ${o.nome}, con la stiva piena.`, `${v.nome} e ${o.nome} ora sono unite da una rotta sul mare.`]), { x: q.x, y: q.y }); }
  scarica(w, R, o, q.car); incasso(w, R, v, o, q.car); q.car = carico(w, R, o, v, d.carico || 12); v.rel[o.id] = o.rel[v.id] = lim((v.rel[o.id] ?? 0) + 1.5, -100, 100); trapela(w, R, o, v); trapela(w, R, v, o); if (q.gente) scendi(w, q, v, o);
}
function scendi(w, q, v, o) {
  const po = portoDi(w, o), nomi = []; for (const id of q.gente) { const p = w._.id.get(id); if (!p || p.morto) continue; aTerra(w, p, po?.tx ?? o.x + 1, po?.ty ?? o.y + 3); if (o !== v) { p.v = o.id; p.casa = 0; p.leg = {}; p.bio.push({ t: w.t, s: `arriva a ${o.nome} per mare` }); nomi.push(p.nome); } }
  delete q.gente; if (nomi.length) { w._.sporcoGente = true; racconta(w, 'mare', 1, nomi.length > 1 ? `${nomi.slice(0, -1).join(', ')} e ${nomi.at(-1)} sbarcano a ${o.nome} con quello che sta in un sacco.` : `${nomi[0]} sbarca a ${o.nome} con quello che sta in un sacco.`, { x: q.x, y: q.y }); }
}

// ---- strade fra i villaggi ----
const chiaveVia = (a, b) => (a.id < b.id ? a.id + ':' + b.id : b.id + ':' + a.id);
const viva = (w, v) => v && abitanti(w, v).length > 0;
export const percorribile = (q) => q && q.p && q.fatto >= q.p.length;
export function giornoVie(w) { // i sentieri battuti dai carri restano battuti
  const m = (w._.viaC = new Uint8Array(L * L)); for (const k in w.vie || {}) { const q = w.vie[k]; if (!q.p) continue; for (let i = 0; i < q.p.length; i++) { m[q.p[i]] = 1; if (i < q.fatto && w.usura[q.p[i]] < 17) w.usura[q.p[i]] = 17; } }
}
export function stagioneVie(w, R) {
  const vivi = w.villaggi.filter((v) => viva(w, v)); w.vie ||= {}; let cercato = false, tolti = null;
  for (const v of vivi) { if (!v.sa.ruota || cercato) continue; let n = 0; for (const k in w.vie) if (w.vie[k].p && (w.vie[k].a === v.id || w.vie[k].b === v.id)) n++; if (n >= 3) continue;
    const o = vivi.filter((o) => o !== v && v.rel[o.id] !== undefined && v.rel[o.id] > -12 && !w.vie[chiaveVia(v, o)] && w._.zona[idx(o.x, o.y)] === w._.zona[idx(v.x, v.y)] && dist(o.x, o.y, v.x, v.y) < 105).sort((a, b) => dist(a.x, a.y, v.x, v.y) - dist(b.x, b.y, v.x, v.y))[0]; if (!o) continue;
    cercato = true; const bl = w._.bl, a = libera(bl, v.x + 1.5, v.y + 3), b = libera(bl, o.x + 1.5, o.y + 3), ed = new Uint8Array(L * L); for (const e of w.edifici) for (let y = e.y - 1; y <= e.y + e.h; y++) for (let x = e.x - 1; x <= e.x + e.w; x++) if (dentro(x, y)) ed[idx(x, y)] = R.edifici[e.k].piano || R.edifici[e.k].aperto ? 2 : 1;
    const c = (i) => { if (bl[i] || i % L < 2 || i % L > L - 3) return 0; if (w._.viaC?.[i] || w.strade?.[i]) return 0.5; const t = w.terra[i], nd = w._.nodoA.get(i); return (ed[i] === 2 ? 6 : ed[i] ? 1.6 : 1) + (t === T.BOSCO ? 0.35 : t === T.SABBIA ? 0.3 : 0) + (nd ? (R.nodi[nd.k]?.albero ? 0.7 : 1.6) : 0) - (w.usura[i] > 9 ? 0.3 : 0); };
    const p = a && b && rotta(idx(a[0] | 0, a[1] | 0), idx(b[0] | 0, b[1] | 0), c, true, 60000, 0.62); w.vie[chiaveVia(v, o)] = { a: v.id, b: o.id, p: p || null, fatto: 0, pav: 0, asf: 0, t: w.t }; }
  for (const k in w.vie) { const q = w.vie[k], a = w._.vil.get(q.a), b = w._.vil.get(q.b); if (!q.p) { if (w.t - q.t > ANNO * 20) delete w.vie[k]; continue; } if (!viva(w, a) || !viva(w, b)) { if (w.t - q.t > ANNO * 30 || !viva(w, a) && !viva(w, b)) delete w.vie[k]; continue; }
    if (inLotta(w, a, b)) continue; const n = q.p.length, passo = Math.round(6 + (abitanti(w, a).length + abitanti(w, b).length) * 0.12);
    if (q.p.some((i) => w._.bl[i])) { delete w.vie[k]; continue; } // qualcuno ci ha costruito sopra: si rifà
    if (q.fatto < n) { const f = Math.min(n, q.fatto + passo); for (let i = q.fatto; i < f; i++) { const nd = w._.nodoA.get(q.p[i]); if (nd) (tolti ||= new Set()).add(nd); w.usura[q.p[i]] = Math.max(w.usura[q.p[i]], 18); } q.fatto = f; if (f >= n) racconta(w, 'mezzo', q.detta ? 1 : 2, uno(w, [`Tra ${a.nome} e ${b.nome} ora c'è una strada. I primi solchi delle ruote non si cancellano più.`, `La strada tra ${a.nome} e ${b.nome} è finita: ci si va in carro.`]), { x: q.p[n >> 1] % L, y: (q.p[n >> 1] / L) | 0 }), (q.detta = 1); continue; }
    w.strade ||= new Uint8Array(L * L); for (const [sc, campo, liv, frase] of [['lastricato', 'pav', 1, `Da ${a.nome} a ${b.nome} si cammina sulla pietra, senza più fango.`], ['asfalto', 'asf', 2, `Una striscia nera e liscia unisce ${a.nome} e ${b.nome}.`]]) { if (!(a.sa[sc] || b.sa[sc]) || q[campo] >= n || (campo === 'asf' && q.pav < n)) continue; const f = Math.min(n, q[campo] + passo); for (let i = q[campo]; i < f; i++) if (w.strade[q.p[i]] < liv) w.strade[q.p[i]] = liv; q[campo] = f; if (f >= n) racconta(w, 'mezzo', 2, frase, { x: q.p[n >> 1] % L, y: (q.p[n >> 1] / L) | 0 }); break; } }
  if (tolti) { w.nodi = w.nodi.filter((n) => !tolti.has(n)); w._.sporco = true; } giornoVie(w); carri(w, R, vivi);
}

// ---- carri, carrozze, auto e camion ----
export const adatto = (d, v) => d.via === 'terra' && (d.secolo === undefined || v.sec === d.secolo || v.sec === d.secolo + 1) && (d.serve || []).every((s) => v.sa[s]) && !(d.fino && v.sa[d.fino]) && (!d.cultura || d.cultura.includes(v.cul));
// dove si lascia il carro: davanti a una casa o a una bottega, mai in mezzo alla piazza
function sosta(w, R, v) { const l = w.edifici.filter((e) => e.v === v.id && e.fatto && !R.edifici[e.k].centro && !R.edifici[e.k].svago && dist(e.x, e.y, v.x, v.y) > 5); if (!l.length) return libera(w._.bl, v.x + 1 + rf(w, -5, 5), v.y + 5 + rf(w, 0, 3)); let c = null; for (let k = 0; k < 4; k++) { const e = uno(w, l); c = libera(w._.bl, e.x + rf(w, 0, e.w), e.y + e.h + 0.8); if (c && !w.carri.some((q) => !q.via && Math.abs(q.x - c[0]) < 2 && Math.abs(q.y - c[1]) < 1.2)) break; } return c; }
function carri(w, R, vivi) {
  w.carri ||= []; const conta = {}; for (const q of w.carri) conta[q.v] = (conta[q.v] || 0) + 1; const collegati = new Set(); for (const k in w.vie) if (percorribile(w.vie[k])) { collegati.add(w.vie[k].a); collegati.add(w.vie[k].b); }
  w.carri = w.carri.filter((q) => { const v = w._.vil.get(q.v), d = R.mezzi[q.k]; if ((q.mio || q.chi) && d) return !q.mio || !!w._.id.get(q.mio) && !w._.id.get(q.mio).morto; if (!viva(w, v) || !d) return false; return q.via || adatto(d, v) || !prob(w, 0.2); }); // i vecchi modelli spariscono poco a poco
  for (const v of vivi) { const tipi = Object.values(R.mezzi).filter((d) => adatto(d, v)); if (!tipi.length) continue; const pop = abitanti(w, v).length, max = Math.min(9, 1 + Math.floor(pop / 14) + (collegati.has(v.id) ? 1 : 0) + (v.sa.motori ? 2 : 0)); if ((conta[v.id] || 0) >= max || pop < 8 || w.carri.length > 70 || !prob(w, 0.6)) continue;
    let tot = 0; for (const d of tipi) tot += d.peso || 1; let x = rnd(w) * tot, d = tipi[0]; for (const t of tipi) { x -= t.peso || 1; if (x <= 0) { d = t; break; } } const p = sosta(w, R, v); if (!p) continue;
    w.carri.push({ id: w.prossimo++, k: d.id, v: v.id, x: p[0], y: p[1], dir: 1, via: null, att: ri(w, 20, 200), fuori: 0 }); if (!(w.visti_mezzi ||= {})[d.id]) { w.visti_mezzi[d.id] = 1; racconta(w, 'mezzo', d.nuovo ? 3 : 2, `${Su(un(d))} gira per ${v.nome}. ${d.nuovo || (d.sesso === 'f' ? 'Nessuno ne aveva mai viste.' : 'Nessuno ne aveva mai visti.')}`, centro(v)); } }
}
// si rallenta se davanti c'è qualcuno, una bestia o un altro carro che va dalla stessa parte
function frena(w, q) {
  if (q.freno > w.t) return true; if ((w.t + q.id) % 5 || w.t < (q.pass || 0)) return false; const vx = Math.sign(q.via[0] - q.x) * (Math.abs(q.via[0] - q.x) > 0.15 ? 1 : 0), vy = Math.sign(q.via[1] - q.y) * (Math.abs(q.via[1] - q.y) > 0.15 ? 1 : 0), X = q.x + vx * 1.5, Y = q.y + vy * 1.2, li = (o, r) => Math.abs(o.x - X) < r && Math.abs(o.y - Y) < r * 0.8;
  const c = w.carri.some((o) => o !== q && o.via && o.id < q.id && li(o, 0.9) && Math.sign(o.via[0] - o.x) * vx + Math.sign(o.via[1] - o.y) * vy > 0) || w.gente.some((p) => !p.dentro && li(p, 0.6)) || w.bestie.some((b) => li(b, 0.8) && ((b.att = 0), 1));
  if (!c) { q.fn = 0; return false; } q.freno = w.t + 6; if ((q.fn = (q.fn || 0) + 1) > 4) { q.fn = 0; q.pass = w.t + 40; } return true;
}
export function tickCarro(w, R, q) {
  const d = R.mezzi[q.k], v = w._.vil.get(q.v); if (q.chi || q.mio) return; if (!d || !v) return; // lo guida chi gioca
  if (q.via && frena(w, q)) return;
  if (q.via) { const i = idx(q.x | 0, q.y | 0), s = d.passo * (w.strade?.[i] ? 1.25 : w.usura[i] > 9 ? 1 : 0.75); if (w.usura[i] < 40 && (w.t + q.id) % 4 === 0) w.usura[i] += 0.3; if (muoviVia(q, s)) return; return arrivoCarro(w, R, q, d, v); }
  if (q.att > 0) { q.att--; return; } if (!q.fuori && (ora(w) > 20.5 || ora(w) < 5)) { q.att = 60; return; } // di notte si dorme
  if (q.fuori === 1) { const c = sosta(w, R, v), via = q.st ? q.st : c && viaCarro(w, R, q.x, q.y, c[0], c[1]); q.fuori = 2; q.st = null; if (via) q.via = [...via]; else { q.fuori = 0; q.att = 100; if (c) { q.x = c[0]; q.y = c[1]; } } return; }
  const vie = []; if (d.usi !== 'paese') for (const k in w.vie || {}) { const g = w.vie[k]; if (!percorribile(g) || (g.a !== v.id && g.b !== v.id)) continue; const o = w._.vil.get(g.a === v.id ? g.b : g.a); if (viva(w, o) && !inLotta(w, v, o)) vie.push([g, o]); }
  if (vie.length && prob(w, 0.72)) { const [g, o] = uno(w, vie), cel = g.a === v.id ? g.p : [...g.p].reverse(), testa = viaCarro(w, R, q.x, q.y, cel[0] % L + 0.5, ((cel[0] / L) | 0) + 0.5); if (testa) { const pt = []; for (let i = 1; i < cel.length; i++) pt.push(cel[i] % L + 0.5, ((cel[i] / L) | 0) + 0.5); q.via = [...testa, ...pt]; q.st = []; for (let i = cel.length - 1; i >= 0; i--) q.st.push(cel[i] % L + 0.5, ((cel[i] / L) | 0) + 0.5); q.o = o.id; q.fuori = 1; q.car = carico(w, R, v, o, d.carico || 6); return; } }
  // un giro per il paese: ai campi, al mercato, al magazzino
  const e = w.edifici.filter((e) => e.v === v.id && e.fatto && !R.edifici[e.k].centro); if (e.length) { const m = uno(w, e), c = libera(w._.bl, m.x + m.w / 2, m.y + m.h + 0.8), via = c && viaCarro(w, R, q.x, q.y, c[0], c[1]); if (via) { q.via = [...via]; q.o = 0; q.fuori = 1; q.st = null; return; } } q.att = 120;
}
function arrivoCarro(w, R, q, d, v) {
  if (q.fuori === 2) { scarica(w, R, v, q.car); q.car = null; q.fuori = 0; q.att = ri(w, 120, 420); return; } const o = q.o && w._.vil.get(q.o); q.att = ri(w, 60, 220); if (!viva(w, o)) return;
  q.att += 120; scarica(w, R, o, q.car); incasso(w, R, v, o, q.car); q.car = carico(w, R, o, v, d.carico || 6); v.rel[o.id] = o.rel[v.id] = lim((v.rel[o.id] ?? 0) + 0.4, -100, 100); trapela(w, R, o, v);
}
