// Il Braciere: il cuore di ogni villaggio, la casa di tutti. Chi lo tiene comanda, e chi conquista una città è lì che va a sedersi.
// Qui stanno anche le guardie (Braciere e banca centrale) e l'indole dei popoli, da mite a conquistatore.
import { ANNO, STAGIONE, GIORNO, idx, rf, prob, uno, lim, dist, eta, destino } from './base.js';
import { abitanti, centro, inGuerra, dichiara, statoDi } from './villaggi.js';
import { vai, emo, muore } from './favilli.js'; import { racconta } from './cronaca.js'; import { GOVERNI } from './forme.js';

export const braciereDi = (w, v) => w.edifici.find((e) => e.v === v.id && e.k === 'braciere' && e.fatto);
// chi non ha ancora un Braciere difende il fuoco in mezzo alle case
export const cuore = (w, R, v) => { const e = braciereDi(w, v) || w.edifici.find((e) => e.v === v.id && e.k === R.centro); return e ? { x: e.x + e.w / 2, y: e.y + e.h + 0.7, e } : { x: v.x + 1, y: v.y + 2.7 }; };

// ---- l'indole ----
export const INDOLI = ['Mite', 'Tranquilla', 'Fiera', 'Bellicosa', 'Conquistatrice'];
export function indole(w, v) { // 0 non farebbe male a nessuno, 100 vuole tutto
  const c = w._.id.get(v.capo); return Math.round(lim(8 + destino(w, 'indole:' + v.id + ':' + Math.floor(w.t / ANNO / 90)) * 62 + (c ? (c.cor - 0.5) * 34 - (c.soc - 0.5) * 10 : 0) + Math.min(14, (v.vittorie || 0) * 4) + ((v._gc ?? 2) < 0.6 ? 8 : 0) + (v.conq > w.t ? 30 : 0) + (GOVERNI[v.gov || 0]?.g || 0) + (v.sp && v.gov > 2 ? (v.sp[1] - 2) * 4 : 0) + (v.crisi || 0) * 16 - Math.min(30, v.stanca || 0), 0, 100));
}
export const nomeIndole = (n) => INDOLI[Math.min(4, Math.floor(n / 20))];
export function stagioneIndole(w, R) {
  const l = w.villaggi.filter((v) => abitanti(w, v).length); let c = null; const F = w.edifici.filter((e) => e.k === 'braciere' || e.k === 'banca_centrale'), n0 = w.nodi.length; // il piazzale resta sgombro
  w.nodi = w.nodi.filter((n) => !F.some((e) => n.x >= e.x - 1 && n.x <= e.x + e.w && n.y >= e.y && n.y < e.y + e.h + (R.nodi[n.k]?.albero ? 4 : 2))); if (w.nodi.length !== n0) w._.sporco = true;
  for (const v of l) { v.stanca = Math.max(0, (v.stanca || 0) * 0.985 + (inGuerra(w, v).length ? 0.5 : -0.1)); if (v.conq > w.t) c = v; }
  if (c) { // chi si sente destinato a comandare cerca il vicino più debole
    if ((c.perse || 0) > 1 || abitanti(w, c).length < c.conqN * 0.55) { c.conq = 0; c.stanca = 26; racconta(w, 'guerra', 3, `A ${c.nome} nessuno parla più di conquiste. Si contano i posti vuoti a tavola.`, centro(c), 0, { tit: 'Un sogno finito' }); return; }
    if (inGuerra(w, c).length || !prob(w, 0.3)) return; const z = w._.zona[idx(c.x, c.y)], n = abitanti(w, c).length, s = statoDi(w, c.id);
    const o = l.filter((o) => o !== c && w._.zona[idx(o.x, o.y)] === z && (!s || statoDi(w, o.id) !== s) && abitanti(w, o).length > 5 && abitanti(w, o).length < n * 1.2 && w.t - (o.presa ?? -1e9) > ANNO * 3).sort((a, b) => dist(a.x, a.y, c.x, c.y) + abitanti(w, a).length - dist(b.x, b.y, c.x, c.y) - abitanti(w, b).length)[0]; if (o && dist(o.x, o.y, c.x, c.y) < 190) dichiara(w, R, c, o); return;
  }
  const fame = l.some((v) => GOVERNI[v.gov || 0].g > 25); if (w.t - (w.conqT ?? 0) < ANNO * (fame ? 18 : 45) || !prob(w, fame ? 0.09 : 0.05)) return; const q = l.filter((v) => (v.sa.lancia || v.sa.guardia) && abitanti(w, v).length > 17 && !inGuerra(w, v).length && indole(w, v) > 52); if (!q.length) return;
  const v = uno(w, q), k = w._.id.get(v.capo); w.conqT = w.t; v.conq = w.t + Math.round(rf(w, 12, 30) * ANNO); v.conqN = abitanti(w, v).length; v.perse = 0; v.stanca = 0;
  racconta(w, 'guerra', 3, `${k ? `${k.nome} sale sul punto più alto di ${v.nome}, guarda fino all'orizzonte e` : `A ${v.nome} qualcuno guarda l'orizzonte e`} dice: «Tutto questo può essere nostro». Nessuno ride.`, centro(v), k?.id, { tit: `${v.nome} vuole il mondo` });
}

// ---- le guardie: sempre qualcuno davanti alla porta, giorno e notte. Chi ha fame o sonno viene sostituito ----
const POSTI = [[-0.75, 0.5], [0.75, 0.5], [-1.7, 0.35], [1.7, 0.35], [-2.5, 0.7], [2.5, 0.7]], ALTRO = new Set(['guerra', 'razzia', 'difendi', 'fuggi', 'eredi', 'migra', 'presidio', 'commercia', 'esci', 'cadavere']);
const buono = (w, p, v) => p.id !== w.giu && !p.morto && !p.nave && !p.barca && p.id !== v.capo && !p.car && !(p.malato > 0) && p.hp > 45 && !ALTRO.has(p.f?.k) && eta(w, p) > 16 && eta(w, p) < 58;
const via = (p) => { p.f = null; p.st = 'fermo'; p.via = null; p.att = 1; };
export function presidia(w) {
  for (const e of w.edifici) { if (!e.fatto || (e.k !== 'braciere' && e.k !== 'banca_centrale')) continue; const v = w._.vil.get(e.v), g = v && abitanti(w, v); if (!g?.length) continue;
    const n = e.k === 'braciere' ? (g.length < 6 ? 0 : g.length < 12 ? 1 : g.length < 48 ? 2 : 4) : Math.min(6, Math.max(2, Math.floor(g.length / 12))), l = (e.gu ||= []), cx = e.x + e.w / 2, cy = e.y + e.h;
    for (let k = 0; k < n; k++) {
      const p = l[k] && w._.id.get(l[k]), [a, b] = POSTI[k]; let x = cx + a, y = cy + b;
      if (p && !p.morto && p.v === v.id && p.f?.k === 'presidio' && p.f.e === e.id && w.t - p.f.t < GIORNO * 1.2 && p.hp > 35 && (p.st === 'monta' || p.st === 'combatte' || p.via)) continue;
      if (p && p.f?.k === 'presidio' && p.f.e === e.id) via(p); l[k] = 0; let q = null, m = 1e9; for (const o of g) if (buono(w, o, v)) { const d = dist(o.x, o.y, x, y) + (o.st === 'dorme' ? 5 : 0) + (o.turno > w.t ? 40 : 0) - o.cor * 8 - (o.me === 'combatti' ? 30 : 0); if (d < m) { m = d; q = o; } } if (!q) continue;
      if (w._.bl[idx(x | 0, y | 0)]) y += 0.6; const prima = q.f; q.f = { k: 'presidio', x, y, e: e.id, t: w.t, d: a < 0 ? -1 : 1 }; q.via = null; q.dentro = 0; q.st = 'fermo'; q.con = 0; q.att = 1; if (dist(q.x, q.y, x, y) > 0.4 && !vai(w, q, x, y)) { q.f = prima; q.att = 10; continue; } q.turno = w.t + GIORNO * 3; l[k] = q.id;
    }
    for (const id of l.splice(n)) { const p = id && w._.id.get(id); if (p?.f?.k === 'presidio' && p.f.e === e.id) via(p); } }
}
export function arrivoPresidio(w, p) { p.st = 'monta'; p.dir = p.f.d; p.att = 60; }

// ---- l'assalto: vinta la battaglia, resta da prendere il Braciere. Alla porta ci sono le guardie e chi non è scappato ----
export function assalto(w, R, b, l, A, B) { // chiamato ogni 12 passi; torna true quando il Braciere è preso
  const C = cuore(w, R, B), su = l.filter((p) => p.f && !p.f.giu && !p.morto && dist(p.x, p.y, C.x, C.y) < 4.2), giu = abitanti(w, B).filter((p) => !p.morto && !p.dentro && p.f?.k === 'presidio' && dist(p.x, p.y, C.x, C.y) < 3.4);
  if (!su.length) return false; b.pr ??= 0; if (!b.as) { b.as = w.t; racconta(w, 'guerra', 2, `${A.nome} arriva alla porta del Braciere di ${B.nome}. ${giu.length ? 'Chi è di guardia non si sposta.' : 'Davanti non c\'è rimasto nessuno.'}`, C); }
  for (const p of giu) { const q = su.reduce((m, o) => (dist(o.x, o.y, p.x, p.y) < dist(m.x, m.y, p.x, p.y) ? o : m), su[0]); p.st = 'combatte'; p.att = 40; p.via = null; p.dir = q.x < p.x ? -1 : 1; p.cl = w.t;
    if (prob(w, 0.3 + p.cor * 0.2)) { q.hp -= rf(w, 8, 20); q.para = w.t; if (q.hp <= 0) muore(w, R, q, 'guerra'); } p.hp -= rf(w, 2, 7) * Math.min(4, su.length / giu.length); if (p.hp <= 0) muore(w, R, p, 'guerra'); }
  b.pr += giu.length ? 0 : 1 + su.length * 0.25; if (b.pr < 8) return false; b.preso = w.t; for (const p of su) emo(w, p, 'stendardo', 90); return true;
}
