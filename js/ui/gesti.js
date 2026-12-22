// I gesti di chi porta gli abiti del suo secolo: quei disegni hanno solo i passi e il fronte, quindi il busto si piega sull'anca e l'attrezzo gira in mano.
const tela = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
// un carattere = un pixel: b bordo, l legno, L legno in luce, m metallo, M metallo in luce, c carta, r rosso, . vuoto. L'impugnatura è in basso al centro.
const DIS = {
  ascia: ['...bbbb..', '..bMMmmb.', '.bMMmmLb.', '.bMmmbLb.', '.bMmbbLb.', '..bb.bLb.', '.....blb.', '.....blb.', '.....bLb.', '.....blb.', '.....blb.', '.....bLb.', '.....blb.', '.....blb.', '......b..'],
  piccone: ['...bbbbbb...', '.bbMMMmmmbb.', 'bMMbbLlbbmmb', 'bMb.bLlb.bmb', '.b..bLlb..b.', '....bLlb....', '....bllb....', '....bLlb....', '....bllb....', '....bLlb....', '....bllb....', '....bLlb....', '.....bb.....'],
  martello: ['.bbbbbbb.', 'bMMMmmmmb', 'bMmmmmmmb', 'bmmmmmmmb', '.bbbLlbb.', '...bLlb..', '...bllb..', '...bLlb..', '...bllb..', '...bLlb..', '...bllb..', '....bb...'],
  zappa: ['.bbbbbb...', 'bMMmmLlb..', 'bMmbbLlb..', 'bmb.bllb..', '.b..bLlb..', '....bllb..', '....bLlb..', '....bllb..', '....bLlb..', '....bllb..', '....bLlb..', '....bllb..', '.....bb...'],
  falcetto: ['..bbbb...', '.bMMMmb..', 'bMbbbmmb.', 'bb...bmb.', '.....bmb.', '....bmmb.', '....bLb..', '....blb..', '....bLb..', '.....b...'],
  vanga: ['...bbb...', '..bMmmb..', '..bMmmb..', '..bMmmb..', '..bmmmb..', '...bLb...', '...blb...', '...bLb...', '...blb...', '...bLb...', '...blb...', '...bLb...', '...blb...', '..bLllb..', '...bbb...'],
  mestolo: ['..bbb..', '.bMMmb.', '.bMmmb.', '..bmb..', '..bLb..', '..blb..', '..bLb..', '..blb..', '..bLb..', '..blb..', '...b...'],
  spada: ['...b...', '..bMb..', '..bMmb.', '..bMmb.', '..bMmb.', '..bMmb.', '..bMmb.', '..bMmb.', '..bMmb.', '.bbbbbb', '.blLLlb', '..bbbb.', '..bllb.', '...bb..'],
  clava: ['..bbbb.', '.bLLllb', '.bLlllb', '.bLlllb', '.bLlllb', '..bllb.', '..bLlb.', '..bLlb.', '..bllb.', '..bLlb.', '...bb..'],
  lancia: ['...b...', '..bMb..', '.bMMmb.', '.bMmmb.', '..bmb..', ...Array(15).fill(0).map((_, i) => (i % 2 ? '..bLb..' : '..blb..')), '...b...'],
  canna: ['.b.', ...Array(30).fill(0).map((_, i) => (i % 3 ? 'bLb' : 'blb')), '.b.'],
  bastone: ['.bbb..', 'bLLlb.', 'bLbblb', '.b.blb', ...Array(17).fill(0).map((_, i) => (i % 2 ? '...bLb' : '...blb')), '....b.'],
  flauto: ['.b.', 'blb', 'bLb', 'bbb', 'bLb', 'blb', 'bbb', 'bLb', 'blb', '.b.'],
  libro: ['bbbbbbbbb', 'brcccbccrb'.slice(0, 9), 'brcccbccr', 'brcccbccr', 'brcccbccr', 'bbbbbbbbb'],
};
const METALLI = [['#8d8798', '#bcb6c6'], ['#c9803a', '#f0b765'], ['#8f96b3', '#dfe4f5']], fatti = new Map();
export function attrezzo(n, metallo) {
  const k = n + metallo; let c = fatti.get(k); if (c) return c; const d = DIS[n], [m, M] = METALLI[metallo], T = { b: '#2a1540', l: '#8a5632', L: '#b97c48', m, M, c: '#fff4e2', r: '#c0504a' }; c = tela(Math.max(...d.map((r) => r.length)), d.length); const g = c.getContext('2d'); d.forEach((r, y) => [...r].forEach((q, x) => { if (T[q]) { g.fillStyle = T[q]; g.fillRect(x, y, 1, 1); } })); fatti.set(k, c); return c;
}
export const metallo = (v) => (!v?.sa.bronzo ? 0 : (v.era || 0) < 3 ? 1 : 2);
const morbido = (k) => k * k * (3 - 2 * k), fra = (a, b, k) => a + (b - a) * k;
// giro 0..1 -> [angolo dell'attrezzo, piega del busto]: su con calma, un respiro, giù di colpo, un attimo fermo
export function colpo(giro) {
  if (giro < 0.48) { const k = morbido(giro / 0.48); return [fra(1.75, -0.75, k), fra(0.2, -0.1, k)]; } if (giro < 0.62) { const k = (giro - 0.48) / 0.14; return [-0.75 - k * 0.15, -0.1 - k * 0.03]; }
  if (giro < 0.7) { const k = (giro - 0.62) / 0.08; return [fra(-0.9, 1.85, k * k), fra(-0.13, 0.23, k)]; } const k = (giro - 0.7) / 0.3; return [fra(1.85, 1.75, k), fra(0.23, 0.2, k)];
}
// dove sta la mano: davanti alla vita quando colpisce, sopra la spalla quando carica (parti dell'altezza)
export const mano = (ang) => { const k = Math.max(0, Math.min(1, (1.75 - ang) / 2.5)); return [0.23 - k * 0.4, -0.06 - k * 0.48]; };
// dei due passi quello coi piedi più vicini: per lavorare si sta piantati
const piedi = new Map(); export function fermo(D, a, b) { const k = a + b; if (piedi.has(k)) return piedi.get(k); const largo = (n) => { const q = D.a[n]; if (!q) return 999; const h = Math.max(2, Math.round(q[3] * 0.1)), c = tela(q[2], h), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(D.pg(q, 0), q[0], q[1] + q[3] - h, q[2], h, 0, 0, q[2], h); const d = g.getImageData(0, 0, q[2], h).data; let x0 = 999, x1 = -1; for (let i = 3; i < d.length; i += 4) if (d[i] > 128) { const x = (i >> 2) % q[2]; x0 = Math.min(x0, x); x1 = Math.max(x1, x); } return x1 - x0; }; const r = largo(b) < largo(a) ? b : a; if (piedi.size > 900) piedi.clear(); piedi.set(k, r); return r; }
// il corpo in due pezzi: le gambe restano piantate, il busto ruota sull'anca. taglia: quanta gamba si vede (1 = tutta)
export function corpo(D, n, x, y, s, dir, piega, gambe = 1, inMano) {
  const a = D.a[n]; if (!a) return; const g = D.g, l = D.li(a, s), q = 2 ** l, im = D.pg(a, l), w = a[2], h = a[3], su = Math.round(h * 0.76), giu = h - su, vis = Math.round(giu * gambe); g.save(); g.translate(x, y); if (dir < 0) g.scale(-1, 1);
  if (vis > 0) g.drawImage(im, a[0] / q, (a[1] + su) / q, w / q, vis / q, -w / 2 * s, -vis * s, w * s, vis * s); g.translate(0, -vis * s); g.rotate(piega);
  const arma = () => { const [c, ang, hx, hy] = inMano, z = s * h / 44 * 1.25; g.save(); g.translate(hx * h * s, hy * h * s); g.rotate(ang); g.drawImage(c, -c.width / 2 * z, -(c.height - 3) * z, c.width * z, c.height * z); g.restore(); }, dietro = inMano && inMano[1] < 0.5; // caricando, l'attrezzo sta dietro la spalla
  if (dietro) arma(); g.drawImage(im, a[0] / q, a[1] / q, w / q, (su + 1) / q, -w / 2 * s, -su * s, w * s, (su + 1) * s); if (inMano && !dietro) arma(); g.restore();
}
