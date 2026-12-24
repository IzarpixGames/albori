// Dentro gli edifici. Le piante (stanze, porte, mobili, posti, gente) stanno in piante.js; qui si cammina, si agisce, si spara e si muove chi c'è.
// p.int = { e: edificio, pi: pianta, x, y, al: da quando suona l'allarme, pe: chi c'è, perm: può usare i computer della banca, gd: chi lo accompagna, vai: dove si è toccato }. Fuori, nel mondo, il corpo resta sulla soglia (p.dentro).
// pe: { i: posto nella pianta, id: Favillo vero o 0, m: a chi somiglia, r: ruolo, x, y, hp, mo: quando è caduto, via: strada, pau: da quando scappa }. e.mo: chi è caduto qui da poco.
import { L, LUCE, ANNO, rf, prob, lim, idx, dist, eta } from './base.js';
import { abitanti } from './villaggi.js'; import { armaDi, ferisci, emo, muore } from './favilli.js'; import { racconta } from './cronaca.js';
import { azioniSu, fa, metti, SOLO } from './giocatore.js'; import { inMano, offesa, cercato, volo, gesto } from './armi.js'; import { incolpa, colpa } from './bando.js'; import { offerta } from './richieste.js'; import { valore } from './moneta.js'; import { tipoSt, azioniSt, cominciaSt, finitaSt } from './stanze.js'; import { pianta, libero, strada, vede, stanzaA } from './piante.js';

import * as Gr from './grotta.js';

export const SI_ENTRA = new Set(['braciere', 'banca_centrale']);
export const casaDi = (w, p) => (p.int ? (p.int.e === Gr.GROTTA ? Gr.luogo(w) : w._.ed.get(p.int.e)) : null);
const dico = (w, s, k) => (w._.voci ||= []).push({ s, k }), dice = (w, g, s) => { w._.dice = { i: g.i, s }; };
export const tipoDi = (w, e) => (!e ? null : e.k === 'grotta' ? 'grotta' : SI_ENTRA.has(e.k) ? e.k : tipoSt(w, e));
// quale pianta ha un edificio: Bracieri e banche cambiano con i secoli
export function piantaDi(w, e) {
  const t = tipoDi(w, e); if (!t || !SI_ENTRA.has(t)) return t; const v = w._.vil.get(e.v), an = w.t / ANNO, s = v?.sec ?? Math.floor(an / 100), era = v?.era || 0;
  if (t === 'braciere') return (w.cal ? s < 17 : era < 4) ? 'sala_ant' : 'municipio'; return (w.cal ? an < 1850 : era < 5) ? 'banca1' : 'banca2';
}
export const piantaP = (p) => (p.int?.pi ? pianta(p.int.pi) : null), postiDi = (w, e, p) => (p?.int?.pi ? pianta(p.int.pi) : pianta(piantaDi(w, e)))?.P;
export const sipuo = (w, p, e) => !!e && !!tipoDi(w, e) && e.fatto && e.hp > 0 && !p.guida && !p.barca && !p.int;
const semi = (a, b) => { let h = (a * 73856093) ^ (b * 19349663); h = Math.imul(h ^ (h >>> 13), 1274126177); return (h ^ (h >>> 16)) >>> 0; };

export function entra(w, R, p, e) {
  if (!sipuo(w, p, e)) return false; const pi = piantaDi(w, e), P = pianta(pi); if (!P) return false; p.monta = 0; p.f = null; p.via = null; p.att = 0; p.con = 0; p.st = 'fermo'; p.x = e.x + e.w / 2; p.y = e.y + e.h + 0.4; w._.mirino = 0; w._.verso = { x: 0, y: -1 };
  p.int = { e: e.id, pi, x: P.via[0], y: P.via[1] - 1.6, pe: pi === 'grotta' ? [] : popola(w, p, e, P) }; p.dentro = 1; w._.R = R; if (pi === 'grotta') { Gr.prepara(w, p); return true; } if (e.v !== p.v && cercato(w, p, e.v)) allarme(w, p, 'Ti hanno riconosciuto. Le guardie chiudono la strada.'); return true;
}
// chi c'è dentro: qualcuno del villaggio, gli altri sono di passaggio. Tutti adulti
function popola(w, p, e, P) {
  const v = w._.vil.get(e.v); if (!v) return []; const ad = abitanti(w, v).filter((o) => o !== p && !o.morto && eta(w, o) >= 18), li = ad.filter((o) => !o.nave && !o.perso && o.pa !== p.id && o.hp > 40 && o.id !== v.capo && eta(w, o) < 70), gu = (e.gu || []).map((i) => w._.id.get(i)).filter((o) => o && li.includes(o)), altri = li.filter((o) => !gu.includes(o)), forti = altri.filter((o) => o.cor > 0.45), capo = w._.id.get(v.capo); let veri = Math.min(Math.ceil(P.gente.length * 0.4), Math.floor(ad.length * 0.3)); if (!ad.length) return [];
  e.mo = (e.mo || []).filter((m) => m.pi === P.k && w.t - m.t < LUCE * 2); if (!e.mo.length) delete e.mo; const casa = P.k === 'casa' && p.casa === e.id, out = [];
  P.gente.forEach((q, i) => {
    const giu = e.mo?.find((m) => m.i === i), sm = semi(e.id, i + 1); let o = null; if (giu) { out.push({ i, id: 0, m: giu.m, sm: giu.sm, s: giu.s, r: q.r, x: giu.x, y: giu.y, dir: q.dir, hp: 0, mo: giu.t }); return; } if (casa) return;
    if (q.r === 'capo') { if (!capo || capo === p || capo.morto || capo.nave) return; o = capo; } else if (q.r === 'guardia') { o = gu.shift() || null; if (!o && veri > 0 && forti.length) { o = forti.shift(); altri.splice(altri.indexOf(o), 1); veri--; } } else if (veri > 0 && altri.length && q.r !== 'cliente' && q.r !== 'detenuto') { o = altri.splice(sm % altri.length, 1)[0]; const f = forti.indexOf(o); if (f >= 0) forti.splice(f, 1); veri--; }
    const m = o || ad[sm % ad.length]; out.push({ i, id: o?.id || 0, m: m.id, sm: sm % 9973, s: m.s, r: q.r, x: q.x, y: q.y, dir: q.dir, hp: q.r === 'guardia' ? 100 : 70, t: w.t + sm % 90 });
  }); return out;
}
export function esci(w, p) { const e = casaDi(w, p); if (p.int?.gr) Gr.fuori(w, p); w._.balzo = null; p.int = null; p.dentro = 0; p.f = null; p.via = null; p.att = 0; p.st = 'fermo'; if (e) { p.x = e.x + e.w / 2; p.y = e.y + e.h + 0.5; if (w._.bl[idx(p.x | 0, p.y | 0)]) p.y += 0.6; } w._.uscito = w.t; return true; }
export function allarme(w, p, s) { const q = p.int; if (q.al || q.gr) return; q.al = w.t; q.gd = null; let n = 0; for (const g of q.pe) { if (g.hp <= 0 || g.via_) continue; if (g.r === 'guardia') { g.pr = w.t + 14; g.via = null; n++; } else spavento(w, g); } if (n) dico(w, s, 'sfida'); }
const spavento = (w, g) => { if (g.pau || g.hp <= 0 || g.r === 'guardia' || Gr.MOSTRI.has(g.r)) return; g.pau = w.t + semi(g.i, w.t) % 9; g.giu_ = g.r === 'detenuto' || semi(g.i, g.sm) % 5 === 0 ? 1 : 0; g.via = null; };

// un passo nella stanza: contro uno spigolo si scivola di lato, come fuori
export function cammina(w, p, dx, dy, s) {
  const q = p.int, P = piantaP(p); if (!P) return; const d = Math.hypot(dx, dy) || 1, m = Math.min(1, d); s *= 2.3 * m; const X = q.x + dx / d * s, Y = q.y + dy / d * s, ok = q.gr ? (x, y) => libero(P, x, y) && !Gr.chiuso(p, x, y) : (x, y) => libero(P, x, y); w._.verso = { x: dx / d, y: dy / d }; if (Math.abs(dx) > 0.1 && !(w.t - p.tiro < 8 && inMano(p))) p.dir = dx < 0 ? -1 : 1;
  if (ok(X, Y)) { q.x = X; q.y = Y; } else if (Math.abs(dx) > 0.1 && ok(X, q.y)) q.x = X; else if (Math.abs(dy) > 0.1 && ok(q.x, Y)) q.y = Y; else { const o = Math.abs(dx) > Math.abs(dy); for (const n of [0.6, -0.6, 1.4, -1.4]) if (o ? ok(q.x + Math.sign(dx) * 0.4, q.y + n) && ok(q.x, q.y + Math.sign(n) * s * 0.7) : ok(q.x + n, q.y + Math.sign(dy) * 0.4) && ok(q.x + Math.sign(n) * s * 0.7, q.y)) { if (o) q.y += Math.sign(n) * s * 0.7; else q.x += Math.sign(n) * s * 0.7; break; } }
  if (q.y > P.H - 0.8 && dy > 0 && Math.abs(q.x - P.via[0]) < 1.9) esci(w, p); // si esce camminando sulla soglia
}
export function avanza(w, R, p, dt, base) { // a ogni fotogramma: levetta, tasti, il punto toccato, o chi accompagna
  const m = w._.mano, q = p.int; if (!piantaP(p)) return; if (w._.balzo) { const b = w._.balzo, v = w._.verso; b.r -= dt; if (b.r <= 0) w._.balzo = null; cammina(w, p, b.x, b.y, 1.05 * Math.min(1, dt)); if (p.int) w._.verso = v; return; } if (m && (m.dx || m.dy)) { q.vai = null; if (q.gd) q.gd.solo = 1; if (p.st !== 'fermo') { p.f = null; p.att = 0; p.st = 'fermo'; } return cammina(w, p, m.dx, m.dy, base * dt); }
  if (q.gd && !q.gd.solo && !q.vai && !(p.att > 0)) { const g = q.pe[q.gd.g]; if (g && dist(g.x, g.y, q.x, q.y) > 2.6) { const l = strada(piantaP(p), q.x, q.y, g.x, g.y); if (l) q.vai = { x: l[0][0], y: l[0][1], via: [], no: 0, segue: 1 }; } }
  if (q.vai) { const dx = q.vai.x - q.x, dy = q.vai.y - q.y, d = Math.hypot(dx, dy), a = q.vai.a, x = q.x, y = q.y; if (q.vai.segue) { const g = q.gd && q.pe[q.gd.g]; if (!g || dist(g.x, g.y, q.x, q.y) < 1.8) { q.vai = null; return; } } if (d < 0.25 && q.vai.via?.length) { const [n, ...via] = q.vai.via; q.vai = { x: n[0], y: n[1], via, no: 0, a }; return; } if (d < 0.25 || (a && azioni(w, R, p).some((b) => b.id === a.id && b.b === a.b))) { q.vai = null; if (a) fa(w, R, p, a); return; } cammina(w, p, dx / d, dy / d, Math.min(base * dt, d / 2.3)); if (p.int && Math.hypot(q.x - x, q.y - y) < 0.004 && ++q.vai.no > 12) q.vai = null; }
}
export function manda(w, p, x, y, a) { const P = piantaP(p); if (!P) return false; if (!a && y > P.H - 1.6 && Math.abs(x - P.via[0]) < 2.2) a = { id: 'esci', c: 'int', b: p.int.e }; const via = strada(P, p.int.x, p.int.y, lim(x, 0.5, P.W - 0.5), lim(y, 1, P.H - 0.5)); if (!via) return false; const [q0] = via; if (p.int.gd) p.int.gd.solo = 1; p.int.vai = { x: q0[0], y: q0[1], via: via.slice(1), no: 0, a }; return true; }

// ---- quello che si può fare dentro ----
const vicino = (p, q) => !!q && dist(p.int.x, p.int.y * 1.15, q[0], q[1] * 1.15) < q[2];
export function azioni(w, R, p) {
  const e = casaDi(w, p), ti = tipoDi(w, e); if (!ti) return []; const P = postiDi(w, e, p), v = w._.vil.get(e.v), c = w._.id.get(v?.capo), out = [], A = (id, nome, ic, x) => out.push({ id, nome, ic, c: 'int', b: e.id, ...x }), su = (ti === 'grotta' ? [] : azioniSu(w, R, p, 'casa', e)).filter((a) => a.id !== 'dentro'), di = (...k) => out.push(...su.filter((a) => k.includes(a.id)));
  const con = p.conto || 0, mia = e.v === p.v;
  const g = conChi(w, p); if (g?.r === 'guida') guidaSu(w, p, e, g, A);
  if (ti === 'grotta') Gr.azioni(w, R, p, P, A); else if (!SI_ENTRA.has(ti)) azioniSt(w, R, p, e, ti, A, vicino, di, P);
  else if (e.k === 'braciere') {
    if (vicino(p, P.capo)) { if (c && c !== p && !c.morto) A('parla_capo', 'Parla', 'u_gente', { su: c.nome, chi: c.id }); di('consegnati', 'governa', 'guida', 'prova'); if (v && !mia && !colpa(p, v.id) && !p.pena && (c?.leg?.[p.id] || 0) >= 20) A('chiedi_posto', 'Chiedi un posto', 'capanna', { su: v.nome }); }
    if (vicino(p, P.bacheca)) { const l = (w.offerte || []).map((f) => w._.id.get(f.chi)).filter((o) => o && o.v === e.v && !o.morto && offerta(w, o)).slice(0, 3); for (const o of l) out.push({ id: 'ascolta', c: 'avviso', b: o.id, nome: 'Leggi', ic: 'u3_12', su: `Avviso di ${o.nome}` }); if (!l.length) A('niente', 'Leggi', 'u3_12', { su: 'Bacheca' }); }
    if (vicino(p, P.cassa)) { di('posa', 'prendi', 'versa', 'lavora', 'mercato', 'ricetta'); if (!mia && !p.pena && !(e.svuota > w.t)) A('ruba', 'Svuota la cassa', 'vo_11', { su: v?.nome, male: 1 }); }
    if ((vicino(p, P.fuoco) || vicino(p, P.letto)) && !p.int.al) A('scalda', 'Riposa al fuoco', 'u_fiamma', { su: p.hp < 99 ? 'Riprendi le forze' : 'Braciere' });
  } else {
    if (vicino(p, P.sportello)) { if (w.mon) { if ((p.soldi || 0) >= 0.05) A('deposita', 'Deposita tutto', 'u3_11', { su: 'Al sicuro, e rende' }); if (con >= 0.05) A('ritira', 'Ritira tutto', 'u3_11', { su: `${con >= 100 ? Math.round(con) : Math.round(con * 10) / 10} in banca`.replace('.', ',') }); if (!out.length) A('niente', 'Chiedi', 'u_gente', { su: 'Sportello' }); } }
    if (vicino(p, P.quadro)) A('prezzi', 'Guarda i prezzi', 'u3_17', { su: 'Quadro' }); if (vicino(p, P.schermo)) A('prezzi', 'Guarda come va', 'u3_17', { su: 'Previsioni' }); if (vicino(p, P.governatore)) A('prezzi', 'Leggi le carte', 'u3_12', { su: 'Governatore' });
    for (const [k, n, i] of [['pc_stampa', 'Monete nuove', 'mv_nuova'], ['pc_tasso', 'Prestiti', 'mv_banca'], ['pc_oro', 'Oro e sportelli', 'mv_oro']]) if (vicino(p, P[k]) && w.mon) { if (permesso(w, p)) A('pc', p.int.pi === 'banca2' ? 'Usa il computer' : 'Apri il registro', i, { su: n, q: k.slice(3) }); else A('pc_forza', 'Entra di nascosto', 'gz_6', { su: n, male: 1 }); }
    if (vicino(p, P.zecca) && w.mon && !p.pena) { if (e.svz > w.t) A('niente', 'Guarda', 'mv_nuova', { su: 'Macchine ferme' }); else A('zecca', 'Prendi le monete fresche', 'vo_11', { su: 'Zecca', male: 1 }); }
    if (vicino(p, P.caveau) && w.mon && !p.pena) { if (e.svuota > w.t) A('niente', 'Guarda', 'vo_15', { su: 'Caveau vuoto' }); else A('svaligia', 'Apri il caveau', 'vo_10', { su: 'Oro della banca', male: 1 }); }
  }
  if (g && g.r !== 'guida' && !(g.r === 'capo' && vicino(p, P.capo))) A('parla_int', 'Parla', 'u_gente', { b: g.i, su: nomeDi(w, g) }); // prima quello per cui si è venuti, poi le chiacchiere
  if (vicino(p, P.porta)) A('esci', 'Esci', 'vo_9', {}); if (p.fame > 12 && Object.keys(p.sacco || {}).some((r) => R.risorse[r]?.tipo === 'cibo' && p.sacco[r] >= 1)) out.push({ id: 'mangia', nome: 'Mangia', ic: 'i_carne' }); return out;
}
// comincia (dentro fa) e finisce (dentro compiuto): via(k, stato, durata)
export function comincia(w, R, p, a, via) {
  const e = casaDi(w, p); if (!e) return false; const v = w._.vil.get(e.v); if (a.id.startsWith('gr_')) return Gr.comincia(w, R, p, a, via); if (a.id.startsWith('pr_')) return cominciaSt(w, R, p, a, via, e, tipoDi(w, e)); if (a.id === 'niente' && !SI_ENTRA.has(e.k)) return true;
  switch (a.id) {
    case 'esci': return esci(w, p); case 'niente': dico(w, e.k === 'braciere' ? 'Oggi in bacheca non c\'è niente.' : e.svuota > w.t ? 'È rimasta solo polvere.' : 'Qui tengono al sicuro i soldi di tutti. Torna quando ne hai.', 'guida'); return true;
    case 'parla_capo': return via('parla', 'parla', 22); case 'parla_int': { const g = p.int.pe[a.b]; if (g) { g.dir = p.int.x < g.x ? -1 : 1; g.t = w.t + 60; } return true; } case 'accompagna': return accompagna(w, p, p.int.pe[a.g]); case 'pc': return true;
    case 'pc_forza': return via('esci', 'studia', 28); case 'zecca': allarme(w, p, 'Le macchine si fermano. Qualcuno chiama le guardie.'); return via('esci', 'lavora', 24); case 'scalda': return via('esci', 'cura', 18); case 'ruba': case 'svaligia': allarme(w, p, a.id === 'ruba' ? 'Qualcuno grida. Arrivano le guardie.' : 'Suona la campana. Hai poco tempo.'); return via('esci', 'lavora', a.id === 'ruba' ? 22 : 56);
    case 'deposita': p.conto = (p.conto || 0) + p.soldi; p.soldi = 0; return true; case 'ritira': p.soldi = (p.soldi || 0) + p.conto; p.conto = 0; return true;
    case 'chiedi_posto': { const c = w._.id.get(v.capo); return c ? fa(w, R, p, { id: 'entra', c: 'dentro', b: c.id }) : false; }
  } return false;
}
export function finita(w, R, p, f) {
  const e = casaDi(w, p); if (!e) return; const v = w._.vil.get(e.v); if (f.id.startsWith('gr_')) return Gr.finita(w, R, p, f); if (f.id.startsWith('pr_')) return finitaSt(w, R, p, f, e, tipoDi(w, e));
  if (f.id === 'parla_capo') { const c = w._.id.get(v?.capo); if (c && !c.morto) { c.leg[p.id] = lim((c.leg[p.id] || 0) + 7, -100, 100); p.leg[c.id] = c.leg[p.id]; } }
  if (f.id === 'scalda') { p.hp = Math.min(100, p.hp + 14); p.malato = Math.max(0, p.malato - 60); if (p.hp < 99) fa(w, R, p, { id: 'scalda', c: 'int', b: e.id }); }
  if (f.id === 'pc_forza') { if (prob(w, 0.45)) allarme(w, p, 'Lo schermo lampeggia. Ti hanno scoperto.'); p.int.perm = 1; dico(w, 'Sei dentro. Adesso i comandi rispondono a te.', 'dono'); }
  if (f.id === 'zecca' && w.mon) { e.svz = w.t + LUCE * 3; const n = rf(w, 50, 90) * (w.mon.px || 1); p.soldi = (p.soldi || 0) + n; w.mon.massa += n; colpo(w, p, v, 0.8, 'Hai le tasche piene di monete ancora calde. Adesso esci.'); }
  if (f.id === 'ruba' && v) { e.svuota = w.t + LUCE * 2; let s = ''; if (w.mon && v.soldi > 0) { const n = v.soldi * 0.22; v.soldi -= n; p.soldi = (p.soldi || 0) + n; s = 'monete'; } else for (const r of Object.keys(v.m).filter((r) => R.risorse[r] && v.m[r] >= 4).sort((a, b) => valore(w, R, v, b) - valore(w, R, v, a)).slice(0, 4)) { const n = metti(w, p, r, Math.min(5, v.m[r] * 0.3)); v.m[r] -= n; s = 'provviste'; } colpo(w, p, v, 0.8, s ? `Hai preso le ${s} di ${v.nome}. Adesso esci.` : 'La cassa era vuota.'); racconta(w, 'sfida', 2, `La cassa del Braciere di ${v.nome} è stata svuotata in pieno consiglio. Tutti fanno lo stesso nome: ${p.nome}.`, v, p.id); }
  if (f.id === 'svaligia' && w.mon) { e.svuota = w.t + ANNO; const M = w.mon, n = rf(w, 160, 260) * (M.px || 1); M.oro = Math.max(0, M.oro * 0.93); M.fid = Math.max(0, M.fid - 0.08); p.soldi = (p.soldi || 0) + n; p.fama += 3; colpo(w, p, v, 2.2, 'Il caveau è aperto: l\'oro è tuo, se riesci a uscire.'); p.bio.push({ t: w.t, s: 'svaligia la banca centrale' }); racconta(w, 'moneta', 3, `${p.nome} esce dalla banca centrale con l'oro nel sacco. Davanti agli sportelli si forma una fila che non finisce.`, e, p.id); }
}
export function colpo(w, p, v, n, s) { if (v && v.id !== SOLO) { incolpa(w, p, v.id, n); if (v.id !== p.v || n > 1) (p.ric ||= {})[v.id] = Math.max(p.ric[v.id] || 0, w.t + LUCE * 1.5); } dico(w, s, 'dono'); }

// ---- chi sta dentro ----
export const NOMI = { banco: ['Allo sportello', 'Al bancone'], guardia: 'Guardia', guida: 'Consulente', economista: 'Economista', governatore: 'Governatore', maestro: ['Maestro', 'Maestra'], medico: ['Medico', 'Medica'], cliente: 'Di passaggio', siede: 'In attesa', lavora: 'Al lavoro', giro: 'Lavora qui', detenuto: ['Detenuto', 'Detenuta'], capo: 'Chi guida' };
export const nomeDi = (w, g) => { const o = g.id && w._.id.get(g.id), n = NOMI[g.r]; return o ? o.nome : g.r === 'banco' ? 'Al bancone' : Array.isArray(n) ? n[g.s === 'f' ? 1 : 0] : n || 'Qualcuno'; };
const vivoQ = (g) => g.hp > 0 && !g.via_;
function conChi(w, p) { const q = p.int; if (q.al || q.gr) return null; let b = null, bd = 2.6; const P = piantaP(p); for (const g of q.pe) { if (!vivoQ(g) || g.pau) continue; const d = dist(g.x, g.y * 1.1, q.x, q.y * 1.1) - (g.r === 'guida' ? 0.8 : 0); if (d < bd + (g.r === 'banco' ? 1.4 : 0) && vede(P, g.x, g.y, q.x, q.y)) { bd = d; b = g; } } return b; }
// i computer sono aperti a chi è stato accompagnato, a chi c'è entrato di nascosto, e a chiunque se non è rimasto nessuno
const permesso = (w, p) => p.int.perm || !p.int.pe.some((g) => vivoQ(g) && !g.pau);
function guidaSu(w, p, e, g, A) { const q = p.int; if (!w.mon) return A('parla_int', 'Parla', 'u_gente', { b: g.i, su: nomeDi(w, g) }); if (!q.perm && !q.gd && !colpa(p, e.v) && !p.pena && w.modo !== 'reale') A('accompagna', 'Decidi le monete', 'mv_banca', { g: q.pe.indexOf(g), su: 'Ti accompagna ai computer' }); A('parla_int', 'Parla', 'u_gente', { b: g.i, su: nomeDi(w, g) }); }
function accompagna(w, p, g) { const q = p.int, P = piantaP(p); if (!g || !P) return false; const m = P.P.pc_tasso, l = strada(P, g.x, g.y, m[0] + 1.6, m[1] + 1); if (!l) return false; q.gd = { g: q.pe.indexOf(g), t: w.t }; q.vai = null; g.via = l; dice(w, g, p.int.pi === 'banca2' ? 'Venga, i computer sono di qua.' : 'Venga, i registri sono di qua.'); return true; }
// chi cade resta a terra; se era qualcuno del villaggio muore davvero, e lo sapranno
function cade(w, R, p, e, g) {
  const v = w._.vil.get(e.v), o = g.id && w._.id.get(g.id); g.hp = 0; g.mo = w.t; g.via = null; (e.mo ||= []).push({ pi: p.int.pi, i: g.i, t: w.t, x: +g.x.toFixed(2), y: +g.y.toFixed(2), m: g.m, sm: g.sm, s: g.s }); if (e.mo.length > 40) e.mo.shift(); const q = p.int; q.n = (q.n || 0) + 1;
  if (o && !o.morto) { if (o.immortale) { o.hp = 100; } else { o.x = e.x + e.w / 2; o.y = e.y + e.h + 0.6; o.dentro = 0; o.hp = 0; o.nem = p.v; offesa(w, p, o, true); muore(w, R, o, 'guerra'); } }
  else if (v && v.id !== SOLO) { (p.ric ||= {})[v.id] = Math.max(p.ric[v.id] || 0, w.t + LUCE * 2); incolpa(w, p, v.id, 0.6); p.uccisi = (p.uccisi || 0) + 1; p.fama = Math.max(0, p.fama - 1.5); v.umore = Math.max(0, v.umore - 2); }
  if (q.n === 4 && v) { p.bio.push({ t: w.t, s: `fa una strage a ${v.nome}` }); racconta(w, 'sfida', 3, `${p.nome} entra armi in pugno e non risparmia nessuno. A ${v.nome} per giorni non si sente una voce.`, e, p.id, { tit: `Strage a ${v.nome}` }); }
}
const RINFORZI = 5;
export function tick(w, R, p) {
  const e = casaDi(w, p); if (!e || !e.fatto || !(e.hp > 0) || !tipoDi(w, e) || !piantaP(p)) { esci(w, p); if (e && !(e.hp > 0)) dico(w, 'La stanza crolla. Fai appena in tempo a uscire.', 'morte'); return; } p.dentro = 1; const q = p.int, P = piantaP(p); if (q.botti?.length) scoppi(w, R, p, e, P); if (q.gr) { if (Gr.tick(w, R, p) === 'fuori') esci(w, p); return; }
  const A = armaDi(w._.vil.get(e.v)), r = A ? 8.5 : 1.9, passo = (g, s) => { const n = g.via?.[0]; if (!n) { g.via = null; return false; } const dx = n[0] - g.x, dy = n[1] - g.y, d = Math.hypot(dx, dy); if (Math.abs(dx) > 0.1) g.dir = dx < 0 ? -1 : 1; if (d <= s) { g.x = n[0]; g.y = n[1]; g.via.shift(); if (!g.via.length) g.via = null; } else { g.x += dx / d * s; g.y += dy / d * s; } g.va = w.t; return true; };
  const scosta = (g) => { for (const o of q.pe) if (o !== g && vivoQ(o) && o.r === 'guardia') { const dx = g.x - o.x, dy = g.y - o.y, d = Math.hypot(dx, dy); if (d < 1.3) { const n = d < 0.05 ? g.i * 2.4 : Math.atan2(dy, dx), x = g.x + Math.cos(n) * 0.18, y = g.y + Math.sin(n) * 0.18; if (libero(P, x, y)) { g.x = x; g.y = y; } } } }; // le guardie si allargano invece di stare una sull'altra
  if (q.gd) { const g = q.pe[q.gd.g]; if (!g || !vivoQ(g) || g.pau) q.gd = null; else if (dist(g.x, g.y, q.x, q.y) > 9) { g.dir = q.x < g.x ? -1 : 1; } else if (!passo(g, 0.86)) { if (dist(g.x, g.y, q.x, q.y) < 5) { q.perm = 1; q.gd = null; g.casa = 1; g.t = w.t + 9999; g.dir = -1; dice(w, g, p.int.pi === 'banca2' ? 'Da qui si decide tutto: monete nuove, prestiti, oro. Faccia piano.' : 'Qui si scrive quante monete nascono. Faccia piano.'); } } }
  if (q.al && w.t - q.al > 190 && (q.rin || 0) < RINFORZI && (w.t - q.al) % 110 === 0 && e.v && q.pe.length) { q.rin = (q.rin || 0) + 1; const m = q.pe[(q.rin * 3) % q.pe.length]; q.pe.push({ i: 100 + q.rin, id: 0, m: m.m, sm: (w.t + q.rin * 31) % 9973, s: m.s, r: 'guardia', x: P.via[0], y: P.via[1] - 1, dir: 1, hp: 100, pr: w.t + 10 }); if (q.rin === 1) dico(w, 'Arrivano rinforzi dalla porta.', 'sfida'); }
  for (const g of q.pe) {
    if (!vivoQ(g) || (q.gd && q.pe[q.gd.g] === g)) continue; const d = dist(g.x, g.y, q.x, q.y);
    if (g.r === 'guardia' && q.al) {
      const v = d < 16 && vede(P, g.x, g.y, q.x, q.y); if (d > r || !v) { if (!g.via || (w.t + g.i) % 8 === 0) g.via = strada(P, g.x, g.y, q.x, q.y); if (w.t >= g.pr - 8) passo(g, 0.7); scosta(g); continue; } scosta(g); g.via = null; g.dir = q.x < g.x ? -1 : 1; if (w.t < g.pr) continue; g.pr = w.t + (A ? 30 : 15) + (g.i % 7); g.tiro = w.t; const lungi = A && d > 1.9;
      if (lungi && !prob(w, A.mira * (w._.mano ? 0.55 : 0.75))) { spari(w, g, q, A.k, 1); continue; } if (lungi) spari(w, g, q, A.k, 0); ferisci(w, R, p, A ? rf(w, A.da, A.a) * 0.36 : rf(w, 6, 14), 'guerra'); continue;
    }
    if (g.pau) { if (w.t < g.pau || g.giu_ === 2) continue; if (!g.via) { if (g.giu_) { const s = P.st[P.gente[g.i]?.s ?? 0], a = g.x < s.x + s.w / 2 ? s.x + 1.4 : s.x + s.w - 1.4; if (Math.abs(g.x - a) < 2 || g.r === 'detenuto') { g.giu_ = 2; continue; } g.via = strada(P, g.x, g.y, a, g.y + 1); if (!g.via) g.giu_ = 2; } else { if (dist(g.x, g.y, P.via[0], P.via[1] - 1) < 1.6) { g.via_ = 1; continue; } g.via = strada(P, g.x, g.y, P.via[0], P.via[1] - 1); if (!g.via) g.giu_ = 2; } } passo(g, 0.8); continue; }
    if (g.via) { passo(g, 0.32); continue; } if (g.r === 'giro' || g.r === 'cliente' || (g.r === 'guardia' && g.i % 2)) { if (w.t < g.t) continue; g.t = w.t + 50 + semi(g.i, w.t) % 130; const z = P.gente[g.i], s = z && P.st[z.s]; if (!s) continue; const h = semi(g.sm, w.t), x = lim(z.x + (h % 90) / 10 - 4.5, s.x + 1, s.x + s.w - 1), y = lim(z.y + (h >> 8) % 60 / 10 - 3, s.y + 5, s.y + s.h - 1); if (libero(P, x, y)) g.via = strada(P, g.x, g.y, x, y); }
  }
}
const spari = (w, a, b, k, storto) => { const l = (w._.dardi ||= []); l.push({ x0: a.x, y0: a.y - 1.4, x: b.x + (storto ? rf(w, -1.6, 1.6) : 0), y: b.y - (storto ? rf(w, -0.6, 2.4) : 1.2), k, t: w.t }); if (l.length > 16) l.shift(); };
function colpito(w, R, p, e, g, danno) { if (g.hp <= 0) return; g.hp -= danno; g.col = w.t; if (Gr.MOSTRI.has(g.r)) { if (g.r === 'scheletro' && g.car) { g.car = 0; g.pr = w.t + 5; } if (g.hp <= 0) Gr.cade(w, R, p, g); return; } allarme(w, p, 'Le guardie ti saltano addosso.'); spavento(w, g); const o = g.id && w._.id.get(g.id); if (g.hp <= 0) return cade(w, R, p, e, g); if (o) offesa(w, p, o, false); else if (e.v && e.v !== SOLO) (p.ric ||= {})[e.v] = Math.max(p.ric[e.v] || 0, w.t + LUCE * 0.6); }
function scoppi(w, R, p, e, P) { const q = p.int, ora = q.botti.filter((b) => b.t <= w.t); if (!ora.length) return; q.botti = q.botti.filter((b) => b.t > w.t); for (const b of ora) { (w._.scoppi ||= []).push({ x: b.x, y: b.y, r: b.r }); for (const g of q.pe) { const d = dist(g.x, g.y, b.x, b.y); if (vivoQ(g) && d < b.r && vede(P, b.x, b.y, g.x, g.y)) colpito(w, R, p, e, g, rf(w, b.da, b.a) * (1 - d / b.r * 0.4)); } allarme(w, p, 'L\'esplosione si è sentita in tutta la città.'); } }
// chi gioca spara o colpisce anche dentro. Chi è dietro un banco si prende lo stesso; i muri fermano i colpi
export function spara(w, R, p, dir, solo) {
  const q = p.int, P = piantaP(p), e = casaDi(w, p), A = inMano(p), r = A ? (A.corpo ? A.r + 0.6 : Math.min(18, A.r * 1.5)) : 2.4, k = dir || w._.verso || { x: p.dir || 1, y: 0 }; if (!P || !e) return false; if (w.t < (p.pronta || 0)) return true;
  let b = null, bs = 1e9; for (const g of q.pe) { if (!vivoQ(g)) continue; const dx = g.x - q.x, dy = g.y - q.y, d = Math.hypot(dx, dy), av = dx * k.x + dy * k.y, la = Math.abs(dx * k.y - dy * k.x), linea = d < 1.1 || (av > 0 && la < Math.max(1.3, av * 0.36)), nem = (g.r === 'guardia' && q.al) || Gr.MOSTRI.has(g.r); if (d > r || (dir ? !linea : !nem && w._.mirino !== -1 - g.i && (!linea || solo)) || !vede(P, q.x, q.y, g.x, g.y)) continue; const s = dir ? la * 2.4 + d * 0.35 : d + (nem ? -9 : 0) + (linea ? 0 : 3) - (w._.mirino === -1 - g.i ? 30 : 0); if (s < bs) { bs = s; b = g; } }
  if (solo && !dir && !b) return false; p.pronta = w.t + (A?.ric || 7); p.tiro = w.t; if (p.f) { p.f = null; p.att = 0; p.st = 'fermo'; } if (A) for (const g of q.pe) if (vivoQ(g) && !g.pau && dist(g.x, g.y, q.x, q.y) < (A.corpo ? 6 : 26)) spavento(w, g); if (A && !A.corpo && e.v !== SOLO) allarme(w, p, 'Uno sparo. Le guardie arrivano.');
  let tx = b ? b.x : q.x + k.x * r * 0.8, ty = b ? b.y : q.y + k.y * r * 0.8; if (!b) { let n = 0; for (n = 1; n < 24; n++) { const x = q.x + (tx - q.x) * n / 24, y = q.y + (ty - q.y) * n / 24; if (P.g[Math.round(y * 4) * P.N + Math.round(x * 4)] === 1 || x < 0.5 || y < 0.5) break; } tx = q.x + (tx - q.x) * (n - 1) / 24; ty = q.y + (ty - q.y) * (n - 1) / 24; } else p.dir = b.x < q.x ? -1 : 1;
  gesto(w, p, tx - q.x, ty - q.y); if (A?.area) { const l = dist(tx, ty, q.x, q.y), n = A.k === 'saetta' ? 1 : volo(A.k, l * 0.6); spari(w, q, { x: tx, y: ty + 1.2 }, A.k, 0); (q.botti ||= []).push({ t: w.t + n, x: tx, y: ty, r: A.area * 1.9, da: A.da, a: A.a }); return true; }
  if (A && !A.corpo) spari(w, q, b || { x: tx, y: ty + 1.2 }, A.k, 0); if (!b) return true; const forte = () => (A ? rf(w, A.da, A.a) * (p.affil > w.t ? 1.25 : 1) : rf(w, 14, 26)); colpito(w, R, p, e, b, forte());
  if (A?.cono) { const d0 = dist(b.x, b.y, q.x, q.y) || 1, nx = (b.x - q.x) / d0, ny = (b.y - q.y) / d0; for (const g of q.pe) { const dx = g.x - q.x, dy = g.y - q.y, d = Math.hypot(dx, dy); if (g !== b && vivoQ(g) && d < r && dx * nx + dy * ny > d * Math.cos(A.cono) && vede(P, q.x, q.y, g.x, g.y)) colpito(w, R, p, e, g, forte()); } } return true;
}
export const bersaglio = (p) => { const P = piantaP(p); if (!P) return null; let b = null, bd = 16; for (const g of p.int.pe) { if (!vivoQ(g) || (!Gr.MOSTRI.has(g.r) && (g.r !== 'guardia' || !p.int.al))) continue; const d = dist(g.x, g.y, p.int.x, p.int.y); if (d < bd && vede(P, g.x, g.y, p.int.x, p.int.y)) { bd = d; b = g; } } return b; };
export { stanzaA };
