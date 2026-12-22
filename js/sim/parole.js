// L'italiano dei nomi: articoli e preposizioni, dati nome e genere.
const imp = (s) => /^(s[^aeiou]|z|gn|ps|pn|x|y)/i.test(s), voc = (s) => /^[aeiou]/i.test(s);
export const un = (d) => (d.sesso === 'f' ? (voc(d.nome) ? "un'" : 'una ') : imp(d.nome) ? 'uno ' : 'un ') + d.nome;
export const il = (d) => (voc(d.nome) ? "l'" : d.sesso === 'f' ? 'la ' : imp(d.nome) ? 'lo ' : 'il ') + d.nome;
export const primo = (d) => (d.sesso === 'f' ? 'la prima ' : 'il primo ') + d.nome;
const pl = (d, f, g, i) => (d.sesso === 'f' ? f : voc(d.plurale) || imp(d.plurale) ? g : i) + ' ' + d.plurale;
export const i = (d) => pl(d, 'le', 'gli', 'i');
export const dei = (d) => pl(d, 'delle', 'degli', 'dei');
export const nei = (d) => pl(d, 'nelle', 'negli', 'nei');
export const al = (d) => (voc(d.nome) ? "all'" : d.sesso === 'f' ? 'alla ' : imp(d.nome) ? 'allo ' : 'al ') + d.nome;
export const Su = (s) => s[0].toUpperCase() + s.slice(1);
// il genere di un edificio dal nome, quando il pacchetto non lo dice
const FEM = new Set(['fornace', 'torre', 'stazione', 'università', 'centrale', 'fonderia', 'cattedrale', 'gru', 'torri', 'arnie']);
const PLUR = new Set(['studi', 'torri', 'bagni', 'grandi', 'pompieri', 'arnie']); export const plurale = (nome) => PLUR.has(nome.split(' ')[0].toLowerCase());
export const genere = (nome) => { const p = nome.split(' ')[0].toLowerCase(); if (/^grande /i.test(nome)) return genere(nome.slice(7)); return FEM.has(p) || /a$/.test(p) ? 'f' : 'm'; };
export const minuscolo = (d) => ({ ...d, nome: d.nome[0].toLowerCase() + d.nome.slice(1), sesso: d.sesso || genere(d.nome) });
