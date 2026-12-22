// Le otto scuole di magia. Ognuna veste a modo suo, lancia i suoi incantesimi, aiuta la città in una cosa diversa e in battaglia colpisce in un modo che le altre non hanno.
// I maghi di una scuola sono figure (p.fi) che scendono solo dal cielo; gli incantesimi stanno in w.magie con la chiave della scuola.
import { ANNO, GIORNO, rf, ri, prob, uno, lim, dist, idx } from './base.js';
import { abitanti } from './villaggi.js'; import { emo } from './favilli.js'; import { racconta } from './cronaca.js'; import { nuovoFronte } from './cielo.js'; import { mortaBestia } from './bestie.js';
// eff: quanto cambia la città quando la scuola è numerosa; tiro: gittata; forza: quanto pesa ogni colpo
export const SCUOLE = {
  mfuoco: { eff: { 'velocita.artigianato': 1.3, 'velocita.cucina': 1.2 }, r: 7, forza: 1, col: '#ff8a3a' }, mgelo: { eff: { difesa: 1.25, cura: 1.1 }, r: 7, forza: 0.8, col: '#9fe4ff' },
  mbosco: { eff: { 'velocita.coltiva': 1.35, 'velocita.raccogli': 1.35 }, r: 6.5, forza: 0.7, col: '#8fd14f' }, mstelle: { eff: { sapere: 1.35 }, r: 9, forza: 1.7, col: '#ffd86a' },
  mombra: { eff: { difesa: 1.2, 'velocita.caccia': 1.2 }, r: 6, forza: 1, col: '#8b5bd0' }, mlampo: { eff: { passo: 1.15, 'velocita.taglia': 1.15 }, r: 8, forza: 1.1, col: '#bfe9ff' },
  mluna: { eff: { cura: 1.35, umore: 1.08 }, r: 7, forza: 0.5, col: '#e3d4ff' }, mferro: { eff: { 'velocita.costruisci': 1.4, 'velocita.scava': 1.25 }, r: 8, forza: 0.9, col: '#e0a860' },
};
export const scuola = (p) => (p?.fi && SCUOLE[p.fi] ? p.fi : '');
export const lancia_ = (w, k, x, y, r) => { (w.magie = (w.magie || []).filter((m) => w.t - m.t < 80)).push({ k, x: +x.toFixed(2), y: +y.toFixed(2), t: w.t, ...(r ? { r } : {}) }); };
// più maghi della stessa scuola, più la città prende da lei
export function modScuole(w, v) { const n = {}; let c = 0; for (const p of abitanti(w, v)) if (SCUOLE[p.fi]) { n[p.fi] = (n[p.fi] || 0) + 1; c++; } if (!c) return {}; const m = {}; let mx = 0; v.scu = ''; for (const k in n) { if (n[k] > mx) { mx = n[k]; v.scu = k; } const q = Math.min(1, n[k] / 5); for (const e in SCUOLE[k].eff) m[e] = (m[e] ?? 1) * (1 + (SCUOLE[k].eff[e] - 1) * q); } return m; }

// ---- in pace: il mestiere di ogni scuola. Ritorna true se ha fatto qualcosa di suo ----
export function incanto(w, R, p, v) {
  const k = p.fi, g = abitanti(w, v), su = (o, n) => { o.umore = lim((o.umore || 0) + n, 0, 100); }, vicini = (r) => g.filter((q) => !q.morto && !q.nave && !q.dentro && dist(q.x, q.y, p.x, p.y) < r), dice = (pr, s, peso = 1) => { if (prob(w, pr)) racconta(w, 'potere', peso, s, p, p.id); }; p.fama += 0.2;
  if (k === 'mfuoco') { // accende i focolari: d'inverno nessuno ha freddo
    const l = vicini(9).slice(0, 4); for (const q of l) q.hp = Math.min(100, q.hp + 6); su(v, 0.7); lancia_(w, k, p.x + (p.dir || 1) * 1.2, p.y); dice(0.03, `${p.nome} schiocca le dita e in tutta ${v.nome} si accendono i camini, insieme.`); return true; }
  if (k === 'mgelo') { const f = w.fuochi.filter((q) => dist(q.x, q.y, p.x, p.y) < 12); if (f.length) { const c = f[0]; w.fuochi = w.fuochi.filter((q) => dist(q.x, q.y, c.x, c.y) > 4); lancia_(w, k, c.x + 0.5, c.y + 0.7); dice(0.4, `Le fiamme di ${v.nome} restano ferme a mezz'aria, poi cadono per terra e si rompono. È stato ${p.nome}.`, 2); return true; }
    const q = vicini(12).find((q) => q.malato > 0); if (q) { q.malato = Math.max(0, q.malato - 220); lancia_(w, 'mgelo', q.x, q.y); } else lancia_(w, k, p.x + (p.dir || 1) * 1.2, p.y); su(v, 0.3); return true; }
  if (k === 'mbosco') { let n = 0; for (const o of w.nodi) if (Math.abs(o.x - p.x) < 13 && Math.abs(o.y - p.y) < 13) { if (o.cep) { if (n < 3) { delete o.cep; delete o.br; o.a = R.nodi[o.k].qta; o.cr = w.t; lancia_(w, k, o.x + 0.5, o.y + 0.9); n++; } continue; } const d = R.nodi[o.k]; if (d.rigenera && o.a < d.qta) { o.a = d.qta; if (n++ < 3) lancia_(w, k, o.x + 0.5, o.y + 0.9); } } if (!n) lancia_(w, k, p.x + (p.dir || 1), p.y); dice(0.03, `${p.nome} parla a un ceppo vicino a ${v.nome}, e il ceppo ci ripensa.`); return true; }
  if (k === 'mstelle') { for (const q of vicini(9).slice(0, 4)) { q.isp = Math.max(q.isp || 0, w.t + GIORNO * 2); q.cur = Math.min(0.98, q.cur + 0.004); emo(w, q, 'u_idea', 60); } lancia_(w, k, p.x + (p.dir || 1) * 1.4, p.y); dice(0.03, `${p.nome} legge le stelle ad alta voce. A ${v.nome} in tanti si svegliano con un'idea.`); return true; }
  if (k === 'mombra') { const l = w.villaggi.filter((o) => o !== v && !o.al && (v.rel[o.id] || 0) < -25 && abitanti(w, o).length); lancia_(w, k, p.x, p.y); if (l.length) { const o = uno(w, l); let r = null, m = 12; for (const q in o.m) if (o.m[q] > m) { m = o.m[q]; r = q; } if (r) { const n = Math.min(10, o.m[r] * 0.04); o.m[r] -= n; v.m[r] = (v.m[r] || 0) + n; dice(0.12, `A ${o.nome} manca qualcosa dalle scorte, e le ombre la mattina erano tutte dalla parte sbagliata.`); } } return true; }
  if (k === 'mlampo') { const b = w.bestie.filter((b) => R.specie[b.k]?.indole === 'predatore' && dist(b.x, b.y, v.x, v.y) < 26)[0]; if (b) { lancia_(w, k, b.x, b.y); b.hp -= 60; if (b.hp <= 0) mortaBestia(w, R, b); dice(0.2, `Un lampo solo, a cielo sereno, fuori da ${v.nome}. ${p.nome} abbassa il bastone e non dà spiegazioni.`); return true; }
    if (w.siccita > w.t && prob(w, 0.3)) { nuovoFronte(w, v.x, v.y, 11, 'pioggia', 200); dice(0.5, `${p.nome} fischia a una nuvola lontana. La nuvola arriva fino a ${v.nome}.`, 2); } lancia_(w, k, p.x + (p.dir || 1) * 1.6, p.y); return true; }
  if (k === 'mluna') { let n = 0; for (const q of g) if (!q.morto && !q.nave && (q.malato > 0 || q.hp < 80) && dist(q.x, q.y, p.x, p.y) < 18 && n < 4) { q.hp = Math.min(100, q.hp + 25); q.malato = Math.max(0, q.malato - 320); lancia_(w, k, q.x, q.y); n++; } if (!n) lancia_(w, k, p.x, p.y); su(v, 0.5); dice(0.03, `${p.nome} appende una luna piccola sopra ${v.nome}, e quella notte dormono tutti, anche i cani.`); return true; }
  if (k === 'mferro') { let n = 0; for (const e of w.edifici) if (e.v === v.id && n < 2 && (!e.fatto && e.lav > 0 || e.hp < 90)) { if (e.fatto) e.hp = Math.min(100, e.hp + 30); else e.lav = Math.max(1, e.lav - 150); lancia_(w, k, e.x + e.w / 2, e.y + e.h); n++; } if (!n) lancia_(w, k, p.x + (p.dir || 1) * 1.2, p.y); dice(0.03, `Un muro di ${v.nome} si mette in piedi da solo, con molto rumore di molle. ${p.nome} gli dice bravo.`); return true; }
  return false;
}
// ---- in guerra: cosa succede dove l'incantesimo arriva. nem e ami sono liste di persone o di strani; danno(q, n) toglie salute ----
export function colpoMagico(w, k, p, q, nem, ami, danno) {
  const altri = (r, n) => nem.filter((o) => o !== q && !o.morto && o.hp > 0 && !o.f?.giu && dist(o.x, o.y, q.x, q.y) < r).slice(0, n), l = dist(p.x, p.y, q.x, q.y), r = k === 'mlampo' ? 0 : Math.round(k === 'mstelle' ? Math.max(5, l * 0.9) : Math.max(3, l * 1.1)); lancia_(w, k, q.x, q.y + 0.2, r); // si vede quando il colpo arriva
  if (k === 'mfuoco') for (const o of altri(1.6, 4)) danno(o, rf(w, 5, 10)); else if (k === 'mgelo') { for (const o of [q, ...altri(1.3, 2)]) { o.gelo = w.t + 46; if (o.f) o.f.cp = 0; } } else if (k === 'mbosco') { q.gelo = w.t + 34; p.hp = Math.min(100, p.hp + 8); }
  else if (k === 'mombra') { p.hp = Math.min(100, p.hp + 6); if (q.f) q.f.ca = Math.max(q.f.ca || 0, w.t + 40); q.gelo = w.t + 14; emo(w, q, 'u_teschio', 30); } else if (k === 'mlampo') { let da = q; for (const o of altri(3.4, 2)) { lancia_(w, k, o.x, o.y + 0.2); danno(o, rf(w, 7, 13)); da = o; } }
  else if (k === 'mluna') { for (const o of ami.filter((o) => !o.morto && o.hp > 0 && o.hp < 85).sort((a, b) => a.hp - b.hp).slice(0, 2)) { o.hp = Math.min(100, o.hp + 13); lancia_(w, k, o.x, o.y); } } else if (k === 'mferro') danno(q, rf(w, 4, 9));
}
export const gelato = (w, p) => (p.gelo || 0) > w.t;
