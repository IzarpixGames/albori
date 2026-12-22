// Quello che succede senza che nessuno lo decida.
import { T, L, GIORNO, STAGIONE, ANNO, rnd, rf, ri, prob, uno, lim, idx, dentro, dist, anno, stagione, eta } from './base.js';
import { racconta } from './cronaca.js';
import { liberaSpecie, nuovaBestia, mortaBestia } from './bestie.js';
import { nuovoFavillo, ammala, nuovoMorbo } from './favilli.js';
import { abitanti, centro, mod, nuovoVillaggio, cercaTerra } from './villaggi.js';
import { calpestabile } from './mondogen.js';
import { incendia, nuovoFronte } from './cielo.js'; import { CULTURE } from './culture.js';

export function giornoEventi(w, R) {
  const vivi = w.villaggi.filter((v) => abitanti(w, v).length), a = w.t / ANNO, s = stagione(w); if (!vivi.length) return deserto(w, R);
  // sangue nuovo: all'inizio qualcuno vede il fumo e arriva
  if (w.gente.length < 26 && w.t >= w.arrivoAlle) { const v = uno(w, vivi); w.arrivoAlle = w.t + rf(w, 2.2, 6) * ANNO; fai(w, R, R.eventi.viandanti, v); return; }
  // il focolare scappa di mano
  for (const v of vivi) if (v.sa.fuoco && prob(w, (CULTURE[v.cul]?.fuoco || 1) * 0.006 * (s === 1 ? 2.4 : 1) * (w.siccita > w.t ? 3 : 1) / (v.sa.pozzo ? 2 : 1))) { const e = uno(w, w.edifici.filter((e) => e.v === v.id && !R.edifici[e.k].centro)), x = e ? e.x : v.x + 3, y = e ? e.y + e.h - 1 : v.y; incendia(w, x, y); incendia(w, x + 1, y); racconta(w, 'incendio', 2, uno(w, [`Una brace salta fuori dal focolare. A ${v.nome} si corre con l'acqua.`, `A ${v.nome} il vento porta via una scintilla. Poi un'altra.`, `Fumo nero sopra ${v.nome}: qualcosa ha preso fuoco.`]), { x, y }); }
  if (!prob(w, 0.2)) return; const pop = w.gente.length, L_ = R.elEventi.filter((e) => e.stagioni.includes(s) && a >= (e.minAnno || 0) && a <= (e.maxAnno || 1e9) && pop >= (e.minPop || 0) && pop <= (e.maxPop || 1e9) && !(e.unico && w.unici[e.id]) && (!w.ultimi[e.id] || w.t - w.ultimi[e.id] > (e.riposo || 5) * ANNO));
  let tot = 0; for (const e of L_) tot += e.peso * (0.5 + 1); let r = rnd(w) * Math.max(tot, 9); for (const e of L_) { r -= e.peso * 1.5; if (r < 0) return fai(w, R, e, uno(w, vivi)); }
}
export function fai(w, R, e, v) { w.ultimi[e.id] = w.t; if (e.unico) w.unici[e.id] = 1; racconta(w, e.id === 'cometa' ? 'cometa' : 'evento', e.unico ? 3 : 2, (e.testi ? uno(w, [e.testo, ...e.testi]) : e.testo).replaceAll('{villaggio}', v.nome), centro(v), 0, { ev: e.id, tit: e.nome }); for (const op of e.fa) eseguiOp(w, R, op, v); }

export function eseguiOp(w, R, op, v) {
  switch (op.op) {
    case 'clima': w.gelo = w.t + op.giorni * STAGIONE; w.geloGradi = op.gradi; break;
    case 'siccita': w.siccita = w.t + op.giorni * STAGIONE; w.fronti = []; break;
    case 'effetto': w.effetti.push({ effetti: op.effetti, fine: w.t + op.giorni * STAGIONE, v: op.locale ? v.id : 0 }); break;
    case 'malattia': { const m = nuovoMorbo(w); let n = 0; for (const p of abitanti(w, v)) if (n < 3 && prob(w, op.quota)) n += ammala(w, p, m) ? 1 : 0; break; }
    case 'arrivi': arrivi(w, R, v, ri(w, op.n[0], op.n[1])); break;
    case 'animali': if (op.domestici) { const s = R.specie[op.specie]; if (s) for (let i = 0; i < op.n; i++) { const b = nuovaBestia(w, op.specie, v.x + rf(w, -2, 3), v.y + rf(w, 1, 3), null, v.id); b.hp = s.vita; w.specie[op.specie] ||= { da: w.t }; } } else liberaSpecie(w, R, op.specie, op.n, w, op.vicino ? { vicino: v, libero: true } : {}); break;
    case 'patto': { const c = Object.keys(v.visti).filter((k) => k[0] === '#').map((k) => k.slice(1)).filter((k) => R.specie[k]?.dono); if (!c.length) break; const k = uno(w, c), s = R.specie[k]; v.patto = k; for (let i = 0; i < 2; i++) { const b = nuovaBestia(w, k, v.x + rf(w, -2, 3), v.y + rf(w, 2, 4), null, v.id); b.hp = s.vita; } racconta(w, 'patto', 3, `Da oggi a ${v.nome} vive anche altro: ${s.plurale}. Nessuno le ha legate.`.replace('le ha legate', 'ha usato una corda'), centro(v), 0, { tit: 'Il patto: ' + s.nome }); break; }
    case 'eclissi': w.eclissi = w.t + 150; break;
    // la terra trema: una scossa grande e poi un paio di repliche più deboli
    case 'terremoto': { const f = rf(w, op.forza?.[0] ?? 0.55, op.forza?.[1] ?? 1), x = v.x + 1 + rf(w, -7, 7), y = v.y + 1 + rf(w, -7, 7), r = 11 + f * 9; (w.scosse ||= []).push({ x, y, r, f, t: w.t + 1, v: v.id, prima: 1 }); for (let k = 1; k <= ri(w, 1, 3); k++) w.scosse.push({ x: x + rf(w, -3, 3), y: y + rf(w, -3, 3), r: r * 0.6, f: f * rf(w, 0.25, 0.45), t: w.t + ri(w, 60, 320) * k, v: v.id }); break; }
    // il fiume esce dagli argini: le rive vicino al villaggio finiscono sott'acqua per qualche giorno
    case 'alluvione': { let c = null, bd = 1e9; for (let k = 0; k < 260; k++) { const x = ri(w, v.x - 15, v.x + 17), y = ri(w, v.y - 15, v.y + 17); if (!dentro(x, y) || w.terra[idx(x, y)] !== T.ACQUA) continue; const d = dist(x, y, v.x + 1, v.y + 1); if (d < bd) { bd = d; c = { x, y }; } } if (!c) break;
      const cel = []; for (let y = c.y - 10; y <= c.y + 10; y++) for (let x = c.x - 10; x <= c.x + 10; x++) { if (!dentro(x, y) || dist(x, y, c.x, c.y) > 10) continue; const t = w.terra[idx(x, y)]; if (t <= T.ACQUA || t >= T.MONTE) continue; let vic = 0; for (let dy = -3; dy <= 3 && !vic; dy++) for (let dx = -3; dx <= 3; dx++) { const X = x + dx, Y = y + dy; if (dentro(X, Y) && w.terra[idx(X, Y)] <= T.ACQUA && Math.abs(dx) + Math.abs(dy) <= 3) { vic = 1; break; } } if (vic) cel.push(idx(x, y)); }
      if (!cel.length) break; (w.piene ||= []).push({ c: cel.slice(0, 420), da: w.t, fine: w.t + Math.round((op.giorni || 0.6) * STAGIONE), x: c.x, y: c.y, v: v.id }); nuovoFronte(w, c.x, c.y, 24, 'pioggia', (op.giorni || 0.6) * STAGIONE); break; }
    // un temporale enorme: tanti fulmini e vento
    case 'tempesta': { const f = nuovoFronte(w, v.x + 1 + rf(w, -12, 12), v.y + 1 + rf(w, -12, 12), rf(w, 22, 32), 'temporale', (op.giorni || 0.4) * STAGIONE); f.forte = 1; break; }
    // una tromba d'aria nasce in pianura e attraversa la campagna
    case 'tornado': { const a = rnd(w) * 6.28, d = rf(w, 12, 18), x = lim(v.x + 1 + Math.cos(a) * d, 4, L - 5), y = lim(v.y + 1 + Math.sin(a) * d, 4, L - 5); w.tornado.push({ x, y, a: a + Math.PI + rf(w, -0.5, 0.5), fine: w.t + ri(w, 150, 260), nat: 1 }); break; }
    case 'meteore': for (let i = 0; i < op.n; i++) w.meteore.push({ x: rf(w, 8, L - 9), y: rf(w, 8, L - 9), t: w.t + 24 + i * 34, d: 24 }); break;
    case 'estinzione': for (const b of w.bestie) if ((!op.sprite_colosso || R.specie[b.k]?.colosso) && prob(w, op.quota)) mortaBestia(w, R, b); break;
  }
}
export function bordo(w, v, soloTerra = true) { const z = w._.zona[idx(v.x, v.y)]; let b = null, bd = -1; for (let k = 0; k < 120; k++) { const x = ri(w, 3, L - 4), y = ri(w, 3, L - 4), i = idx(x, y); if (w._.bl[i] || w._.zona[i] !== z) continue; const d = dist(x, y, v.x, v.y); if (d < 45 && d > bd) { bd = d; b = { x: x + 0.5, y: y + 0.5 }; } } return b || { x: v.x + 1, y: v.y + 3 }; }
export function arrivi(w, R, v, n) { const b = bordo(w, v); v.segni.arrivi = (v.segni.arrivi || 0) + n; const s0 = prob(w, 0.5) ? 'm' : 'f'; for (let i = 0; i < n; i++) { const p = nuovoFavillo(w, { v: v.id, x: b.x + rf(w, -0.6, 0.6), y: b.y, eta: rf(w, 16, 30), s: i % 2 ? (s0 === 'm' ? 'f' : 'm') : s0 }); p.f = { k: 'migra' }; p.att = 1 + i * 6; p.via = null; p.bio.push({ t: w.t, s: 'arriva da oltre l\'orizzonte' }); for (const k of ['raccogli', 'taglia', 'caccia']) p.ab[k] = ri(w, 0, 20); } }

// Se muoiono tutti il mondo resta, vuoto. Un giorno, forse, altri due.
function deserto(w, R) {
  if (!w.vuoto) { w.vuoto = w.t; w.tornano = w.t + rf(w, 3, 9) * ANNO; racconta(w, 'fine', 3, 'L\'ultima luce si spegne. Restano le case, il vento e gli animali.'); return; }
  if (w.t < w.tornano) return; w.vuoto = 0; const p = cercaTerra(w, R, null, 0, 999); if (!p) return; const v = nuovoVillaggio(w, R, p.x, p.y); coppia(w, v); const vecchio = w.villaggi.find((o) => o !== v && Object.keys(o.sa).length); racconta(w, 'inizio', 3, `Dopo un lungo silenzio, un uomo e una donna di luce arrivano da lontano. Accendono un punto nel buio: ${v.nome}.`.replace('un uomo e una donna di luce', 'due nuovi Favilli'), centro(v)); if (vecchio) for (const k of Object.keys(vecchio.sa).slice(0, 2)) v.visti[k] = 1;
}
export function coppia(w, v) { const a = nuovoFavillo(w, { v: v.id, x: v.x + 0.5, y: v.y + 2.5, eta: rf(w, 17, 21), s: 'm' }), b = nuovoFavillo(w, { v: v.id, x: v.x + 1.6, y: v.y + 2.5, eta: rf(w, 17, 21), s: 'f' }); a.pa = b.id; b.pa = a.id; for (const p of [a, b]) { p.lon = rf(w, 62, 82); p.leg = {}; } w.primo = a.id; w.prima = b.id; return [a, b]; }
