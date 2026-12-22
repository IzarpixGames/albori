// Controlla che i pacchetti di contenuti siano scritti bene: npm run valida
import fs from 'node:fs';
import { pacchetti } from './carica.mjs';
import { controlla } from '../js/sim/registro.js';
const { R, err } = controlla(pacchetti()); const atl = JSON.parse(fs.readFileSync(new URL('../img/atlante.json', import.meta.url)));
{ const l = pacchetti(); for (let i = 1; i < l.length; i++) for (const e of controlla(l.slice(0, i)).err) err.push(`${l[i - 1].id}: usa cose di un pacchetto che viene dopo (il gioco lo scarterebbe): ${e}`); }
const sp = (s, d) => { if (s && !atl[s] && s !== 'campo') err.push(`${d}: disegno "${s}" non presente nell'atlante`); };
for (const k of ['nodi', 'edifici', 'specie', 'mezzi']) for (const v of Object.values(R[k])) sp(v.sprite, `${k}.${v.id}`); for (const v of Object.values(R.mezzi)) for (const k of ['fronte', 'schiena', 'sprite2']) sp(v[k], `mezzi.${v.id}.${k}`); for (const v of Object.values(R.risorse)) sp(v.icona, `risorse.${v.id}`);
console.log(err.length ? 'ERRORI:\n- ' + err.join('\n- ') : `Tutto in ordine: ${R.pacchetti.length} pacchetti, ${R.elScoperte.length} scoperte, ${R.elEdifici.length} edifici, ${R.elSpecie.length} specie, ${R.elEventi.length} eventi.`); if (err.length) process.exit(1);
// un mondo salvato e riaperto deve essere identico: stessa terra, stessa gente, e poi lo stesso futuro
{ const { creaMondo, congela, scongela, tick } = await import('../js/sim/mondo.js'), { creaRegistro } = await import('../js/sim/registro.js'), G = creaRegistro(pacchetti()), a = creaMondo(G, { forma: 'continente', clima: 'vario', modo: 'divino', nome: 'prova', semeTerra: 5, semeFato: 7 }); for (let i = 0; i < 400; i++) tick(a, G);
  const b = scongela(JSON.parse(JSON.stringify(congela(a))), G), c = scongela(JSON.parse(JSON.stringify(congela(b))), G); if (a.terra.length !== b.terra.length || a.terra.some((t, i) => t !== b.terra[i]) || a.L !== b.L || a.gente.length !== b.gente.length) { console.error('Il mondo riaperto non è uguale a quello salvato.'); process.exit(1); } for (let i = 0; i < 400; i++) { tick(b, G); tick(c, G); } if (JSON.stringify(b.gente.map((p) => [p.x, p.y])) !== JSON.stringify(c.gente.map((p) => [p.x, p.y]))) { console.error('Due copie dello stesso mondo prendono strade diverse.'); process.exit(1); } console.log('Salvataggio: identico.'); }
