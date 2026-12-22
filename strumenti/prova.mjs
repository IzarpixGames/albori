// Fa vivere dei mondi senza grafica e dice com'è andata: node strumenti/prova.mjs [anni] [quanti mondi]
import { pacchetti } from './carica.mjs';
import { creaRegistro } from '../js/sim/registro.js';
import { creaMondo, tick, congela, scongela } from '../js/sim/mondo.js';
import { ANNO, anno } from '../js/sim/base.js';
const anni = +process.argv[2] || 150, quanti = +process.argv[3] || 4, R = creaRegistro(pacchetti(false));
for (let k = +(process.env.DA || 0); k < +(process.env.DA || 0) + quanti; k++) {
  let w = creaMondo(R, { nome: 'prova' + k, semeTerra: 100 + k * 7, semeFato: 5000 + k * 31, modo: 'divino' }); const t0 = performance.now();
  console.log(`\n=== mondo ${k} (${w.forma}, ${w.climaBase}) nodi ${w.nodi.length} bestie ${w.bestie.length}`);
  for (let a = 0; a < anni; a++) { for (let i = 0; i < ANNO; i++) tick(w, R); if (a === 20) w = scongela(JSON.parse(JSON.stringify(congela(w))), R); if ([1, 2, 5, 10, 20, 35, 50, 75, 100, 150, 200, 300, 400, 500, 700, 900].includes(a + 1)) console.log(`anno ${a + 1}: pop ${w.gente.length} vill ${w.villaggi.filter((v) => w._.pop.get(v.id)?.length).length} scoperte ${Object.keys(w.primi).length} bestie ${w.bestie.length} era ${Math.max(...w.villaggi.map((v) => v.era))} alberi ${w.nodi.filter((n) => R.nodi[n.k].albero && !n.cep).length}`); }
  console.log('nati', w.contati.nati, 'morti', w.contati.morti, JSON.stringify(w.contati.cause), 'mare', w.contati.mare || 0);
  { const n = w.villaggi.filter((v) => w._.pop.get(v.id)?.length).map((v) => [v.nome, v.cul, Object.keys(v.sa).length, w._.pop.get(v.id).length]); console.log('popoli:', n.map((q) => q.join(' ')).join(' | ')); const op = {}; for (const e of w.edifici) if (R.edifici[e.k].meraviglia || R.edifici[e.k].svago) (op[w._.vil.get(e.v)?.nome] ||= []).push(e.k + (e.fatto ? '' : '…')); console.log('opere:', JSON.stringify(op)); console.log('barche', w.barche.length, 'navi', w.mezzi.length, 'vie', Object.values(w.vie).map((q) => `${q.fatto}/${q.p?.length ?? '-'}:${q.pav}:${q.asf}`).join(' '), 'carri', w.carri.map((q) => q.k).join(' ')); }
  console.log('scoperte:', Object.entries(w.primi).map(([s, o]) => `${s}@${anno(w, o.t)}`).join(' ')); console.log('specie estinte:', Object.entries(w.specie).filter(([, s]) => s.fine).map(([s, o]) => `${s}@${anno(w, o.fine)}`).join(' '), '| nate:', Object.entries(w.specie).filter(([, s]) => s.padre).map(([s]) => s).join(' '));
  const el = performance.now() - t0; console.log(`tempo ${(el / 1000).toFixed(1)}s, ${(anni * ANNO / el).toFixed(1)} passi/ms, salvataggio ${(JSON.stringify(congela(w)).length / 1024).toFixed(0)} KB`);
  if (process.argv[4]) console.log(w.cronaca.filter((e) => e.p >= +process.argv[4]).slice(-45).map((e) => `[${anno(w, e.t)}] ${e.s}`).join('\n'));
}
