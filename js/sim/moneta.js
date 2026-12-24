// La moneta: una sola per tutto il mondo. Prima si baratta, poi qualcuno comincia a farsi pagare in conchiglie.
// I prezzi seguono la teoria quantitativa: soldi in giro × quanto corrono ÷ cose da comprare. Chi si aspetta rincari spende in fretta, e così li fa arrivare davvero.
// Ogni villaggio ha la sua cassa e i suoi prezzi: i soldi scorrono verso chi vende a meno. La banca centrale è una sola: muove tasso, stampa e oro.
import { ANNO, STAGIONE, rnd, rf, ri, prob, uno, lim, dist, eta, destino, anno } from './base.js';
import { abitanti, centro, mod, inGuerra, scopri, deposita } from './villaggi.js';
import { emo } from './favilli.js'; import { racconta } from './cronaca.js'; import { magia } from './figure.js';

export const DOPO = 100; // per i primi cento anni si baratta e basta
const NOMI = [['chicco', 'chicchi', 'm'], ['luna', 'lune', 'f'], ['squama', 'squame', 'f'], ['soldo', 'soldi', 'm'], ['stella', 'stelle', 'f'], ['conca', 'conche', 'f'], ['sole', 'soli', 'm'], ['spiga', 'spighe', 'f'], ['cervo', 'cervi', 'm'], ['corona', 'corone', 'f']];
export const OBIETTIVO = 0.02, NATURALE = 0.04; // due per cento di rincari l'anno, e un tasso che non spinge né frena
export const usa = (w, v) => !!(w.mon && v.sa.monete && v.soldi !== undefined);
const vivi = (w) => w.villaggi.filter((v) => usa(w, v) && abitanti(w, v).length);
export const sede = (w) => { const id = w.mon?.sede; return id ? w.edifici.find((e) => e.v === id && e.k === 'banca_centrale' && e.fatto) : null; };
export const morta = (w) => (w.mon?.morta || 0) > 0; // nessuno la vuole più: si torna al baratto
// quanto produce un villaggio in un anno, in cose da comprare
const prodotto = (w, v) => abitanti(w, v).length * (1 + (v.era || 0) * 0.22) * (0.75 + Math.min(1.6, mod(v, 'commercio')) * 0.25);
export const valuta = (w, n) => { const [s, p] = NOMI[w.mon.nome]; return n === 1 ? s : p; };
export const nomeMoneta = (w) => { const [s, , g] = NOMI[w.mon.nome], k = w.mon.nuova; return (k ? (g === 'f' ? 'nuova ' : 'nuovo ') : '') + s; };
// quanto costa un pane, in moneta di oggi
export const pane = (w, px = w.mon.px) => px * 2;

export function nasce(w, v) {
  w.mon = { da: w.t, nome: Math.floor(rnd(w) * NOMI.length), nuova: 0, px: 1, inf: 0, att: 0, fid: 0.9, pan: 0, cred: 0, morta: 0, massa: 0, storia: [], sede: 0, tasso: NATURALE, stampa: 0, cresce: 0, oro: 0, conv: true, mano: 0, chiuso: 0, chiede: null, chiesto: 0 };
  racconta(w, 'moneta', 3, `Prima per una capra servivano tre vasi, e qualcuno che volesse proprio tre vasi. Ora a ${v.nome} basta una manciata di ${valuta(w, 2)}.`, centro(v), 0, { tit: 'Un prezzo per ogni cosa' });
}
// i soldi passano di mano: chi compra paga quel che può
export function paga(w, da, a, n) { const q = Math.min(n, da.soldi * 0.06); if (!(q > 0)) return 0; da.soldi -= q; a.soldi += q; return q; }
const PESO = { cibo: 0.4, materiale: 0.5, bene: 2 };
export const prezzo = (w, R, v, r) => { const d = R.risorse[r], n = Math.max(1, abitanti(w, v).length); return (d.tipo === 'cibo' ? d.cibo * 0.8 : PESO[d.tipo] || 0.4) * v.px * lim(1.7 - (v.m[r] || 0) / (n * 1.5), 0.5, 1.7); };
export const valore = (w, R, v, r) => prezzo(w, R, { id: v.id, m: v.m, px: 1 }, r); // senza la moneta: quanto conta una cosa, lì
// Uno scambio fatto: con la moneta chi porta viene pagato, e con i soldi si sceglie quel che manca a casa. Senza, vale il baratto. Torna la risorsa da riportare, o undefined se si baratta.
export function affare(w, R, v, o, r, q) {
  if (!usa(w, v) || !usa(w, o) || morta(w) || w.mon.chiuso > w.t) { contagio(w, R, v, o); return undefined; }
  w.mon.giro = (w.mon.giro || 0) + 1; if (r && q) paga(w, o, v, q * prezzo(w, R, o, r)); let k = null, b = 0.6; const nv = Math.max(1, abitanti(w, v).length), no = Math.max(1, abitanti(w, o).length);
  for (const z in o.m) { const d = R.risorse[z]; if (!d || o.m[z] < 6) continue; const g = (o.m[z] / no - (v.m[z] || 0) / nv) * (d.tipo === 'cibo' ? 1 + Math.max(0, 1.6 - (v._gc ?? 2)) * 2 : d.tipo === 'bene' ? 2 : 1); if (g > b) { b = g; k = z; } }
  if (!k) return null; const pz = prezzo(w, R, o, k), n = Math.min(10, o.m[k] * 0.3, v.soldi * 0.06 / pz); if (n < 0.5) return null; o.m[k] -= n; paga(w, v, o, n * pz); return { r: k, n };
}
// chi commercia con chi usa la moneta impara presto a contarla
function contagio(w, R, v, o) { if (!w.mon || morta(w)) return; for (const [a, b] of [[v, o], [o, v]]) if (a.sa.monete && !b.sa.monete && b.sa.baratto && prob(w, 0.2)) scopri(w, R, b, 'monete', null, { da: a.nome }); }
export function incasso(w, R, v, o, c) { if (c?.r && usa(w, v) && usa(w, o) && !morta(w)) { w.mon.giro = (w.mon.giro || 0) + 1; paga(w, o, v, c.n * prezzo(w, R, o, c.r)); } else contagio(w, R, v, o); }

// ---- ogni stagione ----
export function stagioneMoneta(w, R, giorni = 0) { // giorni: solo per i secoli raccontati, dove i giorni non si vivono uno per uno
  const primo = w.villaggi.find((v) => v.sa.monete && abitanti(w, v).length); if (!primo || w.t / ANNO < DOPO) return; if (!w.mon) nasce(w, primo);
  const M = w.mon, tutti = w.villaggi.filter((v) => v.sa.monete && abitanti(w, v).length); for (const v of tutti) if (v.soldi === undefined) { v.soldi = prodotto(w, v) * 10 * M.px; v.px = M.px; v.inf = 0; v.pan = 0; }
  const l = vivi(w); if (!l.length) return; const B = sede(w); let Y = 0, S = 0; for (const v of l) { v._y = prodotto(w, v); Y += v._y; S += v.soldi; }
  // da dove vengono i soldi: finché non c'è una banca li dà la terra, e quando valgono tanto conviene cercarne di più
  if (!B) {
    M.cred *= 0.85; const g = lim(0.02 * (1 / M.px - 0.8), 0, 0.03); for (const v of l) v.soldi *= 1 + g - 0.002;
    if (prob(w, 0.004)) { const v = uno(w, l); v.soldi += S * rf(w, 0.2, 0.5); racconta(w, 'moneta', 3, uno(w, [`Vicino a ${v.nome} trovano una vena mai toccata. Per un anno tutti si credono ricchi, poi il pane rincara.`, `A ${v.nome} scavando un pozzo viene fuori un tesoro antico. I ${valuta(w, 2)} sono tanti, le cose da comprare sempre quelle.`.replace(/^(.*antico\. )I /, (_, a) => a + (NOMI[M.nome][2] === 'f' ? 'Le ' : 'I '))]), centro(v), 0, { tit: 'Troppa ricchezza' }); }
  } else governa(w, R, B, l, Y, S);
  S = 0; for (const v of l) S += v.soldi; M.massa = S;
  for (let k = 0; k < giorni; k++) respiro(w, l, B);
  const P = M.px;
  // dove i prezzi sono più alti si compra fuori: escono soldi, entrano cose
  for (let k = 0; k < l.length * 3; k++) { const a = uno(w, l), b = uno(w, l); if (a === b || a.px <= b.px || morta(w) || dist(a.x, a.y, b.x, b.y) > 220 || (a.rel[b.id] ?? -99) < -30) continue; const n = Math.min(a.soldi, b.soldi * 4) * 0.12 * Math.min(1, Math.log(a.px / b.px)); a.soldi -= n; b.soldi += n; }
  umori(w, R, l, B, P); if (B) sportello(w, R, B, l); riforma(w, R, B, l);
  if (w.t % ANNO < STAGIONE) { M.storia.push([anno(w), +M.px.toPrecision(5), +M.inf.toFixed(4), Math.round(M.massa), +M.pan.toFixed(3), +M.fid.toFixed(3), +M.tasso.toFixed(4)]); if (M.storia.length > 500) M.storia = M.storia.filter((_, i) => i % 2 === 0 || i > M.storia.length - 80); }
}
// Il credito e i prezzi si muovono un poco ogni giorno (un terzo di stagione): così una scelta si vede presto, e il resto arriva negli anni.
const T3 = 1 / 3, da = (k) => 1 - Math.pow(1 - k, T3);
const vuoleCredito = (M) => lim(0.5 * Math.exp(-16 * (M.tasso - M.att - OBIETTIVO)), 0.05, 2.2) * (1 - M.pan * 0.7);
const velocita = (M) => lim((1 + (M.att > 0 ? M.att * 1.5 : M.att * 1.2)) * (1 + (0.9 - M.fid) * 0.7), 0.6, 3.6);
function respiro(w, l, B) {
  const M = w.mon; if (B) M.cred += (vuoleCredito(M) - M.cred) * da(0.2); const att = attivita(w), V = velocita(M), leva = (1 + M.cred) / (B ? 1.5 : 1); let Y = 0, P = 0; for (const v of l) Y += v._y ??= prodotto(w, v); const kp = da(0.2);
  // i prezzi sono vischiosi: ci mettono qualche anno ad arrivare dove li spingono i soldi
  for (const v of l) { const p0 = v.px, giusto = Math.max(1e-6, v.soldi * leva * V / (v._y * att * 10)); v.px *= Math.exp(lim(Math.log(giusto / v.px) * (kp + v.pan * 0.07), -0.04, 0.3)); const i = Math.log(v.px / p0) * 12; v.inf += (i - v.inf) * da(0.3); P += v.px * v._y / Y; }
  const i = Math.log(P / M.px) * 12; M.px = P; M.inf += (i - M.inf) * da(0.35); M.att += (M.inf - M.att) * da(0.14);
}
export function giornoMoneta(w) { if (!w.mon) return; const l = vivi(w); if (l.length) respiro(w, l, sede(w)); }
// Dove si va a finire se nessuno tocca più niente: la stessa macchina dei prezzi, in piccolo, su un villaggio solo. Torna [anno, pane, rincari, affari, panico]
export function prevedi(w, anni = 12) {
  const M = w.mon, B = sede(w), m = { ...M }, out = []; let Y = 1; const l = vivi(w), S = l.reduce((n, v) => n + v.soldi, 0), y = l.reduce((n, v) => n + (v._y ??= prodotto(w, v)), 0), K = (S / (y * 10)) / m.px, a0 = anno(w); let s = 1; const lav = () => lim(1 + (B ? (m.cred - 0.5) * 0.14 : 0) + Math.min(0, m.inf + 0.01) * 1.2 - m.pan * 0.22, 0.7, 1.12);
  const px0 = m.px; for (let k = 0; k < anni * 4; k++) {
    if (B) { if (!m.mano) { const meta = m.conv ? 0 : OBIETTIVO; m.tasso += (lim(NATURALE + (m.att - meta) * 1.6 + (m.inf - m.att) * 0.5, 0, 0.6) - m.tasso) * 0.4; m.stampa = lim(meta - (m.inf - meta) * 0.6, -0.12, 0.09); } s *= Math.pow(Math.max(0.05, 1 + m.stampa + crescita(m)), 0.25); Y *= 1 + m.cresce / 4; }
    for (let g = 0; g < 3; g++) { if (B) m.cred += (vuoleCredito(m) - m.cred) * da(0.2); const giusto = px0 * K * s * (1 + m.cred) / (B ? 1.5 : 1) * velocita(m) / (Y * lav()), p0 = m.px; m.px *= Math.exp(lim(Math.log(giusto / m.px) * (da(0.2) + m.pan * 0.07), -0.04, 0.3)); m.inf += (Math.log(m.px / p0) * 12 - m.inf) * da(0.35); m.att += (m.inf - m.att) * da(0.14); }
    const t = Math.max(caro(m.inf), caro(m.att) * 0.8, m.pan * 0.45); m.pan += (t - m.pan) * (t > m.pan ? 0.5 : 0.22); const f = lim(0.92 - m.pan * 0.95 - Math.max(0, -m.inf - 0.04) * 1.5, 0, 1); m.fid += (f - m.fid) * (f < m.fid ? 0.16 : 0.05); if (k % 4 === 3) out.push([a0 + (k + 1) / 4, m.px, m.inf, lav(), m.pan]);
  } return out;
}
// chi presta crea moneta: con il credito facile ne gira di più anche a presse ferme
const crescita = (M) => M.cresce + (M.cred - 0.45) * 0.07;

// quanto si lavora e si vende: il credito spinge, i prezzi che scendono e il panico frenano
export const attivita = (w) => { const M = w.mon; return lim(1 + (sede(w) ? (M.cred - 0.5) * 0.14 : 0) + Math.min(0, M.inf + 0.01) * 1.2 - M.pan * 0.22, 0.7, 1.12); };
const caro = (i) => lim((i - 0.13) / 0.65, 0, 1);
function umori(w, R, l, B, P) {
  const M = w.mon; let s = 0, n = 0;
  for (const v of l) {
    const t = Math.max(caro(v.inf) * lim(v.px / M.px * 1.3, 0, 1), caro(M.att) * 0.8, M.pan * 0.45), g = abitanti(w, v), prima = v.pan; v.pan += (t - v.pan) * (t > v.pan ? 0.5 : 0.22); if (v.pan < 0.01) v.pan = 0; s += v.pan * g.length; n += g.length;
    const spinta = v.pan * -5 + (attivita(w) - 1) * 9; v.umore = lim(v.umore + spinta, 0, 100);
    if (v.pan > 0.45 && prima <= 0.45 && w.t - (v.panT ?? -1e9) > ANNO * 6) { v.panT = w.t; racconta(w, 'moneta', M.pan > 0.4 ? 2 : 3, uno(w, [`A ${v.nome} il pane al mattino costa una cosa e la sera un'altra. Chi ha soldi corre a spenderli, prima che valgano meno.`, `Panico a ${v.nome}: davanti ai depositi si fa la fila, e chi arriva tardi trova i prezzi riscritti.`, `A ${v.nome} una vita di risparmi compra un sacco di farina. Ieri ne comprava dieci.`]), centro(v), 0, { tit: `Panico a ${v.nome}` }); }
    if (v.pan > 0.6 && prob(w, 0.12)) tumulto(w, R, v, B);
  }
  M.pan = n ? s / n : 0; const t = 0.92 - M.pan * 0.95 - Math.max(0, -M.inf - 0.04) * 1.5 + (B && M.conv ? 0.06 : 0); M.fid += (lim(t, 0, 1) - M.fid) * (t < M.fid ? 0.16 : 0.05); if (M.fid > 0.97) M.fid = 0.97;
  if (M.morta) { if (w.t - M.morta > ANNO * 3 && M.pan < 0.15 && M.fid > 0.42) { M.morta = 0; racconta(w, 'moneta', 2, `Piano piano ${valuta(w, 2)} e bilance tornano sui banchi. Nessuno ha dimenticato, ma scambiare capre con vasi è più faticoso.`); } }
  else if (M.fid < 0.14) { M.morta = w.t; racconta(w, 'moneta', 3, `Al mercato nessuno accetta più ${valuta(w, 2)}. Con le monete giocano i bambini, e una capra torna a valere tre vasi.`, B ? { x: B.x, y: B.y } : centro(l[0]), 0, { tit: 'Si torna al baratto' }); }
  // i prezzi che scendono sembrano un regalo, e invece fermano tutto
  if (M.inf < -0.05 && w.t - (M.defT ?? -1e9) > ANNO * 25) { M.defT = w.t; racconta(w, 'moneta', 2, 'I prezzi scendono, e tutti aspettano che scendano ancora. Così nessuno compra, e le botteghe chiudono prima del tramonto.', centro(uno(w, l)), 0, { tit: 'Nessuno compra' }); }
}
function tumulto(w, R, v, B) {
  const g = abitanti(w, v), qui = B && B.v === v.id, presidio = qui ? (B.gu || []).filter(Boolean).length : 0;
  if (qui && presidio >= 2 && prob(w, 0.75)) { racconta(w, 'moneta', 2, `La folla arriva fino alla porta della banca di ${v.nome}. Le guardie non si spostano, e nemmeno la folla, fino a sera.`, { x: B.x + 1, y: B.y + 2 }); return; }
  for (const r of R.elRisorse) if (r.tipo === 'cibo' && v.m[r.id]) v.m[r.id] *= 0.88; let n = 0; for (const p of g) if (n < 6 && eta(w, p) > 15 && p.st !== 'dorme') { emo(w, p, 'u_fulmine', 90); n++; }
  const c = w._.id.get(v.capo); if (c && v.pan > 0.75 && prob(w, 0.25)) { v.capo = 0; c.bio.push({ t: w.t, s: 'perde il comando per colpa dei prezzi' }); racconta(w, 'governo', 3, `A ${v.nome} danno la colpa a ${c.nome}: il pane costa troppo, e qualcuno deve pagare. Da oggi comanda qualcun altro.`, centro(v), c.id, { tit: `Rivolta a ${v.nome}` }); }
  else racconta(w, 'moneta', 1, `A ${v.nome} spariscono sacchi interi dai depositi, in pieno giorno.`, centro(v));
}

// ---- la banca centrale ----
const saggio = (w, k) => destino(w, 'gov:' + k); // certi governatori ci vedono lungo, altri no
function governa(w, R, B, l, Y, S) {
  const M = w.mon; M.y0 ??= Y; M.cresce += (lim(Math.log(Y / M.y0) * 4, -0.1, 0.1) - M.cresce) * 0.15; M.y0 = Y; M.par ??= M.px; M.oro ||= S * 0.45 / M.par; // con il cambio in oro una moneta vale sempre lo stesso peso: stampare troppo svuota il caveau
  const meta = M.conv ? 0 : OBIETTIVO;
  if (!M.mano) { // decide il governatore: alza il tasso quando i prezzi corrono, stampa quanto basta alle cose nuove
    const occhio = 0.6 + saggio(w, Math.floor(w.t / ANNO / 25)) * 0.8, t = NATURALE + (M.att - meta) * 1.6 * occhio + (M.inf - M.att) * 0.5; M.tasso += (lim(t, 0, 0.6) - M.tasso) * 0.4;
    M.stampa = lim(meta - (M.inf - meta) * 0.6 * occhio, -0.12, 0.09); M.chiuso = M.chiuso > w.t ? M.chiuso : 0;
  }
  if (M.conv && copertura(w) < 0.15) { M.conv = false; M.fid = Math.max(0, M.fid - 0.2); if (M.chiede?.k === 'oro') M.chiede = null; racconta(w, 'moneta', 3, 'In banca l\'oro non basta più per tutti. Da oggi una moneta vale solo perché tutti ci credono.', { x: B.x + 1, y: B.y + 2 }, 0, { tit: 'Finisce l\'oro' }); }
  M.oro += (S * 0.45 / (M.conv ? M.par : M.px) - M.oro) * (M.conv ? 0.004 : 0.01); emetti(w, l, S * (Math.pow(Math.max(0.05, 1 + M.stampa + crescita(M)), 0.25) - 1), B.v);
}
// i soldi nuovi non arrivano a tutti insieme: chi li riceve per primo compra ancora ai prezzi di ieri
function emetti(w, l, n, dove) { if (!n) return; let S = 0; for (const v of l) S += v.soldi; const primi = n > 0 ? l.find((v) => v.id === dove) : null, q = primi ? n * 0.25 : 0; if (primi) primi.soldi += q; for (const v of l) v.soldi = Math.max(1e-9, v.soldi + (n - q) * v.soldi / S); }
// qualcuno bussa alla banca: se non rispondi entro un anno decide il governatore
export const DOMANDE = {
  guerra: { s: (v) => `${v.nome} è in guerra e le paghe dei soldati sono finite. Chiede alla banca di stampare.`, si: 'Stampa', no: 'Rifiuta' },
  fame: { s: (v) => `A ${v.nome} i granai sono vuoti. Chiede un prestito per comprare da mangiare fuori.`, si: 'Presta', no: 'Rifiuta' },
  opere: { s: (v) => `${v.nome} vuole costruire in grande, e chiede denaro a buon mercato.`, si: 'Concedi', no: 'Rifiuta' },
  oro: { s: () => 'Troppa gente viene a cambiare le monete in oro. Il governatore vorrebbe sospendere il cambio.', si: 'Sospendi', no: 'Continua a pagare' },
};
function sportello(w, R, B, l) {
  const M = w.mon, q = M.chiede; if (q) { if (w.t > q.fine) rispondi(w, R, q.k === 'fame' ? prob(w, 0.7) : q.k === 'oro' ? M.pan > 0.5 : prob(w, 0.25 + (1 - saggio(w, q.t)) * 0.3), true); return; }
  if (w.t - M.chiesto < ANNO * 5) return; let k = null, v = null; const og = l.filter((v) => inGuerra(w, v).length), fam = l.filter((v) => (v._gc ?? 2) < 0.6);
  if (M.conv && M.pan > 0.4 && prob(w, 0.4)) { k = 'oro'; v = l.find((v) => v.id === B.v); } else if (og.length && prob(w, 0.12)) { k = 'guerra'; v = uno(w, og); } else if (fam.length && prob(w, 0.2)) { k = 'fame'; v = uno(w, fam); } else if (prob(w, 0.03)) { k = 'opere'; v = uno(w, l); } if (!k || !v) return;
  M.chiede = { k, v: v.id, t: w.t, fine: w.t + ANNO }; racconta(w, 'moneta', w.modo === 'reale' || k === 'opere' ? 2 : 3, DOMANDE[k].s(v), { x: B.x + 1, y: B.y + 2 }, 0, { tit: 'Bussano alla banca', bk: 1 });
}
export function rispondi(w, R, si, sola) {
  const M = w.mon, q = M?.chiede, B = sede(w); if (!q) return false; M.chiede = null; M.chiesto = w.t; const v = w._.vil.get(q.v); if (!v || v.soldi === undefined || !B) return false; const l = vivi(w), S = M.massa || 1, dove = { x: B.x + 1, y: B.y + 2 };
  if (q.k === 'guerra') { if (si) { emetti(w, l, S * 0.1, 0); v.soldi += S * 0.08; v.umore = Math.min(100, v.umore + 8); racconta(w, 'moneta', 2, `La banca paga i soldati di ${v.nome} con monete appena fatte. Prima o poi il conto arriva a tutti.`, dove); } else { v.umore = Math.max(0, v.umore - 8); racconta(w, 'moneta', 2, `La banca dice di no a ${v.nome}. I soldati restano senza paga, i prezzi restano dove sono.`, dove); } }
  if (q.k === 'fame') { if (si) { const n = S * 0.03; v.soldi += n; const o = l.filter((o) => o !== v).sort((a, b) => (b._gc ?? 0) - (a._gc ?? 0))[0]; if (o) for (const r of R.elRisorse) if (r.tipo === 'cibo' && o.m[r.id] > 6) { const c = o.m[r.id] * 0.25; o.m[r.id] -= c; deposita(w, R, v, r.id, c); paga(w, v, o, c * r.cibo * 0.8 * o.px); } v.umore = Math.min(100, v.umore + 6); racconta(w, 'moneta', 2, `Con i soldi della banca ${v.nome} compra grano dai vicini. Per quest'anno si mangia.`, centro(v)); } else { v.umore = Math.max(0, v.umore - 10); racconta(w, 'moneta', 2, `La banca non presta niente a ${v.nome}. Lì se lo ricorderanno.`, centro(v)); } }
  if (q.k === 'opere') { if (si) { v.soldi += S * 0.04; M.cred += 0.15; for (const r of ['legno', 'pietra']) if (R.risorse[r]) deposita(w, R, v, r, 30); v.umore = Math.min(100, v.umore + 5); racconta(w, 'moneta', 1, `A ${v.nome} si costruisce a debito. Per ora sono tutti contenti.`, centro(v)); } else racconta(w, 'moneta', 1, `A ${v.nome} i progetti restano sulla carta.`, centro(v)); }
  if (q.k === 'oro') { if (si) { M.conv = false; M.fid = Math.max(0, M.fid - 0.12); M.oro *= 1.1; racconta(w, 'moneta', 3, 'La banca non cambia più le monete in oro. Chi le ha in tasca deve crederci e basta.', dove, 0, { tit: 'Finisce l\'oro' }); } else { M.oro *= 0.55; M.fid = Math.min(0.97, M.fid + 0.08); racconta(w, 'moneta', 2, 'La banca paga in oro chiunque si presenti. La fila si accorcia, il caveau anche.', dove); } }
  if (sola) M.sola = w.t; return true;
}
// togliere gli zeri: funziona solo se intanto si smette di stampare
function riforma(w, R, B, l) { const M = w.mon; if (M.mano || !B) return; if ((M.px > 500 && M.pan < 0.3) || (M.morta && w.t - M.morta > ANNO * 2 && M.inf < 0.25)) moneteNuove(w); }
export function moneteNuove(w) {
  const M = w.mon, B = sede(w); if (!M || !B) return false; const k = M.px, l = vivi(w), sano = M.stampa < 0.12; M.nuova++; M.cambi = [...(M.cambi || []), [w.t, k]].slice(-30);
  for (const p of w.gente) { if (p.soldi) p.soldi /= k; if (p.conto) p.conto /= k; } for (const v of w.villaggi) if (v.soldi !== undefined) { v.soldi /= k; v.px /= k; if (v.teso) v.teso /= k; } M.massa /= k; if (M.conv) M.oro *= (M.par ?? k) / k; M.px = 1; M.par = 1; for (const q of M.storia) { q[1] = +(q[1] / k).toPrecision(5); q[3] = +(q[3] / k).toPrecision(5); }
  if (sano) { M.fid = Math.min(0.9, M.fid + 0.35); M.att *= 0.3; M.inf *= 0.4; M.morta = 0; for (const v of l) { v.inf *= 0.3; v.pan *= 0.5; } } else M.fid = Math.max(0, M.fid - 0.05);
  racconta(w, 'moneta', 3, `La banca ritira le vecchie monete e ne dà di nuove: ${k >= 2 ? `una vale quanto ${Math.round(k).toLocaleString('it-IT')} di prima` : 'stesso valore, altra faccia'}. ${sano ? 'Stavolta promette di farne poche.' : 'Ma le presse non si sono mai fermate.'}`, { x: B.x + 1, y: B.y + 2 }, 0, { tit: 'Monete nuove' }); return true;
}
// Le leve di chi guarda. Ognuna fa quello che farebbe davvero, con i suoi tempi.
// le fermate che si toccano nella scheda
export const FERME = { tasso: [[0, 'Regalato'], [0.02, 'Basso'], [0.04, 'Giusto'], [0.1, 'Alto'], [0.25, 'Durissimo']], stampa: [[-0.15, 'Ritira'], [-0.05, 'Poche'], [0, 'Giuste'], [0.25, 'Tante'], [1.5, 'A valanga']] };
export const fermata = (M, k) => FERME[k].reduce((b, q, i, l) => (Math.abs(Math.log(1.2 + q[0]) - Math.log(1.2 + M[k])) < Math.abs(Math.log(1.2 + l[b][0]) - Math.log(1.2 + M[k])) ? i : b), 0);
// quando la banca parla la gente ascolta, e comincia subito a comportarsi di conseguenza
function annuncio(w, B) { const M = w.mon, f = prevedi(w, 5).at(-1); M.att += (f[2] - M.att) * 0.35 * M.fid; M.detto = w.t; let n = 0; for (const p of w.gente) if (n < 12 && !p.morto && !p.dentro && p.st !== 'dorme' && dist(p.x, p.y, B.x + 2, B.y + 3) < 11) { emo(w, p, f[2] > 0.12 ? 'mv_buco' : f[2] < -0.04 ? 'mo_sacco' : 'mv_dono', 100); n++; } }
export const PASSI_T = [0, 0.01, 0.02, 0.04, 0.06, 0.09, 0.13, 0.2, 0.3, 0.45, 0.6], PASSI_S = [-0.3, -0.15, -0.05, 0, 0.02, 0.05, 0.1, 0.25, 0.6, 1.5, 3];
const scatto = (l, x, d) => { let b = 0; l.forEach((q, i) => { if (Math.abs(q - x) < Math.abs(l[b] - x)) b = i; }); if (d > 0 && l[b] > x + 1e-9 || d < 0 && l[b] < x - 1e-9) return l[b]; return l[lim(b + d, 0, l.length - 1)]; };
export function leva(w, R, k, d) {
  const M = w.mon, B = sede(w); if (!M || !B || w.modo === 'reale') return false; const dove = { x: B.x + 1, y: B.y + 2 };
  if (k === 'mano') { M.mano = d ? 1 : 0; return true; } if (k === 'tasso=' || k === 'stampa=') { const c = k.slice(0, -1); M.mano = 1; M[c] = FERME[c][lim(d, 0, 4)][0]; annuncio(w, B); return true; } if (k === 'aiuti') { M.aiuti = M.aiuti ? 0 : 1; racconta(w, 'moneta', 2, M.aiuti ? 'La banca apre un conto per chi è rimasto indietro: soldi alle città che non ce la fanno, finché non si rialzano.' : 'La banca chiude il conto degli aiuti. Da oggi ognuno fa con quello che ha.', dove); return true; } if (k === 'si' || k === 'no') return rispondi(w, R, k === 'si');
  if (k === 'tasso' || k === 'stampa') { M.mano = 1; M[k] = scatto(k === 'tasso' ? PASSI_T : PASSI_S, M[k], d); annuncio(w, B); return true; }
  if (k === 'oro') { M.mano = 1; const c = copertura(w); if (!M.conv && c < 0.2) return 'oro'; M.conv = !M.conv; if (M.conv) M.par = M.px; M.fid = lim(M.fid + (M.conv ? 0.1 : -0.1), 0, 0.97); racconta(w, 'moneta', 2, M.conv ? 'La banca riapre il caveau: chi vuole può cambiare le monete in oro.' : 'La banca non cambia più le monete in oro. Chi le ha in tasca deve crederci e basta.', dove); return true; }
  if (k === 'chiudi') { if (M.chiuso > w.t) { M.chiuso = 0; return true; } M.chiuso = w.t + STAGIONE; for (const v of vivi(w)) { v.pan *= 0.6; v.umore = Math.max(0, v.umore - 5); } M.pan *= 0.6; M.fid = Math.max(0, M.fid - 0.06); racconta(w, 'moneta', 2, 'La banca chiude gli sportelli per una stagione. Senza soldi in mano si urla di meno, ma non si compra niente.', dove); return true; }
  if (k === 'nuove') return moneteNuove(w); return false;
}
export const copertura = (w) => { const M = w.mon; return M.oro * (M.conv ? M.par ?? M.px : M.px) / Math.max(1e-9, M.massa); };

// ---- i poteri: soldi dal cielo, soldi che spariscono ----
export function piovono(w, R, v, x, y, segno) {
  const M = w.mon; if (!M) return 'moneta'; if (!usa(w, v)) return 'moneta';
  if (segno > 0) { v.soldi += v.soldi * 0.6 + M.massa * 0.06; for (let k = 0; k < 5; k++) magia(w, 'oro', x + rf(w, -2.4, 2.4), y + rf(w, -1.6, 1.6)); } else v.soldi *= 0.55; let n = 0; for (const p of abitanti(w, v)) if (n < 14 && p.st !== 'dorme' && dist(p.x, p.y, x, y) < 12) { emo(w, p, segno > 0 ? 'mv_dono' : 'mv_buco', 120); n++; }
  if (w.t - (v.piov ?? -1e9) > ANNO) { v.piov = w.t; racconta(w, 'potere', 2, segno > 0 ? `A ${v.nome} piovono ${valuta(w, 2)}. Per un giorno sono tutti ricchi.` : `A ${v.nome} le borse si svegliano più leggere. Nessuno è entrato, eppure manca quasi metà del denaro.`, centro(v)); } return true;
}
// un villaggio preso con le armi: chi vince porta via la cassa
export function sacco(w, A, B) { if (!usa(w, A) || !usa(w, B)) return; const n = B.soldi * 0.35; B.soldi -= n; A.soldi += n; if (B.teso > 0) { A.teso = (A.teso || 0) + B.teso; } B.teso = 0; }

// ---- dove nasce la banca: una sola in tutto il mondo ----
export function cercaSede(w, R) {
  const M = w.mon; if (!M) return; const v0 = M.sede && w._.vil.get(M.sede); if (v0 && abitanti(w, v0).length > 5 && v0.sa.banca_centrale) { if (!sede(w)) v0.banca = 1; const B = sede(w); if (B && !M.fond) { M.fond = w.t; M.cred = 0.5; M.att = Math.min(M.att, 0.3); if (!M.prima) { M.prima = w.t; racconta(w, 'moneta', 3, `A ${v0.nome} apre la banca di tutti. Da oggi le monete nascono da una porta sola, e davanti alla porta c'è sempre qualcuno armato.`, { x: B.x + 1, y: B.y + 2 }, 0, { tit: 'La banca centrale' }); } } return; }
  const c = w.villaggi.filter((v) => v.sa.banca_centrale && usa(w, v) && abitanti(w, v).length > 11).sort((a, b) => b.soldi - a.soldi)[0]; if (!c) return; const prima = M.sede; M.sede = c.id; for (const e of w.edifici) if (e.k === 'banca_centrale' && e.v !== c.id) e.hp = 0;
  if (prima) racconta(w, 'moneta', 3, `La banca non ha più una casa. Le monete non possono restare orfane, e tocca a ${c.nome} tenerle.`, centro(c), 0, { tit: `La banca passa a ${c.nome}` });
}
