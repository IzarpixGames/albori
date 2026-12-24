// Un mondo che ha già una storia: si salta avanti di decenni fondando villaggi, scoperte, case e popoli, e solo gli ultimi anni vengono vissuti davvero.
import { assegnaRami } from './rami.js'; import { stagioneMestieri } from './mestieri.js'; import { L, ANNO, STAGIONE, VIL_MAX, POP_MAX, rnd, rf, ri, prob, uno, lim, idx, dist, destino, eta } from './base.js';
import { creaMondo, prepara } from './mondo.js';
import { SECOLI, scopri, nuovoVillaggio, cercaTerra, pianifica, finito, metaPop, abitanti, centro, aggiornaMod, aggiornaEra, capienza, quandoViene, tettoVillaggi, formaDi, riordina } from './villaggi.js';
import { nuovoFavillo } from './favilli.js';
import { racconta } from './cronaca.js';
import { nomePersona } from './nomi.js';
import { avvista } from './isole.js';
import { stati } from './stati.js';
import { stagioneFigure } from './figure.js';
import { stagioneVie } from './viaggi.js'; import { stagioneCitta, riordinaCitta } from './urbano.js'; import { stradeCitta } from './vie.js';
import { rinfresca } from './mondo.js'; import { nasce, stagioneMoneta, cercaSede, DOPO } from './moneta.js';

export const DA_VIVERE = 45; // sotto quest'anno conviene viverlo davvero dal principio
const lontano = (w, s) => w.villaggi.reduce((m, v) => Math.min(m, dist(v.x, v.y, s.x, s.y)), 999);
const finti = (n) => Array.from({ length: n }, () => ({ id: 0 }));
// passa la mano ogni tanto (yield) così chi guarda vede l'anno che corre
export function* mondoAdulto(R, o, anni) {
  const w = creaMondo(R, o), v0 = w.villaggi[0]; w.gente = []; w._.pop.clear(); w._.id.clear(); w._.pop.set(v0.id, finti(2)); const fine = Math.round(anni * ANNO), passo = Math.max(2, Math.ceil(anni / 160)), nd = (v) => destino(w, 'passo:' + v.id), ultCase = new Map();
  // qualcuno corre, qualcuno resta indietro di mezzo secolo o più
  const ritardo = (v) => { const q = nd(v); return w.cal ? (q < 0.14 && anni < 1990 ? 60 + q * 500 : q * 30) : q < 0.14 ? 45 + q * 500 : q * 26; }, popDi = (v, y) => Math.max(4, Math.round(metaPop(v) * lim((y - v.nato / ANNO) / 28 + 0.3, 0, 1) * (0.78 + nd(v) * 0.3)));
  const quanti = (y) => w.cal ? Math.min(VIL_MAX - 1, tettoVillaggi({ cal: 1, t: y * ANNO })) : Math.min(VIL_MAX - 1, 1 + Math.floor(Math.max(0, y - 18) / 7.5));
  for (let y = passo; y <= anni; y = y < anni && y + passo > anni ? anni : y + passo) {
    w.t = Math.min(fine, Math.round(y * ANNO + rnd(w) * ANNO * passo * 0.8));
    for (let k = 0; k < 2 && w.villaggi.length < quanti(y); k++) {
      const da = uno(w, w.villaggi), is = y > (w.cal ? 860 : 90) && w.isole && prob(w, 0.4) && uno(w, w.isole.filter((s) => s.vista && s.r > 12 && !s.giganti && !w.villaggi.some((v) => dist(v.x, v.y, s.x, s.y) < s.r + 6)).concat(null)), s = is ? cercaTerra(w, R, da, 12, 999, is) : [0, 1, 2].map(() => cercaTerra(w, R, da, 27, 95)).filter(Boolean).sort((a, b) => lontano(w, b) - lontano(w, a))[0]; if (!s) continue;
      const n = nuovoVillaggio(w, R, s.x, s.y); n.sa = structuredClone(da.sa); n.visti = { ...da.visti }; n.era = da.era; n.eraT = w.t; n.rel[da.id] = da.rel[n.id] = 30; w._.pop.set(n.id, finti(8)); rinfresca(w, R); aggiornaMod(w, R, n); const chi = nomePersona(w, prob(w, 0.5) ? 'f' : 'm');
      racconta(w, 'fondazione', 3, is ? `${chi} porta otto persone e qualche gallina oltre il mare. Sull'isola di ${is.nome} nasce ${n.nome}.` : `${chi} lascia ${da.nome} con otto compagni. Dove si fermano nasce ${n.nome}.`, s);
    }
    for (const v of w.villaggi) { w._.pop.set(v.id, finti(popDi(v, y))); const r = ritardo(v); if (y % 10 < passo) for (const n of w.nodi) if (Math.abs(n.x - v.x) < 26 && Math.abs(n.y - v.y) < 26) v.visti[n.k] = 1;
      for (let giro = 0; giro < 3; giro++) for (const s of R.elScoperte) { if (v.sa[s.id] || (s.cultura && !s.cultura.includes(v.cul)) || (s.richiede || []).some((q) => !v.sa[q])) continue; const quando = w.cal ? quandoViene(s) + (quandoViene(s) >= 2000 ? 0 : r + destino(w, v.id + s.id) * 26) : (SECOLI[s.era] ?? 0) * 0.92 + r + destino(w, v.id + s.id) * 22; if (y >= quando) scopri(w, R, v, s.id, { nome: nomePersona(w, prob(w, 0.5) ? 'f' : 'm'), bio: [], fama: 0, id: 0, x: v.x, y: v.y }); }
      aggiornaEra(w, R, v); (v.anni ||= []).push([Math.floor(y), abitanti(w, v).length, 0, 0, 0, 0]); if (v.anni.length > 240) v.anni.shift(); if (y - (ultCase.get(v.id) || 0) > Math.max(14, anni * 0.16)) { ultCase.set(v.id, y); costruisci(w, R, v, 9); } }
    if (!w.mon && y > DOPO) { const v = w.villaggi.find((v) => v.sa.monete); if (v) nasce(w, v); }
    if (w.isole && y > 72 && prob(w, (w.cal ? 0.05 : 0.09) * passo)) { const s = w.isole.filter((s) => !s.vista), v = w.villaggi.filter((v) => v.sa.vela); if (s.length && v.length) { const q = uno(w, s); avvista(w, q, uno(w, v), q.x, q.y); } }
    if (w.villaggi.length > 3 && prob(w, (w.cal ? 0.02 : 0.05) * passo)) { const a = uno(w, w.villaggi), b = w.villaggi.filter((b) => b !== a).sort((p, q) => dist(p.x, p.y, a.x, a.y) - dist(q.x, q.y, a.x, a.y))[0]; a.rel[b.id] = b.rel[a.id] = rf(w, -40, 10); racconta(w, 'guerra', 3, uno(w, [`${a.nome} e ${b.nome} si combattono per ${ri(w, 2, 6)} stagioni. Vince ${a.nome}, che poi divide il pane.`, `Una guerra fra ${a.nome} e ${b.nome} finisce quando nessuno ricorda più com'era cominciata.`, `${b.nome} respinge ${a.nome} davanti alle sue case. Per anni se ne canta.`]), centro(b)); }
    yield { fatto: 0.55 * y / anni, anno: Math.floor(y), gente: w.villaggi.reduce((n, v) => n + abitanti(w, v).length, 0) };
  }
  w.t = fine; const V = w.villaggi; for (let i = 0; i < 70; i++) { w.t = fine - (70 - i) * STAGIONE; for (const a of V) for (const b of V) if (a.id < b.id && a.rel[b.id] === undefined && dist(a.x, a.y, b.x, b.y) < 130) a.rel[b.id] = b.rel[a.id] = lim(rf(w, -35, 100), -30, 96); stagioneVie(w, R); if (i % 10 === 9) yield { fatto: 0.55 + i * 0.001, anno: anni }; }
  w.t = fine; const fr = Math.min(1, POP_MAX * 0.84 / V.reduce((n, v) => n + popDi(v, anni), 0)); let i = 0;
  for (const v of V) { w._.pop.set(v.id, finti(Math.round(popDi(v, anni) * fr))); rinfresca(w, R); costruisci(w, R, v, 90); popolo(w, R, v, Math.max(6, Math.round(popDi(v, anni) * fr))); yield { fatto: 0.62 + 0.1 * ++i / V.length, anno: anni, gente: w.gente.length }; }
  w._.sporcoGente = true; rinfresca(w, R); if (anni > (w.cal ? 300 : 90)) w.bestie = w.bestie.filter((b) => !R.specie[b.k]?.colosso || w.isole?.some((s) => dist(s.x, s.y, b.x, b.y) < s.r + 3) || prob(w, 0.15));
  // chi era rimasto in due o tre è già scomparso da secoli: non se ne va tutto insieme appena si arriva
  if (anni > (w.cal ? 300 : 90)) { const n = {}; for (const b of w.bestie) n[b.k] = (n[b.k] || 0) + 1; for (const k in w.specie) { const d = R.specie[k]; if (!d || d.indole === 'domestico' || w.specie[k].fine || (n[k] || 0) > 3) continue; w.specie[k].fine = Math.round(ANNO * rf(w, 30, 260)); if (d.fine) for (const v of V) v.segni.estinzione = (v.segni.estinzione || 0) + 1; } w.bestie = w.bestie.filter((b) => !w.specie[b.k]?.fine);
    for (const v of V) for (const t of Object.values(R.tradizioni)) if (t.segno === 'estinzione' && (v.segni.estinzione || 0) >= t.soglia && !v.trad.some((o) => o === t.id || R.tradizioni[o]?.gruppo === t.gruppo)) { v.trad.push(t.id); aggiornaMod(w, R, v); } }
  w.contati.nati = Math.max(w.contati.nati, w.gente.length);
  // la moneta ha già la sua storia: la banca è in piedi e gli ultimi sessant'anni di prezzi sono veri
  if (w.mon) { const n = Math.floor(Math.min(60, Math.max(0, (fine - w.mon.da) / ANNO))) * 4; w.t = fine - n * STAGIONE; stagioneMoneta(w, R, 3); cercaSede(w, R); const b = w._.vil.get(w.mon.sede); if (b) { costruisci(w, R, b, 30); cercaSede(w, R); } for (const v of V) { scorte(w, R, v); delete v._gc; } for (let k = n - 1; k > 0; k--) { w.t = fine - k * STAGIONE; stagioneMoneta(w, R, 3); } w.t = fine; }
  assegnaRami(w, -1e9); for (const v of V) { for (let k = 0; k < 9; k++) stagioneFigure(w, R, v); scorte(w, R, v); stagioneMestieri(w, R, v); }
  for (let k = 60; k > 0; k--) { w.t = fine - k * ANNO * 1.5; stati(w, R, V.filter((v) => abitanti(w, v).length)); } w.t = fine; for (const g of Object.values(w.guerre || {})) g.fine ||= w.t; w.coda = []; w.anime = []; w.lampi = []; for (const m of w.mezzi) if (R.mezzi[m.k]?.via === 'acqua') m.att = 0; prepara(w, R); for (let k = 0; k < 12; k++) { for (const v of w.villaggi) if (abitanti(w, v).length) riordinaCitta(w, R, v); stagioneCitta(w, R); } for (let k = 0; k < 34; k++) { let n = 0; for (const v of V) if (riordina(w, R, v)) n++; if (!n) break; rinfresca(w, R); } for (const v of V) stradeCitta(w, R, v, 90); rinfresca(w, R); return w;
}
function costruisci(w, R, v, n) { // con tutto a disposizione si alza quello che l'epoca permette
  for (const r of R.elRisorse) v.m[r.id] = 4000; let fermo = 0; const prima = { ...v.m }; for (let k = 0; k < n && fermo < 14; k++) { const q = w.prossimo; v.piano = null; pianifica(w, R, v); let ok = false; for (const e of w.edifici) if (e.v === v.id && !e.fatto && e.id >= q) { finito(w, R, e); ok = true; } if (!ok) fermo++; else fermo = 0; } v.m = {}; rinfresca(w, R);
}
function popolo(w, R, v, n) {
  w._.pop.set(v.id, []); const g = [], AB = ['taglia', 'raccogli', 'scava', 'pesca', 'caccia', 'coltiva', 'costruisci', 'artigianato', 'cura', 'prega', 'studia', 'commercia'];
  for (let i = 0; i < n; i++) { const a = rnd(w) * 6.28, r = rf(w, 1.8, 6), p = nuovoFavillo(w, { v: v.id, x: v.x + 1 + Math.cos(a) * r, y: v.y + 2 + Math.sin(a) * r * 0.7, eta: rnd(w) ** 1.2 * 64, s: i % 2 ? 'f' : 'm' }); p.att = ri(w, 1, 60); if (eta(w, p) > 14) { p.ab[uno(w, AB)] = rf(w, 4, 30); p.ab[uno(w, AB)] = rf(w, 2, 14); } g.push(p); }
  const soli = g.filter((p) => eta(w, p) > 19), coppie = []; for (const p of soli.filter((p) => p.s === 'm')) { const c = soli.filter((q) => q.s === 'f' && !q.pa && Math.abs(q.nato - p.nato) < ANNO * 9)[0]; if (c && prob(w, 0.8)) { p.pa = c.id; c.pa = p.id; coppie.push([c, p]); } }
  for (const b of g) if (eta(w, b) < 19) { const c = coppie.filter(([m]) => b.nato - m.nato > ANNO * 16 && b.nato - m.nato < ANNO * 44); if (c.length) { const [m, d] = uno(w, c); b.ma = m.id; b.pd = d.id; m.figli++; d.figli++; } }
  const c = soli.sort((a, b) => b.soc + b.cor - a.soc - a.cor)[0]; if (c) { v.capo = v.stirpe = c.id; c.fama = 6; } v.umore = 66; v.morti = 0; v.gov = formaDi(v, n) || 0;
}
function scorte(w, R, v) { const n = abitanti(w, v).length, fa = new Set(); for (const q of R.elNodi) if (q.da && (!q.serve || v.sa[q.serve]) && v.visti[q.id]) for (const r in q.da) fa.add(r); for (const q of R.elRicette) if (!q.serve || v.sa[q.serve]) for (const r in q.fa) fa.add(r); v.m = {}; for (const r of R.elRisorse) if (fa.has(r.id)) v.m[r.id] = r.tipo === 'cibo' ? n * 2 : r.tipo === 'bene' ? n * (r.perTesta || 0.3) * 0.7 : 40; w._.cap.set(v.id, capienza(w, R, v)); }
