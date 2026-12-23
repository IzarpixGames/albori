// Chi ha un problema lo dice a chi passa. Le richieste nascono da bisogni veri del villaggio, solo quando qualcuno è sceso a giocare.
// w.offerte: chi sta per chiedere. p.imp: quello che si è promesso. o.grato: se ne ricordano. p.perso: un bambino che non trova la strada di casa.
import { L, T, ANNO, LUCE, rf, ri, prob, uno, lim, idx, dist, dentro, eta, stagione } from './base.js';
import { abitanti, deposita } from './villaggi.js'; import { gen, vai, muovi, emo } from './favilli.js'; import { feroce } from './bestie.js'; import { racconta } from './cronaca.js'; import { un, il, minuscolo } from './parole.js'; import { contanti } from './bottega.js'; import { guidato, posto, metti, leva } from './giocatore.js'; import { inLotta } from './viaggi.js'; import { sconta } from './bando.js';

const voce = (w, s, k) => (w._.voci ||= []).push({ s, k }), capo8 = (dx, dy) => ['est', 'sud-est', 'sud', 'sud-ovest', 'ovest', 'nord-ovest', 'nord', 'nord-est'][(Math.round(Math.atan2(dy, dx) / 0.7854) + 8) % 8];
const libero = (w, p) => !p.morto && !p.nave && !p.barca && !p.perso && p.id !== w.giu && !['guerra', 'razzia', 'corpo', 'portato'].includes(p.f?.k);
const pari = (R, k) => minuscolo(R.specie[k]);
const cibo = (R, m) => Object.keys(m || {}).reduce((s, r) => s + (R.risorse[r]?.tipo === 'cibo' ? Math.floor(m[r]) : 0), 0);
export const ho = (R, p, q) => (q.r === 'cibo' ? cibo(R, p.sacco) : Math.floor(p.sacco?.[q.r] || 0));

function nasce(w, R, p, v) {
  const g = abitanti(w, v), z = w._.zona[idx(v.x, v.y)], ad = g.filter((o) => libero(w, o) && eta(w, o) >= 18 && !(w.offerte || []).some((q) => q.chi === o.id) && !(p.imp || []).some((q) => q.chi === o.id)); if (!ad.length) return null; const S = [];
  S.push(['cibo', (v._gc ?? 2) < 1 ? 4 : stagione(w) === 2 ? 1.4 : 0.5]); S.push(['mat', 1.1]);
  const bimbi = g.filter((o) => libero(w, o) && eta(w, o) >= 4 && eta(w, o) < 11 && [o.ma, o.pd].some((i) => ad.some((a) => a.id === i))); if (bimbi.length && !w.gente.some((o) => o.perso)) S.push(['bimbo', 1.6]);
  const belve = w.bestie.filter((b) => !b.v && !b.morta && feroce(R.specie[b.k] || {}) && !R.specie[b.k].colosso && R.specie[b.k].vita <= 80 && dist(b.x, b.y, v.x, v.y) < 42 && w._.zona[idx(b.x | 0, b.y | 0)] === z); if (belve.length) S.push(['bestia', 1.5]);
  const mal = g.filter((o) => o.id !== p.id && !o.morto && !o.nave && !o.perso && (o.malato > 60 || o.hp < 45)); if (mal.length) S.push(['cura', 2.2]);
  const mete = w.villaggi.filter((o) => o !== v && !o.al && abitanti(w, o).length && dist(o.x, o.y, v.x, v.y) < 130 && w._.zona[idx(o.x, o.y)] === z && !inLotta(w, v, o)); if (mete.length) S.push(['voce', 1.1]);
  let x = S.reduce((s, q) => s + q[1], 0) * rf(w, 0, 1), k = 'mat'; for (const [n, q] of S) if ((x -= q) <= 0) { k = n; break; } const q = { id: w.prossimo++, k, v: v.id, chi: uno(w, ad).id, t: w.t };
  if (k === 'cibo') { q.r = 'cibo'; q.n = ri(w, 6, 12); } if (k === 'mat') { const manca = v.piano && R.edifici[v.piano.k] ? Object.keys(R.edifici[v.piano.k].costo).filter((r) => ['legno', 'pietra', 'fibra', 'pelle', 'argilla'].includes(r) && (v.m[r] || 0) < R.edifici[v.piano.k].costo[r]) : []; q.r = manca.length ? uno(w, manca) : uno(w, ['legno', 'legno', 'fibra', v.sa.scheggiatura ? 'pietra' : 'legno']); q.n = q.r === 'pelle' ? 3 : ri(w, 6, 12); }
  if (k === 'bimbo') { const b = uno(w, bimbi); q.q = b.id; q.chi = [b.ma, b.pd].find((i) => ad.some((a) => a.id === i)); } if (k === 'bestia') q.q = belve.sort((a, b) => dist(a.x, a.y, v.x, v.y) - dist(b.x, b.y, v.x, v.y))[0].id; if (k === 'cura') { q.q = uno(w, mal).id; if (q.chi === q.q) { const a = ad.find((o) => o.id !== q.q); if (!a) return null; q.chi = a.id; } } if (k === 'voce') { const o = uno(w, mete), l = abitanti(w, o).filter((c) => libero(w, c) && eta(w, c) >= 16); if (!l.length) return null; q.q = uno(w, l).id; }
  return q;
}
// ogni tanto: qualcuno alza gli occhi e chiede
export function tickRichieste(w, R) {
  const p = guidato(w); if (!p) { if (w.offerte?.length) w.offerte = []; return; } const vivo = (i) => { const o = w._.id.get(i); return o && !o.morto ? o : null; };
  w.offerte = (w.offerte || []).filter((q) => w.t - q.t < ANNO * 0.6 && vivo(q.chi) && (q.k === 'bestia' ? w._.be.has(q.q) : !q.q || vivo(q.q)));
  if (w.t % 96 === 0 && eta(w, p) >= 8) for (const v of w.villaggi) { if (v.al || dist(v.x, v.y, p.x, p.y) > 40 || !abitanti(w, v).length || (p.v > 0 && p.v !== v.id && inLotta(w, v, w._.vil.get(p.v) || v))) continue; if (w.offerte.filter((q) => q.v === v.id).length + (p.imp || []).filter((q) => q.v === v.id).length >= (abitanti(w, v).length > 24 ? 3 : 2) || !prob(w, 0.5)) continue; const q = nasce(w, R, p, v); if (q) w.offerte.push(q); }
  for (const q of [...(p.imp || [])]) { const c = vivo(q.chi); if (!c) { molla(w, p, q); voce(w, 'Chi te l\'aveva chiesto non c\'è più.'); continue; } if (w.t > q.fine) { molla(w, p, q); lega(c, p, -8); voce(w, `${c.nome} ha smesso di aspettarti.`); continue; }
    const o = q.k === 'bestia' ? w._.be.get(q.q) : q.q ? vivo(q.q) : null; if (q.q && (!o || o.morta)) { molla(w, p, q); voce(w, q.k === 'bestia' ? `Non serve più: ${il(pari(R, q.sp))} non c'è più.` : 'Sei arrivato tardi.'.replace('arrivato', gen(p, 'arrivato', 'arrivata'))); continue; }
    for (const e of [c, q.k === 'cura' || q.k === 'voce' ? o : null]) if (e && (e.dentro || e.st === 'dorme') && dist(e.x, e.y, p.x, p.y) < 4.5) { e.dentro = 0; e.via = null; e.f = { k: 'parla' }; e.st = 'fermo'; e.att = 90; } // sentono arrivare e vengono sulla porta
    if (q.k === 'bimbo' && o.trovato && dist(o.x, o.y, c.x, c.y) < 6) { o.perso = 0; o.trovato = 0; ferma(o); premia(w, R, p, q); } else if (q.k === 'bimbo' && o.trovato && dist(o.x, o.y, w._.vil.get(q.v)?.x ?? 0, w._.vil.get(q.v)?.y ?? 0) < 7) { o.perso = 0; o.trovato = 0; ferma(o); premia(w, R, p, q); } }
}
const lega = (o, p, n) => { o.leg[p.id] = lim((o.leg[p.id] || 0) + n, -100, 100); p.leg[o.id] = o.leg[p.id]; }, ferma = (o) => { o.f = null; o.via = null; o.att = 6; o.st = 'fermo'; o.dentro = 0; };
function molla(w, p, q) { p.imp = (p.imp || []).filter((o) => o !== q); if (q.k === 'bimbo') { const o = w._.id.get(q.q); if (o?.perso) { o.perso = 0; o.trovato = 0; ferma(o); } } }
export const offerta = (w, o) => (w.offerte || []).find((q) => q.chi === o.id);
export const promessa = (w, p, o) => (p.imp || []).find((q) => q.chi === o.id && q.r) || null;
export function lascia(w, p, id) { const q = (p.imp || []).find((o) => o.id === id); if (!q) return; const c = w._.id.get(q.chi); if (c) lega(c, p, -4); molla(w, p, q); }
export function accetta(w, R, p, id) {
  const q = (w.offerte || []).find((o) => o.id === id); if (!q) return false; if ((p.imp || []).length >= 3) return 'troppe'; w.offerte = w.offerte.filter((o) => o !== q); q.fine = w.t + Math.round(ANNO * (q.k === 'voce' ? 2 : 1)); if (q.k === 'bestia') q.sp = w._.be.get(q.q)?.k;
  if (q.k === 'bimbo') { const b = w._.id.get(q.q), v = w._.vil.get(q.v), z = w._.zona[idx(v.x, v.y)]; let m = null; for (let k = 0; k < 80 && !m; k++) { const a = rf(w, 0, 6.28), r = rf(w, 15, 27) + (k > 50 ? -6 : 0), x = v.x + Math.cos(a) * r, y = v.y + Math.sin(a) * r, i = idx(x | 0, y | 0); if (!dentro(x | 0, y | 0) || w._.bl[i] || w.terra[i] <= T.ACQUA || w._.zona[i] !== z || w.edifici.some((e) => Math.abs(e.x + e.w / 2 - x) < 6 && Math.abs(e.y + e.h / 2 - y) < 5)) continue; m = [x, y]; } if (!m || !b || b.morto) return 'risolto'; [b.x, b.y] = m; b.perso = q.id; b.trovato = 0; ferma(b); b.car = null; q.dove = capo8(m[0] - v.x, m[1] - v.y); }
  (p.imp ||= []).push(q); return true;
}
// il bambino aspetta seduto; quando lo si trova, viene dietro
export function tickPerso(w, R, p, v) {
  const g = guidato(w); if (!g?.imp?.some((q) => q.id === p.perso)) { p.perso = 0; p.trovato = 0; p.via = null; p.f = { k: 'migra' }; p.att = 3; return; } p.fame = Math.min(p.fame, 60); p.hp = Math.max(p.hp, 55); p.malato = 0; p.dentro = 0; p.con = 0; if (!v) return;
  if (p.f?.k !== 'esci') { p.f = { k: 'esci' }; p.via = null; } if (p.via) { muovi(w, R, p, v); if (p.via && dist(g.x, g.y, p.x, p.y) > 3) muovi(w, R, p, v); return; } // corre per starti dietro
  p.st = p.trovato ? 'fermo' : 'guarda'; if (p.att > 0) { p.att--; return; } if (!p.trovato) { emo(w, p, 'u_pioggia', 40); p.att = 90; p.dir = g.x < p.x ? -1 : 1; return; }
  const d = dist(g.x, g.y, p.x, p.y); if (d > 24) { p.trovato = 0; return; } if (d < 1.9) { p.att = 5; return; } if (!vai(w, p, g.x + rf(w, -1, 1), g.y + rf(w, -0.6, 0.9))) p.att = 8; else if (p.via.length > 8) p.via.length = 8;
}
export function premia(w, R, p, q) {
  const c = w._.id.get(q.chi), v = w._.vil.get(q.v); molla(w, p, q); if (!c || !v) return; sconta(w, p, q.v, 3); lega(c, p, { bimbo: 60, cura: 40, bestia: 30 }[q.k] || 26); p.fama += { bimbo: 4, bestia: 3, cura: 2 }[q.k] || 1.5; c.grato = { chi: p.id, k: q.k, r: q.r, q: q.k === 'bestia' ? q.sp : w._.id.get(q.q)?.nome || '', t: w.t }; if (p.v > 0 && p.v !== v.id) { const o = w._.vil.get(p.v); if (o) v.rel[o.id] = o.rel[v.id] = lim((v.rel[o.id] ?? 0) + 5, -100, 100); }
  let dono = ''; if (contanti(w, v)) { const n = Math.min(v.soldi * 0.08, rf(w, 8, 16) * v.px); v.soldi -= n; p.soldi = (p.soldi || 0) + n; dono = 'Ti dà qualche moneta.'; } else { const r = Object.keys(v.m).filter((k) => R.risorse[k] && v.m[k] >= 6 && k !== q.r).sort((a, b) => (R.risorse[b].tipo === 'bene') - (R.risorse[a].tipo === 'bene') || v.m[b] - v.m[a])[0]; const n = r ? metti(w, p, r, 3, R) : 0; if (n) { v.m[r] -= n; dono = `Ti dà ${R.risorse[r].nome.toLowerCase()}.`; } }
  emo(w, c, 'u_cura', 90); const s = { bimbo: `${c.grato.q} è a casa. ${c.nome} non trova le parole.`, bestia: `${c.nome} può dormire di nuovo.`, cura: `${c.grato.q} respira meglio.`, voce: `${c.grato.q} sorride: adesso sa.`, cibo: `${c.nome} divide il cibo fra tutti.`, mat: `A ${v.nome} serviva proprio.` }[q.k]; voce(w, `${s} ${dono}`.trim(), 'dono');
  p.bio.push({ t: w.t, s: { bimbo: `riporta a casa ${c.grato.q}`, bestia: `libera ${v.nome} da ${un(pari(R, q.sp || 'lupo'))}`, cura: `cura ${c.grato.q}`, voce: `porta un messaggio a ${c.grato.q}`, cibo: `porta da mangiare a ${v.nome}`, mat: `aiuta ${v.nome} a costruire` }[q.k] }); if (q.k === 'bimbo') { const b = w._.id.get(q.q); if (b) lega(b, p, 50); racconta(w, 'incontro', 2, `${p.nome} riporta ${c.grato.q} a ${v.nome}, tenendo${gen(b || c, 'lo', 'la')} per mano.`, c, p.id); }
}
export function consegna(w, R, p, q) {
  const v = w._.vil.get(q.v); if (!v || ho(R, p, q) < q.n) return false; let n = q.n; for (const r of q.r === 'cibo' ? Object.keys(p.sacco).filter((k) => R.risorse[k]?.tipo === 'cibo').sort((a, b) => R.risorse[a].cibo - R.risorse[b].cibo) : [q.r]) { const k = leva(p, r, Math.min(n, Math.floor(p.sacco[r] || 0))); if (k) deposita(w, R, v, r, k); n -= k; if (n <= 0) break; } premia(w, R, p, q); return true;
}
export function fatto(w, R, p, k, id) { const q = (p.imp || []).find((o) => o.k === k && o.q === id); if (q) premia(w, R, p, q); }

// ---- le parole ----
export function domanda(w, R, q) {
  const c = w._.id.get(q.chi), o = q.k !== 'bestia' && w._.id.get(q.q), v = w._.vil.get(q.v), b = q.k === 'bestia' && w._.be.get(q.q);
  if (q.k === 'cibo') return (v?._gc ?? 2) < 1 ? `Le scorte sono quasi finite. Ci porteresti qualcosa da mangiare? Ne basta per ${q.n}.` : `Mettiamo via il cibo per l'inverno. Ci aiuti con ${q.n} porzioni?`; if (q.k === 'mat') return v?.piano && R.edifici[v.piano.k] ? `Vogliamo costruire: ${R.edifici[v.piano.k].nome.toLowerCase()}. Ci servono ${q.n} pezzi di ${R.risorse[q.r].nome.toLowerCase()}.` : `Qui è finito il materiale. Ci porteresti ${q.n} pezzi di ${R.risorse[q.r].nome.toLowerCase()}?`;
  if (q.k === 'bimbo') return `${o?.nome} non è ${gen(o || c, 'tornato', 'tornata')} a casa. ${gen(o || c, 'L\'ho cercato', 'L\'ho cercata')} dappertutto. ${gen(o || c, 'Me lo riporti', 'Me la riporti')}?`; if (q.k === 'bestia') return `C'è ${un(pari(R, b?.k || q.sp || 'lupo'))} che gira qui intorno, e la notte nessuno dorme. Ci pensi tu?`; if (q.k === 'cura') return `${o?.nome} sta male e io non so che cosa fare. Vai a vedere?`; const l = o && w._.vil.get(o.v); return `A ${l?.nome} c'è ${o?.nome}. Se passi di là, di' che sto bene.`;
}
export function titolo(w, R, p, q) { const o = q.k !== 'bestia' && w._.id.get(q.q), c = w._.id.get(q.chi); return { cibo: () => `Cibo per ${c?.nome}: ${Math.min(q.n, ho(R, p, q))}/${q.n}`, mat: () => `${R.risorse[q.r]?.nome} per ${c?.nome}: ${Math.min(q.n, ho(R, p, q))}/${q.n}`, bimbo: () => (o?.trovato ? `Riporta ${o.nome} da ${c?.nome}` : `Cerca ${o?.nome}, verso ${q.dove}`), bestia: () => `Caccia ${il(pari(R, q.sp))}`, cura: () => `Cura ${o?.nome}`, voce: () => `Parla con ${o?.nome}, a ${w._.vil.get(o?.v)?.nome}` }[q.k](); }
export function meta(w, R, p, q) { const c = w._.id.get(q.chi), o = q.k === 'bestia' ? w._.be.get(q.q) : w._.id.get(q.q); if (q.r) return ho(R, p, q) >= q.n ? c : null; if (q.k === 'bimbo') return o?.trovato ? c : dist(o?.x ?? 0, o?.y ?? 0, p.x, p.y) < 9 ? o : null; return o || null; }
export function grazie(R, p, o) { const g = o.grato; if (!g || g.chi !== p.id) return ''; return { bimbo: `Non dimentico che mi hai riportato ${g.q}.`, bestia: `Da quando ${il(pari(R, g.q || 'lupo'))} non c'è più, qui si dorme.`, cura: `${g.q} sta bene, grazie a te.`, voce: `${g.q} mi ha fatto sapere che sei ${gen(p, 'passato', 'passata')}. Grazie.`, cibo: 'Quell\'inverno abbiamo mangiato anche per merito tuo.', mat: 'Quello che hai portato è servito a tutti.' }[g.k] || ''; }
