// I popoli fra loro: scambi di gente e di merci, stati che uniscono più villaggi e a volte si spezzano, colonie sulle isole, villaggi vuoti da ereditare.
import { stagioneMoneta, cercaSede, incasso } from './moneta.js'; import { stagioneIndole } from './braciere.js'; import { stagioneGoverni } from './governi.js'; import { GOVERNI } from './forme.js';
import { L, GIORNO, STAGIONE, ANNO, VIL_MAX, POP_MAX, rnd, rf, ri, prob, uno, lim, idx, dist, eta } from './base.js';
import { racconta } from './cronaca.js';
import { nomeLuogo } from './nomi.js';
import { assegnaRami, cambiaRamo } from './rami.js'; import { stagioneMestieri } from './mestieri.js'; import { stagionePeste } from './peste.js'; import { inverno } from './natale.js'; import { stagioneSvolte } from './svolte.js'; import { abitanti, centro, letti, giorniCibo, metaPop, statoDi, lasciaStato, dichiara, inGuerra, insegna, aggiornaMod, aggiornaEra, scissione, cercaTerra, trapela, tettoVillaggi } from './villaggi.js';
import { vai } from './favilli.js';
import { carico, inLotta } from './viaggi.js';
import { deposita } from './villaggi.js';
import { arrivi } from './eventi.js';
import { contesa } from './battaglie.js'; import { stagioneFigure } from './figure.js';

const vivi = (w) => w.villaggi.filter((v) => abitanti(w, v).length);
export const raggiunge = (w, a, b) => w._.zona[idx(a.x, a.y)] === w._.zona[idx(b.x, b.y)] || !!a.sa.vela;
// una famiglia intera: chi la guida, il compagno, i figli piccoli
function famiglia(w, v, max) { const g = abitanti(w, v), l = g.filter((p) => { const e = eta(w, p); return e > 17 && e < 44 && p.id !== v.capo && !p.morto && !p.nave && !p.barca && p.f?.k !== 'guerra' && p.f?.k !== 'razzia' && p.f?.k !== 'eredi'; }); if (!l.length) return []; const a = uno(w, l), f = [a], c = w._.id.get(a.pa); if (c && c.v === v.id && c.id !== v.capo && !c.morto && !c.nave && c.f?.k !== 'guerra' && c.f?.k !== 'eredi') f.push(c); for (const b of g) if (f.length < max && !b.nave && eta(w, b) < 15 && (b.ma === a.id || b.pd === a.id)) f.push(b); return f; }
function trasloca(w, f, da, a, frase) { for (const p of f) { p.v = a.id; p.casa = 0; p.f = { k: 'migra' }; p.via = null; p.car = null; p.dentro = 0; p.att = ri(w, 1, 40); p.bio.push({ t: w.t, s: frase }); } if (f.length) w._.sporcoGente = true; }

// una città presa con le armi entra nello stato di chi l'ha presa; se lo stato non c'è, nasce lì
export function annetti(w, A, B) {
  lasciaStato(w, B); w.stati ||= []; let s = statoDi(w, A.id); if (!s) { const usati = new Set(w.stati.map((s) => s.colore)); s = { id: w.prossimo++, nome: A.nome, tipo: tipoDi(A), m: [], cap: A.id, colore: usati.has(A.colore) ? [0, 1, 2, 3, 4, 5, 6, 7].find((c) => !usati.has(c)) ?? A.colore : A.colore, da: w.t, cambio: w.t }; w.stati.push(s); entra(w, s, A); }
  entra(w, s, B); return s;
}
export function stagioneStati(w, R) {
  stagioneMoneta(w, R); cercaSede(w, R); stagioneIndole(w, R); const l = vivi(w); assegnaRami(w); for (const v of l) { stagioneFigure(w, R, v); stagioneMestieri(w, R, v); if (v.raT === undefined && (v.era || 0) >= 1) v.raT = w.t; inverno(w, v, R); } stagioneSvolte(w, R, l); if (l.length) stagionePeste(w, R, l); stagioneGoverni(w, R, l); if (l.length < 2) return; scambi(w, R, l); stati(w, R, l); richiamo(w, R, l); colonie(w, R, l); vuoti(w, R);
}
// ---- scambi: chi si vuole bene si manda gente, merci, mestieri ----
function scambi(w, R, l) {
  for (let k = 0; k < Math.ceil(l.length / 3); k++) {
    const a = uno(w, l), b = uno(w, l); if (a === b || (a.rel[b.id] ?? -99) < 12 || inLotta(w, a, b) || !raggiunge(w, a, b) || dist(a.x, a.y, b.x, b.y) > 190) continue; const na = abitanti(w, a).length, nb = abitanti(w, b).length;
    for (const [x, y] of [[a, b], [b, a]]) { const c = carico(w, R, x, y, 14); if (c) deposita(w, R, y, c.r, c.n); incasso(w, R, x, y, c); trapela(w, R, x, y); } a.rel[b.id] = b.rel[a.id] = lim(a.rel[b.id] + 1.2, -100, 100);
    if (na < 12 || nb < 12 || !prob(w, 0.4)) continue; const fa = famiglia(w, a, 4), fb = famiglia(w, b, 4); if (!fa.length || !fb.length) continue; trasloca(w, fa, a, b, `si trasferisce da ${a.nome} a ${b.nome}`); trasloca(w, fb, b, a, `si trasferisce da ${b.nome} a ${a.nome}`);
    if (prob(w, 0.35)) racconta(w, 'incontro', 1, uno(w, [`${a.nome} e ${b.nome} si scambiano due famiglie. ${fa[0].nome} parte da una parte, ${fb[0].nome} dall'altra, e a metà strada si salutano.`, `Tra ${a.nome} e ${b.nome} passano carri, ricette e parenti. Da oggi ${fa[0].nome} abita a ${b.nome}.`]), centro(b));
  }
}
// ---- gli stati ----
const FORMA = (e) => (e < 3 ? 'Lega' : e < 5 ? 'Regno' : e < 7 ? 'Repubblica' : e < 9 ? 'Unione' : 'Federazione');
const tipoDi = (v) => (v.gov > 2 && GOVERNI[v.gov].stato) || FORMA(v.era || 0); // uno stato si chiama come il modo in cui è guidato
export const nomeStato = (s) => `${s.tipo} di ${s.nome}`;
function entra(w, s, v) { if (s.m.includes(v.id)) return; lasciaStato(w, v); s.m.push(v.id); v.col0 ??= v.colore; v.colore = s.colore; }
export function stati(w, R, l) {
  const S = (w.stati ||= []); for (const s of S) { s.m = s.m.filter((id) => abitanti(w, { id }).length); if (s.m.length && !s.m.includes(s.cap)) s.cap = s.m.slice().sort((a, b) => abitanti(w, { id: b }).length - abitanti(w, { id: a }).length)[0]; } sciogli(w);
  for (const s of S) { const m = s.m.map((id) => w._.vil.get(id)), C = w._.vil.get(s.cap); if (!C) continue; const f = tipoDi(C); if (f !== s.tipo && w.t - s.cambio > ANNO * 6) { const prima = nomeStato(s); s.tipo = f; s.cambio = w.t; racconta(w, 'governo', 3, `${prima} cambia bandiera e parole: ora si chiama ${nomeStato(s)}.`, centro(C), 0, { tit: nomeStato(s) }); }
    // dentro lo stesso stato non ci si combatte, si insegna quel che si sa, chi ha pane ne dà
    for (const a of m) for (const b of m) { if (a.id >= b.id) continue; a.rel[b.id] = b.rel[a.id] = Math.max(58, a.rel[b.id] ?? 58); const g = Object.values(w.guerre || {}).find((g) => !g.fine && (g.a === a.id && g.b === b.id || g.a === b.id && g.b === a.id)); if (g) g.fine = w.t; }
    for (const a of m) { const b = uno(w, m); if (a === b) continue; if (prob(w, 0.12)) insegna(w, R, b, a); if (giorniCibo(w, R, a) < 0.8 && giorniCibo(w, R, b) > 1.6) for (const r of R.elRisorse) if (r.tipo === 'cibo' && b.m[r.id] > 4) { const q = b.m[r.id] * 0.25; b.m[r.id] -= q; a.m[r.id] = (a.m[r.id] || 0) + q; } a.umore = Math.min(100, a.umore + 0.4); }
    // chi tocca uno tocca tutti
    for (const a of m) for (const [k, g] of inGuerra(w, a)) { const n = w._.vil.get(g.a === a.id ? g.b : g.a); if (!n || !abitanti(w, n).length || w.t - g.da < STAGIONE || !prob(w, 0.2)) continue; const amico = m.find((q) => q !== a && abitanti(w, q).length > 11 && !inGuerra(w, q).length && raggiunge(w, q, n)); if (amico) { dichiara(w, R, amico, n); racconta(w, 'alleanza', 2, `${amico.nome} non lascia sola ${a.nome}: chi tocca una bandiera di ${s.nome} le tocca tutte.`, centro(amico)); } }
    // chi sta male dentro se ne va
    for (const v of m) if (v.id !== s.cap && s.m.length > 1 && w.t - s.da > ANNO * 5 && prob(w, v.umore < 40 ? 0.05 : 0.0035)) { lasciaStato(w, v); v.rel[C.id] = C.rel[v.id] = -22; const lotta = prob(w, 0.4) && abitanti(w, v).length > 9 && abitanti(w, C).length > 9; racconta(w, 'governo', 3, `${v.nome} ammaina la bandiera di ${s.nome} e alza la sua. ${lotta ? `A ${C.nome} non la prendono bene.` : 'Nessuno prova a fermarla.'}`, centro(v), 0, { tit: `${v.nome} se ne va` }); if (lotta) dichiara(w, R, C, v); break; } }
  sciogli(w);
  if (w.t - (w.ultStato ?? -1e9) < ANNO * 3 || !prob(w, w.cal ? 0.05 : 0.22)) return; let best = null, bp = 44;
  for (const a of l) for (const b of l) { if (a.id >= b.id || !a.sa.leggi || !b.sa.leggi || a.era < 2 || b.era < 2 || (a.rel[b.id] ?? -99) < 44 || abitanti(w, a).length < 9 || abitanti(w, b).length < 9 || inLotta(w, a, b)) continue; const x = statoDi(w, a.id), y = statoDi(w, b.id); if (x && x === y || (x?.m.length || 1) + (y?.m.length || 1) > Math.min(7, 2 + Math.floor(Math.max(a.era, b.era) * 0.7))) continue; const p = a.rel[b.id] - dist(a.x, a.y, b.x, b.y) * 0.12 + (x || y ? 8 : 0) + rf(w, 0, 12); if (p > bp) { bp = p; best = [a, b, x, y]; } }
  if (!best) return; w.ultStato = w.t; const [a, b, x, y] = best;
  if (x && y) { const [g, p] = x.m.length >= y.m.length ? [x, y] : [y, x], n = nomeStato(p), t = nomeStato(g); for (const id of [...p.m]) entra(w, g, w._.vil.get(id)); racconta(w, 'governo', 3, `Due stati diventano uno: ${n} entra in ${t}. Adesso sono ${g.m.length} città sotto lo stesso colore.`, centro(w._.vil.get(g.cap)), 0, { tit: t }); }
  else if (x || y) { const s = x || y, n = x ? b : a; entra(w, s, n); racconta(w, 'governo', 3, uno(w, [`${n.nome} entra in ${nomeStato(s)}. In piazza si cambia bandiera, e nessuno ha dovuto sparare.`, `${nomeStato(s)} si allarga: da oggi c'è anche ${n.nome}.`]), centro(n), 0, { tit: nomeStato(s) }); }
  else { const cap = abitanti(w, a).length >= abitanti(w, b).length ? a : b, usati = new Set(S.map((s) => s.colore)), s = { id: w.prossimo++, nome: nomeLuogo(w), tipo: tipoDi(cap), m: [], cap: cap.id, colore: usati.has(cap.colore) ? [0, 1, 2, 3, 4, 5, 6, 7].find((c) => !usati.has(c)) ?? cap.colore : cap.colore, da: w.t, cambio: w.t }; w.stati.push(s); entra(w, s, a); entra(w, s, b); racconta(w, 'governo', 3, uno(w, [`${a.nome} e ${b.nome} mettono insieme le bandiere, i granai e i litigi. Nasce ${nomeStato(s)}, con capitale ${cap.nome}.`, `Un tavolo lungo, due capi, una firma: ${a.nome} e ${b.nome} sono un solo stato. Lo chiamano ${nomeStato(s)}.`]), centro(cap), 0, { tit: `Nasce ${nomeStato(s)}` }); }
}
function sciogli(w) { for (const s of w.stati) if (s.m.length < 2) { for (const id of [...s.m]) { const v = w._.vil.get(id); if (v?.col0 !== undefined) { v.colore = v.col0; delete v.col0; } } s.m = []; s.fine = w.t; } w.stati = w.stati.filter((s) => !s.fine); }

// ---- città che crescono: chi è avanti attira gente dalle campagne e dai vicini troppo pieni ----
function richiamo(w, R, l) {
  for (const v of l) { const n = abitanti(w, v).length, m = metaPop(v); if (v.era < 2 || n > m * 0.62 || v.umore < 28 || inGuerra(w, v).length || letti(w, R, v) - n < (n < 9 ? -5 : -1) || giorniCibo(w, R, v) < 0.5 || !prob(w, n < 12 ? 0.6 : 0.3)) continue;
    const d = l.filter((o) => o !== v && abitanti(w, o).length > Math.max(n + 12, metaPop(o) * 0.8) && (v.rel[o.id] ?? 0) > -12 && raggiunge(w, o, v) && dist(o.x, o.y, v.x, v.y) < 150)[0];
    if (d && prob(w, 0.5)) { const f = famiglia(w, d, 5); trasloca(w, f, d, v, `cerca fortuna a ${v.nome}`); if (f.length && prob(w, 0.2)) racconta(w, 'incontro', 1, `${f[0].nome} chiude casa a ${d.nome} e parte per ${v.nome}: dicono che lì si viva meglio.`, centro(v)); }
    else if (w.gente.length < POP_MAX * 0.8) { const k = ri(w, 2, n < 12 ? 5 : 4); arrivi(w, R, v, k); w._.sporcoGente = true; if (prob(w, 0.15)) racconta(w, 'incontro', 1, uno(w, [`Dalle campagne arrivano in ${k} a ${v.nome}, con un sacco e poche domande.`, `A ${v.nome} si accendono nuove finestre: in ${k} vengono a cercare lavoro.`]), centro(v)); } }
}
// ---- colonie sulle isole scoperte ----
function colonie(w, R, l) {
  if (!w.isole || l.length >= tettoVillaggi(w)) return; const lib = w.isole.filter((s) => s.vista && s.r > 10 && !s.giganti && w.t - s.vista > ANNO && !w.villaggi.some((v) => dist(v.x, v.y, s.x, s.y) < s.r + 6)); if (!lib.length || !prob(w, 0.16)) return;
  const v = l.filter((v) => v.sa.vela && abitanti(w, v).length > 21 && !inGuerra(w, v).length).sort((a, b) => abitanti(w, b).length - abitanti(w, a).length)[0]; if (!v) return; const s = lib.sort((a, b) => dist(a.x, a.y, v.x, v.y) - dist(b.x, b.y, v.x, v.y))[Math.min(lib.length - 1, ri(w, 0, 1))], q = cercaTerra(w, R, v, 12, 999, s); if (q) scissione(w, R, v, abitanti(w, v), false, q, s);
}
// ---- villaggi rimasti senza nessuno: i vicini più vicini ci provano, e se arrivano in due si combatte ----
function vuoti(w, R) {
  for (const v of w.villaggi) { if (abitanti(w, v).length) { v.vuotoT = 0; continue; } v.vuotoT ||= w.t; if (v.al || v.eredi || w.t - v.vuotoT < STAGIONE * 0.5) continue; let n = 0; for (const e of w.edifici) if (e.v === v.id && e.fatto) n++; if (n < 3) continue;
    const c = vivi(w).filter((o) => o.era >= 1 && abitanti(w, o).length > 11 && raggiunge(w, o, v) && dist(o.x, o.y, v.x, v.y) < 170 && !w.villaggi.some((q) => q.eredi?.l.some((z) => z.v === o.id))).sort((a, b) => dist(a.x, a.y, v.x, v.y) - dist(b.x, b.y, v.x, v.y)).slice(0, 4); if (!c.length || !prob(w, 0.55)) continue;
    const chi = [c[0]], altro = c.slice(1).find((o) => statoDi(w, o.id) !== (statoDi(w, c[0].id) || 0) && (o.rel[c[0].id] ?? 0) < 55); if (altro && prob(w, 0.6)) chi.push(altro); const l = [];
    for (const o of chi) { const g = abitanti(w, o).filter((p) => { const e = eta(w, p); return e > 16 && e < 46 && p.id !== o.capo && !p.morto && !p.nave && !p.barca && !p.malato && p.hp > 55 && p.f?.k !== 'guerra' && p.f?.k !== 'razzia'; }), m = g.filter((p) => p.s === 'm').slice(0, 5), f = g.filter((p) => p.s === 'f').slice(0, 5), s = [...m, ...f].slice(0, Math.max(5, Math.min(10, Math.round(abitanti(w, o).length * 0.3)))); if (s.length < 4 || !m.length || !f.length) continue; for (const p of s) { p.f = { k: 'eredi', o: v.id }; p.via = null; p.car = null; p.dentro = 0; p.st = 'fermo'; p.att = ri(w, 1, 30); } l.push({ v: o.id, ids: s.map((p) => p.id) }); }
    if (!l.length) continue; v.eredi = { t: w.t, l }; const N = l.map((q) => w._.vil.get(q.v).nome); racconta(w, 'fondazione', 2, N.length > 1 ? `${v.nome} è vuota, e la voce corre. Da ${N[0]} e da ${N[1]} partono in due direzioni diverse per arrivare allo stesso posto.` : `A ${v.nome} non abita più nessuno. Da ${N[0]} parte chi vuole riaccendere i fuochi.`, centro(v)); }
}
export function tickEredi(w, R) {
  for (const v of w.villaggi) { const E = v.eredi; if (!E || w.battaglie?.some((b) => b.per === v.id)) continue; if (v.al || abitanti(w, v).length) { rimanda(w, v); continue; }
    for (const q of E.l) { q.g = q.ids.map((id) => w._.id.get(id)).filter((p) => p && !p.morto && p.v === q.v && p.f?.k === 'eredi' && p.f.o === v.id); q.qui = q.g.filter((p) => dist(p.x, p.y, v.x + 1, v.y + 2) < 8).length; }
    E.l = E.l.filter((q) => q.g.length >= 2); if (!E.l.length || w.t - E.t > ANNO * 1.5) { rimanda(w, v); continue; } const p = E.l.filter((q) => q.qui >= q.g.length * 0.6); if (!p.length) { pulisci(E); continue; } E.primo ||= w.t;
    const altro = E.l.length > 1; if (p.length > 1) { const [a, b] = p, A = w._.vil.get(a.v), B = w._.vil.get(b.v); if (contesa(w, R, A, B, a.g, b.g, v)) { if (!inLotta(w, A, B)) dichiara(w, R, A, B); racconta(w, 'guerra', 3, `Arrivano a ${v.nome} lo stesso giorno, da due strade diverse: ${A.nome} e ${B.nome}. Le case sono vuote, ma nessuno vuole dividerle.`, centro(v), 0, { tit: `Tutti vogliono ${v.nome}` }); } }
    else if (!altro || w.t - E.primo > 1400) { const q = p[0], A = w._.vil.get(q.v), g = q.g; for (const o of E.l) if (o !== q) { const O = w._.vil.get(o.v); A.rel[O.id] = O.rel[A.id] = lim((A.rel[O.id] ?? 0) - 25, -100, 100); } occupa(w, R, A, v, g); continue; } pulisci(E); }
}
const pulisci = (E) => { for (const q of E.l) { delete q.g; delete q.qui; } };
function rimanda(w, v) { for (const q of v.eredi?.l || []) for (const id of q.ids) { const p = w._.id.get(id); if (p && !p.morto && p.f?.k === 'eredi') { p.f = { k: 'migra' }; p.via = null; p.att = 5; } } delete v.eredi; }
// una casa vuota torna a vivere, con la gente e le bandiere di chi l'ha presa
export function occupa(w, R, A, v, g) {
  const ids = new Set(g.map((p) => p.id)); if (v.eredi) { for (const q of v.eredi.l) q.ids = q.ids.filter((id) => !ids.has(id)); rimanda(w, v); } let capo = null;
  for (const p of g) { if (p.morto) continue; p.v = v.id; p.casa = 0; p.f = { k: 'migra' }; p.via = null; p.car = null; p.att = ri(w, 1, 40); p.bio.push({ t: w.t, s: `riapre le porte di ${v.nome}` }); if (!capo || p.cor + p.soc > capo.cor + capo.soc) capo = p; } if (!capo) return;
  lasciaStato(w, v); for (const q in A.sa) if (!v.sa[q]) v.sa[q] = { t: w.t, chi: A.sa[q].chi, prove: 0, da: A.nome }; delete v.col0; v.colore = A.colore; v.stile = A.stile ?? A.id; cambiaRamo(w, v, A.ra); v.trad = [...A.trad]; v.umore = 66; v.idea = null; v.piano = null; v.prega = null; v.capo = v.stirpe = capo.id; v.vuotoT = 0; v.presa = w.t; v.epi = 0; for (const o of w.villaggi) if (o !== v && o !== A) { delete v.rel[o.id]; if (A.rel[o.id] !== undefined) v.rel[o.id] = o.rel[v.id] = A.rel[o.id] * 0.6; else delete o.rel[v.id]; } A.rel[v.id] = v.rel[A.id] = 60;
  for (const r in A.m) { const q = A.m[r] * 0.18; A.m[r] -= q; v.m[r] = (v.m[r] || 0) + q; } const s = statoDi(w, A.id); if (s) entra(w, s, v); aggiornaMod(w, R, v); aggiornaEra(w, R, v); w._.sporcoGente = true; w._.sporco = true; w._.lav.delete(v.id);
  racconta(w, 'fondazione', 3, uno(w, [`A ${v.nome} torna il fumo dai camini. Sono in ${g.length}, vengono da ${A.nome}, e hanno trovato i piatti ancora sui tavoli.`, `${A.nome} prende ${v.nome}, rimasta vuota. ${capo.nome} apre la prima porta e chiede permesso, anche se non c'è nessuno.`]), centro(v), capo.id, { tit: `${v.nome} torna a vivere` });
}
