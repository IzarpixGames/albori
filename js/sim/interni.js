// Dentro il Braciere e la banca centrale. Chi è sceso entra dalla porta e cammina in una stanza di 24 × 16 passi.
// p.int = { e: edificio, x, y, al: da quando suona l'allarme, gu: [{ id, x, y, hp, pr }], vai: dove si è toccato }. Fuori, nel mondo, il corpo resta sulla soglia (p.dentro).
import { L, T, LUCE, ANNO, rf, prob, lim, idx, dist, eta } from './base.js';
import { abitanti } from './villaggi.js'; import { armaDi, ferisci, emo } from './favilli.js'; import { racconta } from './cronaca.js';
import { azioniSu, fa, metti, SOLO } from './giocatore.js'; import { inMano, offesa, cercato, tiro } from './armi.js'; import { incolpa, colpa } from './bando.js'; import { offerta } from './richieste.js'; import { valore } from './moneta.js'; import { tipoSt, azioniSt, cominciaSt, finitaSt, GUARDIE, POSTI_ST, MURI_ST, MURI_TIPO } from './stanze.js';

export const SI_ENTRA = new Set(['braciere', 'banca_centrale']), LARGA = 24, ALTA = 16;
// x0, y0, x1, y1: dove i piedi non passano
const MURI = { braciere: [[0, 0, 24, 5.4], [8.4, 0, 15.7, 5.95], [9.5, 8.7, 14.5, 10.8], [0, 11.2, 4.6, 12.5], [19.4, 11.2, 24, 12.5]], banca_centrale: [[0, 0, 24, 5.3], [7.2, 0, 16.8, 6.9], [17.6, 0, 22.4, 5.8], [1.7, 8.4, 6.3, 10.9], [18.6, 9.9, 22.4, 11.7]] };
export const POSTI = { braciere: { capo: [12, 6.6, 2.7], bacheca: [5, 6, 2.5], cassa: [19.4, 6, 2.6], fuoco: [12, 11.3, 2.6], porta: [12, 15, 1.9] }, banca_centrale: { sportello: [12, 7.6, 4], quadro: [4.3, 5.9, 2.4], tavolo: [4, 11.5, 2.4], caveau: [20, 6.4, 2.5], porta: [12, 15, 1.9] } };
export const casaDi = (w, p) => (p.int ? w._.ed.get(p.int.e) : null);
const dico = (w, s, k) => (w._.voci ||= []).push({ s, k }), chiuso = (k, x, y) => x < 1 || x > 23 || y > 15.4 || (MURI[k] || MURI_TIPO[k] || MURI_ST).some((q) => x > q[0] && x < q[2] && y > q[1] && y < q[3]);
// che stanza è: il Braciere, la banca o una di quelle moderne (stanze.js)
export const tipoDi = (w, e) => (!e ? null : SI_ENTRA.has(e.k) ? e.k : tipoSt(w, e)), postiDi = (w, e) => { const t = tipoDi(w, e); return t && (POSTI[t] || POSTI_ST); };
export const sipuo = (w, p, e) => !!e && !!tipoDi(w, e) && e.fatto && e.hp > 0 && !p.guida && !p.barca && !p.int;

export function entra(w, R, p, e) {
  if (!sipuo(w, p, e)) return false; p.monta = 0; p.f = null; p.via = null; p.att = 0; p.con = 0; p.st = 'fermo'; p.x = e.x + e.w / 2; p.y = e.y + e.h + 0.4; w._.mirino = 0; w._.verso = { x: 0, y: -1 };
  const v = w._.vil.get(e.v), gu = (e.gu || []).map((i) => w._.id.get(i)).filter((o) => o && !o.morto && o !== p && o.hp > 35), altre = v ? abitanti(w, v).filter((o) => o !== p && !gu.includes(o) && o.id !== v.capo && !o.nave && !o.perso && o.pa !== p.id && o.hp > 50 && eta(w, o) >= 18 && eta(w, o) < 60 && o.cor > 0.45) : [];
  const quante = GUARDIE[tipoDi(w, e)] || 0; while (gu.length < quante && altre.length) gu.push(altre.shift()); p.int = { e: e.id, x: 12, y: 14.2, gu: gu.slice(0, quante).map((o, i) => ({ id: o.id, x: i ? 16.4 : 7.6, y: 13, hp: 100, pr: 0 })) }; p.dentro = 1;
  if (e.v !== p.v && cercato(w, p, e.v)) allarme(w, p, 'Ti hanno riconosciuto. Le guardie chiudono la strada.'); return true;
}
export function esci(w, p) { const e = casaDi(w, p); p.int = null; p.dentro = 0; p.f = null; p.via = null; p.att = 0; p.st = 'fermo'; if (e) { p.x = e.x + e.w / 2; p.y = e.y + e.h + 0.5; if (w._.bl[idx(p.x | 0, p.y | 0)]) p.y += 0.6; } w._.uscito = w.t; return true; }
export function allarme(w, p, s) { if (p.int.al) return; p.int.al = w.t; for (const g of p.int.gu) g.pr = w.t + 14; if (p.int.gu.length) dico(w, s, 'sfida'); }

// un passo nella stanza: contro uno spigolo si scivola di lato, come fuori
export function cammina(w, p, dx, dy, s) {
  const q = p.int, k = tipoDi(w, casaDi(w, p)); if (!k) return; const d = Math.hypot(dx, dy) || 1, m = Math.min(1, d); s *= 2.3 * m; const X = q.x + dx / d * s, Y = q.y + dy / d * s, ok = (x, y) => !chiuso(k, x, y); w._.verso = { x: dx / d, y: dy / d }; if (Math.abs(dx) > 0.1 && !(w.t - p.tiro < 8 && inMano(p))) p.dir = dx < 0 ? -1 : 1;
  if (ok(X, Y)) { q.x = X; q.y = Y; } else if (Math.abs(dx) > 0.1 && ok(X, q.y)) q.x = X; else if (Math.abs(dy) > 0.1 && ok(q.x, Y)) q.y = Y; else { const o = Math.abs(dx) > Math.abs(dy); for (const n of [0.6, -0.6, 1.4, -1.4]) if (o ? ok(q.x + Math.sign(dx) * 0.4, q.y + n) && ok(q.x, q.y + Math.sign(n) * s * 0.7) : ok(q.x + n, q.y + Math.sign(dy) * 0.4) && ok(q.x + Math.sign(n) * s * 0.7, q.y)) { if (o) q.y += Math.sign(n) * s * 0.7; else q.x += Math.sign(n) * s * 0.7; break; } }
  if (q.y > 15.15 && dy > 0 && Math.abs(q.x - 12) < 1.9) esci(w, p); // si esce camminando sulla soglia
}
export function avanza(w, R, p, dt, base) { // a ogni fotogramma: levetta, tasti, o il punto toccato
  const m = w._.mano, q = p.int; if (m && (m.dx || m.dy)) { q.vai = null; if (p.st !== 'fermo') { p.f = null; p.att = 0; p.st = 'fermo'; } return cammina(w, p, m.dx, m.dy, base * dt); }
  if (q.vai) { const dx = q.vai.x - q.x, dy = q.vai.y - q.y, d = Math.hypot(dx, dy), a = q.vai.a, x = q.x, y = q.y; if (d < 0.25 && q.vai.via?.length) { const [n, ...via] = q.vai.via; q.vai = { x: n[0], y: n[1], via, no: 0, a }; return; } if (d < 0.25 || (a && azioni(w, R, p).some((b) => b.id === a.id))) { q.vai = null; if (a) fa(w, R, p, a); return; } cammina(w, p, dx / d, dy / d, Math.min(base * dt, d / 2.3)); if (p.int && Math.hypot(q.x - x, q.y - y) < 0.004 && ++q.vai.no > 12) q.vai = null; }
}
// la strada fra i mobili: quadretti di mezzo passo, poi si tira dritto dove si può
function strada(k, x0, y0, x1, y1) {
  const C = (x, y) => Math.round(y * 2) * 49 + Math.round(x * 2), lib = (i) => !chiuso(k, (i % 49) / 2, (i / 49 | 0) / 2), da = C(x0, y0); let a = C(x1, y1); if (!lib(a)) { let m = -1, md = 1e9; for (let i = 0; i < 49 * 32; i++) if (lib(i)) { const d = dist((i % 49) / 2, (i / 49 | 0) / 2, x1, y1); if (d < md) { md = d; m = i; } } a = m; x1 = (a % 49) / 2; y1 = (a / 49 | 0) / 2; }
  const pr = new Map([[da, -1]]), q = [da]; for (let n = 0; n < q.length && !pr.has(a); n++) { const i = q[n], x = i % 49; for (const d of [-1, 1, -49, 49, -50, -48, 48, 50]) { const j = i + d; if (j < 0 || j >= 49 * 32 || Math.abs(j % 49 - x) > 1 || pr.has(j) || !lib(j)) continue; if ((d & 1) === 0 && !(lib(i + (d > 0 ? 49 : -49)) && lib(j - (d > 0 ? 49 : -49)))) continue; pr.set(j, i); q.push(j); } } if (!pr.has(a)) return [[x1, y1]];
  const l = [[x1, y1]]; for (let i = pr.get(a); i > -1 && i !== da; i = pr.get(i)) l.unshift([(i % 49) / 2, (i / 49 | 0) / 2]); const dritta = (a, b) => { const n = Math.ceil(dist(...a, ...b) * 5); for (let i = 1; i < n; i++) if (chiuso(k, a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n)) return false; return true; };
  const out = []; let io = [x0, y0]; for (let i = 0; i < l.length;) { let j = i; for (let n = i + 1; n < l.length; n++) if (dritta(io, l[n])) j = n; out.push((io = l[j])); i = j + 1; } return out;
}
export function manda(w, p, x, y, a) { x = lim(x, 1, 23); y = lim(y, 5, 15.6); if (!a && y > 14.5 && Math.abs(x - 12) < 2) a = { id: 'esci', c: 'int', b: p.int.e }; const via = strada(tipoDi(w, casaDi(w, p)), p.int.x, p.int.y, x, y), [q0] = via; p.int.vai = { x: q0[0], y: q0[1], via: via.slice(1), no: 0, a }; return true; }

// ---- quello che si può fare dentro ----
const vicino = (p, q) => dist(p.int.x, p.int.y * 1.15, q[0], q[1] * 1.15) < q[2];
export function azioni(w, R, p) {
  const e = casaDi(w, p), ti = tipoDi(w, e); if (!ti) return []; const P = postiDi(w, e), v = w._.vil.get(e.v), c = w._.id.get(v?.capo), out = [], A = (id, nome, ic, x) => out.push({ id, nome, ic, c: 'int', b: e.id, ...x }), su = azioniSu(w, R, p, 'casa', e).filter((a) => a.id !== 'dentro'), di = (...k) => out.push(...su.filter((a) => k.includes(a.id)));
  const con = p.conto || 0, mia = e.v === p.v;
  if (!SI_ENTRA.has(ti)) azioniSt(w, R, p, e, ti, A, vicino, di);
  else if (e.k === 'braciere') {
    if (vicino(p, P.capo)) { if (c && c !== p && !c.morto) A('parla_capo', 'Parla', 'u_gente', { su: c.nome, chi: c.id }); di('consegnati', 'governa', 'guida', 'prova'); if (v && !mia && !colpa(p, v.id) && !p.pena && (c?.leg?.[p.id] || 0) >= 20) A('chiedi_posto', 'Chiedi un posto', 'capanna', { su: v.nome }); }
    if (vicino(p, P.bacheca)) { const l = (w.offerte || []).map((f) => w._.id.get(f.chi)).filter((o) => o && o.v === e.v && !o.morto && offerta(w, o)).slice(0, 3); for (const o of l) out.push({ id: 'ascolta', c: 'avviso', b: o.id, nome: 'Leggi', ic: 'u3_12', su: `Avviso di ${o.nome}` }); if (!l.length) A('niente', 'Leggi', 'u3_12', { su: 'Bacheca' }); }
    if (vicino(p, P.cassa)) { di('posa', 'prendi', 'versa', 'lavora', 'mercato', 'ricetta'); if (!mia && !p.pena && !(e.svuota > w.t)) A('ruba', 'Svuota la cassa', 'vo_11', { su: v?.nome, male: 1 }); }
    if (vicino(p, P.fuoco) && !p.int.al) A('scalda', 'Riposa al fuoco', 'u_fiamma', { su: p.hp < 99 ? 'Riprendi le forze' : 'Braciere' });
  } else {
    if (vicino(p, P.sportello)) { if (w.mon) { if ((p.soldi || 0) >= 0.05) A('deposita', 'Deposita tutto', 'u3_11', { su: 'Al sicuro, e rende' }); if (con >= 0.05) A('ritira', 'Ritira tutto', 'u3_11', { su: `${con >= 100 ? Math.round(con) : Math.round(con * 10) / 10} in banca`.replace('.', ',') }); if (!out.length) A('niente', 'Chiedi', 'u_gente', { su: 'Sportello' }); } }
    if (vicino(p, P.quadro)) A('prezzi', 'Guarda i prezzi', 'u3_17', { su: 'Quadro' }); if (vicino(p, P.tavolo)) A('leve', 'Decidi per la banca', 'stendardo', { su: 'Governatore' });
    if (vicino(p, P.caveau) && w.mon && !p.pena) { if (e.svuota > w.t) A('niente', 'Guarda', 'vo_15', { su: 'Caveau vuoto' }); else A('svaligia', 'Apri il caveau', 'vo_10', { su: 'Oro della banca', male: 1 }); }
  }
  if (vicino(p, P.porta)) A('esci', 'Esci', 'vo_9', {}); if (p.fame > 12 && Object.keys(p.sacco || {}).some((r) => R.risorse[r]?.tipo === 'cibo' && p.sacco[r] >= 1)) out.push({ id: 'mangia', nome: 'Mangia', ic: 'i_carne' }); return out;
}
// comincia (dentro fa) e finisce (dentro compiuto): via(k, stato, durata)
export function comincia(w, R, p, a, via) {
  const e = casaDi(w, p); if (!e) return false; const v = w._.vil.get(e.v); if (a.id.startsWith('pr_')) return cominciaSt(w, R, p, a, via, e, tipoDi(w, e)); if (a.id === 'niente' && !SI_ENTRA.has(e.k)) return true;
  switch (a.id) {
    case 'esci': return esci(w, p); case 'niente': dico(w, e.k === 'braciere' ? 'Oggi in bacheca non c\'è niente.' : e.svuota > w.t ? 'È rimasta solo polvere.' : 'Qui tengono al sicuro i soldi di tutti. Torna quando ne hai.', 'guida'); return true;
    case 'parla_capo': return via('parla', 'parla', 22); case 'scalda': return via('esci', 'cura', 18); case 'ruba': case 'svaligia': allarme(w, p, a.id === 'ruba' ? 'Qualcuno grida. Arrivano le guardie.' : 'Suona la campana. Hai poco tempo.'); return via('esci', 'lavora', a.id === 'ruba' ? 22 : 56);
    case 'deposita': p.conto = (p.conto || 0) + p.soldi; p.soldi = 0; return true; case 'ritira': p.soldi = (p.soldi || 0) + p.conto; p.conto = 0; return true;
    case 'chiedi_posto': { const c = w._.id.get(v.capo); return c ? fa(w, R, p, { id: 'entra', c: 'dentro', b: c.id }) : false; }
  } return false;
}
export function finita(w, R, p, f) {
  const e = casaDi(w, p); if (!e) return; const v = w._.vil.get(e.v); if (f.id.startsWith('pr_')) return finitaSt(w, R, p, f, e, tipoDi(w, e));
  if (f.id === 'parla_capo') { const c = w._.id.get(v?.capo); if (c && !c.morto) { c.leg[p.id] = lim((c.leg[p.id] || 0) + 7, -100, 100); p.leg[c.id] = c.leg[p.id]; } }
  if (f.id === 'scalda') { p.hp = Math.min(100, p.hp + 14); p.malato = Math.max(0, p.malato - 60); if (p.hp < 99) fa(w, R, p, { id: 'scalda', c: 'int', b: e.id }); }
  if (f.id === 'ruba' && v) { e.svuota = w.t + LUCE * 2; let s = ''; if (w.mon && v.soldi > 0) { const n = v.soldi * 0.22; v.soldi -= n; p.soldi = (p.soldi || 0) + n; s = 'monete'; } else for (const r of Object.keys(v.m).filter((r) => R.risorse[r] && v.m[r] >= 4).sort((a, b) => valore(w, R, v, b) - valore(w, R, v, a)).slice(0, 4)) { const n = metti(w, p, r, Math.min(5, v.m[r] * 0.3)); v.m[r] -= n; s = 'provviste'; } colpo(w, p, v, 0.8, s ? `Hai preso le ${s} di ${v.nome}. Adesso esci.` : 'La cassa era vuota.'); racconta(w, 'sfida', 2, `La cassa del Braciere di ${v.nome} è stata svuotata in pieno consiglio. Tutti fanno lo stesso nome: ${p.nome}.`, v, p.id); }
  if (f.id === 'svaligia' && w.mon) { e.svuota = w.t + ANNO; const M = w.mon, n = rf(w, 160, 260) * (M.px || 1); M.oro = Math.max(0, M.oro * 0.93); M.fid = Math.max(0, M.fid - 0.08); p.soldi = (p.soldi || 0) + n; p.fama += 3; colpo(w, p, v, 2.2, 'Il caveau è aperto: l\'oro è tuo, se riesci a uscire.'); p.bio.push({ t: w.t, s: 'svaligia la banca centrale' }); racconta(w, 'moneta', 3, `${p.nome} esce dalla banca centrale con l'oro nel sacco. Davanti agli sportelli si forma una fila che non finisce.`, e, p.id); }
}
export function colpo(w, p, v, n, s) { if (v && v.id !== SOLO) { incolpa(w, p, v.id, n); if (v.id !== p.v || n > 1) (p.ric ||= {})[v.id] = Math.max(p.ric[v.id] || 0, w.t + LUCE * 1.5); } dico(w, s, 'dono'); }

// ---- le guardie ----
export function tick(w, R, p) {
  const e = casaDi(w, p); if (!e || !e.fatto || !(e.hp > 0) || !tipoDi(w, e)) { esci(w, p); if (e || p.hp > 0) dico(w, 'La stanza crolla. Fai appena in tempo a uscire.', 'morte'); return; } p.dentro = 1; const q = p.int; if (!q.al) return; const A = armaDi(w._.vil.get(e.v)), r = A ? 7 : 1.9;
  for (const g of q.gu) { if (g.hp <= 0) continue; const d = dist(g.x, g.y, q.x, q.y); g.dir = q.x < g.x ? -1 : 1; g.va = 0; if (d > r) { const dx = (q.x - g.x) / d, dy = (q.y - g.y) / d, s = 0.62, ok = (x, y) => !chiuso(tipoDi(w, e), x, y); if (ok(g.x + dx * s, g.y + dy * s)) { g.x += dx * s; g.y += dy * s; } else if (ok(g.x + Math.sign(dx) * s, g.y)) g.x += Math.sign(dx) * s; else if (ok(g.x, g.y + Math.sign(dy) * s)) g.y += Math.sign(dy) * s; g.va = 1; continue; }
    if (w.t < g.pr) continue; g.pr = w.t + (A ? 30 : 15) + (g.id % 7); g.tiro = w.t; if (A && d > 1.9 && !prob(w, A.mira * 0.75)) { spari(w, g, q, A.k, 1); continue; } if (A && d > 1.9) spari(w, g, q, A.k, 0); ferisci(w, R, p, A ? rf(w, A.da, A.a) * 0.42 : rf(w, 6, 14), 'guerra'); }
}
const spari = (w, a, b, k, storto) => { const l = (w._.dardi ||= []); l.push({ x0: a.x, y0: a.y - 1.4, x: b.x + (storto ? rf(w, -1.6, 1.6) : 0), y: b.y - (storto ? rf(w, -0.6, 2.4) : 1.2), k, t: w.t }); if (l.length > 12) l.shift(); };
// chi gioca spara o colpisce anche dentro: le guardie ferite si ritirano, non muoiono
export function spara(w, R, p, dir) {
  const q = p.int, A = inMano(p), r = A ? (A.corpo ? A.r + 0.4 : Math.min(12, A.r + 2)) : 2.4, k = dir || w._.verso || { x: p.dir || 1, y: 0 }; if (w.t < (p.pronta || 0)) return true; p.pronta = w.t + (A?.ric || 7); p.tiro = w.t; if (p.f) { p.f = null; p.att = 0; p.st = 'fermo'; } let b = null, bs = 1e9; for (const g of q.gu) { if (g.hp <= 0) continue; const dx = g.x - q.x, dy = g.y - q.y, d = Math.hypot(dx, dy), av = dx * k.x + dy * k.y, la = Math.abs(dx * k.y - dy * k.x); if (d > r || (dir && (av <= 0 || la > Math.max(1.6, av * 0.4)))) continue; const s = d + la * (dir ? 2 : 0.3); if (s < bs) { bs = s; b = g; } }
  if (!b) { if (A) spari(w, q, { x: q.x + k.x * r * 0.8, y: q.y + k.y * r * 0.8 + 1.2 }, A.k, 0); return true; } p.dir = b.x < q.x ? -1 : 1; if (A) spari(w, q, b, A.k, 0); b.hp -= A ? rf(w, A.da, A.a) * 0.8 : rf(w, 14, 26); b.col = w.t; allarme(w, p, 'Le guardie ti saltano addosso.'); const o = w._.id.get(b.id); if (o) { offesa(w, p, o, false); if (b.hp <= 0) { o.hp = Math.min(o.hp, 30); emo(w, o, 'u_teschio', 80); } } return true;
}
export const bersaglio = (p) => { if (!p.int) return null; let b = null, bd = 12; for (const g of p.int.gu) { const d = dist(g.x, g.y, p.int.x, p.int.y); if (g.hp > 0 && p.int.al && d < bd) { bd = d; b = g; } } return b; };
