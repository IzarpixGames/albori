// Unisce i pacchetti di contenuti in un unico registro. Aggiungere un pacchetto = aggiungere cose scopribili al mondo.
import { CULTURE } from './culture.js';
const SEZ = ['risorse', 'nodi', 'edifici', 'ricette', 'scoperte', 'specie', 'eventi', 'tradizioni', 'mezzi', 'figure'];

export function creaRegistro(pacchetti) {
  const R = { pacchetti: [], ere: [] };
  for (const s of SEZ) R[s] = {};
  for (const p of pacchetti) {
    R.pacchetti.push({ id: p.id, nome: p.nome, descrizione: p.descrizione, presagio: p.presagio, scoperte: Object.keys(p.scoperte || {}) });
    for (const e of p.ere || []) R.ere.push(e);
    for (const s of SEZ) for (const [id, v] of Object.entries(p[s] || {})) {
      if (R[s][id] && R[s][id].pacchetto !== p.id) console.warn(`Pacchetto ${p.id}: ${s}.${id} sostituisce quello di ${R[s][id].pacchetto}`);
      R[s][id] = { ...v, id, pacchetto: p.id };
    }
  }
  // ritocchi: un pacchetto nuovo può cambiare un particolare di uno vecchio senza riscriverlo
  for (const p of pacchetti) for (const [s, l] of Object.entries(p.ritocchi || {})) for (const [id, v] of Object.entries(l)) { const q = s === 'ere' ? R.ere.find((e) => e.id === id) : R[s]?.[id]; if (q) Object.assign(q, v); }
  R.elScoperte = Object.values(R.scoperte); R.elEdifici = Object.values(R.edifici); R.elRicette = Object.values(R.ricette);
  R.elSpecie = Object.values(R.specie); R.elRisorse = Object.values(R.risorse); R.elNodi = Object.values(R.nodi); R.elEventi = Object.values(R.eventi);
  R.perAttivita = {}; // attività -> scoperte che ne possono nascere
  for (const s of R.elScoperte) for (const a of Object.keys(s.da || {})) (R.perAttivita[a] ||= []).push(s);
  R.centro = R.elEdifici.find((e) => e.centro).id;
  return R;
}

// Che cosa sblocca una scoperta (per il pannello delle scoperte e per la validazione)
export function sblocca(R, id) {
  const out = [];
  for (const e of R.elEdifici) if (e.serve === id) out.push(e.nome);
  for (const n of R.elNodi) if (n.serve === id) out.push(n.nome);
  for (const r of R.elRicette) if (r.serve === id) for (const f of Object.keys(r.fa)) out.push(R.risorse[f].nome);
  return [...new Set(out)];
}

export function controlla(pacchetti) { // usato da strumenti/valida.mjs
  const R = creaRegistro(pacchetti), err = [], OP = ['clima', 'siccita', 'effetto', 'malattia', 'arrivi', 'animali', 'eclissi', 'meteore', 'estinzione', 'patto', 'terremoto', 'alluvione', 'tempesta', 'tornado'];
  const c = (cond, m) => { if (!cond) err.push(m); };
  const ris = (o, dove) => { for (const k of Object.keys(o || {})) c(R.risorse[k], `${dove}: risorsa sconosciuta "${k}"`); };
  const cul = (l, d) => { for (const k of l || []) c(CULTURE[k], `${d}: cultura sconosciuta "${k}"`); };
  for (const n of R.elNodi) { c(n.sprite, `nodo ${n.id}: manca sprite`); if (!n.decoro) { c(n.attivita && n.da && n.lavoro > 0 && n.qta > 0, `nodo ${n.id}: servono attivita, da, lavoro, qta`); ris(n.da, `nodo ${n.id}`); } if (n.serve) c(R.scoperte[n.serve], `nodo ${n.id}: scoperta sconosciuta "${n.serve}"`); }
  for (const e of R.elEdifici) { c(e.dim && e.costo && e.lavoro >= 0, `edificio ${e.id}: servono dim, costo, lavoro`); ris(e.costo, `edificio ${e.id}`); if (e.serve) c(R.scoperte[e.serve], `edificio ${e.id}: scoperta sconosciuta "${e.serve}"`); for (const q of e.mezzi || (e.mezzo ? [e.mezzo] : [])) c(R.mezzi[q], `edificio ${e.id}: mezzo sconosciuto "${q}"`); if (e.svago) c(e.svago.g && e.svago.campo?.length === 4, `edificio ${e.id}: svago vuole g e campo [x0,y0,x1,y1]`); if (e.fino) c(R.scoperte[e.fino], `edificio ${e.id}: fino sconosciuto`); cul(e.cultura, `edificio ${e.id}`); }
  for (const m of Object.values(R.mezzi)) { for (const s of [].concat(m.serve || [], m.fino || [])) c(R.scoperte[s], `mezzo ${m.id}: scoperta sconosciuta "${s}"`); cul(m.cultura, `mezzo ${m.id}`); c(['acqua', 'terra', 'aria'].includes(m.via), `mezzo ${m.id}: via sbagliata`); }
  for (const f of Object.values(R.figure)) { c(f.nome?.length === 2 && f.compiti?.length && f.ere?.length === 2 && f.ogni > 0 && f.peso > 0, `figura ${f.id}: servono nome [m, f], ere, compiti, ogni, peso`); if (f.serve) c(R.scoperte[f.serve], `figura ${f.id}: scoperta sconosciuta "${f.serve}"`); if (f.poi) c(R.figure[f.poi] && R.figure[f.poi].ere[1] > f.ere[1], `figura ${f.id}: poi "${f.poi}" deve esistere e venire dopo`); for (const e of f.casa || []) c(R.edifici[e], `figura ${f.id}: casa sconosciuta "${e}"`); cul(f.cultura, `figura ${f.id}`); }
  for (const r of R.elRicette) { c(R.edifici[r.edificio], `ricetta ${r.id}: edificio sconosciuto`); ris(r.usa, `ricetta ${r.id}`); ris(r.fa, `ricetta ${r.id}`); if (r.serve) c(R.scoperte[r.serve], `ricetta ${r.id}: scoperta sconosciuta`); }
  for (const s of R.elScoperte) {
    c(s.costo > 0 && Object.keys(s.da || {}).length, `scoperta ${s.id}: servono costo e da`); cul(s.cultura, `scoperta ${s.id}`); c(s.racconto && s.descrizione, `scoperta ${s.id}: servono racconto e descrizione`);
    c(R.ere.some((e) => e.id === s.era), `scoperta ${s.id}: era sconosciuta`);
    for (const q of s.richiede || []) c(R.scoperte[q], `scoperta ${s.id}: richiede "${q}" che non esiste`);
    for (const v of s.visti || []) c(v[0] === '#' ? R.specie[v.slice(1)] : R.nodi[v], `scoperta ${s.id}: visti "${v}" non esiste`);
    const giro = (id, via) => { if (via.includes(id)) { err.push(`scoperta ${s.id}: requisiti in cerchio`); return; } for (const q of R.scoperte[id]?.richiede || []) giro(q, [...via, id]); }; giro(s.id, []);
  }
  for (const s of R.elSpecie) { ris(s.resa, `specie ${s.id}`); if (s.muta) c(R.specie[s.muta.in], `specie ${s.id}: muta in una specie sconosciuta`); if (s.serve) c(R.scoperte[s.serve], `specie ${s.id}: scoperta sconosciuta`); }
  for (const e of R.elEventi) for (const f of e.fa || []) { c(OP.includes(f.op), `evento ${e.id}: operazione sconosciuta "${f.op}"`); if (f.specie) c(R.specie[f.specie], `evento ${e.id}: specie sconosciuta`); }
  for (const x of [...R.elSpecie, ...Object.values(R.mezzi)]) c(x.nome && ['m', 'f'].includes(x.sesso), `${x.id}: servono nome e sesso (m o f), per gli articoli`);
  for (const x of R.elSpecie) c(x.plurale && x.sprite && x.vita > 0, `specie ${x.id}: servono plurale, sprite, vita`);
  for (const x of R.elScoperte) c(x.racconto && x.da && x.costo > 0, `scoperta ${x.id}: servono racconto, da, costo`);
  return { R, err };
}
