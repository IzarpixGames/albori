// Il cuore: crea un mondo, lo fa avanzare di un passo, lo salva e lo ricarica.
import { L, GIORNO, STAGIONE, ANNO, BESTIE, misura, T, TPS, rnd, rf, ri, prob, lim, idx, dentro, dist, semeNuovo, anno, stagione, eta, destino, ora } from './base.js'; import { un } from './parole.js';
import { creaTerra, popola, scegliPartenza, seminaNodo, occupati, zone, calpestabile } from './mondogen.js';
import { mappaBlocchi, rotta, libera } from './strade.js';
import { racconta } from './cronaca.js';
import { creaLingua } from './nomi.js';
import { tickCielo, giornoCielo, tempLocale } from './cielo.js';
import { nuovoVillaggio, giornoVillaggio, giorniCibo, abitanti, capienza, aggiornaMod, lavori, mod } from './villaggi.js';
import { tickFavillo, giornoFavilli, inAcqua, emo } from './favilli.js';
import { stagioneGiocatore } from './giocatore.js'; import { tickCompagni } from './compagni.js'; import { tickRichieste } from './richieste.js'; import { tickCaccia } from './armi.js'; import { tickBando } from './bando.js'; import { tickCorpi } from './corpi.js'; import { tickPeste } from './peste.js'; import { tickMaghi } from './maghi.js'; import { tickBattaglie, giornoBattaglie } from './battaglie.js';
import { recinti, liberaSpecie, tickBestia, giornoBestie } from './bestie.js';
import { giornoEventi, coppia } from './eventi.js';
import { impatto, allarmeCielo } from './poteri.js'; import { stagioneStati, tickEredi } from './stati.js'; import { tickFigure } from './figure.js'; import { stagioneCitta, mappaCitta } from './urbano.js'; import { partite } from './svago.js';
import { presidia } from './braciere.js'; import { giornoMoneta } from './moneta.js'; import { tickStrani } from './strani.js'; import { tickNatale } from './natale.js'; import { tickOrde } from './orde.js';
import { tickMare, stagioneMare } from './marina.js'; import { daAllargare, allargaMondo, popolaIsole, arricchisci, abitaIsole } from './isole.js';
import { tickNave, tickCarro, giornoBarche, giornoVie, stagioneVie } from './viaggi.js';

const VERSIONE = 1;
function runtime(w, R) { Object.defineProperty(w, '_', { value: { id: new Map(), vil: new Map(), pop: new Map(), siti: new Map(), lav: new Map(), cap: new Map(), nodo: new Map(), nodoA: new Map(), ed: new Map(), be: new Map(), dep: new Map() }, enumerable: false, configurable: true, writable: true }); }
function indiciGente(w) { const m = w._; m.pop.clear(); m.id.clear(); for (const v of w.villaggi) m.pop.set(v.id, []); if (w.solo) m.pop.set(-1, []); w.gente = w.gente.filter((p) => !p.morto); for (const p of w.gente) { m.id.set(p.id, p); m.pop.get(p.v)?.push(p); } m.sporcoGente = false; }
function indiciMappa(w, R) {
  const m = w._; m.vil.clear(); for (const v of w.villaggi) m.vil.set(v.id, v); if (w.solo) m.vil.set(-1, w.solo); m.nodo.clear(); m.nodoA.clear(); for (const n of w.nodi) { m.nodo.set(n.i, n); m.nodoA.set(idx(n.x, n.y), n); }
  m.ed.clear(); m.dep.clear(); for (const e of w.edifici) { m.ed.set(e.id, e); if (e.fatto && R.edifici[e.k]?.deposito) (m.dep.get(e.v) || m.dep.set(e.v, []).get(e.v)).push(e); }
  if (!m.zona) m.zona = zone(w.terra).z; m.batterie = w.edifici.filter((e) => R.edifici[e.k]?.batteria); if (!m.viaC) giornoVie(w); m.bl = mappaBlocchi(w, R); if (m.maT !== w.terra) { m.maT = w.terra; m.mare = []; for (let i = 0; i < L * L; i++) if (w.terra[i] <= T.ACQUA) m.mare.push(i); m.mare = Int32Array.from(m.mare); } m.blm = m.bl.slice(); for (const i of m.mare) m.blm[i] = 0; m.paese = new Uint8Array(L * L); for (const e of w.edifici) { const v = m.vil.get(e.v); if (!v || !v.sa.fuoco) continue; for (let y = Math.max(0, e.y - 3); y < Math.min(L, e.y + e.h + 3); y++) for (let x = Math.max(0, e.x - 3); x < Math.min(L, e.x + e.w + 3); x++) m.paese[idx(x, y)] = 1; } // dove comincia il paese, gli animali selvatici non si fermano
  m.sporco = false; m.vers = (m.vers || 0) + 1;
}
// Oggetti con le stesse voci nello stesso ordine: il motore li legge molto più in fretta. Le voci vuote non finiscono nel salvataggio.
function uniforma(l) { const c = {}; for (const o of l) for (const k in o) c[k] = undefined; return l.map((o) => Object.assign({ ...c }, o)); }
export function prepara(w, R) { w.gente = uniforma(w.gente); w.bestie = uniforma(w.bestie); runtime(w, R); indiciGente(w); indiciMappa(w, R); recinti(w, R); w._.be = new Map(w.bestie.map((b) => [b.id, b])); w.battaglie ||= []; w.resti ||= []; w.barche ||= []; w.carri ||= []; w.vie ||= {}; w._.ba = new Map(w.barche.map((b) => [b.id, b])); for (const v of w.villaggi) { w._.cap.set(v.id, capienza(w, R, v)); aggiornaMod(w, R, v); } mappaCitta(w); return w; }

// per chi costruisce il mondo a grandi passi (passato.js)
export const rinfresca = (w, R) => { indiciMappa(w, R); if (w._.sporcoGente) { w._.sporcoGente = false; } };
export function creaMondo(R, o = {}) {
  const w = { ver: VERSIONE, id: o.id || 'm' + Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36), nome: o.nome || 'Senza nome', modo: o.modo || 'reale', continua: o.continua !== false, creato: Date.now(), semeTerra: o.semeTerra ?? semeNuovo(), semeFato: o.semeFato ?? semeNuovo(), t: 0, prossimo: 1,
    noti: { nodi: {}, specie: {}, scoperte: {}, pacchetti: {} }, nodi: [], edifici: [], villaggi: [], gente: [], bestie: [], mezzi: [], fronti: [], fuochi: [], lampi: [], meteore: [], botti: [], crateri: [], tornado: [], effetti: [], sangue: [], ossa: [], anime: [], cronaca: [], storia: [], albero: {}, primi: {}, specie: {}, ultimi: {}, unici: {}, contati: { nati: 0, morti: 0, cause: {} },
    clima: 0, climaMeta: 0, climaCambia: 0, gelo: 0, geloGradi: 0, siccita: 0, eclissi: 0, vento: 0, soffi: 3, a0: 1, arrivoAlle: 0, vuoto: 0 };
  w.L = o.L || 384; w.gps = o.gps || 3; misura(w); w.caso = w.semeFato; creaTerra(w, o.forma, o.clima); if (daAllargare(w)) { allargaMondo(w); w.cal = 2000; } runtime(w, R); w.lingua = creaLingua(w); w.vento = rnd(w) * 6.28; w.climaCambia = rf(w, 30, 80) * ANNO; w.arrivoAlle = Math.round(rf(w, 1.1, 2.4) * ANNO);
  popola(w, R); if (w.isole) arricchisci(w, R); const p = scegliPartenza(w, R); w.nodi = w.nodi.filter((n) => !(n.x >= p.x - 2 && n.x <= p.x + 3 && n.y >= p.y - 2 && n.y <= p.y + 3)); indiciMappa(w, R);
  const v = nuovoVillaggio(w, R, p.x, p.y); indiciMappa(w, R); const [a, b] = coppia(w, v);
  for (const s of R.elSpecie) { w.noti.specie[s.id] = 1; if (s.n && !(s.raro && destino(w, 'c:' + s.id) > s.raro)) liberaSpecie(w, R, s.id, Math.round(s.n * BESTIE), w, { lontano: p }); } if (w.isole) abitaIsole(w, R); for (const s of R.elScoperte) w.noti.scoperte[s.id] = 1; for (const q of R.pacchetti) w.noti.pacchetti[q.id] = { t: 0 };
  racconta(w, 'inizio', 3, `${a.nome} e ${b.nome} aprono gli occhi. Intorno c'è tutto, e niente ha ancora un nome. Chiamano questo posto ${v.nome}.`, { x: p.x + 1, y: p.y + 1 }, a.id, { nome: a.nome }); prepara(w, R); giornata(w, R, true); return w;
}

// dove le cose selvatiche nuove non devono spuntare: case e dintorni, strade, centro delle città
function abitato(w) {
  const o = occupati(w), c = mappaCitta(w); for (let i = 0; i < L * L; i++) if (c[i] === 2 || w.strade?.[i]) o[i] = 1; for (const q of Object.values(w.vie || {})) for (const i of q.p || []) o[i] = 1;
  for (const e of w.edifici) for (let y = Math.max(0, e.y - 2); y < Math.min(L, e.y + e.h + 3); y++) for (let x = Math.max(0, e.x - 2); x < Math.min(L, e.x + e.w + 2); x++) o[idx(x, y)] = 1; return o;
}
// Un aggiornamento appena arrivato entra nel mondo: qui le cose nuove vengono seminate, e nessuno sa ancora che cosa siano.
export function accogliNovita(w, R) {
  const nuovi = []; let toccato = false, via = null;
  for (const n of R.elNodi) if (!w.noti.nodi[n.id]) { w.noti.nodi[n.id] = 1; if (n.genera) { seminaNodo(w, R, n.id, w, (via ||= abitato(w))); toccato = true; } }
  if (toccato) indiciMappa(w, R);
  for (const s of R.elSpecie) if (!w.noti.specie[s.id]) { w.noti.specie[s.id] = 1; if (s.n && !(s.raro && destino(w, 'c:' + s.id) > s.raro)) liberaSpecie(w, R, s.id, Math.round(s.n * BESTIE), w, w.villaggi[0] ? { lontano: w.villaggi[0] } : {}); }
  for (const s of R.elScoperte) w.noti.scoperte[s.id] ||= 1;
  for (const p of R.pacchetti) if (!w.noti.pacchetti[p.id]) { w.noti.pacchetti[p.id] = { t: w.t }; nuovi.push(p); racconta(w, 'novita', 3, p.presagio || 'Qualcosa nel mondo è cambiato, ma nessuno sa dire che cosa.'); }
  return nuovi;
}

// Le prime ore della prima coppia: qualcosa passa, e poi il sole se ne va.
function primoGiorno(w, R) {
  if (w.gente.length !== 2) return; const [a, b] = w.gente, v = w.villaggi[0];
  if (w.t === 90) { const g = w.bestie.filter((q) => { const s = R.specie[q.k]; return s.colosso && s.indole === 'placido'; }).sort((p, q) => dist(p.x, p.y, v.x, v.y) - dist(q.x, q.y, v.x, v.y))[0]; if (!g) return; for (const [dx, dy] of [[9, -4], [-9, -4], [9, 5], [-9, 5], [0, -9], [0, 9]]) { const x = v.x + dx, y = v.y + dy; if (!dentro(x, y) || w._.bl[idx(x, y)] || !dentro(v.x - dx, y)) continue; g.x = x; g.y = y; g.tx = v.x - dx; g.ty = y; g.att = 0; g.dir = dx > 0 ? -1 : 1; racconta(w, 'bestia', 2, `Passa ${un(R.specie[g.k])}, e la terra trema un poco. ${a.nome} e ${b.nome} trattengono il fiato.`, { x, y }); emo(w, a, 'u_occhio', 120); emo(w, b, 'u_orme', 120); return; } }
  if (!w.primaNotte && ora(w) > 18.4) { w.primaNotte = 1; racconta(w, 'evento', 2, `La luce se ne va per la prima volta. Nessuno ha detto a ${a.nome} e ${b.nome} che torna.`, { x: v.x, y: v.y }); }
}

export function tick(w, R) {
  w.t++; const m = w._; if (m.sporcoGente) indiciGente(w); if (m.sporco) indiciMappa(w, R);
  tickCielo(w, R); if (w.t < 2000) primoGiorno(w, R);
  if (w.meteore.length) for (const q of w.meteore) if (q.d && !q.av && w.t >= q.t - q.d + 3) { q.av = 1; allarmeCielo(w, q); } else if (w.t >= q.t && !q.f) { q.f = 1; impatto(w, R, q); } if (w.meteore.length && w.t % 60 === 0) w.meteore = w.meteore.filter((q) => !q.f); if (w.botti.length && w.t - w.botti[0].t > 60) w.botti.shift();
  const g = w.gente; for (let i = 0; i < g.length; i++) if (!g[i].morto) tickFavillo(w, R, g[i]);
  const b = w.bestie; for (let i = 0; i < b.length; i++) if (!b[i].morta) tickBestia(w, R, b[i]); if (w.compagni?.length) tickCompagni(w, R); if (w.giu || w.offerte?.length) { if (w.t % 8 === 0) { tickRichieste(w, R); tickCaccia(w, R); tickBando(w, R); } }
  if (m.sporcoBe) { w.bestie = w.bestie.filter((q) => !q.morta); m.be = new Map(w.bestie.map((q) => [q.id, q])); m.sporcoBe = false; }
  for (const q of w.mezzi) tickMezzo(w, R, q); if (w.carri) for (const q of w.carri) tickCarro(w, R, q); tickMare(w, R); if (w.battaglie?.length) tickBattaglie(w, R); if (w.strani?.length || w.bombe?.length) tickStrani(w, R); if (w.babbo || w.doni?.length) tickNatale(w, R); if (w.strani?.length || w.orde?.length || w.citAl) tickOrde(w, R);
  if (w.t % 60 === 0) { for (const e of w.edifici) if (e.hp <= 0) crolla(w, R, e); if (m.crolli) { w.edifici = w.edifici.filter((e) => e.hp > 0); m.crolli = false; m.sporco = true; } }
  if (w.t % 24 === 0) { tickEredi(w, R); tickFigure(w, R); presidia(w); tickMaghi(w, R); tickCorpi(w, R); if (w.pst?.fo) tickPeste(w); if (w.t % 48 === 0) partite(w, R); } if (w.coda?.length) chiudiStagione(w, R);
  const d = w.t % GIORNO; if (d === 0) giornata(w, R); else if (d === 160 || d === 320) for (const v of w.villaggi) if (abitanti(w, v).length) lavori(w, R, v); else if (d === 400) notte(w, R);
  if (d === 420) notte(w, R);
}
function chiudiStagione(w, R) {
  const k = w.coda.shift(); if (k === 'bestie') return giornoBestie(w, R); if (k === 'eventi') { stagioneGiocatore(w, R); giornoEventi(w, R); stagioneCitta(w, R); return stagioneStati(w, R); } if (k === 'vie') { stagioneVie(w, R); return stagioneMare(w, R); }
  const v = w._.vil.get(k); if (v && abitanti(w, v).length) { giornoVillaggio(w, R, v); v._gc = giorniCibo(w, R, v); giornoFavilli(w, R, v); } if (w._.sporcoGente) indiciGente(w);
}
function crolla(w, R, e) { w._.crolli = true; const d = R.edifici[e.k], v = w._.vil.get(e.v); (w.rovine ||= []).push({ x: e.x, y: e.y, w: e.w, h: e.h, t: w.t, id: e.id, k: e.k, v: e.v, nt: e.t, seg: e.seg, ar: e.arde > w.t - 200 ? 1 : 0 }); if (w.rovine.length > 30) w.rovine.shift(); for (const p of w.gente) if (p.casa === e.id) p.casa = 0; w.mezzi = w.mezzi.filter((q) => q.b !== e.id); if (v && abitanti(w, v).length) racconta(w, 'crollo', d.meraviglia ? 3 : 1, `A ${v.nome} crolla: ${d.nome.toLowerCase()}.`, { x: e.x, y: e.y }); }

function notte(w, R) { // il freddo si fa sentire di notte
  for (const v of w.villaggi) for (const p of abitanti(w, v)) { const t = tempLocale(w, p.x, p.y); if (t < 0) { p.hp -= Math.min(34, -t * 2.4 * mod(v, 'freddo') * (p.casa ? 0.35 : 1)); if (p.hp < 40) p.male = 'freddo'; if (p.hp <= 0) p.male = 'freddo'; } }
}

function giornata(w, R, prima) { // ogni giorno il cielo e la natura; ogni stagione la vita dei villaggi
  if (!prima) { giornoCielo(w, R); giornoNatura(w, R); giornoVie(w); giornoBarche(w); indiciMappa(w, R); }
  const stag = prima || w.t % STAGIONE === 0;
  w.effetti = w.effetti.filter((e) => e.fine > w.t); w.sangue = w.sangue.filter((s) => w.t - s.t < GIORNO * 2.5); w.ossa = w.ossa.filter((s) => w.t - s.t < GIORNO * 6); w.anime = w.anime.filter((s) => w.t - s.t < 200); w.rovine = (w.rovine || []).filter((s) => w.t - s.t < GIORNO * 12); if (w.assedi?.length) w.assedi = w.assedi.filter((q) => q.fine > w.t); if (w.cenere?.length) w.cenere = w.cenere.filter((c) => w.t - c[2] < ANNO * 1.5);
  if (!prima) giornoMoneta(w); giornoBattaglie(w); if (stag) { if (w.soffi < 3) w.soffi = Math.min(3, w.soffi + 1);
    // la stagione di ogni villaggio si chiude in un passo suo: niente scatti quando i villaggi sono tanti
    const coda = w.villaggi.filter((v) => abitanti(w, v).length).map((v) => v.id); if (!prima) coda.push('bestie', 'eventi', 'vie'); w.coda = coda;
    if (prima) while (w.coda.length) chiudiStagione(w, R); }
  for (const e of w.edifici) { const v = w._.vil.get(e.v); if (e.hp < 100 && v && (v.al || abitanti(w, v).length)) { e.hp = Math.min(100, e.hp + 12); if (e.seg && e.hp >= 100) delete e.seg; } else if (v && !v.al && !abitanti(w, v).length && !R.edifici[e.k]?.centro) e.hp -= R.edifici[e.k]?.meraviglia ? 0.08 : 0.8; }
  if (w.t % ANNO === 0) { w.storia.push([anno(w), w.gente.length, Object.keys(w.primi).length, w.villaggi.filter((v) => abitanti(w, v).length).length, w.bestie.length, w.contati.nati, w.contati.morti]); if (w.storia.length > 600) w.storia = w.storia.filter((_, i) => i % 2 === 0 || i > w.storia.length - 60); }
  if (w._.sporco) indiciMappa(w, R);
}
function giornoNatura(w, R) {
  const s = stagione(w), gelo = s === 3; let alberi = 0, piante = 0; const vive = [];
  for (const n of w.nodi) { const d = R.nodi[n.k]; if (!d) continue; if (n.cep) { if (w.t - n.cep > (n.br ? ANNO : GIORNO * 7)) continue; vive.push(n); continue; } if (d.albero) alberi++; if (d.rigenera) { piante++; if (!gelo || n.sx !== undefined) n.a = Math.min(Math.max(n.a, d.qta), n.a + d.rigenera * (w.siccita > w.t ? 0.3 : 1)); } vive.push(n); }
  w.nodi = vive; w.maxAlberi ||= alberi * 1.06; w.maxPiante ||= piante * 1.02; const occ = new Set(w.nodi.map((n) => idx(n.x, n.y))); for (const e of w.edifici) for (let y = e.y - 1; y <= e.y + e.h; y++) for (let x = e.x - 1; x <= e.x + e.w; x++) occ.add(idx(x, y));
  const figlio = (alb) => { const n = w.nodi[Math.floor(rnd(w) * w.nodi.length)]; if (!n || n.cep || n.sx !== undefined) return; const d = R.nodi[n.k]; if (alb ? !d.albero : !d.rigenera) return; const x = n.x + ri(w, -3, 3), y = n.y + ri(w, -3, 3); if (!dentro(x, y)) return; const i = idx(x, y); if (occ.has(i) || !calpestabile(w.terra[i]) || w.usura[i] > 8 || w._.citta?.[i]) return; occ.add(i); w.nodi.push({ i: w.prossimo++, k: n.k, x, y, a: d.qta, r: 0, ...(alb ? { cr: w.t } : {}) }); };
  if (!gelo) { for (let k = 0; k < 46 && alberi < w.maxAlberi; k++) figlio(true); for (let k = 0; k < 14 && piante < w.maxPiante; k++) figlio(false); }
  for (let i = 0; i < L * L; i++) if (w.usura[i] > 0) w.usura[i] = Math.max(0, w.usura[i] * 0.93 - 0.05);
  lastrica(w, R);
}
// chi conosce le strade lastricate posa le pietre dalle porte di casa alla piazza: vie vere, che si uniscono strada facendo; con l'asfalto diventano nere
const PASSO_VIE = 24;
function lastrica(w, R) {
  w.strade ||= new Uint8Array(L * L); const s = w.strade, bl = w._.bl; let campi = null, grandi = null;
  for (const v of w.villaggi) { const l = v.sa.asfalto ? 2 : v.sa.lastricato ? 1 : 0; if (!l || !w._.pop.get(v.id)?.length) continue;
    const e = w.edifici.filter((e) => e.v === v.id && e.fatto), firma = l * 1000 + e.length; if (v.vieF === firma) continue; v.vieF = firma;
    if (!campi) { campi = new Set(); for (const q of w.edifici) if (R.edifici[q.k]?.piano || R.edifici[q.k]?.centro) for (let b = 0; b < q.h; b++) for (let a = 0; a < q.w; a++) campi.add(idx(q.x + a, q.y + b)); grandi = new Map(); for (const k in w.vie || {}) { const q = w.vie[k]; if (q.p) for (let i = 0; i < q.pav; i++) grandi.set(q.p[i], i < q.asf ? 2 : 1); } }
    const cx = v.x + 1, cy = v.y + 1; for (let y = Math.max(1, cy - 27); y < Math.min(L - 1, cy + 27); y++) for (let x = Math.max(1, cx - 27); x < Math.min(L - 1, cx + 27); x++) { const i = idx(x, y); if (s[i] && !w.villaggi.some((o) => o !== v && Math.hypot(o.x - x, o.y - y) < Math.hypot(v.x - x, v.y - y) && w._.pop.get(o.id)?.length)) s[i] = grandi.get(i) || 0; }
    const m = libera(bl, v.x + 1, v.y + 2.5); if (!m) continue; const M = idx(m[0] | 0, m[1] | 0), costo = (i) => (bl[i] || w.terra[i] <= T.ACQUA ? 0 : campi.has(i) ? 9 : s[i] ? 0.35 : w.usura[i] > 12 ? 0.9 : 1.15);
    for (const q of e.sort((a, b) => (a.x - v.x) ** 2 + (a.y - v.y) ** 2 - (b.x - v.x) ** 2 - (b.y - v.y) ** 2)) { const d = R.edifici[q.k]; if (d.piano || d.centro || Math.hypot(q.x - v.x, q.y - v.y) > PASSO_VIE) continue; const x = q.x + (q.w >> 1), y = q.y + q.h; if (y >= L - 1) continue; const a = idx(x, y); if (bl[a] || w._.zona[a] !== w._.zona[M]) continue; const c = rotta(a, M, costo, true, 2600, 0.35); if (c) for (const i of c) if (!campi.has(i) && s[i] < l) s[i] = l; } }
}
// dove si può atterrare: aeroporti, eliporti, hangar, campi di volo
function scali(w, R) { const m = w._; if (m.vScali !== m.vers || !m.scali) { m.vScali = m.vers; m.scali = []; for (const e of w.edifici) { const k0 = e.fatto && R.edifici[e.k]?.mezzo; if (k0 && R.mezzi[k0]?.via === 'aria' && k0 !== 'mongolfiera') m.scali.push({ x: e.x, y: e.y, w: e.w, h: e.h, v: e.v, k0 }); } } return m.scali; }
function tickMezzo(w, R, q) {
  const d = R.mezzi[q.k]; if (!d || q.chi) return; if (q.mio) { const p = w._.id.get(q.mio); if (p && !p.morto) return; delete q.mio; q.fuori = 1; } if (q.freno > w.t) return; if (w.giu && d.via === 'aria' && q.tx === null) { const p = w._.id.get(w.giu); if (p && dist(p.x, p.y, q.x, q.y) < 9) q.att = Math.max(q.att, 40); } /* aspetta chi si avvicina */ if (q.att > 0) { q.att--; return; } const casa = w._.ed.get(q.b), v = w._.vil.get(q.v); if (!casa || !v) return; if (d.via === 'acqua') return tickNave(w, R, q, d, casa, v);
  if (q.tx === null) {
    const base = { x: casa.x + casa.w / 2 + (d.via === 'aria' ? (q.id % 5 - 2) * 0.9 : 0), y: casa.y + casa.h + 0.5 }; if (!q.fuori) { const o = w.villaggi.filter((o) => o !== v && abitanti(w, o).length); if (d.via === 'aria' && o.length && prob(w, 0.85)) { let c = o[Math.floor(rnd(w) * o.length)]; const a = scali(w, R).filter((e) => e.v !== v.id && (R.mezzi[e.k0]?.quota < 3.1) === (d.quota < 3.1)), e = a.length && a[Math.floor(rnd(w) * a.length)]; if (e) { q.tx = e.x + e.w / 2 + rf(w, -1.5, 1.5); q.ty = e.y + e.h + 0.6; q.o = e.v; } else { q.tx = c.x + 1; q.ty = c.y - 1; q.o = c.id; } } else { q.tx = lim(q.x + rf(w, -60, 60), 3, L - 4); q.ty = lim(q.y + rf(w, -60, 60), 3, L - 4); q.o = 0; } q.fuori = 1; }
    else { q.tx = q.cx ?? base.x; q.ty = q.cy ?? base.y; q.fuori = 0; }
  }
  const dx = q.tx - q.x, dy = q.ty - q.y, l = Math.hypot(dx, dy); if (Math.abs(dx) > 0.1) q.dir = dx < 0 ? -1 : 1; const vo = d.passo * (d.quota >= 4 ? 2 : d.quota >= 3 ? 1.5 : 1) * Math.min(1, 0.45 + l / 14); /* i più grandi volano più in fretta, e rallentano arrivando */ if (l <= vo) { q.x = q.tx; q.y = q.ty; q.tx = q.ty = null; q.att = q.fuori ? ri(w, 60, 160) : ri(w, 80, 260); if (q.fuori && q.o) { const o = w._.vil.get(q.o); if (o) { v.rel[o.id] = o.rel[v.id] = lim((v.rel[o.id] ?? 0) + 4, -100, 100); } } return; } q.x += dx / l * vo; q.y += dy / l * vo;
}

// ---- salvataggio: un oggetto semplice, che diventa JSON ----
const b64 = (u8) => { let s = ''; for (let i = 0; i < u8.length; i += 8192) s += String.fromCharCode(...u8.subarray(i, i + 8192)); return btoa(s); };
const u8 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
export function congela(w) { const o = { ...w }; o.terra = b64(w.terra); o.temp = b64(new Uint8Array(w.temp.buffer, w.temp.byteOffset, w.temp.byteLength)); o.usura = b64(Uint8Array.from(w.usura, (v) => Math.min(255, Math.round(v * 4)))); if (w.strade) o.strade = b64(w.strade); return o; }
export function scongela(o, R) { const w = { ...o }; misura(w); if (w.modo === 'sussurri') w.modo = 'divino'; if (!w.a0) { w.a0 = 1; for (const l of [w.storia, w.mon?.storia, ...w.villaggi.map((v) => v.anni)]) if (l) for (const q of l) q[0] = Math.max(0, q[0] - 1); } /* gli anni si contavano da 1 */ w.terra = u8(o.terra); w.temp = new Float32Array(u8(o.temp).buffer); w.usura = Float32Array.from(u8(o.usura), (v) => v / 4); w.strade = o.strade ? u8(o.strade) : new Uint8Array(L * L); w.gente = w.gente.filter((p) => !p.morto); w.bestie = w.bestie.filter((b) => !b.morta && R.specie[b.k]); w.nodi = w.nodi.filter((n) => R.nodi[n.k]); w.edifici = w.edifici.filter((e) => R.edifici[e.k]); w.mezzi = (w.mezzi || []).filter((q) => !(q.hp <= 0)); if (w.pirati) w.pirati = w.pirati.filter((q) => q.hp > 0); if (!daAllargare(w)) return prepara(w, R);
  allargaMondo(w); popolaIsole(w, R); prepara(w, R); abitaIsole(w, R); w._.be = new Map(w.bestie.map((b) => [b.id, b])); mappaCitta(w); return w; }
export function gemello(o, nome, modo) { const n = { ...structuredClone(o), id: 'm' + Date.now().toString(36), nome, creato: Date.now(), semeFato: semeNuovo() }; if (modo) n.modo = modo; n.caso = n.semeFato; return n; }
export { TPS };
