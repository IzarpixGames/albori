// Controlla che i pacchetti di contenuti siano scritti bene: npm run valida
import fs from 'node:fs';
import { pacchetti } from './carica.mjs';
import { controlla } from '../js/sim/registro.js';
const { R, err } = controlla(pacchetti()); const atl = JSON.parse(fs.readFileSync(new URL('../img/atlante.json', import.meta.url)));
{ const l = pacchetti(); for (let i = 1; i < l.length; i++) for (const e of controlla(l.slice(0, i)).err) err.push(`${l[i - 1].id}: usa cose di un pacchetto che viene dopo (il gioco lo scarterebbe): ${e}`); }
const sp = (s, d) => { if (s && !atl[s] && s !== 'campo') err.push(`${d}: disegno "${s}" non presente nell'atlante`); };
for (const k of ['nodi', 'edifici', 'specie', 'mezzi']) for (const v of Object.values(R[k])) sp(v.sprite, `${k}.${v.id}`); for (const v of Object.values(R.mezzi)) for (const k of ['fronte', 'schiena', 'sprite2']) sp(v[k], `mezzi.${v.id}.${k}`); for (const v of Object.values(R.risorse)) sp(v.icona, `risorse.${v.id}`);
console.log(err.length ? 'ERRORI:\n- ' + err.join('\n- ') : `Tutto in ordine: ${R.pacchetti.length} pacchetti, ${R.elScoperte.length} scoperte, ${R.elEdifici.length} edifici, ${R.elSpecie.length} specie, ${R.elEventi.length} eventi.`); process.exit(err.length ? 1 : 0);
