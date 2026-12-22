// Le figure: chi in paese non è uno qualunque. Sciamani, maghi, preti, guardie, pompieri, soldati, medici, maestri, ladri.
// Si diventa figura a fine stagione, secondo l'epoca e il carattere. Ogni figura ha dei compiti che fa al posto del lavoro.
import { ANNO, GIORNO, rnd, rf, ri, prob, uno, lim, dist, eta } from './base.js';
import { racconta } from './cronaca.js';
import { abitanti, centro } from './villaggi.js';
import { vai, emo } from './favilli.js';
import { nuovoFronte } from './cielo.js'; import { incanto, scuola } from './scuole.js';

export const figuraDi = (R, p) => (p.fi && R.figure?.[p.fi]) || null;
const valida = (F, v) => F && v.era >= F.ere[0] && v.era <= F.ere[1] && (!F.serve || v.sa[F.serve]) && (!F.cultura || F.cultura.includes(v.cul));
const occupato = (p) => p.morto || p.nave || p.barca || p.dentro || p.malato > 0 || p.st === 'dorme' || ['guerra', 'razzia', 'eredi', 'migra', 'compito', 'mare', 'difendi'].includes(p.f?.k);
const libero = (p) => !occupato(p) && !p.car && (!p.f || ['parla', 'gioca', 'svago', 'riposa'].includes(p.f.k));
export const magia = (w, k, x, y) => { (w.magie = (w.magie || []).filter((m) => w.t - m.t < 80)).push({ k, x: +x.toFixed(2), y: +y.toFixed(2), t: w.t }); };

export function stagioneFigure(w, R, v) {
  const g = abitanti(w, v); if (!g.length) return; const el = Object.values(R.figure || {}), conta = {}; let n = 0, adulti = 0;
  for (const p of g) { const e = eta(w, p); if (e >= 16) adulti++; if (!p.fi) continue; let F = R.figure[p.fi]; if (!p.fis) { while (F && !valida(F, v)) F = v.era > F.ere[1] ? R.figure[F.poi] : null; if (F && (v.capo === p.id || F.id === 'ladro' && prob(w, 0.2))) F = null; } p.fi = F ? F.id : ''; if (F) { conta[F.id] = (conta[F.id] || 0) + 1; n++; } }
  if (g.length < 8) return; const l = el.filter((F) => valida(F, v) && g.length >= F.da), max = Math.max(1, Math.floor(adulti * 0.4)); let giri = 3;
  while (giri-- > 0 && n < max && l.length) { let F = null, bs = -1; for (const f of l) { if ((conta[f.id] || 0) >= Math.ceil(g.length / f.ogni)) continue; const s = f.peso * rnd(w) / (1 + (conta[f.id] || 0)); if (s > bs) { bs = s; F = f; } } if (!F) return;
    let c = null, cs = -1; for (const p of g) { const e = eta(w, p); if (p.fi || e < 17 || e > 60 || p.id === v.capo || p.morto) continue; const s = p[F.tratto] + rnd(w) * 0.35; if (s > cs) { cs = s; c = p; } } if (!c) return;
    c.fi = F.id; conta[F.id] = (conta[F.id] || 0) + 1; n++; const nome = F.nome[c.s === 'f' ? 1 : 0]; c.bio.push({ t: w.t, s: `diventa ${nome}` }); const V = (v.figV ||= {}); if (!V[F.id]) { V[F.id] = w.t; const M = (w.figV ||= {}), primo = !M[F.id]; M[F.id] ||= w.t; if (F.racconto) racconta(w, 'incontro', primo ? 2 : 1, F.racconto.replaceAll('{chi}', c.nome).replaceAll('{villaggio}', v.nome), c, c.id); } }
}
// ---- i compiti ----
const f0 = (g, x) => ({ k: 'compito', g, n: 0, ...x });
const casaDi = (w, v, F) => { const l = F.casa && w.edifici.filter((e) => e.v === v.id && e.fatto && F.casa.includes(e.k)); return l?.length ? uno(w, l) : null; };
const davanti = (w, v, e) => (e ? [e.x + e.w / 2 + rf(w, -0.6, 0.6), e.y + e.h + 0.7] : [v.x + 1 + rf(w, -2.4, 2.4), v.y + 3 + rf(w, 0, 1.4)]);
// il giro di ognuno: chi porta lettere va casa per casa, chi scrive corre dove è successo qualcosa, chi ruba gira al largo dalle guardie
const tappa = (w, v, p) => {
  if (p?.fi === 'postino' || p?.fi === 'prete' || p?.fi === 'prete_m' || p?.fi === 'medico') { const l = w.edifici.filter((e) => e.v === v.id && e.fatto && e.k.startsWith('casa')); if (l.length) return davanti(w, v, uno(w, l)); }
  if (p?.fi === 'giornalista') { const q = w.cronaca.slice(-40).reverse().find((q) => q.p >= 2 && q.x && w.t - q.t < ANNO && dist(q.x, q.y, v.x, v.y) < 30 && q.k !== 'nascita'); if (q && prob(w, 0.7)) return [q.x + rf(w, -1, 1), q.y + 1]; }
  if (R_guardia.includes(p?.fi)) { const q = [...abitanti(w, v)].find((q) => q.fi === 'ladro' && q.f?.g === 'furto'); if (q) return [q.x, q.y + 0.5]; }
  return tappaCaso(w, v); };
const R_guardia = ['guardia', 'gendarme', 'poliziotto', 'agente', 'sentinella'];
const tappaCaso = (w, v) => { const l = w.edifici.filter((e) => e.v === v.id && e.fatto); const e = l.length && uno(w, l); return e ? [e.x + rf(w, 0, e.w), e.y + e.h + 0.7] : [v.x + 1 + rf(w, -5, 5), v.y + 3]; };
function chiama(w, v, p, x, y, max, fa, chi) { let n = 0; for (const q of abitanti(w, v)) { if (n >= max) break; if (q === p || !libero(q) || !chi(eta(w, q)) || dist(q.x, q.y, x, y) > 18) continue; const prima = q.f; q.f = fa(); q.via = null; if (vai(w, q, x + (n - (max - 1) / 2) * 0.8 + rf(w, -0.15, 0.15), y + 1.1 + (n % 2) * 0.55)) { q.st = 'fermo'; q.att = 0; n++; } else { q.f = prima; } } return n; }
export function compito(w, R, p, v, sera) {
  const F = figuraDi(R, p); if (!F) return false; const l = sera ? F.compiti.filter((g) => ['spettacolo', 'bottega', 'ronda', 'rito', 'giro'].includes(g)) : F.compiti; if (!l.length) return false; let g = uno(w, l); p.via = null;
  if (g === 'furto' && !prob(w, 0.12)) g = 'giro'; if (g === 'spegni') g = 'ronda';
  if (g === 'cura') { const q = abitanti(w, v).filter((q) => q !== p && !q.morto && !q.nave && (q.malato > 0 || q.hp < 60)).sort((a, b) => a.hp - b.hp)[0]; if (q) { p.f = { k: 'cura', a: 'cura', q: q.id }; return vai(w, p, q.x + 0.6, q.y + 0.1); } g = 'giro'; }
  if (g === 'ronda' || g === 'giro' || g === 'furto') { p.f = f0(g); return vai(w, p, ...tappa(w, v, p)); }
  if (g === 'marcia') { const c = casaDi(w, v, F), [x, y] = c ? davanti(w, v, c) : tappa(w, v, p); p.f = f0(g); if (!vai(w, p, x, y)) return false; let n = 0; for (const q of abitanti(w, v)) { if (n >= 5) break; if (q === p || !libero(q) || !figuraDi(R, q)?.compiti.includes('marcia')) continue; const prima = q.f; q.f = f0(g, { q: p.id, i: ++n }); q.via = null; if (vai(w, q, x + (n % 3) * 0.9, y + Math.floor(n / 3) * 0.7)) { q.st = 'fermo'; q.att = 0; } else { q.f = prima; n--; } } return true; }
  const [x, y] = davanti(w, v, casaDi(w, v, F)); p.f = f0(g); if (!vai(w, p, x, y)) return false;
  if (g === 'rito') chiama(w, v, p, x, y, 5, () => ({ k: 'prega' }), (e) => e > 7); else if (g === 'scuola') chiama(w, v, p, x, y, 5, () => ({ k: 'svago', g: 'ascolta', q: p.id }), (e) => e > 4 && e < 15); else if (g === 'spettacolo' || g === 'magia') chiama(w, v, p, x, y, g === 'magia' ? 3 : 5, () => ({ k: 'svago', g: 'ascolta', q: p.id }), (e) => e > 3);
  return true;
}
export function arrivoCompito(w, R, p, v) {
  const f = p.f, F = figuraDi(R, p); if (!F) { p.f = null; return; } p.st = 'compito'; p.ge = F.gesti?.[f.g] ?? 4 + ri(w, 0, 1);
  switch (f.g) {
    case 'spegni': { p.ge = F.gesti?.spegni ?? 4; p.dir = f.x < p.x ? -1 : 1; p.att = 22; magia(w, 'acqua', f.x, f.y + 0.5); return; }
    case 'insegui': p.att = 3; p.ge = 5; return;
    case 'arresto': p.ge = 5; p.att = 60; return;
    case 'ronda': case 'giro': p.att = ri(w, 24, 60); return;
    case 'furto': p.ge = 4; p.att = 26; return;
    case 'marcia': p.ge = 4 + ((w.t >> 6) & 1); p.dir = 1; p.att = 110; return;
    case 'magia': p.att = 90; if (!scuola(p)) magia(w, 'stelle', p.x + p.dir * 0.6, p.y - 0.4); return;
    case 'rito': p.att = 150; emo(w, p, 'u_preghiera', 60); return;
    default: p.att = ri(w, 110, 170);
  }
}
const giu = (o, k, q) => { o[k] = lim((o[k] || 0) + q, k === 'umore' ? 0 : -100, 100); };
export function fineCompito(w, R, p, v) {
  const f = p.f, F = figuraDi(R, p); p.f = null; p.st = 'fermo'; if (!F) return;
  switch (f.g) {
    case 'spegni': { w.fuochi = w.fuochi.filter((q) => dist(q.x + 0.5, q.y + 0.5, f.x, f.y) > 2.7); p.fama += 0.1; const q = f.n < 14 && fuoco(w, p, 14); if (q) alFuoco(w, p, q, f.n + 1); return; }
    case 'ronda': case 'giro': if (f.n < 3) { p.f = f0(f.g, { n: f.n + 1 }); if (!vai(w, p, ...tappa(w, v, p))) p.f = null; } return;
    case 'rito': giu(v, 'umore', 0.8); giu(v, 'fav', 0.6); p.fama += 0.2; if (prob(w, 0.3)) magia(w, 'luce', p.x, p.y); if (prob(w, 0.02)) racconta(w, 'fede', 1, `A ${v.nome} ${p.nome} parla piano, e per un po' nessuno ha fretta.`, p, p.id); return;
    case 'spettacolo': giu(v, 'umore', 0.8); p.fama += 0.2; if (prob(w, 0.02)) racconta(w, 'tradizione', 1, `${p.nome} si mette in mezzo alla piazza di ${v.nome}, e chi passava di lì resta.`, p, p.id); return;
    case 'scuola': for (const q of abitanti(w, v)) if (q.f?.g === 'ascolta' && q.f.q === p.id) q.cur = Math.min(0.98, q.cur + 0.006); return;
    case 'magia': if (scuola(p) && incanto(w, R, p, v)) return; { const mal = abitanti(w, v).filter((q) => !q.morto && !q.nave && q.malato > 0 && dist(q.x, q.y, p.x, p.y) < 12).slice(0, 2); if (mal.length) { for (const q of mal) { q.malato = Math.max(0, q.malato - 260); magia(w, 'luce', q.x, q.y); } p.fama += 0.5; if (prob(w, 0.06)) racconta(w, 'potere', 1, `${p.nome} posa le mani su ${mal[0].nome} e la febbre scende. A ${v.nome} se ne parla sottovoce.`, p, p.id); return; }
      if (w.siccita > w.t && prob(w, 0.06)) { nuovoFronte(w, v.x, v.y, 11, 'pioggia', 200); racconta(w, 'potere', 2, `${p.nome} alza il bastone verso un cielo senza nuvole. Il giorno dopo, a ${v.nome}, piove.`, p, p.id); return; }
      let n = 0; for (const q of w.nodi) if (Math.abs(q.x - p.x) < 9 && Math.abs(q.y - p.y) < 9 && !q.cep) { const d = R.nodi[q.k]; if (d.qta && q.a < d.qta && d.attivita === 'raccogli') { q.a = Math.min(d.qta, q.a + 2); if (n++ < 2) magia(w, 'luce', q.x + 0.5, q.y + 0.9); } } giu(v, 'umore', 0.3); return; }
    case 'furto': { let r = null, m = 8; for (const k in v.m) if (v.m[k] > m) { m = v.m[k]; r = k; } if (r) v.m[r] -= Math.min(6, v.m[r] * 0.05); let g = null, bd = 34; for (const q of abitanti(w, v)) if (figuraDi(R, q)?.legge && !occupato(q)) { const d = dist(q.x, q.y, p.x, p.y); if (d < bd) { bd = d; g = q; } } p.f = f0('giro', { n: 2, scappa: 1 }); if (!vai(w, p, ...tappa(w, v, p))) p.f = null; if (g) { emo(w, g, 'u_fulmine', 60); g.car = null; g.via = null; g.f = f0('insegui', { q: p.id }); g.st = 'fermo'; if (!vai(w, g, p.x, p.y)) g.f = null; } return; }
    case 'insegui': { const q = w._.id.get(f.q); if (!q || q.morto || q.dentro || q.nave || q.f?.k === 'guerra' || f.n > 12) return; if (dist(q.x, q.y, p.x, p.y) > 1.8) { p.f = f0('insegui', { q: q.id, n: f.n + 1 }); if (!vai(w, p, q.x, q.y)) p.f = null; return; }
      p.fama += 1; q.via = null; q.car = null; q.f = f0('arresto', { q: p.id }); arrivoCompito(w, R, q, v); q.dir = p.x < q.x ? -1 : 1; p.f = f0('ronda', { n: 3 }); p.st = 'compito'; p.ge = 4; p.att = 60; if (prob(w, 0.3)) racconta(w, 'sfida', 1, `${p.nome} raggiunge ${q.nome} dietro le case di ${v.nome}. Nel sacco c'erano le provviste di tutti.`, p, p.id); return; }
    case 'arresto': { const c = w.edifici.find((e) => e.v === v.id && e.k === 'cp_prigione' && e.fatto); if (!p.fis) p.fi = ''; p.fama = Math.max(0, p.fama - 1); if (c) { p.x = c.x + c.w / 2; p.y = c.y + c.h + 0.5; p.f = { k: 'riposa' }; p.dentro = 1; p.att = GIORNO; } return; }
    default: if (f.g === 'bottega') giu(v, 'umore', 0.2);
  }
}
// ---- il fuoco: chi lo sa spegnere ci corre ----
const fuoco = (w, p, r) => { let b = null, bd = r; for (const q of w.fuochi) { const d = dist(q.x, q.y, p.x, p.y); if (d < bd) { bd = d; b = q; } } return b; };
function alFuoco(w, p, q, n) { const x = q.x + 0.5, y = q.y + 0.5; p.f = f0('spegni', { x, y, n }); p.via = null; p.st = 'fermo'; p.att = 0; const a0 = Math.atan2(p.y - y, p.x - x); for (let k = 0; k < 5; k++) { const a = a0 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.7; if (vai(w, p, x + Math.cos(a) * 1.9, y + Math.sin(a) * 1.6)) return true; } p.f = null; return false; }
export function tickFigure(w, R) {
  if (!w.fuochi.length) return; const n = {}; for (const p of w.gente) { if (!p.fi || occupato(p) || !R.figure[p.fi]?.compiti.some((g) => g === 'spegni' || g === 'magia') || (n[p.v] || 0) >= 5) continue; const q = fuoco(w, p, 24); if (!q) continue; p.car = null; if (alFuoco(w, p, q, 0)) { n[p.v] = (n[p.v] || 0) + 1; emo(w, p, 'u_fiamma', 50); } }
}
