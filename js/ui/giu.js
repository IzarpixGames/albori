// Giù nel mondo: la vista ravvicinata, i comandi, lo zaino e i pulsanti di chi si è calato fra i Favilli. Le regole stanno in sim/giocatore.js.
import * as G from '../sim/giocatore.js'; import { eta, lim } from '../sim/base.js'; import { COLORI } from './disegno.js'; import { escape as E, pensiero } from './testi.js'; import { gen } from '../sim/favilli.js';

const $ = (s) => document.querySelector(s), RISPOSTE = { pieno: 'Lo zaino è pieno.', poco: 'Qui ti ascoltano ancora poco. Aiuta, costruisci, caccia: la voce gira.', capo: 'Adesso guidi tu. Al Braciere puoi governare.', no: 'Non se la sente. Magari più avanti.', viene: 'Viene con te.', dentro: 'Hai trovato un posto.', manca: 'Manca il materiale.', posto: 'Qui non c\'è posto.', lontano: 'Troppo lontano dal villaggio.', vicino: 'Troppo vicino a un altro popolo.', troppi: 'Il mondo è già pieno di popoli.' };
const BUONI = new Set(['capo', 'viene', 'dentro']), ZITTI = new Set(['posato']);
const VELOCI = [0, 1, 2, 3, 5];

// q: { w(), R(), ui, dis, cam(), ic, info, avviso, velocita, barra, seleziona, sporco }
export function creaGiu(q) {
  const box = $('#giu'), leva = $('#leva'); let lista = [], costr = false, ultH = '', detto = null, mani = { x: 0, y: 0 }, tasto = { x: 0, y: 0 }, zoom0 = 0;
  const io = () => G.guidato(q.w()), attivo = () => !!q.w()?.giu;
  const di = (r) => { if (r === true || ZITTI.has(r)) { q.sporco(); return; } if (RISPOSTE[r]) { if (BUONI.has(r)) q.sporco(); q.avviso({ k: 'guida', p: 2, s: RISPOSTE[r] }); } };

  // ---- entrare e uscire ----
  function entra(piano) { const p = io(); if (!p) return; const c = q.cam(); q.ui.segui = false; q.ui.volo = null; q.ui.evento = null; q.ui.regia = null; $('#seguito').hidden = $('#eventi').hidden = true; q.seleziona(null); $('#gioco').classList.add('giu'); box.hidden = false; leva.hidden = !matchMedia('(pointer:coarse)').matches; costr = false; ultH = ''; detto = null; zoom0 = 2.5 * q.ui.dpr; if (!piano || Math.hypot(c.x - p.x, c.y - p.y) > 60) { c.x = p.x; c.y = p.y; } q.velocita(1); disegnaHud(true); }
  function esci() { const w = q.w(); if (!w) return; G.risali(w); fuori(); q.ui.volo = null; q.sporco(); q.velocita(1); q.barra(); }
  function fuori() { $('#gioco').classList.remove('giu'); box.hidden = leva.hidden = true; ultH = ''; mani = { x: 0, y: 0 }; tasto = { x: 0, y: 0 }; const w = q.w(); if (w) w._.mano = null; }

  function finestra() {
    const w = q.w(), d = $('#finestra'), l = G.popoli(w), mio = w._.id.get(w.mio), S = { v: l[0]?.id || 0, s: Math.random() < 0.5 ? 'f' : 'm' };
    d.innerHTML = `<h2>Scendi nel mondo ${q.info('Diventi un Favillo: hai fame, invecchi, puoi farti una famiglia e morire. Cammini con le frecce o WASD, oppure toccando dove vuoi andare; la barra spaziatrice fa la prima azione, i numeri le altre. Finché sei giù, a gioco chiuso il mondo ti aspetta. Quando torni su, il personaggio va avanti da solo.')}</h2>
      ${mio && !mio.morto ? `<button class="torna" data-torna><span class="faccia">${q.ic(q.dis.spGente(w, q.R(), mio), 44)}</span><span><b>Torna a essere ${E(mio.nome)}</b>${Math.floor(eta(w, mio))} anni, ${E(luogo(w, mio))}</span></button><label class="campo">Oppure ricomincia</label>` : ''}
      <div class="chi"><input type="text" id="gn" maxlength="18" placeholder="Nome" aria-label="Nome" autocomplete="off"><div class="modi sesso">${[['f', 'Favilla'], ['m', 'Favillo']].map(([k, n]) => `<button data-s="${k}">${n}</button>`).join('')}</div></div>
      <label class="campo">Con chi stai</label><div class="scelta-popoli"><button data-pv="0" style="--c:var(--crema)"><b>Per conto mio</b><span>Parti da dove stai guardando</span></button>${l.map((v) => `<button data-pv="${v.id}" style="--c:${COLORI[v.colore]}"><b>${E(v.nome)}</b><span>${E(q.R().ere[v.era].nome)}, ${w._.pop.get(v.id).length}</span></button>`).join('')}</div>
      <div class="piede"><button class="piccolo" data-no>Annulla</button><button class="grande" data-si>Scendi</button></div>`;
    const segna = () => { d.querySelectorAll('[data-s]').forEach((b) => b.classList.toggle('si', b.dataset.s === S.s)); d.querySelectorAll('[data-pv]').forEach((b) => b.classList.toggle('si', +b.dataset.pv === S.v)); }; segna();
    d.querySelectorAll('[data-s]').forEach((b) => (b.onclick = () => { S.s = b.dataset.s; segna(); })); d.querySelectorAll('[data-pv]').forEach((b) => (b.onclick = () => { S.v = +b.dataset.pv; segna(); })); d.querySelector('[data-no]').onclick = () => d.close();
    const t = d.querySelector('[data-torna]'); if (t) t.onclick = () => { d.close(); if (G.incarna(w, mio)) entra(); };
    d.querySelector('[data-si]').onclick = () => { const c = q.cam(), p = G.scendi(w, q.R(), { v: S.v, s: S.s, nome: $('#gn').value.trim(), x: c.x, y: c.y }); d.close(); if (!p) return q.avviso({ k: 'potere', p: 2, s: 'Qui non si riesce a scendere.' }); entra(); q.sporco(); }; d.showModal(); d.querySelector('[data-si]').focus();
  }
  const luogo = (w, p) => (p.v === G.SOLO ? 'per conto suo' : w._.vil.get(p.v)?.nome || '');
  // alla fine di una vita si può continuare con un figlio
  function fine() {
    const w = q.w(), f = w.finita; fuori(); w.finita = null; q.velocita(q.ui.vel || 1); q.barra(); if (!f) return; const figli = w.gente.filter((p) => !p.morto && (p.ma === f.id || p.pd === f.id) && eta(w, p) >= 8).slice(0, 6), e = [...w.cronaca].reverse().find((x) => x.k === 'morte' && x.chi === f.id), d = $('#finestra');
    d.innerHTML = `<h2>${E(f.nome)} se n'è ${f.s === 'f' ? 'andata' : 'andato'}</h2><p>${E(e?.s || `${f.nome} muore a ${f.e} anni.`)}</p>${figli.length ? `<label class="campo">Continua con</label><div class="scelta-popoli">${figli.map((p) => `<button data-f="${p.id}"><b>${E(p.nome)}</b><span>${gen(p, 'figlio', 'figlia')}, ${Math.floor(eta(w, p))} anni</span></button>`).join('')}</div>` : ''}<div class="piede"><button class="piccolo" data-no>Guarda dall'alto</button><button class="piccolo si" data-nuovo>Ricomincia</button></div>`;
    d.querySelector('[data-no]').onclick = () => d.close(); d.querySelector('[data-nuovo]').onclick = () => { d.close(); finestra(); }; d.querySelectorAll('[data-f]').forEach((b) => (b.onclick = () => { d.close(); const p = w._.id.get(+b.dataset.f); if (G.incarna(w, p)) { entra(); q.sporco(); } })); if (!d.open) d.showModal();
  }

  function vivi(p) { if (G.incarna(q.w(), p)) { entra(); q.sporco(); } }

  // ---- comandi ----
  const mano = () => { const w = q.w(); if (!w?.giu) return; const x = tasto.x || mani.x, y = tasto.y || mani.y, fermo = !x && !y; if (!fermo && costr) { costr = false; disegnaHud(true); } if (!fermo && q.ui.vel === 0) q.velocita(1); w._.mano = fermo ? null : { dx: x, dy: y }; };
  function tasti(giu) { const a = (...k) => k.some((n) => giu.has(n)); tasto = { x: (a('arrowright', 'd') ? 1 : 0) - (a('arrowleft', 'a') ? 1 : 0), y: (a('arrowdown', 's') ? 1 : 0) - (a('arrowup', 'w') ? 1 : 0) }; mano(); }
  function premi(a) {
    const w = q.w(), p = io(); if (!p || !a) return; if (q.ui.vel === 0) q.velocita(1); if (a.id === 'governa') { const e = w._.ed.get(a.b); return e && q.seleziona(e, 'e'); }
    if (a.id === 'parla') { const o = w._.id.get(a.b); if (o) detto = { chi: o.id, s: frase(w, p, o), t: performance.now() }; } di(G.fa(w, q.R(), p, a)); disegnaHud(true);
  }
  // un tasto: vero se è servito qui
  function tastoGiu(e) { if (!attivo()) return false; const k = e.key.toLowerCase(); if (e.code === 'Space' || k === 'e' || k === 'enter') { e.preventDefault(); if (!e.repeat) premi(lista[0]); return true; } if (k >= '1' && k <= '9') { premi(lista[+k - 1]); return true; } if (k === 'c') { costr = !costr; disegnaHud(true); return true; } if (k === 'p') { q.velocita(q.ui.vel ? 0 : 1); return true; } if (k === 'escape') { if (costr) { costr = false; disegnaHud(true); } else if (q.ui.scelto) q.seleziona(null); else if (q.ui.nudo) return false; return true; } return false; }
  // si tocca una cosa: ci si va e la si usa. Si tocca il prato: ci si cammina
  function tocca(mx, my, x, y) {
    const w = q.w(), R = q.R(), p = io(); if (!p) return; if (q.ui.vel === 0) q.velocita(1); const C = { p: 'gente', b: 'bestia', e: 'casa' }, h = q.dis.colpisci(mx, my); let a = null; const st = (w.strani || []).filter((s) => Math.hypot(s.x - x, s.y - 0.5 - y) < 1.3)[0]; if (st) a = G.azioniSu(w, R, p, 'strano', st)[0];
    if (!a && h && C[h.k] && h.o !== p) a = G.azioniSu(w, R, p, C[h.k], h.o).find((z) => !z.male); if (!a) { let n = null, bd = 1.5; for (const o of w._.nodoA.values()) { if (Math.abs(o.x + 0.5 - x) > 2 || Math.abs(o.y - y) > 3) continue; const alto = R.nodi[o.k]?.albero ? 0.9 : 0.1, d = Math.hypot(o.x + 0.5 - x, (o.y + 0.5 - alto - y) * 0.75); if (d < bd) { bd = d; n = o; } } if (n) a = G.azioniSu(w, R, p, 'nodo', n)[0]; }
    if (a?.id === 'parla') { const o = w._.id.get(a.b); detto = { chi: o.id, s: frase(w, p, o), t: 0 }; } const r = a ? G.manda(w, R, p, a) : G.manda(w, R, p, { x, y }); q.ui.meta = r ? { x, y, t: performance.now() } : null; if (typeof r === 'string') di(r);
  }
  // la levetta per il dito
  { let id = null; const m = (e) => { const r = leva.getBoundingClientRect(), x = (e.clientX - r.left - r.width / 2) / (r.width / 2), y = (e.clientY - r.top - r.height / 2) / (r.height / 2), d = Math.hypot(x, y), k = d > 1 ? 1 / d : 1; mani = d < 0.18 ? { x: 0, y: 0 } : { x: x * k, y: y * k }; leva.firstElementChild.style.transform = `translate(${x * k * 32}px,${y * k * 32}px)`; mano(); }, via = (e) => { if (e.pointerId !== id) return; id = null; mani = { x: 0, y: 0 }; leva.firstElementChild.style.transform = ''; mano(); };
    leva.addEventListener('pointerdown', (e) => { id = e.pointerId; leva.setPointerCapture(id); m(e); }); leva.addEventListener('pointermove', (e) => e.pointerId === id && m(e)); leva.addEventListener('pointerup', via); leva.addEventListener('pointercancel', via); }

  // ---- quello che dice la gente ----
  function frase(w, p, o) {
    const l = o.leg?.[p.id] || 0, v = w._.vil.get(o.v), R = q.R(), c = [], r = (...a) => c.push(...a); if (eta(w, o) < 3) return 'Ga.'; if (o.pa === p.id) r('Torni per cena?', 'Resta ancora un po\'.', 'Stavo pensando a te.'); else if (o.ma === p.id || o.pd === p.id) r('Mi porti con te?', 'Guarda che cosa ho trovato!'); else if (l < -20) return 'Con te non ci parlo.'; else if (l < 6) r(p.v === o.v ? 'Sei di qui, adesso? Allora prendi un posto.' : 'Non ti ho mai visto da queste parti.'.replace('visto', gen(p, 'visto', 'vista')), 'Tu da dove vieni?'); else if (l > 45) r(`${p.nome}! Speravo di vederti.`, 'Con te andrei anche lontano.'); else r(`Ciao, ${p.nome}.`);
    if (v && o.v !== G.SOLO) { const gu = Object.entries(w.guerre || {}).find(([, g]) => !g.fine && (g.a === v.id || g.b === v.id)); if (gu) { const n = w._.vil.get(gu[1].a === v.id ? gu[1].b : gu[1].a)?.nome; if (n) r(`Siamo in guerra con ${n}. Non allontanarti.`); } if ((v._gc ?? 2) < 0.6) r('Le scorte sono quasi finite.', 'Se trovi da mangiare, portane.'); if (v.idea) r(`${v.idea.nome} ha in testa qualcosa di strano. Vai a dare una mano.`); const g = w._.id.get(v.capo); if (g && g !== o && g !== p) r(`Qui la voce che conta è quella di ${g.nome}.`); if (v.piano && R.edifici[v.piano.k]) r(`Vogliamo costruire: ${R.edifici[v.piano.k].nome.toLowerCase()}. Serve materiale.`); if (v.leggende?.length) r(v.leggende.at(-1).s); }
    const pe = pensiero(w, R, o); if (pe) c.push(pe, pe); return c[Math.random() * c.length | 0];
  }

  // ---- pannello in basso ----
  function disegnaHud(forza) {
    const w = q.w(), R = q.R(), p = io(); if (!p) return; const v = w._.vil.get(p.v); lista = p.st === 'dorme' ? [] : G.azioni(w, R, p).slice(0, 7);
    const zaino = Object.entries(p.sacco || {}).filter(([r, n]) => n >= 0.5 && R.risorse[r]).map(([r, n]) => `<span title="${E(R.risorse[r].nome)}">${q.ic(R.risorse[r].icona, 22)}${Math.round(n)}</span>`).join(''), tot = Math.round(G.peso(p)), max = G.posto(w, p);
    const cos = costr ? `<div class="costruire"><button class="x" data-chiudi aria-label="Chiudi">×</button><div class="lista">${p.v === G.SOLO ? `<button data-fonda><b>Fonda un villaggio</b><span>${q.ic('stendardo', 20)}Un fuoco tutto tuo</span></button>` : ''}${G.costruibili(w, R, p).map((c) => `<button data-c="${c.d.id}" class="${c.costo.every((x) => x.ho >= x.q) ? '' : 'manca'}"><b>${E(c.d.nome)}</b><span>${c.costo.map((x) => `<i class="${x.ho >= x.q ? '' : 'no'}" title="${E(R.risorse[x.r]?.nome || x.r)}">${q.ic(R.risorse[x.r]?.icona, 20)}${Math.min(x.ho, x.q)}/${x.q}</i>`).join('')}</span></button>`).join('')}</div></div>` : '';
    const h = `${cos}<div class="fare">${lista.map((a, i) => `<button data-a="${i}" class="${i ? '' : 'primo'} ${a.male ? 'male' : ''}">${q.ic(q.dis.a[a.ic] ? a.ic : 'u_lavoro', 30)}<span><b>${E(a.nome)}</b>${a.su ? E(a.su[0].toUpperCase() + a.su.slice(1)) : ''}</span><kbd>${i ? i + 1 : 'Spazio'}</kbd></button>`).join('') || (p.st === 'dorme' ? `<button data-sveglia class="primo">${q.ic('u_sole', 30)}<span><b>Svegliati</b></span></button>` : '')}</div>
      <div class="corpo-giu"><div class="ritr">${q.ic(q.dis.spGente(w, R, p), 58)}</div><div class="dati"><div class="nome"><b>${E(p.nome)}</b><span>${Math.floor(eta(w, p))} anni, ${E(luogo(w, p))}${v?.capo === p.id && v.gov ? ', al comando' : ''}</span></div><div class="barre"><span>Salute</span><div class="barra"><i style="width:${Math.round(lim(p.hp, 0, 100))}%;background:${p.hp < 40 ? 'var(--rosso)' : 'var(--acqua)'}"></i></div><span>Sazietà</span><div class="barra"><i style="width:${Math.round(100 - p.fame)}%;background:${p.fame > 80 ? 'var(--rosso)' : 'var(--brace)'}"></i></div></div></div>
      <div class="zaino"><small>Zaino ${tot}/${max}</small><div>${zaino}</div></div><div class="su"><button class="piccolo ${costr ? 'si' : ''}" data-costr>Costruisci</button>${p.v !== G.SOLO ? '<button class="piccolo" data-parti>Vai per conto tuo</button>' : ''}<button class="piccolo" data-su>Torna su</button></div></div>`;
    if (h === ultH && !forza) return; if (h === ultH) return; const st = box.querySelector('.lista')?.scrollTop || 0; ultH = h; box.innerHTML = h; const l = box.querySelector('.lista'); if (l) l.scrollTop = st;
  }
  // si agisce appena il dito tocca: i pulsanti cambiano spesso, e un clic lento cadrebbe nel vuoto
  box.addEventListener('pointerdown', (e) => {
    const b = e.target.closest('button'); if (!b || e.button) return; e.preventDefault(); const w = q.w(), R = q.R(), p = io(), D = b.dataset; if (!p) return; if (D.a) return premi(lista[+D.a]); if ('sveglia' in D) { G.risveglia(p); return disegnaHud(true); } if ('su' in D) return esci(); if ('costr' in D || 'chiudi' in D) { costr = 'costr' in D ? !costr : false; return disegnaHud(true); }
    if (D.c) { const r = G.costruisci(w, R, p, D.c); if (r === true) costr = false; di(r); return disegnaHud(true); } if ('parti' in D) return chiedi('Lasci il tuo popolo?', 'Chi hai sposato viene con te. Potrai farti accettare da un altro popolo, o fondarne uno.', 'Parti', () => { G.parti(w, R, p); q.sporco(); disegnaHud(true); });
    if ('fonda' in D) { costr = false; return chiedi('Come si chiama?', '<input type="text" id="gv" maxlength="18" placeholder="Nome del villaggio" aria-label="Nome del villaggio" autocomplete="off">', 'Fonda', () => { di(G.fonda(w, R, p, $('#gv').value.trim())); disegnaHud(true); }); }
  });
  function chiedi(t, s, si, fai) { const d = $('#finestra'); d.innerHTML = `<h2>${t}</h2><p>${s}</p><div class="piede"><button class="piccolo" data-no>Annulla</button><button class="piccolo si" data-si>${si}</button></div>`; d.querySelector('[data-no]').onclick = () => d.close(); d.querySelector('[data-si]').onclick = () => { fai(); d.close(); }; d.showModal(); }

  // ---- a ogni fotogramma ----
  function passo(dt) { // la vista gli sta addosso
    const w = q.w(); if (!w.giu) { if (!box.hidden) w.finita ? fine() : fuori(); return; } const p = io(); if (!p) return; const o = q.dis.pos.get(p.id) || p, c = q.cam(), k = 1 - Math.exp(-dt * 9), alto = box.offsetHeight * q.ui.dpr / 64 / c.z * 0.55; c.x += (o.x - c.x) * k; c.y += (o.y - 0.7 + alto - c.y) * k; if (zoom0) { c.z += (zoom0 - c.z) * (1 - Math.exp(-dt * 3.2)); if (Math.abs(c.z - zoom0) < 0.02) zoom0 = 0; } if (q.dis.nf % 8 === 0) disegnaHud();
  }
  function disegna() { // la freccia su chi si guida, un segno su quello che si può usare, le parole
    const w = q.w(), p = io(); if (!p) return; const c = q.cam(), g = q.dis.g, W = q.dis.cv.width, H = q.dis.cv.height, dpr = q.ui.dpr, X = (x) => (x - c.x) * 32 * c.z + W / 2, Y = (y) => (y - c.y) * 32 * c.z + H / 2, t = performance.now(), P = (o) => q.dis.pos.get(o.id) || o; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; const u = Math.max(1, Math.round(1.5 * dpr));
    const m = q.ui.meta; if (m && p.via && t - m.t < 6000) { const r = (6 + Math.sin(t / 150) * 1.5) * u; g.strokeStyle = '#ffb765'; g.lineWidth = u * 1.4; g.beginPath(); g.ellipse(X(m.x), Y(m.y), r, r * 0.5, 0, 0, 7); g.stroke(); }
    const a = lista[0], o = a?.c && { nodo: w._.nodo, bestia: w._.be, gente: w._.id, casa: w._.ed }[a.c]?.get(a.b); if (o) { const po = P(o), l = a.c === 'nodo' ? [o.x + 0.5, o.y + 0.75, 0.55] : a.c === 'casa' ? [o.x + o.w / 2, o.y + o.h, o.w / 2] : [po.x, po.y + 0.05, 0.5], x = X(l[0]), y = Y(l[1]), r = l[2] * 32 * c.z; g.strokeStyle = '#fff1dc'; g.globalAlpha = 0.75; g.lineWidth = u * 1.3; g.setLineDash([5 * u, 4 * u]); g.lineDashOffset = -t / 60; g.beginPath(); g.ellipse(x, y, r, r * 0.38, 0, 0, 7); g.stroke(); g.setLineDash([]); g.globalAlpha = 1; }
    const s = P(p), cd = q.dis.cand?.find((z) => z[4] === p), cima = cd ? cd[1] - cd[2] : Y(s.y - 1.7), x = Math.round(X(s.x)), y = Math.round(cima - 15 * dpr + Math.sin(t / 260) * 2 * dpr); if (!p.dentro) { g.fillStyle = '#21122f'; for (let i = 0; i < 5; i++) g.fillRect(x - (5 - i) * u, y + i * u - u, (5 - i) * 2 * u, u * 3); g.fillStyle = '#ff7a45'; for (let i = 0; i < 4; i++) g.fillRect(x - (4 - i) * u, y + i * u, (4 - i) * 2 * u, u); }
    if (detto) { const d = w._.id.get(detto.chi); if (!detto.t && d?.st === 'parla') detto.t = t; if (!d || d.morto || (detto.t && t - detto.t > 5200)) detto = null; else if (detto.t) fumetto(g, detto.s, X(P(d).x), (q.dis.cand?.find((z) => z[4] === d)?.[1] ?? Y(P(d).y - 1)) - 34 * dpr, dpr, W); } g.restore();
  }
  function fumetto(g, s, x, y, dpr, W) { const z = 16 * dpr; g.font = `500 ${z}px Alegreya Sans`; g.textAlign = 'center'; g.textBaseline = 'middle'; const r = ['']; for (const n of s.split(' ')) { const c = (r.at(-1) + ' ' + n).trim(); if (g.measureText(c).width > 250 * dpr && r.at(-1)) r.push(n); else r[r.length - 1] = c; } const l = Math.max(...r.map((n) => g.measureText(n).width)) + 22 * dpr, h = r.length * z * 1.2 + 14 * dpr, u = 2 * dpr; x = lim(x, l / 2 + 8 * dpr, W - l / 2 - 8 * dpr); y = Math.max(h + 90 * dpr, y); g.fillStyle = '#2a1540'; g.fillRect(x - l / 2 - u, y - h, l + u * 2, h); g.fillRect(x - l / 2, y - h - u, l, h + u * 2); g.fillStyle = '#fff4e2'; g.fillRect(x - l / 2, y - h, l, h); g.fillRect(x - 4 * dpr, y + u, 8 * dpr, 4 * dpr); g.fillStyle = '#3b2150'; r.forEach((n, i) => g.fillText(n, x, y - h + 7 * dpr + z * 1.2 * (i + 0.55))); }
  return { attivo, vivi, entra, esci, fuori, finestra, tasti, tastoGiu, tocca, passo, disegna, veloci: VELOCI, dorme: () => attivo() && io()?.st === 'dorme', zoomato: () => (zoom0 = 0) };
}
