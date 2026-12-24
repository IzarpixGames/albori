// Le pose delle persone: quale disegno usare quando camminano, lavorano, giocano, si abbracciano, scendono sugli sci.
// Una posa è { n: [fotogrammi], gd: verso in cui guarda il disegno (1 destra, -1 sinistra), v: velocità, salto, palla, taglio, centro }.
import { armaDi } from '../sim/favilli.js'; import { guardiaDi } from '../sim/battaglie.js';
import { neveQui } from './terreno.js'; import { figura, abitoSec } from './stili.js'; import { scheggia } from './meteore.js';
const M = Math, H = (n) => { n = Math.imul(n ^ (n >>> 15), 0x2c1b3c6d); n = Math.imul(n ^ (n >>> 12), 0x297a2d39); return ((n ^ (n >>> 15)) >>> 0) / 4294967296; };
// scintille da una bacchetta all'altra
const duello = (d, p) => { for (let i = 0; i < 2; i++) scheggia(d, { x: p.x + p.dir * 0.6, y: p.y, h: 0.9 + M.random() * 0.2, vx: p.dir * (6 + M.random() * 2), vh: 0.4, g: 0.8, z: 3, d: 0.45, col: ['#ffd36b', '#8fdcff', '#ff8a6b', '#c9b4f5'][M.random() * 4 | 0], cala: 1 }); };

// attrezzo -> disegno, per abito e sesso
const LAV = {
  '1m': { ascia: 'l_1_ascia', pietra: 'l_1_pietra', zappa: 'l_1_zappam', martello: 'l_1_pietra' }, '1f': { ascia: 'l_1_asciaf', pietra: 'l_1_pietraf', zappa: 'l_1_scava', martello: 'l_1_pietraf' },
  '2m': { ascia: 'l_2_ascia', pietra: 'l_2_mazza', zappa: 'l_2_zappam', martello: 'l_2_mazza' }, '2f': { ascia: 'l_2_asciaf', pietra: 'l_2_mazzaf', zappa: 'l_2_zappa', martello: 'l_2_mazzaf' },
  '3m': { ascia: 'l_3_ascia', pietra: 'l_3_ascia', zappa: 'l_3_falcem', martello: 'l_3_ascia' }, '3f': { ascia: 'l_3_asciaf', pietra: 'l_3_martellof', zappa: 'l_3_falce', martello: 'l_3_martellof' },
  '4m': { ascia: 'l_4_asciam', pietra: 'l_3_martello', zappa: 'l_4_zappam', martello: 'l_3_martello' }, '4f': { ascia: 'l_5_asciaf', pietra: 'l_5_martellof', zappa: 'l_5_zappa', martello: 'l_5_martellof' },
  '5m': { ascia: 'l_6_asciam', pietra: 'l_5_piccone', zappa: 'l_5_zappam', martello: 'l_5_martello' }, '5f': { ascia: 'l_6_asciaf', pietra: 'l_6_martellof', zappa: 'l_6_zappaf', martello: 'l_6_martellof' },
  '6m': { ascia: 'l_7_asciam', pietra: 'l_7_martellom', zappa: 'l_7_zappam', martello: 'l_7_martellom' }, '6f': { ascia: 'l_7_asciaf', pietra: 'l_7_martellof', zappa: 'l_7_zappaf', martello: 'l_7_martellof' },
};
// chi veste alla moda del secolo lavora con l'attrezzo in mano (gesti.js)
const MANO = { taglia: 'ascia', costruisci: 'martello', scava: 'piccone', artigianato: 'martello', raccogli: 'falcetto', cucina: 'mestolo', studia: 'libro' }, LATO = ['w_p1_x_a', 'w_p1_x_b'];
const STRUM = { taglia: 'ascia', costruisci: 'martello', scava: 'pietra', artigianato: 'martello', coltiva: 'zappa', raccogli: 'zappa' };
const due = (n) => [n + '_a', n + '_b'];
const uno = (n, gd = 1, x) => ({ n: [n], gd, v: 0, ...x }), anim = (n, v = 5, gd = 1, x) => ({ n: due(n), gd, v, ...x });
// i gesti: prega, siede, parla, saluta guardano a destra
const gesto = (ve, f, q) => `g_p${ve}_${f ? 'donna' : 'uomo'}_${q}`;
// i bambini: ci sono disegni per i primordi e per i tempi moderni, in mezzo si usa la camminata normale
const bim = (ve, a, b, c, v, x) => { const n = ve === 1 ? a : ve === 4 ? b : ve >= 5 ? c : null; return n ? anim(n, v, 1, x) : null; };
const chiGuarda = (w, p) => (p.f?.q || (p.st === 'parla' && p.con)) && w._.id.get(p.f?.q || p.con);

// in due si parla a turno: uno racconta, l'altro ascolta
export const parlaOra = (p, t) => !!p.con && (Math.floor(t / 2.6 + Math.min(p.id, p.con) * 0.37) % 2 === 0) === p.id < p.con;
export function posa(d, w, R, p, v, e, mov, vista) {
  if (!v || p.id === w.giu && p.st === 'combatte') return null; // le armi di chi gioca le disegna mano.js
  const A = d.a, era = v?.era || 0, ve = +((R.ere[era]?.vesti || 'p1').slice(1)) || 1, f = p.s === 'f', k = v?.cul, bimbo = e < 12, vecchio = e > 58, fl = p.f, ok = (q) => (q && (q.fermo || A[q.n[0]]) && (q.fermo || q.n.length < 2 || A[q.n[1]]) ? q : null);
  if (fl?.k === 'presidio' && !mov) { const n = 'tr_' + guardiaDi(v, p); return p.st === 'combatte' ? ok({ n: [n + '_3', n + '_4'], gd: 1, v: 9, colpo: 1 }) : ok(uno(n + '_2')); } // chi sta di guardia
  const fi = figura(d, p, e); // le figure hanno i loro gesti
  if (fi) { const F = R.figure?.[p.fi], ge = p.ge || 4; if (mov) { if (F?.vola && fl?.k === 'compito' && vista === 'lato') return ok(uno(fi + 5, 1, { salto: 6 })); return null; } if (p.st === 'compito') { const an = F?.anima && !['ronda', 'giro', 'spegni', 'arresto'].includes(fl?.g); return ok(an ? { n: [fi + 4, fi + 5], gd: 1, v: 2.2 } : uno(fi + ge)); } if (p.st === 'cura' || p.st === 'combatte') return ok(uno(fi + 4)); if (p.st === 'prega' && F?.compiti.includes('rito')) return ok(uno(fi + 5)); }
  if (e < 1) return ok(anim('k_neonato1', 1.5)); if (e < 2.4 && ve !== 9) return mov ? ok(anim('k_gattona4', 6)) : null;
  const neve = k === 'gelo' && neveQui(w, p.x, p.y);
  if ((p.st === 'svago' && p.f) || (fl?.k === 'svago' && mov)) { const q = ok(svago(d, w, R, p, v, e, mov, ve, f, bimbo, vecchio, neve, !bimbo && !!(fi || abitoSec(d, w, p, e)))); if (q) return q; }
  if (mov) {
    if (vista !== 'lato') return null; if (p.car && !bimbo && !vecchio) { const c = Object.keys(p.car)[0]; if (neve && ve <= 4 && p.id % 3 === 0) return ok(anim('cg_slitta', 6, 1, { carico: 1 })); if (c === 'legno' && ve === 1 && !f) return ok(anim('t_legna1', 8, 1, { carico: 1 })); if (ve === 5 && !f && c !== 'pesce') return ok(anim('t_sacco5', 8, 1, { carico: 1 })); if (ve === 4 && f && R.risorse[c]?.cibo) return ok(anim('t_cesto4', 8, 1, { carico: 1 })); if (k === 'sabbia' && f && ve <= 4 && p.id % 2) return ok(anim('cg_anfora', 7)); }
    if (neve && v.sa.sci && ve <= 4 && !bimbo && !vecchio && (fl?.k === 'esplora' || fl?.k === 'nodo' && !p.car && p.id % 2)) return ok(anim('cg_sci', 6)); if (bimbo && !f && e > 3) return ok(bim(ve, 'k_corre1', 'k_corre4', 'k_corre5', 9)); return null;
  }
  if (bimbo) return null; const moda = fi || abitoSec(d, w, p, e);
  if (moda) { const x = { n: LATO, gd: 1, v: 0, fermo: 1 }; switch (p.st) {
    case 'prega': return { ...x, piega: 'prega' }; case 'accampa': case 'mangia': case 'guarda': return { ...x, piega: 'siede' }; case 'parla': return { ...x, parla: parlaOra(p, performance.now() / 1000) ? 1 : 0 };
    case 'lavora': { const a = fl?.a, m = a === 'pesca' ? 'canna' : a === 'coltiva' ? (ve >= 5 ? 'vanga' : 'zappa') : MANO[a]; if (m) return { ...x, mano: m, v: (a === 'taglia' || a === 'scava' ? 4.4 : 5) * (vecchio ? 0.7 : 1), colpo: m !== 'libro' && m !== 'mestolo' && m !== 'canna' ? 1 : 0 }; break; } } }
  const g = (q) => (vecchio ? null : ok(uno(gesto(ve, f, q))));
  switch (p.st) {
    case 'prega': return g('prega'); case 'parla': { const q = parlaOra(p, performance.now() / 1000) && g('parla'); return q ? { ...q, parla: 1 } : null; } case 'accampa': case 'mangia': case 'guarda': return g('siede');
    case 'combatte': { const ar = w.t - (p.tiro ?? -999) < 60 && !(p.id === w.giu && p.arma && p.arma !== 'pugni') && armaDi(v); if (ar) { const n = 'so_' + (ar.k === 'arco' ? (ve === 1 ? (f ? 'arco2f' : 'arco1') : ve === 2 ? (f ? 'arco2f' : 'arco2m') : ve === 3 ? (f ? 'arco3f' : 'arco3m') : f ? 'arco3f' : 'balestra') : ar.k === 'moschetto' || ve <= 4 ? (f ? 'mosc4f' : 'mosc4m') : ve === 5 ? (f ? 'mosc4f' : 'fuc5') : f ? 'fuc6f' : 'fuc6m'); const q = ok({ n: [n + (w.t - p.tiro < 7 ? '_b' : '_a')], gd: 1, v: 0 }); if (q) return q; } }
      if (moda) return { n: LATO, gd: 1, v: 8, fermo: 1, colpo: 1, mano: v.sa.bronzo ? 'spada' : v.sa.lancia ? 'lancia' : 'clava' }; return vecchio ? null : ok(anim(gesto(ve, f, 'lotta'), 7));
    case 'lavora': { const a = fl?.a; if (a === 'pesca') return !f && !(k === 'riva' && ve <= 3) ? ok(anim('x_canna', 1.4)) : k === 'riva' && ve <= 3 ? ok(anim('cg_rete', 2)) : null; if (a === 'caccia' && k === 'bosco' && v.sa.trappole && ve <= 3) return ok(anim('cg_arco', 2)); if (a === 'raccogli' && k === 'bosco' && ve <= 3 && w._.nodo.get(fl.n)?.k === 'alveare') return ok(anim('cg_miele', 3));
      if (a === 'artigianato' && ve <= 4) { if (k === 'sabbia' && v.sa.ceramica && p.id % 2) return ok(anim('cg_tornio', 5)); if (k === 'bosco' && v.sa.carpenteria && p.id % 2) return ok(anim('cg_intaglia', 4)); } if (a === 'cucina' && f && ve >= 2 && ve <= 4 && v.sa.ceramica) return ok(anim('x_pentola', 3));
      const s = !vecchio && STRUM[a] && LAV[ve + (f ? 'f' : 'm')]?.[STRUM[a]]; return s ? ok(anim(s, a === 'taglia' || a === 'scava' ? 4.4 : 5, 1, { colpo: 1 })) : null; }
  }
  return null;
}
const sci = (f) => anim(f ? 'j_sciatrice' : 'j_sciatore', 4);
// gli stessi giochi per chi porta gli abiti del suo secolo: nessuno si cambia per pescare o per ballare
function vestito(w, p, mov, q) {
  const x = { n: LATO, gd: 1, v: 0, fermo: 1 }, g = p.f; if (mov) return undefined; const insieme = q && q.st === 'svago';
  switch (g.g) {
    case 'coppia': return insieme ? { ...x, vicino: q, quanto: 0.62, piega: 'siede' } : { ...x, piega: 'siede' }; case 'abbraccio': return insieme ? { ...x, vicino: q, quanto: 0.42, piega: 'stringe' } : { ...x, parla: 1 };
    case 'girotondo': return insieme ? { ...x, vicino: q, quanto: 0.8, piega: 'balla', giro: 1, salto: 3 } : { ...x, piega: 'balla', salto: 3 }; case 'balla': return { ...x, piega: 'balla', salto: 3 };
    case 'canna': return { ...x, mano: 'canna' }; case 'flauto': return { ...x, mano: 'flauto', note: 1 }; case 'pentola': return { ...x, mano: 'mestolo' }; case 'pastore': return { ...x, mano: 'bastone' };
    case 'galline': case 'mungi': case 'cane': return { ...x, piega: 'siede' }; case 'racconta': case 'saluta': return { ...x, parla: 1 }; case 'litiga': return { ...x, parla: 1, salto: 2 }; case 'palla': return { ...x, salto: 3, palla: 1 };
  } return undefined;
}
function svago(d, w, R, p, v, e, mov, ve, f, bimbo, vecchio, neve, moda) {
  if (moda) { const z = vestito(w, p, mov, chiGuarda(w, p)); if (z) return z; }
  const g = p.f, medio = ve >= 2 && ve <= 4, G = (q, x) => (moda ? { n: LATO, gd: 1, v: 0, fermo: 1, ...(q === 'siede' ? { piega: 'siede' } : { parla: 1 }), ...x } : bimbo || vecchio ? null : uno(gesto(ve, f, q), 1, x)); const q = chiGuarda(w, p), altra = q && (figura(d, q, 30) || abitoSec(d, w, q)), coppiaVista = q && q.st === 'svago' && medio && q.s !== p.s && !altra;
  switch (g.g) {
    case 'coppia': case 'abbraccio': if (mov) return null; if (coppiaVista) return g.due ? { n: ['x_coppia_a'], gd: 1, v: 0, niente: 1 } : anim(g.g === 'coppia' ? 'x_coppia' : 'x_abbraccio', 1.6, 1, { centro: q }); return G(g.g === 'coppia' ? 'siede' : 'saluta');
    case 'girotondo': if (mov) return null; if (coppiaVista) return g.due ? { n: ['x_girotondo_a'], gd: 1, v: 0, niente: 1 } : anim('x_girotondo', 5, 1, { centro: q, gira: 1 }); return bim(ve, f ? 'k_salta1' : 'k_corre1', f ? 'k_salta4' : 'k_corre4', f ? 'k_corda5' : 'k_corre5', 6, { salto: 4 }) || uno(`p${ve}_${f ? 'bimba' : 'bimbo'}`, -1, { salto: 5 });
    case 'saluta': return mov ? null : G('saluta'); case 'litiga': return mov ? null : G('parla', { salto: 2 }); case 'attende': return null;
    case 'cane': if (mov) return null; return ve === 1 && !f && !bimbo ? anim('x_cane', 3, 1, { cane: 1 }) : G('siede');
    case 'rincorri': case 'corre': return mov && !f ? bim(ve, 'k_corre1', 'k_corre4', 'k_corre5', 11) : null;
    case 'palla': return mov ? null : ve >= 5 && !f ? anim('k_palla6', 4) : uno(`p${ve}_${f ? 'bimba' : 'bimbo'}`, -1, { salto: 3, palla: 1 }); case 'salta': return mov ? null : f && bim(ve, 'k_salta1', 'k_salta4', 'k_corda5', 6) || uno(`p${ve}_${f ? 'bimba' : 'bimbo'}`, -1, { salto: 6 });
    case 'pupazzo': return mov ? null : anim('cg_pupazzo', 2); case 'slittino': return mov ? null : anim('j_slittino', 5, 1, { salto: 1 }); case 'scia': return ve <= 3 ? anim('cg_sci', 6) : sci(f);
    case 'flauto': return mov ? null : f ? G('siede') : anim('x_flauto', 1.6, 1, { note: 1 }); case 'balla': return mov ? null : f ? { n: [gesto(ve, f, 'saluta'), gesto(ve, f, 'parla')], gd: 1, v: 5, salto: 4 } : anim('x_balla', 5, 1, { salto: 3 });
    case 'pentola': return mov ? null : f ? anim('x_pentola', 3) : G('siede'); case 'racconta': return mov ? null : vecchio && !f ? anim('x_racconta', 1.6) : null; case 'ascolta': return mov ? null : null;
    case 'pastore': return f ? null : anim('x_pastore', mov ? 7 : 0.8); case 'galline': return mov ? null : f ? anim('x_galline', 3) : G('siede'); case 'mungi': return mov ? null : f ? anim('x_mungi', 3) : G('siede');
    case 'canna': return mov ? null : f ? G('siede') : anim('x_canna', 1.2); case 'nuota': return mov ? null : ve >= 5 && !f ? anim('j_surf', 2) : anim('cg_nuoto', 3);
    case 'sport': return sport(d, w, R, p, v, mov, ve, f, neve, G, moda);
  }
  return null;
}
function sport(d, w, R, p, v, mov, ve, f, neve, G, moda) {
  const g = p.f; if (!g.in && g.s !== 'tifa') return null; const passo = `w_p${ve}_${f ? 'donna' : 'uomo'}`, corre = (x) => ({ n: due(passo), gd: 1, v: mov ? 13 : 0, ...x });
  const T = performance.now() / 1000, jn = (n, x) => (d.a[n[0]] ? { n, gd: 1, v: 0, ...x } : null), palla = () => { const e = w._.ed.get(g.b), q = e?.pal; if (!q || w.t - q.t < q.d) return 0; const D = R.edifici[e.k], c = D.svago.campo, x = e.x + (c[0] + (c[2] - c[0]) * q.x) * e.w / D.dim[0], y = e.y + (c[1] + (c[3] - c[1]) * q.y) * e.h / D.dim[1]; return M.abs(p.x - x) < 0.9 && M.abs(p.y - y) < 0.8; };
  switch (g.s) {
    case 'basket': { const b = f ? 'jn_basket_f_' : g.sq ? 'jn_basket_t_' : 'jn_basket_m_'; if (g.tira && w.t - g.tira < 7) return jn([b + 2], { salto: 9 }); return palla() ? jn([b + 0, b + 1], { v: 11 }) : corre(); }
    case 'rugby': return palla() || p.id % 4 === 0 && !mov ? jn(['jn_rugby_0', 'jn_rugby_1'], { v: mov ? 11 : 0 }) : corre();
    case 'boxe': case 'sumo': { if (mov) return corre(); const k = M.floor(T * 1.6) + (g.lato > 0 ? 0 : 1), b = g.s === 'sumo' ? 'jn_sumo_' : f ? 'jn_boxe_f_' : 'jn_boxe_m_', c = k % 4; p.dir = g.lato || p.dir; return jn([b + (c === 0 ? 1 : c === 1 && H(p.id + k) > 0.4 ? 2 : g.s === 'sumo' && c === 2 ? 1 : 0)], { salto: 0 }); }
    case 'skate': { const k = (T * 0.7 + p.id * 0.37) % 1; return jn([k > 0.7 ? 'jn_skate_1' : 'jn_skate_0'], { alza: k > 0.7 ? M.sin((k - 0.7) / 0.3 * M.PI) * 20 : 0 }); }
    case 'roccia': return mov ? jn(['jn_roccia_0', 'jn_roccia_1'], { v: 6 }) : corre();
    case 'duello': { const b = p.fi && d.a[`fi_${p.fi}_m_4`] ? `fi_${p.fi}_m_` : null; if (!b || mov) return corre(); p.dir = g.lato || p.dir; const k = (T * 0.55 + (g.lato > 0 ? 0 : 0.5)) % 1; if (k > 0.42 && k < 0.5 && M.random() < 0.6) duello(d, p); return jn([b + (k < 0.25 ? 5 : k < 0.5 ? 4 : 2)]); }
    case 'scacchi': return mov ? corre() : G('parla');
    case 'tifa': return mov ? null : ve >= 5 ? anim(f ? 'j_tifosa' : 'j_tifoso', 3, 1, { salto: 2 }) : G('saluta', { salto: 3 });
    case 'calcio': { const t = performance.now() / 1000, mia = (Math.floor(t / 2.5) + p.id) % 5 < 1; if (ve < 4) return mov ? corre() : null; if (!f && g.po) return anim('j_portiere', mov ? 5 : 1.5); return { n: due(f ? 'j_rossa' : g.sq ? 'j_blu' : 'j_rosso'), gd: 1, v: mov ? 10 : 0, senza: true }; }
    case 'scia': return ve <= 3 ? anim('cg_sci', 6) : sci(f); case 'slittino': return anim('j_slittino', 5); case 'pattina': return f ? anim('j_pattina', 3) : corre();
    case 'scherma': case 'lotta': if (g.lato) p.dir = g.lato; return moda ? { n: LATO, gd: 1, v: 0, fermo: 1, piega: 'balla', salto: 3 } : { n: [gesto(ve, f, 'saluta'), gesto(ve, f, 'parla')], gd: 1, v: 5, salto: 3 }; case 'arco': return anim(ve <= 3 ? 'cg_arco' : 'j_arciere', 1.4); case 'nuota': return anim('cg_nuoto', 3); case 'rema': return anim('cg_pagaia', 4);
    case 'cavalli': return { cavallo: v.cul === 'sabbia' ? 'cc_cammello' : 'cavallo', n: due(passo), gd: 1, v: 0 }; case 'bocce': return G(p.id % 2 ? 'saluta' : 'parla', { palla: p.id % 3 === 0 });
    case 'volley': case 'tennis': return mov ? corre() : G('saluta', { salto: 5, palla: (p.id + Math.floor(performance.now() / 900)) % 4 === 0, alta: 1 });
    default: return corre();
  }
}
