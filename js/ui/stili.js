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
const ALC = { al: { p: 'al_', cuore: 12, g: [0, 1, 2, 3, 4, 5, 6, 7, 9, 10, 11, 13, 16, 17], q: [8, 14, 15, 19, 20, 21, 22], poi: 'al_23' }, mo: { p: 'mz_', cuore: 7, g: [0, 1, 2, 3, 4, 5, 6, 10], q: [8, 9, 11], poi: 'mz_6' }, de: { p: 'mz_', cuore: 19, g: [12, 13, 14, 15, 16, 17, 18], q: [20, 21, 23], poi: 'mz_18' } };
function presa(D, v, e, d) { const Z = ALC[v.al.r], h = H(e.id * 7 + 3), n = v.al.n; if (!Z || d.piano) return null; if (e.k === 'braciere' || d.centro) return D.a[Z.p + Z.cuore] ? Z.p + Z.cuore : null; if (h > n + 0.22) return null; if (h > n) return Z.poi; const l = (e.w || 3) > 2 ? Z.g : Z.q; return Z.p + l[Math.floor(H(e.id * 5 + 1) * l.length)]; }
export function casa(D, w, v, e, d) {
  if (v?.al) { const n = presa(D, v, e, d); if (n && D.a[n]) return n; }
  if (d.mondo) { const n = 'mo_s_' + etaBanca(w); return D.a[n] ? n : d.sprite; }
  if (d.id === 'braciere') { const S = foglioSec(w, v, e.id), c = S ? S[1] : Math.min(21, (v?.era || 0) * 2), n = 'mo_c_' + (c > 5 && c < 15 && v?.cul === 'gelo' ? 22 : c > 5 && c < 15 && v?.cul === 'riva' && e.id % 2 ? 23 : c >= 20 ? 20 + (e.id % 2) : c); return D.a[n] ? n : d.sprite; }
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
export const figura = (D, p, e) => (p.fi && e > 15 && D.a[`fi_${p.fi}_${p.s}_2`] ? `fi_${p.fi}_${p.s}_` : null);
// i grandi vestono quasi tutti alla moda del loro secolo: due passi e il fronte (schiena e gesti usano gli stessi)
const SEC_ERA = ['01', '04', '07', '10', '15', '17', '18', '19']; // i mondi vecchi non hanno il secolo: si guarda l'epoca
export function abitoSec(D, w, p, e = eta(w, p)) { const v = w._.vil.get(p.v), S = foglioSec(w, v, p.id, 8) || (v && v.era > 0 && v.era < 8 ? [`se_${SEC_ERA[v.era]}_`] : null); if (!S || H(p.id * 3 + 11) > 0.84) return null;
  const f = p.s === 'f', pg = S[0].replace('se_', 'pg_'), c = f ? 4 : 0; if (e < 16 || e > 58) { const b = `${pg}${c + (e < 16 ? 3 : 2)}_`; return e > 3 && D.a[b + '2'] ? b : null; } const q = Math.floor(H(p.id * 7 + 23) * 3); if (q < 2 && D.a[`${pg}${c + q}_2`]) return `${pg}${c + q}_`; const b = S[0] + (p.s === 'f' ? 's' : 'r'); return D.a[b + '2'] ? b : null; }
function vestiFigura(D, b, n) {
  const RI = [0, 1, 2, 2, 2, 2], q = (i, m) => { const z = D.a[b + i] ? b + i : b + RI[i]; return (m && D.tinto(z, 'm')) || z; }; let m; if ((m = /^(w|k|t)_\w+?_(a|b)$/.exec(n))) return q(m[2] === 'a' ? 0 : 1); if (/^p\d_/.test(n)) return q(2); if ((m = /^(f|b)_p\d_\w+?_(a|b)$/.exec(n))) return q(m[1] === 'f' ? 2 : 3, m[2] === 'b');
  if (/^s_p\d_/.test(n)) return q(3); if (/^g_p\d_\w+?_(prega|siede|parla)$/.test(n)) return q(2); if (/^g_p\d_/.test(n)) return q(n.endsWith('_b') ? 5 : 4); if (/^l_\d_|^x_balla_/.test(n)) return q(n.endsWith('a') ? 0 : 1); return n;
}
const GESTI = { prega: 0, siede: 1, parla: 2, saluta: 3, lotta: 4 };
// prende il nome di un disegno dei primi tempi e restituisce lo stesso gesto con l'abito di chi lo fa
export function vesti(D, w, p, n, e = eta(w, p)) {
  const F = figura(D, p, e); if (F) return vestiFigura(D, F, n);
  const Z = abitoSec(D, w, p, e); if (Z) return vestiFigura(D, Z, n);
  const a = abito(D, w, p); if (!a) return n; const t = TIPI[tipo(p, e)], f = p.s === 'f', fine = (foglio, i, m) => { const b = foglio + i; return D.a[b] ? D.tinto(b, a[2] + (m ? 'm' : '')) || b : n; }; let m;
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
