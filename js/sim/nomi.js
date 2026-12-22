// Ogni mondo ha una lingua sua: i nomi suonano diversi da storia a storia.
import { uno, ri, prob } from './base.js';
const CONS = ['m,n,l,r,t', 'k,t,r,g,d', 's,l,v,n,f', 'b,d,m,r,z', 'n,h,l,m,s', 't,k,n,sh,r', 'g,r,b,l,v', 'v,l,n,d,s'].map((s) => s.split(','));
const VOC = ['a,e,i,o', 'a,o,u,e', 'e,i,a,o', 'a,u,i,o'].map((s) => s.split(','));
const COD = ['', '', 'n', 'r', 'l', 's', 'm'];
export function creaLingua(w) { return { c: [...new Set([...uno(w, CONS), ...uno(w, CONS)])], v: uno(w, VOC), d: prob(w, 0.5) ? COD : ['', '', '', 'n'] }; }
const sill = (w, G) => uno(w, G.c) + uno(w, G.v) + (prob(w, 0.3) ? uno(w, G.d) : '');
const Maiu = (s) => s[0].toUpperCase() + s.slice(1);
export function nomePersona(w, sesso) {
  const G = w.lingua; let s = '';
  for (let k = 0; k < 14; k++) { s = Maiu(sill(w, G) + (prob(w, 0.35) ? sill(w, G) : '') + (sesso === 'f' ? uno(w, G.c) + uno(w, ['a', 'a', 'e', 'i']) : uno(w, ['r', 'n', 'k', 'm', 'l']) + uno(w, ['o', 'u', '', 'o', 'en']))); if (s.length >= 3 && s.length <= 8 && !w.gente.some((p) => p.nome === s)) break; }
  return s;
}
export function nomeLuogo(w) { const G = w.lingua; for (let k = 0; k < 20; k++) { const s = Maiu(sill(w, G) + sill(w, G) + uno(w, ['a', 'ora', 'un', 'ira', 'en', 'os', 'ea', 'eth', 'al'])); if (s.length < 10 && !w.villaggi.some((v) => v.nome === s)) return s; } return 'Terra ' + ri(w, 2, 99); }
export function nomeMondo() { const a = ['Alba', 'Terra', 'Valle', 'Riva', 'Brace', 'Lume', 'Prima', 'Notte', 'Radura', 'Eco'], b = ['di mezzo', 'del vento', 'lontana', 'delle felci', 'senza nome', 'dei due', 'color rame', 'che resta', 'di sale', 'dei giganti']; const r = (x) => x[Math.floor(Math.random() * x.length)]; return `${r(a)} ${r(b)}`; }
