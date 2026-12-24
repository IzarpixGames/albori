// Suoni, ambiente e musica: tutto fatto di note e di rumore, senza file e senza rete.
let C = null, B = null, N = null, acceso = true, conMusica = true, giro = 0; const corde = new Map(), ultimi = new Map();
const hz = (m) => 440 * 2 ** ((m - 69) / 12), caso = Math.random, lim = (v, a, b) => (v < a ? a : v > b ? b : v);

export function accendi(si, mus = true) { acceso = si; conMusica = mus; if (!B) return; const t = C.currentTime; B.fx.gain.setTargetAtTime(si ? 1 : 0, t, 0.05); B.amb.gain.setTargetAtTime(si ? 1 : 0, t, 0.1); B.mus.gain.setTargetAtTime(mus ? 0.62 : 0, t, 0.2); }
export function sveglia() { if (C) { if (C.state !== 'running') C.resume(); return; } const A = window.AudioContext || window.webkitAudioContext; if (!A) return; monta(new A()); giro = setInterval(battito, 160); }
if (typeof document !== 'undefined') { for (const e of ['pointerdown', 'keydown']) addEventListener(e, () => C && C.state !== 'running' && !document.hidden && C.resume(), true); document.addEventListener('visibilitychange', () => { if (C) document.hidden ? C.suspend() : C.resume(); }); }

// il banco: effetti, ambiente e musica, un'eco comune e un freno perché niente gracchi
export function monta(ctx) {
  C = ctx; const G = (v, a) => { const g = C.createGain(); g.gain.value = v; if (a) g.connect(a); return g; }, freno = C.createDynamicsCompressor(); freno.threshold.value = -16; freno.ratio.value = 5; freno.attack.value = 0.004; freno.release.value = 0.18; const su = G(0.85, C.destination); freno.connect(su);
  B = { fx: G(acceso ? 1 : 0, freno), amb: G(acceso ? 1 : 0, freno), mus: G(conMusica ? 0.62 : 0, freno) };
  const n = Math.floor(C.sampleRate * 1.9), ir = C.createBuffer(2, n, C.sampleRate); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let v = 0; for (let i = 0; i < n; i++) { v = v * 0.55 + (caso() * 2 - 1) * 0.45; d[i] = v * Math.exp(-i / n * 6.5); } }
  const eco = C.createConvolver(); eco.buffer = ir; B.ecoFx = G(1, eco); B.ecoMus = G(1, eco); const ef = G(0.5, freno); eco.connect(ef);
  N = C.createBuffer(1, C.sampleRate * 2, C.sampleRate); { const d = N.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = caso() * 2 - 1; }
  // i fondi che durano: pioggia, vento, mare, motore
  const anello = (tipo, f, q) => { const s = C.createBufferSource(), l = C.createBiquadFilter(), g = G(0, B.amb); s.buffer = N; s.loop = true; l.type = tipo; l.frequency.value = f; l.Q.value = q; s.connect(l).connect(g); s.start(0, caso() * 1.5); return { g: g.gain, l }; }, onda = (f, k, a) => { const o = C.createOscillator(), g = G(k, a); o.frequency.value = f; o.connect(g); o.start(); };
  B.pioggia = anello('lowpass', 1500, 0.3); B.vento = anello('bandpass', 420, 0.8); onda(0.13, 190, B.vento.l.frequency); B.mare = anello('lowpass', 520, 0.2); onda(0.11, 260, B.mare.l.frequency);
  const m = G(0, B.amb), l = C.createBiquadFilter(); l.type = 'lowpass'; l.frequency.value = 340; l.connect(m); B.toni = [1, 1.503, 0.5].map((k) => { const o = C.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 58 * k; o.connect(l); o.start(); return [o, k]; }); B.motore = m.gain;
}

// ---- mattoni ----
function uscita(o = {}) { const g = C.createGain(); g.gain.value = o.v ?? 1; let u = g; if (o.pan && C.createStereoPanner) { u = C.createStereoPanner(); u.pan.value = lim(o.pan, -0.8, 0.8); g.connect(u); } u.connect(o.b || B.fx); if (o.eco) { const e = C.createGain(); e.gain.value = o.eco; g.connect(e).connect(B.ecoFx); } return g; }
function rumore(a, t, d, v, tipo, f, f2, q = 0.7, su = 0.002) { const s = C.createBufferSource(), l = C.createBiquadFilter(), g = C.createGain(); s.buffer = N; s.loop = true; l.type = tipo; l.Q.value = q; l.frequency.setValueAtTime(f, t); if (f2) l.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + su); g.gain.exponentialRampToValueAtTime(0.0001, t + d); s.connect(l).connect(g).connect(a); s.start(t, caso() * 1.5); s.stop(t + d + 0.02); }
function tono(a, t, d, v, f, f2, tipo = 'sine', su = 0.003) { const o = C.createOscillator(), g = C.createGain(); o.type = tipo; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + su); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g).connect(a); o.start(t); o.stop(t + d + 0.02); }

// ---- effetti ----
const FX = {
  fucile: (a, t) => { rumore(a, t, 0.05, 1.1, 'highpass', 1400); rumore(a, t, 0.16, 1, 'lowpass', 2600, 500); tono(a, t, 0.11, 0.9, 190, 48); rumore(a, t + 0.03, 0.42, 0.24, 'lowpass', 900, 200); },
  moschetto: (a, t) => { rumore(a, t, 0.07, 1, 'highpass', 900); rumore(a, t, 0.3, 1.1, 'lowpass', 1900, 260); tono(a, t, 0.2, 1, 150, 38); rumore(a, t + 0.05, 0.7, 0.3, 'lowpass', 700, 140); },
  laser: (a, t) => { tono(a, t, 0.2, 0.34, 1900, 190, 'sawtooth'); tono(a, t, 0.16, 0.3, 2900, 420, 'triangle'); rumore(a, t, 0.08, 0.3, 'bandpass', 3000, 900, 2); },
  arco: (a, t) => { tono(a, t, 0.16, 0.5, 170, 120, 'triangle'); rumore(a, t, 0.05, 0.4, 'bandpass', 900, 0, 1); rumore(a, t + 0.03, 0.24, 0.4, 'bandpass', 2600, 900, 1.6, 0.04); },
  pistola: (a, t) => { rumore(a, t, 0.035, 0.9, 'highpass', 1900); rumore(a, t, 0.1, 0.8, 'lowpass', 3200, 700); tono(a, t, 0.07, 0.6, 260, 70); },
  mitra: (a, t) => { rumore(a, t, 0.03, 0.75, 'highpass', 1700); rumore(a, t, 0.07, 0.65, 'lowpass', 2400, 600); tono(a, t, 0.05, 0.5, 210, 70); },
  doppietta: (a, t) => { rumore(a, t, 0.05, 1.1, 'highpass', 900); rumore(a, t, 0.3, 1.2, 'lowpass', 1900, 260); tono(a, t, 0.2, 1, 130, 36); rumore(a, t + 0.05, 0.6, 0.3, 'lowpass', 700, 150); },
  precisione: (a, t) => { rumore(a, t, 0.04, 1.2, 'highpass', 2200); rumore(a, t, 0.2, 1, 'lowpass', 3000, 300); tono(a, t, 0.16, 1, 170, 38); rumore(a, t + 0.05, 0.9, 0.3, 'lowpass', 1100, 140); },
  fiamme: (a, t) => { rumore(a, t, 0.34, 0.5, 'lowpass', 900, 380, 0.8, 0.05); rumore(a, t, 0.3, 0.18, 'bandpass', 1700, 900, 0.8, 0.05); },
  saetta: (a, t) => { for (let i = 0; i < 6; i++) rumore(a, t + i * 0.028 + Math.random() * 0.012, 0.03, 0.55, 'highpass', 2000 + Math.random() * 1500); tono(a, t, 0.24, 0.22, 900, 90, 'sawtooth'); rumore(a, t + 0.05, 0.4, 0.35, 'lowpass', 900, 160); },
  fendente: (a, t) => { rumore(a, t, 0.17, 0.6, 'bandpass', 900, 2600, 1.6, 0.04); tono(a, t + 0.05, 0.16, 0.07, 2300, 2100, 'triangle'); },
  razzo: (a, t) => { rumore(a, t, 0.08, 0.8, 'lowpass', 1400, 400); rumore(a, t + 0.02, 0.7, 0.6, 'bandpass', 500, 1500, 0.9, 0.1); },
  lancio: (a, t) => rumore(a, t, 0.26, 0.5, 'bandpass', 700, 1700, 1.4, 0.08),
  cannone: (a, t) => { rumore(a, t, 0.8, 1.2, 'lowpass', 900, 90); tono(a, t, 0.5, 1.2, 110, 30); rumore(a, t, 0.05, 0.5, 'highpass', 800); },
  scoppio: (a, t) => { rumore(a, t, 1.3, 1.4, 'lowpass', 1300, 70); tono(a, t, 0.7, 1.3, 95, 26); rumore(a, t + 0.08, 0.6, 0.3, 'bandpass', 2200, 500, 0.6, 0.05); },
  impatto: (a, t) => { rumore(a, t, 0.07, 0.5, 'bandpass', 1700, 500, 1); tono(a, t, 0.06, 0.4, 210, 90); },
  fischio: (a, t) => rumore(a, t, 0.17, 0.75, 'bandpass', 4200, 1100, 5, 0.03),
  ferito: (a, t) => { tono(a, t, 0.19, 1, 150, 55); rumore(a, t, 0.12, 0.7, 'lowpass', 900, 250); },
  pugno: (a, t) => { rumore(a, t, 0.09, 0.8, 'lowpass', 1100, 250); tono(a, t, 0.1, 0.7, 170, 70); },
  schizzo: (a, t) => rumore(a, t, 0.6, 0.6, 'bandpass', 1500, 500, 0.7, 0.05),
  scatto: (a, t) => rumore(a, t, 0.24, 0.42, 'bandpass', 500, 1500, 1.1, 0.07),
  passo: (a, t, o) => { const f = { duro: 1500, acqua: 900, neve: 2300 }[o.su] || 620; rumore(a, t, 0.07, 0.34, 'lowpass', f * (0.85 + caso() * 0.3), f * 0.5); },
  raccogli: (a, t) => { kalimba(a, 79, t, 0.2); kalimba(a, 86, t + 0.07, 0.17); },
  moneta: (a, t) => { tono(a, t, 0.13, 0.16, 1318); tono(a, t + 0.06, 0.32, 0.16, 1976); },
  morso: (a, t) => { for (let i = 0; i < 3; i++) rumore(a, t + i * 0.13, 0.07, 0.4, 'bandpass', 1300 - i * 150, 700, 1.2); },
  legno: (a, t) => { tono(a, t, 0.07, 0.6, 330, 180, 'triangle'); rumore(a, t, 0.05, 0.5, 'bandpass', 1300, 700, 1); },
  porta: (a, t) => { rumore(a, t, 0.1, 0.6, 'lowpass', 700, 250); tono(a, t, 0.12, 0.5, 120, 70); rumore(a, t + 0.17, 0.14, 0.7, 'lowpass', 500, 150); tono(a, t + 0.17, 0.14, 0.6, 95, 55); },
  campana: (a, t) => { for (let i = 0; i < 3; i++) for (const [k, v, d] of [[1, 0.5, 1.6], [2, 0.32, 1.1], [2.4, 0.22, 0.9], [3, 0.14, 0.6], [4.5, 0.08, 0.3]]) tono(a, t + i * 0.62, d, v * 0.6, 262 * k); },
  buono: (a, t) => { kalimba(a, 74, t, 0.2); kalimba(a, 78, t + 0.1, 0.18); kalimba(a, 81, t + 0.2, 0.18); },
  tuono: (a, t) => { rumore(a, t, 2.4, 1.3, 'lowpass', 520, 60, 0.4, 0.03); rumore(a, t + 0.25, 1.8, 0.7, 'lowpass', 260, 50, 0.4, 0.2); },
};
const RITMO = { fucile: 0.05, moschetto: 0.06, passo: 0.16, raccogli: 0.18, legno: 0.3, cannone: 0.12, scoppio: 0.12, campana: 6, buono: 6, impatto: 0.05, ferito: 0.2 }, ECO = { fucile: 0.35, moschetto: 0.5, cannone: 0.55, scoppio: 0.6, tuono: 0.7, campana: 0.4, raccogli: 0.25, buono: 0.4, laser: 0.25 };
export function suona(n, o = {}) { if (!C || !acceso || !FX[n] || C.state === 'suspended') return; const t = C.currentTime, v = o.v ?? 1; if (v < 0.02 || t - (ultimi.get(n) ?? -9) < (RITMO[n] ?? 0.07)) return; ultimi.set(n, t); FX[n](uscita({ v: v * 0.75, pan: o.pan, eco: ECO[n] || 0 }), t + 0.004, o); }
export const tuono = (k = 1) => suona('tuono', { v: Math.min(1.2, k) });
const ARMA = { arco: 'arco', fucile: 'fucile', moschetto: 'moschetto', laser: 'laser', cannone: 'cannone', scoppio: 'scoppio', balestra: 'arco', freccia: 'arco', razzo: 'razzo', pistola: 'pistola', mitra: 'mitra', pallettoni: 'doppietta', precisione: 'precisione', fiamme: 'fiamme', saetta: 'saetta', spada: 'fendente', lancia: 'fendente' };
export const sparo = (k, o) => suona(ARMA[k] || 'lancio', o);
// le notizie: poche note morbide, mai una dietro l'altra
let notizia = -99; export function nota(tipo) { if (!C || !acceso || C.currentTime - notizia < 25) return; const S = { scoperta: [62, 66, 69], era: [62, 66, 69, 74], male: [57, 53] }[tipo]; if (!S) return; notizia = C.currentTime; const a = uscita({ v: 0.55, eco: 0.5 }); S.forEach((m, i) => kalimba(a, m, C.currentTime + 0.02 + i * 0.2, 0.3)); }

// ---- ambiente ----
let am = {}, versi = 0; export function ambiente(o) { am = o; if (!C) return; const t = C.currentTime, v = (p, x, k = 0.7) => p.setTargetAtTime(x, t, k); v(B.pioggia.g, (o.pioggia || 0) * 0.17); v(B.vento.g, (o.vento || 0) * 0.3); v(B.mare.g, (o.mare || 0) * 0.16); v(B.motore, (o.motore || 0) * 0.13, 0.25); for (const [x, k] of B.toni) v(x.frequency, 58 * (o.giri || 1) * k, 0.3); }
function creature(t) { if (am.fuoco && caso() < 0.5) rumore(uscita({ v: 0.12 * am.fuoco, b: B.amb, pan: caso() - 0.5 }), t + caso() * 0.1, 0.03 + caso() * 0.04, 1, 'bandpass', 900 + caso() * 2200, 0, 2);
  if (t < versi || !am.natura) return; versi = t + 7 + caso() * 16; const a = uscita({ v: 0.05 + caso() * 0.04, b: B.amb, pan: caso() * 1.4 - 0.7, eco: 0.08 }); if (am.natura === 'notte') { tono(a, t, 0.22, 1, 350, 330, 'sine', 0.05); tono(a, t + 0.42, 0.6, 1, 372, 320, 'sine', 0.09); } else { const f = 2100 + caso() * 900, n = 2 + (caso() * 2 | 0); for (let i = 0; i < n; i++) tono(a, t + i * (0.13 + caso() * 0.05), 0.09, 0.8, f * (1 + caso() * 0.2), f * (0.85 + caso() * 0.3), 'sine', 0.02); } }

// ---- strumenti ----
function corda(m) { const k = Math.round(m / 3) * 3; if (!corde.has(k)) { const sr = 24000, p = Math.max(8, Math.round(sr / hz(k) - 0.5)), n = Math.floor(sr * 1.9), b = C.createBuffer(1, n, sr), d = b.getChannelData(0); let v = 0; for (let i = 0; i < p; i++) { v = v * 0.45 + (caso() * 2 - 1) * 0.55; d[i] = v; } let med = 0; for (let i = 0; i < p; i++) med += d[i] / p; for (let i = 0; i < p; i++) d[i] -= med; const q = k > 72 ? 0.991 : 0.9965; for (let i = p; i < n; i++) d[i] = q * 0.5 * (d[i - p] + (i > p ? d[i - p - 1] : 0)); for (let i = n - 2400; i < n; i++) d[i] *= (n - i) / 2400; corde.set(k, { b, f: sr / (p + 0.5) }); } return corde.get(k); }
function liuto(a, m, t, v, d = 1.6) { const q = corda(m), s = C.createBufferSource(), g = C.createGain(); s.buffer = q.b; s.playbackRate.value = hz(m) / q.f; g.gain.setValueAtTime(v * 1.5, t); g.gain.setTargetAtTime(0, t + d * 0.7, 0.16); s.connect(g).connect(a); s.start(t); s.stop(t + d + 0.9); }
function kalimba(a, m, t, v) { const f = hz(m); tono(a, t, 0.95, v, f); tono(a, t, 0.13, v * 0.28, f * 2.98); tono(a, t, 0.4, v * 0.18, f * 2); }
function flauto(a, m, t, v, d) { const f = hz(m), o = C.createOscillator(), l = C.createBiquadFilter(), g = C.createGain(), z = C.createOscillator(), zg = C.createGain(); o.type = 'triangle'; o.frequency.value = f; l.type = 'lowpass'; l.frequency.value = f * 3.2; z.frequency.value = 4.8; zg.gain.setValueAtTime(0, t); zg.gain.linearRampToValueAtTime(f * 0.006, t + Math.min(0.5, d)); z.connect(zg).connect(o.frequency); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.07); g.gain.setValueAtTime(v * 0.92, t + Math.max(0.08, d - 0.05)); g.gain.linearRampToValueAtTime(0.0001, t + d + 0.12); o.connect(l).connect(g).connect(a); for (const x of [o, z]) { x.start(t); x.stop(t + d + 0.15); } rumore(a, t, 0.09, v * 0.16, 'bandpass', f * 2, 0, 2, 0.02); }
function piano(a, m, t, v, d = 1.4) { const f = hz(m), o = C.createOscillator(), z = C.createOscillator(), zg = C.createGain(), g = C.createGain(); o.frequency.value = f; z.frequency.value = f; zg.gain.setValueAtTime(f * 1.5, t); zg.gain.exponentialRampToValueAtTime(f * 0.12, t + 0.5); z.connect(zg).connect(o.frequency); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.6); o.connect(g).connect(a); for (const x of [o, z]) { x.start(t); x.stop(t + d + 0.65); } }
function archi(a, l, t, v, d, f = 680, su = 1) { const lp = C.createBiquadFilter(), g = C.createGain(); lp.type = 'lowpass'; lp.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + Math.min(su, d * 0.4)); g.gain.setValueAtTime(v, t + d * 0.85); g.gain.linearRampToValueAtTime(0.0001, t + d + su * 0.6); lp.connect(g).connect(a); for (const m of l) for (const s of [-6, 6]) { const o = C.createOscillator(); o.type = 'sawtooth'; o.frequency.value = hz(m); o.detune.value = s; o.connect(lp); o.start(t); o.stop(t + d + su * 0.6 + 0.05); } }
function basso(a, m, t, v, d) { const o = uscitaLp(a, 420); tono(o, t, d, v, hz(m), 0, 'triangle', 0.012); tono(o, t, d * 0.8, v * 0.5, hz(m), 0, 'sine', 0.012); }
function uscitaLp(a, f) { const l = C.createBiquadFilter(); l.type = 'lowpass'; l.frequency.value = f; l.connect(a); return l; }
const TAMB = { k: (a, t, v) => { tono(a, t, 0.26, v, 118, 48); rumore(a, t, 0.03, v * 0.25, 'lowpass', 900); }, s: (a, t, v) => { rumore(a, t, 0.12, v * 0.42, 'bandpass', 1500, 900, 0.8); tono(a, t, 0.08, v * 0.4, 230, 150); }, h: (a, t, v) => rumore(a, t, 0.045, v * 0.16, 'highpass', 5200) };

// ---- le musiche ---- accordi per battuta e melodia: nota:durata in quarti, «-» è una pausa
const S_ = (acc, mel) => ({ acc: acc.split(' '), mel: mel.trim().split(/[\s|]+/).map((x) => { const [n, d] = x.split(':'); return [n === '-' ? 0 : midi(n), +d]; }) });
function midi(n) { const [, l, a, o] = n.match(/^([A-G])([#b]?)(\d)$/); return { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[l] + (a === '#' ? 1 : a ? -1 : 0) + 12 * (+o + 1); }
const TEMI = {
  calma: { bpm: 74, q: 4, arp: [0, 2, 1, 3, 2, 1, 3, 2], perc: 'k.......h.......', vp: 0.35, pausa: 14, sez: [
    S_('D Bm G A', 'A4:1 B4:.5 D5:.5 F#5:1.5 E5:.5 | D5:1 B4:1 A4:2 | B4:1 D5:.5 E5:.5 D5:1 B4:1 | A4:3 -:1'), S_('D F#m G A', 'F#5:1.5 E5:.5 D5:1 E5:1 | C#5:1 A4:1 F#4:2 | G4:1 B4:1 D5:1.5 B4:.5 | C#5:1 E5:1 A4:2'), S_('Bm G D A', 'D5:1.5 C#5:.5 B4:2 | B4:.5 D5:.5 G5:1.5 F#5:.5 D5:1 | F#5:1 E5:.5 D5:.5 A4:2 | E5:2 -:2')] },
  citta: { bpm: 102, q: 4, arp: [0, 1, 2, 1, 3, 1, 2, 1], perc: 'k..hs.h.k.khs.h.', vp: 0.6, sez: [
    S_('G C G D', 'D5:.5 G5:.5 B5:.5 A5:.5 G5:1 D5:1 | E5:.5 G5:.5 E5:.5 D5:.5 C5:2 | B4:.5 D5:.5 G5:.5 F#5:.5 G5:1 B4:1 | A4:1 F#4:.5 G4:.5 A4:2'), S_('Em C Am D', 'G5:1 F#5:.5 E5:.5 B4:2 | C5:.5 D5:.5 E5:1 G5:1 E5:1 | C5:1 E5:.5 C5:.5 A4:2 | D5:1 C5:.5 B4:.5 A4:2'), S_('G D Em C', 'B4:.5 -:.5 B4:.5 D5:.5 G5:2 | F#5:.5 E5:.5 D5:1 A4:2 | G4:.5 B4:.5 E5:1.5 D5:.5 B4:1 | C5:1 E5:1 D5:2')] },
  notte: { bpm: 56, q: 4, arp: [0, 2, 3, 2, 1, 2, 3, 2], perc: '', pausa: 22, sez: [
    S_('Am F C G', 'E5:2 C5:2 | A4:3 C5:1 | G4:2 E5:2 | D5:4'), S_('F C Dm Em', 'C5:2 A4:1 C5:1 | G4:4 | F4:2 A4:2 | G4:1 B4:3'), S_('Am Em F G', '-:1 A4:1 E5:2 | D5:1 B4:3 | C5:2 A4:2 | B4:4')] },
  mare: { bpm: 116, q: 3, arp: [0, 1, 2, 3, 2, 1], perc: 'k...h.s.h.h.', vp: 0.5, sez: [
    S_('Dm C Dm Am', 'A4:1 D5:1 F5:1 | E5:1.5 D5:.5 C5:1 | D5:1 A4:1 F4:1 | A4:3'), S_('F C Dm Dm', 'C5:1 A4:1 F4:1 | G4:1 C5:1 E5:1 | D5:2 C5:1 | D5:3'), S_('Bb F C Dm', 'D5:1 F5:1 D5:1 | C5:1.5 A4:.5 C5:1 | E5:1 D5:1 C5:1 | D5:3')] },
  volo: { bpm: 94, q: 4, arp: [0, 1, 2, 3, 0, 1, 2, 3], perc: 'k...h.h.k.k.h.h.', vp: 0.5, sez: [
    S_('C G Am F', 'G4:1 C5:1 E5:2 | D5:1.5 B4:.5 G4:2 | C5:1 E5:1 A5:2 | G5:1 F5:1 E5:1 C5:1'), S_('F G C C', 'A4:1 C5:1 F5:2 | D5:1 G5:1 B5:2 | G5:3 E5:1 | C5:4'), S_('Am F C G', 'E5:1.5 D5:.5 C5:2 | A4:1 C5:1 F5:2 | E5:1 G5:1 C5:2 | D5:4')] },
  pericolo: { bpm: 136, q: 4, arp: [0, 0, 1, 0, 2, 0, 1, 0], perc: 'k.hkk.h.s.hkk.sh', vp: 1, duro: 1, sez: [
    S_('Dm Dm Bb C', 'D5:.5 -:.5 D5:.5 F5:.5 E5:1 D5:1 | A4:1.5 D5:.5 F5:2 | D5:.5 -:.5 D5:.5 F5:.5 Bb4:2 | C5:1 E5:1 G4:2'), S_('Dm Gm A Dm', 'F5:1 E5:.5 D5:.5 A4:2 | G4:.5 Bb4:.5 D5:1 G5:2 | E5:1 C#5:1 A4:2 | D5:4'), S_('Bb C Dm Am', '-:4 | -:4 | A4:.5 D5:.5 F5:1 D5:2 | C5:1 E5:1 A4:2')] },
  stanza: { bpm: 72, q: 4, arp: [0, 2, 3, 1, 2, 3, 1, 2], perc: 'k...............', vp: 0.35, sez: [
    S_('F Bb F C', 'F4:1 A4:1 C5:1.5 Bb4:.5 | D5:2 Bb4:1 C5:1 | A4:1.5 G4:.5 F4:1 A4:1 | G4:4'), S_('Dm Bb Gm C', 'F5:1 E5:.5 D5:.5 A4:2 | Bb4:1 D5:1 F5:2 | D5:1 Bb4:1 G4:2 | C5:2 E4:2')] },
};
const ACC = new Map(); function accordo(s) { if (!ACC.has(s)) { const [, r, q] = s.match(/^([A-G][#b]?)(m?)$/), b = midi(r + '3') % 12, l = [b, b + (q ? 3 : 4), b + 7]; ACC.set(s, l); } return ACC.get(s); }
const posa_ = (pc, da) => da + (((pc - da) % 12) + 12) % 12; // la nota giusta appena sopra «da»

let mu = null, voglio = null, da = 0, epoca = 0, chiesto = 0;
// si chiama spesso: la musica cambia solo se la situazione dura, tranne nel pericolo
export function musica(tema, sec = 0) { epoca = sec; if (!C) return; const t = C.currentTime; chiesto = t; if (tema !== voglio) { voglio = tema; da = t; } if (tema === mu?.tema) { mu.fino = t; return; } const attesa = !mu ? 0.3 : tema === 'pericolo' ? 0.2 : mu.tema === 'pericolo' ? 8 : tema === 'stanza' || mu.tema === 'stanza' ? 0.4 : 3.5; if (t - da < attesa) return; cambia(tema, tema === 'pericolo' || mu?.tema === 'stanza'); }
function cambia(tema, svelta) { const t = C.currentTime; if (mu) { const v = mu; v.g.gain.cancelScheduledValues(t); v.g.gain.setTargetAtTime(0, t, svelta ? 0.18 : 0.9); setTimeout(() => { v.g.disconnect(); v.e.disconnect(); }, svelta ? 1500 : 6000); } mu = null; if (!tema || !TEMI[tema]) return; const g = C.createGain(), e = C.createGain(); g.gain.value = 0.0001; g.gain.setTargetAtTime(1, t, svelta ? 0.12 : 0.8); g.connect(B.mus); e.gain.value = tema === 'pericolo' ? 0.12 : 0.34; g.connect(e).connect(B.ecoMus); mu = { tema, g, e, t: t + (svelta ? 0.12 : 0.6), b: 0, s: 0, giri: 0, canta: caso() < 0.7, fino: t }; }
// una battuta alla volta, poco prima che serva
export function battuta(m, t, sec) {
  const T = TEMI[m.tema], S = T.sez[m.s], u = 60 / T.bpm, acc = accordo(S.acc[m.b]), a = m.g, eta = sec < 6 ? 0 : sec < 17 ? 1 : 2, duro = T.duro, r = (x) => x * (0.86 + caso() * 0.24);
  const alte = [0, 1, 2, 3].map((i) => (i < 3 ? posa_(acc[i], 55) : posa_(acc[0], 55) + 12)).sort((x, y) => x - y), bs = posa_(acc[0], 36);
  archi(a, acc.map((x) => posa_(x, 50)), t, duro ? 0.028 : 0.032, T.q * u, eta === 2 ? 900 : 620, duro ? 0.1 : 0.9);
  if (duro) for (let i = 0; i < T.q * 2; i++) basso(a, bs + (i % 4 === 3 ? 7 : i % 8 === 6 ? 12 : 0), t + i * u / 2, r(0.3), 0.24); else { basso(a, bs, t, 0.26, u * (T.q === 3 ? 1.6 : 1.9)); basso(a, bs + 7, t + u * (T.q === 3 ? 2 : 2.5), 0.16, u * 1.1); }
  T.arp.forEach((k, i) => { if (!duro && caso() < 0.1) return; const n = alte[k], q = t + i * T.q * u / T.arp.length + caso() * 0.008; if (duro) archi(a, [n], q, r(0.05), u * 0.3, 1500, 0.02); else if (eta === 0) kalimba(a, n + 12, q, r(0.1)); else if (eta === 1) liuto(a, n, q, r(0.15), u * 1.5); else piano(a, n, q, r(0.075), u * 1.2); });
  for (let i = 0; i < T.perc.length; i++) { const c = TAMB[T.perc[i]]; if (c && !(T.perc[i] === 'h' && eta === 0 && i % 2)) c(a, t + i * T.q * u / T.perc.length, r((T.vp || 0.5) * (duro ? 0.62 : 0.5))); }
  if (m.canta) { let b = 0; for (const [n, d] of S.mel) { if (b >= m.b * T.q - 0.01 && b < (m.b + 1) * T.q - 0.01 && n) { const q = t + (b - m.b * T.q) * u, v = r(1); if (duro) archi(a, [n, n - 12], q, 0.05 * v, d * u * 0.8, 1900, 0.02); else if (eta === 0 || (eta === 1 && m.s % 2)) flauto(a, n, q, 0.085 * v, d * u * 0.92); else if (eta === 1) liuto(a, n, q, 0.26 * v, d * u + 0.5); else piano(a, n, q, 0.13 * v, d * u + 0.5); } b += d; } }
  m.t = t + T.q * u; if (++m.b >= S.acc.length) { m.b = 0; const l = T.sez.length; m.s = (m.s + 1 + (caso() < 0.3 ? 1 : 0)) % l; m.canta = caso() < (duro ? 0.75 : 0.68) || !m.canta; if (++m.giri % (l * 2) === 0 && T.pausa) m.t += T.pausa * (0.6 + caso() * 0.8); }
}
function battito() { if (!C || C.state !== 'running') return; const t = C.currentTime; if (acceso) creature(t); if (mu && t - chiesto > 3) return cambia(null); if (!mu || !conMusica) { if (mu) mu.t = Math.max(mu.t, t + 0.3); return; } if (mu.t < t - 0.5) mu.t = t + 0.1; let n = 0; while (mu.t < t + 0.55 && n++ < 3) battuta(mu, mu.t, epoca); }
// solo per le prove: un tema intero in un colpo
export function provaTema(tema, secondi, sec) { cambia(tema, true); mu.canta = true; while (mu.t < secondi) battuta(mu, mu.t, sec); }
