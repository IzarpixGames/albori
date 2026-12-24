// Chi comanda e che cosa decide: forme di governo, leggi, casse dei comuni. E quello che succede quando i conti non tornano:
// i prezzi impazziti diventano rabbia, la rabbia cambia i governi, i governi arrabbiati cercano un nemico, e a volte il nemico diventa tutto il mondo.
import { ANNO, STAGIONE, rnd, rf, ri, prob, uno, lim, dist, eta, destino } from './base.js';
import { GOVERNI, LEGGI, VOCI, ENTRATE } from './forme.js';
import { abitanti, centro, inGuerra, dichiara, statoDi, titolo, aggiornaMod } from './villaggi.js';
import { sede, usa, attivita, morta, valuta } from './moneta.js'; import { indole } from './braciere.js'; import { raggiunge, nomeStato } from './stati.js';
import { racconta } from './cronaca.js'; import { emo } from './favilli.js'; import { innesca } from './strani.js';
export { GOVERNI, LEGGI, VOCI, ENTRATE };

export const sviluppo = (v) => lim(((v.era || 0) - 1.5) / 5, 0, 1); // quanto la moneta entra nella vita di tutti
export const fermo = (w, v) => (v.gov || 0) > 6 || v.govF > w.t;
const adesso = (v, k) => v.mio?.[k] ?? -1e12, mioAncora = (w, v, k) => w.t - adesso(v, k) < ANNO * 40; // quel che ha deciso chi guarda resta per una generazione
export function leggiDi(v) { const G = GOVERNI[v.gov || 0]; v.sp ||= [...(G.sp || [2, 2, 1, 2, 1])]; v.lg ||= { tasse: G.ta ?? 1, leva: 1, porte: 1 }; v.atti ||= []; return v; }
export function effettiLeggi(w, v) {
  if (!v.sp || !v.lg || (v.gov || 0) < 3) return {}; const [pane, dif, sc, op, cu] = v.sp.map((n) => (v.rotto > w.t ? 0 : n) - 2), { tasse, leva, porte } = v.lg;
  return { spreco: 1 - pane * 0.08, difesa: (1 + dif * 0.09) * [0.95, 1, 1.1][leva], sapere: (1 + sc * 0.1) * (porte ? 1.02 : 0.94), 'velocita.costruisci': 1 + op * 0.13, cura: 1 + cu * 0.12, umore: [1.18, 1, 0.74][tasse] * [1.05, 1, 0.84][leva] * (1 + pane * 0.05 + cu * 0.05), commercio: (porte ? 1.08 : 0.68) * [1.06, 1, 0.93][tasse], 'velocita.coltiva': [1.04, 1, 0.86][leva] };
}
const segna = (w, v, k, da, a, chi) => { leggiDi(v).atti.push({ t: w.t, k, da, a, chi }); if (v.atti.length > 16) v.atti.shift(); };
const nomeCapo = (w, v) => w._.id.get(v.capo)?.nome || '';

// ---- cambiare governo ----
const FATTO = {
  3: '{v} torna a sedersi in cerchio. Decide il consiglio, uno alla volta.', 4: 'A {v} si rimette fuori la corona, e qualcuno ci sta bene dentro.', 5: 'A {v} si conta chi alza la mano. Da oggi comanda il parlamento.', 6: '{v} si proclama impero. Sulle carte i confini degli altri diventano tratteggiati.', 7: 'A {v} decidono i mercanti. In piazza si parla di guadagni, non di onore.', 8: 'A {v} parla uno solo, e parla forte. Le finestre si chiudono presto la sera.',
  9: 'A {v} si aprono i depositi: quello che c\'è è di tutti, e si divide.', 10: 'A {v} chi parla col cielo ora parla anche per la legge.', 11: '{v} seppellisce le armi in piazza e ci pianta sopra un albero.', 12: 'A {v} si affida il comando a chi ha letto più libri.', 13: 'A {v} non comanda più nessuno. Per un giorno sembra una festa.',
};
export function cambiaGoverno(w, R, v, g, chi) { // chi: 'dio', 'crisi', 'tempo'
  if (!GOVERNI[g] || v.gov === g) return false; const da = v.gov || 0; leggiDi(v); v.gov = g; v.govT = w.t; v.govF = w.t + (chi === 'dio' ? 40 : g === 13 ? ri(w, 2, 6) : 18) * ANNO; const G = GOVERNI[g]; segna(w, v, 'gov', da, g, chi === 'dio' ? 'dio' : nomeCapo(w, v));
  if (G.sp) v.sp = v.sp.map((n, i) => (mioAncora(w, v, 'sp' + i) ? n : G.sp[i])); if (!mioAncora(w, v, 'tasse')) v.lg.tasse = G.ta ?? 1; if (!mioAncora(w, v, 'leva')) v.lg.leva = g === 8 ? 2 : g === 11 ? 0 : 1; if (!mioAncora(w, v, 'porte')) v.lg.porte = g === 8 || g === 10 ? 0 : 1;
  if (chi === 'crisi') v.crisi = (v.crisi || 0) * 0.45; else if (chi === 'dio') v.umore = Math.max(0, v.umore - 6); if (g !== 8 && g !== 6 && v.conq > w.t && chi) v.conq = 0;
  const c = w._.id.get(v.capo); if (c) { c.bio.push({ t: w.t, s: `${titolo(v, c)} di ${v.nome}` }); emo(w, c, 'u_idea', 90); } let n = 0; for (const p of abitanti(w, v)) if (n < 14 && !p.dentro && p.st !== 'dorme') { emo(w, p, G.g > 20 ? 'u_teschio' : 'u_gente', 80); n++; }
  racconta(w, 'governo', chi === 'tempo' ? 1 : 3, FATTO[g].replaceAll('{v}', v.nome), centro(v), v.capo, { tit: `${v.nome}: ${G.nome}` }); aggiornaMod(w, R, v);
  const s = statoDi(w, v.id); if (s && s.cap === v.id) { s.cambio = 0; for (const id of s.m) { const o = w._.vil.get(id); if (o && o !== v && o.gov !== g && (o.gov || 0) > 2 && (chi === 'dio' || prob(w, 0.5)) && !mioAncora(w, o, 'gov')) { segna(w, o, 'gov', o.gov, g, v.nome); o.gov = g; o.govT = w.t; o.govF = v.govF; leggiDi(o); if (G.sp) o.sp = [...G.sp]; aggiornaMod(w, R, o); } } } // la capitale trascina lo stato
  if (g === 11 && chi === 'dio') for (const [k, q] of inGuerra(w, v)) pace(w, v, w._.vil.get(+k.split(':').find((i) => i !== String(v.id))), q);
  return true;
}
export const firmaPace = (...a) => pace(...a);
function pace(w, v, o, g) { g.fine = w.t; if (o) { v.rel[o.id] = o.rel[v.id] = 5; racconta(w, 'alleanza', 3, `${v.nome} e ${o.nome} firmano la pace. La guerra ${g.nome} finisce su un foglio, e non in un campo.`, centro(v), 0, { tit: 'Si firma la pace' }); } }

// ---- le decisioni di chi guarda, al Braciere ----
export function decreta(w, R, v, k, a) {
  if (!v || w.modo !== 'divino') return false; leggiDi(v); v.mio ||= {}; const ora = () => { v.mio[k] = w.t; aggiornaMod(w, R, v); };
  if (k === 'gov') { v.mio.gov = w.t; return cambiaGoverno(w, R, v, a, 'dio'); }
  if (LEGGI[k]) { if (v.lg[k] === a || !LEGGI[k].v[a]) return false; segna(w, v, k, v.lg[k], a, 'dio'); v.lg[k] = a; ora(); return true; }
  if (/^sp\d$/.test(k)) { const i = +k[2], n = lim(a, 0, 5); if (v.sp[i] === n) return false; const u = v.atti.at(-1); if (u?.k === k && u.chi === 'dio' && w.t - u.t < STAGIONE) { u.a = n; } else segna(w, v, k, v.sp[i], n, 'dio'); v.sp[i] = n; ora(); return true; }
  const o = w._.vil.get(a); if (!o || o === v) return false;
  if (k === 'guerra') { if (abitanti(w, v).length < 6 || abitanti(w, o).length < 6 || fraDi(w, v, o)) return false; segna(w, v, 'guerra', 0, o.id, 'dio'); dichiara(w, R, v, o); return true; }
  if (k === 'pace') { const g = fraDi(w, v, o); if (!g) return false; segna(w, v, 'pace', 0, o.id, 'dio'); pace(w, v, o, g); return true; } return false;
}
export const fraDi = (w, v, o) => inGuerra(w, v).find(([k]) => k.split(':').includes(String(o.id)))?.[1];
// si torna indietro su una decisione già presa
export function ribalta(w, R, v, i) { const q = v.atti?.[i]; if (!q || q.via) return false; const ok = q.k === 'guerra' ? decreta(w, R, v, 'pace', q.a) : q.k === 'pace' ? decreta(w, R, v, 'guerra', q.a) : decreta(w, R, v, q.k, q.da); if (ok) q.via = 1; return ok; }

// ---- la cassa del comune: le tasse entrano, le cinque spese escono, quel che manca lo presta la banca ----
export const bilancio = (w, v) => { leggiDi(v); const u = (v.soldi || 0) * 0.0022, d = Math.max(0, -(v.teso || 0)); return { u, entra: ENTRATE[v.lg.tasse], esce: v.sp.reduce((n, q) => n + q, 0), inter: u ? d * (w.mon.tasso + 0.01) / 4 / u : 0, debito: d / Math.max(1e-9, v.soldi || 1) }; };
function conti(w, R, v) {
  if (!usa(w, v) || morta(w) || v.gov < 3) return; v.teso ??= v.soldi * 0.05; const b = bilancio(w, v), { u } = b; if (v.rotto > w.t) return; const netto = (b.entra - b.esce - b.inter) * u; v.teso += netto; v.soldi = Math.max(1e-9, v.soldi - netto * 0.5);
  if (v.teso > v.soldi * 0.6) { v.teso *= 0.94; v.umore = Math.min(100, v.umore + 0.6); }
  if (b.debito > 0.4) { v.teso = 0; v.rotto = w.t + ANNO * 4; v.crisi = lim((v.crisi || 0) + 0.4 * (0.4 + sviluppo(v)), 0, 1); w.mon.fid = Math.max(0, w.mon.fid - 0.04 * (1 + sviluppo(v))); segna(w, v, 'fallita', 0, 0, nomeCapo(w, v)); racconta(w, 'moneta', 3, `La cassa di ${v.nome} è vuota, e i debiti sono più delle case. Si spengono le luci delle scuole, e le guardie aspettano una paga che non arriva.`, centro(v), 0, { tit: `${v.nome} fallisce` }); }
}
// chi comanda rivede le sue scelte: più guardie se c'è guerra, più pane se manca, meno tasse se la gente è stanca. Se i conti vanno male taglia
function rivede(w, R, v) {
  leggiDi(v); const G = GOVERNI[v.gov], sp = [...(G.sp || v.sp)], gu = inGuerra(w, v).length; let tasse = G.ta ?? 1; if (gu) { sp[1] = Math.min(5, sp[1] + 1); sp[3] = Math.max(0, sp[3] - 1); } if ((v._gc ?? 2) < 0.8) sp[0] = Math.min(5, sp[0] + 1); if (v.umore < 38) tasse = Math.max(0, tasse - 1);
  const lato = v.soldi && (v.teso || 0) < -v.soldi * 0.1; if (lato) { tasse = Math.min(2, tasse + 1); const m = sp.indexOf(Math.max(...sp)); sp[m]--; } while (sp.reduce((a, b) => a + b, 0) > ENTRATE[tasse] + (v.teso > 0 ? 1 : 0)) { const m = sp.indexOf(Math.max(...sp)); sp[m]--; }
  const chi = nomeCapo(w, v), leva = v.gov === 8 ? 2 : v.gov === 11 ? 0 : gu > 1 ? 2 : 1; let c = 0; for (const [k, a] of [['tasse', tasse], ['leva', leva]]) if (v.lg[k] !== a && !mioAncora(w, v, k)) { segna(w, v, k, v.lg[k], a, chi); v.lg[k] = a; c = 1; }
  const l = sp.map((a, i) => i).filter((i) => v.sp[i] !== sp[i] && !mioAncora(w, v, 'sp' + i)); if (l.length) { const i = l.sort((a, b) => Math.abs(sp[b] - v.sp[b]) - Math.abs(sp[a] - v.sp[a]))[0]; segna(w, v, 'sp' + i, v.sp[i], sp[i], chi); for (const i of l) v.sp[i] = sp[i]; c = 1; } if (c) aggiornaMod(w, R, v);
}

// ---- le forme diverse nascono da terre diverse ----
function variante(w, v) {
  const l = [[0, 5]]; const a = v.sa, e = v.era || 0; if (a.monete) l.push([7, v.cul === 'riva' ? 4 : v.cul === 'sabbia' ? 2.6 : 1.2]); if (a.templi) l.push([10, 1.4 + Math.max(0, v.fav) * 0.02]); if (e >= 3) l.push([11, 1.3], [12, a.stampa ? 1.6 : 0.4]); if (e >= 5) l.push([9, 1.4], [8, 0.8]); if (v.gov === 5) l.push([4, 0.9]); let s = destino(w, `forma:${v.id}:${v.gov}:${v.stirpe && v.presa || 0}`) * l.reduce((n, q) => n + q[1], 0); for (const [g, k] of l) { s -= k; if (s <= 0) return g; } return 0;
}

// ---- la crisi: quando i soldi fanno male ----
export const pena = (w, v) => { // quanto fa soffrire, ogni stagione, la moneta di oggi
  const M = w.mon; if (!M || !usa(w, v)) return 0; const G = GOVERNI[v.gov || 0], s = sviluppo(v) * (G.sens ?? 1) * (v.lg?.porte === 0 ? 0.75 : 1); return s * (0.17 * v.pan + 0.1 * lim((v.inf - 0.09) * 3, 0, 1) + 0.55 * Math.max(0, 0.95 - attivita(w)) + (morta(w) ? 0.08 : 0) + (M.chiuso > w.t ? 0.12 : 0) + (v.rotto > w.t ? 0.03 : 0));
};
function crisi(w, R, v, l) {
  const M = w.mon, prima = v.crisi || 0; let c = prima + pena(w, v) - 0.022 - (M?.aiuti && prima > 0.2 ? 0.035 : 0) - (attivita0(w) > 1 && v.pan < 0.05 ? 0.012 : 0);
  if (v.lg?.porte !== 0 && sviluppo(v) > 0.3) { let m = 0; for (const o of l) if (o !== v && (o.crisi || 0) > m && (v.rel[o.id] ?? -99) > 10 && dist(o.x, o.y, v.x, v.y) < 200) m = o.crisi; if (m > c + 0.15) c += (m - c) * 0.035 * sviluppo(v); } // chi commercia si passa anche i guai
  v.crisi = lim(c, 0, 1); if (v.crisi < 0.02) return; v.umore = Math.max(0, v.umore - v.crisi * 2.4); const n = abitanti(w, v).length; if (n < 7) return;
  if (v.crisi > 0.32 && prima <= 0.32 && w.t - (v.sciT ?? -1e9) > ANNO * 5) { v.sciT = w.t; v.scio = w.t + STAGIONE; for (const p of abitanti(w, v).slice(0, 12)) if (!p.dentro && p.st !== 'dorme') emo(w, p, 'u_fulmine', 120); racconta(w, 'governo', 2, uno(w, [`A ${v.nome} si fermano le botteghe. In piazza ci sono più cartelli che banchi.`, `A ${v.nome} chi lavora incrocia le braccia: con la paga di un mese si compra il pane di una settimana.`, `Fila davanti ai magazzini di ${v.nome}. Dentro non c'è niente, ma nessuno se ne va.`]), centro(v), 0, { tit: `Scioperi a ${v.nome}` }); }
  if (v.crisi > 0.52 && v.gov >= 3 && w.t - (v.govT ?? 0) > ANNO * 3 && prob(w, 0.1 + (v.crisi - 0.5) * 0.4 - (mioAncora(w, v, 'gov') ? 0.06 : 0))) { cade(w, R, v); return; }
  if (v.crisi > 0.45 && sviluppo(v) > 0.25 && GOVERNI[v.gov].g > -40 && !inGuerra(w, v).length && prob(w, 0.05 * (0.3 + indole(w, v) / 50))) colpa(w, R, v, l);
}
const attivita0 = (w) => (w.mon ? attivita(w) : 1);
function cade(w, R, v) { // dopo una crisi: chi promette ordine, chi promette pane, chi non promette niente
  const M = w.mon, caro = (v.pan || 0) > 0.25 || (v.inf || 0) > 0.2, l = [[8, caro ? 4 : 2.2], [9, (v.era || 0) >= 4 ? (caro ? 1.6 : 3) : 0.4], [13, 1.4], [5, v.gov === 8 || v.gov === 6 || v.gov === 4 ? 3 : 0], [10, v.sa.templi ? 0.8 : 0], [11, (v.stanca || 0) > 12 ? 2.5 : 0]].filter(([g]) => g !== v.gov); let s = rnd(w) * l.reduce((n, q) => n + q[1], 0), g = 13; for (const [k, p] of l) { s -= p; if (s <= 0) { g = k; break; } }
  const c = w._.id.get(v.capo); if (c) c.bio.push({ t: w.t, s: 'cade con i prezzi del pane' }); const r = abitanti(w, v).filter((p) => p !== c && !p.morto && eta(w, p) > 20 && eta(w, p) < 58).sort((a, b) => b.cor + b.soc - a.cor - a.soc)[0]; racconta(w, 'governo', 2, uno(w, [`A ${v.nome} il governo cade in una notte. ${M && caro ? `Con ${valuta(w, 2)} si accendevano le stufe.` : 'Le botteghe erano chiuse da troppo.'}`, `A ${v.nome} la folla entra nel Braciere e trova i cassetti vuoti.`]), centro(v)); if (r) { v.capo = v.stirpe = r.id; r.fama += 3; } cambiaGoverno(w, R, v, g, 'crisi');
}
function colpa(w, R, v, l) { // il pane costa troppo: sarà colpa di qualcuno
  const z = l.filter((o) => o !== v && raggiunge(w, v, o) && !(statoDi(w, v.id) && statoDi(w, v.id) === statoDi(w, o.id)) && dist(o.x, o.y, v.x, v.y) < 190 && abitanti(w, o).length > 5 && !fraDi(w, v, o)).sort((a, b) => (a.rel[v.id] ?? 0) + dist(a.x, a.y, v.x, v.y) * 0.3 - (a.soldi || 0) / (w.mon?.massa || 1) * 60 - ((b.rel[v.id] ?? 0) + dist(b.x, b.y, v.x, v.y) * 0.3 - (b.soldi || 0) / (w.mon?.massa || 1) * 60))[0]; if (!z || w.t - (v.presa ?? -1e9) < ANNO * 6) return;
  racconta(w, 'guerra', 3, `A ${v.nome} qualcuno dice che i soldi spariti sono a ${z.nome}. Nessuno ha prove, e nessuno le chiede.`, centro(v), 0, { tit: `Colpa di ${z.nome}` }); segna(w, v, 'guerra', 0, z.id, nomeCapo(w, v)); dichiara(w, R, v, z);
}

// ---- la tensione di tutti, e quello che succede quando non regge più ----
function tensione(w, R, l) {
  const S = l.reduce((n, v) => n + sviluppo(v), 0) || 1, cr = l.reduce((n, v) => n + (v.crisi || 0) * sviluppo(v), 0) / S, gu = l.filter((v) => inGuerra(w, v).length).length / l.length, du = l.filter((v) => GOVERNI[v.gov || 0].g > 25).length / l.length, dolci = l.filter((v) => GOVERNI[v.gov || 0].g < -12).length / l.length, W = w.mondiale;
  const t = lim(cr * 1.15 + gu * 0.35 + du * 0.45 - dolci * 0.18 - (w.citAl ? 0.25 : 0), 0, 1) * (S / l.length > 0.3 ? 1 : 0.6); w.tens = lim((w.tens || 0) + (t - (w.tens || 0)) * (W ? 0.05 : 0.14), 0, 1); if (W) return guerraDiTutti(w, R, l, W);
  if (w.tens > 0.38 && !(w.tensT > w.t - ANNO * 12)) { w.tensT = w.t; racconta(w, 'governo', 3, uno(w, ['Alle frontiere si contano i carri due volte. Nessuno ha dichiarato niente, ma tutti fanno scorta.', 'I messaggeri viaggiano di notte. Le risposte sono sempre più corte.', 'In tutte le piazze si parla di prezzi, e poi di colpevoli.']), centro(uno(w, l)), 0, { tit: 'Il mondo trattiene il fiato' }); }
  if (w.tens > 0.52 && l.filter((v) => sviluppo(v) > 0.25 && abitanti(w, v).length > 9).length >= 4 && w.t - (w.mondT ?? -1e9) > ANNO * 30 && prob(w, 0.1 + (w.tens - 0.5) * 0.8)) comincia(w, R, l);
}
const NOMI = ['delle casse vuote', 'dei cent\'anni di debiti', 'del pane', 'di tutti', 'delle bandiere', 'senza padroni'];
function comincia(w, R, l) {
  const gruppi = [], visti = new Set(); for (const v of l) { if (visti.has(v.id) || abitanti(w, v).length < 6) continue; const s = statoDi(w, v.id), m = s ? s.m.map((id) => w._.vil.get(id)).filter((o) => o && abitanti(w, o).length > 5) : [v]; for (const o of m) visti.add(o.id); if (m.length) gruppi.push({ m, nome: s ? nomeStato(s) : v.nome, f: m.reduce((n, o) => n + indole(w, o) * Math.sqrt(abitanti(w, o).length), 0) / Math.sqrt(m.length) }); }
  if (gruppi.length < 2) return; gruppi.sort((a, b) => b.f - a.f); const rel = (a, b) => { let s = 0, n = 0; for (const x of a.m) for (const y of b.m) if (x.rel[y.id] !== undefined) { s += x.rel[y.id]; n++; } return n ? s / n : -5; };
  const A = gruppi[0], B = gruppi.slice(1).sort((a, b) => rel(A, a) - a.m.length * 6 - rel(A, b) + b.m.length * 6)[0], W = { da: w.t, a: A.m.map((v) => v.id), b: B.m.map((v) => v.id), n: uno(w, NOMI), bo: 0 };
  for (const g of gruppi) if (g !== A && g !== B) { if (g.m.every((v) => GOVERNI[v.gov || 0].g < -40) && prob(w, 0.8)) continue; const k = rel(g, A) - rel(g, B) + (W.b.length - W.a.length) * 5 + rf(w, -12, 12); (k > 0 ? W.a : W.b).push(...g.m.map((v) => v.id)); }
  W.na = W.a.length; W.nb = W.b.length; w.mondiale = W; w.mondT = w.t; w.tens = Math.max(w.tens, 0.75);
  racconta(w, 'guerra', 3, `${A.nome} muove le truppe, ${B.nome} risponde, e chi aveva promesso aiuto deve mantenerlo. In una settimana sono in guerra ${W.a.length + W.b.length} città. La chiameranno la guerra ${W.n}.`, centro(A.m[0]), 0, { tit: 'La guerra di tutti' }); fronti(w, R, W);
}
// ognuno ha un nemico davanti: il più vicino fra quelli dell'altra parte
function fronti(w, R, W) {
  const vivo = (id) => { const v = w._.vil.get(id); return v && abitanti(w, v).length > 5 ? v : null; }, a = W.a.map(vivo).filter(Boolean), b = W.b.map(vivo).filter(Boolean);
  for (const [x, y] of [[a, b], [b, a]]) for (const v of x) { if (inGuerra(w, v).length) continue; const o = y.filter((o) => raggiunge(w, v, o) && !fraDi(w, v, o)).sort((p, q) => dist(p.x, p.y, v.x, v.y) + inGuerra(w, p).length * 30 - dist(q.x, q.y, v.x, v.y) - inGuerra(w, q).length * 30)[0]; if (o) { const n0 = w.prossimo; dichiara(w, R, v, o); for (const e of w.cronaca.slice(-6)) if (e.n >= n0 && e.k === 'guerra' && e.p > 2) e.p = 2; /* la notizia grossa è già stata data */ } }
}
function guerraDiTutti(w, R, l, W) {
  const chi = (id) => w._.vil.get(id), parte = (v) => (W.a.includes(v.id) ? 'a' : W.b.includes(v.id) ? 'b' : null), anni = (w.t - W.da) / ANNO; for (const k of ['a', 'b']) W[k] = W[k].filter((id) => { const v = chi(id); if (!v || abitanti(w, v).length < 4) return false; const p = v.sog && v.presa > W.da && chi(v.sog), q = p && parte(p); if (q && q !== k) { W['+' + q] = [...(W['+' + q] || []), id]; return false; } return true; }); for (const k of ['a', 'b']) { if (W['+' + k]) W[k].push(...W['+' + k]); delete W['+' + k]; }
  for (const v of l) if (parte(v)) { v.crisi = lim((v.crisi || 0) + 0.006 * sviluppo(v), 0, 1); v.stanca = Math.min(v.stanca || 0, 12 + anni); }
  // le armi che non si possono riprendere indietro
  const grandi = l.filter((v) => parte(v) && (v.sec ?? 0) >= 19 && v.sa.radio && abitanti(w, v).length > 5); if (grandi.length && w.tens > 0.6 && anni > 1.5 && W.bo < 14) { const risposta = W.ris && chi(W.ris); if (risposta && parte(risposta) && prob(w, 0.8) || !W.ris && prob(w, 0.05 * (0.3 + w.tens))) { const v = risposta && parte(risposta) ? risposta : uno(w, grandi), nem = (parte(v) === 'a' ? W.b : W.a).map(chi).filter((o) => o && abitanti(w, o).length); if (nem.length) { const o = uno(w, nem), grossa = (v.sec ?? 0) >= 20 || W.bo > 2; W.bo++; innesca(w, grossa ? 'atomica' : 'missile', o.x + rf(w, -5, 5), o.y + rf(w, -4, 4)); if (!grossa) for (let k = 0; k < 2; k++) innesca(w, 'missile', o.x + rf(w, -8, 8), o.y + rf(w, -6, 6)); W.ris = grandi.includes(o) || grossa ? o.id : 0; racconta(w, 'guerra', 3, W.bo === 1 ? `Da ${v.nome} si alza una scia bianca. Punta su ${o.nome}. In tutto il mondo qualcuno guarda in su.` : `${v.nome} risponde: un'altra scia, un'altra città. Adesso tocca a ${o.nome}.`, centro(o), 0, { tit: W.bo === 1 ? 'La prima scia' : `Cade il cielo su ${o.nome}` }); } } else W.ris = 0; }
  if (prob(w, 0.6)) fronti(w, R, W); const st = [...W.a, ...W.b].map(chi).reduce((n, v) => n + (v?.stanca || 0), 0) / Math.max(1, W.a.length + W.b.length), vince = !W.b.length || W.b.length < W.nb * 0.3 ? 'a' : !W.a.length || W.a.length < W.na * 0.3 ? 'b' : null; if (!vince && !(anni > 8 && prob(w, 0.05 + st * 0.004)) && anni < 22) return;
  for (const g of Object.values(w.guerre || {})) if (!g.fine && [...W.a, ...W.b].includes(g.a)) g.fine = w.t; w.mondiale = null; w.mondT = w.t; w.tens = 0.12; (w.mondiali ||= []).push([W.da, w.t, W.n, W.bo]); const tutti = l.filter((v) => W.a.includes(v.id) || W.b.includes(v.id));
  racconta(w, 'guerra', 3, vince ? `La guerra ${W.n} finisce. Vince chi è rimasto in piedi, e sono in pochi a chiamarla vittoria.` : `La guerra ${W.n} finisce perché nessuno ha più la forza di continuarla. Si torna a casa a piedi.`, centro(tutti[0] || l[0]), 0, { tit: 'Fine della guerra di tutti' });
  for (const v of tutti) { v.crisi = Math.min(v.crisi || 0, 0.25); v.stanca = 24; if (v.gov >= 3 && prob(w, 0.45) && !mioAncora(w, v, 'gov')) { const p = destino(w, `dopo:${W.da}:${v.id}`); cambiaGoverno(w, R, v, p < 0.45 ? 11 : p < 0.8 ? 5 : 9, 'tempo'); } for (const o of tutti) if (o !== v && v.rel[o.id] < -5) v.rel[o.id] = o.rel[v.id] = -5; }
}

// ---- ogni stagione ----
export function stagioneGoverni(w, R, l) {
  const primo = !w.govN; w.govN = 1; const M = w.mon, B = M && sede(w); let mossi = 0;
  for (const v of l) { if ((v.gov || 0) < 3) { v.crisi = 0; continue; } leggiDi(v);
    if (v.gov < 6 && v.govV !== v.gov && !fermo(w, v)) { v.govV = v.gov; const g = variante(w, v); if (g && g !== v.gov) { cambiaGoverno(w, R, v, g, 'tempo'); mossi++; } }
    if (v.gov === 13 && v.govF < w.t) { const l = [[5, 2], [8, 2], [4, (v.era || 0) < 5 ? 3 : 0.4], [9, (v.era || 0) > 3 ? 1.4 : 0], [7, v.sa.monete ? 1 : 0]]; let s = rnd(w) * l.reduce((n, q) => n + q[1], 0), g = 5; for (const [k, p] of l) { s -= p; if (s <= 0) { g = k; break; } } cambiaGoverno(w, R, v, g, 'crisi'); }
    else if (v.gov === 8 && v.govF < w.t && prob(w, (v.perse || 0) > 1 ? 0.06 : 0.008)) cambiaGoverno(w, R, v, prob(w, 0.6) ? 5 : 13, 'crisi');
    conti(w, R, v); if (w.t - (v.rivT ?? -1e9) > ANNO * (3 + v.id % 4) || !v.rivT) { v.rivT = w.t; rivede(w, R, v); } crisi(w, R, v, l); }
  if (primo && mossi > 1) racconta(w, 'governo', 3, `Non tutti vogliono essere comandati nello stesso modo: in ${mossi} città cambia chi decide, e come.`, centro(l[0]), 0, { tit: 'Tanti modi di stare insieme' });
  if (M?.aiuti && B) for (const v of l) if ((v.crisi || 0) > 0.2 && v.soldi) { v.soldi += v.soldi * 0.02; if (v.teso < 0) v.teso *= 0.9; }
  tensione(w, R, l);
}
