// Quando un popolo cresce, ognuno ha la sua mansione: la impara, la tiene, e va dove quella mansione si fa. A combattere ci vanno i soldati.
import { rnd, lim, eta } from './base.js';
import { abitanti, inGuerra } from './villaggi.js';
import { leggiDi } from './governi.js';

// lavori che si somigliano: chi coltiva raccoglie anche, chi commercia conosce le strade
const FAMIGLIA = { coltiva: 'coltiva', raccogli: 'coltiva', alleva: 'alleva', taglia: 'taglia', scava: 'scava', costruisci: 'costruisci', artigianato: 'artigianato', cucina: 'cucina', caccia: 'caccia', pesca: 'pesca', commercia: 'commercia', esplora: 'commercia', studia: 'studia', prova: 'studia', cura: 'cura', prega: 'prega', combatti: 'combatti' };
export const affine = (me, a) => me === a || FAMIGLIA[a] === me;
// dove si lavora: l'elenco va dal posto migliore al più modesto
export const POSTI = {
  combatti: /^(cp_campo_armi|cp_guardia|guardia|torre|palizzata|ca_|cp_caserma|arsenale|cp_campo)/, artigianato: /^(officina|fornace|forgia|fonderia|fabbrica|stamperia|centrale|ci_|telaio)/, cucina: /^(forno|cp_ristorante|cp_locanda|cp_panett)/, studia: /^(universita|biblioteca|cp_laboratorio|cp_scuola|osservatorio|cp_giornale)/, cura: /^(ospedale|cp_soccorso|erborista|cp_strega|cp_druidi|cp_sciamano)/,
  commercia: /^(mercato|m2_mercato|pz_mercanti|pz_coperto|pz_galleria|cp_supermercato|pz_magazzini|porto|ap_|stazione)/, coltiva: /^(campo|serra|mulino|deposito|granaio|orto|frutteto)/, alleva: /^(recinto|stalla|pollaio)/, pesca: /^(porto|molo|cantiere_nav|faro)/, taglia: /^(segheria|deposito)/, scava: /^(miniera|cava|fornace|deposito)/, costruisci: /^(cantiere|pz_municipio|deposito|officina)/, prega: /^(cattedrale|tempio|cp_chiesetta|pz_duomo|cp_cappella|cp_sole|cp_mare|totem)/,
};
export const haMestieri = (v) => (v.era || 0) >= 2;
export const soldati = (w, v) => abitanti(w, v).filter((p) => p.me === 'combatti' && !p.morto);
// quanti sotto le armi: lo dicono la legge, i soldi per la difesa, e la guerra
export function quotaSoldati(w, v) { const { leva } = leggiDi(v).lg; return lim([0.22, 0.32, 0.5][leva] * (1 + ((v.sp?.[1] ?? 2) - 2) * 0.09) * (v.era > 2 && inGuerra(w, v).length ? 1.4 : 1) * (w.citAl ? 1.2 : 1), 0.08, 0.62); }

export function stagioneMestieri(w, R, v) {
  if (!haMestieri(v)) return; const g = abitanti(w, v).filter((p) => { const e = eta(w, p); if (e < 15 || e > 64) { if (p.me && e > 64) p.me = ''; return false; } return !p.morto; }), n = g.length; if (n < 6) return;
  const e = v.era, gc = v._gc ?? 2, conta = {}, V = { coltiva: gc < 1.4 ? 5 : 3, alleva: v.sa.allevamento || v.sa.pastorizia ? 1.2 : 0.5, taglia: 1.3, scava: 1.2, costruisci: 1.4, artigianato: 1 + e * 0.25, cucina: v.sa.pane ? 0.6 : 0.2, caccia: e < 4 ? 1.1 : 0.35, pesca: v.cul === 'riva' ? 1.6 : 0.6, commercia: 0.7 + (v.gov === 7 ? 1 : 0) + e * 0.08, studia: 0.3 + e * 0.16 + ((v.sp?.[2] ?? 1) - 1) * 0.4, cura: 0.35 + ((v.sp?.[4] ?? 1) - 1) * 0.2, prega: v.gov === 10 ? 1 : 0.25 };
  const tot = Object.values(V).reduce((a, b) => a + b, 0), S = Math.round(n * quotaSoldati(w, v)), vuole = { combatti: S }; for (const k in V) vuole[k] = (n - S) * V[k] / tot;
  for (const p of g) { const F = R.figure?.[p.fi]; if (F) { const f = F.compiti.includes('marcia') || F.compiti.includes('ronda') ? 'combatti' : F.compiti.includes('cura') ? 'cura' : F.compiti.includes('scuola') ? 'studia' : F.compiti.includes('rito') ? 'prega' : ''; if (f && p.me !== f) p.me = f; } if (p.me) conta[p.me] = (conta[p.me] || 0) + 1; }
  // chi è di troppo cambia, ma solo se serve davvero; chi non ha ancora niente impara quello che manca e gli somiglia
  let cambi = 0; for (const p of g) if (p.me && conta[p.me] > (vuole[p.me] || 0) * 1.35 + 1.5 && cambi < 4 && !R.figure?.[p.fi] && !p.f?.or && p.f?.k !== 'guerra') { conta[p.me]--; p.me = ''; cambi++; }
  const piace = { combatti: (p) => p.cor * 1.6 - eta(w, p) * 0.012, studia: (p) => p.cur * 1.4, cura: (p) => p.soc + p.cur * 0.5, commercia: (p) => p.soc * 1.4, caccia: (p) => p.cor, costruisci: (p) => p.lab, scava: (p) => p.lab, taglia: (p) => p.lab, coltiva: (p) => p.lab * 0.8 + 0.2 };
  for (const p of g) { if (p.me) continue; let b = 'coltiva', bs = -9; for (const k in vuole) { const manca = (vuole[k] - (conta[k] || 0)) / Math.max(1, vuole[k]); if (manca <= 0) continue; const s = manca * 1.2 + (piace[k]?.(p) ?? 0.5) + Math.min(1, (p.ab[k] || 0) / 60) + rnd(w) * 0.3; if (s > bs) { bs = s; b = k; } } p.me = b; conta[b] = (conta[b] || 0) + 1; }
}
// quanto un lavoro è "suo": gli altri li fa solo se si ha fame o se non c'è nessuno
export function voglia(v, p, a) { if (!p.me) return 1; const gc = v._gc ?? 2; if (affine(p.me, a)) return 3.4; if (a === 'raccogli' || a === 'coltiva' || a === 'caccia' || a === 'pesca') return gc < 0.8 ? 1.2 : gc < 1.5 ? 0.6 : 0.22; return p.me === 'combatti' ? 0.12 : 0.22; }
export const armato = (w, v) => { if (!haMestieri(v)) return null; const l = soldati(w, v); return l.length >= 5 ? new Set(l) : null; }; // null: qui combatte ancora chi può
export function postoDi(w, R, v, me) { const M = (w._.pme ||= new Map()), k = v.id + me; let q = M.get(k); if (!q || w.t - q.t > 480) { const r = POSTI[me]; q = { t: w.t, l: r ? w.edifici.filter((e) => e.v === v.id && e.fatto && r.test(e.k)) : [] }; M.set(k, q); } return q.l; }
