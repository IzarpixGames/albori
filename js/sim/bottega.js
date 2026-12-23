// Comprare in un paese e vendere in un altro. I prezzi sono quelli veri del villaggio: salgono quando una cosa manca, scendono quando ce n'è tanta.
// Con la moneta si paga con p.soldi; dove si baratta resta un credito che vale solo lì (p.cred[villaggio]).
import { lim, rf, idx, dist } from './base.js'; import { abitanti } from './villaggi.js'; import { usa, morta, valore } from './moneta.js'; import { posto, peso, metti, leva } from './giocatore.js'; import { adatto, inLotta } from './viaggi.js'; import { libera } from './strade.js';

export const contanti = (w, v) => usa(w, v) && !morta(w);
export const borsa = (w, p, v) => (contanti(w, v) ? p.soldi || 0 : p.cred?.[v.id] || 0);
const prende = (w, p, v, n) => { if (contanti(w, v)) { p.soldi = Math.max(0, (p.soldi || 0) + n); v.soldi = Math.max(0, v.soldi - n); } else { (p.cred ||= {})[v.id] = Math.max(0, (p.cred[v.id] || 0) + n); } };
const px = (w, v) => (contanti(w, v) ? v.px : 1), stima = (p, v) => lim(((v.rel && p.v > 0 && v.rel[p.v]) || 0) / 800, -0.06, 0.06);
export const paga = (w, R, p, v, r) => valore(w, R, v, r) * px(w, v) * (0.9 + stima(p, v)), chiede = (w, R, p, v, r) => valore(w, R, v, r) * px(w, v) * (1.1 - stima(p, v));
export const apre = (w, p, v) => v && v.id > 0 && v.id !== p.v && abitanti(w, v).length > 1 && !(p.v > 0 && inLotta(w, v, w._.vil.get(p.v) || v));
const tiene = (R, v, r, n) => (R.risorse[r].tipo === 'cibo' ? n * 0.5 : 1); // quello che serve per vivere non si vende

export function listino(w, R, p, v) {
  const n = abitanti(w, v).length, note = (p.prezzi ||= {}), qui = {}, righe = [];
  for (const d of R.elRisorse) { const r = d.id, ho = Math.floor(p.sacco?.[r] || 0), lui = Math.floor(Math.max(0, (v.m[r] || 0) - tiene(R, v, r, n))); qui[r] = +(paga(w, R, p, v, r) / px(w, v)).toFixed(3); if (!ho && lui < 1) continue; let best = null; for (const id in note) { const o = +id !== v.id && w._.vil.get(+id), q = note[id].m[r]; if (!o || !abitanti(w, o).length || !q) continue; if (q > (best?.q || 0)) best = { q, nome: o.nome }; }
    const c = chiede(w, R, p, v, r); righe.push({ r, nome: d.nome, icona: d.icona, ho, lui, paga: paga(w, R, p, v, r), chiede: c, meglio: best && best.q > c / px(w, v) * 1.08 ? best.nome : '' }); }
  note[v.id] = { t: w.t, m: qui }; return righe.sort((a, b) => (b.ho > 0) - (a.ho > 0) || !!b.meglio - !!a.meglio || a.nome.localeCompare(b.nome));
}
// n > 0 si compra, n < 0 si vende: una cosa alla volta, perché ogni cosa cambia il prezzo della prossima
export function scambia(w, R, p, v, r, n) {
  if (!apre(w, p, v)) return 'chiuso'; const g = abitanti(w, v).length; let fatti = 0, perche = 'vuoto';
  for (let k = 0; k < Math.abs(n); k++) {
    if (n > 0) { const c = chiede(w, R, p, v, r); if ((v.m[r] || 0) - tiene(R, v, r, g) < 1) { perche = 'finito'; break; } if (borsa(w, p, v) < c) { perche = 'soldi'; break; } if (peso(p) > posto(w, p, R) - 1) { perche = 'pieno'; break; } v.m[r] -= 1; metti(w, p, r, 1, R); prende(w, p, v, -c); }
    else { if ((p.sacco?.[r] || 0) < 1) break; const c = paga(w, R, p, v, r); if (contanti(w, v) && v.soldi * 0.5 < c) { perche = 'cassa'; break; } leva(p, r, 1); v.m[r] = (v.m[r] || 0) + 1; prende(w, p, v, c); }
    fatti++;
  }
  if (!fatti) return perche; p.fama += fatti * 0.01; if (p.v > 0) { const o = w._.vil.get(p.v); if (o) v.rel[o.id] = o.rel[v.id] = lim((v.rel[o.id] ?? 0) + fatti * 0.05, -100, 100); } return true;
}
// un carro tutto proprio
export function carroInVendita(w, R, p, v) {
  if ((w.carri || []).some((q) => q.mio === p.id)) return null; const d = Object.values(R.mezzi).filter((d) => adatto(d, v) && !/^me_|^ap_/.test(d.id)).sort((a, b) => (b.usi !== 'paese') - (a.usi !== 'paese') || (b.carico || 4) - (a.carico || 4))[0]; return d ? { d, costo: (10 + (d.carico || 4) * 3) * px(w, v) } : null;
}
export function compraCarro(w, R, p, v) {
  const o = carroInVendita(w, R, p, v); if (!o) return 'finito'; if (borsa(w, p, v) < o.costo) return 'soldi'; const q = libera(w._.bl, p.x + 1.4, p.y + 0.8); if (!q) return 'posto'; prende(w, p, v, -o.costo); w.carri.push({ id: w.prossimo++, k: o.d.id, v: v.id, x: q[0], y: q[1], dir: 1, via: null, att: 0, fuori: 1, mio: p.id }); p.bio.push({ t: w.t, s: `compra il primo carro a ${v.nome}` }); return true;
}
