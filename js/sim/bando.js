// Dopo un delitto: il cartello con la faccia, la pena, il perdono della famiglia, oppure la vita da bandito.
// p.colpe[villaggio] = { n: quanto pesa, fam: [{ id, nome, par: [ids], ok }], t, str: cartello strappato fino a }
// p.pena = { v, resta, tot }: si sta lavorando per chi si è offeso. Vale solo per chi è sceso a giocare.
import { L, LUCE, rf, ri, prob, uno, lim, idx, dist, eta, ora } from './base.js';
import { abitanti, deposita } from './villaggi.js'; import { gen, emo, vai } from './favilli.js'; import { racconta } from './cronaca.js'; import { valore } from './moneta.js'; import { contanti, borsa } from './bottega.js'; import { guidato, SOLO, leva, metti, passa, terraLibera } from './giocatore.js';

const voce = (w, s, k) => (w._.voci ||= []).push({ s, k }), ferma = (o) => { o.f = null; o.via = null; o.att = 6; o.st = 'fermo'; o.con = 0; };
const lega = (o, p, n) => { o.leg[p.id] = lim((o.leg[p.id] || 0) + n, -100, 100); p.leg[o.id] = o.leg[p.id]; };
export const colpa = (p, v) => p.colpe?.[v] || null;
export const fuorilegge = (p) => !!p.colpe && Object.values(p.colpe).reduce((s, c) => s + c.n, 0) >= 1;
export const inPena = (p, v) => (p.pena && (v === undefined || p.pena.v === v) ? p.pena : null);
export const taglia = (w, p, v) => { const c = colpa(p, v); return c ? Math.max(1, Math.round(c.n * 25)) : 0; };
// dove sta il cartello: accanto al cuore del villaggio
export function cartello(w, R, v) { const e = w.edifici.find((e) => e.v === v && e.fatto && R.edifici[e.k].centro); return e ? { id: v, x: e.x + e.w + 0.7, y: e.y + e.h + 0.1 } : null; }
export function cartelli(w, R) { const p = guidato(w), l = []; for (const k in p?.colpe || {}) { const v = w._.vil.get(+k), c = v && abitanti(w, v).length && cartello(w, R, +k); if (c) l.push({ ...c, via: p.colpe[k].str > w.t }); } return l; }

export function incolpa(w, p, vid, n, morto) {
  if (!(vid > 0)) return; const c = ((p.colpe ||= {})[vid] ||= { n: 0, fam: [], t: w.t }); c.n = Math.min(12, c.n + n); c.t = w.t; c.str = 0;
  if (morto) c.fam.push({ id: morto.id, nome: morto.nome, par: w.gente.filter((q) => !q.morto && q !== p && (q.pa === morto.id || q.ma === morto.id || q.pd === morto.id || morto.ma === q.id || morto.pd === q.id || (morto.ma && q.ma === morto.ma))).map((q) => q.id), ok: 0 }); if (c.fam.length > 12) c.fam.shift();
  if (inPena(p, vid)) { p.pena = null; c.n = Math.min(12, c.n + 1); voce(w, 'Ti avevano dato una possibilità.', 'sfida'); }
}
// con chi bisogna fare i conti: un parente adulto, o chi guida il villaggio se non è rimasto nessuno
export function debito(w, p, o) {
  const c = colpa(p, o.v) || Object.entries(p.colpe || {}).find(([, c]) => c.fam.some((f) => !f.ok && f.par.includes(o.id)))?.[1]; if (!c || eta(w, o) < 16) return null;
  for (const f of c.fam) { if (f.ok) continue; const vivi = f.par.map((i) => w._.id.get(i)).filter((q) => q && !q.morto && eta(w, q) >= 16); if (vivi.length ? vivi.includes(o) : w._.vil.get(o.v)?.capo === o.id) return f; } return null;
}
export const COSTO = 14;
export function prezzoPerdono(w, p, o) { const v = w._.vil.get(o.v); return v && contanti(w, v) ? COSTO * v.px : COSTO; }
const beni = (w, R, p, v) => Object.keys(p.sacco || {}).filter((r) => p.sacco[r] >= 1 && R.risorse[r]).map((r) => [r, Math.max(0.05, valore(w, R, v, r))]).sort((a, b) => b[1] - a[1]);
export const puoRipagare = (w, R, p, o) => { const v = w._.vil.get(o.v); if (!v) return false; return (contanti(w, v) && borsa(w, p, v) >= prezzoPerdono(w, p, o)) || beni(w, R, p, v).reduce((s, [r, q]) => s + Math.floor(p.sacco[r]) * q, 0) >= COSTO; };
export function ripaga(w, R, p, o) {
  const f = debito(w, p, o), v = w._.vil.get(o.v); if (!f || !v) return false; if (!puoRipagare(w, R, p, o)) return 'poco2';
  if (contanti(w, v) && borsa(w, p, v) >= prezzoPerdono(w, p, o)) { const n = prezzoPerdono(w, p, o); p.soldi -= n; v.soldi += n; } else { let q = COSTO; for (const [r, x] of beni(w, R, p, v)) while (q > 0 && (p.sacco[r] || 0) >= 1) { leva(p, r, 1); deposita(w, R, v, r, 1); q -= x; } }
  f.ok = 1; for (const i of f.par) { const q = w._.id.get(i); if (q && !q.morto) { const l = q.leg[p.id] || 0; if (l < -12) lega(q, p, -12 - l); } } emo(w, o, 'u_pioggia', 80); p.bio.push({ t: w.t, s: `chiede perdono a chi amava ${f.nome}` });
  voce(w, `${o.nome}: «Questo non ${f.id && w._.id.get(f.id) ? 'basta' : `mi ridà ${f.nome}`}. Ma lo accetto.»`, 'dono'); const c = colpa(p, o.v); if (c) { c.n = Math.max(0, c.n - 1); if (c.fam.every((q) => q.ok)) perdona(w, p, o.v, 1); } return true;
}
export function consegnati(w, R, p, vid) {
  const c = colpa(p, vid), v = w._.vil.get(vid); if (!c || !v || p.pena) return false; if (p.guida) return false; const tot = Math.min(30, Math.max(2, Math.round(c.n * 6))); p.pena = { v: vid, resta: tot, tot }; if (p.ric) { delete p.ric[vid]; if (!Object.keys(p.ric).length) delete p.ric; } ferma(p); p.monta = 0;
  for (const o of abitanti(w, v)) if (o.f?.k === 'giustizia') ferma(o); w._.mirino = 0; p.bio.push({ t: w.t, s: `si consegna a ${v.nome}` }); racconta(w, 'incontro', 2, `${p.nome} arriva a ${v.nome} a mani vuote e si consegna.`, v, p.id); return 'pena';
}
// quando ti prendono: chi ha fatto del male viene portato al villaggio e sconta la pena, chi ha ucciso tanto no. Le armi restano sue: può scappare o farsi strada.
const TROPPO = 4;
export function arresta(w, R, p, v) {
  const c = colpa(p, v.id); if (!c || c.n >= TROPPO || p.pena || p.guida || p.barca || p.int) return false; const e = cartello(w, R, v), t = terraLibera(w, e ? e.x + 0.6 : v.x + 1, e ? e.y + 0.8 : v.y + 3); if (!t) return false;
  [p.x, p.y] = t; ferma(p); p.monta = 0; p.dentro = 0; p.hp = Math.max(p.hp, 45); const tot = Math.min(30, Math.max(3, Math.round(c.n * 6))); p.pena = { v: v.id, resta: tot, tot }; if (p.ric) { delete p.ric[v.id]; if (!Object.keys(p.ric).length) delete p.ric; } for (const o of abitanti(w, v)) if (o.f?.k === 'giustizia') ferma(o); w._.mirino = 0;
  p.bio.push({ t: w.t, s: `finisce in arresto a ${v.nome}` }); voce(w, `Ti hanno ${gen(p, 'arrestato', 'arrestata')}. Lavora per ${v.nome}, oppure scappa.`, 'sfida'); racconta(w, 'incontro', 2, `${v.nome}: ${p.nome} è in arresto. Dovrà lavorare per chi ha offeso.`, v, p.id); return true;
}
// ogni turno di lavoro, o ogni aiuto vero, toglie un pezzo di pena
export function sconta(w, p, vid, n) {
  const q = inPena(p, vid); if (!q) return; q.resta -= n; if (q.resta > 0) return; const v = w._.vil.get(vid); p.pena = null; perdona(w, p, vid, 0); if (v) for (const o of abitanti(w, v)) if ((o.leg?.[p.id] || 0) < 0 && o !== p) lega(o, p, 12);
}
export function perdona(w, p, vid, pagato) {
  const v = w._.vil.get(vid); if (p.colpe) { delete p.colpe[vid]; if (!Object.keys(p.colpe).length) delete p.colpe; } if (p.ric) { delete p.ric[vid]; if (!Object.keys(p.ric).length) delete p.ric; } if (inPena(p, vid)) p.pena = null; if (!v) return;
  for (const o of abitanti(w, v)) { if (o === p) continue; const l = o.leg?.[p.id] || 0; if (l < -15) lega(o, p, -15 - l); if (o.f?.k === 'giustizia') ferma(o); } p.fama += 2; p.bio.push({ t: w.t, s: `ottiene il perdono di ${v.nome}` });
  voce(w, `A ${v.nome} hanno tolto il cartello.`, 'dono'); racconta(w, 'incontro', 2, pagato ? `A ${v.nome} una famiglia accetta le scuse di ${p.nome}. Il cartello finisce nel fuoco.` : `${p.nome} ha finito di pagare il suo debito con ${v.nome}. Qualcuno ${gen(p, 'lo', 'la')} saluta per primo.`, v, p.id);
}
export function strappa(w, p, vid) { const c = colpa(p, vid); if (!c) return false; c.str = w.t + LUCE * 1.5; return true; }

// ---- vivere da banditi ----
export const rapinabile = (w, p, o) => !!p.arma && p.arma !== 'pugni' && !p.pena && !p.guida && o.v > 0 && o.v !== p.v && eta(w, o) >= 16 && o.pa !== p.id && (o.rapinato || 0) < w.t && o.f?.k !== 'giustizia';
export function rapina(w, R, p, o) {
  const v = w._.vil.get(o.v); if (!v || !rapinabile(w, p, o)) return false; o.rapinato = w.t + LUCE; ferma(o); lega(o, p, -45); p.fama = Math.max(0, p.fama - 0.5); const visto = w.gente.some((q) => q !== o && q.v === o.v && !q.dentro && !q.morto && dist(q.x, q.y, o.x, o.y) < 9);
  if (o.cor > 0.72 && prob(w, 0.5)) { incolpa(w, p, o.v, 0.34); (p.ric ||= {})[o.v] = Math.max(p.ric[o.v] || 0, w.t + LUCE * 0.4); o.f = { k: 'giustizia' }; emo(w, o, 'u_fiamma', 60); return 'reagisce'; }
  let preso = 0; if (o.car) { for (const r in o.car) if (typeof o.car[r] === 'number') preso += metti(w, p, r, o.car[r], R); o.car = null; } if (contanti(w, v)) { const n = Math.min(v.soldi * 0.05, rf(w, 4, 9) * v.px); v.soldi -= n; p.soldi = (p.soldi || 0) + n; preso += n; } else if (!preso) { const r = Object.keys(v.m).filter((k) => R.risorse[k] && v.m[k] >= 3).sort((a, b) => valore(w, R, v, b) - valore(w, R, v, a))[0]; if (r) { const n = metti(w, p, r, 2, R); v.m[r] -= n; preso += n; } }
  incolpa(w, p, o.v, visto ? 0.34 : 0.2); if (visto) (p.ric ||= {})[o.v] = Math.max(p.ric[o.v] || 0, w.t + LUCE * 0.3); scappa(w, p, o); return preso > 0 ? 'bottino' : 'vuoto2';
}
const scappa = (w, p, o) => { const a = Math.atan2(o.y - p.y, o.x - p.x); o.f = { k: 'fuggi' }; if (!vai(w, o, o.x + Math.cos(a) * 9, o.y + Math.sin(a) * 7)) o.f = null; emo(w, o, 'u_teschio', 50); };
export const assaltabile = (w, p, q) => !!q.car && (w.carri || []).includes(q) && !q.chi && !q.mio && !p.pena && !p.guida && !!p.arma && p.arma !== 'pugni' && q.v !== p.v && q.car.n >= 1;
export function assalta(w, R, p, q) {
  if (!assaltabile(w, p, q)) return false; const n = R.risorse[q.car.r] ? metti(w, p, q.car.r, q.car.n, R) : 0; q.car.n -= n; if (n < 0.5) return 'pieno'; const v = w._.vil.get(q.v), m = q.o && w._.vil.get(q.o); q.freno = w.t + 30; incolpa(w, p, q.v, 0.5); (p.ric ||= {})[q.v] = Math.max(p.ric[q.v] || 0, w.t + LUCE * 0.4); p.fama = Math.max(0, p.fama - 1);
  if (v) racconta(w, 'sfida', 1, `Il carro di ${v.nome}${m ? ` per ${m.nome}` : ''} arriva mezzo vuoto. È stata la banda di ${p.nome}, dicono.`, q, p.id); return 'bottino';
}

// ogni secondo: chi ti riconosce, chi viene a cercarti da lontano, chi vuole unirsi a te
export function tickBando(w, R) {
  const p = guidato(w); if (!p?.colpe && !p?.pena) return; if (p.pena) { const v = w._.vil.get(p.pena.v); if (!v || !abitanti(w, v).length || !colpa(p, p.pena.v)) { p.pena = null; return; } if (dist(p.x, p.y, v.x, v.y) > 38) { const c = p.colpe[v.id]; p.pena = null; c.n = Math.min(12, c.n + 1); (p.ric ||= {})[v.id] = w.t + LUCE; voce(w, `Sei ${gen(p, 'scappato', 'scappata')} da ${v.nome}. Adesso ti cercano ancora di più.`, 'sfida'); } }
  const notte = ora(w) > 21 || ora(w) < 5; for (const k in p.colpe || {}) {
    const c = p.colpe[k], v = w._.vil.get(+k); if (!v || !abitanti(w, v).length) { delete p.colpe[k]; if (p.ric) delete p.ric[k]; continue; } if (c.n < 0.3 || inPena(p, +k) || p.dentro || p.nave || (p.ric?.[k] || 0) > w.t) continue; const g = abitanti(w, v), str = c.str > w.t;
    const o = g.find((o) => o !== p && !o.dentro && !o.morto && o.st !== 'dorme' && !o.perso && o.pa !== p.id && eta(w, o) >= 12 && dist(o.x, o.y, p.x, p.y) < (notte ? 3.5 : 7)); if (o && prob(w, (str ? 0.012 : 0.05) * lim(c.n, 0.3, 2))) { (p.ric ||= {})[k] = w.t + LUCE * 0.5; emo(w, o, 'u_fiamma', 70); voce(w, `${o.nome} ti ha ${gen(p, 'riconosciuto', 'riconosciuta')}.`, 'sfida'); continue; }
    if (c.n >= 1.5 && w.t - c.t > LUCE && w.t > (c.cac || 0)) { c.cac = w.t + LUCE * rf(w, 1.6, 2.6); const d = dist(p.x, p.y, v.x, v.y); if (d > 24 && d < 90 && w._.zona[idx(p.x | 0, p.y | 0)] === w._.zona[idx(v.x, v.y)]) { const l = g.filter((o) => o !== p && !o.dentro && !o.nave && !o.barca && !o.perso && o.v !== SOLO && o.cor > 0.55 && o.hp > 60 && eta(w, o) >= 18 && eta(w, o) < 50 && o.pa !== p.id && !['guerra', 'razzia', 'giustizia'].includes(o.f?.k)).slice(0, c.n >= 4 ? 3 : c.n >= 2.5 ? 2 : 1); if (l.length) { for (const o of l) { ferma(o); o.f = { k: 'giustizia', lungi: w.t + LUCE * 1.2 }; } (p.ric ||= {})[k] = w.t + LUCE * 1.2; voce(w, `Da ${v.nome} qualcuno è partito a cercarti.`, 'sfida'); } } }
  } if (p.colpe && !Object.keys(p.colpe).length) delete p.colpe; if (p.ric && !Object.keys(p.ric).length) delete p.ric;
  // chi non ha più niente da perdere ti raggiunge
  if (p.v === SOLO && !p.pena && fuorilegge(p) && w.t > (p.banda || 0)) { p.banda = w.t + LUCE * rf(w, 0.7, 1.4); const S = w._.vil.get(SOLO); if (S && abitanti(w, S).length < 6 && prob(w, 0.6)) { const l = w.gente.filter((o) => o !== p && o.v > 0 && !p.colpe[o.v] && !o.morto && !o.dentro && !o.nave && !o.barca && !o.perso && !o.pa && !o.f?.giu && w._.vil.get(o.v)?.capo !== o.id && !w._.vil.get(o.v)?.al && abitanti(w, w._.vil.get(o.v)).length > 9 && eta(w, o) >= 18 && eta(w, o) < 45 && o.cor > 0.55 && (o.leg?.[p.id] || 0) > -5 && dist(o.x, o.y, p.x, p.y) < 70 && w._.zona[idx(o.x | 0, o.y | 0)] === w._.zona[idx(p.x | 0, p.y | 0)]); if (l.length) { const o = uno(w, l), da = w._.vil.get(o.v)?.nome; passa(w, o, S); ferma(o); lega(o, p, 35); o.bio.push({ t: w.t, s: `lascia ${da} per la banda di ${p.nome}` }); voce(w, `${o.nome} lascia ${da} e viene con te.`, 'dono'); } } }
}
