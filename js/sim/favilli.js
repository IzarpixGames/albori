// I Favilli: bisogni, scelte, lavori, legami. Ogni Favillo decide da solo che cosa fare.
import { corpoPersona, corpoBestia, arrivoCorpo, fineCorpo } from './corpi.js'; import { voglia, armato } from './mestieri.js'; import { arrivoDono, apreDono } from './natale.js'; import { affare } from './moneta.js'; import { arrivoPresidio } from './braciere.js';
import { compito, arrivoCompito, fineCompito } from './figure.js';
import { abitudine, arrivoAbitudine, fineAbitudine, malato, pericolo, tavola, sepolto } from './abitudini.js';
import { L, GIORNO, STAGIONE, ANNO, T, POP_MAX, rnd, rf, ri, prob, uno, lim, idx, dentro, dist, eta, ora, stagione } from './base.js';
import { percorso, libera, alMargine } from './strade.js';
import { racconta } from './cronaca.js';
import { nomePersona } from './nomi.js';
import { mod, abitanti, centro, deposita, pratica, scopri, insegna, trapela, lavori, finito, sa, capienza, metaPop } from './villaggi.js'; import { un, al, Su, primo as primoDi } from './parole.js';
import { tempLocale, pioggiaIn, incendia } from './cielo.js';
import { sviene, tickGiocatore, tickSolitario, caduto } from './giocatore.js'; import { tickPerso } from './richieste.js'; import { tickGiustizia } from './armi.js'; import { tickSoldato } from './battaglie.js'; import { mortaBestia } from './bestie.js';
import { occupata, imbarca, sbarca, aTerra } from './viaggi.js'; import { svago, svagoBimbo, arrivoSvago, finitoSvago } from './svago.js';

export const emo = (w, p, k, d = 45) => { p.emo = { k, f: w.t + d }; };
export const gen = (p, m, f) => (p.s === 'f' ? f : m);
export const MESTIERI = { taglia: ['boscaiolo', 'boscaiola'], raccogli: ['raccoglitore', 'raccoglitrice'], caccia: ['cacciatore', 'cacciatrice'], pesca: ['pescatore', 'pescatrice'], scava: ['cavatore', 'cavatrice'], costruisci: ['costruttore', 'costruttrice'], coltiva: ['contadino', 'contadina'], alleva: ['pastore', 'pastora'], artigianato: ['artigiano', 'artigiana'], cucina: ['fornaio', 'fornaia'], esplora: ['esploratore', 'esploratrice'], studia: ['studioso', 'studiosa'], commercia: ['mercante', 'mercante'], prega: ['sciamano', 'sciamana'], combatti: ['guerriero', 'guerriera'], prova: ['inventore', 'inventrice'], naviga: ['marinaio', 'marinaia'], cura: ['guaritore', 'guaritrice'], cavalca: ['cavaliere', 'cavaliera'] };
// i mestieri cambiano nome con il tempo
export function nomeMestiere(p, a, era = 0) { const x = era >= 4 && { taglia: 'falegname', raccogli: 'giardiniere', artigianato: ['operaio', 'operaia'], cura: ['medico', 'medica'], studia: ['scienziato', 'scienziata'], combatti: ['soldato', 'soldata'] }[a] || era >= 2 && { cura: ['medico', 'medica'], artigianato: ['fabbro', 'fabbra'], prega: ['sacerdote', 'sacerdotessa'], raccogli: ['erborista', 'erborista'] }[a] || MESTIERI[a]; return Array.isArray(x) ? x[p.s === 'f' ? 1 : 0] : x || ''; }
export function mestiere(p) { let b = null, m = 11; for (const k in p.ab) if (MESTIERI[k] && p.ab[k] > m) { m = p.ab[k]; b = k; } return b; }
export const abilita = (p, a) => 1 - Math.exp(-(p.ab[a] || 0) / 42); // 0 = mai fatto, 1 = maestro

export function nuovoFavillo(w, o) {
  const m = o.ma, d = o.pd, er = (k) => lim(m && d ? (m[k] + d[k]) / 2 + rf(w, -0.3, 0.3) : rf(w, 0.08, 0.95), 0.03, 0.98);
  const s = o.s || (prob(w, 0.5) ? 'f' : 'm');
  const p = { id: w.prossimo++, nome: '', s, nato: Math.round(w.t - (o.eta || 0) * ANNO), v: o.v, x: o.x, y: o.y, cur: er('cur'), cor: er('cor'), lab: er('lab'), soc: er('soc'), lon: rf(w, 50, 80), fame: 20, hp: 100, malato: 0, ab: {}, leg: {}, ma: m?.id || 0, pd: d?.id || 0, pa: 0, figli: 0, casa: 0, f: null, via: null, vi: 0, att: 0, car: null, bio: [], fama: 0, isp: 0, tin: Math.floor(rnd(w) * 5), st: 'fermo', ult: -9999, morto: false, dentro: 0, dir: 1, emo: null, male: '', boia: '', morbo: 0, bagnato: 0, imm: [], fi: '' };
  p.nome = nomePersona(w, s); w.gente.push(p); w._.id.set(p.id, p); (w._.pop.get(p.v) || w._.pop.set(p.v, []).get(p.v)).push(p); return p;
}
export function sangue(w, x, y, n = 1) { w.sangue.push({ x: +x.toFixed(2), y: +y.toFixed(2), t: w.t, n }); if (w.sangue.length > 160) w.sangue.shift(); }

const CAUSE = { fame: 'di fame', malattia: 'di malattia', bestia: null, freddo: 'di freddo', guerra: 'in battaglia', fuoco: 'tra le fiamme', fulmine: 'colpito da un fulmine', meteora: 'sotto il fuoco caduto dal cielo', tornado: 'portato via dal vento', terremoto: 'sotto le macerie del terremoto', mare: 'in mare', sfida: 'per il comando', rivolta: 'nella rivolta', eta: 'di vecchiaia', zombie: 'sotto i morsi di chi era già morto', scoppio: 'in uno scoppio', alieni: 'in una luce che non è di qui' };
const DENTI = /tirannosauro|velociraptor|smilodonte|leone/; // questi non lasciano niente da seppellire
export function muore(w, R, p, causa) {
  if (p.morto) return; if (p.immortale) { if (p.id === w.giu) return causa === 'eta' && p.hp > 0 ? undefined : sviene(w, p); p.hp = 100; p.malato = 0; p.male = ''; return; } p.morto = true; if (p.id === w.giu) caduto(w, p, causa); if (causa === 'bestia' && p.boia) p.mangiato = DENTI.test(p.boia) ? 1 : 0; sepolto(w, p, w._.vil.get(p.v)); p.corpo_ = corpoPersona(w, p, causa); w._.sporcoGente = true; w.contati.morti++; w.contati.cause[causa] = (w.contati.cause[causa] || 0) + 1; if (causa === 'guerra') for (const g of Object.values(w.guerre || {})) if (!g.fine) { if (p.nem && p.nem !== g.a && p.nem !== g.b) continue; if (g.a === p.v) g.ma++; else if (g.b === p.v) g.mb++; } const v = w._.vil.get(p.v); if (v) { const c = (v.cn ||= { n: 0, m: 0, g: 0, e: 0 }); c.m++; if (causa === 'guerra') c.g++; if (causa === 'malattia') c.e++; } const e = Math.floor(eta(w, p)); w.anime.push({ x: p.x, y: p.y, t: w.t });
  if (w.anime.length > 40) w.anime.shift(); if (v) { v.morti += causa === 'eta' ? 0.3 : 1; } if (p.pa) { const c = w._.id.get(p.pa); if (c) { c.pa = 0; c.bio.push({ t: w.t, s: `perde ${p.nome}` }); emo(w, c, 'u_teschio', 120); } }
  const come = causa === 'bestia' ? `${gen(p, 'sbranato', 'sbranata')} da ${p.boia || 'un animale'}` : causa === 'fulmine' ? gen(p, 'colpito', 'colpita') + ' da un fulmine' : causa === 'tornado' ? gen(p, 'portato', 'portata') + ' via dal vento' : CAUSE[causa] || '', nota = p.fama > 5 || v?.capo === p.id || p.id === w.primo || p.id === w.prima, strano = ['bestia', 'guerra', 'mare', 'sfida', 'rivolta', 'fulmine', 'meteora', 'zombie', 'scoppio', 'alieni'].includes(causa);
  // in cronaca finisce solo chi ha lasciato un segno: i primi due, chi ha scoperto qualcosa per primo al mondo, chi portava una corona
  const segno = p.id === w.primo || p.id === w.prima ? ', dei primi due venuti al mondo,' : p.inv && R.scoperte[p.inv] ? `, a cui si deve ${R.scoperte[p.inv].nome},` : '', re = v?.capo === p.id && (v.gov === 4 || v.gov === 6);
  racconta(w, 'morte', segno ? 3 : re ? 2 : 1, `${p.nome}${segno} muore ${come} a ${e} ${e === 1 ? 'anno' : 'anni'}.${nota ? ' La sua luce sale più alta delle altre.' : ''}`, p, p.id, { causa });
  if (['bestia', 'guerra', 'sfida', 'rivolta'].includes(causa)) { sangue(w, p.x, p.y, 4); sangue(w, p.x + rf(w, -0.6, 0.6), p.y + rf(w, -0.4, 0.4), 2); }
  if (v?.capo === p.id) v.capo = 0; w.albero[p.id] = { n: p.nome, s: p.s, na: p.nato, mo: w.t, ma: p.ma, pd: p.pd, c: causa }; const ks = Object.keys(w.albero); if (ks.length > 900) delete w.albero[ks[0]];
}

// ---- movimento ----
export function vai(w, p, x, y, mare) {
  const v = w._.vil.get(p.v), suAcqua = mare && v && barcaDi(v), bl = suAcqua ? w._.blm : w._.bl; if (!suAcqua && w._.zona[idx(p.x | 0, p.y | 0)] !== w._.zona[idx(lim(x | 0, 0, L - 1), lim(y | 0, 0, L - 1))]) return false; const via = percorso(bl, p.x, p.y, x, y); if (!via) return false; p.via = via; p.vi = 0; return true;
}
export const BARCHE = [['tavola', 'tavola', 0.16, 0.55, 4], ['zattera', 'zattera', 0.06, 0.7, 6], ['canoa', 'canoa', 0.025, 1, 9], ['vela', 'barca_vela', 0.006, 1.5, 14], ['vapore', 'motoscafo', 0.001, 2, 18]]; // scoperta, sprite, rischio di cadere, velocità, distanza
export function barcaDi(v) { let b = null; for (const q of BARCHE) if (v.sa[q[0]]) b = q; return b; }
export const inAcqua = (w, p) => w.terra[idx(p.x | 0, p.y | 0)] <= T.ACQUA;

const BRIO = { rincorri: 1.4, corre: 1.35, scia: 2, calcio: 1.35, corsa: 1.6, cavalli: 2.2, pattina: 1.7, slittino: 2.2, pastore: 0.8, tennis: 1.2, volley: 1.1 };
export const aCavallo = (p, v) => !!v?.sa.cavalcare && (v.era || 0) < 6 && p.id % 4 !== 0 && ['esplora', 'commercia', 'razzia', 'migra', 'difendi'].includes(p.f?.k);
export function muovi(w, R, p, v) {
  const e = eta(w, p), i = idx(p.x | 0, p.y | 0), mare = w.terra[i] <= T.ACQUA; if (mare !== !!p.barca) { if (mare) imbarca(w, p, v); else sbarca(w, p); } if (p.barca) { const b = w._.ba.get(p.barca); if (b) { b.x = p.x; b.y = p.y; b.dir = p.dir; } } let s = 0.21 * (p.tra ? (p.tra.t === 'b' ? 0.72 : v.era > 3 ? 1.7 : 0.85) : p.f?.k === 'corpo' && (v.era > 3) && !p.f.s ? 1.7 : 1) * mod(v, 'passo') * (e < 12 ? 0.8 : e > 62 ? 0.72 : 1) * (p.malato ? 0.6 : 1) * (p.f?.k === 'fuggi' ? (p.f.corre ? 1.5 : 1.05) : p.f?.k === 'guerra' ? 1.3 : p.f?.k === 'svago' ? (BRIO[p.f.s || p.f.g] || 1) : 1);
  if (mare) s = 0.17 * (barcaDi(v)?.[3] ?? 0.5); else { if (w.strade?.[i]) s *= w.strade[i] > 1 ? 1.5 : 1.38; else if (w.usura[i] > 14) s *= 1.28; if (aCavallo(p, v)) s *= 1.45; }
  let tx = p.via[p.vi], ty = p.via[p.vi + 1], dx = tx - p.x, dy = ty - p.y, d = Math.hypot(dx, dy); if (Math.abs(dx) > 0.05) p.dir = dx < 0 ? -1 : 1;
  while (d <= s) { p.x = tx; p.y = ty; s -= d; p.vi += 2; if (p.vi >= p.via.length) { p.via = null; arrivato(w, R, p, v); return; } tx = p.via[p.vi]; ty = p.via[p.vi + 1]; dx = tx - p.x; dy = ty - p.y; d = Math.hypot(dx, dy); }
  p.x += dx / d * s; p.y += dy / d * s; const j = idx(p.x | 0, p.y | 0); if (j !== i && !mare) w.usura[j] = Math.min(60, w.usura[j] + 0.5);
}

// ---- un passo di vita ----
export function tickFavillo(w, R, p) {
  if (p.id === w.giu) return tickGiocatore(w, R, p); if (p.v === -1) return tickSolitario(w, R, p, w._.vil.get(-1)); if (p.perso) return tickPerso(w, R, p, w._.vil.get(p.v)); if (p.f?.k === 'giustizia') return tickGiustizia(w, R, p, w._.vil.get(p.v)); // chi è guidato da chi gioca, e chi sta per conto suo
  if (p.nave) { const q = w.mezzi.find((m) => m.id === p.nave); if (q?.gente?.includes(p.id)) { p.x = q.x; p.y = q.y; p.fame = Math.min(p.fame, 45); return; } const v = w._.vil.get(p.v); aTerra(w, p, (v?.x ?? 1) + 1, (v?.y ?? 1) + 3); return; } // in viaggio su una nave: se affonda, qualcuno li ripesca
  p.fame = Math.min(100, p.fame + (p.st === 'dorme' ? 0.09 : 0.2) * (eta(w, p) < 8 ? 0.5 : 1));
  if (p.fame >= 92 && p.st !== 'mangia') { const v = w._.vil.get(p.v); if (v) for (const r in v.m) if (v.m[r] >= 3 && R.risorse[r]?.cibo) { v.m[r] -= 2; p.fame = Math.max(20, p.fame - 60 * R.risorse[r].cibo); break; } } // provviste in tasca
  if (p.fame >= 100) { p.hp -= 0.075; p.male = 'fame'; } else if (p.malato > 0) { p.malato--; p.hp -= p.nera === 2 ? 0.175 : 0.05 / mod(w._.vil.get(p.v), 'cura'); p.male = 'malattia'; } else if (p.hp < 100) p.hp = Math.min(100, p.hp + 0.035);
  if (p.hp <= 0) { if (w.t < ANNO * 14 && (p.id === w.primo || p.id === w.prima)) { p.hp = 25; p.fame = Math.min(p.fame, 60); } else { muore(w, R, p, p.male || 'eta'); return; } } // i primi due sono protetti: senza di loro non c'è storia
  const v = w._.vil.get(p.v); if (!v) return;
  if (p.f?.k === 'presidio') p.fame = Math.min(p.fame, 50);
  if (p.f?.k === 'eredi') p.fame = Math.min(p.fame, 55);
  if (p.f?.k === 'guerra') { p.fame = Math.min(p.fame, 55); return tickSoldato(w, R, p, v); }
  if (p.via) { muovi(w, R, p, v); return; }
  if (p.st === 'parla' && p.con && (w.t + p.id) % 6 === 0) { const q = w._.id.get(p.con); if (!q || q.via || q.dentro || dist(q.x, q.y, p.x, p.y) > 3) { p.con = 0; p.st = p.f?.k === 'parla' ? 'guarda' : 'fermo'; } else voltati(p, q.x); } // l'altro se n'è andato
  if (p.att > 0) { if (--p.att === 0) compiuto(w, R, p, v); return; }
  pensa(w, R, p, v);
}
const casaDi = (w, p) => { const e = p.casa && w._.ed.get(p.casa); return e && e.fatto ? e : null; };
const porta = (e) => [e.x + e.w / 2, e.y + e.h + 0.45];
export function deposito(w, R, v, p) { let b = null, bd = dist(p.x, p.y, v.x + 1, v.y + 2.3); for (const e of w._.dep.get(v.id) || []) { const d = dist(p.x, p.y, ...porta(e)); if (d < bd) { bd = d; b = e; } } return b ? porta(b) : alMargine(w, v.x + 1 + rf(w, -1.3, 1.3), v.y + 1 + rf(w, 1, 1.7)); }

function pensa(w, R, p, v) {
  const h = ora(w), e = eta(w, p); p.f = null; p.st = 'fermo'; p.dentro = 0; if (pericolo(w, R, p)) return;
  if (p.car) { p.f = { k: 'riporta' }; if (!vai(w, p, ...deposito(w, R, v, p), true)) { p.car = null; p.att = 10; } return; }
  if (w._.bl[idx(p.x | 0, p.y | 0)] && !(barcaDi(v) && w.terra[idx(p.x | 0, p.y | 0)] <= T.ACQUA)) { const q = libera(w._.bl, p.x, p.y); if (q) { if (dist(q[0], q[1], p.x, p.y) > 0.8) { p.f = { k: 'esci' }; p.via = [q[0], q[1]]; p.vi = 0; return; } p.x = q[0]; p.y = q[1]; } } // si esce camminando, non di scatto
  if (p.fame > 58) { let c = null; for (const r of R.elRisorse) if (r.tipo === 'cibo' && v.m[r.id] >= 1 && (!c || rnd(w) < 0.45)) c = r.id; if (c) { p.f = { k: 'mangia', r: c }; if (vai(w, p, ...(p.fame < 80 && tavola(w, v, p) || deposito(w, R, v, p)), true)) return; if (p.fame > 90) { p.x = v.x + 1; p.y = v.y + 2.4; } } else if (p.fame > 88 && prob(w, 0.4) && !p.lamento) { emo(w, p, 'i_carne', 60); } }
  if (h >= 21.4 || h < 5.4) { p.f = { k: 'dorme' }; const c = casaDi(w, p); const q = c ? porta(c) : [v.x + 1 + rf(w, -2.4, 2.4), v.y + 1.4 + rf(w, -1.2, 2)]; if (!vai(w, p, q[0], q[1], true)) { p.st = 'dorme'; p.att = 60; if (!c && v.era >= 3) p.dentro = 1; } return; }
  if (p.malato > 0 && prob(w, 0.5) && malato(w, v, p)) return; if (p.malato > 0 && prob(w, 0.8)) { p.f = { k: 'riposa' }; const c = casaDi(w, p); if (!vai(w, p, ...(c ? porta(c) : [v.x + 1, v.y + 2.5]), true)) p.att = 80; return; }
  if (abitudine(w, R, p, v, e, h)) return;
  if (h >= 18.8) return sera(w, R, p, v);
  if (e < 5 || (e < 12 && prob(w, 0.62))) return bimbo(w, R, p, v, e);
  if (e > 63 && prob(w, 0.45)) return sera(w, R, p, v);
  if (prob(w, 0.05 + (1 - p.lab) * 0.09) && p.fame < 60) { if (prob(w, 0.7) && svago(w, R, p, v, e, false)) return; p.f = null; p.via = null; return prob(w, 0.5) ? sera(w, R, p, v) : gioca(w, p, v); }
  lavora(w, R, p, v, e);
}
function bimbo(w, R, p, v, e) { if (e > 2.5 && prob(w, 0.72)) { if (svagoBimbo(w, R, p, v, e)) return; p.f = null; p.via = null; } gioca(w, p, v); }
function gioca(w, p, v) { p.f = { k: 'gioca' }; const a = rnd(w) * 6.28, r = rf(w, 1.6, 6); if (!vai(w, p, ...alMargine(w, v.x + 1 + Math.cos(a) * r, v.y + 1 + Math.sin(a) * r))) p.att = 30; }
function sera(w, R, p, v) { if (p.fi && eta(w, p) > 15 && prob(w, 0.4)) { if (compito(w, R, p, v, true)) return; p.f = null; p.via = null; } if (ora(w) >= 18.8 && prob(w, 0.42)) { const e = eta(w, p); if (e >= 13 && svago(w, R, p, v, e, true)) return; p.f = null; p.via = null; } const a = Math.PI * (0.05 + rnd(w) * 0.9) * (prob(w, 0.8) ? 1 : -1), r = rf(w, 1.5, 2.9); p.f = { k: 'parla' }; if (!vai(w, p, ...alMargine(w, v.x + 1 + Math.cos(a) * r * 1.2, v.y + 1.1 + Math.sin(a) * r))) p.att = 40; }

function lavora(w, R, p, v, e) {
  if (p.fi && e > 15) { if (prob(w, 0.42) && compito(w, R, p, v)) return; p.f = null; p.via = null; }
  const J = w._.lav.get(v.id) || lavori(w, R, v), n = {}; for (const q of abitanti(w, v)) if (q.f?.j) n[q.f.j] = (n[q.f.j] || 0) + 1;
  let b = null, bp = 0; const piccolo = e < 13;
  for (const j of J) {
    if (j.max && (n[j.id] || 0) >= j.max) continue; if (piccolo && j.a !== 'raccogli') continue; if (e > 63 && (j.a === 'caccia' || j.a === 'scava')) continue;
    let s = j.p * (0.55 + rnd(w) * 0.9) * (1 + abilita(p, j.a) * 1.5) / (1 + (n[j.id] || 0) * 0.55) * (piccolo ? 1 : voglia(v, p, j.a)); // chi sa fare una cosa la rifà: così nascono i mestieri
    if (j.a === 'caccia') s *= 0.4 + p.cor * 1.2; else if (j.a === 'esplora') s *= (p.cur + p.cor) * 0.9; else if (j.a === 'studia' || j.a === 'prova') s *= 0.5 + p.cur * 1.1; else if (j.a === 'commercia') s *= 0.4 + p.soc * 1.2; else if (j.a === 'scava' || j.a === 'costruisci' || j.a === 'taglia') s *= 0.6 + p.lab * 0.8;
    if (j.k === 'prova' && v.idea?.chi === p.id) s *= 4; if (s > bp) { bp = s; b = j; }
  }
  if (!b) return gioca(w, p, v); inizia(w, R, p, v, b);
}
const fallito = (w, p) => { p.f = null; p.via = null; p.att = ri(w, 6, 24); };

function inizia(w, R, p, v, j) {
  const f = (p.f = { k: j.k, j: j.id, a: j.a });
  if (j.k === 'nodo') {
    const lista = (w._.siti.get(v.id) || {})[j.t] || []; let n = null, bd = 1e9; for (let k = 0; k < lista.length && k < 26; k++) { const q = lista[k]; if (q.a < 1 || q.cep || q.r > w.t || (q.cr && w.t - q.cr < 6 * GIORNO)) continue; const d = dist(q.x, q.y, p.x, p.y) * 0.5 + k * 0.35 + rnd(w) * 3; if (d < bd) { bd = d; n = q; } }
    if (!n) return fallito(w, p); f.n = n.i; f.nx = n.x; f.ny = n.y; n.r = w.t + 260;
    const d = R.nodi[n.k], [x, y] = n.sx !== undefined ? [n.sx + 0.5, n.sy + 0.5] : [n.x + 0.5 + (p.x < n.x ? -0.62 : 0.62), n.y + (d.albero ? 0.95 : 0.8)];
    // con una barca si pesca al largo
    const bq = j.a === 'pesca' && barcaDi(v); if (bq && prob(w, 0.55) && n.sx !== undefined) { const a = Math.atan2(n.y - n.sy, n.x - n.sx) + rf(w, -0.7, 0.7); for (let r = bq[4]; r > 1.5; r -= 1.3) { const X = n.x + 0.5 + Math.cos(a) * r, Y = n.y + 0.5 + Math.sin(a) * r; if (dentro(X | 0, Y | 0) && w.terra[idx(X | 0, Y | 0)] <= T.ACQUA && !occupata(w, X, Y, null, true) && vai(w, p, X, Y, true)) { f.largo = 1; return; } } }
    if (!vai(w, p, x, y) && ((x | 0) === n.x && (y | 0) === n.y || !vai(w, p, n.x + 0.5, n.y + 0.5))) { n.r = w.t + STAGIONE * 2; fallito(w, p); } /* non ci si arriva: per mezzo anno non ci prova più nessuno */
  } else if (j.k === 'caccia') {
    let b = null, bd = 1e9; for (const q of w.bestie) if (q.k === j.t && !q.v) { const d = dist(q.x, q.y, p.x, p.y); if (d < bd) { bd = d; b = q; } } if (!b || bd > 40) return fallito(w, p); f.pr = b.id; f.lim = w.t + 330; if (!vai(w, p, b.x, b.y)) fallito(w, p);
  } else if (j.k === 'costruisci' || j.k === 'ricetta') {
    const e = w._.ed.get(j.b); if (!e) return fallito(w, p); f.b = e.id; f.r = j.r; const d = R.edifici[e.k];
    if (j.k === 'ricetta') { const r = R.ricette[j.r]; for (const u in r.usa) if ((v.m[u] || 0) < r.usa[u]) return fallito(w, p); for (const u in r.usa) v.m[u] -= r.usa[u]; f.preso = 1; }
    const [x, y] = d.piano ? [e.x + rf(w, 0.4, e.w - 0.4), e.y + rf(w, 0.4, e.h - 0.2)] : [e.x + rf(w, 0.1, e.w - 0.1), e.y + e.h + rf(w, 0.2, 0.6)]; if (!vai(w, p, x, y)) fallito(w, p);
  } else if (j.k === 'cura') { const q = abitanti(w, v).filter((q) => q !== p && (q.malato > 0 || q.hp < 45) && !q.morto).sort((a, b) => a.hp - b.hp)[0]; if (!q) return fallito(w, p); f.q = q.id; if (!vai(w, p, q.x + 0.6, q.y + 0.1)) fallito(w, p); }
  else if (j.k === 'prova') { const o = w.edifici.find((e) => e.v === v.id && e.fatto && (e.k === 'officina' || e.k === 'universita')) ; const [x, y] = o && prob(w, 0.6) ? porta(o) : [v.x + 1 + rf(w, -2, 2), v.y + 2.6]; if (!vai(w, p, x, y)) fallito(w, p); }
  else if (j.k === 'esplora') {
    const m = barcaDi(v), R1 = 16 + Math.min(34, (w.t - v.nato) / ANNO * 2 + 8); for (let k = 0; k < 9; k++) { const a = rnd(w) * 6.28, r = rf(w, 11, R1), x = v.x + Math.cos(a) * r, y = v.y + Math.sin(a) * r; if (dentro(x | 0, y | 0) && !w._.bl[idx(x | 0, y | 0)] && (m || w._.zona[idx(x | 0, y | 0)] === w._.zona[idx(v.x, v.y)]) && vai(w, p, x, y, true)) return; } fallito(w, p);
  } else if (j.k === 'prega') { if (!vai(w, p, ...alMargine(w, v.x + 1 + rf(w, -2.6, 2.6), v.y + 2 + rf(w, 0, 1.4)))) fallito(w, p); }
  else if (j.k === 'commercia') { const o = w._.vil.get(j.o); if (!o) return fallito(w, p); f.o = o.id; let r = null, q = 7; for (const k in v.m) if (v.m[k] > q && R.risorse[k]) { q = v.m[k]; r = k; } if (r) { const n = Math.min(8, v.m[r] * 0.35); v.m[r] -= n; f.r = r; f.q = n; } if (!vai(w, p, o.x + 1 + rf(w, -1.5, 1.5), o.y + 2.6, true)) { if (r) v.m[r] += f.q; (v.chiuse ||= {})[o.id] = w.t + ANNO * 2; w._.lav.delete(v.id); fallito(w, p); } }
}
const tempoLavoro = (p, v, a, base) => Math.max(8, Math.round(base * (1.75 - abilita(p, a) * 1.1) / mod(v, 'velocita.' + a))); // chi comincia è lento, chi ha pratica vola

// ci si gira verso quello che si sta facendo
const voltati = (p, x) => { if (Math.abs(x - p.x) > 0.12) p.dir = x < p.x ? -1 : 1; };
// se il posto è già di qualcuno ci si ferma un passo più in là, non addosso
const POSTO = { ricetta: 1, costruisci: 1, parla: 1, commercia: 1, prega: 1, gioca: 1, compito: 1 };
function scansa(w, p, v, f) {
  if (f.sc || !POSTO[f.k] || p.barca) return false; const o = f.k === 'commercia' && w._.vil.get(f.o); let c = null; for (const g of o ? [v, o] : [v]) { for (const q of abitanti(w, g)) if (q !== p && !q.via && !q.dentro && !q.nave && Math.abs(q.x - p.x) < 0.6 && Math.abs(q.y - p.y) < 0.34) { c = q; break; } if (c) break; } if (!c) return false; f.sc = 1;
  const lato = p.x < c.x || (p.x === c.x && p.id % 2) ? -1 : 1; for (const [a, b] of [[lato * 0.75, 0], [-lato * 0.75, 0], [lato * 0.5, 0.5], [-lato * 0.5, 0.5]]) { const x = c.x + a, y = c.y + b; if (!dentro(x | 0, y | 0) || w._.bl[idx(x | 0, y | 0)] || abitanti(w, v).some((q) => q !== p && !q.via && !q.dentro && Math.abs(q.x - x) < 0.55 && Math.abs(q.y - y) < 0.34)) continue; p.via = [x, y]; p.vi = 0; return true; } return false;
}
function arrivato(w, R, p, v) {
  const f = p.f; if (!f) { p.att = 5; return; } if (scansa(w, p, v, f)) return;
  switch (f.k) {
    case 'nodo': { const n = w._.nodo.get(f.n); if (!n || n.a < 1 || n.cep) return fallito(w, p); p.st = 'lavora'; p.dir = n.x + 0.5 < p.x ? -1 : 1; p.att = tempoLavoro(p, v, f.a, R.nodi[n.k].lavoro); break; }
    case 'caccia': caccia(w, R, p, v, f); break;
    case 'costruisci': { const e = w._.ed.get(f.b); if (!e || e.fatto) return fallito(w, p); p.st = 'lavora'; p.dir = e.x + e.w / 2 < p.x ? -1 : 1; p.att = 45; break; }
    case 'ricetta': { const e = w._.ed.get(f.b); if (e) voltati(p, e.x + e.w / 2); p.st = 'lavora'; p.att = tempoLavoro(p, v, f.a, R.ricette[f.r].lavoro); break; }
    case 'prova': p.st = 'lavora'; p.att = 70; emo(w, p, 'u_idea', 60); break;
    case 'esplora': p.st = 'guarda'; p.att = 30; break;
    case 'prega': p.st = 'prega'; p.att = 80; emo(w, p, 'u_preghiera', 80); break;
    case 'mangia': p.st = 'mangia'; p.att = 14; break;
    case 'dorme': p.st = 'dorme'; p.att = ri(w, 60, 110); p.dentro = casaDi(w, p) || v?.era >= 3 ? 1 : 0; break;
    case 'riposa': p.st = 'dorme'; p.att = 110; break;
    case 'svago': arrivoSvago(w, R, p, v); break; case 'abit': arrivoAbitudine(w, R, p, v); break;
    case 'parla': { p.st = 'parla'; p.att = ri(w, 40, 90); let q = null, bd = 2.1; for (const o of abitanti(w, v)) if (o !== p && !o.via && !o.dentro && (o.st === 'parla' || (o.st === 'guarda' && o.f?.k === 'parla'))) { const d = dist(o.x, o.y, p.x, p.y); if (d < bd) { bd = d; q = o; } } p.con = q ? q.id : 0; if (q) { p.dir = q.x < p.x ? -1 : 1; if (q.st !== 'parla' || !q.con || w._.id.get(q.con)?.st !== 'parla') { q.con = p.id; q.dir = -p.dir; q.st = 'parla'; } } else { p.st = 'guarda'; voltati(p, v.x + 1); } break; }
    case 'compito': arrivoCompito(w, R, p, v); break;
    case 'gioca': p.st = 'gioca'; p.att = ri(w, 20, 70); break;
    case 'riporta': case 'cadavere': p.att = 6; break; case 'corpo': arrivoCorpo(w, R, p, v); break; case 'dono': arrivoDono(w, p); break; case 'portato': p.att = 900; break;
    case 'commercia': { const o = w._.vil.get(f.o); let q = null, bd = 3; if (o) for (const c of abitanti(w, o)) if (!c.via && !c.dentro && !c.nave && (c.st === 'fermo' || c.st === 'parla' || c.st === 'guarda')) { const d = dist(c.x, c.y, p.x, p.y); if (d < bd) { bd = d; q = c; } } p.att = 50; p.con = q ? q.id : 0; if (q) { p.st = 'parla'; voltati(p, q.x); } else { p.st = 'fermo'; if (o) voltati(p, o.x + 1); } break; }
    case 'razzia': if (f.c1 && !f.c2) { f.c2 = 1; p.st = 'accampa'; p.att = ri(w, 110, 230); break; } p.st = 'combatte'; p.att = ri(w, 26, 60); break;
    case 'difendi': p.st = 'combatte'; p.att = 90; break;
    case 'cura': { const q = w._.id.get(f.q); p.st = 'cura'; p.att = tempoLavoro(p, v, 'cura', 60); if (q) { voltati(p, q.x); emo(w, q, 'u_cura', 60); } break; }
    case 'migra': p.st = 'fermo'; p.att = ri(w, 10, 40); break; case 'eredi': p.st = 'fermo'; p.att = 24; break;
    case 'presidio': arrivoPresidio(w, p); break;
    default: p.att = 10;
  }
}

function caccia(w, R, p, v, f) {
  const b = w._.be.get(f.pr); if (!b || b.morta || w.t > f.lim) return fallito(w, p); const s = R.specie[b.k], d = dist(p.x, p.y, b.x, b.y), portata = v.sa.lancia ? 3.4 : 1.4;
  if (d > portata) { if (!vai(w, p, b.x + rf(w, -0.4, 0.4), b.y + rf(w, -0.4, 0.4))) return fallito(w, p); if (p.via.length === 2 && d > 5) { p.via[0] = p.x + (b.x - p.x) * 0.55; p.via[1] = p.y + (b.y - p.y) * 0.55; if (w._.bl[idx(p.via[0] | 0, p.via[1] | 0)]) { p.via[0] = b.x; p.via[1] = b.y; } } return; }
  p.st = 'combatte'; p.dir = b.x < p.x ? -1 : 1; b.hp -= rf(w, 2, 5) * mod(v, 'caccia.danno') * (0.7 + abilita(p, 'caccia') * 0.9); b.allarme = w.t + 60; sangue(w, b.x, b.y, 1);
  if (s.danno && prob(w, 0.16)) ferisci(w, R, p, s.danno * 0.8, 'bestia', un(s));
  if (b.hp <= 0) { b.preso = 1; mortaBestia(w, R, b); const q = mod(v, 'resa.caccia') * (b.g?.s || 1); const c = {}; for (const r in s.resa) c[r] = s.resa[r] * q * (0.8 + abilita(p, 'caccia') * 0.4); const co = corpoBestia(w, R, b, c); if (!co) p.car = c; pratica(w, R, p, 'caccia'); if (s.colosso) { p.fama += 2; p.bio.push({ t: w.t, s: `abbatte ${un(s)}` }); racconta(w, 'bestia', 2, uno(w, [`${p.nome} abbatte ${un(s)}. A ${v.nome} si mangia per giorni.`, `${Su(un(s))} cade sotto i colpi di ${p.nome}. Per ${v.nome} è carne per giorni.`, `A ${v.nome} si racconta già di come ${p.nome} ha abbattuto ${un(s)}.`]), p, p.id, { nome: p.nome, tit: `La caccia ${al(s)}` }); } if (s.indole === 'predatore') p.fama += 1; if (co) { p.f = { k: 'corpo', c: co.id, s: 0 }; co.chi = p.id; p.st = 'cura'; p.att = 24; if (dist(p.x, p.y, b.x, b.y) > 1.2 && vai(w, p, b.x + (p.x < b.x ? -0.5 : 0.5), b.y)) p.att = 0; return; } p.f = { k: 'riporta' }; if (!vai(w, p, ...deposito(w, R, v, p), true)) p.att = 10; return; }
  p.att = 13;
}
export function ferisci(w, R, p, danno, causa, nome) { if (p.perso) return; if (p.id === w.giu) { if (w.t - (p.schiva ?? -99) < 4) return; danno = Math.min(24, danno * (1 - (p.gr || 0) * 0.06) * (p.giub > w.t ? 0.5 : 1) * (w.t - (p.urto ?? -99) < 4 ? 0.12 : 0.42)); p.urto = w.t; } /* chi gioca regge di più, e mai due colpi pieni insieme */ p.hp -= danno; p.male = causa; if (nome) p.boia = nome; sangue(w, p.x, p.y, danno > 12 ? 3 : 1); if (p.hp <= 0 && causa === 'bestia') { const v = w._.vil.get(p.v); if (v) v.segni.assalto = (v.segni.assalto || 0) + 1; } }

function raccolto(w, R, p, v, da, a, k = 1) { const c = {}; for (const r in da) c[r] = da[r] * mod(v, 'resa.' + a) * mod(v, 'carico') * (0.75 + abilita(p, a) * 0.6) * k; return c; }

function compiuto(w, R, p, v) {
  const f = p.f; if (!f) return; const stP = p.st; p.st = 'fermo';
  switch (f.k) {
    case 'nodo': {
      const n = w._.nodo.get(f.n); if (!n || n.a < 0.5) { p.f = null; break; } const d = R.nodi[n.k]; let q = 0; for (const r in d.da) q += d.da[r]; q = Math.min(q, n.a); n.a -= q; n.r = 0; v.visti[n.k] = 1;
      p.car = raccolto(w, R, p, v, d.da, f.a, f.largo ? 1.5 : 1); if (n.a < 1) { if (d.dopo === 'ceppo') n.cep = w.t; else if (d.dopo === 'sparisce') { w.nodi = w.nodi.filter((o) => o !== n); w._.sporco = true; } }
      pratica(w, R, p, f.a); if (f.largo) { p.ab.naviga = (p.ab.naviga || 0) + 1; const b = barcaDi(v); pratica(w, R, p, 'naviga'); if (b && prob(w, b[2] * 0.3 * (1.3 - abilita(p, 'naviga')))) return cadeInMare(w, R, p, v, b); }
      p.f = { k: 'riporta' }; if (!vai(w, p, ...deposito(w, R, v, p), true)) fallito(w, p); break;
    }
    case 'mare': { p.st = 'fermo'; if (prob(w, 0.2)) { muore(w, R, p, 'mare'); } else { p.bagnato = w.t + 200; p.f = null; const q = deposito(w, R, v, p); p.x = f.x; p.y = f.y; vai(w, p, q[0], q[1]); p.f = { k: 'riposa' }; racconta(w, 'mare', 1, `${p.nome} cade in mare e torna a riva a nuoto.`, p, p.id); } break; }
    case 'caccia': caccia(w, R, p, v, f); break; case 'corpo': fineCorpo(w, R, p, v); break; case 'dono': apreDono(w, R, p, v); break;
    case 'costruisci': {
      const e = w._.ed.get(f.b); if (!e || e.fatto) { p.f = null; break; } e.lav -= 45 * (0.6 + abilita(p, 'costruisci') * 1.1) * mod(v, 'velocita.costruisci'); pratica(w, R, p, 'costruisci', 0.4); f.g = (f.g || 0) + 1;
      if (e.lav <= 0) { finito(w, R, e); p.f = null; } else if (f.g < 4) { p.st = 'lavora'; p.att = 45; } else p.f = null; break;
    }
    case 'ricetta': {
      const r = R.ricette[f.r]; let k = 1; if (f.a === 'coltiva' && w.siccita > w.t) k = 0.35; if (Object.keys(r.fa).length) p.car = raccolto(w, R, p, v, r.fa, f.a, k); pratica(w, R, p, f.a, r.lavoro > 130 && !Object.keys(r.fa).length ? 1.6 : 1);
      if (f.a === 'artigianato') pratica(w, R, p, 'cucina', 0.01); p.f = p.car ? { k: 'riporta' } : null; if (p.car && !vai(w, p, ...deposito(w, R, v, p))) fallito(w, p); break;
    }
    case 'prova': {
      if (v.idea) { v.idea.prove++; p.ab.prova = (p.ab.prova || 0) + 1; if (prob(w, 0.22 + v.idea.prove * 0.07 + (p.isp > w.t ? 0.4 : 0))) { const id = v.idea.s; scopri(w, R, v, id, w._.id.get(v.idea.chi) || p); emo(w, p, 'u_idea', 100); } else { emo(w, p, prob(w, 0.5) ? 'u_fiamma' : 'u_teschio', 40); if (prob(w, 0.05) && v.sa.fuoco) { incendia(w, p.x | 0, p.y | 0); } } } p.f = null; break;
    }
    case 'esplora': {
      let nuovo = null; for (const n of w.nodi) if (!v.visti[n.k] && Math.abs(n.x - p.x) < 8 && Math.abs(n.y - p.y) < 8) { v.visti[n.k] = 1; if (!R.nodi[n.k].decoro) nuovo = R.nodi[n.k]; }
      for (const b of w.bestie) if (!b.v && Math.abs(b.x - p.x) < 9 && Math.abs(b.y - p.y) < 9) v.visti['#' + b.k] = 1;
      for (const o of w.villaggi) if (o !== v && v.rel[o.id] === undefined && dist(o.x, o.y, p.x, p.y) < 14 && abitanti(w, o).length) { const r = rf(w, -12, 28); v.rel[o.id] = o.rel[v.id] = r; p.fama += 2; racconta(w, 'incontro', 3, `${p.nome} di ${v.nome} vede del fumo e trova ${o.nome}. ${r > 5 ? 'Si scambiano dei doni.' : 'Si guardano a lungo, senza avvicinarsi.'}`, p, p.id); }
      if (nuovo && nuovo.pacchetto !== 'albori') racconta(w, 'incontro', 2, `${p.nome} trova qualcosa che a ${v.nome} nessuno aveva mai visto.`, p, p.id); pratica(w, R, p, 'esplora'); f.g = (f.g || 0) + 1;
      if (f.g < 3 && ora(w) < 15) { for (let k = 0; k < 5; k++) { const a = rnd(w) * 6.28, x = p.x + Math.cos(a) * rf(w, 6, 13), y = p.y + Math.sin(a) * rf(w, 6, 13); if (dentro(x | 0, y | 0) && !w._.bl[idx(x | 0, y | 0)] && vai(w, p, x, y, true)) return; } } p.f = null; vai(w, p, ...alMargine(w, v.x + 1 + rf(w, -2, 2), v.y + 2.6), true) ? (p.f = { k: 'gioca' }) : 0; break;
    }
    case 'prega': pratica(w, R, p, 'prega'); v.fav = lim(v.fav + 0.4, -100, 100); p.f = null; break;
    case 'mangia': { const r = R.risorse[f.r]; if (r) for (let k = 0; k < 4 && p.fame > 14 && v.m[f.r] >= 1; k++) { v.m[f.r] -= 1; p.fame = Math.max(0, p.fame - 38 * r.cibo * mod(v, 'cibo')); } p.f = null; break; }
    case 'dorme': { const h = ora(w); p.dentro = 0; if (p.isp > w.t || prob(w, 0.3)) pratica(w, R, p, 'sogna', 0.7); if (h >= 21.4 || h < 5.4) { p.st = 'dorme'; p.att = 70; p.dentro = casaDi(w, p) || v?.era >= 3 ? 1 : 0; } else p.f = null; break; }
    case 'parla': { parla(w, R, p, v); const q = p.con && w._.id.get(p.con); if (q && q.con === p.id && q.st === 'parla' && q.f?.k === 'parla') { q.st = 'guarda'; q.con = 0; voltati(q, v.x + 1); } p.con = 0; p.f = null; break; }
    case 'gioca': if (eta(w, p) < 13) pratica(w, R, p, 'gioca', 0.6); p.f = null; break;
    case 'riporta': for (const r in p.car || {}) if (p.car[r] > 0) deposita(w, R, v, r, p.car[r]); p.car = null; p.f = null; break;
    case 'commercia': {
      const o = w._.vil.get(f.o); if (o && !f.torna) { const af = affare(w, R, v, o, f.r, f.q); if (f.r) deposita(w, R, o, f.r, f.q); if (af !== undefined && af?.r) p.car = { [af.r]: af.n }; if (af !== undefined) emo(w, p, 'mv_mano', 70); let r = null, m = 9; if (af === undefined) for (const k in o.m) if (o.m[k] - (v.m[k] || 0) > m && R.risorse[k]) { m = o.m[k] - (v.m[k] || 0); r = k; } if (r) { const n = Math.min(8, o.m[r] * 0.3); o.m[r] -= n; p.car = { [r]: n }; } v.rel[o.id] = o.rel[v.id] = lim((v.rel[o.id] || 0) + 0.5, -100, 100); { const m = (w.morbi || []).at(-1); if (m && p.malato > 0) { const q = uno(w, abitanti(w, o)); if (q) ammala(w, q, m); } const z = abitanti(w, o).find((q) => q.malato > 0); if (z && m && prob(w, 0.5)) ammala(w, p, m); } trapela(w, R, o, v); trapela(w, R, v, o); pratica(w, R, p, 'commercia');
        if (!p.pa && prob(w, 0.25)) { const c = abitanti(w, o).find((q) => q.s !== p.s && !q.pa && q.id !== w.giu && eta(w, q) > 15 && eta(w, q) < 40 && eta(w, p) > 15 && eta(w, p) < 45); if (c) { sposa(w, p, c); c.v = v.id; c.casa = 0; c.f = { k: 'migra' }; c.via = null; c.att = 5; w._.sporcoGente = true; } } }
      p.f = p.car ? { k: 'riporta' } : { k: 'gioca' }; if (!vai(w, p, ...alMargine(w, v.x + 1 + rf(w, -1.5, 1.5), v.y + 2.6), true)) fallito(w, p); break;
    }
    case 'cura': { const q = w._.id.get(f.q); if (q && !q.morto && dist(q.x, q.y, p.x, p.y) < 4) { const k = mod(v, 'cura') * (0.6 + abilita(p, 'cura')); q.malato = Math.max(0, q.malato - 260 * k); q.hp = Math.min(100, q.hp + 14 * k); if (v.m.erbe >= 0.5) { v.m.erbe -= 0.5; q.malato = Math.max(0, q.malato - 200); } q.leg[p.id] = lim((q.leg[p.id] || 0) + 20, -100, 100); p.fama += 0.3; } pratica(w, R, p, 'cura'); p.f = null; break; }
    case 'razzia': razzia(w, R, p, v, f); break;
    case 'compito': fineCompito(w, R, p, v); break;
    case 'svago': finitoSvago(w, R, p, v); break; case 'abit': fineAbitudine(w, R, p, v); break;
    case 'eredi': { const o = w._.vil.get(p.f.o); if (!o?.eredi) { p.f = null; break; } p.fame = Math.min(p.fame, 55); if (dist(p.x, p.y, o.x + 1, o.y + 2) < 5) { p.att = 24; p.st = 'fermo'; break; } p.f.g = (p.f.g || 0) + 1; if (p.f.g > 9 || !vai(w, p, o.x + 1 + rf(w, -2.5, 2.5), o.y + 2.6 + rf(w, 0, 1.6), true)) { if (p.f.g > 9) p.f = null; else p.att = 60; } break; }
    case 'migra': { if (dist(p.x, p.y, v.x + 1, v.y + 2) < 5) { p.f = null; break; } p.f.g = (p.f.g || 0) + 1; if (p.f.g > 6 || !vai(w, p, ...alMargine(w, v.x + 1 + rf(w, -2, 2), v.y + 2.4 + rf(w, 0, 1)), true)) { p.x = v.x + 1; p.y = v.y + 2.5; p.f = null; } break; }
    case 'riposa': if (p.malato > 0 && p.fame < 70) { p.st = 'dorme'; p.att = 110; pratica(w, R, p, 'cura', 0.3); } else p.f = null; break;
    case 'presidio': arrivoPresidio(w, p); break;
    default: p.f = null;
  }
  if (p.f && (p.f.k === 'migra' || p.f.k === 'eredi') && !p.via && !p.att) p.att = 1;
}
function cadeInMare(w, R, p, v, b) { p.car = null; const n = w._.nodo.get(p.f.n); p.f = { k: 'mare', x: (n?.sx ?? v.x) + 0.5, y: (n?.sy ?? v.y + 2) + 0.5 }; p.st = 'annega'; p.att = 60; emo(w, p, 'u_teschio', 60); w.contati.mare = (w.contati.mare || 0) + 1; pratica(w, R, p, 'naviga', 2); }

// chi combatte da lontano: arma, portata, danno, quanto spesso centra
const ARMI = [['fucili', 'fucile', 9, 24, 56, 0.5], ['polvere', 'moschetto', 7.5, 26, 60, 0.38], ['arco', 'arco', 7, 16, 42, 0.44]];
export const armaDi = (v) => { const a = v && ARMI.find((q) => v.sa[q[0]]); return a ? { k: a[1], r: a[2], da: a[3], a: a[4], mira: a[5] } : null; };
const tiratore = (p) => p.id % 4 !== 0; // uno su quattro preferisce andare a vedere da vicino
function tira(w, R, p, q, arma, conto) {
  p.tiro = w.t; p.mira = q.id; p.dir = q.x < p.x ? -1 : 1; const centro = prob(w, arma.mira * (0.75 + p.cor * 0.5)); w.tiri = (w.tiri || []).filter((c) => w.t - c.t < 24); w.tiri.push({ x0: +p.x.toFixed(2), y0: +p.y.toFixed(2), x: +(q.x + (centro ? 0 : rf(w, -1, 1))).toFixed(2), y: +(q.y + (centro ? 0 : rf(w, -0.7, 0.7))).toFixed(2), t: w.t, k: arma.k });
  pratica(w, R, p, 'combatti'); if (centro) { q.nem = p.v; ferisci(w, R, q, rf(w, arma.da, arma.a), 'guerra'); if (q.hp <= 0 && conto) p.fama += 1; }
}
function razzia(w, R, p, v, f) {
  const o = w._.vil.get(f.o); if (!o || !abitanti(w, o).length) { p.f = null; return; }
  if (f.cx && !f.c1) { f.c1 = 1; if (vai(w, p, f.cx + rf(w, -2.2, 2.2), f.cy + rf(w, 0.4, 2.2), true)) return; f.c2 = 1; } // prima ci si raduna all'accampamento
  const solo = armato(w, o); if (!f.la) { f.la = 1; if (v.sa.cavalcare) pratica(w, R, p, 'cavalca'); for (const q of abitanti(w, o)) { const e = eta(w, q); if (solo && !solo.has(q)) continue; if (e > 15 && e < 58 && q.cor > 0.35 && q.f?.k !== 'razzia' && q.f?.k !== 'difendi' && prob(w, 0.3)) { q.dentro = 0; q.car = null; q.f = { k: 'difendi' }; q.att = 0; if (!vai(w, q, o.x + 1 + rf(w, -3, 3), o.y + 2.5 + rf(w, 0, 2))) q.f = null; } } const ar = tiratore(p) && armaDi(v); if (ar) { const da = Math.atan2(p.y - o.y, p.x - o.x) + rf(w, -0.45, 0.45), r = ar.r * rf(w, 0.7, 0.95); if (vai(w, p, o.x + 1 + Math.cos(da) * r, o.y + 1.5 + Math.sin(da) * r, true)) return; } if (!vai(w, p, o.x + 1 + rf(w, -3, 3), o.y + 1 + rf(w, 1.4, 3.5), true)) p.f = null; return; }
  const dif = abitanti(w, o).filter((q) => eta(w, q) > 14 && dist(q.x, q.y, p.x, p.y) < 9 && !q.nave), q = dif.length ? uno(w, dif.some((q) => !q.dentro) ? dif.filter((q) => !q.dentro) : dif) : null, arma = tiratore(p) && armaDi(v); f.g = (f.g || 0) + 1; pratica(w, R, p, 'combatti');
  if (q) { const sc = w.scontro; w.scontro = { x: +p.x.toFixed(1), y: +p.y.toFixed(1), t: w.t, da: sc && w.t - sc.t < 200 && sc.o === o.id ? sc.da : w.t, a: v.id, o: o.id }; if (arma && dist(q.x, q.y, p.x, p.y) > 1.8) { const suo = armaDi(o); if (!q.dentro) { if (q.st !== 'combatte') { q.via = null; q.car = null; q.f = { k: 'difendi' }; q.st = 'combatte'; q.att = 44; } if (suo && dist(q.x, q.y, p.x, p.y) < suo.r + 1) tira(w, R, q, p, suo); } if (p.hp > 0) tira(w, R, p, q, arma, true); if (p.hp > 0 && f.g < 7 && p.hp > 35) { p.st = 'combatte'; p.att = ri(w, 20, 36); return; } if (p.hp <= 0) return; f.g = 9; if (!f.dentro) { f.dentro = 1; if (vai(w, p, o.x + 1 + rf(w, -3, 3), o.y + 1 + rf(w, 1.4, 3.5), true)) return; } }
    q.nem = p.v; p.nem = q.v; const a = mod(v, 'difesa') * (0.6 + p.cor) * (aCavallo(p, v) ? 1.35 : 1) * rnd(w), b = mod(o, 'difesa') * (0.7 + q.cor) * rnd(w) * 1.15; p.dir = q.x < p.x ? -1 : 1; pratica(w, R, q, 'combatti'); if (q.st !== 'combatte') { q.via = null; q.f = { k: 'gioca' }; q.st = 'combatte'; q.att = 30; } if (a > b) { ferisci(w, R, q, rf(w, 22, 55), 'guerra'); if (q.hp <= 0) p.fama += 1; } else ferisci(w, R, p, rf(w, 22, 55), 'guerra'); }
  if (p.hp <= 0) return; if (f.g < 4 && p.hp > 35 && q) { p.st = 'combatte'; p.att = ri(w, 18, 34); return; }
  const c = {}; let preso = 0; for (const r of R.elRisorse) if (o.m[r.id] > 2 && preso < 10) { const n = Math.min(5, o.m[r.id] * 0.3); o.m[r.id] -= n; c[r.id] = n; preso += n; } if (preso) p.car = c; if (prob(w, 0.12) && v.sa.fuoco) { const e = uno(w, w.edifici.filter((e) => e.v === o.id)); if (e) incendia(w, e.x, e.y + e.h - 1); }
  v.rel[o.id] = o.rel[v.id] = lim((v.rel[o.id] ?? 0) + rf(w, -5, 4), -100, 100); if (!w.razzie?.includes(f.raid)) { w.razzie = [...(w.razzie || []).slice(-30), f.raid]; bombarda(w, R, v, o, f); racconta(w, 'guerra', 2, uno(w, preso ? [`${v.nome} assale ${o.nome}. ${p.nome} torna indietro con il bottino sulle spalle.`, `Di notte ${p.nome} entra a ${o.nome} e ne esce carico.`, `${o.nome} si sveglia con i magazzini più leggeri. Si sa chi è stato: ${v.nome}.`] : [`${v.nome} assale ${o.nome}. ${p.nome} torna indietro a mani vuote.`, `${p.nome} prova a razziare ${o.nome}, ma trova tutti svegli.`]), { x: o.x, y: o.y }, p.id); }
  p.f = { k: 'riporta' }; if (!vai(w, p, ...alMargine(w, v.x + 1, v.y + 2.6), true)) fallito(w, p);
}

// le macchine d'assedio tirano dall'accampamento
function bombarda(w, R, v, o, f) { if (!f.cx || v.era < 2) return; const l = w.edifici.filter((e) => e.v === o.id && !R.edifici[e.k].centro && !R.edifici[e.k].piano); if (!l.length) return; w.colpi = (w.colpi || []).filter((c) => w.t - c.t < 60); for (let k = 0; k < 2; k++) { const e = uno(w, l); e.hp -= rf(w, 12, 34) * (v.era >= 4 ? 1.4 : 1) * (R.edifici[e.k].meraviglia ? 0.5 : 1); w.colpi.push({ x0: f.cx, y0: f.cy, x: e.x + e.w / 2, y: e.y + e.h / 2, t: w.t + k * 14, p: v.era >= 4 ? 1 : 0 }); } }

// ---- legami ----
export const parenti = (a, b) => a.ma && (a.ma === b.ma || a.pd === b.pd) || a.ma === b.id || a.pd === b.id || b.ma === a.id || b.pd === a.id;
export function sposa(w, a, b) { a.pa = b.id; b.pa = a.id; const t = { t: w.t }; a.bio.push({ ...t, s: `sceglie ${b.nome}` }); b.bio.push({ ...t, s: `sceglie ${a.nome}` }); emo(w, a, 'u_cura', 120); emo(w, b, 'u_cura', 120); racconta(w, 'coppia', 1, `${a.nome} e ${b.nome} dormono sotto lo stesso tetto.`, a, a.id); }
function parla(w, R, p, v) {
  let q = null, bd = 3.2; for (const o of abitanti(w, v)) if (o !== p) { const d = dist(o.x, o.y, p.x, p.y); if (d < bd) { bd = d; q = o; } }
  pratica(w, R, p, 'parla'); if (!q) return; const s = 4 + p.soc * 4 + q.soc * 4 - Math.abs(p.cor - q.cor) * 6 + rf(w, -5, 4), l = (p.leg[q.id] = lim((p.leg[q.id] || 0) + s, -100, 100)); q.leg[p.id] = l; const ks = Object.keys(p.leg); if (ks.length > 12) { ks.sort((a, b) => Math.abs(p.leg[a]) - Math.abs(p.leg[b])); delete p.leg[ks[0]]; }
  emo(w, p, l > 40 ? 'u_cura' : l < -20 ? 'u_fulmine' : uno(w, ['u_orme', 'u_sole', 'u_cervo', 'i_bacche', 'u_luna', 'u_fiamma', 'u_mondo']), 50);
  const ep = eta(w, p), eq = eta(w, q); if (l > 16 && p.s !== q.s && !p.pa && !q.pa && ep > 14.5 && eq > 14.5 && Math.abs(ep - eq) < 22 && !parenti(p, q) && q.id !== w.giu && prob(w, 0.4)) sposa(w, p, q);
  // chi è più esperto insegna
  for (const a in q.ab) if (q.ab[a] > (p.ab[a] || 0) + 12) { p.ab[a] = (p.ab[a] || 0) + 1; break; }
}

export function giornoFavilli(w, R, v) {
  const g = abitanti(w, v), liberi = []; for (const e of w.edifici) if (e.v === v.id && e.fatto && R.edifici[e.k]?.letti) { let n = R.edifici[e.k].letti; for (const p of g) if (p.casa === e.id) { if (n > 0) n--; else p.casa = 0; } if (n > 0) liberi.push([e, n]); }
  const setC = new Set(w.edifici.map((e) => e.id)), prendi = (p) => { const vic = w._.id.get(p.pa)?.casa || (eta(w, p) < 15 ? w._.id.get(p.ma)?.casa || w._.id.get(p.pd)?.casa : 0); let q = liberi.find((l) => l[1] > 0 && l[0].id === vic) || liberi.find((l) => l[1] > 1) || liberi.find((l) => l[1] > 0); if (q) { q[1]--; p.casa = q[0].id; } };
  for (const p of g) if (!p.casa || !setC.has(p.casa)) { p.casa = 0; prendi(p); }
  contagio(w, R, v, g);
  const pieno = g.length / metaPop(v), libero_ = 1 - w.gente.length / POP_MAX, spinta = L < 576 ? libero_ : Math.max(pieno < 0.6 ? 0.3 : 0, libero_) * (pieno < 0.4 ? 1.9 : pieno < 0.7 ? 1.45 : pieno < 1 ? 1 : pieno < 1.3 ? 0.55 : 0.25);
  const gc = v._gc ?? 1, pop = w.gente.length, posti = g.filter((p) => p.casa).length / Math.max(1, g.length);
  for (const p of g) {
    const e = eta(w, p); if (p.bio.length > 14) p.bio.splice(1, 1);
    if (e > p.lon * mod(v, 'vita') && prob(w, 0.14)) { muore(w, R, p, 'eta'); continue; } if (e < 2 && prob(w, 0.006 / mod(v, 'cura'))) { muore(w, R, p, 'malattia'); continue; }
    if (p.s === 'f' && p.pa && e > 15 && e < 44 && w.t - p.ult > STAGIONE * 3) { const c = w._.id.get(p.pa); if (!c || c.v !== p.v) continue; const base = pop < 10 ? 0.24 : pop < 30 ? 0.15 : 0.105; if (prob(w, base * (gc > 1 ? 1 : gc > 0.4 ? 0.6 : 0.12) * (posti > 0.9 ? 1 : 0.55) * (0.6 + v.umore / 150) * spinta * mod(v, 'fertilita'))) nasce(w, R, p, c, v); }
  }
  // chi resta solo a lungo va a cercare altrove
  if (w.villaggi.length > 1) for (const p of g) { const e = eta(w, p); if (!p.pa && p.id !== w.giu && e > 19 && e < 38 && !p.morto && prob(w, 0.02)) { const o = w.villaggi.filter((q) => q !== v && v.rel[q.id] > 0 && abitanti(w, q).some((c) => c.s !== p.s && !c.pa && !parenti(p, c) && eta(w, c) > 15 && eta(w, c) < 42)).sort((a, b) => abitanti(w, a).length / metaPop(a) - abitanti(w, b).length / metaPop(b))[0]; if (o) { p.v = o.id; p.casa = 0; p.f = { k: 'migra' }; p.via = null; p.att = 3; p.bio.push({ t: w.t, s: `lascia ${v.nome} per ${o.nome}` }); if (prob(w, 0.05)) insegna(w, R, v, o); w._.sporcoGente = true; } } }
}
function nasce(w, R, m, d, v) {
  const n = prob(w, 0.02) ? 2 : 1; m.ult = w.t;
  for (let i = 0; i < n; i++) { const p = nuovoFavillo(w, { ma: m, pd: d, v: v.id, x: m.x + 0.3, y: m.y + 0.2, eta: 0 }); p.casa = m.casa; m.figli++; d.figli++; w.contati.nati++; (v.cn ||= { n: 0, m: 0, g: 0, e: 0 }).n++; emo(w, m, 'u_neonato', 160); racconta(w, 'nascita', w.contati.nati === 1 && w.t < ANNO * 40 ? 3 : 1, w.contati.nati === 1 && w.t < ANNO * 40 ? `Nasce ${p.nome}, la prima vita nuova del mondo. ${m.nome} e ${d.nome} non smettono di guardarla.` : `Nasce ${p.nome}, ${gen(p, 'figlio', 'figlia')} di ${m.nome} e ${d.nome}.`, m, p.id, { nome: p.nome }); }
}

// ---- malattie ----
const MORBI = ['la febbre rossa', 'la tosse grigia', 'il male del sonno', 'la macchia blu', 'il tremito', 'la sete nera', 'il sudore freddo'];
export function ammala(w, p, m) { if (p.malato > 0 || p.imm?.includes(m.id)) return false; p.malato = Math.round(rf(w, 0.7, 1.4) * m.durata); p.morbo = m.id; p.nera = m.nera ? (prob(w, 0.72 / (0.75 + 0.25 * mod(w._.vil.get(p.v), 'cura'))) ? 2 : 1) : 0; (p.imm ||= []).push(m.id); if (p.imm.length > 5) p.imm.shift(); return true; }
export function nuovoMorbo(w) { const m = { id: w.prossimo++, nome: uno(w, MORBI), contagio: rf(w, 0.35, 0.95), durata: rf(w, 500, 1300), t: w.t }; w.morbi = [...(w.morbi || []), m].slice(-6); return m; }
function contagio(w, R, v, g) {
  const mal = g.filter((p) => p.malato > 0 && p.morbo); if (!mal.length) { v.epi = 0; return; } const m = (w.morbi || []).find((q) => q.id === mal[0].morbo); if (!m || m.nera) return; // la peste corre per conto suo, in peste.js
  for (const p of g) if (!p.morto && prob(w, m.contagio * Math.min(1, mal.length / g.length * 2.2) / (0.6 + mod(v, 'cura') * 0.5))) ammala(w, p, m);
  if (!v.epi && mal.length >= Math.max(4, g.length * 0.25)) { v.epi = 1; v.nEpi = (v.nEpi || 0) + 1; v.segni.epidemia = (v.segni.epidemia || 0) + 1; racconta(w, 'epidemia', m.detto ? 1 : 3, m.detto ? `${m.nome[0].toUpperCase() + m.nome.slice(1)} arriva anche a ${v.nome}.` : `${m.nome[0].toUpperCase() + m.nome.slice(1)} dilaga a ${v.nome}: ${mal.length} su ${g.length} non si alzano.`, centro(v)); m.detto = 1; }
}
