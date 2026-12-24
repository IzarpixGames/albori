// Come si veste e come costruisce ogni popolo, e come cambia nei secoli. Solo disegno: la simulazione non ne sa niente.
import { ANNO, eta } from '../sim/base.js';
import { cultura } from '../sim/culture.js';
const H = (n) => { n = Math.imul(n ^ (n >>> 15), 0x2c1b3c6d); n = Math.imul(n ^ (n >>> 12), 0x297a2d39); return ((n ^ (n >>> 15)) >>> 0) / 4294967296; };
// null = le case e gli abiti dei primi tempi del gioco, che restano uno degli stili possibili
export const STILI = { bosco: ['felci', 'graticci', 'corteccia', 'pagode', null], gelo: ['fiordi', 'yurte', null], sabbia: ['fango', 'terrazze', null], riva: ['palafitte', 'calce', null] };
export const EPOCHE = { 4: 'vapore', 5: 'elettrica', 6: 'citta', 7: 'rete', 8: 'domani', 9: 'orbita', 10: 'stelle' };
const epoca = (era) => EPOCHE[Math.min(10, era)];
// vicini della stessa cultura prendono stili diversi: si va a turno, partendo da un punto che dipende dal mondo
let cW = null, cN = -1, cM = new Map();
export function stileDi(w, v) {
  if (!v) return null; if (cW !== w || cN !== w.villaggi.length) { cW = w; cN = w.villaggi.length; cM = new Map(); const turno = {}; for (const o of w.villaggi) { const l = STILI[o.cul] || STILI.bosco, t = (turno[o.cul] = (turno[o.cul] ?? Math.floor(H((w.semeTerra | 0) + l.length) * l.length)) + 1); cM.set(o.id, l[t % l.length]); } }
  const s = v.stile !== undefined && v.stile !== null && cM.has(v.stile) ? v.stile : v.id; return cM.get(s) ?? null;
}
const verso = (v) => (v.cul === 'sabbia' || v.cul === 'riva' ? 's' : 'n');
// un'epoca nuova non arriva da un giorno all'altro: ogni casa e ogni persona ha il suo momento
const eraDi = (w, v, id, anni) => { let e = v.era; if (e >= 1 && v.eraT !== undefined && H(id * 5 + 1) * anni > (w.t - v.eraT) / ANNO) e--; return e; };

const ST = { riparo: [0], tenda: [0], capanna: [1, 2], casa_legno: [3, 4, 3], casa_pietra: [5, 6], casa_borgo: [6, 7, 8], casa_mattoni: [8, 9, 10], palazzina: [9, 10], cerchio: [11], deposito: [12], officina: [13], forno: [14], fornace: [15], erborista: [16], mercato: [17], tempio: [18], consiglio: [19], pozzo: [20], torre: [21], biblioteca: [22], fonderia: [23], forgia: [23] };
const EM = { riparo: [0, 1], tenda: [0, 1, 2], capanna: [0, 1, 2, 3], casa_legno: [1, 2, 3, 4, 5], casa_pietra: [2, 3, 4, 5, 0], casa_borgo: [3, 4, 5, 6], casa_mattoni: [6, 7, 5], palazzina: [7, 8, 9], palazzo: [6, 7, 8, 9, 10], casa_rete: [7, 8, 9, 10], casa_viva: [6, 8, 9, 10], modulo: [6, 7, 9, 10], casa_luce: [7, 8, 9, 10], cerchio: [11], deposito: [12], officina: [13], forno: [14], fornace: [23], centrale: [15], ospedale: [16], erborista: [16], mercato: [17], tempio: [18], consiglio: [19], pozzo: [20], torre: [21], trasmettitore: [21], biblioteca: [22], stamperia: [13], universita: [22], fonderia: [23], forgia: [23], fabbrica: [23] };
// nel calendario lungo ogni secolo ha le sue tavole (se_01..se_20): case, luoghi, oggetti, vestiti. Il resto lo mettono la cultura e l'epoca
export const foglioSec = (w, v, id, anni = 25) => { if (v?.sec === undefined) return null; let c = v.sec; if (c > 0 && H(id * 7 + 3) * anni > (w.t - v.secT) / ANNO) c--; return [`se_${String(Math.min(20, c + 1)).padStart(2, '0')}_`, c]; };
export const nomeEd = (w, v, e, d) => (d.nomi ? d.nomi[Math.min(19, foglioSec(w, v, e.id)?.[1] ?? 9)] : d.nome);
// la banca centrale cambia faccia ogni cinquant'anni, il Braciere ogni secolo
export const etaBanca = (w) => Math.max(0, Math.min(47, w.cal ? Math.floor((w.t / ANNO - 100) / 50) : Math.round((Math.max(0, ...w.villaggi.map((v) => v.era || 0))) * 4.6)));
// le città prese cambiano una casa alla volta, dal Braciere in fuori
const N = (p, ...l) => l.flatMap((q) => (Array.isArray(q) ? Array.from({ length: q[1] - q[0] + 1 }, (_, i) => p + (q[0] + i)) : [p + q]));
const ALC = { al: { cuore: 'al_12', g: N('al_', [0, 7], 9, 10, 11, 13, 16, 17), q: N('al_', 8, 14, 15, [19, 22]), poi: 'al_23' }, mo: { cuore: 'mz_7', g: N('mz_', [0, 6], 10), q: N('mz_', 8, 9, 11), poi: 'mz_6' }, de: { cuore: 'mz_19', g: N('mz_', [12, 18]), q: N('mz_', 20, 21, 23), poi: 'mz_18' },
  ro: { cuore: 'ro_12', g: N('ro_', [0, 11], [13, 17]), q: N('ro_', [18, 22]), poi: 'ro_23' }, lu: { cuore: 'lu_12', g: N('lu_', [0, 11], [13, 17]), q: N('lu_', [18, 22]), poi: 'lu_23' }, fa: { cuore: 'nb_6', g: N('nb_', [0, 5], [7, 9]), q: N('nb_', 10, 11), poi: 'nb_3' }, pa: { cuore: 'nb_18', g: N('nb_', [12, 17], 20, 21), q: N('nb_', 19, 22, 23), poi: 'nb_17' },
  // le città che gli alieni fondano da zero: una tutta di vetro e luce, una di cupole nella sabbia e astronavi
  af: { cuore: 'af_12', g: N('af_', [0, 11], [13, 17]), q: N('af_', [18, 23]), poi: 'af_4' }, aw: { cuore: 'aw_19', g: N('aw_', [0, 17]), q: N('aw_', 18, [20, 23]), poi: 'aw_3' } };
function presa(D, v, e, d) { const r = v.al.r, Z = (r === 'al' && (v.al.nat || v.id % 3 === 0) && ALC[v.id % 2 ? 'af' : 'aw']) || ALC[r], h = H(e.id * 7 + 3), n = v.al.nat ? 1 : v.al.n; if (!Z || d.piano || d.corsa) return null; if (e.k === 'braciere' || d.centro) return D.a[Z.cuore] ? Z.cuore : ALC.al.cuore; if (h > n + 0.22) return null; if (h > n) return Z.poi; const l = (e.w || 3) > 1 && (d.letti || H(e.id * 3) < 0.6) ? Z.g : Z.q; return l[Math.floor(H(e.id * 5 + 1) * l.length)]; }
// la città dei maghi non ha due case uguali; chi serve a tutti ha la sua: bacchette, pozioni, libri, scuola, gufi, mercato
const MAGO = { forno: 41, erborista: 13, officina: 12, forgia: 12, biblioteca: 14, universita: 15, stamperia: 14, mercato: 17, tempio: 8, torre: 6, osservatorio: 8, consiglio: 15, pozzo: 20, deposito: 16, ospedale: 13, mulino: 11, cp_torre_mago: 9, cp_scuola_a: 15, cp_scuola_m: 15, cp_locanda: 4, cp_tribunale: 36, cp_posta: 16, banca: 38 };
const SCU = { mfuoco: 32, mgelo: 31, mbosco: 33, mstelle: 30, mombra: 34, mlampo: 8, mluna: 8, mferro: 35 };
function maga(D, v, e, d) { if (d.piano || d.svago || d.centro || d.meraviglia || d.gov !== undefined) return null; let k; if (d.id === 'braciere') k = 15; else if (d.letti) k = H(e.id * 11 + 5) < 0.14 && v.scu ? SCU[v.scu] : [0, 1, 2, 3, 4, 5, 6, 7, 9, 10, 24, 25, 26, 27, 28, 29][Math.floor(H(e.id * 13 + 7) * 16)]; else k = MAGO[d.id] ?? ((e.w || 2) < 2 ? [18, 19, 20, 22, 43, 45][Math.floor(H(e.id * 5) * 6)] : [11, 16, 21, 23, 36, 37, 38, 39, 40, 41][Math.floor(H(e.id * 5) * 10)]); return D.a['mc_' + k] ? 'mc_' + k : null; }
// ogni governo ha il suo palazzo, il suo monumento, la sua casa pubblica e la sua insegna; dopo il vapore cambiano faccia
export function delGoverno(v, riga, moderno) { const g = v?.gov || 0, c = g <= 3 ? 0 : g <= 8 ? g - 3 : g - 9; return `gv_${g <= 8 ? (moderno ? 'c' : 'a') : moderno ? 'd' : 'b'}_${riga * 6 + (g > 13 ? 5 : c)}`; }
export const moderna = (v) => (v?.sec !== undefined ? v.sec >= 18 : (v?.era || 0) >= 5);
// l'architettura del popolo la decide il motore (js/sim/rami.js): v.ra adesso, v.ra0 prima; '' = le case di sempre
// il primo foglio fino al Seicento, il secondo dopo; una casa alla volta, in trent'anni
const foglioLon = (w, v, id, anni = 30) => { if (!v || (v.era || 0) < 1) return null; const r = H(id * 17 + 5) * anni > (w.t - (v.raT ?? w.t)) / ANNO ? v.ra0 : v.ra; if (!r) return null; const c = foglioSec(w, v, id)?.[1] ?? [0, 3, 6, 10, 14, 17, 18, 19, 20][v.era || 0]; return [r, c >= 16 ? 1 : 0, c]; };
const SERVE = { forno: 12, erborista: 12, officina: 13, fornace: 13, forgia: 13, fonderia: 13, stamperia: 13, deposito: 13, mercato: 14, biblioteca: 15, universita: 15, cp_scuola_a: 15, cp_scuola_m: 15, cp_locanda: 16, cp_ristorante: 16, tempio: 17, cp_chiesetta: 17, cp_monastero: 17 };
function diLontano(D, w, v, e, d) {
  if (d.piano || d.svago || d.centro || d.meraviglia || d.mondo || d.gov !== undefined || d.id === 'braciere') return null; const sr = d.letti ? null : d.luogo === 2 ? 16 : SERVE[d.id]; if (!d.letti && sr === undefined) return null; const F = foglioLon(w, v, e.id); if (!F || F[2] >= 20 && H(e.id * 5 + 9) < 0.45 || H(e.id * 19 + 3) > (d.letti ? 0.8 : sr === 13 ? 0.4 : 0.75)) return null;
  const k = d.letti ? (d.letti >= 9 ? 6 : 0) + Math.floor(H(e.id * 13 + 7) * 6) : sr, n = `ra_${F[0]}_${F[1]}_${k}`; return D.a[n] ? n : null;
}
export function casa(D, w, v, e, d) {
  if (v?.al) { const n = presa(D, v, e, d); if (n && D.a[n]) return n; }
  if (d.gov !== undefined) { const n = delGoverno(v, d.gov, moderna(v)); return D.a[n] ? n : d.sprite; }
  if (v?.mag) { const n = maga(D, v, e, d); if (n) return n; }
  if (d.mondo) { const n = 'mo_s_' + etaBanca(w); return D.a[n] ? n : d.sprite; }
  if (d.id === 'braciere') { const S = foglioSec(w, v, e.id), c = S ? S[1] : Math.min(21, (v?.era || 0) * 2), n = 'mo_c_' + (c > 5 && c < 15 && v?.cul === 'gelo' ? 22 : c > 5 && c < 15 && v?.cul === 'riva' && e.id % 2 ? 23 : c >= 20 ? 20 + (e.id % 2) : c); return D.a[n] ? n : d.sprite; }
  { const n = diLontano(D, w, v, e, d); if (n) return n; }
  const S = foglioSec(w, v, e.id); if (d.luogo !== undefined) { const n = (S ? S[0] : 'se_10_') + (6 + d.luogo); return D.a[n] ? n : ['cp_campo_armi', 'cp_sciamano', 'cp_locanda', 'cp_teatrino', 'cp_cerchio', 'cp_guardia'][d.luogo]; }
  if (S && d.letti && H(e.id * 11 + 5) < (S[1] === 20 ? 0.3 : 0.72)) { const n = S[0] + Math.floor(H(e.id * 13 + 7) * 6); if (D.a[n]) return n; }
  if (v && !d.meraviglia) { const era = eraDi(w, v, e.id, 12), ep = era >= 4 && epoca(era), l = ep ? EM[d.id] : ST[d.id];
    if (l) { let i = l[Math.floor(H(e.id * 13 + 7) * l.length)]; if (ep) { const n = `em_${ep}_${verso(v)}_${i}`; if (D.a[n]) return n; } else { const s = stileDi(w, v); if (s && D.a[`st_${s}_${i}`]) return `st_${s}_${i}`; } } }
  if (d.svago) { const n = 'sg_' + d.id.slice(3); if (D.a[n]) return n; }
  const c = cultura(v).sprite[d.id]; return (D.a[c] && c) || d.sprite;
}
export const recinto = (D, w, v) => { const s = stileDi(w, v), n = v?.cul === 'gelo' ? 'neve' : v?.cul === 'sabbia' ? 'adobe' : s === 'pagode' ? 'bambu' : (v?.era || 0) >= 3 ? 'pietra' : (v?.era || 0) >= 2 || s === 'graticci' ? 'legno' : 'rami'; return 'rec_' + n; };

const TIPI = { uomo: 0, donna: 6, vecchio: 12, vecchia: 15, bimbo: 18, bimba: 21 };
export const tipo = (p, e) => (e < 12 ? (p.s === 'f' ? 'bimba' : 'bimbo') : e > 58 ? (p.s === 'f' ? 'vecchia' : 'vecchio') : p.s === 'f' ? 'donna' : 'uomo');
// il guardaroba di una persona: [foglio delle camminate, foglio dei gesti, variante di colore]
export function abito(D, w, p) {
  const v = w._.vil.get(p.v); if (!v) return null; const era = eraDi(w, v, p.id, 5), k = p.id % 4; if (era >= 4) { const ep = epoca(era); return D.a[`gm_${ep}_${verso(v)}_2`] ? [`gm_${ep}_${verso(v)}_`, `gn_${ep}_`, 'v' + k] : null; }
  if (era < 1) return null; const s = stileDi(w, v); return s && D.a[`ga_${s}_2`] ? [`ga_${s}_`, `gb_${s}_`, k % 2 ? 'w' + k : ''] : null;
}
// chi è una figura (mago, guardia, medico...) ha i suoi disegni: due passi, fronte, schiena, due gesti
export const peste = { su: 0 }; // la mette il pittore: durante la peste chi cura gira in nero, col becco
export const figura = (D, p, e) => (peste.su && p.me === 'cura' && e > 15 && D.a[`pn_${p.s}_2`] ? `pn_${p.s}_` : p.fi && e > 15 && D.a[`fi_${p.fi}_${p.s}_2`] ? `fi_${p.fi}_${p.s}_` : null);
// i grandi vestono quasi tutti alla moda del loro secolo: due passi e il fronte (schiena e gesti usano gli stessi)
const SEC_ERA = ['01', '04', '07', '10', '15', '17', '18', '19']; // i mondi vecchi non hanno il secolo: si guarda l'epoca
export function abitoSec(D, w, p, e = eta(w, p)) { const v = w._.vil.get(p.v), S = foglioSec(w, v, p.id, 8) || (v && v.era > 0 && v.era < 8 ? [`se_${SEC_ERA[v.era]}_`] : null); if (!S || H(p.id * 3 + 11) > 0.84) return null;
  { const F = H(p.id * 29 + 7) < 0.74 && foglioLon(w, v, p.id, 18); if (F) { const c = p.s === 'f' ? 4 : 0, b = `rp_${F[0]}_${F[1]}_${c + (e < 16 ? 3 : e > 58 ? 2 : p.id % 2)}_`; if (e > 3 && D.a[b + '2']) return b; } }
  const f = p.s === 'f', pg = S[0].replace('se_', 'pg_'), c = f ? 4 : 0; if (e < 16 || e > 58) { const b = `${pg}${c + (e < 16 ? 3 : 2)}_`; return e > 3 && D.a[b + '2'] ? b : null; } const q = Math.floor(H(p.id * 7 + 23) * 3); if (q < 2 && D.a[`${pg}${c + q}_2`]) return `${pg}${c + q}_`; const b = S[0] + (p.s === 'f' ? 's' : 'r'); return D.a[b + '2'] ? b : null; }
// da dietro e da davanti al passo: sc_ (fermo di spalle, passo di spalle, passo di fronte), oppure vs_ (una posa sola); l'altro piede è lo stesso disegno con le gambe girate
function lati(D, b, n, tin = '') {
  const m = /^(f|b)_p\d_\w+?_(a|b)$/.exec(n), s = !m && /^s_p\d_/.test(n); if (!m && !s) return null; const sc = `sc_${b}${s ? 0 : m[1] === 'b' ? 1 : 2}`, vs = `vs_${b}_${s || m[1] === 'b' ? 'su' : 'giu'}`.replace(/__(su|giu)$/, '_2_$1'), z = D.a[sc] ? sc : D.a[vs] ? vs : null; if (!z) return null; return D.tinto(z, tin + (m && m[2] === 'b' ? (z === sc ? 'g' : 'm') : '')) || z;
}
function vestiFigura(D, b, n) {
  { const z = lati(D, b, n); if (z) return z; }
  const RI = [0, 1, 2, 2, 2, 2], q = (i, m) => { const z = D.a[b + i] ? b + i : b + RI[i]; return (m && D.tinto(z, 'm')) || z; }; let m; if ((m = /^(w|k|t)_\w+?_(a|b)$/.exec(n))) return q(m[2] === 'a' ? 0 : 1); if (/^p\d_/.test(n)) return q(2); if ((m = /^(f|b)_p\d_\w+?_(a|b)$/.exec(n))) return q(m[1] === 'f' ? 2 : 3, m[2] === 'b');
  if (/^s_p\d_/.test(n)) return q(3); if (/^g_p\d_\w+?_(prega|siede|parla)$/.test(n)) return q(2); if (/^g_p\d_/.test(n)) return q(n.endsWith('_b') ? 5 : 4); if (/^l_\d_|^x_balla_/.test(n)) return q(n.endsWith('a') ? 0 : 1); return n;
}
const GESTI = { prega: 0, siede: 1, parla: 2, saluta: 3, lotta: 4 };
// prende il nome di un disegno dei primi tempi e restituisce lo stesso gesto con l'abito di chi lo fa
export function vesti(D, w, p, n, e = eta(w, p)) {
  const F = figura(D, p, e); if (F) return vestiFigura(D, F, n);
  const Z = abitoSec(D, w, p, e); if (Z) return vestiFigura(D, Z, n);
  const a = abito(D, w, p); if (!a) return n; const t = TIPI[tipo(p, e)], f = p.s === 'f', fine = (foglio, i, m) => { const b = foglio + i; return D.a[b] ? D.tinto(b, a[2] + (m ? 'm' : '')) || b : n; }; let m;
  if (t >= 12) { const z = lati(D, a[0] + (t + 2), n, a[2]); if (z) return z; }
  if ((m = /^w_p\d_\w+?_(a|b)$/.exec(n))) return fine(a[0], t + (m[1] === 'a' ? 0 : 1));
  if (/^p\d_/.test(n)) return fine(a[0], t + 2);
  if ((m = /^f_p\d_\w+?_(a|b)$/.exec(n))) return t < 12 ? fine(a[0], t + 3, m[1] === 'b') : fine(a[0], t + 2);
  if ((m = /^b_p\d_\w+?_(a|b)$/.exec(n))) return t < 12 ? fine(a[0], t + 5, m[1] === 'b') : n;
  if (/^s_p\d_/.test(n)) return t < 12 ? fine(a[0], t + 4) : fine(a[0], t);
  if ((m = /^k_(corre|salta|corda)\d_(a|b)$/.exec(n))) return fine(a[0], t + (m[2] === 'a' ? 0 : 1));
  if ((m = /^t_\w+?_(a|b)$/.exec(n))) return fine(a[0], t + (m[1] === 'a' ? 0 : 1));
  if ((m = /^g_p\d_\w+?_(prega|siede|parla|saluta|lotta)(_a|_b)?$/.exec(n))) return fine(a[1], (f ? 18 : 12) + GESTI[m[1]] + (m[2] === '_b' ? 1 : 0));
  if ((m = /^l_\d_(\w+?)_(a|b)$/.exec(n))) return fine(a[1], (f ? 6 : 0) + (m[1].startsWith('ascia') ? 0 : /zappa|falce|scava/.test(m[1]) ? 2 : 4) + (m[2] === 'b' ? 1 : 0));
  if (/^x_balla_/.test(n)) return fine(a[1], (f ? 18 : 12) + (n.endsWith('a') ? 4 : 5));
  return n;
}

// ---- cambiare colore a un disegno ----
const hsl = (r, g, b) => { r /= 255; g /= 255; b /= 255; const M = Math.max(r, g, b), m = Math.min(r, g, b), l = (M + m) / 2, d = M - m; if (!d) return [0, 0, l]; const s = d / (1 - Math.abs(2 * l - 1)), h = M === r ? ((g - b) / d + 6) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4; return [h * 60, s, l]; };
const rgb = (h, s, l) => { const c = (1 - Math.abs(2 * l - 1)) * s, q = ((h % 360) + 360) % 360 / 60, x = c * (1 - Math.abs(q % 2 - 1)), m = l - c / 2, [r, g, b] = q < 1 ? [c, x, 0] : q < 2 ? [x, c, 0] : q < 3 ? [0, c, x] : q < 4 ? [0, x, c] : q < 5 ? [x, 0, c] : [c, 0, x]; return [(r + m) * 255, (g + m) * 255, (b + m) * 255]; };
const GIRI = { v0: null, v1: [62, 0.95, 1], v2: [150, 0.9, 1.04], v3: [235, 0.85, 0.94], w1: [16, 0.9, 1.05], w3: [-18, 0.95, 0.92] };
// key: c0..c7 il blu diventa il colore del popolo; v0..v3 e w1,w3 vestiti di un'altra tinta; una m in fondo specchia il disegno
export function ricolora(d, key, COLORI) {
  const c = /c(\d)/.exec(key), v = GIRI[(/[vw]\d/.exec(key) || [])[0]]; if (c) { const h = COLORI[+c[1]] || COLORI[0], R = parseInt(h.slice(1, 3), 16), G = parseInt(h.slice(3, 5), 16), B = parseInt(h.slice(5, 7), 16); for (let i = 0; i < d.length; i += 4) { if (!d[i + 3]) continue; const r = d[i], g = d[i + 1], b = d[i + 2]; if (b - r > 46 && b - g > 34) { const k = Math.min(1.08, b / 226), s = Math.min(r, g) * 0.25; d[i] = Math.min(255, R * k + s * 0.3); d[i + 1] = Math.min(255, G * k + s * 0.2); d[i + 2] = Math.min(255, B * k); } } }
  if (v) for (let i = 0; i < d.length; i += 4) { if (!d[i + 3]) continue; const [h, s, l] = hsl(d[i], d[i + 1], d[i + 2]); if (s < 0.14 || l < 0.1 || (h < 48 || h > 345)) continue; const [r, g, b] = rgb(h + v[0], s * v[1], Math.min(0.95, l * v[2])); d[i] = r; d[i + 1] = g; d[i + 2] = b; }
}
