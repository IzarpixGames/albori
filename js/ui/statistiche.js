// Il pannello delle statistiche: quanti sono nel mondo, e per ogni villaggio abitanti, nascite, morti, epidemie e guerre.
import { anno } from '../sim/base.js';
import { escape as E, annoDi } from './testi.js';

import { inGuerra } from '../sim/villaggi.js'; import { malato } from './disegno.js';
const N = (v, d = 0) => v.toLocaleString('it-IT', { maximumFractionDigits: d, minimumFractionDigits: d });
const bello = (m) => { const p = 10 ** Math.floor(Math.log10(Math.max(1, m))), q = m / p; return Math.max(4, (q <= 1 ? 1 : q <= 2 ? 2 : q <= 5 ? 5 : 10) * p); };
export const SERIE = { nati: '#2fa896', morti: '#ea6433' };
// un grafico a linee: serie = [{ nome, col, dati: [[anno, valore]] }], tutte con la stessa unità
export function grafico(serie, h = 120) {
  const W = 340, sx = 34, dx = 8, su = 8, gi = 20, tutti = serie.flatMap((s) => s.dati); if (tutti.length < 2 * serie.length) return '<p class="vuoto">Serve ancora qualche anno.</p>'; const x0 = Math.min(...tutti.map((q) => q[0])), x1 = Math.max(x0 + 1, ...tutti.map((q) => q[0])), top = bello(Math.max(...tutti.map((q) => q[1]))), X = (a) => sx + (a - x0) / (x1 - x0) * (W - sx - dx), Y = (v) => su + (1 - v / top) * (h - su - gi);
  const linee = [0, 0.5, 1].map((k) => `<line x1="${sx}" x2="${W - dx}" y1="${Y(top * k)}" y2="${Y(top * k)}" class="gr"/><text x="${sx - 6}" y="${Y(top * k) + 4}" text-anchor="end">${N(top * k)}</text>`).join(''), anni = [x0, Math.round((x0 + x1) / 2), x1].map((a, i) => `<text x="${X(a)}" y="${h - 4}" text-anchor="${['start', 'middle', 'end'][i]}">${i ? a : 'anno ' + a}</text>`).join('');
  return `${serie.length > 1 ? `<div class="legenda">${serie.map((s) => `<span><i style="background:${s.col}"></i>${s.nome}</span>`).join('')}</div>` : ''}<svg class="graf" viewBox="0 0 ${W} ${h}" data-g='${E(JSON.stringify({ x0, x1, sx, dx, W, s: serie.map((s) => [s.nome, s.dati]) }))}'>${linee}${anni}${serie.map((s) => `<polyline points="${s.dati.map((q) => X(q[0]).toFixed(1) + ',' + Y(q[1]).toFixed(1)).join(' ')}" stroke="${s.col}"/>`).join('')}<line class="mira" y1="${su}" y2="${h - gi}" x1="-9" x2="-9"/></svg>`;
}
const scintilla = (d, col) => { if (d.length < 2) return ''; const m = Math.max(1, ...d.map((q) => q[1])), a = d[0][0], b = Math.max(a + 1, d.at(-1)[0]); return `<svg class="scint" viewBox="0 0 96 26"><polyline points="${d.map((q) => `${(2 + (q[0] - a) / (b - a) * 92).toFixed(1)},${(24 - q[1] / m * 21).toFixed(1)}`).join(' ')}" stroke="${col}"/></svg>`; };
const vicini = (l, n) => l.filter((_, i) => i % Math.ceil(l.length / n) === 0 || i === l.length - 1);
// natalità e mortalità: quanti ogni cento abitanti in un anno, sulla media degli ultimi dieci
function tassi(w, v, n) { const l = (v.anni || []).slice(-10); let nati = 0, morti = 0, pop = 0; for (const q of l) { nati += q[2]; morti += q[3]; pop += q[1]; } return pop ? [nati / pop * 100, morti / pop * 100] : null; }
export function statistiche(w, scelto) {
  const vivi = w.villaggi.filter((v) => w._.pop.get(v.id)?.length).sort((a, b) => w._.pop.get(b.id).length - w._.pop.get(a.id).length), ora = anno(w), st = vicini(w.storia, 160), annuali = []; for (let i = 1; i < w.storia.length; i++) { const a = w.storia[i - 1], b = w.storia[i]; if (a[5] !== undefined && b[5] !== undefined && b[0] > a[0]) annuali.push([b[0], (b[5] - a[5]) / (b[0] - a[0]), (b[6] - a[6]) / (b[0] - a[0])]); }
  const morbida = (k) => vicini(annuali.map((q, i) => { const l = annuali.slice(Math.max(0, i - 4), i + 1); return [q[0], l.reduce((s, z) => s + z[k], 0) / l.length]; }), 120), guerre = Object.values(w.guerre || {}).filter((g) => !g.fine).length, mal = vivi.filter((v) => malato(w, v.id, w._.pop.get(v.id).length)).length;
  let h = `<div class="riass"><div><b>${N(w.gente.length)}</b>Favilli</div><div><b>${vivi.length}</b>villaggi</div><div><b>${guerre}</b>${guerre === 1 ? 'guerra' : 'guerre'}</div><div><b>${mal}</b>${mal === 1 ? 'epidemia' : 'epidemie'}</div></div><h4>Popolazione del mondo</h4>${grafico([{ nome: 'Favilli', col: SERIE.nati, dati: [...st.map((q) => [q[0], q[1]]), [ora, w.gente.length]] }])}`;
  if (annuali.length > 2) h += `<h4>Nati e morti ogni anno</h4>${grafico([{ nome: 'Nati', col: SERIE.nati, dati: morbida(1) }, { nome: 'Morti', col: SERIE.morti, dati: morbida(2) }], 110)}`;
  h += '<h4>Villaggi</h4><div class="stat">'; for (const v of vivi) { const n = w._.pop.get(v.id).length, t = tassi(w, v, n), gu = inGuerra(w, v).length, ma = malato(w, v.id, n), ap = scelto === v.id, l = v.anni || [];
    h += `<div class="vst ${ap ? 'si' : ''}"><button data-stat="${v.id}" aria-expanded="${ap}"><b>${E(v.nome)}</b><span class="n">${n}</span>${scintilla(vicini(l, 40).map((q) => [q[0], q[1]]), SERIE.nati)}</button><dl><div><dt>Natalità</dt><dd>${t ? N(t[0], 1) + '%' : '–'}</dd></div><div><dt>Mortalità</dt><dd>${t ? N(t[1], 1) + '%' : '–'}</dd></div><div class="${ma ? 'ora' : ''}"><dt>Epidemie</dt><dd>${v.nEpi || 0}</dd></div><div class="${gu ? 'ora' : ''}"><dt>Guerre</dt><dd>${v.nGue || 0}</dd></div></dl>`;
    if (ap) { const c = l.reduce((s, q) => [s[0] + q[2], s[1] + q[3], s[2] + q[4], s[3] + q[5]], [0, 0, 0, 0]); h += `${grafico([{ nome: 'Abitanti', col: SERIE.nati, dati: vicini(l, 120).map((q) => [q[0], q[1]]) }], 100)}<p>${N(c[0])} nati e ${N(c[1])} morti${c[2] || c[3] ? `, di cui ${[c[2] && N(c[2]) + ' in guerra', c[3] && N(c[3]) + ' di malattia'].filter(Boolean).join(' e ')}` : ''}. Fondato nell'anno ${annoDi(v.nato)}.</p><button class="piccolo" data-vai="${v.id}">Vai lì</button>`; } h += '</div>'; }
  return h + '</div>';
}
// il puntatore sul grafico: una linea sottile e i valori di quell'anno
export function mira(e) {
  const s = e.target.closest?.('svg.graf'); if (!s) { document.querySelectorAll('.letto').forEach((q) => q.remove()); document.querySelectorAll('.graf .mira').forEach((q) => { q.setAttribute('x1', -9); q.setAttribute('x2', -9); }); return; }
  const g = (s._g ||= JSON.parse(s.dataset.g)), r = s.getBoundingClientRect(), px = (e.clientX - r.left) / r.width * g.W, a = g.x0 + (px - g.sx) / (g.W - g.sx - g.dx) * (g.x1 - g.x0); let an = null; const val = g.s.map(([n, d]) => { let b = d[0]; for (const q of d) if (Math.abs(q[0] - a) < Math.abs(b[0] - a)) b = q; an ??= b[0]; return `${n} <b>${N(b[1], b[1] % 1 ? 1 : 0)}</b>`; });
  const x = g.sx + (an - g.x0) / (g.x1 - g.x0) * (g.W - g.sx - g.dx), l = s.querySelector('.mira'); l.setAttribute('x1', x); l.setAttribute('x2', x); let t = document.querySelector('.letto'); if (!t) { t = document.createElement('div'); t.className = 'letto'; document.body.append(t); } t.innerHTML = `anno ${an} · ${val.join(' · ')}`; const q = t.getBoundingClientRect(); t.style.left = Math.max(8, Math.min(innerWidth - q.width - 8, r.left + x / g.W * r.width - q.width / 2)) + 'px'; t.style.top = r.top - q.height - 2 + 'px';
}
