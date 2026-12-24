// I villaggi: scorte, lavori da fare, costruzioni, sapere, fede, rapporti con gli altri.
import { diVolo, schieraVoli, assegna, sfoltisciPaese } from './campi.js'; import { modSvolta, svolta } from './svolte.js'; import { MOD as MOD_MAGHI } from './maghi.js'; import { modScuole } from './scuole.js'; import { armato } from './mestieri.js'; import { cambiaRamo } from './rami.js';
import { INGOMBRI } from './ingombri.js';
import { L, GIORNO, STAGIONE, ANNO, T, POP_MAX, VIL_MAX, rnd, rf, ri, prob, uno, lim, idx, dentro, dist, eta, anno, stagione, affinita as calcolaAff, destino } from './base.js';
import { calpestabile } from './mondogen.js'; import { approdo } from './viaggi.js';
import { racconta, mito } from './cronaca.js';
import { nomeLuogo } from './nomi.js';
import { emo, muore, sangue } from './favilli.js'; import { un, il, Su, minuscolo, primo as primoDi, plurale } from './parole.js';
import { GOVERNI } from './forme.js'; import { effettiLeggi, fermo as govFermo } from './governi.js'; export { GOVERNI };
import { eseguiOp } from './eventi.js'; import { schiera } from './battaglie.js'; import { annetti } from './stati.js'; import { sacco } from './moneta.js'; import { indole, braciereDi } from './braciere.js'; import { cultura, culturaDi } from './culture.js'; import { gare, allarga } from './svago.js';

export const mod = (v, k) => v.mod[k] ?? 1;
export const abitanti = (w, v) => w._.pop.get(v.id) || [];
// quanta gente un popolo riesce a tenere insieme: più è avanti, più le sue città sono grandi
const META = [14, 20, 28, 36, 44, 50, 56, 62, 68, 74, 80];
export const metaPop = (v) => Math.round(META[Math.min(10, v.era || 0)] * (L >= 576 ? 1.25 : 1)); // nel mondo grande i popoli sono più numerosi
export const tettoVillaggi = (w) => (w.cal ? Math.min(VIL_MAX, 2 + Math.floor(w.t / ANNO / 54)) : VIL_MAX);
export const statoDi = (w, id) => w.stati?.find((s) => !s.fine && s.m.includes(id));
export function lasciaStato(w, v) { const s = statoDi(w, v.id); if (!s) return; s.m = s.m.filter((id) => id !== v.id); if (v.col0 !== undefined) { v.colore = v.col0; delete v.col0; } }
export const centro = (v) => ({ x: v.x + 1, y: v.y + 1 });

export function nuovoVillaggio(w, R, x, y, nome) {
  const v = { id: w.prossimo++, nome: nome || nomeLuogo(w), x, y, nato: w.t, m: {}, sa: {}, visti: {}, mod: {}, segni: {}, trad: [], rel: {}, umore: 60, fav: 0, paura: 0, capo: 0, era: 0, idea: null, prega: null, leggende: [], colore: [0, 1, 2, 3, 4, 5, 6, 7].find((c) => !w.villaggi.some((o) => o.colore === c && abitanti(w, o).length)) ?? 0, limite: ri(w, 26, 46), morti: 0 }; v.cul = culturaDi(w, x + 1, y + 1);
  const c = R.edifici[R.centro]; w.edifici.push({ id: w.prossimo++, k: c.id, v: v.id, x, y, w: 2, h: 2, lav: 0, fatto: true, hp: 100, t: w.t });
  w.villaggi.push(v); w._.pop.set(v.id, []); aggiornaMod(w, R, v); return v;
}

// il secolo in cui vive un popolo: si passa al prossimo quando se ne impara la prima novità, se quasi tutto il resto si sa già
export function secolo(w, R, v) {
  if (!w.cal) return; const n = Array(21).fill(0), t = Array(21).fill(0); for (const s of R.elScoperte) { const c = Math.floor(quandoViene(s) / 100); if (c > 20 || (s.cultura && !s.cultura.includes(v.cul))) continue; t[c]++; if (v.sa[s.id]) n[c]++; }
  let c = 0; while (c < 20 && n[c + 1] && n[c] >= t[c] * 0.5) c++; if (c > (v.sec ?? -1)) { v.secT = v.sec === undefined ? w.t - ANNO * 30 : w.t; v.sec = c; }
}
export function aggiornaMod(w, R, v) {
  const m = {}, per = (e) => { for (const k in e) m[k] = (m[k] ?? 1) * e[k]; }, n = Math.max(1, abitanti(w, v).length);
  if (!v.cul) v.cul = culturaDi(w, v.x + 1, v.y + 1); secolo(w, R, v); per(cultura(v).effetti); // i popoli già nati prendono la cultura della loro terra
  for (const s in v.sa) if (R.scoperte[s]) per(R.scoperte[s].effetti);
  const fatti = {}; for (const e of w.edifici) if (e.v === v.id && e.fatto && R.edifici[e.k]?.effetti) fatti[e.k] = (fatti[e.k] || 0) + 1;
  for (const k in fatti) { const d = R.edifici[k]; per(d.effetti); if (fatti[k] > 1 && d.effetti.difesa) per({ difesa: 1 + (fatti[k] - 1) * 0.1 }); }
  for (const r of R.elRisorse) if (r.tipo === 'bene' && v.m[r.id] > 0) { const c = lim(v.m[r.id] / (n * r.perTesta), 0, 1); for (const k in r.effetti) m[k] = (m[k] ?? 1) * (1 + (r.effetti[k] - 1) * c); }
  for (const t of v.trad) if (R.tradizioni[t]) per(R.tradizioni[t].effetti);
  per(GOVERNI[v.gov || 0].eff || {}); per(effettiLeggi(w, v)); per(modSvolta(w)); if (v.mag) per(MOD_MAGHI); per(modScuole(w, v));
  for (const e of w.effetti) if (e.fine > w.t && (!e.v || e.v === v.id)) per(e.effetti);
  if (v.patto && R.specie[v.patto]?.dono) per(R.specie[v.patto].dono);
  const c = w._.id.get(v.capo); if (c) per({ sapere: 0.92 + c.cur * 0.2, 'velocita.costruisci': 0.92 + c.lab * 0.2, difesa: 0.9 + c.cor * 0.25, umore: 0.96 + c.soc * 0.08 });
  v.mod = m;
}

export const cibo = (R, v) => { let c = 0; for (const r of R.elRisorse) if (r.tipo === 'cibo') c += (v.m[r.id] || 0) * r.cibo; return c; };
export const giorniCibo = (w, R, v) => cibo(R, v) * mod(v, 'cibo') / Math.max(0.5, abitanti(w, v).reduce((s, p) => s + (eta(w, p) < 8 ? 1 : 2.4), 0));
export function capienza(w, R, v) { let c = 45 + abitanti(w, v).length * 3; for (const e of w.edifici) if (e.v === v.id && e.fatto) c += R.edifici[e.k]?.deposito || 0; return c * mod(v, 'scorta'); }
export const deposita = (w, R, v, r, n) => { v.m[r] = Math.min((v.m[r] || 0) + n, Math.max(v.m[r] || 0, w._.cap.get(v.id) || 60)); };

// ---- sapere ----
const RITMO = { primordi: 1.5, villaggi: 4, metalli: 12, regni: 22, macchine: 32, cielo: 46, citta: 52, rete: 56, domani: 60, orbita: 64, stelle: 68 }; // quanto rallentano le scoperte, era per era
// Il calendario dei secoli: verso quale anno ogni epoca è matura. Prima le idee faticano, dopo sono nell'aria, e chi è rimasto indietro recupera in fretta.
export const SECOLI = { primordi: 6, villaggi: 14, metalli: 44, regni: 68, macchine: 92, cielo: 140, citta: 192, rete: 242, domani: 292, orbita: 342, stelle: 392 };
// Il calendario lungo (w.cal): ogni scoperta ha il suo anno e prima non se ne parla. L'ultima è del 2000, poi il mondo va avanti com'è.
export const quandoViene = (s) => s.anno ?? Math.min(2000, (SECOLI[s.era] ?? 0) * 5);
const ritmo = (w, era, s) => { if (w.cal && s) return (RITMO[era] || 40) * Math.max(0.003, Math.exp(-(w.t / ANNO - quandoViene(s)) / 7)); const d = w.t / ANNO - (SECOLI[era] ?? 0) + 7; return (RITMO[era] || 40) * (d < 0 ? 1 + Math.min(40, d * d * 0.05 - d * 0.5) : era === 'primordi' ? 1 : Math.max(0.004, Math.exp(-d / 5))); };
export const sa = (v, id) => !id || !!v.sa[id];
export function puoScoprire(w, R, v, s) {
  if (v.sa[s.id] || (s.cultura && !s.cultura.includes(v.cul)) || (w.cal && w.t / ANNO < quandoViene(s)) || (s.dopo && w.t / ANNO < s.dopo)) return false; for (const q of s.richiede || []) if (!v.sa[q]) return false;
  if (s.visti && !s.visti.some((k) => v.visti[k]) && fermento(w, v) < 3.5) return false; if (s.minPop && abitanti(w, v).length < s.minPop) return false; return true;
}
// Un'idea che manca da tanto preme sempre di più: dopo decenni di silenzio qualcuno ci arriva comunque.
export const fermento = (w, v) => 1 + Math.max(0, w.t - (v.ultS || v.nato)) / (ANNO * 14);
// Ogni giorno qualcuno rimugina su quello che non si è ancora capito, anche se quel lavoro non lo fa nessuno.
export function rimugina(w, R, v) { const g = abitanti(w, v).filter((p) => eta(w, p) >= 12); if (g.length < 4 || v.idea) return; const s = R.elScoperte.filter((s) => puoScoprire(w, R, v, s)); if (!s.length) return; const f = fermento(w, v), c = s[Math.floor(rnd(w) * s.length)], p = g[Math.floor(rnd(w) * g.length)]; if (prob(w, 0.55 * s.length * Math.sqrt(g.length) * (f - 1) ** 2 * calcolaAff(w, c.id) * (cultura(v).spinta[c.id] || 1) * Math.pow(mod(v, 'sapere'), 0.6) * estro(w, v) / (c.costo * ritmo(w, c.era, c)) * SPINTA)) { v.idea = { s: c.id, chi: p.id, nome: p.nome, prove: 0, t: w.t }; emo(w, p, 'u_idea', 60); racconta(w, 'idea', 1, `${p.nome} ha un'intuizione e non riesce a pensare ad altro.`, p, p.id); } }
const SPINTA = 4;
// Le terre varie fanno popoli svegli: chi ha tante cose diverse intorno impara prima.
// Ogni popolo ha la sua testa: c'è chi corre e chi si accontenta.
export const estro = (w, v) => 0.3 + destino(w, 'estro:' + v.id) ** 1.6 * 2.4;
export const ambiente = (v) => lim(0.45 + Object.keys(v.visti).filter((k) => k[0] !== '#').length * 0.055, 0.5, 1.35);
export function pratica(w, R, p, att, quanto = 1) {
  const v = w._.vil.get(p.v); if (!v) return; p.ab[att] = (p.ab[att] || 0) + quanto; v.segni['fatto:' + att] = (v.segni['fatto:' + att] || 0) + quanto;
  if (v.idea || !R.perAttivita[att]) return; const spinta = (p.isp > w.t ? 12 : 1) * ambiente(v) * Math.pow(mod(v, 'sapere'), 0.6) * (0.5 + p.cur) * estro(w, v);
  for (const s of R.perAttivita[att]) if (puoScoprire(w, R, v, s) && prob(w, (s.da[att] / (s.costo * ritmo(w, s.era, s))) * calcolaAff(w, s.id) * spinta * quanto)) {
    v.idea = { s: s.id, chi: p.id, nome: p.nome, prove: 0, t: w.t }; emo(w, p, 'u_idea', 60); p.isp = 0;
    racconta(w, 'idea', 1, `${p.nome} ha un'intuizione e non riesce a pensare ad altro.`, p, p.id); return;
  }
}
export function scopri(w, R, v, id, p, modo) {
  if (v.sa[id]) return; const s = R.scoperte[id]; if (!s) return; if (!modo?.da) v.ultS = w.t; const nome = p?.nome || v.idea?.nome || 'qualcuno';
  v.sa[id] = { t: w.t, chi: nome, prove: v.idea?.s === id ? v.idea.prove : 0, da: modo?.da }; if (v.idea?.s === id) v.idea = null;
  const primo = !w.primi[id]; if (primo) w.primi[id] = { t: w.t, chi: nome, v: v.nome };
  if (modo?.da) racconta(w, 'sapere', 1, `${v.nome} impara da ${modo.da}: ${s.nome}.`, centro(v), 0, { sc: id });
  else { racconta(w, 'scoperta', primo ? 3 : 1, s.racconto.replaceAll('{chi}', nome).replaceAll('{villaggio}', v.nome), p || centro(v), p?.id, { sc: id, tit: s.nome, nome }); if (p) { p.bio.push({ t: w.t, s: `scopre: ${s.nome}` }); p.fama += 3; if (primo) p.inv = id; emo(w, p, 'u_idea', 90); } }
  for (const op of s.alla_scoperta || []) eseguiOp(w, R, op, v);
  aggiornaMod(w, R, v); aggiornaEra(w, R, v); w._.lav.delete(v.id);
}
export const eraPronta = (w, v, e) => ((w.cal && e.quando2) || e.quando).every((q) => v.sa[q]);
export function aggiornaEra(w, R, v) { // fra un'epoca moderna e l'altra passa sempre qualche anno, anche quando si recupera
  while (v.era + 1 < R.ere.length && eraPronta(w, v, R.ere[v.era + 1])) { if (v.era >= 3 && w.t - (v.eraT ?? -1e9) < ANNO * 6) return; v.era++; v.eraT = w.t; racconta(w, 'era', w.villaggi.some((o) => o !== v && o.era >= v.era) ? 1 : 3, `${v.nome} entra in un tempo nuovo: ${R.ere[v.era].nome}.`, centro(v)); }
}
// Il sapere è geloso: passa di rado, prima fra amici, e quello appena trovato resta un segreto.
export function trapela(w, R, da, a) { const r = da.rel[a.id] || 0; if (r < -5 || w.t - (a.ultI || 0) < ANNO * 9 || !prob(w, 0.006 + Math.max(0, r) * 0.00035)) return; const c = Object.keys(da.sa).filter((k) => R.scoperte[k] && !a.sa[k] && w.t - da.sa[k].t > ANNO * (r > 45 ? 20 : 48) && (R.scoperte[k].richiede || []).every((q) => a.sa[q])); if (!c.length) return; a.ultI = w.t; scopri(w, R, a, uno(w, c), null, { da: da.nome }); }
// Quello che si sa si può anche perdere: si dimentica solo ciò su cui non poggia nient'altro.
export function dimentica(w, R, v, p) { const persi = []; for (const s of [...R.elScoperte].reverse()) if (v.sa[s.id] && R.ere.findIndex((e) => e.id === s.era) >= 2 && !R.elScoperte.some((o) => v.sa[o.id] && (o.richiede || []).includes(s.id)) && prob(w, p)) { delete v.sa[s.id]; persi.push(s); } if (persi.length) { v.era = 0; while (v.era + 1 < R.ere.length && eraPronta(w, v, R.ere[v.era + 1])) v.era++; aggiornaMod(w, R, v); w._.lav.delete(v.id); } return persi; }
export function insegna(w, R, da, a, n = 1) { const c = Object.keys(da.sa).filter((k) => R.scoperte[k] && !a.sa[k] && (R.scoperte[k].richiede || []).every((q) => a.sa[q])); for (let i = 0; i < n && c.length; i++) { const k = c.splice(Math.floor(rnd(w) * c.length), 1)[0]; scopri(w, R, a, k, null, { da: da.nome }); } }

// ---- che cosa c'è da fare ----
export function ottenibile(w, R, v, r, prof = 0) {
  if ((v.m[r] || 0) > 0) return true; if (prof > 3) return false; const S = w._.siti.get(v.id) || {};
  for (const n of R.elNodi) if (n.da?.[r] && sa(v, n.serve) && S[n.id]?.length) return true;
  for (const q of R.elRicette) if (q.fa[r] && sa(v, q.serve) && w.edifici.some((e) => e.v === v.id && e.fatto && e.k === q.edificio) && Object.keys(q.usa).every((u) => ottenibile(w, R, v, u, prof + 1))) return true;
  if (r === 'pelle' || r === 'carne') return w.bestie.some((b) => R.specie[b.k]?.resa?.[r] && sa(v, R.specie[b.k].serve) && dist(b.x, b.y, v.x, v.y) < 34);
  return false;
}
export function trovaSiti(w, R, v) {
  const S = {}, r = 24 + Math.min(14, v.era * 3 + abitanti(w, v).length * 0.12), z = w._.zona[idx(v.x, v.y)];
  for (const n of w.nodi) { if (n.cep) continue; const d = Math.max(Math.abs(n.x - v.x), Math.abs(n.y - v.y)); if (d > r) continue; const f = R.nodi[n.k]; if (!f || f.decoro) continue; if (w._.zona[idx(n.sx ?? n.x, n.sy ?? n.y)] !== z) continue; (S[n.k] ||= []).push(n); if (d < 13) v.visti[n.k] = 1; }
  for (const k in S) { S[k].sort((a, b) => dist(a.x, a.y, v.x, v.y) - dist(b.x, b.y, v.x, v.y)); if (S[k].length > 60) S[k].length = 60; }
  w._.siti.set(v.id, S); return S;
}
export function lavori(w, R, v) {
  const S = w._.siti.get(v.id) || trovaSiti(w, R, v), pop = abitanti(w, v).length, out = [], gc = giorniCibo(w, R, v), st = stagione(w), obiettivo = st === 2 ? 3.4 : 2.4;
  const fame = gc < 0.6 ? 7 : gc < 1.2 ? 4 : gc < obiettivo ? 2.2 : gc < obiettivo * 1.8 ? 0.6 : 0.06;
  const cap = w._.cap.get(v.id) || 60, vuole = {};
  for (const r of R.elRisorse) if (r.tipo === 'materiale') vuole[r.id] = Math.max(r.minimo || 0, pop * (r.scorta || 0));
  if (v.piano) for (const [r, n] of Object.entries(R.edifici[v.piano.k].costo)) vuole[r] = (vuole[r] || 0) + n * 1.15;
  const beni = {}; for (const r of R.elRisorse) if (r.tipo === 'bene') beni[r.id] = Math.max(2, pop * r.perTesta * 1.15) + (v.piano?.k && R.edifici[v.piano.k].costo[r.id] || 0);
  const manca = (r) => { const d = R.risorse[r], h = v.m[r] || 0; if (!d) return 0; if (d.tipo === 'cibo') return h > cap * 0.95 ? 0 : fame * d.cibo * 0.8; const o = Math.min(d.tipo === 'bene' ? beni[r] : vuole[r] || 0, cap); return h >= o ? 0 : (d.tipo === 'bene' ? 1.5 : 1.9) * (1 - h / o) + 0.12; };
  for (const n of R.elNodi) { if (n.decoro || !sa(v, n.serve) || !S[n.id]?.length) continue; let p = 0; for (const r in n.da) p += manca(r) * (R.risorse[r].tipo === 'cibo' ? n.da[r] / 4 : 1); if (p > 0.03) out.push({ id: 'n:' + n.id, k: 'nodo', t: n.id, a: n.attivita, p: p * (n.albero ? 0.45 : 1) }); }
  const prede = new Set(); for (const b of w.bestie) { const s = R.specie[b.k]; if (s && !b.v && s.resa && sa(v, s.serve) && !prede.has(b.k) && dist(b.x, b.y, v.x, v.y) < 26) prede.add(b.k); }
  for (const k of prede) { let p = 0; for (const r in R.specie[k].resa) p += manca(r) * (R.risorse[r].tipo === 'cibo' ? Math.min(2, R.specie[k].resa[r] / 6) : 1.2); if (p > 0.05) out.push({ id: 'c:' + k, k: 'caccia', t: k, a: 'caccia', p: p * 0.55 / Math.max(1, prede.size * 0.5) }); }
  for (const e of w.edifici) if (e.v === v.id && !e.fatto) out.push({ id: 'e:' + e.id, k: 'costruisci', b: e.id, a: 'costruisci', p: 3.2, max: 5 });
  for (const r of R.elRicette) {
    if (!sa(v, r.serve) || (r.stagioni && !r.stagioni.includes(st))) continue; let ok = true; for (const u in r.usa) if ((v.m[u] || 0) < r.usa[u]) ok = false; if (!ok) continue;
    let p = 0; const pr = Object.keys(r.fa); for (const f of pr) p += manca(f) * (R.risorse[f].tipo === 'cibo' ? Math.min(2.2, r.fa[f] * R.risorse[f].cibo / 5) : 1.1); if (!pr.length) p = fame > 3 ? 0.1 : 0.9; if (p < 0.04) continue;
    for (const e of w.edifici) if (e.v === v.id && e.fatto && e.k === r.edificio) out.push({ id: 'r:' + r.id + e.id, k: 'ricetta', r: r.id, b: e.id, a: r.attivita, p, max: r.posti || 2 });
  }
  if (v.idea) out.push({ id: 'prova', k: 'prova', a: 'prova', p: 3, max: 2 });
  out.push({ id: 'esplora', k: 'esplora', a: 'esplora', p: fame > 3 ? 0.35 : 0.5, max: 1 + (pop > 25 ? 1 : 0) });
  const mal = abitanti(w, v).filter((p) => p.malato > 0 || p.hp < 45).length; if (mal && (v.sa.erboristeria || v.sa.riti)) out.push({ id: 'cura', k: 'cura', a: 'cura', p: 2.4, max: 1 + (mal / 4 | 0) });
  if (v.prega) out.push({ id: 'prega', k: 'prega', a: 'prega', p: 0.9, max: 2 + (pop / 8 | 0) });
  if (w.villaggi.length > 1 && fame < 3) for (const o of w.villaggi) if (o !== v && v.rel[o.id] !== undefined && v.rel[o.id] > -8 && !(v.chiuse?.[o.id] > w.t)) out.push({ id: 'v:' + o.id, k: 'commercia', o: o.id, a: 'commercia', p: 0.42 * Math.min(1.8, mod(v, 'commercio')), max: 1 + (pop > 30 ? 1 : 0) });
  w._.lav.set(v.id, out); return out;
}

// ---- costruire ----
export function letti(w, R, v) { let n = 0; for (const e of w.edifici) if (e.v === v.id) n += R.edifici[e.k]?.letti || 0; return n; }
// pochi impianti e grandi: uno ogni venticinque abitanti, e il calcio solo dove piace
function vuoleSport(w, R, v, miei, pop) { const n = miei.filter((e) => R.edifici[e.k]?.svago).length, c = (k) => /campetto|campo_tribuna|stadio|campo_moderno/.test(k), calcio = miei.some((e) => c(e.k)); return (d) => n < 1 + Math.floor(pop / 25) && (!c(d.id) || !calcio && destino(w, 'calcio:' + v.id) < 0.6); }
export function pianifica(w, R, v) {
  // un cantiere che in quattro anni nessuno ha finito si smonta, e il materiale torna in magazzino
  for (const e of w.edifici) if (e.v === v.id && !e.fatto && w.t - e.t > ANNO * 4) { e.smonta = true; const d = R.edifici[e.k]; for (const [r, n] of Object.entries(d.costo)) v.m[r] = (v.m[r] || 0) + n * 0.8; w._.sporco = true; w._.lav.delete(v.id); }
  if (w.edifici.some((e) => e.smonta)) w.edifici = w.edifici.filter((e) => !e.smonta);
  const pop = abitanti(w, v).length, miei = w.edifici.filter((e) => e.v === v.id), conta = {}; for (const e of miei) conta[e.k] = (conta[e.k] || 0) + 1;
  if (miei.filter((e) => !e.fatto).length >= 1 + (pop / 18 | 0)) return;
  if (v.piano && w.t - v.piano.t > 4 * STAGIONE) v.piano = null;
  if (!v.piano) {
    let opere = null, sport; const cand = [], lib = letti(w, R, v) - pop, ottiene = (d) => Object.keys(d.costo).every((r) => ottenibile(w, R, v, r));
    const case_ = R.elEdifici.filter((d) => d.letti && sa(v, d.serve) && ottiene(d)).sort((a, b) => b.grado - a.grado);
    if (case_.length && lib < 2) cand.push({ d: case_[0], p: 5 + (lib < 0 ? 2 : 0) });
    if (case_.length && lib >= 0) { const vecchia = miei.filter((e) => e.fatto && R.edifici[e.k].letti && R.edifici[e.k].grado < case_[0].grado).sort((a, b) => R.edifici[a.k].grado - R.edifici[b.k].grado)[0]; if (vecchia) cand.push({ d: case_[0], p: 2.3, su: vecchia.id }); }
    const pieno = miei.length >= tettoEd(v, pop); for (const d of R.elEdifici) { if (pieno && !d.unico && !d.mondo && !d.meraviglia) continue; if (d.letti || d.centro || !sa(v, d.serve) || (d.luogo !== undefined && v.sec === undefined) || (d.svago && !(sport ??= vuoleSport(w, R, v, miei, pop))(d)) || pop < (d.da || 0) || (d.cultura && !d.cultura.includes(v.cul)) || (d.fino && v.sa[d.fino]) || (d.mondo && w.mon?.sede !== v.id) || (d.solo && !(d.solo === 'mag' && v.mag)) || (d.meraviglia && !(opere ||= opereLibere(w, R, v)).has(d.id))) continue; const n = conta[d.id] || 0, max = d.unico || diVolo(d) ? 1 : Math.ceil(pop / (d.ogni || 40)); if (n >= max || !ottiene(d)) continue; cand.push({ d, p: d.prio * (n ? 0.8 : d.svago?.g === 'calcio' ? 2.2 : /^(cp|ci|pz)_/.test(d.id) ? 1.45 : 1) }); }
    if (!cand.length) return; cand.sort((a, b) => b.p * rf(w, 0.8, 1.2) - a.p * rf(w, 0.8, 1.2)); v.piano = { k: cand[0].d.id, su: cand[0].su, t: w.t }; w._.lav.delete(v.id);
  }
  const d = R.edifici[v.piano.k]; if (!d) { v.piano = null; return; } if (!Object.entries(d.costo).every(([r, n]) => (v.m[r] || 0) >= n)) return;
  let pos = null; const vec = v.piano.su && w.edifici.find((e) => e.id === v.piano.su);
  if (vec) { pos = { x: vec.x, y: vec.y }; w.edifici = w.edifici.filter((e) => e !== vec); for (const p of w.gente) if (p.casa === vec.id) p.casa = 0; } else pos = trovaPosto(w, R, v, d);
  if (!pos) { v.piano = null; return; } for (const [r, n] of Object.entries(d.costo)) v.m[r] -= n;
  const e = { id: w.prossimo++, k: d.id, v: v.id, x: pos.x, y: pos.y, w: d.dim[0], h: d.dim[1], ...(vec ? { w: vec.w, h: vec.h } : {}), lav: d.lavoro, fatto: d.lavoro === 0, hp: 100, t: w.t };
  w.edifici.push(e); w.nodi = w.nodi.filter((n) => !(n.x >= e.x - (d.piano ? 0 : 1) && n.x < e.x + e.w + (d.piano ? 0 : 1) && n.y >= e.y && n.y < e.y + e.h + (d.piano ? 0 : 1))); w._.sporco = true; v.piano = null; w._.lav.delete(v.id);
}
// Le grandi opere: ogni epoca ne concede una in più, e nessun popolo copia quella che un altro ha già alzato.
// Quale tocca a chi lo decide il destino, così due villaggi della stessa cultura crescono diversi.
export function opereLibere(w, R, v) {
  const alzate = new Set(); let mie = 0; for (const e of w.edifici) { const d = R.edifici[e.k]; if (!d?.meraviglia) continue; alzate.add(e.k); if (e.v === v.id) mie++; } if (mie >= 1 + v.era || abitanti(w, v).length < 14) return new Set();
  const l = R.elEdifici.filter((d) => d.meraviglia && !alzate.has(d.id) && sa(v, d.serve) && (!d.cultura || d.cultura.includes(v.cul)) && !(d.fino && v.sa[d.fino])).map((d) => [d.id, destino(w, `op:${v.id}:${d.id}`) + (d.cultura ? 0.35 : 0) + (d.serve ? 0.1 : 0)]).sort((a, b) => b[1] - a[1]); return new Set(l.slice(0, 3).map((q) => q[0]));
}
// il disegno di un edificio è più largo e più alto della sua base: quanto si coprirebbero due vicini, in caselle quadrate rispetto al più piccolo
export const sagoma = (k, x, y, a, b) => { const q = INGOMBRI[k] || [a, b]; const W = Math.max(q[0], a), H = Math.max(q[1], b); return [x + a / 2 - W / 2, y + b - H, x + a / 2 + W / 2, y + b]; };
// l'aria che si lascia intorno a ogni edificio, in caselle: di più quando ci sono strade vere
const ariaDi = (v) => (!v ? 0.55 : v.era >= 5 ? 1.25 : v.era >= 3 ? 0.9 : 0.6);
// quanti edifici servono a un popolo: oltre, non si costruisce più
export const tettoEd = (v, pop) => Math.round(14 + pop * (v.era >= 5 ? 0.62 : 0.8));
export function coperto(w, k, x, y, a, b, io, v) {
  const ARIA = ariaDi(v);
  const s = sagoma(k, x, y, a, b); s[0] -= ARIA; s[1] -= ARIA * 0.6; s[2] += ARIA; s[3] += ARIA * 0.6; let t = 0; for (const e of w.edifici) { if (e === io || e.x > s[2] + 6 || e.x + e.w < s[0] - 6 || e.y > s[3] + 9 || e.y + e.h < s[1] - 1) continue; const q = sagoma(e.k, e.x, e.y, e.w, e.h); q[0] -= ARIA; q[1] -= ARIA * 0.6; q[2] += ARIA; q[3] += ARIA * 0.6; const l = Math.min(s[2], q[2]) - Math.max(s[0], q[0]), h = Math.min(s[3], q[3]) - Math.max(s[1], q[1]); if (l > 0.25 && h > 0.25) t = Math.max(t, l * h / Math.min((s[2] - s[0]) * (s[3] - s[1]), (q[2] - q[0]) * (q[3] - q[1]))); } return t;
}
// chi sta addosso a un altro si sposta: uno per volta, a fine stagione
export function riordina(w, R, v) {
  let e = null, m = 0.12; for (const q of w.edifici) { const d = R.edifici[q.k]; if (q.v !== v.id || !q.fatto || !d || d.centro || d.piano || d.svago || d.vicino === 'acqua' || diVolo(d) || q.stretto > w.t || q.id === w._.id.get(w.giu)?.int?.e || w.mezzi.some((z) => z.b === q.id && z.k !== 'mongolfiera')) continue; const c = coperto(w, q.k, q.x, q.y, q.w, q.h, q, v); if (c > m) { m = c; e = q; } } if (!e) return null;
  const d = { ...R.edifici[e.k], dim: [e.w, e.h] }, r = d.raggio || 3; let p = null; for (let k = 0; k < 6; k++) { d.raggio = r + k * 7; p = trovaPosto(w, R, v, d); if (p && coperto(w, e.k, p.x, p.y, e.w, e.h, e, v) <= (k < 3 ? Math.min(0.12, m * 0.6) : Math.max(0.12, m * 0.45))) break; p = null; } if (!p) { e.stretto = w.t + ANNO * 4; return false; }
  e.x = p.x; e.y = p.y; w.nodi = w.nodi.filter((n) => !(n.x >= e.x - 1 && n.x <= e.x + e.w && n.y >= e.y && n.y <= e.y + e.h)); w._.sporco = true; return true;
}
// i paesi nati prima di questa regola fanno spazio una volta sola, quando si riapre il mondo
export function arieggia(w, R, passi) { let n = 0; for (const v of w.villaggi) { if (!abitanti(w, v).length || v.al) continue; for (let i = 0; i < passi; i++) { const q = riordina(w, R, v); if (q === null) break; if (q) n++; } sfoltisciPaese(w, R, v, 6); } return n; }
const inCampo = (w, x, y, a, b) => w.villaggi.some(({ av: c }) => c && x < c.x + c.w + 1 && x + a + 1 > c.x && y < c.y + c.h + 5 && y + b > c.y - 1); // sulle piste non si costruisce
export function trovaPosto(w, R, v, d) {
  if (v.av && diVolo(d)) return { x: v.av.x + 1, y: v.av.y + 7 - d.dim[1] }; // poi schiera() lo mette in fila
  const [a, b] = d.dim, C = cultura(v), r0 = (d.raggio || 3) * (d.letti ? C.sparso : 1), bl = w._.bl, acq = d.vicino === 'acqua', nave = d.mezzo && d.mezzo !== 'barca' && R.mezzi[d.mezzo]?.via === 'acqua', z = w._.zona[idx(v.x, v.y)]; let best = null, bp = 1e9, largo = 0.8; const gy = v.era >= 4 && !d.piano ? 2 : 1; for (const e of w.edifici) if (e.v === v.id) largo += 0.018; largo = lim(largo, 1.1, 2.3); // una città piena si allarga
  for (let k = 0; k < (a > 3 ? 300 : 170); k++) {
    const r = r0 + rnd(w) * (4 + k * 0.09) * C.sparso * largo, an = rnd(w) * Math.PI * 2; let x = Math.round(v.x + 1 + Math.cos(an) * r * 1.15 - a / 2), y = Math.round(v.y + 1 + Math.sin(an) * r - b / 2);
    if (C.griglia && !d.piano) { x = v.x + 1 + Math.round((x - v.x - 1) / 3) * 3; y = v.y + 1 + Math.round((y - v.y - 1) / 3) * 3; } // le sabbie: isolati in fila e vicoli dritti
    if (x < 3 || y < 3 || x + a > L - 4 || y + b > L - 4 || inCampo(w, x, y, a, b)) continue; let ok = true, riva = false, alberi = 0;
    for (let Y = y - 1; Y <= y + b && ok; Y++) for (let X = x - 1; X <= x + a && ok; X++) { const i = idx(X, Y), dentroP = X >= x && X < x + a && Y >= y && Y < y + b; if (dentroP && (bl[i] || w._.zona[i] !== z || w._.viaC?.[i] || w.strade?.[i])) ok = false; if (!dentroP && w.terra[i] <= T.ACQUA) { if (Y === y + b && X >= x && X < x + a) ok = false; riva = true; } if (!dentroP && bl[i] && !(w.terra[i] <= T.ACQUA)) ok = false; if (dentroP) { const n = w._.nodoA.get(i); if (n) { if (R.nodi[n.k].albero) alberi++; else if (!R.nodi[n.k].decoro) ok = false; } } }
    if (!ok || (acq && !riva) || (nave && !approdo(w, x + a / 2, y + b, 14))) continue;
    for (const e of w.edifici) if (x - 1 < e.x + e.w && x + a + 1 > e.x && y - gy < e.y + e.h && y + b + gy > e.y) { ok = false; break; } if (!ok) continue;
    let piazza = 0; const mio = d.mondo || d.id === 'braciere'; for (const e of w.edifici) { if (R.edifici[e.k]?.mondo || e.k === 'braciere') { if (x < e.x + e.w + 1 && x + a > e.x - 1 && y < e.y + e.h + 3 && y + b > e.y + e.h - 1) piazza += 60; } if (mio && e.x < x + a + 1 && e.x + e.w > x - 1 && e.y < y + b + 3 && e.y + e.h > y + b - 1) piazza += 30; } // davanti al Braciere e alla banca resta libero
    const p = piazza + r + alberi * 0.7 * (C.sparso > 0.9 ? 0.6 : 1) + rnd(w) * 2.4 + (acq ? 0 : C.riva ? (riva ? -3.5 : 1.5) : riva ? 1 : 0) + (bp < r ? 0 : coperto(w, d.id, x, y, a, b, null, v) * 110); if (p < bp) { bp = p; best = { x, y }; }
  }
  return best;
}
export function finito(w, R, e) {
  e.fatto = true; e.lav = 0; const v = w._.vil.get(e.v), d = R.edifici[e.k]; w._.sporco = true; if (!v) return; aggiornaMod(w, R, v); w._.lav.delete(v.id); w._.cap.set(v.id, capienza(w, R, v)); v.fatti ||= {};
  if (!v.fatti[e.k]) { v.fatti[e.k] = 1; const q = minuscolo(d), f = q.sesso === 'f', T_ = plurale(q.nome) ? [`A ${v.nome} arrivano ${f ? 'le prime' : 'i primi'} ${q.nome}.`] : [`A ${v.nome} si alza ${il(q)}, ${f ? 'la prima' : 'il primo'} del villaggio.`, `Giorni di fatica, poi a ${v.nome} c'è ${un(q)}.`, `${Su(un(q))} ${f ? 'nuova' : 'nuovo'} a ${v.nome}: per un po' tutti passano a guardar${f ? 'la' : 'lo'}.`, `${v.nome} ha ${f ? 'la sua prima' : 'il suo primo'} ${q.nome}.`];
    if (d.meraviglia) racconta(w, 'meraviglia', 3, `${d.racconto || `A ${v.nome} finisce una grande opera: ${q.nome}.`}`.replaceAll('{villaggio}', v.nome), { x: e.x + e.w / 2, y: e.y + e.h / 2 }, 0, { tit: d.nome }), v.umore = Math.min(100, v.umore + 8); else racconta(w, 'costruzione', d.unico || d.grado > 3 ? 2 : 1, T_[Math.floor(rnd(w) * T_.length)], { x: e.x, y: e.y }); }
  for (const k of (d.mezzi || []).slice(1)) w.mezzi.push({ id: w.prossimo++, k, b: e.id, v: v.id, x: e.x + e.w / 2, y: e.y + e.h + 0.5, tx: null, ty: null, att: 60 + Math.floor(rnd(w) * 500) });
  if (diVolo(d) && v.av) schieraVoli(w, R, v); if (d.mezzo) { w.mezzi.push({ id: w.prossimo++, k: d.mezzo, b: e.id, v: v.id, x: e.x + e.w / 2, y: e.y + e.h + 0.5, tx: null, ty: null, att: 60 }); const pr = !(w.visti_mezzi ||= {})[d.mezzo]; w.visti_mezzi[d.mezzo] = 1; const M = R.mezzi[d.mezzo]; racconta(w, 'mezzo', pr ? 3 : 1, pr ? `È ${primoDi(M)} del mondo, e parte da ${v.nome}.` : `A ${v.nome} c'è ${un(M)}, pront${M.sesso === 'f' ? 'a' : 'o'} a partire.`, { x: e.x, y: e.y }); if (M.via === 'aria') assegna(w, R, v); }
}

// ---- una volta al giorno ----
export function giornoVillaggio(w, R, v) {
  const gente = abitanti(w, v), pop = gente.length; if (!pop) return;
  w._.cap.set(v.id, capienza(w, R, v)); aggiornaMod(w, R, v); trovaSiti(w, R, v);
  for (const r of R.elRisorse) { if (!v.m[r.id]) continue; if (r.tipo === 'cibo') v.m[r.id] *= 1 - Math.min(0.5, (r.marcisce || 0) * mod(v, 'spreco')); if (r.tipo === 'bene') v.m[r.id] = Math.max(0, v.m[r.id] - Math.min(pop * r.perTesta, v.m[r.id]) * r.usura); if (v.m[r.id] < 0.05) delete v.m[r.id]; }
  if (v.sa.fuoco && v.m.legno) v.m.legno = Math.max(0, v.m.legno - 0.4 - pop * 0.03);
  const gc = giorniCibo(w, R, v), let_ = letti(w, R, v); if (gc < 0.25) v.segni.fame = (v.segni.fame || 0) + 0.34;
  const m = lim((38 + lim(gc, 0, 3) * 9 + lim(let_ / pop, 0, 1) * 12 - Math.min(18, v.morti * 5) + v.fav * 0.08) * Math.pow(mod(v, 'umore'), 0.35) - Math.min(16, gente.length * 0.14), 0, 100); v.umore += (m - v.umore) * 0.35; v.morti *= 0.6;
  aggiornaEra(w, R, v); pianifica(w, R, v); lavori(w, R, v); rimugina(w, R, v);
  governo(w, R, v, gente, gc); gare(w, R, v); allarga(w, R, v);
  if (stagione(w) === 0) { const c = v.cn || { n: 0, m: 0, g: 0, e: 0 }; (v.anni ||= []).push([anno(w), pop, c.n, c.m, c.g, c.e]); v.cn = { n: 0, m: 0, g: 0, e: 0 }; if (v.anni.length > 260) v.anni = sfoltisci(v.anni); }
  // tradizioni
  for (const t of Object.values(R.tradizioni)) if ((v.segni[t.segno] || 0) >= t.soglia && !v.trad.includes(t.id) && !v.trad.some((o) => R.tradizioni[o]?.gruppo === t.gruppo)) { const nota = w.villaggi.some((o) => o.trad.includes(t.id)); v.trad.push(t.id); aggiornaMod(w, R, v); racconta(w, 'tradizione', nota ? 1 : 3, `A ${v.nome} nasce una tradizione: «${t.nome}». ${t.descrizione}`, centro(v), 0, { tit: t.nome }); }
  // preghiere
  const malati = gente.filter((p) => p.malato > 0).length;
  if (v.prega) { const bisogno = { pioggia: w.siccita > w.t, cibo: gc < 0.8, guarigione: malati > 0, segno: true }[v.prega.k]; if (!bisogno) { v.prega = null; v.fav = lim(v.fav + 6, -100, 100); racconta(w, 'fede', 1, `A ${v.nome} sono convinti che il cielo abbia ascoltato.`, centro(v)); } else if (v.prega.fine < w.t) { v.prega = null; v.fav = lim(v.fav - 7, -100, 100); v.segni.preghiera_ignorata = (v.segni.preghiera_ignorata || 0) + 1; } }
  else if (prob(w, 0.3 * mod(v, 'fede'))) { const k = malati >= Math.max(2, pop * 0.18) ? 'guarigione' : w.siccita > w.t ? 'pioggia' : gc < 0.5 ? 'cibo' : prob(w, 0.05) && pop > 5 ? 'segno' : null; if (k) { v.prega = { k, t: w.t, fine: w.t + 2 * STAGIONE }; const n = v.nome; racconta(w, 'preghiera', k === 'segno' ? 1 : 2, uno(w, { guarigione: [`${n} chiede al cielo di fermare la malattia.`, `A ${n} si brucia erba dolce davanti ai malati. Il fumo sale lento.`, `${n} prega a bassa voce, per non svegliare chi sta male.`, `A ${n} ognuno lascia un sasso sulla soglia di chi scotta.`], pioggia: [`${n} chiede al cielo la pioggia.`, `A ${n} si balla nella polvere finché il cielo non risponde.`, `A ${n} si versa l'ultima acqua per terra, come un dono.`, `${n} guarda le nuvole che non arrivano e canta più forte.`], cibo: [`${n} chiede al cielo qualcosa da mangiare.`, `A ${n} si lascia una ciotola vuota ai piedi del totem.`], segno: [`${n} chiede al cielo un segno.`, `A ${n} qualcuno giura di aver visto una forma nelle nuvole.`] }[k]), centro(v)); } }
  // un popolo ridotto a pochi non riesce a tenere vivo tutto quello che sa
  if (pop < 13 && v.era >= 1 && w.t - v.nato > ANNO * 12 && prob(w, 0.018)) { const p = dimentica(w, R, v, 0.3); if (p.length) racconta(w, 'oblio', p.length > 1 ? 3 : 2, `A ${v.nome} sono rimasti in pochi, e nessuno ricorda più come si fa: ${p.slice(0, 3).map((s) => s.nome.toLowerCase()).join(', ')}.`, centro(v)); }
  // leggende
  if (v.sa.racconti && prob(w, 0.06)) leggenda(w, v, gente);
  rapporti(w, R, v, gente, gc);
  const vivi = w.villaggi.filter((o) => abitanti(w, o).length).length; if ((!w.cal || vivi < tettoVillaggi(w)) && pop >= (vivi < 4 ? 17 : L >= 576 ? Math.max(Math.min(v.limite, 40), metaPop(v) * 1.05) : Math.min(v.limite, 64)) && vivi < VIL_MAX && (w.gente.length < POP_MAX * 0.92 || pop > 40 || vivi < 4) && prob(w, vivi < 4 ? 0.12 : 0.2)) scissione(w, R, v, gente);
  if (pop <= 2 && w.villaggi.some((o) => o !== v && abitanti(w, o).length > 3) && w.t - v.nato > ANNO * 3) { const o = w.villaggi.filter((q) => q !== v && abitanti(w, q).length > 3).sort((a, b) => dist(a.x, a.y, v.x, v.y) - dist(b.x, b.y, v.x, v.y))[0]; for (const p of gente) { p.v = o.id; p.casa = 0; p.f = null; p.via = null; p.att = 0; } racconta(w, 'abbandono', 3, `Gli ultimi di ${v.nome} spengono il fuoco e si incamminano verso ${o.nome}.`, centro(v)); w._.sporcoGente = true; }
}
// la storia lunga si riassume: gli anni più vecchi si sommano a due a due
function sfoltisci(l) { const taglio = l.length - 80, out = []; for (let i = 0; i < taglio; i += 2) { const a = l[i], b = i + 1 < taglio ? l[i + 1] : null; out.push(b ? [b[0], b[1], a[2] + b[2], a[3] + b[3], a[4] + b[4], a[5] + b[5]] : a); } return out.concat(l.slice(taglio)); }
// ---- chi comanda ----
export function formaDi(v, pop) { return (v.vittorie || 0) >= 2 && v.sa.ferro && pop >= 34 ? 6 : v.sa.stampa && pop >= 26 ? 5 : v.sa.templi && v.sa.ferro && pop >= 24 ? 4 : v.sa.leggi ? 3 : pop >= 13 && (v.sa.lancia || v.sa.guardia) ? 2 : pop >= 6 ? 1 : 0; }
export const ascolto = (w, p) => p.fama * 1.2 + p.soc * 6 + p.cor * 6 + Math.min(eta(w, p), 55) * 0.08;
export const titolo = (v, p) => GOVERNI[v.gov || 0].capo[p.s === 'f' ? 1 : 0];
function governo(w, R, v, gente, gc) {
  const pop = gente.length, g = formaDi(v, pop), adulti = gente.filter((p) => eta(w, p) > 17 && !p.morto); let c = w._.id.get(v.capo); if (c && (c.v !== v.id || c.morto)) c = null;
  if (govFermo(w, v)) { /* scelto da qualcuno, o nato da una crisi: non cambia da solo */ } else if (g > (v.gov || 0)) { v.gov = g; v.govT = w.t; const pg = !(w.primiGov ||= {})[g]; w.primiGov[g] = 1; if (g > 1) racconta(w, 'governo', pg ? 3 : g === 6 ? 2 : 1, { 2: uno(w, [`A ${v.nome} le decisioni non si prendono più in cerchio: ora c'è chi ordina e chi obbedisce.`, `A ${v.nome} c'è un capo, adesso. Siede più vicino al fuoco degli altri.`, `A ${v.nome} si smette di discutere: una persona sola decide per tutti.`]), 3: `A ${v.nome} nasce un consiglio. Si parla uno alla volta, e si vota con i sassi.`, 4: `A ${v.nome} qualcuno si mette in testa una corona, e gli altri abbassano gli occhi.`, 5: `A ${v.nome} la corona finisce in una teca. Da oggi si sceglie contando le mani.`, 6: `${v.nome} ha vinto troppe guerre per tornare a chiedere il permesso. Ora è un impero, e chi comanda non si guarda negli occhi.` }[g], centro(v)); } else if (g < (v.gov || 0) - 1) v.gov = g;
  if (v.gov === 6 && !(v.govF > w.t) && (pop < 24 || prob(w, v.umore < 50 ? 0.02 : 0.004))) { v.vittorie = 0; v.gov = formaDi(v, pop); racconta(w, 'governo', 3, `L'impero di ${v.nome} si spezza. In una notte le strade cambiano padrone.`, centro(v)); if (pop > 20) scissione(w, R, v, gente, true); return; }
  if (!v.gov) return;
  if (!c) { // successione
    const eredi = v.gov === 4 || v.gov === 6 ? adulti.filter((p) => v.stirpe && (p.ma === v.stirpe || p.pd === v.stirpe)) : [], l = (eredi.length ? eredi : adulti).map((p) => [p, ascolto(w, p) + rnd(w) * 5]).sort((a, b) => b[1] - a[1]); if (!l.length) return; const n = l[0][0], r = l[1]?.[0];
    if (r && v.gov >= 2 && l[0][1] - l[1][1] < 1.6 && prob(w, 0.55)) return duello(w, R, v, n, r, 'successione');
    return incorona(w, v, n, eredi.length ? 'eredita il comando di' : null);
  }
  c.fama += 0.02; const scontento = lim((58 - v.umore) / 40, 0, 1.2) + (gc < 0.5 ? 0.35 : 0); if (pop < 9 || !prob(w, 0.008 + scontento * 0.12 * (1.25 - GOVERNI[v.gov].rig))) return;
  const r = adulti.filter((p) => p !== c && p.id !== c.pa && p.cor + p.soc * 0.4 > 0.85 && eta(w, p) < 58).sort((a, b) => b.cor * 5 + b.fama - (a.cor * 5 + a.fama))[0]; if (!r) return;
  if (v.gov >= 3 && scontento > 0.45 && pop > 16) return rivolta(w, R, v, c, r, adulti); if (v.gov === 5) return incorona(w, v, r, 'vince la conta delle mani e guida'); duello(w, R, v, r, c, 'sfida');
}
export function incorona(w, v, p, frase) { v.capo = p.id; v.stirpe = p.id; p.fama += 2; p.bio.push({ t: w.t, s: `${titolo(v, p)} di ${v.nome}` }); racconta(w, 'guida', v.gov === 4 || v.gov === 6 ? 2 : 1, `${p.nome} ${frase || (v.gov > 2 ? 'prende il comando di' : 'comincia a essere la voce più ascoltata di')} ${v.nome}: ${carattere(p)}.`, p, p.id, { nome: p.nome }); }
function duello(w, R, v, a, b, perche) {
  const f = (p) => (0.5 + p.cor) * (0.5 + p.hp / 200) * (1 + Math.min(1, (p.ab.combatti || 0) / 30)) * (0.6 + rnd(w)), [vince, perde] = f(a) >= f(b) ? [a, b] : [b, a], morte = prob(w, 0.22 + GOVERNI[v.gov].rig * 0.4);
  for (const p of [a, b]) { p.f = { k: 'gioca' }; p.via = null; p.dentro = 0; p.st = 'combatte'; p.att = 90; p.ab.combatti = (p.ab.combatti || 0) + 2; emo(w, p, 'u_fiamma', 90); } a.x = v.x + 0.4; b.x = v.x + 1.7; a.y = b.y = v.y + 2.5; a.dir = 1; b.dir = -1; sangue(w, perde.x, perde.y, 3);
  racconta(w, 'sfida', 3, perche === 'successione' ? `Due nomi per un solo posto: ${a.nome} e ${b.nome} si affrontano davanti a tutta ${v.nome}. ${morte ? `${perde.nome} non si rialza.` : `${perde.nome} abbassa la testa.`}` : `${a.nome} si alza e dice che ${v.nome} merita di meglio di ${b.nome}. ${vince === a ? 'Il cerchio si apre, e ora comanda un altro nome.' : 'Il cerchio si stringe, e tutto resta com\'era.'}${morte ? ` ${perde.nome} muore nella polvere.` : ''}`, centro(v), vince.id, { nome: vince.nome });
  if (v.capo !== vince.id) incorona(w, v, vince, 'conquista il comando di'); else vince.fama += 2; if (morte) muore(w, R, perde, 'sfida'); else { perde.hp = Math.min(perde.hp, 35); perde.leg[vince.id] = -80; if (prob(w, 0.4)) esilio(w, v, perde); }
}
function esilio(w, v, p) { const o = w.villaggi.filter((q) => q !== v && abitanti(w, q).length > 2)[0]; if (!o) return; p.v = o.id; p.casa = 0; p.f = { k: 'migra' }; p.via = null; p.att = 100; w._.sporcoGente = true; p.bio.push({ t: w.t, s: `in esilio da ${v.nome}` }); if (v.rel[o.id] !== undefined) v.rel[o.id] = o.rel[v.id] = lim(v.rel[o.id] - 12, -100, 100); racconta(w, 'sfida', 1, `${p.nome} lascia ${v.nome} senza voltarsi. A ${o.nome} qualcuno apre la porta.`, centro(v), p.id); }
function rivolta(w, R, v, c, r, adulti) {
  const con = [r], contro = [c]; for (const p of adulti) if (p !== c && p !== r && eta(w, p) < 60) ((p.leg[r.id] || 0) + p.cor * 40 - (100 - v.umore) * -0.2 > (p.leg[c.id] || 0) + 22 ? con : contro).push(p); let morti = 0; const forza = (g) => g.reduce((s, p) => s + 0.4 + p.cor, 0) * (0.6 + rnd(w) * 0.8), vince = forza(con) > forza(contro) * (0.8 + GOVERNI[v.gov].rig * 0.3);
  for (const p of [...con, ...contro].slice(0, 26)) { p.via = null; p.dentro = 0; p.f = { k: 'gioca' }; p.st = 'combatte'; p.att = ri(w, 60, 130); p.x = lim(v.x + 1 + rf(w, -3, 3), 1, L - 2); p.y = lim(v.y + 2.5 + rf(w, -0.4, 2.2), 1, L - 2); if (w._.bl[idx(p.x | 0, p.y | 0)]) { p.x = v.x + 1; p.y = v.y + 2.5; } const perde = con.includes(p) !== vince; if (prob(w, perde ? 0.2 : 0.07) && p !== r && p !== c) { morti++; muore(w, R, p, 'rivolta'); } else if (prob(w, 0.4)) { p.hp = Math.min(p.hp, 45); sangue(w, p.x, p.y, 2); } }
  v.segni.rivolta = (v.segni.rivolta || 0) + 1; v.umore = 55; racconta(w, 'sfida', 3, `Rivolta a ${v.nome}: chi sta con ${r.nome} assale la piazza. ${vince ? `${c.nome} cade.` : `${c.nome} resiste.`}${morti ? ` ${morti === 1 ? 'Un corpo resta' : morti + ' corpi restano'} a terra.` : ''}`, centro(v), r.id, { nome: r.nome });
  if (vince) { if (prob(w, 0.6)) muore(w, R, c, 'rivolta'); else esilio(w, v, c); incorona(w, v, r, 'prende con la forza'); } else if (prob(w, 0.7)) muore(w, R, r, 'rivolta'); else esilio(w, v, r);
}
export function carattere(p) { const c = [[p.cur, 'mente curiosa', 'poca voglia di novità'], [p.cor, 'cuore temerario', 'passo prudente'], [p.lab, 'mani instancabili', 'sonno facile'], [p.soc, 'parola pronta', 'silenzi lunghi']].sort((a, b) => Math.abs(b[0] - 0.5) - Math.abs(a[0] - 0.5)); return c.slice(0, 2).map((q) => (q[0] > 0.5 ? q[1] : q[2])).join(' e '); }

function leggenda(w, v, gente) {
  const tipi = { scoperta: 'scoperta', bestia: 'bestia', cometa: 'cielo', potere: 'cielo', inizio: 'inizio' }; const f = w.cronaca.filter((e) => tipi[e.k] && w.t - e.t > 14 * ANNO && !v.leggende.some((l) => l.n === e.n)); if (!f.length) return;
  const e = uno(w, f), m = uno(w, mito(tipi[e.k])), chi = e.nome || 'qualcuno', s = m.replaceAll('{chi}', chi); if (v.leggende.some((l) => l.s === s)) return;
  v.leggende.push({ n: e.n, t: w.t, da: e.t, s, tit: e.tit || (e.k === 'inizio' ? 'I primi due' : e.k === 'bestia' ? 'La bestia' : 'La notte del cielo') }); if (v.leggende.length > 14) v.leggende.shift(); const n = gente.filter((p) => eta(w, p) > 45)[0]; if (n) racconta(w, 'leggenda', 1, `${n.nome} racconta una storia antica attorno al fuoco. ${s}`, n, n.id);
}
function rapporti(w, R, v, gente, gc) {
  for (const o of w.villaggi) {
    if (o === v || v.rel[o.id] === undefined || !abitanti(w, o).length) continue; const prima = v.rel[o.id], d = dist(v.x, v.y, o.x, o.y), c = w._.id.get(v.capo);
    if (o.id < v.id) continue; const co = w._.id.get(o.capo), intesa = -85 + destino(w, `rel:${v.id}:${o.id}:${Math.floor(w.t / ANNO / 45)}`) * 135 + (c && co ? (c.soc + co.soc - 1) * 26 - (c.cor + co.cor - 1) * 26 : 0) - (d < 36 ? 18 : 0) + (v.sa.baratto && o.sa.baratto ? 10 : 0) + (v.sog === o.id || o.sog === v.id ? 55 : 0) - (gc < 0.6 ? 20 : 0);
    let r = prima + (intesa - prima) * 0.03 + rf(w, -1.6, 1.6); r = lim(r, -100, 100); v.rel[o.id] = o.rel[v.id] = r;
    if (prima < 45 && r >= 45 && !(v.pace?.[o.id] > w.t)) (v.pace ||= {})[o.id] = w.t + 40 * ANNO, racconta(w, 'alleanza', 3, `${v.nome} e ${o.nome} si promettono aiuto. Le due piazze festeggiano la stessa sera.`, centro(v));
    guerra(w, R, v, o, r, gc);
  }
}
const chiave = (a, b) => (a.id < b.id ? a.id + ':' + b.id : b.id + ':' + a.id);
export const inGuerra = (w, v) => Object.entries(w.guerre || {}).filter(([k, g]) => !g.fine && k.split(':').includes(String(v.id)));
export function dichiara(w, R, v, o) { w.guerre ||= {}; if (statoDi(w, v.id) && statoDi(w, v.id) === statoDi(w, o.id)) lasciaStato(w, o); const k = chiave(v, o); v.rel[o.id] = o.rel[v.id] = Math.min(v.rel[o.id] ?? 0, -60); for (const q of [v, o]) q.nGue = (q.nGue || 0) + 1; const nome = uno(w, ['delle lance', 'dei due fuochi', 'del grano', 'dei cavalli', 'della riva', 'degli zoppi', 'delle tre notti', 'del ponte', 'dei fratelli', 'della sete']); w.guerre[k] = { da: w.t, a: v.id, b: o.id, nome, ma: 0, mb: 0, na: abitanti(w, v).length, nb: abitanti(w, o).length, fino: w.t + rf(w, 3, 9) * ANNO }; racconta(w, 'guerra', 3, uno(w, [`Tra ${v.nome} e ${o.nome} non ci si parla più: si affilano ${v.era >= 4 ? 'le armi' : 'le lance'}. Comincia la guerra ${nome}.`, `Un insulto di troppo, un confine spostato di notte: ${v.nome} e ${o.nome} prendono le armi. È la guerra ${nome}.`, `${v.nome} non sopporta più ${o.nome}. Comincia la guerra ${nome}.`]), centro(v), 0, { tit: 'La guerra ' + nome }); }
function guerra(w, R, v, o, r, gc) {
  w.guerre ||= {}; const k = chiave(v, o), g = w.guerre[k];
  if (!g || g.fine) { if (svolta(w)?.pace || r > -33 || (statoDi(w, v.id) && statoDi(w, v.id) === statoDi(w, o.id)) || (g && w.t - g.fine < 15 * ANNO) || w.t - (v.presa ?? -1e9) < ANNO * 18 || w.t - (o.presa ?? -1e9) < ANNO * 18 || (v.stanca || 0) + (o.stanca || 0) > 14 || Object.values(w.guerre).filter((g) => !g.fine).length >= 1 + w.villaggi.length / 11 || !prob(w, 0.1 * (0.15 + Math.max(indole(w, v), indole(w, o)) / 55)) || abitanti(w, v).length < 6 || abitanti(w, o).length < 6 || w.citAl) return; dichiara(w, R, v, o); return; }
  const V = w._.vil.get(g.a), O = w._.vil.get(g.b), pa = abitanti(w, V).length, pb = abitanti(w, O).length;
  if (w.battaglie?.some((b) => b.a === v.id || b.a === o.id)) return; // si decide sul campo
  if (w.t > g.fino || g.ma > g.na * 0.5 || g.mb > g.nb * 0.5 || pa < 5 || pb < 5) {
    const vin = g.vin || {}, vince = pa < 5 ? O : pb < 5 ? V : (vin[V.id] || 0) !== (vin[O.id] || 0) ? ((vin[V.id] || 0) > (vin[O.id] || 0) ? V : O) : g.ma / g.na <= g.mb / g.nb ? V : O, perde = vince === V ? O : V, tot = g.ma + g.mb;
    if ((tot || g.nb_) && abitanti(w, vince).length >= 8) return insedia(w, R, g, vince, perde); g.fine = w.t; v.rel[o.id] = o.rel[v.id] = -12; racconta(w, 'guerra', 3, tot ? `Finisce la guerra ${g.nome}. Né ${V.nome} né ${O.nome} hanno più la forza di alzare una lancia.` : `La guerra ${g.nome} finisce senza un colpo. Nessuno ricorda perché fosse cominciata.`, centro(vince)); return;
  }
  // una guerra lunga ha le sue pause: tregue, inverni passati a leccarsi le ferite, poi si ricomincia
  if (g.tregua > w.t) return; if (g.tregua && !g.ripresa) { g.ripresa = 1; racconta(w, 'guerra', 2, uno(w, [`Finisce la tregua: tra ${V.nome} e ${O.nome} si torna a combattere.`, `La guerra ${g.nome} riprende. Nessuno aveva davvero deposto le armi.`]), centro(V)); }
  const inverno = stagione(w) === 3 ? 0.35 : 1;
  // chi ha vinto l'ultima volta torna più volentieri all'attacco
  { const [A, B] = prob(w, V.conq > w.t ? 0.9 : O.conq > w.t ? 0.1 : g.ultv === V.id ? 0.7 : g.ultv === O.id ? 0.3 : 0.5) ? [V, O] : [O, V]; if (prob(w, 0.55 * (inverno < 1 ? 0.5 : 1)) && schiera(w, R, g, A, B)) return; if (w._.zona[idx(A.x, A.y)] === w._.zona[idx(B.x, B.y)] && prob(w, 0.7)) return; }
  for (const [A, B] of [[V, O], [O, V]]) { const c = w._.id.get(A.capo); if (!prob(w, 0.13 * inverno * (gc < 1 ? 1.5 : 1) * (c ? 0.5 + c.cor : 1))) continue; const n = abitanti(w, A), solo = armato(w, A), sq = n.filter((p) => { if (solo && !solo.has(p)) return false; const e = eta(w, p); return p.id !== w.giu && e > 16 && e < 50 && p.hp > 60 && !p.malato && !p.morto; }).sort((x, y) => y.cor - x.cor).slice(0, ri(w, 3, 4 + Math.min(12, n.length * 0.2 | 0))); if (sq.length < 3) continue; const raid = w.prossimo++, cam = campo(w, R, g, A, B); for (const p of sq) { p.f = { k: 'razzia', o: B.id, raid, s: 0, ...(cam ? { cx: cam.x, cy: cam.y } : {}) }; p.via = null; p.car = null; p.dentro = 0; p.att = 1; } racconta(w, 'guerra', 1, `${A.sa.cavalcare ? `${sq.length} cavalieri lasciano` : `${sq.length} armati lasciano`} ${A.nome} prima dell'alba, verso ${B.nome}.`, centro(A)); if (prob(w, 0.22) && w.t - g.da > ANNO) { g.tregua = w.t + ri(w, 1, 4) * STAGIONE; g.ripresa = 0; racconta(w, 'guerra', 2, uno(w, [`${V.nome} e ${O.nome} si concedono una tregua per seppellire i morti.`, `Tregua tra ${V.nome} e ${O.nome}: per un po' i campi contano più delle lance.`]), centro(B)); break; } }
}
// Chi vince si insedia: una parte dei vincitori va a vivere nel villaggio preso, che cambia bandiera, capo e modo di costruire. Dei vinti qualcuno resta, qualcuno scappa.
export function insedia(w, R, g, A, B) {
  g.fine = w.t; g.vince = A.id; A.vittorie = (A.vittorie || 0) + 1; cambiaRamo(w, B, A.ra); if (A.mag) B.mag = 1; for (const [k, h] of Object.entries(w.guerre)) if (h !== g && !h.fine && k.split(':').includes(String(B.id))) h.fine = w.t;
  const vinti = [...abitanti(w, B)], rif = w.villaggi.filter((o) => o !== A && o !== B && abitanti(w, o).length > 3 && (B.rel[o.id] ?? -99) > -20).sort((a, b) => dist(a.x, a.y, B.x, B.y) - dist(b.x, b.y, B.x, B.y))[0]; let via = 0;
  for (const p of vinti) { p.leg = {}; if (!prob(w, 0.42)) { p.bio.push({ t: w.t, s: `resta a ${B.nome} sotto le bandiere di ${A.nome}` }); continue; } const o = rif || A; p.v = o.id; p.casa = 0; p.f = { k: 'migra' }; p.via = null; p.dentro = 0; p.att = ri(w, 1, 60); via++; p.bio.push({ t: w.t, s: `lascia ${B.nome} dopo la sconfitta` }); }
  const gente = abitanti(w, A).filter((p) => p.id !== A.capo && !p.nave && !p.morto), max = Math.min(16, Math.max(5, Math.round(gente.length * 0.32))), gr = new Set(), agg = (p) => { if (!p || p.v !== A.id || p.id === A.capo || gr.has(p) || p.nave) return; gr.add(p); agg(w._.id.get(p.pa)); for (const f of gente) if ((f.ma === p.id || f.pd === p.id) && eta(w, f) < 15) gr.add(f); };
  for (const p of [...gente].sort((a, b) => b.cor - a.cor)) { if (gr.size >= max) break; const e = eta(w, p); if (e > 16 && e < 46) agg(p); } let capo = null; for (const p of gr) { p.v = B.id; p.casa = 0; p.f = { k: 'migra' }; p.via = null; p.car = null; p.dentro = 0; p.att = ri(w, 1, 60); p.bio.push({ t: w.t, s: `si stabilisce a ${B.nome}` }); if (!capo || p.cor + p.soc > capo.cor + capo.soc) capo = eta(w, p) > 17 ? p : capo; }
  for (const q in A.sa) if (!B.sa[q]) B.sa[q] = { t: w.t, chi: A.sa[q].chi, prove: 0, da: A.nome }; for (const q of Object.keys(B.sa)) if (!A.sa[q] && prob(w, 0.4) && puoScoprire(w, R, A, R.scoperte[q])) scopri(w, R, A, q, null, { da: B.nome });
  const S = annetti(w, A, B), al = braciereDi(w, B); B.colore = A.colore; sacco(w, A, B); B.stile = A.stile ?? A.id; B.sog = A.id; B.presa = w.t; A.stanca = (A.stanca || 0) + (A.conq > w.t ? 3 : 16); B.stanca = 20; B.trad = [...A.trad]; B.umore = 46; B.idea = null; B.piano = null; if (capo) { B.capo = capo.id; B.stirpe = capo.id; } A.rel[B.id] = B.rel[A.id] = 72; A.umore = Math.min(100, A.umore + 10); aggiornaMod(w, R, B); aggiornaEra(w, R, B); w._.sporcoGente = true; w._.lav.delete(B.id); w._.lav.delete(A.id);
  racconta(w, 'guerra', 3, uno(w, [`${A.nome} si insedia a ${B.nome}. ${gr.size} persone aprono porte che non sono le loro${via ? `, in ${via} partono senza voltarsi` : ''}. La guerra ${g.nome} è finita.`, `Sopra ${B.nome} sventola un altro colore: ora ci abita la gente di ${A.nome}. Così finisce la guerra ${g.nome}.`, ...(al ? [`${capo ? capo.nome : A.nome} si siede nel Braciere di ${B.nome} e cambia la bandiera sul tetto. Da oggi la città è di ${S.nome}.`, `Si spalanca la porta del Braciere di ${B.nome}. Dentro c'è ${capo ? capo.nome : 'gente'} di ${A.nome}, e la guerra ${g.nome} è finita.`] : []), `La guerra ${g.nome} finisce qui: ${B.nome} è di ${A.nome}. Chi resta impara un'altra canzone.`]), centro(B), capo?.id || 0, { tit: `${B.nome} è caduta` });
}
// dopo il primo anno di guerra chi assale mette le tende poco lontano dal nemico
function campo(w, R, g, A, B) { if (w.t - g.da < ANNO * 0.8 || !A.sa.guardia) return null; w.assedi ||= []; let c = w.assedi.find((q) => q.v === A.id && q.o === B.id && q.fine > w.t); if (c) { c.fine = w.t + GIORNO * 4; return c; }
  const an = Math.atan2(A.y - B.y, A.x - B.x); for (let k = 0; k < 30; k++) { const a = an + rf(w, -0.5, 0.5) * (1 + k / 8), r = rf(w, 11, 18), x = Math.round(B.x + 1 + Math.cos(a) * r), y = Math.round(B.y + 1 + Math.sin(a) * r); if (x < 4 || y < 4 || x > L - 6 || y > L - 6) continue; let ok = true; for (let b = 0; b <= 2 && ok; b++) for (let q = -2; q <= 2; q++) if (w._.bl[idx(x + q, y + b)]) { ok = false; break; } if (!ok || w._.zona[idx(x, y)] !== w._.zona[idx(A.x, A.y)] || (k < 22 && w.edifici.some((e) => Math.abs(e.x - x) < 7 && Math.abs(e.y - y) < 5))) continue; c = { x, y, v: A.id, o: B.id, t: w.t, fine: w.t + GIORNO * 4, e: A.era }; w.assedi.push(c); racconta(w, 'guerra', 2, uno(w, [`Tende e fuochi a due passi da ${B.nome}: ${A.nome} non ha fretta di tornare a casa.`, `${A.nome} pianta il campo davanti a ${B.nome}. Di notte si sentono cantare.`]), c); return c; } return null; }
export function cercaTerra(w, R, da, minD, maxD, isola) { // isola: solo lì dentro
  const z = da && !(da.sa.canoa || da.sa.vela) ? w._.zona[idx(da.x, da.y)] : null; let best = null, bp = -1e9;
  for (let k = 0; k < 260; k++) {
    const x = isola ? lim(Math.round(isola.x + rf(w, -isola.r, isola.r) * 0.7), 8, L - 10) : ri(w, 10, L - 12), y = isola ? lim(Math.round(isola.y + rf(w, -isola.r, isola.r) * 0.7), 8, L - 10) : ri(w, 10, L - 12), i = idx(x, y); if (w._.bl[i] || (z !== null && w._.zona[i] !== z)) continue; let near = 1e9; for (const o of w.villaggi) near = Math.min(near, dist(x, y, o.x, o.y)); if (near < minD || (da && dist(x, y, da.x, da.y) > maxD)) continue;
    let p = rnd(w) * 14 - Math.abs(w.temp[i] + w.clima - 12) * 1.4, al = 0, ci = 0, lib = 0; for (const n of w.nodi) { if (Math.abs(n.x - x) > 11 || Math.abs(n.y - y) > 11) continue; const f = R.nodi[n.k]; if (f.albero) al++; else if (f.da && !f.decoro) ci++; }
    for (let b = -4; b <= 5; b++) for (let a = -4; a <= 5; a++) if (!w._.bl[idx(x + a, y + b)]) lib++; if (lib < (isola ? 62 : 78)) continue; p += Math.min(al, 30) * 0.4 + Math.min(ci, 24) * 1.1; if (p > bp) { bp = p; best = { x, y }; }
  }
  return best;
}
export function scissione(w, R, v, gente, rottura, dove, isola) {
  const s = dove || cercaTerra(w, R, v, 27, 78); if (!s) { v.limite += 10; return; } const guida = gente.filter((p) => { const e = eta(w, p); return e > 18 && e < 42 && p.id !== v.capo && p.id !== w.giu; }).sort((a, b) => b.cor + b.cur - a.cor - a.cur)[0]; if (!guida) return;
  const gruppo = new Set(), agg = (p) => { if (!p || p.v !== v.id || gruppo.has(p) || p.id === v.capo || p.id === w.giu) return; gruppo.add(p); if (p.pa) agg(w._.id.get(p.pa)); for (const f of gente) if ((f.ma === p.id || f.pd === p.id) && eta(w, f) < 15) gruppo.add(f); }; agg(guida);
  for (const p of [...gente].sort((a, b) => b.cor - a.cor)) { if (gruppo.size >= Math.max(8, gente.length * 0.34)) break; const e = eta(w, p); if (e > 15 && e < 45) agg(p); } if (gruppo.size < 6) return;
  const n = nuovoVillaggio(w, R, s.x, s.y); n.sa = structuredClone(v.sa); n.visti = { ...v.visti }; n.era = v.era; n.eraT = v.eraT; n.stile = undefined; if (v.mag) n.mag = 1; if (v.ra !== undefined && prob(w, 0.72)) { n.ra = v.ra; n.ra0 = ''; n.raT = -1e9; } n.rel[v.id] = v.rel[n.id] = rottura ? -34 : 25; dimentica(w, R, n, 0.42); n.capo = guida.id; v.limite = gente.length + ri(w, 4, 16); if (v.trad.length && prob(w, 0.6)) n.trad.push(v.trad[0]);
  for (const r in v.m) { const q = v.m[r] * 0.3; v.m[r] -= q; n.m[r] = q; }
  for (const p of gruppo) { p.v = n.id; p.casa = 0; p.f = { k: 'migra', s: 0 }; p.via = null; p.att = 1; p.car = null; } guida.bio.push({ t: w.t, s: `fonda ${n.nome}` }); guida.fama += 5; w._.sporcoGente = true; w._.sporco = true;
  if (!rottura) { const st = statoDi(w, v.id); if (st && st.m.length < 8) { st.m.push(n.id); n.col0 = n.colore; n.colore = st.colore; } }
  racconta(w, 'fondazione', 3, isola ? `${guida.nome} carica ${gruppo.size} persone e qualche gallina sulle barche di ${v.nome}. Sull'isola di ${isola.nome} accendono il primo fuoco: ${n.nome}.` : rottura ? `${guida.nome} strappa ${gruppo.size} persone a ${v.nome}, che non perdona. Il nuovo popolo si chiama ${n.nome}.` : uno(w, [`${guida.nome} raccoglie chi vuole partire e lascia ${v.nome}. In ${gruppo.size} accendono un fuoco lontano: lo chiamano ${n.nome}.`, `${guida.nome} se ne va da ${v.nome} con ${gruppo.size - 1} compagni. Dove si fermano nasce ${n.nome}.`, `A ${v.nome} si sta stretti. ${guida.nome} guarda oltre le colline, poi parte: in ${gruppo.size} fondano ${n.nome}.`]), s, guida.id);
}
