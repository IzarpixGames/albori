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
// i nomi dei mondi: qualche migliaio di combinazioni, e mai uno già usato (gia: quelli che ci sono)
const MF = ['Alba', 'Terra', 'Valle', 'Riva', 'Brace', 'Notte', 'Radura', 'Eco', 'Aurora', 'Collina', 'Foce', 'Luna', 'Pianura', 'Marea', 'Scintilla', 'Sponda', 'Quercia', 'Conchiglia', 'Nebbia', 'Primavera', 'Baia', 'Soglia'], MM = ['Lume', 'Faro', 'Sentiero', 'Mattino', 'Altopiano', 'Orizzonte', 'Fuoco', 'Porto', 'Nido', 'Giardino', 'Vento', 'Risveglio', 'Fiume', 'Ponte', 'Tramonto', 'Seme', 'Arcipelago', 'Bosco', 'Passo', 'Inizio'];
const MC = ['di mezzo', 'del vento', 'delle felci', 'senza nome', 'dei due', 'color rame', 'di sale', 'dei giganti', 'delle volpi', 'di cenere', 'del nord', 'dei sassi bianchi', 'delle lucciole', 'di miele', 'delle gru', 'senza fretta', 'del primo giorno', 'color corallo', 'dei lupi', 'delle maree', 'di vetro', 'del grano', 'delle stelle basse', 'dei mammut', 'di resina', 'senza ombra', 'delle barche', 'del tuono', 'di muschio', 'dei cervi', 'delle promesse', 'di neve', 'oltre il fiume', 'sotto la luna', 'in fondo al mare', 'delle querce', 'del temporale', 'dei ciliegi'], MA = [['lontana', 'lontano'], ['quieta', 'quieto'], ['dimenticata', 'dimenticato'], ['dorata', 'dorato'], ['ostinata', 'ostinato'], ['sommersa', 'sommerso'], ['gentile', 'gentile'], ['antica', 'antico'], ['nuova', 'nuovo'], ['selvatica', 'selvatico'], ['che resta', 'che resta'], ['che torna', 'che torna']];
export function nomeMondo(gia = []) { const r = (x) => x[Math.floor(Math.random() * x.length)], una = () => { const f = Math.random() < 0.5; return `${r(f ? MF : MM)} ${Math.random() < 0.72 ? r(MC) : r(MA)[f ? 0 : 1]}`; }; let n = una(); for (let i = 0; i < 40 && (n.length > 28 || gia.includes(n) || gia.some((g) => g.split(' ')[0] === n.split(' ')[0] && i < 20)); i++) n = una(); return n; }
