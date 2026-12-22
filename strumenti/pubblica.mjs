// Porta il gioco dalla cartella di lavoro a quella che usa l'app: node strumenti/pubblica.mjs
// Prima controlla i contenuti; il manifesto arriva per ultimo, così un'app aperta non legge mai un aggiornamento a metà.
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const Q = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), A = path.join(process.env.ALBORI_DATI || path.join(os.homedir(), 'Library/Application Support/Albori'), 'gioco');
execFileSync(process.execPath, [path.join(Q, 'strumenti/valida.mjs')], { stdio: 'inherit' });
fs.mkdirSync(path.join(A, 'strumenti'), { recursive: true }); const no = (f) => !path.basename(f).startsWith('.');
for (const c of ['js', 'css', 'img', 'font', 'index.html', 'app.webmanifest', 'package.json', 'strumenti/serve.mjs']) fs.cpSync(path.join(Q, c), path.join(A, c), { recursive: true, filter: no });
fs.cpSync(path.join(Q, 'contenuti'), path.join(A, 'contenuti'), { recursive: true, filter: (f) => no(f) && path.basename(f) !== 'manifest.json' }); fs.copyFileSync(path.join(Q, 'contenuti/manifest.json'), path.join(A, 'contenuti/manifest.json'));
console.log('Pubblicato in ' + A);
