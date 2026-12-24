// Scendere nel mondo: chi gioca diventa un Favillo vero, con la sua fame, i suoi anni e la sua morte.
// w.giu: chi è guidato adesso (0 = nessuno). w.mio: l'ultimo personaggio, per tornarci. w.solo: il "popolo" (id -1) di chi sta per conto suo.
// I comandi arrivano da ui/giu.js: w._.mano = { dx, dy } per camminare, manda() e fa() per tutto il resto.
import { puoLasciare, lasciaCibo, parlato } from './imprese.js'; import { nomeSt } from './stanze.js'; import { L, T, ANNO, STAGIONE, VIL_MAX, rnd, rf, ri, prob, lim, idx, dentro, dist, eta, ora, stagione } from './base.js';
import * as Gr from './grotta.js'; import { percorso, libera } from './strade.js'; import { racconta } from './cronaca.js'; import { un } from './parole.js'; import { culturaDi } from './culture.js';
import { mod, abitanti, sa, pratica, deposita, scopri, finito, capienza, aggiornaMod, nuovoVillaggio, ascolto, incorona, metaPop, trovaPosto } from './villaggi.js';
import { nuovoFavillo, emo, abilita, armaDi, barcaDi, muovi, vai, muore, ferisci, sangue, sposa, parenti, gen } from './favilli.js';
import { mortaBestia } from './bestie.js'; import { imbarca, sbarca } from './viaggi.js'; import { lascia } from './corpi.js'; import { STRANI } from './strani.js';
import { offri, esca, domabile, suo, mezzoDi, guidabile, sali, riva, scendiDa, velocitaMezzo, muriMezzo, stiva, tipo, inVolo, haCannoni, abbordabile } from './compagni.js'; import { offerta, promessa, ho, consegna, fatto } from './richieste.js'; import { apre } from './bottega.js'; import { bersagliabile, cercato, inMano, offesa, tiro } from './armi.js'; import { affonda } from './marina.js'; import * as Int from './interni.js'; import { incolpa, colpa, inPena, debito, ripaga, consegnati, sconta, strappa, cartello, rapinabile, rapina, assaltabile, assalta } from './bando.js';

export const SOLO = -1;
const vivi = (w) => w.villaggi.filter((v) => !v.al && abitanti(w, v).length);
export const popoli = (w) => vivi(w).sort((a, b) => abitanti(w, b).length - abitanti(w, a).length);
export const guidato = (w) => (w.giu ? w._.id.get(w.giu) : null);
const bloccato = (w, x, y) => !dentro(x | 0, y | 0) || !!w._.bl[idx(x | 0, y | 0)];

// ---- scendere e risalire ----
export function terraLibera(w, x, y) { // il posto asciutto più vicino a dove si guarda
  x = lim(x, 2, L - 3); y = lim(y, 2, L - 3); if (!bloccato(w, x, y)) return [x, y]; for (let r = 4; r < L; r += 6) for (let k = 0; k < 16; k++) { const q = libera(w._.bl, lim(x + Math.cos(k * 0.393) * r, 2, L - 3), lim(y + Math.sin(k * 0.393) * r, 2, L - 3)); if (q) return q; } return null;
}
const LEGNO = new Set(['quercia', 'pino', 'betulla', 'palma']);
function fuoriPaese(w, x, y) { // chi sta per conto suo parte dalla natura più vicina, non in mezzo a un paese
  const q = terraLibera(w, x, y); if (!q) return null; const case_ = w.edifici.filter((e) => Math.abs(e.x - q[0]) < 90 && Math.abs(e.y - q[1]) < 90), z = w._.zona[idx(q[0] | 0, q[1] | 0)], solo = (a, b) => !case_.some((e) => Math.abs(e.x + e.w / 2 - a) < 11 && Math.abs(e.y + e.h / 2 - b) < 9); 
  const legna = w.nodi.filter((n) => !n.cep && n.a >= 1 && Math.abs(n.x - q[0]) < 100 && Math.abs(n.y - q[1]) < 100 && LEGNO.has(n.k)), alberi = (a, b) => legna.filter((n) => Math.abs(n.x - a) < 12 && Math.abs(n.y - b) < 9).length > 3;
  if (solo(...q) && (alberi(...q) || !legna.length)) return q;
  for (const bosco of [1, 0]) for (let r = 6; r < 80; r += 3) for (let k = 0; k < 24; k++) { const a = q[0] + Math.cos(k * 0.262) * r, b = q[1] + Math.sin(k * 0.262) * r; if (a < 6 || b < 6 || a > L - 7 || b > L - 7 || bloccato(w, a, b) || w._.zona[idx(a | 0, b | 0)] !== z || w.terra[idx(a | 0, b | 0)] <= T.ACQUA || !solo(a, b) || (bosco && !alberi(a, b))) continue; return [(a | 0) + 0.5, (b | 0) + 0.5]; } return q;
}
function creaSolo(w, R, x, y) { // chi vive per conto suo sa quello che sanno i vicini
  const o = vivi(w).sort((a, b) => dist(a.x, a.y, x, y) - dist(b.x, b.y, x, y))[0], c = (k) => (o?.[k] === undefined ? {} : { [k]: o[k] });
  const v = (w.solo = { id: SOLO, nome: 'nessun popolo', x: x | 0, y: y | 0, nato: w.t, m: {}, sa: structuredClone(o?.sa || {}), visti: { ...(o?.visti || {}) }, mod: {}, segni: {}, trad: [], rel: {}, umore: 60, fav: 0, paura: 0, capo: 0, era: o?.era || 0, ...c('eraT'), ...c('sec'), ...c('secT'), ...c('ra'), ...c('ra0'), ...c('raT'), idea: null, prega: null, leggende: [], colore: 7, limite: 9, morti: 0, fatti: {}, cul: culturaDi(w, x | 0, y | 0) });
  w._.vil.set(SOLO, v); w._.pop.set(SOLO, []); aggiornaMod(w, R, v); return v;
}
export function scendi(w, R, o) {
  if (w.modo !== 'divino') return null; let v, q; if (o.v > 0) { v = w._.vil.get(o.v); if (!v || !abitanti(w, v).length) return null; q = terraLibera(w, v.x + 1, v.y + 3.5); } else { q = fuoriPaese(w, o.x, o.y); v = q && (abitanti(w, { id: SOLO }).length ? w.solo : creaSolo(w, R, ...q)); } if (!q || !v) return null;
  const p = nuovoFavillo(w, { v: v.id, x: q[0], y: q[1], eta: 18 + rnd(w) * 3, s: o.s }); if (o.nome) p.nome = String(o.nome).slice(0, 18); p.cor = Math.max(p.cor, 0.6); p.cur = Math.max(p.cur, 0.6); p.lon = rf(w, 66, 88); p.senza = 1; p.sacco = { bacche: 4 }; if (o.immortale) p.immortale = 1; if (o.arma) p.arma = o.arma; w.vuoto = 0; incarna(w, p);
  p.bio.push({ t: w.t, s: v.id === SOLO ? 'arriva da lontano' : `arriva a ${v.nome}` }); racconta(w, 'incontro', 2, v.id === SOLO ? `${p.nome} arriva da lontano, senza un popolo e senza una strada.` : `${p.nome} arriva a ${v.nome}. Nessuno sa da dove, ma un posto accanto al fuoco si trova.`, p, p.id); return p;
}
export function incarna(w, p) {
  if (!p || p.morto) return false; if (p.tra) lascia(w, p); for (const m of w.mezzi) if (m.gente?.includes(p.id)) m.gente = m.gente.filter((i) => i !== p.id); if (p.nave) { p.nave = 0; const q = terraLibera(w, p.x, p.y); if (q) [p.x, p.y] = q; }
  p.sacco ||= {}; for (const r in p.car || {}) p.sacco[r] = (p.sacco[r] || 0) + p.car[r]; p.car = null; w.giu = w.mio = p.id; w.finita = null; ferma(p); return true;
}
export function risali(w, R) { const p = guidato(w); if (p?.int) Int.esci(w, p); if (p?.guida) scendiDa(w, R, p, 1); w.giu = 0; if (p) { p.monta = 0; ferma(p); p.att = 4; } }
const ferma = (p) => { p.f = null; p.via = null; p.att = 0; p.con = 0; p.dentro = p.int ? 1 : 0; p.st = 'fermo'; };
// chiamata da muore(): i compagni di strada bussano al villaggio più vicino, e chi guarda può continuare con un figlio
export function caduto(w, p, causa) {
  w.giu = 0; const mz = mezzoDi(w, p); if (mz) { mz.chi = 0; mz.fuori = 1; } p.int = null; p.dentro = 0; p.guida = null; p.nave = 0; w.finita = { bio: (p.bio || []).slice(-40), na: p.nato, fama: Math.round(p.fama), id: p.id, nome: p.nome, s: p.s, t: w.t, e: Math.floor(eta(w, p)), causa }; if (p.v !== SOLO) return; const o = vivi(w).sort((a, b) => dist(a.x, a.y, p.x, p.y) - dist(b.x, b.y, p.x, p.y))[0]; if (!o) return;
  for (const q of abitanti(w, { id: SOLO })) if (q !== p && !q.morto && w._.zona[idx(q.x | 0, q.y | 0)] === w._.zona[idx(o.x, o.y)]) passa(w, q, o);
}
export function passa(w, q, v) { q.v = v.id; q.casa = 0; ferma(q); if (q.id !== w.giu) { q.f = { k: 'migra' }; q.att = 3; } w._.sporcoGente = true; }

// ---- lo zaino ----
export const peso = (p) => Object.values(p.sacco || {}).reduce((s, n) => s + n, 0);
// lo zaino, più la stiva del carro o della nave quando ci si sta vicino
export const posto = (w, p) => { const q = mezzoDi(w, p) || (w.carri || []).find((c) => c.mio === p.id && dist(c.x, c.y, p.x, p.y) < 7); return Math.round(30 * mod(w._.vil.get(p.v) || { mod: {} }, 'carico')) + (p.gr || 0) * 5 + (q?.sti || 0); };
export function metti(w, p, r, n) { const q = Math.min(n, posto(w, p) - peso(p)); if (q <= 0) return 0; p.sacco[r] = (p.sacco[r] || 0) + q; return q; }
export function leva(p, r, n) { const q = Math.min(n, p.sacco?.[r] || 0); if (q) { p.sacco[r] -= q; if (p.sacco[r] < 0.05) delete p.sacco[r]; } return q; }
const cibi = (R, m) => R.elRisorse.filter((r) => r.tipo === 'cibo' && (m?.[r.id] || 0) >= 1).sort((a, b) => b.cibo - a.cibo);

// ---- un passo di chi è guidato ----
// Il motore ogni tanto prova a dargli un compito (portare un corpo, fare la guardia, scappare): chi è guidato tira dritto con quello che stava facendo.
export function tickGiocatore(w, R, p) { const c = w._.cosa; if (p.f && !p.f.io) { if (c?.p === p && c.f) { p.f = c.f; p.via = c.via; p.vi = c.vi; p.att = c.att; p.st = c.st; } else ferma(p); } vive(w, R, p); if (p.f?.io) w._.cosa = { p, f: p.f, via: p.via, vi: p.vi, att: p.att, st: p.st }; else w._.cosa = null; }
function vive(w, R, p) {
  let v = w._.vil.get(p.v); if (!v) { v = creaSolo(w, R, p.x, p.y); p.v = SOLO; w._.sporcoGente = true; }
  if (w.t % 64 === 0) Gr.trovaPosto(w, p); if (p.senza && p.fi) p.fi = ''; { const h = w._.eraHp; if (h?.id === p.id && h.hp - p.hp > 45) p.hp = h.hp - 45; } if (p.guida && !mezzoDi(w, p)) { const m = p.guida.t === 'nave'; scendiDa(w, null, p, 1); ferma(p); if (m) { p.hp = Math.max(5, p.hp - 15); dico(w, 'La nave va a fondo. Arrivi a riva a nuoto.', 'mare'); } } else if (!p.guida && p.nave) p.nave = 0; if (p.monta && (p.barca || !w.compagni?.some((c) => c.id === p.monta))) p.monta = 0; if (p.immortale) { p.malato = 0; if (p.salvo > w.t) p.hp = Math.max(p.hp, 35); }
  if (p.med > 0 && p.hp < 30 && p.hp > 0) { p.med--; p.hp += 45; emo(w, p, 'u_cura', 60); dico(w, p.med ? `Prendi una medicina. Te ne ${p.med > 1 ? 'restano' : 'resta'} ${p.med}.` : 'Prendi l\'ultima medicina.', 'dono'); }
  if (p.st === 'dorme') ferma(p); /* chi gioca non dorme mai */ segnali(w, R, p, v);
  p.fame = Math.min(100, p.fame + (p.st === 'dorme' ? 0.012 : 0.022)); if (p.fame >= 100) { p.hp -= 0.05; p.male = 'fame'; } else if (p.malato > 0) { p.malato--; p.hp -= p.nera === 2 ? 0.12 : 0.03 / mod(v, 'cura'); p.male = 'malattia'; } else if (p.hp < 100) p.hp = Math.min(100, p.hp + (p.st === 'dorme' ? 0.2 : p.fame < 80 && w.t - (p.urto ?? -99) > 40 ? 0.22 : p.fame < 60 ? 0.05 : 0.02)); /* appena si è al sicuro si riprende fiato */ { const q = p.guida?.t === 'nave' && mezzoDi(w, p); if (q && q.hp < (q.max || 60) && w.t - (q.colpita ?? -99) > 80) q.hp += 0.06; }
  if (p.int) Int.tick(w, R, p); if (p.hp <= 0) return muore(w, R, p, p.male || 'eta');
  if (p.int) { if (!(w._.liscio !== undefined && w.t - w._.liscio < 3)) Int.avanza(w, R, p, 1, w._.mano?.corre ? CORSA : PASSO); if (p.att > 0 && --p.att === 0) compiuto(w, R, p, v); return; }
  const m = w._.mano, liscio = w._.liscio !== undefined && w.t - w._.liscio < 3; if (m && (m.dx || m.dy)) { if (p.f || p.st !== 'fermo') ferma(p); return liscio ? undefined : passo(w, R, p, v, m.dx, m.dy, m.corre ? CORSA : PASSO); }
  if (p.via) return liscio ? undefined : segue(w, R, p, v);
  if (p.att > 0) { if (--p.att === 0) compiuto(w, R, p, v); return; }
  if (p.st === 'combatte' || p.st === 'parla') { p.st = 'fermo'; p.con = 0; }
}
// Chi gioca si muove a ogni fotogramma, non a ogni passo del mondo: dt è la frazione di passo trascorsa. Senza finestra (nelle prove) lo muove il tick.
const PASSO = 0.46, CORSA = 0.74, SCATTO = 1.5;
export function cammina(w, R, dt) {
  const p = guidato(w), v = p && w._.vil.get(p.v); if (!v || (p.f && !p.f.io)) return; w._.liscio = w.t; dt = Math.min(1, dt); if (dt <= 0) return; if (p.int) return Int.avanza(w, R, p, dt, w._.mano?.corre ? CORSA : PASSO); const m = w._.mano; if (w._.balzo) { const b = w._.balzo; b.r -= dt; if (b.r <= 0) w._.balzo = null; const rit = w._.ritmo; w._.ritmo = SCATTO; const da = p.dir; passo(w, R, p, v, b.x, b.y, SCATTO, 9, Math.min(dt, 0.999)); w._.ritmo = rit; p.dir = Math.abs(b.x) > 0.1 ? p.dir : da; return; }
  if (m && (m.dx || m.dy)) { if (p.f || p.st !== 'fermo') ferma(p); if (m.dy < -0.6 && !p.guida && !p.barca && w.t - (w._.uscito ?? -99) > 8 && bloccato(w, p.x, p.y - 0.35)) { /* spingendo contro la porta si entra */ const e = w.edifici.find((e) => Math.abs(p.x - e.x - e.w / 2) < 0.85 && p.y - e.y - e.h < 1.2 && p.y > e.y + e.h - 0.6 && Int.sipuo(w, p, e) && Int.tipoDi(w, e) !== 'casa'); if (e) { w._.soglia = (w._.soglia || 0) + dt; if (w._.soglia > 1.4) { w._.soglia = 0; Int.entra(w, R, p, e); } return; } } w._.soglia = 0; passo(w, R, p, v, m.dx, m.dy, m.corre ? CORSA : PASSO, 9, dt); } else if (p.via) segue(w, R, p, v, dt); else { w._.ritmo = 0; return; }
  w._.cosa = p.f?.io ? { p, f: p.f, via: p.via, vi: p.vi, att: p.att, st: p.st } : null;
}
// lo scatto: un balzo breve nella direzione in cui si va; mentre dura non si viene colpiti
export function scatta(w, p, dir) { if (!p || p.guida || p.barca && !p.int || p.st === 'dorme' || w.t < (p.balza || 0)) return false; const k = dir || w._.verso || { x: p.dir || 1, y: 0 }, d = Math.hypot(k.x, k.y) || 1; p.balza = w.t + 11; p.schiva = w.t; if (p.f) ferma(p); p.via = null; if (p.int) p.int.vai = null; w._.balzo = { x: k.x / d, y: k.y / d, r: p.int ? 1.7 : 1.9 }; return true; }
const dico = (w, s, k) => (w._.voci ||= []).push({ s, k });
// il corpo avvisa prima: la fame che consuma, gli anni che pesano. A casa propria, finché c'è cibo, qualcuno te ne porta.
function segnali(w, R, p, v) {
  if (p.fame >= 100 && p.hp < 40 && v.id !== SOLO && !p.pena && dist(p.x, p.y, v.x, v.y) < 26) { const c = cibi(R, v.m)[0]; if (c && v.m[c.id] >= 3) { v.m[c.id] -= 3; p.fame = 45; dico(w, `Qualcuno di ${v.nome} ti vede barcollare e ti porta da mangiare.`, 'dono'); } }
  if (w.t % 240) return; if (p.fame >= 100 && p.hp < 70) dico(w, p.hp < 30 ? 'Se non mangi adesso, crolli.' : 'La fame ti sta consumando.', 'morte');
  if (p.immortale) return; const resta = p.lon * (v.id === SOLO ? 1 : mod(v, 'vita')) - eta(w, p), g = resta < 0 ? 3 : resta < 2.5 ? 2 : resta < 8 ? 1 : 0; if (g > (p.sente || 0)) { p.sente = g; dico(w, ['', 'I capelli si fanno bianchi, e le salite più lunghe.', 'Le mani tremano. Non resta molto tempo.', 'Ogni alba potrebbe essere l\'ultima.'][g], 'nascita'); }
}
// chi è immortale non muore, ma crolla: si risveglia al sicuro, con mezzo zaino e senza chi lo inseguiva
export function sviene(w, p) {
  if (p.salvo > w.t) { p.hp = 35; return; } // appena rialzato: non si crolla due volte di fila
  if (p.int) Int.esci(w, p); if (p.guida) scendiDa(w, null, p, 1); p.monta = 0; p.barca = 0; p.salpa = 0; for (const r in p.sacco || {}) { p.sacco[r] = Math.floor(p.sacco[r] / 2); if (!p.sacco[r]) delete p.sacco[r]; } p.hp = 40; p.malato = 0; p.male = ''; p.fame = Math.min(p.fame, 45); p.salvo = w.t + 320; delete p.ric; for (const o of w.gente) if (o.f?.k === 'giustizia') { o.f = null; o.via = null; o.att = 4; o.st = 'fermo'; }
  const e = !p.pena && p.casa && w._.ed.get(p.casa), v = p.pena ? w._.vil.get(p.pena.v) : p.v !== SOLO && w._.vil.get(p.v), q = terraLibera(w, ...(e?.fatto ? [e.x + e.w / 2, e.y + e.h + 0.4] : v ? [v.x + 1, v.y + 3] : [p.x, p.y])); if (q) [p.x, p.y] = q; ferma(p); p.att = 10; w._.cosa = null; w._.eraHp = null; w._.crollato = w.t;
  p.bio.push({ t: w.t, s: 'crolla, e si rialza' }); dico(w, `${gen(p, 'Sei crollato', 'Sei crollata')}. ${e?.fatto ? 'Ti risvegli a casa' : v ? `Ti risvegli a ${v.nome}` : 'Ti risvegli per terra'}, con mezzo zaino.`, 'morte');
}
const muri = (w, R, p, v) => { const q = p.guida && mezzoDi(w, p); return q ? muriMezzo(w, R, q) : p.monta ? w._.bl : barcaDi(v) && (p.barca || p.salpa || w.terra[idx(p.x | 0, p.y | 0)] <= T.ACQUA) ? w._.blm : w._.bl; }; // in acqua ci si va solo se si vuole
function passo(w, R, p, v, dx, dy, base, max = 9, dt = 1) {
  const d = Math.hypot(dx, dy) || 1, i = idx(p.x | 0, p.y | 0), mare = w.terra[i] <= T.ACQUA, q_ = p.guida && mezzoDi(w, p), bl = muri(w, R, p, v); if (bl[i]) { const q = libera(bl, p.x, p.y); if (q) [p.x, p.y] = q; return false; } // qualcosa gli è cresciuto addosso
  let s = base * mod(v, 'passo') * (p.malato > 0 ? 0.7 : 1) * Math.min(1, d); if (mare) s = 0.22 * (barcaDi(v)?.[3] ?? 0.5) + 0.05; else if (w.strade?.[i]) s *= 1.3; else if (w.usura[i] > 14) s *= 1.15; if (q_) s = velocitaMezzo(w, R, q_) * Math.min(1, d); else if (p.monta) s *= 1.9; else if (!mare && peso(p) > posto(w, p) + 1) s *= 0.6; if (dt < 1) s = (w._.ritmo || s * (q_ ? 0.15 : 0.55)) + (s - (w._.ritmo || s * (q_ ? 0.15 : 0.55))) * Math.min(1, dt * (q_ ? 0.13 : 0.8)); w._.ritmo = s; s = Math.min(s * dt, max); // la velocità cambia dolcemente fra strada e prato
  const X = p.x + dx / d * s, Y = p.y + dy / d * s, ok = (x, y) => x > 1 && y > 1 && x < L - 1 && y < L - 1 && !bl[idx(x | 0, y | 0)]; w._.verso = { x: dx / d, y: dy / d }; if (Math.abs(dx) > 0.1 && !(w.t - p.tiro < 8 && inMano(p))) p.dir = dx < 0 ? -1 : 1; const x0 = p.x, y0 = p.y;
  if (ok(X, Y)) { p.x = X; p.y = Y; } else if (Math.abs(dx) > 0.1 && ok(X, p.y)) p.x = X; else if (Math.abs(dy) > 0.1 && ok(p.x, Y)) p.y = Y;
  else { // contro un muro si scivola verso il varco più vicino, se c'è
    const oriz = Math.abs(dx) > Math.abs(dy), q = oriz ? p.y : p.x, dritto = Math.min(Math.abs(dx), Math.abs(dy)) < 0.45 * Math.max(Math.abs(dx), Math.abs(dy)), cella = Math.floor(q), A = oriz ? p.x + Math.sign(dx) * 0.8 : p.y + Math.sign(dy) * 0.8; let verso = 0, md = 9;
    for (const k of [1, -1]) for (let n = 1; n <= (dritto ? 3 : 1); n++) { const c = cella + k * n + 0.5; if (!(oriz ? ok(p.x, c) : ok(c, p.y))) break; if (oriz ? ok(A, c) : ok(c, A)) { if (Math.abs(c - q) < md) { md = Math.abs(c - q); verso = k; } break; } }
    if (!verso) return false; const z = q + verso * s * 0.85; if (!(oriz ? ok(p.x, z) : ok(z, p.y))) return false; if (oriz) p.y = z; else p.x = z; }
  if (q_) { q_.x = p.x; q_.y = p.y; q_.dir = p.dir; if (p.guida.t === 'aria' && Math.abs(dx) > 0.1) q_.dir = dx < 0 ? -1 : 1; q_.vx = (p.x - x0) / s; q_.vy = (p.y - y0) / s; q_.corre = w.t; return p.x !== x0 || p.y !== y0; }
  const j = idx(p.x | 0, p.y | 0), ora_ = w.terra[j] <= T.ACQUA; if (ora_ !== !!p.barca) { if (ora_) imbarca(w, p, v); else sbarca(w, p); } if (!ora_ && mare) p.salpa = 0; if (p.barca) { const b = w._.ba.get(p.barca); if (b) { b.x = p.x; b.y = p.y; b.dir = p.dir; } } if (j !== i && !ora_) w.usura[j] = Math.min(60, w.usura[j] + 0.5); return p.x !== x0 || p.y !== y0;
}
// si va dove si è toccato, e una volta arrivati si fa quello che c'era da fare
function segue(w, R, p, v, dt = 1) {
  const f = p.f; if (f?.g) { const q = bersaglio(w, f.g); if (!q) return ferma(p); if (vicinoA(w, p, f.g) < (f.g.c === 'gente' ? 1.1 : f.r)) { const g = f.g; ferma(p); return void arriva(w, R, p, g); } if ((w.t & 7) === 0 && w._.rifa !== w.t && dist(q.x, q.y, f.x, f.y) > 1.2) { w._.rifa = w.t; return void manda(w, R, p, f.g); } }
  for (let n = 0, resto = dt; n < 6 && resto > 0.005 && p.via; n++) { // quello che avanza a una svolta si usa sul tratto dopo
    const dx = p.via[p.vi] - p.x, dy = p.via[p.vi + 1] - p.y, d = Math.hypot(dx, dy);
    if (d > 0.03) { const x = p.x, y = p.y; if (!passo(w, R, p, v, dx / d, dy / d, PASSO, d, resto)) { if (f && (f.no += resto) > 5) ferma(p); return; } const fatti = Math.hypot(p.x - x, p.y - y); if (Math.hypot(p.via[p.vi] - p.x, p.via[p.vi + 1] - p.y) > 0.03) { if (f && fatti < 0.002) f.no += resto; return; } resto -= d / (w._.ritmo || 1); }
    p.vi += 2; if (p.vi >= p.via.length) { const g = f?.g; ferma(p); if (g) arriva(w, R, p, g); }
  }
}
// certe cose si decidono in una finestra: il motore segnala, l'interfaccia apre
const APRE = new Set(['ascolta', 'mercato', 'governa', 'ripaga', 'posa', 'dona']);
const arriva = (w, R, p, a) => { if (!APRE.has(a.id)) return fa(w, R, p, a); w._.apri = a; return true; };
// si tira dritto dove non c'è niente in mezzo, invece di seguire i quadretti
function dritta(bl, x0, y0, x1, y1) { const d = Math.hypot(x1 - x0, y1 - y0), n = Math.ceil(d / 0.2), nx = -(y1 - y0) / (d || 1) * 0.22, ny = (x1 - x0) / (d || 1) * 0.22; for (let k = 1; k <= n; k++) { const x = x0 + (x1 - x0) * k / n, y = y0 + (y1 - y0) * k / n; if (bl[idx(x | 0, y | 0)] || bl[idx((x + nx) | 0, (y + ny) | 0)] || bl[idx((x - nx) | 0, (y - ny) | 0)]) return false; } return true; }
function taglia(bl, x, y, via) { const out = []; for (let i = 0; i < via.length;) { let j = i; for (let k = i + 2; k < via.length && k < i + 60; k += 2) { if (!dritta(bl, x, y, via[k], via[k + 1])) break; j = k; } x = via[j]; y = via[j + 1]; out.push(x, y); i = j + 2; } return out; }
export function manda(w, R, p, o) { // { x, y } oppure un'azione con il suo bersaglio
  if (p.int) { if (o.id) return fa(w, R, p, o); return false; }
  const q = o.id ? bersaglio(w, o) : o; if (!q) return false; const r = o.id ? portata(w, p, o) : 0; if (o.id && vicinoA(w, p, o) <= r) return arriva(w, R, p, o); ferma(p); const v = w._.vil.get(p.v); if (!o.id && !p.guida && !p.monta && dentro(q.x | 0, q.y | 0) && w.terra[idx(q.x | 0, q.y | 0)] <= T.ACQUA && barcaDi(v)) p.salpa = 1; if (o.id === 'abborda' && !p.guida && !p.monta && barcaDi(v)) p.salpa = 1; const bl = muri(w, R, p, v); let c = [q.x, q.y]; if (!dentro(c[0] | 0, c[1] | 0)) return false; if (bl[idx(c[0] | 0, c[1] | 0)]) c = libera(bl, ...c); const via = c && percorso(bl, p.x, p.y, ...c); if (!via) { p.salpa = 0; return false; }
  p.via = taglia(bl, p.x, p.y, via); p.vi = 0; p.f = { io: 1, k: 'esci', no: 0, x: q.x, y: q.y, ...(o.id ? { g: { id: o.id, c: o.c, b: o.b }, r } : {}) }; return true;
}

// ---- che cosa si può fare qui ----
const trova = (w, a) => ({ pirata: () => w.pirati?.find((q) => q.id === a.b), nodo: () => w._.nodo.get(a.b), bestia: () => w._.be.get(a.b), amico: () => w.compagni?.find((c) => c.id === a.b), mezzo: () => w.carri?.find((q) => q.id === a.b) || w.mezzi.find((q) => q.id === a.b), gente: () => w._.id.get(a.b), casa: () => w._.ed.get(a.b) || (a.b === Gr.GROTTA ? Gr.luogo(w) : null), int: () => w._.ed.get(a.b) || (a.b === Gr.GROTTA ? Gr.luogo(w) : null), teso: () => Gr.cosa(w, a.b), dentro: () => w._.id.get(a.b), strano: () => (w.strani || []).find((s) => s.id === a.b), fuoco: () => w.fuochi.find((f) => f.x + f.y * L === a.b), cartello: () => w._.cart?.find((c) => c.id === a.b) })[a.c]?.();
function bersaglio(w, a) { // dove bisogna mettersi per agire
  const o = trova(w, a); if (!o || o.morto || o.morta || o.hp <= 0) return null; if (a.c === 'nodo') return o.sx !== undefined ? { x: o.sx + 0.5, y: o.sy + 0.5 } : { x: o.x + 0.5, y: o.y + 0.7 }; if (a.c === 'casa') return { x: o.x + o.w / 2, y: o.y + o.h + 0.4 }; if (a.c === 'fuoco') return { x: o.x + 0.5, y: o.y + 0.5 }; return { x: o.x, y: o.y };
}
const tiroDi = (w, p) => { const v = w._.vil.get(p.v), a = armaDi(v); return a ? Math.min(6, a.r) : v?.sa.lancia ? 2.4 : 1.7; };
const portata = (w, p, a) => (a.id === 'caccia' || a.id === 'colpisci' ? tiroDi(w, p) : a.c === 'casa' ? (p.guida ? 3 : 1.1) : a.c === 'nodo' ? 1.25 : a.c === 'mezzo' || a.c === 'pirata' ? 3.6 : a.id === 'offri' ? 3 : p.guida ? 3.4 : 1.7);
const vicinoA = (w, p, a) => { if (a.c === 'int' || a.c === 'dentro' || p.int) return 0; const q = bersaglio(w, a); if (!q) return 1e9; if (a.c === 'casa') { const e = trova(w, a); return Math.hypot(Math.max(e.x - p.x, 0, p.x - e.x - e.w), Math.max(e.y - p.y, 0, p.y - e.y - e.h)); } return dist(q.x, q.y, p.x, p.y); };
const VERBO = { taglia: 'Taglia', raccogli: 'Raccogli', scava: 'Scava', pesca: 'Pesca' }, ICO = { taglia: 'i_ascia', raccogli: 'u_cesto', scava: 'i_pietra', pesca: 'i_pesce' };
const ostile = (s) => s.hp > 0 && s.k !== 'uovo' && !STRANI[s.k]?.etereo;
const adulto = (w, p) => eta(w, p) >= 18;

// le azioni possibili con una cosa precisa, dalla più naturale in giù
export function azioniSu(w, R, p, c, o) {
  const v = w._.vil.get(p.v), A = (id, nome, ic, x) => ({ id, nome, ic, c, b: c === 'fuoco' ? o.x + o.y * L : o.id ?? o.i, ...x }), out = [];
  if (c === 'nodo') { const d = R.nodi[o.k]; if (d && !d.decoro && !o.cep && o.a >= 1 && d.da && sa(v, d.serve)) out.push(A('nodo', VERBO[d.attivita] || 'Raccogli', ICO[d.attivita] || 'u_cesto', { b: o.i, su: d.nome })); }
  if (c === 'bestia') { const d = R.specie[o.k]; if (d && domabile(w, p, o) && esca(p, o.k)) out.push(A('offri', 'Offri da mangiare', 'u3_23', { su: d.nome })); if (d && !o.v && !o.morta) out.push(A('caccia', 'Caccia', 'o_lancia', { su: d.nome })); }
  if (c === 'strano' && ostile(o)) out.push(A('colpisci', 'Combatti', 'o_spada', { su: STRANI[o.k]?.nome || '' }));
  if (c === 'amico' && o.di === p.id && o.k === 'cavallo' && !p.monta) out.push(A('monta', 'Monta', 'u3_18', { su: o.nome }));
  if (c === 'mezzo' && assaltabile(w, p, o)) out.push(A('assalta', 'Assalta il carro', 'gz_12', { su: R.mezzi[o.k].nome, male: 1 })); if (c === 'cartello' && !o.via) out.push(A('strappa', 'Strappa il cartello', 'gz_17', { su: w._.vil.get(o.id)?.nome }));
  if (c === 'mezzo' && guidabile(w, R, p, o)) out.push(A('sali', { acqua: 'Prendi il timone', aria: 'Vola' }[R.mezzi[o.k].via] || 'Guida', { acqua: 'vo_19', aria: o.k === 'mongolfiera' ? 'vo_2' : 'vo_3' }[R.mezzi[o.k].via] || 'u3_20', { su: R.mezzi[o.k].nome }));
  if (c === 'pirata' && o.mio === p.id && !o.chi) out.push(A('sali', 'Prendi il timone', 'vo_19', { su: o.nome }));
  if ((c === 'mezzo' || c === 'pirata') && abbordabile(w, R, p, o)) out.push(tipo(R, o).via === 'aria' ? A('abborda', 'Ruba', o.k === 'mongolfiera' ? 'vo_2' : 'vo_3', { su: tipo(R, o).nome, male: 1 }) : A('abborda', 'Assalta', 'vo_1', { su: o.nome || tipo(R, o).nome, ...(c === 'mezzo' ? { male: 1 } : {}) }));
  if (c === 'gente' && cercato(w, p, o.v)) { if (!o.morto && !o.dentro && !o.nave && eta(w, o) >= 16) { if (colpa(p, o.v) && !p.pena) out.push(A('arrenditi', 'Arrenditi', 'gz_11', { su: o.nome })); out.push(A('colpisci', 'Colpisci', 'o_clava', { su: o.nome, male: 1 })); } return out; }
  if (c === 'fuoco') out.push(A('spegni', 'Spegni', 'u_pioggia', { su: 'Fuoco' }));
  if (c === 'gente' && o !== p && !o.morto && !o.dentro && !o.nave) {
    const l = o.leg?.[p.id] || 0, su = o.nome, ad = adulto(w, o) && adulto(w, p), pr = promessa(w, p, o); if (o.perso) return o.trovato ? out : [A('trova', 'Riporta a casa', 'u3_14', { su })]; if (pr && ho(R, p, pr) >= pr.n) out.push(A('consegna', 'Consegna', 'u_dono', { su })); if (debito(w, p, o)) out.push(A('ripaga', 'Chiedi perdono', 'gz_14', { su })); if (offerta(w, o)) out.push(A('ascolta', 'Ascolta', 'u3_12', { su })); if (o.malato > 0 || o.hp < 45) out.push(A('cura', 'Cura', 'u_cura', { su })); out.push(A('parla', 'Parla', 'u_gente', { su })); if (peso(p) >= 1) out.push(A('dona', 'Regala', 'u_dono', { su }));
    if (ad && !p.pa && !o.pa && p.s !== o.s && l >= 40 && !parenti(p, o)) out.push(A('sposa', 'Chiedi di sposarti', 'u2_famiglia', { su })); if (o.v !== p.v && o.v !== SOLO && l >= 20) out.push(A('entra', `Entra a ${w._.vil.get(o.v)?.nome}`, 'capanna', { su }));
    if (p.v === SOLO && o.v !== SOLO && ad && l >= 30 && w._.vil.get(o.v)?.capo !== o.id && !(o.pa && o.pa !== p.id)) out.push(A('segui', 'Chiedi di seguirti', 'u2_orma', { su })); if (eta(w, o) >= 16 && o.pa !== p.id && o.v !== SOLO) out.push(A('colpisci', 'Colpisci', 'o_clava', { su, male: 1 })); if (rapinabile(w, p, o)) out.push(A('rapina', 'Rapina', 'gz_6', { su, male: 1 }));
  }
  if (c === 'casa' && Int.sipuo(w, p, o)) out.push(A('dentro', 'Entra', 'vo_8', { su: nomeSt(w, R, o) }));
  if (c === 'casa') { const d = R.edifici[o.k], mia = o.v === p.v, su = d.nome, cu = o.fatto && (d.centro || o.k === 'braciere'); if (inPena(p, o.v)) { if (!o.fatto) out.push(A('costruisci', 'Costruisci', 'u_lavoro', { su })); else if (cu || d.deposito) { if (peso(p) >= 1) out.push(A('versa', 'Lascia quello che hai', 'u2_materiali', { su: w._.vil.get(o.v).nome })); out.push(A('lavora', 'Lavora per loro', 'gz_15', { su: w._.vil.get(o.v).nome })); } if (!mia) return out; } else if (cu && colpa(p, o.v) && !p.guida) { out.push(A('consegnati', 'Consegnati', 'gz_11', { su: w._.vil.get(o.v).nome })); if (cercato(w, p, o.v)) return out; } if (!mia) { if (o.fatto && (d.centro || o.k === 'braciere' || d.deposito || /mercat|bottega/.test(o.k)) && apre(w, p, w._.vil.get(o.v))) out.push(A('mercato', 'Compra e vendi', 'u3_17', { su: w._.vil.get(o.v).nome })); return out; } if (mia && !o.fatto) out.push(A('costruisci', 'Costruisci', 'u_lavoro', { su })); if (mia && o.fatto) {
    const cuore = d.centro || o.k === 'braciere'; if (v.idea && (cuore || o.k === 'officina' || o.k === 'universita')) out.push(A('prova', 'Prova l\'idea', 'u_idea', { su })); if (ricetta(w, R, v, o)) out.push(A('ricetta', 'Lavora qui', 'u_lavoro', { su }));
    if (cuore || d.deposito || (d.letti && p.v === SOLO)) { if (peso(p) >= 1) out.push(A('posa', 'Metti in dispensa', 'u2_materiali', { su })); if (cibi(R, v.m).length && peso(p) < posto(w, p)) out.push(A('prendi', 'Prendi da mangiare', 'u2_cibo', { su })); }
    if (cuore && p.v !== SOLO && v.gov) out.push(v.capo === p.id ? A('governa', 'Governa', 'stendardo', { su }) : A('guida', 'Fatti ascoltare', 'stendardo', { su: voci(w, p, v) })); } }
  return out;
}
// quanto si è ascoltati, contro chi comanda adesso
export const voci = (w, p, v) => { const c = w._.id.get(v.capo), io = Math.floor(ascolto(w, p)); return c && !c.morto && c.v === v.id ? `${io} contro ${Math.ceil(ascolto(w, c))}` : `${io}`; };
function acqua(w, p) { let m = null, md = 2.4; for (let y = (p.y | 0) - 2; y <= p.y + 2; y++) for (let x = (p.x | 0) - 2; x <= p.x + 2; x++) { if (!dentro(x, y)) continue; const i = idx(x, y), d = dist(x + 0.5, y + 0.5, p.x, p.y); if (w.terra[i] <= T.ACQUA && !w._.blm[i] && d < md) { md = d; m = [x + 0.5, y + 0.5]; } } return m; }
// quello che c'è a portata di mano: prima la cosa più vicina, poi il resto
export function azioni(w, R, p) {
  if (p.int) return Int.azioni(w, R, p);
  const l = [], vic = (c, o, r, meno = 0) => { const a = { c, b: c === 'fuoco' ? o.x + o.y * L : c === 'nodo' ? o.i : o.id }, tengo = w._.tieni?.[c] === a.b, d = vicinoA(w, p, a); if (d <= r + (tengo ? 0.25 : 0)) l.push([d - meno - (tengo ? 0.7 : 0), c, o]); }, qui = (o, r) => Math.abs(o.x - p.x) < r && Math.abs(o.y - p.y) < r, T_ = tiroDi(w, p);
  if (p.guida) { const nave = p.guida.t === 'nave', aria = inVolo(w, p), out = []; if (aria) { out.push({ id: 'smonta', nome: 'Atterra', ic: 'vo_4' }); if (p.fame > 12 && cibi(R, p.sacco).length) out.push({ id: 'mangia', nome: 'Mangia', ic: 'i_carne' }); return out; } if (nave) { for (const o of w.mezzi) if (qui(o, 3.6)) vic('mezzo', o, 3.6); for (const o of w.pirati || []) if (qui(o, 3.6)) vic('pirata', o, 3.6); } for (const o of w.edifici) if (o.fatto && qui(o, 9)) vic('casa', o, 3); for (const o of w.gente) if (o !== p && qui(o, 3.4)) vic('gente', o, 3.2); l.sort((a, b) => a[0] - b[0]); for (const [, c, o] of l) for (const a of azioniSu(w, R, p, c, o)) if (['mercato', 'posa', 'prendi', 'ascolta', 'consegna', 'trova', 'parla', 'abborda'].includes(a.id) && !out.some((b) => b.id === a.id)) out.push(a);
    if (!nave || riva(w, p)) out.unshift({ id: 'smonta', nome: nave ? 'Sbarca' : 'Scendi', ic: 'u2_orma' }); if (nave && haCannoni(w, R, mezzoDi(w, p))) out.unshift({ id: 'bordata', nome: 'Cannoni', ic: 'vo_0' }); if (p.fame > 12 && cibi(R, p.sacco).length) out.push({ id: 'mangia', nome: 'Mangia', ic: 'i_carne' }); return out; }
  for (const o of w.carri || []) if (qui(o, 2.4)) vic('mezzo', o, 2.4); for (const o of w.mezzi) if (qui(o, 3.6)) vic('mezzo', o, 3.6); for (const o of w.pirati || []) if (qui(o, 3.6)) vic('pirata', o, 3.6); for (const o of w.compagni || []) if (o.di === p.id && !o.giu && qui(o, 4)) vic('amico', o, 4);
  for (let y = (p.y | 0) - 3; y <= p.y + 3; y++) for (let x = (p.x | 0) - 3; x <= p.x + 3; x++) if (dentro(x, y)) { const n = w._.nodoA.get(idx(x, y)); if (n) vic('nodo', n, 1.45); }
  for (const o of w.bestie) if (!o.v && !o.morta && qui(o, T_)) vic('bestia', o, T_); for (const o of w.gente) if (o !== p && qui(o, 2.6)) { const cerca = debito(w, p, o) || offerta(w, o) || promessa(w, p, o) || o.perso && !o.trovato || p.imp?.some((i) => i.q === o.id); vic('gente', o, cerca ? 2.5 : 1.7, cerca ? 3 : 0); } for (const o of w.strani || []) if (qui(o, T_)) vic('strano', o, T_); for (const o of w.fuochi) if (qui(o, 3)) vic('fuoco', o, 2.2); for (const o of w.edifici) if (qui(o, 9)) vic('casa', o, 1.2);
  if (p.colpe) { w._.cart = Object.keys(p.colpe).map((k) => cartello(w, R, +k)).filter(Boolean).map((c) => ({ ...c, via: p.colpe[c.id].str > w.t })); for (const c of w._.cart) if (qui(c, 2)) vic('cartello', c, 1.4); }
  const PRIMA = { strano: -9, pirata: -5, fuoco: -6, bestia: 0.6, nodo: 0, gente: 0.1, casa: 0.2, mezzo: 0.9, amico: 1.5, cartello: 0.5 }, visti = new Set(), out = [], poi = [], tieni = {}; l.sort((a, b) => a[0] + PRIMA[a[1]] - b[0] - PRIMA[b[1]]);
  for (const [, c, o] of l) {
    if (visti.has(c)) { if (c === 'casa') for (const a of azioniSu(w, R, p, c, o)) if (![...out, ...poi].some((b) => b.c === 'casa' && b.id === a.id)) poi.push(a); continue; } // due edifici attaccati: valgono tutti e due
    const q = azioniSu(w, R, p, c, o); if (!q.length) continue; visti.add(c); (tieni[c] = q[0].b); out.push(q[0]); poi.push(...q.slice(1)); }
   out.push(...poi); w._.tieni = tieni; { const i = out.findIndex((a) => a.id === 'dentro'), e = i > 0 && w._.ed.get(out[i].b); if (e && Math.abs(p.x - e.x - e.w / 2) < 1.5 && p.y - e.y - e.h < 1.6) out.unshift(...out.splice(i, 1)); } if (!p.barca && !p.monta && barcaDi(w._.vil.get(p.v) || { sa: {} })) { const a = acqua(w, p); if (a) out.push({ id: 'salpa', nome: 'Vai in barca', ic: 'u3_21' }); } if (p.monta) out.push({ id: 'giu', nome: 'Scendi da cavallo', ic: 'u3_18' });
  if (!p.barca && !p.monta) out.unshift(...Gr.vicine(w, p)); if (puoLasciare(w, R, p)) out.unshift({ id: 'sfama', nome: 'Lascia il cibo', ic: 'u2_cibo', su: 'Per tutti' }); if (p.fame > 12 && cibi(R, p.sacco).length) out.push({ id: 'mangia', nome: 'Mangia', ic: 'i_carne' }); return out;
}
const ricetta = (w, R, v, e) => R.elRicette.find((r) => r.edificio === e.k && Object.keys(r.fa).length && sa(v, r.serve) && (!r.stagioni || r.stagioni.includes(stagione(w))) && Object.entries(r.usa).every(([u, n]) => (v.m[u] || 0) >= n));
const girati = (p, x) => { if (Math.abs(x - p.x) > 0.1) p.dir = x < p.x ? -1 : 1; };
const pronto = (p, v, a, base) => Math.max(5, Math.round(base * 0.5 * (1.5 - abilita(p, a) * 0.9) / Math.sqrt(mod(v, 'velocita.' + a))));

// Comincia un'azione. Risponde true, oppure una parola che ui/giu.js sa spiegare.
export function fa(w, R, p, a) {
  const v = w._.vil.get(p.v), o = a.c && trova(w, a); if (a.c && (!o || vicinoA(w, p, a) > portata(w, p, a) + 0.6)) return a.c && o ? manda(w, R, p, a) : false; if (p.f?.io && p.f.id === a.id && p.f.b === a.b && p.att > 0) return true;
  const via = (k, st, att, x) => { ferma(p); p.f = { io: 1, k, id: a.id, c: a.c, b: a.b, ...x }; p.st = st; p.att = Math.max(1, att); return true; };
  if (a.c === 'int') return Int.comincia(w, R, p, a, via);
  if (a.c === 'gente' && a.id !== 'colpisci' && Math.abs(o.x - p.x) < 0.7 && Math.abs(o.y - p.y) < 0.35) for (const k of p.x < o.x ? [-0.8, 0.8] : [0.8, -0.8]) if (!bloccato(w, o.x + k, p.y)) { p.x = o.x + k; break; } // ci si parla di fronte, non uno sopra l'altro
  if (p.monta && ['nodo', 'costruisci', 'ricetta', 'dorme', 'cura', 'prova', 'sposa'].includes(a.id)) p.monta = 0; // certe cose si fanno a piedi
  switch (a.id) {
    case 'sfama': return lasciaCibo(w, R, p) && via('esci', 'cura', 10);
    case 'prendi_tes': case 'scava_tes': return via('esci', 'lavora', a.id === 'scava_tes' ? 24 : 14); case 'dentro': return Int.entra(w, R, p, o);
    case 'ripaga': girati(p, o.x); { const q = ripaga(w, R, p, o); return q === true ? via('esci', 'cura', 14) : q; }
    case 'arrenditi': return consegnati(w, R, p, o.v);
    case 'consegnati': return consegnati(w, R, p, o.v);
    case 'strappa': strappa(w, p, o.id); return via('esci', 'cura', 8);
    case 'rapina': girati(p, o.x); { const q = rapina(w, R, p, o); if (q) via('esci', 'combatte', 8); return q; }
    case 'assalta': girati(p, o.x); { const q = assalta(w, R, p, o); if (q) via('esci', 'combatte', 12); return q; }
    case 'lavora': if (!inPena(p, o.v)) return false; girati(p, o.x + o.w / 2); return via('pena', 'lavora', 60, { a: 'costruisci' });
    case 'versa': { const c = w._.vil.get(o.v); if (!c) return false; let n = 0; for (const r of Object.keys(p.sacco)) { const q = p.sacco[r]; n += q; deposita(w, R, c, r, q); delete p.sacco[r]; } sconta(w, p, o.v, n / 5); return via('esci', 'cura', 6) && 'posato'; }
    case 'offri': { girati(p, o.x); const q = offri(w, R, p, o); if (q === 'esca') return q; via('esci', 'cura', 16); return q; }
    case 'abborda': if (!abbordabile(w, R, p, o)) return false; girati(p, o.x); o.freno = w.t + 60; return via('abborda', 'combatte', 11);
    case 'monta': p.monta = o.id; p.x = o.x; p.y = o.y; ferma(p); return true;
    case 'salpa': { const q = acqua(w, p); if (!q) return false; p.salpa = 1; return manda(w, R, p, { x: q[0], y: q[1] }); }
    case 'giu': p.monta = 0; ferma(p); return true;
    case 'sali': if (!guidabile(w, R, p, o)) return false; ferma(p); o.sti = stiva(R, o); return sali(w, R, p, o);
    case 'smonta': ferma(p); return scendiDa(w, R, p);
    case 'trova': o.trovato = 1; o.att = 0; o.via = null; lega(o, p, 30); emo(w, o, 'u_sole', 70); return true;
    case 'consegna': { const q = promessa(w, p, o); return q ? consegna(w, R, p, q) && via('esci', 'cura', 8) : false; }
    case 'nodo': { const d = R.nodi[o.k]; if (o.cep || o.a < 1) return false; if (peso(p) >= posto(w, p) - 0.5) return 'pieno'; girati(p, o.x + 0.5); return via('nodo', 'lavora', pronto(p, v, d.attivita, d.lavoro), { n: o.i, nx: o.x, ny: o.y, a: d.attivita }); }
    case 'caccia': case 'colpisci': girati(p, o.x); return via('caccia', 'combatte', armaDi(v) ? 9 : 6);
    case 'spegni': girati(p, o.x + 0.5); return via('esci', 'cura', 8);
    case 'parla': girati(p, o.x); parlato(w, R, p, o); via('parla', 'parla', 26); p.con = o.id; if (o.f?.k !== 'guerra' && !(o.f?.k === 'fuggi')) { o.via = null; o.car = o.car || null; o.f = { k: 'parla' }; o.st = 'parla'; o.att = 30; o.con = p.id; o.dir = p.x < o.x ? -1 : 1; } return true;
    case 'dona': { const r = a.r && p.sacco[a.r] ? a.r : Object.keys(p.sacco).sort((x, y) => (R.risorse[y]?.cibo || 0) - (R.risorse[x]?.cibo || 0) || p.sacco[y] - p.sacco[x])[0], n = leva(p, r, 3); if (!n) return false; const c = w._.vil.get(o.v); if (c) c.m[r] = (c.m[r] || 0) + n; if (R.risorse[r]?.cibo) o.fame = Math.max(0, o.fame - 30); lega(o, p, 9 + n * 2 * (R.risorse[r]?.cibo || 1)); p.fama += 0.15; if (c && c.id !== p.v && p.v !== SOLO) amici(w, v, c, 1); emo(w, o, 'u_dono', 60); return via('esci', 'cura', 8); }
    case 'cura': { const k = 1 + abilita(p, 'cura') + (leva(p, 'erbe', 1) ? 1.5 : 0); o.malato = Math.max(0, o.malato - 200 * k); o.hp = Math.min(100, o.hp + 14 * k); lega(o, p, 14); emo(w, o, 'u_cura', 60); p.fama += 0.3; girati(p, o.x); pratica(w, R, p, 'cura'); via('cura', 'cura', 26); fatto(w, R, p, 'cura', o.id); return true; }
    case 'sposa': if (!adulto(w, o) || !adulto(w, p) || p.pa || o.pa || (o.leg?.[p.id] || 0) < 40) return false; if (o.v !== p.v) passa(w, o, v); sposa(w, p, o); return true;
    case 'entra': { const n = w._.vil.get(o.v), da = v; if (!n || !abitanti(w, n).length) return false; for (const q of da.id === SOLO ? [...abitanti(w, da)] : [p]) passa(w, q, n); if (p.pa && da.id !== SOLO) { const c = w._.id.get(p.pa); if (c) passa(w, c, n); } p.bio.push({ t: w.t, s: `entra a ${n.nome}` }); racconta(w, 'incontro', 1, `${p.nome} chiede un posto a ${n.nome}, e ${o.nome} sposta la legna per far${gen(p, 'lo', 'la')} sedere.`, p, p.id); return 'dentro'; }
    case 'segui': if (!prob(w, 0.35 + (o.leg?.[p.id] || 0) / 140)) { lega(o, p, -6); emo(w, o, 'u_occhio', 50); return 'no'; } passa(w, o, w.solo); ferma(o); o.bio.push({ t: w.t, s: `parte con ${p.nome}` }); emo(w, o, 'u_cura', 80); return 'viene';
    case 'costruisci': girati(p, o.x + o.w / 2); return via('costruisci', 'lavora', 12, { a: 'costruisci', b: o.id });
    case 'ricetta': { const r = ricetta(w, R, v, o); if (!r) return false; for (const u in r.usa) v.m[u] -= r.usa[u]; girati(p, o.x + o.w / 2); return via('ricetta', 'lavora', pronto(p, v, r.attivita, r.lavoro), { a: r.attivita, r: r.id }); }
    case 'prova': return v.idea ? via('prova', 'lavora', 36, { a: 'prova' }) : false;
    case 'posa': { let n = 0; for (const r of Object.keys(p.sacco)) { if (a.r ? r !== a.r : a.tutto && R.risorse[r]?.tipo === 'cibo') continue; const q = p.sacco[r]; n += q; deposita(w, R, v, r, q); delete p.sacco[r]; } if (v.id !== SOLO) p.fama += Math.min(1, n * 0.03); w._.lav.delete(v.id); return via('esci', 'cura', 6) && 'posato'; }
    case 'prendi': { const c = (a.r && cibi(R, v.m).find((c) => c.id === a.r)) || cibi(R, v.m)[0]; if (!c) return false; v.m[c.id] -= metti(w, p, c.id, Math.min(4, v.m[c.id])); return via('esci', 'cura', 6); }
    case 'mangia': return cibi(R, p.sacco).length ? via('mangia', 'mangia', 12) : false;
    case 'guida': { const c = w._.id.get(v.capo); if (!v.gov || eta(w, p) < 18) return false; if (c && c.v === v.id && !c.morto && ascolto(w, p) <= ascolto(w, c)) return 'poco'; if (c && c !== p) { c.bio.push({ t: w.t, s: `lascia il posto a ${p.nome}` }); lega(c, p, -20); } incorona(w, v, p, 'si alza accanto al fuoco, e tutti si voltano: adesso guida'); aggiornaMod(w, R, v); return 'capo'; }
  } return false;
}
const lega = (o, p, n) => { o.leg[p.id] = lim((o.leg[p.id] || 0) + n, -100, 100); p.leg[o.id] = o.leg[p.id]; };
const amici = (w, a, b, n) => { a.rel[b.id] = b.rel[a.id] = lim((a.rel[b.id] || 0) + n, -100, 100); };

function compiuto(w, R, p, v) {
  const f = p.f; if (!f) { p.st = 'fermo'; return; } const o = f.c && trova(w, f), a = { id: f.id, c: f.c, b: f.b };
  if (f.c === 'int') { ferma(p); return Int.finita(w, R, p, f); } if (f.c === 'teso') { ferma(p); return Gr.finitaFuori(w, R, p, f); }
  switch (f.id) {
    case 'nodo': { ferma(p); if (!o || o.cep || o.a < 0.5) return; const d = R.nodi[o.k]; let q = 0; for (const r in d.da) q += d.da[r]; o.a -= Math.min(q, o.a); v.visti[o.k] = 1; for (const r in d.da) metti(w, p, r, d.da[r] * mod(v, 'resa.' + d.attivita) * (0.75 + abilita(p, d.attivita) * 0.6)); if (o.a < 1) { if (d.dopo === 'ceppo') o.cep = w.t; else if (d.dopo === 'sparisce') { w.nodi = w.nodi.filter((n) => n !== o); w._.sporco = true; } } pratica(w, R, p, d.attivita); if (o.a >= 1 && !o.cep && peso(p) < posto(w, p) - 0.5) fa(w, R, p, a); return; }
    case 'caccia': case 'colpisci': { ferma(p); if (!o || o.morto || o.morta || !(o.hp > 0)) return; const d = dist(o.x, o.y, p.x, p.y), arma = armaDi(v), T_ = tiroDi(w, p); if (d > T_ + 0.8) { if (d < 14) manda(w, R, p, a); return; } p.st = 'combatte'; colpo(w, R, p, v, f, o, arma, d); if (p.hp > 0 && !o.morto && !o.morta && o.hp > 0 && f.c !== 'gente') fa(w, R, p, a); else p.att = 4; return; }
    case 'lavora': { const c = o && w._.vil.get(o.v); if (!o || !inPena(p, o.v)) break; if (c) deposita(w, R, c, prob(w, 0.5) ? 'legno' : 'fibra', 1); pratica(w, R, p, 'costruisci', 0.4); sconta(w, p, o.v, 1); ferma(p); if (inPena(p, o.v) && p.fame < 90) fa(w, R, p, a); return; }
    case 'abborda': { ferma(p); if (!o || !abbordabile(w, R, p, o)) return; if (vicinoA(w, p, a) > 6) return void dico(w, 'Ti è sfuggita.'); const d = tipo(R, o), aria = d.via === 'aria', ormai = !!o.k && !o.via && !o.fuori; o.freno = w.t + 60; o.res = (o.res ?? (aria ? 1 : !o.k ? (o.g ? 6 : 4) : ormai ? 2 : d.scopo === 'guerra' ? 5 : 3)) - 1 - (inMano(p) ? 0.8 : 0) - abilita(p, 'combatti') - 0.5 * compagni(w, p, 9); pratica(w, R, p, 'combatti', 0.6);
      if (!aria && prob(w, ormai ? 0.4 : 0.75)) { ferisci(w, R, p, rf(w, 8, 20), 'guerra'); o.sparo = w.t; } if (o.res > 0) { if (p.hp > 0) fa(w, R, p, a); return; } return conquista(w, R, p, o); }
    case 'spegni': w.fuochi = w.fuochi.filter((q) => dist(q.x + 0.5, q.y + 0.5, p.x, p.y) > 2.6); p.fama += 0.15; break;
    case 'parla': if (o && !o.morto) { lega(o, p, 4 + p.soc * 5 + (o.soc || 0) * 4 - Math.abs(p.cor - o.cor) * 3); pratica(w, R, p, 'parla'); fatto(w, R, p, 'voce', o.id); const l = o.leg[p.id]; emo(w, o, l > 40 ? 'u_cura' : l < -20 ? 'u_fulmine' : 'u_sole', 50); if (p.v > 0 && o.v > 0 && o.v !== p.v) { const c = w._.vil.get(o.v); if (c) amici(w, v, c, 0.4); } for (const k in o.ab) if (o.ab[k] > (p.ab[k] || 0) + 10) { p.ab[k] = (p.ab[k] || 0) + 1.5; break; } } break;
    case 'costruisci': { if (!o || o.fatto) break; o.lav -= 26 * (0.8 + abilita(p, 'costruisci')) * mod(v, 'velocita.costruisci') * (1 + 0.6 * compagni(w, p, 7)); pratica(w, R, p, 'costruisci', 0.4); if (o.lav > 0) { p.att = 12; return; } finito(w, R, o); sconta(w, p, o.v, 3); if (o.v !== v.id) break; if (v.id === SOLO) { v.x = o.x; v.y = o.y + 1; if (R.edifici[o.k].letti) for (const q of abitanti(w, v)) if (!q.casa || q === p) q.casa = o.id; } else p.fama += 0.8; emo(w, p, 'u_sole', 60); break; }
    case 'ricetta': { const r = R.ricette[f.r]; if (r) for (const k in r.fa) deposita(w, R, v, k, r.fa[k] * mod(v, 'resa.' + f.a) * (0.75 + abilita(p, f.a) * 0.6)); pratica(w, R, p, f.a); if (v.id !== SOLO) p.fama += 0.15; ferma(p); if (o && ricetta(w, R, v, o)) fa(w, R, p, a); return; }
    case 'prova': if (v.idea) { v.idea.prove++; pratica(w, R, p, 'prova'); if (prob(w, 0.2 + v.idea.prove * 0.08)) { scopri(w, R, v, v.idea.s, p); emo(w, p, 'u_idea', 100); } else { emo(w, p, prob(w, 0.5) ? 'u_fiamma' : 'u_teschio', 40); p.att = 36; return; } } break;
    case 'mangia': for (let k = 0; k < 6 && p.fame > 10; k++) { const c = cibi(R, p.sacco)[0]; if (!c) break; leva(p, c.id, 1); p.fame = Math.max(0, p.fame - 26 * c.cibo); } break;
  } ferma(p);
}
// la nave (o quello che vola) cambia padrone: quello che c'era a bordo, e il timone
function conquista(w, R, p, q) {
  const d = tipo(R, q), v = w._.vil.get(q.v), aria = d.via === 'aria'; delete q.res; for (const id of q.gente || []) { const o = w._.id.get(id), t = o && terraLibera(w, q.x, q.y); if (o) { o.nave = 0; ferma(o); if (t) [o.x, o.y] = t; } } delete q.gente;
  if (p.barca) sbarca(w, p); const era = mezzoDi(w, p); if (era) { era.chi = 0; era.fuori = 1; era.att = 0; p.guida = null; } p.salpa = 0; q.sti = stiva(R, q); q.mio = p.id; q.freno = 0; q.hp = Math.max(q.hp ?? 0, (q.max || d.scafo || 60) * 0.7); sali(w, R, p, q);
  let preso = ''; if (q.car?.r && R.risorse[q.car.r]) { const n = metti(w, p, q.car.r, q.car.n); if (n >= 1) preso = ` A bordo c'è: ${R.risorse[q.car.r].nome.toLowerCase()}.`; } q.car = null;
  if (!q.k) { const n = 25 + (q.oro || 0) * 2; q.oro = 0; if (w.mon) { p.soldi = (p.soldi || 0) + n * (w.mon.px || 1); preso = ' Nella stiva c\'è il loro oro.'; } else for (const r of ['pelle', 'carne', 'legno']) if (R.risorse[r]) metti(w, p, r, 5); p.fama += 5; q.s = 'presa'; racconta(w, 'pirati', 3, `${p.nome} salta sul ponte de${/^il /.test(q.nome) ? 'l ' + q.nome.slice(3) : 'lla ' + q.nome.replace(/^la /, '')} e si prende la nave. I pirati si tuffano.`, q, p.id); }
  else if (v) { incolpa(w, p, q.v, aria ? 0.4 : 0.5); (p.ric ||= {})[q.v] = Math.max(p.ric[q.v] || 0, w.t + 960); racconta(w, 'sfida', 1, `${p.nome} si prende ${aria ? 'un mezzo' : 'una nave'} di ${v.nome}.`, q, p.id); }
  p.bio.push({ t: w.t, s: q.k ? `si prende ${un(d)} ${v ? 'di ' + v.nome : ''}`.trim() : 'conquista una nave dei pirati' }); emo(w, p, 'u_sole', 60); dico(w, `${aria ? `${d.nome[0].toUpperCase() + d.nome.slice(1)}: adesso è ${d.sesso === 'f' ? 'tua' : 'tuo'}.` : `La nave è tua.${haCannoni(w, R, q) ? ' E ha i cannoni.' : ''}`}${preso}`, 'dono');
}
const compagni = (w, p, r) => (suo(w, p, 'cane') ? 1 : 0) + (p.v === SOLO ? abitanti(w, { id: SOLO }).filter((q) => q !== p && !q.morto && dist(q.x, q.y, p.x, p.y) < r).length : 0);
// si spara a una nave finché si ferma o affonda; quello che vola, se è colpito abbastanza, scende a terra
export function colpoMezzo(w, R, p, f, q, danno) {
  if (!danno) return; const d = tipo(R, q), aria = d.via === 'aria', v = w._.vil.get(q.v); q.hp = (q.hp ?? (aria ? (q.k === 'mongolfiera' ? 28 : 60) : q.max || d.scafo || 60)) - danno; q.colpita = w.t; if (v && q.v !== p.v) { incolpa(w, p, q.v, 0.08); (p.ric ||= {})[q.v] = Math.max(p.ric[q.v] || 0, w.t + 480); } if (q.hp > 0) return;
  if (!aria) { if (v) incolpa(w, p, q.v, 0.5); else p.fama += 3; return affonda(w, R, q, p.v > 0 && p.v !== q.v ? { v: p.v } : null); }
  delete q.hp; const t = terraLibera(w, q.x, q.y); if (t) [q.x, q.y] = t; q.tx = q.ty = null; q.fuori = 1; q.att = 1600; if (v) incolpa(w, p, q.v, 0.4); dico(w, `${d.nome[0].toUpperCase() + d.nome.slice(1)}: ${gen({ s: d.sesso }, 'colpito', 'colpita')}, scende a terra.`, 'dono');
}
// i cannoni della nave che si guida
export function bordata(w, R, p, dir) {
  const q = mezzoDi(w, p); if (!q || !haCannoni(w, R, q)) return false; if (w.t < (p.pronta || 0)) return true; p.pronta = w.t + (q.k ? 24 : 18); const k = dir || w._.verso || { x: q.dir || 1, y: 0 }, r = 9.5; let b = null, bs = 1e9;
  const prova = (c, o, x, y, m) => { const dx = x - q.x, dy = y - q.y, d = Math.hypot(dx, dy), av = dx * k.x + dy * k.y, la = Math.abs(dx * k.y - dy * k.x); if (d > r || d < 0.8 || av <= 0 || la > Math.max(1.4, av * 0.42)) return; const s = la * 2 + d * 0.3 + m; if (s < bs) { bs = s; b = { c, o, x, y }; } };
  for (const o of w.mezzi) if (o !== q && o.v !== p.v && o.hp !== 0 && R.mezzi[o.k]?.via === 'acqua' && w.terra[idx(o.x | 0, o.y | 0)] <= T.ACQUA) prova('mezzo', o, o.x, o.y, -3); for (const o of w.pirati || []) if (o !== q && o.hp > 0) prova('pirata', o, o.x, o.y, -4); for (const o of w.strani || []) if (ostile(o)) prova('strano', o, o.x, o.y, -3);
  for (const o of w.edifici) if (o.fatto && o.v !== p.v && o.hp > 0 && !R.edifici[o.k].piano && !R.edifici[o.k].centro) prova('casa', o, o.x + o.w / 2, o.y + o.h / 2, 1); for (const o of w.gente) if (o.v !== p.v && bersagliabile(w, p, o)) prova('gente', o, o.x, o.y, 0);
  const x = b ? b.x : q.x + k.x * 7, y = b ? b.y : q.y + k.y * 7; w.colpi = (w.colpi || []).filter((c) => w.t - c.t < 60); for (let i = 0; i < 3; i++) w.colpi.push({ x0: +(q.x + (i - 1) * 0.5).toFixed(2), y0: +q.y.toFixed(2), x: +(x + rf(w, -0.6, 0.6)).toFixed(2), y: +(y + rf(w, -0.3, 0.5)).toFixed(2), t: w.t + i * 2, p: 1, d: 9, h: 26, m: 1, f: 0 }); q.sparo = w.t; p.tiro = w.t; q.dir = x < q.x ? -1 : 1; w._.mirino = 0;
  if (b?.c === 'mezzo' || b?.c === 'pirata') colpoMezzo(w, R, p, b, b.o, rf(w, 26, 44)); else if (b?.c === 'strano') b.o.hp -= rf(w, 40, 80); else if (b?.c === 'casa') { b.o.hp -= rf(w, 14, 26) * (R.edifici[b.o.k].meraviglia ? 0.4 : 1); incolpa(w, p, b.o.v, 0.2); if (b.o.v > 0) (p.ric ||= {})[b.o.v] = Math.max(p.ric[b.o.v] || 0, w.t + 960); }
  for (const o of [...w.gente]) if (o.v !== p.v && bersagliabile(w, p, o) && dist(o.x, o.y, x, y) < 1.5) { ferisci(w, R, o, rf(w, 40, 90), 'scoppio'); offesa(w, p, o, o.hp <= 0 && !o.immortale, R); if (o.hp <= 0 && !o.morto) muore(w, R, o, 'scoppio'); } return true;
}
export function colpo(w, R, p, v, f, o, arma, d) {
  const forte = arma?.ric ? rf(w, arma.da, arma.a) * (p.affil > w.t ? 1.25 : 1) : (arma ? rf(w, arma.da, arma.a) * 0.5 : rf(w, 6, 13)) * (0.8 + abilita(p, 'combatti') * 0.6) * (1 + 0.5 * compagni(w, p, 6)) * (1 + (p.gr || 0) * 0.07), centro = !arma || d < 1.8 || prob(w, arma.ric ? 0.95 : 0.72); girati(p, o.x);
  if (arma && !f.muto && (d > 1.6 || arma.ric)) { p.tiro = w.t; tiro(w, p, o.x + (centro ? 0 : 0.8), o.y + (centro ? 0 : 0.5) - (f.alto || 0), arma.k, f.su); }
  if (centro) { (w._.urti ||= []).push({ c: f.c, id: o.id, x: o.x, y: o.y, n: Math.round(forte) }); if (arma && (f.c === 'gente' || f.c === 'bestia' && !R.specie[o.k]?.colosso)) { const D = dist(o.x, o.y, p.x, p.y) || 1, n = Math.min(0.75, forte / 110) * (arma.corpo ? 1.3 : 1), x = o.x + (o.x - p.x) / D * n, y = o.y + (o.y - p.y) / D * n; if (!bloccato(w, x, y)) { o.x = x; o.y = y; o.via = null; } } } // chi è colpito arretra
  if (f.c === 'mezzo' || f.c === 'pirata') return colpoMezzo(w, R, p, f, o, centro ? forte * 0.45 : 0);
  if (f.c === 'bestia') { const s = R.specie[o.k]; o.allarme = w.t + 60; pratica(w, R, p, 'caccia', 0.4); if (centro) { o.hp -= forte * 0.55 * mod(v, 'caccia.danno'); sangue(w, o.x, o.y, 1); } if (s.danno && d < 2 && prob(w, 0.2)) ferisci(w, R, p, s.danno * 0.7, 'bestia', un(s));
    if (o.hp <= 0) { o.preso = 1; mortaBestia(w, R, o); let perso = 0; for (const r in s.resa || {}) { const n = s.resa[r] * mod(v, 'resa.caccia') * (o.g?.s || 1); perso += n - metti(w, p, r, n); } if (perso > 0.5 && v.id !== SOLO) for (const r in s.resa) deposita(w, R, v, r, perso / Object.keys(s.resa).length); pratica(w, R, p, 'caccia'); p.fama += s.colosso ? 2 : s.indole === 'predatore' ? 1 : 0.05; fatto(w, R, p, 'bestia', o.id); if (s.colosso) { p.bio.push({ t: w.t, s: `abbatte ${un(s)}` }); racconta(w, 'bestia', 2, `${p.nome} abbatte ${un(s)}.`, p, p.id); } } return; }
  if (f.c === 'strano') { if (centro) o.hp -= forte * mod(v, 'difesa'); pratica(w, R, p, 'combatti', 0.5); if (o.hp <= 0) p.fama += 1.5; return; }
  const pr = (w._.presi ||= {}), ancora = w.t - (pr[o.id] ?? -99) < 14; pr[o.id] = w.t; /* una raffica conta come un colpo solo per quello che pensa la gente */ pratica(w, R, p, 'combatti', 0.5); if (!ancora) lega(o, p, -40); const c = w._.vil.get(o.v); if (ancora) { /* già detto */ } else if (c && p.v > 0 && c.id !== p.v) amici(w, v, c, -7); else if (c && c.id === p.v) { p.fama = Math.max(0, p.fama - 1.5); c.umore = Math.max(0, c.umore - 1); }
  if (centro) { o.nem = p.v; ferisci(w, R, o, forte, 'guerra'); } if (!ancora || o.hp <= 0) offesa(w, p, o, o.hp <= 0 && !o.immortale, R); if (o.hp <= 0 && !o.morto) muore(w, R, o, 'guerra'); if (o.f?.k === 'giustizia') return; if (o.hp <= 0 || o.f?.k === 'guerra') return; o.dentro = 0; o.car = null; if (o.cor > 0.45 && d < 2) { o.via = null; o.f = { k: 'gioca' }; o.st = 'combatte'; o.att = 20; o.dir = p.x < o.x ? -1 : 1; if (prob(w, 0.6)) ferisci(w, R, p, rf(w, 4, 13) * mod(c || v, 'difesa') ** 0.3, 'guerra'); } else { const an = Math.atan2(o.y - p.y, o.x - p.x); o.st = 'fermo'; o.att = 0; o.f = { k: 'fuggi' }; if (!vai(w, o, lim(o.x + Math.cos(an) * 9, 2, L - 3), lim(o.y + Math.sin(an) * 7, 2, L - 3))) o.f = null; }
}

// ---- costruire con le proprie mani ----
const DA_SOLI = new Set(['officina', 'deposito', 'campo', 'fornace', 'forno', 'pozzo', 'arnie']), GRANDI = /^(ap_|ci_|gv_|nl_|lu_|pz_|sp_)/;
export function costruibili(w, R, p) {
  const v = w._.vil.get(p.v), solo = v.id === SOLO, pop = abitanti(w, v).length, n = {}; for (const e of w.edifici) if (e.v === v.id) n[e.k] = (n[e.k] || 0) + 1; const case_ = R.elEdifici.filter((d) => d.letti && sa(v, d.serve)).sort((a, b) => b.grado - a.grado).slice(0, 2); if (solo && R.edifici.riparo && !case_.includes(R.edifici.riparo)) case_.push(R.edifici.riparo);
  const altri = R.elEdifici.filter((d) => !d.letti && !d.centro && !d.meraviglia && !d.svago && !d.mondo && !d.solo && !d.mezzo && !d.vicino && d.luogo === undefined && d.id !== 'braciere' && !GRANDI.test(d.id) && sa(v, d.serve) && (!d.cultura || d.cultura.includes(v.cul)) && !(d.fino && v.sa[d.fino]) && (solo ? DA_SOLI.has(d.id) && !n[d.id] : pop >= (d.da || 0) && (n[d.id] || 0) < (d.unico ? 1 : Math.ceil(pop / (d.ogni || 40))))).sort((a, b) => (b.prio || 0) - (a.prio || 0)).slice(0, 9);
  return [...case_, ...altri].map((d) => ({ d, costo: Object.entries(d.costo).map(([r, q]) => ({ r, q, ho: Math.floor((p.sacco?.[r] || 0) + (v.m[r] || 0)) })) }));
}
const VICINI = []; for (let y = -7; y <= 9; y++) for (let x = -9; x <= 9; x++) VICINI.push([x, y]); VICINI.sort((a, b) => Math.hypot(...a) - Math.hypot(...b)); // dal più vicino in fuori
// ci sta, qui? Un posto preciso, vicino a chi costruisce
export function ciSta(w, R, p, a, b, x, y, largo = 0) {
  if (x < 3 || y < 3 || x + a > L - 4 || y + b > L - 4) return false; const z = w._.zona[idx(p.x | 0, p.y | 0)];
  for (let Y = y; Y < y + b; Y++) for (let X = x; X < x + a; X++) { const i = idx(X, Y), n = w._.nodoA.get(i); if (w._.bl[i] || w.terra[i] <= T.ACQUA || w._.zona[i] !== z || w._.viaC?.[i] || w.strade?.[i] || (n && !R.nodi[n.k]?.albero && !R.nodi[n.k]?.decoro)) return false; }
  return !w.edifici.some((e) => x - 1 - largo < e.x + e.w && x + a + 1 + largo > e.x && y - 1 - largo < e.y + e.h && y + b + 1 + largo > e.y);
}
export function spiazzo(w, R, p, a, b, largo = 0) { for (const [dx, dy] of VICINI) { const x = Math.round(p.x - a / 2) + dx, y = Math.floor(p.y) - b + dy; if (ciSta(w, R, p, a, b, x, y, largo)) return { x, y }; } return null; }
export function costruisci(w, R, p, k, qui) {
  const v = w._.vil.get(p.v), q = costruibili(w, R, p).find((c) => c.d.id === k); if (!q) return false; if (q.costo.some((c) => c.ho < c.q)) return 'manca'; const d = q.d, [a, b] = d.dim; if (v.id !== SOLO && dist(p.x, p.y, v.x, v.y) > 30) return 'lontano'; const s = qui ? ciSta(w, R, p, a, b, qui.x, qui.y) && dist(qui.x + a / 2, qui.y + b, p.x, p.y) < 16 && qui : spiazzo(w, R, p, a, b) || (v.id !== SOLO && trovaPosto(w, R, v, d)); if (!s) return 'posto'; // se qui è pieno, il villaggio indica dove
  for (const c of q.costo) { const n = leva(p, c.r, c.q); if (n < c.q) v.m[c.r] = Math.max(0, (v.m[c.r] || 0) - (c.q - n)); } if (v.id === SOLO) (v.fatti ||= {})[k] = 1; // da soli non si fa notizia
  const e = { id: w.prossimo++, k, v: v.id, x: s.x, y: s.y, w: a, h: b, lav: d.lavoro, fatto: false, hp: 100, t: w.t, mio: p.id }; w.edifici.push(e); sgombra(w, e); w._.ed.set(e.id, e); w._.lav.delete(v.id); manda(w, R, p, { id: 'costruisci', c: 'casa', b: e.id }); return true;
}
function sgombra(w, e) { w.nodi = w.nodi.filter((n) => !(n.x >= e.x - 1 && n.x <= e.x + e.w && n.y >= e.y && n.y <= e.y + e.h)); w._.sporco = true; }
export const puoFondare = (w, p) => p.v === SOLO;
// Da un accampamento nasce un popolo. Se si è in pochi, il fumo richiama gente.
export function fonda(w, R, p, nome) {
  if (p.v !== SOLO) return false; const vv = vivi(w); if (vv.length >= VIL_MAX) return 'troppi'; if (vv.some((o) => dist(o.x, o.y, p.x, p.y) < 20)) return 'vicino'; const s = spiazzo(w, R, p, 2, 2, 1); if (!s) return 'posto'; const S = w.solo, g = abitanti(w, S).filter((q) => !q.morto), n = nuovoVillaggio(w, R, s.x, s.y, nome ? String(nome).slice(0, 18) : undefined);
  for (const k of ['sa', 'visti', 'm', 'segni']) n[k] = S[k]; for (const k of ['era', 'eraT', 'sec', 'secT', 'ra', 'ra0', 'raT']) if (S[k] !== undefined) n[k] = S[k]; for (const e of w.edifici) if (e.v === SOLO) e.v = n.id; for (const b of w.barche || []) if (b.v === SOLO) b.v = n.id; if (S.cim) n.cim = S.cim;
  for (const q of g) passa(w, q, n); n.capo = n.stirpe = p.id; p.fama += 6; p.bio.push({ t: w.t, s: `fonda ${n.nome}` }); w.solo = null; w._.vil.delete(SOLO); w._.vil.set(n.id, n); w._.pop.set(n.id, g); w._.pop.delete(SOLO); w._.cap.set(n.id, capienza(w, R, n)); aggiornaMod(w, R, n); sgombra(w, { ...s, w: 2, h: 2 }); w.richiamo = { v: n.id, n: Math.max(2, 9 - g.length) };
  racconta(w, 'fondazione', 3, g.length > 1 ? `${p.nome} si ferma, e con ${g.length > 2 ? 'chi l\'ha seguito fin qui' : g.find((q) => q !== p).nome} accende un fuoco che resta acceso. Lo chiamano ${n.nome}.` : `${p.nome} accende un fuoco dove non c'era nessuno, e gli dà un nome: ${n.nome}.`, n, p.id, { tit: n.nome }); return true;
}
// si lascia il proprio popolo per la strada
export function parti(w, R, p) { const v = w._.vil.get(p.v); if (p.v === SOLO || !v) return false; if (!abitanti(w, { id: SOLO }).length) creaSolo(w, R, p.x, p.y); if (v.capo === p.id) v.capo = 0; if (p.guida) scendiDa(w, R, p, 1); if (p.pa) { const c = w._.id.get(p.pa); if (c && !c.morto) { passa(w, c, w.solo); ferma(c); } } passa(w, p, w.solo); p.bio.push({ t: w.t, s: `lascia ${v.nome}` }); racconta(w, 'incontro', 1, `${p.nome} prende le sue cose e lascia ${v.nome}.`, p, p.id); return true; }

// ---- chi vive fuori dai popoli, quando nessuno lo guida ----
export function tickSolitario(w, R, p, v) {
  p.fame = Math.min(55, p.fame + 0.04); if (p.malato > 0) p.malato--; else if (p.hp < 100) p.hp = Math.min(100, p.hp + 0.035); if (p.hp <= 0) return muore(w, R, p, p.male || 'eta'); if (p.via) return muovi(w, R, p, v); if (p.att > 0) { if (--p.att === 0 && p.f?.k !== 'parla') p.f = null; else if (!p.att) { p.f = null; p.con = 0; p.st = 'fermo'; } return; }
  const g = guidato(w), h = ora(w), c = g?.v === SOLO ? g : null, buio = h > 21.4 || h < 5.4; p.dentro = 0; p.st = 'fermo'; p.f = { k: 'esci' };
  if (c) { const d = dist(c.x, c.y, p.x, p.y); if (d > 2.6) { if (!vai(w, p, c.x + rf(w, -1.5, 1.5), c.y + rf(w, -1, 1.3))) p.att = 14; else if (p.via.length > 8 && d > 6) p.via.length = 8; return; } if (c.st === 'dorme') { p.st = 'dorme'; p.att = 40; return; } p.att = 10; return; }
  if (dist(p.x, p.y, v.x, v.y) > 7) { if (!vai(w, p, v.x + rf(w, -1, 2), v.y + rf(w, 2, 3))) p.att = 200; return; } if (buio) { p.st = 'dorme'; p.att = 90; return; } if (prob(w, 0.5) || !vai(w, p, v.x + rf(w, -5, 5), v.y + rf(w, -3, 5))) { p.st = prob(w, 0.4) ? 'guarda' : 'fermo'; p.att = ri(w, 60, 160); }
}
// a ogni stagione: gli anni di chi sta da solo, e i viandanti attirati da un fuoco nuovo
export function stagioneGiocatore(w, R) {
  for (const p of w.gente) if (p.conto && w.mon) p.conto *= 1 + lim(w.mon.tasso || 0, 0, 0.2) / 4; for (const p of w.gente) if (p.immortale && eta(w, p) > 34) p.nato += STAGIONE; // chi non muore non invecchia
  if (w.solo) { const S = abitanti(w, w.solo); if (!S.length) { if (!w.edifici.some((e) => e.v === SOLO)) { w.solo = null; w._.vil.delete(SOLO); } } else for (const p of S) if (!p.morto && eta(w, p) > p.lon && prob(w, 0.14)) muore(w, R, p, 'eta'); }
  const c = w.richiamo; if (!c) return; const v = w._.vil.get(c.v); if (!v || !abitanti(w, v).length || v.al || c.n <= 0 || abitanti(w, v).length >= metaPop(v)) { w.richiamo = null; return; } if (!prob(w, 0.7)) return;
  const a = rnd(w) * 6.28, q = terraLibera(w, v.x + Math.cos(a) * 12, v.y + Math.sin(a) * 10), z = q && w._.zona[idx(q[0] | 0, q[1] | 0)] === w._.zona[idx(v.x, v.y)] ? q : [v.x + 1, v.y + 3.5], g = abitanti(w, v), donne = g.filter((p) => p.s === 'f').length, n = Math.min(c.n, ri(w, 1, 2)); let nomi = [];
  for (let i = 0; i < n; i++) { const p = nuovoFavillo(w, { v: v.id, x: z[0] + i * 0.7, y: z[1], eta: rf(w, 18, 30), s: (donne + i) * 2 <= g.length ? 'f' : 'm' }); p.f = { k: 'migra' }; p.att = 2; p.bio.push({ t: w.t, s: `vede il fumo di ${v.nome} e si ferma` }); nomi.push(p.nome); } c.n -= n; w._.sporcoGente = true;
  racconta(w, 'incontro', 2, `${nomi.join(' e ')} ${n > 1 ? 'vedono' : 'vede'} il fumo di ${v.nome} da lontano, e ${n > 1 ? 'si fermano' : 'si ferma'}.`, v);
}
