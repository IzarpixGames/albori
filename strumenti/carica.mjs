import fs from 'node:fs';
const D = new URL('../contenuti/', import.meta.url);
export function pacchetti(tutti = true) { const m = JSON.parse(fs.readFileSync(new URL('manifest.json', D))); return m.pacchetti.filter((p) => tutti || p.ingresso === 'subito').map((p) => JSON.parse(fs.readFileSync(new URL(p.file, D)))); }
