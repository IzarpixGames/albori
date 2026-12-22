// Le cose strane che solo chi guarda può mettere: morti che camminano, visitatori, temerari con la bomba, mostri, scoppi di ogni tipo.
// Vivono in w.strani (chi si muove) e w.bombe (cosa sta per scoppiare). Senza di loro qui non si spende nulla.
import { L, GIORNO, STAGIONE, ANNO, T, rnd, rf, ri, prob, uno, lim, idx, dentro, dist, eta } from './base.js';
import { racconta } from './cronaca.js';
import { abitanti } from './villaggi.js';
import { emo, muore, nuovoFavillo, vai, nuovoMorbo, ammala, sangue } from './favilli.js';
import { mortaBestia } from './bestie.js';
import { incendia } from './cielo.js'; import { tickMembro, cittadino } from './orde.js';

// passo, vita, vista, durata (passi), f: quanto è alto il disegno rispetto a una persona
export const STRANI = {
  zombie: { r: 'mo', nome: 'Zombie', ic: 'sx_zombie_2', passo: 0.05, vita: 85, vede: 16, dura: ANNO, gruppo: 3 }, zombia: { r: 'mo', nome: 'Zombie donna', ic: 'sx_zombia_2', passo: 0.055, vita: 80, vede: 16, dura: ANNO, gruppo: 3 },
  zombone: { r: 'mo', nome: 'Zombie gigante', ic: 'sx_zombone_2', passo: 0.035, vita: 340, vede: 16, dura: ANNO }, scheletro: { r: 'mo', nome: 'Scheletri', ic: 'sx_scheletro_2', passo: 0.07, vita: 70, vede: 18, dura: ANNO, gruppo: 4 },
  tomba: { nome: 'Tomba inquieta', ic: 'sx_lapide', passo: 0, vita: 120, vede: 0, dura: STAGIONE * 2, fermo: 1 },
  alieno: { r: 'al', nome: 'Marziani', ic: 'sx_alieno_2', passo: 0.08, vita: 130, vede: 14, dura: STAGIONE * 2, gruppo: 3, tira: 'laser' }, disco: { r: 'al', nome: 'Disco volante', ic: 'sx_disco', passo: 0.34, vita: 480, vede: 60, dura: STAGIONE, vola: 1 }, madre: { r: 'al', nome: 'Astronave madre', ic: 'sx_madre', passo: 0.12, vita: 2200, vede: 60, dura: STAGIONE, vola: 1 },
  tripode: { r: 'al', nome: 'Tripode', ic: 'sx_tripode_2', passo: 0.09, vita: 760, vede: 26, dura: STAGIONE * 2, tira: 'laser', grande: 1 }, schianto: { nome: 'Disco caduto', ic: 'sx_schianto', passo: 0, vita: 400, dura: ANNO * 3, fermo: 1 }, portale: { nome: 'Portale', ic: 'sx_portale', passo: 0, vita: 300, dura: STAGIONE * 2, fermo: 1 },
  capoalieno: { r: 'al', nome: 'Comandante alieno', ic: 'sx_capoalieno_2', passo: 0.08, vita: 420, vede: 20, dura: ANNO, tira: 'laser' }, corazzato: { r: 'al', nome: 'Alieni corazzati', ic: 'sx_corazzato_2', passo: 0.07, vita: 260, vede: 16, dura: ANNO, gruppo: 2, tira: 'laser' },
  remorti: { r: 'mo', nome: 'Signore dei morti', ic: 'sx_remorti_2', passo: 0.05, vita: 620, vede: 20, dura: ANNO }, redemoni: { r: 'de', nome: 'Signore dei demoni', ic: 'sx_redemoni_2', passo: 0.08, vita: 700, vede: 20, dura: ANNO, tira: 'fuoco' },
  robotino: { r: 'ro', nome: 'Robot soldato', ic: 'sx_robotino_2', passo: 0.07, vita: 190, vede: 16, dura: ANNO, gruppo: 3, tira: 'laser' }, rerobot: { r: 'ro', nome: 'Re dei robot', ic: 'sx_rerobot_2', passo: 0.06, vita: 640, vede: 20, dura: ANNO, tira: 'laser' },
  lucertolino: { r: 'lu', nome: 'Popolo delle lucertole', ic: 'sx_lucertolino_2', passo: 0.1, vita: 175, vede: 18, dura: ANNO, gruppo: 3 }, paperotto: { r: 'pa', nome: 'Papere soldato', ic: 'sx_paperotto_2', passo: 0.08, vita: 90, vede: 12, dura: ANNO, gruppo: 3, buffo_: 1 },
  temerario: { nome: 'Kamikaze', ic: 'sx_temerario_2', passo: 0.13, vita: 70, vede: 90, dura: STAGIONE }, temeraria: { nome: 'Kamikaze donna', ic: 'sx_temeraria_2', passo: 0.13, vita: 70, vede: 90, dura: STAGIONE },
  lucertolone: { r: 'lu', nome: 'Lucertolone', ic: 'sx_lucertolone_2', passo: 0.07, vita: 1900, vede: 60, dura: STAGIONE * 2, grande: 1, tira: 'fuoco' }, robot: { r: 'ro', nome: 'Robot impazzito', ic: 'sx_robot_2', passo: 0.06, vita: 1800, vede: 60, dura: STAGIONE * 2, grande: 1 },
  fantasma: { r: 'fa', nome: 'Fantasma', ic: 'sx_fantasma_2', passo: 0.06, vita: 9999, vede: 12, dura: ANNO, etereo: 1 }, demone: { r: 'de', nome: 'Diavoletti', ic: 'sx_demone_2', passo: 0.1, vita: 170, vede: 20, dura: STAGIONE * 2, gruppo: 3, tira: 'fuoco' }, sarcofago: { nome: 'Sarcofago', ic: 'sx_sarcofago', passo: 0, vita: 200, dura: STAGIONE * 2, fermo: 1 },
  papera: { r: 'pa', nome: 'Papera gigante', ic: 'sx_papera', passo: 0.05, vita: 700, vede: 0, dura: ANNO, grande: 1, buffo: 1 }, pollo: { nome: 'Pollo gigante', ic: 'sx_pollo', passo: 0.1, vita: 500, vede: 0, dura: ANNO, grande: 1, buffo: 1 }, pianta: { nome: 'Pianta carnivora', ic: 'sx_pianta', passo: 0, vita: 220, vede: 2.6, dura: ANNO, fermo: 1 },
};
// miccia (passi), raggio, forza; e = che cosa resta
export const BOMBE = {
  tonda: { nome: 'Bomba', ic: 'sx_b_tonda', m: 26, r: 2.6, f: 120, e: 'fuoco' }, dinamite: { nome: 'Dinamite', ic: 'sx_b_dinamite', m: 30, r: 3.4, f: 150, e: 'fuoco' }, barile: { nome: 'Barile di polvere', ic: 'sx_b_barile', m: 34, r: 3.8, f: 150, e: 'fuoco' }, bottiglia: { nome: 'Bottiglia incendiaria', ic: 'sx_b_bottiglia', m: 8, r: 1.6, f: 40, e: 'rogo', cade: 1 },
  aerea: { nome: 'Bomba dal cielo', ic: 'sx_b_aerea', m: 14, r: 4.4, f: 170, e: 'fuoco', cade: 1 }, atomica: { nome: 'Bomba atomica', ic: 'sx_b_atomica', m: 26, r: 13, f: 260, e: 'atomo', cade: 1 }, missile: { nome: 'Missile', ic: 'sx_b_missile', m: 12, r: 5, f: 190, e: 'fuoco', cade: 1 }, mina: { nome: 'Mina', ic: 'sx_b_mina', m: 1e9, r: 2.8, f: 150, e: 'fuoco', passo: 1 },
  ghiaccio: { nome: 'Bomba di ghiaccio', ic: 'sx_b_ghiaccio', m: 18, r: 6, f: 24, e: 'gelo' }, melma: { nome: 'Bomba di melma', ic: 'sx_b_melma', m: 18, r: 5, f: 14, e: 'melma' }, buco: { nome: 'Buco nero', ic: 'sx_b_buco', m: 22, r: 7, f: 0, e: 'buco' }, coriandoli: { nome: 'Coriandoli', ic: 'sx_b_coriandoli', m: 14, r: 10, f: 0, e: 'festa' }, tossico: { nome: 'Barile tossico', ic: 'sx_tossico', m: 30, r: 6, f: 10, e: 'veleno' },
};
const paese = (w, x, y, r = 1e9) => { let b = null, d = r; for (const v of w.villaggi) { if (v.al || !abitanti(w, v).length) continue; const q = dist(v.x + 1, v.y + 1, x, y); if (q < d) { d = q; b = v; } } return b; };
const dillo = (w, k, x, y, frasi) => { const D = (w._.detto ||= {}); if (w.t - (D[k] ?? -999) < 300) return; D[k] = w.t; const v = paese(w, x, y, 40); if (v) racconta(w, 'potere', 3, uno(w, frasi).replaceAll('{v}', v.nome), { x, y }); };
const FRASI = {
  zombie: ['Vicino a {v} la terra si muove da sotto. Qualcuno esce, e non saluta.', 'Alle porte di {v} bussa gente che era già stata salutata.'], alieno: ['Tre ospiti verdi chiedono a {v} dove sia il capo. Nessuno sa chi indicare.'], disco: ['Una luce si ferma sopra {v}. Le mucche guardano in su, tutte insieme.'], madre: ['Su {v} cala un\'ombra grande come un paese. Ma è mezzogiorno.'],
  tripode: ['Sopra i tetti di {v} si vedono tre gambe di ferro. Poi arriva il resto.'], temerario: ['Qualcuno corre verso {v} con una bomba in braccio e gli occhiali da aviatore.'], lucertolone: ['Dal bosco vicino a {v} esce una lucertola alta come il campanile.'], robot: ['Una cosa di ferro cammina verso {v}, e non si ferma quando glielo chiedono.'], fantasma: ['A {v} qualcuno cammina senza toccare terra.'],
  robotino: ['A {v} arrivano in fila, con lo stesso passo e lo stesso occhio acceso.'], lucertolino: ['Vicino a {v} qualcuno con la coda chiede di chi sia questa terra. Non aspetta la risposta.'], paperotto: ['Tre papere con l\'elmo passano da {v} marciando. Una saluta.'],
  demone: ['A {v} c\'è odore di zolfo e qualcuno che ride.'], papera: ['Una papera grande come una casa si siede vicino a {v}. Non vuole niente.'], pollo: ['Un pollo gigante attraversa la strada di {v}. Nessuno chiede perché.'],
};
export function nascono(w, k, x, y, zitto) {
  const s = STRANI[k]; if (!s) return false; w.strani ||= []; if (w.strani.length > 230) return false;
  for (let i = 0; i < (zitto ? 1 : s.gruppo || 1); i++) { const X = lim(x + (i ? rf(w, -1.4, 1.4) : 0), 2, L - 3), Y = lim(y + (i ? rf(w, -1, 1) : 0), 2, L - 3); w.strani.push({ id: w.prossimo++, k, x: X, y: Y, hp: s.vita, da: w.t, fine: w.t + s.dura * rf(w, 0.7, 1.2), tx: X, ty: Y, dir: 1, st: 'nasce', att: s.vola ? 0 : 20, ca: 0, p: 0 }); }
  if (!zitto) { const q = { zombia: 'zombie', zombone: 'zombie', scheletro: 'zombie', temeraria: 'temerario' }[k] || k; if (FRASI[q]) dillo(w, k, x, y, FRASI[q]); } return true;
}
export function innesca(w, k, x, y) { const b = BOMBE[k]; if (!b) return false; (w.bombe ||= []).push({ id: w.prossimo++, k, x, y, da: w.t, a: b.passo ? 0 : w.t + b.m }); if (w.bombe.length > 80) w.bombe.shift(); return true; }

export function scoppia(w, R, k, x, y) {
  const b = BOMBE[k], r = b.r; (w.scoppi ||= []).push({ k: b.e, x, y, r, t: w.t }); if (w.scoppi.length > 24) w.scoppi.shift(); const vic = (o, m = 1) => dist(o.x, o.y, x, y) < r * m;
  if (b.e === 'festa') { for (const v of w.villaggi) if (vic(v, 2)) v.umore = lim(v.umore + 14, 0, 100); for (const p of w.gente) if (vic(p)) emo(w, p, 'u_cura', 80); return; }
  const causa = b.e === 'veleno' ? 'malattia' : b.e === 'gelo' ? 'freddo' : 'scoppio';
  for (const p of [...w.gente]) { if (p.morto || p.nave || !vic(p)) continue; const d = dist(p.x, p.y, x, y) / r, q = b.e === 'buco' ? (d < 0.55 ? 999 : 20) : b.f * (1.1 - d) * (p.dentro ? 0.6 : 1); p.hp -= q; p.male = causa; emo(w, p, 'u_teschio', 60); if (p.hp <= 0) muore(w, R, p, causa); else if (b.e === 'melma') p.att = Math.max(p.att, 220); }
  for (const q of w.bestie) if (vic(q)) { q.hp -= b.e === 'buco' ? 400 : b.f; if (q.hp <= 0) mortaBestia(w, R, q); } for (const s of w.strani || []) if (vic(s, 0.9) && !STRANI[s.k].etereo) { s.hp -= b.e === 'buco' ? 9999 : b.f * 1.6; }
  if (['fuoco', 'atomo', 'buco', 'rogo'].includes(b.e)) for (const e of w.edifici) { if (R.edifici[e.k].centro) continue; const d = dist(e.x + e.w / 2, e.y + e.h / 2, x, y) / (r + 1); if (d < 1) e.hp -= b.e === 'buco' ? 999 : b.f * (1.15 - d); }
  if (b.e === 'fuoco' || b.e === 'atomo') { w.crateri.push({ x, y, t: w.t }); if (w.crateri.length > 12) w.crateri.shift(); w.nodi = w.nodi.filter((n) => dist(n.x, n.y, x, y) > r * 0.6); w._.sporco = true; for (let i = 0; i < (b.e === 'atomo' ? 16 : 3); i++) { const a = rnd(w) * 6.28, q = r * rf(w, 0.4, 0.9); incendia(w, (x + Math.cos(a) * q) | 0, (y + Math.sin(a) * q) | 0); } }
  if (b.e === 'rogo') for (let i = 0; i < 6; i++) incendia(w, (x + rf(w, -1.6, 1.6)) | 0, (y + rf(w, -1.3, 1.3)) | 0); if (b.e === 'buco') { w.nodi = w.nodi.filter((n) => dist(n.x, n.y, x, y) > r * 0.7); w._.sporco = true; }
  if (b.e === 'atomo' || b.e === 'veleno') { const m = nuovoMorbo(w); let n = 0; for (const p of w.gente) if (n < 14 && !p.morto && dist(p.x, p.y, x, y) < r * 1.7 && ammala(w, p, m)) n++; }
  if (b.e === 'atomo') dillo(w, k, x, y, ['Sopra {v} si alza un fungo di luce. Poi, per un po\', nessun rumore.', 'A {v} per un istante è giorno due volte.']);
}

const MORTI = new Set(['zombie', 'zombia', 'zombone', 'scheletro', 'remorti']);
function preda(w, s, r) { let b = null, bd = r; for (const p of w.gente) { if (p.morto || p.dentro || p.nave) continue; const d = Math.abs(p.x - s.x) + Math.abs(p.y - s.y); if (d < bd) { bd = d; b = p; } } return b; }
function cammina(w, s, x, y, v, libero) {
  const dx = x - s.x, dy = y - s.y, d = Math.hypot(dx, dy); if (d < 0.05) return true; if (Math.abs(dx) > 0.1) s.dir = dx < 0 ? -1 : 1; const k = Math.min(1, v / d), ok = (a, b) => dentro(a | 0, b | 0) && (libero === 2 || (libero ? w.terra[idx(a | 0, b | 0)] > T.ACQUA : !w._.bl[idx(a | 0, b | 0)])); const X = s.x + dx * k, Y = s.y + dy * k;
  if (ok(X, Y)) { s.x = X; s.y = Y; } else if (ok(X, s.y) && Math.abs(dx) > 0.2) s.x = X; else if (ok(s.x, Y) && Math.abs(dy) > 0.2) s.y = Y; else { s.st = 'fermo'; s.x += rf(w, -0.1, 0.1); return true; } s.st = 'va'; return d <= v;
}
const spara = (w, s, x, y, k) => { w.tiri = (w.tiri || []).filter((c) => w.t - c.t < 24); w.tiri.push({ x0: +s.x.toFixed(2), y0: +(s.y - 1).toFixed(2), x: +x.toFixed(2), y: +y.toFixed(2), t: w.t, k }); };
export function tickStrani(w, R) {
  if (w.bombe?.length) { let via = 0; for (const b of w.bombe) { if (b.a ? w.t >= b.a : (w.t + b.id) % 6 === 0 && w.t - b.da > 40 && [w.gente, w.bestie, w.strani || []].some((l) => l.some((p) => !p.dentro && Math.abs(p.x - b.x) + Math.abs(p.y - b.y) < 0.9))) { b.via = via = 1; scoppia(w, R, b.k, b.x, b.y); } } if (via) w.bombe = w.bombe.filter((b) => !b.via); }
  if (!w.strani?.length) return; let via = 0;
  for (const s of w.strani) {
    const D = STRANI[s.k]; if (!D || s.hp <= 0 || w.t > s.fine) { s.via = via = 1; if (s.hp <= 0 && D && !D.etereo) { w.anime.push({ x: s.x, y: s.y, t: w.t }); if (D.grande || D.vola) { racconta(w, 'potere', 3, `${s.k === 'madre' ? "L'" : ['papera', 'pianta', 'zombia', 'tomba'].includes(s.k) ? 'La ' : ['scheletro', 'zombone', 'zombie'].includes(s.k) ? 'Lo ' : 'Il '}${D.nome.toLowerCase()} è a terra. Per un momento nessuno ci crede.`, { x: s.x, y: s.y }); (w.scoppi ||= []).push({ k: 'fuoco', x: s.x, y: s.y, r: 2, t: w.t }); if (s.k === 'disco' || s.k === 'madre') nascono(w, 'schianto', s.x, s.y, 1); } } continue; }
    if (s.o || s.c) { if (s.att > 0) { s.att--; if (s.st !== 'nasce' && s.st !== 'colpo') s.st = 'fermo'; continue; } if (s.o ? tickMembro(w, R, s, D, cammina, spara) : cittadino(w, R, s, D, cammina, spara)) continue; }
    if (s.att > 0) { s.att--; if (s.st !== 'nasce' && s.st !== 'colpo') s.st = 'fermo'; continue; } const giro = (w.t + s.id) % 8 === 0;
    if (giro && !D.etereo && !D.buffo && !D.buffo_) difesa(w, R, s, D); if (giro && !D.buffo && !D.buffo_ && s.k !== 'schianto') paura(w, s, D);
    if (MORTI.has(s.k)) morto(w, R, s, D, giro); else if (s.k.startsWith('temerari')) corsa(w, R, s, D); else if (D.vola) disco(w, R, s, D); else if (D.fermo) fermo(w, R, s, D); else if (s.k === 'fantasma') fantasma(w, s, D, giro); else if (D.buffo || D.buffo_) buffo(w, s, D); else mostro(w, R, s, D, giro);
  }
  if (via) w.strani = w.strani.filter((s) => !s.via);
}
// chi è vicino si difende: le guardie e i soldati molto, gli altri come possono
function difesa(w, R, s, D) {
  let n = 0; for (const p of w.gente) { const d = Math.abs(p.x - s.x) + Math.abs(p.y - s.y); if (d > 9 || p.dentro || p.morto || eta(w, p) < 15) continue; const v = w._.vil.get(p.v), F = R.figure?.[p.fi], forte = F?.legge || F?.truppa || F?.guardia || /guard|milit|sold|poliz|gendar|mago|sentin|milite|agente/.test(p.fi || ''), arma = v?.sa.fucili ? 'fucile' : v?.sa.polvere ? 'moschetto' : v?.sa.arco ? 'arco' : null; if (!arma && d > 2.4) continue; if (!forte && (p.cor < 0.55 || !prob(w, 0.3))) continue;
    s.hp -= (forte ? 9 : 3) * (arma === 'fucile' ? 1.8 : arma ? 1.3 : 1) * rf(w, 0.4, 1.2); p.dir = s.x < p.x ? -1 : 1; if (arma && prob(w, 0.6)) { w.tiri = (w.tiri || []).filter((c) => w.t - c.t < 24); w.tiri.push({ x0: +p.x.toFixed(2), y0: +p.y.toFixed(2), x: +s.x.toFixed(2), y: +s.y.toFixed(2), t: w.t, k: arma }); } if (++n > 7) break; }
}
function paura(w, s, D) { const r = D.grande || D.vola ? 8 : 5; for (const p of w.gente) { if (p.dentro || p.morto || p.nave || p.barca || p.f?.k === 'fuggi' || p.f?.k === 'guerra' || p.cor > 0.8 || Math.abs(p.x - s.x) > r || Math.abs(p.y - s.y) > r || !prob(w, 0.5)) continue; const a = Math.atan2(p.y - s.y || 0.1, p.x - s.x); p.via = null; p.att = 0; p.st = 'fermo'; p.f = { k: 'fuggi' }; if (vai(w, p, lim(p.x + Math.cos(a) * 12, 3, L - 4), lim(p.y + Math.sin(a) * 9, 3, L - 4))) emo(w, p, 'u_teschio', 40); else p.f = null; } }
function morto(w, R, s, D, giro) {
  let p = s.p && w._.id.get(s.p); if (!p || p.morto || p.dentro) { p = null; s.p = 0; } if (giro && !p) { p = preda(w, s, D.vede); s.p = p?.id || 0; }
  if (p) { const d = dist(p.x, p.y, s.x, s.y); if (d > D.vede * 1.4) { s.p = 0; return; } if (d < 0.8) { s.st = 'colpo'; s.dir = p.x < s.x ? -1 : 1; s.att = 14; p.hp -= s.k === 'zombone' || s.k === 'remorti' ? 50 : 28; p.male = 'zombie'; emo(w, p, 'u_teschio', 40); if (p.hp <= 0) { const { x, y } = p, f = p.s === 'f'; muore(w, R, p, 'zombie'); if (s.k !== 'scheletro' && w.strani.filter((q) => MORTI.has(q.k)).length < 90) nascono(w, f ? 'zombia' : 'zombie', x, y, 1); s.p = 0; s.hp = Math.min(D.vita, s.hp + 20); } return; } cammina(w, s, p.x, p.y, D.passo); return; }
  if (cammina(w, s, s.tx, s.ty, D.passo * 0.6)) { const v = paese(w, s.x, s.y, 70); s.tx = lim((v && prob(w, 0.6) ? v.x : s.x) + rf(w, -7, 7), 3, L - 4); s.ty = lim((v && prob(w, 0.6) ? v.y : s.y) + rf(w, -6, 6), 3, L - 4); s.att = ri(w, 10, 60); }
}
// corre verso la piazza più vicina, si ferma, alza la bomba
function corsa(w, R, s, D) { if (s.st === 'pronto') { innesca(w, 'dinamite', s.x, s.y); w.bombe.at(-1).a = w.t + 1; s.hp = 0; s.via = 1; s.k_ = 1; w.strani = w.strani.filter((q) => q !== s); return; } if (!s.v) s.v = paese(w, s.x, s.y)?.id || -1; const v = w._.vil.get(s.v), M = v && ((s.ob && w._.ed?.get?.(s.ob)) || (() => { const l = w.edifici.filter((e) => e.v === v.id && e.fatto && !R.edifici[e.k].piano && !R.edifici[e.k].centro), e = l.length && (w.strani.filter((q) => q.v === s.v && q.k.startsWith('temerari')).length > 1 ? l[(s.id * 7) % l.length] : null); s.ob = e ? e.id : 0; return e; })()), mx = M ? M.x + M.w / 2 : v ? v.x + 1 : 0, my = M ? M.y + M.h + 0.5 : v ? v.y + 2.6 : 0; if (!v) { s.st = 'pronto'; s.att = 40; return; } if (w.t % 40 === 0 && dist(s.x, s.y, s.px ?? -9, s.py ?? -9) < 0.6) s.bl = (s.bl || 0) + 1; if (w.t % 40 === 0) { s.px = s.x; s.py = s.y; }
  if (cammina(w, s, mx, my, D.passo, s.bl > 1 ? 2 : 0) && dist(s.x, s.y, mx, my) < 2 || dist(s.x, s.y, mx, my) < 1.6 || s.bl > 9) { s.st = 'pronto'; s.att = 26; } }
function disco(w, R, s, D) {
  if (s.fase === 2) { s.x += s.dir * 0.8; s.y -= 0.35; s.st = 'va'; if (!dentro(s.x | 0, (s.y - 2) | 0) || w.t > s.via_) s.fine = 0; return; }
  if (s.fase === 1) { s.st = 'rapisce'; const q = s.pr && (w._.be.get(s.pr) || w._.id.get(s.pr)); if (w.t >= s.fu) { if (q && !q.morto && !q.morta && dist(q.x, q.y, s.x, s.y) < 3) { if (q.nome) { const p = q; p.bio.push({ t: w.t, s: 'sale su una luce, e torna' }); const v = paese(w, rf(w, 0, L), rf(w, 0, L)); if (v && prob(w, 0.6)) { p.x = v.x + 1; p.y = v.y + 3; p.f = null; p.via = null; p.att = 90; racconta(w, 'potere', 3, `${p.nome} sparisce dentro una luce e ricompare a ${v.nome}, in piedi, con le scarpe scambiate.`, { x: v.x, y: v.y }, p.id); } else muore(w, R, p, 'alieni'); } else { q.morta = true; w._.sporcoBe = true; } } s.presi = (s.presi || 0) + 1; s.fase = 0; s.pr = 0; } else if (q) { q.att = Math.max(q.att || 0, 10); } if (s.presi >= (s.k === 'madre' ? 5 : 3)) { s.fase = 2; s.via_ = w.t + 220; } return; }
  let q = s.pr && (w._.be.get(s.pr) || w._.id.get(s.pr)); if (!q || q.morto || q.morta || q.dentro) { const v = paese(w, s.x, s.y); s.pr = 0; if (!v) { s.fase = 2; s.via_ = w.t + 220; return; } const l = [...w.bestie.filter((b) => dist(b.x, b.y, v.x, v.y) < 22), ...w.gente.filter((p) => p.v === v.id && !p.dentro && !p.nave && dist(p.x, p.y, v.x, v.y) < 20)]; if (!l.length) { cammina(w, s, v.x + rf(w, -8, 8), v.y - 3, D.passo, 2); return; } q = uno(w, l); s.pr = q.id; }
  if (cammina(w, s, q.x, q.y, D.passo, 2)) { s.fase = 1; s.fu = w.t + 46; if (s.k === 'madre' && prob(w, 0.5)) nascono(w, 'alieno', q.x, q.y, 1); }
}
function fermo(w, R, s, D) {
  s.st = 'fermo'; if (s.k === 'pianta') { if ((w.t + s.id) % 12 === 0) { const p = preda(w, s, D.vede); if (p) { s.st = 'colpo'; s.att = 24; p.hp -= 40; p.male = 'bestia'; p.boia = 'una pianta con i denti'; if (p.hp <= 0) muore(w, R, p, 'bestia'); } } return; }
  const e = { tomba: [['zombie', 'zombia', 'zombie', 'scheletro'], 150], sarcofago: [['scheletro'], 220], portale: [['demone', 'alieno', 'fantasma', 'scheletro'], 260] }[s.k]; if (e && (w.t + s.id) % e[1] === 0 && (s.n || 0) < 9) { s.n = (s.n || 0) + 1; nascono(w, uno(w, e[0]), s.x + rf(w, -1.2, 1.2), s.y + 1, 1); }
}
function fantasma(w, s, D, giro) { if (giro && !(s.ca > w.t)) { const p = preda(w, s, 4); if (p) { s.st = 'colpo'; s.att = 30; s.ca = w.t + 160; emo(w, p, 'u_teschio', 70); p.att = 0; p.f = { k: 'fuggi' }; vai(w, p, lim(p.x + rf(w, -12, 12), 3, L - 4), lim(p.y + rf(w, -9, 9), 3, L - 4)); return; } } if (cammina(w, s, s.tx, s.ty, D.passo, 2)) { const v = paese(w, s.x, s.y, 60); s.tx = lim((v ? v.x : s.x) + rf(w, -9, 9), 3, L - 4); s.ty = lim((v ? v.y : s.y) + rf(w, -8, 8), 3, L - 4); s.att = ri(w, 5, 40); } }
function buffo(w, s, D) { if (cammina(w, s, s.tx, s.ty, D.passo, 1)) { s.tx = lim(s.x + rf(w, -10, 10), 3, L - 4); s.ty = lim(s.y + rf(w, -8, 8), 3, L - 4); s.att = ri(w, 40, 200); if (s.k === 'pollo' && prob(w, 0.2)) { const v = paese(w, s.x, s.y, 24); if (v) v.m.carne = (v.m.carne || 0) + 4; } } }
// mostri, tripodi, marziani, diavoletti: puntano al paese più vicino e colpiscono quello che trovano
function mostro(w, R, s, D, giro) {
  const v = w._.vil.get(s.v) || paese(w, s.x, s.y, 90); if (!v || !abitanti(w, v).length) { s.v = 0; if (cammina(w, s, s.tx, s.ty, D.passo * 0.6, D.grande)) { s.tx = lim(s.x + rf(w, -9, 9), 3, L - 4); s.ty = lim(s.y + rf(w, -7, 7), 3, L - 4); s.att = 40; } return; } s.v = v.id;
  if (s.ca <= w.t) { // un colpo
    if (D.tira) { const p = preda(w, s, D.grande ? 9 : 6); if (p) { s.st = 'colpo'; s.dir = p.x < s.x ? -1 : 1; s.att = 16; s.ca = w.t + ri(w, 40, 80); spara(w, s, p.x, p.y, D.tira); p.hp -= D.grande ? 60 : 24; p.male = D.tira === 'fuoco' ? 'fuoco' : 'alieni'; if (p.hp <= 0) muore(w, R, p, p.male); if (D.tira === 'fuoco' && prob(w, 0.5)) incendia(w, p.x | 0, p.y | 0); return; } }
    const e = w.edifici.find((e) => e.fatto && !R.edifici[e.k].centro && !R.edifici[e.k].piano && dist(e.x + e.w / 2, e.y + e.h / 2, s.x, s.y) < (D.grande ? 3.4 : 2.4)); if (e && (D.grande || D.tira === 'fuoco' || prob(w, 0.2))) { s.st = 'colpo'; s.dir = e.x < s.x ? -1 : 1; s.att = 22; s.ca = w.t + ri(w, 30, 60); e.hp -= D.grande ? 45 : 12; w.colpi = (w.colpi || []).filter((c) => w.t - c.t < 60); if (D.tira === 'fuoco') incendia(w, (e.x + e.w / 2) | 0, (e.y + e.h - 1) | 0); (w.scoppi ||= []).push({ k: 'polvere', x: e.x + e.w / 2, y: e.y + e.h, r: 1.4, t: w.t }); if (w.scoppi.length > 24) w.scoppi.shift(); if (e.hp <= 0) s.rotti = (s.rotti || 0) + 1; if (s.rotti > 5) { s.rotti = 0; s.v = 0; s.fine = Math.min(s.fine, w.t + GIORNO); } return; }
  }
  if (cammina(w, s, s.tx, s.ty, D.passo, D.grande) || giro && dist(s.tx, s.ty, v.x, v.y) > 14) { const m = w.edifici.filter((e) => e.v === v.id); const e = m.length ? uno(w, m) : v; s.tx = lim(e.x + rf(w, 0, 3), 3, L - 4); s.ty = lim(e.y + (e.h || 1) + rf(w, 0, 1.4), 3, L - 4); if (!D.grande) s.att = ri(w, 0, 30); }
}
