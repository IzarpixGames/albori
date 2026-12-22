// La grande peste. Come quella vera arriva nel 1347: la prima ondata dura cinque anni ed è la più dura, poi torna ogni tanto per circa un secolo.
// w.pst = { da, fine, on: inizio della prossima ondata, fo: fine di quella in corso, n: ondate, m: id del morbo }
import { ANNO, STAGIONE, rf, ri, prob, uno, lim, dist } from './base.js';
import { abitanti, centro } from './villaggi.js'; import { ammala, nuovoMorbo, emo } from './favilli.js'; import { racconta } from './cronaca.js'; import { leggiDi } from './governi.js';
const INIZIO = 1347, ULTIMO = 1440, RITORNI = [1500, 1576, 1630]; // anche questi sono anni veri: ondate isolate, più corte
export const inPeste = (w) => (w.pst?.fo || 0) > w.t;
export function stagionePeste(w, R, l) {
  if (!w.cal || w.t < INIZIO * ANNO) return; const a = w.t / ANNO; let P = w.pst; if (P?.finita && !P.fo) { const k = RITORNI.findIndex((r) => a >= r && a < r + 6 && !(P.rit >= r)); if (k < 0) return; P.rit = RITORNI[k]; P.n = (P.n || 0) + 1; ondata(w, P, l, ri(w, 2, 3)); return; }
  if (!P) { if (a > ULTIMO) { w.pst = { finita: 1 }; return; } P = w.pst = { da: w.t, fine: Math.max(w.t + 12 * ANNO, (INIZIO + rf(w, 92, 108)) * ANNO), on: w.t, fo: 0, n: 0 }; }
  if (P.fo && w.t >= P.fo) { P.fo = 0; if (P.finita) return; if (P.n === 1) racconta(w, 'epidemia', 3, 'Le campane smettono di suonare a morto, e il silenzio fa quasi più paura. Chi è rimasto si conta: mancano in tanti.', centro(uno(w, l)), 0, { tit: 'La peste si ferma' }); }
  if (!P.fo && !P.finita && w.t >= P.fine) { P.finita = 1; racconta(w, 'epidemia', 3, 'Passa un anno, poi un altro, e i topi muoiono solo di vecchiaia. La grande peste è passata. Quasi del tutto.', centro(uno(w, l)), 0, { tit: 'Finisce la grande peste' }); return; }
  if (!P.fo && w.t >= P.on) { // parte da un porto, o dal paese che commercia di più
    P.n++; ondata(w, P, l, P.n === 1 ? 5 : ri(w, 1, 2)); P.on = P.fo + rf(w, 6, 13) * ANNO;
  }
  if (P.fo) { const m = w.morbi?.find((q) => q.id === P.m); if (!m) return; const mal = l.filter((v) => abitanti(w, v).some((p) => p.malato > 0 && p.morbo === m.id)); for (const v of mal) v.umore = Math.max(8, v.umore - 3);
    if (P.fo - w.t > STAGIONE * 2) for (const v of l) { if (mal.includes(v) || v.pstN === P.n) continue; const da = mal.filter((o) => dist(o.x, o.y, v.x, v.y) < 130).length, chiuse = leggiDi(v).lg.porte === 0 ? 0.35 : 1; if (da && prob(w, Math.min(0.6, 0.16 * da) * chiuse)) semina(w, v, m, 3); } if (!mal.length && P.fo - w.t > ANNO) { const v = l.find((v) => v.pstN !== P.n); if (v) semina(w, v, m, 4); } }
}
function ondata(w, P, l, anni) {
  P.fo = w.t + anni * ANNO; const m = nuovoMorbo(w); m.nome = 'la peste nera'; m.contagio = P.n === 1 ? 0.95 : 0.8; m.durata = P.n === 1 ? 1050 : 850; m.nera = 1; m.detto = 1; P.m = m.id; const v = [...l].sort((x, y) => y.id % 7 + (y.cul === 'riva' ? 9 : 0) - (x.id % 7 + (x.cul === 'riva' ? 9 : 0)))[0]; semina(w, v, m, 5);
  racconta(w, 'epidemia', 3, P.n === 1 ? uno(w, [`Una nave attracca a ${v.nome} e nessuno scende. Scendono i topi.`, `A ${v.nome} i primi hanno macchie scure sotto le braccia. Dopo tre giorni non ci sono più, e nemmeno chi li ha curati.`]) : uno(w, [`A ${v.nome} qualcuno trova un topo morto sulla soglia e chiude la porta senza dire niente. È tornata.`, `Una croce su una porta di ${v.nome}, poi su quella accanto. La peste si è ricordata la strada.`]), centro(v), 0, { tit: P.n === 1 ? 'La peste nera' : 'La peste ritorna' });
}
function semina(w, v, m, n) { v.pstN = w.pst.n; for (const p of [...abitanti(w, v)].sort((a, b) => a.id * 7 % 13 - b.id * 7 % 13)) { if (n <= 0) break; if (ammala(w, p, m)) { n--; emo(w, p, 'u_teschio', 90); } } }
// Il contagio, mezza giornata alla volta: più malati in giro, più se ne ammalano. Porte chiuse e chi cura con la maschera lo rallentano.
export function tickPeste(w) {
  const P = w.pst; if (!P?.fo || w.t % 120) return; const m = w.morbi?.find((q) => q.id === P.m); if (!m) return;
  for (const v of w.villaggi) { if (v.al || v.pstN !== P.n) continue; const g = abitanti(w, v); let mal = 0, med = 0; for (const p of g) { if (p.malato > 0 && p.morbo === m.id) mal++; if (p.me === 'cura') med++; } if (!mal) { v.epi = 0; continue; }
    const k = m.contagio * 0.37 * Math.min(1, mal / g.length * 1.02) * (leggiDi(v).lg.porte === 0 ? 0.72 : 1) / (1 + Math.min(0.3, med / g.length * 3)); for (const p of g) if (!p.morto && !p.nave && !(p.malato > 0) && prob(w, k)) ammala(w, p, m); if (!v.epi && mal >= Math.max(3, g.length * 0.12)) { v.epi = 1; v.nEpi = (v.nEpi || 0) + 1; v.segni.epidemia = (v.segni.epidemia || 0) + 1; racconta(w, 'epidemia', 1, `La peste nera arriva anche a ${v.nome}.`, centro(v)); } }
}
