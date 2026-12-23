// Le battaglie campali: due popoli si schierano davanti al villaggio di chi si difende, si tirano addosso, si caricano, uno dei due scappa.
// Fasi: 0 marcia, 1 schieramento, 2 tiro, 3 mischia, 4 rotta (e sacco, se vince chi attacca).
// Ognuno ha un compito: i fanti fanno la prima fila e si battono a coppie, chi tira sta dietro e lancia a salve, i cavalieri girano sulle ali.
// La mischia va a ondate (b.on: 0 si combatte, 1 si torna in riga a riprendere fiato). b.fx è dove si toccano le due file.
import { armato } from './mestieri.js'; import { L, GIORNO, ANNO, rnd, rf, ri, prob, uno, lim, idx, dist, eta } from './base.js';
import { libera, percorso } from './strade.js';
import { racconta } from './cronaca.js';
import { abitanti, mod, centro, insedia, pratica } from './villaggi.js';
import { muore, ferisci, vai, muovi, emo } from './favilli.js';
import { assalto, cuore } from './braciere.js'; import { incendia } from './cielo.js'; import { occupa } from './stati.js'; import { tickLeva } from './orde.js'; import { SCUOLE, colpoMagico, gelato } from './scuole.js';

// chi scende in campo, epoca per epoca: [corpo a corpo], [da lontano], cavalleria
const TRUPPE = [
  [['clava', 'lancia'], ['fionda'], 'lanciere'], [['lancia', 'clava', 'lancia'], ['fionda', 'arco'], 'lanciere'], [['scudo', 'gladio'], ['arco', 'giavellotto'], 'lanciere'], [['cavaliere', 'alabarda'], ['balestra', 'arco'], 'paladino'],
  [['baionetta'], ['moschetto'], 'ussaro'], [['baionetta', 'granata'], ['fucile'], null], [['assalto'], ['fucile', 'razzo', 'assalto'], null], [['assalto'], ['assalto', 'razzo'], null], [['stella'], ['laser'], null], [['stella'], ['laser', 'laser', 'razzo'], null], [['stella'], ['laser'], null],
];
const PROPRI = { gelo: 'fiordo', sabbia: 'savana', riva: 'laguna', bosco: 'bambu' };
const TIRO = { fionda: [5.5, 'pietra'], giavellotto: [5, 'giavellotto'], arco: [8, 'arco'], balestra: [8, 'arco'], moschetto: [7.5, 'moschetto'], fucile: [9, 'fucile'], granata: [5, 'granata'], fiamma: [7, 'fuoco'], assalto: [8.5, 'fucile'], razzo: [10, 'razzo'], laser: [9.5, 'laser'], ...Object.fromEntries(Object.entries(SCUOLE).map(([k, d]) => [k, [d.r, k]])) };
const MACCHINE = [null, null, ['balista', 'catapulta'], ['trabucco', 'catapulta', 'ariete'], ['cannone', 'cannone'], ['obice', 'carro'], ['tank', 'razzi'], ['tank', 'drone', 'razzi'], ['robot', 'drone'], ['hover', 'canna'], ['cristallo', 'robot', 'canna']];
const SCUDI = new Set(['scudo', 'gladio', 'cavaliere', 'fiordo', 'savana', 'giavellotto']);
export const CAVALLERIA = new Set(['lanciere', 'paladino', 'ussaro', 'cammelliere']);
const e_ = (v) => Math.min(v.era, TRUPPE.length - 1);

// che armi ha chi sta di guardia davanti a una porta
export const guardiaDi = (v, p) => { if (v.era === 0) return v.sa.lancia ? 'lancia' : 'clava'; const [mi, ti] = TRUPPE[e_(v)]; return v.era > 5 ? ti[0] : mi[p.id % mi.length]; };
export function ruolo(w, v, p, i) {
  if (SCUOLE[p.fi]) return p.fi; if (p.fi === 'allievo' || p.fi === 'preside' || p.fi === 'volatore') return Object.keys(SCUOLE)[p.id % 8]; // ogni scuola di magia combatte a modo suo
  if (p.fi && i && w._.R?.figure?.[p.fi]?.compiti.includes('magia')) return 'fiamma'; // chi conosce la magia combatte con quella
  const [mi, ti, ca] = TRUPPE[e_(v)]; if (i === 0 && v.era < 2) return 'capotribu'; if (i === 0 && (v.era === 3 || v.era === 4)) return 'stendardo';
  if (ca && v.sa.cavalcare && i % 4 === 3) return v.cul === 'sabbia' && v.era >= 2 ? 'cammelliere' : ca; if (i % 5 < 2 && (v.era > 0 || v.sa.scheggiatura)) { const t = ti[p.id % ti.length]; if (t !== 'arco' || v.sa.arco || v.era > 2) return t; return 'fionda'; }
  if ((v.era === 2 || v.era === 3) && p.id % 5 < 2) return PROPRI[v.cul] || 'bambu'; return mi[p.id % mi.length];
}
const adatti = (w, v, difesa) => { const solo = armato(w, v); return abitanti(w, v).filter((p) => { if (solo && !solo.has(p)) return false; const e = eta(w, p); return p.id !== w.giu && e > 15 && e < (difesa ? 62 : 56) && p.hp > (difesa ? 35 : 45) && !p.morto && !p.nave && !p.barca && p.f?.k !== 'guerra' && !(p.malato && !difesa); }); };

// un campo aperto davanti al villaggio di chi si difende, dalla parte da cui arriva il nemico
function sito(w, R, A, B) {
  const an = Math.atan2(A.y - B.y, A.x - B.x), z = w._.zona[idx(B.x, B.y)]; let best = null, bp = 1e9;
  const vicine = w.edifici.filter((e) => Math.abs(e.x - B.x) < 48 && Math.abs(e.y - B.y) < 40); // le case coprono chi ci sta dietro: meglio un prato
  for (let k = 0; k < 170; k++) { const a = an + rf(w, -1, 1) * (0.3 + k / 60), r = rf(w, 11, k < 60 ? 20 : 30), x = Math.round(B.x + 1 + Math.cos(a) * r), y = Math.round(B.y + 1 + Math.sin(a) * r); if (x < 11 || y < 6 || x > L - 12 || y > L - 8 || w._.bl[idx(x, y)] || w._.zona[idx(x, y)] !== z) continue;
    let p = r * 0.5; for (const e of vicine) if (e.x < x + 9 && e.x + e.w > x - 8 && e.y < y + 7 && e.y + e.h > y - 4) p += R.edifici[e.k]?.piano || R.edifici[e.k]?.svago ? 4 : 14; if (p >= bp) continue; for (let b = -4; b <= 5; b++) for (let c = -9; c <= 9; c++) { const i = idx(x + c, y + b); const n = w._.nodoA.get(i); if (n) p += R.nodi[n.k]?.albero ? 3 : 0.7; else if (w._.bl[i]) p += b > 3 ? 0.4 : 1.8; } if (p < bp) { bp = p; best = { x: x + 0.5, y: y + 0.5 }; } }
  return best;
}
// il posto di ognuno: fanti in prima fila, tiratori alle spalle, cavalieri sulle ali, stendardo in mezzo
// Ogni capo ha un suo modo di mettere i suoi: muro di scudi, cuneo, ali in avanti, fila dritta; con i fucili moderni, a balzi
export const PIANI = { linea: 'In fila', muro: 'Muro di scudi', cuneo: 'A cuneo', ali: 'Con le ali', balzi: 'A balzi' };
function piano(w, v, l) { const e = v.era || 0, c = w._.id.get(v.capo), sc = l.filter((p) => ['scudo', 'gladio', 'cavaliere', 'fiordo', 'savana'].includes(p.f.tp)).length; if (e >= 6) return 'balzi'; if (sc > l.length * 0.25 && prob(w, 0.6)) return 'muro'; if ((c?.cor ?? 0.5) > 0.6 && l.length > 9) return 'cuneo'; return l.length > 14 && prob(w, 0.6) ? 'ali' : 'linea'; }
const verso_ = (b, l) => (l ? b.s : -b.s); // da che parte guarda una fila
export const parte = (tp) => (tp === 'stendardo' ? 's' : CAVALLERIA.has(tp) ? 'c' : TIRO[tp] ? 't' : 'f');
function disponi(b, lato, lista) {
  const ver = verso_(b, lato), g = { f: [], t: [], c: [], s: [] }; for (const p of lista) g[parte(p.f.tp)].push(p); if (!g.f.length && g.t.length > 5) g.f = g.t.splice(0, Math.floor(g.t.length / 2));
  const P = b.pi?.[lato], stretto = P === 'muro' ? 1.02 : 1.22, scarto = (c, m) => { const k = Math.abs(c - (m - 1) / 2); return P === 'cuneo' ? 1.3 - k * 0.62 : P === 'ali' ? -0.9 + k * 0.42 : 0; }; const riga = (l, x0, passo, largo) => { const n = Math.min(l.length, largo); l.forEach((p, i) => { const r = Math.floor(i / n), c = i % n, m = Math.min(n, l.length - r * n); p.f.rr = r; p.f.sx = +(b.x - ver * (x0 + r * passo - (l === g.f ? scarto(c, m) : 0))).toFixed(2); p.f.sy = +(b.y + (c - (m - 1) / 2) * stretto + (r % 2) * 0.5).toFixed(2); }); return n; };
  const n = riga(g.f, 3.8, 1.2, Math.min(9, Math.max(4, Math.ceil(g.f.length / 1.7)))), k = g.f.length ? Math.ceil(g.f.length / n) : 0; riga(g.t, 4.3 + k * 1.2, 1.2, 8);
  g.c.forEach((p, i) => { const a = i % 2 ? 1 : -1; p.f.sx = +(b.x - ver * (4.4 + Math.floor(i / 2) * 1.5)).toFixed(2); p.f.sy = +(b.y + a * Math.min(6.6, Math.max(n, 5) * 0.61 + 1.5)).toFixed(2); p.f.al = a; }); g.s.forEach((p) => { p.f.sx = +(b.x - ver * (4.6 + k * 0.6)).toFixed(2); p.f.sy = b.y; });
}
function arruola(w, b, v, p, lato, i) { const tp = ruolo(w, v, p, i); p.f = { k: 'guerra', bt: b.id, l: lato, tp, sx: b.x, sy: b.y, n: 0 }; p.via = null; p.car = null; p.dentro = 0; p.att = 0; p.st = 'marcia'; if (w._.bl[idx(p.x | 0, p.y | 0)]) { const q = libera(w._.bl, p.x, p.y); if (q) { p.x = q[0]; p.y = q[1]; } } } // chi era in casa esce dalla porta

export function schiera(w, R, g, A, B) {
  w.battaglie ||= []; if (w.battaglie.length > 2 || w.battaglie.some((b) => [A.id, B.id].includes(b.a) || [A.id, B.id].includes(b.o))) return false; if (w._.zona[idx(A.x, A.y)] !== w._.zona[idx(B.x, B.y)]) return false;
  const n = abitanti(w, A).length, sq = adatti(w, A).sort((x, y) => y.cor - x.cor).slice(0, armato(w, A) ? 40 : Math.max(5, Math.min(36, Math.round(n * 0.52 * [0.7, 1, 1.35][A.lg?.leva ?? 1])))); if (sq.length < 5 || !adatti(w, B, 1).length) return false; const q = sito(w, R, A, B); if (!q) return false;
  const b = { id: w.prossimo++, a: A.id, o: B.id, x: q.x, y: q.y, s: A.x < B.x ? -1 : 1, t0: w.t, t: w.t, f: 0, n: [sq.length, 0], m: [0, 0], mac: [], sc: [] }; w.battaglie.push(b);
  sq.forEach((p, i) => arruola(w, b, A, p, 0, i)); b.pi = [piano(w, A, sq), 'linea']; disponi(b, 0, sq); incolonna(w, b, A, sq) || sq.forEach((p) => { vai(w, p, p.f.sx + b.s * 3, p.f.sy) || vai(w, p, b.x + b.s * 5, b.y); });
  const cx = Math.round(b.x + b.s * 10), cy = Math.round(b.y - 1); if (cx > 5 && cx < L - 6 && !w._.bl[idx(cx, cy)] && !w._.bl[idx(cx, cy + 1)] && !w._.nodoA.has(idx(cx, cy))) (w.assedi ||= []).push({ x: cx, y: cy, v: A.id, o: B.id, t: w.t, fine: w.t + GIORNO * 4, e: A.era });
  racconta(w, 'guerra', 2, uno(w, [`${sq.length} armati lasciano ${A.nome} con le bandiere alzate, verso ${B.nome}.`, `${A.nome} marcia su ${B.nome}. Si sentono i tamburi da lontano.`, `Da ${A.nome} parte un esercito: ${sq.length} in fila, e nessuno parla.`]), centro(A)); return true;
}
// la marcia: ci si trova fuori dal paese, poi tutti in colonna per tre, dietro al primo, sulla stessa strada
function incolonna(w, b, A, sq) {
  const a = Math.atan2(b.y - A.y, b.x - A.x), q = [8, 6, 10].map((r) => { const x = A.x + 1 + Math.cos(a) * r, y = A.y + 1 + Math.sin(a) * r * 0.85; return w._.bl[idx(x | 0, y | 0)] ? libera(w._.bl, x, y) : [x, y]; }).find(Boolean); if (!q || dist(q[0], q[1], b.x, b.y) < 14) return false; const m = libera(w._.bl, b.x + b.s * 5, b.y); if (!m) return false;
  const via = percorso(w._.bl, q[0], q[1], m[0], m[1]); if (!via) return false; b.col = { x: q[0], y: q[1], via, tr: [[q[0], q[1], a]], d: a }; [...sq].sort((x, y) => (CAVALLERIA.has(y.f.tp) - CAVALLERIA.has(x.f.tp)) || (y.f.tp === 'stendardo') - (x.f.tp === 'stendardo') || x.id - y.id).forEach((p, i) => { p.f.co = i; vai(w, p, q[0] + rf(w, -1.5, 1.5), q[1] + rf(w, -1.2, 1.2)); }); return true;
}
function filaDi(b, p) { const c = b.col, r = Math.floor(p.f.co / 3), k = Math.min(c.tr.length - 1, Math.round(r * 1.7)), [x, y, d] = c.tr[c.tr.length - 1 - k], o = r * 1.7 - k > 0.5 ? r * 0.5 : 0, l = (p.f.co % 3 - 1) * 0.78; return [x - Math.cos(d) * o - Math.sin(d) * l, y - Math.sin(d) * o + Math.cos(d) * l * 0.85]; }
function marciaColonna(w, b, l) {
  const c = b.col, qui = l.filter((p) => !p.via && dist(p.x, p.y, ...filaDi(b, p)) < 3).length; if (!c.via_) { if (qui < l.length * 0.75 && w.t - b.t0 < 420) return; c.via_ = 1; for (const p of l) if (p.via && dist(p.x, p.y, c.x, c.y) < 9) p.via = null; } let k = qui < l.length * 0.6 ? 0.2 : 0.62;
  while (k > 0 && c.via.length) { const [x, y] = c.via, d = dist(c.x, c.y, x, y); if (d < 0.05) { c.via.splice(0, 2); continue; } const s = Math.min(k, d, 0.34); c.x += (x - c.x) / d * s; c.y += (y - c.y) / d * s; c.d = Math.atan2(y - c.y, x - c.x) || c.d; k -= s; const u = c.tr.at(-1); if (dist(u[0], u[1], c.x, c.y) > 0.6) { c.tr.push([+c.x.toFixed(2), +c.y.toFixed(2), +c.d.toFixed(2)]); if (c.tr.length > 26) c.tr.shift(); } if (d <= s + 0.01) c.via.splice(0, 2); }
  if (!c.via.length) { delete b.col; for (const p of l) if (p.f) { delete p.f.co; if (!vai(w, p, p.f.sx, p.f.sy)) vai(w, p, b.x + b.s * 5, b.y); } }
}
// due spedizioni arrivate insieme allo stesso villaggio vuoto: si schierano lì davanti e chi vince resta
export function contesa(w, R, A, B, ga, gb, v) {
  w.battaglie ||= []; if (w.battaglie.length > 2 || w.battaglie.some((b) => [A.id, B.id].includes(b.a) || [A.id, B.id].includes(b.o))) return false; const q = sito(w, R, A, v); if (!q) return false;
  const b = { id: w.prossimo++, a: A.id, o: B.id, per: v.id, x: q.x, y: q.y, s: A.x < B.x ? -1 : 1, t0: w.t, t: w.t, f: 1, n: [ga.length, gb.length], m: [0, 0], mac: [], sc: [] }; w.battaglie.push(b);
  for (const [l, g, V] of [[0, ga, A], [1, gb, B]]) { g.forEach((p, i) => arruola(w, b, V, p, l, i)); disponi(b, l, g); } for (const [, g] of [[0, ga], [1, gb]]) g.forEach((p) => { if (!vai(w, p, p.f.sx, p.f.sy)) { const c = libera(w._.bl, p.f.sx, p.f.sy); if (c) vai(w, p, c[0], c[1]); } }); return true;
}
function difesa(w, b, B) { const l = adatti(w, B, 1).sort((x, y) => dist(x.x, x.y, b.x, b.y) - y.cor * 9 - dist(y.x, y.y, b.x, b.y) + x.cor * 9).slice(0, Math.min(26, Math.max(6, Math.round(b.n[0] * rf(w, 0.9, 1.25))))); b.n[1] = l.length; l.forEach((p, i) => arruola(w, b, B, p, 1, i)); b.pi = [b.pi?.[0] || 'linea', piano(w, B, l)]; disponi(b, 1, l); l.forEach((p) => { if (!vai(w, p, p.f.sx, p.f.sy)) { const q = libera(w._.bl, p.f.sx, p.f.sy); if (q) vai(w, p, q[0], q[1]); } emo(w, p, 'u_fiamma', 60); }); }
function macchine(w, b, v, lato) { const l = MACCHINE[e_(v)]; if (!l || (lato && v.era < 3)) return; const n = lato ? 1 : 1 + (b.n[0] > 9 ? 1 : 0) + (b.n[0] > 17 ? 1 : 0), m = lato ? -b.s : b.s; for (let i = 0; i < n; i++) { const k = l[(b.id + i) % l.length], y = b.y + (i === 0 ? -3.6 : i === 1 ? 3.8 : 0.2), av = k === 'ariete' || k === 'carro' || k === 'tank' || k === 'robot' || k === 'hover'; b.mac.push({ id: w.prossimo++, k, l: lato, x: b.x + m * 15, y, tx: b.x + m * (av ? 5.4 : 8.2), av: av ? 1 : 0, hp: 100, sp: 0, att: ri(w, 20, 60), d: -m }); } }

// il gruppo di chi è in campo si rifà ogni quattro passi
function campo(w, b) { const m = (w._.camp ||= new Map()); let c = m.get(b.id); if (!c || w.t - c.t > 3 || w.t < c.t) { c = { t: w.t, l: [[], []] }; for (const id of [b.a, b.o]) for (const p of abitanti(w, { id })) if (p.f?.k === 'guerra' && p.f.bt === b.id && !p.morto) c.l[p.f.l].push(p); m.set(b.id, c); } for (let i = 0; i < 2; i++) if (c.l[i].some((p) => p.morto || p.f?.k !== 'guerra' || p.f.bt !== b.id)) c.l[i] = c.l[i].filter((p) => !p.morto && p.f?.k === 'guerra' && p.f.bt === b.id); return c.l; }
const inPiedi = (l) => l.reduce((n, p) => n + (p.f?.giu || p.morto ? 0 : 1), 0);
export const resto = (w, k, x, y, c, d) => { (w.resti ||= []).push({ x: +x.toFixed(2), y: +y.toFixed(2), t: w.t, k, c: c ?? -1, d: d || 1 }); if (w.resti.length > 90) w.resti.shift(); };

function fase(w, b, f) { b.f = f; b.t = w.t; }
export function tickBattaglie(w, R) { for (const b of w.battaglie) tickBattaglia(w, R, b); if (w._.finite) { w._.finite = 0; w.battaglie = w.battaglie.filter((b) => !b.fine); } }
function tickBattaglia(w, R, b) {
  const A = w._.vil.get(b.a), B = w._.vil.get(b.o), e = w.t - b.t, l = campo(w, b); if (!A || !B || w.t - b.t0 > 7000) return chiudi(w, R, b, l, null);
  for (const s of b.sc) if (s.t <= w.t && !s.f) { s.f = 1; for (const p of l[s.l]) if (!p.f?.giu && dist(p.x, p.y, s.x, s.y) < 1.35) colpo(w, R, b, p, rf(w, 8, 18), s.l ? A : B); if (prob(w, 0.3)) resto(w, 're_cratere', s.x, s.y); } if (b.sc.length && b.sc[0].f) b.sc.shift();
  if (b.f && b.f < 5 && w.t % 8 === 0) w.scontro = { x: b.x, y: b.y, t: w.t, da: b.t0, a: b.a, o: b.o, bt: b.id };
  if (b.f && b.f < 4) for (const m of b.mac) macchina(w, b, m, l);
  if (b.f && b.f < 4 && (w.t - b.t0) % 40 === 0) sgombera(w, b); if (w.t % 4) return; const v0 = inPiedi(l[0]), v1 = inPiedi(l[1]);
  if (b.f === 0) { if (!v0) return chiudi(w, R, b, l, null); if (b.col) { marciaColonna(w, b, l[0]); if (e < 3200) return; delete b.col; } let n = 0; for (const p of l[0]) if (dist(p.x, p.y, b.x, b.y) < 11) n++; if (n >= v0 * 0.75 || e > 700 && n > 4 || e > 3600 && n > 3) { for (const p of l[0]) if (dist(p.x, p.y, b.x, b.y) > 24) { p.f = null; p.st = 'fermo'; p.via = null; } // chi è rimasto indietro torna a casa
    w._.camp.delete(b.id); l[0] = l[0].filter((p) => p.f); b.n[0] = v0; difesa(w, b, B); w._.camp.delete(b.id); macchine(w, b, A, 0); macchine(w, b, B, 1); fase(w, b, 1); racconta(w, 'guerra', 3, uno(w, [`${A.nome} e ${B.nome} si schierano una davanti all'altra. Per un attimo si sente solo il vento.`, `Davanti a ${B.nome} si alzano le bandiere di ${A.nome}. Chi può combattere esce di casa.`, `Due file, un prato in mezzo. Da una parte ${A.nome}, dall'altra ${B.nome}.`]), { x: b.x, y: b.y }, 0, { tit: 'Battaglia di ' + B.nome }); } else if (e > 4400) return chiudi(w, R, b, l, null); return; }
  if (b.f === 1) { let n = 0; for (const p of l[1]) if (dist(p.x, p.y, p.f.sx, p.f.sy) < 1.5) n++; if (e > 110 && (n >= v1 * 0.7 || e > 420)) fase(w, b, 2); return; }
  if (b.f === 2) { const t = l[0].some((p) => TIRO[p.f?.tp]) || l[1].some((p) => TIRO[p.f?.tp]) || b.mac.length; if (e > (t ? 230 : 50)) { fase(w, b, 3); b.on = 0; b.ot = w.t; } }
  if (b.f === 3) ordina(w, b, l);
  if (b.f === 2 || b.f === 3) { const r0 = v0 / Math.max(1, b.n[0]), r1 = v1 / Math.max(1, b.n[1]); if (r0 < 0.5 || r1 < 0.46 || !v1 || b.f === 3 && e > 950) { const vA = r1 < 0.46 || !v1 ? !(r0 < 0.5 && r0 < r1) : r0 < 0.5 ? false : r0 > r1; b.vince = vA ? b.a : b.o; fase(w, b, 4); w._.camp.delete(b.id); for (const p of l[vA ? 1 : 0]) if (p.f && !p.f.giu) { const q = vA ? B : A; p.f.scappa = 1; p.f.cp = 0; if (TIRO[p.f.tp] && p.id % 3 === 0) { p.f.cop = w.t + ri(w, 36, 64); continue; } vai(w, p, q.x + 1 + rf(w, -3, 3), q.y + 3); emo(w, p, 'u_teschio', 60); } } return; }
  if (b.f === 4) { const vA = b.vince === b.a; if (vA && e === 80 && !b.per) for (const p of l[0]) if (p.f && !p.f.giu) { p.f.sacco = 1; const C = cuore(w, R, B), q = b.nsa = (b.nsa || 0) + 1; vai(w, p, C.x + (q % 2 ? 1 : -1) * (0.4 + (q >> 1) % 5 * 0.75), C.y + 0.9 + Math.floor(q / 10) * 0.7); }
    if (vA && !b.per && !b.preso && e > 100 && e % 12 === 0) assalto(w, R, b, l[0], A, B); if (b.preso ? w.t - b.preso > 190 : e > (vA ? 700 : 170)) chiudi(w, R, b, l, vA ? A : B); }
}
// Chi affronta chi. Le coppie restano finché uno dei due cade: niente rincorse incrociate da una parte all'altra del campo.
const sciogli = (p) => { p.f.q = 0; p.f.ai = 0; p.f.cp = 0; };
function ordina(w, b, l) {
  const e = w.t - (b.ot ?? b.t), F = [0, 1].map((s) => l[s].filter((p) => !p.f.giu && parte(p.f.tp) === 'f')); b.fx ??= b.x;
  if (!b.on && e > 300 && F[0].length > 3 && F[1].length > 3) { b.on = 1; b.ot = w.t; for (const s of l) for (const p of s) if (parte(p.f.tp) === 'f') sciogli(p); return; } if (b.on) { if (e > 84) { b.on = 0; b.ot = w.t; } return; }
  const n0 = F.map((q) => q.length), vivo = (p, o) => o && !o.morto && o.f?.bt === b.id && !o.f.giu, liberi = [[], []], su = new Map(), duelli = [];
  for (const s of [0, 1]) { if (!F[s].length && (n0[1 - s] || l[s].some((p) => SALVA[p.f.tp]))) F[s] = l[s].filter((p) => !p.f.giu && (n0[1 - s] || SALVA[p.f.tp])); // finiti i fanti, si batte chi c'è; con i fucili invece si resta a distanza
    for (const p of F[s]) { const f = p.f, o = f.q && w._.id.get(f.q); if (f.ri && w.t - f.ri < 150) continue; if (!vivo(p, o) || (!f.ai && o.f.q !== p.id) || w.t - (f.dt || 0) > 130 && dist(p.x, p.y, o.x, o.y) > 1.9 || f.ai && o.f.ri && w.t - o.f.ri < 150) { sciogli(p); liberi[s].push(p); } else if (f.ai) su.set(o.id, 1); else if (s === 0) duelli.push([p, o]); } }
  const y0 = (a, c) => a.f.sy - c.f.sy || a.id - c.id; liberi[0].sort(y0); liberi[1].sort(y0); const [pochi, tanti] = liberi[0].length <= liberi[1].length ? [liberi[0], liberi[1]] : [liberi[1], liberi[0]], ris = new Set(tanti);
  for (const p of pochi) { let q = null, bd = 1e9; for (const o of ris) { const d = Math.abs(o.x - p.x) + Math.abs(o.y - p.y) * 2; if (d < bd) { bd = d; q = o; } } if (!q) break; ris.delete(q); const y = lim((p.y + q.y) / 2, b.y - 5.4, b.y + 5.4), x = lim((p.x + q.x) / 2, b.x - 6, b.x + 6); for (const [a, o] of [[p, q], [q, p]]) { a.f.q = o.id; a.f.ai = 0; a.f.mx = +x.toFixed(2); a.f.my = +y.toFixed(2); a.f.dt = w.t; a.f.ca = w.t + ri(w, 4, 16); a.via = null; } duelli.push(p.f.l ? [q, p] : [p, q]); }
  // ogni duello ha il suo spazio
  duelli.sort((a, c) => a[0].f.my - c[0].f.my || a[0].id - c[0].id); for (let i = 1; i < duelli.length; i++) for (let j = i - 1; j >= 0 && j > i - 4; j--) { const a = duelli[i][0].f, c = duelli[j][0].f; if (Math.abs(a.mx - c.mx) < 1.9 && a.my - c.my < 1.12) { const y = Math.min(b.y + 6.2, +(c.my + 1.12).toFixed(2)); for (const p of duelli[i]) p.f.my = y; } }
  if (duelli.length) b.fx = +(duelli.reduce((n, d) => n + d[0].f.mx, 0) / duelli.length).toFixed(2);
  // chi avanza dà una mano di fianco, uno per nemico; gli altri aspettano dietro, pronti a entrare
  for (const p of ris) { let q = null, bd = 5.5; for (const d of duelli) { const o = d[p.f.l ? 0 : 1]; if (su.has(o.id)) continue; const k = Math.abs(o.x - p.x) * 0.6 + Math.abs(o.y - p.y); if (k < bd) { bd = k; q = o; } } if (q && (su.size < duelli.length * 0.5 || duelli.length < 3)) { su.set(q.id, 1); p.f.q = q.id; p.f.ai = p.y < q.y ? -1 : 1; p.f.dt = w.t; } }
}
// le macchine arrivano rullando, prendono posizione e tirano
function macchina(w, b, m, l) {
  const nem = l[m.l ? 0 : 1], avanza = b.f === 3 && m.av ? b.x + (m.l ? -b.s : b.s) * 1.6 : m.tx, dx = avanza - m.x; if (Math.abs(dx) > 0.1) { const s = Math.min(Math.abs(dx), b.f === 1 ? 0.085 : 0.035) * Math.sign(dx), i = idx((m.x + s) | 0, m.y | 0); if (!w._.bl[i] || m.k === 'drone') { m.x = +(m.x + s).toFixed(3); m.mu = w.t; } else m.tx = m.x; }
  if (b.f < 2 || m.k === 'ariete') return; if (m.att-- > 0) return; const q = nem.filter((p) => !p.f?.giu); if (!q.length) return; const p = uno(w, q); m.att = ri(w, 38, 66); m.sp = w.t; m.d = p.x < m.x ? -1 : 1; const d = Math.max(6, Math.round(dist(p.x, p.y, m.x, m.y) * 1.1)), x = +(p.x + rf(w, -1.4, 1.4)).toFixed(2), y = +(p.y + rf(w, -0.9, 0.9)).toFixed(2);
  w.colpi = (w.colpi || []).filter((c) => w.t - c.t < 60); const arco = m.k === 'catapulta' || m.k === 'trabucco'; w.colpi.push({ x0: +(m.x + m.d * 1.1).toFixed(2), y0: +(m.y - 0.7).toFixed(2), x, y, t: w.t, p: arco ? 0 : 1, d: arco ? d + 8 : d, h: arco ? 110 : m.k === 'balista' ? 14 : 34, e: 1, b: m.k }); b.sc.push({ t: w.t + (arco ? d + 8 : d), x, y, l: m.l ? 0 : 1 }); b.sc.sort((a, c) => a.t - c.t);
}
function colpo(w, R, b, p, danno, chi, lon) { if (chi?.mag) danno *= 1.45; if (lon && b.pi?.[p.f?.l] === 'muro' && SCUDI.has(p.f.tp) && !p.f.q && prob(w, 0.6)) { p.para = w.t; return false; } if (b.f === 3) danno *= 1 + lim((w.t - b.t - 240) / 150, 0, 4); // più dura, più i colpi pesano: a un certo punto qualcuno cede

  p.nem = chi.id; const v = w._.vil.get(p.v); ferisci(w, R, p, danno / Math.sqrt(mod(v, 'difesa')), 'guerra'); p.colpito = w.t; if (p.hp > 0) return false;
  const f = p.f; if (prob(w, 0.42)) { if (f.tp !== 'fiamma' && !SCUOLE[f.tp]) resto(w, `tr_${f.tp}_5`, p.x, p.y, v.colore, p.dir); b.m[f.l]++; if (prob(w, 0.5)) resto(w, uno(w, ['re_armi', 're_scudo', 're_elmo', 're_frecce']), p.x + rf(w, -0.6, 0.6), p.y + rf(w, -0.3, 0.3)); muore(w, R, p, 'guerra'); } else { p.hp = 14; f.giu = w.t; p.via = null; p.st = 'caduto'; } return true;
}
// nessuno sta nello stesso posto di un altro: chi è troppo vicino si scosta
function scosta(w, b, p) { const c = w._.camp?.get(b.id); if (!c) return; let X = 0, Y = 0; for (const s of c.l) for (const o of s) { if (o === p || o.f?.giu || o.morto) continue; const dx = p.x - o.x, dy = (p.y - o.y) * 1.25, d = Math.hypot(dx, dy); if (d > 0.95) continue; const k = 0.95 - d; if (d < 0.02) { X += p.id % 2 ? k : -k; Y += p.id % 3 - 1; } else { X += dx / d * k; Y += dy / d * k; } } const m = Math.hypot(X, Y); if (m < 0.05) return; const k = Math.min(0.13, m * 0.5) / m, x = p.x + X * k, y = p.y + Y * k; if (x > 1 && y > 1 && x < L - 1 && y < L - 1 && !w._.bl[idx(x | 0, y | 0)]) { p.x = x; p.y = y; } }
// chi non combatte sparisce dal prato e si chiude in casa
function sgombera(w, b) {
  for (const q of w.bestie) { if (q.morta || q.rec || Math.abs(q.x - b.x) > 11 || Math.abs(q.y - b.y) > 8) continue; const a = Math.atan2(q.y - b.y || 0.1, q.x - b.x || 0.1); q.pr = 0; q.att = 0; q.tx = lim(b.x + Math.cos(a) * 17, 2, L - 3); q.ty = lim(b.y + Math.sin(a) * 13, 2, L - 3); q.allarme = w.t + 60; }
  for (const v of w.villaggi) { if (dist(v.x, v.y, b.x, b.y) > 45) continue; for (const p of abitanti(w, v)) { if (p.f?.k === 'guerra' || p.f?.k === 'fuggi' || p.morto || p.nave || p.barca || p.dentro || p.st === 'dorme' || Math.abs(p.x - b.x) > 11 || Math.abs(p.y - b.y) > 7) continue; const c = v.id === b.a || v.id === b.o ? v : null, a = Math.atan2(p.y - b.y || 0.1, p.x - b.x), x = c && dist(c.x, c.y, b.x, b.y) > 12 ? c.x + 1 + rf(w, -2, 2) : lim(b.x + Math.cos(a) * 15, 2, L - 3), y = c && dist(c.x, c.y, b.x, b.y) > 12 ? c.y + 3 : lim(b.y + Math.sin(a) * 11, 2, L - 3); p.st = 'fermo'; p.via = null; p.car = null; p.att = 0; p.f = { k: 'fuggi' }; if (vai(w, p, x, y)) emo(w, p, 'u_teschio', 40); else p.f = null; } } }
function verso(w, p, x, y, s) { if (gelato(w, p)) return false; const dx = x - p.x, dy = y - p.y, d = Math.hypot(dx, dy); if (d < 0.08) return false; const k = Math.min(1, s / d), X = p.x + dx * k, Y = p.y + dy * k, bl = w._.bl, ok = (a, c) => a > 1 && c > 1 && a < L - 1 && c < L - 1 && !bl[idx(a | 0, c | 0)]; if (Math.abs(dx) > 0.1) p.dir = dx < 0 ? -1 : 1; if (ok(X, Y)) { p.x = X; p.y = Y; } else if (ok(X, p.y)) p.x = X; else if (ok(p.x, Y)) p.y = Y; else return false; p.mu = w.t; return true; }

// ogni soldato, a ogni passo
export function tickSoldato(w, R, p, v) {
  if (p.f.or) return tickLeva(w, R, p, v); const f = p.f, b = w.battaglie?.find((q) => q.id === f.bt); if (!b) { p.f = null; p.st = 'fermo'; p.via = null; return; } if (f.giu) { p.st = 'caduto'; return; }
  if (p.via) { const c = p.x; muovi(w, R, p, v); if (p.f) p.st = b.f === 4 ? (f.scappa ? 'fugge' : 'carica') : 'marcia'; if (c !== p.x) p.mu = w.t; return; }
  if (f.pa > 0) { f.pa--; return; } const io = f.l, cav = CAVALLERIA.has(f.tp), ver = io ? b.s : -b.s;
  if (b.f === 0 && b.col) { if (f.co === undefined) f.co = 30; const [X, Y] = filaDi(b, p), d = dist(p.x, p.y, X, Y); if (d > 7) { if (!vai(w, p, X, Y)) f.pa = 12; return; } if (d > 0.18 && verso(w, p, X, Y, d > 2 ? 0.24 : d > 0.8 ? 0.19 : 0.16)) { p.st = 'marcia'; return; } p.st = 'schierato'; if (Math.abs(Math.cos(b.col.d)) > 0.15) p.dir = Math.cos(b.col.d) < 0 ? -1 : 1; return; }
  if (b.f < 2) { p.st = 'schierato'; if (!verso(w, p, f.sx, f.sy, 0.16)) p.dir = ver; return; }
  if (b.f === 4) { if (f.cop) { if (w.t < f.cop) return copre(w, R, b, p, v, ver); f.cop = 0; const q = w._.vil.get(io ? b.o : b.a); if (q) vai(w, p, q.x + 1 + rf(w, -3, 3), q.y + 3); return; } if (f.scappa) { p.st = 'fermo'; return; } if (f.sacco && b.preso) { p.st = 'esulta'; f.pa = 20; return; } if (f.sacco) { p.st = 'combatte'; f.pa = 30; const o = w._.vil.get(b.o), l = w.edifici.filter((e) => e.v === o.id && e.fatto && !R.edifici[e.k].centro && e.k !== 'braciere' && Math.abs(e.x + e.w / 2 - p.x) + Math.abs(e.y + e.h / 2 - p.y) < 6); if (l.length) { const e = uno(w, l); e.hp -= rf(w, 3, 11) * (R.edifici[e.k].meraviglia || R.edifici[e.k].svago ? 0.2 : 1); p.cl = w.t; if (prob(w, 0.05) && v.sa.fuoco) incendia(w, e.x, e.y + e.h - 1); } return; } if (!f.scappa && w.t - b.t < 56 + (p.id % 3) * 8 && w.t - b.t > 6 && parte(f.tp) !== 't' && verso(w, p, p.x + ver, p.y, 0.2)) { p.st = 'carica'; return; } p.st = 'esulta'; p.dir = ver; return; }
  const nem = campo(w, b)[io ? 0 : 1], pt = parte(f.tp); if (b.f === 3 && w.t - b.t < 14 && pt !== 't') { p.st = 'incita'; p.dir = ver; return; } if (b.f === 3 && f.q && pt !== 'c') return duello(w, R, b, p, v, ver);
  if (pt === 't') return tiratore(w, R, b, p, v, ver, nem); if (b.f === 2) { const av = pt === 'f' ? Math.min(1.9, Math.floor((w.t - b.t) / 28) * 0.3) : 0; if (pt === 'f' && addosso(w, R, b, p, v, nem, 1.1)) return; if (verso(w, p, f.sx + ver * av, f.sy, 0.075)) p.st = 'marcia'; else { p.st = 'schierato'; p.dir = ver; } return; }
  if (pt === 'c') return cavaliere(w, R, b, p, v, ver, nem);
  // riserve, stendardo, feriti e file che si riformano: un passo dietro la linea, faccia al nemico
  const fx = b.fx ?? b.x, dietro = b.on ? 2.7 + (f.sx - b.x) * -ver * 0.25 : f.ri && w.t - f.ri < 150 ? 5.4 : pt === 's' ? 3 : 2.3, X = fx - ver * dietro; if (addosso(w, R, b, p, v, nem, 1.15)) return;
  const d = dist(p.x, p.y, X, f.sy); if (verso(w, p, X, f.sy, d > 2 ? 0.2 : 0.11)) p.st = 'marcia'; else { p.st = b.on || (w.t + p.id * 5) % 60 > 22 ? 'schierato' : 'incita'; } p.dir = ver; scosta(w, b, p);
}
// chi resta indietro mentre gli altri scappano: cammina a ritroso e tira a chi insegue
function copre(w, R, b, p, v, ver) { const f = p.f; p.dir = ver; let q = null, m = TIRO[f.tp][0]; for (const o of campo(w, b)[f.l ? 0 : 1]) { const d = dist(o.x, o.y, p.x, p.y); if (!o.f?.giu && d < m) { m = d; q = o; } } if (q && (f.ca || 0) <= w.t) { f.ca = w.t + ri(w, 16, 26); p.tiro = p.cl = w.t; p.st = 'mira'; (w.tiri = (w.tiri || []).filter((c) => w.t - c.t < 24)).push({ x0: +p.x.toFixed(2), y0: +p.y.toFixed(2), x: +q.x.toFixed(2), y: +q.y.toFixed(2), t: w.t, k: TIRO[f.tp][1] }); if (prob(w, 0.35)) colpo(w, R, b, q, rf(w, 6, 13), v, 1); return; } if ((w.t >> 3) % 3) { verso(w, p, p.x - ver, p.y, 0.07); p.dir = ver; } p.st = 'mira'; }
// un colpo si vede arrivare: prima si alza l'arma (f.cp), poi si colpisce
const CARICO = 4;
function mena(w, R, b, p, q, v, danno, bravura) {
  if (gelato(w, p)) return false; const f = p.f; if (f.cp) { if (w.t < f.cp) return false; f.cp = 0; p.cl = w.t; pratica(w, R, p, 'combatti', 0.6); const fitta = q.id === f.q && q.f?.q === p.id, ver = q.x < p.x ? -1 : 1; if (prob(w, bravura * (0.7 + p.cor * 0.6))) { if (colpo(w, R, b, q, danno, v)) p.fama += 1; else { verso(w, q, q.x + ver * 0.4, q.y, 0.16); q.dir = -ver; if (fitta) { f.mx = q.f.mx = lim(f.mx + ver * 0.16, b.x - 6.5, b.x + 6.5); if (q.hp < 34 && !q.f.ri && prob(w, 0.7)) { sciogli(q); q.f.ri = w.t; emo(w, q, 'u_teschio', 24); sciogli(p); } } } } else { q.para = w.t; q.dir = -ver; }
    if (q.f && q.f.k === 'guerra') q.f.ca = Math.max(q.f.ca || 0, w.t + ri(w, 5, 11)); f.ca = w.t + ri(w, 20, 34); if (fitta && f.q && prob(w, 0.22)) { const y = lim(f.my + rf(w, -0.45, 0.45), b.y - 6, b.y + 6); f.my = q.f.my = +y.toFixed(2); } return true; }
  if ((f.ca || 0) > w.t) return false; if (q.f?.cp) { f.ca = w.t + 6; return false; } f.cp = w.t + CARICO; return false;
}
// uno contro uno: ci si va incontro, ci si ferma alla distanza dell'arma, si colpisce a turno
function duello(w, R, b, p, v, ver) {
  const f = p.f, q = w._.id.get(f.q); if (!q || q.morto || !q.f || q.f.bt !== b.id || q.f.giu) { sciogli(p); p.st = 'schierato'; return; }
  const X = f.ai ? q.x - ver * 0.25 : f.mx - ver * 0.52, Y = f.ai ? q.y + f.ai * 0.78 : f.my, d = dist(p.x, p.y, X, Y), l = dist(p.x, p.y, q.x, q.y);
  if (d > 0.22 && (l > 1.25 || !f.cp)) { if (l > 1.5) f.cp = 0; p.st = l > 1.6 ? (l > 6 ? 'marcia' : 'carica') : 'combatte'; const c = verso(w, p, X, Y, l > 6 ? 0.12 : l > 1.6 ? 0.24 : 0.09); if (l <= 1.6 || !c) p.dir = q.x < p.x ? -1 : 1; if (!c && l > 1.6) f.pa = 3; if (l > 1.6) { scosta(w, b, p); return; } if ((w.t + p.id) % 3 === 0) scosta(w, b, p); } else { if ((w.t + p.id) % 3 === 0) scosta(w, b, p); p.st = 'combatte'; p.dir = q.x < p.x ? -1 : 1; }
  if (l < 1.35) mena(w, R, b, p, q, v, rf(w, 18, 36) * (f.ai ? 0.7 : 1), 0.62);
}
// un nemico troppo vicino: ci si difende dove si è
function addosso(w, R, b, p, v, nem, r) { let q = null, bd = r; for (const o of nem) { if (o.morto || !o.f || o.f.giu) continue; const d = dist(p.x, p.y, o.x, o.y); if (d < bd) { bd = d; q = o; } } if (!q) { p.f.cp = 0; return false; } p.st = 'combatte'; p.dir = q.x < p.x ? -1 : 1; mena(w, R, b, p, q, v, rf(w, 9, 20), 0.42); return true; }
// Chi tira: all'inizio esce davanti quel che serve per arrivare a segno, poi sta alle spalle dei suoi. Archi e moschetti a salve, le armi moderne a balzi: metà avanza, metà copre.
const SALVA = { fionda: 30, giavellotto: 44, arco: 36, balestra: 48, moschetto: 52 };
function tiratore(w, R, b, p, v, ver, nem) {
  const f = p.f, T_ = TIRO[f.tp], e = w.t - b.t, casa = (f.sx - b.x) * -ver, fx = b.f === 3 ? b.fx ?? b.x : b.x; if (addosso(w, R, b, p, v, nem, 1.2)) return;
  let X, Y = f.sy, corre = false; if (SALVA[f.tp]) X = b.f === 2 ? b.x - ver * Math.min(casa, Math.max(1.3, T_[0] - 5.3)) : fx - ver * Math.max(2.4, Math.min(4.4 + (p.id % 3) * 0.5, T_[0] - 0.8)); else { const a = Math.floor((w.t - (b.f === 3 ? b.t - 230 : b.t) + (p.id % 2) * 55) / 110); X = b.x - ver * Math.max(1.8 + (p.id % 4) * 0.7, casa - a * 1.3); corre = true; }
  X -= ver * (f.rr || 0) * 1.05; if ((w.t + p.id) % 2) scosta(w, b, p); // le file dei tiratori restano una dietro l'altra
  const d = dist(p.x, p.y, X, Y); if (d > 0.3 && (!f.fermo || d > 1)) { f.fermo = 0; if (verso(w, p, X, Y, corre || d > 2 ? 0.2 : 0.12)) { p.st = corre ? 'carica' : 'marcia'; return; } } f.fermo = 1; p.dir = ver;
  let q = f.q && w._.id.get(f.q), m = null, bd = 1e9; for (const o of nem) { if (o.morto || !o.f || o.f.giu) continue; const l = Math.hypot(o.x - p.x, (o.y - p.y) * 1.3) + ((o.id * 7 + p.id) % 5) * 0.4; if (l < bd) { bd = l; m = o; } } q = m; if (!q) { p.st = 'schierato'; return; } p.dir = q.x < p.x ? -1 : 1; if (dist(p.x, p.y, q.x, q.y) > T_[0] + 0.6) { p.st = 'mira'; if (verso(w, p, q.x, p.y, 0.07)) p.st = 'marcia'; return; }
  p.st = 'mira'; const g = SALVA[f.tp], turno = g ? (e + f.l * (g >> 1)) % g : 0; if ((f.ca || 0) > w.t || (g && Math.abs(turno - ((f.rr || 0) % 2) * (g >> 1) - p.id % 3) > 1)) return; f.ca = w.t + (g ? g - 6 : ri(w, 14, 30)); p.tiro = p.cl = w.t; const ok = prob(w, 0.32 + p.cor * 0.18);
  (w.tiri = (w.tiri || []).filter((c) => w.t - c.t < 24)).push({ x0: +p.x.toFixed(2), y0: +p.y.toFixed(2), x: +(q.x + (ok ? 0 : rf(w, -1.2, 1.2))).toFixed(2), y: +(q.y + (ok ? 0 : rf(w, -0.8, 0.8))).toFixed(2), t: w.t, k: T_[1] }); pratica(w, R, p, 'combatti'); if (ok) { const S = SCUOLE[f.tp]; if (S) colpoMagico(w, f.tp, p, q, nem, campo(w, b)[f.l], (o, n) => { if (!o.f?.giu && colpo(w, R, b, o, n, v, 1)) p.fama += 0.5; }); if (!q.f?.giu && colpo(w, R, b, q, (g ? rf(w, 9, 19) : rf(w, 7, 16)) * (S?.forza || 1), v, 1)) p.fama += 0.5; }
}
// I cavalieri non si fermano a duellare: girano sull'ala, attraversano le file nemiche al galoppo, tornano dai loro e ripartono
function cavaliere(w, R, b, p, v, ver, nem) {
  const f = p.f, a = f.al || (p.id % 2 ? 1 : -1), fx = b.fx ?? b.x, T = [[fx - ver * 2.6, b.y + a * 6], [fx + ver * 2.4, b.y + a * 5.4], [fx + ver * 5.6, b.y - a * 0.6], [fx + ver * 5.4, b.y - a * 5.6], [fx - ver * 3.2, b.y - a * 6]]; f.gi ??= 0;
  if (f.gi === 0) { // si aspettano: la carica parte per tutti insieme, a cuneo
    const X = fx - ver * (3.4 + (p.id % 3) * 0.9), Y = b.y + a * 6 + ((p.id % 5) - 2) * 0.55, K = (b.cv ||= [0, 0]); if (dist(p.x, p.y, X, Y) > 0.5 && verso(w, p, X, Y, 0.26)) { p.st = 'carica'; scosta(w, b, p); if (K[f.l] <= w.t) K[f.l] = w.t + 26; return; } p.st = 'incita'; p.dir = ver; if (!K[f.l]) K[f.l] = w.t + 26; if (w.t < K[f.l] && w.t - (f.asp ||= w.t) < 90) return; f.asp = 0; f.gi = 1; }
  const [X, Y] = T[f.gi], c = verso(w, p, X, Y + ((p.id % 5) - 2) * 0.35, f.gi === 2 || f.gi === 1 ? 0.38 : 0.27); p.st = 'carica'; scosta(w, b, p);
  if (!c || dist(p.x, p.y, X, Y) < 1) { f.gi++; if (f.gi >= T.length) { f.gi = 0; f.al = -a; } }
  if ((f.ca || 0) > w.t) return; for (const o of nem) if (!o.morto && o.f && !o.f.giu && o.id !== f.ul && dist(p.x, p.y, o.x, o.y) < 1.25) { f.ul = o.id; p.cl = w.t; f.ca = w.t + 7; if (prob(w, 0.45 + p.cor * 0.25)) { if (colpo(w, R, b, o, rf(w, 14, 30), v)) p.fama += 1; else verso(w, o, o.x + (o.x - p.x), o.y + (o.y - p.y), 0.3); } else o.para = w.t; break; }
}
function chiudi(w, R, b, l, vince) {
  b.fine = w.t; w._.finite = 1; const A = w._.vil.get(b.a), B = w._.vil.get(b.o); for (const p of [...l[0], ...l[1]]) if (p.f?.k === 'guerra' && p.f.bt === b.id && !p.morto) { if (p.f.giu) p.hp = Math.max(p.hp, 30); p.st = 'fermo'; p.via = null; p.att = ri(w, 2, 40); p.f = { k: 'migra' }; } if (!vince || !A || !B) return;
  const k = Math.min(A.id, B.id) + ':' + Math.max(A.id, B.id), g = w.guerre?.[k], perde = vince === A ? B : A, m = b.m[0] + b.m[1]; for (const c of b.mac) if (prob(w, 0.35)) resto(w, c.k === 'carro' || c.k === 'tank' ? `mg_${c.k}_rotto` : c.k === 'robot' ? 'mg_robot_rotto' : 're_cratere', c.x, c.y); for (let i = 0; i < 5; i++) resto(w, uno(w, ['re_frecce', 're_armi', 're_scudo', 're_elmo']), b.x + rf(w, -5, 5), b.y + rf(w, -3, 3)); resto(w, 're_bandiera', b.x, b.y, vince.colore, 1);
  if (g && !g.fine) { (g.vin ||= {})[vince.id] = (g.vin[vince.id] || 0) + 1; g.nb_ = (g.nb_ || 0) + 1; g.ultv = vince.id; perde.perse = (perde.perse || 0) + 1; perde.stanca = (perde.stanca || 0) + 5; }
  if (b.per) { const V = w._.vil.get(b.per), chi = l[vince === A ? 0 : 1].filter((p) => !p.morto); if (V && !abitanti(w, V).length && chi.length) { racconta(w, 'guerra', 2, `Davanti alle case vuote di ${V.nome} vince ${vince.nome}. ${perde.nome} torna indietro con ${m ? 'meno gente di prima' : 'la testa bassa'}.`, { x: b.x, y: b.y }); occupa(w, R, vince, V, chi); } return; }
  const van = g?.vin ? (g.vin[vince.id] || 0) - (g.vin[perde.id] || 0) : 0, pp = abitanti(w, perde).length;
  if (g && !g.fine && vince === A && (b.preso || pp < 10)) { insedia(w, R, g, A, B); return; }
  racconta(w, 'guerra', 3, vince === A ? uno(w, [`${A.nome} vince la battaglia davanti a ${B.nome}. ${m ? `Restano a terra in ${m}.` : 'Nessuno muore, per miracolo.'}`, `La fila di ${B.nome} si spezza. ${A.nome} arriva fino alle case, ma la porta del Braciere non si apre.`]) : uno(w, [`${B.nome} resiste: ${A.nome} si ritira lasciando gli scudi nell'erba.`, `${A.nome} torna indietro. A ${B.nome} si canta, con la voce bassa.`]), { x: b.x, y: b.y }, 0, { tit: 'Battaglia di ' + B.nome });
}
export function giornoBattaglie(w) { if (w.resti?.length) w.resti = w.resti.filter((r) => w.t - r.t < GIORNO * (r.k.startsWith('tr_') ? 1.2 : 7)); w.battaglie ||= []; }
