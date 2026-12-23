// Temperatura, pioggia, neve, siccità, fuochi, tornado.
import { L, GIORNO, ANNO, T, rnd, rf, ri, prob, uno, lim, idx, dentro, dist, stagione, ora, luce } from './base.js';
import { racconta } from './cronaca.js';

export const scartoStagione = (w) => 8.5 * Math.sin(2 * Math.PI * ((w.t % ANNO) / ANNO - 0.125));
export function tempLocale(w, x, y) { const h = luce(w); return w.temp[idx(lim(x | 0, 0, L - 1), lim(y | 0, 0, L - 1))] + w.clima + scartoStagione(w) + (h < 6 || h > 20 ? -3 : 1.5) + (w.gelo > w.t ? w.geloGradi : 0); }
export function pioggiaIn(w, x, y) { let m = 0; for (const f of w.fronti) { const d = dist(x, y, f.x, f.y) / f.r; if (d < 1) m = Math.max(m, lim((1 - d) * 2.4, 0, 1) * f.f); } return m; }

export function tickCielo(w, R) {
  for (const f of w.fronti) { f.x += f.vx; f.y += f.vy; const v = f.fine - w.t; f.f = lim(Math.min((w.t - f.da) / 60, v / 60), 0, 1); }
  if (w.t % 40 === 0) {
    w.fronti = w.fronti.filter((f) => f.fine > w.t);
    const s = stagione(w), p = w.siccita > w.t ? 0 : [0.075, 0.04, 0.085, 0.065][s];
    if (w.fronti.length < 3 && prob(w, p)) nuovoFronte(w, rf(w, 0, L), rf(w, 0, L), rf(w, 18, 38), prob(w, s === 1 ? 0.5 : 0.22) ? 'temporale' : 'pioggia', rf(w, 180, 420));
    for (const f of w.fronti) if (f.k === 'temporale') for (let k = f.forte ? 3 : 1; k > 0; k--) if (prob(w, f.forte ? 0.6 : 0.22)) fulmine(w, R, f.x + rf(w, -f.r, f.r) * 0.7, f.y + rf(w, -f.r, f.r) * 0.7);
  }
  if (w.lampi.length && w.lampi[0].t < w.t - 40) w.lampi = w.lampi.filter((l) => l.t > w.t - 40);
  if (w.t % 12 === 0 && w.fuochi.length) brucia(w, R);
  if (w.scosse?.length) scosse(w, R); if (w.piene?.length && w.t % 12 === 0) piene(w, R);
  for (const t of w.tornado) { t.a += rf(w, -0.12, 0.12); t.x += Math.cos(t.a) * 0.13; t.y += Math.sin(t.a) * 0.13; if (t.x < 2 || t.y < 2 || t.x > L - 3 || t.y > L - 3) t.a += Math.PI / 2; if (w.t % 6 === 0) devasta(w, R, t); }
  if (w.tornado.length) w.tornado = w.tornado.filter((t) => t.fine > w.t);
}
export function nuovoFronte(w, x, y, r, k, durata) { const a = w.vento; const f = { x, y, r, k, vx: Math.cos(a) * 0.022, vy: Math.sin(a) * 0.022, da: w.t, fine: w.t + Math.round(durata), f: 0 }; w.fronti.push(f); return f; }

export function incendia(w, x, y, a) { if (w.fuochi.length > 260 || !dentro(x, y)) return; const t = w.terra[idx(x, y)]; if (t <= T.ACQUA || t === T.NEVE || t === T.VETTA) return; if (w.fuochi.some((f) => f.x === x && f.y === y)) return; const n = w._.nodoA?.get(idx(x, y)), albero = !!(n && !n.cep && w._.R?.nodi[n.k]?.albero); w.fuochi.push({ x, y, n: albero ? 34 : 12 + (t === T.BOSCO ? 6 : 0), m: albero ? 34 : 18, a: albero ? 1 : 0 }); }
// quanto prende fuoco ogni terreno: il secco e il bosco bruciano, la sabbia e la neve no
const ARDE = { [T.ERBA]: 0.022, [T.BOSCO]: 0.034, [T.SECCA]: 0.05, [T.TUNDRA]: 0.008, [T.DESERTO]: 0.004, [T.SABBIA]: 0, [T.MONTE]: 0.004 };
function brucia(w, R) {
  const N = w._.nodoA, nuovi = [], st = stagione(w), secco = (w.siccita > w.t ? 2.1 : 1) * [0.7, 1.45, 1, 0.3][st], vx = Math.cos(w.vento || 0), vy = Math.sin(w.vento || 0); w._.R = R;
  const ce = (w.cenere ||= []), griglia = new Map();
  for (const f of w.fuochi) {
    const pi = pioggiaIn(w, f.x, f.y), i = idx(f.x, f.y), n = N.get(i), albero = n && R.nodi[n.k].albero && !n.cep; f.n -= 1 + pi * 7;
    griglia.set(((f.y >> 3) << 7) | (f.x >> 3), f);
    // si allarga verso una casella vicina, più spesso sottovento
    if (pi < 0.2 && f.n > 2) { const dx = Math.round(rf(w, -1.45, 1.45) + vx * 0.55), dy = Math.round(rf(w, -1.45, 1.45) + vy * 0.55), x = f.x + dx, y = f.y + dy;
      if ((dx || dy) && dentro(x, y)) { const j = idx(x, y), m = N.get(j); let q = ARDE[w.terra[j]] || 0; if (m && R.nodi[m.k].albero && !m.cep) q += 0.06; if (w._.bl[j] && !m) q += 0.05; if (prob(w, q * secco * (f.a ? 1.25 : 1) * (1 + Math.max(0, dx * vx + dy * vy) * 0.5))) nuovi.push([x, y]); } }
    for (const e of w.edifici) if (f.x >= e.x - 0.5 && f.x <= e.x + e.w && f.y >= e.y - 0.5 && f.y <= e.y + e.h && !R.edifici[e.k].centro) { const d = R.edifici[e.k]; e.hp -= ((d.costo.pietra || 0) > (d.costo.legno || 0) ? 0.5 : 2.2) * (d.svago ? Math.min(1, 14 / (e.w * e.h)) : 1); e.arde = w.t + 40; }
    if (f.n <= 0) { if (albero) { n.cep = w.t; n.a = 0; n.br = w.t; } if (ce.length < 3000) ce.push([f.x, f.y, w.t]); }
    for (const p of w.gente) if (Math.abs(p.x - f.x - 0.5) < 0.9 && Math.abs(p.y - f.y - 0.5) < 0.9 && !p.dentro) { p.hp -= 3; p.male = 'fuoco'; }
  }
  for (const [x, y] of nuovi) incendia(w, x, y);
  w.fuochi = w.fuochi.filter((f) => f.n > 0);
  // gli animali sentono il fumo e scappano
  for (const b of w.bestie) { if (b.v || b.allarme > w.t) continue; const f = griglia.get(((b.y >> 3) << 7) | (b.x >> 3)); if (!f || Math.abs(f.x - b.x) + Math.abs(f.y - b.y) > 9) continue; const a = Math.atan2(b.y - f.y, b.x - f.x); b.tx = lim(b.x + Math.cos(a) * 10, 2, L - 3); b.ty = lim(b.y + Math.sin(a) * 10, 2, L - 3); b.allarme = w.t + 90; b.pr = 0; b.via = null; }
  // un incendio grande finisce nella cronaca, una volta sola
  const nf = w.fuochi.length; if (!nf) w._.inc = null; else { const c = (w._.inc ||= { max: 0, detto: 0 }); c.max = Math.max(c.max, nf); if (nf >= 28 && !c.detto) { c.detto = 1; const f = w.fuochi[nf >> 1]; let v = null, bd = 1e9; for (const q of w.villaggi) { const d = dist(q.x, q.y, f.x, f.y); if (d < bd && w._.pop.get(q.id)?.length) { bd = d; v = q; } } racconta(w, 'incendio', 3, v ? uno(w, [`Il bosco vicino a ${v.nome} brucia. Il fumo si vede da lontano.`, `Un incendio corre ${st === 1 ? "nell'erba secca" : 'tra gli alberi'} a ${bd < 14 ? 'due passi da' : 'qualche giorno di cammino da'} ${v.nome}.`, `A ${v.nome} il cielo diventa rosso di notte: brucia la foresta.`]) : 'Un grande incendio divora la foresta. Nessuno lo vede.', { x: f.x, y: f.y }); } }
}
// il fulmine cerca le cose alte: un albero, una torre; dove cade lascia la terra bruciata
// un campo colpito non sparisce: gli resta il segno, finché non lo rimettono a posto
export function segna(w, R, x, y, danno) { for (const e of w.edifici) if (R.edifici[e.k].svago && e.fatto && x >= e.x && x <= e.x + e.w && y >= e.y && y <= e.y + e.h) { (e.seg ||= []).push([+x.toFixed(1), +y.toFixed(1)]); if (e.seg.length > 6) e.seg.shift(); e.hp -= danno; } }
function fulmine(w, R, x, y) { if (!dentro(x | 0, y | 0)) return; let n = null;
  for (let r = 0; r <= 2 && !n; r++) for (let dy = -r; dy <= r && !n; dy++) for (let dx = -r; dx <= r; dx++) { const m = w._.nodoA.get(idx(lim((x | 0) + dx, 0, L - 1), lim((y | 0) + dy, 0, L - 1))); if (m && !m.cep && R.nodi[m.k]?.albero) { n = m; break; } }
  const torre = w.edifici.find((e) => e.fatto && e.k === 'torre' && Math.abs(e.x + 0.5 - x) < 3 && Math.abs(e.y + 0.5 - y) < 3);
  if (torre) { x = torre.x + 0.5; y = torre.y + 0.4; } else if (n) { x = n.x + 0.5; y = n.y + 0.6; }
  w.lampi.push({ x, y, t: w.t, nat: 1, al: n && !torre ? 1 : 0 }); if (w.terra[idx(x | 0, y | 0)] <= T.ACQUA) return;
  (w.cenere ||= []).length < 3000 && w.cenere.push([x | 0, y | 0, w.t]); segna(w, R, x, y, 8);
  if (!torre && n && prob(w, pioggiaIn(w, x, y) > 0.6 ? 0.25 : 0.55)) { n.fulm = w.t; incendia(w, n.x, n.y); } else if (!torre && !n && prob(w, 0.06)) incendia(w, x | 0, y | 0);
  for (const p of w.gente) if (!p.dentro && Math.abs(p.x - x) < 0.9 && Math.abs(p.y - y) < 0.9 && prob(w, 0.6)) { p.hp -= 90; p.male = 'fulmine'; }
  for (const b of w.bestie) if (Math.abs(b.x - x) < 0.9 && Math.abs(b.y - y) < 0.9) b.hp -= 40; else if (Math.abs(b.x - x) + Math.abs(b.y - y) < 6 && !b.v) b.allarme = w.t + 40;
}
// le scosse di terremoto: le case di pietra crollano più di quelle di legno, gli alberi vecchi cadono, la terra si apre
function scosse(w, R) { const ora = w.scosse.filter((s) => s.t <= w.t); if (!ora.length) return; w.scosse = w.scosse.filter((s) => s.t > w.t);
  for (const s of ora) { let rotte = 0, giu = 0;
    for (const e of w.edifici) { const d = dist(e.x + e.w / 2, e.y + e.h / 2, s.x, s.y); if (d > s.r) continue; const de = R.edifici[e.k], pietra = (de.costo.pietra || 0) > (de.costo.legno || 0), danno = s.f * (1 - d / s.r) * (pietra ? 95 : 60) * rf(w, 0.6, 1.4); if (de.centro) continue; e.hp -= danno; e.trema = w.t; rotte++; if (e.hp <= 0) { giu++; for (const p of w.gente) if (p.dentro && p.casa === e.id) { p.hp -= rf(w, 30, 70); p.male = 'terremoto'; } } }
    for (const p of w.gente) if (!p.dentro && dist(p.x, p.y, s.x, s.y) < s.r * 0.7 && prob(w, 0.15 * s.f)) { p.hp -= rf(w, 5, 20); p.male = 'terremoto'; }
    for (const n of w.nodi) if (!n.cep && R.nodi[n.k]?.albero && Math.abs(n.x - s.x) < s.r * 0.6 && Math.abs(n.y - s.y) < s.r * 0.6 && prob(w, 0.12 * s.f)) { n.cep = w.t; n.a = 0; }
    for (const b of w.bestie) if (!b.v && dist(b.x, b.y, s.x, s.y) < s.r) { const a = Math.atan2(b.y - s.y, b.x - s.x); b.tx = lim(b.x + Math.cos(a) * 10, 2, L - 3); b.ty = lim(b.y + Math.sin(a) * 10, 2, L - 3); b.allarme = w.t + 80; }
    const cr = (w.crepe ||= []); for (let k = 0; k < Math.round(3 + s.f * 5); k++) cr.push([s.x + rf(w, -2, 2), s.y + rf(w, -2, 2), rnd(w) * 6.28, s.r * rf(w, 0.2, 0.55) * s.f, w.t, ri(w, 1, 1e6)]); if (cr.length > 60) cr.splice(0, cr.length - 60);
    const v = w._.vil.get(s.v); if (v && s.prima && rotte) racconta(w, 'terremoto', 3, giu ? `A ${v.nome} la terra trema e ${giu === 1 ? 'una casa crolla' : giu + ' edifici crollano'}. Si scava a mani nude tra le pietre.` : `A ${v.nome} la terra trema. Le pareti si crepano, ma restano in piedi.`, { x: s.x, y: s.y }); else if (v && !s.prima && rotte) racconta(w, 'terremoto', 1, `Un'altra scossa, più leggera, fa tremare ${v.nome}.`, { x: s.x, y: s.y });
  } }
// l'acqua alta: rovina i campi e le case di legno, poi si ritira lasciando fango
function piene(w, R) { w.piene = w.piene.filter((q) => q.fine > w.t); for (const q of w.piene) { const s = new Set(q.c), v = w._.vil.get(q.v);
  for (const e of w.edifici) { if (R.edifici[e.k].centro) continue; let dentroA = false; for (let y = e.y; y < e.y + e.h && !dentroA; y++) for (let x = e.x; x < e.x + e.w; x++) if (s.has(idx(x, y))) { dentroA = true; break; } if (!dentroA) continue; const de = R.edifici[e.k]; e.hp -= de.piano ? 0 : (de.costo.pietra || 0) > (de.costo.legno || 0) ? 0.3 : 1.1; if (de.piano && v && !q.campi) { q.campi = 1; for (const r of R.elRisorse) if (r.tipo === 'cibo' && v.m[r.id]) v.m[r.id] *= 0.8; } }
  for (const b of w.bestie) if (!b.v && s.has(idx(b.x | 0, b.y | 0)) && !(b.allarme > w.t)) { b.allarme = w.t + 60; b.tx = lim(b.x + rf(w, -8, 8), 2, L - 3); b.ty = lim(b.y + rf(w, -8, 8), 2, L - 3); } } }
function devasta(w, R, t) {
  for (const e of w.edifici) if (dist(e.x + e.w / 2, e.y + e.h / 2, t.x, t.y) < 2.6 && !R.edifici[e.k].centro) e.hp -= 9;
  for (const p of w.gente) if (dist(p.x, p.y, t.x, t.y) < 1.8) { p.hp -= 7; p.male = 'tornado'; }
  for (const b of w.bestie) if (dist(b.x, b.y, t.x, t.y) < 1.8) b.hp -= 5;
  for (let k = 0; k < 3; k++) { const n = w._.nodoA.get(idx((t.x + rf(w, -1.5, 1.5)) | 0, (t.y + rf(w, -1.5, 1.5)) | 0)); if (n && R.nodi[n.k].albero && !n.cep) { n.cep = w.t; n.a = 0; } }
}

export function giornoCielo(w, R) { // una volta al giorno: vento e deriva lenta del clima
  w.vento += rf(w, -0.5, 0.5);
  if (w.t >= w.climaCambia) { w.climaMeta = rf(w, -8, 6.5); w.climaCambia = w.t + rf(w, 30, 90) * ANNO; }
  const prima = w.clima; w.clima += (w.climaMeta - w.clima) * 0.012;
  if (prima > -4 && w.clima <= -4) racconta(w, 'clima', 3, 'Gli inverni si allungano e i ghiacci scendono verso sud. È cominciata un\'era fredda.');
  if (prima < 3.5 && w.clima >= 3.5) racconta(w, 'clima', 3, 'La neve sparisce anche dalle terre alte. Il mondo si sta scaldando.');
}
